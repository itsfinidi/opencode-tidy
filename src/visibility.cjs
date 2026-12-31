"use strict"

const fs = require("node:fs")
const { basename, dirname, isAbsolute } = require("node:path")
const { normalize, unused } = require("./core.cjs")
const { plainName } = require("./names.cjs")
const previews = require("./previews.cjs")
const backups = require("./backups.cjs")

function result(status, paths = [], extra) {
  return { status, paths, count: paths.length, ...extra }
}
const coded = code => Object.assign(new Error(code), { code })
// An optional request field sent as null counts as absent.
const given = value => value !== undefined && value !== null

// Windows network shares are valid stored identities, but never probed for hides.
function unc(path) {
  return process.platform === "win32" && /^[/\\]{2}/.test(path)
}

function absolute(path) {
  if (typeof path !== "string" || path.includes("\0")) return false
  if (path === "/") return true
  if (!isAbsolute(path)) return false
  const value = process.platform === "win32" ? path.replaceAll("\\", "/") : path
  if (process.platform === "win32") {
    // Drive paths or //server/share; device namespaces such as //?/ are rejected.
    if (!/^(?:[a-z]:\/|\/\/[^/?]+\/[^/])/i.test(value)) return false
  } else if (value.startsWith("//")) return false
  return !value.slice(1).includes("//") && !value.split("/").some(part => part === "." || part === "..")
}

// Core represents Windows drive roots as "c:" in stored identities only.
function stored(path) {
  return absolute(path) || (process.platform === "win32" && typeof path === "string" && /^[a-z]:$/i.test(path))
}

function resolveTarget(action, target, projects, hidden) {
  const hide = action === "hide"
  if (absolute(target)) return hide && unc(target) ? result("invalid") : result("resolved", [normalize(target)])
  if (typeof target !== "string" || !target.trim() || /[/\\\0]/.test(target) || target === "." || target === "..") {
    return result("invalid")
  }
  const wanted = plainName(target)
  let matches = new Set()
  for (const { worktree, name } of projects) {
    if (worktree === "/" || !absolute(worktree) || (hide && unc(worktree))) continue
    if ((wanted && name && plainName(name) === wanted) || basename(worktree) === target) matches.add(normalize(worktree))
  }
  if (action === "restore") {
    for (const path of hidden) {
      if (path !== "/" && basename(path) === target) matches.add(path)
    }
    // A restore means a hidden project: visible namesakes never make it ambiguous.
    const hiddenMatches = [...matches].filter(path => hidden.has(path))
    if (hiddenMatches.length) matches = new Set(hiddenMatches)
  }
  if (!matches.size) return result("not-found")
  return result(matches.size === 1 ? "resolved" : "ambiguous", [...matches])
}

// A new hide needs an existing plain local directory. Returns a status if not.
function probe(path) {
  if (path === "/") return
  if (unc(path)) return "invalid"
  const directory = /^[a-z]:$/.test(path) ? path + "/" : path
  try {
    if (!fs.lstatSync(directory).isDirectory()) return "not-found"
  } catch (error) {
    return ["ENOENT", "ENOTDIR"].includes(error.code) ? "not-found" : "inaccessible"
  }
}

// Read-only diagnostics. A folder that cannot be found on a volume that may be
// disconnected, or on a Windows network share, is uncertain, never missing.
const REMOVABLE = { darwin: ["/Volumes"], win32: [] }[process.platform] ?? ["/media", "/run/media", "/mnt"]

function volumeAbsent(path, mounts) {
  if (process.platform === "win32") {
    if (!/^[a-z]:/i.test(path)) return false
    const root = path.slice(0, 2) + "/"
    try { fs.statSync(root); return false } catch { return true }
  }
  const mount = mounts.find(root => path.startsWith(root + "/"))
  if (!mount) return false
  // Only a visibly mounted volume (an ancestor on another device) proves the
  // folder itself is gone.
  for (let dir = dirname(path); dir.length > mount.length; dir = dirname(dir)) {
    try {
      if (fs.statSync(dir).dev !== fs.statSync(dirname(dir)).dev) return false
    } catch {}
  }
  return true
}

function classify(path, mounts) {
  // Checking a network share could contact any host, and may stall while
  // holding the preferences lock. Shares are never probed.
  if (unc(path)) return "uncertain"
  const directory = /^[a-z]:$/.test(path) ? path + "/" : path
  let code
  try {
    if (fs.statSync(directory).isDirectory()) return "present"
    code = "ENOTDIR"
  } catch (error) { code = error.code }
  if (code === "EACCES" || code === "EPERM") return "inaccessible"
  if (code !== "ENOENT" && code !== "ENOTDIR") return "uncertain"
  return volumeAbsent(path, mounts) ? "uncertain" : "missing"
}

const same = (a, b) => Array.isArray(b) && a.length === b.length && a.every((value, i) => value === b[i])
const OPERATIONS = ["restore-all", "restore", "hide", "restore-missing", "import"]
const ADDS = new Set(["hide", "import"])
const STATUS = { TIDY_CONFLICT: "conflict", TIDY_STALE: "stale", TIDY_EXPIRED: "expired", TIDY_UNKNOWN: "unknown-preview" }

const DAY = 24 * 60 * 60 * 1000
const COPY_NAMES = 30 * DAY // oldest copy that may resolve names or select by folder
const COPY_USE = DAY // oldest copy that may select by last use
const SKEW = 5 * 60 * 1000
const iso = ms => new Date(ms).toISOString()

function createVisibility({ preferences, projects: known = [], catalog, now = Date.now, mounts = REMOVABLE }) {
  const roots = mounts.map(root => root.replace(/\/+$/, "")).filter(Boolean)

  // The local copy of the project list, with every path as an identity. Never
  // throws: no copy, a damaged one or a failing reader all mean "no copy".
  function copy() {
    let value
    try { value = catalog?.read() } catch { return }
    if (!value || !Number.isFinite(value.saved) || !Array.isArray(value.projects)) return
    const seen = new Map()
    for (const item of value.projects) {
      if (!item || typeof item.path !== "string" || !stored(item.path)) continue
      const path = normalize(item.path)
      if (path === "/" || seen.has(path)) continue
      seen.set(path, { path, name: typeof item.name === "string" ? item.name : undefined,
        lastUsed: Number.isFinite(item.lastUsed) && item.lastUsed > 0 ? item.lastUsed : 0 })
    }
    return { saved: value.saved, projects: [...seen.values()] }
  }
  // A copy dated more than 5 minutes ahead of this clock is never fresh.
  const fresh = (saved, limit) => saved - now() <= SKEW && now() - saved <= limit

  // Names resolve through the host's projects plus a copy of the last 30 days.
  function catalogProjects() {
    const value = copy()
    if (!value || !fresh(value.saved, COPY_NAMES)) return known
    return [...known, ...value.projects.map(({ path, name }) => ({ worktree: path, name }))]
  }
  const pending = () => previews.createPreviews(preferences.directory, now)
  const copies = () => backups.createBackups(preferences.directory, now)

  function current() {
    const previous = preferences.read()
    if (!previous.every(stored)) throw coded("TIDY_STORAGE")
    return previous
  }

  function apply(action, target) {
    const previous = current()
    const hidden = new Set(previous.map(normalize))
    if (action === "list") return result("listed", [...hidden])
    const selection = resolveTarget(action, target, catalogProjects(), hidden)
    if (selection.status !== "resolved") return selection
    const [path] = selection.paths
    const hide = action === "hide"
    if (hidden.has(path) === hide) return result(hide ? "already-hidden" : "already-visible", [path])
    // Keep the original selection and snapshot across lock retries.
    return preferences.retry(() => {
      const problem = hide && probe(path)
      if (problem) return result(problem)
      preferences.change({
        expected: previous,
        remove: hide ? [path] : [],
        restore: hide ? [] : previous.filter(entry => normalize(entry) === path),
      })
      return result(hide ? "hidden" : "restored", [path])
    })
  }

  function diagnose(previous) {
    const report = { present: [], missing: [], inaccessible: [], uncertain: [] }
    const paths = [...new Set(previous.map(normalize))].filter(path => path !== "/")
    for (const path of paths) report[classify(path, roots)].push(path)
    return result("diagnosed", paths, report)
  }

  // Merge only: additions are new identities; nothing is ever removed.
  function importPlan(name, hidden, includeGlobal) {
    let copy
    try { copy = copies().load(name) }
    catch (error) {
      const status = { TIDY_NAME: "invalid", ENOENT: "not-found", TIDY_BACKUP: "invalid-backup" }[error.code]
      if (status) return result(status)
      throw error
    }
    if (!copy.paths.every(stored)) return result("invalid-backup")
    const additions = [], duplicates = new Set(), excluded = new Set(), seen = new Set()
    for (const path of copy.paths.map(normalize)) {
      if (hidden.has(path) || seen.has(path)) duplicates.add(path)
      else if (path === "/" && !includeGlobal) excluded.add(path)
      else {
        seen.add(path)
        additions.push(path)
      }
    }
    return { targets: additions, source: { name, hash: copy.hash },
      extra: { name, duplicates: [...duplicates], excluded: [...excluded], total: hidden.size + additions.length } }
  }

  // Hide many projects by folder or by last use, from the local copy. Global
  // is never chosen. Folders that are already hidden or no longer exist are
  // reported, not targeted. Apply re-probes and checks the list again.
  function selectFromCopy(request, hidden) {
    const { under, unusedMonths } = request
    const byFolder = given(under)
    let prefix
    if (byFolder) {
      if (!absolute(under)) return result("invalid")
      const root = normalize(under)
      prefix = { root, start: root.endsWith("/") ? root : root + "/" }
    } else if (!Number.isInteger(unusedMonths) || unusedMonths < 1 || unusedMonths > 120) return result("invalid")
    const value = copy()
    if (!value) return result("no-catalog")
    if (!fresh(value.saved, byFolder ? COPY_NAMES : COPY_USE)) return result("stale-catalog", [], { saved: iso(value.saved) })
    const skipped = { hidden: [], missing: [] }, targets = []
    for (const { path, lastUsed } of value.projects) {
      // "/" means every project: Windows identities start with a drive, not "/".
      if (byFolder ? prefix.root !== "/" && path !== prefix.root && !path.startsWith(prefix.start) : !unused(lastUsed, unusedMonths, now())) continue
      if (unc(path)) continue
      if (hidden.has(path)) skipped.hidden.push(path)
      else if (probe(path)) skipped.missing.push(path)
      else targets.push(path)
    }
    return { targets, extra: { saved: iso(value.saved), skipped } }
  }

  // Visible projects of the copy, least recently used first.
  function listProjects() {
    const hidden = new Set(current().map(normalize))
    const value = copy()
    if (!value) return result("no-catalog")
    if (!fresh(value.saved, COPY_NAMES)) return result("stale-catalog", [], { saved: iso(value.saved) })
    const shown = value.projects.filter(({ path }) => !hidden.has(path))
      .sort((a, b) => a.lastUsed - b.lastUsed || (a.path < b.path ? -1 : a.path > b.path ? 1 : 0))
    return result("projects", shown.map(({ path }) => path), { saved: iso(value.saved),
      projects: shown.map(({ path, name, lastUsed }) => ({ path, name: name || plainName(basename(path)), lastUsed: lastUsed ? iso(lastUsed) : null })) })
  }

  function select(operation, request, previous, hidden, includeGlobal) {
    if (operation === "restore-all") return { targets: [...hidden].filter(path => path !== "/" || includeGlobal) }
    if (operation === "restore-missing") return { targets: diagnose(previous).missing }
    if (operation === "import") return importPlan(request.name, hidden, includeGlobal)
    const bulk = operation === "hide" && (given(request.under) || given(request.unusedMonths))
    if (bulk) {
      if ([request.targets, request.under, request.unusedMonths].filter(given).length !== 1) {
        return result("invalid")
      }
      return selectFromCopy(request, hidden)
    }
    const list = request.targets
    if (!Array.isArray(list) || !list.length || list.length > 1000) return result("invalid")
    const projects = catalogProjects()
    const chosen = []
    // Resolve every target first: a rejected entry (such as a network share)
    // stops the batch before any folder is probed.
    for (const target of list) {
      if (typeof target !== "string") return result("invalid")
      const selection = resolveTarget(operation, target, projects, hidden)
      if (selection.status !== "resolved") return result(selection.status, selection.paths, { target })
      chosen.push(selection.paths[0])
    }
    if (operation === "hide") {
      for (const [i, path] of chosen.entries()) {
        const problem = probe(path)
        if (problem) return result(problem, [], { target: list[i] })
      }
    }
    const hide = operation === "hide", unique = [...new Set(chosen)]
    const unchanged = unique.filter(path => hidden.has(path) === hide)
    return { targets: unique.filter(path => hidden.has(path) !== hide), extra: unchanged.length ? { unchanged } : undefined }
  }

  // A preview changes nothing. Its token binds the operation, exact targets,
  // the source bytes for imports and the current list.
  function preview(request) {
    const { operation } = request
    if (!OPERATIONS.includes(operation)) return result("invalid")
    const includeGlobal = request.includeGlobal === true
    return preferences.retry(() => preferences.exclusive(() => {
      const previous = current()
      const hidden = new Set(previous.map(normalize))
      const plan = select(operation, request, previous, hidden, includeGlobal)
      if (plan.status) return plan
      if (!plan.targets.length) return result("nothing-to-change", [], plan.extra)
      const { token, expires } = pending().issue({ operation, targets: plan.targets, expected: previous,
        includeGlobal, source: plan.source ?? null })
      return result("preview", plan.targets, { operation, ...plan.extra, token, expires: new Date(expires).toISOString() })
    }))
  }

  // What a token would change, for a host that asks the person before applying
  // it. Nothing for a token that would fail anyway: nobody is asked in vain.
  function review(token) {
    const store = pending()
    try {
      const entry = store.valid(token) && store.peek(token)
      if (!entry || now() > entry.expires || !same(preferences.read(), entry.expected)
        || !OPERATIONS.includes(entry.operation) || !Array.isArray(entry.targets) || !entry.targets.every(stored)) return
      return { hide: ADDS.has(entry.operation), paths: entry.targets, entry: JSON.stringify(entry) }
    } catch {}
  }

  // Everything is checked again under the preferences lock. Any difference
  // spends the token and writes nothing. `approved` is the review the person
  // answered: a preview file edited meanwhile never applies something else.
  async function confirm(token, approved) {
    const store = pending()
    if (!store.valid(token)) return result("invalid")
    let outcome
    await preferences.retry(() => preferences.change({ plan(previous) {
      const entry = store.take(token)
      if (!entry) throw coded("TIDY_UNKNOWN")
      if (approved && JSON.stringify(entry) !== approved.entry) throw coded("TIDY_STALE")
      if (now() > entry.expires) throw coded("TIDY_EXPIRED")
      const { operation, targets } = entry
      if (!same(previous, entry.expected) || !previous.every(stored) || !OPERATIONS.includes(operation)
        || !Array.isArray(targets) || !targets.every(stored)) throw coded("TIDY_STALE")
      let extra
      if (operation === "hide" && targets.some(probe)) throw coded("TIDY_STALE")
      if (operation === "restore-missing" && targets.some(path => classify(path, roots) !== "missing")) {
        throw coded("TIDY_STALE")
      }
      if (operation === "import") {
        const plan = importPlan(entry.source?.name, new Set(previous.map(normalize)), entry.includeGlobal === true)
        if (plan.status || plan.source.hash !== entry.source.hash || !same(plan.targets, targets)) throw coded("TIDY_STALE")
        // The prior list is saved separately before anything changes.
        extra = { ...plan.extra, snapshot: copies().save("snapshot", previous) }
      }
      outcome = result("applied", targets, { operation, ...extra })
      return ADDS.has(operation) ? { remove: targets, restore: [] }
        : { remove: [], restore: previous.filter(path => targets.includes(normalize(path))) }
    } }))
    return outcome
  }

  async function cancel(token) {
    const store = pending()
    if (!store.valid(token)) return result("invalid")
    const entry = await preferences.retry(() => preferences.exclusive(() => store.take(token)))
    return entry ? result("cancelled", entry.targets) : result("unknown-preview")
  }

  function save() {
    const paths = [...new Set(current().map(normalize))]
    return result("exported", paths, { name: copies().save("export", paths) })
  }

  function list() {
    const entries = copies().list(paths => paths.every(stored))
    return { status: "backups", paths: [], count: entries.length, backups: entries }
  }

  async function run(request, approved) {
    const value = request && typeof request === "object" ? request : {}
    try {
      switch (value.action) {
        case "list": case "hide": case "restore": return await apply(value.action, value.target)
        case "preview": return await preview(value)
        case "apply": return await confirm(value.token, approved)
        case "cancel": return await cancel(value.token)
        case "projects": return listProjects()
        case "diagnose": return diagnose(current())
        case "export": return save()
        case "backups": return list()
        default: return result("invalid")
      }
    } catch (error) {
      if (error.code === "EEXIST" && String(error.path).endsWith(".lock")) return result("busy")
      return result(STATUS[error.code] ?? "storage-error")
    }
  }
  return { run, review }
}

module.exports = { createVisibility }

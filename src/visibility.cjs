"use strict"

const fs = require("node:fs")
const { basename, dirname, isAbsolute } = require("node:path")
const { normalize } = require("./core.cjs")
const previews = require("./previews.cjs")
const backups = require("./backups.cjs")

function result(status, paths = [], extra) {
  return { status, paths, count: paths.length, ...extra }
}
const coded = code => Object.assign(new Error(code), { code })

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
  const matches = new Set()
  for (const { worktree, name } of projects) {
    if (worktree === "/" || !absolute(worktree) || (hide && unc(worktree))) continue
    if (name === target || basename(worktree) === target) matches.add(normalize(worktree))
  }
  if (action === "restore") {
    for (const path of hidden) {
      if (path !== "/" && basename(path) === target) matches.add(path)
    }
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

function createVisibility({ preferences, projects = [], now = Date.now, mounts = REMOVABLE }) {
  const roots = mounts.map(root => root.replace(/\/+$/, "")).filter(Boolean)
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
    const selection = resolveTarget(action, target, projects, hidden)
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

  function select(operation, request, previous, hidden, includeGlobal) {
    if (operation === "restore-all") return { targets: [...hidden].filter(path => path !== "/" || includeGlobal) }
    if (operation === "restore-missing") return { targets: diagnose(previous).missing }
    if (operation === "import") return importPlan(request.name, hidden, includeGlobal)
    const list = request.targets
    if (!Array.isArray(list) || !list.length || list.length > 1000) return result("invalid")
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

  // Everything is checked again under the preferences lock. Any difference
  // spends the token and writes nothing.
  async function confirm(token) {
    const store = pending()
    if (!store.valid(token)) return result("invalid")
    let outcome
    await preferences.retry(() => preferences.change({ plan(previous) {
      const entry = store.take(token)
      if (!entry) throw coded("TIDY_UNKNOWN")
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

  async function run(request) {
    const value = request && typeof request === "object" ? request : {}
    try {
      switch (value.action) {
        case "list": case "hide": case "restore": return await apply(value.action, value.target)
        case "preview": return await preview(value)
        case "apply": return await confirm(value.token)
        case "cancel": return await cancel(value.token)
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
  return { run }
}

module.exports = { createVisibility }

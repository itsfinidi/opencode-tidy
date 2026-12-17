"use strict"
const { Plugin, SettingsPage, Slot, Store, Ipc, createKeyed } = require("@opencode/plugin/gui")
const { Schema } = require("effect")
const { key, localPaths, createUndo, normalize, unused } = require("./core.cjs")
const { messages, language, format } = require("./i18n.cjs")
const { createPreferences } = require("./preferences.cjs")
const { createCleanup, reasonKey } = require("./cleanup.cjs")
const cleanup = createCleanup(normalize)

function locale(ctx) {
  return language(ctx.locale?.locale())
}
function copy(ctx) {
  return messages[locale(ctx)]
}

async function projects(ctx, observed, manage) {
  const lists = await Promise.allSettled(ctx.servers.list().map(async server => {
    const ref = ctx.servers.get(server)
    if (!ref) return []
    const sources = await Promise.allSettled([
      Promise.resolve().then(() => ref.client.project.list(manage ? { archived: true } : undefined)),
      Promise.resolve().then(() => ref.data?.project?.list() || [])
    ])
    return sources.flatMap(source => source.status === "fulfilled" ? source.value : [])
      .filter(p => p.canonical)
      .map(p => ({ server, directory: p.canonical, name: p.name, origin: ref.name, global: p.id === "global",
        id: p.id, sandboxes: p.sandboxes || [], active: p.time?.active || 0, archived: !!p.time?.archived }))
  }))
  const rows = new Map()
  for (const result of lists) {
    if (result.status !== "fulfilled") continue
    for (const row of result.value) {
      const id = key(row.server, row.directory)
      const old = rows.get(id)
      // Two project IDs for one folder: never guess which sessions belong where.
      if (old && old.id !== row.id) old.ambiguous = row.ambiguous = true
      if (!old || (old.archived !== row.archived ? old.archived : old.active < row.active)) rows.set(id, row)
    }
  }
  if (manage) {
    for (const [id, entry] of observed) {
      const row = rows.get(id)
      if (!row) rows.set(id, entry)
      else if (entry.name) row.name = entry.name
    }
  }
  return [...rows].filter(([, row]) => manage || !row.archived)
    .map(([id, row]) => {
      const { directory, active = 0, archived = false } = row
      const date = active ? new Date(active).toLocaleDateString(locale(ctx)) : ""
      return {
        ...row, key: id, active, archived,
        title: row.global ? `${copy(ctx).global} (/)` : row.name || directory.split(/[\\/]/).filter(Boolean).pop() || directory,
        description: [directory, row.origin, date, archived && copy(ctx).archived].filter(Boolean).join(" · ")
      }
    }).sort((a, b) => Number(a.archived) - Number(b.archived) || b.active - a.active)
}

function hidden(ctx) {
  try {
    const value = ctx.stores.hidden.value
    if (Array.isArray(value)) return new Set(value)
  } catch {}
  return new Set()
}

// Marks our wrappers, so a new instance can see through one still unloading.
const WRAPPER = Symbol.for("opencode-tidy.session-filter")

// Desktop 2.5.1 has no session-list filter. Home and its search, the Inbox and
// the recent sessions of Search sessions and the palette pass through each
// server's internal data.session.apply. Typed searches in those two dialogs add
// server results without it, and that is intended: hiding is not deleting, so an
// explicit search may still find a hidden project's sessions. Wrap apply when it
// is a writable function and do nothing otherwise. The wrapper reads the reactive
// hidden list on every call, so mounted lists follow hide and restore.
function sessionFilter(ctx) {
  // One entry per server: its current data.session and what we replaced there.
  const wrapped = new Map()
  const archived = new Map()
  let stopped = false
  // Archived projects come from an async request. Bump a reactive counter when
  // they arrive so lists that already ran re-evaluate.
  let tracked = () => {}
  let changed = () => {}
  try {
    const [state, set] = ctx.storage.memory("session-projects", { initial: { version: 0 } })
    tracked = () => state.version
    changed = () => set(draft => { draft.version++ })
  } catch {}
  function load(server) {
    if (stopped || !hidden(ctx).size) return
    Promise.resolve().then(() => ctx.servers.get(server).client.project.list({ archived: true })).then(list => {
      if (stopped || !Array.isArray(list)) return
      archived.set(server, list)
      changed()
    }, () => {})
  }
  function owners(server, data) {
    let current = []
    try { current = data.project.list() || [] } catch {}
    const folders = new Map(), byId = new Map()
    for (const project of [...current, ...(archived.get(server) || [])]) {
      if (!project?.id || typeof project.canonical !== "string") continue
      const folder = key(server, project.canonical)
      if (!folders.has(folder)) folders.set(folder, new Set())
      folders.get(folder).add(project.id)
      byId.set(project.id, byId.has(project.id) && byId.get(project.id) !== folder ? null : folder)
    }
    return { folders, byId }
  }
  function protectedSessions() {
    const keep = new Set()
    try {
      for (const session of [...(ctx.sessions?.list?.() || []), ctx.sessions?.current?.()]) {
        if (!session) continue
        if (session.key) keep.add(session.key)
        if (session.server?.id) keep.add(`${session.server.id}\n${session.id}`)
      }
    } catch {}
    return keep
  }
  function wrap(server, data, original, own) {
    const apply = function apply(...args) {
      const result = Reflect.apply(original, this, args)
      // A stopped wrapper still reads the counter, so a list that ran it keeps
      // following the counter, which the next setup bumps after a reload.
      if (stopped) {
        try { tracked() } catch {}
        return result
      }
      if (!Array.isArray(result)) return result
      try {
        const saved = hidden(ctx)
        if (!saved.size) return result
        tracked()
        const keep = protectedSessions()
        const { folders, byId } = owners(server, data)
        const visible = result.filter(session => {
          if (!session || keep.has(`${server}\n${session.id}`)) return true
          // Decide by project ID. Only an unknown project, or a folder with two
          // project IDs, falls back to an exact folder match: never a path prefix.
          const folder = byId.get(session.projectID)
          if (folder && folders.get(folder).size === 1) return !saved.has(folder)
          const directory = session.location?.directory
          return typeof directory !== "string" || !saved.has(key(server, directory))
        })
        return visible.length === result.length ? result : visible
      } catch {
        return result
      }
    }
    apply[WRAPPER] = { original, own, stopped: () => stopped }
    return apply
  }
  function unwrap(server) {
    const entry = wrapped.get(server)
    wrapped.delete(server)
    archived.delete(server)
    if (!entry) return
    const { sessions, original, wrapper, own } = entry
    try {
      if (sessions.apply !== wrapper) return
      if (own) Reflect.set(sessions, "apply", original)
      else Reflect.deleteProperty(sessions, "apply")
    } catch {}
  }
  function install() {
    if (stopped) return
    let added = false
    let servers
    try { servers = ctx.servers.list() } catch { return }
    // A server that is no longer listed, or reconnected with new data, drops the
    // old entry, so replaced objects and their wrappers never pile up.
    for (const server of [...wrapped.keys()]) if (!servers.includes(server)) unwrap(server)
    for (const server of servers) {
      try {
        const data = ctx.servers.get(server)?.data
        const sessions = data?.session
        if (!sessions || wrapped.get(server)?.sessions === sessions) continue
        unwrap(server)
        if (typeof sessions.apply !== "function") continue
        let original = sessions.apply
        let own = Object.prototype.hasOwnProperty.call(sessions, "apply")
        // A previous instance that is still unloading: wrap what it wrapped.
        for (let previous = original[WRAPPER]; previous?.stopped(); previous = original[WRAPPER]) {
          ;({ original, own } = previous)
        }
        const wrapper = wrap(server, data, original, own)
        if (!Reflect.set(sessions, "apply", wrapper) || sessions.apply !== wrapper) continue
        wrapped.set(server, { sessions, original, wrapper, own })
        added = true
        load(server)
      } catch {}
    }
    // Lists still following a previous instance's counter run again through the
    // new wrapper. Outside the current update, so no state is set from state.
    if (added) queueMicrotask(() => { if (!stopped) changed() })
  }
  install()
  // Servers are listed later than setup, and a reconnected server gets new data.
  if (typeof createKeyed === "function") {
    try {
      createKeyed(() => ctx.servers.list().map(id => ctx.servers.get(id)?.data?.session), install, {
        equals: (before, after) => before.length === after.length && before.every((item, i) => item === after[i])
      })
    } catch {}
  }
  return {
    reload() {
      for (const server of wrapped.keys()) load(server)
    },
    stop() {
      stopped = true
      // `stopped` is not reactive: bump the counter so mounted lists that read
      // it run again and show every session without a remount.
      try { changed() } catch {}
      // Restore after lists that re-run now have run, so they still read the
      // counter through the stopped wrapper. A setup that runs before this
      // wraps the original directly, and the restore then leaves it alone.
      const servers = [...wrapped.keys()]
      queueMicrotask(() => { for (const server of servers) unwrap(server) })
    }
  }
}

// The key the project menu acts on: the session's listed project, by its ID in
// the server's project list, as Manage projects and the session filter see it.
// Desktop 2.5.1 gives the session's project no canonical folder. Nothing for
// Global, a session outside a listed project, or an ID with no single folder.
function menuTarget(ctx, session) {
  const id = session?.project?.id
  const server = session?.server?.id
  if (!session?.listedProject || !id || id === "global" || typeof server !== "string") return null
  let list = []
  try { list = ctx.servers.get(server)?.data?.project?.list() || [] } catch {}
  const folders = new Set()
  for (const project of list) {
    if (project?.id === id && typeof project.canonical === "string") folders.add(key(server, project.canonical))
  }
  return folders.size === 1 ? [...folders][0] : null
}

// Only normalized local paths cross the main-process boundary. A server URL or
// a remote path must never become part of the shared terminal preferences.
const paths = Schema.Array(Schema.String)
const result = Schema.Struct({ paths, error: Schema.String })
const preferences = Ipc.define({
  id: "opencode-tidy.preferences",
  methods: {
    initialize: { input: paths, output: result },
    change: { input: Schema.Struct({ remove: paths, restore: paths }), output: result },
    recover: { input: paths, output: result },
    catalog: {
      input: Schema.Struct({
        saved: Schema.Number,
        projects: Schema.Array(Schema.Struct({ path: Schema.String, name: Schema.String, lastUsed: Schema.Number })),
      }),
      output: Schema.Struct({ error: Schema.String }),
    },
  },
  events: { changed: result },
})

// Keeps a local copy of this computer's project list for the chat agent. Only
// the local server is listed; failures are silent.
async function publishCatalog(ctx, bridge) {
  try {
    const rows = await ctx.servers.get("sidecar").client.project.list()
    const projects = rows
      .filter(row => row.id !== "global" && row.canonical && !row.time?.archived && !row.workspaceID)
      .map(row => ({ path: row.canonical, name: row.name || "", lastUsed: row.time?.active || 0 }))
    await bridge.catalog({ saved: Date.now(), projects })
  } catch {}
}

function syncPreferences(ctx, filter) {
  const bridge = ctx.app?.platform === "desktop" && ctx.main?.(preferences)
  let stopped = false
  let pending = Promise.resolve()
  filter.undo = createUndo()
  function update(local, remove = [], restore = []) {
    if (stopped) return false
    const saved = hidden(ctx)
    if (local) {
      for (const id of saved) if (localPaths([id]).length) saved.delete(id)
      for (const path of local) saved.add(key("sidecar", path))
    }
    for (const id of remove) saved.add(id)
    for (const id of restore) saved.delete(id)
    const before = hidden(ctx)
    if (saved.size !== before.size || [...saved].some(id => !before.has(id))) {
      ctx.stores.hidden.set([...saved])
    }
    filter.undo.observe(saved)
    queueMicrotask(() => {
      if (stopped) return
      filter.refresh()
      filter.sessions?.reload()
      filter.renderManager?.()
    })
    return true
  }
  function error(reason) {
    if (stopped) return
    const text = copy(ctx)
    if (reason === "damaged") filter.damaged = true
    const title = text[reason] || text.saveError
    if (filter.warning !== title) ctx.toast?.show({ title, variant: "error" })
    filter.warning = title
    filter.renderManager?.()
  }
  let ready = false
  function receive(response, remove, restore) {
    if (stopped) return
    ready = true
    if (response.error) return error(response.error)
    filter.warning = undefined
    filter.damaged = false
    update(response.paths, remove, restore)
    return true
  }
  const unsubscribe = bridge && bridge.on("changed", local => {
    if (ready) receive(local)
  })
  if (bridge) {
    const initial = localPaths(hidden(ctx))
    pending = (async () => {
      receive(await bridge.initialize(initial))
    })().catch(error)
    pending.then(() => { if (!stopped) return publishCatalog(ctx, bridge) })
    filter.publish = () => { if (!stopped) publishCatalog(ctx, bridge) }
    filter.recover = () => {
      pending = pending.then(async () => {
        if (!stopped && filter.damaged && receive(await bridge.recover([]))) {
          ctx.toast?.show({title:copy(ctx).recovered,variant:"success"})
        }
      }).catch(error)
      return pending
    }
  }
  // Resolves true only when the selection was actually saved.
  filter.save = (remove, restore) => {
    if (!bridge) return Promise.resolve(update(null, remove, restore))
    const delta = { remove: localPaths(remove), restore: localPaths(restore) }
    pending = pending.then(async () => {
      if (stopped) return false
      const saved = delta.remove.length || delta.restore.length
        ? receive(await bridge.change(delta), remove, restore)
        : update(null, remove, restore)
      if (saved === true) filter.publish?.()
      return saved
    }).catch(error)
    return pending.then(saved => saved === true)
  }
  return () => {
    stopped = true
    filter.undo.invalidate()
    if (typeof unsubscribe === "function") unsubscribe()
  }
}

// In Desktop 2.5.1 projects.add resolves the chosen directories together via
// location.get. Observe just that batch, leaving the native picker in charge.
function watchAdd(ctx, filter) {
  let release = () => {}
  let stopped = false
  function arm() {
    release()
    if (!hidden(ctx).size) return
    const cleanup = []
    const finish = () => {
      for (const undo of cleanup.splice(0)) undo()
    }
    release = finish
    for (const server of ctx.servers.list()) {
      const location = ctx.servers.get(server)?.client.location
      if (!location || typeof location.get !== "function" || Object.isFrozen(location)) continue
      const original = location.get
      function resolve(...args) {
        const result = original.apply(this, args)
        const directory = args[0]?.location?.directory
        if (!directory || args[0].location.workspaceID) return result
        result.then(info => {
          if (stopped) return
          const removed = hidden(ctx)
          const restore = [directory, info?.project?.canonical].filter(Boolean)
            .map(path => key(server, path)).filter(id => removed.has(id))
          if (!restore.length) return
          finish()
          filter.save([], restore)
        }, () => {})
        return result
      }
      if (!Reflect.set(location, "get", resolve)) continue
      cleanup.push(() => {
        if (location.get === resolve) Reflect.set(location, "get", original)
      })
    }
    // Windows returns focus just before the native picker delivers its result.
    // Cancellation has no location request, so release the observer on focus too.
    let timeout = setTimeout(finish, 300000)
    const onFocus = () => {
      clearTimeout(timeout)
      timeout = setTimeout(finish, 200)
    }
    document.defaultView.addEventListener("focus", onFocus, { once: true })
    cleanup.push(() => {
      clearTimeout(timeout)
      document.defaultView.removeEventListener("focus", onFocus)
    })
  }
  function intent(event) {
    if (event.isComposing) return
    const target = event.target
    const keyboard = event.type === "keydown"
    if (keyboard && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "o") return arm()
    if (keyboard && event.key !== "Enter") return release()
    const active = keyboard && document.getElementById(target.getAttribute?.("aria-activedescendant") || "")
    const button = active || target.closest?.("button")
    const settings = button?.closest(".settings-tab-header-actions,.settings-project-empty-card")
    const projectsPage = settings?.closest(".settings-tab-header")?.nextElementSibling
      ?.querySelector(".settings-project-list,.settings-project-empty-card")
    if (button?.matches('[data-action="home-add-project"],[data-action="home-add-project-row"],.new-session-location-option[id$="-add"]') ||
      (settings && (settings.matches(".settings-project-empty-card") ||
        (projectsPage && settings.querySelector("button") === button) ||
        /^(añadir|agregar|abrir|add|open) (proyecto|project)$/i.test(button.textContent.trim())))) {
      arm()
    } else release()
  }
  document.addEventListener("click", intent, true)
  document.addEventListener("keydown", intent, true)
  return () => {
    stopped = true
    release()
    document.removeEventListener("click", intent, true)
    document.removeEventListener("keydown", intent, true)
  }
}

// Desktop 2.5.1 exposes no filter hook. Limit changes to known project rows.
function nativeFilter(ctx) {
  const card = '.settings-project-row-shell'
  const option = 'button.palette-menu-row[role="option"]'
  const home = '[data-component="home-project-row"]'
  const settingsGroup = ".project-settings-shared-trigger"
  const selector = `${card},${option},${home},${settingsGroup}`
  const homeLists = new Map()
  const masked = new Map()
  const observed = new Map()
  const counts = new Map()
  function remember(server, directory, name) {
    const id = key(server, directory)
    observed.set(id, { server, directory, name: name || observed.get(id)?.name, origin: ctx.servers.get(server)?.name })
    return id
  }
  function show(el) {
    const old = masked.get(el)
    if (!old) return
    el.style.setProperty("display", old.display, old.priority)
    masked.delete(el)
  }
  function mask(el, hide) {
    if (!hide) return show(el)
    if (masked.has(el)) return
    masked.set(el, { display: el.style.display, priority: el.style.getPropertyPriority("display") })
    el.style.setProperty("display", "none", "important")
  }
  function filterHome(button, saved) {
    const viewport = button.closest('[data-slot="home-projects-viewport"]')
    const row = button.closest("[data-home-row]")
    if (!viewport || !row) return
    // Home exposes only the displayed name, not the directory or server.
    if (!homeLists.has(viewport)) {
      homeLists.set(viewport, [])
      projects(ctx, observed, false).then(rows => {
        if (!homeLists.has(viewport) || !viewport.isConnected) return
        homeLists.set(viewport, rows)
        refresh()
      })
    }
    const name = button.querySelector('[data-slot="home-row-label"]')?.textContent.trim()
    const matches = homeLists.get(viewport).filter(project =>
      project.title === name || observed.get(project.key)?.name === name)
    // If two folders share a label, never hide one that should stay visible.
    mask(row, matches.length > 0 && matches.every(project => saved.has(project.key)))
  }
  function activate(el) {
    // Let OpenCode update its own active item and aria-activedescendant.
    const event = new MouseEvent("mousemove", { bubbles: true, movementX: 1 })
    if (!event.movementX) Object.defineProperty(event, "movementX", { value: 1 })
    el.dispatchEvent(event)
    el.scrollIntoView?.({ block: "nearest" })
  }
  function countOthers(badge, main, saved, server) {
    const trigger = badge.closest(settingsGroup)
    let state = counts.get(badge)
    if (!state) {
      state = { original: badge.textContent, active: null }
      counts.set(badge, state)
      projects(ctx, observed, false).then(rows => {
        if (counts.get(badge) !== state || !badge.isConnected) return
        state.active = server ? rows.filter(row => row.server === server) : rows
        refresh()
      })
    }
    // Settings mounts the second list only when expanded. Prefer its actual paths.
    const expanded = trigger?.nextElementSibling
    let others
    if (expanded?.matches(".settings-project-list")) {
      others = settingsKeys(expanded, server)
    } else {
      if (!state.active) return
      others = state.active.map(row => row.key).filter(id => !main.has(id))
    }
    const complete = others.length === Number(state.original)
    const remaining = others.filter(id => !saved.has(id)).length
    const text = complete ? String(remaining) : ""
    if (badge.textContent !== text) badge.textContent = text
    mask(trigger || badge.closest(option), complete && remaining === 0)
  }
  function settingsKeys(list, server) {
    if (!list?.matches(".settings-project-list")) return []
    return Array.from(list.querySelectorAll('[data-component="settings-project-card"] button[title]'),
      button => key(server, button.title))
  }
  function refresh() {
    for (const viewport of homeLists.keys()) if (!viewport.isConnected) homeLists.delete(viewport)
    for (const el of masked.keys()) if (!el.isConnected) show(el)
    for (const badge of counts.keys()) if (!badge.isConnected) counts.delete(badge)
    const saved = hidden(ctx)
    const local = ctx.servers.list().length === 1 ? ctx.servers.list()[0] : "sidecar"
    const lists = new Map()
    for (const el of document.querySelectorAll(selector)) {
      if (el.matches(settingsGroup)) {
        const badge = el.querySelector(".project-settings-shared-count")
        if (badge) countOthers(badge, new Set(settingsKeys(el.previousElementSibling, local)), saved, local)
        continue
      }
      if (el.matches(home)) {
        filterHome(el, saved)
        continue
      }
      if (el.matches(card)) {
        const button = el.querySelector('[data-component="settings-project-card"] button[title]')
        const path = button?.title
        mask(el, path && saved.has(remember(local, path, button.getAttribute("aria-label"))))
        continue
      }
      const list = el.closest('[role="listbox"]')
      if (!list) continue
      const badge = el.querySelector(".new-session-location-count")
      if (badge) {
        if (!lists.has(list)) lists.set(list, new Set())
        continue
      }
      const path = el.querySelector(".command-palette-description")?.textContent.trim()
      if (!path || !el.querySelector(".new-session-location-name")) {
        show(el)
        continue
      }
      // The encoded option ID includes the server key, which can itself contain colons.
      const server = ctx.servers.list().find(id => el.id.endsWith(encodeURIComponent(`project:${id}:${path}`)))
      const id = remember(server || local, path, el.querySelector(".palette-menu-title")?.textContent.trim())
      mask(el, saved.has(id))
      if (!lists.has(list)) lists.set(list, new Set())
      lists.get(list).add(id)
    }
    for (const [list, main] of lists) {
      const badge = list.querySelector(".new-session-location-count")
      if (badge) countOthers(badge, main, saved)
      if (!masked.has(list.querySelector("[data-active]"))) continue
      const first = Array.from(list.querySelectorAll(option)).find(el => !masked.has(el))
      if (first) activate(first)
    }
  }
  function keyboard(event) {
    if (!masked.size || event.isComposing || event.target.tagName !== "INPUT") return
    const list = document.getElementById(event.target.getAttribute("aria-controls") || "")
    if (!list || !list.querySelector(".new-session-location-name,.new-session-location-count")) return
    const all = Array.from(list.querySelectorAll(option))
    const visible = all.filter(el => !masked.has(el))
    if (all.length === visible.length) return
    const active = list.querySelector("[data-active]")
    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0
    if (!step && !(masked.has(active) && ["Enter","ArrowRight","ArrowLeft"].includes(event.key))) return
    event.preventDefault()
    event.stopImmediatePropagation()
    if (step && visible.length) {
      const i = visible.indexOf(active)
      const next = i < 0 ? (step > 0 ? 0 : visible.length - 1) : (i + step + visible.length) % visible.length
      activate(visible[next])
    }
  }
  const observer = new MutationObserver(records => {
    if (records.some(r => r.target.closest?.(selector) ||
      Array.from(r.addedNodes).some(n => n.matches?.(selector) || n.querySelector?.(selector)) ||
      (masked.size && r.removedNodes.length))) refresh()
  })
  observer.observe(document.documentElement, {
    subtree: true, childList: true, attributes: true, attributeFilter: ["data-active", "title"]
  })
  document.addEventListener("keydown", keyboard, true)
  refresh()
  return {
    observed,
    refresh,
    stop() {
      observer.disconnect()
      homeLists.clear()
      for (const [badge, state] of counts) badge.textContent = state.original
      counts.clear()
      document.removeEventListener("keydown", keyboard, true)
      for (const el of masked.keys()) show(el)
    }
  }
}

function manager(ctx, rows, filter) {
  const text = copy(ctx)
  function node(tag, text = "", style = "") {
    const el = document.createElement(tag)
    el.textContent = text
    el.style.cssText = style
    return el
  }
  const form = node("form", "", "display:grid;gap:12px;min-width:0;font-size:13px")
  const bar = "display:flex;align-items:center;gap:8px;flex-wrap:wrap"
  const footer = node("div", "", bar + ";justify-content:flex-end")
  const search = node("input", "", "width:100%;padding:8px 10px;border:1px solid color-mix(in srgb,currentColor 28%,transparent);border-radius:6px;background:transparent;color:inherit")
  search.type = "search"
  search.placeholder = text.search
  search.setAttribute("aria-label", search.placeholder)
  const period = node("select", "", "padding:6px 8px;border:1px solid color-mix(in srgb,currentColor 28%,transparent);border-radius:6px;background:transparent;color:inherit")
  period.setAttribute("aria-label", text.filter)
  for (const value of ["all", "1", "3", "6", "12", "missing"]) {
    const label = value === "all" ? text.filterAll : value === "missing" ? text.filterMissing :
      value === "1" ? text.filterUnusedOne : format(text.filterUnused, { count: value })
    const option = node("option", label)
    option.value = value
    period.append(option)
  }
  const list = node("div", "", "max-height:clamp(160px,48vh,540px);overflow:auto")
  const button = (text, action) => {
    const b = node("button", text, "padding:6px 10px;border-radius:6px;cursor:pointer;font-weight:500")
    b.type = "button"
    b.onclick = action
    return b
  }
  const selectAll = button("")
  const apply = button("")
  apply.type = "submit"
  apply.style.background = "color-mix(in srgb,currentColor 14%,transparent)"
  const clear = button(text.clear, () => {
    if (executing) return
    selected.clear()
    // Like any selection change, clearing drops a pending confirmation.
    if (busy) {
      attempt++
      return dismiss()
    }
    render()
  })
  const undo = button(text.undo, () => {
    const keys = filter.undo.keys()
    if (!keys.length) return
    filter.save([], keys).then(saved => {
      if (saved) filter.undo.invalidate()
      render()
    })
  })
  footer.append(undo, clear, apply)
  const notice = node("div")
  const recover = button(text.recover, () => filter.recover())
  // Opt-in session cleanup. A labelled checkbox role keeps it out of the project
  // checklist; it starts unchecked and resets whenever the selection changes.
  const toggle = button("", () => setCleanup(toggle.getAttribute("aria-checked") !== "true"))
  toggle.setAttribute("role", "checkbox")
  toggle.style.cssText += ";background:transparent;border:0;padding:0;text-align:start"
  const cleanupNote = node("small", "", "display:block;font-size:12px;opacity:.8")
  const cleanupRow = node("div", "", "display:grid;gap:2px")
  cleanupRow.append(toggle, cleanupNote)
  const panel = node("div", "", "display:grid;gap:8px;padding:10px;border:1px solid color-mix(in srgb,currentColor 28%,transparent);border-radius:6px")
  const panelText = node("p", "", "margin:0;white-space:pre-line;overflow-wrap:anywhere")
  const panelActions = node("div", "", bar + ";justify-content:flex-end")
  const panelConfirm = button("")
  panelActions.append(button(text.cancel, () => {
    if (executing) return
    attempt++
    dismiss()
  }), panelConfirm)
  panel.append(panelText, panelActions)
  panel.hidden = true
  form.append(notice, recover, search, period, selectAll, list, cleanupRow, panel, footer)
  const selected = new Set()
  function shown(saved) {
    const q = search.value.trim().toLowerCase()
    const mode = period.value
    const now = Date.now()
    return rows.filter(row => !saved.has(row.key) && `${row.title} ${row.description}`.toLowerCase().includes(q) &&
      (mode === "all" || (mode === "missing" ? row.archived : unused(row.active, Number(mode), now))))
  }
  selectAll.onclick = () => {
    if (executing) return
    for (const row of shown(hidden(ctx))) if (!row.global) selected.add(row.key)
    setCleanup(false)
    // Like a manual change, this drops a pending confirmation.
    if (busy) {
      attempt++
      return dismiss()
    }
    render()
  }
  let busy = false, executing = false, attempt = 0
  function setCleanup(on) {
    toggle.setAttribute("aria-checked", String(on))
    toggle.textContent = `${on ? "☑" : "☐"} ${text.cleanupOption}`
  }
  function cleanupTarget() {
    if (selected.size !== 1) return null
    const id = [...selected][0]
    const row = rows.find(r => r.key === id)
    const client = ctx.servers.get(row?.server)?.client
    if (!row || row.server !== "sidecar" || row.global || !row.id || row.ambiguous || row.sandboxes?.length ||
      typeof client?.session?.remove !== "function" || typeof ctx.sessions?.list !== "function") return null
    return { row, client }
  }
  function count() {
    apply.textContent = `${text.remove} (${selected.size})`
    apply.disabled = selected.size === 0 || busy
    clear.hidden = selected.size === 0
    apply.style.opacity = apply.disabled ? "0.55" : "1"
    const target = cleanupTarget()
    toggle.disabled = !target || busy
    if (!target) setCleanup(false)
    cleanupNote.textContent = selected.size && !target ? text.cleanupUnavailable : ""
  }
  function dismiss() {
    panel.hidden = true
    panelConfirm.onclick = null
    busy = false
    setCleanup(false)
    render()
  }
  async function hideKeys(requested) {
    const before = [...hidden(ctx)]
    const pending = filter.save(requested, [])
    render()
    const saved = await pending
    if (saved) filter.undo.record(before, [...hidden(ctx)], requested)
    render()
    return saved
  }
  function report(result) {
    const title = {
      deleted: () => format(text.cleanupDone, { count: result.deleted }),
      partial: () => format(text.cleanupPartial, result),
      unknown: () => text.cleanupUnknown,
      hiddenOnly: () => text.cleanupHiddenOnly,
      aborted: () => text[reasonKey(result.reason)],
    }[result.status]?.()
    if (title) ctx.toast?.show({ title, variant: result.status === "deleted" ? "success" : "error" })
  }
  async function confirmCleanup(target, requested) {
    busy = true
    count()
    const mine = ++attempt
    const { row, client } = target
    const scope = {
      local: true, projectID: row.id, directory: row.directory, sandboxes: row.sandboxes, ambiguous: false,
      protected: () => [...ctx.sessions.list(), ctx.sessions.current?.()].filter(Boolean).map(s => s.id),
    }
    const snapshot = await cleanup.preview(client, scope)
    if (!form.isConnected || mine !== attempt) return
    const ready = snapshot.ok && snapshot.total > 0
    panelText.textContent = ready
      ? format(text.cleanupConfirm, { count: snapshot.total, path: row.directory })
      : `${snapshot.ok ? text.cleanupNone : text[reasonKey(snapshot.reason)]}\n${row.directory}`
    panelConfirm.textContent = ready ? format(text.cleanupButton, { count: snapshot.total }) : text.remove
    panel.hidden = false
    panelConfirm.onclick = async () => {
      // One confirmation runs once, however often it is clicked.
      panelConfirm.onclick = null
      executing = true
      try {
        if (ready) report(await cleanup.execute(client, scope, snapshot, () => hideKeys(requested)))
        else await hideKeys(requested)
      } finally {
        executing = false
        dismiss()
      }
    }
  }
  // The native options popup takes its palette from color-scheme, not from the
  // text colour, so follow the theme through the luminance of the text.
  function matchTheme() {
    let scheme = ""
    try {
      const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/.exec(document.defaultView.getComputedStyle(period).color || "")
      if (rgb) {
        const [r, g, b] = rgb.slice(1).map(v => Number(v) / 255)
          .map(v => v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        scheme = 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.5 ? "dark" : "light"
      }
    } catch {}
    period.style.colorScheme = scheme
  }
  function render() {
    matchTheme()
    notice.hidden = !filter.warning
    notice.textContent = filter.warning || ""
    recover.hidden = !filter.damaged
    undo.hidden = !filter.undo?.keys().length
    const saved = hidden(ctx)
    for (const id of selected) if (saved.has(id)) selected.delete(id)
    const q = search.value.trim().toLowerCase()
    const visible = shown(saved)
    const more = visible.filter(row => !row.global && !selected.has(row.key)).length
    selectAll.textContent = format(text.selectAll, { count: more })
    selectAll.hidden = more === 0
    list.replaceChildren()
    for (const row of visible) {
      const label = node("label", "", "display:flex;align-items:center;gap:12px;padding:8px 4px;cursor:pointer")
      const box = node("input", "", "appearance:auto;width:16px;height:16px;flex:none")
      box.type = "checkbox"
      box.checked = selected.has(row.key)
      box.onchange = () => {
        if (box.checked) selected.add(row.key)
        else selected.delete(row.key)
        setCleanup(false)
        // A pending confirmation belongs to the previous selection: drop it.
        if (busy && !executing) {
          attempt++
          return dismiss()
        }
        count()
      }
      const name = node("span", row.title, "overflow-wrap:anywhere;min-width:0")
      name.append(node("small", row.description, "display:block;font-size:12px;opacity:.8"))
      label.append(box, name)
      list.append(label)
    }
    if (!list.childElementCount) list.append(node("p", q || period.value !== "all" ? text.noMatch : text.empty))
    count()
  }
  search.oninput = render
  period.onchange = render
  search.onkeydown = e => {
    if (e.key === "Enter" || e.key === "ArrowDown") {
      e.preventDefault()
      list.querySelector("input")?.focus()
    }
  }
  list.onkeydown = e => {
    if (!["ArrowDown", "ArrowUp"].includes(e.key)) return
    e.preventDefault()
    const label = e.target.closest("label")
    const next = e.key === "ArrowDown" ? label?.nextElementSibling : label?.previousElementSibling
    if (next) next.querySelector("input")?.focus()
    else if (e.key === "ArrowUp") search.focus()
  }
  form.onsubmit = e => {
    e.preventDefault()
    if (!selected.size || busy) return
    const requested = [...selected]
    const target = toggle.getAttribute("aria-checked") === "true" && cleanupTarget()
    if (target) confirmCleanup(target, requested)
    else hideKeys(requested)
  }
  setCleanup(false)
  filter.renderManager = () => {
    if (form.isConnected) render()
    else filter.renderManager = undefined
  }
  render()
  // Not connected yet on the first render: measure again once the page is.
  queueMicrotask(matchTheme)
  return form
}

exports.default = Plugin.define({
  icons: {
    manage: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
      <path d="M1.5 4H4m3 0h7.5M1.5 8h7.5m3 0h2.5M1.5 12H5m3 0h6.5"/>
      <circle cx="5.5" cy="4" r="1.5"/><circle cx="10.5" cy="8" r="1.5"/><circle cx="6.5" cy="12" r="1.5"/>
    </svg>`
  },
  stores: { hidden: Store.global(paths, []) },
  main(ctx) {
    // Only here: a window has no real Node modules, so never at the top level.
    const { createCatalog } = require("./catalog.cjs")
    const prefs = createPreferences()
    let active = true
    async function run(operation, recovery = false) {
      try {
        const paths = await prefs.retry(() => {
          if (!active) throw new Error("Unloaded")
          return operation()
        })
        return {paths, error:""}
      } catch (error) {
        const reason = error.code === "EEXIST" ? "locked" : recovery ? "recoveryError" :
          error instanceof SyntaxError ? "damaged" : "saveError"
        return {paths:[], error:reason}
      }
    }
    const provider = ctx.provide(preferences, {
      initialize: seed => run(() => prefs.initialize(seed)),
      change: delta => run(() => prefs.change(delta)),
      recover: () => run(prefs.recover, true),
      catalog: async ({ saved, projects }) => {
        try {
          createCatalog(prefs.directory).write(projects, saved)
          return { error: "" }
        } catch {
          return { error: "saveError" }
        }
      },
    })
    const stop = prefs.watch(async () => {
      const current = await run(prefs.read)
      if (active) provider.emit("changed", current)
    })
    return () => { active = false; stop() }
  },
  setup(ctx) {
    // First, so session lists that mount meanwhile already pass through it.
    const sessions = sessionFilter(ctx)
    const filter = nativeFilter(ctx)
    filter.sessions = sessions
    const stopSync = syncPreferences(ctx, filter)
    const stopWatching = watchAdd(ctx, filter)
    // Only in a window: main gets an inert placeholder for solid-js.
    const { untrack } = require("solid-js")
    async function show(target) {
      const text = copy(ctx)
      if (await filter.save([], [target])) {
        filter.undo.invalidate()
        ctx.toast?.show({ title: text.restored, variant: "success" })
      }
    }
    async function hide(target) {
      const text = copy(ctx)
      const before = [...hidden(ctx)]
      const saved = await filter.save([target], [])
      if (!saved) return
      filter.undo.record(before, [...hidden(ctx)], [target])
      ctx.toast?.show({
        title: text.menuHidden,
        variant: "success",
        actions: [{
          label: text.undoShort,
          async run() {
            if (!filter.undo.keys().includes(target)) return
            if (await filter.save([], [target])) filter.undo.invalidate()
          }
        }]
      })
    }
    ctx.add(Slot, {
      at: "session.location.menu",
      // The slot renders once and a newly routed session arrives through the
      // same input, so every read goes through input.session.
      render(input) {
        const target = () => menuTarget(ctx, input.session)
        return () => {
          if (!target()) return null
          return untrack(() => ctx.ui.MenuItem({
            get label() {
              const id = target()
              return id && hidden(ctx).has(id) ? copy(ctx).menuShow : copy(ctx).menuHide
            },
            onSelect() {
              const id = target()
              if (id) return hidden(ctx).has(id) ? show(id) : hide(id)
            }
          }))
        }
      }
    })
    ctx.add(SettingsPage, {
      id: "opencode-tidy",
      get title() { return copy(ctx).title },
      icon: ctx.icons.manage,
      render() {
        const content = document.createElement("div")
        const text = copy(ctx)
        content.textContent = text.loading
        filter.publish?.()
        projects(ctx, filter.observed, true).then(rows => {
          if (rows.length || filter.recover) content.replaceChildren(manager(ctx, rows, filter))
          else content.textContent = text.empty
        }).catch(() => {
          content.textContent = text.error
        })
        return ctx.ui.SettingsLayout({
          title: text.title,
          description: text.hint,
          children: content
        })
      }
    })
    return () => {
      // First: if another part fails to stop, session lists are restored anyway.
      sessions.stop()
      stopWatching()
      stopSync()
      filter.stop()
    }
  }
})

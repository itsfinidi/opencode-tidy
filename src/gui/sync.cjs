"use strict"
const { createUndo } = require("../core.cjs")
const { toRows, catalogEntries } = require("./model.cjs")

const LOCAL = { server: "local" }
const RPC = "opencode-tidy"
const MAX = 5000 // The RPC's limit per list.
const DELAYS = [0.5, 1, 2, 4, 8], LATER = 30 // Seconds between attempts to load.
const CHECK = 60 // Seconds between checks for changes that no event announced.

// The state the page and the project menu share. Tidy's server part owns the
// list; this only reads it, asks for changes and applies the answers.
function createSync({ ctx, marks, task }) {
  const Server = ctx.GetService("Server"), Sessions = ctx.GetService("Sessions"), Tabs = ctx.GetService("Tabs")
  const App = ctx.GetService("App")
  const changed = ctx.CreateSignal()
  const undo = createUndo()
  let status = "loading", writable = false, error = "", rows = []
  let projects = [], paths = []
  let latest = 0, saving = Promise.resolve(), queued = false, due = false

  async function rpc(method, input) {
    try {
      const response = await Server.RpcAsync(RPC, method, input, LOCAL)
      return response.ok ? response.json?.output : undefined
    } catch { return undefined }
  }
  async function listProjects() {
    try {
      const response = await Server.RequestAsync("GET", "/api/project?archived=true", undefined, LOCAL)
      const list = response.ok ? response.json?.data ?? response.json : undefined
      return Array.isArray(list) ? list : undefined
    } catch { return undefined }
  }
  // An answer with an error carries no list: keep what is applied and say why.
  function accept(reply) {
    status = "ready"
    writable = reply.writable
    error = reply.error
    if (!error) {
      paths = reply.paths
      undo.observe(paths)
    }
    rows = toRows(projects, paths)
    if (!error) {
      marks.apply({ rows, projects, hidden: new Set(paths) })
    }
    changed.Fire()
    return !error
  }
  // Writable servers return the whole list. Read-only servers return only
  // matches for the supplied paths, so collect every page before applying it.
  async function readState(list, attempt) {
    const known = list.map(project => project?.canonical).filter(path => typeof path === "string")
    const paths = new Set()
    for (let offset = 0; ; offset += MAX) {
      const reply = await rpc("state", { projects: known.slice(offset, offset + MAX) })
      if (attempt !== latest || !reply || reply.error || reply.writable) return reply
      for (const path of reply.paths) paths.add(path)
      if (offset + MAX >= known.length) return { ...reply, paths: [...paths] }
    }
  }
  // A newer load or a finished save makes this answer old, and it is dropped.
  async function refresh() {
    const attempt = ++latest
    const list = await listProjects()
    if (attempt !== latest) return
    const reply = list && await readState(list, attempt)
    if (attempt !== latest) return
    if (!reply) {
      if (status === "ready" && !error) {
        error = "error"
        changed.Fire()
      }
      return
    }
    projects = list
    // Never give a partial catalog a fresh timestamp.
    if (accept(reply) && writable) {
      const entries = catalogEntries(projects)
      if (entries.length <= MAX) rpc("catalog", { projects: entries })
    }
  }
  // OpenCode can announce several projects at once.
  function refreshSoon() {
    if (due) return
    due = true
    task.delay(1, () => {
      due = false
      refresh()
    })
  }
  async function load(failures = 0) {
    await refresh()
    // OpenCode may unload an idle folder and Tidy's watcher with it, so events
    // alone could leave this window behind.
    if (status === "ready") return task.delay(CHECK, () => { load() })
    failures++
    if (failures === DELAYS.length) {
      status = "unavailable"
      changed.Fire()
    }
    task.delay(DELAYS[failures - 1] ?? LATER, () => { load(failures) })
  }
  // Saves run one at a time, so each one sees the result of the previous one.
  function save(run) {
    const result = saving.then(async () => {
      if (status !== "ready" || !writable) return false
      const reply = await run()
      if (reply && !reply.error) {
        latest++
        return accept(reply)
      }
      // A failed save says nothing about the list: keep it, and only explain.
      if (reply?.error === "readOnly") writable = false
      else error = reply?.error || "saveError"
      changed.Fire()
      return false
    })
    saving = result.catch(() => {})
    return result
  }
  const change = (hide, show) => save(() => rpc("change", { hide, show }))

  function followSessions() {
    if (queued || status !== "ready") return
    queued = true
    task.defer(() => {
      queued = false
      marks.applySessions()
    })
  }
  return {
    changed,
    state: () => ({ status, rows, projects, writable, error }),
    start() {
      Sessions.Changed.Connect(followSessions)
      Sessions.RoutedChanged.Connect(followSessions)
      Tabs.Changed.Connect(followSessions)
      Server.OnEvent(`rpc.${RPC}.changed`, LOCAL).Connect(() => { refresh() })
      // A new project is announced only by its first session. Moving between
      // settings pages is not announced at all in 2.6.7, only opening Settings.
      for (const event of ["session.created", "project.updated"]) Server.OnEvent(event, LOCAL).Connect(refreshSoon)
      Server.Connected.Connect(connected => { if (connected) refresh() })
      App.RouteChanged.Connect(route => { if (route?.kind === "settings") refresh() })
      ctx.FocusChanged.Connect(focused => { if (focused) refresh() })
      load()
    },
    refresh,
    async hide(requested) {
      let added = []
      const saved = await save(async () => {
        const reply = await rpc("change", { hide: requested, show: [] })
        added = reply?.added ?? []
        return reply
      })
      // Hiding what was already hidden leaves the previous undo in place.
      if (saved && added.length) {
        undo.record([], paths, added)
        changed.Fire()
      }
      return saved && added
    },
    show: requested => change([], requested),
    canUndo: () => undo.keys().length > 0,
    async undo() {
      const keys = undo.keys()
      if (!keys.length || !await change([], keys)) return false
      undo.invalidate()
      changed.Fire()
      return true
    },
    recover: () => save(() => rpc("recover", {})),
  }
}

module.exports = { createSync }

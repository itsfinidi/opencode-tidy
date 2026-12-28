"use strict"
const { createUndo, normalize } = require("../core.cjs")
const { toRows, catalogEntries } = require("./model.cjs")

const LOCAL = { server: "local" }
const RPC = "opencode-tidy"
const MAX = 5000 // The RPC's limit per list.
const DELAYS = [0.5, 1, 2, 4, 8], LATER = 30 // Seconds between attempts to load.

// The state the page and the project menu share. Tidy's server part owns the
// list; this only reads it, asks for changes and applies the answers.
function createSync({ ctx, marks, task }) {
  const Server = ctx.GetService("Server"), Sessions = ctx.GetService("Sessions"), Tabs = ctx.GetService("Tabs")
  const changed = ctx.CreateSignal()
  const undo = createUndo()
  let status = "loading", writable = false, error = "", rows = []
  let projects = [], paths = []
  let latest = 0, saving = Promise.resolve(), queued = false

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
      if (writable) rpc("catalog", { projects: catalogEntries(projects).slice(0, MAX) })
    }
    changed.Fire()
    return !error
  }
  // A newer load or a finished save makes this answer old, and it is dropped.
  async function refresh() {
    const attempt = ++latest
    const list = await listProjects()
    if (!list) return
    const known = list.map(project => project?.canonical).filter(path => typeof path === "string")
    const reply = await rpc("state", { projects: known.slice(0, MAX) })
    if (attempt !== latest || !reply) return
    projects = list
    accept(reply)
  }
  async function load(failures = 0) {
    await refresh()
    if (status === "ready") return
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
      // OpenCode may unload an idle folder and Tidy's watcher with it.
      ctx.FocusChanged.Connect(focused => { if (focused) refresh() })
      load()
    },
    refresh,
    async hide(requested) {
      let before
      const saved = await save(() => {
        before = paths
        return rpc("change", { hide: requested, show: [] })
      })
      if (saved) {
        undo.record(before, paths, requested.map(normalize))
        changed.Fire()
      }
      return saved
    },
    show: requested => change([], requested),
    canUndo: path => path === undefined ? undo.keys().length > 0 : undo.keys().includes(path),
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

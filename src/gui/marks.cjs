"use strict"
const { sessionsToHide } = require("./model.cjs")

const LOCAL = "local"
const HIDE = { hideFromList: true }

// The only place that asks OpenCode to hide something. OpenCode keeps these
// marks in memory and drops them with the plugin, so nothing outlives Tidy.
function createMarks(ctx, task) {
  const Sessions = ctx.GetService("Sessions")
  // Hiding projects is newer than hiding sessions: older versions throw here.
  let Projects = null
  try { Projects = ctx.GetService("Projects") } catch {}
  const canHideProjects = typeof Projects?.SetOwner === "function"
  const projects = new Map(), sessions = new Set()
  // OpenCode 2.6.7 keeps the sidebar as it was after a session's mark changes. It
  // draws the list again when a slot of the sidebar does, just after the change.
  const redraw = ctx.CreateSignal()
  ctx.AddSlot({ id: "redraw", at: "sidebar.footer", render() { redraw.Version(); return null } })
  let current = { projects: [], hidden: new Set() }

  // Hiding a session also hides its tab, so open ones are left alone.
  function applySessions() {
    if (!current.hidden.size && !sessions.size) return
    const keep = new Set(Sessions.Open().map(session => session.id))
    const routed = Sessions.Routed()
    if (routed) keep.add(routed.id)
    const wanted = sessionsToHide(Sessions.List({ server: LOCAL }), current.projects, current.hidden, keep)
    let changed = false
    for (const id of [...sessions]) {
      if (wanted.has(id)) continue
      changed = true
      sessions.delete(id)
      Sessions.SetOwner(id, null)
    }
    for (const id of wanted) {
      if (sessions.has(id)) continue
      changed = true
      sessions.add(id)
      Sessions.SetOwner(id, HIDE)
    }
    if (changed) task.delay(0.1, () => redraw.Fire())
  }
  function applyProjects(rows) {
    if (!canHideProjects) return
    const wanted = new Map(rows.filter(row => row.hidden).map(row => [row.path, row.directory]))
    for (const [path, directory] of [...projects]) {
      if (wanted.get(path) === directory) continue
      projects.delete(path)
      Projects.SetOwner(directory, undefined, LOCAL)
    }
    for (const [path, directory] of wanted) {
      if (projects.has(path)) continue
      projects.set(path, directory)
      Projects.SetOwner(directory, HIDE, LOCAL)
    }
  }
  return {
    canHideProjects,
    applySessions,
    apply({ rows, projects: list, hidden }) {
      current = { projects: list, hidden }
      applyProjects(rows)
      applySessions()
    },
  }
}

module.exports = { createMarks }

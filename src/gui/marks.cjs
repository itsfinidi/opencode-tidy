"use strict"
const { sessionsToHide } = require("./model.cjs")

const LOCAL = "local"
const HIDE = { hideFromList: true }

// The only place that asks OpenCode to hide something. OpenCode keeps these
// marks in memory and drops them with the plugin, so nothing outlives Tidy.
function createMarks(ctx) {
  const Sessions = ctx.GetService("Sessions")
  // Hiding projects is newer than hiding sessions: older versions throw here.
  let Projects = null
  try { Projects = ctx.GetService("Projects") } catch {}
  const canHideProjects = typeof Projects?.SetOwner === "function"
  const projects = new Map(), sessions = new Set()
  let current = { projects: [], hidden: new Set() }

  // Hiding a session also hides its tab, so open ones are left alone.
  function applySessions() {
    const keep = new Set(Sessions.Open().map(session => session.id))
    const routed = Sessions.Routed()
    if (routed) keep.add(routed.id)
    const wanted = sessionsToHide(Sessions.List({ server: LOCAL }), current.projects, current.hidden, keep)
    for (const id of [...sessions]) {
      if (wanted.has(id)) continue
      sessions.delete(id)
      Sessions.SetOwner(id, null)
    }
    for (const id of wanted) {
      if (sessions.has(id)) continue
      sessions.add(id)
      Sessions.SetOwner(id, HIDE)
    }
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

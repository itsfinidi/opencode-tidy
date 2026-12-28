"use strict"
const { normalize, unused } = require("../core.cjs")

// The rules of the Desktop part. No host access, so every rule is testable.
const base = directory => directory.split(/[\\/]/).filter(Boolean).pop() || directory
const isGlobal = project => project.id === "global" || project.canonical === "/"

// One row per folder. An unarchived project wins, then the most recent one. A
// hidden folder that OpenCode no longer lists keeps a row, so it can be shown.
function toRows(projects, hiddenPaths) {
  const hidden = new Set(hiddenPaths), rows = new Map()
  for (const project of projects) {
    if (!project || typeof project.canonical !== "string" || !project.canonical) continue
    const path = normalize(project.canonical), global = isGlobal(project)
    const row = {
      path, directory: project.canonical, name: global ? "" : project.name || base(project.canonical), global,
      archived: !!project.time?.archived, active: project.time?.active || 0, hidden: hidden.has(path),
    }
    const known = rows.get(path)
    if (!known || (known.archived !== row.archived ? known.archived : known.active < row.active)) rows.set(path, row)
  }
  for (const path of hidden) {
    if (rows.has(path)) continue
    const global = path === "/"
    rows.set(path, { path, directory: path, name: global ? "" : base(path), global, archived: false, active: 0, hidden: true })
  }
  return [...rows.values()].sort((a, b) => Number(a.archived) - Number(b.archived) || b.active - a.active)
}

function visibleRows(rows, { view, query, filter, now }) {
  const text = query.trim().toLowerCase()
  return rows.filter(row => row.hidden === (view === "hidden") && `${row.name} ${row.directory}`.toLowerCase().includes(text) &&
    (view === "hidden" || filter === "all" || (filter === "missing" ? row.archived : unused(row.active, Number(filter), now))))
}

function selectable(rows, selected) {
  return rows.filter(row => !row.global && !selected.has(row.path)).map(row => row.path)
}

// Decide by project ID. Only an unknown project, or a folder with two project
// IDs, falls back to an exact folder match: never a path prefix.
function sessionsToHide(sessions, projects, hiddenPaths, keep) {
  const marked = new Set()
  if (!hiddenPaths.size) return marked
  const folders = new Map(), byId = new Map()
  for (const project of projects) {
    if (!project?.id || typeof project.canonical !== "string") continue
    const path = normalize(project.canonical)
    if (!folders.has(path)) folders.set(path, new Set())
    folders.get(path).add(project.id)
    byId.set(project.id, byId.has(project.id) && byId.get(project.id) !== path ? null : path)
  }
  for (const session of sessions) {
    if (keep.has(session.id)) continue
    const own = byId.get(session.projectId)
    const path = own && folders.get(own).size === 1 ? own :
      typeof session.directory === "string" ? normalize(session.directory) : undefined
    if (hiddenPaths.has(path)) marked.add(session.id)
  }
  return marked
}

// The row a session's project menu acts on. Nothing for Global, another server,
// an unknown project or a project ID that covers two folders.
function menuRow(session, projects, rows) {
  if (!session?.projectId || session.projectId === "global" || session.serverId !== "local") return undefined
  const folders = new Set(projects.filter(project => project?.id === session.projectId && typeof project.canonical === "string")
    .map(project => normalize(project.canonical)))
  return folders.size === 1 ? rows.find(row => folders.has(row.path) && !row.global) : undefined
}

function catalogEntries(projects) {
  return projects.filter(project => project?.canonical && !isGlobal(project) && !project.time?.archived && !project.workspaceID)
    .map(project => ({ path: project.canonical, name: project.name || "", lastUsed: project.time?.active || 0 }))
}

module.exports = { toRows, visibleRows, selectable, sessionsToHide, menuRow, catalogEntries }

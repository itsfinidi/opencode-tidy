"use strict"

// Session deletion is separate from visibility. OpenCode 2.5.1 session.remove
// interrupts a running session and recursively deletes its children, so only
// offer a cascade whose every member is verified to belong to one exact folder.
// Bundled as a leaf module: receive helpers instead of requiring siblings.
function createCleanup(normalize) {
  const pageSize = 200
  const maxPages = 500
  class Blocked extends Error {
    constructor(reason) {
      super(reason)
      this.reason = reason
    }
  }
  const valid = s => typeof s?.id === "string" && s.id && typeof s.projectID === "string" &&
    typeof s.location?.directory === "string"
  function supported(client) {
    const api = client?.session
    return !!api && ["list", "active", "remove"].every(name => typeof api[name] === "function")
  }
  async function all(client, input) {
    const rows = [], cursors = new Set()
    let cursor
    for (let page = 0; page < maxPages; page++) {
      const response = await client.session.list({ ...input, limit: pageSize, ...(cursor ? { cursor } : {}) })
      if (!response || !Array.isArray(response.data)) throw new Blocked("unverifiable")
      rows.push(...response.data)
      const next = response.cursor?.next
      if (!next) return rows
      if (cursors.has(next)) throw new Blocked("incomplete")
      cursors.add(next)
      cursor = next
    }
    throw new Blocked("incomplete")
  }
  async function inspect(client, scope) {
    if (!scope?.local) throw new Blocked("remote")
    const directory = normalize(String(scope.directory || ""))
    if (!scope.projectID || scope.projectID === "global" || !directory || directory === "/") throw new Blocked("global")
    if (scope.sandboxes?.length) throw new Blocked("worktree")
    if (scope.ambiguous) throw new Blocked("ambiguous")
    if (!supported(client) || typeof scope.protected !== "function") throw new Blocked("unsupported")
    const project = await all(client, { project: scope.projectID })
    for (const s of project) if (!valid(s) || s.projectID !== scope.projectID) throw new Blocked("unverifiable")
    const inside = project.filter(s => normalize(s.location.directory) === directory)
    const ids = new Set(inside.map(s => s.id))
    if (ids.size !== inside.length) throw new Blocked("unverifiable")
    // A session in this folder under a parent elsewhere, or a child elsewhere
    // under a session here, would make the cascade cross the folder boundary.
    if (inside.some(s => s.parentID && !ids.has(s.parentID))) throw new Blocked("crossScope")
    if (project.some(s => s.parentID && ids.has(s.parentID) && !ids.has(s.id))) throw new Blocked("crossScope")
    const roots = inside.filter(s => !s.parentID).map(s => s.id).sort()
    // Walk children the way the server will when it removes each root.
    const cascade = new Set()
    const queue = [...roots]
    while (queue.length) {
      const id = queue.shift()
      if (cascade.has(id)) throw new Blocked("unverifiable")
      cascade.add(id)
      for (const child of await all(client, { parentID: id })) {
        if (!valid(child) || child.parentID !== id) throw new Blocked("unverifiable")
        if (child.projectID !== scope.projectID || normalize(child.location.directory) !== directory) {
          throw new Blocked("crossScope")
        }
        if (!ids.has(child.id)) throw new Blocked("incomplete")
        queue.push(child.id)
      }
    }
    if (cascade.size !== ids.size) throw new Blocked("incomplete")
    const active = await client.session.active()
    if (!active || typeof active !== "object") throw new Blocked("unverifiable")
    for (const id of cascade) if (Object.hasOwn(active, id)) throw new Blocked("active")
    const open = new Set(scope.protected())
    for (const id of cascade) if (open.has(id)) throw new Blocked("current")
    const sorted = [...cascade].sort()
    return { ok: true, projectID: scope.projectID, directory, roots, ids: sorted, total: sorted.length }
  }
  async function preview(client, scope) {
    try {
      return await inspect(client, scope)
    } catch (error) {
      return { ok: false, reason: error instanceof Blocked ? error.reason : "unverifiable" }
    }
  }
  const same = (a, b) => a.ok && b?.ok && a.projectID === b.projectID && a.directory === b.directory &&
    a.ids.join("\n") === b.ids.join("\n") && a.roots.join("\n") === b.roots.join("\n")
  // saveHide() must resolve true only once visibility is saved.
  async function execute(client, scope, snapshot, saveHide) {
    let check = await preview(client, scope)
    if (!check.ok) return { status: "aborted", reason: check.reason }
    if (!snapshot?.ok || !snapshot.total || !same(check, snapshot)) return { status: "aborted", reason: "changed" }
    if (await saveHide() !== true) return { status: "hideFailed" }
    check = await preview(client, scope)
    if (!same(check, snapshot)) return { status: "hiddenOnly", reason: check.ok ? "changed" : check.reason }
    let failed = false
    for (const sessionID of snapshot.roots) {
      try {
        await client.session.remove({ sessionID })
      } catch {
        failed = true
        break
      }
    }
    let remaining
    try {
      const present = new Set((await all(client, { project: snapshot.projectID })).map(s => s?.id))
      remaining = snapshot.ids.filter(id => present.has(id)).length
    } catch {
      return { status: "unknown" }
    }
    const deleted = snapshot.total - remaining
    return { status: failed || remaining ? "partial" : "deleted", deleted, remaining }
  }
  return { preview, execute }
}

const reasons = {
  remote: "cleanupUnavailable", global: "cleanupUnavailable", worktree: "cleanupUnavailable",
  ambiguous: "cleanupUnavailable", unsupported: "cleanupUnavailable",
  active: "cleanupActive", current: "cleanupActive", changed: "cleanupChanged",
}
function reasonKey(reason) {
  return reasons[reason] || "cleanupUnverified"
}

module.exports = { createCleanup, reasonKey }

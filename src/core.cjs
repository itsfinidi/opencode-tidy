"use strict"

// Keep the original Windows identity format for existing Desktop preferences.
function normalize(directory) {
  if (/^(?:[a-z]:[\\/]|[\\/]{2}[^/\\])/i.test(directory)) {
    return directory.replaceAll("\\", "/").replace(/\/+$/, "").toLowerCase()
  }
  return directory === "/" ? directory : directory.replace(/\/+$/, "")
}

function key(server, directory) {
  return JSON.stringify([server, normalize(directory)])
}

// True when a project was last used before the same calendar moment `months`
// months before `now`, or has no usable last-used time. UTC keeps it identical
// on every machine.
function unused(lastUsed, months, now) {
  if (!Number.isFinite(lastUsed) || lastUsed <= 0) return true
  const limit = new Date(now)
  limit.setUTCMonth(limit.getUTCMonth() - months)
  return lastUsed < limit.getTime()
}

function localPaths(keys) {
  const paths = []
  for (const id of keys) {
    try {
      const [server, path] = JSON.parse(id)
      if (server === "sidecar" && typeof path === "string" && path) paths.push(path)
    } catch { /* Ignore unknown entries from another plugin version. */ }
  }
  return paths
}

// Remembers only what the last successful hide added, so undo never restores a
// project that was already hidden or that someone else restored meanwhile.
function createUndo() {
  let pending = []
  return {
    record(before, after, requested) {
      const previous = new Set(before), current = new Set(after)
      pending = [...new Set(requested)].filter(id => current.has(id) && !previous.has(id))
    },
    observe(current) {
      const hidden = new Set(current)
      if (pending.some(id => !hidden.has(id))) pending = []
    },
    invalidate() { pending = [] },
    keys() { return [...pending] },
  }
}

module.exports = { key, normalize, unused, localPaths, createUndo }

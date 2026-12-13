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

module.exports = { key, normalize, localPaths }

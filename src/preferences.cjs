"use strict"

// Only Desktop's main process and the local TUI access the preferences file.
function createPreferences(directory) {
  const fs = require("node:fs")
  const { join } = require("node:path")
  const dir = directory || join(require("node:os").homedir(), ".opencode-tidy")
  const file = join(dir, "projects.json")
  const lock = file + ".lock"
  function read() {
    let paths
    try {
      paths = JSON.parse(fs.readFileSync(file, "utf8"))
    } catch (error) {
      if (error.code === "ENOENT") return []
      throw error
    }
    if (!Array.isArray(paths) || !paths.every(p => typeof p === "string" && p)) {
      throw new Error("Invalid OpenCode Tidy preferences")
    }
    return paths
  }
  function change({ remove, restore }) {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
    // Fail on contention instead of overwriting another process's selection.
    const fd = fs.openSync(lock, "wx", 0o600)
    let closed = false
    try {
      const next = new Set(read())
      for (const path of remove) next.add(path)
      for (const path of restore) next.delete(path)
      fs.writeFileSync(fd, JSON.stringify([...next]) + "\n")
      fs.closeSync(fd)
      closed = true
      fs.renameSync(lock, file)
      return [...next]
    } catch (error) {
      if (!closed) fs.closeSync(fd)
      fs.unlinkSync(lock)
      throw error
    }
  }
  function initialize(seed) {
    if (fs.existsSync(file)) return read()
    return change({remove: seed, restore: []})
  }
  function watch(callback) {
    // watchFile reports a missing file on subscription. It is not a user reset.
    const changed = stat => { if (stat.nlink > 0) callback() }
    fs.watchFile(file, { persistent: false, interval: 800 }, changed)
    return () => fs.unwatchFile(file, changed)
  }
  return { read, change, watch, initialize }
}

module.exports = { createPreferences }

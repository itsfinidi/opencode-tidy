"use strict"

const ABANDONED = 60 * 1000 // Tidy holds its lock for milliseconds.
const HOUR = 60 * 60 * 1000 // How long /tidy-remote allows changes.

// Shared by local clients and the visibility engine.
function createPreferences(directory, now = Date.now) {
  const fs = require("node:fs")
  const { join } = require("node:path")
  const dir = directory || join(require("node:os").homedir(), ".opencode-tidy")
  const file = join(dir, "projects.json")
  const lock = file + ".lock"
  const backup = file + ".bak"
  const settings = join(dir, "settings.json")
  const { randomUUID } = require("node:crypto")
  function validate(paths) {
    if (!Array.isArray(paths) || !paths.every(p => typeof p === "string" && p)) {
      throw new SyntaxError("Invalid OpenCode Tidy preferences")
    }
    return paths
  }
  function read() {
    try {
      return validate(JSON.parse(fs.readFileSync(file, "utf8")))
    } catch (error) {
      if (error.code === "ENOENT") return []
      throw error
    }
  }
  async function retry(operation) {
    for (let delay = 20; ; delay *= 2) {
      try { return operation() }
      catch (error) {
        if (error.code !== "EEXIST" || error.path !== lock || delay > 160) throw error
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
  }
  // A client that dies while saving leaves its lock behind. Moving it aside
  // before deleting it means that, of two clients clearing the same lock, only
  // one succeeds. A slow writer notices in ownsLock() and saves nothing.
  function clearAbandoned() {
    const stat = path => fs.lstatSync(path, { bigint: true, throwIfNoEntry: false })
    const seen = stat(lock)
    // The absolute difference also covers a clock that was set back.
    if (!seen?.isFile() || Math.abs(Date.now() - Number(seen.mtimeMs)) < ABANDONED) return false
    const aside = lock + "." + randomUUID()
    try { fs.renameSync(lock, aside) } catch { return false }
    const moved = stat(aside)
    const same = moved && moved.dev === seen.dev && moved.ino === seen.ino && moved.mtimeNs === seen.mtimeNs
    // Someone else cleared it first and this is their new lock: give it back.
    if (!same) try { fs.linkSync(aside, lock) } catch {}
    fs.unlinkSync(aside)
    return same
  }
  function acquire() {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
    try { return fs.openSync(lock, "wx", 0o600) }
    catch (error) { if (error.code !== "EEXIST" || !clearAbandoned()) throw error }
    return fs.openSync(lock, "wx", 0o600)
  }
  function commit(prepare) {
    const fd = acquire()
    let owner
    function ownsLock() {
      const current = fs.lstatSync(lock, { bigint: true, throwIfNoEntry: false })
      return owner && current && owner.dev === current.dev && owner.ino === current.ino
    }
    let closed = false
    try {
      owner = fs.fstatSync(fd, { bigint: true })
      const next = prepare(ownsLock)
      fs.writeFileSync(fd, JSON.stringify(next) + "\n")
      fs.closeSync(fd)
      closed = true
      if (!ownsLock()) throw new Error("Preference lock replaced")
      fs.renameSync(lock, file)
      return next
    } catch (error) {
      if (!closed) fs.closeSync(fd)
      if (ownsLock()) fs.unlinkSync(lock)
      throw error
    }
  }
  // The backup mirrors the last list Tidy saved, so recovery returns to the
  // state just before the file was damaged. Written under the lock.
  function keep(paths) {
    const temp = backup + "." + randomUUID()
    fs.writeFileSync(temp, JSON.stringify(paths) + "\n", {flag:"wx",mode:0o600})
    try { fs.renameSync(temp, backup) }
    catch (error) { fs.unlinkSync(temp); throw error }
  }
  // `expected` and `plan(previous)` run under the lock, before anything is
  // saved. plan returns { remove, restore } or throws to abort the write.
  function change({ remove, restore, expected, plan }) {
    return commit(ownsLock => {
      const previous = read()
      if (expected && (previous.length !== expected.length || previous.some((path, i) => path !== expected[i]))) {
        throw Object.assign(new Error("Preferences changed"), { code: "TIDY_CONFLICT" })
      }
      if (plan) ({ remove, restore } = plan(previous))
      const next = new Set(previous)
      for (const path of remove) next.add(path)
      for (const path of restore) next.delete(path)
      const paths = validate([...next])
      if (!ownsLock()) throw new Error("Preference lock replaced")
      keep(paths)
      return paths
    })
  }
  // Holds the same lock without saving the list, for Tidy's own side files.
  function exclusive(operation) {
    const fd = acquire()
    let owner
    try {
      owner = fs.fstatSync(fd, { bigint: true })
      return operation()
    } finally {
      fs.closeSync(fd)
      const current = fs.lstatSync(lock, { bigint: true, throwIfNoEntry: false })
      if (owner && current && owner.dev === current.dev && owner.ino === current.ino) fs.unlinkSync(lock)
    }
  }
  // Off unless the file names an end within the next hour, so neither damage
  // nor a changed clock ever allows more.
  function remoteChanges() {
    try {
      const until = JSON.parse(fs.readFileSync(settings, "utf8"))?.remoteChangesUntil
      return Number.isFinite(until) && until > now() && until <= now() + HOUR
    } catch { return false }
  }
  function setRemoteChanges(allowed) {
    exclusive(() => {
      const temp = settings + "." + randomUUID()
      fs.writeFileSync(temp, JSON.stringify({ remoteChangesUntil: allowed ? now() + HOUR : 0 }) + "\n", {flag:"wx",mode:0o600})
      try { fs.renameSync(temp, settings) }
      catch (error) { fs.unlinkSync(temp); throw error }
    })
  }
  function recover() {
    return commit(() => {
      const data = fs.readFileSync(file)
      try { validate(JSON.parse(data.toString("utf8"))) }
      catch (error) {
        if (!(error instanceof SyntaxError)) throw error
        const previous = validate(JSON.parse(fs.readFileSync(backup, "utf8")))
        fs.writeFileSync(file + ".damaged." + randomUUID(), data, {flag:"wx",mode:0o600})
        return previous
      }
      throw new Error("Preferences are valid")
    })
  }
  function watch(callback) {
    // watchFile reports a missing file on subscription. It is not a user reset.
    const changed = (stat, previous) => { if (stat.nlink || previous.nlink) callback() }
    for (const path of [file, settings]) fs.watchFile(path, { persistent: false, interval: 800 }, changed)
    return () => { for (const path of [file, settings]) fs.unwatchFile(path, changed) }
  }
  return { directory: dir, read, change, watch, recover, retry, exclusive, remoteChanges, setRemoteChanges }
}

module.exports = { createPreferences }

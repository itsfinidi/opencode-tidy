"use strict"

const fs = require("node:fs")
const { join } = require("node:path")
const { createHash } = require("node:crypto")

const FORMAT = "opencode-tidy-export"
const KEYS = new Set(["format", "version", "kind", "created", "platform", "paths"])
const NAME = /^tidy-(?:snapshot-)?\d{8}-\d{6}(?:-[1-9]\d{0,3})?\.json$/
const SIZE = 1 << 20
const ENTRIES = 10000

const fail = (code, message) => Object.assign(new Error(message), { code })

// Portable copies of the hidden list in <Tidy directory>/backups. Files are
// created exclusively and never overwritten. Only bare names matching the
// export or snapshot pattern can be read back. Path validation for the host
// belongs to the caller; this module checks the file and its structure.
// Independent of the automatic projects.json.bak recovery copy.
function createBackups(directory, now = Date.now) {
  const dir = join(directory, "backups")
  function folder(create) {
    if (create) fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
    const stat = fs.lstatSync(dir)
    if (!stat.isDirectory()) throw fail("TIDY_UNSAFE", "Backup directory is not a plain directory")
  }
  function stamp() {
    const date = new Date(now()), two = value => String(value).padStart(2, "0")
    return `${date.getFullYear()}${two(date.getMonth() + 1)}${two(date.getDate())}-`
      + `${two(date.getHours())}${two(date.getMinutes())}${two(date.getSeconds())}`
  }
  function save(kind, paths) {
    folder(true)
    const text = JSON.stringify({ format: FORMAT, version: 1, kind, created: new Date(now()).toISOString(),
      platform: process.platform, paths }, null, 2) + "\n"
    const base = `tidy-${kind === "snapshot" ? "snapshot-" : ""}${stamp()}`
    for (let n = 1; n < 10000; n++) {
      const name = n === 1 ? `${base}.json` : `${base}-${n}.json`, file = join(dir, name)
      let fd
      try { fd = fs.openSync(file, "wx", 0o600) }
      catch (error) {
        if (error.code === "EEXIST") continue
        throw error
      }
      try {
        fs.writeFileSync(fd, text)
        fs.closeSync(fd)
      } catch (error) {
        try { fs.closeSync(fd) } catch {}
        // Only the file this call created exclusively is removed.
        fs.unlinkSync(file)
        throw error
      }
      return name
    }
    throw fail("TIDY_FULL", "No free backup name")
  }
  function parse(bytes) {
    if (bytes.length > SIZE) throw fail("TIDY_BACKUP", "Backup too large")
    let data
    try { data = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes).replace(/^﻿/, "")) }
    catch { throw fail("TIDY_BACKUP", "Backup is not valid JSON") }
    if (!data || typeof data !== "object" || Array.isArray(data) || Object.keys(data).some(key => !KEYS.has(key))
      || data.format !== FORMAT || data.version !== 1 || !["export", "snapshot"].includes(data.kind)
      || typeof data.created !== "string" || (data.platform !== undefined && typeof data.platform !== "string")
      || !Array.isArray(data.paths) || data.paths.length > ENTRIES
      || !data.paths.every(path => typeof path === "string" && path)) {
      throw fail("TIDY_BACKUP", "Backup structure is not valid")
    }
    return data
  }
  // Reads one named copy without following links. Errors: TIDY_NAME for a
  // name or file type that is not allowed, ENOENT, TIDY_BACKUP for content.
  function load(name) {
    if (typeof name !== "string" || !NAME.test(name)) throw fail("TIDY_NAME", "Not a backup name")
    try { folder(false) }
    catch (error) {
      if (error.code === "ENOENT") throw fail("ENOENT", "No backups")
      throw error
    }
    const file = join(dir, name)
    const link = fs.lstatSync(file)
    if (!link.isFile()) throw fail("TIDY_NAME", "Not a regular file")
    const fd = fs.openSync(file, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW ?? 0))
    try {
      const stat = fs.fstatSync(fd)
      if (!stat.isFile() || stat.dev !== link.dev || stat.ino !== link.ino) throw fail("TIDY_NAME", "File changed")
      if (stat.size > SIZE) throw fail("TIDY_BACKUP", "Backup too large")
      const bytes = fs.readFileSync(fd)
      const data = parse(bytes)
      return { name, kind: data.kind, paths: data.paths, hash: createHash("sha256").update(bytes).digest("hex") }
    } finally { fs.closeSync(fd) }
  }
  // `accept(paths)` applies the caller's host validation to each copy.
  function list(accept = () => true) {
    let names
    try {
      folder(false)
      names = fs.readdirSync(dir).filter(name => NAME.test(name)).sort()
    } catch (error) {
      if (error.code === "ENOENT") return []
      throw error
    }
    return names.map(name => {
      try {
        const { kind, paths } = load(name)
        if (accept(paths)) return { name, kind, count: paths.length }
      } catch (error) {
        if (!["TIDY_NAME", "TIDY_BACKUP", "ENOENT"].includes(error.code)) throw error
      }
      return { name, kind: null, count: null }
    })
  }
  return { save, load, list }
}

module.exports = { createBackups }

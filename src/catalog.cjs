"use strict"

const fs = require("node:fs")
const { join, isAbsolute } = require("node:path")
const { randomUUID } = require("node:crypto")
const core = require("./core.cjs")
const { plainName } = require("./names.cjs")

// Absolute on this system, or a normalized Windows identity such as `c:` or `//host/share`.
const absolute = path => typeof path === "string" && path !== "" && path !== "/" &&
  (isAbsolute(path) || /^[a-z]:(?:\/|$)/.test(path) || path.startsWith("//"))

const SKEW = 5 * 60 * 1000 // clock differences tolerated when judging a copy's date

// Local copy of the project list, so bulk cleanup can still work when the
// server cannot be reached. One private file in Tidy's directory.
function createCatalog(directory, now = Date.now) {
  const file = join(directory, "catalog.json")
  function load() {
    let data
    try { data = JSON.parse(fs.readFileSync(file, "utf8")) }
    catch { return undefined }
    if (!data || data.version !== 1 || !Number.isFinite(data.saved) || !Array.isArray(data.projects)) return undefined
    const projects = []
    for (const item of data.projects) {
      if (!item || !absolute(item.path)) return undefined
      projects.push({
        path: item.path,
        name: typeof item.name === "string" ? plainName(item.name) : "",
        lastUsed: Number.isFinite(item.lastUsed) ? item.lastUsed : 0,
      })
    }
    return { saved: data.saved, projects }
  }
  function write(entries, saved = now()) {
    const current = load()
    // A copy dated in the future is untrusted and never blocks a refresh.
    if (current && current.saved > saved && current.saved <= now() + SKEW) return false
    const byPath = new Map()
    for (const entry of entries) {
      if (!entry || typeof entry.path !== "string") continue
      const path = core.normalize(entry.path)
      if (!absolute(path)) continue
      const lastUsed = Number.isFinite(entry.lastUsed) ? entry.lastUsed : 0
      const name = typeof entry.name === "string" ? plainName(entry.name) : ""
      const known = byPath.get(path)
      if (!known) byPath.set(path, { path, name, lastUsed })
      else {
        if (lastUsed > known.lastUsed) known.lastUsed = lastUsed
        if (!known.name && name) known.name = name
      }
    }
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 })
    const temp = file + "." + randomUUID()
    fs.writeFileSync(temp, JSON.stringify({ version: 1, saved, projects: [...byPath.values()] }) + "\n", { flag: "wx", mode: 0o600 })
    try { fs.renameSync(temp, file) }
    catch (error) { fs.unlinkSync(temp); throw error }
    return true
  }
  return { read: load, write }
}

module.exports = { createCatalog }

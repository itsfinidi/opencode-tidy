"use strict"

const { lstatSync } = require("node:fs")
const { basename, isAbsolute } = require("node:path")
const { normalize } = require("./core.cjs")

function result(status, paths = []) {
  return { status, paths, count: paths.length }
}

// Windows network shares are valid stored identities, but never probed for hides.
function unc(path) {
  return process.platform === "win32" && /^[/\\]{2}/.test(path)
}

function absolute(path) {
  if (typeof path !== "string" || path.includes("\0")) return false
  if (path === "/") return true
  if (!isAbsolute(path)) return false
  const value = process.platform === "win32" ? path.replaceAll("\\", "/") : path
  if (process.platform === "win32") {
    // Drive paths or //server/share; device namespaces such as //?/ are rejected.
    if (!/^(?:[a-z]:\/|\/\/[^/?]+\/[^/])/i.test(value)) return false
  } else if (value.startsWith("//")) return false
  return !value.slice(1).includes("//") && !value.split("/").some(part => part === "." || part === "..")
}

function resolveTarget(action, target, projects, hidden) {
  const hide = action === "hide"
  if (absolute(target)) return hide && unc(target) ? result("invalid") : result("resolved", [normalize(target)])
  if (typeof target !== "string" || !target.trim() || /[/\\\0]/.test(target) || target === "." || target === "..") {
    return result("invalid")
  }
  const matches = new Set()
  for (const { worktree, name } of projects) {
    if (worktree === "/" || !absolute(worktree) || (hide && unc(worktree))) continue
    if (name === target || basename(worktree) === target) matches.add(normalize(worktree))
  }
  if (action === "restore") {
    for (const path of hidden) {
      if (path !== "/" && basename(path) === target) matches.add(path)
    }
  }
  if (!matches.size) return result("not-found")
  return result(matches.size === 1 ? "resolved" : "ambiguous", [...matches])
}

function createVisibility({ preferences, projects = [] }) {
  function apply(action, target) {
    const previous = preferences.read()
    // Core represents Windows drive roots as "c:" in stored identities only.
    if (!previous.every(path => absolute(path) || (process.platform === "win32" && /^[a-z]:$/i.test(path)))) {
      return result("storage-error")
    }
    const hidden = new Set(previous.map(normalize))
    if (action === "list") return result("listed", [...hidden])
    const selection = resolveTarget(action, target, projects, hidden)
    if (selection.status !== "resolved") return selection
    const [path] = selection.paths
    const hide = action === "hide"
    if (hidden.has(path) === hide) return result(hide ? "already-hidden" : "already-visible", [path])
    // Keep the original selection and snapshot across lock retries.
    return preferences.retry(() => {
      if (hide && path !== "/") {
        if (unc(path)) return result("invalid")
        const directory = /^[a-z]:$/.test(path) ? path + "/" : path
        try {
          if (!lstatSync(directory).isDirectory()) return result("not-found")
        } catch (error) {
          return result(["ENOENT", "ENOTDIR"].includes(error.code) ? "not-found" : "inaccessible")
        }
      }
      preferences.change({
        expected: previous,
        remove: hide ? [path] : [],
        restore: hide ? [] : previous.filter(entry => normalize(entry) === path),
      })
      return result(hide ? "hidden" : "restored", [path])
    })
  }

  async function run(request) {
    const { action, target } = request ?? {}
    if (!["list", "hide", "restore"].includes(action)) return result("invalid")
    try {
      return await apply(action, target)
    } catch (error) {
      return result(error.code === "TIDY_CONFLICT" ? "conflict" : "storage-error")
    }
  }
  return { run }
}

module.exports = { createVisibility }

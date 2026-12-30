"use strict"

const { isAbsolute } = require("node:path")
const { normalize } = require("./core.cjs")

// Desktop has no file access. It reads and changes the shared list through this
// RPC, which runs in the OpenCode server on the computer that holds the list.
const MAX = 5000
const object = (properties, required = Object.keys(properties)) =>
  ({ type: "object", properties, required, additionalProperties: false })
const paths = { type: "array", items: { type: "string" }, maxItems: MAX }
const list = { type: "array", items: { type: "string" } }
const fields = {
  paths: list,
  writable: { type: "boolean" },
  error: { type: "string", enum: ["", "error", "locked", "damaged", "saveError", "recoveryError", "readOnly"] },
}
const state = object(fields)
const definition = {
  id: "opencode-tidy",
  methods: {
    state: { input: object({ projects: paths }), output: state },
    change: { input: object({ hide: paths, show: paths }), output: object({ ...fields, added: list }) },
    recover: { input: object({}), output: state },
    catalog: {
      input: object({
        projects: {
          type: "array",
          maxItems: MAX,
          items: object({ path: { type: "string" }, name: { type: "string" }, lastUsed: { type: "number" } }),
        },
      }),
      output: object({ saved: { type: "boolean" } }),
    },
  },
  events: { changed: { schema: object({}) } },
}

// Absolute on this system, or a normalized Windows drive root such as `d:`.
function hideable(path) {
  return !path.includes("\0") && normalize(path) !== "" &&
    (isAbsolute(path) || (process.platform === "win32" && /^[a-z]:$/i.test(path)))
}

// `local` says whether only this computer can reach the server, or the person
// allowed changes with remote access on. Otherwise the list still applies but
// cannot be changed, and callers learn only about paths they supply. `trusted`
// leaves out that permission: the agent reads the copy of the projects.
function createRpc({ local, trusted, preferences, catalog }) {
  let emit, unwatch
  let stopped = false
  function watch(callback) { emit = callback }
  // Every call starts it: OpenCode unloads idle folders, and the next call, of
  // any kind, reaches a new instance that is not watching yet.
  function follow() {
    if (stopped || unwatch || !emit) return
    unwatch = preferences().watch(() => {
      if (!stopped) Promise.resolve().then(() => emit()).catch(() => {})
    })
  }
  const reason = (error, failure) => error?.code === "EEXIST" ? "locked" :
    error instanceof SyntaxError && failure !== "recoveryError" ? "damaged" : failure
  // `failure` is what to report when the reason is not a more precise one.
  async function run(mode, failure, operation) {
    follow()
    try {
      const saved = await preferences().retry(() => {
        if (stopped) throw new Error("Unloaded")
        // Remote access can change while waiting for the preferences lock.
        if (mode === "write" && !local()) return null
        return operation(preferences())
      })
      if (saved === null) return refused()
      return { paths: [...saved], writable: true, error: "" }
    } catch (error) {
      return { paths: [], writable: true, error: reason(error, failure) }
    }
  }
  const refused = () => ({ paths: [], writable: false, error: "readOnly" })
  const handlers = {
    async state({ projects }) {
      const result = await run("read", "error", prefs => prefs.read())
      if (local()) return result
      const known = new Set(projects.map(normalize))
      return { ...result, writable: false, paths: result.paths.filter(path => known.has(path)) }
    },
    async change({ hide, show }) {
      if (!local()) return { ...refused(), added: [] }
      if (!hide.every(hideable)) return { paths: [], writable: true, error: "saveError", added: [] }
      const remove = [...new Set(hide.map(normalize))], restore = show.flatMap(path => [path, normalize(path)])
      let added = []
      const result = await run("write", "saveError", prefs => prefs.change({
        plan(previous) {
          added = remove.filter(path => !previous.includes(path))
          return { remove, restore }
        },
      }))
      return { ...result, added: result.error ? [] : added }
    },
    async recover() {
      return local() ? run("write", "recoveryError", prefs => prefs.recover()) : refused()
    },
    async catalog({ projects }) {
      follow()
      if (!trusted()) return { saved: false }
      try { return { saved: catalog(preferences().directory).write(projects) } }
      catch { return { saved: false } }
    },
  }
  function stop() {
    stopped = true
    unwatch?.()
    unwatch = undefined
  }
  return { handlers, watch, stop }
}

module.exports = { definition, createRpc }

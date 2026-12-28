"use strict"

const { isAbsolute } = require("node:path")
const { normalize } = require("./core.cjs")

// Desktop has no file access. It reads and changes the shared list through this
// RPC, which runs in the OpenCode server on the computer that holds the list.
const MAX = 5000
const object = (properties, required = Object.keys(properties)) =>
  ({ type: "object", properties, required, additionalProperties: false })
const paths = { type: "array", items: { type: "string" }, maxItems: MAX }
const state = object({
  paths: { type: "array", items: { type: "string" } },
  writable: { type: "boolean" },
  error: { type: "string", enum: ["", "locked", "damaged", "saveError", "recoveryError", "readOnly"] },
})
const definition = {
  id: "opencode-tidy",
  methods: {
    state: { input: object({ projects: paths }), output: state },
    change: { input: object({ hide: paths, show: paths }), output: state },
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

// `local` says whether only this computer can reach the server. When others can,
// the list still applies but cannot be changed, and callers learn only about
// projects they already know.
function createRpc({ local, preferences, catalog }) {
  let emit, unwatch
  let stopped = false
  function watch(callback) { emit = callback }
  function follow() {
    if (stopped || unwatch || !emit) return
    unwatch = preferences().watch(() => {
      if (!stopped) Promise.resolve().then(() => emit()).catch(() => {})
    })
  }
  const reason = (error, recovery) => error?.code === "EEXIST" ? "locked" : recovery ? "recoveryError" :
    error instanceof SyntaxError ? "damaged" : "saveError"
  async function run(operation, recovery = false) {
    try {
      const saved = await preferences().retry(() => {
        if (stopped) throw new Error("Unloaded")
        return operation(preferences())
      })
      return { paths: [...saved], writable: true, error: "" }
    } catch (error) {
      return { paths: [], writable: true, error: reason(error, recovery) }
    }
  }
  const refused = () => ({ paths: [], writable: false, error: "readOnly" })
  const handlers = {
    async state({ projects }) {
      follow()
      const result = await run(prefs => prefs.read())
      if (local()) return result
      const known = new Set(projects.map(normalize))
      return { ...result, writable: false, paths: result.paths.filter(path => known.has(path)) }
    },
    async change({ hide, show }) {
      if (!local()) return refused()
      if (!hide.every(hideable)) return { paths: [], writable: true, error: "saveError" }
      return run(prefs => prefs.change({
        remove: hide.map(normalize),
        restore: show.flatMap(path => [path, normalize(path)]),
      }))
    },
    async recover() {
      return local() ? run(prefs => prefs.recover(), true) : refused()
    },
    async catalog({ projects }) {
      if (!local()) return { saved: false }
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

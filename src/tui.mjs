import { realpathSync } from "node:fs"
import core from "./core.cjs"
import locales from "./i18n.cjs"
import preferences from "./preferences.cjs"

const { normalize, createUndo } = core
const { messages, language } = locales

export function setupTerminal(ctx, prefs, expand = realpathSync.native) {
  const env = process.env
  const copy = messages[language(ctx.options?.language || env.LC_ALL || env.LC_MESSAGES || env.LANG || Intl.DateTimeFormat().resolvedOptions().locale)]
  const { dialog, toast } = ctx.ui
  const warn = message => { if (running) toast.show({ variant: "warning", message }) }
  const project = ctx.data.project
  const original = project.list
  let running = true
  let removed = new Set()
  let warning
  const undo = createUndo()
  function failure(error, fallback = copy.saveError) {
    const message = error.code === "EEXIST" ? copy.locked : error instanceof SyntaxError && fallback === copy.saveError ? copy.damaged : fallback
    if (warning !== message) warn(message)
    warning = message
  }
  function update(paths) {
    removed = new Set(paths)
    undo.observe(paths)
    warning = undefined
  }
  function refresh() {
    if (!running) return
    try { update(prefs.read()) }
    catch (error) { failure(error) }
  }
  // The 2.5.1 Ctrl+O picker reads this shared in-memory list. Keep get(),
  // sync(), the server API, and all session lists intact.
  function filtered(...args) {
    const rows = original.apply(this, args)
    if (!running) return rows
    return rows.filter(row => !row.canonical || !removed.has(normalize(row.canonical)))
  }
  let installed = false
  try {
    installed = typeof original === "function" && Reflect.set(project, "list", filtered) && project.list === filtered
  } catch {}
  if (!installed) return warn(copy.filterError)
  let unwatch

  async function change(directory, remove) {
    if (!running || project.list !== filtered) return warn(copy.filterError)
    let path = normalize(directory)
    try {
      if (!remove) {
        const saved = prefs.read()
        if (!saved.includes(path) && /^[a-z]:\/.*~\d/i.test(path)) {
          try { path = normalize(expand(directory)) } catch { return warn(copy.unknown) }
        }
        if (!saved.includes(path)) return warn(copy.unknown)
      }
      let before = []
      const saved = await prefs.retry(() => {
        if (!running || project.list !== filtered) throw new Error("Inactive filter")
        before = prefs.read()
        return prefs.change({ remove: remove ? [path] : [], restore: remove ? [] : [path] })
      })
      if (!running) return
      update(saved)
      if (remove) undo.record(before, saved, [path])
      toast.show({ variant: "success", message: remove ? `${copy.removed} · /undo-hide` : copy.restored })
    } catch (error) {
      failure(error)
    }
  }
  async function undoHide() {
    if (!running) return
    const keys = undo.keys()
    if (!keys.length) return warn(copy.nothingToUndo)
    try {
      const saved = await prefs.retry(() => {
        if (!running || project.list !== filtered) throw new Error("Inactive filter")
        return prefs.change({ remove: [], restore: keys })
      })
      if (!running) return
      update(saved)
      undo.invalidate()
      toast.show({ variant: "success", message: copy.undone })
    } catch (error) {
      failure(error)
    }
  }
  async function recover() {
    if (!await dialog.confirm({ title: copy.recover, message: copy.damaged })) return
    try {
      const saved = await prefs.retry(() => running && prefs.recover())
      if (!running) return
      update(saved)
      toast.show({variant:"success",message:copy.recovered})
    } catch (error) { failure(error, copy.recoveryError) }
  }
  async function manage() {
    let rows
    try {
      const unique = new Map()
      for (const row of await ctx.client.project.list()) {
        if (!row.canonical || row.id === "global") continue
        const path = normalize(row.canonical)
        if (removed.has(path) || unique.has(path)) continue
        unique.set(path, {
          title: row.name || row.canonical.split(/[\\/]/).filter(Boolean).pop() || row.canonical,
          description: row.canonical,
          value: row.canonical,
        })
      }
      rows = [...unique.values()]
    } catch {
      return warn(copy.error)
    }
    if (!rows.length) return dialog.alert({ title: copy.title, message: copy.empty })
    const directory = await dialog.select({
      title: copy.title, placeholder: copy.search, options: rows,
      search: (query, items) => items.filter(item =>
        `${item.title} ${item.value}`.toLowerCase().includes(query.trim().toLowerCase())),
    })
    if (directory && await dialog.confirm({ title: copy.remove, message: directory })) return change(directory, true)
  }
  async function restore() {
    const path = await dialog.prompt({ title: copy.restore, placeholder: copy.path, value: ctx.location?.directory })
    if (path) return change(path, false)
  }
  const layer = () => ({
    mode: "global",
    commands: [
      { id: "tidy.manage", palette: true, title: copy.title, slash: { name: "manage-projects" }, run: manage },
      { id: "tidy.restore", palette: true, title: copy.restore, slash: { name: "restore-project" }, run: restore },
      { id: "tidy.undo", palette: true, title: copy.undo, slash: { name: "undo-hide" }, run: undoHide },
      { id: "tidy.recover", palette: true, title: copy.recover, slash: { name: "recover-tidy" }, run: recover },
    ],
  })
  function stop() {
    if (!running) return
    running = false
    undo.invalidate()
    unwatch?.()
    if (project.list === filtered) Reflect.set(project, "list", original)
  }
  try {
    unwatch = prefs.watch(refresh)
    refresh()
    ctx.keymap.layer(layer)
    return stop
  } catch (error) {
    stop()
    throw error
  }
}

export default {
  id: "opencode-tidy",
  setup(ctx) {
    // Never mix an attached remote's paths with the local Desktop profile.
    const options = ctx.options || {}
    if (options.terminal === false || process.argv.some(arg =>
      /^(?:attach|--(?:server|attach|remote|connect|url|server-url))(?:=|$)/i.test(arg)) ||
      process.env.OPENCODE_SERVER_URL || process.env.OPENCODE_SERVER ||
      [ctx, options].some(source => ["server","serverUrl","remote","attach","connection"].some(name => source[name] != null && source[name] !== false))) return
    return setupTerminal(ctx, preferences.createPreferences())
  },
}

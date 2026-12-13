import { realpathSync } from "node:fs"
import core from "./core.cjs"
import locales from "./i18n.cjs"
import preferences from "./preferences.cjs"

const { normalize } = core
const { messages, language } = locales

export function setupTerminal(ctx, prefs, expand = realpathSync.native) {
  const env = process.env
  const copy = messages[language(ctx.options?.language || env.LC_ALL || env.LC_MESSAGES || env.LANG || Intl.DateTimeFormat().resolvedOptions().locale)]
  const { dialog, toast } = ctx.ui
  const warn = message => toast.show({ variant: "warning", message })
  const project = ctx.data.project
  const original = project.list
  let running = true
  // The 2.5.1 Ctrl+O picker reads this shared in-memory list. Keep get(),
  // sync(), the server API, and all session lists intact.
  function filtered(...args) {
    const rows = original.apply(this, args)
    if (!running) return rows
    try {
      const removed = new Set(prefs.read())
      return rows.filter(row => !removed.has(normalize(row.canonical)))
    } catch {
      return rows
    }
  }
  const installed = Reflect.set(project, "list", filtered)
  if (!installed) warn(copy.error)

  function change(directory, remove) {
    let path = normalize(directory)
    try {
      if (!remove) {
        const saved = prefs.read()
        if (!saved.includes(path) && /^[a-z]:\/.*~\d/i.test(path)) {
          try { path = normalize(expand(directory)) } catch { return warn(copy.unknown) }
        }
        if (!saved.includes(path)) return warn(copy.unknown)
      }
      prefs.change({ remove: remove ? [path] : [], restore: remove ? [] : [path] })
      toast.show({ variant: "success", message: remove ? copy.removed : copy.restored })
    } catch {
      warn(copy.saveError)
    }
  }
  async function manage() {
    let rows
    try {
      const removed = new Set(prefs.read())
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
    if (directory && await dialog.confirm({ title: copy.remove, message: directory })) change(directory, true)
  }
  async function restore() {
    const path = await dialog.prompt({ title: copy.restore, placeholder: copy.path, value: ctx.location?.directory })
    if (path) change(path, false)
  }
  ctx.keymap.layer(() => ({
    mode: "global",
    commands: [
      { id: "tidy.manage", palette: true, title: copy.title, slash: { name: "manage-projects" }, run: manage },
      { id: "tidy.restore", palette: true, title: copy.restore, slash: { name: "restore-project" }, run: restore },
    ],
  }))
  return () => {
    running = false
    if (project.list === filtered) Reflect.set(project, "list", original)
  }
}

export default {
  id: "gk-project-manager",
  setup(ctx) {
    // Never mix an attached remote's paths with the local Desktop profile.
    if (process.argv.includes("attach") || process.argv.includes("--server") || ctx.options?.terminal === false) return
    return setupTerminal(ctx, preferences.createPreferences())
  },
}

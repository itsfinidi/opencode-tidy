"use strict"
const plugin = require("@opencode/plugin")
const ui = require("@opencode/ui")
const { createMarks } = require("./marks.cjs")
const { createSync } = require("./sync.cjs")
const { createPage } = require("./page.cjs")
const { menuRow } = require("./model.cjs")

module.exports = plugin.defineWindow(ctx => {
  const Sessions = ctx.GetService("Sessions"), I18n = ctx.GetService("I18n"), Toast = ctx.GetService("Toast")
  const marks = createMarks(ctx, task)
  const sync = createSync({ ctx, marks, task })
  createPage({ ctx, ui, sync, canHideProjects: marks.canHideProjects })

  const failed = () => { Toast.Error(I18n.T(sync.state().writable ? sync.state().error || "saveError" : "readOnly")) }
  async function restore(row) {
    if (!await sync.show([row.path])) return failed()
    Toast.Show({ title: I18n.T("restored"), description: row.name, variant: "success" })
  }
  async function toggle(row) {
    if (row.hidden) return restore(row)
    const added = await sync.hide([row.directory])
    if (!added) return failed()
    if (!added.length) return // Another client already hid this project.
    Toast.Show({
      title: I18n.T("menuHidden"), description: row.name, variant: "success",
      actions: [{ label: I18n.T("undoShort"), run: () => restore(row) }],
    })
  }
  ctx.AddSlot({
    id: "project", at: "session.location.menu",
    render(view, props) {
      const { status, projects, rows, writable } = sync.state()
      const row = status === "ready" && writable && menuRow(Sessions.Get(props.sessionId), projects, rows)
      if (!row) return null
      const text = I18n.T(row.hidden ? "menuShow" : "menuHide")
      return ui.row({
        key: "tidy", w: "full", px: 8, py: 6, radius: 4, align: "center", role: "button", label: text, focusable: true,
        hover: "surface-hover", press: "surface-press", onPress: () => toggle(row),
      }, [ui.text(text, { color: "text-chrome", noWrap: true })])
    },
  })
  sync.start()
})

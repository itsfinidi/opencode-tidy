"use strict"
const { visibleRows, selectable } = require("./model.cjs")

const FILTERS = ["all", "1", "3", "6", "12", "missing"]

// Settings → Manage projects. Only what is on screen lives here; the list and
// every change belong to `sync`.
function createPage({ ctx, ui, sync, canHideProjects }) {
  const I18n = ctx.GetService("I18n"), Toast = ctx.GetService("Toast")
  const T = (key, args) => I18n.T(key, args)
  const search = ctx.CreateEditor(), local = ctx.CreateSignal()
  const selected = new Set()
  let view = "visible", filter = "all"

  // A row that changed sides, here or in another client, leaves the selection.
  sync.changed.Connect(() => {
    const paths = new Set(sync.state().rows.filter(row => row.hidden === (view === "hidden")).map(row => row.path))
    for (const path of [...selected]) if (!paths.has(path)) selected.delete(path)
  })
  function set(change) {
    change()
    local.Fire()
  }
  const notice = (text, tone, extra = []) => ui.col({ key: `notice-${text}`, w: "full", gap: 8, pad: 12, radius: 8, fill: `status-${tone}-bg`, role: "status" },
    [ui.text(text, { color: "text-strong", wrap: true }), ...extra])

  function notices({ writable, error }) {
    const list = []
    if (error) list.push(notice(T(error), "danger", error === "damaged" || error === "recoveryError" ? [ui.row({}, [ui.button({
      text: T("recover"), size: "small", disabled: !writable,
      onPress: async () => { if (await sync.recover()) Toast.Show({ title: T("recovered"), variant: "success" }) },
    })])] : []))
    if (!writable) list.push(notice(T("readOnly"), "warning"))
    if (!canHideProjects) list.push(notice(T("projectsStillListed"), "warning"))
    return list
  }
  function row(item, disabled) {
    const details = [item.directory, item.active ? I18n.Date(item.active, "monthDayYear") : "", item.archived ? T("archived") : ""]
    return ui.checkbox({
      key: item.path, w: "full", py: 6, disabled, checked: selected.has(item.path),
      text: item.global ? `${T("global")} (/)` : item.name, description: details.filter(Boolean).join(" · "),
      onChange: event => set(() => { selected[event.checked ? "add" : "delete"](item.path) }),
    })
  }
  function build() {
    const state = sync.state()
    if (state.status === "loading") return ui.text(T("loading"), { color: "text-weak" })
    if (state.status === "unavailable") return notice(T("serverUnavailable"), "warning")
    const disabled = !state.writable, hiddenView = view === "hidden"
    const shown = visibleRows(state.rows, { view, query: search.Text(), filter, now: Date.now() })
    const more = selectable(shown, selected)
    const label = value => value === "all" ? T("filterAll") : value === "missing" ? T("filterMissing") :
      value === "1" ? T("filterUnusedOne") : T("filterUnused", { count: Number(value) })
    const count = selected.size, action = T(hiddenView ? "showSelected" : "remove")
    return ui.col({ w: "full", gap: 12 }, [
      ...notices(state),
      ui.tabs({
        value: view, items: [{ id: "visible", label: T("viewVisible") }, { id: "hidden", label: T("viewHidden") }],
        onChange: event => set(() => { view = event.value; selected.clear() }),
      }),
      ui.row({ w: "full", gap: 8, align: "center", wrap: true }, [
        ui.field({ key: "search", grow: 1, minW: 180, editor: search, icon: "magnifying-glass", placeholder: T("search"), label: T("search"), clearable: !!search.Text() }),
        ...(hiddenView ? [] : [ui.select({
          key: "filter", label: T("filter"), value: filter, options: FILTERS.map(value => ({ value, label: label(value) })),
          onChange: event => set(() => { filter = event.value }),
        })]),
      ]),
      ui.row({ w: "full", gap: 8, align: "center", wrap: true }, [
        ...(more.length ? [ui.button({
          text: T("selectAll", { count: more.length }), variant: "ghost", size: "small", disabled,
          onPress: () => set(() => { for (const path of more) selected.add(path) }),
        })] : []),
        ...(count ? [ui.button({ text: T("clear"), variant: "ghost", size: "small", disabled, onPress: () => set(() => selected.clear()) })] : []),
        ui.spacer(),
        ...(sync.canUndo() ? [ui.button({ text: T("undo"), variant: "ghost", size: "small", disabled, onPress: () => sync.undo() })] : []),
        ui.button({
          text: count ? `${action} (${count})` : action, size: "small", disabled: disabled || !count,
          onPress: () => sync[hiddenView ? "show" : "hide"]([...selected]),
        }),
      ]),
      shown.length ? ui.virtualList({
        key: `list-${view}`, w: "full", scrollY: false, count: shown.length, estimatedRowHeight: 48, version: version(),
        rowKey: index => shown[index].path, renderRow: index => row(shown[index], disabled),
      }) : ui.text(T(search.Text().trim() || (!hiddenView && filter !== "all") ? "noMatch" : hiddenView ? "emptyHidden" : "empty"), { color: "text-weak" }),
    ])
  }
  const version = () => [sync.changed.Version(), local.Version(), search.Version(), I18n.Locale().id].join("|")

  // OpenCode reads the title once, so a new language needs a new page.
  let page
  function add() {
    page?.Withdraw()
    page = ctx.AddSettingsPage({
      id: "manage", title: T("title"), description: T("desktopHint"), icon: "sliders",
      render: view => view.Memo("page", version(), build),
    })
  }
  I18n.Changed.Connect(add)
  add()
}

module.exports = { createPage }

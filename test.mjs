import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync, existsSync } from "node:fs"
import { runInNewContext } from "node:vm"
import { JSDOM } from "jsdom"
import * as gui from "@opencode/plugin/gui"
import * as effect from "effect"

function windowFor(value = [], locale = "es-ES", bridge) {
  const { document } = new JSDOM().window
  const exports = {}
  const file = "./gui-experimental.cjs"
  if (existsSync(file)) runInNewContext(readFileSync(file, "utf8"), {
    exports, document, queueMicrotask, setTimeout, clearTimeout, MutationObserver: document.defaultView.MutationObserver,
    MouseEvent: document.defaultView.MouseEvent,
    require: id => ({ "@opencode/plugin/gui": gui, effect })[id]
  })
  const commands = {
    async manage() {
      document.body.replaceChildren(app.page.render({}))
      await new Promise(resolve => setImmediate(resolve))
    }
  }
  const state = { value, set(next) { this.value = JSON.parse(JSON.stringify(next)) } }
  const app = {
    locale: { locale: () => locale },
    ...(bridge ? { main: () => bridge, app: { platform: "desktop" } } : {}),
    buttons: [], bindings: [], icons: { manage: "opencode-tidy:manage" },
    stores: { hidden: state },
    add(registry, item) {
      if (registry === gui.TitlebarItem) app.buttons.push(item.label)
      if (registry === gui.Command) app.bindings.push(item.id)
      if (registry === gui.SettingsPage) app.page = item
    },
    servers: {
      list: () => ["sidecar", "remote"],
      get: id => ({ name: id, client: { project: { list: async () =>
        (id === "sidecar" ? ["C:\\a\\demo", "C:\\b\\demo"] : ["C:\\a\\demo"])
          .map(canonical => ({ canonical, time: { active: 1700000000000 } })) } } })
    },
    ui: { SettingsLayout: ({ children }) => children }
  }
  app.stop = exports.default?.setup(app)
  return { app, commands, state, document }
}

test("English and unsupported languages never render the Spanish interface", async () => {
  for (const locale of ["en-US", "sv-SE"]) {
    const {app, commands, document} = windowFor([], locale)
    await commands.manage()
    assert.equal(app.page.title, "Manage projects")
    assert.match(document.querySelector("input").placeholder, /Search/)
    assert.match(document.body.textContent, /Remove from list/)
    app.stop()
  }
})

test("Desktop migrates local preferences, preserves remote ones and follows TUI changes", async () => {
  const paths = new Set(["c:/b/demo"])
  let notify
  const bridge = {
    on(name, fn) { notify = fn; return () => { notify = null } },
    async initialize(seed) { for (const p of seed) paths.add(p); return {paths:[...paths],error:""} },
    async change({remove, restore}) {
      for (const p of remove) paths.add(p)
      for (const p of restore) paths.delete(p)
      return {paths:[...paths],error:""}
    },
  }
  const local = JSON.stringify(["sidecar","c:/a/demo"])
  const remote = JSON.stringify(["remote","c:/a/demo"])
  const { app, commands, state, document } = windowFor([local,remote], "fr", bridge)
  await commands.manage()
  assert.equal(app.page.title,"Gérer les projets")
  assert.equal(paths.size, 2)
  assert.equal(document.querySelectorAll("label").length, 0)
  paths.delete("c:/a/demo")
  notify({paths:[...paths],error:""})
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(document.querySelectorAll("label").length, 1)
  assert.ok(state.value.includes(remote))
  document.querySelector("input[type=checkbox]").click()
  document.querySelector("button[type=submit]").click()
  await new Promise(resolve => setImmediate(resolve))
  assert.ok(paths.has("c:/a/demo"))
  assert.ok(!paths.has(remote))
  app.stop()
  assert.equal(notify, null)
})

test("Desktop shows lock guidance and offers explicit recovery for damaged preferences", async () => {
  let recoveries = 0
  const { app, commands, state, document } = windowFor([], "en", {
    on() {},
    async initialize() { return {error:"damaged",paths:[]} },
    async recover() {
      return ++recoveries === 1 ? {error:"locked",paths:[]} : {error:"",paths:["c:/a/demo"]}
    }
  })
  await commands.manage()
  assert.equal(recoveries,0)
  const recover = [...document.querySelectorAll("button")].find(b => /backup/.test(b.textContent))
  recover.click()
  await new Promise(resolve => setImmediate(resolve))
  assert.match(document.body.textContent,/projects.json.lock/)
  recover.click()
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(state.value,[JSON.stringify(["sidecar","c:/a/demo"])])
  app.stop()
})

test("Desktop undo restores only the last successful hide and expires on conflicts", async () => {
  const paths = new Set(["c:/b/demo"])
  let notify, fail = false
  const bridge = {
    on(name, fn) { notify = fn; return () => { notify = null } },
    async initialize() { return {paths:[...paths],error:""} },
    async change({remove, restore}) {
      if (fail) return {paths:[],error:"saveError"}
      for (const p of remove) paths.add(p)
      for (const p of restore) paths.delete(p)
      return {paths:[...paths],error:""}
    },
  }
  const { app, commands, state, document } = windowFor([], "en", bridge)
  const tick = () => new Promise(resolve => setImmediate(resolve))
  const undoButton = () => [...document.querySelectorAll("button")].find(b => b.textContent === "Undo last hide")
  const undoAvailable = () => !!undoButton() && !undoButton().hidden
  const hideAll = async () => {
    for (const box of document.querySelectorAll("input[type=checkbox]")) box.click()
    document.querySelector("button[type=submit]").click()
    await tick()
  }
  await commands.manage()
  assert.equal(undoAvailable(), false)
  await hideAll()
  assert.equal(state.value.length, 3)
  assert.equal(undoAvailable(), true)
  undoButton().click()
  await tick()
  assert.deepEqual(state.value, [JSON.stringify(["sidecar","c:/b/demo"])])
  assert.deepEqual([...paths], ["c:/b/demo"])
  assert.equal(undoAvailable(), false)
  fail = true
  await hideAll()
  assert.equal(undoAvailable(), false)
  fail = false
  document.querySelector("button[type=submit]").click()
  await tick()
  assert.equal(undoAvailable(), true)
  paths.delete("c:/a/demo")
  notify({paths:[...paths],error:""})
  paths.add("c:/a/demo")
  notify({paths:[...paths],error:""})
  await tick()
  assert.equal(undoAvailable(), false)
  app.stop()
})

test("Desktop cleanup is opt-in, resets with the selection, confirms separately and deletes once", async () => {
  const time = {created: 1, updated: 1}
  let store = [
    {id: "s1", projectID: "pa", location: {directory: "C:\\a\\demo"}, time},
    {id: "s2", projectID: "pa", parentID: "s1", location: {directory: "C:/a/demo"}, time: {...time, archived: 2}},
  ]
  let removals = 0
  const deleted = []
  const session = {
    async list(input) {
      return {data: store.filter(s => (input.project === undefined || s.projectID === input.project) &&
        (input.parentID === undefined || s.parentID === input.parentID)), cursor: {}}
    },
    async active() { return {} },
    async remove({sessionID}) {
      removals++
      const gone = store.filter(s => s.id === sessionID || s.parentID === sessionID).map(s => s.id)
      store = store.filter(s => !gone.includes(s.id))
      deleted.push(...gone)
    },
  }
  const { app, commands, state, document } = windowFor([], "en")
  const toasts = []
  app.toast = {show: t => toasts.push(t)}
  app.sessions = {list: () => [], current: () => undefined}
  app.servers.get = id => ({name: id, client: {session, project: {list: async () => [
    {id: "pa", canonical: "C:\\a\\demo", sandboxes: [], time: {active: 2}},
    ...(id === "sidecar" ? [{id: "pb", canonical: "C:\\b\\demo", sandboxes: [], time: {active: 1}}] : []),
  ]}}})
  const settle = async () => { for (let i = 0; i < 5; i++) await new Promise(resolve => setImmediate(resolve)) }
  await commands.manage()
  const toggle = () => document.querySelector('[role="checkbox"]')
  const pick = (path, server) => [...document.querySelectorAll("label")]
    .find(l => l.textContent.includes(path) && l.textContent.includes(server)).querySelector("input")
  const buttonText = text => [...document.querySelectorAll("button")].find(b => b.textContent === text && !b.closest("[hidden]"))
  assert.equal(toggle().getAttribute("aria-checked"), "false")
  assert.equal(toggle().disabled, true)
  pick("C:\\a\\demo", "remote").click()
  assert.equal(toggle().disabled, true)
  assert.match(document.body.textContent, /one local project at a time/)
  pick("C:\\a\\demo", "remote").click()
  pick("C:\\a\\demo", "sidecar").click()
  assert.equal(toggle().disabled, false)
  toggle().click()
  assert.equal(toggle().getAttribute("aria-checked"), "true")
  pick("C:\\b\\demo", "sidecar").click()
  assert.equal(toggle().getAttribute("aria-checked"), "false")
  assert.equal(toggle().disabled, true)
  pick("C:\\b\\demo", "sidecar").click()
  assert.equal(toggle().getAttribute("aria-checked"), "false")
  toggle().click()
  document.querySelector("button[type=submit]").click()
  await settle()
  assert.match(document.body.textContent, /Sessions to delete, including subsessions: 2/)
  assert.match(document.body.textContent, /C:\\a\\demo/)
  buttonText("Cancel").click()
  await settle()
  assert.deepEqual(state.value, [])
  assert.deepEqual(deleted, [])
  assert.equal(toggle().getAttribute("aria-checked"), "false")
  toggle().click()
  document.querySelector("button[type=submit]").click()
  await settle()
  pick("C:\\b\\demo", "sidecar").click()
  assert.equal(buttonText("Delete permanently (2)"), undefined)
  assert.equal(toggle().getAttribute("aria-checked"), "false")
  pick("C:\\b\\demo", "sidecar").click()
  assert.deepEqual(deleted, [])
  toggle().click()
  document.querySelector("button[type=submit]").click()
  await settle()
  buttonText("Clear selection").click()
  assert.equal(buttonText("Delete permanently (2)"), undefined)
  assert.equal(document.querySelector("button[type=submit]").disabled, true)
  pick("C:\\a\\demo", "sidecar").click()
  toggle().click()
  document.querySelector("button[type=submit]").click()
  await settle()
  const confirm = buttonText("Delete permanently (2)")
  confirm.click()
  confirm.click()
  await settle()
  assert.deepEqual(deleted.sort(), ["s1","s2"])
  assert.equal(removals, 1)
  assert.deepEqual(state.value, [JSON.stringify(["sidecar","c:/a/demo"])])
  assert.ok(toasts.some(t => t.title === "Sessions deleted: 2."))
  buttonText("Undo last hide").click()
  await settle()
  assert.deepEqual(state.value, [])
  assert.deepEqual(store, [])
  app.stop()
})

test("missing shared file cannot clear the Desktop selection before initialization", async () => {
  const local = JSON.stringify(["sidecar","c:/a/demo"])
  let resolve
  const initial = new Promise(done => { resolve = done })
  const events = []
  const { app, state } = windowFor([local], "en", {
    on(name, fn) { fn({paths:[],error:""}); return () => {} },
    initialize(seed) { events.push(...seed); return initial },
  })
  assert.deepEqual(events, ["c:/a/demo"])
  assert.deepEqual(state.value, [local])
  resolve({paths:["c:/a/demo"],error:""})
  await new Promise(done => setImmediate(done))
  assert.deepEqual(state.value, [local])
  app.stop()
})

test("el gestor solo aparece en Ajustes y no registra botones ni comandos", async () => {
  const { app, document, commands } = windowFor()
  assert.deepEqual(app.buttons, [])
  assert.deepEqual(app.bindings, [])
  assert.equal(app.page.title, "Gestionar proyectos")
  await commands.manage()
  assert.equal(document.querySelectorAll("input[type=checkbox]").length, 3)
})

test("quitar por lote conserva el servidor homónimo sin mostrar proyectos retirados", async () => {
  const first = windowFor()
  await first.commands.manage()
  const boxes = first.document.querySelectorAll("input[type=checkbox]")
  assert.equal(boxes.length, 3)
  boxes[0].click()
  boxes[1].click()
  first.document.querySelector("button[type=submit]").click()
  const { app, commands, document } = windowFor(first.state.value)
  await commands.manage()
  assert.equal(document.querySelectorAll("label").length, 1)
  assert.match(document.querySelector("label").textContent, /remote/)
  const search = document.querySelector("input[type=search]")
  search.value = "B\\DEMO"
  search.dispatchEvent(new document.defaultView.Event("input"))
  assert.equal(document.querySelectorAll("input[type=checkbox]").length, 0)
  assert.equal(app.stores.hidden.value.length, 2)
  assert.doesNotMatch(document.body.textContent, /Ocultos|Volver a mostrar|Sin ocultar/)
  assert.match(document.body.textContent, /Quitar de la lista/)
})

test("limpiar la selección conserva los proyectos y deja la página abierta", async () => {
  const { app, commands, document } = windowFor()
  await commands.manage()
  document.querySelector("input[type=checkbox]").click()
  Array.from(document.querySelectorAll("button")).find(b => b.textContent === "Limpiar selección").click()
  assert.equal(document.querySelectorAll("input:checked").length, 0)
  assert.equal(document.querySelectorAll("label").length, 3)
  assert.deepEqual(app.stores.hidden.value, [])
})

test("reúne Ajustes, caché y archivados sin duplicar rutas ni reactivar archivados", async () => {
  const { app, document, commands } = windowFor([JSON.stringify(["sidecar","c:/antiguo"])])
  app.servers.list = () => ["sidecar"]
  app.servers.get = () => ({
    name: "Local",
    data: { project: { list: () => [{ canonical: "C:\\cache" }] } },
    client: { project: { list: async input => [
      { canonical: "C:\\otra" },
      ...(input?.archived ? [{ canonical: "C:\\archivo", time: { archived: 100 } }] : [])
    ] } }
  })
  document.body.innerHTML = ["extra","otra"].map(name =>
    `<div class="settings-project-row-shell"><div data-component="settings-project-card"><button aria-label="Alias ${name}" title="C:\\${name}"></button></div></div>`
  ).join("")
  await new Promise(resolve => setImmediate(resolve))
  document.body.replaceChildren()
  await commands.manage()
  assert.equal(document.querySelectorAll("label").length, 4)
  assert.match(document.body.textContent, /Alias extra/)
  assert.match(document.body.textContent, /Archivado/)
  assert.doesNotMatch(document.body.textContent, /antiguo/)
  assert.deepEqual(app.stores.hidden.value, [JSON.stringify(["sidecar","c:/antiguo"])])
})

test("la raíz global del selector se puede ocultar desde el gestor", async () => {
  const { app, document, commands } = windowFor()
  app.servers.list = () => ["sidecar"]
  app.servers.get = () => ({ client: { project: { list: async () => [{ id:"global", canonical:"/" }] } } })
  await commands.manage()
  assert.match(document.body.textContent, /Global/)
  document.querySelector("input[type=checkbox]").click()
  document.querySelector("button[type=submit]").click()
  assert.deepEqual(app.stores.hidden.value, [JSON.stringify(["sidecar","/"])])
})

test("Inicio oculta la fila entera, conserva homónimos y restaura sin recargar", async () => {
  const { app, document } = windowFor(["demo","interno"].map(d => JSON.stringify(["sidecar",`c:/a/${d}`])))
  app.servers.list = () => ["sidecar"]
  const ref = { client: { location: { get: async input => ({project:{canonical:input.location.directory}}) }, project: { list: async () => [
    { canonical:"C:\\a\\interno", name:"Trabajo" },
    { canonical:"C:\\a\\demo" }, { canonical:"C:\\b\\demo" }
  ] } } }
  app.servers.get = () => ref
  const home = document.createElement("div")
  home.dataset.slot = "home-projects-viewport"
  home.innerHTML = ["Trabajo","demo"].map(name =>
    `<div data-home-row><button data-component="home-project-row"><span data-slot="home-row-label">${name}</span></button><button data-action="home-project-menu"></button></div>`
  ).join("") + `<div data-home-row><span data-slot="home-row-label">Trabajo</span></div>`
  document.body.append(home)
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(home.children[0].style.display, "none")
  assert.equal(home.children[1].style.display, "")
  assert.equal(home.children[2].style.display, "")
  const add = document.createElement("button")
  add.dataset.action = "home-add-project"
  home.append(add)
  add.click()
  await ref.client.location.get({location:{directory:"C:\\a\\interno"}})
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(home.children[0].style.display, "")
  assert.deepEqual(app.stores.hidden.value, [JSON.stringify(["sidecar","c:/a/demo"])])
})

test("solo una adición explícita y correcta recupera la ruta, incluso con selección múltiple", async () => {
  const removed = ["a","b","c"].map(d => JSON.stringify(["sidecar",`c:/${d}`]))
  const { app, document, state } = windowFor(removed)
  const get = async ({location}) => {
    if (location.directory === "C:/c") throw new Error("No disponible")
    return {project:{canonical:location.directory}}
  }
  const ref = { client: { location: {get} } }
  app.servers.list = () => ["sidecar"]
  app.servers.get = () => ref
  document.body.innerHTML = `<div class="settings-tab-header-actions"><button>Añadir proyecto</button></div>
    <button id="picker-add" role="option" class="new-session-location-option">Añadir proyecto</button>`
  const open = directory => ref.client.location.get({location:{directory}})
  document.querySelector("button").click()
  document.defaultView.dispatchEvent(new document.defaultView.Event("focus"))
  await new Promise(resolve => setTimeout(resolve, 300))
  const afterCancel = ref.client.location.get
  document.body.click()
  assert.equal(afterCancel, get)
  await open("C:/a")
  assert.deepEqual(state.value, removed)
  document.querySelector("button").click()
  await Promise.all([open("C:/a"),open("C:/b"),assert.rejects(open("C:/c"))])
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual(state.value, removed.slice(2))
  document.getElementById("picker-add").click()
  await open("C:/unrelated")
  await open("C:\\c\\")
  assert.deepEqual(state.value, [])
  app.stop()
  assert.equal(ref.client.location.get, get)
})

test("Ajustes cuenta solo Otros proyectos visibles al cerrar, desplegar y volver a cerrar", async () => {
  const { app, document } = windowFor(["a","b","c","d","e","f"].map(d => JSON.stringify(["sidecar",`c:/${d}`])))
  app.servers.get = () => ({ client: { project: { list: async () =>
    [..."abcdefg"].map(d => ({ canonical:`C:\\${d}` })) } } })
  const list = dirs => `<div class="settings-project-list">${[...dirs].map(d =>
    `<div class="settings-project-row-shell"><div data-component="settings-project-card"><button title="C:\\${d}"></button></div></div>`
  ).join("")}</div>`
  document.body.innerHTML = `${list("a")}<button class="project-settings-shared-trigger" aria-expanded="false">
    Otros proyectos <span class="project-settings-shared-count">6</span></button>`
  const badge = document.querySelector(".project-settings-shared-count")
  const trigger = badge.closest("button")
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(badge.textContent, "1")
  trigger.setAttribute("aria-expanded", "true")
  trigger.insertAdjacentHTML("afterend", list("bcdefg"))
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(badge.textContent, "1")
  assert.equal([...trigger.nextElementSibling.children].filter(row => row.style.display !== "none").length, 1)
  trigger.setAttribute("aria-expanded", "false")
  trigger.nextElementSibling.remove()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(badge.textContent, "1")
  app.stop()
  assert.equal(badge.textContent, "6")
})

test("Otros proyectos descuenta solo los ocultos de ese grupo y restaura el contador", async () => {
  const { app, document } = windowFor(["a","b"].map(d => JSON.stringify(["sidecar",`c:/${d}`])))
  app.servers.list = () => ["sidecar"]
  app.servers.get = () => ({ client: { project: { list: async () =>
    ["a","b","c","c"].map(d => ({ canonical:`C:\\${d}` })) } } })
  document.body.innerHTML = `<div role="listbox">
    <button class="palette-menu-row" role="option"><span class="new-session-location-name"></span><span class="command-palette-description">C:\\a</span></button>
    <button class="palette-menu-row" role="option"><span class="new-session-location-count">2</span></button>
  </div>`
  await new Promise(resolve => setImmediate(resolve))
  const badge = document.querySelector(".new-session-location-count")
  assert.equal(badge.textContent,"1")
  app.stop()
  assert.equal(badge.textContent,"2")
})

test("filtra Ajustes y el selector nativo, salta ocultos y revierte al desactivar", async () => {
  const { app, document } = windowFor([JSON.stringify(["sidecar", "c:/b/demo"])])
  const win = document.defaultView
  document.body.innerHTML = `<div class="settings-project-row-shell"><div data-component="settings-project-card"><button title="C:\\b\\demo"></button></div></div>
    <input aria-controls="pick"><div id="pick" role="listbox"></div>`
  const list = document.getElementById("pick")
  const input = document.querySelector("input")
  for (const dir of ["a", "b", "c"]) {
    const row = document.createElement("button")
    row.setAttribute("role","option")
    row.className = "command-palette-row palette-menu-row"
    row.id = "pick-" + encodeURIComponent(`project::C:\\${dir}\\demo`)
    row.innerHTML = `<span class="new-session-location-name"></span><span class="command-palette-description">C:\\${dir}\\demo</span>`
    row.onmousemove = () => {
      list.querySelector("[data-active]")?.removeAttribute("data-active")
      row.setAttribute("data-active","")
    }
    list.append(row)
  }
  list.firstChild.setAttribute("data-active","")
  await new Promise(resolve => setImmediate(resolve))
  const card = document.querySelector(".settings-project-row-shell")
  assert.equal(card.style.display, "none")
  assert.equal(list.children[1].style.display, "none")
  input.dispatchEvent(new win.KeyboardEvent("keydown",{key:"ArrowDown",bubbles:true,cancelable:true}))
  assert.equal(list.querySelector("[data-active]"),list.lastChild)
  list.firstChild.remove()
  list.lastChild.remove()
  list.firstChild.setAttribute("data-active","")
  const enter = new win.KeyboardEvent("keydown",{key:"Enter",bubbles:true,cancelable:true})
  input.dispatchEvent(enter)
  assert.equal(enter.defaultPrevented,true)
  app.stop()
  assert.equal(card.style.display, "")
  assert.equal(list.firstChild.style.display, "")
})

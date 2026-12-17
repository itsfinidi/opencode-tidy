import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync, existsSync } from "node:fs"
import { runInNewContext } from "node:vm"
import { JSDOM } from "jsdom"
import * as gui from "@opencode/plugin/gui"
import * as effect from "effect"
import * as solid from "solid-js"

// Node loads Solid's server build, which never re-runs effects. A test can swap
// in a stub to drive createKeyed by hand.
let guiModule = gui

function windowFor(value = [], locale = "es-ES", bridge, customize) {
  const { document } = new JSDOM().window
  const exports = {}
  const file = "./gui-experimental.cjs"
  if (existsSync(file)) runInNewContext(readFileSync(file, "utf8"), {
    exports, document, queueMicrotask, setTimeout, clearTimeout, MutationObserver: document.defaultView.MutationObserver,
    MouseEvent: document.defaultView.MouseEvent,
    require: id => ({ "@opencode/plugin/gui": guiModule, effect, "solid-js": solid })[id]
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
      if (registry === gui.Slot) app.slots.push(item)
    },
    slots: [], toasts: [],
    toast: { show: options => app.toasts.push(options) },
    servers: {
      list: () => ["sidecar", "remote"],
      get: id => ({ name: id, client: { project: { list: async () =>
        (id === "sidecar" ? ["C:\\a\\demo", "C:\\b\\demo"] : ["C:\\a\\demo"])
          .map(canonical => ({ canonical, time: { active: 1700000000000 } })) } } })
    },
    ui: { SettingsLayout: ({ children }) => children, MenuItem: props => props }
  }
  customize?.(app)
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

function catalogWindow(sent, calls) {
  const bridge = {
    on() {},
    async initialize() { return {paths:[],error:""} },
    async change() { return {paths:["c:/a/one"],error:""} },
    async catalog(copy) { sent.push(copy); return {error:""} },
  }
  return windowFor([], "en", bridge, app => {
    app.servers.get = id => ({ name: id, client: { project: { list: async input => {
      calls.push({ id, input })
      if (id !== "sidecar") throw new Error("remote server must not be listed")
      return [
        { id: "global", canonical: "/", time: { active: 9 } },
        { id: "pa", canonical: "/work/one", name: "One", time: { active: 5 } },
        { id: "pb", canonical: "/work/two", time: {} },
        { id: "pc", canonical: "/work/old", name: "Old", time: { active: 3, archived: 4 } },
        { id: "pd", canonical: "/work/tree", name: "Tree", workspaceID: "w1", time: { active: 2 } },
      ]
    } } } })
  })
}

test("Desktop sends the local project list once ready, without Global, archived or remote projects", async () => {
  const sent = [], calls = []
  const before = Date.now()
  const { app } = catalogWindow(sent, calls)
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(sent.length, 1)
  assert.deepEqual(JSON.parse(JSON.stringify(sent[0].projects)), [
    { path: "/work/one", name: "One", lastUsed: 5 },
    { path: "/work/two", name: "", lastUsed: 0 },
  ])
  assert.ok(sent[0].saved >= before && sent[0].saved <= Date.now())
  assert.ok(calls.length && calls.every(call => call.id === "sidecar" && call.input === undefined))
  app.stop()
})

test("Desktop refreshes the copy when Manage projects opens and after a hide", async () => {
  const sent = [], calls = []
  const { app, commands, document } = catalogWindow(sent, calls)
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(sent.length, 1)
  await commands.manage()
  assert.equal(sent.length, 2)
  document.querySelector("input[type=checkbox]").click()
  document.querySelector("button[type=submit]").click()
  await new Promise(resolve => setImmediate(resolve))
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(sent.length, 3)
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

// Desktop 2.5.1 sends Home, Search sessions, the palette and the Inbox through
// the internal data.session.apply of each server. Sample data only.
const session = (id, projectID, directory) => ({ id, projectID, location: { directory }, time: { created: 1, updated: 1 } })
const sampleProject = (id, canonical, archived) =>
  ({ id, canonical, sandboxes: [], time: archived ? { active: 1, archived } : { active: 1 } })
const ids = rows => rows.map(row => row.id)
const settle = async () => { for (let i = 0; i < 5; i++) await new Promise(resolve => setImmediate(resolve)) }

function sessionWindow(hiddenKeys, { projects = {}, open = [], current, original, listed, bridge, storage } = {}) {
  const servers = ["sidecar", "remote"]
  const refs = {}
  for (const server of servers) {
    const list = projects[server] || []
    refs[server] = {
      id: server, name: server,
      data: {
        // Desktop's own apply returns a copy without the sessions deleted meanwhile.
        session: { apply: original || (rows => rows.filter(row => !row.deleted)) },
        project: { list: () => list.filter(p => !p.time.archived) },
      },
      client: { project: { list: async input => input?.archived ? list : list.filter(p => !p.time.archived) } },
    }
  }
  const value = hiddenKeys.map(([server, path]) => JSON.stringify([server, path]))
  const window = windowFor(value, "en", bridge, app => {
    if (storage) app.storage = storage
    app.servers = {
      list: () => listed ? [...listed] : Object.keys(refs),
      get: id => !listed || listed.has(id) ? refs[id] : undefined,
    }
    app.sessions = {
      list: () => open.map(([server, id]) => ({ id, key: `${server}\n${id}`, server: refs[server] })),
      current: () => current && { id: current[1], key: current.join("\n"), server: refs[current[0]] },
    }
  })
  return { ...window, refs }
}

test("Desktop session lists drop the sessions of hidden projects by project ID and per server", async () => {
  const projects = {
    sidecar: [sampleProject("pa", "/work/alpha"), sampleProject("pb", "/work/beta"), sampleProject("po", "/work/old", 5)],
    remote: [sampleProject("rb", "/work/beta")],
  }
  const { app, refs } = sessionWindow([["sidecar", "/work/beta"], ["sidecar", "/work/old"]], { projects })
  await settle()
  const rows = [session("1", "pa", "/work/alpha"), session("2", "pb", "/work/beta"),
    session("3", "pb", "/tmp/worktrees/beta-feature"), session("4", "po", "/work/old/sub"),
    session("5", "pa", "/work/alpha/src")]
  const result = refs.sidecar.data.session.apply(rows)
  assert.deepEqual(ids(result), ["1", "5"])
  assert.equal(result[0], rows[0])
  assert.equal(result[1], rows[4])
  const remote = [session("r1", "rb", "/work/beta")]
  assert.deepEqual(refs.remote.data.session.apply(remote), remote)
  app.stop()
})

test("Desktop keeps visible projects inside hidden folders and never hides by path prefix", async () => {
  const projects = { sidecar: [sampleProject("pb", "/work/beta"), sampleProject("pn", "/work/beta/nested"),
    sampleProject("t1", "/work/twin"), sampleProject("t2", "/work/twin")] }
  const { app, refs } = sessionWindow([["sidecar", "/work/beta"], ["sidecar", "/work/twin"]], { projects })
  await settle()
  const rows = [session("n", "pn", "/work/beta/nested"), session("u1", "unknown", "/work/beta"),
    session("u2", "unknown", "/work/beta/other"), session("a1", "t1", "/work/twin"),
    session("a2", "t2", "/tmp/worktrees/twin")]
  // Unknown project: exact folder only. Two IDs for one folder: never guess by ID.
  assert.deepEqual(ids(refs.sidecar.data.session.apply(rows)), ["n", "u2", "a2"])
  app.stop()
})

test("Desktop never drops a session open in a tab or currently shown, including single lookups", async () => {
  const projects = { sidecar: [sampleProject("pb", "/work/beta")], remote: [sampleProject("pb", "/work/beta")] }
  const { app, refs } = sessionWindow([["sidecar", "/work/beta"]],
    { projects, open: [["sidecar", "2"], ["remote", "4"]], current: ["sidecar", "3"] })
  await settle()
  const rows = ["2", "3", "4"].map(id => session(id, "pb", "/work/beta"))
  const result = refs.sidecar.data.session.apply(rows)
  assert.deepEqual(result, rows.slice(0, 2))
  assert.deepEqual(refs.sidecar.data.session.apply([rows[0]]), [rows[0]])
  assert.equal(refs.sidecar.data.session.apply([rows[0]])[0], rows[0])
  assert.deepEqual(refs.sidecar.data.session.apply([rows[2]]), [])
  app.stop()
})

test("Desktop hides and restores sessions live without reinstalling the wrapper", async () => {
  const projects = { sidecar: [sampleProject("pa", "/work/alpha"), sampleProject("pb", "/work/beta")] }
  const { app, refs, state, commands, document } = sessionWindow([], { projects })
  const wrapper = refs.sidecar.data.session.apply
  const rows = [session("1", "pa", "/work/alpha"), session("2", "pb", "/work/beta")]
  assert.deepEqual(wrapper(rows), rows)
  await commands.manage()
  const beta = [...document.querySelectorAll("label")].find(l => l.textContent.includes("/work/beta") &&
    l.textContent.includes("sidecar"))
  beta.querySelector("input").click()
  document.querySelector("button[type=submit]").click()
  await settle()
  assert.deepEqual(state.value, [JSON.stringify(["sidecar", "/work/beta"])])
  assert.deepEqual(ids(wrapper(rows)), ["1"])
  ;[...document.querySelectorAll("button")].find(b => b.textContent === "Undo last hide").click()
  await settle()
  assert.deepEqual(state.value, [])
  assert.deepEqual(wrapper(rows), rows)
  assert.equal(refs.sidecar.data.session.apply, wrapper)
  app.stop()
})

test("Desktop installs on servers that appear later and restores only its own wrapper on unload", async () => {
  const keyed = []
  guiModule = { ...gui, createKeyed: (source, fn, options) => keyed.push({ source, fn, options }) }
  // A server can be listed only after setup, for example before the interface mounts.
  const listed = new Set(["sidecar"])
  let window
  try {
    window = sessionWindow([["sidecar", "/work/beta"], ["remote", "/work/beta"]], { listed,
      projects: { sidecar: [sampleProject("pb", "/work/beta")], remote: [sampleProject("pb", "/work/beta")] } })
  } finally {
    guiModule = gui
  }
  const { app, refs } = window
  const rows = [session("1", "pb", "/work/beta")]
  const original = { remote: refs.remote.data.session.apply }
  assert.equal(keyed.length, 1)
  assert.deepEqual(original.remote(rows), rows)
  keyed[0].fn(keyed[0].source())
  listed.add("remote")
  keyed[0].fn(keyed[0].source())
  keyed[0].fn(keyed[0].source())
  await settle()
  const wrapped = refs.remote.data.session.apply
  assert.deepEqual(refs.sidecar.data.session.apply(rows), [])
  assert.deepEqual(wrapped(rows), [])
  // Someone else replaced the sidecar's apply after us: leave theirs, and ours stops filtering.
  const ours = refs.sidecar.data.session.apply
  const foreign = function (rows) { return ours.call(this, rows) }
  refs.sidecar.data.session.apply = foreign
  app.stop()
  await settle()
  assert.equal(refs.sidecar.data.session.apply, foreign)
  assert.deepEqual(foreign(rows), rows)
  assert.notEqual(wrapped, original.remote)
  assert.equal(refs.remote.data.session.apply, original.remote)
  assert.deepEqual(wrapped(rows), rows)
})

test("Desktop skips session lists it cannot wrap and keeps hiding projects", async () => {
  const fixed = rows => rows
  const shapes = {
    none: undefined,
    missing: {},
    number: { apply: 42 },
    frozen: Object.freeze({ apply: fixed }),
    readonly: Object.defineProperty({}, "apply", { value: fixed, writable: false, enumerable: true }),
    getter: Object.defineProperty({}, "apply", { get: () => fixed, enumerable: true }),
  }
  const { app, state, commands, document } = windowFor([], "en", undefined, app => {
    app.servers = {
      list: () => Object.keys(shapes),
      get: id => ({ id, name: id, data: shapes[id] && { session: shapes[id] },
        client: { project: { list: async () => [sampleProject("p" + id, "/work/" + id)] } } }),
    }
  })
  for (const [id, shape] of Object.entries(shapes)) {
    if (shape && "apply" in shape) assert.equal(shape.apply, id === "number" ? 42 : fixed)
  }
  assert.deepEqual(Object.keys(shapes.missing), [])
  await commands.manage()
  document.querySelector("input[type=checkbox]").click()
  document.querySelector("button[type=submit]").click()
  await settle()
  assert.equal(state.value.length, 1)
  assert.doesNotThrow(() => app.stop())
  await settle()
  assert.equal(shapes.frozen.apply, fixed)
  assert.deepEqual(Object.keys(shapes.missing), [])
})

test("Desktop passes results that are not lists through unchanged", async () => {
  const value = { pending: true }
  let next
  const { app, refs } = sessionWindow([["sidecar", "/work/beta"]],
    { projects: { sidecar: [sampleProject("pb", "/work/beta")] }, original: () => next })
  await settle()
  for (next of [undefined, null, value, "text"]) assert.equal(refs.sidecar.data.session.apply([]), next)
  app.stop()
})

test("Desktop unload re-runs session lists that read the hidden projects", async () => {
  const memory = { version: 0 }
  let bumps = 0
  const storage = { memory: (name, { initial }) => [Object.assign(memory, { ...initial, ...memory }),
    mutate => { mutate(memory); bumps++ }] }
  const original = rows => rows.slice()
  const { app, refs } = sessionWindow([["sidecar", "/work/beta"]],
    { projects: { sidecar: [sampleProject("pb", "/work/beta")] }, original, storage })
  await settle()
  const rows = [session("1", "pb", "/work/beta")]
  assert.deepEqual(refs.sidecar.data.session.apply(rows), [])
  const before = bumps
  app.stop()
  await settle()
  assert.equal(refs.sidecar.data.session.apply, original)
  // A mounted list that tracked the counter runs again and gets every session.
  assert.ok(bumps > before)
})

test("Desktop restores session lists first even if another part fails to unload", async () => {
  const original = rows => rows.slice()
  const bridge = {
    on() { return () => { throw new Error("unsubscribe failed") } },
    async initialize() { return { paths: ["/work/beta"], error: "" } },
  }
  const { app, refs } = sessionWindow([["sidecar", "/work/beta"]],
    { projects: { sidecar: [sampleProject("pb", "/work/beta")] }, original, bridge })
  await settle()
  assert.notEqual(refs.sidecar.data.session.apply, original)
  assert.throws(() => app.stop(), /unsubscribe failed/)
  await settle()
  assert.equal(refs.sidecar.data.session.apply, original)
})

test("Desktop keeps one wrapper per server across reconnects and unlisting", async () => {
  const keyed = []
  guiModule = { ...gui, createKeyed: (source, fn) => keyed.push({ source, fn }) }
  const original = rows => rows.slice()
  let window
  try {
    window = sessionWindow([["sidecar", "/work/beta"], ["remote", "/work/beta"]], { original,
      projects: { sidecar: [sampleProject("pb", "/work/beta")], remote: [sampleProject("pb", "/work/beta")] } })
  } finally {
    guiModule = gui
  }
  const { app, refs } = window
  const rerun = () => keyed[0].fn(keyed[0].source())
  const rows = [session("1", "pb", "/work/beta")]
  const old = refs.sidecar.data.session
  assert.deepEqual(old.apply(rows), [])
  // A reconnected server gets new data: wrap it, and unwrap the replaced one.
  const fresh = rows => rows.slice()
  refs.sidecar.data = { ...refs.sidecar.data, session: { apply: fresh } }
  rerun()
  assert.notEqual(refs.sidecar.data.session.apply, fresh)
  assert.deepEqual(refs.sidecar.data.session.apply(rows), [])
  assert.equal(old.apply, original)
  // A server that is no longer listed is unwrapped too.
  const remote = refs.remote.data.session
  const listed = app.servers.list
  app.servers.list = () => listed().filter(id => id !== "remote")
  rerun()
  assert.equal(remote.apply, original)
  app.stop()
  await settle()
  assert.equal(refs.sidecar.data.session.apply, fresh)
})

test("Desktop wraps the original when a reload sets up before the old wrapper is restored", async () => {
  const memory = { version: 0 }
  let reads = 0
  const counter = { get version() { reads++; return memory.version } }
  const storage = { memory: () => [counter, mutate => mutate(memory)] }
  const original = rows => rows.slice()
  const hiddenBeta = [["sidecar", "/work/beta"]]
  const projects = { sidecar: [sampleProject("pb", "/work/beta")] }
  const first = sessionWindow(hiddenBeta, { projects, original, storage })
  await settle()
  const { refs } = first
  const rows = [session("1", "pb", "/work/beta")]
  const stale = refs.sidecar.data.session.apply
  first.app.stop()
  // A list that re-runs during unload still reads the counter through it.
  const before = reads
  assert.deepEqual(stale(rows), rows)
  assert.ok(reads > before)
  // The next instance sets up at once, before the old restore runs.
  const second = windowFor(hiddenBeta.map(k => JSON.stringify(k)), "en", undefined, app => {
    app.servers = first.app.servers
    app.sessions = first.app.sessions
    app.storage = storage
  })
  await settle()
  const fresh = refs.sidecar.data.session.apply
  assert.notEqual(fresh, stale)
  assert.deepEqual(fresh(rows), [])
  second.app.stop()
  await settle()
  assert.equal(refs.sidecar.data.session.apply, original)
})

function filterWindow() {
  const day = 86400000, now = Date.now()
  const rows = [
    { id: "global", canonical: "/", time: { active: now } },
    { id: "p1", canonical: "/w/fresh", name: "Fresh", time: { active: now - 2 * day } },
    { id: "p2", canonical: "/w/two", name: "TwoMonths", time: { active: now - 70 * day } },
    { id: "p3", canonical: "/w/old", name: "Old", time: { active: now - 220 * day } },
    { id: "p4", canonical: "/w/never", name: "Never", time: {} },
    { id: "p5", canonical: "/w/gone", name: "Gone", time: { active: now - 2 * day, archived: now } },
  ]
  const paths = new Set()
  const bridge = {
    on() {},
    async initialize() { return { paths: [...paths], error: "" } },
    async change({ remove, restore }) {
      for (const p of remove) paths.add(p)
      for (const p of restore) paths.delete(p)
      return { paths: [...paths], error: "" }
    },
  }
  const made = windowFor([], "en", bridge, app => {
    app.servers.list = () => ["sidecar"]
    app.servers.get = id => ({ name: id, client: { project: { list: async () => rows } } })
  })
  const { document } = made
  const names = () => [...document.querySelectorAll("label")].map(l => l.querySelector("span").firstChild.textContent)
  const pick = value => {
    const select = [...document.querySelectorAll("select")].find(s => s.getAttribute("aria-label") === "Show")
    select.value = value
    select.dispatchEvent(new document.defaultView.Event("change"))
  }
  const tick = () => new Promise(resolve => setImmediate(resolve))
  return { ...made, names, pick, tick, paths }
}

test("the filter shows projects unused for N months or with a missing folder", async () => {
  const { app, commands, document, names, pick } = filterWindow()
  await commands.manage()
  const select = document.querySelector("select")
  assert.deepEqual([...select.options].map(o => o.value), ["all", "1", "3", "6", "12", "missing"])
  assert.deepEqual([...select.options].map(o => o.textContent), ["All projects", "Unused for over a month",
    "Unused for over 3 months", "Unused for over 6 months", "Unused for over 12 months", "Folder not found"])
  assert.equal(names().length, 6)
  pick("1")
  assert.deepEqual(names().sort(), ["Never", "Old", "TwoMonths"])
  pick("3")
  assert.deepEqual(names().sort(), ["Never", "Old"])
  pick("6")
  assert.deepEqual(names().sort(), ["Never", "Old"])
  pick("12")
  assert.deepEqual(names(), ["Never"])
  pick("missing")
  assert.deepEqual(names(), ["Gone"])
  pick("all")
  const search = document.querySelector("input[type=search]")
  search.value = "old"
  search.dispatchEvent(new document.defaultView.Event("input"))
  pick("3")
  assert.deepEqual(names(), ["Old"])
  pick("12")
  assert.equal(names().length, 0)
  search.dispatchEvent(new document.defaultView.KeyboardEvent("keydown", { key: "ArrowDown" }))
  app.stop()
})

test("Select all shown skips Global and rows already hidden, and undo brings the batch back", async () => {
  const { app, commands, document, names, pick, tick, paths } = filterWindow()
  const button = () => [...document.querySelectorAll("button")].find(b => /^Select all shown/.test(b.textContent))
  await commands.manage()
  assert.equal(button().textContent, "Select all shown (5)")
  pick("3")
  assert.equal(button().textContent, "Select all shown (2)")
  button().click()
  assert.equal(document.querySelectorAll("input[type=checkbox]:checked").length, 2)
  assert.equal(button().hidden, true)
  pick("all")
  assert.equal(document.querySelectorAll("input[type=checkbox]:checked").length, 2)
  assert.equal(button().textContent, "Select all shown (3)")
  document.querySelector("button[type=submit]").click()
  await tick()
  assert.equal(paths.size, 2)
  assert.equal(names().length, 4)
  assert.ok(!names().includes("Old"))
  assert.equal(button().textContent, "Select all shown (3)")
  pick("missing")
  button().click()
  assert.equal(document.querySelectorAll("input[type=checkbox]:checked").length, 1)
  document.querySelector("button[type=submit]").click()
  await tick()
  assert.equal(paths.size, 3)
  const undo = [...document.querySelectorAll("button")].find(b => b.textContent === "Undo last hide")
  undo.click()
  await tick()
  assert.equal(paths.size, 2)
  assert.ok(names().includes("Gone"))
  app.stop()
})

test("every dictionary has the new Manage projects strings", async () => {
  const { createRequire } = await import("node:module")
  const { messages, format } = createRequire(import.meta.url)("./src/i18n.cjs")
  assert.equal(Object.keys(messages).length, 10)
  for (const [name, copy] of Object.entries(messages)) {
    for (const key of ["filter", "filterAll", "filterUnused", "filterUnusedOne", "filterMissing", "selectAll", "menuHide", "menuShow", "menuHidden", "undoShort"])
      assert.ok(copy[key]?.length, `${name}.${key}`)
    assert.ok(copy.filterUnused.includes("{count}") && copy.selectAll.includes("{count}"), name)
    assert.ok(!format(copy.selectAll, { count: 7 }).includes("{"), name)
  }
})

function menuHarness() {
  const paths = new Set()
  const calls = []
  const bridge = {
    on() { return () => {} },
    async initialize() { return { paths: [...paths], error: "" } },
    async change({ remove, restore }) {
      calls.push({ remove, restore })
      for (const p of remove) paths.add(p)
      for (const p of restore) paths.delete(p)
      return { paths: [...paths], error: "" }
    },
    async catalog() { return { error: "" } },
  }
  // Like Desktop 2.5.1: the session's project has no canonical folder; the
  // server's project list has it.
  const listed = {
    sidecar: [{ id: "p1", canonical: "/work/alpha" }, { id: "p2", canonical: "/work/beta" }, { id: "global", canonical: "/" }],
    remote: [{ id: "p1", canonical: "/srv/alpha" }],
  }
  const made = windowFor([], "en", bridge, app => {
    const get = app.servers.get
    app.servers.get = id => ({ ...get(id), data: { project: { list: () => listed[id] || [] } } })
  })
  const slot = made.app.slots.find(s => s.at === "session.location.menu")
  const session = (id = "p1", server = "sidecar", listedProject = { worktree: "/work/alpha" }) =>
    ({ server: { id: server }, project: id === null ? undefined : { id, worktree: "/work/alpha" },
      listedProject: listedProject ?? undefined })
  // One mounted render; the host re-runs the returned function when what it read changes.
  const mount = initial => {
    const input = { screen: {}, shown: true, session: initial }
    const view = slot.render(input)
    assert.equal(typeof view, "function")
    return { input, item: () => view() }
  }
  const tick = () => new Promise(resolve => setImmediate(resolve))
  return { ...made, paths, calls, slot, session, mount, tick, listed }
}

test("the project menu hides and shows the session's project on its own server", async () => {
  const { app, state, slot, session, mount, tick, calls } = menuHarness()
  assert.ok(slot)
  const menu = mount(session())
  const hide = menu.item()
  assert.equal(hide.label, "Hide this project")
  await hide.onSelect()
  await tick()
  assert.equal(calls[0].remove.length, 1)
  assert.equal(calls[0].restore.length, 0)
  assert.deepEqual(state.value, [JSON.stringify(["sidecar", "/work/alpha"])])
  assert.equal(app.toasts.at(-1).title, "Hidden from the list")
  assert.equal(app.toasts.at(-1).variant, "success")
  assert.equal(app.toasts.at(-1).actions[0].label, "Undo")
  // The same item follows the hide.
  assert.equal(hide.label, "Show this project again")
  await hide.onSelect()
  await tick()
  assert.equal(state.value.length, 0)
  assert.equal(app.toasts.at(-1).title, "Project restored")
  assert.equal(hide.label, "Hide this project")
  app.stop()
})

test("the menu follows the current session under one render", async () => {
  const { app, state, session, mount, tick } = menuHarness()
  const menu = mount(session("global", "sidecar", { worktree: "/" }))
  assert.equal(menu.item(), null)
  menu.input.session = session("p1")
  const item = menu.item()
  assert.equal(item.label, "Hide this project")
  menu.input.session = session("p2")
  await item.onSelect()
  await tick()
  assert.deepEqual(state.value, [JSON.stringify(["sidecar", "/work/beta"])])
  menu.input.session = session("p1")
  assert.equal(item.label, "Hide this project")
  menu.input.session = session("p2")
  assert.equal(item.label, "Show this project again")
  menu.input.session = session("p1", "sidecar", null)
  assert.equal(menu.item(), null)
  app.stop()
})

test("the menu offers nothing for Global or a session outside a listed project", async () => {
  const { app, session, mount } = menuHarness()
  assert.equal(mount(session(null)).item(), null)
  assert.equal(mount(session("global", "sidecar", { worktree: "/" })).item(), null)
  assert.equal(mount(session("p1", "sidecar", null)).item(), null)
  assert.equal(mount(session("unknown")).item(), null)
  app.stop()
})

test("a menu hide on a remote server stays in Desktop and never reaches local preferences", async () => {
  const { app, state, session, mount, tick, calls } = menuHarness()
  await mount(session("p1", "remote", { worktree: "/srv/alpha" })).item().onSelect()
  await tick()
  assert.equal(calls.length, 0)
  assert.deepEqual(state.value, [JSON.stringify(["remote", "/srv/alpha"])])
  app.stop()
})

test("the menu's Undo restores the hide and does nothing once the project was restored elsewhere", async () => {
  const { app, session, mount, tick, state, calls } = menuHarness()
  const item = mount(session()).item()
  await item.onSelect()
  await tick()
  await app.toasts.at(-1).actions[0].run()
  await tick()
  assert.equal(state.value.length, 0)
  // Hide again, restore through the menu, then the old toast's Undo must be inert.
  await item.onSelect()
  await tick()
  const stale = app.toasts.at(-1).actions[0]
  await item.onSelect()
  await tick()
  const before = calls.length
  await stale.run()
  await tick()
  assert.equal(calls.length, before)
  assert.equal(state.value.length, 0)
  app.stop()
})

test("Desktop still hides when saving the copy fails", async () => {
  const paths = new Set()
  const bridge = {
    on() { return () => {} },
    async initialize() { return { paths: [], error: "" } },
    async change({ remove }) { for (const p of remove) paths.add(p); return { paths: [...paths], error: "" } },
    async catalog() { throw new Error("main process gone") },
  }
  const { app, commands, document } = windowFor([], "en", bridge)
  await new Promise(resolve => setImmediate(resolve))
  await commands.manage()
  document.querySelector("input[type=checkbox]").click()
  document.querySelector("button[type=submit]").click()
  await new Promise(resolve => setImmediate(resolve))
  await new Promise(resolve => setImmediate(resolve))
  assert.deepEqual([...paths], ["c:/a/demo"])
  app.stop()
})

test("the filter select follows the theme so its options stay readable", async () => {
  const { app, commands, document, pick } = filterWindow()
  const scheme = () => document.querySelector("select").style.colorScheme
  // jsdom does not resolve `color: inherit`, so resolve it from the body like a browser.
  const real = document.defaultView.getComputedStyle.bind(document.defaultView)
  document.defaultView.getComputedStyle = el => el.tagName === "SELECT" ? real(document.body) : real(el)
  document.body.style.color = "rgb(240, 240, 240)"
  await commands.manage()
  assert.equal(scheme(), "dark")
  document.body.style.color = "rgb(20, 20, 20)"
  pick("3")
  assert.equal(scheme(), "light")
  document.body.style.color = "rgb(240, 240, 240)"
  pick("all")
  assert.equal(scheme(), "dark")
  document.body.style.color = ""
  document.body.style.color = "not a colour"
  pick("1")
  assert.equal(scheme(), "")
  app.stop()
})

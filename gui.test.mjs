import test from "node:test"
import assert from "node:assert/strict"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createPreferences } from "./src/preferences.cjs"
import catalogs from "./src/catalog.cjs"
import locales from "./src/i18n.cjs"
import rpc from "./src/rpc.cjs"
import model from "./src/gui/model.cjs"
import marksModule from "./src/gui/marks.cjs"
import syncModule from "./src/gui/sync.cjs"

function store(t, { editable = () => true, local = editable, wrap = prefs => prefs } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "tidy-gui-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const prefs = wrap(createPreferences(dir))
  const server = rpc.createRpc({ editable, local, preferences: () => prefs, catalog: catalogs.createCatalog })
  t.after(server.stop)
  return { dir, prefs, file: join(dir, "projects.json"), ...server, call: server.handlers }
}
const ok = (...paths) => ({ paths, writable: true, error: "" })

test("state returns the whole list on this computer", async t => {
  const { call, prefs } = store(t)
  prefs.change({ remove: ["/work/a"], restore: [] })
  assert.deepEqual(await call.state({ projects: [] }), ok("/work/a"))
})

test("where the list cannot change, state answers only about supplied projects and nothing changes", async t => {
  const { call, prefs, file, dir } = store(t, { editable: () => false })
  prefs.change({ remove: ["/work/a", "/work/secret"], restore: [] })
  const before = readFileSync(file, "utf8")
  assert.deepEqual(await call.state({ projects: ["/work/a/", "/work/b"] }), { paths: ["/work/a"], writable: false, error: "" })
  assert.equal((await call.change({ hide: ["/work/b"], show: [] })).error, "readOnly")
  assert.equal((await call.recover({})).error, "readOnly")
  assert.deepEqual(await call.catalog({ projects: [{ path: "/work/a", name: "", lastUsed: 1 }] }), { saved: false })
  assert.equal(readFileSync(file, "utf8"), before)
  assert.ok(!readdirSync(dir).includes("catalog.json"))
})

test("change hides a missing folder, shows it again and rejects relative paths as a whole", async t => {
  const { call, prefs } = store(t)
  assert.deepEqual(await call.change({ hide: ["/work/gone/"], show: [] }), { ...ok("/work/gone"), added: ["/work/gone"] })
  assert.equal((await call.change({ hide: ["/work/x", "rel"], show: [] })).error, "saveError")
  assert.deepEqual(prefs.read(), ["/work/gone"])
  assert.deepEqual(await call.change({ hide: ["/work/gone"], show: [] }), { ...ok("/work/gone"), added: [] })
  assert.deepEqual(await call.change({ hide: ["/"], show: ["/work/gone"] }), { ...ok("/"), added: ["/"] })
})

test("a damaged list is reported, kept and recoverable", async t => {
  const { call, prefs, file, dir } = store(t)
  prefs.change({ remove: ["/work/a"], restore: [] })
  writeFileSync(file, "invalid")
  assert.equal((await call.state({ projects: [] })).error, "damaged")
  assert.equal((await call.change({ hide: ["/work/b"], show: [] })).error, "damaged")
  assert.equal(readFileSync(file, "utf8"), "invalid")
  assert.deepEqual(await call.recover({}), ok("/work/a"))
  assert.equal(readdirSync(dir).filter(name => name.startsWith("projects.json.damaged.")).length, 1)
  assert.equal((await call.recover({})).error, "recoveryError")
})

test("a held lock reports locked", async t => {
  const { call, prefs, file } = store(t)
  prefs.change({ remove: ["/work/a"], restore: [] })
  writeFileSync(file + ".lock", "")
  assert.equal((await call.change({ hide: ["/work/b"], show: [] })).error, "locked")
  assert.deepEqual(prefs.read(), ["/work/a"])
})

test("a list that cannot be read is not reported as a failed save", async t => {
  const { call, file } = store(t)
  mkdirSync(file)
  assert.equal((await call.state({ projects: [] })).error, "error")
  assert.equal((await call.change({ hide: ["/work/a"], show: [] })).error, "saveError")
})

test("any call starts the watcher, since OpenCode may have unloaded the previous one", async t => {
  for (const [method, input] of [["change", { hide: [], show: [] }], ["catalog", { projects: [] }], ["recover", {}]]) {
    let subscribed = 0
    const { call, watch } = store(t, { wrap: prefs => ({ ...prefs, watch() { subscribed++; return () => {} } }) })
    watch(() => {})
    await call[method](input)
    assert.equal(subscribed, 1, method)
  }
})

test("a call still waiting for the lock saves nothing after Tidy unloads", async t => {
  const { call, prefs, file, stop } = store(t)
  writeFileSync(file + ".lock", "")
  const pending = call.change({ hide: ["/work/a"], show: [] })
  stop()
  rmSync(file + ".lock")
  assert.equal((await pending).error, "saveError")
  assert.deepEqual(prefs.read(), [])
})

for (const method of ["change", "recover"]) {
  test(`${method} refuses a pending write if other computers gain access while waiting for the lock`, async t => {
    let local = true
    const { call, prefs, file } = store(t, { editable: () => local })
    prefs.change({ remove: ["/work/private"], restore: [] })
    if (method === "recover") writeFileSync(file, "invalid")
    const before = readFileSync(file, "utf8")
    writeFileSync(file + ".lock", "")
    const pending = method === "recover" ? call.recover({}) : call.change({ hide: ["/work/b"], show: [] })
    local = false
    rmSync(file + ".lock")
    const reply = await pending
    assert.equal(readFileSync(file, "utf8"), before)
    assert.deepEqual(reply, { paths: [], writable: false, error: "readOnly", ...(method === "change" ? { added: [] } : {}) })
  })
}

test("the watcher starts with the first state call, emits once per change and stops", async t => {
  const watchers = new Set()
  let subscribed = 0, emitted = 0
  const { call, watch, stop } = store(t, { wrap: prefs => ({ ...prefs, watch(callback) {
    subscribed++
    watchers.add(callback)
    return () => watchers.delete(callback)
  } }) })
  watch(() => { emitted++ })
  assert.equal(subscribed, 0)
  await call.state({ projects: [] })
  await call.state({ projects: [] })
  assert.equal(subscribed, 1)
  const [fire] = watchers
  fire()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(emitted, 1)
  stop()
  assert.equal(watchers.size, 0)
  fire()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(emitted, 1)
})

test("catalog writes the local copy without Global", async t => {
  const { call, dir } = store(t)
  const projects = [{ path: "/", name: "Global", lastUsed: 9 }, { path: "/work/a", name: "A", lastUsed: 5 }]
  assert.deepEqual(await call.catalog({ projects }), { saved: true })
  assert.deepEqual(catalogs.createCatalog(dir).read().projects, [projects[1]])
})

test("Desktop never replaces the copy the agent reads with remote access on", async t => {
  const { call, dir } = store(t, { local: () => false })
  assert.equal((await call.change({ hide: ["/work/a"], show: [] })).error, "")
  assert.deepEqual(await call.catalog({ projects: [{ path: "/work/a", name: "A", lastUsed: 5 }] }), { saved: false })
  assert.ok(!readdirSync(dir).includes("catalog.json"))
})

// Rules. Project rows as GET /api/project?archived=true returns them.
const DAY = 24 * 60 * 60 * 1000, NOW = Date.UTC(2026, 11, 28)
const proj = (canonical, { id = canonical, name, active = NOW, archived, workspaceID } = {}) =>
  ({ id, canonical, name, workspaceID, time: { active, archived } })
const listed = (rows, options) => model.visibleRows(rows, { view: "visible", query: "", filter: "all", now: NOW, ...options }).map(row => row.path)

test("rows merge one folder and keep hidden folders OpenCode no longer lists", () => {
  const rows = model.toRows([
    proj("/work/a", { id: "old", name: "Old", active: NOW, archived: NOW }),
    proj("/work/a/", { id: "new", name: "New", active: NOW - DAY }),
    proj("/work/b", { id: "b1", name: "First", active: NOW - 2 * DAY }),
    proj("/work/b", { id: "b2", name: "Latest", active: NOW - DAY }),
    proj("/", { id: "global" }),
  ], ["/work/b", "/old/gone"])
  assert.deepEqual(rows.map(row => [row.path, row.name, row.hidden]), [
    ["/", "", false], ["/work/a", "New", false], ["/work/b", "Latest", true], ["/old/gone", "gone", true],
  ])
  assert.equal(rows[0].global, true)
  assert.equal(rows[1].archived, false)
})

test("a project without a name is called like its folder", () => {
  assert.deepEqual(model.toRows([proj("/work/site"), proj("C:\\Work\\Site")], []).map(row => row.name).sort(), ["Site", "site"])
})

test("filters match 0.4.0, and the Hidden view only searches", () => {
  const rows = model.toRows([
    proj("/work/recent", { name: "Recent" }), proj("/work/stale", { name: "Stale", active: Date.UTC(2026, 7, 1) }),
    proj("/work/missing", { name: "Missing", archived: NOW }), proj("/work/hid", { name: "Hid" }),
  ], ["/work/hid"])
  assert.deepEqual(listed(rows), ["/work/recent", "/work/stale", "/work/missing"])
  assert.deepEqual(listed(rows, { filter: "3" }), ["/work/stale"])
  assert.deepEqual(listed(rows, { filter: "missing" }), ["/work/missing"])
  assert.deepEqual(listed(rows, { query: " STALE " }), ["/work/stale"])
  assert.deepEqual(listed(rows, { view: "hidden", filter: "missing" }), ["/work/hid"])
  assert.deepEqual(listed(rows, { view: "hidden", query: "recent" }), [])
})

test("select all skips Global and what is already selected", () => {
  const rows = model.toRows([proj("/", { id: "global" }), proj("/work/a"), proj("/work/b")], [])
  assert.deepEqual(model.selectable(rows, new Set(["/work/a"])), ["/work/b"])
})

test("sessions follow their project ID, never a parent folder", () => {
  const projects = [proj("/work", { id: "w" }), proj("/work/app", { id: "app" }), proj("/two", { id: "t1" }), proj("/two", { id: "t2" })]
  const sessions = [
    { id: "own", projectId: "w", directory: "/work/sub" }, { id: "nested", projectId: "app", directory: "/work/app" },
    { id: "unknown-in", projectId: "x", directory: "/work/other" }, { id: "unknown-exact", directory: "/work" },
    { id: "twin-exact", projectId: "t1", directory: "/two" }, { id: "twin-sub", projectId: "t1", directory: "/two/sub" },
    { id: "open", projectId: "w", directory: "/work" },
  ]
  const marked = model.sessionsToHide(sessions, projects, new Set(["/work", "/two"]), new Set(["open"]))
  assert.deepEqual([...marked].sort(), ["own", "twin-exact", "unknown-exact"])
  assert.equal(model.sessionsToHide(sessions, projects, new Set(), new Set()).size, 0)
})

test("the catalog copy has no Global, archived or workspace projects", () => {
  assert.deepEqual(model.catalogEntries([
    proj("/", { id: "global" }), proj("/work/a", { name: "A", active: 5 }), proj("/work/old", { archived: 3 }),
    proj("/work/tree", { workspaceID: "w1" }), { id: "bare", canonical: "/work/bare" },
  ]), [{ path: "/work/a", name: "A", lastUsed: 5 }, { path: "/work/bare", name: "", lastUsed: 0 }])
})

test("Windows folders match in any case and keep the server's spelling", () => {
  const rows = model.toRows([proj("C:\\Work\\A", { name: "A" })], ["c:/work/a"])
  assert.deepEqual(rows.map(row => [row.path, row.directory, row.hidden]), [["c:/work/a", "C:\\Work\\A", true]])
})

// A fake Desktop: manual clock and signals, real RPC handlers and preferences.
function signal() {
  const listeners = new Set()
  let version = 0
  return {
    Connect(callback) { listeners.add(callback); return { Disconnect: () => listeners.delete(callback) } },
    Fire(...args) { version++; for (const callback of [...listeners]) callback(...args) },
    Version: () => version,
  }
}
// The real server rejects calls and answers that break the RPC's schemas.
function conforms(schema, value, at) {
  if (schema.type === "array") {
    assert.ok(Array.isArray(value), at)
    assert.ok(value.length <= (schema.maxItems ?? Infinity), `${at}: too long`)
    value.forEach((item, i) => conforms(schema.items, item, `${at}[${i}]`))
  } else if (schema.type === "object") {
    for (const key of schema.required) assert.ok(key in value, `${at}.${key} is missing`)
    for (const key of Object.keys(value)) conforms(schema.properties[key] ?? assert.fail(`${at}.${key} is unknown`), value[key], `${at}.${key}`)
  } else assert.equal(typeof value, schema.type, at)
  if (schema.enum) assert.ok(schema.enum.includes(value), `${at}: ${value}`)
}
// Lets every promise that needs no timer settle, including file reads behind the RPC.
async function settle() { for (let i = 0; i < 5; i++) await new Promise(resolve => setImmediate(resolve)) }
function fakeHost(t, { projects = [], sessions = [], open = [], routed, hidden = [], withProjects = true, local = () => true, offline = false } = {}) {
  const backend = store(t, { editable: local })
  if (hidden.length) backend.prefs.change({ remove: hidden, restore: [] })
  const calls = [], requests = [], timers = [], signals = {}
  const on = name => signals[name] ??= signal()
  const host = {
    ...backend, calls, requests, signals, projects, sessions, open, routed, offline, intercept: undefined,
    broken: [], listed: 0, slots: new Map(), hiddenSessions: new Set(), hiddenProjects: new Set(),
    async tick(seconds) {
      for (const timer of timers) timer.at -= seconds
      for (const timer of timers.filter(timer => timer.at <= 0)) { timers.splice(timers.indexOf(timer), 1); timer.run() }
      await settle()
    },
  }
  t.after(() => assert.deepEqual(host.broken, []))
  const answer = json => ({ ok: true, status: 200, json, text: "" })
  const down = { ok: false, status: 0, text: "", error: "offline" }
  const services = {
    Sessions: {
      List: () => { host.listed++; return host.sessions }, Open: () => host.sessions.filter(s => host.open.includes(s.id)),
      Routed: () => host.sessions.find(s => s.id === host.routed) ?? null,
      SetOwner(id, spec) { calls.push(["session", id, spec]); host.hiddenSessions[spec?.hideFromList ? "add" : "delete"](id) },
      Changed: on("sessions"), RoutedChanged: on("routed"),
    },
    Tabs: { Changed: on("tabs") }, App: { RouteChanged: on("route") },
    Server: {
      Connected: on("connected"),
      OnEvent: (type, options) => { assert.equal(options.server, "local"); return on(type) },
      async RequestAsync(method, path, body, options) {
        assert.deepEqual([method, path, options.server], ["GET", "/api/project?archived=true", "local"])
        return host.offline ? down : answer(host.projects)
      },
      async RpcAsync(id, method, input, options) {
        assert.deepEqual([id, options.server], ["opencode-tidy", "local"])
        requests.push([method, input])
        if (host.offline) return down
        const { input: takes, output: gives } = rpc.definition.methods[method]
        try { conforms(takes, input, method) } catch (error) { host.broken.push(error); return down }
        const data = await backend.call[method](structuredClone(input))
        try { conforms(gives, data, method) } catch (error) { host.broken.push(error); return down }
        await host.intercept?.(method)
        return answer({ output: data })
      },
    },
  }
  if (withProjects) services.Projects = {
    SetOwner(directory, spec, server) {
      calls.push(["project", directory, spec, server])
      host.hiddenProjects[spec?.hideFromList ? "add" : "delete"](directory)
    },
  }
  host.services = services
  host.ctx = {
    CreateSignal: signal, FocusChanged: on("focus"),
    AddSlot(spec) { host.slots.set(spec.at, spec); return { Withdraw() {}, Refresh() {} } },
    GetService(name) {
      if (!services[name]) throw new Error(`there is no service "${name}"`)
      return services[name]
    },
  }
  host.task = {
    spawn: run => { run() }, defer: run => { queueMicrotask(run) },
    delay: (seconds, run) => { timers.push({ at: seconds, run }) },
    wait: seconds => new Promise(resolve => timers.push({ at: seconds, run: resolve })),
  }
  host.sync = () => {
    const marks = marksModule.createMarks(host.ctx, host.task)
    return { marks, sync: syncModule.createSync({ ctx: host.ctx, marks, task: host.task }) }
  }
  host.started = async () => {
    const made = host.sync()
    made.sync.start()
    await settle()
    return made
  }
  return host
}
const session = (id, directory, projectId = directory) => ({ id, directory, projectId })
const sample = extra => ({ projects: [proj("/work/a"), proj("/work/b")], sessions: [session("s1", "/work/a"), session("s2", "/work/b")],
  hidden: ["/work/a"], ...extra })

test("without Projects.SetOwner sessions are still hidden and the page can say so", async t => {
  const host = fakeHost(t, sample({ withProjects: false }))
  const { marks, sync } = await host.started()
  assert.equal(marks.canHideProjects, false)
  assert.equal(sync.state().status, "ready")
  assert.deepEqual(host.calls, [["session", "s1", { hideFromList: true }]])
})

test("with Projects.SetOwner a hidden project is marked once and cleared when shown", async t => {
  const host = fakeHost(t, sample())
  const { marks, sync } = await host.started()
  await sync.refresh()
  assert.equal(marks.canHideProjects, true)
  assert.deepEqual(host.calls, [["project", "/work/a", { hideFromList: true }, "local"], ["session", "s1", { hideFromList: true }]])
  host.calls.length = 0
  assert.equal(await sync.show(["/work/a"]), true)
  assert.deepEqual(host.calls, [["project", "/work/a", undefined, "local"], ["session", "s1", null]])
  assert.deepEqual(host.prefs.read(), [])
})

test("an open or current session is left alone until its tab closes", async t => {
  const host = fakeHost(t, sample({ sessions: [session("s1", "/work/a"), session("s3", "/work/a")], open: ["s1"], routed: "s3" }))
  await host.started()
  assert.deepEqual([...host.hiddenSessions], [])
  host.routed = undefined
  host.signals.routed.Fire()
  await settle()
  assert.deepEqual([...host.hiddenSessions], ["s3"])
  host.open = []
  host.signals.tabs.Fire()
  await settle()
  assert.deepEqual([...host.hiddenSessions].sort(), ["s1", "s3"])
  host.routed = "s1"
  host.signals.routed.Fire()
  await settle()
  assert.deepEqual([...host.hiddenSessions], ["s3"])
})

test("a session that arrives later in a hidden project is hidden too", async t => {
  const host = fakeHost(t, sample())
  await host.started()
  host.sessions = [...host.sessions, session("s9", "/work/a")]
  host.signals.sessions.Fire(host.sessions.at(-1))
  await settle()
  assert.deepEqual([...host.hiddenSessions].sort(), ["s1", "s9"])
})

test("the sidebar is asked to redraw once after session marks change, and only then", async t => {
  const host = fakeHost(t, sample())
  let version = 0
  const { CreateSignal } = host.ctx
  const signals = []
  host.ctx.CreateSignal = () => { const made = CreateSignal(); signals.push({ ...made, Version: () => { version = made.Version(); return version } }); return signals.at(-1) }
  const { sync } = await host.started()
  const drawn = () => { assert.equal(host.slots.get("sidebar.footer").render(), null); return version }
  assert.equal(drawn(), 0)
  await host.tick(0.1)
  assert.equal(drawn(), 1)
  await sync.refresh()
  await host.tick(1)
  assert.equal(drawn(), 1)
  await sync.show(["/work/a"])
  await host.tick(0.1)
  assert.equal(drawn(), 2)
})

test("it waits for the server part and hides nothing meanwhile", async t => {
  const host = fakeHost(t, sample())
  host.offline = true
  const { sync } = await host.started()
  await host.tick(0.5)
  assert.equal(sync.state().status, "loading")
  assert.deepEqual(host.calls, [])
  host.offline = false
  await host.tick(1)
  assert.equal(sync.state().status, "ready")
  assert.deepEqual([...host.hiddenProjects], ["/work/a"])
})

test("a server part that never answers is reported, and picked up when it returns", async t => {
  const host = fakeHost(t, sample())
  host.offline = true
  const { sync } = await host.started()
  for (const seconds of [0.5, 1, 2, 4]) await host.tick(seconds)
  assert.equal(sync.state().status, "unavailable")
  host.offline = false
  await host.tick(8)
  assert.equal(sync.state().status, "ready")
})

test("a failed refresh warns without clearing marks until the next successful read", async t => {
  const host = fakeHost(t, sample())
  const { sync } = await host.started()
  host.offline = true
  await sync.refresh()
  assert.equal(sync.state().error, "error")
  assert.deepEqual([...host.hiddenProjects], ["/work/a"])
  host.offline = false
  await sync.refresh()
  assert.equal(sync.state().error, "")
})

test("large lists keep remote marks beyond the first request and never replace the catalog with a partial copy", async t => {
  let local = false
  const projects = Array.from({ length: 5001 }, (_, i) => proj(`/work/p${i}`, { id: String(i) }))
  const host = fakeHost(t, sample({ projects, local: () => local, hidden: ["/work/p0", "/work/p5000"] }))
  const { sync } = await host.started()
  assert.deepEqual([...host.hiddenProjects].sort(), ["/work/p0", "/work/p5000"])
  local = true
  await sync.refresh()
  assert.equal(existsSync(join(host.dir, "catalog.json")), false)
})

test("a damaged list keeps the current marks and reports it, and recovery clears the notice", async t => {
  const host = fakeHost(t, sample())
  const { sync } = await host.started()
  writeFileSync(host.file, "invalid")
  await sync.refresh()
  assert.equal(sync.state().error, "damaged")
  assert.deepEqual([...host.hiddenProjects], ["/work/a"])
  assert.equal(sync.state().rows.find(row => row.path === "/work/a").hidden, true)
  assert.equal(await sync.hide(["/work/b"]), false)
  assert.equal(readFileSync(host.file, "utf8"), "invalid")
  assert.equal(await sync.recover(), true)
  assert.equal(sync.state().error, "")
})

test("a change from the terminal arrives by event and by focus", async t => {
  const host = fakeHost(t, sample())
  await host.started()
  host.prefs.change({ remove: ["/work/b"], restore: [] })
  host.signals["rpc.opencode-tidy.changed"].Fire({ data: {} })
  await settle()
  assert.deepEqual([...host.hiddenProjects].sort(), ["/work/a", "/work/b"])
  host.prefs.change({ remove: [], restore: ["/work/a"] })
  host.signals.focus.Fire(false)
  await settle()
  assert.deepEqual([...host.hiddenProjects].sort(), ["/work/a", "/work/b"])
  host.signals.focus.Fire(true)
  await settle()
  assert.deepEqual([...host.hiddenProjects], ["/work/b"])
})

test("undo restores only the last hide and expires if someone else restored it", async t => {
  const host = fakeHost(t, sample())
  const { sync } = await host.started()
  assert.equal(sync.canUndo(), false)
  assert.deepEqual(await sync.hide(["/work/a", "/work/b"]), ["/work/b"])
  assert.equal(sync.canUndo(), true)
  assert.equal(await sync.undo(), true)
  assert.deepEqual(host.prefs.read(), ["/work/a"])
  assert.equal(sync.canUndo(), false)
  await sync.hide(["/work/b"])
  host.prefs.change({ remove: [], restore: ["/work/b"] })
  await sync.refresh()
  assert.equal(sync.canUndo(), false)
  assert.equal(await sync.undo(), false)
})

test("a slow old answer never replaces a newer one", async t => {
  const host = fakeHost(t, sample())
  const { sync } = await host.started()
  let release
  host.intercept = method => {
    if (method !== "state") return
    host.intercept = undefined
    return new Promise(resolve => { release = resolve })
  }
  const slow = sync.refresh()
  await settle()
  assert.deepEqual(await sync.hide(["/work/b"]), ["/work/b"])
  release()
  await slow
  assert.equal(sync.state().rows.find(row => row.path === "/work/b").hidden, true)
  assert.deepEqual([...host.hiddenProjects].sort(), ["/work/a", "/work/b"])
})

test("two changes at once are saved one after the other", async t => {
  const host = fakeHost(t, sample({ hidden: [] }))
  const { sync } = await host.started()
  let release
  host.intercept = () => { host.intercept = undefined; return new Promise(resolve => { release = resolve }) }
  const both = Promise.all([sync.hide(["/work/a"]), sync.hide(["/work/b"])])
  await settle()
  assert.equal(host.requests.filter(([method]) => method === "change").length, 1)
  release()
  assert.deepEqual(await both, [["/work/a"], ["/work/b"]])
  assert.deepEqual([...host.hiddenProjects].sort(), ["/work/a", "/work/b"])
  assert.equal(await sync.undo(), true)
  assert.deepEqual(host.prefs.read(), ["/work/a"])
})

test("hiding the same project twice keeps its undo", async t => {
  const host = fakeHost(t, sample({ hidden: [] }))
  const { sync } = await host.started()
  await Promise.all([sync.hide(["/work/a"]), sync.hide(["/work/a"])])
  assert.equal(await sync.undo(), true)
  assert.deepEqual(host.prefs.read(), [])
})

test("undo leaves alone what the terminal hid just before", async t => {
  const host = fakeHost(t, sample({ hidden: [] }))
  const { sync } = await host.started()
  host.prefs.change({ remove: ["/work/a"], restore: [] })
  await sync.hide(["/work/a", "/work/b"])
  await sync.undo()
  assert.deepEqual(host.prefs.read(), ["/work/a"])
})

test("a server opened to other computers meanwhile blocks the next save and says so", async t => {
  let alone = true
  const host = fakeHost(t, sample({ local: () => alone }))
  const { sync } = await host.started()
  alone = false
  assert.equal(await sync.hide(["/work/b"]), false)
  assert.equal(sync.state().writable, false)
  assert.equal(sync.state().error, "")
  assert.deepEqual([...host.hiddenProjects], ["/work/a"])
})

test("a server closed to other computers makes Desktop editable without a restart", async t => {
  let allowed = false
  const host = fakeHost(t, sample({ local: () => allowed }))
  const { sync } = await host.started()
  assert.equal(sync.state().writable, false)
  assert.equal(await sync.hide(["/work/b"]), false)
  allowed = true
  await sync.refresh()
  assert.equal(sync.state().writable, true)
  assert.deepEqual(await sync.hide(["/work/b"]), ["/work/b"])
  assert.deepEqual([...host.hiddenProjects].sort(), ["/work/a", "/work/b"])
})

test("a failed save says so and changes nothing on screen", async t => {
  const host = fakeHost(t, sample())
  const { sync } = await host.started()
  host.offline = true
  assert.equal(await sync.hide(["/work/b"]), false)
  assert.equal(sync.state().error, "saveError")
  assert.deepEqual([...host.hiddenProjects], ["/work/a"])
  host.offline = false
  assert.deepEqual(await sync.hide(["/work/b"]), ["/work/b"])
  assert.equal(sync.state().error, "")
})

test("read-only lists apply but do not save", async t => {
  const host = fakeHost(t, sample({ local: () => false }))
  const { sync } = await host.started()
  assert.equal(sync.state().writable, false)
  assert.deepEqual([...host.hiddenProjects], ["/work/a"])
  assert.equal(await sync.hide(["/work/b"]), false)
  assert.deepEqual(host.prefs.read(), ["/work/a"])
})

test("the local copy of the projects is written only from a list just read", async t => {
  const host = fakeHost(t, sample())
  const { sync } = await host.started()
  const copy = () => catalogs.createCatalog(host.dir).read().projects.map(p => p.path)
  assert.deepEqual(copy(), ["/work/a", "/work/b"])
  await sync.hide(["/work/b"])
  await settle()
  assert.equal(host.requests.filter(([method]) => method === "catalog").length, 1)
  host.projects = [...host.projects, proj("/work/c")]
  await sync.refresh()
  await settle()
  assert.deepEqual(copy(), ["/work/a", "/work/b", "/work/c"])
})

test("a new project shows up without leaving the window", async t => {
  const host = fakeHost(t, sample())
  const { sync } = await host.started()
  const known = path => sync.state().rows.some(row => row.path === path)
  const add = path => { host.projects = [...host.projects, proj(path)] }
  add("/work/c")
  host.signals.route.Fire({ kind: "session" })
  await settle()
  assert.equal(known("/work/c"), false)
  host.signals.route.Fire({ kind: "settings", settingsPage: "any" })
  await settle()
  assert.equal(known("/work/c"), true)

  for (const [event, path] of [["session.created", "/work/d"], ["project.updated", "/work/e"]]) {
    add(path)
    const loads = () => host.requests.filter(([method]) => method === "state").length, before = loads()
    for (let i = 0; i < 5; i++) host.signals[event]?.Fire({})
    await host.tick(1)
    assert.equal(known(path), true, event)
    assert.equal(loads(), before + 1)
  }
})

test("a missed change is picked up on reconnecting and within a minute", async t => {
  const host = fakeHost(t, sample())
  await host.started()
  host.prefs.change({ remove: ["/work/b"], restore: [] })
  host.signals.connected.Fire(false)
  await settle()
  assert.deepEqual([...host.hiddenProjects], ["/work/a"])
  host.signals.connected.Fire(true)
  await settle()
  assert.deepEqual([...host.hiddenProjects].sort(), ["/work/a", "/work/b"])
  for (const path of ["/work/a", "/work/b"]) {
    host.prefs.change({ remove: [], restore: [path] })
    await host.tick(60)
    assert.ok(!host.hiddenProjects.has(path))
  }
})

test("with nothing hidden, session changes cost nothing", async t => {
  const host = fakeHost(t, sample({ hidden: [] }))
  const { sync } = await host.started()
  for (let i = 0; i < 3; i++) { host.signals.sessions.Fire(); await settle() }
  assert.equal(host.listed, 0)
  await sync.hide(["/work/a"])
  assert.ok(host.listed > 0)
})

test("coming back to the window while the server part starts does not stop the retries", async t => {
  const host = fakeHost(t, sample())
  host.offline = true
  const { sync } = host.sync()
  sync.start()
  host.signals.focus.Fire(true)
  await settle()
  host.offline = false
  await host.tick(0.5)
  assert.equal(sync.state().status, "ready")
})

test("the project menu follows the session's own project", () => {
  const projects = [proj("/", { id: "global" }), proj("/work", { id: "w" }), proj("/two", { id: "t" }), proj("/three", { id: "t" })]
  const rows = model.toRows(projects, [])
  const target = (projectId, serverId = "local") => model.menuRow({ id: "s", projectId, serverId, directory: "/work/tree" }, projects, rows)?.path
  assert.equal(target("w"), "/work")
  for (const id of ["global", "t", "x", undefined]) assert.equal(target(id), undefined, String(id))
  assert.equal(target("w", "https://remote"), undefined)
  assert.equal(model.menuRow(null, projects, rows), undefined)
})

// The built plugin, drawn through a fake ui that returns plain objects.
const catalog = id => JSON.parse(readFileSync(`gui/locales/${id}.json`, "utf8"))
async function desktop(t, options) {
  const host = fakeHost(t, options)
  const pages = new Map(), { slots } = host, toasts = []
  let locale = "en"
  Object.assign(host.services, {
    I18n: {
      Locale: () => ({ id: locale }), Changed: host.signals.locale = signal(),
      Date: (ms, style) => { assert.ok(["time", "monthDay", "monthDayYear", "dateTime"].includes(style), style); return new Date(ms).toISOString() },
      T: (key, args = {}) => (catalog(locale)[key] ?? assert.fail(key)).replace(/\{\{(\w+)\}\}/g, (_, name) => String(args[name] ?? "")),
    },
    Toast: { Show: spec => { toasts.push(spec) }, Error: title => { toasts.push({ title, variant: "error" }) } },
  })
  host.services.Sessions.Get = id => host.sessions.find(s => s.id === id) ?? null
  Object.assign(host.ctx, {
    CreateEditor() { let text = ""; const Changed = signal()
      return { Text: () => text, Version: Changed.Version, Changed, SetText(value) { text = value; Changed.Fire(value) } } },
    AddSettingsPage(spec) { pages.set(spec.id, spec); return { Withdraw: () => pages.delete(spec.id), Refresh() {} } },
  })
  const ui = new Proxy({}, { get: (_, type) => (...args) => {
    const children = args.find(Array.isArray) ?? [], props = args.find(arg => arg && typeof arg === "object" && !Array.isArray(arg)) ?? {}
    if (type === "virtualList") return { type, props, children: Array.from({ length: props.count }, (_, i) => props.renderRow(i)) }
    return { type, props: typeof args[0] === "string" ? { text: args[0], ...props } : props, children }
  } })
  const module = { exports: {} }
  const load = new Function("module", "exports", "require", "task", readFileSync("gui/init.js", "utf8"))
  load(module, module.exports, id => ({ "@opencode/plugin": { defineWindow: setup => setup }, "@opencode/ui": ui })[id] ?? assert.fail(id), host.task)
  module.exports(host.ctx)
  await settle()
  const memos = new Map()
  const view = { Handler: run => run, Memo(key, version, build) {
    if (memos.get(key)?.version !== version) memos.set(key, { version, node: build() })
    return memos.get(key).node
  } }
  const flat = node => node ? [node, ...node.children.flatMap(flat)] : []
  const all = () => flat(pages.get("manage").render(view, {}))
  const menu = id => flat(slots.get("session.location.menu").render(view, { sessionId: id, shown: true }))
  const labels = nodes => nodes.map(node => node.props.text).filter(Boolean)
  return {
    ...host, host, pages, toasts, all, menu,
    texts: () => labels(all()), menuTexts: id => labels(menu(id)),
    rows: () => all().filter(node => node.type === "checkbox").map(node => node.props.text),
    find: (type, text) => all().find(node => node.type === type && (!text || node.props.text?.startsWith(text))),
    async press(text) { const node = all().find(n => n.type === "button" && n.props.text.startsWith(text)); assert.ok(node && !node.props.disabled, text); node.props.onPress({}); await settle() },
    tick(text, checked = true) { all().find(node => node.type === "checkbox" && node.props.text === text).props.onChange({ checked }) },
    choose(type, value) { all().find(node => node.type === type).props.onChange({ value }) },
    async language(id) { locale = id; host.signals.locale.Fire({ id }); await settle() },
  }
}

test("the page hides the selection, shows it again from Hidden and offers undo", async t => {
  const app = await desktop(t, sample({ hidden: [] }))
  assert.deepEqual(app.rows(), ["a", "b"])
  assert.equal(app.find("button", "Remove from list").props.disabled, true)
  assert.equal(app.find("button", "Undo last hide"), undefined)
  app.tick("a")
  await app.press("Remove from list (1)")
  assert.deepEqual(app.prefs.read(), ["/work/a"])
  assert.deepEqual(app.rows(), ["b"])
  await app.press("Undo last hide")
  assert.deepEqual(app.rows(), ["a", "b"])
  app.tick("b")
  await app.press("Remove from list (1)")
  app.choose("tabs", "hidden")
  assert.deepEqual(app.rows(), ["b"])
  app.tick("b")
  await app.press("Show in list (1)")
  assert.deepEqual(app.prefs.read(), [])
  assert.ok(app.texts().includes("No hidden projects."))
})

test("select all shows the count and leaves Global unticked", async t => {
  const app = await desktop(t, sample({ hidden: [], projects: [proj("/", { id: "global" }), proj("/work/a"), proj("/work/b")] }))
  assert.ok(app.rows().includes("Global (/)"))
  await app.press("Select all shown (2)")
  assert.equal(app.find("button", "Select all shown"), undefined)
  assert.equal(app.find("checkbox", "Global").props.checked, false)
  await app.press("Remove from list (2)")
  assert.deepEqual(app.prefs.read().sort(), ["/work/a", "/work/b"])
})

test("changing the view clears the selection, and a row hidden elsewhere leaves it", async t => {
  const app = await desktop(t, sample({ hidden: [] }))
  app.tick("a")
  app.tick("b")
  app.prefs.change({ remove: ["/work/a"], restore: [] })
  app.signals.focus.Fire(true)
  await settle()
  assert.ok(app.find("button", "Remove from list (1)"))
  app.choose("tabs", "hidden")
  app.choose("tabs", "visible")
  assert.equal(app.find("button", "Remove from list").props.disabled, true)
})

test("search and filter narrow the list", async t => {
  const app = await desktop(t, sample({ hidden: [], projects: [proj("/work/a", { active: 1 }), proj("/work/b", { active: Date.now() })] }))
  app.choose("select", "12")
  assert.deepEqual(app.rows(), ["a"])
  app.find("field").props.editor.SetText("zzz")
  assert.deepEqual(app.rows(), [])
  assert.ok(app.texts().includes("No matches"))
})

test("notices appear only when they apply", async t => {
  const notice = catalog("en").projectsStillListed
  assert.ok(!(await desktop(t, sample())).texts().includes(notice))
  assert.ok((await desktop(t, sample({ withProjects: false }))).texts().includes(notice))

  const remote = await desktop(t, sample({ local: () => false }))
  assert.ok(remote.texts().includes(catalog("en").readOnly))
  assert.ok(remote.all().filter(node => node.type === "checkbox" || node.type === "button").every(node => node.props.disabled))

  const damaged = await desktop(t, sample())
  writeFileSync(damaged.file, "invalid")
  await damaged.press("Restore Tidy preferences").then(() => assert.fail("no recovery while healthy"), () => {})
  damaged.signals.focus.Fire(true)
  await settle()
  assert.ok(damaged.texts().includes(catalog("en").damaged))
  await damaged.press("Restore Tidy preferences")
  assert.ok(!damaged.texts().includes(catalog("en").damaged))
  assert.equal(damaged.toasts.at(-1).title, "Tidy preferences restored.")
})

test("a server part that does not answer replaces the list", async t => {
  const app = await desktop(t, sample({ offline: true }))
  assert.ok(app.texts().includes("Loading projects…"))
  for (const seconds of [0.5, 1, 2, 4]) await app.host.tick(seconds)
  assert.ok(app.texts().includes(catalog("en").serverUnavailable))
  assert.equal(app.find("checkbox"), undefined)
})

test("the project menu hides, shows and undoes its own project", async t => {
  const local = session("s2", "/work/b"), remote = { ...session("r", "/work/b"), serverId: "https://remote" }
  const app = await desktop(t, sample({ projects: [...sample().projects, proj("/", { id: "global" })],
    sessions: [{ ...local, serverId: "local" }, { ...session("g", "/tmp", "global"), serverId: "local" }, remote] }))
  assert.deepEqual([app.menuTexts("g"), app.menuTexts("r"), app.menuTexts("none")], [[], [], []])
  assert.deepEqual(app.menuTexts("s2"), ["Hide this project"])
  const choose = async () => { app.menu("s2").find(node => node.props.onPress).props.onPress({}); await settle() }
  await choose()
  assert.deepEqual(app.prefs.read(), ["/work/a", "/work/b"])
  assert.deepEqual(app.menuTexts("s2"), ["Show this project again"])
  assert.equal(app.toasts.at(-1).title, "Hidden from the list")
  app.toasts.at(-1).actions[0].run()
  await settle()
  assert.deepEqual(app.prefs.read(), ["/work/a"])
  await choose()
  await choose()
  assert.deepEqual(app.prefs.read(), ["/work/a"])
  assert.equal(app.toasts.at(-1).title, "Project restored")
})

test("each notice undoes its own project", async t => {
  const app = await desktop(t, sample({ hidden: [], sessions: ["a", "b"].map(name => ({ ...session(name, `/work/${name}`), serverId: "local" })) }))
  for (const id of ["a", "b"]) { app.menu(id).find(node => node.props.onPress).props.onPress({}); await settle() }
  const [first, second] = app.toasts.slice()
  assert.deepEqual([first.description, second.description], ["a", "b"])
  first.actions[0].run()
  await settle()
  assert.deepEqual(app.prefs.read(), ["/work/b"])
  assert.equal(app.toasts.at(-1).title, "Project restored")
  second.actions[0].run()
  await settle()
  assert.deepEqual(app.prefs.read(), [])
})

test("a stale menu cannot offer to undo another client's hide", async t => {
  const app = await desktop(t, sample({ sessions: [{ ...session("s2", "/work/b"), serverId: "local" }] }))
  const button = app.menu("s2").find(node => node.props.onPress)
  app.prefs.change({ remove: ["/work/b"], restore: [] })
  await button.props.onPress({})
  await settle()
  assert.deepEqual(app.menuTexts("s2"), ["Show this project again"])
  assert.deepEqual(app.toasts.flatMap(toast => toast.actions ?? []), [])
  assert.deepEqual(app.prefs.read(), ["/work/a", "/work/b"])
})

test("the project menu stays out of a read-only list and explains a failed save", async t => {
  const sessions = [{ ...session("s2", "/work/b"), serverId: "local" }]
  assert.deepEqual((await desktop(t, sample({ sessions, local: () => false }))).menuTexts("s2"), [])
  const app = await desktop(t, sample({ sessions }))
  app.host.offline = true
  app.menu("s2").find(node => node.props.onPress).props.onPress({})
  await settle()
  assert.deepEqual(app.toasts, [{ title: catalog("en").saveError, variant: "error" }])
})

test("the page follows the interface language", async t => {
  const app = await desktop(t, sample())
  assert.equal(app.pages.get("manage").title, "Manage projects")
  await app.language("es")
  assert.equal(app.pages.get("manage").title, "Gestionar proyectos")
  assert.ok(app.find("button", "Quitar de la lista"))
})

test("the build writes ten complete catalogs", () => {
  const files = { en: "en", es: "es", fr: "fr", de: "de", it: "it", pt: "pt", br: "pt-BR", zh: "zh", ja: "ja", ko: "ko" }
  assert.deepEqual(readdirSync("gui/locales").sort(), Object.keys(files).map(id => `${id}.json`).sort())
  const keys = Object.keys(catalog("en"))
  for (const [id, locale] of Object.entries(files)) {
    assert.deepEqual(Object.keys(catalog(id)), keys)
    for (const [key, text] of Object.entries(catalog(id))) {
      assert.equal(text, locales.messages[locale][key].replace(/\{(\w+)\}/g, "{{$1}}"), `${id}: ${key}`)
    }
  }
})

test("gui/init.js is self-contained and asks for one permission", () => {
  const source = readFileSync("gui/init.js", "utf8")
  assert.deepEqual([...new Set([...source.matchAll(/require\("([^"]+)"\)/g)].map(match => match[1]))].sort(), ["@opencode/plugin", "@opencode/ui"])
  assert.doesNotMatch(source, /Symbol\(|\bProxy\b|setTimeout|queueMicrotask|node:/)
  assert.ok(source.length < 2 * 1024 * 1024)
  const manifest = readFileSync("gui/plugin.toml", "utf8"), { version } = JSON.parse(readFileSync("package.json", "utf8"))
  for (const line of ['id = "opencode-tidy"', `version = "${version}"`, 'contract = "1.22"', 'capabilities = ["server-rpc"]']) {
    assert.ok(manifest.split("\n").includes(line), line)
  }
  assert.ok(!existsSync("gui-experimental.cjs"))
})

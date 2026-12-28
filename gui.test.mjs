import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createPreferences } from "./src/preferences.cjs"
import catalogs from "./src/catalog.cjs"
import rpc from "./src/rpc.cjs"
import model from "./src/gui/model.cjs"
import marksModule from "./src/gui/marks.cjs"
import syncModule from "./src/gui/sync.cjs"

function store(t, { local = () => true, wrap = prefs => prefs } = {}) {
  const dir = mkdtempSync(join(tmpdir(), "tidy-gui-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const prefs = wrap(createPreferences(dir))
  const server = rpc.createRpc({ local, preferences: () => prefs, catalog: catalogs.createCatalog })
  t.after(server.stop)
  return { dir, prefs, file: join(dir, "projects.json"), ...server, call: server.handlers }
}
const ok = (...paths) => ({ paths, writable: true, error: "" })

test("state returns the whole list on this computer", async t => {
  const { call, prefs } = store(t)
  prefs.change({ remove: ["/work/a"], restore: [] })
  assert.deepEqual(await call.state({ projects: [] }), ok("/work/a"))
})

test("with remote access, state answers only about supplied projects and nothing changes", async t => {
  const { call, prefs, file, dir } = store(t, { local: () => false })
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
  assert.deepEqual(await call.change({ hide: ["/work/gone/"], show: [] }), ok("/work/gone"))
  assert.equal((await call.change({ hide: ["/work/x", "rel"], show: [] })).error, "saveError")
  assert.deepEqual(prefs.read(), ["/work/gone"])
  assert.deepEqual(await call.change({ hide: ["/"], show: ["/work/gone"] }), ok("/"))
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
// Lets every promise that needs no timer settle, including file reads behind the RPC.
async function settle() { for (let i = 0; i < 5; i++) await new Promise(resolve => setImmediate(resolve)) }
function fakeHost(t, { projects = [], sessions = [], open = [], routed, hidden = [], withProjects = true, local = () => true } = {}) {
  const backend = store(t, { local })
  if (hidden.length) backend.prefs.change({ remove: hidden, restore: [] })
  const calls = [], requests = [], timers = [], signals = {}
  const on = name => signals[name] ??= signal()
  const host = {
    ...backend, calls, requests, signals, projects, sessions, open, routed, offline: false, intercept: undefined,
    hiddenSessions: new Set(), hiddenProjects: new Set(),
    async tick(seconds) {
      for (const timer of timers) timer.at -= seconds
      for (const timer of timers.filter(timer => timer.at <= 0)) { timers.splice(timers.indexOf(timer), 1); timer.run() }
      await settle()
    },
  }
  const answer = json => ({ ok: true, status: 200, json, text: "" })
  const down = { ok: false, status: 0, text: "", error: "offline" }
  const services = {
    Sessions: {
      List: () => host.sessions, Open: () => host.sessions.filter(s => host.open.includes(s.id)),
      Routed: () => host.sessions.find(s => s.id === host.routed) ?? null,
      SetOwner(id, spec) { calls.push(["session", id, spec]); host.hiddenSessions[spec?.hideFromList ? "add" : "delete"](id) },
      Changed: on("sessions"), RoutedChanged: on("routed"),
    },
    Tabs: { Changed: on("tabs") },
    Server: {
      OnEvent: (type, options) => { assert.equal(options.server, "local"); return on(type) },
      async RequestAsync(method, path, body, options) {
        assert.deepEqual([method, path, options.server], ["GET", "/api/project?archived=true", "local"])
        return host.offline ? down : answer(host.projects)
      },
      async RpcAsync(id, method, input, options) {
        assert.deepEqual([id, options.server], ["opencode-tidy", "local"])
        requests.push([method, input])
        if (host.offline) return down
        const data = await backend.call[method](structuredClone(input))
        await host.intercept?.(method)
        return answer({ data })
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
    const marks = marksModule.createMarks(host.ctx)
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
  assert.equal(await sync.hide(["/work/a", "/work/b"]), true)
  assert.equal(sync.canUndo("/work/a"), false)
  assert.equal(sync.canUndo("/work/b"), true)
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
  assert.equal(await sync.hide(["/work/b"]), true)
  release()
  await slow
  assert.equal(sync.state().rows.find(row => row.path === "/work/b").hidden, true)
  assert.deepEqual([...host.hiddenProjects].sort(), ["/work/a", "/work/b"])
})

test("two changes at once are saved one after the other", async t => {
  const host = fakeHost(t, sample({ hidden: [] }))
  const { sync } = await host.started()
  assert.deepEqual(await Promise.all([sync.hide(["/work/a"]), sync.hide(["/work/b"])]), [true, true])
  assert.deepEqual([...host.hiddenProjects].sort(), ["/work/a", "/work/b"])
  assert.equal(sync.canUndo("/work/a"), false)
  assert.equal(sync.canUndo("/work/b"), true)
})

test("a failed save says so and changes nothing on screen", async t => {
  const host = fakeHost(t, sample())
  const { sync } = await host.started()
  host.offline = true
  assert.equal(await sync.hide(["/work/b"]), false)
  assert.equal(sync.state().error, "saveError")
  assert.deepEqual([...host.hiddenProjects], ["/work/a"])
  host.offline = false
  assert.equal(await sync.hide(["/work/b"]), true)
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

test("the local copy of the projects is refreshed after loading and after a change", async t => {
  const host = fakeHost(t, sample())
  const { sync } = await host.started()
  assert.deepEqual(catalogs.createCatalog(host.dir).read().projects.map(p => p.path), ["/work/a", "/work/b"])
  await sync.hide(["/work/b"])
  await settle()
  assert.equal(host.requests.filter(([method]) => method === "catalog").length, 2)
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

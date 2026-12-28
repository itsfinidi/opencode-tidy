import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createPreferences } from "./src/preferences.cjs"
import catalogs from "./src/catalog.cjs"
import rpc from "./src/rpc.cjs"
import model from "./src/gui/model.cjs"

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

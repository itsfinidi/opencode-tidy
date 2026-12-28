import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { createPreferences } from "./src/preferences.cjs"
import catalogs from "./src/catalog.cjs"
import rpc from "./src/rpc.cjs"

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

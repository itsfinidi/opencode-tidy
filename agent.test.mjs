import test from "node:test"
import assert from "node:assert/strict"
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, win32 } from "node:path"
import { runInNewContext } from "node:vm"
import core from "./src/core.cjs"
import { createPreferences } from "./src/preferences.cjs"
import { createVisibility } from "./src/visibility.cjs"

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "tidy-agent-"))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  const a = join(root, "one", "alpha"), b = join(root, "two", "alpha")
  const app = join(root, "Café 東京"), file = join(app, "sentinel")
  for (const dir of [a, b, app]) mkdirSync(dir, { recursive: true })
  writeFileSync(file, "keep")
  const dir = join(root, "prefs"), preferences = createPreferences(dir)
  const projects = [{ worktree: a }, { worktree: b }, { worktree: app, name: "Demo" }]
  const { run } = createVisibility({ preferences, projects })
  return { a, b, app, file, dir, preferences, run }
}

const id = path => process.platform === "win32" ? path.replaceAll("\\", "/").toLowerCase() : path
const result = (status, ...paths) => ({ status, paths, count: paths.length })

test("local visibility round trip leaves project contents and no-op preferences untouched", async t => {
  const { run, app, file, dir, preferences } = fixture(t)
  const path = id(app)
  assert.deepEqual(await run({ action: "list" }), result("listed"))
  assert.deepEqual(await run({ action: "hide", target: "Demo" }), result("hidden", path))
  assert.deepEqual(await run({ action: "list" }), result("listed", path))
  const json = join(dir, "projects.json")
  const saved = JSON.stringify([path], null, 2)
  writeFileSync(json, saved)
  assert.deepEqual(await run({ action: "hide", target: app + "/" }), result("already-hidden", path))
  assert.equal(readFileSync(json, "utf8"), saved)
  assert.deepEqual(await run({ action: "restore", target: app }), result("restored", path))
  writeFileSync(json, "[ ]")
  assert.deepEqual(await run({ action: "restore", target: app }), result("already-visible", path))
  assert.equal(readFileSync(json, "utf8"), "[ ]")
  assert.deepEqual(preferences.read(), [])
  assert.deepEqual(readdirSync(app), ["sentinel"])
  assert.equal(readFileSync(file, "utf8"), "keep")
})

test("exact names require trusted metadata; collisions never pick the first match", async t => {
  const { run, a, b, preferences, dir } = fixture(t)
  const ambiguous = result("ambiguous", id(a), id(b))
  assert.deepEqual(await run({ action: "hide", target: "alpha" }), ambiguous)
  assert.deepEqual(await run({ action: "hide", target: "alp" }), result("not-found"))
  assert.deepEqual(await run({ action: "hide", target: "one/alpha" }), result("invalid"))
  assert.throws(() => readdirSync(dir), { code: "ENOENT" })
  const local = createVisibility({ preferences })
  assert.deepEqual(await local.run({ action: "hide", target: "alpha" }), result("not-found"))
  for (const target of [a, b]) assert.equal((await local.run({ action: "hide", target })).status, "hidden")
  assert.deepEqual(await local.run({ action: "restore", target: "alpha" }), ambiguous)
  assert.deepEqual(preferences.read(), [id(a), id(b)])
})

test("hides require directories but hidden names remain restorable after a move", async t => {
  const { run, a, file, preferences } = fixture(t)
  const missing = a + "-missing"
  for (const target of [file, missing]) assert.equal((await run({ action: "hide", target })).status, "not-found")
  await run({ action: "hide", target: a })
  renameSync(a, missing)
  const local = createVisibility({ preferences })
  assert.deepEqual(await local.run({ action: "restore", target: "alpha" }), result("restored", id(a)))
  assert.deepEqual(preferences.read(), [])
})

test("Global is preserved and only selected explicitly; host identities collapse aliases", async t => {
  const { preferences, app } = fixture(t)
  const { run } = createVisibility({ preferences, projects: [{ worktree: "/", name: "Global" }] })
  const path = id(app)
  preferences.initialize(["/", app + "/", path])
  assert.deepEqual(await run({ action: "list" }), result("listed", "/", path))
  assert.deepEqual(await run({ action: "restore", target: app }), result("restored", path))
  assert.deepEqual(preferences.read(), ["/"])
  assert.deepEqual(await run({ action: "restore", target: "/" }), result("restored", "/"))
  assert.deepEqual(await run({ action: "hide", target: "Global" }), result("not-found"))
  const foreign = process.platform === "win32" ? "/work/app" : "C:\\Work\\App"
  assert.deepEqual(await run({ action: "hide", target: foreign }), result("invalid"))
  assert.deepEqual(preferences.read(), [])
})

test("invalid storage and concurrent changes fail closed", async t => {
  const { preferences, dir, run, a, b } = fixture(t)
  preferences.initialize([])
  const json = join(dir, "projects.json")
  for (const data of ["{", '["relative"]']) {
    writeFileSync(json, data)
    assert.deepEqual(await run({ action: "hide", target: a }), result("storage-error"))
    assert.equal(readFileSync(json, "utf8"), data)
  }
  writeFileSync(json, JSON.stringify([id(a)]))
  const racing = createVisibility({ preferences: {
    ...preferences,
    change(update) {
      preferences.change({ remove: [id(b)], restore: [] })
      return preferences.change(update)
    },
  } })
  assert.deepEqual(await racing.run({ action: "restore", target: "alpha" }), result("conflict"))
  assert.deepEqual(preferences.read(), [id(a), id(b)])
})

test("a lock retry cannot redirect a named restore to another project", async t => {
  const { preferences, dir, a, b } = fixture(t)
  preferences.initialize([id(a)])
  const json = join(dir, "projects.json")
  writeFileSync(json + ".lock", JSON.stringify([id(b)]))
  const pending = createVisibility({ preferences }).run({ action: "restore", target: "alpha" })
  renameSync(json + ".lock", json)
  assert.deepEqual(await pending, result("conflict"))
  assert.deepEqual(preferences.read(), [id(b)])
})

test("noncanonical interior separators cannot create a second identity", async t => {
  const { run, a, preferences } = fixture(t)
  assert.deepEqual(await run({ action: "hide", target: a.replace("alpha", "/alpha") }), result("invalid"))
  assert.deepEqual(preferences.read(), [])
})

test("Windows rejects explicit and catalog UNC hides without a probe or preference write", async () => {
  const probes = [], writes = []
  const modules = {
    "node:path": win32,
    "node:fs": { lstatSync(path) {
      probes.push(path)
      return { isDirectory: () => true }
    } },
    "./core.cjs": core,
  }
  const module = { exports: {} }
  runInNewContext(readFileSync(new URL("./src/visibility.cjs", import.meta.url), "utf8"), {
    module, process: { platform: "win32" }, require: id => modules[id],
  })
  const worktree = "\\\\server\\share\\project"
  const { run } = module.exports.createVisibility({
    preferences: { read: () => [], retry: fn => fn(), change: update => writes.push(update) },
    projects: [{ worktree, name: "Team" }],
  })
  const statuses = []
  for (const target of [worktree, "//server/share/project", "Team", "project"]) {
    statuses.push((await run({ action: "hide", target })).status)
  }
  assert.deepEqual(probes, [])
  assert.deepEqual(writes, [])
  assert.deepEqual(statuses, ["invalid", "invalid", "not-found", "not-found"])
})

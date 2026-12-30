import test from "node:test"
import { execFileSync } from "node:child_process"
import assert from "node:assert/strict"
import { cpSync, existsSync, lstatSync, mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync, readdirSync, realpathSync, renameSync,
  symlinkSync, utimesSync } from "node:fs"
import { tmpdir } from "node:os"
import { join, relative } from "node:path"
import { pathToFileURL } from "node:url"
import { crc32, inflateRawSync } from "node:zlib"
import core from "./src/core.cjs"
import locales from "./src/i18n.cjs"
import preferences from "./src/preferences.cjs"
import catalogs from "./src/catalog.cjs"
import { createVisibility } from "./src/visibility.cjs"
import cleanupModule from "./src/cleanup.cjs"
import { planInstall, applyInstall } from "./scripts/install.mjs"
import terminal, { setupTerminal } from "./tui.mjs"

const { normalize } = core
const { messages, language } = locales
const { createPreferences } = preferences
const createCleanup = (...args) => cleanupModule.createCleanup(...args)

function state(t) {
  const dir = mkdtempSync(join(tmpdir(), "tidy-test-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

// The helper refuses over SSH; run it as a local shell even if the tests are not.
function localEnv(extra) {
  const env = { ...process.env }
  for (const name of ["SSH_CONNECTION", "SSH_CLIENT", "SSH_TTY"]) delete env[name]
  return { ...env, ...extra }
}

test("Git install needs no preparation and the npm archive ships only prebuilt clients and public docs", t => {
  const root = import.meta.dirname
  const read = path => JSON.parse(readFileSync(path, "utf8"))
  const pkg = read(join(root, "package.json"))
  const lock = read(join(root, "package-lock.json"))
  assert.equal(pkg.version, lock.version)
  assert.equal(pkg.version, lock.packages[""].version)
  assert.equal(pkg.private, true)
  for (const hook of ["build", "prepare", "prepack", "preinstall", "install", "postinstall"]) {
    assert.ok(!(hook in pkg.scripts), `Git installs must not trigger ${hook}`)
  }
  const dir = state(t)
  execFileSync(process.execPath, [join(root, "scripts/pack.mjs")], { cwd: dir })
  const archive = join(dir, `opencode-tidy-${pkg.version}.tgz`)
  execFileSync("tar", ["-xzf", archive, "-C", dir])
  // The npm archive is built on its own; the skill ZIP is a separate release asset.
  assert.deepEqual(readdirSync(dir).sort(), [`opencode-tidy-${pkg.version}.tgz`, "package"])
  assert.equal(pkg.scripts["pack:skill"], "node scripts/build.mjs && node scripts/pack-skill.mjs")
  const unpacked = join(dir, "package")
  assert.deepEqual(readdirSync(unpacked).sort(), ["LICENSE", "README.md", "gui", "package.json", "server.mjs", "skills", "tui.mjs"])
  assert.deepEqual(readdirSync(join(unpacked, "skills")), ["opencode-tidy"])
  assert.deepEqual(readdirSync(join(unpacked, "skills", "opencode-tidy")).sort(), ["SKILL.md", "tidy.mjs"])
  assert.match(readFileSync(join(unpacked, "README.md"), "utf8"), /^opencode plugin add opencode-tidy$/m)
  const manifest = read(join(unpacked, "package.json"))
  assert.equal(manifest.name, "opencode-tidy")
  assert.equal(manifest.version, pkg.version)
  assert.ok(!manifest.private && !manifest.scripts && !manifest.devDependencies)
  assert.deepEqual(manifest.exports, pkg.exports)
  assert.deepEqual(Object.keys(manifest.exports).sort(), ["./gui-experimental", "./server", "./tui"])
  assert.deepEqual([...pkg.files].sort(), ["LICENSE", "README.es.md", "README.md", "gui", "server.mjs",
    "skills/opencode-tidy/SKILL.md", "skills/opencode-tidy/tidy.mjs", "tui.mjs"])
  assert.equal(manifest.exports["./gui-experimental"], "./gui/plugin.toml")
  const gui = readdirSync(join(root, "gui"), { recursive: true, withFileTypes: true }).filter(entry => entry.isFile())
    .map(entry => relative(root, join(entry.parentPath, entry.name)))
  assert.equal(gui.length, 12)
  assert.deepEqual(readdirSync(join(unpacked, "gui"), { recursive: true }).sort(), readdirSync(join(root, "gui"), { recursive: true }).sort())
  for (const file of [...gui, ...Object.values(manifest.exports), "./skills/opencode-tidy/SKILL.md", "./skills/opencode-tidy/tidy.mjs"]) {
    assert.deepEqual(readFileSync(join(unpacked, file)), readFileSync(join(root, file)))
  }
  for (const file of ["server.mjs", "skills/opencode-tidy/tidy.mjs"]) {
    assert.doesNotMatch(readFileSync(join(unpacked, file), "utf8"), /require\("\.|from "\.|import\("\./)
  }
})

test("workflows run only actions pinned to a commit", () => {
  const dir = join(import.meta.dirname, ".github", "workflows")
  for (const name of readdirSync(dir)) {
    const uses = readFileSync(join(dir, name), "utf8").match(/uses: .*/g)
    assert.ok(uses.length, name)
    for (const line of uses) assert.match(line, /^uses: [\w-]+\/[\w-]+@[0-9a-f]{40} # v\d+\.\d+\.\d+\r?$/, name)
  }
})

test("packing excludes unrelated files in the Desktop folder", t => {
  const dir = state(t)
  for (const file of ["package.json", "scripts/pack.mjs", "server.mjs", "tui.mjs", "gui", "skills/opencode-tidy", "LICENSE"]) {
    cpSync(join(import.meta.dirname, file), join(dir, file), { recursive: true })
  }
  writeFileSync(join(dir, "gui", "private.txt"), "sample")
  writeFileSync(join(dir, "gui", "locales", "private.json"), "{}")
  execFileSync(process.execPath, ["scripts/pack.mjs"], { cwd: dir })
  const archive = readdirSync(dir).find(name => name.endsWith(".tgz"))
  assert.doesNotMatch(execFileSync("tar", ["-tzf", archive], { cwd: dir, encoding: "utf8" }), /private/)
})

test("the packed server and helper work outside the checkout without the repository", async t => {
  const root = import.meta.dirname
  const dir = state(t)
  execFileSync(process.execPath, [join(root, "scripts/pack.mjs")], { cwd: dir })
  const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
  execFileSync("tar", ["-xzf", join(dir, `opencode-tidy-${version}.tgz`), "-C", dir])
  const unpacked = join(dir, "package"), home = join(dir, "home"), work = join(dir, "work", "alpha")
  mkdirSync(work, { recursive: true })
  mkdirSync(home)
  const helper = execFileSync(process.execPath, [join(unpacked, "skills", "opencode-tidy", "tidy.mjs")], {
    cwd: dir, input: JSON.stringify({ action: "hide", target: work }), encoding: "utf8",
    env: localEnv({ HOME: home, USERPROFILE: home }),
  })
  const path = core.normalize(work)
  assert.deepEqual(JSON.parse(helper), { status: "hidden", paths: [path], count: 1 })
  const { setupServer } = await import(pathToFileURL(join(unpacked, "server.mjs")))
  const added = []
  const domain = { transform: async callback => {
    callback({ get: () => undefined, list: () => [], add: entry => added.push(entry), namespace() {} })
    return { dispose: async () => {} }
  } }
  const ctx = { app: {}, options: {}, skill: domain, tool: domain,
    location: { directory: work, project: { id: "p1", directory: work, canonical: work } } }
  const prefs = preferences.createPreferences(join(home, ".opencode-tidy"))
  const stop = await setupServer(ctx, { preferences: prefs, argv: ["bun", "opencode", "serve", "--service"], env: {},
    serviceConfig: () => JSON.stringify({ port: 4096, password: "sample" }) })
  const skill = added.find(entry => entry.id === "opencode-tidy"), tool = added.find(entry => entry.name === "tidy_visibility")
  // The ESM loader reports the real path, such as /private/var on macOS.
  assert.equal(skill.path, realpathSync(join(unpacked, "skills", "opencode-tidy", "SKILL.md")))
  const output = await tool.execute({ action: "restore", target: "alpha" }, {})
  assert.deepEqual(output.metadata, { status: "restored", paths: [path], count: 1 })
  assert.deepEqual(prefs.read(), [])
  await stop()
})

// A strict reader for the skill ZIP: one disk, no comment, no data descriptors, CRC checked.
function readZip(zip) {
  const end = zip.length - 22
  assert.ok(end >= 0 && zip.readUInt32LE(end) === 0x06054b50, "end of central directory without a comment")
  assert.equal(zip.readUInt16LE(end + 4), 0)
  assert.equal(zip.readUInt16LE(end + 6), 0)
  const count = zip.readUInt16LE(end + 10), size = zip.readUInt32LE(end + 12), start = zip.readUInt32LE(end + 16)
  assert.equal(zip.readUInt16LE(end + 8), count)
  assert.equal(start + size, end)
  const entries = []
  let at = start
  for (let index = 0; index < count; index++) {
    assert.equal(zip.readUInt32LE(at), 0x02014b50)
    const field = offset => zip.readUInt16LE(at + offset)
    const [flags, method, time, date] = [field(8), field(10), field(12), field(14)]
    const [crc, compressed, length] = [zip.readUInt32LE(at + 16), zip.readUInt32LE(at + 20), zip.readUInt32LE(at + 24)]
    const [nameLength, extraLength, commentLength] = [field(28), field(30), field(32)]
    const mode = zip.readUInt32LE(at + 38) >>> 16, local = zip.readUInt32LE(at + 42)
    const name = zip.toString("utf8", at + 46, at + 46 + nameLength)
    assert.equal(extraLength + commentLength, 0, name)
    assert.equal(zip.readUInt32LE(local), 0x04034b50, name)
    for (const [offset, value] of [[6, flags], [8, method], [10, time], [12, date]]) assert.equal(zip.readUInt16LE(local + offset), value, name)
    for (const [offset, value] of [[14, crc], [18, compressed], [22, length]]) assert.equal(zip.readUInt32LE(local + offset), value, name)
    assert.equal(zip.toString("utf8", local + 30, local + 30 + zip.readUInt16LE(local + 26)), name)
    const begin = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28)
    const raw = zip.subarray(begin, begin + compressed)
    const data = method === 0 ? Buffer.from(raw) : inflateRawSync(raw)
    assert.equal(data.length, length, name)
    assert.equal(crc32(data), crc, name)
    entries.push({ name, flags, method, time, date, mode, data })
    at += 46 + nameLength
  }
  assert.equal(at, end)
  return entries
}

function packSkill(t) {
  const root = import.meta.dirname
  const { version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
  const dir = state(t)
  execFileSync(process.execPath, [join(root, "scripts/pack-skill.mjs")], { cwd: dir })
  const name = `opencode-tidy-skill-${version}.zip`
  assert.deepEqual(readdirSync(dir), [name])
  return { dir, name, zip: readFileSync(join(dir, name)) }
}

test("the skill ZIP is reproducible and holds only the skill, its helper and the MIT license at its root", t => {
  const root = import.meta.dirname
  const first = packSkill(t), second = packSkill(t)
  assert.equal(first.name, second.name)
  assert.deepEqual(first.zip, second.zip, "two builds must be byte-identical")
  assert.ok(first.zip.length < 50 * 1024 * 1024)
  const entries = readZip(first.zip)
  assert.deepEqual(entries.map(entry => entry.name), ["LICENSE", "SKILL.md", "tidy.mjs"])
  const sources = { "LICENSE": "LICENSE", "SKILL.md": "skills/opencode-tidy/SKILL.md", "tidy.mjs": "skills/opencode-tidy/tidy.mjs" }
  for (const entry of entries) {
    assert.deepEqual(entry.data, readFileSync(join(root, sources[entry.name])), entry.name)
    assert.equal(entry.flags, 0, entry.name)
    // Fixed timestamp 1980-01-01 00:00 and a regular file readable by everyone.
    assert.deepEqual([entry.time, entry.date, entry.mode], [0, 0x21, 0o100644], entry.name)
  }
  const text = name => entries.find(entry => entry.name === name).data.toString("utf8")
  assert.match(text("LICENSE"), /^MIT License\n/)
  const front = /^---\n([\s\S]*?)\n---\n/.exec(text("SKILL.md"))
  assert.ok(front, "SKILL.md starts with frontmatter")
  const fields = Object.fromEntries(front[1].split("\n").map(line => /^(\w[\w-]*): (.+)$/.exec(line)).filter(Boolean).map(match => [match[1], match[2]]))
  assert.equal(fields.name, "opencode-tidy")
  assert.match(fields.name, /^[a-z0-9]+(-[a-z0-9]+)*$/)
  assert.ok(fields.description && fields.description.length <= 1024)
  assert.doesNotMatch(text("tidy.mjs"), /require\("\.|from "\.|import\("\./)
})

test("the helper extracted from the skill ZIP runs with Node outside the checkout on a fresh profile", t => {
  const { dir, zip } = packSkill(t)
  const skill = join(dir, "skills", "opencode-tidy"), home = join(dir, "home"), work = join(dir, "work", "alpha")
  mkdirSync(skill, { recursive: true })
  mkdirSync(work, { recursive: true })
  mkdirSync(home)
  for (const entry of readZip(zip)) writeFileSync(join(skill, entry.name), entry.data)
  const run = request => JSON.parse(execFileSync(process.execPath, [join(skill, "tidy.mjs")], {
    cwd: dir, input: JSON.stringify(request), encoding: "utf8",
    env: localEnv({ HOME: home, USERPROFILE: home }),
  }))
  const path = core.normalize(work)
  assert.deepEqual(run({ action: "list" }), { status: "listed", paths: [], count: 0 })
  assert.deepEqual(run({ action: "hide", target: work }), { status: "hidden", paths: [path], count: 1 })
  assert.deepEqual(run({ action: "diagnose" }).present, [path])
  const exported = run({ action: "export" })
  assert.equal(exported.status, "exported")
  assert.deepEqual(run({ action: "backups" }).backups, [{ name: exported.name, kind: "export", count: 1 }])
  const preview = run({ action: "preview", operation: "restore-all" })
  assert.deepEqual([preview.status, preview.paths], ["preview", [path]])
  assert.equal(run({ action: "apply", token: preview.token }).status, "applied")
  assert.deepEqual(run({ action: "list" }), { status: "listed", paths: [], count: 0 })
  assert.deepEqual(readdirSync(join(home, ".opencode-tidy", "backups")), [exported.name])
})

test("regional languages, POSIX locales and a complete fallback", () => {
  assert.equal(language("pt_BR.UTF-8"), "pt-BR")
  assert.equal(language("pt-PT"), "pt")
  assert.equal(language("zh-Hans-CN"), "zh")
  assert.equal(language("invalid"), "en")
  assert.equal(Object.keys(messages).length, 10)
  for (const copy of Object.values(messages)) {
    assert.deepEqual(Object.keys(copy), Object.keys(messages.en))
    for (const text of Object.values(copy)) assert.ok(text?.trim())
  }
})

test("UNC shares, drive roots, POSIX case and remote server isolation", () => {
  assert.equal(normalize("\\\\HOST\\Share\\App\\"), normalize("//host/share/app"))
  assert.equal(normalize("D:\\"), normalize("d:/"))
  assert.equal(normalize("/work/code/"), normalize("/work/code"))
  assert.notEqual(normalize("/A"), normalize("/a"))
  assert.notEqual(normalize("/"), normalize(""))
})

test("two clients update only their own selections, damaged files are not overwritten", t => {
  const dir = state(t)
  const a = createPreferences(dir), b = createPreferences(dir)
  a.change({ remove: ["/a"], restore: [] })
  b.change({ remove: ["/b"], restore: [] })
  assert.deepEqual(a.read().sort(), ["/a","/b"])
  a.change({ remove: [], restore: ["/a"] })
  assert.deepEqual(b.read(), ["/b"])
  writeFileSync(join(dir,"projects.json"), "invalid")
  assert.throws(() => b.change({remove:["/c"],restore:[]}))
  assert.equal(readFileSync(join(dir,"projects.json"),"utf8"), "invalid")
})

test("terminal restores the current checkout when launched through a short path", async t => {
  const prefs = createPreferences(state(t))
  prefs.change({remove:["c:/program files/demo"],restore:[]})
  const short = "C:\\PROGRA~1\\demo"
  let restore
  const stop = setupTerminal({
    location:{directory:short},
    data:{project:{list:()=>[]}},
    keymap:{layer:factory=>{ restore=factory().commands.find(c=>c.id==="tidy.restore").run }},
    ui:{dialog:{prompt:async ({value})=>value},toast:{show(){}}}
  }, prefs, path => path === short ? "C:\\Program Files\\demo" : path)
  t.after(stop)
  await restore()
  assert.deepEqual(prefs.read(),[])
})

test("terminal removes and restores a path, keeps native sessions and releases its hook", async t => {
  const dir = state(t), prefs = createPreferences(dir)
  const rows = [{canonical:"/work/a"}, {canonical:"/work/b"}]
  const list = () => rows
  const project = { list }
  const commands = {}
  const ctx = {
    options: {language:"en"}, location:{directory:"/work/b"},
    data: {project}, client: {project:{list}},
    keymap: {layer: factory => { for (const cmd of factory().commands) commands[cmd.slash.name] = cmd }},
    ui: {dialog:{select:async ({options})=>options[1].value, confirm:async()=>true, prompt:async()=>"/work/b"},
      toast:{show:()=>{}}}
  }
  const stop = setupTerminal(ctx, prefs)
  t.after(stop)
  await commands["manage-projects"].run()
  assert.deepEqual(project.list(), [rows[0]])
  assert.deepEqual(prefs.read(), ["/work/b"])
  await commands["restore-project"].run()
  assert.deepEqual(project.list(), rows)
  createPreferences(dir).change({remove:["/work/a"],restore:[]})
  for (let i = 0; i < 30 && project.list().length === 2; i++) {
    await new Promise(resolve => setTimeout(resolve, 100))
  }
  assert.deepEqual(project.list(), [rows[1]])
  stop()
  assert.equal(project.list, list)
})

test("terminal writes the copy on start and on /manage-projects without remote projects", async t => {
  const dir = state(t), prefs = createPreferences(dir)
  const catalog = catalogs.createCatalog(dir)
  let rows = [
    {id:"global", canonical:"/", time:{active:9}},
    {id:"pa", canonical:"/work/a", name:"A", time:{active:5}},
    {id:"pc", canonical:"/work/old", time:{active:3, archived:4}},
    {id:"pd", canonical:"/work/tree", workspaceID:"w1", time:{active:2}},
  ]
  const commands = {}
  const ctx = {
    options: {language:"en"}, location:{directory:"/work/a"},
    data: {project:{list:()=>[]}}, client: {project:{list:async ()=>rows}},
    keymap: {layer: factory => { for (const cmd of factory().commands) commands[cmd.slash.name] = cmd }},
    ui: {dialog:{select:async()=>undefined, alert:async()=>{}}, toast:{show:()=>{}}}
  }
  const stop = setupTerminal(ctx, prefs)
  t.after(stop)
  await new Promise(resolve => setTimeout(resolve, 20))
  assert.deepEqual(catalog.read().projects, [{path:"/work/a", name:"A", lastUsed:5}])
  rows = [...rows, {id:"pb", canonical:"/work/b", time:{}}]
  await commands["manage-projects"].run()
  assert.deepEqual(catalog.read().projects.map(p => p.path), ["/work/a", "/work/b"])
})

test("a hung or failing copy request never blocks /manage-projects", async t => {
  for (const failing of [() => new Promise(() => {}), async () => { throw new Error("offline") }]) {
    const dir = state(t), prefs = createPreferences(dir)
    const rows = [{id:"pa", canonical:"/work/a"}, {id:"pb", canonical:"/work/b"}]
    // The start-up copy and the copy of the first /manage-projects fail; the chooser's own list answers.
    let calls = 0
    const list = () => ++calls <= 2 ? failing() : Promise.resolve(rows)
    const commands = {}
    const ctx = {
      options: {language:"en"}, location:{directory:"/work/a"},
      data: {project:{list:()=>rows}}, client: {project:{list}},
      keymap: {layer: factory => { for (const cmd of factory().commands) commands[cmd.slash.name] = cmd }},
      ui: {dialog:{select:async ({options}) => options[0].value === "keep" ? "keep" : "/work/b", confirm:async()=>true},
        toast:{show:()=>{}}}
    }
    t.after(setupTerminal(ctx, prefs))
    const within = promise => {
      let timer
      const limit = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("blocked")), 500) })
      return Promise.race([promise, limit]).finally(() => clearTimeout(timer))
    }
    await within(commands["manage-projects"].run())
    assert.deepEqual(prefs.read(), ["/work/b"])
    // Released afterwards: the next run reaches the chooser again.
    const before = calls
    await within(commands["manage-projects"].run())
    assert.ok(calls > before)
  }
})

test("recovery restores the last saved list, requires damage and preserves raw damage", t => {
  const dir = state(t), prefs = createPreferences(dir)
  const file = join(dir, "projects.json")
  prefs.change({ remove: ["/first"], restore: [] })
  writeFileSync(file, "{broken")
  assert.deepEqual(prefs.recover(), ["/first"])
  prefs.change({remove:["/second"],restore:[]})
  prefs.change({remove:[],restore:["/first"]})
  assert.throws(() => prefs.recover())
  writeFileSync(file, "{broken")
  assert.deepEqual(prefs.recover(), ["/second"])
  assert.deepEqual(prefs.read(), ["/second"])
  assert.ok(readdirSync(dir).some(name => readFileSync(join(dir,name),"utf8") === "{broken"))
  writeFileSync(file, "null")
  writeFileSync(file + ".bak", '[42]')
  assert.throws(() => prefs.recover())
  assert.equal(readFileSync(file,"utf8"), "null")
})

test("lock retry yields, reads the winner's update and leaves persistent locks alone", async t => {
  const dir = state(t), prefs = createPreferences(dir)
  const lock = join(dir,"projects.json.lock")
  const save = () => prefs.change({remove:["/mine"],restore:[]})
  writeFileSync(lock,"busy")
  const pending = prefs.retry(save)
  await Promise.resolve()
  rmSync(lock)
  prefs.change({ remove: ["/other"], restore: [] })
  assert.deepEqual(await pending, ["/other","/mine"])
  writeFileSync(lock,"busy")
  await assert.rejects(prefs.retry(save), {code:"EEXIST"})
  assert.equal(readFileSync(lock,"utf8"),"busy")
})

test("a lock abandoned for over a minute is cleared, and a recent one is not", t => {
  const dir = state(t), prefs = createPreferences(dir), lock = join(dir, "projects.json.lock")
  const age = seconds => { const at = Date.now() / 1000 - seconds; utimesSync(lock, at, at) }
  prefs.change({ remove: ["/first"], restore: [] })
  writeFileSync(lock, "partial")
  age(30)
  assert.throws(() => prefs.change({ remove: ["/second"], restore: [] }), { code: "EEXIST" })
  assert.equal(readFileSync(lock, "utf8"), "partial")
  for (const seconds of [90, -90]) { // A clock set back leaves a lock dated ahead.
    writeFileSync(lock, "partial")
    age(seconds)
    prefs.change({ remove: ["/after" + seconds], restore: [] })
  }
  writeFileSync(lock, "partial")
  age(90)
  prefs.exclusive(() => {})
  assert.deepEqual(prefs.read(), ["/first", "/after90", "/after-90"])
  assert.deepEqual(readdirSync(dir).sort(), ["projects.json", "projects.json.bak"])
})

test("a writer whose lock was taken as abandoned saves nothing", t => {
  const dir = state(t), prefs = createPreferences(dir), other = createPreferences(dir)
  const lock = join(dir, "projects.json.lock")
  assert.throws(() => prefs.change({ plan() {
    const at = Date.now() / 1000 - 90
    utimesSync(lock, at, at)
    other.change({ remove: ["/winner"], restore: [] })
    return { remove: ["/late"], restore: [] }
  } }), /replaced/)
  assert.deepEqual(prefs.read(), ["/winner"])
  assert.deepEqual(readdirSync(dir).sort(), ["projects.json", "projects.json.bak"])
})

function simulation(project) {
  const commands = {}, warnings = []
  const ctx = {
    options:{language:"en"}, data:{project}, client:{project:{list:project.list}},
    keymap:{layer:factory => { for (const cmd of factory().commands) commands[cmd.id] = cmd.run }},
    ui:{dialog:{select:async ({options})=>options[0].value, confirm:async()=>true},
      toast:{show:toast=>{ if (toast.variant === "warning") warnings.push(toast.message) }}}
  }
  return { ctx, commands, warnings }
}

test("a displaced writer cannot promote or unlink a replacement lock", t => {
  const dir = state(t), prefs = createPreferences(dir)
  prefs.change({ remove: ["/first"], restore: [] })
  const lock = join(dir,"projects.json.lock")
  function* displaced() {
    renameSync(lock,lock + ".moved")
    writeFileSync(lock,"another writer")
    yield "/late"
  }
  assert.throws(() => prefs.change({remove:displaced(),restore:[]}))
  assert.deepEqual(prefs.read(),["/first"])
  assert.equal(readFileSync(lock,"utf8"),"another writer")
})

test("failed command registration releases the watcher and filter", () => {
  const list = () => []
  const project = {list}
  const {ctx} = simulation(project)
  ctx.keymap.layer = () => { throw new Error("unsupported") }
  let disposed = false
  assert.throws(() => setupTerminal(ctx,{read:()=>[],watch:()=>()=>{disposed=true}}),/unsupported/)
  assert.equal(project.list,list)
  assert.ok(disposed)
})

test("frozen and silently ignored list hooks cannot register removal", async () => {
  const list = () => [{canonical:"/work"}]
  for (const project of [Object.freeze({list}), {get list(){return list},set list(_){} }]) {
    const {ctx,commands} = simulation(project)
    let writes = 0
    setupTerminal(ctx, {read:()=>[], change:()=>{writes++}})
    await commands["tidy.manage"]?.()
    assert.equal(writes, 0)
    assert.deepEqual(commands,{})
  }
})

test("terminal cache refreshes on watch, warns once per failure and releases owned resources", () => {
  const rows = ["C:\\Demo", "\\\\Host\\Share\\Demo", "/Demo", "/demo", "/Demo/tree"].map(canonical=>({canonical}))
  const project = {list:()=>rows}
  const {ctx,warnings} = simulation(project)
  let reads = 0, refresh, disposed = 0, broken = false
  const stop = setupTerminal(ctx, {
    read(){ reads++; if (broken) throw new SyntaxError(); return ["c:/demo","//host/share/demo","/Demo"] },
    watch(fn){ refresh = fn; return () => disposed++ }
  })
  for (let i=0;i<50;i++) assert.deepEqual(project.list(),rows.slice(3))
  assert.equal(reads, 1)
  broken = true
  refresh()
  refresh()
  assert.equal(warnings.length,1)
  broken = false
  refresh()
  broken = true
  refresh()
  assert.equal(warnings.length,2)
  const replacement = () => []
  project.list = replacement
  stop()
  assert.equal(disposed,1)
  assert.equal(project.list,replacement)
})

test("terminal explicitly confirms recovery before replacing damaged preferences", async t => {
  const dir = state(t), prefs = createPreferences(dir)
  prefs.change({ remove: ["/demo"], restore: [] })
  prefs.change({remove:["/other"],restore:[]})
  writeFileSync(join(dir,"projects.json"),"{")
  const project = {list:()=>[{canonical:"/demo"}]}
  const {ctx,commands} = simulation(project)
  t.after(setupTerminal(ctx,prefs))
  ctx.ui.dialog.confirm = async () => false
  await commands["tidy.recover"]()
  assert.throws(prefs.read)
  ctx.ui.dialog.confirm = async () => true
  await commands["tidy.recover"]()
  assert.deepEqual(project.list(),[])
})

test("the remote changes setting lasts one hour, is off for anything else, and never touches the list", t => {
  let now = Date.UTC(2026, 11, 30)
  const hour = 60 * 60 * 1000
  const dir = state(t), prefs = createPreferences(dir, () => now), file = join(dir, "settings.json")
  assert.equal(prefs.remoteChanges(), false)
  prefs.change({ remove: ["/demo"], restore: [] })
  prefs.setRemoteChanges(true)
  assert.equal(prefs.remoteChanges(), true)
  assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), { remoteChangesUntil: now + hour })
  now += hour - 1
  assert.equal(prefs.remoteChanges(), true)
  now += 1
  assert.equal(prefs.remoteChanges(), false)
  now -= 2 * hour // A clock set back never extends it.
  assert.equal(prefs.remoteChanges(), false)
  // 0.6.0 saved `true` without an end: it has to be allowed again.
  for (const text of ["{", "null", "[]", "true", '{"remoteChanges":true}', `{"remoteChangesUntil":"${now + 1}"}`,
    '{"remoteChangesUntil":true}', '{"remoteChangesUntil":1e999}', "{}"]) {
    writeFileSync(file, text)
    assert.equal(prefs.remoteChanges(), false, text)
  }
  prefs.setRemoteChanges(true)
  prefs.setRemoteChanges(false)
  assert.equal(prefs.remoteChanges(), false)
  assert.deepEqual(prefs.read(), ["/demo"])
  assert.deepEqual(readdirSync(dir).sort(), ["projects.json", "projects.json.bak", "settings.json"])
})

test("clients hear about the remote changes setting as they do about the list", async t => {
  const prefs = createPreferences(state(t))
  let stop
  const heard = new Promise(resolve => { stop = prefs.watch(resolve) })
  t.after(() => stop())
  // A first reading of the missing file, so the change that follows is seen.
  await new Promise(resolve => setTimeout(resolve, 100))
  prefs.setRemoteChanges(true)
  const timeout = new Promise((_, reject) => setTimeout(reject, 5000, new Error("no notice")))
  await Promise.race([heard, timeout])
})

test("unloading stops watching both the list and the remote changes setting", async t => {
  const prefs = createPreferences(state(t))
  let calls = 0
  const stop = prefs.watch(() => { calls++ })
  await new Promise(resolve => setTimeout(resolve, 100))
  stop()
  prefs.setRemoteChanges(true)
  prefs.change({ remove: ["/demo"], restore: [] })
  await new Promise(resolve => setTimeout(resolve, 1800))
  assert.equal(calls, 0)
})

test("every failed /tidy-remote says so, since the setting stays as it was", async t => {
  const dir = state(t), prefs = createPreferences(dir)
  prefs.setRemoteChanges(true)
  writeFileSync(join(dir, "projects.json.lock"), "another writer")
  const { ctx, commands, warnings } = simulation({ list: () => [] })
  t.after(setupTerminal(ctx, prefs))
  await commands["tidy.remote"]()
  await commands["tidy.remote"]()
  assert.deepEqual(warnings, [messages.en.locked, messages.en.locked])
  assert.equal(prefs.remoteChanges(), true)
})

test("/tidy-remote asks before allowing or stopping changes from Desktop with remote access", async t => {
  const prefs = createPreferences(state(t))
  const { ctx, commands, warnings } = simulation({ list: () => [] })
  const shown = [], asked = []
  let answer = false
  ctx.ui.toast.show = toast => (toast.variant === "warning" ? warnings : shown).push(toast.message)
  ctx.ui.dialog.confirm = async ({ message }) => { asked.push(message); return answer }
  t.after(setupTerminal(ctx, prefs))
  await commands["tidy.remote"]()
  assert.equal(prefs.remoteChanges(), false)
  answer = true
  await commands["tidy.remote"]()
  assert.equal(prefs.remoteChanges(), true)
  await commands["tidy.remote"]()
  assert.equal(prefs.remoteChanges(), false)
  const { remoteAllow, remoteBlock, remoteAllowed, remoteBlocked } = messages.en
  assert.deepEqual(asked, [remoteAllow, remoteAllow, remoteBlock])
  assert.deepEqual(shown, [remoteAllowed, remoteBlocked])
  assert.deepEqual(warnings, [])
})

test("undo keeps only newly hidden keys and external restores invalidate it", () => {
  const undo = core.createUndo()
  undo.record(["/a"], ["/a","/b"], ["/a","/b"])
  assert.deepEqual(undo.keys(), ["/b"])
  undo.observe(["/a","/b","/c"])
  assert.deepEqual(undo.keys(), ["/b"])
  undo.observe(["/a"])
  assert.deepEqual(undo.keys(), [])
  undo.observe(["/a","/b"])
  assert.deepEqual(undo.keys(), [])
  undo.record([], ["/x"], ["/x","/missing"])
  assert.deepEqual(undo.keys(), ["/x"])
  undo.record(["/x"], ["/x"], ["/x"])
  assert.deepEqual(undo.keys(), [])
  undo.record([], ["/y"], ["/y"])
  undo.invalidate()
  assert.deepEqual(undo.keys(), [])
})

function memoryPrefs(initial = []) {
  let paths = [...initial], notify
  return {
    fail: false,
    read: () => [...paths],
    change({remove, restore}) {
      if (this.fail) throw new Error("disk")
      const next = new Set(paths)
      for (const p of remove) next.add(p)
      for (const p of restore) next.delete(p)
      paths = [...next]
      return [...paths]
    },
    retry: async operation => operation(),
    watch(fn) { notify = fn; return () => { notify = null } },
    external(next) { paths = [...next]; notify?.() },
  }
}

test("observing an agent restore invalidates the client's pending undo", async t => {
  const dir = state(t)
  const prefs = createPreferences(join(dir, "prefs"))
  const path = core.normalize(dir)
  const undo = core.createUndo()
  undo.record([], prefs.change({ remove: [path], restore: [] }), [path])
  assert.deepEqual(undo.keys(), [path])
  await createVisibility({ preferences: prefs }).run({ action: "restore", target: dir })
  undo.observe(prefs.read())
  assert.deepEqual(undo.keys(), [])
})

test("terminal undo restores only its own last successful hide", async () => {
  const rows = ["/work/a","/work/b"].map(canonical => ({canonical}))
  const project = {list:() => rows}
  const {ctx, commands, warnings} = simulation(project)
  const prefs = memoryPrefs(["/work/a"])
  const stop = setupTerminal(ctx, prefs)
  await commands["tidy.manage"]()
  assert.deepEqual(prefs.read(), ["/work/a","/work/b"])
  await commands["tidy.undo"]()
  assert.deepEqual(prefs.read(), ["/work/a"])
  assert.deepEqual(project.list(), [rows[1]])
  await commands["tidy.undo"]()
  assert.equal(warnings.at(-1), messages.en.nothingToUndo)
  prefs.fail = true
  await commands["tidy.manage"]()
  prefs.fail = false
  await commands["tidy.undo"]()
  assert.deepEqual(prefs.read(), ["/work/a"])
  await commands["tidy.manage"]()
  prefs.external(["/work/a"])
  prefs.external(["/work/a","/work/b"])
  await commands["tidy.undo"]()
  assert.deepEqual(prefs.read(), ["/work/a","/work/b"])
  prefs.external(["/work/a"])
  await commands["tidy.manage"]()
  stop()
  await commands["tidy.undo"]()
  assert.deepEqual(prefs.read(), ["/work/a","/work/b"])
})

const session = (id, directory, parentID, archived) => ({
  id, projectID: "p1", ...(parentID ? {parentID} : {}), location: {directory},
  time: {created: 1, updated: 1, ...(archived ? {archived: 2} : {})},
})
const demoSessions = () => [
  session("a", "/work/demo"), session("a1", "/work/demo", "a", true), session("a2", "/work/demo", "a1"),
  session("b", "/work/demo/", undefined, true), session("c", "/work/other"),
  {...session("d", "/work/demo"), projectID: "p2"},
]
function fakeClient(sessions = demoSessions(), {active = {}, pageSize = 2, repeat = false, failOn} = {}) {
  const fake = {store: sessions.map(s => ({...s})), deleted: [], removals: 0}
  fake.client = {session: {
    async list(input = {}) {
      const rows = fake.store.filter(s => (input.project === undefined || s.projectID === input.project) &&
        (input.parentID === undefined || s.parentID === input.parentID))
      const start = input.cursor ? Number(input.cursor) : 0
      const more = start + pageSize < rows.length
      return {data: rows.slice(start, start + pageSize), cursor: {next: more ? String(repeat ? pageSize : start + pageSize) : undefined}}
    },
    async active() { return active },
    async remove({sessionID}) {
      fake.removals++
      if (sessionID === failOn) throw new Error("server")
      const gone = new Set([sessionID])
      for (let grew = true; grew;) {
        grew = false
        for (const s of fake.store) if (s.parentID && gone.has(s.parentID) && !gone.has(s.id)) { gone.add(s.id); grew = true }
      }
      fake.store = fake.store.filter(s => !gone.has(s.id))
      fake.deleted.push(...gone)
    },
  }}
  return fake
}
const demoScope = (extra = {}) => ({local: true, projectID: "p1", directory: "/work/demo", sandboxes: [], protected: () => [], ...extra})
const cleanup = createCleanup(core.normalize)

test("cleanup previews paginated archived descendants and deletes exactly that cascade after hiding", async () => {
  const fake = fakeClient()
  const snapshot = await cleanup.preview(fake.client, demoScope())
  assert.deepEqual(snapshot.ids, ["a","a1","a2","b"])
  assert.deepEqual(snapshot.roots, ["a","b"])
  assert.equal(snapshot.total, 4)
  const order = []
  const result = await cleanup.execute(fake.client, demoScope(), snapshot, async () => { order.push("hide"); return true })
  assert.deepEqual(order, ["hide"])
  assert.deepEqual(result, {status: "deleted", deleted: 4, remaining: 0})
  assert.deepEqual(fake.deleted.sort(), ["a","a1","a2","b"])
  assert.deepEqual(fake.store.map(s => s.id), ["c","d"])
  assert.deepEqual(await cleanup.preview(fakeClient().client, demoScope({directory: "/work/empty"})),
    {ok: true, projectID: "p1", directory: "/work/empty", roots: [], ids: [], total: 0})
})

test("cleanup fails closed and deletes nothing when scope or status cannot be verified", async () => {
  const valid = await cleanup.preview(fakeClient().client, demoScope())
  const cases = [
    ["incomplete", fakeClient(demoSessions(), {repeat: true}), demoScope()],
    ["crossScope", fakeClient([...demoSessions(), session("x", "/work/other", "a")]), demoScope()],
    ["crossScope", fakeClient([...demoSessions(), session("y", "/work/demo", "c")]), demoScope()],
    ["active", fakeClient(demoSessions(), {active: {a2: {type: "running"}}}), demoScope()],
    ["current", fakeClient(), demoScope({protected: () => ["a1"]})],
    ["global", fakeClient(), demoScope({projectID: "global"})],
    ["remote", fakeClient(), demoScope({local: false})],
    ["worktree", fakeClient(), demoScope({sandboxes: ["/work/demo-tree"]})],
    ["ambiguous", fakeClient(), demoScope({ambiguous: true})],
    ["unverifiable", fakeClient(demoSessions(), {active: null}), demoScope()],
    ["unsupported", {client: {session: {list: async () => ({data: [], cursor: {}})}}, deleted: []}, demoScope()],
    ["unsupported", fakeClient(), demoScope({protected: undefined})],
  ]
  for (const [reason, fake, scope] of cases) {
    assert.deepEqual(await cleanup.preview(fake.client, scope), {ok: false, reason}, reason)
    let hides = 0
    const result = await cleanup.execute(fake.client, scope, valid, async () => ++hides > 0)
    assert.equal(result.status, "aborted")
    assert.equal(hides, 0)
    assert.deepEqual(fake.deleted, [])
  }
})

test("cleanup aborts on changes, never deletes after a failed hide and reconciles partial failures", async () => {
  const changed = fakeClient()
  const snapshot = await cleanup.preview(changed.client, demoScope())
  changed.store.push(session("new", "/work/demo"))
  let hides = 0
  assert.deepEqual(await cleanup.execute(changed.client, demoScope(), snapshot, async () => ++hides > 0),
    {status: "aborted", reason: "changed"})
  assert.equal(hides, 0)
  assert.deepEqual(changed.deleted, [])

  const late = fakeClient()
  const result = await cleanup.execute(late.client, demoScope(), snapshot, async () => {
    late.store.push(session("late", "/work/demo"))
    return true
  })
  assert.deepEqual(result, {status: "hiddenOnly", reason: "changed"})
  assert.deepEqual(late.deleted, [])

  const failedHide = fakeClient()
  assert.deepEqual(await cleanup.execute(failedHide.client, demoScope(), snapshot, async () => false), {status: "hideFailed"})
  assert.deepEqual(failedHide.deleted, [])

  const partial = fakeClient(demoSessions(), {failOn: "b"})
  assert.deepEqual(await cleanup.execute(partial.client, demoScope(), snapshot, async () => true),
    {status: "partial", deleted: 3, remaining: 1})
  assert.equal(partial.removals, 2)
  assert.deepEqual(partial.deleted.sort(), ["a","a1","a2"])
})

function cleanupTerminal(prefs, fake, choices = {}) {
  const rows = [{id: "p1", canonical: "/work/demo", sandboxes: []}, {id: "p3", canonical: "/work/tree", sandboxes: ["/work/tree-2"]}]
  const project = {list: () => rows}
  const seen = {confirms: [], selects: [], toasts: []}
  const commands = {}
  const ctx = {
    options: {language: "en"}, data: {project},
    client: {project: {list: async () => rows}, session: fake.client.session},
    keymap: {layer: factory => { for (const cmd of factory().commands) commands[cmd.id] = cmd.run }},
    ui: {
      router: {current: () => ({type: "home"})},
      dialog: {
        async select(input) {
          seen.selects.push(input)
          if (input.title === messages.en.title) return choices.project || input.options[0].value
          return choices.cleanup === undefined ? input.current : choices.cleanup
        },
        async confirm(input) { seen.confirms.push(input); return (choices.confirm || [true]).shift() ?? true },
      },
      toast: {show: toast => seen.toasts.push(toast)},
    },
  }
  return {stop: setupTerminal(ctx, prefs), commands, seen, project}
}

test("terminal keeps conversations by default and deletes only after a second confirmation", async () => {
  const keep = fakeClient(), keepPrefs = memoryPrefs()
  const kept = cleanupTerminal(keepPrefs, keep)
  await kept.commands["tidy.manage"]()
  assert.equal(kept.seen.selects[1].current, "keep")
  assert.deepEqual(keepPrefs.read(), ["/work/demo"])
  assert.deepEqual(keep.deleted, [])
  kept.stop()

  const cancelled = fakeClient(), cancelPrefs = memoryPrefs()
  let writes = 0
  const change = cancelPrefs.change
  cancelPrefs.change = function (delta) { writes++; return change.call(this, delta) }
  const cancel = cleanupTerminal(cancelPrefs, cancelled, {cleanup: "delete", confirm: [false]})
  await cancel.commands["tidy.manage"]()
  assert.equal(writes, 0)
  assert.deepEqual(cancelled.deleted, [])
  assert.match(cancel.seen.confirms[0].message, /Sessions to delete, including subsessions: 4/)
  assert.match(cancel.seen.confirms[0].message, /\/work\/demo/)
  assert.match(cancel.seen.confirms[0].message, /Undo only restores visibility/)
  cancel.stop()

  const removed = fakeClient(), prefs = memoryPrefs()
  const run = cleanupTerminal(prefs, removed, {cleanup: "delete"})
  await Promise.all([run.commands["tidy.manage"](), run.commands["tidy.manage"]()])
  assert.deepEqual(prefs.read(), ["/work/demo"])
  assert.deepEqual(removed.deleted.sort(), ["a","a1","a2","b"])
  assert.equal(removed.removals, 2)
  assert.ok(run.seen.toasts.some(t => t.message === "Sessions deleted: 4."))
  await run.commands["tidy.undo"]()
  assert.deepEqual(prefs.read(), [])
  assert.deepEqual(removed.store.map(s => s.id), ["c","d"])
  run.stop()
})

test("terminal explains unavailable or empty cleanup and still offers a normal hide", async () => {
  const empty = fakeClient([]), emptyPrefs = memoryPrefs()
  const none = cleanupTerminal(emptyPrefs, empty, {cleanup: "delete"})
  await none.commands["tidy.manage"]()
  assert.match(none.seen.confirms[0].message, new RegExp(messages.en.cleanupNone))
  assert.deepEqual(emptyPrefs.read(), ["/work/demo"])
  none.stop()

  const unsupported = {client: {session: {}}, deleted: []}, unsupportedPrefs = memoryPrefs()
  const blocked = cleanupTerminal(unsupportedPrefs, unsupported, {cleanup: "delete", confirm: [false]})
  await blocked.commands["tidy.manage"]()
  assert.match(blocked.seen.confirms[0].message, /one local project at a time/)
  assert.deepEqual(unsupportedPrefs.read(), [])
  blocked.stop()

  const tree = fakeClient(), treePrefs = memoryPrefs()
  const worktree = cleanupTerminal(treePrefs, tree, {project: "/work/tree"})
  await worktree.commands["tidy.manage"]()
  const option = worktree.seen.selects[1].options.find(o => o.value === "delete")
  assert.equal(option.disabled, true)
  assert.equal(option.description, messages.en.cleanupUnavailable)
  worktree.stop()

  const failing = fakeClient(), failingPrefs = memoryPrefs()
  failingPrefs.fail = true
  const failed = cleanupTerminal(failingPrefs, failing, {cleanup: "delete"})
  await failed.commands["tidy.manage"]()
  assert.deepEqual(failing.deleted, [])
  failed.stop()
})

// On Windows the installer writes "C:/…" paths, as the guides recommend, so
// `plugin` is the exact entry expected in the configuration on every system.
function installFixture(t, name = "opencode-tidy") {
  const root = state(t)
  const windows = process.platform === "win32"
  const config = join(root, "config")
  const plugin = windows ? join(root, name).replaceAll("\\", "/") : join(root, name)
  mkdirSync(config)
  mkdirSync(plugin)
  writeFileSync(join(plugin, "package.json"), JSON.stringify({name: "opencode-tidy"}))
  return {root, config, plugin}
}
const parseJsonc = text => JSON.parse(text.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\//g, "").replace(/,(\s*[\]}])/g, "$1"))

test("installer adds one entry per selected client, keeps comments and is idempotent", t => {
  // Windows forbids quotes in file names; elsewhere they test JSON escaping.
  const {config, plugin} = installFixture(t, process.platform === "win32" ? "tidy copy ñ 1" : 'tidy "copy" ñ 1')
  const desktop = join(config, "opencode.jsonc"), cli = join(config, "cli.json")
  writeFileSync(desktop, '{\r\n  // models\r\n  "model": "demo/model",\r\n  "plugins": [\r\n    "/other/plugin", // keep\r\n  ],\r\n}\r\n')
  writeFileSync(cli, '{ "theme": "system" }\n')
  const plan = planInstall(config, plugin, ["desktop", "terminal"])
  assert.deepEqual(plan.errors, [])
  assert.deepEqual(plan.changes.map(c => [c.client, c.action]), [["desktop","update"],["terminal","update"]])
  applyInstall(plan)
  const desktopText = readFileSync(desktop, "utf8")
  assert.match(desktopText, /\/\/ models/)
  assert.match(desktopText, /\/\/ keep/)
  assert.doesNotMatch(desktopText.replaceAll("\r\n", ""), /\n/)
  assert.deepEqual(parseJsonc(desktopText).plugins, ["/other/plugin", plugin])
  assert.equal(parseJsonc(desktopText).model, "demo/model")
  assert.deepEqual(JSON.parse(readFileSync(cli, "utf8")), {theme: "system", plugins: [plugin]})
  assert.ok(readdirSync(config).some(name => name.startsWith("opencode.jsonc.tidy-backup-")))
  const before = [readFileSync(desktop), readFileSync(cli)]
  const again = planInstall(config, plugin, ["desktop", "terminal"])
  assert.deepEqual(again.changes.map(c => c.action), ["none", "none"])
  applyInstall(again)
  assert.deepEqual([readFileSync(desktop), readFileSync(cli)], before)
  assert.equal(readdirSync(config).filter(name => name.includes("tidy-backup")).length, 2)
})

test("switching to a local copy replaces only official Git and npm entries, retaining options", t => {
  const {config, plugin} = installFixture(t)
  const file = join(config, "opencode.jsonc")
  const others = ["github:someone/opencode-tidy", "github:itsfinidi/opencode-tidy-extra",
    "opencode-tidy@git+https://github.com/someone/fork.git", "unrelated"]
  for (const spec of ["github:itsfinidi/opencode-tidy#v0.2.1", "github:itsfinidi/opencode-tidy",
    "git+https://github.com/itsfinidi/opencode-tidy.git#main", "opencode-tidy@0.2.1", "opencode-tidy"]) {
    const plugins = [...others, spec]
    writeFileSync(file, JSON.stringify({plugins}))
    const plan = planInstall(config, plugin, ["desktop"])
    assert.deepEqual(plan.errors, [])
    assert.deepEqual(JSON.parse(plan.changes[0].after).plugins, [...others, plugin])
  }
  const text = '{"plugins":[{/* keep */"package":"opencode-tidy@latest","options":{"compact":true}}]}'
  writeFileSync(file, text)
  const plan = planInstall(config, plugin, ["desktop"])
  assert.equal(plan.changes[0].after, text.replace("opencode-tidy@latest", plugin))
  applyInstall(plan)
  assert.equal(planInstall(config, plugin, ["desktop"]).changes[0].action, "none")
  for (const existing of [plugin, "opencode-tidy"]) {
    writeFileSync(file, JSON.stringify({plugins: [existing, "github:itsfinidi/opencode-tidy"]}))
    assert.match(planInstall(config, plugin, ["desktop"]).errors[0], /several/)
  }
})

test("single-client installation refuses a different Tidy copy in the other configuration", t => {
  for (const [file, spec, client] of [
    ["opencode.json", "opencode-tidy@0.2.1", "terminal"],
    ["opencode.jsonc", { package: "github:itsfinidi/opencode-tidy#v0.2.1" }, "terminal"],
    ["cli.json", "opencode-tidy", "desktop"],
  ]) {
    const {config, plugin} = installFixture(t)
    const original = JSON.stringify({plugins: [spec]})
    const stale = planInstall(config, plugin, [client])
    assert.deepEqual(stale.errors, [])
    writeFileSync(join(config, file), original)
    assert.throws(() => applyInstall(stale), /both clients/)
    const plan = planInstall(config, plugin, [client])
    assert.throws(() => applyInstall(plan), /both clients/)
    assert.deepEqual(readdirSync(config), [file])
    assert.equal(readFileSync(join(config, file), "utf8"), original)
    const both = planInstall(config, plugin, ["desktop", "terminal"])
    applyInstall(both)
    assert.equal(planInstall(config, plugin, [client]).changes[0].action, "none")
  }
})

test("installer creates a missing config, replaces one older copy and refuses ambiguous edits", t => {
  const {root, config, plugin} = installFixture(t)
  const old = join(root, "opencode-tidy-0.1.0")
  mkdirSync(old)
  writeFileSync(join(old, "package.json"), JSON.stringify({name: "opencode-tidy"}))
  writeFileSync(join(config, "cli.json"), JSON.stringify({plugins: ["/keep/me", old]}, null, 2))
  const plan = planInstall(config, plugin, ["desktop", "terminal"])
  assert.deepEqual(plan.changes.map(c => c.action), ["create", "replace"])
  applyInstall(plan)
  assert.deepEqual(JSON.parse(readFileSync(join(config, "opencode.json"), "utf8")).plugins, [plugin])
  assert.deepEqual(JSON.parse(readFileSync(join(config, "cli.json"), "utf8")).plugins, ["/keep/me", plugin])

  const cases = {
    twoCopies: {"cli.json": JSON.stringify({plugins: [old, join(root, "opencode-tidy-0.0.9")]})},
    notArray: {"cli.json": '{"plugins": "x"}'},
    broken: {"cli.json": '{"plugins": ['},
    duplicateKey: {"cli.json": '{"plugins": [], "plugins": []}'},
    bothDesktopFiles: {"opencode.json": "{}", "opencode.jsonc": "{}"},
  }
  for (const [name, files] of Object.entries(cases)) {
    const dir = join(root, name)
    mkdirSync(dir)
    for (const [file, text] of Object.entries(files)) writeFileSync(join(dir, file), text)
    const clients = files["cli.json"] ? ["terminal"] : ["desktop"]
    const refused = planInstall(dir, plugin, clients)
    assert.equal(refused.errors.length, 1, name)
    assert.throws(() => applyInstall(refused), name)
    for (const [file, text] of Object.entries(files)) assert.equal(readFileSync(join(dir, file), "utf8"), text, name)
  }
  assert.equal(planInstall(config, join(root, "missing"), ["terminal"]).errors.length, 1)
  const fresh = join(root, "fresh", "opencode")
  applyInstall(planInstall(fresh, plugin, ["terminal"]))
  assert.deepEqual(JSON.parse(readFileSync(join(fresh, "cli.json"), "utf8")).plugins, [plugin])
})

test("installer keeps other plugins named like Tidy and comments inside an empty list", t => {
  const {root, config, plugin} = installFixture(t)
  const other = join(root, "opencode-tidy-extras")
  mkdirSync(other)
  writeFileSync(join(other, "package.json"), JSON.stringify({name: "opencode-tidy-extras"}))
  writeFileSync(join(config, "cli.json"), JSON.stringify({plugins: [other]}))
  writeFileSync(join(config, "opencode.json"), '{"plugins": [ /* keep me */ ]}')
  const plan = planInstall(config, plugin, ["desktop", "terminal"])
  assert.deepEqual(plan.changes.map(c => c.action), ["update", "update"])
  applyInstall(plan)
  assert.deepEqual(JSON.parse(readFileSync(join(config, "cli.json"), "utf8")).plugins, [other, plugin])
  assert.match(readFileSync(join(config, "opencode.json"), "utf8"), /\/\* keep me \*\//)
  assert.deepEqual(parseJsonc(readFileSync(join(config, "opencode.json"), "utf8")).plugins, [plugin])
})

test("terminal recovery on healthy preferences says so instead of claiming damage", async () => {
  const project = {list: () => []}
  const {ctx, commands, warnings} = simulation(project)
  const infos = [], confirms = []
  ctx.ui.toast.show = toast => (toast.variant === "warning" ? warnings : infos).push(toast.message)
  ctx.ui.dialog.confirm = async input => { confirms.push(input); return true }
  let recovered = 0
  const stop = setupTerminal(ctx, {...memoryPrefs(["/work/a"]), recover: () => { recovered++; return [] }})
  await commands["tidy.recover"]()
  assert.deepEqual(confirms, [])
  assert.equal(recovered, 0)
  assert.deepEqual(warnings, [])
  assert.deepEqual(infos, [messages.en.notDamaged])
  stop()
})

test("installer rolls back the first config when the second write fails and rejects stale previews", t => {
  const {config, plugin} = installFixture(t)
  const first = join(config, "opencode.json"), second = join(config, "cli.json")
  writeFileSync(first, '{"plugins": []}')
  writeFileSync(second, '{}')
  const original = readFileSync(first)
  let renames = 0
  const plan = planInstall(config, plugin, ["desktop", "terminal"])
  assert.throws(() => applyInstall(plan, {rename(from, to) {
    if (++renames === 2) throw new Error("disk full")
    renameSync(from, to)
  }}), /disk full/)
  assert.deepEqual(readFileSync(first), original)
  assert.equal(readFileSync(second, "utf8"), "{}")
  assert.deepEqual(readdirSync(config).filter(name => name.endsWith(".tmp")), [])
  const stale = planInstall(config, plugin, ["desktop", "terminal"])
  writeFileSync(second, '{"theme": "changed"}')
  assert.throws(() => applyInstall(stale), /changed/)
  assert.deepEqual(readFileSync(first), original)
})

test("installer edits the file behind a link and keeps the link", { skip: process.platform === "win32" }, t => {
  const {root, config, plugin} = installFixture(t)
  const real = join(root, "dotfiles", "opencode.json"), link = join(config, "opencode.json")
  mkdirSync(join(root, "dotfiles"))
  writeFileSync(real, '{"theme": "kept"}')
  symlinkSync(real, link)
  const [change] = applyInstall(planInstall(config, plugin, ["desktop"]))
  assert.ok(lstatSync(link).isSymbolicLink())
  assert.deepEqual(parseJsonc(readFileSync(real, "utf8")), {plugins: [plugin], theme: "kept"})
  // The backup stays beside the link, not in the person's dotfiles.
  assert.equal(readFileSync(change.backup, "utf8"), '{"theme": "kept"}')
  assert.deepEqual(readdirSync(join(root, "dotfiles")), ["opencode.json"])
  assert.equal(planInstall(config, plugin, ["desktop"]).changes[0].action, "none")

  // Rolling back keeps the link too.
  writeFileSync(real, "{}")
  let renames = 0
  assert.throws(() => applyInstall(planInstall(config, plugin, ["desktop", "terminal"]), {rename(from, to) {
    if (++renames === 2) throw new Error("disk full")
    renameSync(from, to)
  }}), /disk full/)
  assert.ok(lstatSync(link).isSymbolicLink())
  assert.equal(readFileSync(real, "utf8"), "{}")

  rmSync(real)
  assert.match(planInstall(config, plugin, ["desktop"]).errors.join(), /link/)
  assert.ok(!existsSync(real))
})

test("all ten guides document installation, undo, recovery and optional cleanup with their UI labels", () => {
  const guides = {"README.md": "en", "README.es.md": "es", "README.fr.md": "fr", "README.de.md": "de", "README.it.md": "it",
    "README.pt.md": "pt", "README.br.md": "pt-BR", "README.zh.md": "zh", "README.ja.md": "ja", "README.ko.md": "ko"}
  assert.deepEqual(readdirSync(".").filter(name => /^README(\.[a-z]{2})?\.md$/.test(name)).sort(), Object.keys(guides).sort())
  for (const [guide, locale] of Object.entries(guides)) {
    const text = readFileSync(guide, "utf8")
    const copy = messages[locale]
    for (const needle of ["node scripts/install.mjs", "/undo-hide", "/recover-tidy", "/tidy-remote", "settings.json", "projects.json.bak", ".tidy-backup-",
      copy.cleanupOption, copy.viewHidden, copy.showSelected, copy.undo, copy.recover, "catalog.json", copy.filter, copy.filterAll, copy.filterUnusedOne, copy.filterMissing,
      copy.selectAll.replace(" ({count})", ""), copy.menuHide, copy.menuShow, copy.menuHidden]) {
      assert.ok(text.includes(needle), `${guide}: ${needle}`)
    }
  }
})

test("all ten guides share commands, links, compatibility, the skill ZIP and pinned upgrades", () => {
  const { version } = JSON.parse(readFileSync("package.json", "utf8"))
  const guides = readdirSync(".").filter(name => /^README(\.[a-z]{2})?\.md$/.test(name))
  assert.equal(guides.length, 10)
  const fenced = text => [...text.matchAll(/```[^\n]*\n[\s\S]*?```/g)].map(match => match[0])
  const links = text => [...text.matchAll(/\]\(([^)\s]+)\)|(?:href|src|srcset)="([^"]+)"/g)].map(match => match[1] ?? match[2])
  const shared = text => links(text).filter(link => !link.startsWith("docs/screenshots/"))
  const english = readFileSync("README.md", "utf8")
  const zip = `opencode-tidy-skill-${version}.zip`
  for (const guide of guides) {
    const text = readFileSync(guide, "utf8")
    assert.deepEqual(fenced(text), fenced(english), `${guide}: code blocks`)
    assert.deepEqual(shared(text), shared(english), `${guide}: links`)
    for (const link of links(text).filter(link => !/^(https?:|#|mailto:)/.test(link))) {
      assert.ok(existsSync(link.split("#")[0]), `${guide}: ${link}`)
    }
    for (const needle of [`· v${version}`, "opencode plugin add opencode-tidy\n", `opencode plugin add github:itsfinidi/opencode-tidy#v${version}\n`,
      "opencode plugin remove opencode-tidy@0.4.0\n", "opencode plugin remove github:itsfinidi/opencode-tidy#v0.4.0\n",
      `opencode-tidy@${version}"`, `git clone --branch v${version} `, `archive/refs/tags/v${version}.zip`,
      `unzip ${zip} `, `Expand-Archive ${zip} `, "server-rpc", "2.6.4", "2.5.1", "issues/72162",
      "opencode plugin update opencode-tidy\n", `https://github.com/itsfinidi/opencode-tidy/releases/download/v${version}/${zip}`,
      "~/.config/opencode/skills/opencode-tidy/", "~/.opencode-tidy/backups/", "tidy-snapshot-", "Ctrl+O", "tidy_visibility",
      "`opencode-tidy`"]) {
      assert.ok(text.includes(needle), `${guide}: ${needle}`)
    }
    // Older versions are named only in prose and in the pinned entries people must remove.
    const pinned = /opencode plugin remove (?:opencode-tidy@0\.4\.0|github:itsfinidi\/opencode-tidy#v0\.4\.0)\n/g
    assert.doesNotMatch(text.replace(pinned, ""), /[@#/v]0\.[0-6]\.\d/, guide)
  }
  // Work merged after a release waits in one section above it.
  assert.ok(readFileSync("CHANGELOG.md", "utf8").replace(/^# Changelog\n\n## Unreleased\n[^#]*(?=## )/, "# Changelog\n\n").startsWith(
    `# Changelog\n\n## [${version}](https://github.com/itsfinidi/opencode-tidy/releases/tag/v${version}) — `))
})

test("attached or explicitly configured servers never enter local setup", t => {
  const original = process.argv
  t.after(()=>{process.argv = original})
  for (const args of [["attach"],["--server","example"],["--server=example"],["--attach=example"],["--remote"],["--url","example"],[]]) {
    process.argv = ["node","opencode",...args]
    assert.equal(terminal.setup({options:args.length ? {} : {server:"example"}}),undefined)
  }
})

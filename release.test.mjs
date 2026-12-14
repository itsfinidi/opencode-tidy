import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, writeFileSync, rmSync, readdirSync, renameSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import core from "./src/core.cjs"
import locales from "./src/i18n.cjs"
import preferences from "./src/preferences.cjs"
import terminal, { setupTerminal } from "./tui.mjs"

const { key } = core
const { messages, language } = locales
const { createPreferences } = preferences

function state(t) {
  const dir = mkdtempSync(join(tmpdir(), "tidy-test-"))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  return dir
}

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
  assert.equal(key("x","\\\\HOST\\Share\\App\\"), key("x","//host/share/app"))
  assert.equal(key("x","D:\\"), key("x","d:/"))
  assert.equal(key("x","/work/code/"), key("x","/work/code"))
  assert.notEqual(key("x","/A"), key("x","/a"))
  assert.notEqual(key("x","/A"), key("y","/A"))
  assert.notEqual(key("x","/"), key("x",""))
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

test("a missing file is seeded once; an intentionally empty file stays empty", t => {
  const prefs = createPreferences(state(t))
  assert.deepEqual(prefs.initialize(["/work/old"]), ["/work/old"])
  prefs.change({remove:[],restore:["/work/old"]})
  assert.deepEqual(prefs.initialize(["/work/old"]), [])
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

test("recovery requires damage and a valid previous version, and preserves raw damage", t => {
  const dir = state(t), prefs = createPreferences(dir)
  const file = join(dir, "projects.json")
  prefs.initialize(["/first"])
  prefs.change({remove:["/second"],restore:[]})
  assert.throws(() => prefs.recover())
  writeFileSync(file, "{broken")
  assert.deepEqual(prefs.recover(), ["/first"])
  assert.deepEqual(prefs.read(), ["/first"])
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
  prefs.initialize(["/other"])
  assert.deepEqual(await pending, ["/other","/mine"])
  writeFileSync(lock,"busy")
  await assert.rejects(prefs.retry(save), {code:"EEXIST"})
  assert.equal(readFileSync(lock,"utf8"),"busy")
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
  prefs.initialize(["/first"])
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
  prefs.initialize(["/demo"])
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

test("attached or explicitly configured servers never enter local setup", t => {
  const original = process.argv
  t.after(()=>{process.argv = original})
  for (const args of [["attach"],["--server","example"],["--server=example"],["--attach=example"],["--remote"],["--url","example"],[]]) {
    process.argv = ["node","opencode",...args]
    assert.equal(terminal.setup({options:args.length ? {} : {server:"example"}}),undefined)
  }
})

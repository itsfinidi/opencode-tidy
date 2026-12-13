import test from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import core from "./src/core.cjs"
import locales from "./src/i18n.cjs"
import preferences from "./src/preferences.cjs"
import { setupTerminal } from "./tui.mjs"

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
  const prefs = createPreferences(state(t))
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
  prefs.change({remove:["/work/a"],restore:[]})
  assert.deepEqual(project.list(), [rows[1]])
  stop()
  assert.equal(project.list, list)
})

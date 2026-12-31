"use strict"

const fs = require("node:fs")
const { join } = require("node:path")
const { createHash, randomBytes, randomUUID } = require("node:crypto")

const LIFETIME = 10 * 60 * 1000
const LIMIT = 32
const TOKEN = /^tidy_[A-Za-z0-9_-]{43}$/

// Pending agent previews, shared by the native tool and the one-shot helper.
// One private file in Tidy's directory. It stores only a hash of each token.
// Call issue, take and cancel while holding the preferences lock.
function createPreviews(directory, now = Date.now) {
  const file = join(directory, "previews.json")
  const digest = token => createHash("sha256").update(token).digest("hex")
  function load() {
    let data
    try { data = JSON.parse(fs.readFileSync(file, "utf8")) }
    catch (error) {
      // A damaged file only invalidates pending previews.
      if (error.code === "ENOENT" || error instanceof SyntaxError) return []
      throw error
    }
    if (!data || data.version !== 1 || !Array.isArray(data.previews)) return []
    return data.previews.filter(entry => entry && typeof entry.id === "string" && Number.isFinite(entry.expires))
  }
  function save(entries) {
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 })
    const temp = file + "." + randomUUID()
    fs.writeFileSync(temp, JSON.stringify({ version: 1, previews: entries }) + "\n", { flag: "wx", mode: 0o600 })
    try { fs.renameSync(temp, file) }
    catch (error) { fs.unlinkSync(temp); throw error }
  }
  function issue(entry) {
    const token = "tidy_" + randomBytes(32).toString("base64url")
    const created = now(), expires = created + LIFETIME
    const live = load().filter(item => item.expires >= created).slice(-(LIMIT - 1))
    save([...live, { ...entry, id: digest(token), created, expires }])
    return { token, expires }
  }
  // Single use: the entry is removed whatever happens next.
  function take(token) {
    const entries = load(), id = digest(token)
    const entry = entries.find(item => item.id === id)
    if (entry) save(entries.filter(item => item !== entry))
    return entry
  }
  const peek = token => load().find(item => item.id === digest(token))
  return { issue, take, peek, valid: token => typeof token === "string" && TOKEN.test(token) }
}

module.exports = { createPreviews, LIFETIME }

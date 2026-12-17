// OpenCode Tidy standalone helper. Reads one JSON request on stdin, such as
// {"action":"hide","target":"/work/alpha"}, and prints one JSON result.
// Project names never appear in arguments, so no shell ever interprets them.
// It has no host project list: it uses Tidy's local copy of the project list
// when present, otherwise hides need an absolute path to a local folder.
// Previews are shared with the native tool through Tidy's private file, so a
// preview made by one process can be applied or cancelled by the next.
// It writes only inside ~/.opencode-tidy on this computer: the preferences,
// pending previews and copies in backups/.
// In a shell opened over SSH this computer is not the person's own, so it
// answers unsupported-host before reading anything, like the native tool on a
// terminal server started over SSH (src/server.mjs). Other tunnels and remote
// shells cannot be detected.
import visibility from "./visibility.cjs"
import storage from "./preferences.cjs"
import catalogs from "./catalog.cjs"

const invalid = { status: "invalid", paths: [], count: 0 }
const unsupported = { status: "unsupported-host", paths: [], count: 0 }
const SSH = ["SSH_CONNECTION", "SSH_CLIENT", "SSH_TTY"]

async function readInput() {
  const chunks = []
  let size = 0
  for await (const chunk of process.stdin) {
    size += chunk.length
    if (size > 65536) return
    chunks.push(chunk)
  }
  // Some Windows shells prefix piped text with a byte order mark.
  return Buffer.concat(chunks).toString("utf8").replace(/^\uFEFF/, "")
}

async function main() {
  // Same rule as the native tool: a non-empty value means SSH.
  if (SSH.some(name => process.env[name])) return [unsupported, 0]
  // An interactive terminal would wait forever; requests come from a pipe.
  if (process.argv.length > 2 || process.stdin.isTTY) return [invalid, 2]
  let request
  try { request = JSON.parse(await readInput()) } catch { return [invalid, 2] }
  if (!request || typeof request !== "object" || Array.isArray(request)) return [invalid, 2]
  const preferences = storage.createPreferences()
  const { run } = visibility.createVisibility({ preferences, projects: [], catalog: catalogs.createCatalog(preferences.directory) })
  return [await run(request), 0]
}

const [value, code] = await main()
process.stdout.write(JSON.stringify(value) + "\n")
process.exitCode = code

// OpenCode Tidy standalone helper. Reads one JSON request on stdin, such as
// {"action":"hide","target":"/work/alpha"}, and prints one JSON result.
// Project names never appear in arguments, so no shell ever interprets them.
// It has no project catalog: hides need an absolute path to a local folder.
// Previews are shared with the native tool through Tidy's private file, so a
// preview made by one process can be applied or cancelled by the next.
// It writes only inside ~/.opencode-tidy on this computer: the preferences,
// pending previews and copies in backups/.
import visibility from "./visibility.cjs"
import storage from "./preferences.cjs"

const invalid = { status: "invalid", paths: [], count: 0 }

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
  // An interactive terminal would wait forever; requests come from a pipe.
  if (process.argv.length > 2 || process.stdin.isTTY) return [invalid, 2]
  let request
  try { request = JSON.parse(await readInput()) } catch { return [invalid, 2] }
  if (!request || typeof request !== "object" || Array.isArray(request)) return [invalid, 2]
  const { run } = visibility.createVisibility({ preferences: storage.createPreferences(), projects: [] })
  return [await run(request), 0]
}

const [value, code] = await main()
process.stdout.write(JSON.stringify(value) + "\n")
process.exitCode = code

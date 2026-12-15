// Build the standalone skill ZIP in the current directory. It holds SKILL.md,
// the bundled helper and the license at its root, for people who install the
// skill by hand. Entries are sorted, stored uncompressed and dated
// 1980-01-01 00:00, so every build of the same files is byte-identical on any
// Node.js version or computer. No dependencies; the npm archive is separate.
import { readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { crc32 } from "node:zlib"
import pkg from "../package.json" with { type: "json" }

const sources = { "LICENSE": "LICENSE", "SKILL.md": "skills/opencode-tidy/SKILL.md", "tidy.mjs": "skills/opencode-tidy/tidy.mjs" }
const time = 0, date = (0 << 9) | (1 << 5) | 1
const madeBy = (3 << 8) | 20, needed = 10, mode = 0o100644

const locals = [], central = []
let offset = 0
for (const name of Object.keys(sources).sort()) {
  const data = readFileSync(new URL(`../${sources[name]}`, import.meta.url))
  const path = Buffer.from(name, "ascii")
  const crc = crc32(data)
  const local = Buffer.alloc(30)
  local.writeUInt32LE(0x04034b50, 0)
  local.writeUInt16LE(needed, 4)
  local.writeUInt16LE(0, 6) // flags
  local.writeUInt16LE(0, 8) // stored
  local.writeUInt16LE(time, 10)
  local.writeUInt16LE(date, 12)
  local.writeUInt32LE(crc, 14)
  local.writeUInt32LE(data.length, 18)
  local.writeUInt32LE(data.length, 22)
  local.writeUInt16LE(path.length, 26)
  local.writeUInt16LE(0, 28)
  const header = Buffer.alloc(46)
  header.writeUInt32LE(0x02014b50, 0)
  header.writeUInt16LE(madeBy, 4)
  header.writeUInt16LE(needed, 6)
  local.copy(header, 8, 6, 30) // flags through extra length
  header.writeUInt32LE(((mode << 16) >>> 0), 38)
  header.writeUInt32LE(offset, 42)
  locals.push(local, path, data)
  central.push(header, path)
  offset += local.length + path.length + data.length
}
const directory = Buffer.concat(central)
const end = Buffer.alloc(22)
end.writeUInt32LE(0x06054b50, 0)
end.writeUInt16LE(central.length / 2, 8)
end.writeUInt16LE(central.length / 2, 10)
end.writeUInt32LE(directory.length, 12)
end.writeUInt32LE(offset, 16)
const name = `${pkg.name}-skill-${pkg.version}.zip`
writeFileSync(join(process.cwd(), name), Buffer.concat([...locals, directory, end]))
console.log(name)

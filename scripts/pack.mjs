// Stage only the distribution files. The checkout itself stays private.
import { execFileSync } from "node:child_process"
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import pkg from "../package.json" with { type: "json" }

const { name, version, description, license, repository, exports } = pkg
const stage = mkdtempSync(join(tmpdir(), "tidy-pack-"))
try {
  for (const file of ["gui-experimental.cjs", "tui.mjs", "LICENSE"]) {
    copyFileSync(new URL(`../${file}`, import.meta.url), join(stage, file))
  }
  const manifest = { name, version, description, license, repository, exports }
  writeFileSync(join(stage, "package.json"), JSON.stringify(manifest, null, 2) + "\n")
  writeFileSync(join(stage, "README.md"), `# OpenCode Tidy

${description}

Install this unofficial plugin for OpenCode Desktop and the terminal:

\`\`\`sh
opencode plugin add ${name}@${version}
\`\`\`

Session deletion is off by default and requires separate confirmation.
Deleted sessions cannot be recovered. Undo only restores visibility.

[Installation, upgrades and all ten guides](https://github.com/itsfinidi/opencode-tidy#readme)
`)
  const args = ["pack", "--ignore-scripts", "--pack-destination", process.cwd()]
  if (process.env.npm_execpath) {
    execFileSync(process.execPath, [process.env.npm_execpath, ...args], { cwd: stage, stdio: "inherit" })
  } else {
    execFileSync("npm", args, { cwd: stage, stdio: "inherit" })
  }
} finally {
  rmSync(stage, { recursive: true, force: true })
}

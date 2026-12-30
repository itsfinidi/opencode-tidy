// Stage only the distribution files. The checkout itself stays private.
import { execFileSync } from "node:child_process"
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import pkg from "../package.json" with { type: "json" }

const { name, version, description, license, repository, exports } = pkg
const stage = mkdtempSync(join(tmpdir(), "tidy-pack-"))
try {
  const languages = ["br", "de", "en", "es", "fr", "it", "ja", "ko", "pt", "zh"]
  const files = ["server.mjs", "tui.mjs", "skills/opencode-tidy/SKILL.md", "skills/opencode-tidy/tidy.mjs", "LICENSE",
    "gui/init.js", "gui/plugin.toml", ...languages.map(id => `gui/locales/${id}.json`)]
  for (const file of files) {
    mkdirSync(dirname(join(stage, file)), { recursive: true })
    copyFileSync(new URL(`../${file}`, import.meta.url), join(stage, file))
  }
  const manifest = { name, version, description, license, repository, exports }
  writeFileSync(join(stage, "package.json"), JSON.stringify(manifest, null, 2) + "\n")
  writeFileSync(join(stage, "README.md"), `# OpenCode Tidy

${description}

**Desktop 2.6.4–2.7.0:** Tidy hides sessions in the sidebar. Projects still
appear in Home and the project picker ([OpenCode #72162](https://github.com/anomalyco/opencode/issues/72162)).
The terminal filters projects in Ctrl+O. For Desktop 2.5.1, stay on Tidy 0.4.0.

Install this unofficial plugin for OpenCode Desktop, the terminal and agent chat:

\`\`\`sh
opencode plugin add ${name}
\`\`\`

Desktop 2.6.4 or newer asks for \`server-rpc\` to share your local hidden list.
Open **Settings → Manage projects** to hide projects or restore them from
**Hidden → Show in list**. With remote access enabled Desktop is read-only
unless you allow changes for an hour with \`/tidy-remote\` in the terminal.
Local choices carry over; projects hidden on remote servers in 0.4.0 reappear.

Ask the agent which projects are hidden, or to hide or restore them. Several
projects and imports change only after your separate confirmation, which
OpenCode also asks for as a permission. What you
write in chat goes to your model provider. Tidy uses the local OpenCode service.

Session deletion is terminal-only, off by default and requires separate confirmation.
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

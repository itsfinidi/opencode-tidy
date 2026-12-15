<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>Hide projects from your list. Keep your files and conversations.</strong></p>

<p align="center">
  <a href="https://github.com/itsfinidi/opencode-tidy/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/itsfinidi/opencode-tidy/ci.yml?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-008768?style=flat-square"></a>
  <a href="https://opencode.ai"><img alt="OpenCode" src="https://img.shields.io/badge/OpenCode-2.5.1-46576b?style=flat-square"></a>
  <a href="CONTRIBUTING.md"><img alt="Node.js" src="https://img.shields.io/badge/dev-Node.js_24-46576b?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/actions"><img alt="CI platforms" src="https://img.shields.io/badge/CI-Linux_·_macOS_·_Windows-46576b?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/commits/main/"><img alt="Last commit" src="https://img.shields.io/github/last-commit/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/graphs/commit-activity"><img alt="Activity" src="https://img.shields.io/github/commit-activity/m/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/issues"><img alt="Issues" src="https://img.shields.io/github/issues/itsfinidi/opencode-tidy?style=flat-square"></a>
</p>

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (PT)](README.pt.md) · [Português (BR)](README.br.md) · [简体中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

---

Done with a project but still need its history? This unofficial OpenCode plugin filters Home, the new-session project picker, Settings → Projects and the local terminal. Sessions stay searchable. Hiding a project does **not** restrict access. Deleting a project's sessions is a separate, optional step, off by default.

![Manage projects: sandbox selected, permanent session deletion unchecked](docs/screenshots/en.png)

*With these settings, removing `sandbox` from the list keeps its files and conversations.*

## Install · v0.2.1

### Desktop and terminal

Choose **one** command. OpenCode installs both clients from one global entry in `opencode.json(c)`. If switching from a local copy, remove its path from both `opencode.json(c)` and `cli.json` first.

**GitHub**
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.2.1
```

**[npm](https://www.npmjs.com/package/opencode-tidy/v/0.2.1)** (once available in the registry)
```sh
opencode plugin add opencode-tidy@0.2.1
```

To uninstall, replace `add` with `remove` in the command you used. To upgrade, remove the old entry and install the new version.

**Terminal only:** Instead of running either command, add `"opencode-tidy@0.2.1"` to `plugins` in `~/.config/opencode/cli.json`. Remove that entry to uninstall.

### Local alternative

1. Extract the [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.2.1.zip) to a permanent folder or clone the release. Both entrypoints are included; no npm install is needed.

   ```sh
   git clone --branch v0.2.1 https://github.com/itsfinidi/opencode-tidy.git
   ```

2. In that folder, run the installer (Node.js 24 or newer). Choose Desktop, the terminal or both, review the preview and confirm.

   ```sh
   node scripts/install.mjs
   ```

   It keeps your other plugins and comments, never adds a second copy, replaces an older Tidy entry and saves a `.tidy-backup-<date>` copy next to each file it changes.

   **By hand, or without Node.js:** For each client, add the absolute path of the folder containing `package.json` to `plugins`. Keep existing entries. Replace the sample path with yours (`~` denotes your home directory in the config paths).

   - **Desktop** → `~/.config/opencode/opencode.json` / `~/.config/opencode/opencode.jsonc`
   - **Terminal** → `~/.config/opencode/cli.json`

   ```json
   {
     "plugins": ["/home/alex/tools/opencode-tidy"]
   }
   ```

   | Linux | macOS | Windows |
   | --- | --- | --- |
   | `/home/alex/tools/opencode-tidy` | `/Users/alex/tools/opencode-tidy` | `C:/tools/opencode-tidy` |

3. Save and run `/reload` if needed. To upgrade, replace the old path instead of loading two copies. The plugin ID is `opencode-tidy`.

## Hide and restore

### Desktop

Open **Settings → Manage projects**. Search by name, path or server. Select one or more rows and click **Remove from list**. To undo, choose **Add project** and select the original folder. **Undo last hide** brings back the projects from your last removal.

### Terminal

- `/manage-projects` — Choose a project and confirm. Reopen **Ctrl+O** to check the list after either command.
- `/restore-project` — Replace the prefilled current folder with the hidden project's **absolute path**, e.g. `/work/sandbox`. Use `/` for Global.
- `/undo-hide` — Brings back the project from your last `/manage-projects`.
- `/recover-tidy` — Restores damaged preferences from their backup after asking.

### Delete sessions (optional)

Off by default. When you remove **one local project**, tick **Also delete this project's sessions permanently** in Desktop, or pick that option after choosing the project in `/manage-projects`. Tidy counts every session in that exact folder, including archived ones and subsessions, and asks again with the folder and the total. It deletes them only after the project is hidden. **Deleted sessions cannot be recovered**: undo only restores visibility. Project files are never touched.

Tidy deletes nothing if a session is running or open, if a session belongs to another folder, or if it cannot read the complete list. The option is unavailable for Global, remote servers and projects with worktrees.

## Preferences and recovery

Local clients on the same account share `~/.opencode-tidy/projects.json`. It contains plain-text paths; keep it private. Desktop stores remote choices separately. On upgrade, open Desktop first to seed a missing file from its saved preferences. An existing file takes priority.

To reset local choices, close both clients, back up the file and replace its contents with `[]`. Move a stale `projects.json.lock` aside only when both clients are closed.

If the file is damaged, Tidy keeps your last valid list and warns you. Use **Restore Tidy preferences from backup** in **Manage projects** or `/recover-tidy`: it restores the last list Tidy saved (`projects.json.bak`) and keeps the damaged file as `projects.json.damaged.<id>`. Both contain paths too. If `projects.json.lock` remains, Tidy retries briefly and then asks you to close other clients.

To uninstall a local copy, remove its path from both configurations. Preferences may remain but filtering stops.

## Compatibility and limits

Manual checks: Linux (Desktop and terminal 2.5.1), Windows (Desktop 2.5.1, terminal 2.4.2 and 2.5.1). macOS: automated CI configuration only. Tests simulate clients; they don't exercise the full UI. Undo, session deletion, recovery and the installer were also checked by hand on Linux (Desktop and terminal 2.5.1) with a disposable profile; on Windows and macOS only by simulated tests so far.

Desktop relies on UI selectors and temporarily intercepts folder lookup. Updates or cancellation can affect restoration; retry or use the local command. Ambiguous names may stay visible. The terminal filters a shared in-memory list; use a local server. Remote connections and worktrees are not fully verified.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Project activity

[Changelog](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Contributors

[![Contributors](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

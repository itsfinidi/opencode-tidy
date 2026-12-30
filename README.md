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
  <a href="https://opencode.ai"><img alt="OpenCode" src="https://img.shields.io/badge/Desktop-2.6.4%2B-46576b?style=flat-square"></a>
  <a href="CONTRIBUTING.md"><img alt="Node.js" src="https://img.shields.io/badge/dev-Node.js_24-46576b?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/actions"><img alt="CI platforms" src="https://img.shields.io/badge/CI-Linux_·_macOS_·_Windows-46576b?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/commits/main/"><img alt="Last commit" src="https://img.shields.io/github/last-commit/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/graphs/commit-activity"><img alt="Activity" src="https://img.shields.io/github/commit-activity/m/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/issues"><img alt="Issues" src="https://img.shields.io/github/issues/itsfinidi/opencode-tidy?style=flat-square"></a>
</p>

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (PT)](README.pt.md) · [Português (BR)](README.br.md) · [简体中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

---

This unofficial OpenCode plugin hides local projects from the terminal’s **Ctrl+O** picker and their sessions from the Desktop sidebar. Open tabs stay available. Hiding keeps files and conversations and does not restrict access.

> **Desktop 2.6.4–2.7.0:** Hidden projects still appear in Home and the project picker. Filtering these lists needs a change in OpenCode. [#72162](https://github.com/anomalyco/opencode/issues/72162)
>
> Desktop 2.5.1 needs Tidy 0.4.0. For Tidy 0.7.0, upgrade Desktop to at least 2.6.4.

![Manage projects → Hidden → sandbox](docs/screenshots/en.png)

`sandbox` → **Show in list (1)**

## Install · v0.7.0

### Desktop, terminal and chat

Choose **one** command. One global entry in `opencode.json(c)` adds both clients and the agent's chat tool. If switching from a local copy, remove its path from both `opencode.json(c)` and `cli.json` first.

Desktop asks for `server-rpc` so Tidy can read and update the shared list through the local OpenCode service. Check the source before enabling the plugin. Updates may ask again.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (pinned to this release)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.7.0
```

To uninstall, replace `add` with `remove` in the command you used. The npm entry stays on the version it installed until you update it:

```sh
opencode plugin update opencode-tidy
```

To move a GitHub entry to a newer release, remove it and add the new tag.

**Upgrading from 0.4.0:** Entries pinned to a version never update. Check yours with `opencode plugin list`, remove it with the matching command, then run one of the install commands above. Your local list is kept. Projects hidden on remote servers in 0.4.0 reappear.

```sh
opencode plugin remove opencode-tidy@0.4.0
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.4.0
```

**Terminal only:** Instead of running either command, add `"opencode-tidy@0.7.0"` to `plugins` in `~/.config/opencode/cli.json`. Remove that entry to uninstall; replace it to upgrade. This adds the terminal commands only. To chat, also install the standalone skill (see **Chat with the agent**).

### Local alternative

1. Extract the [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.7.0.zip) to a permanent folder or clone the release. All entrypoints are included; no npm install is needed.

   ```sh
   git clone --branch v0.7.0 https://github.com/itsfinidi/opencode-tidy.git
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

Open **Settings → Manage projects**. Search by name or path, select projects and choose **Remove from list**. Use **Undo last hide** to reverse the last hide. To restore any selection later, open **Hidden**, tick the rows and choose **Show in list**. With remote access enabled, Desktop applies the list in read-only mode. To make changes there anyway, run `/tidy-remote` in the terminal.

Select up to 5,000 projects per change. If the local catalog exceeds 5,000 entries, run `/manage-projects` in the terminal to refresh it.

### Terminal

- `/manage-projects` — Choose a project and confirm. Reopen **Ctrl+O** to check the list after either command.
- `/restore-project` — Replace the prefilled current folder with the hidden project's **absolute path**, e.g. `/work/sandbox`. Use `/` for Global.
- `/undo-hide` — Brings back the project from your last `/manage-projects`.
- `/recover-tidy` — Restores damaged preferences from their backup after asking.
- `/tidy-remote` — After asking, allows changes from Desktop while OpenCode's own remote access is on, or stops allowing them. The permission lasts one hour. Off by default and saved in `~/.opencode-tidy/settings.json`. Anyone who can open OpenCode remotely could then also see and change the hidden list. The agent's tool stays blocked.

### Clean up many projects

In Desktop, open **Manage projects** and use **Show** to narrow the list: **All projects**, **Unused for over a month**, **Unused for over 3 months**, **Unused for over 6 months**, **Unused for over 12 months** or **Folder not found**. Then click **Select all shown (N)** (it never ticks Global), check the selection and remove it from the list as usual. You can also hide or show a single project from the project menu of a session: **Hide this project** or **Show this project again**. A **Hidden from the list** notice offers **Undo**. In the terminal, use `/manage-projects`.

In chat, ask for “hide everything under /tmp” or “hide the projects I haven't used in 3 months”. The agent shows every project it would hide and the count, plus the ones it skips (already hidden, or folder not found or unreadable), and waits for your separate yes. Global is never included. This needs the local copy of your project list (see **Preferences and recovery**). If it is missing or old, the agent asks you to open Desktop or run `/manage-projects`.

### Delete sessions (optional)

Terminal only, off by default. In `/manage-projects`, choose one local project and select **Also delete this project's sessions permanently**. Tidy counts every session in that exact folder, including archived ones and subsessions, and asks again with the folder and the total. It deletes them only after the project is hidden. **Deleted sessions cannot be recovered**: undo only restores visibility. Project files are never touched.

Tidy deletes nothing if a session is running or open, if a session belongs to another folder, or if it cannot read the complete list. The option is unavailable for Global, remote servers and projects with worktrees.

## Chat with the agent

The plugin gives OpenCode's agent the `tidy_visibility` tool and the `opencode-tidy` skill. Any Tidy entry in `opencode.json(c)` adds them, including the local installer's Desktop entry. Ask in your own words, for example:

- “Which projects are hidden?”
- “Hide this project” or “Hide /work/sandbox”
- “Show sandbox again” or “Restore all hidden projects”
- “Which hidden folders no longer exist?”
- “Save a copy of my hidden projects” or “Import tidy-20261215-103000.json”
- “Which projects haven't I used lately?”
- “Hide everything under /tmp” or “Hide the projects I haven't used in 3 months”

What to expect:

- **Names:** With the plugin, the agent knows the project you're chatting in and the hidden list. The agent also matches exact names in the local copy. Give the absolute path if a name is missing. If a name matches several projects, it shows them all and asks. Tidy never reads your conversations to find projects. Global is included only if you name it.
- **Confirmation:** One project changes right away. For several projects, missing folders or an import, the agent first shows every path and the count, then waits for your separate yes. Nothing changes if you say no. If the list changes meanwhile or 10 minutes pass, nothing changes either and the agent shows a new preview. After your yes, the plugin has OpenCode ask for permission too, unless you set it to approve everything automatically.
- **Undo:** Chat changes aren't part of **Undo last hide** or `/undo-hide`. Ask for the opposite instead: restore what was hidden, or hide it again. The agent never deletes sessions or files; optional session deletion exists only in `/manage-projects`, with its own confirmation.
- **On screen:** Desktop usually updates in seconds and checks again every minute. Reopen **Ctrl+O** in the terminal. Both clients need the plugin active on the same computer.
- **Missing folders:** The check sorts hidden folders into present, missing, inaccessible and uncertain (a disconnected drive or a network share). It never removes entries by itself. On request, only missing ones are restored, after a preview.
- **Copies:** Copies go to `~/.opencode-tidy/backups/` as `tidy-<date>-<time>.json` and are never overwritten. To use a copy from another computer, put it in that folder under its original name and ask to import it. An import only adds paths, and first saves your current list as `tidy-snapshot-<date>-<time>.json`. Copies from Windows work only on Windows; copies from Linux or macOS work only on those systems.
- **Privacy:** Chat messages and paths shown by the agent go to your model provider. Tidy uses the local OpenCode service and sends no data to an external service of its own.
- **Where it works:** The tool works only in OpenCode's background service while it listens only on this computer (the default), or in the terminal's own server. With remote access (`opencode pair --remote`), another listening address, a workspace or a server started over SSH, it refuses and changes nothing; use `/manage-projects` there instead. Tidy can't detect port forwarding or tunnels set up outside OpenCode. Through them, changes apply to the computer running OpenCode, not yours.

### Standalone skill

Without the plugin, for example with a terminal-only install, you can add just the skill. It needs Node.js 24 or newer. Download [opencode-tidy-skill-0.7.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.7.0/opencode-tidy-skill-0.7.0.zip) and extract it into `~/.config/opencode/skills/opencode-tidy/`, so that `SKILL.md` sits directly in that folder (Linux and macOS, then Windows PowerShell):

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.7.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.7.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

This folder was checked on Linux only; on macOS and Windows it has not been verified. If you set `XDG_CONFIG_HOME`, use `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/` instead. OpenCode picks up the skill without a restart. The agent runs the included `tidy.mjs` helper with Node.js through its shell tool, so OpenCode may ask before each command. The helper changes the preferences of the computer it runs on and changes nothing in a shell opened over SSH. With the plugin also installed, this copy replaces the plugin's skill and the agent still uses the plugin's tool. To update, delete the folder, then run the commands above again with the newer ZIP. To remove the skill, delete the folder.

## Preferences and recovery

Local clients on the same account share `~/.opencode-tidy/projects.json`. It contains plain-text paths, as do `backups/` and `previews.json`. Keep them private.

For name matching and bulk selections, `~/.opencode-tidy/catalog.json` records local project paths, names, last use and the date of the copy. It excludes Global, archived, remote and workspace projects. Desktop refreshes it when loading projects if the list is writable; the terminal does so at startup and on `/manage-projects`. You can delete this private file; Tidy recreates it.

To reset local choices, close both clients, back up the file and replace its contents with `[]`.

If the file is damaged, Tidy keeps your last valid list and warns you. Use **Restore Tidy preferences from backup** in **Manage projects** or `/recover-tidy`: it restores the last list Tidy saved (`projects.json.bak`) and keeps the damaged file as `projects.json.damaged.<id>`. Both contain paths too. If a crash leaves `projects.json.lock` behind, Tidy clears it after a minute.

To uninstall a local copy, remove its path from both configurations. Preferences and copies stay in `~/.opencode-tidy/`, but filtering stops.

## Compatibility and limits

Tested with disposable projects on Linux: Desktop 2.7.0 (headless, including the permission prompt) and terminal 2.7.0. The minimum Desktop version follows plugin contract 1.22. Windows and macOS: automated tests only.

Only a development build with `Projects.SetOwner` was tested filtering Home and the project picker. Settings → Projects and Home’s session history remain visible. In the terminal, the filter applies to projects; `/sessions` and session results in **Ctrl+O** can still show conversations.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Project activity

[Changelog](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Contributors

[![Contributors](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

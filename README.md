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

Done with a project but still need its history? This unofficial OpenCode plugin filters Home, the new-session project picker, Settings → Projects and the local terminal. In Desktop, a hidden project's sessions also leave Home and the recent session lists, but a typed search still finds them. Hiding a project does **not** restrict access. Deleting a project's sessions is a separate, optional step, off by default.

> **OpenCode 2.6:** Desktop 2.6 no longer loads Tidy's Desktop part. The terminal and the agent keep working. See [#7](https://github.com/itsfinidi/opencode-tidy/issues/7).

![Manage projects: sandbox selected, permanent session deletion unchecked](docs/screenshots/en.png)

*With these settings, removing `sandbox` from the list keeps its files and conversations.*

## Install · v0.4.0

### Desktop, terminal and chat

Choose **one** command. One global entry in `opencode.json(c)` adds both clients and the agent's chat tool. If switching from a local copy, remove its path from both `opencode.json(c)` and `cli.json` first.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (pinned to this release)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.4.0
```

To uninstall, replace `add` with `remove` in the command you used. The npm entry stays on the version it installed until you update it:

```sh
opencode plugin update opencode-tidy
```

To move a GitHub entry to a newer release, remove it and add the new tag.

**Upgrading from 0.3.1:** Entries pinned to a version never update. Check yours with `opencode plugin list`, remove it with the matching command, then run one of the install commands above. Your hidden projects are kept.

```sh
opencode plugin remove opencode-tidy@0.3.1
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.3.1
```

**Terminal only:** Instead of running either command, add `"opencode-tidy@0.4.0"` to `plugins` in `~/.config/opencode/cli.json`. Remove that entry to uninstall; replace it to upgrade. This adds the terminal commands only. To chat, also install the standalone skill (see **Chat with the agent**).

### Local alternative

1. Extract the [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.4.0.zip) to a permanent folder or clone the release. All entrypoints are included; no npm install is needed.

   ```sh
   git clone --branch v0.4.0 https://github.com/itsfinidi/opencode-tidy.git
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

Open **Settings → Manage projects**. Search by name, path or server. Select one or more rows and click **Remove from list**. To undo, choose **Add project** and select the original folder. **Undo last hide** brings back the projects from your last removal. The sessions of hidden projects also disappear from Home, Home search, the Inbox and the recent sessions of **Search sessions** and the command palette, and come back when you restore the project. Sessions open in a tab stay listed. A typed search in Search sessions or the palette can still find them: hiding is not deleting.

### Terminal

- `/manage-projects` — Choose a project and confirm. Reopen **Ctrl+O** to check the list after either command.
- `/restore-project` — Replace the prefilled current folder with the hidden project's **absolute path**, e.g. `/work/sandbox`. Use `/` for Global.
- `/undo-hide` — Brings back the project from your last `/manage-projects`.
- `/recover-tidy` — Restores damaged preferences from their backup after asking.

### Clean up many projects

In Desktop, open **Manage projects** and use **Show** to narrow the list: **All projects**, **Unused for over a month**, **Unused for over 3 months**, **Unused for over 6 months**, **Unused for over 12 months** or **Folder not found**. Then click **Select all shown (N)** (it never ticks Global), check the selection and remove it from the list as usual. You can also hide or show a single project from the project menu of a session: **Hide this project** or **Show this project again**. A **Hidden from the list** notice offers **Undo**. In the terminal, use `/manage-projects`.

In chat, ask for “hide everything under /tmp” or “hide the projects I haven't used in 3 months”. The agent shows every project it would hide and the count, plus the ones it skips (already hidden, or folder not found or unreadable), and waits for your separate yes. Global is never included. This needs the local copy of your project list (see **Preferences and recovery**). If it is missing or old, the agent asks you to open Desktop or run `/manage-projects`.

### Delete sessions (optional)

Off by default. When you remove **one local project**, tick **Also delete this project's sessions permanently** in Desktop, or pick that option after choosing the project in `/manage-projects`. Tidy counts every session in that exact folder, including archived ones and subsessions, and asks again with the folder and the total. It deletes them only after the project is hidden. **Deleted sessions cannot be recovered**: undo only restores visibility. Project files are never touched.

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

- **Names:** With the plugin, the agent knows the project you're chatting in and the hidden list. For any other project, give its absolute path. If a name matches several projects, it shows them all and asks. Tidy never reads your conversations to find projects. Global is included only if you name it.
- **Confirmation:** One project changes right away. For several projects, missing folders or an import, the agent first shows every path and the count, then waits for your separate yes. Nothing changes if you say no. If the list changes meanwhile or 10 minutes pass, nothing changes either and the agent shows a new preview.
- **Undo:** Chat changes aren't part of **Undo last hide** or `/undo-hide`. Ask for the opposite instead: restore what was hidden, or hide it again. The agent never deletes sessions or files; optional session deletion exists only in **Manage projects** or `/manage-projects`, with its own confirmation.
- **On screen:** Desktop updates within a few seconds. In the terminal, reopen **Ctrl+O**. Both need the plugin active on the same computer.
- **Missing folders:** The check sorts hidden folders into present, missing, inaccessible and uncertain (a disconnected drive or a network share). It never removes entries by itself. On request, only missing ones are restored, after a preview.
- **Copies:** Copies go to `~/.opencode-tidy/backups/` as `tidy-<date>-<time>.json` and are never overwritten. To use a copy from another computer, put it in that folder under its original name and ask to import it. An import only adds paths, and first saves your current list as `tidy-snapshot-<date>-<time>.json`. Copies from Windows work only on Windows; copies from Linux or macOS work only on those systems.
- **Privacy:** What you write in chat and the paths the agent shows go to your model provider, like the rest of the conversation. Tidy itself makes no network requests.
- **Where it works:** The tool works only in OpenCode's background service while it listens only on this computer (the default), or in the terminal's own server. With remote access (`opencode pair --remote`), another listening address, a workspace or a server started over SSH, it refuses and changes nothing; use **Manage projects** or `/manage-projects` there instead. Tidy can't detect port forwarding or tunnels set up outside OpenCode. Through them, changes apply to the computer running OpenCode, not yours.

### Standalone skill

Without the plugin, for example with a terminal-only install, you can add just the skill. It needs Node.js 24 or newer. Download [opencode-tidy-skill-0.4.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.4.0/opencode-tidy-skill-0.4.0.zip) and extract it into `~/.config/opencode/skills/opencode-tidy/`, so that `SKILL.md` sits directly in that folder (Linux and macOS, then Windows PowerShell):

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.4.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.4.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

This folder was checked on Linux only; on macOS and Windows it has not been verified. If you set `XDG_CONFIG_HOME`, use `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/` instead. OpenCode picks up the skill without a restart. The agent runs the included `tidy.mjs` helper with Node.js through its shell tool, so OpenCode may ask before each command. The helper changes the preferences of the computer it runs on and changes nothing in a shell opened over SSH. With the plugin also installed, this copy replaces the plugin's skill and the agent still uses the plugin's tool. To update, delete the folder, then run the commands above again with the newer ZIP. To remove the skill, delete the folder.

## Preferences and recovery

Local clients on the same account share `~/.opencode-tidy/projects.json`. It contains plain-text paths; keep it private. Copies made from chat in `backups/` and pending confirmations in `previews.json` contain paths too. Desktop stores remote choices separately. On upgrade, open Desktop first to seed a missing file from its saved preferences. An existing file takes priority.

For the agent's folder and last-use selections and name matching, Desktop (local server only) and the terminal also save `~/.opencode-tidy/catalog.json`: the path, name and last use of each local project, plus the date of the copy. Global, archived, remote and workspace projects are not included. Desktop writes it when it starts, when **Manage projects** opens and after each hide or restore; the terminal on start and on `/manage-projects`. It contains plain-text paths; keep it private. Like the other files, it stays when you uninstall. You can delete it at any time; it is recreated.

To reset local choices, close both clients, back up the file and replace its contents with `[]`. Move a stale `projects.json.lock` aside only when both clients are closed.

If the file is damaged, Tidy keeps your last valid list and warns you. Use **Restore Tidy preferences from backup** in **Manage projects** or `/recover-tidy`: it restores the last list Tidy saved (`projects.json.bak`) and keeps the damaged file as `projects.json.damaged.<id>`. Both contain paths too. If `projects.json.lock` remains, Tidy retries briefly and then asks you to close other clients.

To uninstall a local copy, remove its path from both configurations. Preferences and copies stay in `~/.opencode-tidy/`, but filtering stops.

## Compatibility and limits

Manual checks: Linux (Desktop and terminal 2.5.1), Windows (Desktop 2.5.1, terminal 2.4.2 and 2.5.1). macOS: automated CI configuration only. Tests simulate clients; they don't exercise the full UI. Undo, session deletion, recovery and the installer were also checked by hand on Linux (Desktop and terminal 2.5.1) with a disposable profile; on Windows and macOS only by simulated tests so far. Chat (0.3.0): on Linux (2.5.1) with a disposable profile, the tool was called directly, without a model, and the standalone helper was run by hand; listing, hiding and restoring showed up in Desktop and, after reopening **Ctrl+O**, in the terminal. Upgrades from 0.2.1 through npm and GitHub were checked with a local registry and Git mirror. For 0.3.0, no conversation with a model was tested: agent behaviour was only rehearsed in scripted scenarios. Copies, imports and the missing-folder check have simulated automated tests only, as does everything new on Windows and macOS. Hiding sessions (0.3.1): checked by hand on Linux (Desktop 2.5.1) with a disposable profile in Home, Home search, Search sessions, the palette, the Inbox, an open tab and a visible project inside a hidden folder. Hiding and restoring were checked while Home, Search sessions or the Inbox were on screen, restoring with Home search open, and turning the plugin off, on and reloading it with the Inbox on screen. Other session lists that use the same mechanism were not exercised; Windows and macOS have automated tests only. Bulk cleanup (0.4.0): checked by hand on Linux (OpenCode 2.5.1) with a disposable profile and sample projects. The terminal wrote `catalog.json` on start (local projects only, no Global, private file). In chat, with a real model (a free OpenCode model, through `opencode run`), the agent listed the projects unused for 3 months, hid everything under a folder after a preview and a yes (a sibling folder with a similar name was not included), cancelled a last-use selection that was answered no, with nothing changed, restored a project by name and, given a two-day-old copy, asked to open Desktop or run `/manage-projects` instead of guessing. In Desktop 2.5.1 on Linux, the maintainer checked by hand the **Show** filter, **Select all shown (N)**, **Undo last hide**, the project menu (**Hide this project**, the **Hidden from the list** notice and its **Undo**, **Show this project again**) and following a session switch. A contrast problem in the filter's options in a dark theme was fixed afterwards; that fix has automated tests only. Windows and macOS: automated tests only. OpenCode 2.6 (checked on Linux with a disposable profile) no longer loads Tidy's Desktop part, and its plugin API offers no way to filter Desktop's project or session lists, so the Desktop features need OpenCode Desktop 2.5.1 or earlier. The terminal part, the chat and the local copy (written by the terminal) work on 2.6.

Desktop relies on UI selectors and temporarily intercepts folder lookup. Updates or cancellation can affect restoration; retry or use the local command. Ambiguous names may stay visible. The terminal filters a shared in-memory list; use a local server. Remote connections and worktrees are not fully verified. To hide sessions, Desktop relies on an internal function; if a future OpenCode changes it, sessions simply stay listed. A list already on screen when Desktop starts may show them until it refreshes. After turning Tidy off and on again, a list that Desktop refreshed in between may stay unfiltered until you reopen it. In the terminal, `/sessions` with all projects and the sessions in **Ctrl+O** still list them.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Project activity

[Changelog](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Contributors

[![Contributors](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>Hide projects from your list. Keep your files and conversations.</strong></p>

<p align="center">
  <a href="https://github.com/FinidiDevSp/opencode-tidy/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/FinidiDevSp/opencode-tidy/ci.yml?style=flat-square"></a>
  <a href="https://github.com/FinidiDevSp/opencode-tidy/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/FinidiDevSp/opencode-tidy?style=flat-square"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-008768?style=flat-square"></a>
  <a href="https://opencode.ai"><img alt="OpenCode" src="https://img.shields.io/badge/OpenCode-2.5.1-46576b?style=flat-square"></a>
  <a href="CONTRIBUTING.md"><img alt="Node.js" src="https://img.shields.io/badge/dev-Node.js_24-46576b?style=flat-square"></a>
  <a href="https://github.com/FinidiDevSp/opencode-tidy/actions"><img alt="CI platforms" src="https://img.shields.io/badge/CI-Linux_·_macOS_·_Windows-46576b?style=flat-square"></a>
  <a href="https://github.com/FinidiDevSp/opencode-tidy/commits/main/"><img alt="Last commit" src="https://img.shields.io/github/last-commit/FinidiDevSp/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/FinidiDevSp/opencode-tidy/graphs/commit-activity"><img alt="Activity" src="https://img.shields.io/github/commit-activity/m/FinidiDevSp/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/FinidiDevSp/opencode-tidy/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/FinidiDevSp/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/FinidiDevSp/opencode-tidy/issues"><img alt="Issues" src="https://img.shields.io/github/issues/FinidiDevSp/opencode-tidy?style=flat-square"></a>
</p>

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (PT)](README.pt.md) · [Português (BR)](README.br.md) · [简体中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

---

Done with a project but still need its history? This unofficial OpenCode plugin filters Home, the new-session project picker, Settings → Projects and the local terminal. Sessions stay searchable. Hiding a project does **not** restrict access.

![Manage projects with one sample folder selected](docs/screenshots/en.png)

*Manage projects with one sample folder selected*

## Install · v0.1.0

1. Extract the [ZIP](https://github.com/FinidiDevSp/opencode-tidy/archive/refs/tags/v0.1.0.zip) to a permanent folder or clone the release. Both entrypoints are included; no npm install is needed.

   ```sh
   git clone --branch v0.1.0 https://github.com/FinidiDevSp/opencode-tidy.git
   ```

2. For each client, add the absolute path of the folder containing `package.json` to `plugins`. Keep existing entries. Replace the sample path with yours (`~` denotes your home directory in the config paths).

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

Open **Settings → Manage projects**. Search by name, path or server. Select one or more rows and click **Remove from list**. To undo, choose **Add project** and select the original folder.

### Terminal

- `/manage-projects` — Choose a project and confirm. Reopen **Ctrl+O** to check the list after either command.
- `/restore-project` — Replace the prefilled current folder with the hidden project's **absolute path**, e.g. `/work/sandbox`. Use `/` for Global.

## Preferences and recovery

Local clients on the same account share `~/.opencode-tidy/projects.json`. It contains plain-text paths; keep it private. Desktop stores remote choices separately. On upgrade, open Desktop first to seed a missing file from its saved preferences. An existing file takes priority.

To reset local choices, close both clients, back up the file and replace its contents with `[]`. Move a stale `projects.json.lock` aside only when both clients are closed.

To uninstall, remove the plugin path from both configurations. Preferences may remain but filtering stops.

## Compatibility and limits

Manual checks: Linux (Desktop and terminal 2.5.1), Windows (Desktop 2.5.1, terminal 2.4.2 and 2.5.1). macOS: automated CI configuration only. Tests simulate clients; they don't exercise the full UI.

Desktop relies on UI selectors and temporarily intercepts folder lookup. Updates or cancellation can affect restoration; retry or use the local command. Ambiguous names may stay visible. The terminal filters a shared in-memory list; use a local server. Remote connections and worktrees are not fully verified.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Project activity

[Changelog](CHANGELOG.md) · [Releases](https://github.com/FinidiDevSp/opencode-tidy/releases) · [Commits](https://github.com/FinidiDevSp/opencode-tidy/commits/main/) · [Pulse](https://github.com/FinidiDevSp/opencode-tidy/pulse) · [★](https://github.com/FinidiDevSp/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=FinidiDevSp/opencode-tidy&type=Date)](https://star-history.com/#FinidiDevSp/opencode-tidy&Date)

## Contributors

[![Contributors](https://contrib.rocks/image?repo=FinidiDevSp/opencode-tidy)](https://github.com/FinidiDevSp/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/FinidiDevSp/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/FinidiDevSp/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

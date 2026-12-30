# Changelog

## [0.7.0](https://github.com/itsfinidi/opencode-tidy/releases/tag/v0.7.0) — Safer changes from chat and remote access

- **Changing several projects from chat needs your answer in OpenCode.** After
  you say yes to a preview, OpenCode asks for permission before Tidy changes
  anything. Until now only the agent's instructions required that yes. Refusing
  changes nothing and discards the preview. Desktop lists the folders; the
  terminal names the action, `tidy_hide` or `tidy_show`. Clients set to approve
  permissions automatically answer it for you.
- **`/tidy-remote` lasts one hour**, then changes from Desktop stop until you
  run it again. While remote access is on, Desktop can no longer replace the
  local copy of your projects that the agent reads.
- **Project names reach the agent as short plain text**, without line breaks,
  control characters or invisible text.
- **A leftover lock clears itself.** If a client crashes while saving, Tidy
  works again after a minute. You no longer have to remove `projects.json.lock`.
- **The local installer follows links.** If `opencode.json` or `cli.json` is a
  link, as in many dotfiles setups, it edits the real file and keeps the link.
- npm releases are built to be published from GitHub Actions with provenance.

### Upgrading

Run `opencode plugin update opencode-tidy` for an npm entry. For a GitHub
entry pinned to a tag, remove it and add `#v0.7.0`. Then restart Desktop, which
may ask for `server-rpc` again. Your hidden list is kept. If you had allowed
changes with `/tidy-remote`, run it again. If you use the standalone skill,
replace its folder with the new ZIP. The skill alone cannot show OpenCode's
permission prompt: there, the agent's instructions still ask for your yes.

### Verification

Linux, OpenCode 2.7.0, disposable profile and sample projects, with the packed
plugin and a scripted model instead of a real one. When the agent previewed and
applied without waiting, OpenCode asked first; refusing changed nothing and
accepting hid the two projects. In the terminal: the permission prompt,
`/tidy-remote` on and off. A leftover lock was cleared by the standalone helper.
Simulated only: the end of the hour, changes from Desktop with remote access on,
and the installer with links. Desktop's window was not opened for this release:
its script is the same as in 0.6.0, and only translated texts changed. That its
prompt lists the folders comes from OpenCode's source. Windows and macOS:
automated tests only.

## [0.6.0](https://github.com/itsfinidi/opencode-tidy/releases/tag/v0.6.0) — Change the list from Desktop with remote access on

- **Change the list from Desktop with remote access on.** Run `/tidy-remote`
  in the terminal to allow it, and again to stop. It is off by default, asks
  first and covers only OpenCode's own remote access. Anyone who can open
  OpenCode remotely could then also see and change the hidden list. The
  agent's tool stays blocked, and Desktop still never deletes sessions.
- Desktop's read-only notice now names the command.
- Checked with OpenCode 2.7.0. It still shows hidden projects in Home and the
  project picker: that part waits for
  [OpenCode #72162](https://github.com/anomalyco/opencode/issues/72162).

### Upgrading

Run `opencode plugin update opencode-tidy` for an npm entry. For a GitHub
entry pinned to a tag, remove it and add `#v0.6.0`. Then restart Desktop, which
may ask for `server-rpc` again. Your hidden list is kept. If you use the
standalone skill, replace its folder with the new ZIP.

### Verification

Linux, disposable projects: Desktop 2.7.0 and 2.6.7 in headless mode, terminal
2.7.0 and 2.6.6, with remote access simulated in the service configuration. No
real remote connection was used. Windows and macOS: automated tests only.

## [0.5.0](https://github.com/itsfinidi/opencode-tidy/releases/tag/v0.5.0) — Manage local projects in Desktop 2.6

**Desktop 2.6.4–2.6.7 still shows hidden projects in Home and the project
picker.** Tidy hides their sessions from the sidebar and filters the terminal’s
Ctrl+O project list. Open tabs stay available. Filtering Home and the picker
requires [OpenCode #72162](https://github.com/anomalyco/opencode/issues/72162).

- Open **Settings → Manage projects** to search, filter and hide local
  projects. To bring one back, select it in **Hidden** and choose **Show in
  list**. **Add project** no longer restores hidden projects.
- Hide or restore a project from a session’s project menu. Each notice names
  the project it affects. **Undo last hide** restores only the projects added
  by that action, even if another client changed the list.
- Desktop requests one permission, `server-rpc`, to share the local list
  with the terminal and chat. It checks for missed changes every minute.
  When Tidy cannot verify that the server is local only, Desktop applies
  the list in read-only mode.

### Upgrading

- **Desktop 2.5.1 users should stay on Tidy 0.4.0.** The new Desktop plugin
  requires OpenCode 2.6.4 or newer (plugin contract 1.22).
- Local hidden paths are preserved. Projects hidden on remote servers in
  0.4.0 reappear. This version manages local projects only.
- Hiding in Desktop keeps files and conversations. Optional permanent
  session deletion is now available only in the terminal’s `/manage-projects`,
  for one local project with separate confirmation.

### Verification

Linux, disposable projects: Desktop 2.6.7 in headless mode, including the
permission prompt, and terminal 2.6.6. The npm upgrade from 0.4.0 used a
local registry. Filtering Home and the picker was verified only on a
development build with `Projects.SetOwner`. Windows and macOS: automated
tests only.

## [0.4.0](https://github.com/itsfinidi/opencode-tidy/releases/tag/v0.4.0) — Clean up many projects at once

- Desktop's **Manage projects** has a **Show** filter (All projects, Unused for
  over a month, over 3, 6 or 12 months, Folder not found) and **Select all shown
  (N)**, which never ticks Global.
- A session's project menu in Desktop has **Hide this project** and **Show this
  project again**. A **Hidden from the list** notice offers **Undo**.
- The agent's `tidy_visibility` tool has a new `projects` action and previews
  that hide projects by folder (`under`, whole path components: `/tmp` never
  matches `/tmpfiles`) or by last use (`unusedMonths`, 1 to 120 calendar
  months). They skip Global, hidden projects and folders that no longer exist,
  and still need your separate yes before anything changes. Project names now
  also resolve through the local copy.
- Desktop (local server only) and the terminal save `~/.opencode-tidy/catalog.json`:
  each local project's path, name and last use, plus the date of the copy. Never
  Global, archived, remote or workspace projects. It holds plain-text paths, is
  kept on uninstall and can be deleted at any time; it is recreated.
- Without a copy, or with an old one (over 30 days, or over 24 hours for
  `unusedMonths`), the tool answers `no-catalog` or `stale-catalog` and changes
  nothing; the agent asks you to open Desktop or run `/manage-projects`.
- Session deletion is unchanged: one local project at a time, off by default.
- Pinned-upgrade examples in the ten guides now remove `0.3.1` entries.

### Compatibility

**OpenCode 2.6 and later:** OpenCode Desktop 2.6 no longer loads Tidy's
Desktop part in Tidy 0.4.0 and earlier. Its release notes say GUI plugins moved to a
new format, and its plugin API offers no way we found to filter Desktop's
project or session lists, so the Desktop features need OpenCode Desktop 2.5.1
or earlier. Checked on 2.6.0 (Linux, disposable profile): the terminal part
loads and installs its Ctrl+O filter, and the agent's tool answers (listing
hidden and visible projects). The terminal, the chat and the local copy
(written by the terminal) work on 2.6.

Linux, OpenCode 2.5.1, disposable profile and sample projects:

- Real client, terminal: `catalog.json` written on start (local projects only,
  no Global, private file).
- Real client, chat with a real model (an OpenCode free model, through
  `opencode run`): listing the projects unused for 3 months; hiding everything
  under a folder with a preview and a yes (a sibling folder with a similar name
  was not included); a last-use selection answered "no" was cancelled with
  nothing changed; restoring by name; a copy two days old made the agent ask to
  open Desktop or run `/manage-projects` instead of guessing.
- Real client, Desktop 2.5.1, checked by the maintainer: the **Show** filter,
  **Select all shown (N)**, **Undo last hide**, the project menu (**Hide this
  project**, the **Hidden from the list** notice and its **Undo**, **Show this
  project again**) and following a session switch.
- Simulated automated tests only: a contrast problem in the filter's options in
  a dark theme, found and fixed afterwards.

Windows and macOS: automated tests only.

## [0.3.1](https://github.com/itsfinidi/opencode-tidy/releases/tag/v0.3.1) — Hide the sessions of hidden projects in Desktop

- Desktop now also hides the sessions of hidden projects in Home, Home search,
  the Inbox and the recent sessions of Search sessions and the command palette,
  and shows them again when the project is restored. Lists on screen update
  right away. A visible project inside a hidden folder keeps its sessions.
- Sessions open in a tab stay listed and keep working.
- A typed search in Search sessions or the palette can still find hidden
  sessions: hiding is not deleting.
- In the terminal, `/sessions` with all projects and the sessions in Ctrl+O
  still list them.
- This relies on an internal Desktop function. If a future OpenCode changes it,
  Tidy silently stops hiding sessions and project hiding keeps working. A list
  already on screen when Desktop starts may show hidden sessions until it
  refreshes.
- Turning the plugin off shows every session again without a reload. After
  turning it on again, a list that Desktop refreshed in between may stay
  unfiltered until it is reopened.

### Compatibility

Linux, OpenCode Desktop 2.5.1, disposable profile and sample projects:

- Real client: Home, Home search, Search sessions, the palette, the Inbox, an
  open tab of a hidden project's session and a visible project inside a hidden
  folder.
  Hiding and restoring while Home, Search sessions or the Inbox were on screen,
  and restoring with Home search open. Turning the plugin off, on and reloading
  it with the Inbox on screen.
- Not exercised: other Desktop lists that use the same function (the customize
  sidebar, recently closed tabs, project browsing, the composer).
- Simulated only, as edge cases: sessions of unknown or archived projects, a
  folder with two project IDs, worktree folders, a session that is current but
  not in a tab, several servers, reconnects and unsupported Desktop versions.

Windows and macOS: automated tests only.

## [0.3.0](https://github.com/itsfinidi/opencode-tidy/releases/tag/v0.3.0) — Manage visibility by chatting with the agent

- Ask OpenCode's agent which projects are hidden, or to hide or restore them.
  The plugin's server part adds the `tidy_visibility` tool and the
  `opencode-tidy` skill. For setups without the plugin, the release also ships
  `opencode-tidy-skill-0.3.0.zip`: the same skill with a bundled Node.js helper.
- Several projects, missing folders and imports are previewed first. The agent
  shows the exact paths and count and applies them only after a separate yes.
  Previews are single-use, expire after 10 minutes and are refused if the list
  changed meanwhile.
- Check hidden folders that no longer exist. Missing, inaccessible and
  uncertain folders are reported separately and nothing is removed by itself.
  Network share paths (`\\server\share`) are never contacted.
- Save dated copies of the hidden list in `~/.opencode-tidy/backups/` and merge
  them back later or on another computer with the same kind of system. Copies
  are never overwritten, and an import saves the previous list first.
- The tool refuses to act unless OpenCode runs as this computer's background
  service listening only locally, or as the terminal's own server outside SSH.
  The standalone helper refuses in a shell opened over SSH, and the agent is
  told never to fall back to it after a refusal. Port forwarding and tunnels set up outside OpenCode cannot be detected.
- What you write in chat and the paths the agent shows go to your model
  provider. Tidy itself makes no network requests, never reads conversations
  and never deletes sessions or files from chat.
- npm is now the main installation: `opencode plugin add opencode-tidy`.
  Entries pinned to `@0.2.1` or `#v0.2.1` never update; remove them and install
  again.

### Compatibility

Linux, OpenCode 2.5.1, disposable profile and sample projects:

- Real clients: the native tool (called through a Code Mode automation, without
  a model) and the standalone helper listed, hid and restored a project.
  Desktop updated live and the terminal showed the change after reopening Ctrl+O.
  An exposed service configuration was refused.
- Upgrades from 0.2.1 with a loopback npm registry and a local Git mirror: pinned
  npm and GitHub entries replaced, an unpinned npm entry updated with
  `opencode plugin update`, the tool and skill registered, the standalone ZIP
  loaded from `~/.config/opencode/skills/opencode-tidy/`. The user interface
  was not rechecked after these upgrades.
- Simulated only: previews and confirmation, batches, copies and imports, the
  missing-folder check, lock contention and damaged files.
- Agent behaviour with the skill was rehearsed in scripted scenarios (Global,
  ambiguity, confirmation, names as data). No complete conversation between a
  model and the real tool was recorded.

Windows and macOS: automated tests only.

## [0.2.1](https://github.com/itsfinidi/opencode-tidy/releases/tag/v0.2.1) — Native installation

- Install one package for Desktop and the terminal with `opencode plugin add`.
  The Git checkout no longer triggers npm's build preparation. The npm archive
  ships both compiled clients without development dependencies or install hooks.
- The local installer recognizes official GitHub and npm entries, preserves
  plugin options and refuses conflicting copies across client configurations.
- Linux, OpenCode 2.5.1: checked installation and removal with a local Git
  mirror and a local npm registry. Verified Manage projects in Desktop and
  `/manage-projects` in the terminal. Windows and macOS: automated tests only.

## [0.2.0](https://github.com/itsfinidi/opencode-tidy/releases/tag/v0.2.0) — Installer, undo and optional session cleanup

- Install for Desktop, the terminal or both with `node scripts/install.mjs`. It shows
  a preview, keeps comments and other plugins, replaces an older Tidy entry, backs up
  each changed file and rolls everything back if a write fails.
- Undo the last hide with **Undo last hide** in Manage projects or `/undo-hide`.
- Optionally delete the sessions of one local project while hiding it. Off by default,
  confirmed separately with the folder and the total, and refused when a session is
  running or open or the folder's sessions cannot be verified. Deleted sessions cannot
  be restored; undo only restores visibility.
- Fixed: the terminal no longer reports a project as hidden when it cannot filter the list.
- The terminal keeps preferences in memory instead of reading the file on every refresh.
- Damaged preferences are preserved and can be restored from the last saved list with
  `/recover-tidy` or Manage projects. A busy lock is retried briefly before warning.

### Compatibility

Linux: Desktop and terminal 2.5.1 checked by hand with a disposable profile and sample
projects, including session deletion (cancel, confirm, open-session refusal, cascade
with archived sessions and subsessions), undo, recovery, lock handling and the installer.
Windows and macOS: simulated tests only for the new features.

## [0.1.0](https://github.com/itsfinidi/opencode-tidy/releases/tag/v0.1.0) — First release

- Manage project visibility from Desktop Settings, with search and batch selection.
- Share local choices with the optional terminal plugin.
- Provide ten interface translations, with English as the fallback.
- Restore a hidden folder with **Add project** or `/restore-project`. Hiding changes
  visibility only: files, sessions and history stay in place.

### Compatibility

Linux: Desktop smoke check reported by the maintainer; local terminal 2.5.1
tested with two disposable projects, including removal and restoration.
Windows: Desktop 2.5.1 and terminal 2.4.2 / 2.5.1 smoke checks.
macOS has no manual verification yet.

### Upgrading from a development build

The plugin ID is now `opencode-tidy`. Replace the old configuration entry.
Back up `~/.opencode-tidy/projects.json` first. The shared file is still used;
Desktop-only preferences tied to the previous ID may need to be reapplied.

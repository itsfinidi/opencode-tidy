# Changelog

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

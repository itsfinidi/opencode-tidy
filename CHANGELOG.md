# Changelog

## [0.1.0](https://github.com/FinidiDevSp/opencode-tidy/releases/tag/v0.1.0) — First release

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

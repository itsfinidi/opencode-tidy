# Contributing

Use Node.js 24 and run `npm ci --ignore-scripts`, then `npm test`.
Edit `src/`. Commit the two generated entrypoints alongside source changes.
The build is deterministic and bundles only local modules.

Use a separate profile with disposable projects for manual checks:

1. Select two projects, clear the selection, then remove just one.
2. Check Home, Settings, counters, keyboard navigation and the session picker.
3. Check that the folder and previous conversations still open. Cancel Add project,
   then repeat and select the original folder. Check the other project throughout.
4. Repeat with duplicate names, different languages, and a disconnected server.
5. In a local TUI, check Ctrl+O before and after each command and reopen Desktop.

Report the OS, client version, locale, surface, expected and actual behavior.
Use fictional paths and redact screenshots. Never attach a database, preferences,
raw logs or conversations. Include a regression test with fixes.

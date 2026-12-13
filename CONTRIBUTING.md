# Contributing

Questions belong in [Discussions](https://github.com/FinidiDevSp/opencode-tidy/discussions).
For a reproducible problem or a proposal, [open an issue](https://github.com/FinidiDevSp/opencode-tidy/issues/new/choose).
Report vulnerabilities [privately](SECURITY.md). Follow the [code of conduct](CODE_OF_CONDUCT.md).

## Development

Fork the repository and create a short branch from `main`, such as
`fix/restore-path`. Keep changes focused. Agree on changes to project
visibility or preference formats in an issue before implementation.

Use Node.js 24 and run `npm ci --ignore-scripts`, then `npm test`.
Edit `src/`. Commit the two generated entrypoints alongside source changes.
The build is deterministic and bundles only local modules.

`test.mjs` covers the simulated Desktop UI. `release.test.mjs` covers
preferences, locales, path handling and terminal integration. After committing,
run `npm test` again and check `git diff --exit-code -- gui-experimental.cjs tui.mjs`.

## Manual checks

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

## Pull requests

Target `main`. Use a clear English title such as `fix(tui): restore paths with spaces`.
Fill in the [PR template](.github/pull_request_template.md), link any related issue,
and list skipped checks. CI runs on Linux, Windows and macOS. A passing build is
not evidence of an end-to-end client test.

For translations, compare `README.md` and `src/i18n.cjs`, preserve commands and
language links, and mention which locale you reviewed. Maintainers follow the
[release checklist](.opencode/skills/git-github/SKILL.md).

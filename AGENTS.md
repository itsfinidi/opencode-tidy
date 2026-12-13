# OpenCode Tidy

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before changing behavior. For Git or GitHub work use the project [git-github skill](.opencode/skills/git-github/SKILL.md).
- `src/core.cjs` owns path identity; `src/preferences.cjs` owns local storage. Keep remote choices isolated. Visibility changes must never delete files or edit project/session records.
- `src/desktop.cjs` and `src/tui.mjs` register the clients. Preserve cleanup on unload. Keep the package name, terminal ID and IPC prefix aligned.
- Edit translations in `src/i18n.cjs`. Keep all ten dictionaries and README guides aligned. Use sample data only.
- Node 24: `npm ci --ignore-scripts`, then `npm test`. Review and commit changed generated files together with source. Never hand-edit root bundles.
- Report simulated checks separately from real client tests. Do not publish without maintainer approval.

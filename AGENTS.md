# OpenCode Tidy

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before changing behavior. For Git or GitHub work use the project [git-github skill](.opencode/skills/git-github/SKILL.md).
- `src/core.cjs` owns path identity; `src/preferences.cjs` owns local storage. `src/catalog.cjs` owns the local project copy and writes only `catalog.json` inside the preferences directory. Keep remote choices isolated. Visibility changes must never delete files or edit project/session records.
- Only `src/cleanup.cjs` may delete sessions. Require explicit opt-in and separate confirmation for one local folder. Revalidate the full session tree before and after saving the hide; skip deletion if anything changed or cannot be verified. Undo restores visibility only.
- `scripts/install.mjs` owns installation. Preserve comments and other plugins, preview changes, back up existing files before writing and keep repeat runs idempotent.
- `src/gui/main.cjs` and `src/tui.mjs` register the clients. Preserve cleanup on unload. Keep the package name, terminal ID and RPC ID aligned.
- Desktop has no file access: `src/rpc.cjs`, in the server part, reads and changes the list for it. Only `src/gui/marks.cjs` asks OpenCode to hide projects or sessions. The rules live in `src/gui/model.cjs`, without host access.
- Tidy 0.5.0+ requires Desktop 2.6.4+ (contract 1.22). Desktop 2.5.1 needs Tidy 0.4.0. Without `Projects.SetOwner`, Home and the project picker still show hidden projects.
- Edit translations in `src/i18n.cjs`. Keep all ten dictionaries and README guides aligned. Use sample data only.
- Node 24: `npm ci --ignore-scripts`, then `npm test`. Review and commit changed generated files together with source. Never hand-edit root bundles.
- Report simulated checks separately from real client tests. Do not publish without maintainer approval.

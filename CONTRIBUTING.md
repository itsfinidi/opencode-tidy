# Contributing

Questions belong in [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions).
For a reproducible problem or a proposal, [open an issue](https://github.com/itsfinidi/opencode-tidy/issues/new/choose).
Report vulnerabilities [privately](SECURITY.md). Follow the [code of conduct](CODE_OF_CONDUCT.md).

## Development

Fork the repository and create a short branch from `main`, such as
`fix/restore-path`. Keep changes focused. Agree on changes to project
visibility or preference formats in an issue before implementation.

Use Node.js 24 and run `npm ci --ignore-scripts`, then `npm test`.
Edit `src/` and `skills/opencode-tidy/SKILL.md`. Commit the generated files
(`gui/`, `tui.mjs`, `server.mjs` and `skills/opencode-tidy/tidy.mjs`)
alongside source changes.
The build is deterministic and bundles only local modules.
Use `npm run build:plugins` to rebuild without tests. A script named `build`
would trigger npm's Git dependency preparation inside OpenCode.

### Native packages

After testing, run `npm run pack:plugin` with Node.js 24 and npm. This builds
the entrypoints and packs a temporary directory, leaving the checkout private.
Inspect `opencode-tidy-<version>.tgz`: only `package.json`, `README.md`,
`LICENSE`, `server.mjs`, `gui/`, `tui.mjs` and
`skills/opencode-tidy/` (`SKILL.md`, `tidy.mjs`) belong there. Creating the
archive does not publish it. Only the reviewed archive from the tagged commit
is eligible for a separately authorized npm release, through
`.github/workflows/publish.yml`. Never publish the checkout.

`npm run pack:skill` builds `opencode-tidy-skill-<version>.zip` in the current
directory for manual skill installs. It holds only `SKILL.md`, `tidy.mjs` and
`LICENSE` at its root, stored with sorted names and a fixed 1980 timestamp, so
two builds of the same files are byte-identical. It is a separate GitHub
release asset; the npm archive never includes it. Check it with `unzip -l`,
extract it into a fresh `~/.config/opencode/skills/opencode-tidy/` and confirm
OpenCode lists one `opencode-tidy` skill from that folder.

Test Git and npm separately in fresh profiles using a disposable repository
and registry. For each, run `opencode plugin add <package>` and check for a
single global entry. Open **Manage projects** and check `/manage-projects`
without adding a second entry to `cli.json`. Run `opencode plugin remove
<package>` with the same specifier and verify removal. Test terminal-only
loading separately with just the `cli.json` entry.

For upgrades, start from the previous release. A disposable profile can point
npm at a loopback registry (`npm_config_registry`) and Git at a local mirror
(`url.<mirror>.insteadOf` in a private `GIT_CONFIG_GLOBAL`). Send outbound
HTTP(S) to a local proxy that refuses every host except `codeload.github.com`,
which it must answer with an HTTP error such as 404 (behind a throwaway CA
trusted through `NODE_EXTRA_CA_CERTS`). npm tries that tarball first for
`github:` specifiers and clones the mirror only after an HTTP error; with a
closed proxy port the install fails with `ECONNREFUSED`. Check that pinned
entries (`@0.4.0`, `#v0.4.0`) stay put until removed and added again, that
`opencode plugin update` moves an unpinned npm entry, and that hidden projects
survive. Run the service on a free port, never the default one, and stop it
afterwards.

`gui.test.mjs` covers the Desktop part with a simulated client and its server RPC. `release.test.mjs` covers
preferences, locales, path handling, terminal integration, session cleanup,
the installer, both release archives and the parity of the ten guides.
`agent.test.mjs` covers the visibility engine, agent previews, portable
copies, diagnostics, the native tool and the standalone helper. After
committing, run `npm test` again and check
`git diff --exit-code -- gui tui.mjs server.mjs skills/opencode-tidy/tidy.mjs`.

### Desktop part

OpenCode Desktop 2.6.4+ (contract 1.22) loads the `gui/` folder: a manifest, one script and a
catalog per language, all built from `src/gui/` and `src/i18n.cjs`. It asks for
one permission, `server-rpc`, and has no file access. Tidy's server part reads
and changes `projects.json` for it through the `opencode-tidy` RPC
(`src/rpc.cjs`), under the locality rule below. When that rule is not met,
Desktop still applies the list but cannot change it, and the RPC answers only
about projects the caller names. `/tidy-remote` in the terminal is the only way to
allow changes while OpenCode's own remote access (`remote`) is on, for one hour. It relaxes
that one condition for changing the list through the RPC, never for the agent tool or the
copy of the projects the agent reads, and every other one still applies.

`src/gui/marks.cjs` holds every request to hide something. `Projects.SetOwner`
is newer than `Sessions.SetOwner`: without it, projects stay in Home and the
project picker and the page says so. Hiding a session also hides its tab, so
open sessions are never marked. OpenCode forgets the marks when the plugin
stops. `opencode-desktop --plugin-dir gui` runs a checkout's build without
the trust prompt. Also test a packaged installation: enable it, check that
only `server-rpc` is requested, then check a second launch in a normal
window. Headless runs keep approval in memory for just that run.

Desktop 2.5.1 needs Tidy 0.4.0. Its remote choices are not imported.
On 2.6.4–2.7.0 expect the limitation notice and visible projects in Home
and the picker. Test a host with `Projects.SetOwner` separately and check
that the notice disappears. Settings → Projects and Home’s session history
are outside the scope of both marks.

### Confirmation of batches

`apply` in the native tool calls `ctx.permission.assert` with `tidy_hide` or
`tidy_show` and the exact paths. OpenCode allows every action by default, so
Tidy's `evaluate` hook turns *allow* into *ask* for those two actions and leaves
every other one alone. It never offers a lasting approval. What is applied must
equal what was shown. A refusal spends the token, and an OpenCode without this
API gets `no-confirmation`. Do not use a session form instead: Code Mode lets an
agent answer its own forms. The helper cannot ask, so there only the skill's
instructions apply.

### Agent tool locality

The server part's `tidy_visibility` tool changes the preferences of the
computer running OpenCode. It answers `unsupported-host`, without reading or
writing preferences, unless OpenCode runs as:

- the background service (`serve --service`) whose
  `$XDG_CONFIG_HOME/opencode/service.json` (or `~/.config/opencode/service.json`)
  exists, binds loopback (`hostname` unset, `127.0.0.1`, `::1` or `localhost`),
  has no `remote` entry (`opencode pair --remote` adds one) and whose `env`
  does not set `HOME`, `USERPROFILE` or `XDG_CONFIG_HOME`; or
- a terminal's private server (`serve --stdio`) without `SSH_CONNECTION`,
  `SSH_CLIENT` or `SSH_TTY`.

Workspaces, other machines, plain `opencode serve`, unknown keys and unreadable
files are denied. The file is checked on every call. Port forwarding, SSH or
other tunnels and relays outside OpenCode cannot be detected: a person reaching
a loopback service that way changes that computer's preferences, not their own
screen. Guides must say so. The standalone helper always uses the preferences
of the computer where it runs. It answers `unsupported-host`, before reading
its input or any preference, when `SSH_CONNECTION`, `SSH_CLIENT` or `SSH_TTY`
is set to a non-empty value. The skill tells the agent never to fall back to
the helper after an `unsupported-host` answer from either.

Only `src/preferences.cjs` writes `projects.json` and `settings.json`. `src/previews.cjs`
(`previews.json`, pending confirmations) and `src/backups.cjs` (`backups/`)
write their own files, and only inside the preferences directory.
`src/catalog.cjs` writes only `catalog.json` there: the local copy of project
paths, names and last use that the agent's `projects`, `under` and `unusedMonths`
requests read. Never write it from anywhere else; a missing or old copy must
make the tool answer `no-catalog` or `stale-catalog`, never guess.
Names go through `src/names.cjs` on the way in and out. Keep it out of `src/core.cjs`,
which Desktop also bundles, because its script engine may lack Unicode property escapes.

A `projects.json.lock` over a minute old was left by a client that died. The next
one to save moves it aside and goes on. A slow writer finds its lock gone and saves nothing.

## Manual checks

Use a separate profile with disposable projects for manual checks:

1. Select two projects, clear the selection, then remove just one.
2. Check Home, the project picker, the sidebar and keyboard navigation.
   Create a new project with Settings open and check that it appears.
   Hide a project in the terminal and confirm Desktop updates without
   regaining focus. Check that a missed event is caught on the next
   one-minute refresh.
3. Check that the folder and previous conversations still open. Hide a project
   with a session open in a tab: the tab stays, and the session leaves the
   sidebar when the tab closes. Show the project again from **Hidden**.
4. Repeat with duplicate names, different languages, light and dark themes, and
   remote access on (the list applies, the buttons are disabled). Then run
   `/tidy-remote`: the buttons work within a minute, and stop after running it again
   or after an hour.
5. In a local TUI, check Ctrl+O before and after each command and reopen Desktop.
6. Hide a project with the default settings. Use **Undo last hide** in Desktop
   or `/undo-hide` in the terminal. Check that the project returns with its sessions.
7. In the terminal, select one disposable local project. Check that session deletion is off by
   default. Opt in and verify the folder and total, including archived sessions
   and subsessions. Cancel and check that nothing changed. Repeat and confirm:
   only those sessions should disappear. Undo restores visibility, **not deleted
   sessions**. Verify that files and other projects are intact. With a session
   open or running, check that deletion is refused.
8. After saving a valid list, put invalid JSON in the test profile's
   `.opencode-tidy/projects.json`. Restore from **Manage projects** or
   `/recover-tidy`. Check the restored list and the saved `projects.json.damaged.<id>`.
9. Run `node scripts/install.mjs` in the test profile with comments and another
   plugin in the config. Check the preview, cancel and verify no changes. Repeat
   and confirm for both clients. Verify backups, preserved entries and comments,
   then run again and check that no files change.
10. Open **Manage projects** with several disposable projects, some unused for
    months or with a missing folder. Check each **Show** filter and **Select all
    shown (N)** (the count, and that Global is never ticked). Hide one project
    from a session's project menu, check the **Hidden from the list** notice,
    use **Undo**, then **Show this project again**. Check that
    `~/.opencode-tidy/catalog.json` was written and holds no Global, archived,
    remote or workspace project.
11. With the plugin's tool, ask for `projects`, then a `hide` preview with
    `under` (including a sibling such as `/tmpfiles` that must not match) and
    with `unusedMonths`. Check the skipped lists, then apply only after a
    separate yes. Delete `catalog.json` and make an old copy: check
    `no-catalog` and `stale-catalog` change nothing. On `apply`, OpenCode must ask:
    refuse once and check nothing changed, then preview again and accept.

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

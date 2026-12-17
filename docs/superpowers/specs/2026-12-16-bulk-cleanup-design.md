# OpenCode Tidy 0.4.0 — Clean up many projects at once

## Intent

OpenCode users keep asking for a way to get rid of the projects that pile up
in Desktop: the system folders Desktop registers on its own (`C:\`, the home
folder, `~/.config/opencode`), scratch and temporary folders, and dozens of
old projects (one report lists 81). See anomalyco/opencode #28030, #65378,
#66491 and #70907. Tidy already hides projects, but one at a time or by
ticking rows. 0.4.0 makes cleaning up many projects fast in Desktop and in
chat, and adds a one-click hide to the project menu. After the release, the
maintainer will answer those issues with Tidy as an unofficial workaround, so
the result must be easy to show in one sentence and one example.

## Goals

1. **Desktop, Manage projects:** select many projects at once.
   - **Select all shown** ticks every row the current search and filter show.
   - A **filter** narrows the list to projects unused for more than 1, 3, 6 or
     12 months, or whose folder no longer exists.
2. **Desktop, project menu** (the session's location menu): **Hide this
   project**, and **Show this project again** when it is already hidden.
3. **Chat:** the agent can list visible projects with their last use, hide
   every project under a folder ("hide everything under /tmp") or unused for N
   months ("hide the projects I haven't used in 3 months"), and match any local
   project by name, not just the current one. Batches keep the existing
   preview, separate yes and apply flow.

## Non-goals

- Deleting project records or editing OpenCode's database. No supported API
  exists, and Tidy never edits project or session records.
- Server-side hiding that also affects the mobile apps or other machines.
- New terminal commands. The terminal gains chat bulk hiding through the agent
  and keeps `/manage-projects` as is.
- Bulk session deletion. Optional session deletion stays one local project at
  a time with its own confirmation.
- Copy path and Reveal in file manager: Desktop 2.5.1 already has both in the
  same menu (checked in the installed app bundle).

## Anti-goals

- A bulk action that hides Global (`/`) or a remote server's project without
  the person choosing it explicitly.
- A bulk selector (`under`, `unusedMonths`) that picks a folder that was not
  in OpenCode's project list, or guesses a match. Folder selection is by whole
  path components: `/tmp` matches `/tmp/a`, never `/tmpfiles`. Existing hides
  by explicit path or `targets`, and the helper without a copy, keep working
  exactly as in 0.3.1 (decided during the builder check: no breaking change).
- Any write outside Tidy's preferences directory, or sending paths anywhere
  except into the conversation the person asked for.

## Constraints found

- The server plugin context of `@opencode/plugin` 2.5.1 has no project domain,
  so the agent tool cannot list projects. Desktop (`client.project.list`) and
  the terminal (`ctx.client.project.list`) can, with `time.active`.
- In Desktop, projects whose folder disappeared are archived by the server and
  already leave Home; **Manage projects** lists them with an "archived" label.
- `session.location.menu` is the documented slot for the project menu. Rows
  must use `ctx.ui.MenuItem`. The renderer has no file system; the main
  process already owns preference writes through an `Ipc` contract.
- Existing rules: `src/core.cjs` owns path identity, `src/preferences.cjs` is
  the only writer of `projects.json`, other modules write their own files
  only inside the preferences directory. Global is excluded from new hides
  and bulk operations unless explicitly selected.

## Approaches considered

For chat bulk hiding without a server-side project list:

1. **Local catalog copy (chosen).** Desktop and the terminal save a copy of
   the local project list (path, name, last use, date of the copy) in Tidy's
   folder whenever they read it. The agent works from that copy. Enables
   folder and last-use selection and name matching for every project. Costs
   a new file containing all local project paths, and the copy can be out of
   date.
2. **Desktop only, chat unchanged.** Simplest and fully supported, but the
   chat cannot do bulk cleanup. Offered as a first phase; the maintainer chose
   to ship everything together.
3. **Server calls OpenCode's HTTP API itself.** Needs the service address and
   password and an unsupported internal call. Rejected.

## Design

### Catalog copy

- New module `src/catalog.cjs` owns `~/.opencode-tidy/catalog.json` and writes
  it atomically inside the preferences directory, like `previews.cjs` and
  `backups.cjs`. Content: format version, the date of the copy, and for each
  local project its normalized path, name and last-use time. Global, remote
  servers, workspaces and archived projects are excluded.
- Desktop sends the local server's list to the main process through the
  existing `Ipc` provider when the plugin starts, when **Manage projects**
  loads and when the hidden list changes. The terminal writes it on start and
  on `/manage-projects`, only when it runs against its own local server (the
  same check that already skips attached remotes).
- A copy older than the one on disk is never written over a newer one.
  Writing the copy never changes `projects.json`.
- Guides say the file exists, what it contains, that it is kept on uninstall
  like the other files, and that it can be deleted at any time.

### Desktop

- **Manage projects** gets a filter control next to the search: All, Unused
  for more than 1 / 3 / 6 / 12 months, Folder not found. Rows without a
  last-use date count as unused. "Folder not found" shows archived rows.
- **Select all shown (N)** ticks every row currently shown except Global and
  rows already selected. Global can still be ticked by hand.
- Hiding a batch keeps today's behaviour: no extra dialog, and **Undo last
  hide** brings the whole batch back. Session deletion stays unavailable when
  more than one project is selected, as today.
- The project menu item hides or shows the session's project for that server
  and is recorded in the Undo history. Desktop shows no success toast for
  hides today, so the menu adds one (new string): "Hidden from the list" with
  an **Undo** action if the 2.5.1 toast API supports actions; otherwise the
  toast says that **Show this project again** in the same menu or **Undo last
  hide** in Manage projects bring it back. Hides from Manage projects stay
  silent as today. Not shown for Global or a session outside a listed project.
  The open session stays visible, as sessions open in a tab already do.
  (Maintainer's call delegated; decided during the builder check.)
- New strings in all ten languages.

### Chat

- `tidy_visibility` gains:
  - action `projects`: visible local projects from the copy, with last use and
    the copy date;
  - preview operation `hide` with selectors `under` (an absolute folder) or
    `unusedMonths` (a positive whole number), as an alternative to `targets`.
- Selection uses only the copy, never the drive. Targets exclude Global,
  already hidden paths and folders that do not exist now. The preview reports
  the count, the paths, the copy date and what was skipped.
- Apply re-checks under the lock, as today: same list, every target still an
  existing directory. Otherwise nothing changes and a new preview is needed.
- Name matching (`hide alpha`) uses the copy plus the current project. Several
  matches still list them and ask.
- Without a copy, or with one older than 30 days, the agent says so and asks
  the person to open Desktop or `/manage-projects` once, instead of guessing.
- `unusedMonths` is stricter, because last-use dates freeze when the copy is
  saved: it needs a copy from the last 24 hours and counts months from today.
  With an older copy the tool answers that the copy is too old for this
  selector, and the agent asks the person to open Desktop or
  `/manage-projects` first. Every preview shows the copy's date. This keeps
  chat and Desktop's live filter giving the same answer. (Decided during the
  builder check.)
- The standalone skill helper reads the same file and gains the same
  operations. `SKILL.md` gets the new phrases and rules.

## Acceptance and release

- Automated tests: catalog writing and staleness, filters and select-all in
  the simulated Desktop, the menu item, selectors (component-wise folder
  match, months, Global, hidden, missing folders), stale previews, the helper,
  the ten locales and guide parity.
- Manual check on Linux with Desktop and terminal 2.5.1 and a disposable
  profile: filter, select all, undo, menu hide and show, and a chat
  conversation with a real model for folder and last-use hiding. Report
  simulated checks separately from real client tests; Windows and macOS are
  automated only.
- Update the ten guides, `CHANGELOG.md`, `CONTRIBUTING.md`, `AGENTS.md` (the
  new file owner), generated bundles and the skill ZIP. Release 0.4.0 to
  GitHub and npm only after the maintainer approves.

## Left to the builder

Exact control layout and wording within the existing Manage projects style,
the copy's JSON field names, how often Desktop refreshes the copy beyond the
three moments above, and the tool's exact response fields.

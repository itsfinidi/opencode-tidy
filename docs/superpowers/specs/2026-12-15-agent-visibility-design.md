# OpenCode Tidy 0.3.0 — Project visibility through chat

## Goal and approaches

Let people manage local project visibility in ordinary language without
giving the agent session cleanup capabilities. Keep Desktop and the terminal.
The maintainer selected both distribution paths:

- Native OpenCode integration for one-command installation through npm or
  GitHub. Register agent instructions and local operations through the server
  entrypoint alongside the existing Desktop and TUI exports.
- An optional standalone skill ZIP for manual installation. A ZIP alone adds
  setup work; a native-only solution excludes users who install skills separately.
  Share one skill definition and one implementation of the operations. Do not
  register the same skill twice or require both installations.

## User experience

1. “¿Qué proyectos tengo ocultos?” lists the local hidden projects and count,
   including a clear empty state. Hidden paths are not a catalog of visible projects.
2. “Oculta alpha” matches a unique project from local OpenCode project metadata.
   For multiple matches show the candidate paths and ask which one. Do not read
   sessions, scan the drive or guess a match. Without a trusted project list,
   require an explicit absolute path to an existing local directory. Report
   already-hidden and already-visible requests without rewriting preferences.
3. “Recupera /work/alpha” restores visibility even for a missing folder.
   For “Recupera todos” or any batch, show exact targets and count first.
   Both integrations use conversational confirmation. The agent waits for a
   separate affirmative user response before submitting the preview token.
   The helper verifies freshness, not who replied. No second dialog or command
   is required of the user. Cancellation,
   ambiguity, expired previews and concurrent changes leave preferences untouched.
4. “¿Qué carpetas ya no están?” checks hidden paths only. Separate inaccessible
   paths from missing ones and flag possible disconnected volumes as uncertain.
   Never purge entries automatically.
5. “Guarda una copia” creates a dated portable JSON export inside Tidy's local
   backup directory. “Importa esta copia” selects a named export there. Merge
   validated paths without replacing the existing list. Show additions, duplicates
   and total; confirm before writing and save the prior list separately. Do not
   overwrite existing exports. Keep automatic corruption recovery independent.

## Boundaries and implementation choices

- Reuse `src/core.cjs` for identity and `src/preferences.cjs` for the one local
  `~/.opencode-tidy/projects.json` list, lock retries, atomic writes and recovery.
  Validate paths for the host, deduplicate normalized identities, and reject
  malformed imports as a whole. Preserve existing Global (`/`) preferences;
  exclude Global from new hides and bulk operations unless explicitly selected.
- Bind confirmation to the action, selection, source data and current list.
  Recheck under the preferences lock before applying. If anything changed, ask
  for a fresh preview. No agent operation calls session cleanup, alters project
  files, reads conversations or changes remote preferences. Never assume a
  remote server's home is the local profile. Disable unsupported remote operations.
- Keep project paths local to Tidy except for the results explicitly requested
  in chat. Document that chat content may be processed by the user's model
  provider. No external service calls by the helper. Treat names as data.
- Existing clients watch the shared file. Test refresh with both open and
  explain when to reopen Ctrl+O. Agent changes do not replace either client's
  undo history; invalidate obsolete entries using existing observation logic.
  Reverse agent actions with an explicit restore or hide. Never promise recovery
  of deleted sessions. Without active filtering, report only preference changes
  and explain the client requirement, not a verified UI change.
- Put source instructions in `skills/opencode-tidy/SKILL.md`. Bundle a
  self-contained helper for Node 24, runnable outside the checkout. The builder
  chooses the exact tool schema, confirmation mechanism, discovery and packaging
  details after checking OpenCode 2.5.1. Start with a two-project end-to-end
  check before expanding to batches and portable backups.

## Acceptance and release

- Exercise both integrations with disposable projects: list, hide, verify both
  clients, restore. Test name collisions, spaces, Unicode, OS-specific paths,
  permissions, lock contention, stale confirmations, cancellation, corruption,
  invalid backups and preservation of files, sessions and remote choices.
  Distinguish simulated checks from real client and agent runs.
- Update the ten guides, contributor notes, changelog, manifests, build and
  package checks. Verify Node 24 tests, generated files and explicit artifact
  allowlists. Test the extracted reproducible skill ZIP (under 50 MB, root
  `SKILL.md`, helper and MIT license) and both native installation methods.
- After release approval and CI, tag the verified main commit, publish a GitHub
  release with the skill ZIP and publish the reviewed `opencode-tidy@0.3.0`
  tarball as npm `latest`. Keep the checkout private. Verify public downloads
  and upgrades from 0.2.1, including explicit replacement of pinned versions.

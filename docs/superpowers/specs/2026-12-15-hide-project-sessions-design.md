# Hide the sessions of hidden projects in Desktop — design

## Intent

When a project is hidden, its sessions still appear in Desktop's recent and
search lists, which breaks the point of hiding it. Hide them too, and bring
them back as soon as the project is restored. Deleting sessions through Tidy
already updates the screen (verified), so no change is needed there.

Non-goals: the terminal (`/sessions` with all projects and Ctrl+O sessions
read the server API directly and the TUI API has no filter hook; document the
limitation), deleting or archiving anything, changing OpenCode data or
preferences, closing open tabs.

## Approaches

- **A. Wrap Desktop's internal `ServerRef.data.session.apply` (chosen by the
  maintainer).** Home, Home search, Search sessions, the palette, the Inbox
  sidebar and other session lists pass through this one function. A wrapper
  that reads Tidy's reactive hidden store re-renders live on hide and restore
  (proof of concept on Desktop 2.5.1). Unsupported internal API: detect it and
  do nothing if it is missing or not replaceable.
- B. Mask session rows in the DOM by session ID. Rejected: the palette can
  pre-select a masked row (Enter opens it), Home keeps empty date headers and
  does not backfill capped lists.
- C. Do nothing and document it. Rejected by the maintainer.

## Behaviour

- For each server known to the window, replace `data.session.apply` with a
  wrapper that calls the original and then removes sessions belonging to a
  project Tidy hides for that server. Re-evaluate on every call, reading the
  reactive hidden store so mounted views update when the list changes.
- Belonging is decided by `projectID`, mapped from the hidden project paths
  through the project metadata Tidy already reads. Exact `location.directory`
  match is an acceptable fallback. Never hide by path prefix: a visible project
  can live inside a hidden folder. If a folder maps to two project IDs, follow
  the existing rule and do not guess.
- Never drop a session that is open in a tab or currently shown
  (`ctx.sessions.list()`, `ctx.sessions.current()`), or a result of a call
  that is not an array. Keep order and objects unchanged.
- Install as early as possible in window setup and for servers added later if
  the API allows. On unload restore the original only if the wrapper is still
  installed. If the member is missing, not a function or not writable, skip it
  without errors; project hiding keeps working.

## Left to the builder

Exact wiring to the hidden store and project metadata in `src/desktop.cjs`,
tests in the existing jsdom suite (filtering by project ID, nested visible
project, open tab kept, live hide/restore, unload, missing API, non-array
results), and a real check in a disposable Desktop: hide and restore with Home,
Search sessions and the palette open. Guides and changelog are a separate
step after the real check.

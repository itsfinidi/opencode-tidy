# OpenCode Tidy 0.7.0 — Hardening

Status: scope approved on 2026-12-30 (security and fixes only).

## Intent

Rules that Tidy only states in the skill or in the guides should hold by
themselves, and two failures should stop needing manual repair.

## Goals

1. **A batch needs the person's answer.** Before `apply` writes anything, the
   server tool raises an OpenCode permission request (`tidy_hide` or `tidy_show`)
   with the exact paths. Desktop shows them; the terminal shows the action name. OpenCode allows every action by default, so Tidy's
   `evaluate` hook turns *allow* into *ask* for those actions only. A refusal
   spends the token. Without that API nothing is applied.
2. **Project names are short, plain text** wherever the agent reads them. The
   project copy cannot be replaced through the RPC while remote access is on.
3. **`/tidy-remote` goes away.** Desktop can change the list with OpenCode's own
   remote access on. Connecting that way needs the server password, which
   already gives far more than this list, so the switch protected little.
4. **Verifiable releases.** Actions pinned by commit, npm publishing from CI
   with provenance, a protected `main`.
5. **An abandoned lock heals itself** after a minute, without two writers.
6. **The installer follows links** instead of replacing them.

## Non-goals

Recoverable session deletion, automatic rules and project groups. A prompt for
single `hide` and `restore` requests: one reversible change each. Protection
from an agent with shell access or from clients set to approve permissions
automatically: both act with the person's authority, and the guides say so.

## Approaches for the confirmation

- **Permission request (chosen).** Native prompt. The agent's Code Mode can
  list requests but not answer them.
- **Session form.** Also native, but Code Mode exposes the reply endpoint, so
  an agent could answer its own form.
- **Require a new user message before `apply`.** Any message would count, and
  it needs to read the conversation, which Tidy never does.

## Acceptance

Regression tests for each goal. In a real OpenCode server with a disposable
profile and a scripted model: the prompt appears, accepting applies, refusing
writes nothing. Windows and macOS: automated tests only.

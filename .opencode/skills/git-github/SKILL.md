---
name: git-github
description: Use when working on OpenCode Tidy branches, commits, GitHub issues, pull requests, CI failures, tags, changelog updates or releases, including requests to subir cambios or publicar una versión.
---

# Git and GitHub · OpenCode Tidy

Users install through npm, a GitHub tag, the local installer (`node scripts/install.mjs` from the release source ZIP or a clone) or the standalone skill ZIP. The checkout stays private (`private: true`); npm receives a separately packed, allowlisted tarball. The reviewed source, generated entrypoints, documentation, tag, npm tarball and skill ZIP must describe the same build.

| Work | Branch from `main` | Example commit |
| --- | --- | --- |
| Bug | `fix/restore-path` | `fix(tui): restore folders with spaces` |
| Feature | `feat/project-search` | `feat(desktop): search by server name` |
| Documentation | `docs/install` | `docs(readme): clarify Windows paths` |
| Automation | `ci/test-matrix` | `ci: check generated entrypoints` |
| Patch release | `release/0.1.1` | `chore(release): prepare 0.1.1` |

## From change to pull request

1. Check `git status -sb`, `git remote -v`, `git diff` and `git diff --cached`. Confirm the intended remote (a fork may differ from `itsfinidi/opencode-tidy`). Preserve unrelated edits and the contributor's identity.
2. Use a short-lived branch. Edit `src/`, add a regression test for fixes and run `npm ci --ignore-scripts` then `npm test` on Node 24. Review every generated entrypoint: `server.mjs`, `gui-experimental.cjs`, `tui.mjs` and `skills/opencode-tidy/tidy.mjs`. Stage changed outputs with their source, not a separate build commit.
3. Check `git diff --cached --check` and read the staged patch. Exclude real project paths, preferences, tokens, logs and unrelated files. Review screenshots too. After committing, rebuild and require `git diff --exit-code -- gui-experimental.cjs tui.mjs server.mjs skills/opencode-tidy/tidy.mjs` to pass.
4. With push authorization, open a PR against `main` using `.github/pull_request_template.md`. Link the issue if there is one. Report the client, OS, locale, checks and limitations. Use the scoped title for a squash merge. Wait for review and passing CI.

## Release example: 0.1.0 → 0.1.1

- On the release branch update `package.json`, both root version fields in `package-lock.json` and `CHANGELOG.md`. In all ten READMEs update every versioned item: the `Install · v0.1.1` heading, the `github:itsfinidi/opencode-tidy#v0.1.1` pin, the terminal-only `opencode-tidy@0.1.1` entry, the source ZIP URL and `git clone --branch v0.1.1` command, and the skill ZIP name (`opencode-tidy-skill-0.1.1.zip`) in its download URL and the `unzip` and `Expand-Archive` commands. Decide whether the pinned upgrade entries to remove (`@<previous>`, `#v<previous>`) change. `release.test.mjs` checks only some of these, so read the README diff for the rest. Keep `private: true`. Prepare release notes from this version's changelog section.
- After merge, check out the exact `origin/main` commit that passed all three CI jobs. In a clean checkout run the install and test commands above, require a clean working tree and check both clients with disposable projects. In that disposable profile, also run the native `tidy_visibility` tool once (such as `{"action":"list"}`) and the standalone helper once with the same request on stdin, never against real preferences. Record what was actually tested.
- Verify the target SHA, remote and version with the maintainer. Pending CI or missing authorization means **stop before tagging**. Check for an existing local or remote tag; investigate any collision without moving it.
- From the verified checkout, with release authorization and reviewed notes saved outside the checkout:

```sh
git tag -a v0.1.1 HEAD -m "OpenCode Tidy 0.1.1"
git push origin refs/tags/v0.1.1
git ls-remote origin 'refs/tags/v0.1.1^{}'
```

Compare the returned commit with `git rev-parse HEAD`. Only if identical, build both artifacts from that checkout with `npm run pack:plugin` and `npm run pack:skill`, inspect their file lists and record their SHA-256. Then run `gh release create v0.1.1 opencode-tidy-skill-0.1.1.zip --repo itsfinidi/opencode-tidy --verify-tag --title "OpenCode Tidy 0.1.1" --notes-file ../release-notes.md`. Check the source ZIP includes `package.json` and every entrypoint, and that the attached skill ZIP matches the recorded hash. Verify badges and links; report the URL and SHA.

With separate npm authorization, confirm the version is not yet on the registry and publish only the inspected archive: `npm publish ./opencode-tidy-0.1.1.tgz --access public --ignore-scripts`. The maintainer completes any login or 2FA themselves; never ask for codes in chat. Afterwards verify `latest`, compare the registry tarball byte for byte with the local one, and test `opencode plugin add opencode-tidy` and removal in a disposable profile.

**Common mistakes:** An annotated tag object is not the commit it points to. Local tests do not establish remote CI success. Never `npm publish` the checkout or a tarball you did not inspect; the registry may briefly serve a cached 404 for a new version.

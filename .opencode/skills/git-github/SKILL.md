---
name: git-github
description: Use when working on OpenCode Tidy branches, commits, GitHub issues, pull requests, CI failures, tags, changelog updates or releases, including requests to subir cambios or publicar una versión.
---

# Git and GitHub · OpenCode Tidy

Users install the checkout directly. The reviewed source, generated entrypoints, documentation and release tag must describe the same build.

| Work | Branch from `main` | Example commit |
| --- | --- | --- |
| Bug | `fix/restore-path` | `fix(tui): restore folders with spaces` |
| Feature | `feat/project-search` | `feat(desktop): search by server name` |
| Documentation | `docs/install` | `docs(readme): clarify Windows paths` |
| Automation | `ci/test-matrix` | `ci: check generated entrypoints` |
| Patch release | `release/0.1.1` | `chore(release): prepare 0.1.1` |

## From change to pull request

1. Check `git status -sb`, `git remote -v`, `git diff` and `git diff --cached`. Confirm the intended remote (a fork may differ from `FinidiDevSp/opencode-tidy`). Preserve unrelated edits and the contributor's identity.
2. Use a short-lived branch. Edit `src/`, add a regression test for fixes and run `npm ci --ignore-scripts` then `npm test` on Node 24. Review **both** `gui-experimental.cjs` and `tui.mjs`. Stage changed outputs with their source, not a separate build commit.
3. Check `git diff --cached --check` and read the staged patch. Exclude real project paths, preferences, tokens, logs and unrelated files. Review screenshots too. After committing, rebuild and require `git diff --exit-code -- gui-experimental.cjs tui.mjs` to pass.
4. With push authorization, open a PR against `main` using `.github/pull_request_template.md`. Link the issue if there is one. Report the client, OS, locale, checks and limitations. Use the scoped title for a squash merge. Wait for review and passing CI.

## Release example: 0.1.0 → 0.1.1

- On the release branch update `package.json`, both root version fields in `package-lock.json`, `CHANGELOG.md` and the version, clone command and ZIP URL in all ten READMEs. Keep `private: true`. Prepare release notes from this version's changelog section.
- After merge, check out the exact `origin/main` commit that passed all three CI jobs. In a clean checkout run the install and test commands above, require a clean working tree and check both clients with disposable projects. Record what was actually tested.
- Verify the target SHA, remote and version with the maintainer. Pending CI or missing authorization means **stop before tagging**. Check for an existing local or remote tag; investigate any collision without moving it.
- From the verified checkout, with release authorization and reviewed notes saved outside the checkout:

```sh
git tag -a v0.1.1 HEAD -m "OpenCode Tidy 0.1.1"
git push origin refs/tags/v0.1.1
git ls-remote origin 'refs/tags/v0.1.1^{}'
```

Compare the returned commit with `git rev-parse HEAD`. Only if identical, run `gh release create v0.1.1 --repo FinidiDevSp/opencode-tidy --verify-tag --title "OpenCode Tidy 0.1.1" --notes-file ../release-notes.md`. Check the release ZIP includes `package.json` and both entrypoints. Verify badges and links; report the URL and SHA.

**Common mistakes:** An annotated tag object is not the commit it points to. Local tests do not establish remote CI success. Distribute via GitHub Releases, never `npm publish`.

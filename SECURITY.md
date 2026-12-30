# Security

Report a suspected vulnerability through [GitHub private vulnerability reporting](https://github.com/itsfinidi/opencode-tidy/security/advisories/new).
Do not post exploit details, credentials or sensitive paths in public issues.
If the form is unavailable, ask the maintainer to enable private reporting in
Discussions without disclosing details.

Include the Tidy and OpenCode versions, operating system, affected client,
impact and minimal reproduction with fictional folders. The current release
is the supported line. Fixes are distributed through GitHub Releases.

## Privacy boundary

Tidy changes list visibility, not access rights. Conversations remain searchable.
Local preferences, the project catalog, pending previews and backups can contain
absolute paths in plaintext. Desktop uses the `server-rpc` permission to reach
Tidy's local server plugin. With remote access on, the plugin rejects Desktop
writes and checks visibility only for paths supplied by the caller, unless the
person allows Desktop changes for one hour with `/tidy-remote` in the terminal.
During that hour anyone who can open OpenCode remotely can read and change the
hidden list and restore it from its backup, but never replace the local project
catalog that the agent reads. External
tunnels to a loopback service are undetectable. See the [locality rules](CONTRIBUTING.md#agent-tool-locality).

Before the agent changes several projects, the server tool asks the person
through OpenCode's permission prompt. That guards against a mistaken or misled
agent, not against one that can run shell commands, which could edit Tidy's files
directly, nor in clients set to approve permissions automatically. The standalone
skill has no such prompt. Folder names are shown as they are; project names are
shortened and stripped of control and invisible characters.

npm releases from 0.7.0 on should carry provenance: `npm audit signatures` checks it.
Never attach a database, preferences file or raw client logs.
An unexpected write to project files or remote paths leaking into local preferences
is worth reporting privately.

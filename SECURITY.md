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
person allows Desktop changes with `/tidy-remote` in the terminal. Then anyone who
can open OpenCode remotely can read and change the hidden list, restore it from
its backup and replace the local project catalog that the agent reads. External
tunnels to a loopback service are undetectable. See the [locality rules](CONTRIBUTING.md#agent-tool-locality).
Never attach a database, preferences file or raw client logs.
An unexpected write to project files or remote paths leaking into local preferences
is worth reporting privately.

# OpenCode Tidy

[Español](README.es.md) · Experimental 0.1.0 · [MIT](LICENSE)

Remove projects from OpenCode lists without deleting folders, sessions or history.
Tidy changes visibility only. Anyone with access can still open the folder or find its conversations.

![Manage projects with a sample folder selected](docs/screenshots/en.png)

*Plugin form rendered with sample data. The surrounding layout depends on your theme.*

## Install from a checkout

1. Clone or extract this repository to a permanent directory. The two built entrypoints are included; no npm install is needed.
2. Add the absolute directory path to `plugins` in the configuration for each client you use. Keep existing entries. Use forward slashes on Windows, e.g. `C:/tools/opencode-tidy`.

   | Client | Configuration | Windows smoke test |
   | --- | --- | --- |
   | Desktop | `~/.config/opencode/opencode.json` or `opencode.jsonc` | 2.5.1 |
   | Local interactive terminal | `~/.config/opencode/cli.json` | 2.4.2 and 2.5.1 |

   ```json
   {
     "plugins": ["C:/tools/opencode-tidy"]
   }
   ```

3. Save the file. If necessary, use `/reload`. The plugin ID is `gk-project-manager` for compatibility with earlier local builds. Replace any previous path for that ID.

## Use

- **Desktop:** Settings → Manage projects. Search by name, path or server, check one or more rows and choose **Remove from list**. Filtering covers Home, the new-session project picker, Settings → Projects and the manager itself. Use **Add project** and select the original folder to bring it back.
- **Local terminal:** `/manage-projects` removes one project after confirmation. `/restore-project` takes its absolute path. Reopen **Ctrl+O** to see changes. Session results remain searchable. Non-interactive commands and server APIs are unaffected.
- Desktop follows the interface language. The terminal checks `LC_ALL`, `LC_MESSAGES`, `LANG`, then the system locale. Included: English (fallback), Spanish, French, German, Italian, Portuguese (Portugal and Brazil), Simplified Chinese, Japanese and Korean.

## Storage and recovery

Local clients on the same account share normalized absolute paths in `~/.opencode-tidy/projects.json` (plain JSON). Desktop also keeps a plugin preference in OpenCode, including remote choices. No project or session records are deleted. Do not publish your preferences.

For upgrades, load Desktop first to seed the file from earlier Desktop choices. An existing file takes precedence. If the folder picker cannot restore a local entry, use `/restore-project` with the original absolute path (`/` for Global). To reset all local choices, close both clients, back up the file and replace its contents with `[]`. If a crash leaves `projects.json.lock`, move it aside only after closing all clients.

To uninstall, remove the path from both configurations. Preferences may remain, but the filters stop applying.

## Compatibility limits

- This unofficial plugin depends on Desktop DOM selectors and temporarily wraps location lookup after **Add project**. A UI update, cancellation or concurrent lookup can affect restoration. Test the native folder picker on your installation.
- The terminal wraps the shared in-memory project list, which other plugins may also read. Use it with local servers only. Remote attachment, multi-server Settings, worktrees, Linux and macOS have not been verified end to end.
- Home can expose only a name. Ambiguous rows stay visible when a matching project should remain visible. Missing server data may leave counts unavailable.
- Translations are included; not all have been reviewed by native speakers. Automated tests use simulated hosts. CI tests on three operating systems are not full client tests.

[Contributing](CONTRIBUTING.md) · [Changes](CHANGELOG.md) · [Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

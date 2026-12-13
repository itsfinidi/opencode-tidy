<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>Projekte ausblenden, Dateien und Gespräche behalten.</strong></p>

<p align="center">
  <a href="https://github.com/FinidiDevSp/opencode-tidy/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/FinidiDevSp/opencode-tidy/ci.yml?style=flat-square"></a>
  <a href="https://github.com/FinidiDevSp/opencode-tidy/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/FinidiDevSp/opencode-tidy?style=flat-square"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-008768?style=flat-square"></a>
  <a href="https://opencode.ai"><img alt="OpenCode" src="https://img.shields.io/badge/OpenCode-2.5.1-46576b?style=flat-square"></a>
  <a href="CONTRIBUTING.md"><img alt="Node.js" src="https://img.shields.io/badge/dev-Node.js_24-46576b?style=flat-square"></a>
  <a href="https://github.com/FinidiDevSp/opencode-tidy/actions"><img alt="CI platforms" src="https://img.shields.io/badge/CI-Linux_·_macOS_·_Windows-46576b?style=flat-square"></a>
  <a href="https://github.com/FinidiDevSp/opencode-tidy/commits/main/"><img alt="Last commit" src="https://img.shields.io/github/last-commit/FinidiDevSp/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/FinidiDevSp/opencode-tidy/graphs/commit-activity"><img alt="Activity" src="https://img.shields.io/github/commit-activity/m/FinidiDevSp/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/FinidiDevSp/opencode-tidy/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/FinidiDevSp/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/FinidiDevSp/opencode-tidy/issues"><img alt="Issues" src="https://img.shields.io/github/issues/FinidiDevSp/opencode-tidy?style=flat-square"></a>
</p>

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (PT)](README.pt.md) · [Português (BR)](README.br.md) · [简体中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

---

Projekt abgeschlossen, aber der Verlauf ist noch wichtig? Dieses inoffizielle OpenCode-Plugin filtert die Startseite, die Projektauswahl neuer Sitzungen, Einstellungen → Projekte und das lokale Terminal. Sitzungen bleiben durchsuchbar. Ausblenden ist **kein Zugriffsschutz**.

![Projektverwaltung mit einem ausgewählten Beispielordner](docs/screenshots/en.png)

*Projektverwaltung mit einem ausgewählten Beispielordner*

## Installation · v0.1.0

1. Entpacke die [ZIP](https://github.com/FinidiDevSp/opencode-tidy/archive/refs/tags/v0.1.0.zip)-Datei in einen dauerhaften Ordner oder klone diese Version. Beide kompilierten Dateien sind enthalten. Eine Installation mit npm ist nicht nötig.

   ```sh
   git clone --branch v0.1.0 https://github.com/FinidiDevSp/opencode-tidy.git
   ```

2. Ergänze bei jedem Client unter `plugins` den absoluten Pfad zum Ordner mit `package.json`. Behalte andere Einträge bei und passe den Beispielpfad an (`~` steht bei den Konfigurationsdateien für dein Benutzerverzeichnis).

   - **Desktop** → `~/.config/opencode/opencode.json` / `~/.config/opencode/opencode.jsonc`
   - **Terminal** → `~/.config/opencode/cli.json`

   ```json
   {
     "plugins": ["/home/alex/tools/opencode-tidy"]
   }
   ```

   | Linux | macOS | Windows |
   | --- | --- | --- |
   | `/home/alex/tools/opencode-tidy` | `/Users/alex/tools/opencode-tidy` | `C:/tools/opencode-tidy` |

3. Speichere die Datei und führe bei Bedarf `/reload` aus. Ersetze bei Updates den alten Pfad, statt zwei Kopien zu laden. Plugin-ID: `opencode-tidy`.

## Ausblenden und wiederherstellen

### Desktop

Öffne **Einstellungen → Projekte verwalten**. Suche nach Name, Pfad oder Server. Markiere ein oder mehrere Projekte und wähle **Aus Liste entfernen**. Zum Wiederherstellen wähle unter **Projekt hinzufügen** erneut den ursprünglichen Ordner.

### Terminal

- `/manage-projects` — Wähle ein Projekt und bestätige. Öffne nach jedem Befehl die Liste erneut mit **Ctrl+O**.
- `/restore-project` — Ersetze den voreingetragenen aktuellen Ordner durch den **absoluten Pfad** des ausgeblendeten Projekts, z. B. `/work/sandbox`. Für Global verwende `/`.

## Einstellungen und Wiederherstellung

Lokale Clients desselben Kontos nutzen `~/.opencode-tidy/projects.json` gemeinsam. Die Datei enthält Pfade im Klartext und sollte privat bleiben. Desktop speichert die Auswahl für entfernte Server getrennt. Öffne nach einem Update zuerst Desktop, damit eine fehlende Datei aus den gespeicherten Einstellungen erstellt wird. Eine vorhandene Datei hat Vorrang.

Zum Zurücksetzen der lokalen Auswahl schließe beide Clients, sichere die Datei und ersetze den Inhalt durch `[]`. Verschiebe eine nach einem Absturz verbliebene `projects.json.lock` nur bei geschlossenen Clients.

Entferne zur Deinstallation den Plugin-Pfad aus beiden Konfigurationen. Gespeicherte Einstellungen können bleiben, die Filterung endet.

## Kompatibilität und Grenzen

Manuell geprüft: Linux (Desktop und Terminal 2.5.1), Windows (Desktop 2.5.1, Terminal 2.4.2 und 2.5.1). Für macOS sind nur automatische Tests eingerichtet. Sie simulieren die Clients, nicht die gesamte Oberfläche.

Desktop nutzt UI-Selektoren und fängt die Ordnersuche kurzzeitig ab. Bei Problemen nach einem Update oder Abbruch versuche die Wiederherstellung erneut oder nutze den lokalen Befehl. Mehrdeutige Namen können sichtbar bleiben. Das Terminal filtert eine gemeinsam genutzte Liste im Speicher. Verwende einen lokalen Server. Remote-Verbindungen und Worktrees sind nicht vollständig geprüft.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Projektaktivität

[Änderungsverlauf](CHANGELOG.md) · [Releases](https://github.com/FinidiDevSp/opencode-tidy/releases) · [Commits](https://github.com/FinidiDevSp/opencode-tidy/commits/main/) · [Pulse](https://github.com/FinidiDevSp/opencode-tidy/pulse) · [★](https://github.com/FinidiDevSp/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=FinidiDevSp/opencode-tidy&type=Date)](https://star-history.com/#FinidiDevSp/opencode-tidy&Date)

## Mitwirkende

[![Mitwirkende](https://contrib.rocks/image?repo=FinidiDevSp/opencode-tidy)](https://github.com/FinidiDevSp/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/FinidiDevSp/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/FinidiDevSp/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

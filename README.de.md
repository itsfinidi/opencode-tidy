<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>Projekte ausblenden, Dateien und Gespräche behalten.</strong></p>

<p align="center">
  <a href="https://github.com/itsfinidi/opencode-tidy/actions/workflows/ci.yml"><img alt="CI" src="https://img.shields.io/github/actions/workflow/status/itsfinidi/opencode-tidy/ci.yml?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-008768?style=flat-square"></a>
  <a href="https://opencode.ai"><img alt="OpenCode" src="https://img.shields.io/badge/OpenCode-2.5.1-46576b?style=flat-square"></a>
  <a href="CONTRIBUTING.md"><img alt="Node.js" src="https://img.shields.io/badge/dev-Node.js_24-46576b?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/actions"><img alt="CI platforms" src="https://img.shields.io/badge/CI-Linux_·_macOS_·_Windows-46576b?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/commits/main/"><img alt="Last commit" src="https://img.shields.io/github/last-commit/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/graphs/commit-activity"><img alt="Activity" src="https://img.shields.io/github/commit-activity/m/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/issues"><img alt="Issues" src="https://img.shields.io/github/issues/itsfinidi/opencode-tidy?style=flat-square"></a>
</p>

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (PT)](README.pt.md) · [Português (BR)](README.br.md) · [简体中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

---

Projekt abgeschlossen, aber der Verlauf ist noch wichtig? Dieses inoffizielle OpenCode-Plugin filtert die Startseite, die Projektauswahl neuer Sitzungen, Einstellungen → Projekte und das lokale Terminal. Sitzungen bleiben durchsuchbar. Ausblenden ist **kein Zugriffsschutz**. Das Löschen der Sitzungen eines Projekts ist ein eigener, optionaler Schritt und standardmäßig aus.

![Projektverwaltung: sandbox ausgewählt, endgültiges Löschen der Sitzungen deaktiviert](docs/screenshots/en.png)

*Wenn du `sandbox` mit dieser Auswahl aus der Liste entfernst, bleiben Dateien und Chats erhalten.*

## Installation · v0.2.1

### Desktop und Terminal

Wähle **einen der beiden Befehle**. OpenCode aktiviert beide Clients mit einem globalen Eintrag in `opencode.json(c)`. Entferne bei einem Wechsel von einer lokalen Kopie zuerst deren Pfad aus `opencode.json(c)` und `cli.json`.

**GitHub**
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.2.1
```

**[npm](https://www.npmjs.com/package/opencode-tidy/v/0.2.1)** (sobald im Paketregister verfügbar)
```sh
opencode plugin add opencode-tidy@0.2.1
```

Ersetze zum Deinstallieren `add` durch `remove` im verwendeten Befehl. Entferne für ein Update den alten Eintrag und installiere die neue Version.

**Nur Terminal:** Füge statt der Befehle `"opencode-tidy@0.2.1"` unter `plugins` in `~/.config/opencode/cli.json` ein. Entferne diesen Eintrag zur Deinstallation.

### Lokale Installation

1. Entpacke die [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.2.1.zip)-Datei in einen dauerhaften Ordner oder klone diese Version. Beide kompilierten Dateien sind enthalten. Eine Installation mit npm ist nicht nötig.

   ```sh
   git clone --branch v0.2.1 https://github.com/itsfinidi/opencode-tidy.git
   ```

2. Führe in diesem Ordner das Installationsprogramm aus (Node.js 24 oder neuer). Wähle Desktop, Terminal oder beides, prüfe die Vorschau und bestätige.

   ```sh
   node scripts/install.mjs
   ```

   Es behält andere Plugins und Kommentare bei, fügt nie eine zweite Kopie hinzu, ersetzt einen älteren Tidy-Eintrag und legt neben jeder geänderten Datei eine Kopie `.tidy-backup-<Datum>` an.

   **Von Hand oder ohne Node.js:** Ergänze bei jedem Client unter `plugins` den absoluten Pfad zum Ordner mit `package.json`. Behalte andere Einträge bei und passe den Beispielpfad an (`~` steht bei den Konfigurationsdateien für dein Benutzerverzeichnis).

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

Öffne **Einstellungen → Projekte verwalten**. Suche nach Name, Pfad oder Server. Markiere ein oder mehrere Projekte und wähle **Aus Liste entfernen**. Zum Wiederherstellen wähle unter **Projekt hinzufügen** erneut den ursprünglichen Ordner. **Letztes Ausblenden rückgängig machen** holt die zuletzt entfernten Projekte zurück.

### Terminal

- `/manage-projects` — Wähle ein Projekt und bestätige. Öffne nach jedem Befehl die Liste erneut mit **Ctrl+O**.
- `/restore-project` — Ersetze den voreingetragenen aktuellen Ordner durch den **absoluten Pfad** des ausgeblendeten Projekts, z. B. `/work/sandbox`. Für Global verwende `/`.
- `/undo-hide` — Holt das mit dem letzten `/manage-projects` entfernte Projekt zurück.
- `/recover-tidy` — Stellt beschädigte Einstellungen nach Rückfrage aus der Sicherung wieder her.

### Sitzungen löschen (optional)

Standardmäßig aus. Beim Entfernen **eines einzelnen lokalen Projekts** aktivierst du in Desktop **Auch die Sitzungen dieses Projekts endgültig löschen** oder wählst diese Option nach der Projektauswahl in `/manage-projects`. Tidy zählt alle Sitzungen genau dieses Ordners, auch archivierte und Untersitzungen, und fragt mit Ordner und Anzahl erneut nach. Gelöscht wird erst, nachdem das Projekt ausgeblendet ist. **Gelöschte Sitzungen lassen sich nicht wiederherstellen**: Rückgängig stellt nur die Sichtbarkeit wieder her. Projektdateien bleiben unberührt.

Tidy löscht nichts, wenn eine Sitzung läuft oder geöffnet ist, zu einem anderen Ordner gehört oder die Liste nicht vollständig gelesen werden kann. Für Global, Remote-Server und Projekte mit Worktrees ist die Option nicht verfügbar.

## Einstellungen und Wiederherstellung

Lokale Clients desselben Kontos nutzen `~/.opencode-tidy/projects.json` gemeinsam. Die Datei enthält Pfade im Klartext und sollte privat bleiben. Desktop speichert die Auswahl für entfernte Server getrennt. Öffne nach einem Update zuerst Desktop, damit eine fehlende Datei aus den gespeicherten Einstellungen erstellt wird. Eine vorhandene Datei hat Vorrang.

Zum Zurücksetzen der lokalen Auswahl schließe beide Clients, sichere die Datei und ersetze den Inhalt durch `[]`. Verschiebe eine nach einem Absturz verbliebene `projects.json.lock` nur bei geschlossenen Clients.

Ist die Datei beschädigt, behält Tidy die letzte gültige Liste und warnt dich. Nutze **Tidy-Einstellungen aus Sicherung wiederherstellen** in **Projekte verwalten** oder `/recover-tidy`: Die zuletzt von Tidy gespeicherte Liste (`projects.json.bak`) wird wiederhergestellt und die beschädigte Datei als `projects.json.damaged.<id>` aufbewahrt. Auch diese Dateien enthalten Pfade. Bleibt `projects.json.lock` bestehen, versucht Tidy es kurz erneut und bittet dann, andere Clients zu schließen.

Entferne zur Deinstallation einer lokalen Kopie den Plugin-Pfad aus beiden Konfigurationen. Gespeicherte Einstellungen können bleiben, die Filterung endet.

## Kompatibilität und Grenzen

Manuell geprüft: Linux (Desktop und Terminal 2.5.1), Windows (Desktop 2.5.1, Terminal 2.4.2 und 2.5.1). Für macOS sind nur automatische Tests eingerichtet. Sie simulieren die Clients, nicht die gesamte Oberfläche. Rückgängig, das Löschen von Sitzungen, die Wiederherstellung und das Installationsprogramm wurden zusätzlich unter Linux (Desktop und Terminal 2.5.1) mit einem Wegwerfprofil von Hand geprüft; unter Windows und macOS bisher nur durch simulierte Tests.

Desktop nutzt UI-Selektoren und fängt die Ordnersuche kurzzeitig ab. Bei Problemen nach einem Update oder Abbruch versuche die Wiederherstellung erneut oder nutze den lokalen Befehl. Mehrdeutige Namen können sichtbar bleiben. Das Terminal filtert eine gemeinsam genutzte Liste im Speicher. Verwende einen lokalen Server. Remote-Verbindungen und Worktrees sind nicht vollständig geprüft.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Projektaktivität

[Änderungsverlauf](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Mitwirkende

[![Mitwirkende](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

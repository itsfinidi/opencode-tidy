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

Projekt abgeschlossen, aber der Verlauf ist noch wichtig? Dieses inoffizielle OpenCode-Plugin filtert die Startseite, die Projektauswahl neuer Sitzungen, Einstellungen → Projekte und das lokale Terminal. In Desktop verschwinden die Sitzungen eines ausgeblendeten Projekts auch von der Startseite und aus den Listen der letzten Sitzungen, eine eingetippte Suche findet sie aber weiterhin. Ausblenden ist **kein Zugriffsschutz**. Das Löschen der Sitzungen eines Projekts ist ein eigener, optionaler Schritt und standardmäßig aus.

> **OpenCode 2.6:** Desktop 2.6 lädt den Desktop-Teil von Tidy nicht mehr. Terminal und Agent funktionieren weiterhin. Siehe [#7](https://github.com/itsfinidi/opencode-tidy/issues/7).

![Projektverwaltung: sandbox ausgewählt, endgültiges Löschen der Sitzungen deaktiviert](docs/screenshots/en.png)

*Wenn du `sandbox` mit dieser Auswahl aus der Liste entfernst, bleiben Dateien und Chats erhalten.*

## Installation · v0.4.0

### Desktop, Terminal und Chat

Wähle **einen der beiden Befehle**. Ein globaler Eintrag in `opencode.json(c)` aktiviert beide Clients und das Chat-Werkzeug des Agenten. Entferne bei einem Wechsel von einer lokalen Kopie zuerst deren Pfad aus `opencode.json(c)` und `cli.json`.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (auf diese Version festgelegt)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.4.0
```

Ersetze zum Deinstallieren `add` durch `remove` im verwendeten Befehl. Der npm-Eintrag bleibt auf der installierten Version, bis du ihn aktualisierst:

```sh
opencode plugin update opencode-tidy
```

Um einen GitHub-Eintrag auf eine neuere Version umzustellen, entferne ihn und füge das neue Tag hinzu.

**Update von 0.3.1:** Auf eine Version festgelegte Einträge werden nie aktualisiert. Prüfe deinen Eintrag mit `opencode plugin list`, entferne ihn mit dem passenden Befehl und führe dann einen der Installationsbefehle oben aus. Deine ausgeblendeten Projekte bleiben erhalten.

```sh
opencode plugin remove opencode-tidy@0.3.1
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.3.1
```

**Nur Terminal:** Füge statt der Befehle `"opencode-tidy@0.4.0"` unter `plugins` in `~/.config/opencode/cli.json` ein. Entferne diesen Eintrag zur Deinstallation; ersetze ihn für ein Update. So kommen nur die Terminal-Befehle hinzu. Für den Chat installiere zusätzlich den eigenständigen Skill (siehe **Mit dem Agenten chatten**).

### Lokale Installation

1. Entpacke die [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.4.0.zip)-Datei in einen dauerhaften Ordner oder klone diese Version. Alle kompilierten Dateien sind enthalten. Eine Installation mit npm ist nicht nötig.

   ```sh
   git clone --branch v0.4.0 https://github.com/itsfinidi/opencode-tidy.git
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

Öffne **Einstellungen → Projekte verwalten**. Suche nach Name, Pfad oder Server. Markiere ein oder mehrere Projekte und wähle **Aus Liste entfernen**. Zum Wiederherstellen wähle unter **Projekt hinzufügen** erneut den ursprünglichen Ordner. **Letztes Ausblenden rückgängig machen** holt die zuletzt entfernten Projekte zurück. Die Sitzungen ausgeblendeter Projekte verschwinden auch von der Startseite, aus der Suche der Startseite, aus dem Posteingang (Inbox) und aus den letzten Sitzungen der Sitzungssuche und der Befehlspalette und kehren zurück, wenn du das Projekt wiederherstellst. In einem Tab geöffnete Sitzungen bleiben aufgeführt. Eine eingetippte Suche in der Sitzungssuche oder der Palette kann sie weiterhin finden: Ausblenden ist kein Löschen.

### Terminal

- `/manage-projects` — Wähle ein Projekt und bestätige. Öffne nach jedem Befehl die Liste erneut mit **Ctrl+O**.
- `/restore-project` — Ersetze den voreingetragenen aktuellen Ordner durch den **absoluten Pfad** des ausgeblendeten Projekts, z. B. `/work/sandbox`. Für Global verwende `/`.
- `/undo-hide` — Holt das mit dem letzten `/manage-projects` entfernte Projekt zurück.
- `/recover-tidy` — Stellt beschädigte Einstellungen nach Rückfrage aus der Sicherung wieder her.

### Viele Projekte aufräumen

Öffne in Desktop **Projekte verwalten** und grenze die Liste mit **Anzeigen** ein: **Alle Projekte**, **Seit über einem Monat ungenutzt**, **Seit über 3 Monaten ungenutzt**, **Seit über 6 Monaten ungenutzt**, **Seit über 12 Monaten ungenutzt** oder **Ordner nicht gefunden**. Klicke dann auf **Alle angezeigten auswählen (N)** (Global wird nie angehakt), prüfe die Auswahl und entferne sie wie gewohnt aus der Liste. Ein einzelnes Projekt lässt sich auch über das Projektmenü einer Sitzung aus- oder einblenden: **Dieses Projekt ausblenden** oder **Dieses Projekt wieder anzeigen**. Ein Hinweis **Aus der Liste ausgeblendet** bietet **Rückgängig** an. Im Terminal nutzt du `/manage-projects`.

Bitte im Chat zum Beispiel „blende alles unter /tmp aus“ oder „blende die Projekte aus, die ich seit 3 Monaten nicht genutzt habe“. Der Agent zeigt jedes Projekt, das er ausblenden würde, samt Anzahl und die übersprungenen (schon ausgeblendet, oder Ordner nicht gefunden bzw. nicht lesbar) und wartet auf dein Ja in einer eigenen Nachricht. Global ist nie dabei. Dafür braucht er die lokale Kopie deiner Projektliste (siehe **Einstellungen und Wiederherstellung**). Fehlt sie oder ist sie alt, bittet dich der Agent, Desktop zu öffnen oder `/manage-projects` auszuführen.

### Sitzungen löschen (optional)

Standardmäßig aus. Beim Entfernen **eines einzelnen lokalen Projekts** aktivierst du in Desktop **Auch die Sitzungen dieses Projekts endgültig löschen** oder wählst diese Option nach der Projektauswahl in `/manage-projects`. Tidy zählt alle Sitzungen genau dieses Ordners, auch archivierte und Untersitzungen, und fragt mit Ordner und Anzahl erneut nach. Gelöscht wird erst, nachdem das Projekt ausgeblendet ist. **Gelöschte Sitzungen lassen sich nicht wiederherstellen**: Rückgängig stellt nur die Sichtbarkeit wieder her. Projektdateien bleiben unberührt.

Tidy löscht nichts, wenn eine Sitzung läuft oder geöffnet ist, zu einem anderen Ordner gehört oder die Liste nicht vollständig gelesen werden kann. Für Global, Remote-Server und Projekte mit Worktrees ist die Option nicht verfügbar.

## Mit dem Agenten chatten

Das Plugin gibt dem OpenCode-Agenten das Werkzeug `tidy_visibility` und den Skill `opencode-tidy`. Jeder Tidy-Eintrag in `opencode.json(c)` fügt sie hinzu, auch der Desktop-Eintrag des lokalen Installationsprogramms. Frag in deinen eigenen Worten, zum Beispiel:

- „Welche Projekte sind ausgeblendet?“
- „Blende dieses Projekt aus“ oder „Blende /work/sandbox aus“
- „Zeig sandbox wieder an“ oder „Stelle alle ausgeblendeten Projekte wieder her“
- „Welche ausgeblendeten Ordner gibt es nicht mehr?“
- „Speichere eine Kopie meiner ausgeblendeten Projekte“ oder „Importiere tidy-20261215-103000.json“
- „Welche Projekte habe ich zuletzt nicht benutzt?“
- „Blende alles unter /tmp aus“ oder „Blende die Projekte aus, die ich seit 3 Monaten nicht genutzt habe“

Was dich erwartet:

- **Namen:** Mit dem Plugin kennt der Agent das Projekt, in dem du chattest, und die Liste der ausgeblendeten Projekte. Gib für jedes andere Projekt den absoluten Pfad an. Passt ein Name zu mehreren Projekten, zeigt er alle an und fragt nach. Tidy liest nie deine Unterhaltungen, um Projekte zu finden. Global ist nur dabei, wenn du es nennst.
- **Bestätigung:** Ein einzelnes Projekt ändert sich sofort. Bei mehreren Projekten, fehlenden Ordnern oder einem Import zeigt der Agent zuerst jeden Pfad und die Anzahl und wartet auf dein Ja in einer eigenen Nachricht. Sagst du Nein, ändert sich nichts. Ändert sich die Liste in der Zwischenzeit oder vergehen 10 Minuten, ändert sich ebenfalls nichts und der Agent zeigt eine neue Vorschau.
- **Rückgängig:** Änderungen aus dem Chat gehören nicht zu **Letztes Ausblenden rückgängig machen** oder `/undo-hide`. Bitte stattdessen um das Gegenteil: das Ausgeblendete wiederherstellen oder erneut ausblenden. Der Agent löscht nie Sitzungen oder Dateien; das optionale Löschen von Sitzungen gibt es nur in **Projekte verwalten** oder `/manage-projects`, mit eigener Bestätigung.
- **Auf dem Bildschirm:** Desktop aktualisiert sich innerhalb weniger Sekunden. Öffne im Terminal **Ctrl+O** erneut. Beide brauchen das Plugin aktiv auf demselben Computer.
- **Fehlende Ordner:** Die Prüfung teilt ausgeblendete Ordner in vorhanden, fehlend, nicht zugänglich und unsicher ein (ein getrenntes Laufwerk oder eine Netzwerkfreigabe). Sie entfernt nie selbst Einträge. Auf Wunsch werden nur die fehlenden nach einer Vorschau wiederhergestellt.
- **Kopien:** Kopien landen in `~/.opencode-tidy/backups/` als `tidy-<Datum>-<Uhrzeit>.json` und werden nie überschrieben. Um eine Kopie von einem anderen Computer zu nutzen, lege sie unter ihrem ursprünglichen Namen in diesen Ordner und bitte um den Import. Ein Import fügt nur Pfade hinzu und speichert vorher deine aktuelle Liste als `tidy-snapshot-<Datum>-<Uhrzeit>.json`. Kopien von Windows funktionieren nur unter Windows, Kopien von Linux oder macOS nur auf diesen Systemen.
- **Datenschutz:** Was du im Chat schreibst und die Pfade, die der Agent anzeigt, gehen an deinen Modellanbieter, wie der Rest der Unterhaltung. Tidy selbst stellt keine Netzwerkanfragen.
- **Wo es funktioniert:** Das Werkzeug funktioniert nur im Hintergrunddienst von OpenCode, solange er nur auf diesem Computer lauscht (Standard), oder im eigenen Server des Terminals. Mit Fernzugriff (`opencode pair --remote`), einer anderen Lauschadresse, einem Workspace oder einem über SSH gestarteten Server lehnt es ab und ändert nichts; nutze dort **Projekte verwalten** oder `/manage-projects`. Portweiterleitungen oder Tunnel außerhalb von OpenCode kann Tidy nicht erkennen. Über sie wirken Änderungen auf dem Computer, auf dem OpenCode läuft, nicht auf deinem.

### Eigenständiger Skill

Ohne das Plugin, etwa bei einer reinen Terminal-Installation, kannst du nur den Skill hinzufügen. Er braucht Node.js 24 oder neuer. Lade [opencode-tidy-skill-0.4.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.4.0/opencode-tidy-skill-0.4.0.zip) herunter und entpacke es nach `~/.config/opencode/skills/opencode-tidy/`, sodass `SKILL.md` direkt in diesem Ordner liegt (Linux und macOS, danach Windows PowerShell):

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.4.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.4.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

Dieser Ordner wurde nur unter Linux geprüft; unter macOS und Windows ist er nicht verifiziert. Wenn du `XDG_CONFIG_HOME` gesetzt hast, nimm stattdessen `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/`. OpenCode erkennt den Skill ohne Neustart. Der Agent führt das enthaltene Hilfsprogramm `tidy.mjs` mit Node.js über sein Shell-Werkzeug aus, daher fragt OpenCode eventuell vor jedem Befehl nach. Das Hilfsprogramm ändert die Einstellungen des Computers, auf dem es läuft, und ändert in einer über SSH geöffneten Shell nichts. Ist das Plugin ebenfalls installiert, ersetzt diese Kopie den Skill des Plugins und der Agent nutzt weiterhin das Werkzeug des Plugins. Lösche für ein Update den Ordner und führe die Befehle oben mit dem neueren ZIP erneut aus. Lösche den Ordner, um den Skill zu entfernen.

## Einstellungen und Wiederherstellung

Lokale Clients desselben Kontos nutzen `~/.opencode-tidy/projects.json` gemeinsam. Die Datei enthält Pfade im Klartext und sollte privat bleiben. Auch Kopien aus dem Chat in `backups/` und ausstehende Bestätigungen in `previews.json` enthalten Pfade. Desktop speichert die Auswahl für entfernte Server getrennt. Öffne nach einem Update zuerst Desktop, damit eine fehlende Datei aus den gespeicherten Einstellungen erstellt wird. Eine vorhandene Datei hat Vorrang.

Für die Auswahl des Agenten nach Ordner oder letzter Nutzung und für die Namenssuche speichern Desktop (nur lokaler Server) und das Terminal zusätzlich `~/.opencode-tidy/catalog.json`: Pfad, Name und letzte Nutzung jedes lokalen Projekts sowie das Datum der Kopie. Global sowie archivierte, entfernte und Workspace-Projekte fehlen darin. Desktop schreibt sie beim Start, beim Öffnen von **Projekte verwalten** und nach jedem Aus- oder Einblenden; das Terminal beim Start und mit `/manage-projects`. Sie enthält Pfade im Klartext; halte sie privat. Wie die übrigen Dateien bleibt sie bei der Deinstallation erhalten. Du kannst sie jederzeit löschen; sie wird neu angelegt.

Zum Zurücksetzen der lokalen Auswahl schließe beide Clients, sichere die Datei und ersetze den Inhalt durch `[]`. Verschiebe eine nach einem Absturz verbliebene `projects.json.lock` nur bei geschlossenen Clients.

Ist die Datei beschädigt, behält Tidy die letzte gültige Liste und warnt dich. Nutze **Tidy-Einstellungen aus Sicherung wiederherstellen** in **Projekte verwalten** oder `/recover-tidy`: Die zuletzt von Tidy gespeicherte Liste (`projects.json.bak`) wird wiederhergestellt und die beschädigte Datei als `projects.json.damaged.<id>` aufbewahrt. Auch diese Dateien enthalten Pfade. Bleibt `projects.json.lock` bestehen, versucht Tidy es kurz erneut und bittet dann, andere Clients zu schließen.

Entferne zur Deinstallation einer lokalen Kopie den Plugin-Pfad aus beiden Konfigurationen. Einstellungen und Kopien bleiben in `~/.opencode-tidy/`, die Filterung endet.

## Kompatibilität und Grenzen

Manuell geprüft: Linux (Desktop und Terminal 2.5.1), Windows (Desktop 2.5.1, Terminal 2.4.2 und 2.5.1). Für macOS sind nur automatische Tests eingerichtet. Sie simulieren die Clients, nicht die gesamte Oberfläche. Rückgängig, das Löschen von Sitzungen, die Wiederherstellung und das Installationsprogramm wurden zusätzlich unter Linux (Desktop und Terminal 2.5.1) mit einem Wegwerfprofil von Hand geprüft; unter Windows und macOS bisher nur durch simulierte Tests. Chat (0.3.0): Unter Linux (2.5.1) mit einem Wegwerfprofil wurde das Werkzeug direkt ohne Modell aufgerufen und das eigenständige Hilfsprogramm von Hand ausgeführt; Auflisten, Ausblenden und Wiederherstellen erschienen in Desktop und nach erneutem Öffnen von **Ctrl+O** im Terminal. Updates von 0.2.1 über npm und GitHub wurden mit einer lokalen Registry und einem lokalen Git-Spiegel geprüft. Für 0.3.0 wurde keine Unterhaltung mit einem Modell getestet: Das Verhalten des Agenten wurde nur in vorgegebenen Szenarien durchgespielt. Kopien, Importe und die Prüfung fehlender Ordner haben nur simulierte automatische Tests, ebenso alles Neue unter Windows und macOS. Ausblenden von Sitzungen (0.3.1): von Hand unter Linux (Desktop 2.5.1) mit einem Wegwerfprofil geprüft – Startseite, deren Suche, Sitzungssuche, Palette, Posteingang, ein offener Tab und ein sichtbares Projekt in einem ausgeblendeten Ordner. Ausblenden und Wiederherstellen wurden geprüft, während die Startseite, die Sitzungssuche oder der Posteingang angezeigt wurden, Wiederherstellen bei geöffneter Suche der Startseite sowie Aus- und Einschalten und Neuladen des Plugins bei angezeigtem Posteingang. Andere Sitzungslisten mit demselben Mechanismus wurden nicht geprüft; Windows und macOS nur mit automatisierten Tests. Massenbereinigung (0.4.0): von Hand unter Linux (OpenCode 2.5.1) mit einem Wegwerfprofil und Beispielprojekten geprüft. Das Terminal schrieb beim Start `catalog.json` (nur lokale Projekte, ohne Global, private Datei). Im Chat listete der Agent mit einem echten Modell (ein kostenloses OpenCode-Modell, über `opencode run`) die seit 3 Monaten ungenutzten Projekte auf, blendete nach Vorschau und einem Ja alles unter einem Ordner aus (ein Nachbarordner mit ähnlichem Namen wurde nicht einbezogen), brach eine mit Nein beantwortete Auswahl nach letzter Nutzung ohne Änderung ab, stellte ein Projekt per Namen wieder her und bat bei einer zwei Tage alten Kopie, Desktop zu öffnen oder `/manage-projects` auszuführen, statt zu raten. In Desktop 2.5.1 unter Linux hat der Maintainer von Hand den Filter **Anzeigen**, **Alle angezeigten auswählen (N)**, **Letztes Ausblenden rückgängig machen**, das Projektmenü (**Dieses Projekt ausblenden**, den Hinweis **Aus der Liste ausgeblendet** mit **Rückgängig**, **Dieses Projekt wieder anzeigen**) und den Wechsel der Sitzung geprüft. Ein Kontrastproblem in den Filteroptionen bei dunklem Thema wurde danach behoben; dafür gibt es nur automatische Tests. Windows und macOS: nur automatische Tests. OpenCode 2.6 (unter Linux mit einem Wegwerfprofil geprüft) lädt den Desktop-Teil von Tidy nicht mehr, und seine Plugin-API bietet keine Möglichkeit, die Projekt- oder Sitzungslisten von Desktop zu filtern; die Desktop-Funktionen brauchen daher OpenCode Desktop 2.5.1 oder älter. Das Terminal, der Chat und die lokale Kopie (vom Terminal geschrieben) funktionieren unter 2.6.

Desktop nutzt UI-Selektoren und fängt die Ordnersuche kurzzeitig ab. Bei Problemen nach einem Update oder Abbruch versuche die Wiederherstellung erneut oder nutze den lokalen Befehl. Mehrdeutige Namen können sichtbar bleiben. Das Terminal filtert eine gemeinsam genutzte Liste im Speicher. Verwende einen lokalen Server. Remote-Verbindungen und Worktrees sind nicht vollständig geprüft. Zum Ausblenden von Sitzungen nutzt Desktop eine interne Funktion. Ändert eine künftige OpenCode-Version sie, bleiben die Sitzungen einfach sichtbar. Eine Liste, die beim Start von Desktop schon angezeigt wird, kann sie bis zur nächsten Aktualisierung zeigen. Nach dem Aus- und erneuten Einschalten von Tidy kann eine Liste, die Desktop zwischendurch aktualisiert hat, ungefiltert bleiben, bis du sie erneut öffnest. Im Terminal führen `/sessions` mit allen Projekten und die Sitzungen in **Ctrl+O** sie weiterhin auf.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Projektaktivität

[Änderungsverlauf](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Mitwirkende

[![Mitwirkende](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

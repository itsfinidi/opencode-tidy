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
  <a href="https://opencode.ai"><img alt="OpenCode" src="https://img.shields.io/badge/Desktop-2.6.4%2B-46576b?style=flat-square"></a>
  <a href="CONTRIBUTING.md"><img alt="Node.js" src="https://img.shields.io/badge/dev-Node.js_24-46576b?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/actions"><img alt="CI platforms" src="https://img.shields.io/badge/CI-Linux_·_macOS_·_Windows-46576b?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/commits/main/"><img alt="Last commit" src="https://img.shields.io/github/last-commit/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/graphs/commit-activity"><img alt="Activity" src="https://img.shields.io/github/commit-activity/m/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/stargazers"><img alt="Stars" src="https://img.shields.io/github/stars/itsfinidi/opencode-tidy?style=flat-square"></a>
  <a href="https://github.com/itsfinidi/opencode-tidy/issues"><img alt="Issues" src="https://img.shields.io/github/issues/itsfinidi/opencode-tidy?style=flat-square"></a>
</p>

[English](README.md) · [Español](README.es.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Italiano](README.it.md) · [Português (PT)](README.pt.md) · [Português (BR)](README.br.md) · [简体中文](README.zh.md) · [日本語](README.ja.md) · [한국어](README.ko.md)

---

Dieses inoffizielle OpenCode-Plugin blendet lokale Projekte in der **Ctrl+O**-Auswahl des Terminals und ihre Sitzungen in der Desktop-Seitenleiste aus. Offene Tabs bleiben verfügbar. Dateien, Gespräche und Zugriffsrechte bleiben erhalten.

> **Desktop 2.6.4–2.7.0:** Ausgeblendete Projekte erscheinen weiterhin auf der Startseite und in der Projektauswahl. Um diese Listen zu filtern, ist eine Änderung an OpenCode nötig. [#72162](https://github.com/anomalyco/opencode/issues/72162)
>
> Bleibe für Desktop 2.5.1 bei Tidy 0.4.0. Tidy 0.7.0 braucht mindestens Desktop 2.6.4.

![Projekte verwalten → Ausgeblendet → sandbox](docs/screenshots/en.png)

`sandbox` → **In Liste anzeigen (1)**

## Installation · v0.7.0

### Desktop, Terminal und Chat

Wähle **einen der beiden Befehle**. Ein globaler Eintrag in `opencode.json(c)` aktiviert beide Clients und das Chat-Werkzeug des Agenten. Entferne bei einem Wechsel von einer lokalen Kopie zuerst deren Pfad aus `opencode.json(c)` und `cli.json`.

Desktop fragt nach `server-rpc`, damit Tidy die gemeinsame Liste über den lokalen OpenCode-Dienst lesen und ändern kann. Prüfe vor dem Aktivieren die Quelle. Nach Updates kann die Anfrage erneut erscheinen.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (auf diese Version festgelegt)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.7.0
```

Ersetze zum Deinstallieren `add` durch `remove` im verwendeten Befehl. Der npm-Eintrag bleibt auf der installierten Version, bis du ihn aktualisierst:

```sh
opencode plugin update opencode-tidy
```

Um einen GitHub-Eintrag auf eine neuere Version umzustellen, entferne ihn und füge das neue Tag hinzu.

**Update von 0.4.0:** Auf eine Version festgelegte Einträge werden nie aktualisiert. Prüfe deinen Eintrag mit `opencode plugin list`, entferne ihn mit dem passenden Befehl und führe dann einen der Installationsbefehle oben aus. Die lokale Liste bleibt erhalten. Projekte auf entfernten Servern, die du mit 0.4.0 ausgeblendet hast, erscheinen wieder.

```sh
opencode plugin remove opencode-tidy@0.4.0
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.4.0
```

**Nur Terminal:** Füge statt der Befehle `"opencode-tidy@0.7.0"` unter `plugins` in `~/.config/opencode/cli.json` ein. Entferne diesen Eintrag zur Deinstallation; ersetze ihn für ein Update. So kommen nur die Terminal-Befehle hinzu. Für den Chat installiere zusätzlich den eigenständigen Skill (siehe **Mit dem Agenten chatten**).

### Lokale Installation

1. Entpacke die [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.7.0.zip)-Datei in einen dauerhaften Ordner oder klone diese Version. Alle kompilierten Dateien sind enthalten. Eine Installation mit npm ist nicht nötig.

   ```sh
   git clone --branch v0.7.0 https://github.com/itsfinidi/opencode-tidy.git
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

Öffne **Einstellungen → Projekte verwalten**. Suche nach Name oder Pfad, markiere die Projekte und wähle **Aus Liste entfernen**. Mit **Letztes Ausblenden rückgängig machen** machst du den letzten Vorgang rückgängig. Öffne später **Ausgeblendet**, markiere die gewünschten Projekte und wähle **In Liste anzeigen**. Bei aktivem Fernzugriff wendet Desktop die Liste schreibgeschützt an. Um sie dort trotzdem zu ändern, führe `/tidy-remote` im Terminal aus.

Wähle bis zu 5.000 Projekte pro Vorgang aus. Bei mehr als 5.000 Einträgen aktualisiere den lokalen Katalog im Terminal mit `/manage-projects`.

### Terminal

- `/manage-projects` — Wähle ein Projekt und bestätige. Öffne nach jedem Befehl die Liste erneut mit **Ctrl+O**.
- `/restore-project` — Ersetze den voreingetragenen aktuellen Ordner durch den **absoluten Pfad** des ausgeblendeten Projekts, z. B. `/work/sandbox`. Für Global verwende `/`.
- `/undo-hide` — Holt das mit dem letzten `/manage-projects` entfernte Projekt zurück.
- `/recover-tidy` — Stellt beschädigte Einstellungen nach Rückfrage aus der Sicherung wieder her.
- `/tidy-remote` — Erlaubt nach Rückfrage Änderungen in Desktop, während der Fernzugriff von OpenCode aktiv ist, oder nimmt die Erlaubnis zurück. Die Erlaubnis gilt eine Stunde. Standardmäßig aus, gespeichert in `~/.opencode-tidy/settings.json`. Wer OpenCode aus der Ferne öffnen kann, kann dann auch die Liste der ausgeblendeten Projekte sehen und ändern. Das Werkzeug des Agenten bleibt gesperrt.

### Viele Projekte aufräumen

Öffne in Desktop **Projekte verwalten** und grenze die Liste mit **Anzeigen** ein: **Alle Projekte**, **Seit über einem Monat ungenutzt**, **Seit über 3 Monaten ungenutzt**, **Seit über 6 Monaten ungenutzt**, **Seit über 12 Monaten ungenutzt** oder **Ordner nicht gefunden**. Klicke dann auf **Alle angezeigten auswählen (N)** (Global wird nie angehakt), prüfe die Auswahl und entferne sie wie gewohnt aus der Liste. Ein einzelnes Projekt lässt sich auch über das Projektmenü einer Sitzung aus- oder einblenden: **Dieses Projekt ausblenden** oder **Dieses Projekt wieder anzeigen**. Ein Hinweis **Aus der Liste ausgeblendet** bietet **Rückgängig** an. Im Terminal nutzt du `/manage-projects`.

Bitte im Chat zum Beispiel „blende alles unter /tmp aus“ oder „blende die Projekte aus, die ich seit 3 Monaten nicht genutzt habe“. Der Agent zeigt jedes Projekt, das er ausblenden würde, samt Anzahl und die übersprungenen (schon ausgeblendet, oder Ordner nicht gefunden bzw. nicht lesbar) und wartet auf dein Ja in einer eigenen Nachricht. Global ist nie dabei. Dafür braucht er die lokale Kopie deiner Projektliste (siehe **Einstellungen und Wiederherstellung**). Fehlt sie oder ist sie alt, bittet dich der Agent, Desktop zu öffnen oder `/manage-projects` auszuführen.

### Sitzungen löschen (optional)

Nur im Terminal, standardmäßig deaktiviert. Wähle in `/manage-projects` ein lokales Projekt und dann **Auch die Sitzungen dieses Projekts endgültig löschen**. Tidy zählt alle Sitzungen genau dieses Ordners, auch archivierte und Untersitzungen, und fragt mit Ordner und Anzahl erneut nach. Gelöscht wird erst, nachdem das Projekt ausgeblendet ist. **Gelöschte Sitzungen lassen sich nicht wiederherstellen**: Rückgängig stellt nur die Sichtbarkeit wieder her. Projektdateien bleiben unberührt.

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

- **Namen:** Mit dem Plugin kennt der Agent das Projekt, in dem du chattest, und die Liste der ausgeblendeten Projekte. Der Agent sucht auch nach genauen Namen in der lokalen Kopie. Fehlt ein Name, gib den absoluten Pfad an. Passt ein Name zu mehreren Projekten, zeigt er alle an und fragt nach. Tidy liest nie deine Unterhaltungen, um Projekte zu finden. Global ist nur dabei, wenn du es nennst.
- **Bestätigung:** Ein einzelnes Projekt ändert sich sofort. Bei mehreren Projekten, fehlenden Ordnern oder einem Import zeigt der Agent zuerst jeden Pfad und die Anzahl und wartet auf dein Ja in einer eigenen Nachricht. Sagst du Nein, ändert sich nichts. Ändert sich die Liste in der Zwischenzeit oder vergehen 10 Minuten, ändert sich ebenfalls nichts und der Agent zeigt eine neue Vorschau. Nach deinem Ja lässt das Plugin zusätzlich OpenCode um Erlaubnis fragen, außer du hast eingestellt, dass alles automatisch genehmigt wird.
- **Rückgängig:** Änderungen aus dem Chat gehören nicht zu **Letztes Ausblenden rückgängig machen** oder `/undo-hide`. Bitte stattdessen um das Gegenteil: das Ausgeblendete wiederherstellen oder erneut ausblenden. Der Agent löscht nie Sitzungen oder Dateien; das optionale Löschen von Sitzungen gibt es nur in `/manage-projects`, mit eigener Bestätigung.
- **Auf dem Bildschirm:** Desktop aktualisiert sich meist in Sekunden und prüft die Liste jede Minute. Öffne im Terminal **Ctrl+O** erneut. Beide Clients brauchen das aktive Plugin auf demselben Rechner.
- **Fehlende Ordner:** Die Prüfung teilt ausgeblendete Ordner in vorhanden, fehlend, nicht zugänglich und unsicher ein (ein getrenntes Laufwerk oder eine Netzwerkfreigabe). Sie entfernt nie selbst Einträge. Auf Wunsch werden nur die fehlenden nach einer Vorschau wiederhergestellt.
- **Kopien:** Kopien landen in `~/.opencode-tidy/backups/` als `tidy-<Datum>-<Uhrzeit>.json` und werden nie überschrieben. Um eine Kopie von einem anderen Computer zu nutzen, lege sie unter ihrem ursprünglichen Namen in diesen Ordner und bitte um den Import. Ein Import fügt nur Pfade hinzu und speichert vorher deine aktuelle Liste als `tidy-snapshot-<Datum>-<Uhrzeit>.json`. Kopien von Windows funktionieren nur unter Windows, Kopien von Linux oder macOS nur auf diesen Systemen.
- **Datenschutz:** Chatnachrichten und angezeigte Pfade gehen an deinen Modellanbieter. Tidy nutzt den lokalen OpenCode-Dienst und sendet nichts an eigene externe Server.
- **Wo es funktioniert:** Das Werkzeug funktioniert nur im Hintergrunddienst von OpenCode, solange er nur auf diesem Computer lauscht (Standard), oder im eigenen Server des Terminals. Mit Fernzugriff (`opencode pair --remote`), einer anderen Lauschadresse, einem Workspace oder einem über SSH gestarteten Server lehnt es ab und ändert nichts; nutze dort `/manage-projects`. Portweiterleitungen oder Tunnel außerhalb von OpenCode kann Tidy nicht erkennen. Über sie wirken Änderungen auf dem Computer, auf dem OpenCode läuft, nicht auf deinem.

### Eigenständiger Skill

Ohne das Plugin, etwa bei einer reinen Terminal-Installation, kannst du nur den Skill hinzufügen. Er braucht Node.js 24 oder neuer. Lade [opencode-tidy-skill-0.7.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.7.0/opencode-tidy-skill-0.7.0.zip) herunter und entpacke es nach `~/.config/opencode/skills/opencode-tidy/`, sodass `SKILL.md` direkt in diesem Ordner liegt (Linux und macOS, danach Windows PowerShell):

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.7.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.7.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

Dieser Ordner wurde nur unter Linux geprüft; unter macOS und Windows ist er nicht verifiziert. Wenn du `XDG_CONFIG_HOME` gesetzt hast, nimm stattdessen `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/`. OpenCode erkennt den Skill ohne Neustart. Der Agent führt das enthaltene Hilfsprogramm `tidy.mjs` mit Node.js über sein Shell-Werkzeug aus, daher fragt OpenCode eventuell vor jedem Befehl nach. Das Hilfsprogramm ändert die Einstellungen des Computers, auf dem es läuft, und ändert in einer über SSH geöffneten Shell nichts. Ist das Plugin ebenfalls installiert, ersetzt diese Kopie den Skill des Plugins und der Agent nutzt weiterhin das Werkzeug des Plugins. Lösche für ein Update den Ordner und führe die Befehle oben mit dem neueren ZIP erneut aus. Lösche den Ordner, um den Skill zu entfernen.

## Einstellungen und Wiederherstellung

Lokale Clients desselben Kontos teilen `~/.opencode-tidy/projects.json`. Diese Datei sowie `backups/` und `previews.json` enthalten Pfade im Klartext. Halte sie privat.

Für die Namenssuche und Mehrfachauswahl speichert `~/.opencode-tidy/catalog.json` Pfade, Namen, letzte Nutzung und Kopierdatum. Global, archivierte Projekte, entfernte Projekte und Workspace-Projekte sind ausgeschlossen. Desktop aktualisiert die Datei beim Laden der Projekte, wenn die Liste beschreibbar ist, das Terminal beim Start und mit `/manage-projects`. Tidy erstellt die private Datei nach dem Löschen erneut.

Zum Zurücksetzen der lokalen Auswahl schließe beide Clients, sichere die Datei und ersetze den Inhalt durch `[]`.

Ist die Datei beschädigt, behält Tidy die letzte gültige Liste und warnt dich. Nutze **Tidy-Einstellungen aus Sicherung wiederherstellen** in **Projekte verwalten** oder `/recover-tidy`: Die zuletzt von Tidy gespeicherte Liste (`projects.json.bak`) wird wiederhergestellt und die beschädigte Datei als `projects.json.damaged.<id>` aufbewahrt. Auch diese Dateien enthalten Pfade. Bleibt nach einem Absturz `projects.json.lock` zurück, entfernt Tidy sie nach einer Minute.

Entferne zur Deinstallation einer lokalen Kopie den Plugin-Pfad aus beiden Konfigurationen. Einstellungen und Kopien bleiben in `~/.opencode-tidy/`, die Filterung endet.

## Kompatibilität und Grenzen

Mit Testprojekten unter Linux geprüft: Desktop 2.7.0 (ohne Fenster, einschließlich Berechtigungsabfrage) und Terminal 2.7.0. Die Mindestversion von Desktop ergibt sich aus dem Plugin-Vertrag 1.22. Windows und macOS: nur automatisierte Tests.

Das Filtern von Startseite und Projektauswahl wurde nur mit einer Entwicklungsversion mit `Projects.SetOwner` geprüft. Einstellungen → Projekte und der Sitzungsverlauf auf der Startseite bleiben sichtbar. Das Terminal filtert Projekte; in `/sessions` und den Sitzungstreffern von **Ctrl+O** können Gespräche weiterhin erscheinen.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Projektaktivität

[Änderungsverlauf](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Mitwirkende

[![Mitwirkende](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

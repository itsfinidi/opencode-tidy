<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>Nascondi i progetti dalla lista. Conserva file e conversazioni.</strong></p>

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

Hai finito un progetto ma vuoi mantenerne la cronologia? Questo plugin non ufficiale per OpenCode filtra la schermata iniziale, la scelta del progetto nelle nuove sessioni, Impostazioni → Progetti e il terminale locale. Le sessioni restano ricercabili. Nascondere un progetto **non limita l’accesso**.

![Gestione progetti con una cartella di esempio selezionata](docs/screenshots/en.png)

*Gestione progetti con una cartella di esempio selezionata*

## Installazione · v0.1.0

1. Estrai lo [ZIP](https://github.com/FinidiDevSp/opencode-tidy/archive/refs/tags/v0.1.0.zip) in una cartella permanente o clona questa versione. I due file compilati sono inclusi. Non serve installare dipendenze con npm.

   ```sh
   git clone --branch v0.1.0 https://github.com/FinidiDevSp/opencode-tidy.git
   ```

2. Per ogni client aggiungi a `plugins` il percorso assoluto della cartella che contiene `package.json`. Mantieni le altre voci e adatta il percorso di esempio (`~` indica la cartella personale nei percorsi di configurazione).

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

3. Salva ed esegui `/reload` se necessario. Per aggiornare, sostituisci il percorso precedente senza caricare due copie. ID del plugin: `opencode-tidy`.

## Nascondere e ripristinare

### Desktop

Apri **Impostazioni → Gestisci progetti**. Cerca per nome, percorso o server. Seleziona uno o più progetti e premi **Rimuovi dall’elenco**. Per ripristinarli, usa **Aggiungi progetto** e seleziona di nuovo la cartella originale.

### Terminal

- `/manage-projects` — Scegli un progetto e conferma. Riapri l’elenco con **Ctrl+O** dopo ogni comando.
- `/restore-project` — Sostituisci la cartella corrente già inserita con il **percorso assoluto** del progetto nascosto, ad esempio `/work/sandbox`. Per Global usa `/`.

## Preferenze e ripristino

I client locali dello stesso account condividono `~/.opencode-tidy/projects.json`. Contiene percorsi in chiaro: non pubblicarlo. Desktop conserva separatamente le scelte remote. Dopo un aggiornamento apri prima Desktop per inizializzare il file mancante dalle preferenze salvate. Se esiste già, il file ha la precedenza.

Per azzerare le scelte locali chiudi entrambi i client, fai una copia del file e sostituisci il contenuto con `[]`. Sposta un eventuale `projects.json.lock` rimasto dopo un arresto anomalo solo con entrambi i client chiusi.

Per disinstallare, rimuovi il percorso del plugin da entrambe le configurazioni. Le preferenze possono rimanere, ma il filtro si disattiva.

## Compatibilità e limiti

Verifiche manuali: Linux (Desktop e terminale 2.5.1), Windows (Desktop 2.5.1, terminale 2.4.2 e 2.5.1). Per macOS sono configurati solo test automatici, che simulano i client senza coprire tutta l’interfaccia.

Desktop usa selettori dell’interfaccia e intercetta brevemente la ricerca delle cartelle. Se il ripristino non riesce dopo un aggiornamento o un annullamento, riprova o usa il comando locale. I nomi ambigui possono restare visibili. Il terminale filtra un elenco condiviso in memoria: usa un server locale. Connessioni remote e worktree non sono stati verificati a fondo.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Attività del progetto

[Cronologia delle modifiche](CHANGELOG.md) · [Releases](https://github.com/FinidiDevSp/opencode-tidy/releases) · [Commits](https://github.com/FinidiDevSp/opencode-tidy/commits/main/) · [Pulse](https://github.com/FinidiDevSp/opencode-tidy/pulse) · [★](https://github.com/FinidiDevSp/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=FinidiDevSp/opencode-tidy&type=Date)](https://star-history.com/#FinidiDevSp/opencode-tidy&Date)

## Collaboratori

[![Collaboratori](https://contrib.rocks/image?repo=FinidiDevSp/opencode-tidy)](https://github.com/FinidiDevSp/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/FinidiDevSp/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/FinidiDevSp/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

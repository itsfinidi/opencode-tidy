<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>Nascondi i progetti dalla lista. Conserva file e conversazioni.</strong></p>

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

Questo plugin non ufficiale per OpenCode nasconde i progetti locali dal selettore **Ctrl+O** del terminale e le loro sessioni dalla barra laterale di Desktop. Le schede aperte restano disponibili. File, conversazioni e diritti di accesso rimangono invariati.

> **Desktop 2.6.4–2.7.0:** I progetti nascosti restano visibili nella Home e nel selettore dei progetti. Per filtrare questi elenchi serve una modifica a OpenCode. [#72162](https://github.com/anomalyco/opencode/issues/72162)
>
> Per Desktop 2.5.1 mantieni Tidy 0.4.0. Tidy 0.7.0 richiede almeno Desktop 2.6.4.

![Gestisci progetti → Nascosti → sandbox](docs/screenshots/en.png)

`sandbox` → **Mostra nell’elenco (1)**

## Installazione · v0.7.0

### Desktop, terminale e chat

Scegli **un solo comando**. Una voce globale in `opencode.json(c)` attiva entrambi i client e lo strumento di chat dell’agente. Se usavi una copia locale, rimuovi prima il percorso da `opencode.json(c)` e `cli.json`.

Desktop richiede `server-rpc` per leggere e modificare l’elenco condiviso tramite il servizio locale di OpenCode. Verifica l’origine del plugin prima di attivarlo. Dopo un aggiornamento può richiedere nuovamente il permesso.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (fissato a questa versione)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.7.0
```

Per disinstallare, sostituisci `add` con `remove` nel comando usato. La voce npm resta sulla versione installata finché non la aggiorni:

```sh
opencode plugin update opencode-tidy
```

Per passare una voce GitHub a una versione più recente, rimuovila e aggiungi il nuovo tag.

**Aggiornamento dalla 0.4.0:** le voci fissate a una versione non si aggiornano mai. Controlla la tua con `opencode plugin list`, rimuovila con il comando corrispondente, poi esegui uno dei comandi di installazione qui sopra. L’elenco locale viene conservato. I progetti nascosti su server remoti con la versione 0.4.0 tornano visibili.

```sh
opencode plugin remove opencode-tidy@0.4.0
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.4.0
```

**Solo terminale:** al posto dei comandi, aggiungi `"opencode-tidy@0.7.0"` a `plugins` in `~/.config/opencode/cli.json`. Rimuovi la voce per disinstallare; sostituiscila per aggiornare. Così si aggiungono solo i comandi del terminale. Per la chat, installa anche la skill autonoma (vedi **Chattare con l’agente**).

### Installazione locale

1. Estrai lo [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.7.0.zip) in una cartella permanente o clona questa versione. Tutti i file compilati sono inclusi. Non serve installare dipendenze con npm.

   ```sh
   git clone --branch v0.7.0 https://github.com/itsfinidi/opencode-tidy.git
   ```

2. In quella cartella esegui il programma di installazione (Node.js 24 o successivo). Scegli Desktop, il terminale o entrambi, controlla l’anteprima e conferma.

   ```sh
   node scripts/install.mjs
   ```

   Mantiene gli altri plugin e i commenti, non aggiunge mai una seconda copia, sostituisce una voce precedente di Tidy e salva una copia `.tidy-backup-<data>` accanto a ogni file modificato.

   **A mano, o senza Node.js:** per ogni client aggiungi a `plugins` il percorso assoluto della cartella che contiene `package.json`. Mantieni le altre voci e adatta il percorso di esempio (`~` indica la cartella personale nei percorsi di configurazione).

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

Apri **Impostazioni → Gestisci progetti**. Cerca per nome o percorso, seleziona i progetti e premi **Rimuovi dall’elenco**. Usa **Annulla l’ultimo occultamento** per annullare l’ultima operazione. Per ripristinarli in seguito, apri **Nascosti**, selezionali e premi **Mostra nell’elenco**. Con l’accesso remoto attivo Desktop applica l’elenco in sola lettura. Per poterlo comunque modificare, esegui `/tidy-remote` nel terminale.

Seleziona fino a 5000 progetti per operazione. Se il catalogo locale supera le 5000 voci, aggiornalo con `/manage-projects` nel terminale.

### Terminal

- `/manage-projects` — Scegli un progetto e conferma. Riapri l’elenco con **Ctrl+O** dopo ogni comando.
- `/restore-project` — Sostituisci la cartella corrente già inserita con il **percorso assoluto** del progetto nascosto, ad esempio `/work/sandbox`. Per Global usa `/`.
- `/undo-hide` — Ripristina il progetto rimosso con l’ultimo `/manage-projects`.
- `/recover-tidy` — Dopo una conferma, ripristina le preferenze danneggiate dal backup.
- `/tidy-remote` — Dopo una conferma, consente le modifiche da Desktop mentre l’accesso remoto di OpenCode è attivo, oppure smette di consentirle. Il permesso dura un’ora. Disattivato per impostazione predefinita e salvato in `~/.opencode-tidy/settings.json`. Chi può aprire OpenCode da remoto potrà anche vedere e modificare l’elenco dei progetti nascosti. Lo strumento dell’agente resta bloccato.

### Pulire molti progetti

In Desktop apri **Gestisci progetti** e usa **Mostra** per restringere l’elenco: **Tutti i progetti**, **Non usati da oltre un mese**, **Non usati da oltre 3 mesi**, **Non usati da oltre 6 mesi**, **Non usati da oltre 12 mesi** o **Cartella non trovata**. Poi fai clic su **Seleziona tutti i mostrati (N)** (non seleziona mai Global), controlla la selezione e rimuovila dall’elenco come al solito. Puoi anche nascondere o mostrare un solo progetto dal menu del progetto in una sessione: **Nascondi questo progetto** o **Mostra di nuovo questo progetto**. Un avviso **Nascosto dall’elenco** offre **Annulla**. Nel terminale usa `/manage-projects`.

In chat chiedi “nascondi tutto sotto /tmp” oppure “nascondi i progetti che non uso da 3 mesi”. L’agente mostra ogni progetto che nasconderebbe e il totale, più quelli che salta (già nascosti, oppure cartella non trovata o illeggibile), e attende il tuo sì in un messaggio separato. Global non è mai incluso. Gli serve la copia locale del tuo elenco di progetti (vedi **Preferenze e ripristino**). Se manca o è vecchia, l’agente ti chiede di aprire Desktop o di eseguire `/manage-projects`.

### Eliminare le sessioni (facoltativo)

Solo nel terminale, disattivato per impostazione predefinita. In `/manage-projects` seleziona un solo progetto locale e scegli **Elimina definitivamente anche le sessioni di questo progetto**. Tidy conta tutte le sessioni di quella cartella esatta, comprese quelle archiviate e le sottosessioni, e chiede di nuovo conferma mostrando la cartella e il totale. Le elimina solo dopo aver nascosto il progetto. **Le sessioni eliminate non si possono recuperare**: annullare ripristina solo la visibilità. I file del progetto non vengono mai toccati.

Tidy non elimina nulla se una sessione è in esecuzione o aperta, se una sessione appartiene a un’altra cartella o se non riesce a leggere l’elenco completo. L’opzione non è disponibile per Global, server remoti e progetti con worktree.

## Chattare con l’agente

Il plugin dà all’agente di OpenCode lo strumento `tidy_visibility` e la skill `opencode-tidy`. Qualsiasi voce di Tidy in `opencode.json(c)` li aggiunge, compresa la voce Desktop del programma di installazione locale. Chiedi con parole tue, per esempio:

- “Quali progetti sono nascosti?”
- “Nascondi questo progetto” o “Nascondi /work/sandbox”
- “Mostra di nuovo sandbox” o “Ripristina tutti i progetti nascosti”
- “Quali cartelle nascoste non esistono più?”
- “Salva una copia dei miei progetti nascosti” o “Importa tidy-20261215-103000.json”
- “Quali progetti non ho usato di recente?”
- “Nascondi tutto sotto /tmp” o “Nascondi i progetti che non uso da 3 mesi”

Cosa aspettarsi:

- **Nomi:** con il plugin, l’agente conosce il progetto in cui stai chattando e l’elenco dei nascosti. L’agente cerca i nomi esatti anche nella copia locale. Se il nome manca, indica il percorso assoluto. Se un nome corrisponde a più progetti, li mostra tutti e chiede quale. Tidy non legge mai le tue conversazioni per trovare progetti. Global è incluso solo se lo nomini.
- **Conferma:** un singolo progetto cambia subito. Per più progetti, cartelle mancanti o un’importazione, l’agente mostra prima ogni percorso e il totale, poi aspetta il tuo sì in un messaggio separato. Se rispondi di no, non cambia nulla. Se nel frattempo l’elenco cambia o passano 10 minuti, non cambia nulla nemmeno in quel caso e l’agente mostra una nuova anteprima. Dopo il tuo sì, il plugin fa chiedere il permesso anche a OpenCode, a meno che tu non l’abbia impostato per approvare tutto automaticamente.
- **Annullare:** le modifiche fatte in chat non fanno parte di **Annulla l’ultimo occultamento** né di `/undo-hide`. Chiedi invece l’opposto: ripristinare ciò che è stato nascosto o nasconderlo di nuovo. L’agente non elimina mai sessioni o file; l’eliminazione facoltativa delle sessioni esiste solo in `/manage-projects`, con una conferma apposita.
- **Sullo schermo:** Desktop di solito si aggiorna in pochi secondi e ricontrolla ogni minuto. Nel terminale riapri **Ctrl+O**. Entrambi i client richiedono il plugin attivo sullo stesso computer.
- **Cartelle mancanti:** il controllo divide le cartelle nascoste in presenti, mancanti, inaccessibili e incerte (un disco scollegato o una condivisione di rete). Non rimuove mai voci da solo. Su richiesta, vengono ripristinate solo quelle mancanti, dopo un’anteprima.
- **Copie:** le copie finiscono in `~/.opencode-tidy/backups/` come `tidy-<data>-<ora>.json` e non vengono mai sovrascritte. Per usare una copia di un altro computer, mettila in quella cartella con il suo nome originale e chiedi di importarla. Un’importazione aggiunge solo percorsi e prima salva l’elenco attuale come `tidy-snapshot-<data>-<ora>.json`. Le copie fatte su Windows funzionano solo su Windows; quelle di Linux o macOS solo su quei sistemi.
- **Privacy:** I messaggi e i percorsi mostrati in chat arrivano al fornitore del modello. Tidy usa il servizio locale di OpenCode e non invia dati a server esterni propri.
- **Dove funziona:** lo strumento funziona solo nel servizio in background di OpenCode finché ascolta solo su questo computer (impostazione predefinita) o nel server proprio del terminale. Con l’accesso remoto (`opencode pair --remote`), un altro indirizzo di ascolto, un workspace o un server avviato tramite SSH, rifiuta e non cambia nulla; usa lì `/manage-projects`. Tidy non può rilevare inoltri di porta o tunnel creati fuori da OpenCode. Attraverso di essi, le modifiche si applicano al computer che esegue OpenCode, non al tuo.

### Skill autonoma

Senza il plugin, per esempio con un’installazione solo per il terminale, puoi aggiungere solo la skill. Richiede Node.js 24 o successivo. Scarica [opencode-tidy-skill-0.7.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.7.0/opencode-tidy-skill-0.7.0.zip) ed estrailo in `~/.config/opencode/skills/opencode-tidy/`, in modo che `SKILL.md` si trovi direttamente in quella cartella (Linux e macOS, poi Windows PowerShell):

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.7.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.7.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

Questa cartella è stata verificata solo su Linux; su macOS e Windows non è stata verificata. Se imposti `XDG_CONFIG_HOME`, usa invece `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/`. OpenCode rileva la skill senza riavvio. L’agente esegue con Node.js l’helper `tidy.mjs` incluso tramite il suo strumento shell, quindi OpenCode può chiedere conferma prima di ogni comando. L’helper modifica le preferenze del computer su cui viene eseguito e non cambia nulla in una shell aperta tramite SSH. Se è installato anche il plugin, questa copia sostituisce la skill del plugin e l’agente continua a usare lo strumento del plugin. Per aggiornare, elimina la cartella, poi esegui di nuovo i comandi qui sopra con lo ZIP più recente. Per rimuovere la skill, elimina la cartella.

## Preferenze e ripristino

I client locali dello stesso account condividono `~/.opencode-tidy/projects.json`. Questo file, `backups/` e `previews.json` contengono percorsi in chiaro. Mantienili privati.

Per la ricerca per nome e la selezione multipla, `~/.opencode-tidy/catalog.json` registra percorsi, nomi, ultimo utilizzo e data della copia. Esclude Global, progetti archiviati, remoti e di workspace. Desktop aggiorna il file al caricamento dei progetti se l’elenco è modificabile; il terminale all’avvio e con `/manage-projects`. Se elimini il file privato, Tidy lo ricrea.

Per azzerare le scelte locali chiudi entrambi i client, fai una copia del file e sostituisci il contenuto con `[]`.

Se il file si danneggia, Tidy mantiene l’ultimo elenco valido e ti avvisa. Usa **Ripristina le preferenze di Tidy dal backup** in **Gestisci progetti** oppure `/recover-tidy`: ripristina l’ultimo elenco salvato da Tidy (`projects.json.bak`) e conserva il file danneggiato come `projects.json.damaged.<id>`. Anche questi file contengono percorsi. Se dopo un arresto anomalo rimane `projects.json.lock`, Tidy lo elimina dopo un minuto.

Per disinstallare una copia locale, rimuovi il percorso del plugin da entrambe le configurazioni. Preferenze e copie restano in `~/.opencode-tidy/`, ma il filtro si disattiva.

## Compatibilità e limiti

Prove con progetti temporanei su Linux: Desktop 2.7.0 (senza finestra, richiesta di autorizzazione inclusa) e terminale 2.7.0. Il contratto 1.22 determina la versione minima di Desktop. Windows e macOS: solo test automatici.

Il filtro della Home e del selettore è stato verificato solo su una versione di sviluppo con `Projects.SetOwner`. Restano visibili Impostazioni → Progetti e la cronologia della Home. Il terminale filtra i progetti; `/sessions` e i risultati delle sessioni in **Ctrl+O** possono ancora mostrare le conversazioni.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Attività del progetto

[Cronologia delle modifiche](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Collaboratori

[![Collaboratori](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

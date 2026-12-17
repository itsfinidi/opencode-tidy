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

Hai finito un progetto ma vuoi mantenerne la cronologia? Questo plugin non ufficiale per OpenCode filtra la schermata iniziale, la scelta del progetto nelle nuove sessioni, Impostazioni → Progetti e il terminale locale. In Desktop le sessioni di un progetto nascosto spariscono anche dalla schermata iniziale e dagli elenchi delle sessioni recenti, ma una ricerca digitata le trova ancora. Nascondere un progetto **non limita l’accesso**. Eliminare le sessioni di un progetto è un passaggio separato, facoltativo e disattivato per impostazione predefinita.

> **OpenCode 2.6:** Desktop 2.6 non carica più la parte Desktop di Tidy. Il terminale e l'agente continuano a funzionare. Vedi [#7](https://github.com/itsfinidi/opencode-tidy/issues/7).

![Gestione progetti: sandbox selezionato, casella per eliminare definitivamente le sessioni non selezionata](docs/screenshots/en.png)

*Con queste impostazioni, se rimuovi `sandbox` dalla lista, i file e le conversazioni restano disponibili.*

## Installazione · v0.4.0

### Desktop, terminale e chat

Scegli **un solo comando**. Una voce globale in `opencode.json(c)` attiva entrambi i client e lo strumento di chat dell’agente. Se usavi una copia locale, rimuovi prima il percorso da `opencode.json(c)` e `cli.json`.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (fissato a questa versione)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.4.0
```

Per disinstallare, sostituisci `add` con `remove` nel comando usato. La voce npm resta sulla versione installata finché non la aggiorni:

```sh
opencode plugin update opencode-tidy
```

Per passare una voce GitHub a una versione più recente, rimuovila e aggiungi il nuovo tag.

**Aggiornamento dalla 0.3.1:** le voci fissate a una versione non si aggiornano mai. Controlla la tua con `opencode plugin list`, rimuovila con il comando corrispondente, poi esegui uno dei comandi di installazione qui sopra. I tuoi progetti nascosti restano.

```sh
opencode plugin remove opencode-tidy@0.3.1
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.3.1
```

**Solo terminale:** al posto dei comandi, aggiungi `"opencode-tidy@0.4.0"` a `plugins` in `~/.config/opencode/cli.json`. Rimuovi la voce per disinstallare; sostituiscila per aggiornare. Così si aggiungono solo i comandi del terminale. Per la chat, installa anche la skill autonoma (vedi **Chattare con l’agente**).

### Installazione locale

1. Estrai lo [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.4.0.zip) in una cartella permanente o clona questa versione. Tutti i file compilati sono inclusi. Non serve installare dipendenze con npm.

   ```sh
   git clone --branch v0.4.0 https://github.com/itsfinidi/opencode-tidy.git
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

Apri **Impostazioni → Gestisci progetti**. Cerca per nome, percorso o server. Seleziona uno o più progetti e premi **Rimuovi dall’elenco**. Per ripristinarli, usa **Aggiungi progetto** e seleziona di nuovo la cartella originale. **Annulla l’ultimo occultamento** ripristina i progetti rimossi per ultimi. Anche le sessioni dei progetti nascosti spariscono dalla schermata iniziale, dalla ricerca della schermata iniziale, dalla posta in arrivo (Inbox) e dalle sessioni recenti della ricerca sessioni e della tavolozza dei comandi, e tornano quando ripristini il progetto. Le sessioni aperte in una scheda restano nell’elenco. Una ricerca digitata nella ricerca sessioni o nella tavolozza può ancora trovarle: nascondere non è eliminare.

### Terminal

- `/manage-projects` — Scegli un progetto e conferma. Riapri l’elenco con **Ctrl+O** dopo ogni comando.
- `/restore-project` — Sostituisci la cartella corrente già inserita con il **percorso assoluto** del progetto nascosto, ad esempio `/work/sandbox`. Per Global usa `/`.
- `/undo-hide` — Ripristina il progetto rimosso con l’ultimo `/manage-projects`.
- `/recover-tidy` — Dopo una conferma, ripristina le preferenze danneggiate dal backup.

### Pulire molti progetti

In Desktop apri **Gestisci progetti** e usa **Mostra** per restringere l’elenco: **Tutti i progetti**, **Non usati da oltre un mese**, **Non usati da oltre 3 mesi**, **Non usati da oltre 6 mesi**, **Non usati da oltre 12 mesi** o **Cartella non trovata**. Poi fai clic su **Seleziona tutti i mostrati (N)** (non seleziona mai Global), controlla la selezione e rimuovila dall’elenco come al solito. Puoi anche nascondere o mostrare un solo progetto dal menu del progetto in una sessione: **Nascondi questo progetto** o **Mostra di nuovo questo progetto**. Un avviso **Nascosto dall’elenco** offre **Annulla**. Nel terminale usa `/manage-projects`.

In chat chiedi “nascondi tutto sotto /tmp” oppure “nascondi i progetti che non uso da 3 mesi”. L’agente mostra ogni progetto che nasconderebbe e il totale, più quelli che salta (già nascosti, oppure cartella non trovata o illeggibile), e attende il tuo sì in un messaggio separato. Global non è mai incluso. Gli serve la copia locale del tuo elenco di progetti (vedi **Preferenze e ripristino**). Se manca o è vecchia, l’agente ti chiede di aprire Desktop o di eseguire `/manage-projects`.

### Eliminare le sessioni (facoltativo)

Disattivato per impostazione predefinita. Quando rimuovi **un solo progetto locale**, seleziona **Elimina definitivamente anche le sessioni di questo progetto** in Desktop oppure scegli questa opzione dopo aver selezionato il progetto in `/manage-projects`. Tidy conta tutte le sessioni di quella cartella esatta, comprese quelle archiviate e le sottosessioni, e chiede di nuovo conferma mostrando la cartella e il totale. Le elimina solo dopo aver nascosto il progetto. **Le sessioni eliminate non si possono recuperare**: annullare ripristina solo la visibilità. I file del progetto non vengono mai toccati.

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

- **Nomi:** con il plugin, l’agente conosce il progetto in cui stai chattando e l’elenco dei nascosti. Per qualsiasi altro progetto, indica il percorso assoluto. Se un nome corrisponde a più progetti, li mostra tutti e chiede quale. Tidy non legge mai le tue conversazioni per trovare progetti. Global è incluso solo se lo nomini.
- **Conferma:** un singolo progetto cambia subito. Per più progetti, cartelle mancanti o un’importazione, l’agente mostra prima ogni percorso e il totale, poi aspetta il tuo sì in un messaggio separato. Se rispondi di no, non cambia nulla. Se nel frattempo l’elenco cambia o passano 10 minuti, non cambia nulla nemmeno in quel caso e l’agente mostra una nuova anteprima.
- **Annullare:** le modifiche fatte in chat non fanno parte di **Annulla l’ultimo occultamento** né di `/undo-hide`. Chiedi invece l’opposto: ripristinare ciò che è stato nascosto o nasconderlo di nuovo. L’agente non elimina mai sessioni o file; l’eliminazione facoltativa delle sessioni esiste solo in **Gestisci progetti** o `/manage-projects`, con una conferma apposita.
- **Sullo schermo:** Desktop si aggiorna in pochi secondi. Nel terminale, riapri **Ctrl+O**. Entrambi richiedono il plugin attivo sullo stesso computer.
- **Cartelle mancanti:** il controllo divide le cartelle nascoste in presenti, mancanti, inaccessibili e incerte (un disco scollegato o una condivisione di rete). Non rimuove mai voci da solo. Su richiesta, vengono ripristinate solo quelle mancanti, dopo un’anteprima.
- **Copie:** le copie finiscono in `~/.opencode-tidy/backups/` come `tidy-<data>-<ora>.json` e non vengono mai sovrascritte. Per usare una copia di un altro computer, mettila in quella cartella con il suo nome originale e chiedi di importarla. Un’importazione aggiunge solo percorsi e prima salva l’elenco attuale come `tidy-snapshot-<data>-<ora>.json`. Le copie fatte su Windows funzionano solo su Windows; quelle di Linux o macOS solo su quei sistemi.
- **Privacy:** ciò che scrivi in chat e i percorsi mostrati dall’agente arrivano al tuo fornitore del modello, come il resto della conversazione. Tidy di per sé non effettua richieste di rete.
- **Dove funziona:** lo strumento funziona solo nel servizio in background di OpenCode finché ascolta solo su questo computer (impostazione predefinita) o nel server proprio del terminale. Con l’accesso remoto (`opencode pair --remote`), un altro indirizzo di ascolto, un workspace o un server avviato tramite SSH, rifiuta e non cambia nulla; usa lì **Gestisci progetti** o `/manage-projects`. Tidy non può rilevare inoltri di porta o tunnel creati fuori da OpenCode. Attraverso di essi, le modifiche si applicano al computer che esegue OpenCode, non al tuo.

### Skill autonoma

Senza il plugin, per esempio con un’installazione solo per il terminale, puoi aggiungere solo la skill. Richiede Node.js 24 o successivo. Scarica [opencode-tidy-skill-0.4.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.4.0/opencode-tidy-skill-0.4.0.zip) ed estrailo in `~/.config/opencode/skills/opencode-tidy/`, in modo che `SKILL.md` si trovi direttamente in quella cartella (Linux e macOS, poi Windows PowerShell):

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.4.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.4.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

Questa cartella è stata verificata solo su Linux; su macOS e Windows non è stata verificata. Se imposti `XDG_CONFIG_HOME`, usa invece `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/`. OpenCode rileva la skill senza riavvio. L’agente esegue con Node.js l’helper `tidy.mjs` incluso tramite il suo strumento shell, quindi OpenCode può chiedere conferma prima di ogni comando. L’helper modifica le preferenze del computer su cui viene eseguito e non cambia nulla in una shell aperta tramite SSH. Se è installato anche il plugin, questa copia sostituisce la skill del plugin e l’agente continua a usare lo strumento del plugin. Per aggiornare, elimina la cartella, poi esegui di nuovo i comandi qui sopra con lo ZIP più recente. Per rimuovere la skill, elimina la cartella.

## Preferenze e ripristino

I client locali dello stesso account condividono `~/.opencode-tidy/projects.json`. Contiene percorsi in chiaro: non pubblicarlo. Anche le copie create dalla chat in `backups/` e le conferme in sospeso in `previews.json` contengono percorsi. Desktop conserva separatamente le scelte remote. Dopo un aggiornamento apri prima Desktop per inizializzare il file mancante dalle preferenze salvate. Se esiste già, il file ha la precedenza.

Per le selezioni dell’agente per cartella o ultimo utilizzo e per la ricerca per nome, Desktop (solo con server locale) e il terminale salvano anche `~/.opencode-tidy/catalog.json`: percorso, nome e ultimo utilizzo di ogni progetto locale, più la data della copia. Global e i progetti archiviati, remoti o di workspace non sono inclusi. Desktop lo scrive all’avvio, all’apertura di **Gestisci progetti** e dopo ogni nascondi o ripristino; il terminale all’avvio e con `/manage-projects`. Contiene percorsi in chiaro; tienilo privato. Come gli altri file, resta dopo la disinstallazione. Puoi eliminarlo in qualsiasi momento; viene ricreato.

Per azzerare le scelte locali chiudi entrambi i client, fai una copia del file e sostituisci il contenuto con `[]`. Sposta un eventuale `projects.json.lock` rimasto dopo un arresto anomalo solo con entrambi i client chiusi.

Se il file si danneggia, Tidy mantiene l’ultimo elenco valido e ti avvisa. Usa **Ripristina le preferenze di Tidy dal backup** in **Gestisci progetti** oppure `/recover-tidy`: ripristina l’ultimo elenco salvato da Tidy (`projects.json.bak`) e conserva il file danneggiato come `projects.json.damaged.<id>`. Anche questi file contengono percorsi. Se `projects.json.lock` rimane, Tidy riprova per poco e poi ti chiede di chiudere gli altri client.

Per disinstallare una copia locale, rimuovi il percorso del plugin da entrambe le configurazioni. Preferenze e copie restano in `~/.opencode-tidy/`, ma il filtro si disattiva.

## Compatibilità e limiti

Verifiche manuali: Linux (Desktop e terminale 2.5.1), Windows (Desktop 2.5.1, terminale 2.4.2 e 2.5.1). Per macOS sono configurati solo test automatici, che simulano i client senza coprire tutta l’interfaccia. Annullamento, eliminazione delle sessioni, ripristino e programma di installazione sono stati verificati anche a mano su Linux (Desktop e terminale 2.5.1) con un profilo usa e getta; su Windows e macOS per ora solo con test simulati. Chat (0.3.0): su Linux (2.5.1), con un profilo usa e getta, lo strumento è stato chiamato direttamente, senza modello, e l’helper autonomo è stato eseguito a mano; elencare, nascondere e ripristinare si sono riflessi in Desktop e, dopo aver riaperto **Ctrl+O**, nel terminale. Gli aggiornamenti dalla 0.2.1 tramite npm e GitHub sono stati verificati con un registro e un mirror Git locali. Per la 0.3.0 non è stata testata nessuna conversazione con un modello: il comportamento dell’agente è stato solo provato in scenari predefiniti. Copie, importazioni e controllo delle cartelle mancanti hanno solo test automatici simulati, come tutte le novità su Windows e macOS. Sessioni nascoste (0.3.1): verificato a mano su Linux (Desktop 2.5.1) con un profilo usa e getta nella schermata iniziale, nella sua ricerca, nella ricerca sessioni, nella tavolozza, nella posta in arrivo, in una scheda aperta e con un progetto visibile dentro una cartella nascosta. Occultamento e ripristino sono stati verificati con la schermata iniziale, la ricerca sessioni o la posta in arrivo a schermo, il ripristino con la ricerca della schermata iniziale aperta, e la disattivazione, la riattivazione e il ricaricamento del plugin con la posta in arrivo a schermo. Gli altri elenchi di sessioni che usano lo stesso meccanismo non sono stati provati; Windows e macOS solo con test automatici. Pulizia in blocco (0.4.0): verificata a mano su Linux (OpenCode 2.5.1) con un profilo usa e getta e progetti di esempio. Il terminale ha scritto `catalog.json` all’avvio (solo progetti locali, senza Global, file privato). In chat, con un modello reale (un modello gratuito di OpenCode, tramite `opencode run`), l’agente ha elencato i progetti non usati da 3 mesi, nascosto tutto ciò che stava sotto una cartella dopo un’anteprima e un sì (una cartella affine dal nome simile non è stata inclusa), annullato senza cambiare nulla una selezione per ultimo utilizzo a cui si è risposto no, ripristinato un progetto per nome e, con una copia vecchia di due giorni, chiesto di aprire Desktop o di eseguire `/manage-projects` invece di tirare a indovinare. In Desktop 2.5.1 su Linux il maintainer ha verificato a mano il filtro **Mostra**, **Seleziona tutti i mostrati (N)**, **Annulla l’ultimo occultamento**, il menu del progetto (**Nascondi questo progetto**, l’avviso **Nascosto dall’elenco** con **Annulla**, **Mostra di nuovo questo progetto**) e il cambio di sessione. Un problema di contrasto nelle opzioni del filtro con tema scuro è stato corretto dopo; la correzione ha solo test automatici. Windows e macOS: solo test automatici. OpenCode 2.6 (verificato su Linux con un profilo usa e getta) non carica più la parte Desktop di Tidy e la sua API per plugin non permette di filtrare gli elenchi di progetti o sessioni di Desktop; le funzioni Desktop richiedono quindi OpenCode Desktop 2.5.1 o precedente. Il terminale, la chat e la copia locale (scritta dal terminale) funzionano su 2.6.

Desktop usa selettori dell’interfaccia e intercetta brevemente la ricerca delle cartelle. Se il ripristino non riesce dopo un aggiornamento o un annullamento, riprova o usa il comando locale. I nomi ambigui possono restare visibili. Il terminale filtra un elenco condiviso in memoria: usa un server locale. Connessioni remote e worktree non sono stati verificati a fondo. Per nascondere le sessioni, Desktop si basa su una funzione interna; se una futura versione di OpenCode la cambia, le sessioni restano semplicemente in elenco. Un elenco già a schermo all’avvio di Desktop può mostrarle finché non si aggiorna. Dopo aver disattivato e riattivato Tidy, un elenco che Desktop ha aggiornato nel frattempo può restare non filtrato finché non lo riapri. Nel terminale, `/sessions` con tutti i progetti e le sessioni di **Ctrl+O** le mostrano ancora.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Attività del progetto

[Cronologia delle modifiche](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Collaboratori

[![Collaboratori](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

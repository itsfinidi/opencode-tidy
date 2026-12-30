<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>Masquez des projets sans perdre vos fichiers ni vos conversations.</strong></p>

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

Ce plugin non officiel d’OpenCode masque les projets locaux dans le sélecteur **Ctrl+O** du terminal et leurs sessions dans la barre latérale de Desktop. Les onglets ouverts restent disponibles. Le masquage conserve les fichiers et les conversations sans limiter l’accès.

> **Desktop 2.6.4–2.7.0:** Les projets masqués restent visibles sur l’accueil et dans le sélecteur de projets. Leur filtrage nécessite une modification d’OpenCode. [#72162](https://github.com/anomalyco/opencode/issues/72162)
>
> Avec Desktop 2.5.1, gardez Tidy 0.4.0. Tidy 0.7.0 nécessite Desktop 2.6.4 ou plus récent.

![Gérer les projets → Masqués → sandbox](docs/screenshots/en.png)

`sandbox` → **Afficher dans la liste (1)**

## Installation · v0.7.0

### Desktop, terminal et chat

Choisissez **une seule commande**. Une entrée globale dans `opencode.json(c)` active les deux clients et l’outil de chat de l’agent. Si vous utilisiez une copie locale, retirez d’abord son chemin de `opencode.json(c)` et de `cli.json`.

Desktop demande l’autorisation `server-rpc` pour lire et modifier la liste partagée via le service local d’OpenCode. Vérifiez la provenance du plugin avant de l’activer. Une mise à jour peut nécessiter une nouvelle autorisation.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (figé sur cette version)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.7.0
```

Pour désinstaller, remplacez `add` par `remove` dans la commande utilisée. L’entrée npm reste sur la version installée jusqu’à ce que vous la mettiez à jour :

```sh
opencode plugin update opencode-tidy
```

Pour passer une entrée GitHub à une version plus récente, retirez-la puis ajoutez la nouvelle étiquette.

**Mise à jour depuis 0.4.0 :** les entrées figées sur une version ne sont jamais mises à jour. Vérifiez la vôtre avec `opencode plugin list`, retirez-la avec la commande correspondante, puis lancez l’une des commandes d’installation ci-dessus. La liste locale est conservée. Les projets masqués sur des serveurs distants avec la version 0.4.0 réapparaissent.

```sh
opencode plugin remove opencode-tidy@0.4.0
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.4.0
```

**Terminal uniquement :** au lieu de ces commandes, ajoutez `"opencode-tidy@0.7.0"` à `plugins` dans `~/.config/opencode/cli.json`. Retirez cette entrée pour désinstaller ; remplacez-la pour mettre à jour. Seules les commandes du terminal sont alors ajoutées. Pour le chat, installez aussi la skill autonome (voir **Discuter avec l’agent**).

### Installation locale

1. Décompressez le [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.7.0.zip) dans un dossier permanent ou clonez cette version. Tous les fichiers compilés sont inclus. Aucune installation avec npm n’est nécessaire.

   ```sh
   git clone --branch v0.7.0 https://github.com/itsfinidi/opencode-tidy.git
   ```

2. Dans ce dossier, lancez l’installateur (Node.js 24 ou plus récent). Choisissez Desktop, le terminal ou les deux, vérifiez l’aperçu et confirmez.

   ```sh
   node scripts/install.mjs
   ```

   Il conserve vos autres extensions et commentaires, n’ajoute jamais de seconde copie, remplace une ancienne entrée de Tidy et enregistre une copie `.tidy-backup-<date>` à côté de chaque fichier modifié.

   **À la main, ou sans Node.js :** pour chaque client, ajoutez à `plugins` le chemin absolu du dossier contenant `package.json`. Gardez les autres entrées. Adaptez le chemin de l’exemple (`~` désigne votre dossier personnel dans les chemins de configuration).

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

3. Enregistrez puis lancez `/reload` si nécessaire. Pour mettre à jour, remplacez l’ancien chemin sans charger deux copies. Identifiant : `opencode-tidy`.

## Masquer et rétablir

### Desktop

Ouvrez **Paramètres → Gérer les projets**. Cherchez par nom ou chemin, cochez les projets et cliquez sur **Retirer de la liste**. Utilisez **Annuler le dernier masquage** pour revenir sur la dernière opération. Pour restaurer un projet plus tard, ouvrez **Masqués**, cochez-le et cliquez sur **Afficher dans la liste**. Si l’accès distant est activé, Desktop applique la liste en lecture seule. Pour pouvoir tout de même la modifier, lancez `/tidy-remote` dans le terminal.

Sélectionnez jusqu’à 5 000 projets par opération. Si le catalogue local dépasse 5 000 entrées, actualisez-le avec `/manage-projects` dans le terminal.

### Terminal

- `/manage-projects` — Choisissez un projet et confirmez. Rouvrez **Ctrl+O** après chaque commande pour vérifier la liste.
- `/restore-project` — Remplacez le dossier actuel prérempli par le **chemin absolu** du projet masqué, par exemple `/work/sandbox`. Pour Global, utilisez `/`.
- `/undo-hide` — Rétablit le projet retiré par le dernier `/manage-projects`.
- `/recover-tidy` — Après confirmation, restaure les préférences endommagées depuis leur sauvegarde.
- `/tidy-remote` — Après confirmation, autorise les changements depuis Desktop pendant que l’accès distant d’OpenCode est activé, ou cesse de les autoriser. L’autorisation dure une heure. Désactivé par défaut et enregistré dans `~/.opencode-tidy/settings.json`. Toute personne pouvant ouvrir OpenCode à distance pourra alors aussi voir et modifier la liste des projets masqués. L’outil de l’agent reste bloqué.

### Nettoyer de nombreux projets

Dans Desktop, ouvrez **Gérer les projets** et utilisez **Afficher** pour réduire la liste : **Tous les projets**, **Inutilisés depuis plus d’un mois**, **Inutilisés depuis plus de 3 mois**, **Inutilisés depuis plus de 6 mois**, **Inutilisés depuis plus de 12 mois** ou **Dossier introuvable**. Cliquez ensuite sur **Sélectionner les affichés (N)** (Global n’est jamais coché), vérifiez la sélection et retirez-la de la liste comme d’habitude. Vous pouvez aussi masquer ou afficher un seul projet depuis le menu du projet dans une session : **Masquer ce projet** ou **Afficher de nouveau ce projet**. Un message **Retiré de la liste** propose **Annuler**. Dans le terminal, utilisez `/manage-projects`.

Dans le chat, demandez « masque tout ce qui est sous /tmp » ou « masque les projets que je n’ai pas utilisés depuis 3 mois ». L’agent montre chaque projet qu’il masquerait et leur nombre, ainsi que ceux qu’il ignore (déjà masqués, ou dossier introuvable ou illisible), puis attend votre oui dans un message distinct. Global n’est jamais inclus. Il lui faut la copie locale de votre liste de projets (voir **Préférences et récupération**). Si elle manque ou est ancienne, l’agent vous demande d’ouvrir Desktop ou de lancer `/manage-projects`.

### Supprimer les sessions (facultatif)

Uniquement dans le terminal, désactivé par défaut. Dans `/manage-projects`, sélectionnez un seul projet local et choisissez **Supprimer aussi définitivement les sessions de ce projet**. Tidy compte toutes les sessions de ce dossier exact, archivées et sous-sessions comprises, puis redemande confirmation en affichant le dossier et le total. Il ne les supprime qu’après avoir masqué le projet. **Les sessions supprimées sont irrécupérables** : annuler ne rétablit que la visibilité. Les fichiers du projet ne sont jamais modifiés.

Tidy ne supprime rien si une session est en cours ou ouverte, si une session appartient à un autre dossier ou s’il ne peut pas lire la liste complète. L’option n’est pas disponible pour Global, les serveurs distants et les projets avec worktrees.

## Discuter avec l’agent

Le plugin donne à l’agent d’OpenCode l’outil `tidy_visibility` et la skill `opencode-tidy`. Toute entrée Tidy dans `opencode.json(c)` les ajoute, y compris l’entrée Desktop de l’installateur local. Demandez avec vos propres mots, par exemple :

- « Quels projets sont masqués ? »
- « Masque ce projet » ou « Masque /work/sandbox »
- « Réaffiche sandbox » ou « Restaure tous les projets masqués »
- « Quels dossiers masqués n’existent plus ? »
- « Enregistre une copie de mes projets masqués » ou « Importe tidy-20261215-103000.json »
- « Quels projets n’ai-je pas utilisés récemment ? »
- « Masque tout ce qui est sous /tmp » ou « Masque les projets que je n’ai pas utilisés depuis 3 mois »

À quoi s’attendre :

- **Noms :** avec le plugin, l’agent connaît le projet dans lequel vous discutez et la liste des projets masqués. L’agent cherche aussi les noms exacts dans la copie locale. Si le nom manque, indiquez le chemin absolu. Si un nom correspond à plusieurs projets, il les affiche tous et vous demande lequel. Tidy ne lit jamais vos conversations pour trouver des projets. Global n’est inclus que si vous le nommez.
- **Confirmation :** un seul projet change immédiatement. Pour plusieurs projets, des dossiers manquants ou une importation, l’agent affiche d’abord chaque chemin et le total, puis attend votre accord dans un message séparé. Si vous refusez, rien ne change. Si la liste change entre-temps ou si 10 minutes passent, rien ne change non plus et l’agent affiche un nouvel aperçu. Après votre accord, le plugin fait aussi demander l’autorisation par OpenCode, sauf si vous l’avez réglé pour tout approuver automatiquement.
- **Annuler :** les changements faits dans le chat ne font pas partie de **Annuler le dernier masquage** ni de `/undo-hide`. Demandez plutôt l’inverse : restaurer ce qui a été masqué, ou le masquer à nouveau. L’agent ne supprime jamais de sessions ni de fichiers ; la suppression facultative des sessions n’existe que dans `/manage-projects`, avec sa propre confirmation.
- **À l’écran :** Desktop se met généralement à jour en quelques secondes et revérifie la liste chaque minute. Dans le terminal, rouvrez **Ctrl+O**. Le plugin doit être actif sur le même ordinateur dans les deux clients.
- **Dossiers manquants :** la vérification classe les dossiers masqués en présents, manquants, inaccessibles et incertains (un disque déconnecté ou un partage réseau). Elle ne retire jamais d’entrée d’elle-même. Sur demande, seuls les manquants sont restaurés, après un aperçu.
- **Copies :** les copies sont enregistrées dans `~/.opencode-tidy/backups/` sous la forme `tidy-<date>-<heure>.json` et ne sont jamais écrasées. Pour utiliser une copie venant d’un autre ordinateur, placez-la dans ce dossier sous son nom d’origine et demandez de l’importer. Une importation ne fait qu’ajouter des chemins et enregistre d’abord votre liste actuelle sous `tidy-snapshot-<date>-<heure>.json`. Les copies faites sous Windows ne fonctionnent que sous Windows ; celles de Linux ou macOS, uniquement sur ces systèmes.
- **Confidentialité :** Les messages et les chemins affichés sont envoyés au fournisseur du modèle. Tidy utilise le service local d’OpenCode et n’envoie rien à un serveur externe qui lui serait propre.
- **Où cela fonctionne :** l’outil ne fonctionne que dans le service d’arrière-plan d’OpenCode tant qu’il n’écoute que sur cet ordinateur (par défaut), ou dans le serveur propre du terminal. Avec l’accès distant (`opencode pair --remote`), une autre adresse d’écoute, un workspace ou un serveur lancé via SSH, il refuse et ne change rien ; utilisez alors `/manage-projects` sur place. Tidy ne peut pas détecter les redirections de ports ni les tunnels créés en dehors d’OpenCode. Par leur biais, les changements s’appliquent à l’ordinateur qui exécute OpenCode, pas au vôtre.

### Skill autonome

Sans le plugin, par exemple avec une installation pour le terminal uniquement, vous pouvez ajouter la skill seule. Elle nécessite Node.js 24 ou plus récent. Téléchargez [opencode-tidy-skill-0.7.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.7.0/opencode-tidy-skill-0.7.0.zip) et extrayez-le dans `~/.config/opencode/skills/opencode-tidy/`, de sorte que `SKILL.md` se trouve directement dans ce dossier (Linux et macOS, puis Windows PowerShell) :

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.7.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.7.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

Ce dossier n’a été vérifié que sous Linux ; sous macOS et Windows, il ne l’a pas été. Si vous définissez `XDG_CONFIG_HOME`, utilisez plutôt `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/`. OpenCode prend en compte la skill sans redémarrage. L’agent exécute avec Node.js l’assistant `tidy.mjs` fourni via son outil shell ; OpenCode peut donc demander votre accord avant chaque commande. L’assistant modifie les préférences de l’ordinateur sur lequel il s’exécute et ne change rien dans un shell ouvert via SSH. Si le plugin est aussi installé, cette copie remplace la skill du plugin et l’agent utilise toujours l’outil du plugin. Pour mettre à jour, supprimez le dossier, puis relancez les commandes ci-dessus avec le ZIP plus récent. Pour retirer la skill, supprimez le dossier.

## Préférences et récupération

Les clients locaux du même compte partagent `~/.opencode-tidy/projects.json`. Ce fichier, `backups/` et `previews.json` contiennent des chemins en clair. Gardez-les privés.

Pour la recherche par nom et la sélection groupée, `~/.opencode-tidy/catalog.json` conserve les chemins, les noms, la dernière utilisation et la date de la copie. Global et les projets archivés, distants ou de workspace sont exclus. Desktop actualise ce fichier au chargement des projets si la liste est modifiable, le terminal au démarrage et avec `/manage-projects`. Tidy recrée ce fichier privé si vous le supprimez.

Pour réinitialiser la liste locale, fermez les deux clients, sauvegardez le fichier puis remplacez son contenu par `[]`.

Si le fichier est endommagé, Tidy garde la dernière liste valide et vous prévient. Utilisez **Restaurer les préférences Tidy depuis la sauvegarde** dans **Gérer les projets** ou `/recover-tidy` : la dernière liste enregistrée par Tidy (`projects.json.bak`) est restaurée et le fichier endommagé est conservé sous `projects.json.damaged.<id>`. Ces fichiers contiennent aussi des chemins. Si un arrêt brutal laisse `projects.json.lock`, Tidy le supprime au bout d’une minute.

Pour désinstaller une copie locale, retirez son chemin des deux configurations. Les préférences et les copies restent dans `~/.opencode-tidy/`, mais le filtrage cesse.

## Compatibilité et limites

Tests sur Linux avec des projets temporaires : Desktop 2.7.0 (sans fenêtre, autorisation incluse) et terminal 2.7.0. Le contrat 1.22 définit la version minimale de Desktop. Windows et macOS : tests automatisés uniquement.

Le filtrage de l’accueil et du sélecteur a été vérifié uniquement sur une version de développement avec `Projects.SetOwner`. Paramètres → Projets et l’historique de l’accueil restent visibles. Le terminal filtre les projets ; `/sessions` et les résultats des sessions de **Ctrl+O** peuvent toujours afficher les conversations.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Activité du projet

[Journal des modifications](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Contributeurs

[![Contributeurs](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

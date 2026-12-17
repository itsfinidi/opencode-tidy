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

Projet terminé, historique à garder ? Cette extension non officielle d’OpenCode filtre l’accueil, le sélecteur de projet des nouvelles sessions, Paramètres → Projets et le terminal local. Dans Desktop, les sessions d’un projet masqué quittent aussi l’accueil et les listes de sessions récentes, mais une recherche saisie les retrouve toujours. Masquer un projet **ne limite pas l’accès**. Supprimer les sessions d’un projet est une étape distincte, facultative et désactivée par défaut.

> **OpenCode 2.6 :** Desktop 2.6 ne charge plus la partie Desktop de Tidy. Le terminal et l'agent continuent de fonctionner. Voir [#7](https://github.com/itsfinidi/opencode-tidy/issues/7).

![Gestionnaire : sandbox sélectionné, case de suppression définitive des sessions décochée](docs/screenshots/en.png)

*Avec ces réglages, retirer `sandbox` de la liste conserve ses fichiers et ses conversations.*

## Installation · v0.4.0

### Desktop, terminal et chat

Choisissez **une seule commande**. Une entrée globale dans `opencode.json(c)` active les deux clients et l’outil de chat de l’agent. Si vous utilisiez une copie locale, retirez d’abord son chemin de `opencode.json(c)` et de `cli.json`.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (figé sur cette version)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.4.0
```

Pour désinstaller, remplacez `add` par `remove` dans la commande utilisée. L’entrée npm reste sur la version installée jusqu’à ce que vous la mettiez à jour :

```sh
opencode plugin update opencode-tidy
```

Pour passer une entrée GitHub à une version plus récente, retirez-la puis ajoutez la nouvelle étiquette.

**Mise à jour depuis 0.3.1 :** les entrées figées sur une version ne sont jamais mises à jour. Vérifiez la vôtre avec `opencode plugin list`, retirez-la avec la commande correspondante, puis lancez l’une des commandes d’installation ci-dessus. Vos projets masqués sont conservés.

```sh
opencode plugin remove opencode-tidy@0.3.1
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.3.1
```

**Terminal uniquement :** au lieu de ces commandes, ajoutez `"opencode-tidy@0.4.0"` à `plugins` dans `~/.config/opencode/cli.json`. Retirez cette entrée pour désinstaller ; remplacez-la pour mettre à jour. Seules les commandes du terminal sont alors ajoutées. Pour le chat, installez aussi la skill autonome (voir **Discuter avec l’agent**).

### Installation locale

1. Décompressez le [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.4.0.zip) dans un dossier permanent ou clonez cette version. Tous les fichiers compilés sont inclus. Aucune installation avec npm n’est nécessaire.

   ```sh
   git clone --branch v0.4.0 https://github.com/itsfinidi/opencode-tidy.git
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

Ouvrez **Paramètres → Gérer les projets**. Cherchez par nom, chemin ou serveur. Cochez un ou plusieurs projets puis cliquez sur **Retirer de la liste**. Pour rétablir un projet, choisissez **Ajouter un projet** et sélectionnez le dossier d’origine. **Annuler le dernier masquage** rétablit les projets retirés en dernier. Les sessions des projets masqués disparaissent aussi de l’accueil, de la recherche de l’accueil, de la boîte de réception (Inbox) et des sessions récentes de la recherche de sessions et de la palette de commandes, puis reviennent quand vous rétablissez le projet. Les sessions ouvertes dans un onglet restent listées. Une recherche saisie dans la recherche de sessions ou la palette peut encore les trouver : masquer n’est pas supprimer.

### Terminal

- `/manage-projects` — Choisissez un projet et confirmez. Rouvrez **Ctrl+O** après chaque commande pour vérifier la liste.
- `/restore-project` — Remplacez le dossier actuel prérempli par le **chemin absolu** du projet masqué, par exemple `/work/sandbox`. Pour Global, utilisez `/`.
- `/undo-hide` — Rétablit le projet retiré par le dernier `/manage-projects`.
- `/recover-tidy` — Après confirmation, restaure les préférences endommagées depuis leur sauvegarde.

### Nettoyer de nombreux projets

Dans Desktop, ouvrez **Gérer les projets** et utilisez **Afficher** pour réduire la liste : **Tous les projets**, **Inutilisés depuis plus d’un mois**, **Inutilisés depuis plus de 3 mois**, **Inutilisés depuis plus de 6 mois**, **Inutilisés depuis plus de 12 mois** ou **Dossier introuvable**. Cliquez ensuite sur **Sélectionner les affichés (N)** (Global n’est jamais coché), vérifiez la sélection et retirez-la de la liste comme d’habitude. Vous pouvez aussi masquer ou afficher un seul projet depuis le menu du projet dans une session : **Masquer ce projet** ou **Afficher de nouveau ce projet**. Un message **Retiré de la liste** propose **Annuler**. Dans le terminal, utilisez `/manage-projects`.

Dans le chat, demandez « masque tout ce qui est sous /tmp » ou « masque les projets que je n’ai pas utilisés depuis 3 mois ». L’agent montre chaque projet qu’il masquerait et leur nombre, ainsi que ceux qu’il ignore (déjà masqués, ou dossier introuvable ou illisible), puis attend votre oui dans un message distinct. Global n’est jamais inclus. Il lui faut la copie locale de votre liste de projets (voir **Préférences et récupération**). Si elle manque ou est ancienne, l’agent vous demande d’ouvrir Desktop ou de lancer `/manage-projects`.

### Supprimer les sessions (facultatif)

Désactivé par défaut. Pour **un seul projet local**, cochez **Supprimer aussi définitivement les sessions de ce projet** dans Desktop ou choisissez cette option après avoir sélectionné le projet dans `/manage-projects`. Tidy compte toutes les sessions de ce dossier exact, archivées et sous-sessions comprises, puis redemande confirmation en affichant le dossier et le total. Il ne les supprime qu’après avoir masqué le projet. **Les sessions supprimées sont irrécupérables** : annuler ne rétablit que la visibilité. Les fichiers du projet ne sont jamais modifiés.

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

- **Noms :** avec le plugin, l’agent connaît le projet dans lequel vous discutez et la liste des projets masqués. Pour tout autre projet, indiquez son chemin absolu. Si un nom correspond à plusieurs projets, il les affiche tous et vous demande lequel. Tidy ne lit jamais vos conversations pour trouver des projets. Global n’est inclus que si vous le nommez.
- **Confirmation :** un seul projet change immédiatement. Pour plusieurs projets, des dossiers manquants ou une importation, l’agent affiche d’abord chaque chemin et le total, puis attend votre accord dans un message séparé. Si vous refusez, rien ne change. Si la liste change entre-temps ou si 10 minutes passent, rien ne change non plus et l’agent affiche un nouvel aperçu.
- **Annuler :** les changements faits dans le chat ne font pas partie de **Annuler le dernier masquage** ni de `/undo-hide`. Demandez plutôt l’inverse : restaurer ce qui a été masqué, ou le masquer à nouveau. L’agent ne supprime jamais de sessions ni de fichiers ; la suppression facultative des sessions n’existe que dans **Gérer les projets** ou `/manage-projects`, avec sa propre confirmation.
- **À l’écran :** Desktop se met à jour en quelques secondes. Dans le terminal, rouvrez **Ctrl+O**. Les deux ont besoin du plugin actif sur le même ordinateur.
- **Dossiers manquants :** la vérification classe les dossiers masqués en présents, manquants, inaccessibles et incertains (un disque déconnecté ou un partage réseau). Elle ne retire jamais d’entrée d’elle-même. Sur demande, seuls les manquants sont restaurés, après un aperçu.
- **Copies :** les copies sont enregistrées dans `~/.opencode-tidy/backups/` sous la forme `tidy-<date>-<heure>.json` et ne sont jamais écrasées. Pour utiliser une copie venant d’un autre ordinateur, placez-la dans ce dossier sous son nom d’origine et demandez de l’importer. Une importation ne fait qu’ajouter des chemins et enregistre d’abord votre liste actuelle sous `tidy-snapshot-<date>-<heure>.json`. Les copies faites sous Windows ne fonctionnent que sous Windows ; celles de Linux ou macOS, uniquement sur ces systèmes.
- **Confidentialité :** ce que vous écrivez dans le chat et les chemins affichés par l’agent sont envoyés à votre fournisseur de modèle, comme le reste de la conversation. Tidy lui-même n’effectue aucune requête réseau.
- **Où cela fonctionne :** l’outil ne fonctionne que dans le service d’arrière-plan d’OpenCode tant qu’il n’écoute que sur cet ordinateur (par défaut), ou dans le serveur propre du terminal. Avec l’accès distant (`opencode pair --remote`), une autre adresse d’écoute, un workspace ou un serveur lancé via SSH, il refuse et ne change rien ; utilisez alors **Gérer les projets** ou `/manage-projects` sur place. Tidy ne peut pas détecter les redirections de ports ni les tunnels créés en dehors d’OpenCode. Par leur biais, les changements s’appliquent à l’ordinateur qui exécute OpenCode, pas au vôtre.

### Skill autonome

Sans le plugin, par exemple avec une installation pour le terminal uniquement, vous pouvez ajouter la skill seule. Elle nécessite Node.js 24 ou plus récent. Téléchargez [opencode-tidy-skill-0.4.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.4.0/opencode-tidy-skill-0.4.0.zip) et extrayez-le dans `~/.config/opencode/skills/opencode-tidy/`, de sorte que `SKILL.md` se trouve directement dans ce dossier (Linux et macOS, puis Windows PowerShell) :

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.4.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.4.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

Ce dossier n’a été vérifié que sous Linux ; sous macOS et Windows, il ne l’a pas été. Si vous définissez `XDG_CONFIG_HOME`, utilisez plutôt `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/`. OpenCode prend en compte la skill sans redémarrage. L’agent exécute avec Node.js l’assistant `tidy.mjs` fourni via son outil shell ; OpenCode peut donc demander votre accord avant chaque commande. L’assistant modifie les préférences de l’ordinateur sur lequel il s’exécute et ne change rien dans un shell ouvert via SSH. Si le plugin est aussi installé, cette copie remplace la skill du plugin et l’agent utilise toujours l’outil du plugin. Pour mettre à jour, supprimez le dossier, puis relancez les commandes ci-dessus avec le ZIP plus récent. Pour retirer la skill, supprimez le dossier.

## Préférences et récupération

Les clients locaux du même compte partagent `~/.opencode-tidy/projects.json`. Les chemins y sont en clair : gardez ce fichier privé. Les copies faites depuis le chat dans `backups/` et les confirmations en attente dans `previews.json` contiennent aussi des chemins. Desktop conserve les choix distants séparément. Après une mise à jour, ouvrez d’abord Desktop pour initialiser le fichier manquant à partir des préférences enregistrées. Un fichier existant est prioritaire.

Pour les sélections de l’agent par dossier ou dernière utilisation et la recherche par nom, Desktop (serveur local uniquement) et le terminal enregistrent aussi `~/.opencode-tidy/catalog.json` : le chemin, le nom et la dernière utilisation de chaque projet local, plus la date de la copie. Les projets Global, archivés, distants et de workspace n’y figurent pas. Desktop l’écrit au démarrage, à l’ouverture de **Gérer les projets** et après chaque masquage ou restauration ; le terminal, au démarrage et avec `/manage-projects`. Il contient des chemins en clair ; gardez-le privé. Comme les autres fichiers, il reste après la désinstallation. Vous pouvez le supprimer à tout moment ; il est recréé.

Pour réinitialiser la liste locale, fermez les deux clients, sauvegardez le fichier puis remplacez son contenu par `[]`. Ne déplacez un verrou `projects.json.lock` résiduel qu’une fois les deux clients fermés.

Si le fichier est endommagé, Tidy garde la dernière liste valide et vous prévient. Utilisez **Restaurer les préférences Tidy depuis la sauvegarde** dans **Gérer les projets** ou `/recover-tidy` : la dernière liste enregistrée par Tidy (`projects.json.bak`) est restaurée et le fichier endommagé est conservé sous `projects.json.damaged.<id>`. Ces fichiers contiennent aussi des chemins. Si `projects.json.lock` subsiste, Tidy réessaie brièvement puis vous demande de fermer les autres clients.

Pour désinstaller une copie locale, retirez son chemin des deux configurations. Les préférences et les copies restent dans `~/.opencode-tidy/`, mais le filtrage cesse.

## Compatibilité et limites

Vérifications manuelles : Linux (Desktop et terminal 2.5.1), Windows (Desktop 2.5.1, terminal 2.4.2 et 2.5.1). macOS : uniquement des tests automatisés configurés. Ils simulent les clients sans tester toute l’interface. L’annulation, la suppression des sessions, la récupération et l’installateur ont aussi été vérifiés à la main sous Linux (Desktop et terminal 2.5.1) avec un profil jetable ; sous Windows et macOS, uniquement par des tests simulés pour l’instant. Chat (0.3.0) : sous Linux (2.5.1), avec un profil jetable, l’outil a été appelé directement, sans modèle, et l’assistant autonome lancé à la main ; lister, masquer et restaurer se sont reflétés dans Desktop et, après réouverture de **Ctrl+O**, dans le terminal. Les mises à jour depuis 0.2.1 via npm et GitHub ont été vérifiées avec un registre et un miroir Git locaux. Pour la 0.3.0, aucune conversation avec un modèle n’a été testée : le comportement de l’agent n’a été répété que dans des scénarios scriptés. Les copies, les imports et la vérification des dossiers manquants n’ont que des tests automatisés simulés, comme toutes les nouveautés sous Windows et macOS. Masquage des sessions (0.3.1) : vérifié à la main sous Linux (Desktop 2.5.1) avec un profil jetable dans l’accueil, sa recherche, la recherche de sessions, la palette, la boîte de réception, un onglet ouvert et un projet visible dans un dossier masqué. Le masquage et le rétablissement ont été vérifiés avec l’accueil, la recherche de sessions ou la boîte de réception affichés, le rétablissement avec la recherche de l’accueil ouverte, ainsi que la désactivation, la réactivation et le rechargement du plugin avec la boîte de réception affichée. Les autres listes de sessions qui passent par le même mécanisme n’ont pas été testées ; Windows et macOS : tests automatisés uniquement. Nettoyage en masse (0.4.0) : vérifié à la main sous Linux (OpenCode 2.5.1) avec un profil jetable et des projets d’exemple. Le terminal a écrit `catalog.json` au démarrage (projets locaux uniquement, sans Global, fichier privé). Dans le chat, avec un vrai modèle (un modèle gratuit d’OpenCode, via `opencode run`), l’agent a listé les projets inutilisés depuis 3 mois, masqué tout ce qui se trouvait sous un dossier après un aperçu et un oui (un dossier voisin au nom proche n’a pas été inclus), annulé sans rien changer une sélection par dernière utilisation à laquelle on a répondu non, restauré un projet par son nom et, face à une copie vieille de deux jours, demandé d’ouvrir Desktop ou de lancer `/manage-projects` au lieu de deviner. Dans Desktop 2.5.1 sous Linux, le responsable du projet a vérifié à la main le filtre **Afficher**, **Sélectionner les affichés (N)**, **Annuler le dernier masquage**, le menu du projet (**Masquer ce projet**, le message **Retiré de la liste** avec son **Annuler**, **Afficher de nouveau ce projet**) et le changement de session. Un problème de contraste dans les options du filtre avec un thème sombre a été corrigé ensuite ; ce correctif n’a que des tests automatiques. Windows et macOS : tests automatiques uniquement. OpenCode 2.6 (vérifié sous Linux avec un profil jetable) ne charge plus la partie Desktop de Tidy et son API de plugins ne permet pas de filtrer les listes de projets ou de sessions de Desktop ; les fonctions Desktop exigent donc OpenCode Desktop 2.5.1 ou antérieur. Le terminal, le chat et la copie locale (écrite par le terminal) fonctionnent sous 2.6.

Desktop dépend de sélecteurs d’interface et intercepte brièvement la recherche de dossier. Après une mise à jour ou une annulation, réessayez la restauration ou utilisez la commande locale. Les noms ambigus peuvent rester visibles. Le terminal filtre une liste partagée en mémoire : utilisez un serveur local. Connexions distantes et worktrees restent à vérifier intégralement. Pour masquer les sessions, Desktop s’appuie sur une fonction interne ; si une future version d’OpenCode la modifie, les sessions restent simplement listées. Une liste déjà affichée au démarrage de Desktop peut les montrer jusqu’à son actualisation. Après avoir désactivé puis réactivé Tidy, une liste que Desktop a actualisée entre-temps peut rester non filtrée jusqu’à ce que vous la rouvriez. Dans le terminal, `/sessions` avec tous les projets et les sessions de **Ctrl+O** les listent toujours.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Activité du projet

[Journal des modifications](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Contributeurs

[![Contributeurs](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

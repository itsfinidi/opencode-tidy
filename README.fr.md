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

Projet terminé, historique à garder ? Cette extension non officielle d’OpenCode filtre l’accueil, le sélecteur de projet des nouvelles sessions, Paramètres → Projets et le terminal local. Les sessions restent consultables. Masquer un projet **ne limite pas l’accès**. Supprimer les sessions d’un projet est une étape distincte, facultative et désactivée par défaut.

![Gestionnaire : sandbox sélectionné, case de suppression définitive des sessions décochée](docs/screenshots/en.png)

*Avec ces réglages, retirer `sandbox` de la liste conserve ses fichiers et ses conversations.*

## Installation · v0.2.1

### Desktop et terminal

Choisissez **une seule commande**. OpenCode active les deux clients avec une entrée globale dans `opencode.json(c)`. Si vous utilisiez une copie locale, retirez d’abord son chemin de `opencode.json(c)` et de `cli.json`.

**GitHub**
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.2.1
```

**[npm](https://www.npmjs.com/package/opencode-tidy/v/0.2.1)** (dès sa publication dans le registre)
```sh
opencode plugin add opencode-tidy@0.2.1
```

Pour désinstaller, remplacez `add` par `remove` dans la commande utilisée. Pour mettre à jour, retirez l’ancienne entrée et installez la nouvelle version.

**Terminal uniquement :** au lieu de ces commandes, ajoutez `"opencode-tidy@0.2.1"` à `plugins` dans `~/.config/opencode/cli.json`. Retirez cette entrée pour désinstaller.

### Installation locale

1. Décompressez le [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.2.1.zip) dans un dossier permanent ou clonez cette version. Les deux fichiers compilés sont inclus. Aucune installation avec npm n’est nécessaire.

   ```sh
   git clone --branch v0.2.1 https://github.com/itsfinidi/opencode-tidy.git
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

Ouvrez **Paramètres → Gérer les projets**. Cherchez par nom, chemin ou serveur. Cochez un ou plusieurs projets puis cliquez sur **Retirer de la liste**. Pour rétablir un projet, choisissez **Ajouter un projet** et sélectionnez le dossier d’origine. **Annuler le dernier masquage** rétablit les projets retirés en dernier.

### Terminal

- `/manage-projects` — Choisissez un projet et confirmez. Rouvrez **Ctrl+O** après chaque commande pour vérifier la liste.
- `/restore-project` — Remplacez le dossier actuel prérempli par le **chemin absolu** du projet masqué, par exemple `/work/sandbox`. Pour Global, utilisez `/`.
- `/undo-hide` — Rétablit le projet retiré par le dernier `/manage-projects`.
- `/recover-tidy` — Après confirmation, restaure les préférences endommagées depuis leur sauvegarde.

### Supprimer les sessions (facultatif)

Désactivé par défaut. Pour **un seul projet local**, cochez **Supprimer aussi définitivement les sessions de ce projet** dans Desktop ou choisissez cette option après avoir sélectionné le projet dans `/manage-projects`. Tidy compte toutes les sessions de ce dossier exact, archivées et sous-sessions comprises, puis redemande confirmation en affichant le dossier et le total. Il ne les supprime qu’après avoir masqué le projet. **Les sessions supprimées sont irrécupérables** : annuler ne rétablit que la visibilité. Les fichiers du projet ne sont jamais modifiés.

Tidy ne supprime rien si une session est en cours ou ouverte, si une session appartient à un autre dossier ou s’il ne peut pas lire la liste complète. L’option n’est pas disponible pour Global, les serveurs distants et les projets avec worktrees.

## Préférences et récupération

Les clients locaux du même compte partagent `~/.opencode-tidy/projects.json`. Les chemins y sont en clair : gardez ce fichier privé. Desktop conserve les choix distants séparément. Après une mise à jour, ouvrez d’abord Desktop pour initialiser le fichier manquant à partir des préférences enregistrées. Un fichier existant est prioritaire.

Pour réinitialiser la liste locale, fermez les deux clients, sauvegardez le fichier puis remplacez son contenu par `[]`. Ne déplacez un verrou `projects.json.lock` résiduel qu’une fois les deux clients fermés.

Si le fichier est endommagé, Tidy garde la dernière liste valide et vous prévient. Utilisez **Restaurer les préférences Tidy depuis la sauvegarde** dans **Gérer les projets** ou `/recover-tidy` : la dernière liste enregistrée par Tidy (`projects.json.bak`) est restaurée et le fichier endommagé est conservé sous `projects.json.damaged.<id>`. Ces fichiers contiennent aussi des chemins. Si `projects.json.lock` subsiste, Tidy réessaie brièvement puis vous demande de fermer les autres clients.

Pour désinstaller une copie locale, retirez son chemin des deux configurations. Les préférences peuvent subsister, mais le filtrage cesse.

## Compatibilité et limites

Vérifications manuelles : Linux (Desktop et terminal 2.5.1), Windows (Desktop 2.5.1, terminal 2.4.2 et 2.5.1). macOS : uniquement des tests automatisés configurés. Ils simulent les clients sans tester toute l’interface. L’annulation, la suppression des sessions, la récupération et l’installateur ont aussi été vérifiés à la main sous Linux (Desktop et terminal 2.5.1) avec un profil jetable ; sous Windows et macOS, uniquement par des tests simulés pour l’instant.

Desktop dépend de sélecteurs d’interface et intercepte brièvement la recherche de dossier. Après une mise à jour ou une annulation, réessayez la restauration ou utilisez la commande locale. Les noms ambigus peuvent rester visibles. Le terminal filtre une liste partagée en mémoire : utilisez un serveur local. Connexions distantes et worktrees restent à vérifier intégralement.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Activité du projet

[Journal des modifications](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Contributeurs

[![Contributeurs](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

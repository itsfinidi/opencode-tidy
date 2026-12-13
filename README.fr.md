<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>Masquez des projets sans perdre vos fichiers ni vos conversations.</strong></p>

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

Projet terminé, historique à garder ? Cette extension non officielle d’OpenCode filtre l’accueil, le sélecteur de projet des nouvelles sessions, Paramètres → Projets et le terminal local. Les sessions restent consultables. Masquer un projet **ne limite pas l’accès**.

![Gestionnaire avec un dossier fictif sélectionné](docs/screenshots/en.png)

*Gestionnaire avec un dossier fictif sélectionné*

## Installation · v0.1.0

1. Décompressez le [ZIP](https://github.com/FinidiDevSp/opencode-tidy/archive/refs/tags/v0.1.0.zip) dans un dossier permanent ou clonez cette version. Les deux fichiers compilés sont inclus. Aucune installation avec npm n’est nécessaire.

   ```sh
   git clone --branch v0.1.0 https://github.com/FinidiDevSp/opencode-tidy.git
   ```

2. Pour chaque client, ajoutez à `plugins` le chemin absolu du dossier contenant `package.json`. Gardez les autres entrées. Adaptez le chemin de l’exemple (`~` désigne votre dossier personnel dans les chemins de configuration).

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

Ouvrez **Paramètres → Gérer les projets**. Cherchez par nom, chemin ou serveur. Cochez un ou plusieurs projets puis cliquez sur **Retirer de la liste**. Pour rétablir un projet, choisissez **Ajouter un projet** et sélectionnez le dossier d’origine.

### Terminal

- `/manage-projects` — Choisissez un projet et confirmez. Rouvrez **Ctrl+O** après chaque commande pour vérifier la liste.
- `/restore-project` — Remplacez le dossier actuel prérempli par le **chemin absolu** du projet masqué, par exemple `/work/sandbox`. Pour Global, utilisez `/`.

## Préférences et récupération

Les clients locaux du même compte partagent `~/.opencode-tidy/projects.json`. Les chemins y sont en clair : gardez ce fichier privé. Desktop conserve les choix distants séparément. Après une mise à jour, ouvrez d’abord Desktop pour initialiser le fichier manquant à partir des préférences enregistrées. Un fichier existant est prioritaire.

Pour réinitialiser la liste locale, fermez les deux clients, sauvegardez le fichier puis remplacez son contenu par `[]`. Ne déplacez un verrou `projects.json.lock` résiduel qu’une fois les deux clients fermés.

Pour désinstaller l’extension, retirez son chemin des deux configurations. Les préférences peuvent subsister, mais le filtrage cesse.

## Compatibilité et limites

Vérifications manuelles : Linux (Desktop et terminal 2.5.1), Windows (Desktop 2.5.1, terminal 2.4.2 et 2.5.1). macOS : uniquement des tests automatisés configurés. Ils simulent les clients sans tester toute l’interface.

Desktop dépend de sélecteurs d’interface et intercepte brièvement la recherche de dossier. Après une mise à jour ou une annulation, réessayez la restauration ou utilisez la commande locale. Les noms ambigus peuvent rester visibles. Le terminal filtre une liste partagée en mémoire : utilisez un serveur local. Connexions distantes et worktrees restent à vérifier intégralement.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Activité du projet

[Journal des modifications](CHANGELOG.md) · [Releases](https://github.com/FinidiDevSp/opencode-tidy/releases) · [Commits](https://github.com/FinidiDevSp/opencode-tidy/commits/main/) · [Pulse](https://github.com/FinidiDevSp/opencode-tidy/pulse) · [★](https://github.com/FinidiDevSp/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=FinidiDevSp/opencode-tidy&type=Date)](https://star-history.com/#FinidiDevSp/opencode-tidy&Date)

## Contributeurs

[![Contributeurs](https://contrib.rocks/image?repo=FinidiDevSp/opencode-tidy)](https://github.com/FinidiDevSp/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/FinidiDevSp/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/FinidiDevSp/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

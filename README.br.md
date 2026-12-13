<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>Oculte projetos da lista sem perder arquivos nem conversas.</strong></p>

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

Terminou um projeto, mas quer guardar o histórico? Este plugin não oficial do OpenCode filtra a tela inicial, o seletor de projetos de novas sessões, Configurações → Projetos e o terminal local. Você ainda pode pesquisar sessões. Ocultar **não restringe o acesso**.

![Gerenciador com uma pasta de exemplo selecionada](docs/screenshots/en.png)

*Gerenciador com uma pasta de exemplo selecionada*

## Instalação · v0.1.0

1. Extraia o [ZIP](https://github.com/FinidiDevSp/opencode-tidy/archive/refs/tags/v0.1.0.zip) em uma pasta permanente ou clone esta versão. Os dois arquivos compilados estão incluídos. Não é preciso instalar dependências com npm.

   ```sh
   git clone --branch v0.1.0 https://github.com/FinidiDevSp/opencode-tidy.git
   ```

2. Em cada cliente, adicione a `plugins` o caminho absoluto da pasta que contém `package.json`. Mantenha as outras entradas e ajuste o exemplo (`~` representa a pasta pessoal nos caminhos de configuração).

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

3. Salve e execute `/reload` se necessário. Para atualizar, substitua o caminho anterior em vez de carregar duas cópias. ID do plugin: `opencode-tidy`.

## Ocultar e restaurar

### Desktop

Abra **Configurações → Gerenciar projetos**. Busque por nome, caminho ou servidor. Marque um ou mais projetos e clique em **Remover da lista**. Para restaurar, escolha **Adicionar projeto** e selecione a pasta original novamente.

### Terminal

- `/manage-projects` — Escolha um projeto e confirme. Reabra a lista com **Ctrl+O** após cada comando.
- `/restore-project` — Substitua a pasta atual já preenchida pelo **caminho absoluto** do projeto oculto, por exemplo `/work/sandbox`. Para Global, use `/`.

## Preferências e recuperação

Os clientes locais da mesma conta compartilham `~/.opencode-tidy/projects.json`. Ele contém caminhos em texto simples; não o publique. O Desktop salva as escolhas remotas separadamente. Ao atualizar, abra o Desktop primeiro para criar o arquivo a partir das preferências salvas. Se o arquivo já existir, ele terá prioridade.

Para redefinir as escolhas locais, feche os dois clientes, faça uma cópia do arquivo e substitua seu conteúdo por `[]`. Se sobrar um `projects.json.lock` após uma falha, mova-o somente com os dois clientes fechados.

Para desinstalar, remova o caminho do plugin das duas configurações. As preferências podem permanecer, mas o filtro é desativado.

## Compatibilidade e limitações

Testes manuais: Linux (Desktop e terminal 2.5.1), Windows (Desktop 2.5.1, terminal 2.4.2 e 2.5.1). Para macOS, apenas testes automáticos estão configurados. Eles simulam os clientes sem cobrir toda a interface.

O Desktop depende de seletores da interface e intercepta temporariamente a busca de pastas. Se a restauração falhar após uma atualização ou cancelamento, tente novamente ou use o comando local. Nomes ambíguos podem continuar visíveis. O terminal filtra uma lista compartilhada em memória; use um servidor local. Conexões remotas e worktrees não foram totalmente verificados.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Atividade do projeto

[Histórico de alterações](CHANGELOG.md) · [Releases](https://github.com/FinidiDevSp/opencode-tidy/releases) · [Commits](https://github.com/FinidiDevSp/opencode-tidy/commits/main/) · [Pulse](https://github.com/FinidiDevSp/opencode-tidy/pulse) · [★](https://github.com/FinidiDevSp/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=FinidiDevSp/opencode-tidy&type=Date)](https://star-history.com/#FinidiDevSp/opencode-tidy&Date)

## Colaboradores

[![Colaboradores](https://contrib.rocks/image?repo=FinidiDevSp/opencode-tidy)](https://github.com/FinidiDevSp/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/FinidiDevSp/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/FinidiDevSp/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

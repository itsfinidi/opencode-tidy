<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>Oculte projetos da lista sem perder arquivos nem conversas.</strong></p>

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

Terminou um projeto, mas quer guardar o histórico? Este plugin não oficial do OpenCode filtra a tela inicial, o seletor de projetos de novas sessões, Configurações → Projetos e o terminal local. Você ainda pode pesquisar sessões. Ocultar **não restringe o acesso**. Excluir as sessões de um projeto é uma etapa separada, opcional e desativada por padrão.

![Gerenciador com sandbox selecionado e a opção de excluir permanentemente as sessões desmarcada](docs/screenshots/en.png)

*Com essa seleção, remover `sandbox` da lista mantém os arquivos e as conversas.*

## Instalação · v0.2.1

### Desktop e terminal

Escolha **um único comando**. O OpenCode ativa os dois clientes com uma entrada global em `opencode.json(c)`. Se você usava uma cópia local, remova primeiro o caminho de `opencode.json(c)` e `cli.json`.

**GitHub**
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.2.1
```

**[npm](https://www.npmjs.com/package/opencode-tidy/v/0.2.1)** (quando disponível no registro)
```sh
opencode plugin add opencode-tidy@0.2.1
```

Para desinstalar, troque `add` por `remove` no comando usado. Para atualizar, remova a entrada anterior e instale a nova versão.

**Somente terminal:** em vez de executar os comandos, adicione `"opencode-tidy@0.2.1"` a `plugins` em `~/.config/opencode/cli.json`. Remova essa entrada para desinstalar.

### Instalação local

1. Extraia o [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.2.1.zip) em uma pasta permanente ou clone esta versão. Os dois arquivos compilados estão incluídos. Não é preciso instalar dependências com npm.

   ```sh
   git clone --branch v0.2.1 https://github.com/itsfinidi/opencode-tidy.git
   ```

2. Nessa pasta, execute o instalador (Node.js 24 ou mais recente). Escolha o Desktop, o terminal ou ambos, revise a prévia e confirme.

   ```sh
   node scripts/install.mjs
   ```

   Ele mantém os outros plugins e comentários, nunca adiciona uma segunda cópia, substitui uma entrada anterior do Tidy e salva uma cópia `.tidy-backup-<data>` ao lado de cada arquivo alterado.

   **Manualmente, ou sem Node.js:** em cada cliente, adicione a `plugins` o caminho absoluto da pasta que contém `package.json`. Mantenha as outras entradas e ajuste o exemplo (`~` representa a pasta pessoal nos caminhos de configuração).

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

Abra **Configurações → Gerenciar projetos**. Busque por nome, caminho ou servidor. Marque um ou mais projetos e clique em **Remover da lista**. Para restaurar, escolha **Adicionar projeto** e selecione a pasta original novamente. **Desfazer a última ocultação** traz de volta os projetos removidos da última vez.

### Terminal

- `/manage-projects` — Escolha um projeto e confirme. Reabra a lista com **Ctrl+O** após cada comando.
- `/restore-project` — Substitua a pasta atual já preenchida pelo **caminho absoluto** do projeto oculto, por exemplo `/work/sandbox`. Para Global, use `/`.
- `/undo-hide` — Traz de volta o projeto removido com o último `/manage-projects`.
- `/recover-tidy` — Após confirmação, restaura as preferências danificadas a partir do backup.

### Excluir sessões (opcional)

Desativado por padrão. Ao remover **um único projeto local**, marque **Excluir também, de forma permanente, as sessões deste projeto** no Desktop ou escolha essa opção depois de selecionar o projeto em `/manage-projects`. O Tidy conta todas as sessões dessa pasta exata, incluindo as arquivadas e as subsessões, e pede confirmação de novo mostrando a pasta e o total. Ele só as exclui depois de ocultar o projeto. **Sessões excluídas não podem ser recuperadas**: desfazer só restaura a visibilidade. Os arquivos do projeto nunca são alterados.

O Tidy não exclui nada se uma sessão estiver em execução ou aberta, se alguma pertencer a outra pasta ou se não conseguir ler a lista completa. A opção não está disponível para Global, servidores remotos nem projetos com worktrees.

## Preferências e recuperação

Os clientes locais da mesma conta compartilham `~/.opencode-tidy/projects.json`. Ele contém caminhos em texto simples; não o publique. O Desktop salva as escolhas remotas separadamente. Ao atualizar, abra o Desktop primeiro para criar o arquivo a partir das preferências salvas. Se o arquivo já existir, ele terá prioridade.

Para redefinir as escolhas locais, feche os dois clientes, faça uma cópia do arquivo e substitua seu conteúdo por `[]`. Se sobrar um `projects.json.lock` após uma falha, mova-o somente com os dois clientes fechados.

Se o arquivo for danificado, o Tidy mantém a última lista válida e avisa você. Use **Restaurar preferências do Tidy a partir do backup** em **Gerenciar projetos** ou `/recover-tidy`: restaura a última lista salva pelo Tidy (`projects.json.bak`) e guarda o arquivo danificado como `projects.json.damaged.<id>`. Esses arquivos também contêm caminhos. Se `projects.json.lock` persistir, o Tidy tenta de novo por pouco tempo e depois pede para fechar os outros clientes.

Para desinstalar uma cópia local, remova o caminho do plugin das duas configurações. As preferências podem permanecer, mas o filtro é desativado.

## Compatibilidade e limitações

Testes manuais: Linux (Desktop e terminal 2.5.1), Windows (Desktop 2.5.1, terminal 2.4.2 e 2.5.1). Para macOS, apenas testes automáticos estão configurados. Eles simulam os clientes sem cobrir toda a interface. Desfazer, a exclusão de sessões, a recuperação e o instalador também foram verificados manualmente no Linux (Desktop e terminal 2.5.1) com um perfil descartável; no Windows e no macOS, por enquanto só com testes simulados.

O Desktop depende de seletores da interface e intercepta temporariamente a busca de pastas. Se a restauração falhar após uma atualização ou cancelamento, tente novamente ou use o comando local. Nomes ambíguos podem continuar visíveis. O terminal filtra uma lista compartilhada em memória; use um servidor local. Conexões remotas e worktrees não foram totalmente verificados.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Atividade do projeto

[Histórico de alterações](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Colaboradores

[![Colaboradores](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

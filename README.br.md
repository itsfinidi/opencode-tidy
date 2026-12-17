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

Terminou um projeto, mas quer guardar o histórico? Este plugin não oficial do OpenCode filtra a tela inicial, o seletor de projetos de novas sessões, Configurações → Projetos e o terminal local. No Desktop, as sessões de um projeto oculto também saem da tela inicial e das listas de sessões recentes, mas uma busca digitada ainda as encontra. Ocultar **não restringe o acesso**. Excluir as sessões de um projeto é uma etapa separada, opcional e desativada por padrão.

> **OpenCode 2.6:** O Desktop 2.6 não carrega mais a parte Desktop do Tidy. O terminal e o agente continuam funcionando. Veja [#7](https://github.com/itsfinidi/opencode-tidy/issues/7).

![Gerenciador com sandbox selecionado e a opção de excluir permanentemente as sessões desmarcada](docs/screenshots/en.png)

*Com essa seleção, remover `sandbox` da lista mantém os arquivos e as conversas.*

## Instalação · v0.4.0

### Desktop, terminal e chat

Escolha **um único comando**. Uma entrada global em `opencode.json(c)` ativa os dois clientes e a ferramenta de chat do agente. Se você usava uma cópia local, remova primeiro o caminho de `opencode.json(c)` e `cli.json`.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (fixado nesta versão)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.4.0
```

Para desinstalar, troque `add` por `remove` no comando usado. A entrada do npm continua na versão que instalou até você atualizá-la:

```sh
opencode plugin update opencode-tidy
```

Para mudar uma entrada do GitHub para uma versão mais nova, remova-a e adicione a nova tag.

**Atualizar a partir da 0.3.1:** entradas fixadas em uma versão nunca são atualizadas. Confira a sua com `opencode plugin list`, remova-a com o comando correspondente e execute um dos comandos de instalação acima. Seus projetos ocultos são mantidos.

```sh
opencode plugin remove opencode-tidy@0.3.1
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.3.1
```

**Somente terminal:** em vez de executar os comandos, adicione `"opencode-tidy@0.4.0"` a `plugins` em `~/.config/opencode/cli.json`. Remova essa entrada para desinstalar; substitua-a para atualizar. Assim, só os comandos do terminal são adicionados. Para usar o chat, instale também a skill independente (veja **Conversar com o agente**).

### Instalação local

1. Extraia o [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.4.0.zip) em uma pasta permanente ou clone esta versão. Todos os arquivos compilados estão incluídos. Não é preciso instalar dependências com npm.

   ```sh
   git clone --branch v0.4.0 https://github.com/itsfinidi/opencode-tidy.git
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

Abra **Configurações → Gerenciar projetos**. Busque por nome, caminho ou servidor. Marque um ou mais projetos e clique em **Remover da lista**. Para restaurar, escolha **Adicionar projeto** e selecione a pasta original novamente. **Desfazer a última ocultação** traz de volta os projetos removidos da última vez. As sessões dos projetos ocultos também somem da tela inicial, da busca da tela inicial, da caixa de entrada (Inbox) e das sessões recentes da busca de sessões e da paleta de comandos, e voltam quando você restaura o projeto. Sessões abertas em uma aba continuam na lista. Uma busca digitada na busca de sessões ou na paleta ainda pode encontrá-las: ocultar não é excluir.

### Terminal

- `/manage-projects` — Escolha um projeto e confirme. Reabra a lista com **Ctrl+O** após cada comando.
- `/restore-project` — Substitua a pasta atual já preenchida pelo **caminho absoluto** do projeto oculto, por exemplo `/work/sandbox`. Para Global, use `/`.
- `/undo-hide` — Traz de volta o projeto removido com o último `/manage-projects`.
- `/recover-tidy` — Após confirmação, restaura as preferências danificadas a partir do backup.

### Limpar muitos projetos

No Desktop, abra **Gerenciar projetos** e use **Exibir** para reduzir a lista: **Todos os projetos**, **Sem uso há mais de um mês**, **Sem uso há mais de 3 meses**, **Sem uso há mais de 6 meses**, **Sem uso há mais de 12 meses** ou **Pasta não encontrada**. Depois clique em **Selecionar todos os exibidos (N)** (ele nunca marca Global), confira a seleção e remova-a da lista como de costume. Você também pode ocultar ou exibir um único projeto pelo menu do projeto em uma sessão: **Ocultar este projeto** ou **Exibir este projeto novamente**. Um aviso **Oculto da lista** oferece **Desfazer**. No terminal, use `/manage-projects`.

No chat, peça “oculte tudo em /tmp” ou “oculte os projetos que não uso há 3 meses”. O agente mostra cada projeto que ocultaria e o total, além dos que ignora (já ocultos, ou pasta não encontrada ou ilegível), e espera o seu sim em uma mensagem separada. Global nunca é incluído. Para isso ele precisa da cópia local da sua lista de projetos (veja **Preferências e recuperação**). Se ela faltar ou for antiga, o agente pede que você abra o Desktop ou execute `/manage-projects`.

### Excluir sessões (opcional)

Desativado por padrão. Ao remover **um único projeto local**, marque **Excluir também, de forma permanente, as sessões deste projeto** no Desktop ou escolha essa opção depois de selecionar o projeto em `/manage-projects`. O Tidy conta todas as sessões dessa pasta exata, incluindo as arquivadas e as subsessões, e pede confirmação de novo mostrando a pasta e o total. Ele só as exclui depois de ocultar o projeto. **Sessões excluídas não podem ser recuperadas**: desfazer só restaura a visibilidade. Os arquivos do projeto nunca são alterados.

O Tidy não exclui nada se uma sessão estiver em execução ou aberta, se alguma pertencer a outra pasta ou se não conseguir ler a lista completa. A opção não está disponível para Global, servidores remotos nem projetos com worktrees.

## Conversar com o agente

O plugin dá ao agente do OpenCode a ferramenta `tidy_visibility` e a skill `opencode-tidy`. Qualquer entrada do Tidy em `opencode.json(c)` as adiciona, inclusive a entrada do Desktop do instalador local. Peça com suas palavras, por exemplo:

- “Quais projetos estão ocultos?”
- “Oculte este projeto” ou “Oculte /work/sandbox”
- “Mostre o sandbox de novo” ou “Restaure todos os projetos ocultos”
- “Quais pastas ocultas não existem mais?”
- “Salve uma cópia dos meus projetos ocultos” ou “Importe tidy-20261215-103000.json”
- “Quais projetos não usei ultimamente?”
- “Oculte tudo em /tmp” ou “Oculte os projetos que não uso há 3 meses”

O que esperar:

- **Nomes:** com o plugin, o agente conhece o projeto em que você está conversando e a lista de ocultos. Para qualquer outro projeto, informe o caminho absoluto. Se um nome corresponder a vários projetos, ele mostra todos e pergunta qual. O Tidy nunca lê suas conversas para encontrar projetos. O Global só entra se você o mencionar.
- **Confirmação:** um único projeto muda na hora. Para vários projetos, pastas ausentes ou uma importação, o agente mostra antes cada caminho e o total e espera o seu sim em uma mensagem separada. Se você disser não, nada muda. Se a lista mudar nesse meio-tempo ou passarem 10 minutos, nada muda também e o agente mostra uma nova prévia.
- **Desfazer:** as alterações feitas no chat não fazem parte de **Desfazer a última ocultação** nem de `/undo-hide`. Peça o contrário: restaurar o que foi ocultado ou ocultar de novo. O agente nunca exclui sessões nem arquivos; a exclusão opcional de sessões só existe em **Gerenciar projetos** ou `/manage-projects`, com confirmação própria.
- **Na tela:** o Desktop é atualizado em poucos segundos. No terminal, abra **Ctrl+O** de novo. Os dois precisam do plugin ativo no mesmo computador.
- **Pastas ausentes:** a verificação separa as pastas ocultas em presentes, ausentes, inacessíveis e incertas (um disco desconectado ou um compartilhamento de rede). Ela nunca remove entradas por conta própria. Se você pedir, só as ausentes são restauradas, após uma prévia.
- **Cópias:** as cópias ficam em `~/.opencode-tidy/backups/` como `tidy-<data>-<hora>.json` e nunca são sobrescritas. Para usar uma cópia de outro computador, coloque-a nessa pasta com o nome original e peça para importá-la. Uma importação só adiciona caminhos e antes salva sua lista atual como `tidy-snapshot-<data>-<hora>.json`. Cópias do Windows só funcionam no Windows; as do Linux ou do macOS, só nesses sistemas.
- **Privacidade:** o que você escreve no chat e os caminhos que o agente mostra vão para o seu provedor do modelo, como o resto da conversa. O próprio Tidy não faz requisições de rede.
- **Onde funciona:** a ferramenta só funciona no serviço em segundo plano do OpenCode enquanto ele escuta apenas neste computador (padrão) ou no servidor próprio do terminal. Com acesso remoto (`opencode pair --remote`), outro endereço de escuta, um workspace ou um servidor iniciado por SSH, ela recusa e não muda nada; use **Gerenciar projetos** ou `/manage-projects` lá. O Tidy não consegue detectar redirecionamento de portas nem túneis criados fora do OpenCode. Por meio deles, as alterações valem para o computador que executa o OpenCode, não para o seu.

### Skill independente

Sem o plugin, por exemplo em uma instalação só para o terminal, você pode adicionar apenas a skill. Ela requer Node.js 24 ou mais recente. Baixe [opencode-tidy-skill-0.4.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.4.0/opencode-tidy-skill-0.4.0.zip) e extraia em `~/.config/opencode/skills/opencode-tidy/`, de modo que `SKILL.md` fique diretamente nessa pasta (Linux e macOS; depois, Windows PowerShell):

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.4.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.4.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

Esta pasta só foi verificada no Linux; no macOS e no Windows ela não foi verificada. Se você define `XDG_CONFIG_HOME`, use `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/` no lugar. O OpenCode detecta a skill sem reiniciar. O agente executa com Node.js o auxiliar `tidy.mjs` incluído pela ferramenta de shell, então o OpenCode pode pedir permissão antes de cada comando. O auxiliar altera as preferências do computador onde roda e não muda nada em um shell aberto por SSH. Se o plugin também estiver instalado, esta cópia substitui a skill do plugin e o agente continua usando a ferramenta do plugin. Para atualizar, apague a pasta e execute de novo os comandos acima com o ZIP mais recente. Para remover a skill, apague a pasta.

## Preferências e recuperação

Os clientes locais da mesma conta compartilham `~/.opencode-tidy/projects.json`. Ele contém caminhos em texto simples; não o publique. As cópias feitas pelo chat em `backups/` e as confirmações pendentes em `previews.json` também contêm caminhos. O Desktop salva as escolhas remotas separadamente. Ao atualizar, abra o Desktop primeiro para criar o arquivo a partir das preferências salvas. Se o arquivo já existir, ele terá prioridade.

Para as seleções do agente por pasta ou último uso e a correspondência por nome, o Desktop (só com servidor local) e o terminal também salvam `~/.opencode-tidy/catalog.json`: o caminho, o nome e o último uso de cada projeto local, mais a data da cópia. Global e projetos arquivados, remotos ou de workspace não entram. O Desktop o grava ao iniciar, ao abrir **Gerenciar projetos** e após cada ocultação ou restauração; o terminal, ao iniciar e com `/manage-projects`. Ele contém caminhos em texto simples; mantenha-o privado. Como os outros arquivos, permanece após a desinstalação. Você pode apagá-lo a qualquer momento; ele é recriado.

Para redefinir as escolhas locais, feche os dois clientes, faça uma cópia do arquivo e substitua seu conteúdo por `[]`. Se sobrar um `projects.json.lock` após uma falha, mova-o somente com os dois clientes fechados.

Se o arquivo for danificado, o Tidy mantém a última lista válida e avisa você. Use **Restaurar preferências do Tidy a partir do backup** em **Gerenciar projetos** ou `/recover-tidy`: restaura a última lista salva pelo Tidy (`projects.json.bak`) e guarda o arquivo danificado como `projects.json.damaged.<id>`. Esses arquivos também contêm caminhos. Se `projects.json.lock` persistir, o Tidy tenta de novo por pouco tempo e depois pede para fechar os outros clientes.

Para desinstalar uma cópia local, remova o caminho do plugin das duas configurações. As preferências e as cópias ficam em `~/.opencode-tidy/`, mas o filtro é desativado.

## Compatibilidade e limitações

Testes manuais: Linux (Desktop e terminal 2.5.1), Windows (Desktop 2.5.1, terminal 2.4.2 e 2.5.1). Para macOS, apenas testes automáticos estão configurados. Eles simulam os clientes sem cobrir toda a interface. Desfazer, a exclusão de sessões, a recuperação e o instalador também foram verificados manualmente no Linux (Desktop e terminal 2.5.1) com um perfil descartável; no Windows e no macOS, por enquanto só com testes simulados. Chat (0.3.0): no Linux (2.5.1), com um perfil descartável, a ferramenta foi chamada diretamente, sem modelo, e o auxiliar independente foi executado manualmente; listar, ocultar e restaurar apareceram no Desktop e, depois de abrir **Ctrl+O** de novo, no terminal. As atualizações a partir da 0.2.1 via npm e GitHub foram verificadas com um registro e um espelho Git locais. Na 0.3.0 nenhuma conversa com um modelo foi testada: o comportamento do agente só foi ensaiado em cenários roteirizados. Cópias, importações e a verificação de pastas ausentes só têm testes automáticos simulados, assim como todas as novidades no Windows e no macOS. Ocultar sessões (0.3.1): verificado manualmente no Linux (Desktop 2.5.1) com um perfil descartável na tela inicial, na busca dela, na busca de sessões, na paleta, na caixa de entrada, em uma aba aberta e com um projeto visível dentro de uma pasta oculta. Ocultar e restaurar foi verificado com a tela inicial, a busca de sessões ou a caixa de entrada na tela, restaurar com a busca da tela inicial aberta, e desativar, ativar e recarregar o plugin com a caixa de entrada na tela. As outras listas de sessões que usam o mesmo mecanismo não foram testadas; Windows e macOS só têm testes automatizados. Limpeza em massa (0.4.0): verificada manualmente no Linux (OpenCode 2.5.1) com um perfil descartável e projetos de exemplo. O terminal gravou `catalog.json` ao iniciar (só projetos locais, sem Global, arquivo privado). No chat, com um modelo real (um modelo gratuito do OpenCode, via `opencode run`), o agente listou os projetos sem uso há 3 meses, ocultou tudo o que estava em uma pasta após uma prévia e um sim (uma pasta irmã de nome parecido não foi incluída), cancelou sem alterar nada uma seleção por último uso à qual se respondeu não, restaurou um projeto pelo nome e, com uma cópia de dois dias, pediu para abrir o Desktop ou executar `/manage-projects` em vez de adivinhar. No Desktop 2.5.1 no Linux, o mantenedor verificou manualmente o filtro **Exibir**, **Selecionar todos os exibidos (N)**, **Desfazer a última ocultação**, o menu do projeto (**Ocultar este projeto**, o aviso **Oculto da lista** com **Desfazer**, **Exibir este projeto novamente**) e a troca de sessão. Um problema de contraste nas opções do filtro com tema escuro foi corrigido depois; essa correção só tem testes automáticos. Windows e macOS: apenas testes automáticos. O OpenCode 2.6 (verificado no Linux com um perfil descartável) não carrega mais a parte Desktop do Tidy, e a API de plugins dele não permite filtrar as listas de projetos nem de sessões do Desktop; por isso as funções do Desktop exigem o OpenCode Desktop 2.5.1 ou anterior. O terminal, o chat e a cópia local (gravada pelo terminal) funcionam na 2.6.

O Desktop depende de seletores da interface e intercepta temporariamente a busca de pastas. Se a restauração falhar após uma atualização ou cancelamento, tente novamente ou use o comando local. Nomes ambíguos podem continuar visíveis. O terminal filtra uma lista compartilhada em memória; use um servidor local. Conexões remotas e worktrees não foram totalmente verificados. Para ocultar sessões, o Desktop depende de uma função interna; se uma versão futura do OpenCode mudá-la, as sessões simplesmente continuam na lista. Uma lista já na tela quando o Desktop inicia pode mostrá-las até ser atualizada. Depois de desativar e reativar o Tidy, uma lista que o Desktop atualizou nesse meio-tempo pode continuar sem filtro até você abri-la de novo. No terminal, `/sessions` com todos os projetos e as sessões do **Ctrl+O** ainda as listam.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Atividade do projeto

[Histórico de alterações](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Colaboradores

[![Colaboradores](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

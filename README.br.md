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

Este plugin não oficial do OpenCode oculta projetos locais no seletor **Ctrl+O** do terminal e suas sessões na barra lateral do Desktop. As abas abertas continuam disponíveis. Os arquivos, as conversas e as permissões de acesso são preservados.

> **Desktop 2.6.4–2.7.0:** Os projetos ocultos continuam visíveis na tela inicial e no seletor de projetos. Filtrar essas listas depende de uma alteração no OpenCode. [#72162](https://github.com/anomalyco/opencode/issues/72162)
>
> Para o Desktop 2.5.1, mantenha o Tidy 0.4.0. O Tidy 0.7.0 requer o Desktop 2.6.4 ou posterior.

![Gerenciar projetos → Ocultos → sandbox](docs/screenshots/en.png)

`sandbox` → **Mostrar na lista (1)**

## Instalação · v0.7.0

### Desktop, terminal e chat

Escolha **um único comando**. Uma entrada global em `opencode.json(c)` ativa os dois clientes e a ferramenta de chat do agente. Se você usava uma cópia local, remova primeiro o caminho de `opencode.json(c)` e `cli.json`.

O Desktop pede a permissão `server-rpc` para ler e alterar a lista compartilhada pelo serviço local do OpenCode. Confira a origem do plugin antes de ativá-lo. Uma atualização pode exigir nova autorização.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (fixado nesta versão)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.7.0
```

Para desinstalar, troque `add` por `remove` no comando usado. A entrada do npm continua na versão que instalou até você atualizá-la:

```sh
opencode plugin update opencode-tidy
```

Para mudar uma entrada do GitHub para uma versão mais nova, remova-a e adicione a nova tag.

**Atualizar a partir da 0.4.0:** entradas fixadas em uma versão nunca são atualizadas. Confira a sua com `opencode plugin list`, remova-a com o comando correspondente e execute um dos comandos de instalação acima. A lista local é preservada. Os projetos ocultados em servidores remotos com a versão 0.4.0 voltam a aparecer.

```sh
opencode plugin remove opencode-tidy@0.4.0
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.4.0
```

**Somente terminal:** em vez de executar os comandos, adicione `"opencode-tidy@0.7.0"` a `plugins` em `~/.config/opencode/cli.json`. Remova essa entrada para desinstalar; substitua-a para atualizar. Assim, só os comandos do terminal são adicionados. Para usar o chat, instale também a skill independente (veja **Conversar com o agente**).

### Instalação local

1. Extraia o [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.7.0.zip) em uma pasta permanente ou clone esta versão. Todos os arquivos compilados estão incluídos. Não é preciso instalar dependências com npm.

   ```sh
   git clone --branch v0.7.0 https://github.com/itsfinidi/opencode-tidy.git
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

Abra **Configurações → Gerenciar projetos**. Busque por nome ou caminho, selecione os projetos e clique em **Remover da lista**. Use **Desfazer a última ocultação** para desfazer a última operação. Para exibir projetos novamente, abra **Ocultos**, selecione-os e clique em **Mostrar na lista**. Com acesso remoto ativado, o Desktop aplica a lista no modo somente leitura. Para poder alterá-la mesmo assim, execute `/tidy-remote` no terminal.

Selecione até 5.000 projetos por operação. Se o catálogo local tiver mais de 5.000 entradas, atualize-o com `/manage-projects` no terminal.

### Terminal

- `/manage-projects` — Escolha um projeto e confirme. Reabra a lista com **Ctrl+O** após cada comando.
- `/restore-project` — Substitua a pasta atual já preenchida pelo **caminho absoluto** do projeto oculto, por exemplo `/work/sandbox`. Para Global, use `/`.
- `/undo-hide` — Traz de volta o projeto removido com o último `/manage-projects`.
- `/recover-tidy` — Após confirmação, restaura as preferências danificadas a partir do backup.
- `/tidy-remote` — Após confirmação, permite alterações no Desktop enquanto o acesso remoto do OpenCode estiver ativado, ou deixa de permiti-las. A permissão dura uma hora. Desativado por padrão e salvo em `~/.opencode-tidy/settings.json`. Quem puder abrir o OpenCode remotamente também poderá ver e alterar a lista de projetos ocultos. A ferramenta do agente continua bloqueada.

### Limpar muitos projetos

No Desktop, abra **Gerenciar projetos** e use **Exibir** para reduzir a lista: **Todos os projetos**, **Sem uso há mais de um mês**, **Sem uso há mais de 3 meses**, **Sem uso há mais de 6 meses**, **Sem uso há mais de 12 meses** ou **Pasta não encontrada**. Depois clique em **Selecionar todos os exibidos (N)** (ele nunca marca Global), confira a seleção e remova-a da lista como de costume. Você também pode ocultar ou exibir um único projeto pelo menu do projeto em uma sessão: **Ocultar este projeto** ou **Exibir este projeto novamente**. Um aviso **Oculto da lista** oferece **Desfazer**. No terminal, use `/manage-projects`.

No chat, peça “oculte tudo em /tmp” ou “oculte os projetos que não uso há 3 meses”. O agente mostra cada projeto que ocultaria e o total, além dos que ignora (já ocultos, ou pasta não encontrada ou ilegível), e espera o seu sim em uma mensagem separada. Global nunca é incluído. Para isso ele precisa da cópia local da sua lista de projetos (veja **Preferências e recuperação**). Se ela faltar ou for antiga, o agente pede que você abra o Desktop ou execute `/manage-projects`.

### Excluir sessões (opcional)

Somente no terminal, desativado por padrão. Em `/manage-projects`, selecione um único projeto local e escolha **Excluir também, de forma permanente, as sessões deste projeto**. O Tidy conta todas as sessões dessa pasta exata, incluindo as arquivadas e as subsessões, e pede confirmação de novo mostrando a pasta e o total. Ele só as exclui depois de ocultar o projeto. **Sessões excluídas não podem ser recuperadas**: desfazer só restaura a visibilidade. Os arquivos do projeto nunca são alterados.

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

- **Nomes:** com o plugin, o agente conhece o projeto em que você está conversando e a lista de ocultos. O agente também procura nomes exatos na cópia local. Se faltar um nome, informe o caminho absoluto. Se um nome corresponder a vários projetos, ele mostra todos e pergunta qual. O Tidy nunca lê suas conversas para encontrar projetos. O Global só entra se você o mencionar.
- **Confirmação:** um único projeto muda na hora. Para vários projetos, pastas ausentes ou uma importação, o agente mostra antes cada caminho e o total e espera o seu sim em uma mensagem separada. Se você disser não, nada muda. Se a lista mudar nesse meio-tempo ou passarem 10 minutos, nada muda também e o agente mostra uma nova prévia. Depois do seu sim, o plugin faz o OpenCode também pedir permissão, a menos que você o tenha configurado para aprovar tudo automaticamente.
- **Desfazer:** as alterações feitas no chat não fazem parte de **Desfazer a última ocultação** nem de `/undo-hide`. Peça o contrário: restaurar o que foi ocultado ou ocultar de novo. O agente nunca exclui sessões nem arquivos; a exclusão opcional de sessões só existe em `/manage-projects`, com confirmação própria.
- **Na tela:** O Desktop costuma se atualizar em segundos e verifica a lista a cada minuto. No terminal, reabra **Ctrl+O**. Ambos os clientes precisam do plugin ativo no mesmo computador.
- **Pastas ausentes:** a verificação separa as pastas ocultas em presentes, ausentes, inacessíveis e incertas (um disco desconectado ou um compartilhamento de rede). Ela nunca remove entradas por conta própria. Se você pedir, só as ausentes são restauradas, após uma prévia.
- **Cópias:** as cópias ficam em `~/.opencode-tidy/backups/` como `tidy-<data>-<hora>.json` e nunca são sobrescritas. Para usar uma cópia de outro computador, coloque-a nessa pasta com o nome original e peça para importá-la. Uma importação só adiciona caminhos e antes salva sua lista atual como `tidy-snapshot-<data>-<hora>.json`. Cópias do Windows só funcionam no Windows; as do Linux ou do macOS, só nesses sistemas.
- **Privacidade:** O provedor do modelo recebe as mensagens e os caminhos exibidos no chat. O Tidy usa o serviço local do OpenCode e não envia dados para servidores externos próprios.
- **Onde funciona:** a ferramenta só funciona no serviço em segundo plano do OpenCode enquanto ele escuta apenas neste computador (padrão) ou no servidor próprio do terminal. Com acesso remoto (`opencode pair --remote`), outro endereço de escuta, um workspace ou um servidor iniciado por SSH, ela recusa e não muda nada; use `/manage-projects` lá. O Tidy não consegue detectar redirecionamento de portas nem túneis criados fora do OpenCode. Por meio deles, as alterações valem para o computador que executa o OpenCode, não para o seu.

### Skill independente

Sem o plugin, por exemplo em uma instalação só para o terminal, você pode adicionar apenas a skill. Ela requer Node.js 24 ou mais recente. Baixe [opencode-tidy-skill-0.7.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.7.0/opencode-tidy-skill-0.7.0.zip) e extraia em `~/.config/opencode/skills/opencode-tidy/`, de modo que `SKILL.md` fique diretamente nessa pasta (Linux e macOS; depois, Windows PowerShell):

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.7.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.7.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

Esta pasta só foi verificada no Linux; no macOS e no Windows ela não foi verificada. Se você define `XDG_CONFIG_HOME`, use `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/` no lugar. O OpenCode detecta a skill sem reiniciar. O agente executa com Node.js o auxiliar `tidy.mjs` incluído pela ferramenta de shell, então o OpenCode pode pedir permissão antes de cada comando. O auxiliar altera as preferências do computador onde roda e não muda nada em um shell aberto por SSH. Se o plugin também estiver instalado, esta cópia substitui a skill do plugin e o agente continua usando a ferramenta do plugin. Para atualizar, apague a pasta e execute de novo os comandos acima com o ZIP mais recente. Para remover a skill, apague a pasta.

## Preferências e recuperação

Os clientes locais da mesma conta compartilham `~/.opencode-tidy/projects.json`. Esse arquivo, `backups/` e `previews.json` contêm caminhos em texto simples. Mantenha-os privados.

Para buscas por nome e seleções em grupo, `~/.opencode-tidy/catalog.json` registra caminhos, nomes, último uso e data da cópia. Exclui Global, projetos arquivados, remotos e de workspace. O Desktop atualiza a cópia ao carregar os projetos se a lista permitir alterações; o terminal, ao iniciar e com `/manage-projects`. Se você excluir esse arquivo privado, o Tidy o recriará.

Para redefinir as escolhas locais, feche os dois clientes, faça uma cópia do arquivo e substitua seu conteúdo por `[]`.

Se o arquivo for danificado, o Tidy mantém a última lista válida e avisa você. Use **Restaurar preferências do Tidy a partir do backup** em **Gerenciar projetos** ou `/recover-tidy`: restaura a última lista salva pelo Tidy (`projects.json.bak`) e guarda o arquivo danificado como `projects.json.damaged.<id>`. Esses arquivos também contêm caminhos. Se sobrar um `projects.json.lock` após uma falha, o Tidy o remove depois de um minuto.

Para desinstalar uma cópia local, remova o caminho do plugin das duas configurações. As preferências e as cópias ficam em `~/.opencode-tidy/`, mas o filtro é desativado.

## Compatibilidade e limitações

Testes com projetos temporários no Linux: Desktop 2.7.0 (sem janela, incluindo o pedido de permissão) e terminal 2.7.0. O contrato 1.22 determina a versão mínima do Desktop. Windows e macOS: apenas testes automáticos.

O filtro da tela inicial e do seletor só foi verificado em uma versão de desenvolvimento com `Projects.SetOwner`. Configurações → Projetos e o histórico da tela inicial continuam visíveis. O terminal filtra projetos; `/sessions` e os resultados de sessões de **Ctrl+O** ainda podem mostrar conversas.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Atividade do projeto

[Histórico de alterações](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Colaboradores

[![Colaboradores](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

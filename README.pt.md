<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>Oculte projetos da lista sem perder ficheiros nem conversas.</strong></p>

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

Terminou um projeto mas quer guardar o histórico? Este plugin não oficial do OpenCode filtra o ecrã inicial, a seleção de projetos de novas sessões, Definições → Projetos e o terminal local. No Desktop, as sessões de um projeto oculto também saem do ecrã inicial e das listas de sessões recentes, mas uma pesquisa escrita continua a encontrá-las. Ocultar **não restringe o acesso**. Eliminar as sessões de um projeto é um passo à parte, opcional e desativado por predefinição.

> **OpenCode 2.6:** O Desktop 2.6 já não carrega a parte Desktop do Tidy. O terminal e o agente continuam a funcionar. Ver [#7](https://github.com/itsfinidi/opencode-tidy/issues/7).

![Gestor com sandbox selecionado e a opção de eliminar permanentemente as sessões desmarcada](docs/screenshots/en.png)

*Com esta seleção, remover `sandbox` da lista mantém os ficheiros e as conversas.*

## Instalação · v0.4.0

### Desktop, terminal e chat

Escolha **um único comando**. Uma entrada global em `opencode.json(c)` ativa ambos os clientes e a ferramenta de chat do agente. Se usava uma cópia local, retire primeiro o caminho de `opencode.json(c)` e `cli.json`.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (fixado nesta versão)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.4.0
```

Para desinstalar, substitua `add` por `remove` no comando utilizado. A entrada npm mantém-se na versão que instalou até a atualizar:

```sh
opencode plugin update opencode-tidy
```

Para passar uma entrada do GitHub para uma versão mais recente, retire-a e adicione a nova etiqueta.

**Atualizar a partir da 0.3.1:** as entradas fixadas numa versão nunca são atualizadas. Verifique a sua com `opencode plugin list`, retire-a com o comando correspondente e execute um dos comandos de instalação acima. Os seus projetos ocultos mantêm-se.

```sh
opencode plugin remove opencode-tidy@0.3.1
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.3.1
```

**Apenas terminal:** em vez de executar os comandos, adicione `"opencode-tidy@0.4.0"` a `plugins` em `~/.config/opencode/cli.json`. Retire a entrada para desinstalar; substitua-a para atualizar. Assim só são adicionados os comandos do terminal. Para usar o chat, instale também a skill autónoma (consulte **Conversar com o agente**).

### Instalação local

1. Extraia o [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.4.0.zip) para uma pasta permanente ou clone esta versão. Todos os ficheiros compilados estão incluídos. Não precisa de instalar dependências com npm.

   ```sh
   git clone --branch v0.4.0 https://github.com/itsfinidi/opencode-tidy.git
   ```

2. Nessa pasta, execute o instalador (Node.js 24 ou mais recente). Escolha o Desktop, o terminal ou ambos, reveja a pré-visualização e confirme.

   ```sh
   node scripts/install.mjs
   ```

   Mantém os outros plugins e comentários, nunca adiciona uma segunda cópia, substitui uma entrada anterior do Tidy e guarda uma cópia `.tidy-backup-<data>` junto de cada ficheiro alterado.

   **Manualmente, ou sem Node.js:** em cada cliente, adicione a `plugins` o caminho absoluto da pasta que contém `package.json`. Mantenha as outras entradas e adapte o exemplo (`~` representa a pasta pessoal nos caminhos de configuração).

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

3. Guarde e execute `/reload` se necessário. Para atualizar, substitua o caminho antigo em vez de carregar duas cópias. ID do plugin: `opencode-tidy`.

## Ocultar e restaurar

### Desktop

Abra **Definições → Gerir projetos**. Pesquise por nome, caminho ou servidor. Selecione um ou mais projetos e clique em **Remover da lista**. Para restaurar, escolha **Adicionar projeto** e volte a selecionar a pasta original. **Desfazer a última ocultação** repõe os projetos removidos da última vez. As sessões dos projetos ocultos também desaparecem do ecrã inicial, da pesquisa do ecrã inicial, da caixa de entrada (Inbox) e das sessões recentes da pesquisa de sessões e da paleta de comandos, e voltam quando restaura o projeto. As sessões abertas num separador continuam na lista. Uma pesquisa escrita na pesquisa de sessões ou na paleta pode continuar a encontrá-las: ocultar não é eliminar.

### Terminal

- `/manage-projects` — Escolha um projeto e confirme. Após cada comando, volte a abrir a lista com **Ctrl+O**.
- `/restore-project` — Substitua a pasta atual já preenchida pelo **caminho absoluto** do projeto oculto, por exemplo `/work/sandbox`. Para Global, use `/`.
- `/undo-hide` — Repõe o projeto removido com o último `/manage-projects`.
- `/recover-tidy` — Após confirmação, restaura as preferências danificadas a partir da cópia.

### Limpar muitos projetos

No Desktop, abre **Gerir projetos** e usa **Mostrar** para reduzir a lista: **Todos os projetos**, **Sem utilização há mais de um mês**, **Sem utilização há mais de 3 meses**, **Sem utilização há mais de 6 meses**, **Sem utilização há mais de 12 meses** ou **Pasta não encontrada**. Depois clica em **Selecionar todos os apresentados (N)** (nunca assinala Global), verifica a seleção e remove-a da lista como habitual. Também podes ocultar ou mostrar um só projeto a partir do menu do projeto numa sessão: **Ocultar este projeto** ou **Mostrar este projeto novamente**. Um aviso **Oculto da lista** oferece **Anular**. No terminal, usa `/manage-projects`.

No chat, pede “oculta tudo o que está em /tmp” ou “oculta os projetos que não uso há 3 meses”. O agente mostra cada projeto que ocultaria e o total, mais os que ignora (já ocultos, ou pasta não encontrada ou ilegível), e espera pelo teu sim numa mensagem à parte. Global nunca é incluído. Para isso precisa da cópia local da tua lista de projetos (consulta **Preferências e recuperação**). Se faltar ou for antiga, o agente pede-te para abrir o Desktop ou executar `/manage-projects`.

### Eliminar sessões (opcional)

Desativado por predefinição. Ao remover **um único projeto local**, marque **Eliminar também, de forma permanente, as sessões deste projeto** no Desktop ou escolha essa opção depois de selecionar o projeto em `/manage-projects`. O Tidy conta todas as sessões dessa pasta exata, incluindo as arquivadas e as subsessões, e volta a pedir confirmação com a pasta e o total. Só as elimina depois de ocultar o projeto. **As sessões eliminadas não podem ser recuperadas**: desfazer só repõe a visibilidade. Os ficheiros do projeto nunca são alterados.

O Tidy não elimina nada se uma sessão estiver em execução ou aberta, se alguma pertencer a outra pasta ou se não conseguir ler a lista completa. A opção não está disponível para Global, servidores remotos nem projetos com worktrees.

## Conversar com o agente

O plugin dá ao agente do OpenCode a ferramenta `tidy_visibility` e a skill `opencode-tidy`. Qualquer entrada do Tidy em `opencode.json(c)` adiciona-as, incluindo a entrada do Desktop do instalador local. Peça com as suas palavras, por exemplo:

- “Que projetos estão ocultos?”
- “Oculta este projeto” ou “Oculta /work/sandbox”
- “Mostra outra vez o sandbox” ou “Restaura todos os projetos ocultos”
- “Que pastas ocultas já não existem?”
- “Guarda uma cópia dos meus projetos ocultos” ou “Importa tidy-20261215-103000.json”
- “Que projetos não usei ultimamente?”
- “Oculta tudo o que está em /tmp” ou “Oculta os projetos que não uso há 3 meses”

O que esperar:

- **Nomes:** com o plugin, o agente conhece o projeto em que está a conversar e a lista de ocultos. Para qualquer outro projeto, indique o caminho absoluto. Se um nome corresponder a vários projetos, mostra-os todos e pergunta qual. O Tidy nunca lê as suas conversas para encontrar projetos. O Global só é incluído se o nomear.
- **Confirmação:** um único projeto muda de imediato. Para vários projetos, pastas em falta ou uma importação, o agente mostra primeiro cada caminho e o total e aguarda o seu sim numa mensagem à parte. Se disser que não, nada muda. Se a lista mudar entretanto ou passarem 10 minutos, também nada muda e o agente mostra uma nova pré-visualização.
- **Desfazer:** as alterações feitas no chat não fazem parte de **Desfazer a última ocultação** nem de `/undo-hide`. Peça o contrário: restaurar o que foi ocultado ou voltar a ocultá-lo. O agente nunca elimina sessões nem ficheiros; a eliminação opcional de sessões só existe em **Gerir projetos** ou `/manage-projects`, com confirmação própria.
- **No ecrã:** o Desktop atualiza-se em poucos segundos. No terminal, volte a abrir **Ctrl+O**. Ambos precisam do plugin ativo no mesmo computador.
- **Pastas em falta:** a verificação classifica as pastas ocultas em presentes, em falta, inacessíveis e incertas (uma unidade desligada ou uma partilha de rede). Nunca retira entradas por iniciativa própria. A pedido, só as que estão em falta são restauradas, após uma pré-visualização.
- **Cópias:** as cópias ficam em `~/.opencode-tidy/backups/` como `tidy-<data>-<hora>.json` e nunca são substituídas. Para usar uma cópia de outro computador, coloque-a nessa pasta com o nome original e peça para a importar. Uma importação só adiciona caminhos e antes guarda a sua lista atual como `tidy-snapshot-<data>-<hora>.json`. As cópias do Windows só funcionam no Windows; as do Linux ou do macOS, só nesses sistemas.
- **Privacidade:** o que escreve no chat e os caminhos que o agente mostra chegam ao seu fornecedor do modelo, tal como o resto da conversa. O próprio Tidy não faz pedidos de rede.
- **Onde funciona:** a ferramenta só funciona no serviço em segundo plano do OpenCode enquanto este escutar apenas neste computador (predefinição) ou no servidor próprio do terminal. Com acesso remoto (`opencode pair --remote`), outro endereço de escuta, um workspace ou um servidor iniciado por SSH, recusa e não altera nada; use aí **Gerir projetos** ou `/manage-projects`. O Tidy não consegue detetar reencaminhamento de portas nem túneis criados fora do OpenCode. Através deles, as alterações aplicam-se ao computador que executa o OpenCode, não ao seu.

### Skill autónoma

Sem o plugin, por exemplo com uma instalação apenas para o terminal, pode adicionar só a skill. Requer Node.js 24 ou posterior. Transfira [opencode-tidy-skill-0.4.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.4.0/opencode-tidy-skill-0.4.0.zip) e extraia-o para `~/.config/opencode/skills/opencode-tidy/`, de modo que `SKILL.md` fique diretamente nessa pasta (Linux e macOS; depois, Windows PowerShell):

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.4.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.4.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

Esta pasta só foi verificada em Linux; em macOS e Windows não foi verificada. Se definir `XDG_CONFIG_HOME`, use antes `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/`. O OpenCode deteta a skill sem reiniciar. O agente executa com Node.js o auxiliar `tidy.mjs` incluído através da sua ferramenta de shell, por isso o OpenCode pode pedir autorização antes de cada comando. O auxiliar altera as preferências do computador onde é executado e não altera nada numa shell aberta por SSH. Se o plugin também estiver instalado, esta cópia substitui a skill do plugin e o agente continua a usar a ferramenta do plugin. Para atualizar, apague a pasta e volte a executar os comandos acima com o ZIP mais recente. Para remover a skill, apague a pasta.

## Preferências e recuperação

Os clientes locais da mesma conta partilham `~/.opencode-tidy/projects.json`. Contém caminhos em texto simples; não o publique. As cópias feitas a partir do chat em `backups/` e as confirmações pendentes em `previews.json` também contêm caminhos. O Desktop guarda as escolhas remotas em separado. Após uma atualização, abra primeiro o Desktop para criar o ficheiro a partir das preferências guardadas. Se já existir, o ficheiro tem prioridade.

Para as seleções do agente por pasta ou última utilização e a correspondência por nome, o Desktop (só com servidor local) e o terminal guardam também `~/.opencode-tidy/catalog.json`: o caminho, o nome e a última utilização de cada projeto local, mais a data da cópia. Não inclui Global nem projetos arquivados, remotos ou de workspace. O Desktop escreve-o ao iniciar, ao abrir **Gerir projetos** e após cada ocultação ou restauro; o terminal, ao iniciar e com `/manage-projects`. Contém caminhos em texto simples; mantém-no privado. Tal como os outros ficheiros, fica após a desinstalação. Podes apagá-lo em qualquer altura; é recriado.

Para repor as escolhas locais, feche os dois clientes, faça uma cópia do ficheiro e substitua o conteúdo por `[]`. Se ficar um `projects.json.lock` após uma falha, mova-o apenas com os dois clientes fechados.

Se o ficheiro ficar danificado, o Tidy mantém a última lista válida e avisa-o. Use **Restaurar preferências do Tidy a partir da cópia** em **Gerir projetos** ou `/recover-tidy`: repõe a última lista guardada pelo Tidy (`projects.json.bak`) e guarda o ficheiro danificado como `projects.json.damaged.<id>`. Estes ficheiros também contêm caminhos. Se `projects.json.lock` persistir, o Tidy tenta novamente durante pouco tempo e depois pede para fechar os outros clientes.

Para desinstalar uma cópia local, retire o caminho do plugin das duas configurações. As preferências e as cópias ficam em `~/.opencode-tidy/`, mas o filtro deixa de funcionar.

## Compatibilidade e limites

Testes manuais: Linux (Desktop e terminal 2.5.1), Windows (Desktop 2.5.1, terminal 2.4.2 e 2.5.1). Para macOS estão configurados apenas testes automáticos. Estes simulam os clientes sem abranger toda a interface. Desfazer, a eliminação de sessões, a recuperação e o instalador também foram verificados manualmente em Linux (Desktop e terminal 2.5.1) com um perfil descartável; em Windows e macOS, por agora só com testes simulados. Chat (0.3.0): em Linux (2.5.1), com um perfil descartável, a ferramenta foi chamada diretamente, sem modelo, e o auxiliar autónomo foi executado manualmente; listar, ocultar e restaurar refletiram-se no Desktop e, depois de voltar a abrir **Ctrl+O**, no terminal. As atualizações a partir da 0.2.1 via npm e GitHub foram verificadas com um registo e um espelho Git locais. Na 0.3.0 não foi testada nenhuma conversa com um modelo: o comportamento do agente só foi ensaiado em cenários guionizados. As cópias, as importações e a verificação de pastas em falta só têm testes automáticos simulados, tal como todas as novidades em Windows e macOS. Ocultar sessões (0.3.1): verificado manualmente em Linux (Desktop 2.5.1) com um perfil descartável no ecrã inicial, na sua pesquisa, na pesquisa de sessões, na paleta, na caixa de entrada, num separador aberto e com um projeto visível dentro de uma pasta oculta. Ocultar e restaurar foi verificado com o ecrã inicial, a pesquisa de sessões ou a caixa de entrada no ecrã, restaurar com a pesquisa do ecrã inicial aberta, e desativar, ativar e recarregar o plugin com a caixa de entrada no ecrã. As outras listas de sessões que usam o mesmo mecanismo não foram testadas; Windows e macOS só têm testes automáticos. Limpeza em bloco (0.4.0): verificada à mão em Linux (OpenCode 2.5.1) com um perfil descartável e projetos de exemplo. O terminal escreveu `catalog.json` ao iniciar (só projetos locais, sem Global, ficheiro privado). No chat, com um modelo real (um modelo gratuito do OpenCode, através de `opencode run`), o agente listou os projetos sem uso há 3 meses, ocultou tudo o que estava numa pasta após uma pré-visualização e um sim (uma pasta irmã de nome parecido não foi incluída), cancelou sem alterar nada uma seleção por última utilização a que se respondeu não, restaurou um projeto pelo nome e, com uma cópia de dois dias, pediu para abrir o Desktop ou executar `/manage-projects` em vez de adivinhar. No Desktop 2.5.1 em Linux, o responsável pelo projeto verificou à mão o filtro **Mostrar**, **Selecionar todos os apresentados (N)**, **Desfazer a última ocultação**, o menu do projeto (**Ocultar este projeto**, o aviso **Oculto da lista** com **Anular**, **Mostrar este projeto novamente**) e a mudança de sessão. Um problema de contraste nas opções do filtro com tema escuro foi corrigido depois; essa correção só tem testes automáticos. Windows e macOS: só testes automáticos. O OpenCode 2.6 (verificado em Linux com um perfil descartável) já não carrega a parte Desktop do Tidy e a sua API de plugins não permite filtrar as listas de projetos nem de sessões do Desktop; as funções do Desktop exigem por isso o OpenCode Desktop 2.5.1 ou anterior. O terminal, o chat e a cópia local (escrita pelo terminal) funcionam na 2.6.

O Desktop depende de seletores da interface e interceta temporariamente a pesquisa de pastas. Se o restauro falhar após uma atualização ou cancelamento, tente novamente ou use o comando local. Os nomes ambíguos podem continuar visíveis. O terminal filtra uma lista partilhada em memória; use um servidor local. As ligações remotas e os worktrees não foram totalmente verificados. Para ocultar sessões, o Desktop depende de uma função interna; se uma versão futura do OpenCode a alterar, as sessões simplesmente continuam na lista. Uma lista já no ecrã quando o Desktop arranca pode mostrá-las até ser atualizada. Depois de desativar e voltar a ativar o Tidy, uma lista que o Desktop atualizou entretanto pode continuar sem filtro até a voltar a abrir. No terminal, `/sessions` com todos os projetos e as sessões de **Ctrl+O** continuam a mostrá-las.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Atividade do projeto

[Histórico de alterações](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Contribuidores

[![Contribuidores](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

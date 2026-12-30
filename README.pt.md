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

Este plugin não oficial do OpenCode oculta projetos locais no seletor **Ctrl+O** do terminal e as respetivas sessões na barra lateral do Desktop. Os separadores abertos continuam disponíveis. Os ficheiros, as conversas e as permissões de acesso mantêm-se.

> **Desktop 2.6.4–2.7.0:** Os projetos ocultos continuam visíveis no Início e no seletor de projetos. O filtro destas listas depende de uma alteração no OpenCode. [#72162](https://github.com/anomalyco/opencode/issues/72162)
>
> Para o Desktop 2.5.1, mantenha o Tidy 0.4.0. O Tidy 0.7.0 requer o Desktop 2.6.4 ou posterior.

![Gerir projetos → Ocultos → sandbox](docs/screenshots/en.png)

`sandbox` → **Mostrar na lista (1)**

## Instalação · v0.7.0

### Desktop, terminal e chat

Escolha **um único comando**. Uma entrada global em `opencode.json(c)` ativa ambos os clientes e a ferramenta de chat do agente. Se usava uma cópia local, retire primeiro o caminho de `opencode.json(c)` e `cli.json`.

O Desktop pede a permissão `server-rpc` para ler e alterar a lista partilhada através do serviço local do OpenCode. Verifique a origem do plugin antes de o ativar. Uma atualização pode exigir nova autorização.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (fixado nesta versão)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.7.0
```

Para desinstalar, substitua `add` por `remove` no comando utilizado. A entrada npm mantém-se na versão que instalou até a atualizar:

```sh
opencode plugin update opencode-tidy
```

Para passar uma entrada do GitHub para uma versão mais recente, retire-a e adicione a nova etiqueta.

**Atualizar a partir da 0.4.0:** as entradas fixadas numa versão nunca são atualizadas. Verifique a sua com `opencode plugin list`, retire-a com o comando correspondente e execute um dos comandos de instalação acima. A lista local mantém-se. Os projetos ocultados em servidores remotos com a versão 0.4.0 voltam a aparecer.

```sh
opencode plugin remove opencode-tidy@0.4.0
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.4.0
```

**Apenas terminal:** em vez de executar os comandos, adicione `"opencode-tidy@0.7.0"` a `plugins` em `~/.config/opencode/cli.json`. Retire a entrada para desinstalar; substitua-a para atualizar. Assim só são adicionados os comandos do terminal. Para usar o chat, instale também a skill autónoma (consulte **Conversar com o agente**).

### Instalação local

1. Extraia o [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.7.0.zip) para uma pasta permanente ou clone esta versão. Todos os ficheiros compilados estão incluídos. Não precisa de instalar dependências com npm.

   ```sh
   git clone --branch v0.7.0 https://github.com/itsfinidi/opencode-tidy.git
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

Abra **Definições → Gerir projetos**. Pesquise por nome ou caminho, selecione os projetos e clique em **Remover da lista**. Use **Desfazer a última ocultação** para anular a última operação. Para voltar a mostrar projetos mais tarde, abra **Ocultos**, selecione-os e clique em **Mostrar na lista**. Com o acesso remoto ativo, o Desktop aplica a lista em modo de leitura. Para poder alterá-la mesmo assim, execute `/tidy-remote` no terminal.

Selecione até 5000 projetos por operação. Se o catálogo local tiver mais de 5000 entradas, atualize-o com `/manage-projects` no terminal.

### Terminal

- `/manage-projects` — Escolha um projeto e confirme. Após cada comando, volte a abrir a lista com **Ctrl+O**.
- `/restore-project` — Substitua a pasta atual já preenchida pelo **caminho absoluto** do projeto oculto, por exemplo `/work/sandbox`. Para Global, use `/`.
- `/undo-hide` — Repõe o projeto removido com o último `/manage-projects`.
- `/recover-tidy` — Após confirmação, restaura as preferências danificadas a partir da cópia.
- `/tidy-remote` — Após confirmação, permite alterações no Desktop enquanto o acesso remoto do OpenCode estiver ativo, ou deixa de as permitir. A permissão dura uma hora. Desativado por predefinição e guardado em `~/.opencode-tidy/settings.json`. Quem puder abrir o OpenCode à distância também poderá ver e alterar a lista de projetos ocultos. A ferramenta do agente continua bloqueada.

### Limpar muitos projetos

No Desktop, abre **Gerir projetos** e usa **Mostrar** para reduzir a lista: **Todos os projetos**, **Sem utilização há mais de um mês**, **Sem utilização há mais de 3 meses**, **Sem utilização há mais de 6 meses**, **Sem utilização há mais de 12 meses** ou **Pasta não encontrada**. Depois clica em **Selecionar todos os apresentados (N)** (nunca assinala Global), verifica a seleção e remove-a da lista como habitual. Também podes ocultar ou mostrar um só projeto a partir do menu do projeto numa sessão: **Ocultar este projeto** ou **Mostrar este projeto novamente**. Um aviso **Oculto da lista** oferece **Anular**. No terminal, usa `/manage-projects`.

No chat, pede “oculta tudo o que está em /tmp” ou “oculta os projetos que não uso há 3 meses”. O agente mostra cada projeto que ocultaria e o total, mais os que ignora (já ocultos, ou pasta não encontrada ou ilegível), e espera pelo teu sim numa mensagem à parte. Global nunca é incluído. Para isso precisa da cópia local da tua lista de projetos (consulta **Preferências e recuperação**). Se faltar ou for antiga, o agente pede-te para abrir o Desktop ou executar `/manage-projects`.

### Eliminar sessões (opcional)

Apenas no terminal, desativado por predefinição. Em `/manage-projects`, selecione um único projeto local e escolha **Eliminar também, de forma permanente, as sessões deste projeto**. O Tidy conta todas as sessões dessa pasta exata, incluindo as arquivadas e as subsessões, e volta a pedir confirmação com a pasta e o total. Só as elimina depois de ocultar o projeto. **As sessões eliminadas não podem ser recuperadas**: desfazer só repõe a visibilidade. Os ficheiros do projeto nunca são alterados.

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

- **Nomes:** com o plugin, o agente conhece o projeto em que está a conversar e a lista de ocultos. O agente também procura nomes exatos na cópia local. Se faltar um nome, indique o caminho absoluto. Se um nome corresponder a vários projetos, mostra-os todos e pergunta qual. O Tidy nunca lê as suas conversas para encontrar projetos. O Global só é incluído se o nomear.
- **Confirmação:** um único projeto muda de imediato. Para vários projetos, pastas em falta ou uma importação, o agente mostra primeiro cada caminho e o total e aguarda o seu sim numa mensagem à parte. Se disser que não, nada muda. Se a lista mudar entretanto ou passarem 10 minutos, também nada muda e o agente mostra uma nova pré-visualização. Depois do seu sim, o plugin faz com que o OpenCode também peça permissão, exceto se o tiver configurado para aprovar tudo automaticamente.
- **Desfazer:** as alterações feitas no chat não fazem parte de **Desfazer a última ocultação** nem de `/undo-hide`. Peça o contrário: restaurar o que foi ocultado ou voltar a ocultá-lo. O agente nunca elimina sessões nem ficheiros; a eliminação opcional de sessões só existe em `/manage-projects`, com confirmação própria.
- **No ecrã:** O Desktop costuma atualizar-se em segundos e volta a verificar a lista a cada minuto. No terminal, reabra **Ctrl+O**. Ambos os clientes precisam do plugin ativo no mesmo computador.
- **Pastas em falta:** a verificação classifica as pastas ocultas em presentes, em falta, inacessíveis e incertas (uma unidade desligada ou uma partilha de rede). Nunca retira entradas por iniciativa própria. A pedido, só as que estão em falta são restauradas, após uma pré-visualização.
- **Cópias:** as cópias ficam em `~/.opencode-tidy/backups/` como `tidy-<data>-<hora>.json` e nunca são substituídas. Para usar uma cópia de outro computador, coloque-a nessa pasta com o nome original e peça para a importar. Uma importação só adiciona caminhos e antes guarda a sua lista atual como `tidy-snapshot-<data>-<hora>.json`. As cópias do Windows só funcionam no Windows; as do Linux ou do macOS, só nesses sistemas.
- **Privacidade:** O fornecedor do modelo recebe as mensagens e os caminhos apresentados na conversa. O Tidy usa o serviço local do OpenCode e não envia dados para servidores externos próprios.
- **Onde funciona:** a ferramenta só funciona no serviço em segundo plano do OpenCode enquanto este escutar apenas neste computador (predefinição) ou no servidor próprio do terminal. Com acesso remoto (`opencode pair --remote`), outro endereço de escuta, um workspace ou um servidor iniciado por SSH, recusa e não altera nada; use aí `/manage-projects`. O Tidy não consegue detetar reencaminhamento de portas nem túneis criados fora do OpenCode. Através deles, as alterações aplicam-se ao computador que executa o OpenCode, não ao seu.

### Skill autónoma

Sem o plugin, por exemplo com uma instalação apenas para o terminal, pode adicionar só a skill. Requer Node.js 24 ou posterior. Transfira [opencode-tidy-skill-0.7.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.7.0/opencode-tidy-skill-0.7.0.zip) e extraia-o para `~/.config/opencode/skills/opencode-tidy/`, de modo que `SKILL.md` fique diretamente nessa pasta (Linux e macOS; depois, Windows PowerShell):

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.7.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.7.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

Esta pasta só foi verificada em Linux; em macOS e Windows não foi verificada. Se definir `XDG_CONFIG_HOME`, use antes `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/`. O OpenCode deteta a skill sem reiniciar. O agente executa com Node.js o auxiliar `tidy.mjs` incluído através da sua ferramenta de shell, por isso o OpenCode pode pedir autorização antes de cada comando. O auxiliar altera as preferências do computador onde é executado e não altera nada numa shell aberta por SSH. Se o plugin também estiver instalado, esta cópia substitui a skill do plugin e o agente continua a usar a ferramenta do plugin. Para atualizar, apague a pasta e volte a executar os comandos acima com o ZIP mais recente. Para remover a skill, apague a pasta.

## Preferências e recuperação

Os clientes locais da mesma conta partilham `~/.opencode-tidy/projects.json`. Este ficheiro, `backups/` e `previews.json` contêm caminhos em texto simples. Mantenha-os privados.

Para pesquisas por nome e seleções em grupo, `~/.opencode-tidy/catalog.json` regista caminhos, nomes, última utilização e data da cópia. Exclui Global, projetos arquivados, remotos e de workspace. O Desktop atualiza a cópia ao carregar os projetos se a lista permitir alterações; o terminal, ao iniciar e com `/manage-projects`. Se eliminar este ficheiro privado, o Tidy volta a criá-lo.

Para repor as escolhas locais, feche os dois clientes, faça uma cópia do ficheiro e substitua o conteúdo por `[]`.

Se o ficheiro ficar danificado, o Tidy mantém a última lista válida e avisa-o. Use **Restaurar preferências do Tidy a partir da cópia** em **Gerir projetos** ou `/recover-tidy`: repõe a última lista guardada pelo Tidy (`projects.json.bak`) e guarda o ficheiro danificado como `projects.json.damaged.<id>`. Estes ficheiros também contêm caminhos. Se ficar um `projects.json.lock` após uma falha, o Tidy remove-o ao fim de um minuto.

Para desinstalar uma cópia local, retire o caminho do plugin das duas configurações. As preferências e as cópias ficam em `~/.opencode-tidy/`, mas o filtro deixa de funcionar.

## Compatibilidade e limites

Testes com projetos temporários em Linux: Desktop 2.7.0 (sem janela, incluindo o pedido de permissão) e terminal 2.7.0. O contrato 1.22 determina a versão mínima do Desktop. Windows e macOS: apenas testes automáticos.

O filtro do Início e do seletor só foi verificado numa versão de desenvolvimento com `Projects.SetOwner`. Definições → Projetos e o histórico do Início continuam visíveis. O terminal filtra projetos; `/sessions` e os resultados de sessões de **Ctrl+O** podem continuar a mostrar conversas.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## Atividade do projeto

[Histórico de alterações](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## Contribuidores

[![Contribuidores](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

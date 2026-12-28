<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>从列表中隐藏项目，保留文件和对话。</strong></p>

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

这款非官方 OpenCode 插件可在终端的 **Ctrl+O** 选择器中隐藏本地项目，并在 Desktop 侧边栏中隐藏相应的会话。已打开的标签页仍可使用。隐藏会保留文件和对话，也不会限制访问权限。

> **Desktop 2.6.4–2.6.7:** 隐藏的项目仍会出现在主页和项目选择器中。要过滤这两个列表，需要 OpenCode 提供支持。 [#72162](https://github.com/anomalyco/opencode/issues/72162)
>
> 使用 Desktop 2.5.1 时请保留 Tidy 0.4.0。Tidy 0.5.0 要求 Desktop 2.6.4 或更高版本。

![管理项目 → 已隐藏 → sandbox](docs/screenshots/en.png)

`sandbox` → **在列表中显示 (1)**

## 安装 · v0.5.0

### 桌面端、终端和聊天

**任选一条命令**。只需在 `opencode.json(c)` 中添加一个全局配置项，即可启用两个客户端和智能体的聊天工具。如果之前安装了本地副本，请先从 `opencode.json(c)` 和 `cli.json` 中移除其路径。

Desktop 会请求 `server-rpc` 权限，以便通过本机 OpenCode 服务读写共享列表。启用前请核实插件来源。更新后可能需要重新授权。

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (固定为此版本)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.5.0
```

卸载时，将之前命令中的 `add` 换成 `remove`。npm 配置项会保持安装时的版本，直到你更新它：

```sh
opencode plugin update opencode-tidy
```

要将 GitHub 配置项切换到更新的版本，请先移除它，再添加新标签。

**从 0.4.0 升级：** 固定了版本的配置项永远不会更新。用 `opencode plugin list` 查看你的配置项，用对应的命令移除它，然后运行上面任一安装命令。 本地列表会保留。使用 0.4.0 隐藏的远程服务器项目会重新显示。

```sh
opencode plugin remove opencode-tidy@0.4.0
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.4.0
```

**仅使用终端：** 无需执行上述命令，只需在 `~/.config/opencode/cli.json` 的 `plugins` 中添加 `"opencode-tidy@0.5.0"`。移除此项即可卸载，替换此项即可升级。这种方式只添加终端命令。如需聊天，请另外安装独立技能（见 **与智能体聊天**）。

### 本地安装

1. 将 [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.5.0.zip) 解压到长期保留的目录，或克隆此版本。已包含所有编译好的入口文件，无需用 npm 安装依赖。

   ```sh
   git clone --branch v0.5.0 https://github.com/itsfinidi/opencode-tidy.git
   ```

2. 在该文件夹中运行安装程序（需要 Node.js 24 或更高版本）。选择 Desktop、终端或两者，检查预览后确认。

   ```sh
   node scripts/install.mjs
   ```

   它会保留其他插件和注释，不会重复添加，会替换旧的 Tidy 条目，并在每个被修改的文件旁保存 `.tidy-backup-<日期>` 备份。

   **手动安装或没有 Node.js 时：** 在使用的每个客户端中，将包含 `package.json` 的文件夹的绝对路径添加到 `plugins`。保留已有条目，并把示例路径换成自己的路径（配置文件路径中的 `~` 表示用户主目录）。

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

3. 保存后，如有需要，执行 `/reload`。升级时替换旧路径，避免加载两份插件。插件 ID 为 `opencode-tidy`。

## 隐藏和恢复

### Desktop

打开 **设置 → 管理项目**，按名称或路径搜索，选中项目并点击 **从列表中移除**。使用 **撤销上次隐藏** 可撤销上次隐藏。以后要恢复项目，请打开 **已隐藏**，勾选项目并点击 **在列表中显示**。启用远程访问时，Desktop 以只读方式应用列表。如果仍要在 Desktop 中更改，请在终端中运行 `/tidy-remote`。

每次最多选择 5000 个项目。如果本地目录超过 5000 条记录，请在终端运行 `/manage-projects` 更新目录。

### Terminal

- `/manage-projects` — 选择项目并确认。每次执行命令后，按 **Ctrl+O** 重新打开列表查看结果。
- `/restore-project` — 将预填的当前目录替换为隐藏项目的**绝对路径**，例如 `/work/sandbox`。全局项目使用 `/`。
- `/undo-hide` — 恢复最近一次 `/manage-projects` 移除的项目。
- `/recover-tidy` — 确认后从备份恢复已损坏的偏好设置。
- `/tidy-remote` — 确认后，允许在 OpenCode 自带的远程访问开启时从 Desktop 更改列表，或停止允许。默认关闭，保存在 `~/.opencode-tidy/settings.json` 中。允许后，能够远程打开 OpenCode 的人也可以查看和更改隐藏列表。智能体的工具仍被禁用。

### 批量清理项目

在 Desktop 中打开**管理项目**，用**显示**缩小列表：**所有项目**、**超过 1 个月未使用**、**超过 3 个月未使用**、**超过 6 个月未使用**、**超过 12 个月未使用**或**找不到文件夹**。然后点击**全选已显示项 (N)**（不会勾选 Global），检查所选项目，再照常从列表中移除。也可以在会话的项目菜单中隐藏或显示单个项目：**隐藏此项目**或**重新显示此项目**。随后出现的**已从列表中隐藏**提示带有**撤销**按钮。在终端中使用 `/manage-projects`。

在聊天中可以说“隐藏 /tmp 下的所有项目”或“隐藏我 3 个月没用过的项目”。代理会列出它将隐藏的每个项目及总数，以及跳过的项目（已隐藏，或找不到、无法读取文件夹），并等待你在单独的消息中确认。Global 从不包含在内。这需要项目列表的本地副本（见**偏好设置和恢复**）。如果副本缺失或过旧，代理会请你打开 Desktop 或运行 `/manage-projects`。

### 删除会话（可选）

仅限终端，默认关闭。在 `/manage-projects` 中选择一个本地项目，再选择 **同时永久删除此项目的会话**。 Tidy 会统计该文件夹中的全部会话（包括已归档会话和子会话），并显示文件夹和总数再次确认。只有在项目隐藏后才会删除。**已删除的会话无法恢复**：撤销仅恢复可见性。项目文件不会被改动。

如果有会话正在运行或已打开、某个会话属于其他文件夹，或无法读取完整列表，Tidy 不会删除任何内容。Global、远程服务器和带有工作树的项目不提供此选项。

## 与智能体聊天

插件为 OpenCode 的智能体提供 `tidy_visibility` 工具和 `opencode-tidy` 技能。`opencode.json(c)` 中的任何 Tidy 配置项都会添加它们，包括本地安装程序的 Desktop 配置项。用你自己的话提问即可，例如：

- “哪些项目被隐藏了？”
- “隐藏这个项目”或“隐藏 /work/sandbox”
- “重新显示 sandbox”或“恢复所有隐藏的项目”
- “哪些隐藏的文件夹已经不存在了？”
- “保存一份隐藏项目的副本”或“导入 tidy-20261215-103000.json”
- “我最近没用过哪些项目？”
- “隐藏 /tmp 下的所有项目”或“隐藏我 3 个月没用过的项目”

须知：

- **名称：** 安装插件后，智能体知道你正在聊天的项目和隐藏列表。智能体也会在本地副本中精确匹配名称。找不到时请提供绝对路径。如果一个名称匹配多个项目，它会全部列出并询问。Tidy 从不读取你的对话来查找项目。只有你明确提到 Global 时才会包含它。
- **确认：** 单个项目会立即更改。对于多个项目、缺失的文件夹或导入，智能体会先列出每个路径和总数，然后等待你在另一条消息中确认。你拒绝时不会有任何更改。如果列表在此期间发生变化或超过 10 分钟，同样不会更改，智能体会显示新的预览。
- **撤销：** 聊天中的更改不属于 **撤销上次隐藏** 或 `/undo-hide`。请改为要求相反的操作：恢复已隐藏的项目，或再次隐藏。智能体从不删除会话或文件；可选的会话删除只存在于 `/manage-projects` 中，并需要单独确认。
- **界面显示：** Desktop 通常几秒内就会更新，每分钟还会重新检查一次。请在终端重新打开 **Ctrl+O**。两个客户端都需要在同一台计算机上启用插件。
- **缺失的文件夹：** 检查会将隐藏的文件夹分为存在、缺失、无法访问和不确定（已断开的驱动器或网络共享）。它从不自行删除条目。如你要求，只会在预览后恢复缺失的条目。
- **副本：** 副本保存在 `~/.opencode-tidy/backups/` 中，文件名为 `tidy-<日期>-<时间>.json`，从不覆盖。要使用另一台计算机上的副本，请以原文件名放入该文件夹，然后要求导入。导入只会添加路径，并会先将当前列表保存为 `tidy-snapshot-<日期>-<时间>.json`。在 Windows 上创建的副本只能在 Windows 上使用；Linux 或 macOS 的副本只能在这些系统上使用。
- **隐私：** 聊天消息和智能体显示的路径会发送给模型提供商。Tidy 使用本地 OpenCode 服务，不会将数据发送到自有的外部服务器。
- **适用范围：** 该工具只在 OpenCode 后台服务仅监听本机时（默认）或在终端自己的服务器中工作。如果启用了远程访问（`opencode pair --remote`）、使用其他监听地址、工作区（workspace）或通过 SSH 启动的服务器，它会拒绝且不做任何更改；请在那台计算机上使用 `/manage-projects`。Tidy 无法检测在 OpenCode 之外设置的端口转发或隧道。经由它们进行的更改会作用于运行 OpenCode 的计算机，而不是你的计算机。

### 独立技能

没有插件时（例如仅使用终端），可以只添加技能。需要 Node.js 24 或更高版本。下载 [opencode-tidy-skill-0.5.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.5.0/opencode-tidy-skill-0.5.0.zip)，解压到 `~/.config/opencode/skills/opencode-tidy/`，使 `SKILL.md` 直接位于该文件夹中（先是 Linux 和 macOS，然后是 Windows PowerShell）：

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.5.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.5.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

该文件夹仅在 Linux 上验证过，在 macOS 和 Windows 上尚未验证。如果设置了 `XDG_CONFIG_HOME`，请改用 `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/`。OpenCode 无需重启即可识别该技能。智能体会通过 shell 工具用 Node.js 运行附带的辅助程序 `tidy.mjs`，因此 OpenCode 可能会在每条命令前请求许可。辅助程序会更改其所在计算机上的偏好设置；在通过 SSH 打开的 shell 中，它不做任何更改。如果同时安装了插件，此副本会替代插件自带的技能，而智能体仍使用插件的工具。更新时，先删除该文件夹，再用新的 ZIP 重新运行上面的命令。要移除技能，删除该文件夹即可。

## 偏好设置和恢复

同一账户的本地客户端共享 `~/.opencode-tidy/projects.json`。此文件、`backups/` 和 `previews.json` 都包含明文路径，请妥善保管。

为了按名称查找和批量选择，`~/.opencode-tidy/catalog.json` 会记录路径、名称、上次使用时间和副本日期，不包含 Global、已归档项目、远程项目或工作区项目。列表可写时，Desktop 在加载项目时更新副本；终端在启动和执行 `/manage-projects` 时更新。删除此私有文件后，Tidy 会重新创建它。

要重置本地选择，请关闭两个客户端，备份文件，然后将内容替换为 `[]`。如果异常退出后残留 `projects.json.lock`，请仅在两个客户端都关闭后将其移走。

如果文件损坏，Tidy 会保留最后一份有效列表并提示你。在 **管理项目** 中使用 **从备份恢复 Tidy 偏好设置** 或执行 `/recover-tidy`：它会恢复 Tidy 最后保存的列表（`projects.json.bak`），并将损坏的文件保留为 `projects.json.damaged.<id>`。这些文件同样包含路径。如果 `projects.json.lock` 一直存在，Tidy 会短暂重试，然后提示你关闭其他客户端。

卸载本地副本时，从两处配置中移除插件路径。偏好设置和副本会保留在 `~/.opencode-tidy/` 中，但过滤将停止。

## 兼容性与限制

使用临时项目在 Linux 上测试了 Desktop 2.6.7（无窗口模式，包含权限提示）和终端 2.6.6。Desktop 最低版本取决于插件接口版本 1.22。Windows 和 macOS 仅进行自动化测试。

主页和选择器的过滤功能只在支持 `Projects.SetOwner` 的开发版上验证过。设置 → 项目和主页的会话记录仍然可见。终端会过滤项目，`/sessions` 和 **Ctrl+O** 中的会话结果仍可能显示对话。

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## 项目动态

[更新日志](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## 贡献者

[![贡献者](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

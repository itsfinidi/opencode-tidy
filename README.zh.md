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

项目已完成，还想保留历史记录？这款非官方 OpenCode 插件可以过滤首页、新会话的项目选择器、设置 → 项目以及本地终端中的项目列表。会话仍可搜索。隐藏项目**不会限制访问权限**。 删除项目的会话是单独的可选步骤，默认关闭。

![项目管理器中已选中 sandbox，未勾选永久删除会话的选项](docs/screenshots/en.png)

*按图中设置从列表移除 `sandbox` 时，文件和对话都会保留。*

## 安装 · v0.2.1

### 桌面端和终端

**任选一条命令**。OpenCode 只需在 `opencode.json(c)` 中添加一个全局配置项即可启用两个客户端。如果之前安装了本地副本，请先从 `opencode.json(c)` 和 `cli.json` 中移除其路径。

**GitHub**
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.2.1
```

**[npm](https://www.npmjs.com/package/opencode-tidy/v/0.2.1)** (在注册表发布后)
```sh
opencode plugin add opencode-tidy@0.2.1
```

卸载时，将之前命令中的 `add` 换成 `remove`。升级时，先移除旧配置项，再安装新版本。

**仅使用终端：** 无需执行上述命令，只需在 `~/.config/opencode/cli.json` 的 `plugins` 中添加 `"opencode-tidy@0.2.1"`。移除此项即可卸载。

### 本地安装

1. 将 [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.2.1.zip) 解压到长期保留的目录，或克隆此版本。已包含两个编译好的入口文件，无需用 npm 安装依赖。

   ```sh
   git clone --branch v0.2.1 https://github.com/itsfinidi/opencode-tidy.git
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

打开**设置 → 管理项目**，按名称、路径或服务器搜索。勾选一个或多个项目，点击**从列表中移除**。要恢复项目，请通过**添加项目**重新选择原文件夹。 **撤销上次隐藏** 可恢复最近一次移除的项目。

### Terminal

- `/manage-projects` — 选择项目并确认。每次执行命令后，按 **Ctrl+O** 重新打开列表查看结果。
- `/restore-project` — 将预填的当前目录替换为隐藏项目的**绝对路径**，例如 `/work/sandbox`。全局项目使用 `/`。
- `/undo-hide` — 恢复最近一次 `/manage-projects` 移除的项目。
- `/recover-tidy` — 确认后从备份恢复已损坏的偏好设置。

### 删除会话（可选）

默认关闭。移除**单个本地项目**时，可在 Desktop 中勾选 **同时永久删除此项目的会话**，或在 `/manage-projects` 中选择项目后选择该选项。Tidy 会统计该文件夹中的全部会话（包括已归档会话和子会话），并显示文件夹和总数再次确认。只有在项目隐藏后才会删除。**已删除的会话无法恢复**：撤销仅恢复可见性。项目文件不会被改动。

如果有会话正在运行或已打开、某个会话属于其他文件夹，或无法读取完整列表，Tidy 不会删除任何内容。Global、远程服务器和带有工作树的项目不提供此选项。

## 偏好设置和恢复

同一账户的本地客户端共用 `~/.opencode-tidy/projects.json`。其中以明文保存路径，请勿公开。Desktop 单独保存远程项目的选择。升级后先打开 Desktop，以便在文件不存在时用已保存的偏好设置初始化。已有文件优先。

要重置本地选择，请关闭两个客户端，备份文件，然后将内容替换为 `[]`。如果异常退出后残留 `projects.json.lock`，请仅在两个客户端都关闭后将其移走。

如果文件损坏，Tidy 会保留最后一份有效列表并提示你。在 **管理项目** 中使用 **从备份恢复 Tidy 偏好设置** 或执行 `/recover-tidy`：它会恢复 Tidy 最后保存的列表（`projects.json.bak`），并将损坏的文件保留为 `projects.json.damaged.<id>`。这些文件同样包含路径。如果 `projects.json.lock` 一直存在，Tidy 会短暂重试，然后提示你关闭其他客户端。

卸载本地副本时，从两处配置中移除插件路径。偏好设置可能会保留，但过滤将停止。

## 兼容性与限制

手动验证：Linux（Desktop 和终端 2.5.1）、Windows（Desktop 2.5.1，终端 2.4.2 和 2.5.1）。macOS 仅配置了自动化测试。测试模拟客户端，不覆盖完整界面。 撤销、删除会话、恢复和安装程序还在 Linux（Desktop 和终端 2.5.1）上用一次性配置文件做过手动验证；Windows 和 macOS 目前仅通过模拟测试验证。

Desktop 依赖界面选择器，并临时拦截文件夹查找。更新或取消操作可能影响恢复，请重试或使用本地命令。名称有歧义的项目可能仍然可见。终端过滤内存中的共享列表，请使用本地服务器。远程连接和 Git 工作树尚未全面验证。

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## 项目动态

[更新日志](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## 贡献者

[![贡献者](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>一覧からプロジェクトを非表示に。ファイルと会話はそのまま。</strong></p>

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

完了したプロジェクトの履歴を残したいときに使える、OpenCode の非公式プラグインです。ホーム、新規セッションのプロジェクト選択画面、設定 → プロジェクト、ローカル端末の一覧を絞り込みます。セッションは引き続き検索できます。非表示にしても**アクセスは制限されません**。

![サンプルのフォルダーを一つ選択したプロジェクト管理画面](docs/screenshots/en.png)

*サンプルのフォルダーを一つ選択したプロジェクト管理画面*

## インストール · v0.1.0

1. [ZIP](https://github.com/FinidiDevSp/opencode-tidy/archive/refs/tags/v0.1.0.zip) を常設のフォルダーに展開するか、このバージョンをクローンします。ビルド済みのファイルが両方とも含まれているため、npm でのインストールは不要です。

   ```sh
   git clone --branch v0.1.0 https://github.com/FinidiDevSp/opencode-tidy.git
   ```

2. 使用する各クライアントで、`package.json` があるフォルダーの絶対パスを `plugins` に追加します。既存の項目は残し、例のパスを実際のパスに置き換えてください（設定ファイルのパスの `~` はホームディレクトリです）。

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

3. 保存し、必要なら `/reload` を実行します。更新時は二重に読み込まないよう、以前のパスを置き換えます。プラグイン ID は `opencode-tidy` です。

## 非表示と復元

### Desktop

**設定 → プロジェクトの管理**を開き、名前、パス、サーバーで検索します。一つ以上の項目を選び、**一覧から削除**を押します。復元するには**プロジェクトを追加**で元のフォルダーを選び直します。

### Terminal

- `/manage-projects` — プロジェクトを選んで確定します。各コマンドの実行後に **Ctrl+O** で一覧を開き直してください。
- `/restore-project` — 入力済みの現在のフォルダーを、非表示にしたプロジェクトの**絶対パス**（例：`/work/sandbox`）に置き換えます。グローバルには `/` を使います。

## 設定と復旧

同じアカウントのローカルクライアントは `~/.opencode-tidy/projects.json` を共有します。パスが平文で含まれるため公開しないでください。Desktop はリモートの選択を別に保存します。更新後は最初に Desktop を開くと、ファイルがない場合に保存済みの設定から作成されます。既存のファイルが優先されます。

ローカルの選択をリセットするには、両クライアントを閉じ、バックアップを取ってから内容を `[]` に変更します。異常終了後に `projects.json.lock` が残った場合は、両方を閉じてから移動してください。

アンインストールするには、両方の設定からプラグインのパスを削除します。設定が残ってもフィルターは停止します。

## 互換性と制限

手動確認済み：Linux（Desktop と端末 2.5.1）、Windows（Desktop 2.5.1、端末 2.4.2 と 2.5.1）。macOS は自動テストの設定のみです。テストではクライアントを模擬しており、画面全体は検証していません。

Desktop は画面のセレクターに依存し、フォルダー検索を一時的に仲介します。更新やキャンセル後に復元できない場合は再試行するか、ローカルコマンドを使ってください。同名の項目が表示されたままになることがあります。端末はメモリ内の共有リストを絞り込むので、ローカルサーバーを使ってください。リモート接続とワークツリーは十分に検証されていません。

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## プロジェクトの動向

[変更履歴](CHANGELOG.md) · [Releases](https://github.com/FinidiDevSp/opencode-tidy/releases) · [Commits](https://github.com/FinidiDevSp/opencode-tidy/commits/main/) · [Pulse](https://github.com/FinidiDevSp/opencode-tidy/pulse) · [★](https://github.com/FinidiDevSp/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=FinidiDevSp/opencode-tidy&type=Date)](https://star-history.com/#FinidiDevSp/opencode-tidy&Date)

## 貢献者

[![貢献者](https://contrib.rocks/image?repo=FinidiDevSp/opencode-tidy)](https://github.com/FinidiDevSp/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/FinidiDevSp/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/FinidiDevSp/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

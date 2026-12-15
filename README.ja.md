<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>一覧からプロジェクトを非表示に。ファイルと会話はそのまま。</strong></p>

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

完了したプロジェクトの履歴を残したいときに使える、OpenCode の非公式プラグインです。ホーム、新規セッションのプロジェクト選択画面、設定 → プロジェクト、ローカル端末の一覧を絞り込みます。セッションは引き続き検索できます。非表示にしても**アクセスは制限されません**。 プロジェクトのセッション削除は別の任意の手順で、既定ではオフです。

![プロジェクト管理画面で sandbox を選択し、セッションの完全削除は未選択](docs/screenshots/en.png)

*この設定で一覧から `sandbox` を削除しても、ファイルと会話は保持されます。*

## インストール · v0.2.1

### デスクトップとターミナル

次のコマンドの**どちらか一方**を実行します。OpenCode は `opencode.json(c)` のグローバル設定 1 件で両方のクライアントを有効にします。ローカル版から切り替える場合は、先に `opencode.json(c)` と `cli.json` から以前のパスを削除してください。

**GitHub**
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.2.1
```

**[npm](https://www.npmjs.com/package/opencode-tidy/v/0.2.1)** (レジストリでの公開後)
```sh
opencode plugin add opencode-tidy@0.2.1
```

アンインストールするには、使用したコマンドの `add` を `remove` に置き換えます。更新時は古い設定項目を削除し、新しいバージョンをインストールします。

**ターミナルのみ：** 上記のコマンドの代わりに、`~/.config/opencode/cli.json` の `plugins` に `"opencode-tidy@0.2.1"` を追加します。アンインストールするにはこの項目を削除します。

### ローカルインストール

1. [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.2.1.zip) を常設のフォルダーに展開するか、このバージョンをクローンします。ビルド済みのファイルが両方とも含まれているため、npm でのインストールは不要です。

   ```sh
   git clone --branch v0.2.1 https://github.com/itsfinidi/opencode-tidy.git
   ```

2. そのフォルダーでインストーラーを実行します（Node.js 24 以降）。Desktop、端末、または両方を選び、プレビューを確認して確定します。

   ```sh
   node scripts/install.mjs
   ```

   他のプラグインとコメントは残り、二重に追加されることはありません。古い Tidy の項目は置き換えられ、変更した各ファイルの横に `.tidy-backup-<日付>` のバックアップが保存されます。

   **手動で行う場合、または Node.js がない場合：** 使用する各クライアントで、`package.json` があるフォルダーの絶対パスを `plugins` に追加します。既存の項目は残し、例のパスを実際のパスに置き換えてください（設定ファイルのパスの `~` はホームディレクトリです）。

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

**設定 → プロジェクトの管理**を開き、名前、パス、サーバーで検索します。一つ以上の項目を選び、**一覧から削除**を押します。復元するには**プロジェクトを追加**で元のフォルダーを選び直します。 **直前の非表示を取り消す** で直前に削除したプロジェクトを戻せます。

### Terminal

- `/manage-projects` — プロジェクトを選んで確定します。各コマンドの実行後に **Ctrl+O** で一覧を開き直してください。
- `/restore-project` — 入力済みの現在のフォルダーを、非表示にしたプロジェクトの**絶対パス**（例：`/work/sandbox`）に置き換えます。グローバルには `/` を使います。
- `/undo-hide` — 直前の `/manage-projects` で削除したプロジェクトを戻します。
- `/recover-tidy` — 確認後、破損した設定をバックアップから復元します。

### セッションの削除（任意）

既定ではオフです。**ローカルプロジェクトを 1 つだけ**削除するとき、Desktop では **このプロジェクトのセッションも完全に削除する** をオンにし、端末では `/manage-projects` でプロジェクトを選んだ後にこのオプションを選びます。Tidy はそのフォルダーのセッションをアーカイブ済みとサブセッションも含めてすべて数え、フォルダーと件数を示して再確認します。削除はプロジェクトを非表示にした後に行われます。**削除したセッションは復元できません**。取り消しで戻るのは表示だけです。プロジェクトのファイルには一切触れません。

実行中または開いているセッションがある場合、別のフォルダーに属するセッションがある場合、一覧をすべて読み取れない場合、Tidy は何も削除しません。Global、リモートサーバー、ワークツリーのあるプロジェクトでは使えません。

## 設定と復旧

同じアカウントのローカルクライアントは `~/.opencode-tidy/projects.json` を共有します。パスが平文で含まれるため公開しないでください。Desktop はリモートの選択を別に保存します。更新後は最初に Desktop を開くと、ファイルがない場合に保存済みの設定から作成されます。既存のファイルが優先されます。

ローカルの選択をリセットするには、両クライアントを閉じ、バックアップを取ってから内容を `[]` に変更します。異常終了後に `projects.json.lock` が残った場合は、両方を閉じてから移動してください。

ファイルが破損した場合、Tidy は最後の有効な一覧を保持して警告します。**プロジェクトの管理** の **バックアップから Tidy の設定を復元** または `/recover-tidy` を使うと、Tidy が最後に保存した一覧（`projects.json.bak`）を復元し、破損したファイルを `projects.json.damaged.<id>` として残します。これらのファイルにもパスが含まれます。`projects.json.lock` が残る場合、Tidy は少し再試行した後、他のクライアントを閉じるよう案内します。

ローカル版をアンインストールするには、両方の設定からプラグインのパスを削除します。設定が残ってもフィルターは停止します。

## 互換性と制限

手動確認済み：Linux（Desktop と端末 2.5.1）、Windows（Desktop 2.5.1、端末 2.4.2 と 2.5.1）。macOS は自動テストの設定のみです。テストではクライアントを模擬しており、画面全体は検証していません。 取り消し、セッションの削除、復元、インストーラーは、Linux（Desktop と端末 2.5.1）で使い捨てのプロファイルを使って手動でも確認しました。Windows と macOS は現時点で模擬テストのみです。

Desktop は画面のセレクターに依存し、フォルダー検索を一時的に仲介します。更新やキャンセル後に復元できない場合は再試行するか、ローカルコマンドを使ってください。同名の項目が表示されたままになることがあります。端末はメモリ内の共有リストを絞り込むので、ローカルサーバーを使ってください。リモート接続とワークツリーは十分に検証されていません。

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## プロジェクトの動向

[変更履歴](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## 貢献者

[![貢献者](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

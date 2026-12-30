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

この非公式 OpenCode プラグインは、ターミナルの **Ctrl+O** でローカルプロジェクトを、Desktop のサイドバーでそのセッションを非表示にします。開いているタブはそのまま使えます。ファイル、会話、アクセス権は変わりません。

> **Desktop 2.6.4–2.7.0:** 非表示のプロジェクトはホームとプロジェクト選択画面には引き続き表示されます。これらの一覧を絞り込むには OpenCode 側の対応が必要です。 [#72162](https://github.com/anomalyco/opencode/issues/72162)
>
> Desktop 2.5.1 では Tidy 0.4.0 を使い続けてください。Tidy 0.7.0 には Desktop 2.6.4 以降が必要です。

![プロジェクトの管理 → 非表示 → sandbox](docs/screenshots/en.png)

`sandbox` → **一覧に表示 (1)**

## インストール · v0.7.0

### デスクトップ、ターミナル、チャット

次のコマンドの**どちらか一方**を実行します。`opencode.json(c)` のグローバル設定 1 件で、両方のクライアントとエージェントのチャット用ツールが有効になります。ローカル版から切り替える場合は、先に `opencode.json(c)` と `cli.json` から以前のパスを削除してください。

Desktop はローカルの OpenCode サービス経由で共有リストを読み書きするために `server-rpc` 権限を求めます。有効にする前にプラグインの入手元を確認してください。更新後に再度許可が必要になる場合があります。

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (このリリースに固定)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.7.0
```

アンインストールするには、使用したコマンドの `add` を `remove` に置き換えます。npm の設定項目は、更新するまでインストールしたバージョンのままです：

```sh
opencode plugin update opencode-tidy
```

GitHub の設定項目を新しいリリースに切り替えるには、削除してから新しいタグを追加します。

**0.4.0 からの更新：** バージョンを固定した設定項目は更新されません。`opencode plugin list` で現在の項目を確認し、対応するコマンドで削除してから、上のインストールコマンドのいずれかを実行します。 ローカルの一覧は保持されます。0.4.0 で非表示にしたリモートサーバーのプロジェクトは再び表示されます。

```sh
opencode plugin remove opencode-tidy@0.4.0
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.4.0
```

**ターミナルのみ：** 上記のコマンドの代わりに、`~/.config/opencode/cli.json` の `plugins` に `"opencode-tidy@0.7.0"` を追加します。アンインストールするにはこの項目を削除し、更新するには置き換えます。この方法で追加されるのはターミナルのコマンドだけです。チャットを使うには、独立したスキルもインストールしてください（**エージェントとのチャット** を参照）。

### ローカルインストール

1. [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.7.0.zip) を常設のフォルダーに展開するか、このバージョンをクローンします。ビルド済みのファイルがすべて含まれているため、npm でのインストールは不要です。

   ```sh
   git clone --branch v0.7.0 https://github.com/itsfinidi/opencode-tidy.git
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

**設定 → プロジェクトの管理** を開き、名前またはパスで検索し、対象を選んで **一覧から削除** を押します。**直前の非表示を取り消す** で直前の操作を取り消せます。後から戻すには **非表示** を開き、対象を選んで **一覧に表示** を押します。リモートアクセスが有効なときは、Desktop では一覧が読み取り専用になります。それでも Desktop から変更したい場合は、ターミナルで `/tidy-remote` を実行します。

一度に選択できるのは 5,000 件までです。ローカルカタログが 5,000 件を超える場合は、ターミナルで `/manage-projects` を実行して更新してください。

### Terminal

- `/manage-projects` — プロジェクトを選んで確定します。各コマンドの実行後に **Ctrl+O** で一覧を開き直してください。
- `/restore-project` — 入力済みの現在のフォルダーを、非表示にしたプロジェクトの**絶対パス**（例：`/work/sandbox`）に置き換えます。グローバルには `/` を使います。
- `/undo-hide` — 直前の `/manage-projects` で削除したプロジェクトを戻します。
- `/recover-tidy` — 確認後、破損した設定をバックアップから復元します。
- `/tidy-remote` — 確認後、OpenCode のリモートアクセスが有効な間も Desktop からの変更を許可します。もう一度実行すると取り消せます。許可は 1 時間有効です。既定ではオフで、`~/.opencode-tidy/settings.json` に保存されます。許可すると、OpenCode をリモートで開ける人も非表示の一覧を見たり変更したりできます。エージェントのツールは引き続き使えません。

### 多数のプロジェクトを整理する

Desktop で**プロジェクトの管理**を開き、**表示**で一覧を絞り込みます：**すべてのプロジェクト**、**1 か月を超えて未使用**、**3 か月を超えて未使用**、**6 か月を超えて未使用**、**12 か月を超えて未使用**、**フォルダーが見つかりません**。次に**表示中をすべて選択 (N)** をクリックし（Global は選択されません）、選択内容を確認して、いつもどおり一覧から削除します。セッションのプロジェクトメニューから 1 件だけ非表示または再表示することもできます：**このプロジェクトを非表示にする**、**このプロジェクトを再表示する**。**一覧から非表示にしました**という通知には**元に戻す**ボタンがあります。ターミナルでは `/manage-projects` を使います。

チャットでは「/tmp 以下をすべて非表示にして」や「3 か月使っていないプロジェクトを非表示にして」と頼めます。エージェントは非表示にするプロジェクトとその件数、スキップするもの（すでに非表示、またはフォルダーが見つからない・読み取れない）をすべて示し、別のメッセージでの確認を待ちます。Global は含まれません。これにはプロジェクト一覧のローカルコピーが必要です（**設定と復旧**を参照）。コピーがない、または古い場合、エージェントは Desktop を開くか `/manage-projects` を実行するよう求めます。

### セッションの削除（任意）

ターミナル専用で、既定ではオフです。`/manage-projects` でローカルプロジェクトを 1 つ選び、**このプロジェクトのセッションも完全に削除する** を選択します。 Tidy はそのフォルダーのセッションをアーカイブ済みとサブセッションも含めてすべて数え、フォルダーと件数を示して再確認します。削除はプロジェクトを非表示にした後に行われます。**削除したセッションは復元できません**。取り消しで戻るのは表示だけです。プロジェクトのファイルには一切触れません。

実行中または開いているセッションがある場合、別のフォルダーに属するセッションがある場合、一覧をすべて読み取れない場合、Tidy は何も削除しません。Global、リモートサーバー、ワークツリーのあるプロジェクトでは使えません。

## エージェントとのチャット

プラグインは OpenCode のエージェントに `tidy_visibility` ツールと `opencode-tidy` スキルを提供します。`opencode.json(c)` にある Tidy の設定項目であれば、ローカルインストーラーの Desktop 用項目も含め、どれでも追加されます。普段の言葉で頼んでください。例：

- 「非表示のプロジェクトは？」
- 「このプロジェクトを非表示にして」または「/work/sandbox を非表示にして」
- 「sandbox をまた表示して」または「非表示のプロジェクトをすべて戻して」
- 「もう存在しない非表示フォルダーは？」
- 「非表示プロジェクトのコピーを保存して」または「tidy-20261215-103000.json をインポートして」
- 「最近使っていないプロジェクトは？」
- 「/tmp 以下をすべて非表示にして」または「3 か月使っていないプロジェクトを非表示にして」

知っておくこと：

- **名前：** プラグインがあれば、エージェントはチャット中のプロジェクトと非表示の一覧を把握しています。ローカルコピー内の名前とも完全一致で照合します。見つからない場合は絶対パスを指定してください。名前が複数のプロジェクトに一致する場合は、すべて表示してどれかを尋ねます。Tidy がプロジェクトを探すために会話を読むことはありません。Global は名前を挙げた場合にだけ対象になります。
- **確認：** 1 件のプロジェクトはすぐに変更されます。複数のプロジェクト、存在しないフォルダー、インポートの場合、エージェントはまずすべてのパスと件数を示し、別のメッセージでの承認を待ちます。断れば何も変わりません。その間に一覧が変わった場合や 10 分が過ぎた場合も何も変わらず、エージェントが新しいプレビューを示します。承認後、すべてを自動承認する設定にしていなければ、プラグインの求めに応じて OpenCode も許可を確認します。
- **取り消し：** チャットでの変更は **直前の非表示を取り消す** や `/undo-hide` の対象外です。代わりに逆の操作（非表示にしたものを戻す、または再び非表示にする）を頼んでください。エージェントがセッションやファイルを削除することはありません。任意のセッション削除は `/manage-projects` にのみあり、個別の確認が必要です。
- **画面表示：** 通常、Desktop は数秒で更新され、毎分再確認します。ターミナルでは **Ctrl+O** を開き直してください。同じコンピューターの両クライアントでプラグインを有効にする必要があります。
- **存在しないフォルダー：** 確認では、非表示のフォルダーを「存在」「存在しない」「アクセス不可」「不確か」（接続されていないドライブやネットワーク共有）に分類します。項目を勝手に削除することはありません。頼まれた場合だけ、プレビューの後に「存在しない」項目を戻します。
- **コピー：** コピーは `~/.opencode-tidy/backups/` に `tidy-<日付>-<時刻>.json` として保存され、上書きされることはありません。別のコンピューターのコピーを使うには、元の名前のままこのフォルダーに置き、インポートを頼みます。インポートはパスを追加するだけで、その前に現在の一覧を `tidy-snapshot-<日付>-<時刻>.json` として保存します。Windows で作ったコピーは Windows でのみ、Linux や macOS のコピーはそれらのシステムでのみ使えます。
- **プライバシー：** チャットの内容と表示されたパスはモデル提供元に送られます。Tidy はローカルの OpenCode サービスを使用し、独自の外部サーバーにはデータを送りません。
- **動作する環境：** このツールが動くのは、OpenCode のバックグラウンドサービスがこのコンピューターでのみ待ち受けている場合（既定）か、ターミナル専用のサーバーの場合だけです。リモートアクセス（`opencode pair --remote`）、別の待ち受けアドレス、ワークスペース、SSH 経由で起動したサーバーでは拒否し、何も変更しません。その場合は、そのコンピューターで `/manage-projects` を使ってください。OpenCode の外で設定したポート転送やトンネルは Tidy では検出できません。それらを経由した場合、変更は自分のコンピューターではなく OpenCode を実行しているコンピューターに適用されます。

### 独立したスキル

プラグインがない場合（ターミナルのみのインストールなど）は、スキルだけを追加できます。Node.js 24 以降が必要です。[opencode-tidy-skill-0.7.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.7.0/opencode-tidy-skill-0.7.0.zip) をダウンロードし、`SKILL.md` がフォルダーの直下に来るように `~/.config/opencode/skills/opencode-tidy/` に展開します（Linux と macOS、その次に Windows PowerShell）：

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.7.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.7.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

このフォルダーは Linux でのみ確認済みで、macOS と Windows では未確認です。`XDG_CONFIG_HOME` を設定している場合は、代わりに `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/` を使います。OpenCode は再起動しなくてもスキルを認識します。エージェントは同梱のヘルパー `tidy.mjs` を shell ツール経由で Node.js で実行するため、OpenCode がコマンドごとに許可を求めることがあります。ヘルパーは実行したコンピューターの設定を変更します。SSH で開いたシェルでは何も変更しません。プラグインもインストールされている場合、このコピーがプラグインのスキルの代わりに使われ、エージェントは引き続きプラグインのツールを使います。更新するには、フォルダーを削除してから、新しい ZIP で上のコマンドをもう一度実行します。スキルを削除するには、フォルダーを削除します。

## 設定と復旧

同じアカウントのローカルクライアントは `~/.opencode-tidy/projects.json` を共有します。このファイルと `backups/`、`previews.json` にはパスが平文で含まれるため、公開しないでください。

名前検索と一括選択のため、`~/.opencode-tidy/catalog.json` にパス、名前、最終使用日時、コピー日時が保存されます。Global、アーカイブ済み、リモート、ワークスペースのプロジェクトは除外されます。Desktop は書き込み可能な場合にプロジェクトの読み込み時に、ターミナルは起動時と `/manage-projects` 実行時に更新します。この非公開ファイルを削除しても Tidy が再作成します。

ローカルの選択をリセットするには、両クライアントを閉じ、バックアップを取ってから内容を `[]` に変更します。

ファイルが破損した場合、Tidy は最後の有効な一覧を保持して警告します。**プロジェクトの管理** の **バックアップから Tidy の設定を復元** または `/recover-tidy` を使うと、Tidy が最後に保存した一覧（`projects.json.bak`）を復元し、破損したファイルを `projects.json.damaged.<id>` として残します。これらのファイルにもパスが含まれます。異常終了後に `projects.json.lock` が残った場合、Tidy は 1 分後に削除します。

ローカル版をアンインストールするには、両方の設定からプラグインのパスを削除します。設定とコピーは `~/.opencode-tidy/` に残りますが、フィルターは停止します。

## 互換性と制限

Linux のテスト用プロジェクトで Desktop 2.7.0（ヘッドレス、権限の確認を含む）とターミナル 2.7.0 を確認しました。Desktop の最低バージョンはプラグイン契約 1.22 に基づきます。Windows と macOS は自動テストのみです。

ホームとプロジェクト選択画面の絞り込みは `Projects.SetOwner` 対応の開発版でのみ確認しました。設定 → プロジェクトとホームのセッション履歴には引き続き表示されます。ターミナルの絞り込み対象はプロジェクトで、`/sessions` と **Ctrl+O** のセッション結果には会話が表示されることがあります。

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## プロジェクトの動向

[変更履歴](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## 貢献者

[![貢献者](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

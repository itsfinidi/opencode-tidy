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

完了したプロジェクトの履歴を残したいときに使える、OpenCode の非公式プラグインです。ホーム、新規セッションのプロジェクト選択画面、設定 → プロジェクト、ローカル端末の一覧を絞り込みます。Desktop では、非表示にしたプロジェクトのセッションもホームと最近のセッション一覧から消えますが、文字を入力して検索すれば見つかります。非表示にしても**アクセスは制限されません**。 プロジェクトのセッション削除は別の任意の手順で、既定ではオフです。

> **OpenCode 2.6：** Desktop 2.6 では Tidy の Desktop 部分が読み込まれなくなりました。ターミナルとエージェントは引き続き使えます。詳しくは [#7](https://github.com/itsfinidi/opencode-tidy/issues/7) を参照してください。

![プロジェクト管理画面で sandbox を選択し、セッションの完全削除は未選択](docs/screenshots/en.png)

*この設定で一覧から `sandbox` を削除しても、ファイルと会話は保持されます。*

## インストール · v0.4.0

### デスクトップ、ターミナル、チャット

次のコマンドの**どちらか一方**を実行します。`opencode.json(c)` のグローバル設定 1 件で、両方のクライアントとエージェントのチャット用ツールが有効になります。ローカル版から切り替える場合は、先に `opencode.json(c)` と `cli.json` から以前のパスを削除してください。

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (このリリースに固定)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.4.0
```

アンインストールするには、使用したコマンドの `add` を `remove` に置き換えます。npm の設定項目は、更新するまでインストールしたバージョンのままです：

```sh
opencode plugin update opencode-tidy
```

GitHub の設定項目を新しいリリースに切り替えるには、削除してから新しいタグを追加します。

**0.3.1 からの更新：** バージョンを固定した設定項目は更新されません。`opencode plugin list` で現在の項目を確認し、対応するコマンドで削除してから、上のインストールコマンドのいずれかを実行します。非表示にしたプロジェクトはそのまま残ります。

```sh
opencode plugin remove opencode-tidy@0.3.1
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.3.1
```

**ターミナルのみ：** 上記のコマンドの代わりに、`~/.config/opencode/cli.json` の `plugins` に `"opencode-tidy@0.4.0"` を追加します。アンインストールするにはこの項目を削除し、更新するには置き換えます。この方法で追加されるのはターミナルのコマンドだけです。チャットを使うには、独立したスキルもインストールしてください（**エージェントとのチャット** を参照）。

### ローカルインストール

1. [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.4.0.zip) を常設のフォルダーに展開するか、このバージョンをクローンします。ビルド済みのファイルがすべて含まれているため、npm でのインストールは不要です。

   ```sh
   git clone --branch v0.4.0 https://github.com/itsfinidi/opencode-tidy.git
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

**設定 → プロジェクトの管理**を開き、名前、パス、サーバーで検索します。一つ以上の項目を選び、**一覧から削除**を押します。復元するには**プロジェクトを追加**で元のフォルダーを選び直します。 **直前の非表示を取り消す** で直前に削除したプロジェクトを戻せます。非表示にしたプロジェクトのセッションも、ホーム、ホームの検索、受信トレイ（Inbox）、セッション検索とコマンドパレットの最近のセッションから消え、プロジェクトを復元すると戻ります。タブで開いているセッションは一覧に残ります。セッション検索やコマンドパレットで文字を入力して検索すると見つかる場合があります。非表示は削除ではありません。

### Terminal

- `/manage-projects` — プロジェクトを選んで確定します。各コマンドの実行後に **Ctrl+O** で一覧を開き直してください。
- `/restore-project` — 入力済みの現在のフォルダーを、非表示にしたプロジェクトの**絶対パス**（例：`/work/sandbox`）に置き換えます。グローバルには `/` を使います。
- `/undo-hide` — 直前の `/manage-projects` で削除したプロジェクトを戻します。
- `/recover-tidy` — 確認後、破損した設定をバックアップから復元します。

### 多数のプロジェクトを整理する

Desktop で**プロジェクトの管理**を開き、**表示**で一覧を絞り込みます：**すべてのプロジェクト**、**1 か月を超えて未使用**、**3 か月を超えて未使用**、**6 か月を超えて未使用**、**12 か月を超えて未使用**、**フォルダーが見つかりません**。次に**表示中をすべて選択 (N)** をクリックし（Global は選択されません）、選択内容を確認して、いつもどおり一覧から削除します。セッションのプロジェクトメニューから 1 件だけ非表示または再表示することもできます：**このプロジェクトを非表示にする**、**このプロジェクトを再表示する**。**一覧から非表示にしました**という通知には**元に戻す**ボタンがあります。ターミナルでは `/manage-projects` を使います。

チャットでは「/tmp 以下をすべて非表示にして」や「3 か月使っていないプロジェクトを非表示にして」と頼めます。エージェントは非表示にするプロジェクトとその件数、スキップするもの（すでに非表示、またはフォルダーが見つからない・読み取れない）をすべて示し、別のメッセージでの確認を待ちます。Global は含まれません。これにはプロジェクト一覧のローカルコピーが必要です（**設定と復旧**を参照）。コピーがない、または古い場合、エージェントは Desktop を開くか `/manage-projects` を実行するよう求めます。

### セッションの削除（任意）

既定ではオフです。**ローカルプロジェクトを 1 つだけ**削除するとき、Desktop では **このプロジェクトのセッションも完全に削除する** をオンにし、端末では `/manage-projects` でプロジェクトを選んだ後にこのオプションを選びます。Tidy はそのフォルダーのセッションをアーカイブ済みとサブセッションも含めてすべて数え、フォルダーと件数を示して再確認します。削除はプロジェクトを非表示にした後に行われます。**削除したセッションは復元できません**。取り消しで戻るのは表示だけです。プロジェクトのファイルには一切触れません。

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

- **名前：** プラグインがあれば、エージェントはチャット中のプロジェクトと非表示の一覧を把握しています。それ以外のプロジェクトは絶対パスで指定してください。名前が複数のプロジェクトに一致する場合は、すべて表示してどれかを尋ねます。Tidy がプロジェクトを探すために会話を読むことはありません。Global は名前を挙げた場合にだけ対象になります。
- **確認：** 1 件のプロジェクトはすぐに変更されます。複数のプロジェクト、存在しないフォルダー、インポートの場合、エージェントはまずすべてのパスと件数を示し、別のメッセージでの承認を待ちます。断れば何も変わりません。その間に一覧が変わった場合や 10 分が過ぎた場合も何も変わらず、エージェントが新しいプレビューを示します。
- **取り消し：** チャットでの変更は **直前の非表示を取り消す** や `/undo-hide` の対象外です。代わりに逆の操作（非表示にしたものを戻す、または再び非表示にする）を頼んでください。エージェントがセッションやファイルを削除することはありません。任意のセッション削除は **プロジェクトの管理** または `/manage-projects` にのみあり、個別の確認が必要です。
- **画面表示：** Desktop は数秒以内に更新されます。ターミナルでは **Ctrl+O** を開き直してください。どちらも同じコンピューターでプラグインが有効になっている必要があります。
- **存在しないフォルダー：** 確認では、非表示のフォルダーを「存在」「存在しない」「アクセス不可」「不確か」（接続されていないドライブやネットワーク共有）に分類します。項目を勝手に削除することはありません。頼まれた場合だけ、プレビューの後に「存在しない」項目を戻します。
- **コピー：** コピーは `~/.opencode-tidy/backups/` に `tidy-<日付>-<時刻>.json` として保存され、上書きされることはありません。別のコンピューターのコピーを使うには、元の名前のままこのフォルダーに置き、インポートを頼みます。インポートはパスを追加するだけで、その前に現在の一覧を `tidy-snapshot-<日付>-<時刻>.json` として保存します。Windows で作ったコピーは Windows でのみ、Linux や macOS のコピーはそれらのシステムでのみ使えます。
- **プライバシー：** チャットに書いた内容とエージェントが示すパスは、会話の他の部分と同様にモデルのプロバイダーに送られます。Tidy 自体はネットワーク通信を行いません。
- **動作する環境：** このツールが動くのは、OpenCode のバックグラウンドサービスがこのコンピューターでのみ待ち受けている場合（既定）か、ターミナル専用のサーバーの場合だけです。リモートアクセス（`opencode pair --remote`）、別の待ち受けアドレス、ワークスペース、SSH 経由で起動したサーバーでは拒否し、何も変更しません。その場合は、そのコンピューターで **プロジェクトの管理** または `/manage-projects` を使ってください。OpenCode の外で設定したポート転送やトンネルは Tidy では検出できません。それらを経由した場合、変更は自分のコンピューターではなく OpenCode を実行しているコンピューターに適用されます。

### 独立したスキル

プラグインがない場合（ターミナルのみのインストールなど）は、スキルだけを追加できます。Node.js 24 以降が必要です。[opencode-tidy-skill-0.4.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.4.0/opencode-tidy-skill-0.4.0.zip) をダウンロードし、`SKILL.md` がフォルダーの直下に来るように `~/.config/opencode/skills/opencode-tidy/` に展開します（Linux と macOS、その次に Windows PowerShell）：

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.4.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.4.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

このフォルダーは Linux でのみ確認済みで、macOS と Windows では未確認です。`XDG_CONFIG_HOME` を設定している場合は、代わりに `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/` を使います。OpenCode は再起動しなくてもスキルを認識します。エージェントは同梱のヘルパー `tidy.mjs` を shell ツール経由で Node.js で実行するため、OpenCode がコマンドごとに許可を求めることがあります。ヘルパーは実行したコンピューターの設定を変更します。SSH で開いたシェルでは何も変更しません。プラグインもインストールされている場合、このコピーがプラグインのスキルの代わりに使われ、エージェントは引き続きプラグインのツールを使います。更新するには、フォルダーを削除してから、新しい ZIP で上のコマンドをもう一度実行します。スキルを削除するには、フォルダーを削除します。

## 設定と復旧

同じアカウントのローカルクライアントは `~/.opencode-tidy/projects.json` を共有します。パスが平文で含まれるため公開しないでください。チャットで作成した `backups/` のコピーと、`previews.json` の確認待ちの内容にもパスが含まれます。Desktop はリモートの選択を別に保存します。更新後は最初に Desktop を開くと、ファイルがない場合に保存済みの設定から作成されます。既存のファイルが優先されます。

エージェントによるフォルダーや最終使用日での選択と名前の照合のため、Desktop（ローカルサーバーのみ）とターミナルは `~/.opencode-tidy/catalog.json` も保存します。各ローカルプロジェクトのパス、名前、最終使用日と、コピーの日付が入ります。Global、アーカイブ済み、リモート、ワークスペースのプロジェクトは含まれません。Desktop は起動時、**プロジェクトの管理**を開いたとき、非表示または再表示のたびに書き込み、ターミナルは起動時と `/manage-projects` の実行時に書き込みます。パスが平文で入っているため、非公開にしてください。他のファイルと同様、アンインストール後も残ります。いつでも削除でき、再作成されます。

ローカルの選択をリセットするには、両クライアントを閉じ、バックアップを取ってから内容を `[]` に変更します。異常終了後に `projects.json.lock` が残った場合は、両方を閉じてから移動してください。

ファイルが破損した場合、Tidy は最後の有効な一覧を保持して警告します。**プロジェクトの管理** の **バックアップから Tidy の設定を復元** または `/recover-tidy` を使うと、Tidy が最後に保存した一覧（`projects.json.bak`）を復元し、破損したファイルを `projects.json.damaged.<id>` として残します。これらのファイルにもパスが含まれます。`projects.json.lock` が残る場合、Tidy は少し再試行した後、他のクライアントを閉じるよう案内します。

ローカル版をアンインストールするには、両方の設定からプラグインのパスを削除します。設定とコピーは `~/.opencode-tidy/` に残りますが、フィルターは停止します。

## 互換性と制限

手動確認済み：Linux（Desktop と端末 2.5.1）、Windows（Desktop 2.5.1、端末 2.4.2 と 2.5.1）。macOS は自動テストの設定のみです。テストではクライアントを模擬しており、画面全体は検証していません。 取り消し、セッションの削除、復元、インストーラーは、Linux（Desktop と端末 2.5.1）で使い捨てのプロファイルを使って手動でも確認しました。Windows と macOS は現時点で模擬テストのみです。 チャット（0.3.0）：Linux（2.5.1）で使い捨てのプロファイルを使い、ツールをモデルを介さずに直接呼び出し、独立したヘルパーを手動で実行しました。一覧表示、非表示、復元の結果は Desktop に反映され、ターミナルでは **Ctrl+O** を開き直すと反映されました。npm と GitHub による 0.2.1 からの更新も、ローカルのレジストリと Git ミラーで確認済みです。0.3.0 では、モデルとの実際の会話はテストしていません。エージェントの動作は台本に沿ったシナリオで試しただけです。コピー、インポート、存在しないフォルダーの確認は模擬的な自動テストのみで、Windows と macOS の新機能もすべて同様です。セッションの非表示（0.3.1）：Linux（Desktop 2.5.1）で使い捨てプロファイルを使い、ホーム、ホームの検索、セッション検索、コマンドパレット、受信トレイ、開いているタブ、非表示フォルダー内の表示中プロジェクトを手動で確認しました。非表示と復元はホーム、セッション検索、受信トレイの表示中に、復元はホームの検索を開いた状態で確認し、プラグインのオフ・オン・再読み込みは受信トレイの表示中に確認しました。同じ仕組みを使う他のセッション一覧は試していません。Windows と macOS は自動テストのみです。 一括整理（0.4.0）：Linux（OpenCode 2.5.1）で使い捨てプロファイルとサンプルプロジェクトを使い、手動で確認しました。ターミナルは起動時に `catalog.json` を書き込みました（ローカルプロジェクトのみ、Global なし、非公開ファイル）。チャットでは実際のモデル（OpenCode の無料モデル、`opencode run` 経由）で、エージェントは 3 か月使っていないプロジェクトを一覧し、プレビューと承認の後にフォルダー以下をすべて非表示にし（名前の似た隣のフォルダーは含まれませんでした）、「いいえ」と答えた最終使用日による選択を何も変えずに取り消し、名前でプロジェクトを復元し、2 日前のコピーでは推測せずに Desktop を開くか `/manage-projects` を実行するよう求めました。Linux の Desktop 2.5.1 では、メンテナーが手動で**表示**フィルター、**表示中をすべて選択 (N)**、**直前の非表示を取り消す**、プロジェクトメニュー（**このプロジェクトを非表示にする**、**元に戻す**付きの**一覧から非表示にしました**通知、**このプロジェクトを再表示する**）、セッション切り替えへの追従を確認しました。ダークテーマでフィルターの選択肢のコントラストが低い問題は後から修正しましたが、その修正は自動テストのみです。Windows と macOS：自動テストのみ。OpenCode 2.6（Linux の使い捨てプロファイルで確認）は Tidy の Desktop 部分を読み込まなくなり、プラグイン API では Desktop のプロジェクト一覧やセッション一覧を絞り込めないため、Desktop の機能には OpenCode Desktop 2.5.1 以前が必要です。ターミナル、チャット、ローカルコピー（ターミナルが書き込み）は 2.6 でも動作します。

Desktop は画面のセレクターに依存し、フォルダー検索を一時的に仲介します。更新やキャンセル後に復元できない場合は再試行するか、ローカルコマンドを使ってください。同名の項目が表示されたままになることがあります。端末はメモリ内の共有リストを絞り込むので、ローカルサーバーを使ってください。リモート接続とワークツリーは十分に検証されていません。セッションの非表示は Desktop の内部関数に依存します。将来の OpenCode で変わった場合、セッションはそのまま一覧に残ります。Desktop の起動時にすでに表示されている一覧には、更新されるまで表示されることがあります。Tidy をオフにしてから再びオンにした場合、その間に Desktop が更新した一覧は、開き直すまで絞り込まれないことがあります。端末では、すべてのプロジェクトを対象にした `/sessions` と **Ctrl+O** のセッションに引き続き表示されます。

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## プロジェクトの動向

[変更履歴](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## 貢献者

[![貢献者](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

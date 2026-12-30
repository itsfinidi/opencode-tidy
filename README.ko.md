<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>목록에서 프로젝트만 숨기고 파일과 대화는 그대로 두세요.</strong></p>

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

이 비공식 OpenCode 플러그인은 터미널의 **Ctrl+O** 선택기에서 로컬 프로젝트를 숨기고 Desktop 사이드바에서 해당 세션을 숨깁니다. 열린 탭은 계속 사용할 수 있습니다. 파일, 대화, 접근 권한은 그대로 유지됩니다.

> **Desktop 2.6.4–2.7.0:** 홈과 프로젝트 선택기에는 숨긴 프로젝트가 계속 표시됩니다. 이 두 목록을 필터링하려면 OpenCode의 지원이 필요합니다. [#72162](https://github.com/anomalyco/opencode/issues/72162)
>
> Desktop 2.5.1에서는 Tidy 0.4.0을 유지하세요. Tidy 0.7.0에는 Desktop 2.6.4 이상이 필요합니다.

![프로젝트 관리 → 숨김 → sandbox](docs/screenshots/en.png)

`sandbox` → **목록에 표시 (1)**

## 설치 · v0.7.0

### 데스크톱, 터미널 및 채팅

다음 명령 중 **하나만** 실행하세요. `opencode.json(c)`의 전역 항목 하나로 두 클라이언트와 에이전트의 채팅 도구가 모두 활성화됩니다. 로컬 설치에서 전환할 때는 먼저 `opencode.json(c)`와 `cli.json`에서 기존 경로를 제거하세요.

Desktop은 로컬 OpenCode 서비스를 통해 공유 목록을 읽고 변경하기 위해 `server-rpc` 권한을 요청합니다. 활성화하기 전에 플러그인의 출처를 확인하세요. 업데이트 후 다시 권한을 요청할 수 있습니다.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (이 릴리스에 고정)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.7.0
```

제거하려면 사용한 명령에서 `add`를 `remove`로 바꾸세요. npm 항목은 업데이트할 때까지 설치된 버전에 머무릅니다:

```sh
opencode plugin update opencode-tidy
```

GitHub 항목을 새 릴리스로 바꾸려면 항목을 제거하고 새 태그를 추가하세요.

**0.4.0에서 업그레이드:** 버전이 고정된 항목은 업데이트되지 않습니다. `opencode plugin list`로 항목을 확인하고 해당 명령으로 제거한 다음, 위의 설치 명령 중 하나를 실행하세요. 로컬 목록은 유지됩니다. 0.4.0에서 숨긴 원격 서버의 프로젝트는 다시 표시됩니다.

```sh
opencode plugin remove opencode-tidy@0.4.0
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.4.0
```

**터미널만 사용:** 위 명령 대신 `~/.config/opencode/cli.json`의 `plugins`에 `"opencode-tidy@0.7.0"`을 추가하세요. 제거하려면 이 항목을 삭제하고, 업그레이드하려면 바꾸세요. 이렇게 하면 터미널 명령만 추가됩니다. 채팅을 사용하려면 독립 실행형 스킬도 설치하세요(**에이전트와 채팅** 참고).

### 로컬 설치

1. [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.7.0.zip) 파일을 계속 사용할 폴더에 풀거나 해당 버전을 복제하세요. 빌드된 파일이 모두 포함되어 있어 npm으로 설치할 필요가 없습니다.

   ```sh
   git clone --branch v0.7.0 https://github.com/itsfinidi/opencode-tidy.git
   ```

2. 해당 폴더에서 설치 프로그램을 실행하세요(Node.js 24 이상). Desktop, 터미널 또는 둘 다를 선택하고 미리보기를 확인한 후 확정하세요.

   ```sh
   node scripts/install.mjs
   ```

   다른 플러그인과 주석은 유지되고, 사본이 중복으로 추가되지 않으며, 이전 Tidy 항목은 교체됩니다. 변경되는 각 파일 옆에 `.tidy-backup-<날짜>` 백업이 저장됩니다.

   **직접 설정하거나 Node.js가 없다면:** 사용하는 각 클라이언트에서 `package.json`이 들어 있는 폴더의 절대 경로를 `plugins`에 추가하세요. 기존 항목은 유지하고 예시 경로를 실제 경로로 바꾸세요. 설정 파일 경로의 `~`는 홈 디렉터리입니다.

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

3. 저장하고 필요하면 `/reload`를 실행하세요. 업데이트할 때는 두 사본이 로드되지 않도록 이전 경로를 교체하세요. 플러그인 ID는 `opencode-tidy`입니다.

## 숨기기 및 복원

### Desktop

**설정 → 프로젝트 관리** 에서 이름이나 경로로 검색하고 프로젝트를 선택한 뒤 **목록에서 제거** 버튼을 누르세요. **마지막 숨기기 실행 취소** 버튼으로 마지막 작업을 취소할 수 있습니다. 나중에 복원하려면 **숨김** 탭에서 프로젝트를 선택하고 **목록에 표시** 버튼을 누르세요. 원격 접근이 켜져 있으면 Desktop은 목록을 읽기 전용으로 적용합니다. 그래도 Desktop에서 변경하려면 터미널에서 `/tidy-remote`를 실행하세요.

한 번에 최대 5,000개 프로젝트를 선택하세요. 로컬 카탈로그 항목이 5,000개를 넘으면 터미널에서 `/manage-projects`로 갱신하세요.

### Terminal

- `/manage-projects` — 프로젝트를 선택하고 확인하세요. 각 명령 실행 후 **Ctrl+O**로 목록을 다시 열어 확인하세요.
- `/restore-project` — 미리 입력된 현재 폴더를 숨긴 프로젝트의 **절대 경로**(예: `/work/sandbox`)로 바꾸세요. 전역 프로젝트는 `/`를 사용하세요.
- `/undo-hide` — 마지막 `/manage-projects`로 제거한 프로젝트를 되돌립니다.
- `/recover-tidy` — 확인 후 손상된 설정을 백업에서 복원합니다.
- `/tidy-remote` — 확인 후 OpenCode 원격 접근이 켜져 있는 동안 Desktop에서의 변경을 허용하거나 허용을 취소합니다. 허용은 한 시간 동안 유지됩니다. 기본값은 꺼짐이며 `~/.opencode-tidy/settings.json`에 저장됩니다. 허용하면 OpenCode를 원격으로 열 수 있는 사람도 숨긴 목록을 보고 변경할 수 있습니다. 에이전트 도구는 계속 차단됩니다.

### 많은 프로젝트 정리

Desktop에서 **프로젝트 관리**을 열고 **표시**로 목록을 좁힙니다: **모든 프로젝트**, **1개월 넘게 사용하지 않음**, **3개월 넘게 사용하지 않음**, **6개월 넘게 사용하지 않음**, **12개월 넘게 사용하지 않음**, **폴더를 찾을 수 없음**. 그런 다음 **표시된 항목 모두 선택 (N)** 버튼을 누르고(Global은 선택되지 않습니다) 선택 항목을 확인한 뒤 평소처럼 목록에서 제거합니다. 세션의 프로젝트 메뉴에서 프로젝트 하나만 숨기거나 다시 표시할 수도 있습니다: **이 프로젝트 숨기기**, **이 프로젝트 다시 표시**. **목록에서 숨겼습니다** 알림에는 **실행 취소** 버튼이 있습니다. 터미널에서는 `/manage-projects`를 사용합니다.

채팅에서는 “/tmp 아래 전부 숨겨 줘” 또는 “3개월 동안 안 쓴 프로젝트 숨겨 줘”라고 요청할 수 있습니다. 에이전트는 숨길 모든 프로젝트와 개수, 건너뛰는 항목(이미 숨김, 또는 폴더를 찾을 수 없거나 읽을 수 없음)을 보여 주고 별도 메시지로 하는 확인을 기다립니다. Global은 포함되지 않습니다. 이를 위해 프로젝트 목록의 로컬 사본이 필요합니다(**환경설정 및 복구** 참고). 사본이 없거나 오래되었으면 에이전트가 Desktop을 열거나 `/manage-projects`를 실행해 달라고 요청합니다.

### 세션 삭제(선택)

터미널 전용이며 기본적으로 꺼져 있습니다. `/manage-projects`에서 로컬 프로젝트 하나를 선택한 뒤 **이 프로젝트의 세션도 영구 삭제** 항목을 선택하세요. Tidy는 해당 폴더의 모든 세션을 보관된 세션과 하위 세션까지 포함해 세고, 폴더와 개수를 보여 주며 다시 확인합니다. 프로젝트를 숨긴 후에만 삭제합니다. **삭제된 세션은 복구할 수 없습니다**. 실행 취소는 표시 상태만 되돌립니다. 프로젝트 파일은 건드리지 않습니다.

실행 중이거나 열려 있는 세션이 있거나, 다른 폴더에 속한 세션이 있거나, 전체 목록을 읽을 수 없으면 Tidy는 아무것도 삭제하지 않습니다. Global, 원격 서버, 워크트리가 있는 프로젝트에서는 사용할 수 없습니다.

## 에이전트와 채팅

플러그인은 OpenCode 에이전트에 `tidy_visibility` 도구와 `opencode-tidy` 스킬을 제공합니다. 로컬 설치 프로그램의 Desktop 항목을 포함해 `opencode.json(c)`의 모든 Tidy 항목이 이를 추가합니다. 평소 말투로 요청하세요. 예:

- “숨긴 프로젝트가 뭐야?”
- “이 프로젝트 숨겨 줘” 또는 “/work/sandbox 숨겨 줘”
- “sandbox 다시 보여 줘” 또는 “숨긴 프로젝트 모두 복원해 줘”
- “더 이상 없는 숨긴 폴더가 있어?”
- “숨긴 프로젝트 사본 저장해 줘” 또는 “tidy-20261215-103000.json 가져와 줘”
- “최근에 안 쓴 프로젝트가 뭐야?”
- “/tmp 아래 전부 숨겨 줘” 또는 “3개월 동안 안 쓴 프로젝트 숨겨 줘”

알아 둘 점:

- **이름:** 플러그인이 있으면 에이전트는 지금 채팅 중인 프로젝트와 숨긴 목록을 알고 있습니다. 로컬 사본에서도 정확한 이름을 찾습니다. 이름이 없으면 절대 경로를 알려 주세요. 이름이 여러 프로젝트와 일치하면 모두 보여 주고 어느 것인지 묻습니다. Tidy는 프로젝트를 찾으려고 대화를 읽지 않습니다. Global은 직접 언급할 때만 포함됩니다.
- **확인:** 프로젝트 하나는 바로 변경됩니다. 여러 프로젝트, 없는 폴더, 가져오기의 경우 에이전트가 먼저 모든 경로와 개수를 보여 주고, 별도 메시지로 동의할 때까지 기다립니다. 거절하면 아무것도 바뀌지 않습니다. 그사이 목록이 바뀌거나 10분이 지나도 아무것도 바뀌지 않으며, 에이전트가 새 미리 보기를 보여 줍니다. 동의한 뒤에는 플러그인이 OpenCode의 권한 확인도 요청합니다. 모든 작업을 자동 승인하도록 설정한 경우는 예외입니다.
- **실행 취소:** 채팅으로 한 변경은 **마지막 숨기기 실행 취소**나 `/undo-hide`에 포함되지 않습니다. 대신 반대 작업을 요청하세요. 숨긴 것을 복원하거나 다시 숨기면 됩니다. 에이전트는 세션이나 파일을 삭제하지 않습니다. 선택 사항인 세션 삭제는 `/manage-projects`에만 있으며 별도 확인이 필요합니다.
- **화면 표시:** Desktop은 대개 몇 초 안에 갱신되며 매분 다시 확인합니다. 터미널에서는 **Ctrl+O** 를 다시 여세요. 같은 컴퓨터의 두 클라이언트에서 플러그인이 활성화되어 있어야 합니다.
- **없는 폴더:** 검사는 숨긴 폴더를 있음, 없음, 접근 불가, 불확실(연결이 끊긴 드라이브나 네트워크 공유)로 나눕니다. 항목을 스스로 제거하지 않습니다. 요청하면 미리 보기 후 없는 항목만 복원합니다.
- **사본:** 사본은 `~/.opencode-tidy/backups/`에 `tidy-<날짜>-<시간>.json`으로 저장되며 덮어쓰지 않습니다. 다른 컴퓨터의 사본을 쓰려면 원래 이름 그대로 이 폴더에 넣고 가져오기를 요청하세요. 가져오기는 경로를 추가하기만 하며, 그 전에 현재 목록을 `tidy-snapshot-<날짜>-<시간>.json`으로 저장합니다. Windows에서 만든 사본은 Windows에서만, Linux나 macOS의 사본은 해당 시스템에서만 사용할 수 있습니다.
- **개인정보:** 채팅 메시지와 에이전트가 표시하는 경로는 모델 제공업체로 전송됩니다. Tidy는 로컬 OpenCode 서비스를 사용하며 별도의 외부 서버로 데이터를 전송하지 않습니다.
- **작동 환경:** 이 도구는 OpenCode 백그라운드 서비스가 이 컴퓨터에서만 수신 대기할 때(기본값)나 터미널 전용 서버에서만 작동합니다. 원격 액세스(`opencode pair --remote`), 다른 수신 주소, 워크스페이스, SSH로 시작한 서버에서는 거부하고 아무것도 바꾸지 않습니다. 그때는 해당 컴퓨터에서 `/manage-projects`를 사용하세요. Tidy는 OpenCode 밖에서 설정한 포트 포워딩이나 터널을 감지할 수 없습니다. 이를 거친 변경은 내 컴퓨터가 아니라 OpenCode를 실행하는 컴퓨터에 적용됩니다.

### 독립 실행형 스킬

플러그인이 없을 때, 예를 들어 터미널 전용 설치에서는 스킬만 추가할 수 있습니다. Node.js 24 이상이 필요합니다. [opencode-tidy-skill-0.7.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.7.0/opencode-tidy-skill-0.7.0.zip)을 내려받아 `SKILL.md`가 폴더 바로 아래에 오도록 `~/.config/opencode/skills/opencode-tidy/`에 압축을 푸세요(Linux 및 macOS, 그다음 Windows PowerShell):

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.7.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.7.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

이 폴더는 Linux에서만 확인했으며 macOS와 Windows에서는 확인하지 않았습니다. `XDG_CONFIG_HOME`을 설정했다면 대신 `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/`를 사용하세요. OpenCode는 재시작 없이 스킬을 인식합니다. 에이전트는 포함된 도우미 `tidy.mjs`를 셸 도구로 Node.js에서 실행하므로, OpenCode가 명령마다 허락을 구할 수 있습니다. 도우미는 실행되는 컴퓨터의 설정을 바꾸며, SSH로 연 셸에서는 아무것도 바꾸지 않습니다. 플러그인도 설치되어 있으면 이 사본이 플러그인의 스킬을 대신하고, 에이전트는 계속 플러그인의 도구를 사용합니다. 업데이트하려면 폴더를 삭제한 다음 새 ZIP으로 위 명령을 다시 실행하세요. 스킬을 제거하려면 폴더를 삭제하세요.

## 환경설정 및 복구

같은 계정의 로컬 클라이언트는 `~/.opencode-tidy/projects.json`을 공유합니다. 이 파일과 `backups/`, `previews.json`에는 경로가 일반 텍스트로 포함되므로 공개하지 마세요.

이름 검색과 일괄 선택을 위해 `~/.opencode-tidy/catalog.json`에 경로, 이름, 마지막 사용 시각과 사본 날짜를 저장합니다. Global, 보관된 프로젝트, 원격 및 워크스페이스 프로젝트는 제외됩니다. Desktop은 목록을 수정할 수 있을 때 프로젝트를 불러오면서 갱신하고, 터미널은 시작 시와 `/manage-projects` 실행 시 갱신합니다. 이 비공개 파일을 삭제해도 Tidy가 다시 만듭니다.

로컬 선택을 초기화하려면 두 클라이언트를 닫고 파일을 백업한 후 내용을 `[]`로 바꾸세요.

파일이 손상되면 Tidy는 마지막으로 유효한 목록을 유지하고 경고합니다. **프로젝트 관리**에서 **백업에서 Tidy 설정 복원** 버튼을 사용하거나 `/recover-tidy`를 실행하면 Tidy가 마지막으로 저장한 목록(`projects.json.bak`)을 복원하고 손상된 파일을 `projects.json.damaged.<id>`로 보관합니다. 이 파일들에도 경로가 들어 있습니다. 비정상 종료 후 `projects.json.lock`이 남으면 Tidy가 1분 후에 삭제합니다.

로컬 사본을 제거하려면 두 설정에서 플러그인 경로를 삭제하세요. 환경설정과 사본은 `~/.opencode-tidy/`에 남지만 필터링은 중지됩니다.

## 호환성 및 제한 사항

Linux에서 임시 프로젝트로 Desktop 2.7.0(헤드리스, 권한 요청 포함)과 터미널 2.7.0을 확인했습니다. Desktop 최소 버전은 플러그인 계약 1.22 기준입니다. Windows와 macOS는 자동 테스트만 진행합니다.

홈과 선택기 필터링은 `Projects.SetOwner`를 지원하는 개발 버전에서만 확인했습니다. 설정 → 프로젝트 및 홈의 세션 기록에는 계속 표시됩니다. 터미널에서는 프로젝트를 필터링하므로 `/sessions`와 **Ctrl+O** 의 세션 결과에 대화가 계속 표시될 수 있습니다.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## 프로젝트 활동

[변경 기록](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## 기여자

[![기여자](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

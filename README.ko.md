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

끝난 프로젝트의 기록을 보관하고 싶으신가요? 이 비공식 OpenCode 플러그인은 홈, 새 세션의 프로젝트 선택 창, 설정 → 프로젝트, 로컬 터미널의 목록을 필터링합니다. Desktop에서는 숨긴 프로젝트의 세션도 홈과 최근 세션 목록에서 사라지지만, 직접 입력해 검색하면 여전히 찾을 수 있습니다. 숨겨도 **접근 권한은 달라지지 않습니다**. 프로젝트 세션 삭제는 별도의 선택 단계이며 기본적으로 꺼져 있습니다.

> **OpenCode 2.6:** Desktop 2.6에서는 Tidy의 Desktop 부분이 더 이상 로드되지 않습니다. 터미널과 에이전트는 계속 작동합니다. 자세한 내용은 [#7](https://github.com/itsfinidi/opencode-tidy/issues/7)을 참고하세요.

![프로젝트 관리 화면에서 sandbox는 선택하고 세션 영구 삭제는 선택하지 않은 상태](docs/screenshots/en.png)

*이 상태에서 `sandbox`를 목록에서 제거해도 파일과 대화는 유지됩니다.*

## 설치 · v0.4.0

### 데스크톱, 터미널 및 채팅

다음 명령 중 **하나만** 실행하세요. `opencode.json(c)`의 전역 항목 하나로 두 클라이언트와 에이전트의 채팅 도구가 모두 활성화됩니다. 로컬 설치에서 전환할 때는 먼저 `opencode.json(c)`와 `cli.json`에서 기존 경로를 제거하세요.

**[npm](https://www.npmjs.com/package/opencode-tidy)**
```sh
opencode plugin add opencode-tidy
```

**GitHub** (이 릴리스에 고정)
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.4.0
```

제거하려면 사용한 명령에서 `add`를 `remove`로 바꾸세요. npm 항목은 업데이트할 때까지 설치된 버전에 머무릅니다:

```sh
opencode plugin update opencode-tidy
```

GitHub 항목을 새 릴리스로 바꾸려면 항목을 제거하고 새 태그를 추가하세요.

**0.3.1에서 업그레이드:** 버전이 고정된 항목은 업데이트되지 않습니다. `opencode plugin list`로 항목을 확인하고 해당 명령으로 제거한 다음, 위의 설치 명령 중 하나를 실행하세요. 숨긴 프로젝트는 그대로 유지됩니다.

```sh
opencode plugin remove opencode-tidy@0.3.1
```

```sh
opencode plugin remove github:itsfinidi/opencode-tidy#v0.3.1
```

**터미널만 사용:** 위 명령 대신 `~/.config/opencode/cli.json`의 `plugins`에 `"opencode-tidy@0.4.0"`을 추가하세요. 제거하려면 이 항목을 삭제하고, 업그레이드하려면 바꾸세요. 이렇게 하면 터미널 명령만 추가됩니다. 채팅을 사용하려면 독립 실행형 스킬도 설치하세요(**에이전트와 채팅** 참고).

### 로컬 설치

1. [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.4.0.zip) 파일을 계속 사용할 폴더에 풀거나 해당 버전을 복제하세요. 빌드된 파일이 모두 포함되어 있어 npm으로 설치할 필요가 없습니다.

   ```sh
   git clone --branch v0.4.0 https://github.com/itsfinidi/opencode-tidy.git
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

**설정 → 프로젝트 관리**에서 이름, 경로 또는 서버로 검색하세요. 프로젝트를 하나 이상 선택하고 **목록에서 제거**를 누르세요. 복원하려면 **프로젝트 추가**에서 원래 폴더를 다시 선택하세요. **마지막 숨기기 실행 취소** 버튼으로 마지막으로 제거한 프로젝트를 되돌릴 수 있습니다. 숨긴 프로젝트의 세션도 홈, 홈 검색, 받은편지함(Inbox), 세션 검색과 명령 팔레트의 최근 세션에서 사라지고, 프로젝트를 복원하면 다시 나타납니다. 탭에 열려 있는 세션은 목록에 남습니다. 세션 검색이나 명령 팔레트에서 직접 입력해 검색하면 여전히 찾을 수 있습니다. 숨기기는 삭제가 아닙니다.

### Terminal

- `/manage-projects` — 프로젝트를 선택하고 확인하세요. 각 명령 실행 후 **Ctrl+O**로 목록을 다시 열어 확인하세요.
- `/restore-project` — 미리 입력된 현재 폴더를 숨긴 프로젝트의 **절대 경로**(예: `/work/sandbox`)로 바꾸세요. 전역 프로젝트는 `/`를 사용하세요.
- `/undo-hide` — 마지막 `/manage-projects`로 제거한 프로젝트를 되돌립니다.
- `/recover-tidy` — 확인 후 손상된 설정을 백업에서 복원합니다.

### 많은 프로젝트 정리

Desktop에서 **프로젝트 관리**을 열고 **표시**로 목록을 좁힙니다: **모든 프로젝트**, **1개월 넘게 사용하지 않음**, **3개월 넘게 사용하지 않음**, **6개월 넘게 사용하지 않음**, **12개월 넘게 사용하지 않음**, **폴더를 찾을 수 없음**. 그런 다음 **표시된 항목 모두 선택 (N)** 버튼을 누르고(Global은 선택되지 않습니다) 선택 항목을 확인한 뒤 평소처럼 목록에서 제거합니다. 세션의 프로젝트 메뉴에서 프로젝트 하나만 숨기거나 다시 표시할 수도 있습니다: **이 프로젝트 숨기기**, **이 프로젝트 다시 표시**. **목록에서 숨겼습니다** 알림에는 **실행 취소** 버튼이 있습니다. 터미널에서는 `/manage-projects`를 사용합니다.

채팅에서는 “/tmp 아래 전부 숨겨 줘” 또는 “3개월 동안 안 쓴 프로젝트 숨겨 줘”라고 요청할 수 있습니다. 에이전트는 숨길 모든 프로젝트와 개수, 건너뛰는 항목(이미 숨김, 또는 폴더를 찾을 수 없거나 읽을 수 없음)을 보여 주고 별도 메시지로 하는 확인을 기다립니다. Global은 포함되지 않습니다. 이를 위해 프로젝트 목록의 로컬 사본이 필요합니다(**환경설정 및 복구** 참고). 사본이 없거나 오래되었으면 에이전트가 Desktop을 열거나 `/manage-projects`를 실행해 달라고 요청합니다.

### 세션 삭제(선택)

기본적으로 꺼져 있습니다. **로컬 프로젝트 하나**를 제거할 때 Desktop에서는 **이 프로젝트의 세션도 영구 삭제** 항목을 선택하고, 터미널에서는 `/manage-projects`에서 프로젝트를 고른 후 이 옵션을 선택하세요. Tidy는 해당 폴더의 모든 세션을 보관된 세션과 하위 세션까지 포함해 세고, 폴더와 개수를 보여 주며 다시 확인합니다. 프로젝트를 숨긴 후에만 삭제합니다. **삭제된 세션은 복구할 수 없습니다**. 실행 취소는 표시 상태만 되돌립니다. 프로젝트 파일은 건드리지 않습니다.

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

- **이름:** 플러그인이 있으면 에이전트는 지금 채팅 중인 프로젝트와 숨긴 목록을 알고 있습니다. 다른 프로젝트는 절대 경로를 알려 주세요. 이름이 여러 프로젝트와 일치하면 모두 보여 주고 어느 것인지 묻습니다. Tidy는 프로젝트를 찾으려고 대화를 읽지 않습니다. Global은 직접 언급할 때만 포함됩니다.
- **확인:** 프로젝트 하나는 바로 변경됩니다. 여러 프로젝트, 없는 폴더, 가져오기의 경우 에이전트가 먼저 모든 경로와 개수를 보여 주고, 별도 메시지로 동의할 때까지 기다립니다. 거절하면 아무것도 바뀌지 않습니다. 그사이 목록이 바뀌거나 10분이 지나도 아무것도 바뀌지 않으며, 에이전트가 새 미리 보기를 보여 줍니다.
- **실행 취소:** 채팅으로 한 변경은 **마지막 숨기기 실행 취소**나 `/undo-hide`에 포함되지 않습니다. 대신 반대 작업을 요청하세요. 숨긴 것을 복원하거나 다시 숨기면 됩니다. 에이전트는 세션이나 파일을 삭제하지 않습니다. 선택 사항인 세션 삭제는 **프로젝트 관리**나 `/manage-projects`에만 있으며 별도 확인이 필요합니다.
- **화면 표시:** Desktop은 몇 초 안에 업데이트됩니다. 터미널에서는 **Ctrl+O**를 다시 여세요. 둘 다 같은 컴퓨터에서 플러그인이 활성화되어 있어야 합니다.
- **없는 폴더:** 검사는 숨긴 폴더를 있음, 없음, 접근 불가, 불확실(연결이 끊긴 드라이브나 네트워크 공유)로 나눕니다. 항목을 스스로 제거하지 않습니다. 요청하면 미리 보기 후 없는 항목만 복원합니다.
- **사본:** 사본은 `~/.opencode-tidy/backups/`에 `tidy-<날짜>-<시간>.json`으로 저장되며 덮어쓰지 않습니다. 다른 컴퓨터의 사본을 쓰려면 원래 이름 그대로 이 폴더에 넣고 가져오기를 요청하세요. 가져오기는 경로를 추가하기만 하며, 그 전에 현재 목록을 `tidy-snapshot-<날짜>-<시간>.json`으로 저장합니다. Windows에서 만든 사본은 Windows에서만, Linux나 macOS의 사본은 해당 시스템에서만 사용할 수 있습니다.
- **개인정보:** 채팅에 쓴 내용과 에이전트가 보여 주는 경로는 대화의 나머지 부분처럼 모델 제공업체로 전송됩니다. Tidy 자체는 네트워크 요청을 보내지 않습니다.
- **작동 환경:** 이 도구는 OpenCode 백그라운드 서비스가 이 컴퓨터에서만 수신 대기할 때(기본값)나 터미널 전용 서버에서만 작동합니다. 원격 액세스(`opencode pair --remote`), 다른 수신 주소, 워크스페이스, SSH로 시작한 서버에서는 거부하고 아무것도 바꾸지 않습니다. 그때는 해당 컴퓨터에서 **프로젝트 관리**나 `/manage-projects`를 사용하세요. Tidy는 OpenCode 밖에서 설정한 포트 포워딩이나 터널을 감지할 수 없습니다. 이를 거친 변경은 내 컴퓨터가 아니라 OpenCode를 실행하는 컴퓨터에 적용됩니다.

### 독립 실행형 스킬

플러그인이 없을 때, 예를 들어 터미널 전용 설치에서는 스킬만 추가할 수 있습니다. Node.js 24 이상이 필요합니다. [opencode-tidy-skill-0.4.0.zip](https://github.com/itsfinidi/opencode-tidy/releases/download/v0.4.0/opencode-tidy-skill-0.4.0.zip)을 내려받아 `SKILL.md`가 폴더 바로 아래에 오도록 `~/.config/opencode/skills/opencode-tidy/`에 압축을 푸세요(Linux 및 macOS, 그다음 Windows PowerShell):

```sh
mkdir -p ~/.config/opencode/skills/opencode-tidy
unzip opencode-tidy-skill-0.4.0.zip -d ~/.config/opencode/skills/opencode-tidy
```

```powershell
Expand-Archive opencode-tidy-skill-0.4.0.zip "$HOME\.config\opencode\skills\opencode-tidy"
```

이 폴더는 Linux에서만 확인했으며 macOS와 Windows에서는 확인하지 않았습니다. `XDG_CONFIG_HOME`을 설정했다면 대신 `$XDG_CONFIG_HOME/opencode/skills/opencode-tidy/`를 사용하세요. OpenCode는 재시작 없이 스킬을 인식합니다. 에이전트는 포함된 도우미 `tidy.mjs`를 셸 도구로 Node.js에서 실행하므로, OpenCode가 명령마다 허락을 구할 수 있습니다. 도우미는 실행되는 컴퓨터의 설정을 바꾸며, SSH로 연 셸에서는 아무것도 바꾸지 않습니다. 플러그인도 설치되어 있으면 이 사본이 플러그인의 스킬을 대신하고, 에이전트는 계속 플러그인의 도구를 사용합니다. 업데이트하려면 폴더를 삭제한 다음 새 ZIP으로 위 명령을 다시 실행하세요. 스킬을 제거하려면 폴더를 삭제하세요.

## 환경설정 및 복구

같은 계정의 로컬 클라이언트는 `~/.opencode-tidy/projects.json`을 공유합니다. 경로가 평문으로 저장되므로 공개하지 마세요. 채팅으로 만든 `backups/`의 사본과 `previews.json`의 대기 중인 확인에도 경로가 들어 있습니다. Desktop은 원격 선택 사항을 별도로 저장합니다. 업데이트 후 Desktop을 먼저 열면 파일이 없을 때 저장된 설정으로 초기화합니다. 기존 파일이 우선합니다.

에이전트가 폴더나 마지막 사용 시점으로 고르는 기능과 이름 일치 확인을 위해 Desktop(로컬 서버만)과 터미널은 `~/.opencode-tidy/catalog.json`도 저장합니다. 각 로컬 프로젝트의 경로, 이름, 마지막 사용 시점과 사본의 날짜가 들어 있습니다. Global, 보관된 프로젝트, 원격 프로젝트, 워크스페이스 프로젝트는 포함되지 않습니다. Desktop은 시작할 때, **프로젝트 관리**을 열 때, 숨기거나 복원할 때마다 기록하고, 터미널은 시작할 때와 `/manage-projects`를 실행할 때 기록합니다. 경로가 일반 텍스트로 들어 있으니 비공개로 보관하세요. 다른 파일처럼 제거 후에도 남습니다. 언제든 삭제할 수 있으며 다시 만들어집니다.

로컬 선택을 초기화하려면 두 클라이언트를 닫고 파일을 백업한 후 내용을 `[]`로 바꾸세요. 비정상 종료 후 `projects.json.lock`이 남았다면 두 클라이언트를 모두 닫은 상태에서만 옮기세요.

파일이 손상되면 Tidy는 마지막으로 유효한 목록을 유지하고 경고합니다. **프로젝트 관리**에서 **백업에서 Tidy 설정 복원** 버튼을 사용하거나 `/recover-tidy`를 실행하면 Tidy가 마지막으로 저장한 목록(`projects.json.bak`)을 복원하고 손상된 파일을 `projects.json.damaged.<id>`로 보관합니다. 이 파일들에도 경로가 들어 있습니다. `projects.json.lock`이 남아 있으면 Tidy가 잠시 재시도한 후 다른 클라이언트를 닫으라고 안내합니다.

로컬 사본을 제거하려면 두 설정에서 플러그인 경로를 삭제하세요. 환경설정과 사본은 `~/.opencode-tidy/`에 남지만 필터링은 중지됩니다.

## 호환성 및 제한 사항

수동 확인: Linux(Desktop 및 터미널 2.5.1), Windows(Desktop 2.5.1, 터미널 2.4.2 및 2.5.1). macOS는 자동 테스트만 설정했습니다. 테스트는 클라이언트를 모의 실행하며 전체 인터페이스를 다루지 않습니다. 실행 취소, 세션 삭제, 복구, 설치 프로그램은 Linux(Desktop 및 터미널 2.5.1)에서 일회용 프로필로 직접 확인하기도 했습니다. Windows와 macOS는 현재 모의 테스트로만 확인했습니다. 채팅(0.3.0): Linux(2.5.1)에서 일회용 프로필로 도구를 모델 없이 직접 호출하고 독립 실행형 도우미를 직접 실행했습니다. 목록 보기, 숨기기, 복원 결과는 Desktop에 반영되었고, 터미널에서는 **Ctrl+O**를 다시 열면 반영되었습니다. npm과 GitHub를 통한 0.2.1에서의 업그레이드는 로컬 레지스트리와 Git 미러로 확인했습니다. 0.3.0에서는 모델과의 실제 대화를 테스트하지 않았으며, 에이전트 동작은 정해진 시나리오로만 시험했습니다. 사본, 가져오기, 없는 폴더 검사는 모의 자동 테스트만 있으며, Windows와 macOS의 새 기능도 모두 마찬가지입니다. 세션 숨기기(0.3.1): Linux(Desktop 2.5.1)에서 일회용 프로필로 홈, 홈 검색, 세션 검색, 명령 팔레트, 받은편지함, 열린 탭, 숨긴 폴더 안의 표시된 프로젝트를 직접 확인했습니다. 숨기기와 복원은 홈, 세션 검색 또는 받은편지함이 화면에 있을 때, 복원은 홈 검색이 열려 있을 때 확인했고, 플러그인 끄기·켜기·다시 불러오기는 받은편지함이 화면에 있을 때 확인했습니다. 같은 방식을 쓰는 다른 세션 목록은 확인하지 않았습니다. Windows와 macOS는 자동 테스트만 있습니다. 일괄 정리(0.4.0): Linux(OpenCode 2.5.1)에서 일회용 프로필과 샘플 프로젝트로 직접 확인했습니다. 터미널은 시작할 때 `catalog.json`을 기록했습니다(로컬 프로젝트만, Global 없음, 비공개 파일). 채팅에서는 실제 모델(OpenCode 무료 모델, `opencode run` 사용)로 에이전트가 3개월 동안 쓰지 않은 프로젝트를 나열했고, 미리 보기와 승인 뒤 폴더 아래의 모든 프로젝트를 숨겼으며(이름이 비슷한 형제 폴더는 포함되지 않았습니다), “아니요”라고 답한 마지막 사용 시점 선택은 아무것도 바꾸지 않고 취소했고, 이름으로 프로젝트를 복원했으며, 이틀 된 사본에서는 추측하지 않고 Desktop을 열거나 `/manage-projects`를 실행해 달라고 요청했습니다. Linux의 Desktop 2.5.1에서는 관리자가 직접 **표시** 필터, **표시된 항목 모두 선택 (N)**, **마지막 숨기기 실행 취소**, 프로젝트 메뉴(**이 프로젝트 숨기기**, **실행 취소** 버튼이 있는 **목록에서 숨겼습니다** 알림, **이 프로젝트 다시 표시**), 세션 전환 반영을 확인했습니다. 어두운 테마에서 필터 옵션의 대비 문제는 이후 수정했으며, 이 수정에는 자동화 테스트만 있습니다. Windows와 macOS: 자동화 테스트만 있습니다. OpenCode 2.6(Linux 일회용 프로필에서 확인)은 Tidy의 Desktop 부분을 더 이상 불러오지 않고 플러그인 API로는 Desktop의 프로젝트나 세션 목록을 거를 수 없으므로, Desktop 기능에는 OpenCode Desktop 2.5.1 이하가 필요합니다. 터미널, 채팅, 로컬 사본(터미널이 기록)은 2.6에서도 작동합니다.

Desktop은 UI 선택자에 의존하며 폴더 조회를 일시적으로 가로챕니다. 업데이트나 취소 후 복원에 실패하면 다시 시도하거나 로컬 명령을 사용하세요. 이름이 모호한 항목은 계속 표시될 수 있습니다. 터미널은 메모리의 공유 목록을 필터링하므로 로컬 서버를 사용하세요. 원격 연결과 워크트리는 충분히 검증되지 않았습니다. 세션 숨기기는 Desktop의 내부 함수에 의존합니다. 향후 OpenCode에서 이 함수가 바뀌면 세션은 그대로 목록에 남습니다. Desktop을 시작할 때 이미 화면에 있는 목록에는 새로 고쳐질 때까지 표시될 수 있습니다. Tidy를 껐다가 다시 켜면, 그사이 Desktop이 새로 고친 목록은 다시 열 때까지 필터링되지 않을 수 있습니다. 터미널에서는 모든 프로젝트를 대상으로 한 `/sessions`와 **Ctrl+O**의 세션에 계속 표시됩니다.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## 프로젝트 활동

[변경 기록](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## 기여자

[![기여자](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

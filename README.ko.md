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

끝난 프로젝트의 기록을 보관하고 싶으신가요? 이 비공식 OpenCode 플러그인은 홈, 새 세션의 프로젝트 선택 창, 설정 → 프로젝트, 로컬 터미널의 목록을 필터링합니다. 세션은 계속 검색할 수 있습니다. 숨겨도 **접근 권한은 달라지지 않습니다**. 프로젝트 세션 삭제는 별도의 선택 단계이며 기본적으로 꺼져 있습니다.

![프로젝트 관리 화면에서 sandbox는 선택하고 세션 영구 삭제는 선택하지 않은 상태](docs/screenshots/en.png)

*이 상태에서 `sandbox`를 목록에서 제거해도 파일과 대화는 유지됩니다.*

## 설치 · v0.2.1

### 데스크톱 및 터미널

다음 명령 중 **하나만** 실행하세요. OpenCode는 `opencode.json(c)`의 전역 항목 하나로 두 클라이언트를 모두 활성화합니다. 로컬 설치에서 전환할 때는 먼저 `opencode.json(c)`와 `cli.json`에서 기존 경로를 제거하세요.

**GitHub**
```sh
opencode plugin add github:itsfinidi/opencode-tidy#v0.2.1
```

**[npm](https://www.npmjs.com/package/opencode-tidy/v/0.2.1)** (레지스트리에 게시된 후)
```sh
opencode plugin add opencode-tidy@0.2.1
```

제거하려면 사용한 명령에서 `add`를 `remove`로 바꾸세요. 업데이트하려면 기존 항목을 제거하고 새 버전을 설치하세요.

**터미널만 사용:** 위 명령 대신 `~/.config/opencode/cli.json`의 `plugins`에 `"opencode-tidy@0.2.1"`을 추가하세요. 제거하려면 이 항목을 삭제하세요.

### 로컬 설치

1. [ZIP](https://github.com/itsfinidi/opencode-tidy/archive/refs/tags/v0.2.1.zip) 파일을 계속 사용할 폴더에 풀거나 해당 버전을 복제하세요. 빌드된 파일 두 개가 모두 포함되어 있어 npm으로 설치할 필요가 없습니다.

   ```sh
   git clone --branch v0.2.1 https://github.com/itsfinidi/opencode-tidy.git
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

**설정 → 프로젝트 관리**에서 이름, 경로 또는 서버로 검색하세요. 프로젝트를 하나 이상 선택하고 **목록에서 제거**를 누르세요. 복원하려면 **프로젝트 추가**에서 원래 폴더를 다시 선택하세요. **마지막 숨기기 실행 취소** 버튼으로 마지막으로 제거한 프로젝트를 되돌릴 수 있습니다.

### Terminal

- `/manage-projects` — 프로젝트를 선택하고 확인하세요. 각 명령 실행 후 **Ctrl+O**로 목록을 다시 열어 확인하세요.
- `/restore-project` — 미리 입력된 현재 폴더를 숨긴 프로젝트의 **절대 경로**(예: `/work/sandbox`)로 바꾸세요. 전역 프로젝트는 `/`를 사용하세요.
- `/undo-hide` — 마지막 `/manage-projects`로 제거한 프로젝트를 되돌립니다.
- `/recover-tidy` — 확인 후 손상된 설정을 백업에서 복원합니다.

### 세션 삭제(선택)

기본적으로 꺼져 있습니다. **로컬 프로젝트 하나**를 제거할 때 Desktop에서는 **이 프로젝트의 세션도 영구 삭제** 항목을 선택하고, 터미널에서는 `/manage-projects`에서 프로젝트를 고른 후 이 옵션을 선택하세요. Tidy는 해당 폴더의 모든 세션을 보관된 세션과 하위 세션까지 포함해 세고, 폴더와 개수를 보여 주며 다시 확인합니다. 프로젝트를 숨긴 후에만 삭제합니다. **삭제된 세션은 복구할 수 없습니다**. 실행 취소는 표시 상태만 되돌립니다. 프로젝트 파일은 건드리지 않습니다.

실행 중이거나 열려 있는 세션이 있거나, 다른 폴더에 속한 세션이 있거나, 전체 목록을 읽을 수 없으면 Tidy는 아무것도 삭제하지 않습니다. Global, 원격 서버, 워크트리가 있는 프로젝트에서는 사용할 수 없습니다.

## 환경설정 및 복구

같은 계정의 로컬 클라이언트는 `~/.opencode-tidy/projects.json`을 공유합니다. 경로가 평문으로 저장되므로 공개하지 마세요. Desktop은 원격 선택 사항을 별도로 저장합니다. 업데이트 후 Desktop을 먼저 열면 파일이 없을 때 저장된 설정으로 초기화합니다. 기존 파일이 우선합니다.

로컬 선택을 초기화하려면 두 클라이언트를 닫고 파일을 백업한 후 내용을 `[]`로 바꾸세요. 비정상 종료 후 `projects.json.lock`이 남았다면 두 클라이언트를 모두 닫은 상태에서만 옮기세요.

파일이 손상되면 Tidy는 마지막으로 유효한 목록을 유지하고 경고합니다. **프로젝트 관리**에서 **백업에서 Tidy 설정 복원** 버튼을 사용하거나 `/recover-tidy`를 실행하면 Tidy가 마지막으로 저장한 목록(`projects.json.bak`)을 복원하고 손상된 파일을 `projects.json.damaged.<id>`로 보관합니다. 이 파일들에도 경로가 들어 있습니다. `projects.json.lock`이 남아 있으면 Tidy가 잠시 재시도한 후 다른 클라이언트를 닫으라고 안내합니다.

로컬 사본을 제거하려면 두 설정에서 플러그인 경로를 삭제하세요. 환경설정은 남아 있을 수 있지만 필터링은 중지됩니다.

## 호환성 및 제한 사항

수동 확인: Linux(Desktop 및 터미널 2.5.1), Windows(Desktop 2.5.1, 터미널 2.4.2 및 2.5.1). macOS는 자동 테스트만 설정했습니다. 테스트는 클라이언트를 모의 실행하며 전체 인터페이스를 다루지 않습니다. 실행 취소, 세션 삭제, 복구, 설치 프로그램은 Linux(Desktop 및 터미널 2.5.1)에서 일회용 프로필로 직접 확인하기도 했습니다. Windows와 macOS는 현재 모의 테스트로만 확인했습니다.

Desktop은 UI 선택자에 의존하며 폴더 조회를 일시적으로 가로챕니다. 업데이트나 취소 후 복원에 실패하면 다시 시도하거나 로컬 명령을 사용하세요. 이름이 모호한 항목은 계속 표시될 수 있습니다. 터미널은 메모리의 공유 목록을 필터링하므로 로컬 서버를 사용하세요. 원격 연결과 워크트리는 충분히 검증되지 않았습니다.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## 프로젝트 활동

[변경 기록](CHANGELOG.md) · [Releases](https://github.com/itsfinidi/opencode-tidy/releases) · [Commits](https://github.com/itsfinidi/opencode-tidy/commits/main/) · [Pulse](https://github.com/itsfinidi/opencode-tidy/pulse) · [★](https://github.com/itsfinidi/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=itsfinidi/opencode-tidy&type=Date)](https://star-history.com/#itsfinidi/opencode-tidy&Date)

## 기여자

[![기여자](https://contrib.rocks/image?repo=itsfinidi/opencode-tidy)](https://github.com/itsfinidi/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/itsfinidi/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/itsfinidi/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

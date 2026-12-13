<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset=".github/assets/logo-dark.svg">
    <img alt="OpenCode Tidy" width="510" src=".github/assets/logo-light.svg">
  </picture>
</h1>

<p align="center"><strong>목록에서 프로젝트만 숨기고 파일과 대화는 그대로 두세요.</strong></p>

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

끝난 프로젝트의 기록을 보관하고 싶으신가요? 이 비공식 OpenCode 플러그인은 홈, 새 세션의 프로젝트 선택 창, 설정 → 프로젝트, 로컬 터미널의 목록을 필터링합니다. 세션은 계속 검색할 수 있습니다. 숨겨도 **접근 권한은 달라지지 않습니다**.

![예제 폴더 하나를 선택한 프로젝트 관리 화면](docs/screenshots/en.png)

*예제 폴더 하나를 선택한 프로젝트 관리 화면*

## 설치 · v0.1.0

1. [ZIP](https://github.com/FinidiDevSp/opencode-tidy/archive/refs/tags/v0.1.0.zip) 파일을 계속 사용할 폴더에 풀거나 해당 버전을 복제하세요. 빌드된 파일 두 개가 모두 포함되어 있어 npm으로 설치할 필요가 없습니다.

   ```sh
   git clone --branch v0.1.0 https://github.com/FinidiDevSp/opencode-tidy.git
   ```

2. 사용하는 각 클라이언트에서 `package.json`이 들어 있는 폴더의 절대 경로를 `plugins`에 추가하세요. 기존 항목은 유지하고 예시 경로를 실제 경로로 바꾸세요. 설정 파일 경로의 `~`는 홈 디렉터리입니다.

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

**설정 → 프로젝트 관리**에서 이름, 경로 또는 서버로 검색하세요. 프로젝트를 하나 이상 선택하고 **목록에서 제거**를 누르세요. 복원하려면 **프로젝트 추가**에서 원래 폴더를 다시 선택하세요.

### Terminal

- `/manage-projects` — 프로젝트를 선택하고 확인하세요. 각 명령 실행 후 **Ctrl+O**로 목록을 다시 열어 확인하세요.
- `/restore-project` — 미리 입력된 현재 폴더를 숨긴 프로젝트의 **절대 경로**(예: `/work/sandbox`)로 바꾸세요. 전역 프로젝트는 `/`를 사용하세요.

## 환경설정 및 복구

같은 계정의 로컬 클라이언트는 `~/.opencode-tidy/projects.json`을 공유합니다. 경로가 평문으로 저장되므로 공개하지 마세요. Desktop은 원격 선택 사항을 별도로 저장합니다. 업데이트 후 Desktop을 먼저 열면 파일이 없을 때 저장된 설정으로 초기화합니다. 기존 파일이 우선합니다.

로컬 선택을 초기화하려면 두 클라이언트를 닫고 파일을 백업한 후 내용을 `[]`로 바꾸세요. 비정상 종료 후 `projects.json.lock`이 남았다면 두 클라이언트를 모두 닫은 상태에서만 옮기세요.

제거하려면 두 설정에서 플러그인 경로를 삭제하세요. 환경설정은 남아 있을 수 있지만 필터링은 중지됩니다.

## 호환성 및 제한 사항

수동 확인: Linux(Desktop 및 터미널 2.5.1), Windows(Desktop 2.5.1, 터미널 2.4.2 및 2.5.1). macOS는 자동 테스트만 설정했습니다. 테스트는 클라이언트를 모의 실행하며 전체 인터페이스를 다루지 않습니다.

Desktop은 UI 선택자에 의존하며 폴더 조회를 일시적으로 가로챕니다. 업데이트나 취소 후 복원에 실패하면 다시 시도하거나 로컬 명령을 사용하세요. 이름이 모호한 항목은 계속 표시될 수 있습니다. 터미널은 메모리의 공유 목록을 필터링하므로 로컬 서버를 사용하세요. 원격 연결과 워크트리는 충분히 검증되지 않았습니다.

[Desktop API](https://opencode.ai/docs/build/plugins/gui/) · [Terminal API](https://opencode.ai/docs/build/plugins/cli/)

## 프로젝트 활동

[변경 기록](CHANGELOG.md) · [Releases](https://github.com/FinidiDevSp/opencode-tidy/releases) · [Commits](https://github.com/FinidiDevSp/opencode-tidy/commits/main/) · [Pulse](https://github.com/FinidiDevSp/opencode-tidy/pulse) · [★](https://github.com/FinidiDevSp/opencode-tidy/stargazers)

[![Star History](https://api.star-history.com/svg?repos=FinidiDevSp/opencode-tidy&type=Date)](https://star-history.com/#FinidiDevSp/opencode-tidy&Date)

## 기여자

[![기여자](https://contrib.rocks/image?repo=FinidiDevSp/opencode-tidy)](https://github.com/FinidiDevSp/opencode-tidy/graphs/contributors)

[CONTRIBUTING](CONTRIBUTING.md) · [Issues](https://github.com/FinidiDevSp/opencode-tidy/issues/new/choose) · [Discussions](https://github.com/FinidiDevSp/opencode-tidy/discussions) · [Security](SECURITY.md) · [MIT](LICENSE)

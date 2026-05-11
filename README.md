# Claude Cat Companion 🐱

Claude Code가 실행될 때 데스크톱에 귀여운 고양이 캐릭터가 나타나 실시간으로 상태를 알려주는 컴패니언 앱입니다.

## 기능

- 🐱 **실시간 캐릭터 애니메이션** — Claude Code 상태에 따라 다른 포즈/표정
- 💬 **말풍선** — 현재 작업을 한국어로 표시
- 🎭 **3가지 상태** — 생각 중 / 작업 중 / 완료
- 🖥️ **크로스 플랫폼** — macOS + Windows

## 상태별 애니메이션

| 상태 | 트리거 | 캐릭터 |
|------|--------|--------|
| **생각 중** | PreToolUse | 고개 기울임 + `?` |
| **작업 중** | 도구 실행 | 앞발 타이핑 |
| **완료** | PostToolUse | 눈 감고 꼬리 흔들기 |

## 설치 및 실행

### 1. 의존성 설치
```bash
npm install
```

### 2. Claude Code 훅 등록
```bash
npm run register-hooks
```
이 명령은 `~/.claude/settings.json`에 자동으로 훅을 등록합니다.

### 3. 앱 빌드 및 실행
```bash
npm run build
npm run start
```

### 개발 모드 (hot-reload)
```bash
npm run dev
```

## 빌드 (배포용)

```bash
npm run dist
```

- **macOS**: `release/*.dmg`
- **Windows**: `release/*.exe` (NSIS)

## 아키텍처

```
Claude Code CLI
  └─ hooks (PreToolUse/PostToolUse)
       └─ HTTP POST → localhost:3355/event
            └─ Express 서버 (src/server/)
                 └─ Electron IPC
                      └─ Canvas 2D 고양이 렌더러 (src/renderer/cat/)
```

## 테스트

```bash
npm test
```

## 포트 변경

기본 포트 3355를 변경하려면 환경 변수를 설정하세요:
```bash
HOOK_PORT=4000 npm run start
```
그리고 `scripts/register-hooks.js`의 포트도 수정하세요.

# Deep Interview Spec: Claude Cat Companion

## Metadata
- Interview ID: di-agent-visualizer-001
- Rounds: 7
- Final Ambiguity Score: 19.8%
- Type: greenfield
- Generated: 2026-05-09
- Threshold: 0.20 (20%)
- Initial Context Summarized: no
- Status: PASSED

## Clarity Breakdown
| Dimension | Score | Weight | Weighted |
|-----------|-------|--------|----------|
| Goal Clarity | 0.88 | 0.40 | 0.352 |
| Constraint Clarity | 0.80 | 0.30 | 0.240 |
| Success Criteria | 0.70 | 0.30 | 0.210 |
| **Total Clarity** | | | **0.802** |
| **Ambiguity** | | | **19.8%** |

## Goal
데스크톱 상시 표시 투명 창에서 SVG/Canvas 2D 기반의 고양이 캐릭터가 Claude Code의 실행 상태를 실시간으로 애니메이션과 말풍선으로 표현하는 크로스플랫폼(Mac+Win) 컴패니언 앱을 만든다.

## Architecture
```
Claude Code (CLI)
  └─ hooks (PreToolUse/PostToolUse)
       └─ HTTP POST → localhost:3355/event
            └─ Cat App Backend (Node/Express)
                 └─ WebSocket / IPC
                      └─ Electron Renderer (SVG/Canvas 2D Cat)
```

## Constraints
- **플랫폼:** macOS + Windows (크로스 플랫폼)
- **프레임워크:** Electron (투명 frameless always-on-top 윈도우)
- **캐릭터 스타일:** 커스텀 SVG / Canvas 2D — 외부 아트 에셋 없음, 코드로 생성
- **통신:** Claude Code Hooks → HTTP POST localhost:3355 → Electron IPC → Renderer
- **포트:** 3355 (고정, 설정 변경 가능)
- **캐릭터:** 고양이 형태

## Non-Goals
- Live2D / 3D 캐릭터 (복잡도 과도)
- 음성 입출력
- Idle 상태 (3-state core만 구현)
- 서버/클라우드 의존성 (완전 로컬)
- 사용자와의 직접 대화 (단방향 시각화)

## Core States (3가지 필수)
| 상태 | 트리거 | 캐릭터 표현 | 말풍선 예시 |
|------|--------|------------|------------|
| **Thinking** | PreToolUse (계획/추론) | 고개 기울임, 머리 위 `?` | "생각 중..." / 툴 이름 |
| **Tool Use** | PreToolUse → tool 실행 | 활발하게 타이핑/작업 자세 | "파일 읽는 중", "bash 실행" |
| **Done** | PostToolUse 완료 | 눈 감고 만족, 꼬리 흔들기 | "완료! ✓" |

## Acceptance Criteria
- [ ] Electron 앱이 투명 frameless 창으로 데스크톱 위에 항상 표시됨 (always-on-top)
- [ ] localhost:3355에서 HTTP 서버가 실행되어 Claude Code hook 이벤트 수신
- [ ] PreToolUse hook 수신 시 Thinking → Tool Use 상태 전환이 500ms 이내 반응
- [ ] PostToolUse hook 수신 시 Done 상태로 전환 후 3초 뒤 자동 복귀
- [ ] SVG/Canvas 기반 고양이 캐릭터가 상태별로 다른 애니메이션 재생
- [ ] 말풍선에 툴 이름 또는 상태 메시지가 자연스럽게 표시/소멸
- [ ] 애니메이션이 부드럽고(60fps 목표) 귀여움 — 시각적 품질이 핵심 성공지표
- [ ] macOS에서 빌드 및 실행 가능
- [ ] Windows에서 빌드 및 실행 가능
- [ ] Claude Code settings.json hook 자동 등록 스크립트 포함

## Technical Stack
| 레이어 | 기술 선택 |
|--------|----------|
| 데스크톱 셸 | Electron (latest stable) |
| 렌더러 | React + Canvas 2D / SVG |
| 백엔드 (hook 수신) | Node.js + Express (포트 3355) |
| Electron IPC | contextBridge + ipcRenderer |
| 빌드 | electron-builder (Mac dmg + Win NSIS) |
| 테스트 | Jest (unit) + Playwright (e2e) |

## Assumptions Exposed & Resolved
| 가정 | 도전 | 해결 |
|------|------|------|
| 에이전트가 독립 실행형 | 실제로는? | Claude Code 컴패니언 — 사이드킥 역할 |
| macOS 전용 | 다른 OS? | 크로스 플랫폼 Mac+Win |
| 복잡한 Live2D | 최소 가능한 것은? | SVG/Canvas 2D로 코드만으로 구현 |
| 4가지 상태 필요 | Idle 필요한가? | Idle 제외, 3-state core로 충분 |
| MCP/터미널 파싱 | 안정적인 방법은? | Claude Code Hooks → HTTP POST |

## Ontology (Key Entities)
| Entity | Type | Fields | Relationships |
|--------|------|--------|---------------|
| ClaudeCode | external system | version, cwd, session | fires hooks → HookServer |
| HookServer | core domain | port(3355), eventQueue | receives from ClaudeCode, notifies ElectronMain |
| ElectronMain | core domain | window, ipcMain | bridges HookServer ↔ Renderer |
| Character | core domain | state, animation, expression | rendered in Renderer |
| AnimationState | supporting | name(Thinking/ToolUse/Done), frames, duration | drives Character |
| SpeechBubble | supporting | text, visible, timeout | overlays Character |
| StateEvent | core domain | toolName, type(pre/post), timestamp | triggers AnimationState |

## Ontology Convergence
| Round | Count | New | Changed | Stable | Stability |
|-------|-------|-----|---------|--------|-----------|
| 1 | 4 | 4 | - | - | N/A |
| 2~6 | 4 | 0 | 0 | 4 | 100% |
| 7 (final) | 7 | 3 | 0 | 4 | 57% → stable domain |

## Implementation Notes
- 투명 창: `BrowserWindow({ transparent: true, frame: false, alwaysOnTop: true }`
- Hook 등록: `~/.claude/settings.json` 의 `hooks.PreToolUse[]` / `hooks.PostToolUse[]` 에 curl 명령 자동 추가
- 캐릭터 렌더링: `<canvas>` 요소에 requestAnimationFrame 기반 프레임 루프
- 말풍선: CSS 트랜지션으로 fade-in/out, tool name을 한국어/영어로 매핑

## Interview Transcript
<details>
<summary>Full Q&A (7 rounds)</summary>

### Round 1
**Q:** 이 '클로드 에이전트'는 정확히 어떤 존재인가요?
**A:** 데스크톱 펫 + 에이전트
**Ambiguity:** 69% (Goal: 0.55, Constraints: 0.15, Criteria: 0.15)

### Round 2
**Q:** 어떤 OS/플랫폼을 타겟으로 하나요?
**A:** 크로스 플랫폼 (Mac+Win)
**Ambiguity:** 61% (Goal: 0.55, Constraints: 0.40, Criteria: 0.15)

### Round 3
**Q:** 고양이가 사용자와 어떻게 소통하고, 어떤 일을 하나요?
**A:** 클로드 코드 컴패니언
**Ambiguity:** 53% (Goal: 0.75, Constraints: 0.40, Criteria: 0.15)

### Round 4 (Contrarian)
**Q:** 완성된 코양이를 누군가에게 보여줌다면, 뭘 반드시 봐야 '완성됨'인가요?
**A:** 애니메이션 품질
**Ambiguity:** 44% (Goal: 0.75, Constraints: 0.40, Criteria: 0.45)

### Round 5
**Q:** 코양이 앱이 Claude Code의 현재 상태를 어떻게 받아오길 바라시나요?
**A:** Claude Code Hooks (PreToolUse/PostToolUse → localhost:3355)
**Ambiguity:** 35% (Goal: 0.80, Constraints: 0.65, Criteria: 0.45)

### Round 6 (Simplifier)
**Q:** 코양이가 반드시 표현해야 할 Claude Code 상태는?
**A:** Thinking, Tool Use, Done (3개)
**Ambiguity:** 25% (Goal: 0.85, Constraints: 0.65, Criteria: 0.70)

### Round 7
**Q:** 코양이의 비주얼 스타일은?
**A:** 커스텀 SVG / Canvas 2D
**Ambiguity:** 19.8% ✅ (Goal: 0.88, Constraints: 0.80, Criteria: 0.70)

</details>

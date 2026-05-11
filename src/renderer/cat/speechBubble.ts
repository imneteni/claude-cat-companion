import { CatState } from './stateMachine';

const TOOL_NAME_MAP: Record<string, string> = {
  Read: '파일 읽는 중',
  Write: '파일 쓰는 중',
  Edit: '코드 수정 중',
  Bash: '명령 실행 중',
  WebSearch: '웹 검색 중',
  WebFetch: '페이지 가져오는 중',
  Task: '에이전트 실행 중',
  Agent: '에이전트 실행 중',
  TodoWrite: '할 일 정리 중',
  Grep: '코드 검색 중',
};

export function getToolLabel(toolName: string): string {
  return TOOL_NAME_MAP[toolName] ?? '작업 중';
}

export function getBubbleText(state: CatState, toolName: string): string {
  if (state === 'done') return '완료! ✓';
  if (state === 'thinking') return toolName ? `${getToolLabel(toolName)}...` : '생각 중...';
  if (state === 'tooluse') return getToolLabel(toolName);
  return '';
}

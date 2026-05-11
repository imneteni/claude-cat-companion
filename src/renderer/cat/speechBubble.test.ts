import { getToolLabel, getBubbleText } from './speechBubble';

describe('speechBubble', () => {
  describe('getToolLabel', () => {
    it('maps Read to 파일 읽는 중', () => {
      expect(getToolLabel('Read')).toBe('파일 읽는 중');
    });
    it('maps Write to 파일 쓰는 중', () => {
      expect(getToolLabel('Write')).toBe('파일 쓰는 중');
    });
    it('maps Bash to 명령 실행 중', () => {
      expect(getToolLabel('Bash')).toBe('명령 실행 중');
    });
    it('maps Edit to 코드 수정 중', () => {
      expect(getToolLabel('Edit')).toBe('코드 수정 중');
    });
    it('returns 작업 중 for unknown tools', () => {
      expect(getToolLabel('UnknownTool')).toBe('작업 중');
    });
  });

  describe('getBubbleText', () => {
    it('returns 완료! ✓ for done state', () => {
      expect(getBubbleText('done', 'Bash')).toBe('완료! ✓');
    });
    it('returns tool label + ... for thinking state', () => {
      expect(getBubbleText('thinking', 'Read')).toBe('파일 읽는 중...');
    });
    it('returns 생각 중... for thinking with no tool', () => {
      expect(getBubbleText('thinking', '')).toBe('생각 중...');
    });
    it('returns tool label for tooluse state', () => {
      expect(getBubbleText('tooluse', 'Bash')).toBe('명령 실행 중');
    });
  });
});

import { CatStateMachine } from './stateMachine';

describe('CatStateMachine', () => {
  let machine: CatStateMachine;
  const changes: Array<{ state: string; tool: string }> = [];

  beforeEach(() => {
    machine = new CatStateMachine();
    changes.splice(0);
    machine.onChange((state, tool) => changes.push({ state, tool }));
    jest.useFakeTimers();
  });

  afterEach(() => {
    machine.reset();
    jest.useRealTimers();
  });

  it('starts in thinking state', () => {
    expect(machine.state).toBe('thinking');
  });

  it('transitions to thinking then tooluse on PreToolUse', () => {
    machine.handleEvent({ state: 'thinking', toolName: 'Read', type: 'PreToolUse' });
    expect(changes[0].state).toBe('thinking');
    expect(changes[0].tool).toBe('Read');

    jest.advanceTimersByTime(300);
    expect(changes[1].state).toBe('tooluse');
  });

  it('transitions to done on PostToolUse', () => {
    machine.handleEvent({ state: 'done', toolName: 'Bash', type: 'PostToolUse' });
    expect(changes[0].state).toBe('done');
  });

  it('auto-reverts from done to thinking after 3s', () => {
    machine.handleEvent({ state: 'done', toolName: 'Bash', type: 'PostToolUse' });
    expect(machine.state).toBe('done');
    jest.advanceTimersByTime(3000);
    expect(machine.state).toBe('thinking');
  });

  it('cancels pending done-timer when new event arrives', () => {
    machine.handleEvent({ state: 'done', toolName: 'Bash', type: 'PostToolUse' });
    jest.advanceTimersByTime(1000);
    // New event before 3s expires
    machine.handleEvent({ state: 'thinking', toolName: 'Read', type: 'PreToolUse' });
    jest.advanceTimersByTime(3000);
    // Should NOT go back to thinking from the old timer
    expect(machine.state).not.toBe('done');
  });
});

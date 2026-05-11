export type CatState = 'thinking' | 'tooluse' | 'done';

export class CatStateMachine {
  private _state: CatState = 'thinking';
  private _listeners: Array<(state: CatState, toolName: string) => void> = [];
  private _doneTimer: ReturnType<typeof setTimeout> | null = null;
  private _preTimer: ReturnType<typeof setTimeout> | null = null;

  get state(): CatState {
    return this._state;
  }

  onChange(listener: (state: CatState, toolName: string) => void): void {
    this._listeners.push(listener);
  }

  private _emit(state: CatState, toolName: string): void {
    this._state = state;
    this._listeners.forEach((l) => l(state, toolName));
  }

  handleEvent(payload: { state: string; toolName: string; type: string }): void {
    if (this._doneTimer) { clearTimeout(this._doneTimer); this._doneTimer = null; }
    if (this._preTimer) { clearTimeout(this._preTimer); this._preTimer = null; }

    if (payload.type === 'PostToolUse' || payload.type === 'Stop') {
      this._emit('done', payload.toolName);
      this._doneTimer = setTimeout(() => {
        this._emit('thinking', '');
        this._doneTimer = null;
      }, 3000);
      return;
    }

    this._emit('thinking', payload.toolName);

    // Only PreToolUse transitions to tooluse — conversation events stay in thinking
    if (payload.type === 'PreToolUse') {
      this._preTimer = setTimeout(() => {
        if (this._state === 'thinking') {
          this._emit('tooluse', payload.toolName);
        }
        this._preTimer = null;
      }, 300);
    }
  }

  reset(): void {
    if (this._doneTimer) { clearTimeout(this._doneTimer); this._doneTimer = null; }
    if (this._preTimer) { clearTimeout(this._preTimer); this._preTimer = null; }
    this._state = 'thinking';
  }
}

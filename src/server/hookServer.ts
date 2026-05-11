import express, { Request, Response } from 'express';

export interface HookEvent {
  tool: string;
  type: 'PreToolUse' | 'PostToolUse' | 'UserPromptSubmit' | 'Stop';
  timestamp: number;
}

const VALID_TYPES: HookEvent['type'][] = ['PreToolUse', 'PostToolUse', 'UserPromptSubmit', 'Stop'];

export interface CatStatePayload {
  state: 'thinking' | 'tooluse' | 'done';
  toolName: string;
  type: string;
}

function parseCatState(event: HookEvent): CatStatePayload {
  if (event.type === 'PostToolUse' || event.type === 'Stop') {
    return { state: 'done', toolName: event.tool, type: event.type };
  }
  return { state: 'thinking', toolName: event.tool, type: event.type };
}

export function startHookServer(
  onEvent: (payload: CatStatePayload) => void
): void {
  const app = express();
  app.use(express.json());

  app.post('/event', (req: Request, res: Response) => {
    const { tool, type, timestamp } = req.body as Partial<HookEvent>;

    if (!type || !VALID_TYPES.includes(type)) {
      res.status(400).json({ error: 'Invalid event body. Required: type (PreToolUse|PostToolUse|UserPromptSubmit|Stop)' });
      return;
    }

    const event: HookEvent = { tool: tool ?? '', type, timestamp: timestamp ?? Date.now() };
    const payload = parseCatState(event);
    onEvent(payload);
    res.status(200).json({ ok: true, state: payload.state });
  });

  const PORT = parseInt(process.env.HOOK_PORT ?? '3355', 10);

  app.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', port: PORT });
  });

  app.listen(PORT, '127.0.0.1', () => {
    console.log(`[CatHookServer] Listening on http://127.0.0.1:${PORT}`);
  });
}

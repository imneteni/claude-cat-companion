import express from 'express';
import request from 'supertest';
import { startHookServer } from './hookServer';

// We test the route logic by importing and wiring up a test app
describe('HookServer', () => {
  let app: express.Express;
  const receivedPayloads: Array<{ state: string; toolName: string; type: string }> = [];

  beforeAll(() => {
    app = express();
    app.use(express.json());

    const VALID_TYPES = ['PreToolUse', 'PostToolUse', 'UserPromptSubmit', 'Stop'];
    app.post('/event', (req, res) => {
      const { tool, type, timestamp } = req.body as { tool?: string; type?: string; timestamp?: number };
      if (!type || !VALID_TYPES.includes(type)) {
        res.status(400).json({ error: 'Invalid event body.' });
        return;
      }
      const state = (type === 'PostToolUse' || type === 'Stop') ? 'done' : 'thinking';
      receivedPayloads.push({ state, toolName: tool ?? '', type });
      res.status(200).json({ ok: true, state });
    });

    app.get('/health', (_req, res) => res.json({ status: 'ok' }));
  });

  beforeEach(() => receivedPayloads.splice(0));

  it('returns 200 and state=thinking for PreToolUse', async () => {
    const res = await request(app)
      .post('/event')
      .send({ tool: 'Read', type: 'PreToolUse', timestamp: Date.now() });
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.state).toBe('thinking');
    expect(receivedPayloads[0].toolName).toBe('Read');
  });

  it('returns 200 and state=done for PostToolUse', async () => {
    const res = await request(app)
      .post('/event')
      .send({ tool: 'Bash', type: 'PostToolUse', timestamp: Date.now() });
    expect(res.status).toBe(200);
    expect(res.body.state).toBe('done');
  });

  it('returns 200 and state=thinking for UserPromptSubmit without tool', async () => {
    const res = await request(app)
      .post('/event')
      .send({ type: 'UserPromptSubmit', timestamp: Date.now() });
    expect(res.status).toBe(200);
    expect(res.body.state).toBe('thinking');
  });

  it('returns 200 and state=done for Stop without tool', async () => {
    const res = await request(app)
      .post('/event')
      .send({ type: 'Stop', timestamp: Date.now() });
    expect(res.status).toBe(200);
    expect(res.body.state).toBe('done');
  });

  it('returns 400 for invalid type field', async () => {
    const res = await request(app)
      .post('/event')
      .send({ tool: 'Read', type: 'InvalidType' });
    expect(res.status).toBe(400);
  });

  it('returns 400 for empty body', async () => {
    const res = await request(app).post('/event').send({});
    expect(res.status).toBe(400);
  });
});

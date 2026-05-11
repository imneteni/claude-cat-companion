import { CatState } from './stateMachine';

interface AnimationFrame {
  phase: number; // 0..1 animation phase
  elapsed: number;
}

export class CatRenderer {
  private _canvas: HTMLCanvasElement;
  private _ctx: CanvasRenderingContext2D;
  private _state: CatState = 'thinking';
  private _animFrame: AnimationFrame = { phase: 0, elapsed: 0 };
  private _lastTime: number = 0;
  private _rafId: number = 0;
  private _tailAngle: number = 0;

  constructor(canvas: HTMLCanvasElement) {
    this._canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    this._ctx = ctx;
  }

  setState(state: CatState): void {
    this._state = state;
    this._animFrame = { phase: 0, elapsed: 0 };
  }

  start(): void {
    this._rafId = requestAnimationFrame(this._loop.bind(this));
  }

  stop(): void {
    cancelAnimationFrame(this._rafId);
  }

  private _loop(timestamp: number): void {
    const dt = this._lastTime ? (timestamp - this._lastTime) / 1000 : 0;
    this._lastTime = timestamp;
    this._animFrame.elapsed += dt;
    this._animFrame.phase = (this._animFrame.elapsed % 2) / 2; // 0..1 over 2s

    this._draw();
    this._rafId = requestAnimationFrame(this._loop.bind(this));
  }

  private _draw(): void {
    const { width, height } = this._canvas;
    const ctx = this._ctx;
    ctx.clearRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2 - 20;

    this._drawBody(ctx, cx, cy);
    this._drawHead(ctx, cx, cy);
    this._drawTail(ctx, cx, cy);
    if (this._state === 'thinking') this._drawThinkingMark(ctx, cx, cy);
  }

  private _drawHead(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
    const { phase } = this._animFrame;

    // Head tilt based on state
    let tilt = 0;
    if (this._state === 'thinking') tilt = Math.sin(phase * Math.PI * 2) * 0.15;
    if (this._state === 'tooluse') tilt = -0.1;

    ctx.save();
    ctx.translate(cx, cy - 30);
    ctx.rotate(tilt);

    // Head circle
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fillStyle = '#F5A623';
    ctx.fill();
    ctx.strokeStyle = '#D4881C';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Ears
    this._drawEar(ctx, -20, -26, -0.4);
    this._drawEar(ctx, 20, -26, 0.4);

    // Eyes
    this._drawEyes(ctx, 0, -4);

    // Nose & mouth
    ctx.beginPath();
    ctx.arc(0, 8, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#FF8C69';
    ctx.fill();

    // Whiskers
    this._drawWhiskers(ctx);

    ctx.restore();
  }

  private _drawEar(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, -18);
    ctx.lineTo(10, -18);
    ctx.closePath();
    ctx.fillStyle = '#F5A623';
    ctx.fill();
    ctx.strokeStyle = '#D4881C';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Inner ear
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(-6, -14);
    ctx.lineTo(6, -14);
    ctx.closePath();
    ctx.fillStyle = '#FFB3BA';
    ctx.fill();
    ctx.restore();
  }

  private _drawEyes(ctx: CanvasRenderingContext2D, ox: number, oy: number): void {
    const { phase } = this._animFrame;

    if (this._state === 'done') {
      // Closed eyes (happy arcs)
      [-12, 12].forEach((x) => {
        ctx.beginPath();
        ctx.arc(ox + x, oy, 7, Math.PI, 0);
        ctx.strokeStyle = '#3A2000';
        ctx.lineWidth = 2.5;
        ctx.stroke();
      });
      return;
    }

    const blink = (Math.floor(this._animFrame.elapsed * 3) % 8 === 0);
    const eyeH = blink ? 2 : 9;

    [-12, 12].forEach((x) => {
      ctx.beginPath();
      ctx.ellipse(ox + x, oy, 6, eyeH, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#1A0A00';
      ctx.fill();

      if (!blink) {
        // Highlight
        ctx.beginPath();
        ctx.arc(ox + x + 2, oy - 3, 2, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fill();
      }
    });

    // Thinking: pupil wanders upward
    if (this._state === 'thinking') {
      const wanderY = -Math.abs(Math.sin(phase * Math.PI)) * 3;
      ctx.beginPath();
      ctx.ellipse(ox - 12, oy + wanderY, 3, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#3A2000';
      ctx.fill();
    }

    // Tool use: determined squint
    if (this._state === 'tooluse') {
      ctx.beginPath();
      ctx.moveTo(ox - 18, oy - 8);
      ctx.lineTo(ox - 6, oy - 5);
      ctx.moveTo(ox + 6, oy - 5);
      ctx.lineTo(ox + 18, oy - 8);
      ctx.strokeStyle = '#3A2000';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  private _drawWhiskers(ctx: CanvasRenderingContext2D): void {
    ctx.strokeStyle = 'rgba(80,40,0,0.5)';
    ctx.lineWidth = 1;
    [[-36, 4, -10, 6], [-36, 8, -10, 8], [-36, 12, -10, 10]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    [[36, 4, 10, 6], [36, 8, 10, 8], [36, 12, 10, 10]].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
  }

  private _drawBody(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
    const { phase } = this._animFrame;
    let bobY = 0;
    if (this._state === 'tooluse') bobY = Math.sin(phase * Math.PI * 4) * 3;

    ctx.save();
    ctx.translate(0, bobY);

    // Body oval
    ctx.beginPath();
    ctx.ellipse(cx, cy + 30, 28, 36, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#F5A623';
    ctx.fill();
    ctx.strokeStyle = '#D4881C';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Belly patch
    ctx.beginPath();
    ctx.ellipse(cx, cy + 38, 16, 22, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD580';
    ctx.fill();

    // Paws
    this._drawPaws(ctx, cx, cy);

    ctx.restore();
  }

  private _drawPaws(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
    const { phase } = this._animFrame;

    if (this._state === 'tooluse') {
      // Typing paws alternating
      const leftY = Math.sin(phase * Math.PI * 4) * 6;
      const rightY = Math.sin(phase * Math.PI * 4 + Math.PI) * 6;
      this._drawPaw(ctx, cx - 24, cy + 58 + leftY);
      this._drawPaw(ctx, cx + 24, cy + 58 + rightY);
    } else {
      this._drawPaw(ctx, cx - 24, cy + 60);
      this._drawPaw(ctx, cx + 24, cy + 60);
    }
  }

  private _drawPaw(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    ctx.beginPath();
    ctx.ellipse(x, y, 12, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#F5A623';
    ctx.fill();
    ctx.strokeStyle = '#D4881C';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  private _drawTail(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
    const { phase } = this._animFrame;

    let swingAmp = 0.3;
    if (this._state === 'done') swingAmp = 0.6;
    if (this._state === 'thinking') swingAmp = 0.15;

    this._tailAngle += (Math.sin(phase * Math.PI * 2) * swingAmp - this._tailAngle) * 0.1;

    ctx.save();
    ctx.translate(cx + 22, cy + 55);
    ctx.rotate(this._tailAngle);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(20, -10, 30, -30, 15, -50);
    ctx.strokeStyle = '#D4881C';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Tail tip
    ctx.beginPath();
    ctx.arc(15, -50, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#FFD580';
    ctx.fill();

    ctx.restore();
  }

  private _drawThinkingMark(ctx: CanvasRenderingContext2D, cx: number, cy: number): void {
    const { phase } = this._animFrame;
    const alpha = 0.5 + Math.sin(phase * Math.PI * 2) * 0.5;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 22px Arial';
    ctx.fillStyle = '#666';
    ctx.fillText('?', cx + 28, cy - 52);
    ctx.restore();
  }
}

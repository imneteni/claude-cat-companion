import React, { useEffect, useRef, useState } from 'react';
import { CatRenderer } from './cat/CatRenderer';
import { CatStateMachine, CatState } from './cat/stateMachine';
import { getBubbleText } from './cat/speechBubble';

declare global {
  interface Window {
    catBridge: {
      onStateChange: (cb: (p: { state: string; toolName: string; type: string }) => void) => void;
      removeStateListener: () => void;
      moveWindow: (dx: number, dy: number) => void;
    };
  }
}

const stateMachine = new CatStateMachine();

export default function App(): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<CatRenderer | null>(null);
  const [catState, setCatState] = useState<CatState>('thinking');
  const [toolName, setToolName] = useState('');
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const bubbleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dragRef = useRef<{ dragging: boolean }>({ dragging: false });

  useEffect(() => {
    if (!canvasRef.current) return;
    const renderer = new CatRenderer(canvasRef.current);
    rendererRef.current = renderer;
    renderer.start();

    stateMachine.onChange((state, tool) => {
      setCatState(state);
      setToolName(tool);
      renderer.setState(state);

      // Show bubble
      setBubbleVisible(true);
      if (bubbleTimerRef.current) clearTimeout(bubbleTimerRef.current);
      const hideDuration = state === 'done' ? 3200 : 4000;
      bubbleTimerRef.current = setTimeout(() => setBubbleVisible(false), hideDuration);
    });

    // Listen for hook events from main process
    window.catBridge.onStateChange((payload) => {
      stateMachine.handleEvent(payload);
    });

    // Global drag listeners
    const onMouseMove = (e: MouseEvent) => {
      if (!dragRef.current.dragging) return;
      window.catBridge.moveWindow(e.movementX, e.movementY);
    };
    const onMouseUp = () => { dragRef.current.dragging = false; };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);

    return () => {
      renderer.stop();
      window.catBridge.removeStateListener();
      stateMachine.reset();
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };
  }, []);

  const bubbleText = getBubbleText(catState, toolName);

  const handleMouseDown = (_e: React.MouseEvent) => {
    dragRef.current.dragging = true;
  };

  return (
    <div
      onMouseDown={handleMouseDown}
      style={{ position: 'relative', width: 200, height: 300, cursor: 'grab' }}
    >
      {/* Speech bubble */}
      <div
        style={{
          position: 'absolute',
          top: 4,
          left: 8,
          maxWidth: 160,
          backgroundColor: 'rgba(255,255,255,0.92)',
          borderRadius: 10,
          padding: '5px 10px',
          fontSize: 12,
          color: '#333',
          boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
          border: '1px solid rgba(200,180,140,0.4)',
          opacity: bubbleVisible ? 1 : 0,
          transition: 'opacity 0.3s ease',
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          zIndex: 10,
        }}
      >
        {bubbleText}
      </div>

      {/* Cat canvas */}
      <canvas
        ref={canvasRef}
        width={200}
        height={280}
        style={{ display: 'block', marginTop: 20 }}
      />
    </div>
  );
}

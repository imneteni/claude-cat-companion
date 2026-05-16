import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('catBridge', {
  onStateChange: (callback: (payload: { state: string; toolName: string; type: string }) => void) => {
    ipcRenderer.on('cat-state-change', (_event, payload) => callback(payload));
  },
  removeStateListener: () => {
    ipcRenderer.removeAllListeners('cat-state-change');
  },
  moveWindow: (dx: number, dy: number) => {
    ipcRenderer.send('move-window', { dx, dy });
  },
});

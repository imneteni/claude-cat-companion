import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import { startHookServer } from '../server/hookServer';

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 200,
    height: 300,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, '../../renderer/index.html'));
  mainWindow.setIgnoreMouseEvents(false);

  // Position bottom-right corner
  const { width, height } = require('electron').screen.getPrimaryDisplay().workAreaSize;
  mainWindow.setPosition(width - 220, height - 320);

  mainWindow.on('closed', () => { mainWindow = null; });
}

// Forward hook events from server to renderer
export function emitCatState(payload: { state: string; toolName: string; type: string }): void {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('cat-state-change', payload);
  }
}

ipcMain.on('move-window', (_event, { dx, dy }: { dx: number; dy: number }) => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    const [x, y] = mainWindow.getPosition();
    mainWindow.setPosition(x + dx, y + dy);
  }
});

app.whenReady().then(() => {
  createWindow();
  startHookServer(emitCatState);

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// Mock for Electron in Jest tests
export const ipcMain = {
  on: jest.fn(),
  emit: jest.fn(),
  removeAllListeners: jest.fn(),
};

export const ipcRenderer = {
  on: jest.fn(),
  send: jest.fn(),
  removeAllListeners: jest.fn(),
};

export const app = {
  whenReady: jest.fn().mockResolvedValue(undefined),
  quit: jest.fn(),
  on: jest.fn(),
};

export const BrowserWindow = jest.fn().mockImplementation(() => ({
  loadFile: jest.fn(),
  setPosition: jest.fn(),
  setIgnoreMouseEvents: jest.fn(),
  webContents: { send: jest.fn() },
  isDestroyed: jest.fn().mockReturnValue(false),
  on: jest.fn(),
  getAllWindows: jest.fn().mockReturnValue([]),
}));

export const screen = {
  getPrimaryDisplay: jest.fn().mockReturnValue({
    workAreaSize: { width: 1920, height: 1080 },
  }),
};

export const contextBridge = { exposeInMainWorld: jest.fn() };

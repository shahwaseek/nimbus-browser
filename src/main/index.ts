import { app, BrowserWindow } from 'electron';
import path from 'path';
import { TabManager } from './tabs/tab-manager';
import { registerIpcHandlers } from './ipc/handlers';
import { eventBus } from './timeline/event-bus';
import { getDb } from './memory/store';

let mainWindow: BrowserWindow | null = null;
const tabManager = new TabManager();

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    title: 'Nimbus — AI-Native Operating Browser',
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  tabManager.setWindow(mainWindow);
  eventBus.setMainWindow(mainWindow);

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show();
    // Initialize default tab
    tabManager.createTab('https://www.google.com');
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  getDb(); // Initialize SQLite DB
  registerIpcHandlers(tabManager, () => mainWindow);
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

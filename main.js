'use strict';
const {
  app, BrowserWindow, Tray, Menu, globalShortcut, ipcMain,
  screen, dialog, Notification, nativeImage, shell,
} = require('electron');
const path = require('path');
const fs = require('fs');

const WIDTHS = { narrow: 340, normal: 392, wide: 470 };
const panelWidth = () => WIDTHS[settings.panelWidth] || WIDTHS.normal;
const SHORTCUT = 'CommandOrControl+Alt+Space';
const DEFAULT_SETTINGS = {
  theme: 'auto', accent: '#7c6cf0', side: 'right',
  alwaysOnTop: true, autoHide: false, autostart: false,
  leadMin: 0, panelWidth: 'normal',
};

let win = null;
let tray = null;
let quitting = false;
let dialogOpen = false;
let settings = { ...DEFAULT_SETTINGS };

/* ------------------------------------------------------------------ *
 *  Kalıcı depolama: atomik yazma + .bak + günlük yedekler
 *  Amaç: yazılan hiçbir şey kaybolmasın.
 * ------------------------------------------------------------------ */
const dir = () => app.getPath('userData');
const dataFile = () => path.join(dir(), 'veri.json');
const bakFile = () => path.join(dir(), 'veri.bak.json');
const backupDir = () => path.join(dir(), 'yedekler');

function emptyData() {
  return { version: 1, tasks: [], notes: '', settings: { ...DEFAULT_SETTINGS } };
}

function tryParse(file) {
  try {
    const obj = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (obj && typeof obj === 'object' && Array.isArray(obj.tasks)) return obj;
  } catch (_) { /* yok say */ }
  return null;
}

function loadData() {
  const main = dataFile();
  let data = null;
  if (fs.existsSync(main)) {
    data = tryParse(main);
    if (!data) {
      // Bozuk dosyayı silme, kenara ayır.
      try { fs.copyFileSync(main, path.join(dir(), `veri.bozuk-${Date.now()}.json`)); } catch (_) {}
    }
  }
  if (!data && fs.existsSync(bakFile())) data = tryParse(bakFile());
  if (!data) data = emptyData();
  data.settings = { ...DEFAULT_SETTINGS, ...(data.settings || {}) };
  if (typeof data.notes !== 'string') data.notes = '';
  return data;
}

function dailyBackup(json) {
  try {
    fs.mkdirSync(backupDir(), { recursive: true });
    const d = new Date();
    const stamp = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const f = path.join(backupDir(), `veri-${stamp}.json`);
    fs.writeFileSync(f, json);
    const all = fs.readdirSync(backupDir()).filter(n => /^veri-.*\.json$/.test(n)).sort();
    while (all.length > 30) fs.unlinkSync(path.join(backupDir(), all.shift()));
  } catch (_) { /* yedek hatası kaydı engellemesin */ }
}

function saveData(data) {
  const json = JSON.stringify(data, null, 2);
  const tmp = dataFile() + '.tmp';
  fs.mkdirSync(dir(), { recursive: true });
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeSync(fd, json); fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
  if (fs.existsSync(dataFile())) {
    try { fs.copyFileSync(dataFile(), bakFile()); } catch (_) {}
  }
  fs.renameSync(tmp, dataFile());
  dailyBackup(json);
}

/* ------------------------------------------------------------------ *
 *  Pencere
 * ------------------------------------------------------------------ */
function workAreaBounds() {
  const display = win && win.isVisible()
    ? screen.getDisplayMatching(win.getBounds())
    : screen.getPrimaryDisplay();
  const wa = display.workArea;
  const x = settings.side === 'left' ? wa.x : wa.x + wa.width - panelWidth();
  return { x, y: wa.y, width: panelWidth(), height: wa.height };
}

function placeWindow() {
  if (!win) return;
  win.setBounds(workAreaBounds());
}

function createWindow() {
  win = new BrowserWindow({
    ...workAreaBounds(),
    frame: false,
    resizable: false,
    movable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    show: false,
    alwaysOnTop: settings.alwaysOnTop,
    backgroundColor: '#14151a',
    title: 'Yan Panel',
    icon: path.join(__dirname, 'assets', 'icon.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      backgroundThrottling: false, // gizliyken de hatırlatıcılar çalışsın
    },
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.once('ready-to-show', () => showPanel());

  win.on('blur', () => {
    if (settings.autoHide && !dialogOpen && !win.webContents.isDevToolsOpened()) {
      setTimeout(() => { if (win && !win.isFocused() && !dialogOpen) win.hide(); }, 150);
    }
  });
  win.on('close', (e) => {
    if (!quitting) { e.preventDefault(); win.hide(); }
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:/.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
}

function showPanel() {
  if (!win) return;
  placeWindow();
  win.show();
  win.focus();
  win.webContents.send('panel:shown');
}

function togglePanel() {
  if (!win) return;
  if (win.isVisible() && win.isFocused()) win.hide();
  else showPanel();
}

function applySettings(next) {
  const prev = settings;
  settings = { ...DEFAULT_SETTINGS, ...next };
  if (!win) return;
  if (prev.alwaysOnTop !== settings.alwaysOnTop) {
    win.setAlwaysOnTop(settings.alwaysOnTop, 'floating');
  }
  if (prev.side !== settings.side || prev.panelWidth !== settings.panelWidth) placeWindow();
  if (prev.autostart !== settings.autostart) {
    try { app.setLoginItemSettings({ openAtLogin: !!settings.autostart }); } catch (_) {}
  }
}

/* ------------------------------------------------------------------ *
 *  Tepsi simgesi
 * ------------------------------------------------------------------ */
function createTray() {
  const img = nativeImage.createFromPath(path.join(__dirname, 'assets', 'tray.png'));
  tray = new Tray(img);
  tray.setToolTip('Yan Panel — Ctrl+Alt+Boşluk');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Paneli aç / kapat', click: togglePanel },
    { label: 'Veri klasörünü aç', click: () => shell.openPath(dir()) },
    { type: 'separator' },
    { label: 'Çıkış', click: () => { quitting = true; app.quit(); } },
  ]));
  tray.on('click', togglePanel);
}

/* ------------------------------------------------------------------ *
 *  IPC
 * ------------------------------------------------------------------ */
function registerIpc() {
  ipcMain.handle('data:load', () => {
    const d = loadData();
    applySettings(d.settings);
    return d;
  });
  ipcMain.handle('data:save', (_e, data) => {
    if (!data || !Array.isArray(data.tasks)) return false;
    saveData(data);
    if (data.settings) applySettings(data.settings);
    return true;
  });
  ipcMain.on('panel:hide', () => win && win.hide());
  ipcMain.on('notify', (_e, { title, body }) => {
    if (!Notification.isSupported()) return;
    const n = new Notification({ title: String(title || 'Yan Panel'), body: String(body || ''), silent: false });
    n.on('click', showPanel);
    n.show();
  });
  ipcMain.handle('data:export', async (_e, data) => {
    dialogOpen = true;
    try {
      const r = await dialog.showSaveDialog(win, {
        title: 'Verileri dışa aktar',
        defaultPath: 'yan-panel-yedek.json',
        filters: [{ name: 'JSON', extensions: ['json'] }],
      });
      if (r.canceled || !r.filePath) return false;
      fs.writeFileSync(r.filePath, JSON.stringify(data, null, 2));
      return true;
    } finally { dialogOpen = false; }
  });
  ipcMain.handle('data:import', async () => {
    dialogOpen = true;
    try {
      const r = await dialog.showOpenDialog(win, {
        title: 'Yedeği içe aktar',
        properties: ['openFile'],
        filters: [{ name: 'JSON', extensions: ['json'] }],
      });
      if (r.canceled || !r.filePaths[0]) return null;
      return tryParse(r.filePaths[0]);
    } finally { dialogOpen = false; }
  });
  ipcMain.on('data:openFolder', () => shell.openPath(dir()));
}

/* ------------------------------------------------------------------ *
 *  Uygulama yaşam döngüsü
 * ------------------------------------------------------------------ */
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', showPanel);
  app.on('before-quit', () => { quitting = true; });
  app.on('will-quit', () => globalShortcut.unregisterAll());
  app.on('window-all-closed', (e) => e.preventDefault());

  app.whenReady().then(() => {
    settings = { ...DEFAULT_SETTINGS, ...loadData().settings };
    registerIpc();
    createWindow();
    createTray();
    globalShortcut.register(SHORTCUT, togglePanel);
    screen.on('display-metrics-changed', placeWindow);
    screen.on('display-added', placeWindow);
    screen.on('display-removed', placeWindow);
  });
}

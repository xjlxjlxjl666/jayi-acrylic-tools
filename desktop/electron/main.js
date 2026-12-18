/**
 * Jayi Acrylic Trade Toolkit - Electron desktop shell.
 *
 * The renderer is the shared vanilla web build (apps/web). Because that build uses native ES
 * modules, the shell serves the repository over a loopback HTTP server instead of file:// URLs,
 * which keeps module loading and CORS behaviour identical to the published web version.
 *
 * Developed by the JayiAcrylicGames team - https://jayiacrylicgames.com
 */
const { app, BrowserWindow, Menu, shell, dialog } = require('electron');
const http = require('node:http');
const path = require('node:path');
const fs = require('node:fs');
const url = require('node:url');

const DEV_ROOT = path.resolve(__dirname, '..', '..');
// When packaged, electron-builder copies apps/ and packages/ into resources/static.
const ROOT = app.isPackaged ? path.join(process.resourcesPath, 'static') : DEV_ROOT;
const START_PAGE = '/apps/web/index.html';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

let server = null;
let mainWindow = null;

function startServer() {
  return new Promise((resolve, reject) => {
    server = http.createServer((req, res) => {
      const requestPath = decodeURIComponent((req.url || '/').split('?')[0]);
      const filePath = path.join(ROOT, requestPath);

      if (!filePath.startsWith(ROOT)) {
        res.writeHead(403).end('Forbidden');
        return;
      }

      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath).toLowerCase()] || 'application/octet-stream' });
        res.end(data);
      });
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => resolve(server.address().port));
  });
}

function buildMenu() {
  const template = [
    {
      label: 'File',
      submenu: [{ role: 'quit' }]
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { role: 'resetZoom' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'JayiAcrylicGames website',
          click: () => shell.openExternal('https://jayiacrylicgames.com')
        },
        {
          label: 'GitHub repository',
          click: () => shell.openExternal('https://github.com/xjlxjlxjl666/jayi-acrylic-tools')
        },
        {
          label: 'Contact sales',
          click: () => shell.openExternal('mailto:games@jayiacrylic.com')
        },
        { type: 'separator' },
        {
          label: 'About',
          click: () => {
            dialog.showMessageBox({
              type: 'info',
              title: 'About',
              message: 'Acrylic Trade Toolkit',
              detail:
                'Desktop build 2.0.0\nWeight, cost, FOB quotation, container loading and unit conversion for acrylic games.\n\nDeveloped by the JayiAcrylicGames team.'
            });
          }
        }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

async function createWindow() {
  const port = await startServer();
  const startUrl = `http://127.0.0.1:${port}${START_PAGE}`;

  mainWindow = new BrowserWindow({
    width: 1180,
    height: 860,
    minWidth: 900,
    minHeight: 640,
    backgroundColor: '#0d1117',
    title: 'Acrylic Trade Toolkit - JayiAcrylicGames',
    show: false,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.webContents.setWindowOpenHandler(({ url: target }) => {
    if (target.startsWith('http:') || target.startsWith('https:')) {
      shell.openExternal(target);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  await mainWindow.loadURL(startUrl);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(async () => {
    buildMenu();
    await createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (server) server.close();
    if (process.platform !== 'darwin') app.quit();
  });
}

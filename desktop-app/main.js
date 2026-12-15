// Almacén EDANMA para Windows: abre la misma app dentro de su propia ventana.
// Sirve los archivos con un protocolo propio (app://almacen/) para que la cámara, el escáner
// y el almacenamiento local funcionen igual que en el celular. No abre ningún servidor ni puerto.
const { app, BrowserWindow, protocol, session, shell, Menu } = require('electron');
const path = require('path');
const fs = require('fs');

const WWW = path.join(__dirname, 'www');
const ORIGEN = 'app://almacen';
// En Windows el tipo de archivo sale del registro del sistema y puede variar: se fija aquí.
const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon'
};

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }
]);

if (!app.requestSingleInstanceLock()) { app.quit(); }

let win = null;
function crearVentana() {
  win = new BrowserWindow({
    width: 1366, height: 860, minWidth: 900, minHeight: 600,
    title: 'Almacén EDANMA', backgroundColor: '#f3f6fb', autoHideMenuBar: true, show: false,
    icon: path.join(__dirname, 'www', 'icon-512.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: false }
  });
  win.once('ready-to-show', () => win.show());
  win.loadURL(ORIGEN + '/index.html');
  // Todo lo que no sea la app se abre en el navegador, no dentro de la ventana.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith(ORIGEN + '/')) { e.preventDefault(); if (/^https?:\/\//i.test(url)) shell.openExternal(url); }
  });
  win.on('closed', () => { win = null; });
}

app.whenReady().then(() => {
  // Archivos de la app: solo se sirve lo que está dentro de www/.
  protocol.handle('app', (req) => {
    const u = new URL(req.url);
    let rel = decodeURIComponent(u.pathname);
    if (rel === '/' || rel === '') rel = '/index.html';
    const full = path.normalize(path.join(WWW, rel));
    if (!full.startsWith(WWW + path.sep)) return new Response('No permitido', { status: 403 });
    // Se lee el archivo completo y se entrega tal cual (más simple y seguro que pasarlo como flujo).
    return fs.promises.readFile(full).then(buf => {
      const tipo = TIPOS[path.extname(full).toLowerCase()] || 'application/octet-stream';
      return new Response(buf, { status: 200, headers: { 'content-type': tipo, 'content-length': String(buf.length), 'cache-control': 'no-cache' } });
    }).catch(e => new Response('No se pudo leer ' + rel + ': ' + (e && e.code || e && e.message || e), { status: e && e.code === 'ENOENT' ? 404 : 500 }));
  });

  // La cámara se permite solo para la propia app (escáner de códigos).
  const ok = (wc, perm, cb, det) => {
    const url = (det && (det.requestingUrl || det.securityOrigin)) || (wc && wc.getURL()) || '';
    cb(perm === 'media' && url.startsWith(ORIGEN));
  };
  session.defaultSession.setPermissionRequestHandler(ok);
  session.defaultSession.setPermissionCheckHandler((wc, perm, origin) => perm === 'media' && String(origin).startsWith(ORIGEN));

  const plantilla = [
    { label: 'Edición', submenu: [{ role: 'undo', label: 'Deshacer' }, { role: 'redo', label: 'Rehacer' }, { type: 'separator' }, { role: 'cut', label: 'Cortar' }, { role: 'copy', label: 'Copiar' }, { role: 'paste', label: 'Pegar' }, { role: 'selectAll', label: 'Seleccionar todo' }] },
    { label: 'Ver', submenu: [{ role: 'reload', label: 'Recargar' }, { type: 'separator' }, { role: 'resetZoom', label: 'Tamaño normal' }, { role: 'zoomIn', label: 'Acercar' }, { role: 'zoomOut', label: 'Alejar' }, { type: 'separator' }, { role: 'togglefullscreen', label: 'Pantalla completa' }, { type: 'separator' }, { role: 'toggleDevTools', label: 'Herramientas de diagnóstico', accelerator: 'Ctrl+Shift+I' }] }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(plantilla));
  crearVentana();
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => app.quit());

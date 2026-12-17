// Almacén EDANMA para Windows: abre la misma app dentro de su propia ventana.
// Sirve los archivos de la app desde un servidor local mínimo que SOLO escucha en esta PC (127.0.0.1),
// para que la cámara, el escáner y el almacenamiento local funcionen igual que en el celular.
const { app, BrowserWindow, session, shell, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');

const WWW = path.join(__dirname, 'www');
// Puerto fijo: el almacenamiento local de la app (sesión, configuración) se guarda por dirección y puerto.
const PUERTOS = [47821, 47822, 47823, 47824];
let ORIGEN = '';
let servidor = null;

const TIPOS = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webmanifest': 'application/manifest+json', '.wasm': 'application/wasm',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon'
};

function atender(req, res) {
  const fin = (code, texto) => { res.writeHead(code, { 'content-type': 'text/plain; charset=utf-8' }); res.end(texto); };
  try {
    // Solo la propia PC puede pedir archivos (protege contra páginas externas).
    const host = String(req.headers.host || '');
    if (!/^(127\.0\.0\.1|localhost):\d+$/.test(host)) return fin(403, 'No permitido');
    if (req.method !== 'GET' && req.method !== 'HEAD') return fin(405, 'No permitido');
    let rel = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (rel === '/' || rel === '') rel = '/index.html';
    const full = path.normalize(path.join(WWW, rel));
    if (!full.startsWith(WWW + path.sep)) return fin(403, 'No permitido');
    fs.readFile(full, (err, buf) => {
      if (err) return fin(err.code === 'ENOENT' ? 404 : 500, 'No se pudo leer ' + rel + ': ' + (err.code || err.message));
      res.writeHead(200, {
        'content-type': TIPOS[path.extname(full).toLowerCase()] || 'application/octet-stream',
        'content-length': buf.length, 'cache-control': 'no-cache', 'x-content-type-options': 'nosniff'
      });
      res.end(req.method === 'HEAD' ? undefined : buf);
    });
  } catch (e) { fin(400, 'Solicitud no válida'); }
}

function iniciarServidor() {
  return new Promise((resolve, reject) => {
    let i = 0;
    const intentar = () => {
      const srv = http.createServer(atender);
      srv.once('error', e => { if (e.code === 'EADDRINUSE' && i < PUERTOS.length - 1) { i++; intentar(); } else reject(e); });
      srv.listen(PUERTOS[i], '127.0.0.1', () => { servidor = srv; resolve(PUERTOS[i]); });
    };
    intentar();
  });
}

if (!app.requestSingleInstanceLock()) { app.quit(); }

// El User-Agent por defecto lleva el nombre de la app ("Almacén"). Chromium manda
// la "é" como un byte suelto (no UTF-8) y Supabase Auth lo rechaza al guardar la
// sesión: la contraseña era correcta pero el inicio de sesión fallaba con error 500.
// Por eso el User-Agent se manda siempre solo con caracteres ASCII.
function uaAscii(ua) {
  return String(ua).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7E]/g, '');
}
app.userAgentFallback = uaAscii(app.userAgentFallback);


/* ---------- Actualizaciones automáticas ----------
   Revisa en GitHub (latest.yml de la versión windows-latest) al abrir y cada 6 horas.
   Si hay una versión nueva la baja en segundo plano, comprueba su huella (sha512)
   y la instala sola al cerrar la app. También ofrece reiniciar en ese momento. */
function versionVisible() {
  try { return JSON.parse(fs.readFileSync(path.join(WWW, 'version.json'), 'utf8')).version || app.getVersion(); } catch (e) { return app.getVersion(); }
}
let actualizador = null, avisoListo = false, revisionManual = false;
function iniciarActualizaciones() {
  if (!app.isPackaged) return;
  try { actualizador = require('electron-updater').autoUpdater; } catch (e) { return; }
  actualizador.autoDownload = true;
  actualizador.autoInstallOnAppQuit = true;
  actualizador.allowDowngrade = false;
  actualizador.logger = null;
  actualizador.on('error', e => {
    if (revisionManual) { revisionManual = false; dialog.showMessageBox(win, {type: 'warning', title: 'Actualizaciones', message: 'No se pudo revisar si hay versión nueva.', detail: 'Revisa tu conexión a internet e inténtalo más tarde.'}); }
  });
  actualizador.on('update-not-available', () => {
    if (revisionManual) { revisionManual = false; dialog.showMessageBox(win, {type: 'info', title: 'Actualizaciones', message: 'Ya tienes la versión más reciente.', detail: 'Versión ' + versionVisible()}); }
  });
  actualizador.on('update-available', () => {
    if (revisionManual) { revisionManual = false; dialog.showMessageBox(win, {type: 'info', title: 'Actualizaciones', message: 'Hay una versión nueva. Se está descargando en segundo plano.', detail: 'Te aviso cuando esté lista.'}); }
  });
  actualizador.on('update-downloaded', async () => {
    if (avisoListo || !win) return; avisoListo = true;
    const r = await dialog.showMessageBox(win, {
      type: 'info', title: 'Actualización lista', buttons: ['Reiniciar ahora', 'Más tarde'], defaultId: 0, cancelId: 1,
      message: 'Ya se descargó la versión nueva de Almacén EDANMA.',
      detail: 'Guarda lo que estés capturando. Si eliges Más tarde, se instala sola la próxima vez que cierres la app. Tus datos no se pierden.'
    });
    if (r.response === 0) setImmediate(() => actualizador.quitAndInstall(true, true));
  });
  const revisar = () => actualizador.checkForUpdates().catch(() => {});
  setTimeout(revisar, 8000);
  setInterval(revisar, 6 * 60 * 60 * 1000);
}
function buscarActualizacionManual() {
  if (!actualizador) return dialog.showMessageBox(win, {type: 'info', title: 'Actualizaciones', message: 'Las actualizaciones solo funcionan en la app instalada.'});
  if (avisoListo) return actualizador.quitAndInstall(true, true);
  revisionManual = true; actualizador.checkForUpdates().catch(() => {});
}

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

app.whenReady().then(async () => {
  try { ORIGEN = 'http://127.0.0.1:' + await iniciarServidor(); }
  catch (e) { require('electron').dialog.showErrorBox('Almacén EDANMA', 'No se pudo iniciar la app: ' + (e.code || e.message)); return app.quit(); }

  session.defaultSession.setUserAgent(uaAscii(session.defaultSession.getUserAgent()));

  // La cámara se permite solo para la propia app (escáner de códigos).
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb, det) => {
    const url = (det && (det.requestingUrl || det.securityOrigin)) || (wc && wc.getURL()) || '';
    cb(perm === 'media' && url.startsWith(ORIGEN));
  });
  session.defaultSession.setPermissionCheckHandler((wc, perm, origin) => perm === 'media' && String(origin).startsWith(ORIGEN));

  const plantilla = [
    { label: 'Edición', submenu: [{ role: 'undo', label: 'Deshacer' }, { role: 'redo', label: 'Rehacer' }, { type: 'separator' }, { role: 'cut', label: 'Cortar' }, { role: 'copy', label: 'Copiar' }, { role: 'paste', label: 'Pegar' }, { role: 'selectAll', label: 'Seleccionar todo' }] },
    { label: 'Ver', submenu: [{ role: 'reload', label: 'Recargar' }, { type: 'separator' }, { role: 'resetZoom', label: 'Tamaño normal' }, { role: 'zoomIn', label: 'Acercar' }, { role: 'zoomOut', label: 'Alejar' }, { type: 'separator' }, { role: 'togglefullscreen', label: 'Pantalla completa' }, { type: 'separator' }, { role: 'toggleDevTools', label: 'Herramientas de diagnóstico', accelerator: 'Ctrl+Shift+I' }] },
    { label: 'Ayuda', submenu: [{ label: 'Buscar actualizaciones', click: () => buscarActualizacionManual() }, { type: 'separator' }, { label: 'Versión ' + versionVisible(), enabled: false }] }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(plantilla));
  crearVentana();
  iniciarActualizaciones();
});
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.on('window-all-closed', () => { if (servidor) servidor.close(); app.quit(); });

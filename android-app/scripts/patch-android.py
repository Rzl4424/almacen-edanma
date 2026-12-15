#!/usr/bin/env python3
"""Personaliza el proyecto Android que genera Capacitor: permiso de cámara,
nombre, íconos y pantalla de inicio. Falla si algo esperado no se encuentra."""
import os, re, shutil, sys

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
AND = os.path.join(ROOT, 'android')
RES = os.path.join(AND, 'app', 'src', 'main', 'res')
MAN = os.path.join(AND, 'app', 'src', 'main', 'AndroidManifest.xml')
version_code = os.environ.get('VERSION_CODE', '1')
version_name = os.environ.get('VERSION_NAME', '1.0')

def read(p):
    with open(p, encoding='utf-8') as f: return f.read()
def write(p, s):
    with open(p, 'w', encoding='utf-8') as f: f.write(s)
def must(cond, msg):
    if not cond:
        print('ERROR:', msg); sys.exit(1)

# 1) Manifiesto: cámara (escáner de códigos y foto de factura)
m = read(MAN)
if 'android.permission.CAMERA' not in m:
    must('<uses-permission' in m, 'no hay uses-permission en AndroidManifest.xml')
    m = m.replace('<uses-permission', '<uses-permission android:name="android.permission.CAMERA" />\n    <uses-feature android:name="android.hardware.camera" android:required="false" />\n    <uses-permission', 1)
write(MAN, m)

# 2) Íconos y pantalla de inicio: borrar los de la plantilla y copiar los nuestros
for d in os.listdir(RES):
    p = os.path.join(RES, d)
    if d.startswith('mipmap-'):
        shutil.rmtree(p)
    if d.startswith('drawable') and os.path.isdir(p):
        for f in os.listdir(p):
            if f.startswith('splash'):
                os.remove(os.path.join(p, f))
for rel in ('drawable/ic_launcher_background.xml', 'drawable-v24/ic_launcher_foreground.xml'):
    f = os.path.join(RES, rel)
    if os.path.exists(f): os.remove(f)
src = os.path.join(ROOT, 'resources', 'res')
must(os.path.isdir(src), 'falta android-app/resources/res')
shutil.copytree(src, RES, dirs_exist_ok=True)

# 3) Nombre visible de la app
sp = os.path.join(RES, 'values', 'strings.xml')
s = read(sp)
s = re.sub(r'(<string name="app_name">).*?(</string>)', r'\1Almacén EDANMA\2', s)
s = re.sub(r'(<string name="title_activity_main">).*?(</string>)', r'\1Almacén EDANMA\2', s)
write(sp, s)

# 4) Versión (cada compilación sube el número para poder actualizar encima)
bg = os.path.join(AND, 'app', 'build.gradle')
g = read(bg)
g, n1 = re.subn(r'versionCode\s+\d+', f'versionCode {version_code}', g)
g, n2 = re.subn(r'versionName\s+"[^"]*"', f'versionName "{version_name}"', g)
must(n1 == 1 and n2 == 1, 'no se pudo poner versionCode/versionName en build.gradle')
write(bg, g)
print('Proyecto Android personalizado. versionCode', version_code, 'versionName', version_name)

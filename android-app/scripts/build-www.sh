#!/usr/bin/env bash
# Copia la web (raíz del repo) a android-app/www para empaquetarla en el APK.
set -euo pipefail
cd "$(dirname "$0")/../.."
rm -rf android-app/www && mkdir -p android-app/www
cp index.html visor.html manifest.webmanifest version.json icon-192.png icon-512.png icon-maskable-512.png android-app/www/
cp -r lib android-app/www/lib
echo "www listo: $(du -sh android-app/www | cut -f1)"

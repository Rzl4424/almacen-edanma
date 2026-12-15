#!/usr/bin/env bash
# Copia la web (raíz del repo) a desktop-app/www para empaquetarla en la app de Windows.
set -euo pipefail
cd "$(dirname "$0")/../.."
rm -rf desktop-app/www && mkdir -p desktop-app/www
cp index.html visor.html manifest.webmanifest version.json icon-192.png icon-512.png icon-maskable-512.png desktop-app/www/
cp -r lib desktop-app/www/lib
echo "www listo: $(du -sh desktop-app/www | cut -f1)"

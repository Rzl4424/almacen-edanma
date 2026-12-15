# App de Android (APK) de Almacén EDANMA

El APK se genera solo en GitHub (pestaña **Actions**, "Compilar APK de Android") cada vez que cambia
la app. Para instalarlo en un celular, abre en el teléfono:

https://github.com/Rzl4424/almacen-edanma/releases/tag/apk-latest

y descarga `Almacen-EDANMA.apk`. Android pedirá permitir "instalar apps de esta fuente" la primera vez.

- La app va empacada en el APK (la web de la raíz del repo). Para sacar una versión nueva basta con subir
  los cambios a `main`: el flujo compila y reemplaza el APK de esa página.
- Las descargas (Excel, vale, respaldo) abren la hoja de "Compartir/Guardar" del celular.
- **Llave de firma.** El APK se firma con una llave guardada en los secretos del repositorio
  (`ANDROID_KEYSTORE_B64` y `ANDROID_KEYSTORE_PASSWORD`, en Settings > Secrets and variables > Actions).
  Debe ser siempre la misma para que un APK nuevo se instale encima del anterior sin borrar los datos.
  La llave no está en el repositorio, que es público. Si faltan los secretos, el flujo firma con una llave
  temporal: el APK instala, pero la versión siguiente no se podrá instalar encima.
- `resources/` tiene los íconos y la pantalla de inicio; el logo en vector está en `../logo/`.

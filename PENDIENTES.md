# Pendientes de la app (ideas anotadas, aún sin hacer)

Ideas de mejora de la interfaz. Ninguna cambia datos ni permisos; las dos primeras agregan funciones nuevas, por eso se dejaron aparte.

## Interfaz
1. **Tarjetas de resumen que filtran la tabla** (Existencias). Al hacer clic en "Lotes vencidos con existencia", "Caducan en 90 días o menos" o "Productos bajo el mínimo", la tabla se filtra a esos productos. Hoy son solo informativas.
2. **Barra de pestañas fija abajo en el celular**, con íconos, como en una app. Hoy el nombre "Proveedores y clientes" se corta en pantallas angostas.
3. **Columna Ubicación**: hacerla más angosta u ocultarla cuando todos los productos la tienen vacía.
4. **Botón "Ver almacén en 3D"**: subirlo junto a las acciones de la tabla (hoy queda abajo a la izquierda).
5. **Pantallas con pocos datos** (por ejemplo Entradas): aprovechar el espacio vacío con un resumen del mes o un mensaje de ayuda.

## Comportamiento
6. **Tecla Escape** no cierra las ventanas (modales). Arreglarlo cambia la lógica, por eso no se tocó.

## Respaldo y seguridad
7. **Respaldo automático**: copia nocturna a un repositorio PRIVADO (GitHub Actions) más un respaldo diario dentro de la app.
8. **Supabase**: limpiar permisos sobrantes del rol anónimo (comandos `revoke` ya preparados) y revisar los Storage buckets.

## APK
9. **Aviso de actualización dentro del APK** cuando haya una versión nueva.

# Pendientes de la app (ideas anotadas, aún sin hacer)

Ideas de mejora de la interfaz. Ninguna cambia datos ni permisos; las dos primeras agregan funciones nuevas, por eso se dejaron aparte.

## Interfaz
1. **Tarjetas de resumen que filtran la tabla** (Existencias). Al hacer clic en "Lotes vencidos con existencia", "Caducan en 90 días o menos" o "Productos bajo el mínimo", la tabla se filtra a esos productos. Hoy son solo informativas.
2. **Barra de pestañas fija abajo en el celular**, con íconos, como en una app. Hoy el nombre "Proveedores y clientes" se corta en pantallas angostas.
3. **Columna Ubicación**: hacerla más angosta u ocultarla cuando todos los productos la tienen vacía.
4. **Botón "Ver almacén en 3D"**: subirlo junto a las acciones de la tabla (hoy queda abajo a la izquierda).
5. **Pantallas con pocos datos** (por ejemplo Entradas): aprovechar el espacio vacío con un resumen del mes o un mensaje de ayuda.

## Respaldo y seguridad
6. **Respaldo diario dentro de la app**. La copia nocturna a un repositorio privado ya funciona; falta que la app guarde una copia por su cuenta al abrirse.

## APK

## Inteligencia artificial (en espera de la opinión del equipo)
7. **Prueba de modelos con facturas reales.** Pasar 10 a 15 fotos de facturas de proveedores (incluidas borrosas) por Claude Sonnet 5.5, Gemini 3.8 Flash y Mistral Document AI, y elegir el que menos se equivoque en cantidades, lotes, caducidades y precios. Preferencia inicial: Sonnet 5.5.
8. **Pago de la IA (Claude).** En platform.claude.com → Settings → Billing → "Buy credits": cargar 10 USD al mes, con la recarga automática (auto-reload) APAGADA, para que nunca cobre de más. El saldo vence al año. Es aparte del plan Pro.
9. **Llave de la IA.** Crear una API key en la Consola y guardarla como secreto en Supabase (Edge Function). Nunca dentro de la app ni pegada en el chat.
10. **Fases:** (1) leer facturas en foto y llenar los renglones; (2) armar salidas/cotizaciones desde pedidos de WhatsApp o correo; (3) preguntas en lenguaje normal ("¿cuánto hay de X?", "¿qué caduca este mes?", leer pedidos del correo con permiso solo de lectura, editar datos con aprobación); (4) compras sugeridas semanales. Regla: la IA nunca guarda ni borra sola; siempre se revisa y aprueba.

## Mantenimiento del código
11. **Dividir `index.html` en partes.** Hoy casi toda la app (unas 12,800 líneas) vive en un solo archivo. Funciona bien, pero conviene separarlo en módulos (por ejemplo: estilos, captura de movimientos, existencias, caducos, respaldo, conexión con Supabase) para que sea más fácil de mantener y de revisar. Hacerlo sin cambiar el comportamiento y probando web, Windows y APK al terminar.

## Infraestructura (a futuro)
12. **Nube propia en un NAS (Ugreen).** Hoy la base en Supabase ocupa unos 12 MB en total y los datos del almacén apenas ~80 KB, así que no urge. Si el espacio se acerca al límite del plan gratis, planear el cambio a un NAS: montar la base de datos (por ejemplo en Docker), acceso seguro desde fuera de la oficina, respaldos y qué pasa si se va la luz o el internet. Mientras tanto: no guardar fotos de facturas dentro de la base; si se guardan, que sea en archivos aparte para moverlas fácil.

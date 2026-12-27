# Analítica de la landing

La propiedad existente es `531045367`, flujo web `14296013740`, etiqueta
`G-T5ZSHD3VT0`. Las APIs Admin y Data habilitan consultas, no recopilan visitas
por sí solas. No se contrata Analytics 360 ni se añaden exportaciones a BigQuery.

`public/analytics.js` se incluye en la landing, precios y páginas legales.
Solo funciona en los dominios públicos de producción. No carga Google antes
del consentimiento. Ambas elecciones tienen igual prominencia y la página
sigue disponible al rechazar. El botón Configurar cookies permite cambiar la elección.
La preferencia se guarda como `playworship.analytics-consent.v1` en localStorage.
GPC y Do Not Track deshabilitan la medición, incluso con permiso guardado.

Tras aceptar se carga gtag.js una sola vez por documento y se registra una
visita. No se configuran User-ID, correo ni funciones de publicidad/Google
Signals. Las URLs de página y referencia enviadas explícitamente se limpian
de query y hash. Retirar el permiso activa ga-disable, deniega almacenamiento
de analítica y borra cookies _ga accesibles; no borra datos ya recogidos.
La medición es parcial: rechazos, bloqueadores y señales de privacidad no se
cuentan. No hay datos retroactivos de visitas anteriores a esta integración.

Verificación local: `node --test qa/analytics.test.mjs`, `npm run build` y
`git diff --check`. Comprobar además en un navegador la carga y el consentimiento
en escritorio/móvil, y los eventos en Analytics/Tag Assistant tras aceptar.
Una etiqueta publicada no demuestra por sí sola recepción de eventos.

Desplegar con `npm run deploy`: exige main sincronizado con origin/main y
fuentes guardadas, conserva checkout Live y desactiva el modo de review.

## Clics de descarga

En GA4, crea una exploración libre con filtro Nombre del evento igual a
`download_click`, filas Origen de descarga (`download_origin`), columnas
Destino de descarga (`download_destination`) y métrica Número de eventos.
Ambas dimensiones son de evento. Para campañas añade Fuente/medio de la sesión
y Campaña de la sesión. No sumar click ni file_download de medición mejorada.
Un clic no acredita que se haya descargado, instalado ni abierto la app.

Los botones identifican app_store (iPhone/iPad), mac_app_store, google_play,
microsoft_store (incluye abrir la tienda nativa), windows_x64, windows_x86,
macos_pkg, android_apk o testflight. El filtro de Google Play no incluye apuntarse a la beta.

Usar etiquetas en los enlaces nuevos, antes del fragmento. Ejemplos:

- https://playworship.app/?utm_source=facebook&utm_medium=social&utm_campaign=pw_perfil#descargas
- https://playworship.app/?utm_source=instagram&utm_medium=social&utm_campaign=pw_bio#descargas
- https://playworship.app/?utm_source=tiktok&utm_medium=social&utm_campaign=pw_bio#descargas
- https://playworship.app/?utm_source=google&utm_medium=cpc&utm_campaign=pw_multitracks#descargas

Se exige una pareja de fuente y medio de la lista de campaign() en analytics.js.
Nombres de campaña con prefijo pw_ y sin datos personales. Sin etiquetas se
clasifica el dominio de referencia de la página, no se deduce si es publicidad.
internal indica navegación interna, other_referral otro sitio y direct_or_unknown
incluye navegadores que ocultan el origen. La atribución del clic corresponde
a la entrada a ese documento, no necesariamente al primer contacto del usuario.

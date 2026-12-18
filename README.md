# Play Worship — Landing (React + Vite + TypeScript)

Landing de PlayWorship con demostraciones integradas, descargas y planes Local y Cloud.

## Stack

Las tarjetas principales enlazan con las tiendas. Para los instaladores alternativos de escritorio, la landing consulta el manifiesto público
`https://storage.googleapis.com/adoracion-studio-installers-20260516-28602/installers/latest.json`
al cargar la página. El CI de la app lo actualiza tras publicar los instaladores
firmados. Si el manifiesto no responde, las tiendas siguen disponibles y los instaladores
alternativos muestran una advertencia sin anunciar un número de versión. En desarrollo, Vite sirve el manifiesto
por `/api/downloads/latest.json` para que funcione desde la LAN.

- **Vite 5** — bundler / dev server
- **React 18** + **TypeScript 5** (strict)
- **Firebase Hosting** — deploy estático (`dist/`)

El diseño general se define en `src/styles/styles.css` y las paletas en `src/styles/themes.css`. Las demostraciones, descargas y preferencias de tema tienen estilos propios. Las páginas estáticas de precios y Android comparten `public/site-pages.css`.

## Estructura

```
landing-playworship/
├── index.html                 # shell mínimo de Vite
├── package.json
├── tsconfig*.json
├── vite.config.ts
├── firebase.json              # apunta public → dist/ con rewrite a index.html
├── public/                    # se sirve tal cual en /
│   └── assets/                # gifs, videos, imágenes
└── src/
    ├── main.tsx               # entry point (createRoot + App)
    ├── App.tsx                # composición de secciones + BillingProvider
    ├── styles/
    │   └── styles.css         # CSS global (variables, layout, componentes)
    ├── components/
    │   ├── Header.tsx         # sticky header + menú móvil
    │   ├── Hero.tsx           # portada con el mezclador, descargas y planes
    │   ├── Aurora.tsx         # wrapper React del shader WebGL
    │   ├── Cinemagraph.tsx
    │   ├── MobileShowcase.tsx # captura de Android y enlaces a las tiendas
    │   ├── ProductCapture.tsx # capturas ampliables y grabaciones opcionales
    │   ├── ScrollShowcase.tsx # guías de importación, ensayo y mezcla
    │   ├── ProductOverview.tsx # funciones con enlaces directos a las guías
    │   ├── Pricing.tsx        # planes + checkout overlay de Paddle
    │   ├── Faq.tsx            # accordion nativo <details>
    │   ├── CtaFinal.tsx
    │   └── Footer.tsx
    ├── context/
    │   └── BillingContext.tsx # estado compartido mensual/anual
    ├── hooks/
    │   ├── useScrolled.ts     # sticky shadow al hacer scroll
    │   ├── useReveal.ts       # IntersectionObserver para .reveal
    │   ├── useOutsideClick.ts # genérico para dropdowns/menus
    └── lib/
        └── auroraShader.ts    # GLSL + setup de ogl (pausa por viewport,
                               # respeta prefers-reduced-motion)
```

## Estilo y centro de ayuda

La portada y el pie usan el icono de PlayWorship mediante `BrandLogo`. La página presenta las funciones por tarea, sin anunciar versiones concretas. Los enlaces de tienda y las opciones de instalación conservan sus rutas de distribución. La compra de Cloud usa el checkout de Paddle.

El [centro de ayuda](https://help.playworship.app) se mantiene de forma independiente en [playworship-help](https://github.com/luisberna0324/playworship-help), con sus propios temas claro, oscuro y sistema, guías y configuración de Firebase Hosting. No requiere compilar ni desplegar esta página principal.

## Comandos

```bash
npm install        # instalar dependencias
npm run dev        # dev server en http://localhost:5173
npm run build      # compila TS + bundle producción a dist/
npm run preview    # sirve dist/ en http://localhost:4173
npm run deploy     # main actualizado y publicado + build Live + Firebase Hosting
```

### Publicar producción sin retroceder la landing

`npm run deploy` actualiza la referencia `origin/main` y sólo publica si `main`
coincide exactamente con ella y no hay cambios de código pendientes. Conserva los
archivos locales ajenos al despliegue. La compilación fuerza
`VITE_CLOUD_CHECKOUT_ENABLED=true` y `VITE_REVIEW_PREVIEW=false`; no utiliza
`build:preview` ni `firebase.preview.json`. El destino `landing` está fijado al sitio
`play-worship` y se publica con `--only hosting:landing`. Para comprobar las condiciones sin
compilar ni publicar: `node scripts/deploy-live.mjs --check`.

Los enlaces de Paddle con `?_ptxn=...` inicializan el SDK Live automáticamente.
Paddle abre la transacción indicada; la landing no la reemplaza por otra compra.
La revisión Sandbox nunca inicializa enlaces Live. Antes de publicar, comprobar
el build Live con `node qa/check-live-paddle.cjs` (requiere `jsdom`, o su ruta en
`PLAYWORSHIP_QA_JSDOM`), además de las pruebas de temas/videos y la revisión visual.

## Novedades de la aplicacion

Cada tarjeta de descarga incluye `ReleaseNotesLink` justo despues de su boton
principal: "Notas de version", que lleva a `https://help.playworship.app/#novedades`.
No hay un bloque independiente. No muestra numeros, fechas ni resumenes,
ni consulta el feed desde la landing. La ayuda conserva el historial y carga el
detalle por version bajo demanda. Descargas, pagos y tiendas no cambian.

La fuente editorial sigue siendo `release-notes/<version>.json` del repositorio
de la app. El generador y sincronizador de resumenes quedan preparados para uso
futuro; `src/generated/release-summary.json` no se muestra ni se incluye en el
boton. No editar ese archivo generado a mano.

```sh
npm run sync:releases -- /ruta/checkout/app/output/release-document/latest.json
npm run test:releases
npm run build
```

Despues de publicar el feed de la app, `npm run sync:releases` sin argumento
actualiza el respaldo desde GCS. `src/releases/releaseSummary.ts` valida la
entrada antes de reemplazarlo. El comando de sincronizacion no despliega sitios
ni ejecuta suites. Activar el feed y publicar los sitios son pasos separados;
ejecutar estas pruebas no hace ninguna de esas publicaciones.

## Capturas y videos de la landing

La portada, la vista móvil y las pestañas usan capturas de la aplicación
en `public/assets/captures/`. Para renovarlas, usa canciones de demostración sin
datos personales. Comprueba las dimensiones en `ProductCapture.tsx`, los textos
alternativos y la imagen de redes de `index.html`. Los enlaces a guías utilizan
los identificadores de artículo y sección de `playworship-help/src/content.ts`.

En **Funciones**, las pestañas **Mezcla**, **Niveles** y **Ecualizador** muestran
las capturas `preparar.webp`, `equilibrio.webp` y `ecualizador.webp`. Para pantallas
pequeñas se usan las variantes `-movil.webp`, verticales en las dos primeras y
horizontal en la tercera. El enlace para ampliar abre siempre la imagen visible.
El rótulo «En beta» identifica estas vistas hasta verificar su
disponibilidad en las tiendas.
Tras renovar las imágenes, compila y ejecuta `node qa/check-motion.cjs` con
`PLAYWORSHIP_QA_JSDOM` si necesitas indicar la ruta a jsdom. La prueba recorre
las tres pestañas y comprueba los archivos, el foco y el enlace a la guía.

Para las demostraciones de la app usamos MP4 en lugar de GIF: mantiene el texto
nítido y descarga mucho menos. El preset está en `scripts/encode-demo-video.sh`:
H.264, 24 fps, ancho máximo de 1280 px sin ampliar el original, CRF 20,
`preset slow`, `yuv420p`, `faststart` y sin audio. También genera un JPG de
poster, tomado a los 3 segundos (o a mitad de los videos más cortos).

«Ver demo» reproduce la grabación sin audio en el lugar de la captura.
La portada usa `transporte.mp4`, Setlists usa `navegacion.mp4` y Secciones usa
`edicion.mp4`. Los tres archivos se sirven desde `public/assets/captures/` a 1280 × 720.
El botón monta `ProductionVideo` solo al pulsarlo. La reproducción usa controles nativos, se pausa al salir de pantalla y se desmonta al cambiar de pestaña de función.

```bash
bash scripts/encode-demo-video.sh public/assets/video/mi-demo.mp4
# Genera mi-demo-web.mp4 y mi-demo-web-poster.jpg junto al original.
```

Se puede indicar una ruta de salida como segundo argumento. El script requiere
`ffmpeg` y `ffprobe` y no sobrescribe archivos existentes. Al añadir un video a
una sección, usar el MP4 optimizado en `ProductionVideo` y el JPG como `poster`.

## Notas de la migración

- **Assets**: lo que era `assets/...` ahora vive en `public/assets/...` y se
  referencia con paths absolutos (`/assets/...`). Vite los copia a `dist/assets`
  en el build tal cual, sin hashing.
- **CSS**: el archivo original (`css/styles.css`) se movió a
  `src/styles/styles.css` y se importa desde `src/main.tsx`. No hubo cambios
  funcionales — sólo se preserva el `url()` inline de la textura de ruido.
- **Aurora**: el viejo `js/aurora.js` (módulo ESM con `ogl` desde `esm.sh`) se
  reemplazó por un módulo TypeScript bajo `src/lib/auroraShader.ts` que importa
  `ogl` desde `node_modules`. Misma lógica de pausa por viewport y
  `prefers-reduced-motion`.
- **Interacciones**: el vanilla `main.js` se partió en hooks reutilizables
  (`useScrolled`, `useReveal`, `useOutsideClick`) y estado local
  por componente. El toggle de pricing se maneja vía `BillingContext`.
  Los botones Cloud abren el checkout de Paddle sobre esta página, sin correo
  ni inicio de sesión previo. En desarrollo, Vite consulta `/api/paddle/config`
  al backend local en el puerto 3001. En producción, el checkout se habilita
  con `VITE_CLOUD_CHECKOUT_ENABLED=true` sólo después de desplegar el backend,
  configurar el webhook y verificar la compra Sandbox. Firebase Hosting
  redirige únicamente `/api/paddle/config` a Cloud Run; la landing no recibe
  datos de tarjeta ni procesa webhooks.
  Para validar Sandbox en el sitio publicado sin mostrar pagos de prueba a todos,
  abrí `/?sandbox=1#precios`. Esa URL revela los botones de prueba y consulta
  `/api/paddle/config?mode=sandbox`; la vista normal conserva «Consultar por Cloud».
  El backend limita la activación de Cloud a una cuenta sintética durante esta fase.
- **Firebase**: `firebase.json` ahora apunta `public` a `dist/` y agrega un
  rewrite global a `/index.html` (SPA fallback por si en el futuro se agregan
  rutas).

## Pendiente / nice-to-have

- ESLint + Prettier (no incluidos para mantener el PR chico).
- Tests (Vitest + React Testing Library) si el proyecto crece más allá de
  una landing.

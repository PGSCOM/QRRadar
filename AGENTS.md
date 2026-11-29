# AGENTS.md

## Qué es
Página estática (`qr-id`) que abre la cámara, detecta varios QR a la vez y resalta el que coincide con `?qr=VALOR`. Se publica en un subpath (`/qr-id/`), así que **todas las rutas deben ser relativas**.

## Estructura
- `index.html`: marcado mínimo (cabecera con formulario, `<video>` + `<canvas>`, pie de estado).
- `app.js`: toda la lógica (módulo ES, sin dependencias de build).
- `style.css`: estilos.
- `vendor/barcode-detector/`: polyfill `barcode-detector` + `zxing_reader.wasm` en local.
- `README.md`: uso y despliegue.

## Reglas
- Sin framework, sin bundler, sin `package.json`, sin paso de build. Debe servirse tal cual.
- Motor por defecto: `BarcodeDetector` nativo; si no existe o no soporta `qr_code`, polyfill de `vendor/`. `?motor=polyfill` fuerza el polyfill.
- Parámetros de URL: `qr` (repetible) y `motor`. Si hay `qr`, la barra superior se oculta.
- Coordenadas: el canvas tiene la resolución nativa del vídeo y se escala por CSS; no usar `object-fit`.
- La cámara exige HTTPS o `localhost`.
- No tocar los archivos de `vendor/` a mano; se actualizan copiando desde los paquetes npm (ver README).
- Textos de interfaz y comentarios en español.

## Probar
Servir en local con una sola línea:

```bash
python3 -m http.server 8000
```

Abrir `http://localhost:8000/?qr=VALOR`. Para probar sin cámara real, Chrome admite `—use-fake-device-for-media-stream —use-file-for-fake-video-capture=ARCHIVO.y4m`. Chrome en Linux no trae `BarcodeDetector` nativo, así que ahí se ejercita el polyfill.

## Antes de dar un cambio por bueno
- Comprobar con varios QR en pantalla: el objetivo sale en verde, los demás en naranja y la barra de estado cuenta bien.
- Probar con y sin `?qr=` y con `?motor=polyfill`.
- Revisar que no se han introducido rutas absolutas (`/algo`).

# Resaltador de QR

Página estática que abre la cámara, detecta **todos los QR** que ve y marca en verde el que coincide con el valor que le pases por la URL.

## Uso

```
https://pgscom.github.io/QRRadar/?qr=VALOR
```

- `?qr=VALOR` → valor exacto del QR a destacar. Se puede repetir: `?qr=A&qr=B`.
- El idioma se elige automáticamente según las preferencias del navegador (inglés o español; por defecto, español). Puedes forzarlo con `?lang=en` o `?lang=es`.
- Si el valor lleva espacios o símbolos, codifícalo (`encodeURIComponent`).
- También puedes escribirlo en el cuadro de texto de arriba; actualiza la URL sin recargar.
- `?motor=polyfill` fuerza el polyfill (para probarlo en un navegador con `BarcodeDetector` nativo).

Los QR detectados que no coinciden se dibujan con un contorno naranja fino.

## Motor de detección

1. **`BarcodeDetector` nativo** del navegador, si existe y soporta `qr_code`.
2. Si no, **`barcode-detector`** (polyfill basado en zxing-cpp / WASM), incluido en `vendor/barcode-detector/`. No depende de ningún CDN.

## English

A static page that opens the camera, detects **every QR code** in view, and highlights in green the one matching the value provided in the URL.

### Usage

```
https://pgscom.github.io/QRRadar/?qr=VALUE&lang=en
```

- `?qr=VALUE` → exact QR code value to highlight. It can be repeated: `?qr=A&qr=B`.
- The interface language is selected automatically from the browser preferences (English or Spanish; Spanish is the fallback). Override it with `?lang=en` or `?lang=es`.
- Encode values containing spaces or symbols with `encodeURIComponent`.
- You can also enter a value in the text field; the URL updates without reloading.
- `?motor=polyfill` forces the polyfill (useful for testing in a browser with native `BarcodeDetector`).

Detected QR codes that do not match are outlined in orange.

### Detection engine

1. The browser's native **`BarcodeDetector`**, if available and supporting `qr_code`.
2. Otherwise, **`barcode-detector`** (a zxing-cpp / WASM-based polyfill) from `vendor/barcode-detector/`. It does not depend on a CDN.
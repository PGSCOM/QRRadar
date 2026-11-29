# Resaltador de QR

[Español](README.md) | [English](README.en.md)

Página estática que abre la cámara, detecta **todos los QR** que ve y marca en verde el que coincide con el valor que le pases por la URL.

## Uso

```
https://pgscom.github.io/QRRadar/?qr=VALOR
```

- `?qr=VALOR` → valor exacto del QR a destacar. Se puede repetir: `?qr=A&qr=B`.
- `?texto=TEXTO` → texto opcional que aparece sobre el QR destacado; si se omite, se muestra el contenido del QR como antes.
- El idioma se elige automáticamente según las preferencias del navegador (inglés o español; por defecto, español). Puedes forzarlo con `?lang=en` o `?lang=es`.
- Si un valor lleva espacios o símbolos, codifícalo (`encodeURIComponent`).
- También puedes escribirlo en el cuadro de texto de arriba; actualiza la URL sin recargar.
- `?motor=polyfill` fuerza el polyfill (para probarlo en un navegador con `BarcodeDetector` nativo).
- La cámara requiere HTTPS o `localhost`.

Los QR detectados que no coinciden se dibujan con un contorno naranja fino.

## Motor de detección

1. **`BarcodeDetector` nativo** del navegador, si existe y soporta `qr_code`.
2. Si no, **`barcode-detector`** (polyfill basado en zxing-cpp / WASM) se carga desde jsDelivr. Necesita conexión a internet cuando se usa el polyfill, también al forzarlo con `?motor=polyfill`.
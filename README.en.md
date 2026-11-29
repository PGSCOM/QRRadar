# QR Highlighter

[Español](README.md) | [English](README.en.md)

A static page that opens the camera, detects **all QR codes** in view, and highlights in green the one matching the value provided in the URL.

## Usage

```
https://pgscom.github.io/QRRadar/?qr=VALUE&lang=en
```

- `?qr=VALUE` → exact QR code value to highlight. It can be repeated: `?qr=A&qr=B`.
- `?texto=TEXT` → optional text displayed above the highlighted QR; if omitted, the QR contents are shown as before.
- The interface language is selected automatically from browser preferences (English or Spanish; Spanish is the fallback). Override it with `?lang=en` or `?lang=es`.
- Encode values containing spaces or symbols (including `texto`) with `encodeURIComponent`.
- You can also enter a value in the text field; the URL updates without reloading.
- `?motor=polyfill` forces the polyfill, even in browsers with native `BarcodeDetector`.
- Camera access requires HTTPS or `localhost`.

Detected QR codes that do not match are outlined in orange.

## Detection engine

1. The browser's native **`BarcodeDetector`**, if available and supporting `qr_code`.
2. Otherwise, **`barcode-detector`** (a zxing-cpp / WASM-based polyfill) is loaded from jsDelivr. An internet connection is required when the polyfill is used, including when forced with `?motor=polyfill`.

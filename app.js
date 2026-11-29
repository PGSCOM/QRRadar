// Resaltador de QR
// - Parámetro de URL: ?qr=VALOR (se puede repetir: ?qr=A&qr=B)
// - Parámetro opcional: ?texto=TEXTO cambia la etiqueta del QR destacado.
// - Motor por defecto: BarcodeDetector nativo; si no existe, polyfill local (vendor/).
// - ?motor=polyfill fuerza el polyfill (útil para probarlo).

const video = document.getElementById("video");
const canvas = document.getElementById("overlay");
const ctx = canvas.getContext("2d");
const estado = document.getElementById("estado");
const form = document.getElementById("form");
const input = document.getElementById("qr");

const params = new URLSearchParams(location.search);
const languageOverride = params.get("lang");
const preferredLanguages = navigator.languages?.length ? navigator.languages : [navigator.language];
let language = ["en", "es"].includes(languageOverride)
  ? languageOverride
  : preferredLanguages
      .map((preferred) => preferred.split("-")[0].toLowerCase())
      .find((preferred) => preferred === "en" || preferred === "es") || "es";
let targets = params.getAll("qr").map((s) => s.trim()).filter(Boolean);
const textoEtiqueta = params.has("texto") ? params.get("texto") : null;
let statusPhase = "starting";
let errorMessage = "";
input.value = targets.join(", ");

const text = {
  es: {
    title: "Resaltador de QR",
    placeholder: "Valor del QR a destacar",
    submit: "Destacar",
    starting: "Iniciando…",
    cameraUnavailable: "Este navegador no permite acceder a la cámara (¿falta HTTPS?).",
    requestingCamera: "pidiendo cámara…",
    detected: (count) => `QR detectado${count === 1 ? "" : "s"}`,
    enterTarget: "escribe arriba el valor a destacar (o usa ?qr=VALOR)",
    targetFound: "✔ objetivo encontrado",
    targetMissing: "objetivo no visible",
    error: "Error",
  },
  en: {
    title: "QR Highlighter",
    placeholder: "QR value to highlight",
    submit: "Highlight",
    starting: "Starting…",
    cameraUnavailable: "This browser cannot access the camera (is HTTPS required?).",
    requestingCamera: "requesting camera…",
    detected: (count) => `QR code${count === 1 ? "" : "s"} detected`,
    enterTarget: "enter a value above to highlight (or use ?qr=VALUE)",
    targetFound: "✔ target found",
    targetMissing: "target not visible",
    error: "Error",
  },
};

function aplicarIdioma() {
  const traduccion = text[language];
  document.documentElement.lang = language;
  document.title = traduccion.title;
  input.placeholder = traduccion.placeholder;
  input.setAttribute("aria-label", traduccion.placeholder);
  form.querySelector("button").textContent = traduccion.submit;
  if (statusPhase === "error") {
    setEstado(`${traduccion.error}: ${errorMessage}`, "error");
  } else if (statusPhase === "starting") {
    setEstado(traduccion.starting);
  } else if (statusPhase === "camera") {
    setEstado(`${language === "en" ? "Engine" : "Motor"}: ${motor} · ${traduccion.requestingCamera}`);
  } else {
    actualizarEstado(lastCodes.length, lastCodes.some((code) => targets.includes(code.rawValue.trim())));
  }
}

function t(key, ...args) {
  const value = text[language][key];
  return typeof value === "function" ? value(...args) : value;
}

aplicarIdioma();
setEstado(t("starting"));

// Si el QR llega por URL, no hace falta la barra de entrada
if (targets.length) document.querySelector("header").style.display = "none";

let motor = "";
let lastCodes = [];
let lastSeen = 0;
const HOLD_MS = 200; // mantiene el marcado un instante para evitar parpadeos

function setEstado(texto, clase = "") {
  estado.textContent = texto;
  estado.className = clase;
}

// ---------- Selección de motor ----------

async function crearDetector() {
  const forzarPolyfill = params.get("motor") === "polyfill";

  if (!forzarPolyfill && "BarcodeDetector" in window) {
    try {
      const formatos = await window.BarcodeDetector.getSupportedFormats();
      if (formatos.includes("qr_code")) {
        motor = "nativo";
        return new window.BarcodeDetector({ formats: ["qr_code"] });
      }
    } catch (_) {
      /* cae al polyfill */
    }
  }

  const mod = await import("https://cdn.jsdelivr.net/npm/barcode-detector@3.2.5/dist/es/ponyfill.js");
  motor = "polyfill";
  return new mod.BarcodeDetector({ formats: ["qr_code"] });
}

// ---------- Cámara ----------

async function iniciarCamara() {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: false,
    video: {
      facingMode: { ideal: "environment" },
      width: { ideal: 1920 },
      height: { ideal: 1080 },
    },
  });
  video.srcObject = stream;
  await video.play();
  await new Promise((ok) =>
    video.videoWidth ? ok() : video.addEventListener("loadedmetadata", ok, { once: true })
  );
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
}

// ---------- Dibujo ----------

function trazarPoligono(puntos) {
  ctx.beginPath();
  puntos.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath();
}

function dibujar(codes) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const grosor = Math.max(2, canvas.width / 320);
  let encontrado = false;

  // Primero los demás, para que el objetivo quede siempre encima
  const esObjetivo = (c) => targets.includes(c.rawValue.trim());
  const ordenados = [...codes].sort((a, b) => esObjetivo(a) - esObjetivo(b));

  for (const c of ordenados) {
    const pts = c.cornerPoints;
    if (!pts || pts.length < 3) continue;

    if (esObjetivo(c)) {
      encontrado = true;
      trazarPoligono(pts);
      ctx.fillStyle = "rgba(0, 230, 118, 0.28)";
      ctx.fill();
      ctx.lineWidth = grosor * 2;
      ctx.strokeStyle = "#00e676";
      ctx.lineJoin = "round";
      ctx.stroke();

      const texto =
        textoEtiqueta ?? (c.rawValue.length > 40 ? c.rawValue.slice(0, 37) + "…" : c.rawValue);
      const fuente = Math.max(16, canvas.width / 45);
      ctx.font = `600 ${fuente}px system-ui, sans-serif`;
      const x = Math.min(...pts.map((p) => p.x));
      const y = Math.min(...pts.map((p) => p.y)) - fuente * 0.6;
      const ancho = ctx.measureText(texto).width + fuente;
      ctx.fillStyle = "#00e676";
      ctx.fillRect(x, y - fuente, ancho, fuente * 1.4);
      ctx.fillStyle = "#031a0b";
      ctx.fillText(texto, x + fuente / 2, y + fuente * 0.1);
    } else {
      trazarPoligono(pts);
      ctx.lineWidth = grosor;
      ctx.strokeStyle = "#ffb300";
      ctx.lineJoin = "round";
      ctx.stroke();
    }
  }

  actualizarEstado(codes.length, encontrado);
}

function actualizarEstado(n, encontrado) {
  statusPhase = "ready";
  const base = `${language === "en" ? "Engine" : "Motor"}: ${motor} · ${n} ${t("detected", n)}`;
  if (!targets.length) {
    setEstado(`${base} · ${t("enterTarget")}`);
  } else if (encontrado) {
    setEstado(`${base} · ${t("targetFound")}`, "ok");
  } else {
    setEstado(`${base} · ${t("targetMissing")}`);
  }
}

// ---------- Bucle de detección ----------

function arrancarBucle(detector) {
  let ocupado = false;
  let ultimo = 0;

  async function tick(ahora) {
    requestAnimationFrame(tick);
    if (ocupado || ahora - ultimo < 80 || video.readyState < 2) return;
    ocupado = true;
    ultimo = ahora;
    try {
      const codes = await detector.detect(video);
      if (codes.length) {
        lastCodes = codes;
        lastSeen = ahora;
        dibujar(codes);
      } else if (ahora - lastSeen > HOLD_MS) {
        lastCodes = [];
        dibujar([]);
      }
    } catch (_) {
      /* fotograma fallido: se ignora y se sigue */
    } finally {
      ocupado = false;
    }
  }
  requestAnimationFrame(tick);
}

// ---------- Formulario: cambia el objetivo sin recargar ----------

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const valor = input.value.trim();
  targets = valor ? [valor] : [];
  const url = new URL(location.href);
  url.searchParams.delete("qr");
  if (valor) url.searchParams.set("qr", valor);
  history.replaceState(null, "", url);
  dibujar(lastCodes);
});

// ---------- Inicio ----------

(async function main() {
  try {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error(t("cameraUnavailable"));
    }
    const detector = await crearDetector();
    statusPhase = "camera";
    setEstado(`${language === "en" ? "Engine" : "Motor"}: ${motor} · ${t("requestingCamera")}`);
    await iniciarCamara();
    actualizarEstado(0, false);
    arrancarBucle(detector);
  } catch (err) {
    errorMessage = err.message || String(err);
    statusPhase = "error";
    setEstado(`${t("error")}: ${errorMessage}`, "error");
  }
})();

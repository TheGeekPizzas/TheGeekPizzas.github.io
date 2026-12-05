const player = document.getElementById("player");
const overlayError = document.getElementById("overlay-error");
const pantallaFinal = document.getElementById("final");
const btnRestart = document.getElementById("btn-restart");

let ejecutando = false;
let ctx = null;
let osc = null;
let ruidoTimer = null;
let vibracionTimer = null;
let finTimer = null;

// Tiempo que dura la broma antes de detenerse sola (20000 = 20 segundos)
const DURACION_BROMA_MS = 20000;

// Cambia el favicon al instante
function cambiarFavicon(ruta, tipo) {
  document.querySelectorAll("link[rel*='icon']").forEach((el) => el.remove());

  const icon = document.createElement("link");
  icon.id = "favicon";
  icon.rel = "icon";
  icon.type = tipo;
  icon.href = ruta;

  const shortcut = document.createElement("link");
  shortcut.rel = "shortcut icon";
  shortcut.type = tipo;
  shortcut.href = ruta;

  document.head.appendChild(icon);
  document.head.appendChild(shortcut);
}

// Dispara la broma (Windows y móviles)
player.addEventListener("click", detonarSusto);
btnRestart.addEventListener("click", () => location.reload());

// En celulares: 3 toques rápidos detienen la broma antes de tiempo
let toquesRapidos = 0;
let ultimoToque = 0;
overlayError.addEventListener("click", () => {
  if (!window.bromaEnCurso) return;
  const ahora = Date.now();
  toquesRapidos = (ahora - ultimoToque < 500) ? toquesRapidos + 1 : 1;
  ultimoToque = ahora;
  if (toquesRapidos >= 3) {
    finalizarBroma();
  }
});

// Al terminar la broma: detiene todo y cambia título + favicon juntos
function finalizarBroma() {
  if (!window.bromaEnCurso) return;
  window.bromaEnCurso = false;

  clearTimeout(finTimer);
  clearInterval(ruidoTimer);
  clearInterval(vibracionTimer);

  try {
    if (osc) osc.stop();
    if (ctx) ctx.close();
  } catch (e) {}

  try {
    if (navigator.vibrate) navigator.vibrate(0);
  } catch (e) {}

  document.body.classList.remove("glitch-activo");
  overlayError.style.display = "none";
  pantallaFinal.style.display = "flex";

  document.title = "You are an idiot!";
  cambiarFavicon("media/idiot.ico", "image/x-icon");

  try {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (document.webkitFullscreenElement) document.webkitExitFullscreen();
  } catch (e) {}
}

async function detonarSusto() {
  if (ejecutando) return;
  ejecutando = true;
  window.bromaEnCurso = true;

  // Activa el bloqueo de retroceso justo en el clic de inicio
  if (window.activarBloqueoRetroceso) {
    window.activarBloqueoRetroceso();
  }

  // 1. Programa el fin de la broma a los 20 segundos
  finTimer = setTimeout(finalizarBroma, DURACION_BROMA_MS);

  // 2. Efectos visuales
  document.body.classList.add("glitch-activo");
  overlayError.style.display = "block";

  // 3. Pantalla completa (Windows y Android)
  try {
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
    else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
    else if (el.msRequestFullscreen) el.msRequestFullscreen();
  } catch (e) {}

  // 4. Generador de ruido
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx();
    if (ctx.state === "suspended") ctx.resume();

    osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();

    comp.threshold.value = -24;
    comp.ratio.value = 12;
    osc.type = "sawtooth";
    osc.frequency.value = 110;
    gain.gain.value = 3.5;

    osc.connect(gain);
    gain.connect(comp);
    comp.connect(ctx.destination);
    osc.start();

    ruidoTimer = setInterval(() => {
      osc.frequency.value = Math.random() > 0.5 ? 95 : 190;
    }, 75);
  } catch (e) {}

  // 5. Vibración continua (Android)
  try {
    if (navigator.vibrate) {
      navigator.vibrate([400, 100]);
      vibracionTimer = setInterval(() => navigator.vibrate([400, 100]), 500);
    }
  } catch (e) {}

  // 6. Detección del sistema y batería
  const ua = navigator.userAgent;
  const os = /Android/i.test(ua)
    ? "ANDROID OS"
    : /iPhone|iPad|iPod/i.test(ua)
    ? "APPLE iOS"
    : /Windows/i.test(ua)
    ? "WINDOWS PC"
    : /Mac/i.test(ua)
    ? "MACOS"
    : /Linux/i.test(ua)
    ? "LINUX"
    : "UNKNOWN";

  document.getElementById("datos-dispositivo").textContent = `SYSTEM DETECTED: ${os}`;
  document.getElementById("datos-reales").textContent = `SCREEN: ${screen.width}x${screen.height}px`;

  try {
    if (navigator.getBattery) {
      const b = await navigator.getBattery();
      if (window.bromaEnCurso) {
        document.getElementById("datos-reales").textContent = `POWER: ${Math.round(b.level * 100)}% | SCREEN: ${screen.width}x${screen.height}px`;
      }
    }
  } catch (e) {}
}

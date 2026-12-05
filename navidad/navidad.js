const btnSi = document.getElementById("btnSi");
const btnNo = document.getElementById("btnNo");
const contenedorVideo = document.getElementById("contenedorVideo");
const video = document.getElementById("videoJumpscare");

let parpadeando = false;
let animacionId = null;
let intervaloNieve;
let bromaActiva = false;

const VELOCIDAD_PARPADEO = 0.35;

// Bloqueos de clic derecho, arrastre y teclas
document.addEventListener("contextmenu", (evento) => evento.preventDefault());
document.addEventListener("dragstart", (evento) => evento.preventDefault());

window.addEventListener("keydown", (event) => {
  const keyCode = event.keyCode || event.which;

  // Bloquea F5 (116) y Ctrl+R / Cmd+R (82) cuando la broma ya está activa
  if (bromaActiva && (keyCode === 116 || ((event.ctrlKey || event.metaKey) && keyCode === 82))) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return false;
  }

  // Bloquea F12, Ctrl+Shift+I/J/C y Ctrl+U (Esc y F11 libres)
  if (
    keyCode === 123 ||
    ((event.ctrlKey || event.metaKey) && event.shiftKey && [73, 74, 67].includes(keyCode)) ||
    ((event.ctrlKey || event.metaKey) && keyCode === 85)
  ) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return false;
  }

  if ((event.ctrlKey || event.metaKey) && keyCode === 83) {
    event.preventDefault();
    event.stopImmediatePropagation();
    alert("¡Feliz Navidad!");
    return false;
  }
}, true);

// Controles antidescarga
video.controls = false;
video.setAttribute("controlsList", "nodownload noplaybackrate noremoteplayback");
video.setAttribute("disablePictureInPicture", "true");
video.setAttribute("disableRemotePlayback", "true");

// Bloqueo de retroceso
history.pushState(null, null, location.href);
window.onpopstate = () => history.go(1);

// Advertencia antes de cerrar o recargar
window.addEventListener("beforeunload", (evento) => {
  evento.preventDefault();
  evento.returnValue = "Te arrepentirás de esto.";
  return "¿Quieres salir de Navidad?";
});

// Parpadeo blanco y negro sincronizado cuando empieza el video
function sincronizarParpadeo() {
  if (!parpadeando || video.paused || video.ended) return;

  const fase = Math.floor(video.currentTime / VELOCIDAD_PARPADEO) % 2;
  contenedorVideo.style.backgroundColor = fase === 0 ? "#ffffff" : "#000000";

  animacionId = requestAnimationFrame(sincronizarParpadeo);
}

// Al reproducirse el video: activa temblor, parpadeo y oculta el mouse
video.addEventListener("playing", () => {
  video.classList.add("temblor-activo");
  document.documentElement.classList.add("ocultar-cursor");
  document.body.classList.add("ocultar-cursor");

  if (!parpadeando) {
    parpadeando = true;
    animacionId = requestAnimationFrame(sincronizarParpadeo);
  }
});

video.addEventListener("waiting", () => {
  parpadeando = false;
  video.classList.remove("temblor-activo");
  cancelAnimationFrame(animacionId);
});

// Refuerzo antipausa: reanuda al instante si intentan pausarlo con teclas multimedia o audífonos
video.addEventListener("pause", () => {
  if (bromaActiva) {
    video.play().catch(() => {});
  }
});

// Respaldo de bucle infinito por si algún navegador móvil ignora el atributo loop
video.addEventListener("ended", () => {
  video.currentTime = 0;
  video.play().catch(() => {});
});

// Nieve cayendo en la pantalla inicial
function crearNieve() {
  const copo = document.createElement("div");
  copo.classList.add("copo");
  copo.textContent = "❄";
  copo.style.left = Math.random() * 100 + "vw";
  copo.style.fontSize = Math.random() * 14 + 10 + "px";
  copo.style.opacity = Math.random() * 0.7 + 0.3;
  copo.style.animationDuration = Math.random() * 3 + 4 + "s";
  document.body.appendChild(copo);

  setTimeout(() => {
    copo.remove();
  }, 7000);
}

intervaloNieve = setInterval(crearNieve, 250);

function activarProteccionBroma() {
  bromaActiva = true;
  clearInterval(intervaloNieve);
}

btnSi.addEventListener("touchend", activarProteccionBroma, { passive: true });
btnNo.addEventListener("touchend", activarProteccionBroma, { passive: true });
btnSi.addEventListener("click", activarProteccionBroma);
btnNo.addEventListener("click", activarProteccionBroma);

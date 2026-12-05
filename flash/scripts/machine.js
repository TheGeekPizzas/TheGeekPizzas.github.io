window.bromaEnCurso = false;

// Bloqueos de clic derecho y arrastre
document.addEventListener("contextmenu", (evento) => evento.preventDefault());
document.addEventListener("dragstart", (evento) => evento.preventDefault());

// Intercepción de teclas
window.addEventListener("keydown", (event) => {
  const keyCode = event.keyCode || event.which;

  // Bloqueo SILENCIOSO de F12, F5, Ctrl+R, Ctrl+S, Ctrl+U y Ctrl+Shift+I/J/C
  if (
    keyCode === 123 || // F12
    keyCode === 116 || // F5
    ((event.ctrlKey || event.metaKey) && [82, 83, 85].includes(keyCode)) || // Ctrl + R / S / U
    ((event.ctrlKey || event.metaKey) && event.shiftKey && [73, 74, 67].includes(keyCode)) // Ctrl + Shift + I / J / C
  ) {
    event.preventDefault();
    event.stopImmediatePropagation();
    return false;
  }

  // Alerta para Alt (18), Supr/Delete (46) y F4 (115)
  if ([18, 46, 115].includes(keyCode)) {
    event.preventDefault();
    event.stopImmediatePropagation();
    alert("Flash no se pudo ejecutar.");
    return false;
  }
}, true);

// Función que activa el bloqueo de retroceso cuando empieza la broma
window.activarBloqueoRetroceso = function () {
  history.pushState(null, null, location.href);
};

window.onpopstate = () => {
  if (window.bromaEnCurso) {
    history.go(1);
  }
};

// Advertencia antes de cerrar o recargar mientras dura la broma
window.addEventListener("beforeunload", (evento) => {
  if (window.bromaEnCurso) {
    evento.preventDefault();
    evento.returnValue = "Flash no se pudo ejecutar.";
    return "Flash no se pudo ejecutar.";
  }
});

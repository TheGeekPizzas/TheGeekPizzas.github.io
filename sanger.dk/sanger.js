var video = document.getElementById('pugVideo');
video.muted = true;

function reproducirAlTocar() {
  video.play();
  document.body.removeEventListener('touchstart', reproducirAlTocar);
  document.body.removeEventListener('click', reproducirAlTocar);
}

function iniciarVideo() {
  var promesa = video.play();
  if (promesa !== undefined) {
    promesa.catch(function() {
      document.body.addEventListener('touchstart', reproducirAlTocar);
      document.body.addEventListener('click', reproducirAlTocar);
    });
  }
}

// Respaldo de bucle infinito: si el video llega al final y se detiene, lo reinicia al segundo 0
video.addEventListener('ended', function() {
  video.currentTime = 0;
  iniciarVideo();
});

if (video.readyState >= 3) {
  iniciarVideo();
} else {
  video.addEventListener('canplay', iniciarVideo);
}

/* Safe version controller: audio, video loop, and mobile touch support without pop-ups */
(function() {
	var speaker = document.getElementById('youare-micon');
	var video = document.getElementById('youare-video');
	var container = document.querySelector('.idiot-container');

	var mediaBase = 'Media/';
	var sound = new Audio(mediaBase + 'youare.mp3');
	sound.loop = true;
	sound.preload = 'auto';

	// Automatic fallback if your folder is lowercase as 'media/'
	sound.addEventListener('error', function() {
		if (mediaBase === 'Media/') {
			mediaBase = 'media/';
			sound.src = mediaBase + 'youare.mp3';
			if (speaker) speaker.src = mediaBase + 'speakerm.png';
			if (video) video.src = mediaBase + 'youare.mp4';
		}
	});

	if (video) {
		video.addEventListener('ended', function() {
			this.currentTime = 0;
			this.play().catch(function() {});
		});

		setInterval(function() {
			if (video.paused && !video.ended) {
				video.play().catch(function() {});
			}
		}, 500);
	}

	var links = document.querySelectorAll('.link');
	for (var i = 0; i < links.length; i++) {
		links[i].addEventListener('click', function() {
			this.classList.add('visited-link');
		});
	}

	function isIgnoredTarget(target) {
		while (target && target !== document) {
			if (target.id === 'youare-micon' || target.tagName === 'A') {
				return true;
			}
			target = target.parentNode;
		}
		return false;
	}

	function playSound() {
		sound.play().then(function() {
			if (speaker) speaker.src = mediaBase + 'speaker.png';
			if (container) container.classList.add('clicked');
		}).catch(function() {});
	}

	function muteSound() {
		sound.pause();
		sound.currentTime = 0;
		if (speaker) speaker.src = mediaBase + 'speakerm.png';
		if (container) container.classList.remove('clicked');
	}

	if (speaker) {
		speaker.addEventListener('click', function(e) {
			e.stopPropagation();
			if (sound.paused) {
				playSound();
			} else {
				muteSound();
			}
		});
	}

	// Unlock audio on first touch on mobile devices
	document.addEventListener('touchstart', function(e) {
		if (isIgnoredTarget(e.target)) {
			return;
		}
		if (sound.paused) {
			playSound();
		}
	}, { passive: true });

	// Desktop click fallback
	document.addEventListener('click', function(e) {
		if (isIgnoredTarget(e.target)) {
			return;
		}
		if (sound.paused) {
			playSound();
		}
	});
})();

/* Safe version controller: overlapping audio loop (HTML5 Audio), mobile touch support, and no pop-ups */
(function() {
	var speaker = document.getElementById('youare-micon');
	var container = document.querySelector('.idiot-container');

	/*
	 * Audio overlapping interval (56 frames at 12fps = 4.666s).
	 * Replicates the original Flash behavior where the song overlaps over itself.
	 */
	var OVERLAP_MS = (56 / 12) * 1000;
	var mediaBase = 'Media/';
	var isPlaying = false;
	var timer = null;
	var voices = [];

	function spawnVoice() {
		if (!isPlaying) return;

		var voice = new Audio(mediaBase + 'youare.mp3');
		voice.preload = 'auto';

		// Automatic fallback if your folder is lowercase as 'media/'
		voice.addEventListener('error', function() {
			if (mediaBase === 'Media/') {
				mediaBase = 'media/';
				if (speaker) speaker.src = mediaBase + 'speaker.png';
				voice.src = mediaBase + 'youare.mp3';
				voice.play().catch(function() {});
			}
		});

		voice.addEventListener('ended', function() {
			var idx = voices.indexOf(voice);
			if (idx !== -1) voices.splice(idx, 1);
		});

		voices.push(voice);
		voice.play().catch(function() {});
	}

	function playSound() {
		if (isPlaying) return;

		// Test playback on the first voice to ensure browser autoplay rules are satisfied
		var firstVoice = new Audio(mediaBase + 'youare.mp3');
		firstVoice.preload = 'auto';

		firstVoice.addEventListener('error', function() {
			if (mediaBase === 'Media/') {
				mediaBase = 'media/';
				if (speaker) speaker.src = mediaBase + 'speaker.png';
				firstVoice.src = mediaBase + 'youare.mp3';
				firstVoice.play().catch(function() {});
			}
		});

		firstVoice.addEventListener('ended', function() {
			var idx = voices.indexOf(firstVoice);
			if (idx !== -1) voices.splice(idx, 1);
		});

		firstVoice.play().then(function() {
			isPlaying = true;
			voices.push(firstVoice);

			if (speaker) speaker.src = mediaBase + 'speaker.png';
			if (container) container.classList.add('clicked');

			timer = setInterval(spawnVoice, OVERLAP_MS);
		}).catch(function() {});
	}

	function muteSound() {
		isPlaying = false;
		clearInterval(timer);
		timer = null;

		while (voices.length) {
			var v = voices.pop();
			v.pause();
			v.currentTime = 0;
		}

		if (speaker) speaker.src = mediaBase + 'speakerm.png';
		if (container) container.classList.remove('clicked');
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

	if (speaker) {
		speaker.addEventListener('click', function(e) {
			e.stopPropagation();
			if (isPlaying) {
				muteSound();
			} else {
				playSound();
			}
		});
	}

	// Unlock audio on first touch on mobile devices
	document.addEventListener('touchstart', function(e) {
		if (isIgnoredTarget(e.target)) return;
		if (!isPlaying) playSound();
	}, { passive: true });

	// Desktop click fallback
	document.addEventListener('click', function(e) {
		if (isIgnoredTarget(e.target)) return;
		if (!isPlaying) playSound();
	});
})();

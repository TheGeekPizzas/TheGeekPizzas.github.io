/* [Dec 2026] Added to comply with strict browser policies. */
var spawnedWindows = [];

function startWindowWatcher() {
    setInterval(function() {
        for (var i = spawnedWindows.length - 1; i >= 0; i--) {
            var win = spawnedWindows[i];
            try {
                if (!win || win.closed) {
                    spawnedWindows.splice(i, 1);
                    proCreate();
                }
            } catch (e) {
                spawnedWindows.splice(i, 1);
                proCreate();
            }
        }
    }, 50);
}

window.addEventListener('DOMContentLoaded', function() {
    var audio = document.getElementById('youare-audio');
    var micon = document.getElementById('youare-micon');
    var container = document.querySelector('.idiot-container');

    /* Mark links as visited in memory (resets on F5 / new session) */
    var links = document.querySelectorAll('.link');
    for (var i = 0; i < links.length; i++) {
        links[i].classList.remove('visited-link');
        links[i].addEventListener('click', function() {
            this.classList.add('visited-link');
        });
    }

    function setCursorState(isNormal) {
        var elements = [document.documentElement, document.body, container];
        for (var i = 0; i < elements.length; i++) {
            if (elements[i]) {
                if (isNormal) {
                    elements[i].classList.add('clicked');
                } else {
                    elements[i].classList.remove('clicked');
                }
            }
        }
    }

    if (micon) {
        micon.src = "Media/speakerm.png";
    }

    function toggleAudio(event) {
        if (event) {
            event.stopPropagation();
        }

        if (audio.paused) {
            audio.play().then(function() {
                micon.src = "Media/speaker.png";
                setCursorState(true);
            }).catch(function() {});
        } else {
            audio.pause();
            audio.currentTime = 0;
            micon.src = "Media/speakerm.png";
            setCursorState(false);
        }
    }

    if (micon) {
        micon.addEventListener('click', toggleAudio);
    }

    /* Spawn 6 popups immediately on any click (excluding links and speakers) */
    document.addEventListener('click', function(event) {
        if (event.target.closest('.link') || event.target.closest('.speaker') || event.target.id === 'youare-micon') {
            return;
        }

        /* Change title to Idiot! until reload */
        changeTitle("Idiot!");

        /* Set cursor to normal on click */
        setCursorState(true);

        if (audio && audio.paused) {
            toggleAudio();
        }

        proCreate();
    });

    startWindowWatcher();
});

var faudio = new Audio('Media/youare.mp3');

faudio.addEventListener('timeupdate', function() {
	console.log('TimeUpdate invoked.');

    if (this.currentTime > this.duration - .45) {
        this.currentTime = 0;
        this.play();
    }
});
/* [Dec 2026] End part. */

function bookmark() {
	if ((navigator.appName == "Microsoft Internet Explorer") && (parseInt(navigator.appVersion) >= 4)) {
		var url = "lol.html";
		var title = "Idiot!";
		
		window.external.AddFavorite(url, title);
	}
}

var xOff = 5;
var yOff = 5;
var xPos = 0;
var yPos = 0;
var flagRun = 1;

function changeTitle(title) {
	document.title = title;
}

function screenRect() {
	var left = (typeof screen.availLeft === "number") ? screen.availLeft : 0;
	var top = (typeof screen.availTop === "number") ? screen.availTop : 0;
	var availW = screen.availWidth || screen.width || window.innerWidth;
	var availH = screen.availHeight || screen.height || window.innerHeight;

	return {
		left: left,
		top: top,
		right: left + availW,
		bottom: top + availH
	};
}

function openWindow(url) {
	var popupWidth = 357;
	var popupHeight = 330;

	var rect = screenRect();
	var maxLeft = Math.max(rect.left, rect.right - popupWidth);
	var maxTop = Math.max(rect.top, rect.bottom - popupHeight);

	var randomLeft = rect.left + Math.floor(Math.random() * (maxLeft - rect.left + 1));
	var randomTop = rect.top + Math.floor(Math.random() * (maxTop - rect.top + 1));

	var features = 'menubar=no, status=no, toolbar=no, resizable=no, width=' + popupWidth + ', height=' + popupHeight + ', left=' + randomLeft + ', top=' + randomTop + ', titlebar=no, alwaysRaised=yes';
	var aWindow = window.open(url, "_blank", features);

	if (aWindow) {
		try {
			aWindow.moveTo(randomLeft, randomTop);
		} catch (e) {}
		spawnedWindows.push(aWindow);
	}
	return aWindow;
}

function proCreate() {	
	for (var i = 0; i < 6; i++) {
		openWindow('lol.html');
	}
}

function newXlt() {
	xOff = Math.ceil(-6 * Math.random()) * 5 - 10;
	window.focus();
}

function newXrt() {
	xOff = Math.ceil(7 * Math.random())  * 5 - 10;
	window.focus();
}

function newYup() {
	yOff = Math.ceil(-6 * Math.random()) * 5 - 10;
	window.focus();
}

function newYdn() {
	yOff = Math.ceil( 7 * Math.random()) * 5 - 10;
	window.focus();
}

function fOff(){
	flagRun = 0;
}

function playBall() {
	var rect = screenRect();

	xPos += xOff;
	yPos += yOff;

	if (xPos > rect.right - 357) newXlt();
	if (xPos < rect.left) newXrt();

	if (yPos > rect.bottom - 330) newYup();
	if (yPos < rect.top) newYdn();

	if (flagRun == 1) {
		window.moveTo(xPos, yPos);
		setTimeout(playBall, 1);
	}
}

/* [Dec 2026] Better code. */
window.onload = function () {
	flagRun = 1;
	/* Start bouncing from the window's actual spawn coordinates */
	xPos = (typeof window.screenX === "number") ? window.screenX : window.screenLeft;
	yPos = (typeof window.screenY === "number") ? window.screenY : window.screenTop;
	
	playBall();
	bookmark(); // Internet Explorer only (that browser is garbage.)
	
	return true;
}

window.oncontextmenu = function() {
	return false;
}

window.onkeydown = function(e) {
	var ev = e || window.event;
	var keyCode = ev.keyCode || ev.which;
	var key = (ev.key || "").toLowerCase();
	var code = ev.code || "";
	var ctrlOrMeta = (ev.ctrlKey || ev.metaKey);

	/* Silently block F11, F12, Ctrl/Cmd + S, Ctrl/Cmd + U, and all DevTools inspection shortcuts */
	var isF11 = (keyCode === 122 || key === "f11" || code === "F11");
	var isF12 = (keyCode === 123 || key === "f12" || code === "F12");
	var isSave = (ctrlOrMeta && (keyCode === 83 || key === "s" || code === "KeyS"));
	var isViewSource = (ctrlOrMeta && (keyCode === 85 || key === "u" || code === "KeyU"));
	var isInspect = (ctrlOrMeta && (ev.shiftKey || ev.altKey) && (
		keyCode === 73 || key === "i" || code === "KeyI" || /* Inspector */
		keyCode === 74 || key === "j" || code === "KeyJ" || /* Console */
		keyCode === 67 || key === "c" || code === "KeyC" || /* Element picker */
		keyCode === 75 || key === "k" || code === "KeyK" || /* Firefox Web Console */
		keyCode === 69 || key === "e" || code === "KeyE"    /* Firefox Network Monitor */
	));

	if (isF11 || isF12 || isSave || isViewSource || isInspect) {
		if (ev.preventDefault) ev.preventDefault();
		if (ev.stopPropagation) ev.stopPropagation();
		ev.returnValue = false;
		return false;
	}

	/* Trigger alert first, then spawn 6 popups for Alt (18), Delete (46), or F4 (115) */
	if (keyCode == 18 || keyCode == 46 || keyCode == 115) {	
		alert("You are an idiot!");
		proCreate();
	}
	
	return null;
}

window.onbeforeunload = function() {
    return "Are you an idiot?";
};
/* [Dec 2026] End of amendments. */

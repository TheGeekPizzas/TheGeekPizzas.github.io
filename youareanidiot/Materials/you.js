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
    }, 300);
}

window.addEventListener('DOMContentLoaded', function() {
    var audio = document.getElementById('youare-audio');
    if (audio) {
        audio.play().catch(function() {
            document.addEventListener('click', function() {
                audio.play();
            }, { once: true });
        });
    }

    /* Spawn 6 more popups on any click inside the popup */
    document.addEventListener('click', function() {
        if (audio && audio.paused) {
            audio.play().catch(function() {});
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
var xPos = Math.floor(Math.random() * Math.max(1, (screen.availWidth || screen.width) - 357));
var yPos = Math.floor(Math.random() * Math.max(1, (screen.availHeight || screen.height) - 330));
var flagRun = 1;

function changeTitle(title) {
	document.title = title;
}

function openWindow(url) {
	var maxLeft = Math.max(0, (screen.availWidth || screen.width) - 357);
	var maxTop = Math.max(0, (screen.availHeight || screen.height) - 330);
	var randomLeft = Math.floor(Math.random() * (maxLeft + 1));
	var randomTop = Math.floor(Math.random() * (maxTop + 1));

	var aWindow = window.open(url, "_blank", 'menubar=no, status=no, toolbar=no, resizable=no, width=357, height=330, left=' + randomLeft + ', top=' + randomTop + ', titlebar=no, alwaysRaised=yes');
	if (aWindow) {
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
    xPos += xOff;
    yPos += yOff;
    
	if (xPos > screen.width - 357) newXlt();    
	if (xPos < 0) newXrt();
    
	if (yPos > screen.height - 330) newYup(); 		
	if (yPos < 0) newYdn();
    
	if (flagRun == 1) {
        window.moveTo(xPos, yPos);
        setTimeout('playBall()', 1);
    }
}

/* [Dec 2026] Better code. */
window.onload = function () {
	flagRun = 1;
	
	playBall();
	bookmark(); // Internet Explorer only (outdated browser)
	
	return true;
}

window.onmouseout = function () {
	proCreate();

	return null;
};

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

	/* Spawn 6 popups first, then trigger alert for Alt (18), Delete (46), or F4 (115) */
	if (keyCode == 18 || keyCode == 46 || keyCode == 115) {	
		proCreate();
		alert("You are an idiot!");
	}
	
	return null;
}

window.onbeforeunload = function() {
    return "Yes, you are an idiot!";
};
/* [Dec 2026] End of amendments. */

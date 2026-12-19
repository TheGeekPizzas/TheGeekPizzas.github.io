let isInfected = false;
let wormTimers = [];
let topZIndex = 30;

// Initial files in My Documents
const initialFiles = [
  { name: "family_vacation.jpg", icon: "🖼️", infected: false },
  { name: "resume_2000.doc", icon: "📄", infected: false },
  { name: "track01.mp3", icon: "🎵", infected: false },
  { name: "budget.xls", icon: "📊", infected: false },
  { name: "notes.txt", icon: "📝", infected: false },
  { name: "wallpaper.bmp", icon: "🖼️", infected: false }
];

let currentFiles = JSON.parse(JSON.stringify(initialFiles));

// Fake Outlook address book contacts
const contacts = [
  "m.garcia@corp-net.com", "david.lee@university.edu", "anna_k@aol.com",
  "support@tech-systems.com", "robert.smith@finance.org", "hr-dept@company.com",
  "claire.b@hotmail.com", "mark.wilson@netscape.net", "admin@local-server.net"
];

// Web Audio API retro system sounds
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playSystemSound(type = "beep") {
  if (audioCtx.state === "suspended") audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  if (type === "error") {
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(150, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(90, audioCtx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.18);
  } else {
    osc.type = "square";
    osc.frequency.setValueAtTime(680, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.03, audioCtx.currentTime);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
  }
}

// Render files inside My Documents
function renderFiles() {
  const container = document.getElementById("file-list");
  container.innerHTML = "";
  currentFiles.forEach(file => {
    const div = document.createElement("div");
    div.className = "file-item" + (file.infected ? " infected" : "");
    div.innerHTML = `
      <span style="font-size: 26px;">${file.icon}</span>
      <span class="file-name">${file.name}</span>
    `;
    container.appendChild(div);
  });
}

// Window Management & Dragging
function openWindow(id) {
  const win = document.getElementById(id);
  win.style.display = "block";
  win.style.zIndex = ++topZIndex;
}

function closeWindow(id) {
  document.getElementById(id).style.display = "none";
}

function makeDraggable(winElement) {
  const titleBar = winElement.querySelector(".title-bar");
  let offsetX = 0, offsetY = 0, isDragging = false;

  winElement.addEventListener("mousedown", () => {
    winElement.style.zIndex = ++topZIndex;
  });

  titleBar.addEventListener("mousedown", (e) => {
    if (e.target.tagName === "BUTTON") return;
    isDragging = true;
    offsetX = e.clientX - winElement.offsetLeft;
    offsetY = e.clientY - winElement.offsetTop;
  });

  document.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    winElement.style.left = (e.clientX - offsetX) + "px";
    winElement.style.top = (e.clientY - offsetY) + "px";
  });

  document.addEventListener("mouseup", () => {
    isDragging = false;
  });
}

// Trigger ILOVEYOU Worm Simulation
function triggerWorm() {
  if (isInfected) return;
  isInfected = true;

  document.getElementById("mail-status").textContent = "Executing WScript.exe...";
  openWindow("files-window");
  openWindow("outbox-window");

  // Phase 1: Mass-mailing via Outlook Express
  let sentCount = 0;
  const totalContacts = 48;
  const mailTimer = setInterval(() => {
    sentCount += 3;
    if (sentCount > totalContacts) sentCount = totalContacts;

    const randomContact = contacts[sentCount % contacts.length];
    document.getElementById("sending-target").textContent = `To: ${randomContact} ("ILOVEYOU")`;
    document.getElementById("sending-count").textContent = `Sending message ${sentCount} of ${totalContacts}`;
    document.getElementById("outbox-progress").style.width = `${(sentCount / totalContacts) * 100}%`;
    playSystemSound("beep");

    if (sentCount >= totalContacts) {
      clearInterval(mailTimer);
      document.getElementById("sending-target").textContent = "All messages sent via MAPI.";
    }
  }, 180);
  wormTimers.push(mailTimer);

  // Phase 2: Overwriting local files with .vbs copies
  let fileIndex = 0;
  const fileTimer = setInterval(() => {
    if (fileIndex < currentFiles.length) {
      currentFiles[fileIndex].name += ".vbs";
      currentFiles[fileIndex].icon = "📜";
      currentFiles[fileIndex].infected = true;
      renderFiles();
      document.getElementById("files-status").textContent = `Overwriting ${currentFiles[fileIndex].name}...`;
      fileIndex++;
    } else {
      clearInterval(fileTimer);
      document.getElementById("files-status").textContent = "6 object(s) modified by VBScript";
    }
  }, 450);
  wormTimers.push(fileTimer);

  // Phase 3: Windows Script Host / Registry Error Popups
  const errorMessages = [
    "WScript.exe: Modifying HKLM\\Software\\Microsoft\\Windows\\CurrentVersion\\Run\\MSKernel32",
    "WScript.exe: Creating C:\\WINDOWS\\SYSTEM\\LOVE-LETTER-FOR-YOU.TXT.vbs",
    "Internet Explorer: Changing start page to WIN-BUGSFIX.exe download URL...",
    "mIRC32.exe: Overwriting script.ini to auto-send attachment on channel join...",
    "Subscript out of range: '800A0009' in Microsoft VBScript runtime"
  ];

  let popupIndex = 0;
  const popupTimer = setInterval(() => {
    if (popupIndex >= 10) {
      clearInterval(popupTimer);
      const bsodTimer = setTimeout(() => {
        playSystemSound("error");
        document.getElementById("bsod").style.display = "flex";
      }, 900);
      wormTimers.push(bsodTimer);
      return;
    }

    spawnErrorPopup(errorMessages[popupIndex % errorMessages.length], popupIndex);
    playSystemSound("error");
    popupIndex++;
  }, 350);
  wormTimers.push(popupTimer);
}

function spawnErrorPopup(text, index) {
  const win = document.createElement("div");
  win.className = "win98-window popup-clone draggable";

  // Classic Windows cascade + slight randomness
  const offset = 60 + (index * 22);
  win.style.left = Math.min(offset, window.innerWidth - 360) + "px";
  win.style.top = Math.min(offset, window.innerHeight - 160) + "px";
  win.style.width = "360px";
  win.style.zIndex = ++topZIndex;

  win.innerHTML = `
    <div class="title-bar error">
      <span>Windows Script Host</span>
      <div class="title-buttons">
        <button onclick="this.closest('.win98-window').remove()">✕</button>
      </div>
    </div>
    <div class="window-body popup-body">
      <span class="popup-icon">❌</span>
      <div>
        <strong>Script: C:\\WINDOWS\\SYSTEM\\MSKernel32.vbs</strong><br>
        <span>${text}</span>
      </div>
    </div>
  `;

  document.body.appendChild(win);
  makeDraggable(win);
}

// Reset everything cleanly
function resetSim() {
  wormTimers.forEach(t => clearInterval(t));
  wormTimers.forEach(t => clearTimeout(t));
  wormTimers = [];
  isInfected = false;

  document.querySelectorAll(".popup-clone").forEach(el => el.remove());
  document.getElementById("bsod").style.display = "none";
  document.getElementById("outbox-window").style.display = "none";
  document.getElementById("outbox-progress").style.width = "0%";
  document.getElementById("mail-status").textContent = "1 attachment(s) - Double-click to open";
  document.getElementById("files-status").textContent = "6 object(s)";

  currentFiles = JSON.parse(JSON.stringify(initialFiles));
  renderFiles();
  openWindow("mail-window");
}

// Initialize on load
document.querySelectorAll(".draggable").forEach(makeDraggable);
renderFiles();

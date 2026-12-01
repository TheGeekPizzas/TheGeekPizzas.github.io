const $ = (id) => document.getElementById(id);
const [intro, catWrapper, controls, muteBtn, panicBtn, dock, downloads, winBar] =
  ['intro-container', 'cat-wrapper', 'controls', 'mute-btn', 'panic-btn', 'bottom-dock', 'fake-downloads', 'open-windows-bar'].map($);

let holdTimer = null, chaos = false, muted = false, spawnInt = null, raf = null, audioCtx = null, count = 1;
const wins = [];

document.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('keydown', (e) => (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && e.preventDefault());

muteBtn.onclick = (e) => {
  e.stopPropagation();
  muted = !muted;
  muteBtn.textContent = muted ? '🔇' : '🔊';
};

function playTone() {
  if (muted) return;
  audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume();

  const now = audioCtx.currentTime;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.45, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
  gain.connect(audioCtx.destination);

  const base = 400 + Math.random() * 900;
  [base, base * 1.12].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    osc.type = i ? 'square' : 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * (Math.random() > 0.5 ? 1.6 : 0.5), now + 0.35);
    osc.connect(gain);
    osc.start(now);
    osc.stop(now + 0.35);
  });
}

function addDownload() {
  const item = document.createElement('div');
  item.className = 'download-item';
  item.innerHTML = `<span>⬇️</span><strong>cat-cute-${count++}.jpg</strong><span>(${(0.8 + Math.random() * 3.5).toFixed(1)} MB)</span><div class="dl-progress"><div class="dl-fill"></div></div><span class="dl-status">15%</span>`;
  downloads.prepend(item);

  let pct = 15;
  const t = setInterval(() => {
    pct = Math.min(100, pct + Math.floor(Math.random() * 25) + 12);
    item.querySelector('.dl-fill').style.width = `${pct}%`;
    item.querySelector('.dl-status').textContent = pct === 100 ? 'Done' : `${pct}%`;
    if (pct === 100) {
      item.querySelector('.dl-fill').style.background = '#1e8e3e';
      clearInterval(t);
    }
  }, 300);

  if (downloads.children.length > 5) downloads.lastChild.remove();
}

function closeAndMultiply(w) {
  const i = wins.indexOf(w);
  if (i > -1) wins.splice(i, 1);
  w.el.remove();
  w.tab.remove();
  for (let n = 0; n < 6; n++) spawnWin();
}

function spawnWin() {
  if (!chaos) return;
  const win = document.createElement('div');
  win.className = 'bouncing-window';

  const x = Math.random() * Math.max(0, innerWidth - 250);
  const y = Math.random() * Math.max(0, innerHeight - 290);
  const vx = (Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 4);
  const vy = (Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 4);
  Object.assign(win.style, { left: `${x}px`, top: `${y}px` });

  win.innerHTML = `<div class="window-bar"><div class="window-left"><span class="dot red"></span><span class="dot yellow"></span><span class="dot green"></span><span class="window-title">TheAnnoyingSite.com</span></div><button class="close-win-btn">✕</button></div><div class="window-content"><img src="cat-cute.jpg" alt="Cute cat" draggable="false"></div>`;

  const tab = document.createElement('div');
  tab.className = 'bottom-win-tab';
  tab.innerHTML = `<span>🐱 TheAnnoyingSite.com</span><button class="bottom-tab-close">✕</button>`;

  const w = { el: win, tab, x, y, vx, vy };
  const closeHandler = (e) => { e.preventDefault(); e.stopPropagation(); closeAndMultiply(w); };
  win.querySelector('.close-win-btn').onclick = closeHandler;
  tab.onclick = tab.oncontextmenu = closeHandler;

  document.body.appendChild(win);
  winBar.prepend(tab);
  wins.push(w);
  playTone();
  addDownload();

  while (wins.length > 48) {
    const old = wins.shift();
    old.el.remove();
    old.tab.remove();
  }
}

function animate() {
  if (!chaos) return;
  const maxX = Math.max(0, innerWidth - 242), maxY = Math.max(0, innerHeight - 285);
  for (const w of wins) {
    w.x += w.vx; w.y += w.vy;
    if (w.x <= 0 || w.x >= maxX) { w.vx *= -1; w.x = Math.max(0, Math.min(w.x, maxX)); }
    if (w.y <= 0 || w.y >= maxY) { w.vy *= -1; w.y = Math.max(0, Math.min(w.y, maxY)); }
    w.el.style.left = `${w.x}px`; w.el.style.top = `${w.y}px`;
  }
  if (Math.random() < 0.04) document.body.style.backgroundColor = `hsl(${Math.random() * 360}, 70%, 92%)`;
  raf = requestAnimationFrame(animate);
}

function startChaos() {
  if (chaos) return;
  chaos = true;
  intro.style.display = 'none';
  controls.style.display = dock.style.display = 'flex';

  spawnWin();
  spawnInt = setInterval(spawnWin, 1200);
  animate();
}

function stopChaos() {
  chaos = false;
  clearInterval(spawnInt);
  cancelAnimationFrame(raf);
  wins.splice(0).forEach((w) => { w.el.remove(); w.tab.remove(); });
  downloads.innerHTML = winBar.innerHTML = '';
  dock.style.display = controls.style.display = 'none';
  document.body.style.backgroundColor = '#ffffff';
  intro.style.display = 'flex';
}

window.onkeydown = (e) => {
  if (chaos) return spawnWin();
  if (e.code === 'Space' && !holdTimer) {
    e.preventDefault();
    holdTimer = setTimeout(() => { holdTimer = null; startChaos(); }, 3000);
  }
};
window.onkeyup = (e) => e.code === 'Space' && !chaos && clearTimeout(holdTimer) === undefined && (holdTimer = null);
window.onmousedown = (e) => chaos && !e.target.closest('#controls,.close-win-btn,#bottom-dock') && spawnWin();
catWrapper.onclick = startChaos;
panicBtn.onclick = stopChaos;

// Global audio context and timer state flags
let audioCtx = null;
let timersStarted = false;

// Initialize or resume Web Audio API context on user interaction
function initAudio() {
    if (!audioCtx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
        audioCtx.resume();
    }
}

// Generate a synthetic tone with given frequency, duration, waveform, and volume
function playBeep(frequency, duration, type, volume) {
    if (!audioCtx) return;
    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + duration);
}

// Play classic Windows critical error sound effect
function playWindowsErrorSound() {
    // Initial low-pitched tone
    playBeep(150, 0.15, 'sawtooth', 0.15);
    // Immediate discordant second tone
    setTimeout(() => playBeep(120, 0.3, 'sawtooth', 0.2), 80);
}

// Start real-time ticking countdown formatted as DD:HH:MM:SS
function startFakeCountdown(elementId, totalSeconds) {
    const element = document.getElementById(elementId);
    setInterval(() => {
        if (totalSeconds <= 0) return;
        totalSeconds--;
        
        const days = Math.floor(totalSeconds / 86400);
        const hours = Math.floor((totalSeconds % 86400) / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        
        element.innerText = 
            `${String(days).padStart(2, '0')}:${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    }, 1000);
}

// Trigger the simulated ransomware interface
function infectSystem() {
    initAudio();
    
    // Hide start button and reveal ransomware window and disclaimer
    document.getElementById('start-btn').style.display = 'none';
    document.getElementById('virus-window').style.display = 'flex';
    
    const disclaimer = document.getElementById('disclaimer-text');
    if (disclaimer) {
        disclaimer.style.display = 'block';
    }
    
    // Play error alert sound
    playWindowsErrorSound();
    
    // Start countdown timers once
    if (!timersStarted) {
        timersStarted = true;
        startFakeCountdown("raise-timer", 259200); // 3 days in seconds
        startFakeCountdown("lost-timer", 604800);  // 7 days in seconds
    }
}

// Bind DOM event listeners once the document is loaded
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('start-btn').addEventListener('click', infectSystem);
    
    document.getElementById('close-btn').addEventListener('click', () => {
        alert('Access Denied. Files are encrypted.');
    });

    document.getElementById('check-btn').addEventListener('click', () => {
        alert('Simulated Bitcoin Network Connection Failed.');
    });

    document.getElementById('decrypt-btn').addEventListener('click', () => {
        alert('Decryption failed. Payment not found.');
    });
});

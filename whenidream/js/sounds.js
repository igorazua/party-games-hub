/**
 * When I Dream - Sound Effects
 * Using Web Audio API to generate sounds
 */

let soundEnabled = true;
let audioContext = null;

/**
 * Initialize audio context
 */
function initAudio() {
    if (!audioContext) {
        audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    return audioContext;
}

/**
 * Play the bell sound (end of time)
 */
function playBellSound() {
    if (!soundEnabled) return;

    try {
        const ctx = initAudio();

        // Create oscillator for bell-like sound
        const oscillator = ctx.createOscillator();
        const gainNode = ctx.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(ctx.destination);

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, ctx.currentTime); // A5 note
        oscillator.frequency.exponentialRampToValueAtTime(440, ctx.currentTime + 0.5);

        gainNode.gain.setValueAtTime(0.5, ctx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1);

        oscillator.start(ctx.currentTime);
        oscillator.stop(ctx.currentTime + 1);

        // Second bell hit
        setTimeout(() => {
            const osc2 = ctx.createOscillator();
            const gain2 = ctx.createGain();

            osc2.connect(gain2);
            gain2.connect(ctx.destination);

            osc2.type = 'sine';
            osc2.frequency.setValueAtTime(660, ctx.currentTime);
            osc2.frequency.exponentialRampToValueAtTime(330, ctx.currentTime + 0.5);

            gain2.gain.setValueAtTime(0.4, ctx.currentTime);
            gain2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);

            osc2.start(ctx.currentTime);
            osc2.stop(ctx.currentTime + 0.8);
        }, 300);

    } catch (e) {
        console.warn('Sound error:', e);
    }
}

/**
 * Toggle sound on/off
 * @returns {boolean} New state
 */
function toggleSound() {
    soundEnabled = !soundEnabled;
    return soundEnabled;
}

/**
 * Check if sound is enabled
 * @returns {boolean}
 */
function isSoundEnabled() {
    return soundEnabled;
}

/**
 * Preload sounds
 */
function preloadSounds() {
    try {
        const bell = document.getElementById('bellSound');
        if (bell) {
            bell.load();
        }
    } catch (e) {
        console.warn('Could not preload sounds:', e);
    }
}

/**
 * Short neutral click when a word is marked.
 * Deliberately the SAME sound for correct / wrong / skip:
 * the dreamer is listening and must not learn the result.
 */
function playTapSound() {
    if (navigator.vibrate) {
        try { navigator.vibrate(25); } catch (e) { /* ignore */ }
    }
    if (!soundEnabled) return;
    try {
        const ctx = initAudio();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520, ctx.currentTime);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.09);
    } catch (e) { /* ignore */ }
}

/**
 * Soft tick for the last seconds of the dream
 */
function playCountdownTick(final) {
    if (navigator.vibrate && final) {
        try { navigator.vibrate([60, 40, 60]); } catch (e) { /* ignore */ }
    }
    if (!soundEnabled) return;
    try {
        const ctx = initAudio();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(final ? 1100 : 900, ctx.currentTime);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.07);
    } catch (e) { /* ignore */ }
}

/**
 * Keep the screen awake while a turn is running (phones dim after ~30 s).
 */
let wakeLockHandle = null;
let wakeLockWanted = false;

async function requestScreenAwake() {
    wakeLockWanted = true;
    if (!('wakeLock' in navigator) || wakeLockHandle) return;
    try {
        wakeLockHandle = await navigator.wakeLock.request('screen');
        wakeLockHandle.addEventListener('release', () => { wakeLockHandle = null; });
    } catch (e) { /* not allowed (battery saver, iframe...) */ }
}

function releaseScreenAwake() {
    wakeLockWanted = false;
    if (wakeLockHandle) {
        wakeLockHandle.release().catch(() => {});
        wakeLockHandle = null;
    }
}

// The lock is dropped when the tab is hidden; take it again on return
document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible' && wakeLockWanted) {
        requestScreenAwake();
    }
});

/**
 * When I Dream - Timer Management
 */

let timerInterval = null;
let remainingSeconds = 0;
let timerCallback = null;
let tickCallback = null;

/**
 * Start the timer
 * @param {number} seconds - Duration in seconds
 * @param {Function} onTick - Called every second with remaining time
 * @param {Function} onComplete - Called when timer reaches 0
 */
function startTimer(seconds, onTick, onComplete) {
    stopTimer(); // Clear any existing timer

    remainingSeconds = seconds;
    timerCallback = onComplete;
    tickCallback = onTick;

    // Initial tick
    if (tickCallback) {
        tickCallback(remainingSeconds);
    }

    timerInterval = setInterval(() => {
        remainingSeconds--;

        if (tickCallback) {
            tickCallback(remainingSeconds);
        }

        if (remainingSeconds <= 0) {
            stopTimer();
            if (timerCallback) {
                timerCallback();
            }
        }
    }, 1000);
}

/**
 * Stop the timer
 */
function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

/**
 * Reset the timer and clear state
 */
function resetTimer() {
    stopTimer();
    remainingSeconds = 0;
}

/**
 * Pause the timer
 */
function pauseTimer() {
    stopTimer();
}

/**
 * Resume the timer
 * @param {Function} onTick
 * @param {Function} onComplete
 */
function resumeTimer(onTick, onComplete) {
    if (remainingSeconds > 0) {
        startTimer(remainingSeconds, onTick, onComplete);
    }
}

/**
 * Get remaining time
 * @returns {number}
 */
function getRemainingTime() {
    return remainingSeconds;
}

/**
 * Format seconds to MM:SS
 * @param {number} seconds
 * @returns {string}
 */
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Get timer CSS class based on remaining time
 * @param {number} seconds
 * @returns {string}
 */
function getTimerClass(seconds) {
    if (seconds <= 10) return 'danger';
    if (seconds <= 30) return 'warning';
    return '';
}

/**
 * Check if timer is running
 * @returns {boolean}
 */
function isTimerRunning() {
    return timerInterval !== null;
}

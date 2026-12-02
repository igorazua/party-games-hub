/**
 * When I Dream - Main App Initialization
 */

document.addEventListener('DOMContentLoaded', async function () {
    // Initialize i18n first (async)
    await initI18n();

    // Initialize game state
    initGameState();

    // Preload sounds
    preloadSounds();

    // Check for saved game
    if (hasSavedGame()) {
        gameState.currentScreen = 'resumeGame';
    }

    // Render the current screen
    renderCurrentScreen();

    // Handle keyboard shortcuts
    document.addEventListener('keydown', function (e) {
        // Only in dream phase
        if (gameState.currentScreen === 'dream') {
            switch (e.key) {
                case 'Backspace':
                case 'z':
                case 'Z':
                    e.preventDefault();
                    handleUndo();
                    break;
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    handleCorrect();
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    handleWrong();
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                case ' ':
                    handleSkip();
                    break;
            }
        }

        // Escape to close modals
        if (e.key === 'Escape') {
            closeModal();
        }
    });

    console.log(t('app.loaded'));
    console.log(t('app.wordsAvailable', { count: getTotalWordCount() }));

    // Render language selector in fixed container
    const langContainer = document.getElementById('language-selector-container');
    if (langContainer) {
        langContainer.innerHTML = renderLanguageSelector();
    }
});

// Prevent accidental page close during game
window.addEventListener('beforeunload', function (e) {
    if (gameState.currentScreen !== 'home' && gameState.currentScreen !== 'results') {
        e.preventDefault();
        e.returnValue = '';
    }
});

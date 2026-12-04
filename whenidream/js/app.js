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

    // Jugadores elegidos en «¿Quién juega?» de la app: partida nueva con ellos
    const desdeApp = leerJugadoresDeApp();
    if (desdeApp) {
        clearSavedGame();
        initGameState();
        gameState.desdeApp = desdeApp;
        gameState.currentScreen = 'config';
    } else if (hasSavedGame()) {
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

// Lee (y borra) la lista que deja la app al pulsar «Jugar» en «¿Quién juega?»
function leerJugadoresDeApp() {
    try {
        const raw = localStorage.getItem('wid_desde_app');
        if (!raw) return null;
        localStorage.removeItem('wid_desde_app');
        const d = JSON.parse(raw);
        if (!d || !Array.isArray(d.jugadores) || Date.now() - (d.t || 0) > 30 * 60 * 1000) return null;
        const l = d.jugadores.filter(j => j && typeof j.n === 'string' && j.n).slice(0, 10);
        return l.length >= 4 ? l : null;
    } catch (e) { return null; }
}

// La app vive en la carpeta de arriba (en el subdominio propio, When I Dream va por libre)
function enLaApp() { return !/^whenidream\./.test(location.hostname); }

// Evita el aviso nativo del navegador al salir mediante los botones de la app
let allowUnload = false;

// Prevent accidental page close during game
window.addEventListener('beforeunload', function (e) {
    if (!allowUnload && gameState.currentScreen !== 'home' && gameState.currentScreen !== 'results') {
        e.preventDefault();
        e.returnValue = '';
    }
});

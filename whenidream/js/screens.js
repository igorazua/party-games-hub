/**
 * When I Dream - Screen Rendering
 */

const app = document.getElementById('app');
const modalsContainer = document.getElementById('modals-container');

// Temporary state for role reveal
let revealIndex = 0;

// Debounce flag to prevent double clicks
let isNavigating = false;

/**
 * Navigate with debounce
 */
function safeNavigate(action) {
    if (isNavigating) return;

    // Check if it's a synchronous action or async
    action();

    // Block navigation for 500ms
    isNavigating = true;
    setTimeout(() => { isNavigating = false; }, 500);
}

/**
 * Show custom confirmation modal
 * @param {string} title - Title of the modal
 * @param {string} message - Message to display
 * @param {Function} onConfirm - Callback when user confirms
 */
// Replaces the old static modal logic with the dynamic system
// Replaces the old static modal logic with the dynamic system
function showConfirmModal(title, message, onConfirm, onCancel) {
    const content = `
        <div class="text-center">
            <p class="mb-lg" style="font-size: 1.1rem; color: var(--text-primary); white-space: pre-line;">${message}</p>
            <div class="btn-group-horizontal">
                <button id="dynamicCancelBtn" class="btn btn-secondary">${t('buttons.cancel')}</button>
                <button id="dynamicConfirmBtn" class="btn btn-primary">${t('buttons.accept')}</button>
            </div>
        </div>
    `;

    showModal(title, content);

    // Attach event listeners
    setTimeout(() => {
        const confirmBtn = document.getElementById('dynamicConfirmBtn');
        const cancelBtn = document.getElementById('dynamicCancelBtn');

        if (confirmBtn) {
            confirmBtn.onclick = () => {
                closeModal();
                if (typeof onConfirm === 'function') {
                    onConfirm();
                }
            };
        }

        if (cancelBtn) {
            cancelBtn.onclick = () => {
                closeModal();
                if (typeof onCancel === 'function') {
                    onCancel();
                }
            };
        }
    }, 0);
}

/**
 * Render the current screen
 */
function renderCurrentScreen() {
    // Reset navigation flag on render
    isNavigating = false;

    // Auto scroll to top on new screen
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Update settings button visibility
    updateSettingsButtonVisibility();

    // Update language selector visibility (only on home screen)
    updateLanguageSelectorVisibility();

    // Keep the phone awake during a game (not on home/setup/results)
    if (['home', 'resumeGame', 'config', 'names', 'results'].includes(gameState.currentScreen)) {
        releaseScreenAwake();
    } else {
        requestScreenAwake();
    }

    switch (gameState.currentScreen) {
        case 'home':
            renderHomeScreen();
            break;
        case 'resumeGame':
            renderResumeGameScreen();
            break;
        case 'config':
            renderConfigScreen();
            break;
        case 'names':
            renderNamesScreen();
            break;
        case 'dreamerAnnouncement':
            renderDreamerAnnouncement();
            break;
        case 'roleReveal':
            renderRoleRevealScreen();
            break;
        case 'rolesOverview':
            renderRolesOverviewScreen();
            break;
        case 'dreamPrep':
            renderDreamPrepScreen();
            break;
        case 'dream':
            renderDreamScreen();
            break;
        case 'recall':
            renderRecallScreen();
            break;
        case 'scoring':
            renderScoringScreen();
            break;
        case 'globalRanking':
            renderGlobalRankingScreen();
            break;
        case 'results':
            renderResultsScreen();
            break;
        default:
            renderHomeScreen();
    }
}

/**
 * Home Screen
 */
function renderHomeScreen() {
    const hasSaved = hasSavedGame();

    app.innerHTML = `
        <div class="screen">
            <h1 class="gradient-text">${t('app.title')}</h1>
            <p class="text-muted mb-xl">${t('app.subtitle')}</p>
            
            <div class="btn-group">
                <button class="btn btn-gold" onclick="startNewGame()">
                    ${t('buttons.newGame')}
                </button>
                ${hasSaved ? `
                    <button class="btn btn-primary" onclick="continueGame()">
                        ${t('buttons.continue')}
                    </button>
                ` : ''}
                <button class="btn btn-secondary" onclick="showRulesModal()">
                    ${t('buttons.rules')}
                </button>
                <button class="btn btn-secondary" onclick="showTipsModal()">
                    ${t('buttons.tips')}
                </button>
            </div>
            <div class="hub-links">
                <a class="hub-back-link" href="${/^whenidream./.test(location.hostname) ? 'https://juegos.canteraslife.com/' : '../'}">← ${t('app.backToHub')}</a>
                <a class="hub-back-link" href="https://igorazua.vercel.app/">${t('app.myProjects')} ↗</a>
            </div>
        </div>
    `;
}

/**
 * Start new game
 */
function startNewGame() {
    safeNavigate(() => {
        clearSavedGame();
        initGameState();
        // Dentro de la app, quién juega se elige en la app (fichas, avatares y colores)
        if (enLaApp()) { location.href = '../?jugar=whenidream'; return; }
        navigateTo('config');
    });
}

// Ficha con el avatar de la app (solo si la partida viene de «¿Quién juega?»)
function avWid(p, px, clase) {
    if (!p || !p.avatar) return '';
    return `<span class="wid-av${clase ? ' ' + clase : ''}" style="--fc:${p.color};width:${px}px;height:${px}px"><img src="../assets/avatares/${p.avatar}.webp" alt="" width="${px}" height="${px}"></span>`;
}

/**
 * Continue saved game
 */
function continueGame() {
    if (loadGame()) {
        renderCurrentScreen();
    }
}

/**
 * Render role distribution badges
 * @param {Object} dist - Distribution object (e.g. {fairy: 2, imp: 1, ...})
 */
function renderRoleDistribution(dist) {
    if (!dist) return '';

    // Define standard order
    const order = ['fairy', 'imp', 'trickster'];
    let html = '<div class="role-dist-badges" style="display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap;">';

    order.forEach(role => {
        if (dist[role]) {
            const info = ROLE_NAMES[role];
            html += `
                <div class="role-badge-small ${role}" style="
                    display: flex; 
                    align-items: center; 
                    gap: 0.4rem; 
                    padding: 0.25rem 0.6rem; 
                    border-radius: 20px; 
                    background: white; 
                    border: 1px solid #e2e8f0;
                    font-size: 0.9rem;
                    font-weight: 600;
                    color: var(--text-primary);
                    box-shadow: 0 1px 2px rgba(0,0,0,0.05);
                ">
                    <span style="font-size: 1.1rem; line-height: 1;">${info.icon}</span>
                    <span>${dist[role]}</span>
                </div>
            `;
        }
    });

    html += '</div>';
    return html;
}

/**
 * Amigos guardados en la portada de Modo Avión (mismo dominio, mismo móvil)
 */
function hubFriends() {
    try {
        const list = JSON.parse(localStorage.getItem('party_hub_friends') || '[]');
        return Array.isArray(list) ? list.map(n => String(n).trim()).filter(Boolean).slice(0, 10) : [];
    } catch (e) { return []; }
}

/**
 * Configuration Screen
 */
function renderConfigScreen() {
    // Default config logic (players=5, rounds=5, timer=120) unless set
    const app_ = gameState.desdeApp;
    if (!window.tempGameConfig) {
        window.tempGameConfig = {
            players: app_ ? app_.length : Math.max(gameState.players.length || hubFriends().length || 5, 4),
            // Por defecto, una ronda por jugador: todos sueñan una vez
            rounds: gameState.config.totalRounds || (app_ ? app_.length : (gameState.players.length || 1)),
            timer: gameState.config.timerDuration || 120,
            recall: gameState.config.recallDuration || 60
        };
    }

    // Ensure min players is 4
    if (window.tempGameConfig.players < 4) window.tempGameConfig.players = 4;

    const config = window.tempGameConfig;
    const distribution = getRoleDistribution(config.players);

    app.innerHTML = `
        <div class="screen">
            <h2>${t('screens.config.title')}</h2>
            
            <div class="card">
                <!-- Players Control -->
                <div class="form-group mb-lg">
                    <label class="block text-center" style="font-weight: 700; margin-bottom: 0.5rem; display: block;">${t('screens.config.playerCount')}</label>
                    ${app_ ? `<div class="wid-jugadores">${app_.map(j => `<span class="wid-jug">${avWid({ avatar: j.avatar, color: j.color }, 48)}<span>${j.n.replace(/[&<>"]/g, '')}</span></span>`).join('')}</div>
                    <span id="conf-players" hidden>${config.players}</span>` : `<div class="stepper-control">
                        <button class="btn btn-secondary btn-icon btn-decrease" onclick="updateConfigStep('players', -1)">-1</button>
                        <span id="conf-players" class="stepper-value">${config.players}</span>
                        <button class="btn btn-secondary btn-icon btn-increase" onclick="updateConfigStep('players', 1)">+1</button>
                    </div>`}
                </div>

                <div id="roleDistribution" class="mt-md text-center text-muted" style="background: #f7fafc; padding: 0.5rem; border-radius: var(--radius-md); margin-bottom: 2rem;">
                     ${renderRoleDistribution(distribution)}
                </div>

                <!-- Rounds Control -->
                <div class="form-group mb-lg">
                    <label class="block text-center" style="font-weight: 700; margin-bottom: 0.5rem; display: block;">${t('screens.config.totalRounds')}</label>
                    <div class="stepper-control">
                        <button class="btn btn-secondary btn-icon btn-decrease" onclick="updateConfigStep('rounds', -1)">-1</button>
                        <span id="conf-rounds" class="stepper-value">${config.rounds}</span>
                        <button class="btn btn-secondary btn-icon btn-increase" onclick="updateConfigStep('rounds', 1)">+1</button>
                    </div>
                </div>
                
                <!-- Timer Control -->
                <div class="form-group mb-lg">
                    <label class="block text-center" style="font-weight: 700; margin-bottom: 0.5rem; display: block;">${t('screens.config.timePerTurn')}</label>
                    <div class="stepper-control">
                        <button class="btn btn-secondary btn-icon btn-decrease" onclick="updateConfigStep('timer', -10)">-10</button>
                        <span id="conf-timer" class="stepper-value">${config.timer}s</span>
                        <button class="btn btn-secondary btn-icon btn-increase" onclick="updateConfigStep('timer', 10)">+10</button>
                    </div>
                </div>

                <!-- Recall Control -->
                <div class="form-group">
                    <label class="block text-center" style="font-weight: 700; margin-bottom: 0.5rem; display: block;">${t('screens.config.recallTime')}</label>
                    <div class="stepper-control">
                        <button class="btn btn-secondary btn-icon btn-decrease" onclick="updateConfigStep('recall', -10)">-10</button>
                        <span id="conf-recall" class="stepper-value">${config.recall}s</span>
                        <button class="btn btn-secondary btn-icon btn-increase" onclick="updateConfigStep('recall', 10)">+10</button>
                    </div>
                </div>
            </div>
            
            <div class="btn-group mt-lg">
                <button class="btn btn-gold w-100" onclick="confirmConfigAndNext()">
                    ${t('buttons.next')}
                </button>
                 <button class="btn btn-secondary" onclick="navigateTo('home')">
                    ${t('buttons.back')}
                </button>
            </div>
        </div>
        `;
}

function updateConfigStep(type, delta) {
    if (!window.tempGameConfig) return;
    const config = window.tempGameConfig;

    if (type === 'players') {
        if (gameState.desdeApp) return;
        config.players += delta;
        if (config.players < 4) config.players = 4;
        if (config.players > 10) config.players = 10;

        document.getElementById('conf-players').textContent = config.players;
        document.getElementById('roleDistribution').innerHTML = renderRoleDistribution(getRoleDistribution(config.players));
    }

    if (type === 'rounds') {
        config.rounds += delta;
        if (config.rounds < 1) config.rounds = 1;
        if (config.rounds > 20) config.rounds = 20;
        document.getElementById('conf-rounds').textContent = config.rounds;
    }

    if (type === 'timer') {
        config.timer += delta;
        if (config.timer < 10) config.timer = 10;
        if (config.timer > 300) config.timer = 300;
        document.getElementById('conf-timer').textContent = config.timer + 's';
    }

    if (type === 'recall') {
        config.recall += delta;
        if (config.recall < 10) config.recall = 10;
        if (config.recall > 180) config.recall = 180;
        document.getElementById('conf-recall').textContent = config.recall + 's';
    }
}

function confirmConfigAndNext() {
    const config = window.tempGameConfig;

    // Jugadores elegidos en la app: se empieza directamente, sin pantalla de nombres
    if (gameState.desdeApp) {
        updateGameConfig('timerDuration', config.timer);
        updateGameConfig('totalRounds', config.rounds);
        updateGameConfig('recallDuration', config.recall || 60);
        window.tempGameConfig = null;
        const l = gameState.desdeApp;
        setPlayers(l.map(j => j.n), l.map(j => ({ avatar: j.avatar, color: j.color })));
        revealIndex = 0;
        startNewRound(0);
        navigateTo('dreamerAnnouncement');
        return;
    }

    // Initialize player array
    // Nombres precargados con el grupo de la portada; si no hay, se quedan vacíos
    // y al empezar se llaman «Jugador 1», «Jugador 2»...
    const friends = hubFriends();
    gameState.players = [];
    for (let i = 0; i < config.players; i++) {
        gameState.players.push({ id: i + 1, name: friends[i] || '', totalScore: 0, roundScores: [] });
    }

    // Update config
    updateGameConfig('timerDuration', config.timer);
    updateGameConfig('totalRounds', config.rounds);
    updateGameConfig('recallDuration', config.recall || 60);

    window.tempGameConfig = null;
    saveGame();
    navigateTo('names');
}


/**
 * Names Input Screen
 */
function renderNamesScreen() {
    const playerCount = gameState.players.length;

    let inputs = '';
    for (let i = 0; i < playerCount; i++) {
        // Safe access to color if player already exists, or predictable fallback
        const color = gameState.players[i]?.color || PLAYER_COLORS[i % PLAYER_COLORS.length];

        inputs += `
            <div class="form-group">
                <label class="player-input-label" style="background: none; -webkit-text-fill-color: initial; color: ${color};">${t('screens.names.playerLabel', { number: i + 1 })}</label>
                <input type="text" class="form-control player-name-input" 
                    id="playerName${i}" 
                    placeholder="${t('screens.names.placeholder', { number: i + 1 })}"
                    value="${gameState.players[i]?.name || ''}"
                    maxlength="20">
            </div>
        `;
    }

    app.innerHTML = `
        <div class="screen">
            <h2>${t('screens.names.title')}</h2>
            
            <div class="card">
                ${inputs}
            </div>
            
            <p class="text-muted text-center" id="namesError" style="color: var(--danger); display: none;"></p>
            
            <div class="btn-group">
                <button class="btn btn-gold" onclick="submitNames()">
                    ${t('buttons.start')}
                </button>
                <button class="btn btn-secondary" onclick="navigateTo('config')">
                    ${t('buttons.back')}
                </button>
            </div>
        </div>
    `;
}

function submitNames() {
    const inputs = document.querySelectorAll('.player-name-input');
    const names = [];
    const errorEl = document.getElementById('namesError');

    // Un nombre vacío pasa a «Jugador N» / «Player N»: se puede empezar sin escribir nada
    inputs.forEach((input, i) => {
        names.push(input.value.trim() || t('screens.names.defaultName', { number: i + 1 }));
    });

    const uniqueNames = new Set(names.map(n => n.toLowerCase()));
    if (uniqueNames.size !== names.length) {
        errorEl.textContent = t('screens.names.errorDuplicate');
        errorEl.style.display = 'block';
        return;
    }

    // Set players
    setPlayers(names);

    // Start first round
    // We don't reset revealIndex here, we pass it to startNewRound or let startNewRound handle init
    // Actually, startNewRound sets currentPlayerIndex, but we use revealIndex for the UI flow
    revealIndex = 0;
    startNewRound(0); // Start with player 0 as dreamer
    navigateTo('dreamerAnnouncement');
}

/**
 * Dreamer Announcement Screen (Public)
 */
function renderDreamerAnnouncement() {
    const round = gameState.currentRound;
    const dreamer = gameState.players.find(p => p.id === round.dreamerId);

    app.innerHTML = `
        <div class="screen" style="padding-top: 1rem;">
            <h2 class="mb-lg">${t('screens.dreamerAnnouncement.title', { number: gameState.currentRoundNumber })}</h2>
            
            <div class="card" style="padding: 2rem 1.5rem; margin-bottom: 1.5rem; background: ${dreamer.color ? dreamer.color + '15' : '#f7fafc'}; border: 4px solid ${dreamer.color || 'var(--color-dreamer)'}; box-shadow: 0 10px 25px ${dreamer.color ? dreamer.color + '40' : 'rgba(0,0,0,0.1)'}; position: relative;">
                <p class="text-muted mb-sm" style="font-size: 0.9rem;">${t('screens.dreamerAnnouncement.subtitle')}</p>
                ${dreamer.avatar ? avWid(dreamer, 104, 'wid-av-big') : `<div class="role-icon dreamer" style="font-size: 4rem; margin-bottom: 0.5rem;">${ROLE_NAMES.dreamer.icon}</div>`}
                <h1 class="text-solid" style="font-size: 2.5rem; font-weight: 900; color: ${dreamer.color || 'var(--color-dreamer)'}; margin: 0.5rem 0;">${dreamer.name}</h1>
                <p class="text-muted mt-md" style="font-size: 0.9rem;">${t('screens.dreamerAnnouncement.getReady')}</p>
            </div>
            
            <div class="alert alert-info mb-lg" style="background: rgba(255, 255, 255, 0.1); padding: 0.75rem; border-radius: 8px; font-size: 0.9rem;">
                <p class="text-sm text-warning" style="font-weight: 600;">${t('screens.dreamerAnnouncement.dreamerWarning')}</p>
            </div>
            
            <div class="btn-group mb-md">
                <button class="btn btn-gold btn-large" onclick="startRoleReveal()" style="width: 100%;">
                    ${t('buttons.seeSecretRoles')}
                </button>
            </div>

            <div class="secondary-actions" style="display: flex; gap: 0.5rem; justify-content: center; flex-wrap: wrap;">
                ${(() => {
            const dreamerIndex = gameState.players.findIndex(p => p.id === round.dreamerId);
            const canChange = dreamerIndex !== -1 && dreamerIndex < gameState.players.length - 1;
            return canChange ? `
                        <button class="btn btn-secondary btn-small" onclick="showChangeDreamerModal()" style="padding: 0.5rem 0.8rem; font-size: 0.8rem; opacity: 0.9;">
                             ${t('buttons.changeDreamer')}
                        </button>
                    ` : '';
        })()}
                <button class="btn btn-secondary btn-small" onclick="skipDreamerTurn()" style="padding: 0.5rem 0.8rem; font-size: 0.8rem; opacity: 0.9;">
                    » ${t('buttons.skipTurn')}
                </button>
                <button class="btn btn-secondary btn-small" onclick="showTipsModal('dreamer')" style="padding: 0.5rem 0.8rem; font-size: 0.8rem; opacity: 0.9;">
                    ${t('buttons.tips')}
                </button>
            </div>
        </div>
    `;
}

function skipDreamerTurn() {
    const dreamer = gameState.players.find(p => p.id === gameState.currentRound.dreamerId);
    showConfirmModal(
        t('screens.skipTurn.title'),
        t('screens.skipTurn.message', { name: dreamer.name }),
        () => {
            // Set everything to 0 for this skip
            gameState.currentRound.correctWords = [];
            gameState.currentRound.wrongWords = [];
            gameState.currentRound.skippedWords = [];
            gameState.currentRound.log = [];
            gameState.currentRound.rememberedWords = new Set();

            calculateRoundScores();
            applyRoundScores();
            navigateTo('globalRanking');
        }
    );
}

function showChangeDreamerModal() {
    const round = gameState.currentRound;
    const dreamer = gameState.players.find(p => p.id === round.dreamerId);

    // Choose other players - ONLY those who are scheduled to dream later in the rotation
    const dreamerIndex = gameState.players.findIndex(p => p.id === dreamer.id);
    // Anyone who hasn't dreamed more often than the current dreamer can take the turn
    const dreamerCount = getDreamCount(dreamer.id);
    const futureCandidates = gameState.players.filter((p, index) =>
        index !== dreamerIndex && getDreamCount(p.id) <= dreamerCount);

    let optionsHtml = futureCandidates.map(p => `
        <button class="btn" style="background: white; color: ${p.color}; border: 2px solid ${p.color}; padding: 1rem; width: 100%; font-weight: 800; font-size: 1.2rem; box-shadow: 0 4px 0 ${p.color}; border-radius: 12px; transition: transform 0.1s; margin-bottom: 0.5rem;" 
        onclick="swapCurrentDreamer(${p.id})"
        onmousedown="this.style.transform='translateY(4px)'; this.style.boxShadow='none'"
        onmouseup="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 0 ${p.color}'"
        onmouseleave="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 0 ${p.color}'">
            <span class="wid-fila">${avWid(p, 36)}${p.name}</span>
        </button>
    `).join('');

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal" style="max-width: 450px; text-align: center; padding: 2.5rem; border-radius: 20px; background: white; box-shadow: 0 10px 25px rgba(0,0,0,0.2);">
            <div style="font-size: 3.5rem; margin-bottom: 0.5rem; animation: float 3s ease-in-out infinite;">${ROLE_NAMES.dreamer.icon}</div>
            <h3 class="mb-md" style="font-size: 1.8rem; color: #2d3748;">${t('screens.changeDreamer.title')}</h3>
            <p class="text-muted mb-lg" style="font-size: 1.1rem; line-height: 1.5;">${t('screens.changeDreamer.instructions', { name: `<strong style="color: ${dreamer.color}">${dreamer.name}</strong>` })}</p>
            
            <div class="options-container" style="display: flex; flex-direction: column; gap: 1rem; margin-bottom: 2rem; max-height: 350px; overflow-y: auto; padding: 1rem 0.5rem;">
                ${optionsHtml}
                ${futureCandidates.length === 0 ? `<div class="p-lg text-center text-muted" style="background: #f7fafc; border-radius: 10px;"><em>${t('screens.changeDreamer.noCandidates')}</em></div>` : ''}
            </div>
            
            <button class="btn btn-secondary" onclick="this.closest('.modal-overlay').remove()" style="padding: 0.8rem 2.5rem; border-radius: 30px; font-weight: 600;">
                ${t('buttons.cancel')}
            </button>
        </div>
    `;
    document.getElementById('modals-container').appendChild(modal);
}

function swapCurrentDreamer(targetPlayerId) {
    const round = gameState.currentRound;
    const currentDreamerId = round.dreamerId;

    // 1. Find indices in the players array
    const currentIndex = gameState.players.findIndex(p => p.id === currentDreamerId);
    const targetIndex = gameState.players.findIndex(p => p.id === targetPlayerId);

    if (currentIndex === -1 || targetIndex === -1) return;

    // 2. Perform the swap in the players array to change rotation
    const temp = gameState.players[currentIndex];
    gameState.players[currentIndex] = gameState.players[targetIndex];
    gameState.players[targetIndex] = temp;

    // 3. Update the current round dreamer info
    const newDreamer = gameState.players[currentIndex];
    round.dreamerId = newDreamer.id;
    round.dreamerName = newDreamer.name;

    // 4. Re-assign roles for the new dreamer
    round.roles = assignRoles(currentIndex);

    // 5. Cleanup modal and refresh
    const modal = document.querySelector('.modal-overlay');
    if (modal) modal.remove();

    saveGame();
    renderDreamerAnnouncement();
}

function startRoleReveal() {
    // We will use revealIndex to track the current ROLE GROUP
    revealIndex = 0;
    navigateTo('roleReveal');
}

/**
 * Role Revelation Screen (Sequential by Role Groups)
 */
function renderRoleRevealScreen() {
    const round = gameState.currentRound;

    // Define the sequence of roles to show
    const roleSequence = ['fairy', 'imp', 'trickster'];

    // Filter out roles that have no players in this round
    const activeRoles = roleSequence.filter(role =>
        gameState.players.some(p => p.id !== round.dreamerId && round.roles[p.id] === role)
    );

    // Safety check for index
    if (revealIndex < 0) revealIndex = 0;
    if (revealIndex >= activeRoles.length) {
        // This shouldn't happen if navigation is correct, but safety first
        safeNavigate(() => navigateTo('dreamPrep'));
        return;
    }

    const currentRole = activeRoles[revealIndex];
    const roleInfo = ROLE_NAMES[currentRole];

    // Get players for this specific role
    const groupPlayers = gameState.players.filter(p =>
        p.id !== round.dreamerId && round.roles[p.id] === currentRole
    );

    const playersHtml = groupPlayers.map(p => `
        <div class="reveal-player-card" style="background: white; padding: 0.5rem 1rem; border-radius: 16px; box-shadow: 0 4px 12px rgba(0,0,0,0.08); margin-bottom: 0.5rem; border-bottom: 4px solid ${p.color || '#333'}; width: 100%; max-width: 340px;">
            <div class="wid-fila" style="font-size: 2.8rem; font-weight: 900; line-height: 1.1; color: ${p.color || '#333'}; letter-spacing: -1px;">
                ${avWid(p, 56)}${p.name}
            </div>
        </div>
    `).join('');

    const isLast = revealIndex === activeRoles.length - 1;
    const isFirst = revealIndex === 0;

    // Get the name of the next role for the button label
    const nextRoleName = !isLast ? t('roles.' + activeRoles[revealIndex + 1]) : '';

    app.innerHTML = `
        <div class="screen role-reveal-group" style="padding-top: 1rem; width: 100%; max-width: 600px; margin: 0 auto; text-align: center; min-height: 100vh; position: relative; overflow: hidden;">
            <!-- Background Decoration -->
            <div style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: var(--color-${currentRole}); opacity: 0.1; z-index: -1;"></div>
            
            <div class="role-reveal-header" style="background: var(--color-${currentRole}); color: white; padding: 2rem 1rem; border-radius: 0 0 30px 30px; margin: -1rem -1rem 2rem -1rem; box-shadow: 0 10px 20px var(--color-${currentRole})40;">
                <div style="font-size: 4.5rem; line-height: 1; margin-bottom: 0.5rem; filter: drop-shadow(0 4px 0 rgba(0,0,0,0.1)); animation: float 3s ease-in-out infinite;">${roleInfo.icon}</div>
                <h2 style="font-size: 2.5rem; text-transform: uppercase; letter-spacing: 2px; margin: 0; font-weight: 900; text-shadow: 0 2px 4px rgba(0,0,0,0.1);">${t('roles.' + currentRole)}</h2>
            </div>
            
            <div class="group-players-container" style="display: flex; flex-direction: column; justify-content: center; align-items: center; margin-bottom: 2rem; gap: 1rem; flex: 1;">
                ${playersHtml}
            </div>
            
            <div class="reveal-actions" style="display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 320px; margin: 0 auto; gap: 0.8rem; padding-bottom: 2rem;">
                ${isLast ? `
                    <button class="btn btn-gold btn-large" onclick="safeNavigate(() => navigateTo('dreamPrep'))" style="width: 100%; border-radius: 50px; justify-content: center;">
                        ¡COMENZAR RONDA! 
                    </button>
                ` : `
                    <button class="btn btn-primary btn-large" onclick="nextRoleGroup()" style="width: 100%; border-radius: 50px; justify-content: center;">
                        Ver ${nextRoleName}
                    </button>
                `}
                
                <div style="display: flex; gap: 0.8rem; width: 100%;">
                    ${!isFirst ? `
                        <button class="btn btn-secondary" onclick="prevRoleGroup()" style="flex: 1; border-radius: 50px; font-size: 0.9rem; justify-content: center; min-width: 0;">
                            ${t('buttons.previous')}
                        </button>
                    ` : ''}
                    <button class="btn btn-secondary" onclick="showTipsModal('spirits')" style="flex: 1; border-radius: 50px; font-size: 0.9rem; justify-content: center; min-width: 0;">
                         Consejos
                    </button>
                </div>
            </div>
        </div>
    `;
}

function nextRoleGroup() {
    revealIndex++;
    renderRoleRevealScreen();
}

function prevRoleGroup() {
    revealIndex--;
    renderRoleRevealScreen();
}

/**
 * Dream Preparation Screen
 */
function renderDreamPrepScreen() {
    const dreamer = gameState.players.find(p => p.id === gameState.currentRound.dreamerId);

    app.innerHTML = `
        <div class="screen">
            <h2>${t('screens.dreamPrep.title', { number: gameState.currentRoundNumber })}</h2>
            
            <div class="card" style="padding: 3rem;">
                <p class="text-muted mb-md">${t('screens.dreamPrep.dreamerIs')}</p>
                ${avWid(dreamer, 104, 'wid-av-big')}
                <h1 class="text-solid" style="font-size: 2.5rem; color: ${dreamer.color || 'inherit'};">${dreamer.name}</h1>
                <div class="role-icon dreamer mt-lg" style="font-size: 3rem;">${ROLE_NAMES.dreamer.icon}</div>
                <p class="text-warning mt-lg" style="font-size: 1.1rem;">
                    ${t('screens.dreamPrep.dreamerWarning')}
                </p>
            </div>
            
            <div class="btn-group">
                <button class="btn btn-gold" onclick="safeNavigate(startDreamPhase)">
                    ${t('buttons.startDream')}
                </button>
                <button class="btn btn-secondary btn-small" onclick="showTipsModal()">
                    ${t('buttons.tips')}
                </button>
                <button class="btn btn-secondary btn-small" onclick="showScoreboardModal()">
                    ${t('buttons.scoreboard')}
                </button>
                <button class="btn btn-secondary" onclick="navigateTo('rolesOverview')">
                    ${t('buttons.viewRoles')}
                </button>
            </div>
        </div>
    `;
}

/**
 * Roles Overview Screen (Simplified Unified View)
 */
function renderRolesOverviewScreen() {
    const round = gameState.currentRound;
    if (!round) {
        navigateTo('home');
        return;
    }

    let rolesHtml = '';
    gameState.players.forEach(p => {
        const role = round.roles[p.id];
        const roleInfo = ROLE_NAMES[role];
        const isDreamer = p.id === round.dreamerId;

        rolesHtml += `
            <div class="role-grid-card ${role}-border ${isDreamer ? 'dreamer-highlight' : ''}" style="background: white; border-radius: var(--radius-md); padding: 1rem; box-shadow: var(--shadow-sm); border-left: 6px solid var(--color-${role}); display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 140px;">
                ${avWid(p, 48, 'wid-av-big')}
                <div class="player-name" style="font-weight: 800; font-size: 0.9rem; margin-bottom: 0.5rem; color: ${p.color || '#333'};">${p.name}</div>
                <div class="role-icon" style="font-size: 2.5rem; line-height: 1;">${roleInfo.icon}</div>
                <div class="role-badge ${role}" style="font-weight: 800; font-size: 0.9rem; padding: 2px 8px; border-radius: 4px; background: var(--color-${role})20; color: var(--color-${role}); text-transform: uppercase;">
                    ${t('roles.' + role)}
                </div>
            </div>
        `;
    });

    app.innerHTML = `
        <div class="screen role-reveal-unified">
            <h2 class="mb-md">${t('screens.rolesOverview.title')}</h2>
            <p class="text-muted mb-lg">${t('screens.rolesOverview.subtitle')}</p>
            
            <div class="role-reveal-grid mb-xl" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 1rem; width: 100%; max-width: 900px;">
                ${rolesHtml}
            </div>
            
            <div class="btn-group">
                <button class="btn btn-secondary" onclick="showTipsModal()">
                     ${t('buttons.tips')}
                </button>
                <button class="btn btn-gold" onclick="navigateTo('dreamPrep')">
                    ${t('buttons.back')}
                </button>
            </div>
        </div>
    `;
}

function startDreamPhase() {
    getNextWord();
    navigateTo('dream');
}

/**
 * Dream Phase Screen (Main Game)
 */
function renderDreamScreen() {
    const round = gameState.currentRound;
    ensureRoundLog(round);
    const timeUp = !!round.isTimeUp;
    const total = gameState.config.timerDuration || 120;
    const remaining = timeUp ? 0 : (getRemainingTime() || total);

    app.innerHTML = `
        <div class="screen dream-mode dream2 ${timeUp ? 'is-time-up' : ''}">
            <div class="dream2-top">
                <div class="dream2-count correct" aria-label="${t('screens.dream.hits')}">
                    <span class="ico">✓</span><span id="correctCountBubble">${round.correctWords.length}</span>
                </div>
                <div class="dream2-timer-wrap">
                    <div class="timer ${timeUp ? 'danger' : getTimerClass(remaining)}" id="timerDisplay">${formatTime(remaining)}</div>
                    <div class="timer-progress-bg"><div id="timerProgressBar" class="timer-progress-fill" style="width:${(remaining / total) * 100}%"></div></div>
                </div>
                <div class="dream2-count wrong" aria-label="${t('screens.dream.misses')}">
                    <span class="ico">✗</span><span id="wrongCountBubble">${round.wrongWords.length}</span>
                </div>
            </div>

            ${timeUp ? '' : `
            <button id="pauseBtn" class="btn btn-secondary btn-small dream2-pause" onclick="toggleTimer()">${t('buttons.pause')}</button>`}

            <div class="dream2-card" id="wordCard">
                ${timeUp ? `<div class="dream2-banner">${t('screens.dream.lastWord')}</div>` : ''}
                <div class="dream2-word" id="wordDisplay">${round.currentWord || '…'}</div>
                <div class="dream2-number" id="wordNumber">#${round.log.length + 1}</div>
                <div id="pausedOverlay" class="dream2-paused" style="display:none;">${t('screens.dream.paused')}</div>
            </div>

            <div class="dream2-undo-row">
                <button id="undoBtn" class="dream2-undo" onclick="handleUndo()" ${round.log.length ? '' : 'disabled'}>
                    ↶ <span id="undoLabel">${undoLabelText(round)}</span>
                </button>
            </div>

            <div class="dream2-actions">
                <button class="dream2-btn correct" onclick="handleCorrect()" aria-label="${t('screens.dream.markCorrect')}">
                    <span class="big">✓</span><span class="lbl">${t('screens.dream.markCorrect')}</span>
                </button>
                <button class="dream2-btn skip" onclick="handleSkip()" aria-label="${t('screens.dream.markSkip')}">
                    <span class="big">»</span><span class="lbl">${t('screens.dream.markSkip')}</span>
                </button>
                <button class="dream2-btn wrong" onclick="handleWrong()" aria-label="${t('screens.dream.markWrong')}">
                    <span class="big">✗</span><span class="lbl">${t('screens.dream.markWrong')}</span>
                </button>
            </div>
        </div>
    `;

    paintWordCard(round.log.length, false);
    fitWordToCard();

    // Resume timer if it was running, or start if new, BUT ONLY IF NOT TIME UP
    if (!timeUp) {
        if (!isTimerRunning() && getRemainingTime() > 0) {
            startTimer(getRemainingTime(), onTimerTick, onTimerComplete);
        } else if (getRemainingTime() <= 0) {
            startTimer(total, onTimerTick, onTimerComplete);
        }
    }

    updatePauseUI();
}

// Icono de «pasada» (sin emojis ni signos raros): flecha de saltar
const SKIP_ICO = '<svg class="wid-ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 6l7 6-7 6"/><path d="M12 6l7 6-7 6"/></svg>';

/** Text for the undo button: shows which word it will bring back */
function undoLabelText(round) {
    const last = round.log[round.log.length - 1];
    if (!last) return t('buttons.undo');
    const icon = last.result === 'correct' ? '✓' : last.result === 'wrong' ? '✗' : '(pasada)';
    return `${t('buttons.undo')}: ${icon} ${last.word}`;
}

// Alternating card colours so everyone notices the word has changed
const WORD_CARD_COLORS = ['#fff8e1', '#e3f2fd', '#f3e5f5', '#e8f5e9', '#fce4ec', '#e0f7fa'];

function paintWordCard(index, animate) {
    const card = document.getElementById('wordCard');
    if (!card) return;
    card.style.background = WORD_CARD_COLORS[index % WORD_CARD_COLORS.length];
    if (animate) {
        card.classList.remove('pop');
        void card.offsetWidth; // restart the animation
        card.classList.add('pop');
    }
}

/**
 * Make the word as big as possible while fitting the card
 * (readable from a sofa, whatever its length).
 */
function fitWordToCard() {
    const el = document.getElementById('wordDisplay');
    const card = document.getElementById('wordCard');
    if (!el || !card) return;
    let size = Math.max(Math.min(card.clientWidth * 0.4, card.clientHeight * 0.4, 170), 28);
    el.style.fontSize = size + 'px';
    let guard = 0;
    while ((el.scrollWidth > el.clientWidth || el.scrollHeight > card.clientHeight * 0.8) && size > 24 && guard++ < 80) {
        size -= 3;
        el.style.fontSize = size + 'px';
    }
}
window.addEventListener('resize', () => {
    if (gameState && gameState.currentScreen === 'dream') fitWordToCard();
});

function onTimerTick(remaining) {
    const display = document.getElementById('timerDisplay');
    if (display) {
        display.textContent = formatTime(remaining);
        display.className = 'timer ' + getTimerClass(remaining);

        // Audible countdown in the last 5 seconds (same for everyone, reveals nothing)
        if (remaining > 0 && remaining <= 5) playCountdownTick(false);

        // Update progress bar
        const bar = document.getElementById('timerProgressBar');
        if (bar) {
            const total = gameState.config.timerDuration || 120;
            const percentage = (remaining / total) * 100;
            bar.style.width = percentage + '%';

            // Dynamic color
            if (remaining <= 10) {
                bar.style.background = 'linear-gradient(90deg, #ff416c, #ff4b2b)';
                bar.style.boxShadow = '0 0 10px #ff4b2b';
            } else if (remaining <= 30) {
                bar.style.background = 'linear-gradient(90deg, #f12711, #f5af19)';
                bar.style.boxShadow = 'none';
            } else {
                bar.style.background = 'linear-gradient(90deg, #00b09b, #96c93d)'; // Greenish/Cyan
                bar.style.boxShadow = 'none';
            }
        }
    }
}

function onTimerComplete() {
    playBellSound();
    playCountdownTick(true);

    if (gameState.currentRound) {
        gameState.currentRound.isTimeUp = true;
        saveGame();
        renderDreamScreen();
    } else {
        navigateTo('recall');
    }
}

function toggleTimer() {
    if (isTimerRunning()) {
        pauseTimer();
    } else {
        resumeTimer(onTimerTick, onTimerComplete);
    }
    updatePauseUI();
}

function resumeFromPause() {
    resumeTimer(onTimerTick, onTimerComplete);
    closeModal();
    updatePauseUI();
}

function confirmRestartRound() {
    closeModal();
    showConfirmModal(
        t('modals.confirmRestart.title'),
        t('modals.confirmRestart.message'),
        () => {
            stopTimer();
            // Decrement round number so startNewRound increments it back to current
            gameState.currentRoundNumber--;
            revealIndex = 0;
            safeNavigate(() => {
                startNewRound(gameState.currentPlayerIndex);
                navigateTo('roleReveal');
            });
        }
    );
}

function confirmFinishEarly(fromMenu = false) {
    closeModal();
    showConfirmModal(
        t('modals.confirmFinishTurn.title'),
        t('modals.confirmFinishTurn.message'),
        () => {
            // Stop the timer and go straight to the recall phase;
            // the word on screen (not judged) goes back to the pool
            finishDreamPhase();
        },
        () => {
            if (fromMenu) {
                showGameMenu();
            } else {
                showPauseModal();
            }
        }
    );
}

function updatePauseUI() {
    const btn = document.getElementById('pauseBtn');
    const overlay = document.getElementById('pausedOverlay'); // Keep ref to hide it if it exists
    const app = document.getElementById('app');
    const timerDisplay = document.getElementById('timerDisplay');

    if (!btn) return;

    const running = isTimerRunning();

    if (overlay) overlay.style.display = 'none'; // Always hide overlay now per request
    if (app) app.classList.remove('paused-mode'); // Remove blur effect if any

    if (!running) {
        // Paused state
        btn.innerHTML = '▶ ' + t('buttons.resume'); // "REANUDAR"
        btn.className = 'btn btn-primary btn-small dream2-pause';
        btn.style.backgroundColor = '#48bb78'; // Green
        btn.style.borderColor = '#38a169';

        if (overlay) {
            overlay.style.display = 'flex';
            // overlay styles will handle the "superimposed" part
        }

        if (timerDisplay) {
            timerDisplay.classList.add('timer-paused-visual'); // Just for visual effect (opacity?) but keep text
        }
    } else {
        // Running state
        btn.innerHTML = t('buttons.pause'); // "PAUSAR"
        btn.className = 'btn btn-secondary btn-small dream2-pause';
        btn.style.backgroundColor = '';
        btn.style.borderColor = '';

        if (overlay) overlay.style.display = 'none';

        if (timerDisplay) {
            timerDisplay.classList.remove('timer-paused-visual');
            timerDisplay.textContent = formatTime(getRemainingTime());
        }
    }
}

function finishEarly() {
    resetTimer();
    onTimerComplete();
}

function endGame() {
    showConfirmModal(
        'Finalizar Partida',
        '¿Seguro que quieres FINALIZAR LA PARTIDA?\nSe mostrarán los resultados actuales.',
        () => {
            resetTimer();
            safeNavigate(() => navigateTo('results'));
        }
    );
}

function restartGame() {
    showConfirmModal(
        'Reiniciar Partida',
        '¿Seguro que quieres REINICIAR LA PARTIDA?\nSe perderá el progreso actual.',
        () => {
            resetTimer();
            safeNavigate(() => navigateTo('config'));
        }
    );
}

function restartRound() {
    resetTimer();
    // Decrement round number...
    gameState.currentRoundNumber--;
    revealIndex = 0;
    safeNavigate(() => {
        startNewRound(gameState.currentPlayerIndex);
        navigateTo('roleReveal');
    });
}

// Ignore taps for a moment after each mark so a double tap can't burn
// a word that nobody had time to read
let markLockedUntil = 0;

function handleMark(result) {
    if (gameState.currentScreen !== 'dream') return;
    const now = Date.now();
    if (now < markLockedUntil) return;
    markLockedUntil = now + 450;

    const round = gameState.currentRound;
    if (!markWord(result)) return;
    playTapSound();

    // Time is up: that was the last word, go straight to the recall phase
    if (round.isTimeUp) {
        finishDreamPhase();
        return;
    }
    updateWordDisplay();
}

function handleCorrect() { handleMark('correct'); }
function handleWrong() { handleMark('wrong'); }
function handleSkip() { handleMark('skip'); }

function handleUndo() {
    if (gameState.currentScreen !== 'dream') return;
    if (!undoLastMark()) return;
    markLockedUntil = Date.now() + 300;
    refreshDreamWord(true);
}

function finishDreamPhase() {
    stopTimer();
    resetTimer();
    const round = gameState.currentRound;
    // A word still on screen that nobody judged goes back to the pool
    if (round && round.currentWord) {
        gameState.usedWords = gameState.usedWords.filter(w => w !== round.currentWord);
        round.currentWord = null;
    }
    if (round) round.returnQueue = [];
    recallEditMode = false;
    saveGame();
    navigateTo('recall');
}

function updateWordDisplay() {
    getNextWord();
    refreshDreamWord(true);
}

/** Refresh word, counters and undo button without rebuilding the screen */
function refreshDreamWord(animate) {
    const round = gameState.currentRound;
    const wordEl = document.getElementById('wordDisplay');
    if (!wordEl) return;
    wordEl.textContent = round.currentWord || '…';
    const num = document.getElementById('wordNumber');
    if (num) num.textContent = '#' + (round.log.length + 1);

    paintWordCard(round.log.length, animate);
    fitWordToCard();

    const c = document.getElementById('correctCountBubble');
    if (c) c.textContent = round.correctWords.length;
    const w = document.getElementById('wrongCountBubble');
    if (w) w.textContent = round.wrongWords.length;

    const undoBtn = document.getElementById('undoBtn');
    if (undoBtn) undoBtn.disabled = round.log.length === 0;
    const undoLabel = document.getElementById('undoLabel');
    if (undoLabel) undoLabel.textContent = undoLabelText(round);
}

/** Kept for compatibility with older calls */
function adjustWordFontSize() {
    fitWordToCard();
}

/**
 * Recall Phase Screen
 */
/**
 * Recall Phase Screen
 */
let recallEditMode = false;

function renderRecallScreen() {
    const round = gameState.currentRound;
    ensureRoundLog(round);
    if (!(round.rememberedWords instanceof Set)) round.rememberedWords = new Set();

    const recallDuration = gameState.config.recallDuration || 60;
    const keepTimer = isTimerRunning();

    app.innerHTML = `
        <div class="screen recall2">
            <h2 class="recall2-title">${t('screens.recall.title')}</h2>

            <div class="recall2-timer">
                <div class="timer" id="recallTimerDisplay">${formatTime(keepTimer ? getRemainingTime() : recallDuration)}</div>
                <div class="timer-progress-bg"><div id="recallTimerBar" class="timer-progress-fill" style="width: 100%"></div></div>
            </div>

            <p class="recall2-help">${recallEditMode ? t('screens.recall.editHelp') : t('screens.recall.tapHelp')}</p>

            <div class="recall2-toolbar">
                <span class="recall2-count" id="recallCount">${recallCountText(round)}</span>
                <button class="recall2-edit ${recallEditMode ? 'on' : ''}" onclick="toggleRecallEdit()">
                    ${recallEditMode ? '✓ ' + t('buttons.doneEditing') : '✎ ' + t('buttons.fixWords')}
                </button>
            </div>

            <ol class="recall2-list" id="recallList">
                ${renderRecallRows(round)}
            </ol>

            <div class="recall2-footer">
                <button class="btn btn-gold w-100" onclick="finishRecallPhase()">
                    ${t('buttons.calculateScore')}
                </button>
            </div>
        </div>
    `;

    // Start the recall timer once (re-rendering for edits must not restart it)
    if (!keepTimer) {
        setTimeout(() => {
            startTimer(recallDuration, onRecallTick, () => {
                // Do NOT auto-advance, just ring
                playBellSound();
                const display = document.getElementById('recallTimerDisplay');
                if (display) display.textContent = '0:00';
            });
        }, 0);
    }
}

function onRecallTick(remaining) {
    const total = gameState.config.recallDuration || 60;
    const display = document.getElementById('recallTimerDisplay');
    const bar = document.getElementById('recallTimerBar');
    if (display) {
        display.textContent = formatTime(remaining);
        display.className = 'timer ' + (remaining <= 10 ? 'danger' : '');
    }
    if (bar) {
        bar.style.width = (remaining / total) * 100 + '%';
        if (remaining <= 10) bar.style.background = 'var(--grad-danger)';
    }
}

function recallCountText(round) {
    return t('screens.recall.remembered', { count: round.rememberedWords.size, total: round.correctWords.length });
}

/** Every word of the turn, in the order it was played: the "dream" itself */
function renderRecallRows(round) {
    if (round.log.length === 0) {
        return `<li class="recall2-empty">${t('screens.recall.none')}</li>`;
    }
    return round.log.map((entry, i) => {
        const word = escapeHtml(entry.word);
        if (recallEditMode) {
            const opt = (res, icon) => `<button class="recall2-opt ${res} ${entry.result === res ? 'on' : ''}"
                onclick="reclassifyWord(${i}, '${res}')" aria-label="${t('screens.dream.mark' + res.charAt(0).toUpperCase() + res.slice(1))}">${icon}</button>`;
            return `
                <li class="recall2-row edit ${entry.result}">
                    <span class="recall2-word">${word}</span>
                    <span class="recall2-opts">${opt('correct', '✓')}${opt('skip', SKIP_ICO)}${opt('wrong', '✗')}</span>
                </li>`;
        }
        if (entry.result === 'correct') {
            const on = round.rememberedWords.has(entry.word);
            return `
                <li class="recall2-row correct ${on ? 'remembered' : ''}" data-index="${i}" onclick="toggleRememberedIndex(${i}, this)">
                    <span class="recall2-check">${on ? '★' : '☆'}</span>
                    <span class="recall2-word">${word}</span>
                    <span class="recall2-badge correct">✓</span>
                </li>`;
        }
        return `
            <li class="recall2-row ${entry.result} muted">
                <span class="recall2-check"></span>
                <span class="recall2-word">${word}</span>
                <span class="recall2-badge ${entry.result}">${entry.result === 'wrong' ? '✗' : SKIP_ICO}</span>
            </li>`;
    }).join('');
}

function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function toggleRememberedIndex(index, element) {
    const round = gameState.currentRound;
    const entry = round.log[index];
    if (!entry || entry.result !== 'correct') return;
    if (!(round.rememberedWords instanceof Set)) round.rememberedWords = new Set();

    const on = !round.rememberedWords.has(entry.word);
    if (on) round.rememberedWords.add(entry.word);
    else round.rememberedWords.delete(entry.word);
    saveGame();

    if (element) {
        element.classList.toggle('remembered', on);
        const check = element.querySelector('.recall2-check');
        if (check) check.textContent = on ? '★' : '☆';
    }
    const count = document.getElementById('recallCount');
    if (count) count.textContent = recallCountText(round);
}

/** Kept for compatibility: toggle by word */
function toggleRememberedWord(word, element) {
    const round = gameState.currentRound;
    ensureRoundLog(round);
    const index = round.log.findIndex(e => e.word === word);
    toggleRememberedIndex(index, element);
}

function toggleRecallEdit() {
    recallEditMode = !recallEditMode;
    renderRecallScreen();
}

function reclassifyWord(index, result) {
    setWordResult(index, result);
    renderRecallScreen();
}

function finishRecallPhase() {
    resetTimer();
    recallEditMode = false;
    goToScoring();
}

function goToScoring() {
    calculateRoundScores();
    navigateTo('scoring');
}

/**
 * Scoring Screen
 */
function renderScoringScreen() {
    const breakdown = getScoringBreakdown();

    let playersHtml = '';
    breakdown.players.forEach(p => {
        const roleClass = p.role;
        playersHtml += `
            <div class="player-score-card ${roleClass}-border" style="display: flex; flex-direction: row; justify-content: space-between; align-items: stretch; padding: 0; overflow: hidden; margin-bottom: 1rem; min-height: 120px; background: white; border-radius: var(--radius-md); box-shadow: var(--shadow-sm); border-top: 4px solid var(--color-${roleClass}); width: 100%;">
                <div class="player-info-main" style="flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 1.5rem; text-align: center; gap: 0.25rem;">
                    ${avWid(p, 56, 'wid-av-big')}
                    <div class="player-name" style="color: ${p.color || 'var(--color-' + roleClass + ')'}; font-weight: 800; font-size: 1.35rem; line-height: 1.2;">
                        ${p.name}
                    </div>
                    <div class="player-role-icon" style="font-size: 2.2rem; line-height: 1; margin: 0.2rem 0;">${p.roleIcon}</div>
                    <div class="player-reason" style="font-size: 0.9rem; color: var(--text-secondary); line-height: 1.3; font-weight: 500;">
                        ${p.explanation}
                    </div>
                </div>
                <div class="player-points-col" style="width: 100px; background: #fff9db; display: flex; align-items: center; justify-content: center; font-weight: 900; font-size: 2.5rem; color: #744210; border-left: 1px solid #ffec99; flex-shrink: 0; margin: 10px; border-radius: 8px;">
                    +${p.score}
                </div>
            </div>
        `;
    });

    app.innerHTML = `
        <div class="screen" style="display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 600px; margin: 0 auto;">
            <h2>${t('screens.scoring.title', { number: gameState.currentRoundNumber })}</h2>
            
            <div class="card mb-lg" style="width: 100%;">
                <div class="stats-row" style="display: flex; justify-content: center; gap: 2rem; margin-bottom: 1.5rem;">
                    <div class="stat-box success" style="text-align: center;">
                        <span class="stat-number" style="display: block; font-size: 3rem; font-weight: 800;">${breakdown.correct}</span>
                        <span class="stat-label" style="font-size: 0.8rem; text-transform: uppercase;">${t('screens.scoring.hits')}</span>
                    </div>
                    <div class="stat-box danger" style="text-align: center;">
                        <span class="stat-number" style="display: block; font-size: 3rem; font-weight: 800;">${breakdown.wrong}</span>
                        <span class="stat-label" style="font-size: 0.8rem; text-transform: uppercase;">${t('screens.scoring.misses')}</span>
                    </div>
                </div>
                
                <div class="balance-container" style="text-align: center; margin-bottom: 1rem;">
                    ${breakdown.balanced ?
            `<div class="balance-msg success" style="background: #f0fff4; color: #0ba360; padding: 1rem; border-radius: var(--radius-md); font-weight: 700;">${t('screens.scoring.perfectBalance')}</div>` :
            `<div class="balance-msg" style="background: #f7fafc; color: var(--text-secondary); padding: 1rem; border-radius: var(--radius-md); font-weight: 700;">${t('screens.scoring.noBalance', { diff: breakdown.difference })}</div>`
        }
                </div>

                <div class="scoring-summary-compact mt-md" style="padding-top: 1rem; border-top: 1px solid #e2e8f0; text-align: center;">
                    <div style="margin-bottom: 0.5rem; line-height: 1.4;">
                        <span class="text-success" style="font-weight: 700;">${gameState.currentRound.correctWords.join(', ') || ''}</span>
                        <span class="text-danger" style="font-weight: 700; margin-left: 0.5rem;">${gameState.currentRound.wrongWords.join(', ') || ''}</span>
                        <span class="text-muted" style="font-weight: 700; margin-left: 0.5rem;">${gameState.currentRound.skippedWords.join(', ') || ''}</span>
                        <span style="color: #ed8936; font-weight: 700; margin-left: 0.5rem;">${Array.from(gameState.currentRound.rememberedWords || []).join(', ') || ''}</span>
                    </div>
                </div>
            </div>
            
            <div class="section-header" style="display: flex; justify-content: space-between; align-items: center; width: 100%; margin-bottom: 1rem;">
                <h3>${t('screens.scoring.scores')}</h3>
                <button class="btn btn-secondary btn-small" onclick="showEditScoresModal()">
                    ${t('buttons.editScores')}
                </button>
            </div>
            
            <div class="score-player-grid" style="display: flex; flex-direction: column; gap: 1rem; width: 100%;">
                ${playersHtml}
            </div>
            
            <div class="btn-group mt-lg" style="width: 100%;">
                <button class="btn btn-gold w-100" onclick="safeNavigate(confirmScores)">
                    ${t('buttons.confirmAndContinue')}
                </button>
            </div>
        </div>
    `;
}

function showEditScoresModal() {
    const breakdown = getScoringBreakdown();
    const content = `
        <div class="score-correction-list">
        ${breakdown.players.map(p => {
        const roleIcon = ROLE_NAMES[p.role]?.icon || '';
        const roleName = ROLE_NAMES[p.role]?.label || p.role;

        return `
                <div class="score-correction-item" style="display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 0.75rem 0; border-bottom: 1px solid #f0f0f0;">
                    <div style="font-size: 1.25rem; font-weight: 700; color: ${p.color || 'inherit'}; display: flex; align-items: center; gap: 0.5rem; flex: 1;">
                        <span style="font-size: 1.5rem; line-height: 1;">${roleIcon}</span>
                        ${avWid(p, 32)}${p.name}
                    </div>
                    
                    <div class="score-controls" style="display: flex; align-items: center; gap: 1rem;">
                        <button class="btn-micro" onclick="adjustRoundScore(${p.id}, -1)">-1</button>
                        <span id="round-score-val-${p.id}" class="score-value" style="font-size: 1.4rem;">${p.score}</span>
                        <button class="btn-micro" onclick="adjustRoundScore(${p.id}, 1)">+1</button>
                    </div>
                </div>
            `;
    }).join('')}
        </div>
        <div class="modal-footer-btn mt-md">
            <button class="btn btn-primary" onclick="closeModal(); renderScoringScreen();">${t('buttons.done')}</button>
        </div>
    `;
    showModal(t('modals.editScores.title'), content);
}

// Helper for round score adjustment
window.adjustRoundScore = (playerId, delta) => {
    // Current temporary score for the round logic needs to be updated.
    // This depends on how updateScoreInput was implemented, let's look at that logic or implement similar.
    // For now assuming we update the current calculated score in memory before saving.

    // We need to access the safe navigation logic or state where these scores are stored.
    // Looking at previous code, it called updateScoreInput.
    // Let's implement a safe wrapper.
    const input = { value: 0 }; // dummy
    // We need to find the current score.
    // Since we don't have direct access to the 'breakdown' variable here, 
    // we should update the underlying data if possible, or use a global temporary state.

    // BETTER APPROACH: recreate updateScoreInput logic but for delta
    // Since updateScoreInput likely takes an absolute value, we need to know the current value.
    // The current value is displayed in the span id="round-score-val-${p.id}"

    const displayEl = document.getElementById(`round-score-val-${playerId}`);
    if (displayEl) {
        let currentScore = parseInt(displayEl.textContent);
        let newScore = currentScore + delta;
        if (newScore < 0) newScore = 0;

        // Update display
        displayEl.textContent = newScore;

        // Call the original update function logic
        updateScoreInput(playerId, newScore);
    }
};

function updateScoreInput(playerId, value) {
    updateRoundScore(playerId, parseInt(value) || 0);
}

function confirmScores() {
    applyRoundScores();
    navigateTo('globalRanking');
}

/**
 * Global Ranking Screen (Intermediate)
 */
function renderGlobalRankingScreen() {
    const ranking = getPlayerRanking();

    const rankingRows = ranking.map((p, index) => {
        const medal = `${index + 1}º`;
        const rowClass = index === 0 ? 'winner-row' : '';
        // Use a safe background color
        const bgColor = index === 0 ? 'rgba(246, 211, 101, 0.15)' : 'transparent';

        return `
            <div class="rank-row ${rowClass}" style="display: flex; align-items: center; justify-content: space-between; padding: 1rem; border-radius: var(--radius-md); background: ${bgColor}; margin-bottom: 0.5rem; border-left: 4px solid ${p.color || 'transparent'}; width: 100%;">
                <span class="rank-pos" style="width: 50px; font-weight: 800; font-size: 1.2rem;">${medal}</span>
                ${avWid(p, 32)}<span class="rank-name" style="color: ${p.color || 'inherit'}; font-weight: 700; flex: 1; text-align: left; padding: 0 0.5rem;">${p.name}</span>
                <span class="rank-score text-gold" style="font-weight: 800; font-size: 1.25rem; white-space: nowrap;">${p.totalScore} pts</span>
            </div>
        `;
    }).join('');

    app.innerHTML = `
        <div class="screen" style="display: flex; flex-direction: column; align-items: center; width: 100%; max-width: 600px; margin: 0 auto;">
            <h2 class="mb-xl">${t('screens.globalRanking.title')}</h2>
            
            <div class="card ranking-card" style="width: 100%; padding: 1rem;">
                <div class="ranking-list" style="display: flex; flex-direction: column; width: 100%;">
                    ${rankingRows}
                </div>
            </div>
            
            <div class="btn-group mt-lg" style="width: 100%;">
                <button class="btn btn-gold w-100" onclick="proceedAfterRanking()">
                    ${t('buttons.next')}
                </button>
            </div>
        </div>
    `;
}

function proceedAfterRanking() {
    if (isGameOver()) {
        navigateTo('results');
    } else {
        // Prepare next round
        const nextDreamerIndex = getNextDreamerIndex();
        revealIndex = 0;
        startNewRound(nextDreamerIndex);
        navigateTo('dreamerAnnouncement');
    }
}

/**
 * Results Screen
 */
function renderResultsScreen() {
    const winners = getWinners();
    const ranking = getPlayerRanking();

    // Generate simple table rows for all players
    const rankingRows = ranking.map((p, index) => {
        const medal = `${index + 1}º`;
        const rowClass = index === 0 ? 'winner-row' : '';
        return `
            <div class="rank-row ${rowClass}" style="display: flex; align-items: center; justify-content: space-between; padding: 0.75rem 1rem;">
                <span class="rank-pos" style="width: 40px; font-weight: 800;">${medal}</span>
                ${avWid(p, 32)}<span class="rank-name" style="color: ${p.color || 'inherit'}; font-weight: 700; flex: 1; text-align: left;">${p.name}</span>
                <span class="rank-score text-gold" style="font-weight: 800;">${p.totalScore} pts</span>
            </div>
        `;
    }).join('');

    app.innerHTML = `
        <div class="screen results-screen-compact">
            <div class="results-header-compact">
                <h1 class="winner-title">${winners.length > 1 ? t('screens.results.titleTie') : t('screens.results.titleWin')}</h1>
                <p class="winner-subtitle">${t('screens.results.winnerText', {
        names: winners.map(w => w.name).join(' & '),
        verb: winners.length > 1 ? t('screens.results.verbPlural') : t('screens.results.verbSingular'),
        points: winners[0].totalScore
    })}</p>
            </div>
            
            <!-- Centered Ranking Table -->
            <div class="card ranking-card" style="max-width: 600px; margin: 0 auto; width: 100%; flex: 1;">
                <h3 class="mb-md text-center" style="position: sticky; top: 0; background: white; padding: 1rem; border-bottom: 2px solid #f7fafc; margin: 0;">
                    ${t('screens.results.finalRanking')}
                </h3>
                <div class="ranking-list-compact">
                    ${rankingRows}
                </div>
            </div>
            
            <div class="action-buttons-vertical" style="max-width: 400px; margin: 1rem auto; width: 100%;">
                <button class="btn btn-gold w-100" onclick="startNewGame()">
                    ${t('buttons.newGameShort')}
                </button>
                <button class="btn btn-secondary w-100" onclick="showStatsModal()">
                    ${t('buttons.statistics')}
                </button>
                <button class="btn btn-secondary w-100" onclick="showScoreboardModal()">
                    ${t('buttons.pointsDetail')}
                </button>
            </div>
        </div >
        `;
}

function showStatsModal() {
    const stats = getGameStats();
    const content = `
        <div class="stats-grid-mini" style="grid-template-columns: 1fr 1fr; gap: 1rem; display: grid;">
            <div class="stat-mini">
                <span class="val">${stats.totalRounds}</span>
                <span class="lbl">${t('modals.stats.rounds')}</span>
            </div>
            <div class="stat-mini">
                <span class="val">${stats.totalWords}</span>
                <span class="lbl">${t('modals.stats.words')}</span>
            </div>
            <div class="stat-mini success">
                <span class="val">${stats.totalCorrect}</span>
                <span class="lbl">${t('modals.stats.hits')}</span>
            </div>
                <div class="stat-mini">
                <span class="val">${stats.accuracy}%</span>
                <span class="lbl">${t('modals.stats.accuracy')}</span>
            </div>
        </div>
        <div class="modal-footer-btn">
            <button class="btn btn-primary" onclick="closeModal()">${t('buttons.close')}</button>
        </div>
    `;
    showModal(t('modals.stats.title'), content);
}

/**
 * Modals
 */
function showModal(title, content) {
    modalsContainer.innerHTML = `
        <div class="modal-overlay" onclick="closeModal(event)">
            <div class="modal" onclick="event.stopPropagation()">
                <div class="modal-header">
                    <h2>${title}</h2>
                    <button class="modal-close" onclick="closeModal()">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
            </div>
        </div>
        `;
}

function closeModal(event) {
    if (!event || event.target.classList.contains('modal-overlay')) {
        modalsContainer.innerHTML = '';
    }
}


/**
 * Scoreboard Modal
 */
function showScoreboardModal() {
    let headerCells = `<th>${t('modals.scoreboard.player')}</th>`;
    const rounds = gameState.history.length;
    for (let i = 1; i <= rounds; i++) {
        headerCells += `<th>R${i}</th>`;
    }
    headerCells += `<th>${t('modals.scoreboard.total')}</th>`;

    let rows = '';
    gameState.players.forEach(player => {
        let cells = `<td class="player-name-cell" style="color: ${player.color || 'inherit'}; font-weight: bold;">${avWid(player, 24)} ${player.name}</td>`;

        player.roundScores.forEach(rs => {
            const roleIcon = ROLE_NAMES[rs.role]?.icon || '';
            cells += `<td>${roleIcon} ${rs.score}</td>`;
        });

        // Fill empty rounds
        for (let i = player.roundScores.length; i < rounds; i++) {
            cells += '<td>-</td>';
        }

        cells += `<td class="total-cell">${player.totalScore}</td>`;
        rows += `<tr>${cells}</tr>`;
    });

    const content = `
        <p class="text-muted mb-md">${t('modals.scoreboard.subtitle')}</p>
            ${rounds > 0 ? `
            <div style="overflow-x: auto; margin-bottom: 1.5rem; border: 1px solid #f0f0f0; border-radius: var(--radius-md);">
                <table class="scoreboard-table">
                    <thead>
                        <tr>${headerCells}</tr>
                    </thead>
                    <tbody>
                        ${rows}
                    </tbody>
                </table>
            </div>
        ` : `<p class="text-center">${t('modals.scoreboard.noRounds')}</p>`
        }


    <div class="mt-lg text-center">
        <button class="btn btn-secondary btn-small" onclick="toggleEditScores()">
            ${t('buttons.editScoresLong')}
        </button>
    </div>

    <div id="editScoresSection" class="hidden mt-md">
        <h4 class="mb-md text-center">${t('modals.scoreboard.manualCorrection')}</h4>
        <div class="score-correction-list">
        ${gameState.players.map(p => {
            // Get last role for icon display if available, otherwise just name
            const lastRole = p.roundScores.length > 0 ? p.roundScores[p.roundScores.length - 1].role : null;
            const roleIcon = lastRole ? ROLE_NAMES[lastRole]?.icon || '' : '';
            const roleName = lastRole ? ROLE_NAMES[lastRole]?.label || '' : '';

            return `
                <div class="score-correction-item" style="display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 0.75rem 0; border-bottom: 1px solid #f0f0f0;">
                    <div style="font-size: 1.25rem; font-weight: 700; color: ${p.color || 'inherit'}; display: flex; align-items: center; gap: 0.5rem; flex: 1;">
                        <span style="font-size: 1.5rem; line-height: 1;">${roleIcon}</span>
                        ${avWid(p, 32)}${p.name}
                    </div>
                    
                    <div class="score-controls" style="display: flex; align-items: center; gap: 1rem;">
                        <button class="btn-micro" onclick="adjustScore(${p.id}, -1)">-1</button>
                        <span id="score-val-${p.id}" class="score-value" style="font-size: 1.4rem;">${p.totalScore}</span>
                        <button class="btn-micro" onclick="adjustScore(${p.id}, 1)">+1</button>
                    </div>
                </div>
            `;
        }).join('')}
        </div>
        
        <div class="modal-footer-btn mt-md">
            <button class="btn btn-primary" onclick="toggleEditScores()">${t('buttons.done')}</button>
        </div>
    </div>
`;

    showModal(t('modals.scoreboard.title'), content);
}

// Window scoped helper for score adjustment
window.adjustScore = (playerId, delta) => {
    const player = gameState.players.find(p => p.id === playerId);
    if (player) {
        // Prevent negative scores if desired, though game rules might allow it. 
        // For now, let's allow it as manual correction implies full control.
        let newScore = player.totalScore + delta;
        if (newScore < 0) newScore = 0;

        editTotalScore(playerId, newScore);

        // Update display
        const displayEl = document.getElementById(`score-val-${playerId}`);
        if (displayEl) displayEl.textContent = newScore;
    }
};

function toggleEditScores() {
    document.getElementById('editScoresSection')?.classList.toggle('hidden');
}

function editTotalScore(playerId, value) {
    updateTotalScore(playerId, parseInt(value) || 0);
}

/**
 * Game Menu & Settings Logic
 */
function updateSettingsButtonVisibility() {
    const btn = document.getElementById('settingsBtn');
    if (!btn) return;

    // Screens where settings button should be hidden
    const hiddenScreens = ['home', 'config', 'names'];

    if (hiddenScreens.includes(gameState.currentScreen)) {
        btn.classList.add('hidden');
    } else {
        btn.classList.remove('hidden');
    }
}

/**
 * Update language selector visibility
 * Only show fixed flags on home screen
 */
function updateLanguageSelectorVisibility() {
    const container = document.getElementById('language-selector-container');
    if (!container) return;

    if (gameState.currentScreen === 'home') {
        container.classList.remove('hidden');
        // Ensure content is rendered if it was empty
        if (!container.innerHTML) {
            container.innerHTML = renderLanguageSelector();
        }
    } else {
        container.classList.add('hidden');
    }
}

function showGameMenu() {
    const content = `
        <div class="game-menu-container">
            <!-- Round Actions Section -->
            <div class="menu-section mb-lg">
                <h4 class="menu-section-title mb-md" style="color: var(--text-secondary); text-transform: uppercase; font-size: 0.85rem; letter-spacing: 1px;">${t('modals.gameMenu.actions')}</h4>
                
                <div class="menu-actions-grid" style="display: grid; gap: 0.8rem;">
                    <button class="btn btn-secondary w-100" onclick="closeModal(); showRolesModal()" style="justify-content: center;">
                        <span>${t('buttons.viewRoles')}</span>
                    </button>
                    
                    <button class="btn btn-secondary w-100" onclick="menuRestartRound()" style="justify-content: center;">
                        <span>${t('buttons.restartRound')}</span>
                    </button>
                    
                     <button class="btn btn-secondary w-100" onclick="closeModal(); confirmFinishEarly(true)" style="justify-content: center;">
                        <span>${t('buttons.finishTurn')}</span>
                    </button>
                </div>
            </div>

            <!-- Global Config Section -->
            <div class="menu-section mb-lg">
                <h4 class="menu-section-title mb-md" style="color: var(--text-secondary); text-transform: uppercase; font-size: 0.85rem; letter-spacing: 1px;">${t('modals.gameMenu.config')}</h4>
                
                <div style="display: grid; gap: 0.8rem;">
                    <button class="btn btn-secondary w-100" onclick="closeModal(); showEditPlayersModal(true)" style="justify-content: center;">
                        <span>${t('buttons.editPlayers')}</span>
                    </button>

                    <button class="btn btn-gold w-100" onclick="closeModal(); showGlobalConfigModal()" style="justify-content: center;">
                        ${t('buttons.gameSettings')}
                    </button>
                </div>
            </div>

            <!-- Language Section (Outside Button) -->
             <div class="menu-section mb-lg" style="text-align: center;">
                <div style="display: inline-block; background: var(--bg-secondary); padding: 0.5rem 1rem; border-radius: 20px;">
                    ${renderLanguageSelector(true)}
                </div>
            </div>
            
            <!-- Game Control -->
             <div class="menu-footer text-center mt-xl">
                 <button class="btn btn-danger w-100" onclick="menuEndGame()" style="justify-content: center; opacity: 0.9;">
                     Finalizar Partida
                </button>
             </div>
        </div>
    `;
    showModal(t('modals.gameMenu.title'), content);
}

function showStartConfigModal() {
    // This is the initial config, we can alias it or keep separate if needed
    // For now we assume this is called only at start, so no change needed to renderConfigScreen logic
    // But if we want a modal version:
    showGlobalConfigModal();
}

/**
 * Global Configuration Modal (Sliders)
 */
function showGlobalConfigModal() {
    // Re-using the logic from renderConfigScreen but adapted for modal

    // We need to render the content dynamically to handle state updates
    const renderContent = () => {
        return `
            <div class="config-modal-content">
                <div class="form-group mb-md">
                    <label>${t('modals.gameMenu.timerLabel')}</label>
                    <div style="display: flex; gap: 1rem; align-items: center; justify-content: center;">
                        <button class="btn btn-secondary btn-small" onclick="adjustTimer(-10)">-10s</button>
                        <span id="menuTimerValue" class="text-gold" style="font-size: 1.5rem; font-weight: bold; min-width: 60px;">${gameState.config.timerDuration}</span>
                        <button class="btn btn-secondary btn-small" onclick="adjustTimer(10)">+10s</button>
                    </div>
                </div>

                <div class="form-group">
                    <label>${t('modals.gameMenu.roundsLabel')}</label>
                    <div style="display: flex; gap: 1rem; align-items: center; justify-content: center;">
                        <button class="btn btn-secondary btn-small" onclick="adjustRounds(-1)">-1</button>
                        <span id="menuRoundsValue" class="text-gold" style="font-size: 1.5rem; font-weight: bold; min-width: 60px;">${gameState.config.totalRounds || gameState.totalRounds}</span>
                        <button class="btn btn-secondary btn-small" onclick="adjustRounds(1)">+1</button>
                    </div>
                </div>

                <div class="form-group mb-md">
                    <label>${t('modals.gameMenu.recallLabel')}</label>
                    <div style="display: flex; gap: 1rem; align-items: center; justify-content: center;">
                        <button class="btn btn-secondary btn-small" onclick="adjustRecallTimer(-10)">-10s</button>
                        <span id="menuRecallValue" class="text-gold" style="font-size: 1.5rem; font-weight: bold; min-width: 60px;">${gameState.config.recallDuration}</span>
                        <button class="btn btn-secondary btn-small" onclick="adjustRecallTimer(10)">+10s</button>
                    </div>
                </div>
                

                
                <div class="btn-group mt-lg">
                    <button class="btn btn-primary" onclick="closeModal(); showGameMenu()">
                        ${t('buttons.back')}
                    </button>
                </div>
            </div>
        `;
    };

    showModal(t('modals.gameMenu.config'), renderContent());
}

/**
 * Show Roles Modal
 */
function showRolesModal() {
    const round = gameState.currentRound;
    if (!round) return;

    // Use logic similar to renderRolesOverviewScreen but for modal
    let rolesHtml = '';
    gameState.players.forEach(p => {
        const role = round.roles[p.id];
        const roleInfo = ROLE_NAMES[role];
        const isDreamer = p.id === round.dreamerId;

        rolesHtml += `
            <div class="role-grid-card ${role}-border ${isDreamer ? 'dreamer-highlight' : ''}" style="background: white; border-radius: var(--radius-md); padding: 0.8rem; box-shadow: var(--shadow-sm); border-left: 4px solid var(--color-${role}); display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 0.5rem; width: 100%;">
                <div style="display: flex; align-items: center; gap: 0.8rem;">
                    <div class="role-icon" style="font-size: 2rem; line-height: 1;">${roleInfo.icon}</div>
                    ${avWid(p, 36)}
                    <div class="player-name" style="font-weight: 700; font-size: 1rem; color: ${p.color || '#333'};">${p.name}</div>
                </div>
                <div class="role-badge" style="font-weight: 600; font-size: 0.8rem; padding: 2px 8px; border-radius: 4px; background: var(--color-${role})20; color: var(--color-${role});">
                    ${t('roles.' + role)}
                </div>
            </div>
        `;
    });

    const content = `
        <div style="max-height: 60vh; overflow-y: auto; padding: 0.5rem;">
            ${rolesHtml}
        </div>
        <div class="modal-footer-btn">
             <button class="btn btn-primary" onclick="closeModal(); showGameMenu()">
                ${t('buttons.back')}
            </button>
        </div>
    `;

    showModal(t('screens.rolesOverview.title'), content);
}

/**
 * Menu Actions Helpers
 */
function menuRestartRound() {
    closeModal();
    showConfirmModal(
        t('modals.confirmRestart.title'),
        t('modals.confirmRestart.message'),
        () => {
            stopTimer();
            gameState.currentRoundNumber--;
            revealIndex = 0;
            safeNavigate(() => {
                startNewRound(gameState.currentPlayerIndex);
                navigateTo('roleReveal');
            });
        },
        () => showGameMenu() // Return to menu on cancel
    );
}

function menuEndGame() {
    closeModal();
    showConfirmModal(
        t('modals.confirmFinishGame.title'),
        t('modals.confirmFinishGame.message'),
        () => {
            resetTimer();
            safeNavigate(() => navigateTo('results'));
        },
        () => showGameMenu() // Return to menu on cancel
    );
}
function adjustTimer(amount) {
    let newValue = (gameState.config.timerDuration || 120) + amount;
    if (newValue < 30) newValue = 30;
    if (newValue > 300) newValue = 300;

    updateGameConfig('timerDuration', newValue);
    document.getElementById('menuTimerValue').textContent = newValue;
}

function adjustRounds(amount) {
    let currentRounds = gameState.config.totalRounds || gameState.totalRounds;
    let newValue = currentRounds + amount;
    if (newValue < 1) newValue = 1;
    if (newValue > 20) newValue = 20;

    updateGameConfig('totalRounds', newValue);
    gameState.totalRounds = newValue;
    saveGame();
    document.getElementById('menuRoundsValue').textContent = newValue;
}

function adjustRecallTimer(amount) {
    let newValue = (gameState.config.recallDuration || 60) + amount;
    if (newValue < 10) newValue = 10;
    if (newValue > 180) newValue = 180;

    updateGameConfig('recallDuration', newValue);

    // Update displays if they exist
    const menuVal = document.getElementById('menuRecallValue');
    if (menuVal) menuVal.textContent = newValue;

    const configVal = document.getElementById('recallTimerValue');
    if (configVal) configVal.textContent = newValue;
}

function updateGameConfig(key, value) {
    const newConfig = { ...gameState.config };
    newConfig[key] = parseInt(value);
    setConfig(newConfig);
}

function menuRestartGame() {
    closeModal();
    showConfirmModal(
        '¿Volver al Inicio?',
        'Se borrará TODO el progreso de la partida actual. ¿Volver a la pantalla de título?',
        () => startNewGame()
    );
}

/**
 * Resume Game Logic
 */
function renderResumeGameScreen() {
    // Hide settings button on this screen
    document.getElementById('settingsBtn')?.classList.add('hidden');

    app.innerHTML = `
        <div class="screen">
            <h1 class="gradient-text">${t('screens.resume.title')}</h1>
            
            <div class="card mb-lg" style="padding: 3rem;">
                
                <h3 class="mb-md">${t('screens.resume.subtitle')}</h3>
                <p class="text-muted">${t('screens.resume.description')}</p>
            </div>
            
            <div class="btn-group">
                <button class="btn btn-gold" onclick="handleResumeGame()">
                    ${t('screens.resume.resumeBtn')}
                </button>
                <button class="btn btn-secondary" onclick="navigateTo('home')">
                    ${t('screens.resume.homeBtn')}
                </button>
            </div>
        </div>
    `;
}

function handleResumeGame() {
    loadGame();
    // After loading, state is restored. Render appropriate screen.
    renderCurrentScreen();
}

function handleNewGameFromResume() {
    showConfirmModal(
        t('modals.confirmDeleteProgress.title'),
        t('modals.confirmDeleteProgress.message'),
        () => startNewGame()
    );
}

// ==========================================
// REDESIGNED MODALS (Override)
// ==========================================

// Override showModal to support custom styling
function showModal(title, content, options = {}) {
    const container = document.getElementById('modals-container');
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'modal-overlay';
    // Close on overlay click if not persistent
    modalOverlay.onclick = (e) => {
        if (e.target === modalOverlay && !options.persistent) closeModal();
    };

    const closeBtnHtml = options.hideClose ? '' : `
        <div class="modal-close-floating" onclick="closeModal()">×</div>
    `;

    modalOverlay.innerHTML = `
        <div class="modal modal-improved ${options.className || ''}">
            ${closeBtnHtml}
            <div class="modal-header">
                <h2>${title}</h2>
            </div>
            <div class="modal-body">
                ${content}
            </div>
            ${options.footer ? `
                <div class="modal-footer-btn">
                    <button class="btn btn-primary" onclick="closeModal()">${t('buttons.accept')}</button>
                </div>
            ` : ''}
        </div>
    `;

    container.appendChild(modalOverlay);
    requestAnimationFrame(() => modalOverlay.classList.add('active'));

    // Setup tabs if present (custom callback)
    if (options.onShow) options.onShow(modalOverlay);
}

function closeModal() {
    const container = document.getElementById('modals-container');
    const overlay = container.lastElementChild;
    if (overlay) {
        overlay.classList.remove('active');
        setTimeout(() => overlay.remove(), 300);
    }
}

// RULES REDESIGN
function showRulesModal() {
    const tabs = [
        { id: 'goal', label: t('modals.rules.tabs.goal'), content: getRulesGoal() },
        { id: 'roles', label: t('modals.rules.tabs.roles'), content: getRulesRoles() },
        { id: 'round', label: t('modals.rules.tabs.round'), content: getRulesRound() },
        { id: 'scoring', label: t('modals.rules.tabs.scoring'), content: getRulesScoring() }
    ];

    let activeTab = 0;

    const renderTabs = () => tabs.map((t, i) => `
        <button class="modal-tab-btn ${i === activeTab ? 'active' : ''}" 
            onclick="switchRulesTab(${i})">${t.label}</button>
    `).join('');

    const getContent = () => `
        <div class="modal-tabs-header" id="rulesTabsHeader">
            ${renderTabs()}
        </div>
        <div id="rulesTabContent" class="rules-content text-left" style="min-height: 300px;">
            ${tabs[activeTab].content}
        </div>
    `;

    // Expose switcher to global scope so onclick works
    window.switchRulesTab = (index) => {
        activeTab = index;
        document.getElementById('rulesTabsHeader').innerHTML = renderTabs();
        document.getElementById('rulesTabContent').innerHTML = tabs[index].content;
    };

    showModal(t('modals.rules.title'), getContent(), { footer: true });
}

function getRulesGoal() {
    const rules = getLocalizedRules();
    return `
        <h3 class="mb-sm">${rules.goal?.title || 'Objetivo del Juego'}</h3>
        <p>${rules.goal?.p1 || ''}</p>
        <p class="mt-md">${rules.goal?.p2 || ''}</p>
        <p class="mt-md">${rules.goal?.p3 || ''}</p>
        <p class="mt-md">${rules.goal?.p4 || ''}</p>
    `;
}

function getRulesRoles() {
    const rules = getLocalizedRules();
    return `
        <h3 class="mb-sm">${rules.roles?.title || 'Los Roles'}</h3>
        
        <div class="card mb-md">
            <h4>${rules.roles?.dreamer?.title || 'Soñador (Dreamer)'}</h4>
            <p>${rules.roles?.dreamer?.desc || ''}</p>
        </div>
        
        <div class="card mb-md">
            <h4>${rules.roles?.fairy?.title || 'Hada (Fairy Spirit)'}</h4>
            <p>${rules.roles?.fairy?.desc || ''}</p>
        </div>
        
        <div class="card mb-md">
            <h4>${rules.roles?.imp?.title || 'Duende (Imp Spirit)'}</h4>
            <p>${rules.roles?.imp?.desc || ''}</p>
        </div>
        
        <div class="card">
            <h4>${rules.roles?.trickster?.title || 'Embaucador (Trickster Spirit)'}</h4>
            <p>${rules.roles?.trickster?.desc || ''}</p>
        </div>
    `;
}

function getRulesRound() {
    const rules = getLocalizedRules();
    return `
        <h3 class="mb-sm">${rules.round?.title || 'Cómo se Juega un Turno'}</h3>
        <ol style="margin-left: 1.5rem;">
            ${(rules.round?.steps || []).map(step => `<li class="mb-sm">${step}</li>`).join('')}
        </ol>
    `;
}

function getRulesScoring() {
    const rules = getLocalizedRules();
    return `
        <h3 class="mb-sm">${rules.scoring?.title || 'Sistema de Puntuación'}</h3>
        
        <div class="card mb-md">
            <h4>${rules.scoring?.dreamer?.title || 'Soñador'}</h4>
            <p>${rules.scoring?.dreamer?.p1 || ''}</p>
            <p>${rules.scoring?.dreamer?.p2 || ''}</p>
        </div>
        
        <div class="card mb-md">
            <h4>${rules.scoring?.fairy?.title || 'Hada'}</h4>
            <p>${rules.scoring?.fairy?.desc || ''}</p>
        </div>
        
        <div class="card mb-md">
            <h4>${rules.scoring?.imp?.title || 'Duende'}</h4>
            <p>${rules.scoring?.imp?.desc || ''}</p>
        </div>
        
        <div class="card">
            <h4>${rules.scoring?.trickster?.title || 'Embaucador'}</h4>
            <p>${rules.scoring?.trickster?.desc || ''}</p>
            <ul>
                ${(rules.scoring?.trickster?.rules || []).map(rule => `<li>${rule}</li>`).join('')}
            </ul>
        </div>
    `;
}

/**
 * Edit Players Modal
 */
function showEditPlayersModal(fromMenu = false) {
    const modals = document.getElementById('modals-container');
    if (!modals) return;

    const closeAction = `closeModal(); ${fromMenu ? 'showGameMenu()' : ''}`;

    modals.innerHTML = `
        <div class="modal-overlay">
            <div class="modal" style="max-width: 500px; background: white; padding: 2.5rem; border-radius: 20px;">
                <h2 class="mb-lg">${t('modals.editPlayers.title')}</h2>
                
                <div id="editPlayerList" class="player-list-edit mb-lg" style="max-height: 40vh; overflow-y: auto; text-align: left;">
                    <!-- Player items will be rendered here -->
                </div>
                
                <p class="text-muted text-sm mb-lg" style="font-style: italic; background: #ebf8ff; padding: 0.5rem; border-radius: 4px; border-left: 3px solid #3182ce;">
                     ${t('modals.editPlayers.deferredNotice') || 'Los cambios se aplicarán al comenzar la próxima ronda.'}
                </p>
                
                <div class="add-player-form mb-lg">
                    <div style="display: flex; gap: 0.5rem; align-items: stretch;">
                        <input type="text" id="newPlayerNameInput" class="form-control" 
                            style="flex: 1; padding: 0.8rem 1rem; font-size: 1.1rem;"
                            placeholder="${t('modals.editPlayers.addPlaceholder')}"
                            maxlength="20"
                            onkeypress="if(event.key==='Enter')addPlayerMidGameUI()">
                        <button class="btn btn-primary" style="min-width: 100px; padding: 0 1rem; text-transform: uppercase; font-size: 0.9rem;" onclick="addPlayerMidGameUI()">
                            ${t('buttons.add')}
                        </button>
                    </div>
                    <p id="editPlayerError" class="text-danger text-sm mt-xs" style="display: none;"></p>
                </div>
                
                <div class="btn-group">
                    <button class="btn btn-primary" onclick="${closeAction}">
                        ${t('buttons.done')}
                    </button>
                </div>
            </div>
        </div>
    `;

    updateEditPlayerListUI();
}

function updateEditPlayerListUI() {
    const list = document.getElementById('editPlayerList');
    if (!list) return;

    let html = '';

    // Current players
    html += gameState.players.map((p, i) => {
        const isPendingRemoval = gameState.pendingRemovals.includes(p.id);
        return `
            <div class="player-item-edit ${isPendingRemoval ? 'pending-removal' : ''}" 
                 style="display: flex; align-items: center; padding: 0.75rem; background: ${isPendingRemoval ? '#fff5f5' : '#f7fafc'}; border-radius: var(--radius-md); margin-bottom: 0.5rem; border-left: 4px solid ${p.color}; opacity: ${isPendingRemoval ? '0.7' : '1'};">
                ${p.avatar ? `<span style="margin-right: 12px; display: inline-flex;">${avWid(p, 32)}</span>` : `<div class="player-color-circle" style="width: 12px; height: 12px; border-radius: 50%; background: ${p.color}; margin-right: 12px;"></div>`}
                <span style="flex: 1; font-weight: 600;">
                    ${p.name} 
                    ${isPendingRemoval ? `<span class="badge badge-danger" style="font-size: 0.6rem; margin-left: 0.5rem;">${t('modals.editPlayers.toRemove') || 'POR ELIMINAR'}</span>` : ''}
                </span>
                ${isPendingRemoval ?
                `<button class="btn-icon" onclick="cancelRemovalUI(${p.id})" style="font-size: 1rem; cursor: pointer; border: none; background: none;">↶</button>` :
                `<button class="btn-icon" onclick="removePlayerMidGameUI(${i})" style="color: var(--danger); font-size: 1.2rem; cursor: pointer; border: none; background: none;">✕</button>`
            }
            </div>
        `;
    }).join('');

    // Pending additions
    html += gameState.pendingAdditions.map((name, i) => `
        <div class="player-item-edit pending-addition" style="display: flex; align-items: center; padding: 0.75rem; background: #f0fff4; border-radius: var(--radius-md); margin-bottom: 0.5rem; border-left: 4px solid #48bb78; border-style: dashed;">
            <div class="player-color-circle" style="width: 12px; height: 12px; border-radius: 50%; background: #ccc; margin-right: 12px;"></div>
            <span style="flex: 1; font-weight: 600;">
                ${name} 
                <span class="badge badge-success" style="font-size: 0.6rem; margin-left: 0.5rem;">${t('modals.editPlayers.pending') || 'PENDIENTE'}</span>
            </span>
            <button class="btn-icon" onclick="cancelAdditionUI(${i})" style="font-size: 1rem; cursor: pointer; border: none; background: none;">✕</button>
        </div>
    `).join('');

    list.innerHTML = html;
}

function cancelRemovalUI(playerId) {
    gameState.pendingRemovals = gameState.pendingRemovals.filter(id => id !== playerId);
    saveGame();
    updateEditPlayerListUI();
}

function cancelAdditionUI(index) {
    gameState.pendingAdditions.splice(index, 1);
    saveGame();
    updateEditPlayerListUI();
}

function addPlayerMidGameUI() {
    const input = document.getElementById('newPlayerNameInput');
    const error = document.getElementById('editPlayerError');
    if (!input || !input.value.trim()) return;

    // Count players already queued to join or leave
    const projected = gameState.players.length
        + gameState.pendingAdditions.length
        - gameState.pendingRemovals.length;
    if (projected >= 10) {
        if (error) {
            error.textContent = t('modals.editPlayers.maxPlayersError');
            error.style.display = 'block';
        }
        return;
    }

    addPlayerMidGame(input.value.trim());
    input.value = '';
    if (error) error.style.display = 'none';
    updateEditPlayerListUI();
}

function removePlayerMidGameUI(index) {
    const error = document.getElementById('editPlayerError');
    if (gameState.players.length <= 4) {
        if (error) {
            error.textContent = t('modals.editPlayers.minPlayersError');
            error.style.display = 'block';
        }
        return;
    }

    if (removePlayerMidGame(index)) {
        if (error) error.style.display = 'none';
        updateEditPlayerListUI();
    }
}

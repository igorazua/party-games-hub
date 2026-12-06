/**
 * When I Dream - Game State Management
 */

// Role distribution based on player count (excluding dreamer)
const ROLE_DISTRIBUTION = {
    4: { fairy: 1, imp: 1, trickster: 1 },
    5: { fairy: 2, imp: 1, trickster: 1 },
    6: { fairy: 2, imp: 2, trickster: 1 },
    7: { fairy: 2, imp: 2, trickster: 2 },
    8: { fairy: 3, imp: 2, trickster: 2 },
    9: { fairy: 3, imp: 3, trickster: 2 },
    10: { fairy: 4, imp: 3, trickster: 2 }
};

// Ilustración en acuarela a color de cada papel (assets/roles)
const ROLE_IMG = (archivo, rol) => `<span class="wid-rol wid-rol-${rol}"><img src="../assets/roles/${archivo}.webp" alt="" width="160" height="160" decoding="async"></span>`;

// Role display names
const ROLE_NAMES = {
    dreamer: { es: 'Soñador', en: 'Dreamer', img: 'sonador', icon: ROLE_IMG('sonador', 'dreamer'),
        desc: { es: 'Con los ojos cerrados, adivina las palabras.', en: 'Eyes closed, guesses the words.' } },
    fairy: { es: 'Hada', en: 'Fairy Spirit', img: 'hada', icon: ROLE_IMG('hada', 'fairy'),
        desc: { es: 'Ayuda al soñador: pistas buenas.', en: 'Helps the dreamer: good clues.' } },
    imp: { es: 'Duende', en: 'Imp Spirit', img: 'duende', icon: ROLE_IMG('duende', 'imp'),
        desc: { es: 'Le despista: pistas que engañan.', en: 'Misleads the dreamer: tricky clues.' } },
    trickster: { es: 'Embaucador', en: 'Trickster Spirit', img: 'embaucador', icon: ROLE_IMG('embaucador', 'trickster'),
        desc: { es: 'Va a lo suyo: que acierte tantas como falle.', en: 'Plays both sides: as many hits as misses.' } }
};

// Default game state
const DEFAULT_STATE = {
    config: {
        timerDuration: 120,
        recallDuration: 60,
        roundsPerPlayer: 1
    },
    pendingAdditions: [], // Players to be added next round (names)
    pendingRemovals: [],   // Player IDs to be removed next round
    players: [],
    currentRound: null,
    history: [],
    currentScreen: 'home',
    usedWords: [],
    currentPlayerIndex: 0,
    totalRounds: 0,
    currentRoundNumber: 0
};

// Current game state
let gameState = { ...DEFAULT_STATE };

/**
 * Initialize new game state
 */
function initGameState() {
    const previousUsedWords = gameState.usedWords || [];
    gameState = JSON.parse(JSON.stringify(DEFAULT_STATE));
    gameState.usedWords = previousUsedWords; // Preserve across new games
    gameState.currentScreen = 'home';
}

/**
 * Save game to localStorage
 */
function saveGame() {
    try {
        // Sets (remembered words) don't survive JSON, so store them as tagged arrays
        localStorage.setItem('whenIDreamGame', JSON.stringify(gameState,
            (k, v) => v instanceof Set ? { __set: [...v] } : v));
    } catch (e) {
        console.warn('Could not save game to localStorage:', e);
    }
}

/**
 * Load game from localStorage
 * @returns {boolean} true if game was loaded
 */
function loadGame() {
    try {
        const saved = localStorage.getItem('whenIDreamGame');
        if (saved) {
            const parsed = JSON.parse(saved,
                (k, v) => (v && Array.isArray(v.__set)) ? new Set(v.__set) : v);
            // Validate that it's a valid game state
            if (parsed.players && parsed.players.length > 0) {
                const round = parsed.currentRound;
                // Saves made by the old version turned the Set into {}
                if (round && round.rememberedWords && !(round.rememberedWords instanceof Set)) {
                    round.rememberedWords = new Set();
                }
                parsed.pendingAdditions = parsed.pendingAdditions || [];
                parsed.pendingRemovals = parsed.pendingRemovals || [];
                gameState = parsed;
                return true;
            }
        }
    } catch (e) {
        console.warn('Could not load game from localStorage:', e);
    }
    return false;
}

/**
 * Check if there's a saved game
 * @returns {boolean}
 */
function hasSavedGame() {
    try {
        const saved = localStorage.getItem('whenIDreamGame');
        if (saved) {
            const parsed = JSON.parse(saved);
            return parsed.players && parsed.players.length > 0 && parsed.currentScreen !== 'home';
        }
    } catch (e) {
        return false;
    }
    return false;
}

/**
 * Clear saved game
 */
function clearSavedGame() {
    try {
        localStorage.removeItem('whenIDreamGame');
    } catch (e) {
        console.warn('Could not clear saved game:', e);
    }
}

/**
 * Set configuration
 * @param {Object} config
 */
function setConfig(config) {
    gameState.config = { ...gameState.config, ...config };
    saveGame();
}

// Player colors for visual distinction - Standard board game colors
const PLAYER_COLORS = [
    '#2166AC', // 1-Azul (Blue)
    '#D32F2F', // 2-Rojo (Red)
    '#F9A825', // 3-Amarillo (Yellow)
    '#388E3C', // 4-Verde (Green)
    '#7B1FA2', // 5-Morado (Purple)
    '#E91E63', // 6-Rosa (Pink)
    '#F57C00', // 7-Naranja (Orange)
    '#212121', // 8-Negro (Black)
    '#6D4C41', // 9-Marrón (Brown)
    '#00ACC1'  // 10-Turquesa (Turquoise)
];

/**
 * Set players
 * @param {string[]} names - Array of player names
 */
function setPlayers(names, perfiles) {
    // perfiles: avatar y color de cada uno cuando la partida viene de «¿Quién juega?» de la app
    gameState.players = names.map((name, index) => ({
        id: index + 1,
        name: name,
        color: (perfiles && perfiles[index] && perfiles[index].color) || PLAYER_COLORS[index % PLAYER_COLORS.length],
        avatar: (perfiles && perfiles[index] && perfiles[index].avatar) || null,
        totalScore: 0,
        roundScores: []
    }));
    // Respect the number of rounds chosen on the config screen
    gameState.totalRounds = gameState.config.totalRounds || names.length * gameState.config.roundsPerPlayer;
    saveGame();
}

/**
 * Get role distribution for player count
 * @param {number} playerCount
 * @returns {Object}
 */
function getRoleDistribution(playerCount) {
    return ROLE_DISTRIBUTION[playerCount] || ROLE_DISTRIBUTION[4];
}

/**
 * Assign roles for a round
 * @param {number} dreamerIndex - Index of the dreamer player
 * @returns {Object} Role assignments { playerId: role }
 */
function assignRoles(dreamerIndex) {
    const playerCount = gameState.players.length;
    const distribution = getRoleDistribution(playerCount);

    // Create role pool
    const rolePool = [];
    for (let i = 0; i < distribution.fairy; i++) rolePool.push('fairy');
    for (let i = 0; i < distribution.imp; i++) rolePool.push('imp');
    for (let i = 0; i < distribution.trickster; i++) rolePool.push('trickster');

    // Shuffle role pool
    for (let i = rolePool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [rolePool[i], rolePool[j]] = [rolePool[j], rolePool[i]];
    }

    // Assign roles
    const roles = {};
    let roleIndex = 0;

    gameState.players.forEach((player, index) => {
        if (index === dreamerIndex) {
            roles[player.id] = 'dreamer';
        } else {
            roles[player.id] = rolePool[roleIndex++];
        }
    });

    return roles;
}

/**
 * Process any pending player additions or removals.
 * This should be called at the beginning of a new round.
 */
function processPendingPlayerChanges() {
    let playersChanged = false;

    // 1. Process removals
    if (gameState.pendingRemovals.length > 0) {
        const initialPlayerCount = gameState.players.length;
        gameState.players = gameState.players.filter(player =>
            !gameState.pendingRemovals.includes(player.id)
        );
        if (gameState.players.length < initialPlayerCount) {
            playersChanged = true;
        }
        gameState.pendingRemovals = [];
    }

    // 2. Process additions
    if (gameState.pendingAdditions.length > 0) {
        const maxId = Math.max(...gameState.players.map(p => p.id), 0);
        const newPlayers = gameState.pendingAdditions.map((name, index) => ({
            id: maxId + 1 + index,
            name: name,
            color: PLAYER_COLORS[(gameState.players.length + index) % PLAYER_COLORS.length],
            totalScore: 0,
            roundScores: []
        }));
        gameState.players.push(...newPlayers);
        playersChanged = true;
        gameState.pendingAdditions = [];
    }

    if (playersChanged) {
        // Without an explicit round count, keep "one turn per player"
        if (!gameState.config.totalRounds) {
            gameState.totalRounds = gameState.players.length * gameState.config.roundsPerPlayer;
        }
        if (gameState.currentPlayerIndex >= gameState.players.length) {
            gameState.currentPlayerIndex = 0;
        }
    }
    return playersChanged;
}

/**
 * How many times a player has been the dreamer (finished or skipped rounds)
 * @param {number} playerId
 * @returns {number}
 */
function getDreamCount(playerId) {
    return gameState.history.filter(h => h.dreamerId === playerId).length;
}

/**
 * Start a new round
 * @param {number} dreamerIndex - Index of the dreamer player
 */
function startNewRound(dreamerIndex) {
    // Remember WHO should dream, because adding/removing players shifts positions
    const intendedDreamerId = gameState.players[dreamerIndex]?.id;

    // Process any pending player changes before starting the new round
    if (processPendingPlayerChanges()) {
        const idx = gameState.players.findIndex(p => p.id === intendedDreamerId);
        dreamerIndex = idx !== -1 ? idx : pickNextDreamerIndex();
    }
    if (!gameState.players[dreamerIndex]) {
        dreamerIndex = pickNextDreamerIndex();
    }

    gameState.currentRoundNumber++;
    gameState.currentPlayerIndex = dreamerIndex;

    const roles = assignRoles(dreamerIndex);

    gameState.currentRound = {
        roundNumber: gameState.currentRoundNumber,
        dreamerId: gameState.players[dreamerIndex].id,
        dreamerName: gameState.players[dreamerIndex].name,
        roles: roles,
        correctWords: [],
        wrongWords: [],
        skippedWords: [],
        log: [],
        returnQueue: [],
        currentWord: null,
        isExtension: false,
        extensionTimeUp: false,
        roundScores: {}
    };

    // Initialize round scores
    gameState.players.forEach(player => {
        gameState.currentRound.roundScores[player.id] = 0;
    });

    saveGame();
}

/**
 * Get next word for the dream phase
 * @returns {string}
 */
function getNextWord() {
    const round = gameState.currentRound;
    ensureRoundLog(round);
    // Words given back by "undo" come first, so no fresh word is wasted
    const word = round.returnQueue.length
        ? round.returnQueue.pop()
        : getRandomWord(gameState.usedWords);
    if (!gameState.usedWords.includes(word)) gameState.usedWords.push(word);
    round.currentWord = word;
    saveGame();
    return word;
}

/**
 * The ordered log [{word, result}] is the single source of truth for a round;
 * correctWords / wrongWords / skippedWords are rebuilt from it.
 * Older saves only have the three lists, so rebuild a log from them.
 */
function ensureRoundLog(round) {
    if (!round) return;
    if (!Array.isArray(round.log)) {
        round.log = [
            ...(round.correctWords || []).map(word => ({ word, result: 'correct' })),
            ...(round.wrongWords || []).map(word => ({ word, result: 'wrong' })),
            ...(round.skippedWords || []).map(word => ({ word, result: 'skip' }))
        ];
    }
    if (!Array.isArray(round.returnQueue)) round.returnQueue = [];
}

function rebuildRoundLists(round) {
    round.correctWords = round.log.filter(e => e.result === 'correct').map(e => e.word);
    round.wrongWords = round.log.filter(e => e.result === 'wrong').map(e => e.word);
    round.skippedWords = round.log.filter(e => e.result === 'skip').map(e => e.word);
    // A word that is no longer correct can't count as remembered
    if (round.rememberedWords instanceof Set) {
        for (const w of [...round.rememberedWords]) {
            if (!round.correctWords.includes(w)) round.rememberedWords.delete(w);
        }
    }
}

/**
 * Record the current word with a result: 'correct' | 'wrong' | 'skip'
 */
function markWord(result) {
    const round = gameState.currentRound;
    if (!round || !round.currentWord) return false;
    ensureRoundLog(round);
    round.log.push({ word: round.currentWord, result });
    round.currentWord = null;
    rebuildRoundLists(round);
    saveGame();
    return true;
}

function markCorrect() { return markWord('correct'); }
function markWrong() { return markWord('wrong'); }
function skipWord() { return markWord('skip'); }

/**
 * Undo the last mark: that word goes back on screen, and the word that was
 * showing is kept aside to be shown next.
 * @returns {Object|null} the restored entry
 */
function undoLastMark() {
    const round = gameState.currentRound;
    if (!round) return null;
    ensureRoundLog(round);
    const last = round.log.pop();
    if (!last) return null;
    if (round.currentWord) round.returnQueue.push(round.currentWord);
    round.currentWord = last.word;
    rebuildRoundLists(round);
    saveGame();
    return last;
}

/**
 * Change the result of a word already played (used on the recall screen)
 */
function setWordResult(index, result) {
    const round = gameState.currentRound;
    if (!round) return;
    ensureRoundLog(round);
    if (!round.log[index]) return;
    round.log[index].result = result;
    rebuildRoundLists(round);
    saveGame();
}

/**
 * Calculate scores for current round
 */
function calculateRoundScores() {
    if (!gameState.currentRound) return;

    const round = gameState.currentRound;
    const correct = round.correctWords.length;
    const wrong = round.wrongWords.length;
    const difference = Math.abs(correct - wrong);

    // Calculate scores for each player based on role
    gameState.players.forEach(player => {
        const role = round.roles[player.id];
        let score = 0;

        // If no words were even attempted (e.g. skip turn), everyone gets 0
        if (correct + wrong === 0) {
            round.roundScores[player.id] = 0;
            return;
        }

        switch (role) {
            case 'dreamer':
                // Dreamer gets 1 point per CORRECT word remembered
                // +2 bonus if ALL correct words are remembered
                const rememberedCount = round.rememberedWords ? round.rememberedWords.size : 0;
                // Ensure we only count correct words that are actually in the remembered set
                // (Though UI should only allow selecting correct words)
                score = rememberedCount;

                if (correct > 0 && rememberedCount === correct) {
                    score += 2; // Bonus for recalling all correct words
                }
                break;
            case 'fairy':
                score = correct;
                break;
            case 'imp':
                score = wrong;
                break;
            case 'trickster':
                if (difference === 0) {
                    // a. if the cards in the two piles are exactly equal, they score 1 point for each card in any one of the piles plus 2 bonus
                    score = correct + 2;
                } else if (difference === 1) {
                    // b. if one pile contains exactly 1 more card than the other, they score 1 point for each card in the larger of the two piles.
                    score = Math.max(correct, wrong);
                } else {
                    // c. if one pile contains at least 2 more cards than the other, they score 1 point for each card in the smaller of the two piles.
                    score = Math.min(correct, wrong);
                }
                break;
        }

        round.roundScores[player.id] = score;
    });

    saveGame();
}

/**
 * Apply round scores to player totals
 */
function applyRoundScores() {
    if (!gameState.currentRound) return;

    const round = gameState.currentRound;

    gameState.players.forEach(player => {
        const score = round.roundScores[player.id] || 0;
        player.totalScore += score;
        player.roundScores.push({
            round: round.roundNumber,
            role: round.roles[player.id],
            score: score
        });
    });

    // Save round to history
    gameState.history.push({
        roundNumber: round.roundNumber,
        dreamerId: round.dreamerId,
        roles: { ...round.roles },
        scores: { ...round.roundScores },
        correctCount: round.correctWords.length,
        wrongCount: round.wrongWords.length
    });

    saveGame();
}

/**
 * Update a player's score for current round
 * @param {number} playerId
 * @param {number} score
 */
function updateRoundScore(playerId, score) {
    if (gameState.currentRound) {
        gameState.currentRound.roundScores[playerId] = score;
        saveGame();
    }
}

/**
 * Update a player's total score
 * @param {number} playerId
 * @param {number} score
 */
function updateTotalScore(playerId, score) {
    const player = gameState.players.find(p => p.id === playerId);
    if (player) {
        player.totalScore = score;
        saveGame();
    }
}

/**
 * Get the next dreamer index
 * @returns {number} -1 if game is over
 */
function getNextDreamerIndex() {
    if (gameState.currentRoundNumber >= gameState.totalRounds) {
        return -1; // Game over
    }
    // Apply queued player changes first so the index points at a real player
    processPendingPlayerChanges();
    return pickNextDreamerIndex();
}

/**
 * Pick the player who has dreamed the fewest times; on a tie, the next one
 * in seat order after the last dreamer. Keeps turns fair when players join or leave.
 * @returns {number}
 */
function pickNextDreamerIndex() {
    const players = gameState.players;
    if (players.length === 0) return 0;

    const lastDreamerId = gameState.history.length
        ? gameState.history[gameState.history.length - 1].dreamerId
        : null;
    const lastIdx = players.findIndex(p => p.id === lastDreamerId);
    const start = lastIdx === -1 ? 0 : lastIdx + 1;

    let best = -1;
    let bestCount = Infinity;
    for (let step = 0; step < players.length; step++) {
        const i = (start + step) % players.length;
        const count = getDreamCount(players[i].id);
        if (count < bestCount) {
            bestCount = count;
            best = i;
        }
    }
    return best;
}

/**
 * Check if game is over
 * @returns {boolean}
 */
function isGameOver() {
    return gameState.currentRoundNumber >= gameState.totalRounds;
}

/**
 * Get winner(s)
 * @returns {Object[]} Array of winning players (can be multiple if tie)
 */
function getWinners() {
    if (gameState.players.length === 0) return [];

    const maxScore = Math.max(...gameState.players.map(p => p.totalScore));
    return gameState.players.filter(p => p.totalScore === maxScore);
}

/**
 * Get players sorted by score
 * @returns {Object[]}
 */
function getPlayerRanking() {
    return [...gameState.players].sort((a, b) => b.totalScore - a.totalScore);
}

/**
 * Navigate to a screen
 * @param {string} screenName
 */
function navigateTo(screenName) {
    gameState.currentScreen = screenName;
    saveGame();
    renderCurrentScreen();
}

/**
 * Add player during an active game
 * @param {string} name
 */
function addPlayerMidGame(name) {
    gameState.pendingAdditions.push(name);
    saveGame();
}

/**
 * Remove player during an active game
 * @param {number} index
 * @returns {boolean} True if player was added to pending removals
 */
function removePlayerMidGame(index) {
    const player = gameState.players[index];
    if (!player) return false;

    // Check if player is already the current dreamer - maybe allow but with warning?
    // For now, just allow adding to pending removals.

    // Total active players - pending removals must be >= 4
    const activeCount = gameState.players.length;
    const pendingRemovalCount = gameState.pendingRemovals.length;

    if (activeCount - pendingRemovalCount <= 4) return false;

    if (!gameState.pendingRemovals.includes(player.id)) {
        gameState.pendingRemovals.push(player.id);
        saveGame();
    }
    return true;
}

// ---------- Ganadores (el historial compartido con la app: localStorage «ganadores_viaje») ----------
// Mismo formato que liga.js: { log: [{ t, game, who: [nombres], text }] }, lo más nuevo primero, máximo 300.
// Los «Jugador N» / «Player N» sin nombre no se apuntan, igual que en la app.
function leerGanadores() {
    try {
        const d = JSON.parse(localStorage.getItem('ganadores_viaje'));
        if (d && Array.isArray(d.log)) return d;
    } catch (e) { }
    return { log: [] };
}

// Victorias por persona en When I Dream, de más a menos
function cuentaGanadoresWid(log) {
    const c = {};
    (log || leerGanadores().log).filter(e => e.game === 'whenidream').forEach(e => e.who.forEach(w => { c[w] = (c[w] || 0) + 1; }));
    return Object.entries(c).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
}

// Se apunta una sola vez por partida (la pantalla final se vuelve a pintar al recargar o retomar)
function apuntarGanadores() {
    if (gameState.apuntado) return;
    gameState.apuntado = true;
    saveGame();
    const win = getWinners();
    const who = win.map(p => p.name).filter(n => n && !/^(Jugador|Player) \d+$/.test(n));
    if (!who.length) return;
    const d = leerGanadores();
    const pts = win[0].totalScore;
    d.log.unshift({ t: Date.now(), game: 'whenidream', who, text: `${who.length > 1 ? 'Empatan' : 'Gana'} con ${pts} punto${pts === 1 ? '' : 's'}` });
    d.log = d.log.slice(0, 300);
    try { localStorage.setItem('ganadores_viaje', JSON.stringify(d)); } catch (e) { }
}

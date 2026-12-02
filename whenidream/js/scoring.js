/**
 * When I Dream - Scoring Module
 * Now uses i18n for localized explanations
 */

/**
 * Get scoring explanation for a role
 * @param {string} role
 * @returns {string}
 */
function getScoringExplanation(role) {
    return t(`scoring.${role}.explanation`);
}

/**
 * Get detailed scoring breakdown for current round
 * @returns {Object}
 */
function getScoringBreakdown() {
    if (!gameState.currentRound) return null;

    const round = gameState.currentRound;
    const correct = round.correctWords.length;
    const wrong = round.wrongWords.length;
    const difference = Math.abs(correct - wrong);

    const breakdown = {
        correct: correct,
        wrong: wrong,
        difference: difference,
        balanced: difference <= 1,
        players: []
    };

    gameState.players.forEach(player => {
        const role = round.roles[player.id];
        const score = round.roundScores[player.id] || 0;

        let explanation = '';
        switch (role) {
            case 'dreamer':
                // Matches calculateRoundScores: remembered words + 2 if all were remembered
                const remembered = round.rememberedWords ? round.rememberedWords.size : 0;
                explanation = t('scoring.dreamer.breakdown', { count: remembered });
                if (correct > 0 && remembered === correct) {
                    explanation = t('scoring.dreamer.breakdownBonus', { count: remembered });
                }
                break;
            case 'fairy':
                explanation = t('scoring.fairy.breakdown', { count: correct });
                break;
            case 'imp':
                explanation = t('scoring.imp.breakdown', { count: wrong });
                break;
            case 'trickster':
                if (difference <= 1) {
                    explanation = t('scoring.trickster.breakdownBalanced', { count: correct + wrong });
                } else {
                    explanation = t('scoring.trickster.breakdownUnbalanced', { diff: difference });
                }
                break;
        }

        breakdown.players.push({
            id: player.id,
            name: player.name,
            color: player.color,
            role: role,
            roleName: t('roles.' + role),
            roleIcon: ROLE_NAMES[role].icon,
            score: score,
            explanation: explanation
        });
    });

    return breakdown;
}

/**
 * Get round summary statistics
 * @param {number} roundNumber
 * @returns {Object}
 */
function getRoundStats(roundNumber) {
    const historyEntry = gameState.history.find(h => h.roundNumber === roundNumber);
    if (!historyEntry) return null;

    return {
        roundNumber: historyEntry.roundNumber,
        dreamer: gameState.players.find(p => p.id === historyEntry.dreamerId)?.name,
        correctCount: historyEntry.correctCount,
        wrongCount: historyEntry.wrongCount,
        scores: historyEntry.scores
    };
}

/**
 * Get game statistics
 * @returns {Object}
 */
function getGameStats() {
    let totalCorrect = 0;
    let totalWrong = 0;

    gameState.history.forEach(h => {
        totalCorrect += h.correctCount;
        totalWrong += h.wrongCount;
    });

    return {
        totalRounds: gameState.history.length,
        totalWords: totalCorrect + totalWrong,
        totalCorrect: totalCorrect,
        totalWrong: totalWrong,
        accuracy: totalCorrect + totalWrong > 0
            ? Math.round((totalCorrect / (totalCorrect + totalWrong)) * 100)
            : 0
    };
}

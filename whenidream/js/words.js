/**
 * When I Dream - Word Database
 * Now uses i18n system for localized words
 */

/**
 * Get a random word that hasn't been used yet
 * @param {string[]} usedWords - Array of already used words
 * @returns {string} A random unused word
 */
function getRandomWord(usedWords = []) {
    const words = getLocalizedWords();
    let availableWords = words.filter(word => !usedWords.includes(word));

    if (availableWords.length === 0) {
        // If all words have been used, reset the global list and start over
        console.log('[Words] Database exhausted, resetting used words list.');
        gameState.usedWords = [];
        saveGame();
        availableWords = words;
    }

    // Pick a random word from what's available
    const randomIndex = Math.floor(Math.random() * availableWords.length);
    return availableWords[randomIndex] || 'sueño';
}

/**
 * Get the total number of words available
 * @returns {number} Total word count
 */
function getTotalWordCount() {
    const words = getLocalizedWords();
    return words.length;
}

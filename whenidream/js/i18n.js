/**
 * When I Dream - Internationalization (i18n) Module
 * Lightweight i18n system for Spanish and English support
 */

// Available languages
const AVAILABLE_LANGUAGES = ['es', 'en'];
const DEFAULT_LANGUAGE = 'es';
const STORAGE_KEY = 'whenIDreamLanguage';

// Current language data
let currentLanguage = DEFAULT_LANGUAGE;
let translations = {};
let fallbackTranslations = null;
let isLoaded = false;

/**
 * Initialize i18n system
 * Loads saved language preference or detects browser language
 */
async function initI18n() {
    // Try to get saved language preference
    let savedLang = localStorage.getItem(STORAGE_KEY);

    // If no saved preference, detect browser language
    if (!savedLang) {
        const browserLang = navigator.language?.split('-')[0] || 'es';
        savedLang = AVAILABLE_LANGUAGES.includes(browserLang) ? browserLang : DEFAULT_LANGUAGE;
    }

    await loadLanguage(savedLang);
    return currentLanguage;
}

/**
 * Load a language file
 * @param {string} lang - Language code (es, en)
 */
async function loadLanguage(lang) {
    if (!AVAILABLE_LANGUAGES.includes(lang)) {
        console.warn(`[i18n] Language "${lang}" not available, falling back to ${DEFAULT_LANGUAGE}`);
        lang = DEFAULT_LANGUAGE;
    }

    try {
        // Versioned URL so phones don't keep an old cached copy of the texts
        const response = await fetch(`locales/${lang}.json?v=2.4`);
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        translations = await response.json();
        if (lang === DEFAULT_LANGUAGE) {
            fallbackTranslations = translations;
        } else if (!fallbackTranslations) {
            try {
                const fb = await fetch(`locales/${DEFAULT_LANGUAGE}.json?v=2.4`);
                if (fb.ok) fallbackTranslations = await fb.json();
            } catch (e) { /* fallback is optional */ }
        }
        currentLanguage = lang;
        isLoaded = true;

        // Save preference
        localStorage.setItem(STORAGE_KEY, lang);

        // Update document language attribute
        document.documentElement.lang = lang;

        console.log(`[i18n] Loaded language: ${lang} (${translations.meta?.name || lang})`);
    } catch (error) {
        console.error(`[i18n] Failed to load language "${lang}":`, error);

        // If not default language, try loading default
        if (lang !== DEFAULT_LANGUAGE) {
            console.log(`[i18n] Falling back to ${DEFAULT_LANGUAGE}`);
            await loadLanguage(DEFAULT_LANGUAGE);
        }
    }
}

/**
 * Get translation for a key
 * Supports nested keys with dot notation: "buttons.newGame"
 * Supports placeholder replacement: {count}, {name}, etc.
 * @param {string} key - Translation key
 * @param {Object} params - Optional parameters for placeholder replacement
 * @returns {string} Translated string or key if not found
 */
function t(key, params = {}) {
    if (!isLoaded) {
        console.warn(`[i18n] Translations not loaded yet, returning key: ${key}`);
        return key;
    }

    // Navigate nested keys; if missing in the current language, fall back to Spanish
    const lookup = (source) => key.split('.').reduce(
        (v, k) => (v && typeof v === 'object' && k in v) ? v[k] : undefined, source);

    let value = lookup(translations);
    if (typeof value !== 'string') {
        console.warn(`[i18n] Missing translation key: "${key}" in language "${currentLanguage}"`);
        value = lookup(fallbackTranslations);
    }

    // Never show the raw key to players
    if (typeof value !== 'string') {
        return '';
    }

    // Replace placeholders {param}
    return value.replace(/\{(\w+)\}/g, (match, param) => {
        return params.hasOwnProperty(param) ? params[param] : match;
    });
}

/**
 * Get current language code
 * @returns {string}
 */
function getCurrentLanguage() {
    return currentLanguage;
}

/**
 * Get all available languages with metadata
 * @returns {Array<{code: string, name: string, flag: string}>}
 */
function getAvailableLanguages() {
    return AVAILABLE_LANGUAGES.map(code => ({
        code,
        name: code === 'es' ? 'Español' : 'English',
        flag: code === 'es' ? 'ES' : 'GB'
    }));
}

/**
 * Change language and refresh UI
 * @param {string} lang - Language code
 */
async function setLanguage(lang) {
    if (lang === currentLanguage) return;

    await loadLanguage(lang);

    // Re-render current screen if renderCurrentScreen exists
    if (typeof renderCurrentScreen === 'function') {
        renderCurrentScreen();
    }
}

/**
 * Get localized role name
 * @param {string} role - Role key (dreamer, fairy, imp, trickster)
 * @returns {string}
 */
function getLocalizedRoleName(role) {
    return t(`roles.${role}`) || role;
}

/**
 * Get localized words array for the game
 * @returns {string[]}
 */
function getLocalizedWords() {
    if (!isLoaded || !translations.words) {
        console.warn('[i18n] Words not loaded, returning empty array');
        return [];
    }
    return translations.words;
}

/**
 * Get localized tips for all roles
 * @returns {Object}
 */
function getLocalizedTips() {
    if (!isLoaded || !translations.tips) {
        return {};
    }
    return translations.tips;
}

/**
 * Get localized rules content
 * @returns {Object}
 */
function getLocalizedRules() {
    if (!isLoaded || !translations.rules) {
        return {};
    }
    return translations.rules;
}

/**
 * Render language selector HTML
 * @param {boolean} isInline - Whether to render without fixed positioning
 * @returns {string} HTML for language selector dropdown
 */
function renderLanguageSelector(isInline = false) {
    const langs = getAvailableLanguages();

    return `
        <div class="${isInline ? 'language-selector-inline' : 'language-selector-improved'}">
            ${langs.map(l => `
                <button class="lang-flag-btn ${l.code === currentLanguage ? 'active' : ''}" 
                        onclick="changeLanguage('${l.code}', event)"
                        title="${l.name}">
                    <img src="https://flagcdn.com/w40/${l.code === 'es' ? 'es' : 'gb'}.png" 
                         alt="${l.name}" 
                         class="flag-icon"
                         loading="lazy">
                </button>
            `).join('')}
        </div>
    `;
}

/**
 * Toggle language dropdown visibility
 */
function toggleLanguageDropdown(event) {
    event.stopPropagation();
    const dropdown = document.getElementById('langDropdown');
    if (dropdown) {
        dropdown.classList.toggle('hidden');

        // Close on click outside
        if (!dropdown.classList.contains('hidden')) {
            setTimeout(() => {
                document.addEventListener('click', closeLanguageDropdown, { once: true });
            }, 0);
        }
    }
}

function closeLanguageDropdown() {
    const dropdown = document.getElementById('langDropdown');
    if (dropdown) {
        dropdown.classList.add('hidden');
    }
}

/**
 * Change language from UI
 * @param {string} lang - Language code
 * @param {Event} event - Click event
 */
async function changeLanguage(lang, event) {
    if (event) {
        event.stopPropagation();
    }
    closeLanguageDropdown();
    await setLanguage(lang);
}

/**
 * Verification: Check for missing keys between languages
 * Run in console: verifyI18n()
 */
async function verifyI18n() {
    console.log('[i18n] Starting verification...');

    const results = { es: {}, en: {} };

    for (const lang of AVAILABLE_LANGUAGES) {
        try {
            const response = await fetch(`locales/${lang}.json`);
            results[lang] = await response.json();
        } catch (e) {
            console.error(`[i18n] Could not load ${lang}.json`);
            return;
        }
    }

    // Get all keys from both languages
    const getKeys = (obj, prefix = '') => {
        let keys = [];
        for (const key in obj) {
            const fullKey = prefix ? `${prefix}.${key}` : key;
            if (typeof obj[key] === 'object' && !Array.isArray(obj[key])) {
                keys = keys.concat(getKeys(obj[key], fullKey));
            } else {
                keys.push(fullKey);
            }
        }
        return keys;
    };

    const esKeys = new Set(getKeys(results.es));
    const enKeys = new Set(getKeys(results.en));

    // Find missing keys
    const missingInEn = [...esKeys].filter(k => !enKeys.has(k));
    const missingInEs = [...enKeys].filter(k => !esKeys.has(k));

    if (missingInEn.length > 0) {
        console.warn('[i18n] Keys missing in EN:', missingInEn);
    }
    if (missingInEs.length > 0) {
        console.warn('[i18n] Keys missing in ES:', missingInEs);
    }

    if (missingInEn.length === 0 && missingInEs.length === 0) {
        console.log('[i18n] ✅ All keys are present in both languages!');
    }

    console.log(`[i18n] ES keys: ${esKeys.size}, EN keys: ${enKeys.size}`);
}

// Make verification function globally available
window.verifyI18n = verifyI18n;

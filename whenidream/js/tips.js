/**
 * When I Dream - Tips & Tricks Content
 * Now uses i18n for localized content
 */

/**
 * Render tips modal content
 * Use the new showModal function (defined in screens.js override)
 */
function showTipsModal(filter) {
    const tips = getLocalizedTips();

    let html = '<div class="tips-grid" style="display: grid; gap: 1rem;">';
    for (const [key, data] of Object.entries(tips)) {
        // Handle filters
        if (filter === 'dreamer' && key !== 'dreamer') continue;
        if (filter === 'spirits' && key === 'dreamer') continue;

        html += `
            <div class="card mb-sm" style="background:#f7fafc; padding: 1rem;">
                <h4 class="mb-sm" style="display:flex; align-items:center; gap:0.5rem;">
                    <span style="font-size:1.5rem;">${data.icon}</span> 
                    ${data.title}
                </h4>
                <ul class="text-left text-sm" style="padding-left: 1.5rem; color: var(--text-secondary);">
                    ${data.tips.map(tip => `<li style="margin-bottom: 0.3rem;">${tip}</li>`).join('')}
                </ul>
            </div>
        `;
    }
    html += '</div>';

    // Call the global showModal (which handles the new design)
    if (typeof showModal === 'function') {
        showModal(t('modals.tips.title'), html, { footer: true, className: 'modal-tips' });
    } else {
        console.error('showModal not defined');
    }
}

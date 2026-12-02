// Rune-specific composition using shared website controls and materials.
function decorateRuneControls() {
    const root = document.getElementById('tab-rune'), G = window.GMSMGlass;
    if (!root || !G) return;
    G.decorateChoices(root);
    root.querySelectorAll('.rune-category-panel,.authentic-world-panel').forEach(node => node.classList.add('site-panel-enter'));
    root.querySelectorAll('.rune-category-btn,.rune-calc-card,.authentic-region-tab,.rune-grand-total').forEach(surface => {
        G.decorate(surface);
        G.setCardRole(surface, surface.matches('.authentic-rune-card-locked') ? 'static' :
            surface.matches('.rune-category-btn') ? 'choice' : surface.matches('.rune-calc-card') ? 'group' : 'info');
    });
    root.querySelectorAll('.rune-grand-total').forEach(node => node.classList.add('site-summary-card'));
    root.querySelectorAll('.rune-grand-item:not(.rune-grand-symbols-panel),.rune-grand-symbol-entry').forEach(node => node.classList.add('site-stat-content'));
    root.querySelectorAll('.rune-grand-item strong').forEach(node => node.classList.add('site-stat-value'));
    root.querySelectorAll('.rune-grand-symbol-list').forEach(node => node.classList.add('site-stat-grid'));
    root.querySelectorAll('.site-card').forEach(surface => {
        if (surface.querySelector('.site-card:not(.site-select-shell)')) surface.classList.add('calculator-section');
    });
    root.querySelectorAll('.rune-calc-card').forEach(node => node.classList.add('site-focus-card'));
    root.querySelectorAll('input,select').forEach(field => {
        field.classList.add('site-field');
        const shell = field.closest('.site-select-shell,.rune-progress-input');
        field.classList.toggle('site-field-inner', Boolean(shell));
        if (shell) shell.classList.add('site-field-shell');
        if (shell?.matches('.rune-progress-input')) {
            shell.classList.add('site-value-control');
            G.decorate(shell);
        }
    });
    root.querySelectorAll('select').forEach(field => {
        G.decorateSelect(field, { fitContent: true })?.classList.add('site-select-centered');
    });
    root.querySelectorAll('.btn-clear').forEach(button => G.decorateAction(button, { kind: 'danger' }));
    G.bindWebsiteInteractions(root, { groups: '.rune-calc-card:not(.authentic-rune-card-locked)' });
}

// Website theme only. Simulator scenes and game state remain tool-owned.
(() => {
    'use strict';
    if (window.GMSMTheme) return;
    const key = 'msm-theme';
    const root = document.documentElement;
    const boundButtons = new WeakSet();

    function apply(theme, save = false) {
        const dark = theme === 'dark';
        if (dark) root.setAttribute('data-theme', 'dark');
        else root.removeAttribute('data-theme');
        const button = document.getElementById('theme-toggle');
        if (button) {
            button.setAttribute('aria-pressed', String(dark));
            button.setAttribute('aria-label', dark ? '切換至日間模式' : '切換至夜間模式');
            button.title = dark ? '切換至日間模式' : '切換至夜間模式';
        }
        if (save) {
            try { localStorage.setItem(key, dark ? 'dark' : 'light'); } catch (_) {}
        }
    }

    function toggle() {
        apply(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    }

    function restore() {
        let theme = root.getAttribute('data-theme');
        try { theme = localStorage.getItem(key); } catch (_) {}
        apply(theme);
    }

    function init() {
        restore();
        const button = document.getElementById('theme-toggle');
        if (button && !boundButtons.has(button)) {
            boundButtons.add(button);
            button.addEventListener('click', toggle);
        }
    }

    window.GMSMTheme = Object.freeze({ apply, toggle, init });
    // Run in <head> before styles paint; bind the button after the DOM exists.
    restore();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
    else init();
    window.addEventListener('storage', event => {
        if (event.key === key || event.key === null) restore();
    });
    window.addEventListener('pageshow', restore);
})();

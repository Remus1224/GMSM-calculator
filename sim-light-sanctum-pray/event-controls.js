(() => {
    'use strict';
    const frame = document.getElementById('simulator-frame');
    const toggle = document.getElementById('pray-event-enabled');
    const info = document.getElementById('pray-event-info');
    const channel = 'gmsm-light-sanctum-pray';
    const send = payload => frame.contentWindow?.postMessage({ channel, ...payload }, '*');
    const sync = () => send({ type: 'set-event', enabled: toggle.checked });
    toggle.addEventListener('change', () => {
        info.disabled = !toggle.checked;
        sync();
    });
    info.addEventListener('click', () => {
        if (toggle.checked) send({ type: 'toggle-event-notice' });
    });
    window.addEventListener('message', event => {
        if (event.source !== frame.contentWindow || event.data?.channel !== channel) return;
        if (event.data.type === 'ready') sync();
    });
    // The page and runtime can finish loading in either order.
    frame.addEventListener('load', sync);
    sync();
    const G = window.GMSMGlass;
    if (G) {
        G.decorateControls(toggle.closest('.setting-row'));
        G.decorateAction(info, { kind: 'secondary' });
        G.bindWebsiteInteractions(info.closest('.settings-panel'));
    }
})();

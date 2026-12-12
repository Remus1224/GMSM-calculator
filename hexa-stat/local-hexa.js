(() => {
  const byId = id => document.getElementById(id);
  const scene = byId('local-hexa-scene');
  const eventToggle = byId('v-event-enabled');
  const skipReset = byId('v-skip-reset');
  const skipEnhance = byId('v-skip-enhance');
  const mute = byId('btn-mute-v');
  const volume = byId('local-hexa-volume');
  const volumeValue = byId('local-hexa-volume-value');
  let noticeVisible = false;
  const eventInfo = byId('v-event-info');
  const clear = byId('local-hexa-clear-stats');
  const settings = document.querySelector('.settings-panel');
  const expectedOrigin = location.protocol === 'file:' ? 'null' : location.origin;
  function send(action, data = {}) {
    scene.contentWindow.postMessage({ system: 'local-hexa-controls', action, ...data },
      expectedOrigin === 'null' ? '*' : expectedOrigin);
  }
  const root = document.querySelector('main');
  window.GMSMToolShell?.mount(root, {
    id: 'hexa-visual',
    title: 'HEXA 屬性模擬器',
    operation: '手機直向僅部分顯示，建議旋轉為橫向以獲得最佳操作體驗',
  });
  const notice = root.querySelector(':scope > .site-tool-notices');
  if (notice) {
    const firstPhrase = notice.querySelector('.site-note-phrase');
    const emphasis = document.createElement('span');
    emphasis.className = 'local-hexa-notice-emphasis';
    emphasis.textContent = '僅部分顯示';
    const text = firstPhrase.firstChild;
    const start = text.data.indexOf(emphasis.textContent);
    if (start >= 0) {
      const match = text.splitText(start);
      match.splitText(emphasis.textContent.length);
      match.replaceWith(emphasis);
    }
    document.querySelector('.local-hexa-stage-tools').prepend(notice);
  }

  const stage = scene.parentElement;
  const enterFullscreen = byId('local-hexa-fullscreen');
  const exitFullscreen = byId('local-hexa-exit-fullscreen');
  const portrait = matchMedia('(max-width: 600px) and (orientation: portrait)');
  const phoneLandscape = matchMedia('(orientation: landscape) and (max-width: 1100px) and (max-height: 540px)');
  const fullWidth = 1282, fullHeight = 721;
  const compactWidth = 735, compactHeight = 633;
  let wasFullscreen = false;
  function isFullscreen() {
    return document.fullscreenElement === stage || stage.classList.contains('hexa-fullscreen-fallback');
  }
  function fit() {
    const full = isFullscreen();
    const compact = portrait.matches;
    const width = compact ? compactWidth : fullWidth;
    const height = compact ? compactHeight : fullHeight;
    const landscapeHeight = window.visualViewport?.height ?? innerHeight;
    stage.style.maxWidth = !full && phoneLandscape.matches
      ? Math.max(1, landscapeHeight - 16) * fullWidth / fullHeight + 'px'
      : '';
    const widthScale = stage.clientWidth / width;
    const scale = full ? Math.min(widthScale, stage.clientHeight / height) : widthScale;
    scene.width = width;
    scene.height = height;
    scene.style.width = width + 'px';
    scene.style.height = height + 'px';
    scene.style.transform = (full ? 'translate(-50%, -50%) ' : '') + 'scale(' + scale + ')';
    scene.style.transformOrigin = full ? 'center' : '';
  }
  function updateFullscreen() {
    const full = isFullscreen();
    document.documentElement.classList.toggle('hexa-fullscreen-active', full);
    exitFullscreen.hidden = !full;
    fit();
    if (full !== wasFullscreen) {
      wasFullscreen = full;
      (full ? exitFullscreen : enterFullscreen).focus({ preventScroll: true });
    }
  }
  enterFullscreen.addEventListener('click', async () => {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (ios || !stage.requestFullscreen) {
      stage.classList.add('hexa-fullscreen-fallback');
      updateFullscreen();
      return;
    }
    try {
      await stage.requestFullscreen();
    } catch {
      stage.classList.add('hexa-fullscreen-fallback');
    }
    updateFullscreen();
  });
  exitFullscreen.addEventListener('click', async () => {
    if (document.fullscreenElement === stage) await document.exitFullscreen();
    stage.classList.remove('hexa-fullscreen-fallback');
    updateFullscreen();
  });
  document.addEventListener('fullscreenchange', updateFullscreen);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && stage.classList.contains('hexa-fullscreen-fallback')) exitFullscreen.click();
  });
  function syncLayout() {
    stage.classList.toggle('hexa-stage-portrait', portrait.matches);
    send('layout', { compact: portrait.matches });
    fit();
  }
  portrait.addEventListener('change', syncLayout);
  phoneLandscape.addEventListener('change', fit);
  window.visualViewport?.addEventListener('resize', fit);
  new ResizeObserver(fit).observe(stage);
  syncLayout();

  function showNotice(visible) {
    eventInfo.disabled = !eventToggle.checked;
    noticeVisible = eventToggle.checked && visible;
    send('notice', { visible: noticeVisible });
    eventInfo.setAttribute('aria-expanded', String(noticeVisible));
  }
  function sendSettings() {
    send('settings', { muted: mute.getAttribute('aria-pressed') === 'true', eventEnabled: eventToggle.checked, volume: volume.valueAsNumber / 100, skipReset: skipReset.checked, skipEnhance: skipEnhance.checked });
  }
  addEventListener('message', event => {
    if (event.source !== scene.contentWindow || event.origin !== expectedOrigin ||
        event.data?.system !== 'local-hexa-scene') return;
    if (typeof event.data.layoutReady === 'boolean') {
      if (event.data.layoutReady === portrait.matches) stage.setAttribute('aria-busy', 'false');
      return;
    }
    if (event.data.noticeClosed === true) {
      noticeVisible = false;
      eventInfo.setAttribute('aria-expanded', 'false');
      return;
    }
    const { resetCount, spent } = event.data;
    if (!Number.isInteger(resetCount)) return;
    byId('v-reset-count').value = resetCount.toLocaleString('zh-TW');
    if (Number.isInteger(spent)) byId('v-spent-count').value = spent.toLocaleString('zh-TW');
  });
  volume.addEventListener('input', () => {
    volumeValue.textContent = volume.value + '%';
    sendSettings();
  });
  scene.addEventListener('load', () => { syncLayout(); sendSettings(); showNotice(noticeVisible); });
  sendSettings();
  eventToggle.addEventListener('change', () => { showNotice(eventToggle.checked); sendSettings(); });
  skipReset.addEventListener('change', sendSettings);
  skipEnhance.addEventListener('change', sendSettings);
  eventInfo.addEventListener('click', () => showNotice(!noticeVisible));
  mute.addEventListener('click', () => {
    const muted = mute.getAttribute('aria-pressed') !== 'true';
    mute.setAttribute('aria-pressed', String(muted));
    mute.classList.toggle('muted', muted);
    const caption = mute.querySelector('.liquid-surface-content') || mute;
    caption.textContent = muted ? '🔇 音效：關閉' : '🔊 音效：開啟';
    sendSettings();
  });
  clear.addEventListener('click', () => send('clearStats'));
  const glass = window.GMSMGlass;
  if (glass) {
    glass.decorate(settings);
    glass.decorate(byId('v-reset-stats'));
    glass.setCardRole(settings, 'input');
    glass.decorateControls(settings);
    glass.decorateSound(mute);
    glass.decorateAction(eventInfo, { kind: 'secondary' });
    glass.decorateAction(clear, { kind: 'danger' });
    glass.bindWebsiteInteractions(settings);
  }
  window.GMSMAnalytics?.viewMain('hexa-visual');
})();

(() => {
  const skins = {
    large: { normal: ['com_btn_1', 10, 12, 14], disabled: ['com_btn_3', 10, 14, 14] },
    title: { normal: ['com_title_bar', 2, 2, 6] },
    rail: { normal: ['com_tap_n', 2, 2, 2] },
    selectedTab: { normal: ['com_tab_s', 2, 2, 2] },
    popupTitle: { normal: ['com_pop_bg01', 12, 12, 8] },
    popupBody: { normal: ['com_pop_bg02', 2, 14, 14] },
    popupRow: { normal: ['com_white_r8', 10, 10, 10] },
    popupCancel: { normal: ['com_btn_2', 10, 12, 14] },
    popupConfirm: { normal: ['com_btn_1', 10, 12, 14], disabled: ['com_btn_3', 10, 14, 14] },
    changePicker: { normal: ['com_list_PulDown', 10, 10, 12] },
    card: { normal: ['StatlisgBox', 0, 15, 0] },
    gauge: { normal: ['BG_Gage', 0, 10, 0], destinationSide: 10 },
    small: { normal: ['com_btn_s_1', 12, 12, 14], disabled: ['com_btn_s_3', 12, 12, 14] },
  };
  const images = new Map();
  const density = 2;

  function loadSprite(name) {
    if (!images.has(name)) {
      const image = new Image();
      const loaded = new Promise((resolve, reject) => {
        image.addEventListener('load', () => resolve(image), { once: true });
        image.addEventListener('error', reject, { once: true });
      });
      image.src = 'source-sprites/' + name + '.png';
      images.set(name, loaded);
    }
    return images.get(name);
  }

  function paintSprite(canvas, image, width, height, top, side, bottom, border) {
    canvas.width = width * density;
    canvas.height = height * density;
    const context = canvas.getContext('2d');
    if (!context) return false;

    const sx = [0, side, image.naturalWidth - side, image.naturalWidth];
    const sy = [0, top, image.naturalHeight - bottom, image.naturalHeight];
    const dx = [0, border.left * density, (width - border.right) * density, canvas.width];
    const dy = [0, border.top * density, (height - border.bottom) * density, canvas.height];

    for (let row = 0; row < 3; row++) {
      for (let column = 0; column < 3; column++) {
        if (sx[column + 1] <= sx[column] || sy[row + 1] <= sy[row] ||
            dx[column + 1] <= dx[column] || dy[row + 1] <= dy[row]) continue;
        context.drawImage(
          image, sx[column], sy[row], sx[column + 1] - sx[column], sy[row + 1] - sy[row],
          dx[column], dy[row], dx[column + 1] - dx[column], dy[row + 1] - dy[row],
        );
      }
    }
    return true;
  }

  function attachSkin(control, skin, observeState = false) {
    const canvas = document.createElement('canvas');
    canvas.className = 'button-skin';
    canvas.setAttribute('aria-hidden', 'true');
    control.append(canvas);
    let revision = 0;

    async function update() {
      const request = ++revision;
      const [name, top, side, bottom] = skin[control.disabled ? 'disabled' : 'normal'];
      try {
        const image = await loadSprite(name);
        if (request !== revision) return;
        const width = control.offsetWidth;
        const height = control.offsetHeight;
        const style = getComputedStyle(control);
        const border = {
          left: Math.round(parseFloat(style.borderLeftWidth)),
          right: Math.round(parseFloat(style.borderRightWidth)),
          top: Math.round(parseFloat(style.borderTopWidth)),
          bottom: Math.round(parseFloat(style.borderBottomWidth)),
        };
        if (width <= border.left + border.right || height <= border.top + border.bottom) return;
        // The gauge's grid starts inside the visible frame. Its source end caps
        // retain their full width independently of that two-pixel layout inset.
        const sliceBorder = skin.destinationSide === undefined ? border :
          { ...border, left: skin.destinationSide, right: skin.destinationSide };
        if (!paintSprite(canvas, image, width, height, top, side, bottom, sliceBorder)) return;
        canvas.style.left = '-' + style.borderLeftWidth;
        canvas.style.top = '-' + style.borderTopWidth;
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        control.classList.add('composited-skin');
      } catch {
        if (request === revision) control.classList.remove('composited-skin');
      }
    }

    updates.set(control, update);
    observer.observe(control);
    if (observeState) {
      new MutationObserver(update).observe(control, { attributes: true, attributeFilter: ['disabled'] });
    }
    update();
  }

  const updates = new WeakMap();
  const observer = new ResizeObserver(entries => {
    for (const { target } of entries) updates.get(target)?.();
  });

  for (const control of document.querySelectorAll('.atlas-action, #reset, .skill-footer')) {
    attachSkin(control, control.classList.contains('atlas-action') ? skins.large : skins.small, true);
  }

  for (const [selector, skin] of [
    ['.page-head', skins.title],
    ['.hexa-tabs', skins.rail],
    ['.tab-stat', skins.selectedTab],
    ['.confirm-title', skins.popupTitle],
    ['.confirm-body', skins.popupBody],
    ['.confirm-cancel', skins.popupCancel],
    ['.confirm-apply', skins.popupConfirm],
    ['.confirm-cost', skins.popupRow],
  ]) {
    for (const element of document.querySelectorAll(selector)) {
      attachSkin(element, skin, element instanceof HTMLButtonElement);
    }
  }

  const rows = document.querySelector('#rows');
  const rates = document.querySelector('#rates');
  const comparison = document.querySelector('#change-comparison');
  const resetRates = document.querySelector('#reset-rates');
  const changeOptions = document.querySelector('#change-options');
  const renderedSurfaces = new Set();
  function attachStatSkins() {
    for (const target of renderedSurfaces) {
      if (rows.contains(target) || rates.contains(target) || resetRates.contains(target) || changeOptions.contains(target) || comparison.contains(target)) continue;
      observer.unobserve(target);
      renderedSurfaces.delete(target);
    }
    for (const target of document.querySelectorAll('#rows .row, #rows .bar, #rates .confirm-rate, #reset-rates .confirm-rate, #change-options .change-picker, #change-options .change-list, #change-comparison .change-compare-box')) {
      if (renderedSurfaces.has(target)) continue;
      renderedSurfaces.add(target);
      const skin = target.matches('.row') ? skins.card : target.matches('.bar') ? skins.gauge :
        target.matches('.change-picker, .change-list') ? skins.changePicker : skins.popupRow;
      attachSkin(target, skin);
    }
  }

  const statObserver = new MutationObserver(attachStatSkins);
  statObserver.observe(rows, { childList: true });
  statObserver.observe(rates, { childList: true });
  statObserver.observe(resetRates, { childList: true });
  statObserver.observe(changeOptions, { childList: true });
  statObserver.observe(comparison, { childList: true });
  attachStatSkins();
})();

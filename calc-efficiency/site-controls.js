if (document.documentElement.classList.contains('gmsm-site-preview')) {
  const root = document.getElementById('gmsm-efficiency-calculator');
  const gainDisclosure = root.querySelector('#gearSearchDisclosure');
  const mobileGainLayout = matchMedia('(max-width: 680px)');
  const desktopCompareLayout = matchMedia('(min-width: 921px)');
  function syncGainDisclosure() {
    gainDisclosure.open = !mobileGainLayout.matches && !desktopCompareLayout.matches;
  }
  mobileGainLayout.addEventListener('change', syncGainDisclosure);
  desktopCompareLayout.addEventListener('change', syncGainDisclosure);
  syncGainDisclosure();
  const equipmentTitle = root.querySelector('#equipmentCompareTitle');
  function syncDesktopCompareControls() {
    equipmentTitle.textContent = desktopCompareLayout.matches ? '裝備比較' : '目前裝備 A → 新裝備 B';
  }
  desktopCompareLayout.addEventListener('change', syncDesktopCompareControls);
  syncDesktopCompareControls();
  const glass = window.GMSMGlass;
  const guide = root.querySelector("#gmsmGuide");
  glass.decorateAll(guide.querySelectorAll(":scope > header, :scope > section"), "static");
  glass.decorateAll(guide.querySelectorAll("article.site-summary-card"), "info");
  glass.decorateAction(guide.querySelector("[data-gmsm-action=guide-start]"));
  const setupPanels = '#gmsmDirectCompareIntro, .upload-card, .player-storage-bar';
  for (const panel of root.querySelectorAll(setupPanels)) {
    glass.decorate(panel);
    glass.setCardRole(panel, 'input');
  }
  const result = root.querySelector('#resultSection');
  glass.decorate(result);
  glass.setCardRole(result, 'input');
  const comparisonPanels = '#calcSection, #equipmentStableCard, #quickEfficiencySection, #equipmentCompareSection, .gmsm-equipment-card, .gmsm-boss-setting-card, .gmsm-advanced-comparison-card, .gmsm-boss-cap';
  for (const panel of root.querySelectorAll(comparisonPanels)) {
    glass.decorate(panel);
    glass.setCardRole(panel, 'input');
  }
  const splitCards=matchMedia('(max-width:760px)');
  function syncUpgradeCards(){
    for(const article of root.querySelectorAll('.gmsm-advanced-direct-card')){
      if(splitCards.matches && !article.parentElement.classList.contains('liquid-surface-content')){
        const wrapper=document.createElement('div');
        wrapper.className='mobile-upgrade-card';
        article.before(wrapper);
        glass.decorate(wrapper);
        glass.setCardRole(wrapper,'input');
        wrapper.querySelector('.liquid-surface-content').append(article);
      }else if(!splitCards.matches){
        article.closest('.mobile-upgrade-card')?.replaceWith(article);
      }
    }
  }
  splitCards.addEventListener('change',syncUpgradeCards);
  syncUpgradeCards();
  const equipmentResult = root.querySelector('#equipmentCompareResult');
  glass.decorate(equipmentResult);
  glass.setCardRole(equipmentResult, 'info');
  const dropZone = root.querySelector('#dropZone');
  glass.decorate(dropZone);
  glass.setCardRole(dropZone, 'input');
  glass.setInteraction(dropZone, 'field');
  for (const trigger of root.querySelectorAll('#gmsmBossPicker > summary, #equipmentBoss > summary')) glass.setInteraction(trigger, 'field');
  for (const preview of root.querySelectorAll('#imageArea .preview-box')) {
    glass.decorate(preview);
    glass.setCardRole(preview, 'info');
    preview.querySelector('.liquid-surface-content').classList.add('site-table-frame-content');
  }
  for (const summary of root.querySelectorAll('.gmsm-advanced-summary, #gmsmBossCapResults .site-summary-card, .gmsm-equipment-metric')) {
    glass.decorate(summary);
    glass.setCardRole(summary, 'info');
  }
  glass.decorateAll(guide.querySelectorAll(".manual-demo-tile, .manual-demo-shell"), "input");
  for (const button of guide.querySelectorAll(".manual-demo-button")) glass.decorateAction(button);
  glass.decorateAll(guide.querySelectorAll(".manual-cap-results .site-summary-card"), "info");
  glass.decorateControls(guide);
  const manualTabs = guide.querySelector('.manual-task-list');
  if (manualTabs) {
    manualTabs.addEventListener('click', event => {
      const selected = event.target.closest('[role="tab"]');
      if (!selected || !manualTabs.contains(selected)) return;
      for (const tab of manualTabs.querySelectorAll('[role="tab"]')) {
        tab.setAttribute('aria-selected', String(tab === selected));
      }
    });
    window.GMSMViewSwitch.mount(manualTabs);
  }
  const workflow = root.querySelector('.gmsm-workflow');
  workflow.setAttribute('role', 'tablist');
  const workflowTabs = [...workflow.querySelectorAll('[data-gmsm-view]')];
  function syncWorkflowTabs() {
    for (const tab of workflowTabs) {
      tab.setAttribute('aria-selected', String(tab.getAttribute('aria-current') === 'page'));
    }
  }
  for (const tab of workflowTabs) tab.setAttribute('role', 'tab');
  syncWorkflowTabs();
  window.GMSMViewSwitch.mount(workflow, { tabSelector: '[data-gmsm-view]' });
  const workflowObserver = new MutationObserver(syncWorkflowTabs);
  workflowObserver.observe(workflow, { attributeFilter: ['aria-current'], subtree: true });
  const setupActions = '#recognizeBtn, #gmsmManualToolbarBtn, #clearCharacterImageBtn, #clearBtn, [data-reset-character]';
  const resultActions = '#resultSection .ux-character-ready-actions button, #resultSection .ux-character-stat-heading button, #characterOcrFillMissing';
  const comparisonActions = '#quickEfficiencyFillMissing, .gmsm-quick-custom-toggle, .gmsm-quick-formula-toggle, .gmsm-quick-ied-toggle, #addEquipmentARow, #addEquipmentBRow, .gmsm-equipment-remove';
  const glassActions = `${setupActions}, ${resultActions}, ${comparisonActions}`;
  const selects = '#attackTypeSelect, .player-storage-bar select, #skillMultiplierSkill, #skillMultiplierLevel, #equipmentCompareSection select';
  const fields = [
    '#quickEfficiencySection input[type="number"]', '#equipmentCompareSection input[type="number"]', '#equipmentStableCard input[type="number"]',
    '#equipmentSkillIed', '#gmsmBossCapSkillIed',
    '#gmsmAdvancedDirect input[type="number"]', '#gmsmAdvancedMaxDamageDelta', '#fieldsGrid input[type="number"]'
  ].join(', ');
  const buttons = [
    '[data-reset-character]', '.upload-card .toolbar button', '.ux-character-ready-actions button', '.ux-character-stat-heading button',
    '#characterOcrFillMissing', '#quickEfficiencyFillMissing',
    '#equipmentCompareSection button:not(.gmsm-boss-tier,[role=option])', '.gmsm-quick-custom-toggle', '.gmsm-quick-formula-toggle', '.gmsm-quick-ied-toggle', '.player-storage-bar button:not([role=option])'
  ].join(', ');
  const decorate = node => {
    if (!(node instanceof Element)) return;
    if (node.matches('.player-storage-bar')) {
      glass.decorate(node);
      glass.setCardRole(node, 'input');
    }
    const controls = [node, ...node.querySelectorAll(`${selects}, ${fields}, ${buttons}`)];
    for (const control of controls) {
      if (control.matches(selects)) {
        if(control.matches('.gmsm-equipment-field,#attackTypeSelect,.player-storage-bar select')){
          window.GMSMMenuPickerV01.enhance(control,control.getAttribute('aria-label')||'目前角色');
        }else if(!control.classList.contains('gmsm-native-menu')){
          const shell=glass.decorateSelect(control);
          shell?.classList.add('site-select-compact');
        }
      } else if (control.matches(fields)) {
        control.classList.add('site-field', 'site-glass-field');
      } else if (control.matches(buttons)) {
        if (control.matches(glassActions)) {
          const isRemove = control.matches('#clearBtn,#clearCharacterImageBtn') || control.matches('.gmsm-equipment-remove,[data-reset-character]');
          if (control.matches(comparisonActions)) control.classList.remove('ghost');
          if (control.matches('.gmsm-equipment-remove, .gmsm-quick-custom-toggle, .gmsm-quick-formula-toggle, .gmsm-quick-ied-toggle')) control.classList.add('site-action-compact');
          const isInlineEdit = control.matches('[data-ux-character-field-edit], .gmsm-quick-custom-toggle, .gmsm-quick-formula-toggle, .gmsm-quick-ied-toggle');
          glass.decorateAction(control, { kind: isRemove ? 'danger' : isInlineEdit ? 'neutral' : 'primary' });
        } else {
          control.classList.add('site-button');
        }
      }
    }
  };
  decorate(root);
  glass.decorateControls(root.querySelector('#gmsmAdvancedIedMode'));
  glass.decorateControls(root.querySelector('#equipmentStableCard'));
  glass.decorateControls(root.querySelector('#quickComparisonTools'));
  glass.decorateControls(root.querySelector('#armorControl'));
  glass.decorateControls(root.querySelector('#equipmentConditions'));
  glass.decorateAction(root.querySelector('#resetQuickDeltas'), {kind:'danger'});
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.target instanceof HTMLButtonElement && record.target.matches(glassActions)) {
        decorate(record.target);
      }
      for (const node of record.addedNodes) decorate(node);
    }
  });
  observer.observe(root, {childList: true, subtree: true});
}

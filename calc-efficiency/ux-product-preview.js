(() => {
  'use strict';

  // Presentation sync runs while large Battle/HEXA DOM trees are being replaced.
  // Treat temporarily-missing roots as an empty result instead of throwing thousands
  // of exceptions during OCR (especially costly on mobile browsers).
  const $ = (sel, root=document) => root?.querySelector ? root.querySelector(sel) : null;
  const $$ = (sel, root=document) => root?.querySelectorAll ? [...root.querySelectorAll(sel)] : [];
  const fmt = (v, digits=0) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return '—';
    return n.toLocaleString('zh-TW', {maximumFractionDigits:digits, minimumFractionDigits:0});
  };
  const fieldValue = key => window.GMSMPlayerStateBridgeV01?.panelValue(key)??null;
  const isVisible = el => Boolean(el && !el.classList.contains('hidden'));
  const setText = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
  const esc = value => String(value ?? '').replace(/[&<>\"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;',"'":'&#39;'}[ch]));

  let compareAutoClosed = false;
  let hexaDeveloperOpen = false;
  let hexaGuideBusyAction = '';
  let hexaGuideBusyMessage = '';
  const iedToolState={mode:'replace',oldSource:'',newSource:''};
  let scheduled = false;
  let battleEditorHome = null;
  let battleTableMarkup = null;
  const battleFormalCaps = new WeakMap();

  function dockBattleEditor(details,index=null){
    if(!details) return;
    if(!battleEditorHome){
      battleEditorHome={parent:details.parentElement,next:details.nextSibling};
    }
    if(index!==null && window.GMSMBattleContextPresentationV01?.dockRowPanel(details,index))return;
    const shell=$('#uxBattleSection');
    let anchor=$('.ux-battle-player-view',shell);
    // Never dock inside a runtime column that may be hidden after paired OCR.
    while(anchor?.parentElement && anchor.parentElement!==shell) anchor=anchor.parentElement;
    if(anchor?.parentElement===shell && anchor.nextElementSibling!==details) anchor.after(details);
  }

  function restoreBattleEditor(details){
    if(!details || !battleEditorHome?.parent) return;
    const {parent,next}=battleEditorHome;
    if(parent.isConnected===false){$('#uxBattleSection')?.appendChild(details);return;}
    if(next && next.parentElement===parent) parent.insertBefore(details,next);
    else parent.appendChild(details);
  }

  function closeBattleEditor(refresh=true){
    const details=$('.ux-battle-rows-details');if(!details)return;
    const index=details.dataset.sourceIndex;
    details.classList.remove('ux-editing');delete details.dataset.editScope;delete details.dataset.sourceIndex;
    battleSourceRows().forEach(row=>row.classList.remove('ux-battle-edit-target'));
    details.open=false;restoreBattleEditor(details);
    window.GMSMBattleContextPresentationV01?.refreshInlineRows();
    try{if(refresh)window.__GMSMDebug?.refreshBattleDerivedContext?.();}
    catch(error){console.warn('Battle presentation refresh failed after closing editor',error);}
    finally{scheduleSync();}
    if(refresh)requestAnimationFrame(()=>{
      const row=index===undefined?null:$(`[data-battle-table-source-index="${index}"]`);
      row?.scrollIntoView({behavior:'smooth',block:'nearest'});
    });
  }

  function handleBattleProfessionChange(event){
    const source=event.target;
    if(source?.id!=='jobSelect' || source.value===source.dataset.appliedJob)return;
    // Close before the canonical job handler replaces the runtime row DOM.
    closeBattleEditor(false);
  }

  function closeMissingBattleEditor(rowEls){
    const details=$('.ux-battle-rows-details');
    if(details?.open && details.classList?.contains('ux-editing') && details.dataset.editScope==='row' && !rowEls[Number(details.dataset.sourceIndex)])closeBattleEditor(false);
  }

  function makeDetails(cls, title, open=false) {
    const d=document.createElement('details');
    d.className=cls;
    d.open=open;
    const s=document.createElement('summary');
    s.textContent=title;
    d.appendChild(s);
    return d;
  }

  function makeWorkspaceHeading(icon, title, copy) {
    const h=document.createElement('div');
    h.className='ux-workspace-heading';
    h.innerHTML=`<div><h2>${title}</h2><p>${copy}</p></div><span class="ux-workspace-icon" aria-hidden="true">${icon}</span>`;
    return h;
  }

  function enhanceStructure() {
    if (document.body.classList.contains('ux-preview-ready')) return;
    document.body.classList.add('ux-preview-ready');

    const upload=$('.upload-card');
    const result=$('#resultSection');
    const calc=$('#calcSection');
    const simulation=$('#simulationContext');
    const overview=$('#uxDataOverview');
    const overviewGrid=$('.ux-overview-grid',overview);

    upload?.setAttribute('data-ux-section','character');
    calc?.setAttribute('data-ux-section','compare');

    // UX4-B makes MaxDamage simulation a HEXA-only player feature.  Keep the
    // sealed P8 controls in DOM for compatibility/regression, but remove them
    // from the normal player flow so they cannot silently change upper sections.
    if (simulation) simulation.classList.add('ux-legacy-simulation-hidden');

    // Character source is progressive disclosure: open when no character exists.
    if (upload && !$('.ux-character-source',upload)) {
      const d=makeDetails('ux-character-source','上傳 / 更換角色能力截圖',true);
      const body=document.createElement('div'); body.className='ux-character-source-body'; d.appendChild(body);
      const anchor=$('#dropZone',upload);
      anchor?.before(d);
      ['#characterBuffReminder','#dropZone','.toolbar','#panelStatus','#imageArea','#progressWrap','#errorBox'].forEach(sel=>{
        const el=$(sel,upload); if(el) body.appendChild(el);
      });
      const phone=matchMedia('(max-width:760px)');
      const progress=$('#progressWrap',body);
      const toolbar=$('.toolbar',body);
      const error=$('#errorBox',body);
      if(progress && toolbar && error){
        const placeProgress=()=>phone.matches?toolbar.after(progress):error.before(progress);
        phone.addEventListener('change',placeProgress);
        placeProgress();
      }
    }

    // Character values: summary first, complete editable grid on demand.
    if (result && !$('.ux-character-summary',result)) {
      const summary=document.createElement('div'); summary.className='ux-character-summary site-stat-grid site-record-grid';
      const heading=$('.section-heading',result); heading?.after(summary);
      const badge=document.createElement('span'); badge.className='ux-character-ready-badge'; badge.textContent='✓ 已就緒'; badge.hidden=true;
      heading?.appendChild(badge);
      const actions=document.createElement('div'); actions.className='ux-character-ready-actions'; actions.hidden=true;
      actions.innerHTML='<button type="button" class="ghost" data-ux-character-edit aria-controls="characterOriginalPreview" aria-expanded="false">查看原圖</button><button type="button" class="ghost" data-ux-character-reupload>重新辨識</button><button type="button" data-reset-character>全部重置</button>';
      heading?.appendChild(actions);
      const diagnostics=document.createElement('section');
      diagnostics.className='ux-character-diagnostics';
      diagnostics.id='characterOriginalPreview';
      diagnostics.setAttribute('aria-label','原圖與辨識資訊');
      const diagnosticsBody=document.createElement('div'); diagnosticsBody.className='ux-character-diagnostics-body'; diagnostics.appendChild(diagnosticsBody); diagnostics.hidden=true;
      summary.after(diagnostics);
      const d=makeDetails('ux-character-edit-details','完整角色資料',false);
      d.hidden=true;
      const body=document.createElement('div'); body.className='ux-character-edit-body'; d.appendChild(body);
      const profile=document.createElement('div'); profile.className='gmsm-character-profile-strip'; profile.innerHTML='<span class="gmsm-profile-dot" aria-hidden="true"></span><strong id="gmsmCharacterProfileLabel">等待角色資料</strong>'; body.appendChild(profile);
      const attack=$('.attack-type-panel',result), fields=$('#fieldsGrid',result);
      attack?.before(d);
      if(attack) body.appendChild(attack);
      if(fields) body.appendChild(fields);
      const debug=$('.debug-panel',result); if(debug) body.appendChild(debug);
      d.after(diagnostics);
    }

    if (upload && result && upload.previousElementSibling!==result) result.after(upload);

    // Player compare view: keep only the target context in the main flow.
    // The legacy scheme editor remains available under an advanced disclosure.
    if (calc && !$('#uxTargetBar',calc)) {
      const layout=$('.calc-v09-layout',calc);
      const context=layout?$('.context-panel',layout):null;
      const compare=layout?$('.compare-panel',layout):null;
      const results=$('#comparisonResults',calc);
      if(layout){
        // The target context is a prerequisite, not an advanced setting. Keep the
        // three values visible in one compact row so the player sets the context
        // before reading the efficiency cards.
        const targetDetails=makeDetails('ux-target-settings ux-target-settings-always','試算條件',true);
        targetDetails.id='uxTargetBar';
        const targetBody=document.createElement('div'); targetBody.className='ux-target-settings-body';
        const inlineHead=document.createElement('div'); inlineHead.className='ux-target-inline-head';
        inlineHead.innerHTML='<div><small>本次試算</small><b id="uxTargetSummary">等待角色資料</b></div>';
        targetBody.appendChild(inlineHead);
        targetDetails.appendChild(targetBody);
        layout.before(targetDetails);
        if(context) targetBody.appendChild(context);

        if(results) targetDetails.after(results);

        const advanced=makeDetails('ux-advanced-compare-tools','比較方案',true);
        const advancedBody=document.createElement('div'); advancedBody.className='ux-advanced-compare-body'; advanced.appendChild(advancedBody);
        targetDetails.after(advanced);
        if(results) advanced.after(results);
        if(compare) advancedBody.appendChild(compare);
        layout.remove();
      }
    }
    const compareResults=$('#comparisonResults');
    $('.ux-compare-edit-actions',compareResults)?.remove();

    const boundary=$('.boundary-note.v10-boundary');
    if(boundary && !boundary.closest('.ux-compare-contract-details')){
      const d=makeDetails('ux-compare-contract-details','計算方式與限制',false);
      const body=document.createElement('div'); body.className='ux-compare-contract-body'; d.appendChild(body);
      boundary.before(d); body.appendChild(boundary);
    }

    // Promote Battle from a nested calibration control to a first-class workspace.
    const cap=$('.cap-settings-wrap');
    if(cap && !$('#uxBattleSection')){
      const shell=document.createElement('section');
      shell.id='uxBattleSection'; shell.className='ux-battle-shell'; shell.setAttribute('data-ux-section','battle');
      const heading=makeWorkspaceHeading('⚔','匯入戰鬥分析','');
      const readyBadge=document.createElement('span'); readyBadge.className='ux-battle-ready-badge'; readyBadge.textContent='✓ 已就緒'; readyBadge.hidden=true;
      $('.ux-workspace-heading>div',heading)?.appendChild(readyBadge);
      $('p',heading)?.remove();
      shell.appendChild(heading);
      const pairUploader=$('#battlePairUploader');
      if(pairUploader) shell.appendChild(pairUploader);
      const progress=document.createElement('section');
      progress.id='uxBattleProgress'; progress.className='ux-battle-progress'; progress.hidden=true;
      progress.innerHTML=`<div class="progress-row"><span id="uxBattleProgressTitle">正在分析戰鬥資料</span><span class="ux-battle-progress-head-actions"><button id="uxBattleProgressBossAction" type="button" class="ghost" data-battle-boss-edit hidden>選擇本場 BOSS</button><strong id="uxBattleProgressPct">0%</strong></span></div><div class="progress" aria-hidden="true"><div id="uxBattleProgressBar"></div></div><div id="uxBattleProgressStage" class="ux-battle-progress-stage">準備分析…</div>`;
      shell.appendChild(progress);
      const summary=document.createElement('div'); summary.className='ux-battle-summary-grid ux-battle-session-strip'; summary.id='uxBattleSummaryGrid';
      summary.innerHTML=`<span><small>模式</small><b>BOSS</b></span><span><small>戰鬥時間</small><b id="uxBattleTime">—</b></span><span><small>綜合傷害</small><b id="uxBattleTotal">—</b></span><span><small>DPS</small><b id="uxBattleDps">—</b></span><span><small>技能</small><b id="uxBattleMain">等待資料</b></span><span><small>穩頂分析</small><b id="uxBattleCapState">等待資料</b></span>`;
      shell.appendChild(summary);
      const playerView=document.createElement('section');
      playerView.className='ux-battle-player-view';
      playerView.innerHTML=`<div class="ux-battle-player-head"><div><small>戰鬥分析結果</small><b id="uxBattleSkillTitle">技能資料</b></div><div class="ux-battle-player-actions"><span id="uxBattleSkillCount">等待資料</span><button type="button" class="ghost" data-ux-battle-reset>清除戰鬥分析</button><button type="button" class="ghost" data-ux-battle-reupload>更換戰鬥分析資料</button></div></div><div id="uxBattleSkillTable" class="ux-battle-skill-table"><div class="ux-battle-top-empty">上傳完整爆發後，這裡會列出全部技能資料。</div></div>`;
      shell.appendChild(playerView);
      shell.appendChild(cap);
      calc?.after(shell);
    }

    // Battle preview/debug belongs behind disclosure.
    const preview=$('#battlePreviewWrap'), debug=$('#battleDebugPanel'), nameDebug=$('#battleNameDebugPanel');
    if(preview && !preview.closest('.ux-battle-preview-details')){
      const d=makeDetails('ux-battle-preview-details battle-debug','圖片與文字辨識資訊',false);
      const body=document.createElement('div'); body.className='ux-battle-preview-body'; d.appendChild(body);
      preview.before(d); body.appendChild(preview); if(debug) body.appendChild(debug); if(nameDebug) body.appendChild(nameDebug);
    }

    // Keep the complete, existing pairing controls and their evidence together.
    const dualCalibration=$('.battle-dual-calibration');
    if(dualCalibration && !dualCalibration.closest('.ux-battle-evidence-details')){
      const d=makeDetails('ux-battle-evidence-details','卡頂判定依據（進階）',false);
      const body=document.createElement('div'); body.className='ux-battle-evidence-body'; d.appendChild(body);
      dualCalibration.before(d); body.appendChild(dualCalibration);
    }

    // Upload, Manual Battle, dictionary, and OCR diagnostics stay available but are
    // secondary once the authoritative Battle rows are ready.
    const uploadColumn=$('.battle-upload-column');
    if(uploadColumn && !uploadColumn.closest('.ux-battle-source')){
      const d=makeDetails('ux-battle-source','單場分析／手動處理（進階）',false);
      const body=document.createElement('div'); body.className='ux-battle-source-body'; d.appendChild(body);
      uploadColumn.before(d); body.appendChild(uploadColumn);
    }

    // Battle row editor is no longer the default view.
    const rows=$('#battleRows');
    if(rows && !rows.closest('.ux-battle-rows-details')){
      const d=makeDetails('ux-battle-rows-details','修正技能資料（進階）',false);
      const body=document.createElement('div'); body.className='ux-battle-rows-body'; d.appendChild(body);
      rows.before(d); body.appendChild(rows);
      d.addEventListener('toggle',()=>{ d.dataset.userToggled='1'; });
    }

    const rowsDetails=$('.ux-battle-rows-details');
    if(rowsDetails && !$('.ux-battle-edit-footer',rowsDetails)){
      const footer=document.createElement('div');footer.className='ux-battle-edit-footer';
      footer.innerHTML='<button type="button" class="ghost" data-ux-battle-add-row hidden>新增技能</button><button type="button" class="ghost ux-battle-delete-action" data-ux-battle-delete-row hidden>刪除列</button><button type="button" class="gmsm-primary-action" data-ux-battle-edit-done>完成修正</button>';
      rowsDetails.appendChild(footer);
    }
    // Keep presentation actions outside runtime-owned #battleRows so rerenders retain them.
    if(rowsDetails && !$('.ux-battle-correction-layout',rowsDetails)){
      const layout=document.createElement('div');layout.className='ux-battle-correction-layout';
      rowsDetails.appendChild(layout);
      const body=$('.ux-battle-rows-body',rowsDetails),footer=$('.ux-battle-edit-footer',rowsDetails);
      if(body)layout.appendChild(body);
      if(footer)layout.appendChild(footer);
    }
    const openBattleRows=(editing=false)=>{
      if(!rowsDetails) return;
      if(editing) dockBattleEditor(rowsDetails);
      rowsDetails.open=true;
      rowsDetails.dataset.userToggled='1';
      rowsDetails.classList.toggle('ux-editing',editing);
      if(editing){
        rowsDetails.dataset.editScope='session';
        delete rowsDetails.dataset.sourceIndex;
        setText($(':scope > summary',rowsDetails),'手動戰鬥資料');
        if(!battleSourceRows().length && !$('#battleRows .manual-battle-editor')){
          $('#battleRows .manual-battle-start')?.click();
        }
      }
      rowsDetails.scrollIntoView({behavior:'smooth',block:'start'});
    };
    $$('[data-ux-battle-view]').forEach(btn=>btn.addEventListener('click',()=>openBattleRows(false)));
    $$('[data-ux-battle-edit]').forEach(btn=>btn.addEventListener('click',()=>openBattleRows(true)));
    $$('[data-ux-battle-reupload]').forEach(btn=>btn.addEventListener('click',()=>{
      const source=$('.gmsm-battle-upload');
      const pair=$('#battlePairUploader');
      if(source){source.dataset.reuploadPending='1';source.open=true;}
      requestAnimationFrame(()=>{
        (source||pair)?.scrollIntoView({behavior:'smooth',block:'center'});
        $('#battleBurstPairDropZone')?.focus?.();
      });
    }));
    $$('[data-ux-battle-baseline]').forEach(btn=>btn.addEventListener('click',()=>{
      const source=$('.gmsm-battle-upload');
      const pair=$('#battlePairUploader');
      if(source){source.dataset.reuploadPending='1';source.open=true;}
      requestAnimationFrame(()=>{
        (source||pair)?.scrollIntoView({behavior:'smooth',block:'center'});
        $('#battleBaselinePairDropZone')?.focus?.();
      });
    }));

    const openBattleSource=()=>{
      const source=$('.ux-battle-source');
      if(!source) return;
      source.dataset.reuploadPending='1';
      source.open=true;
      for(let ancestor=source.parentElement;ancestor && ancestor!==$('#uxBattleSection');ancestor=ancestor.parentElement){if(ancestor.tagName==='DETAILS')ancestor.open=true;}
      source.scrollIntoView({behavior:'smooth',block:'center'});
    };
    $('[data-ux-battle-step1-upload]')?.addEventListener('click',openBattleSource);
    $('[data-ux-battle-step1-save]')?.addEventListener('click',()=>$('#battleSaveNoBurstBtn')?.click());
    $('[data-ux-battle-step2-start]')?.addEventListener('click',()=>{
      const clear=$('#battleClearBtn');
      if(clear && !clear.disabled) clear.click();
      requestAnimationFrame(openBattleSource);
    });
    $('[data-ux-battle-step2-upload]')?.addEventListener('click',openBattleSource);

    // Skill research completeness is advanced content.
    const research=$('#battleResearchSummary'), copy=$('#battleCopyNeedsBtn');
    if(research && !research.closest('.ux-battle-research-details')){
      const d=makeDetails('ux-battle-research-details battle-debug','技能資料完整度 / 待補項目',false);
      const body=document.createElement('div'); body.className='ux-battle-research-body'; d.appendChild(body);
      research.before(d); body.appendChild(research); if(copy) body.appendChild(copy);
    }

    // HEXA becomes its own recommendation workspace.
    const hexa=$('#hexaEfficiencyPanel');
    if(hexa && !$('#uxHexaSection')){
      const shell=document.createElement('section'); shell.id='uxHexaSection'; shell.className='ux-hexa-shell'; shell.setAttribute('data-ux-section','hexa');
      shell.appendChild(makeWorkspaceHeading('✦','六轉配點','下一步 · 路線 · 成本'));
      const intro=document.createElement('div'); intro.className='ux-hexa-intro';
      intro.innerHTML=`<div><small>目前狀態</small><b id="uxHexaNext">等待完整爆發資料</b></div><div><small>升滿預估總增幅</small><b id="uxHexaGain">—</b></div>`;
      const action=document.createElement('section'); action.id='uxHexaAction'; action.className='ux-hexa-action'; action.hidden=true;
      action.innerHTML=`<div class="ux-hexa-action-copy"><small>接下來怎麼做</small><strong id="uxHexaActionTitle"></strong><span id="uxHexaActionBody"></span><div id="uxHexaActionProgress" class="ux-hexa-action-progress" hidden role="status" aria-live="polite"><div class="ux-hexa-action-progress-track" role="progressbar" aria-label="更新戰鬥資料" aria-valuetext="處理中"><i></i></div><b id="uxHexaActionProgressText">正在更新這場戰鬥資料…</b></div></div><div id="uxHexaActionButtons" class="ux-hexa-action-buttons"></div>`;
      action.addEventListener('click',event=>{
        const button=event.target.closest?.('[data-hexa-guide-action]'); if(!button) return;
        const kind=button.dataset.hexaGuideAction;
        if(kind==='apply-current'){
          window.alert('R5 不會把目前六轉覆寫到舊戰鬥。請前往戰鬥分析確認歷史六轉，或重新取得目前六轉的完整爆發資料。');
          return;
        }
        if(kind==='recompute'){
          const recompute=$('#hexaEfficiencyBody [data-c1-persistent-recompute], #hexaEfficiencyBody [data-c1-hexa-recompute], .c1-stale-results-banner [data-c1-stale-recompute]');
          recompute?.click(); return;
        }
        if(kind==='battle' || kind==='baseline'){
          $('.gmsm-workflow [data-gmsm-view="battle"]')?.click();
          requestAnimationFrame(()=>{
            const target=kind==='baseline'?$('#battleBaselinePairDropZone'):$('#uxBattleHexaContext, #uxBattleSection');
            if(kind==='baseline'){
              const source=$('.ux-battle-source'); if(source) source.open=true;
              let node=target; while(node && node!==$('#uxBattleSection')){ if(node.tagName==='DETAILS') node.open=true; node=node.parentElement; }
            }
            target?.scrollIntoView({behavior:'smooth',block:'center'});
          });
          return;
        }
        if(kind==='drop-baseline'){
          if(window.confirm('要移除舊的無增傷基準嗎？完整爆發資料會保留；之後仍可重新上傳新的無增傷基準。')){
            window.__GMSMDebug?.clearNoBurstBaseline?.();
            requestAnimationFrame(()=>{
              const recompute=$('#hexaEfficiencyBody [data-c1-persistent-recompute], #hexaEfficiencyBody [data-c1-hexa-recompute], .c1-stale-results-banner [data-c1-stale-recompute]');
              if(recompute && !recompute.disabled) recompute.click(); else scheduleSync();
            });
          }
        }
      });
      shell.appendChild(intro); shell.appendChild(action); shell.appendChild(hexa);
      $('#uxBattleSection')?.after(shell);
    }

    // Version/contract belongs after the product workspaces.
    const tech=$('.ux-top-tech-note');
    if(tech){
      const footer=$('footer'); footer?.before(tech);
    }

    const help=$('#uxHelpDialog');
    const openHelp=()=>{ if(help?.showModal) help.showModal(); else help?.setAttribute('open',''); };
    const closeHelp=()=>{ if(help?.close) help.close(); else help?.removeAttribute('open'); };
    $('#uxHelpOpen')?.addEventListener('click',openHelp);
    $('#uxHelpClose')?.addEventListener('click',closeHelp);
    $('#uxHelpStart')?.addEventListener('click',()=>{ closeHelp(); const job=$('#jobSelect'); const target=job&&!job.value?$('#jobSetup'):(characterReady()?$('#resultSection'):$('.upload-card')); target?.scrollIntoView({behavior:'smooth',block:'start'}); if(job&&!job.value) job.focus(); });
    help?.addEventListener('click',e=>{ if(e.target===help) closeHelp(); });

    $('.ux-home-link')?.addEventListener('click',e=>e.preventDefault());

    $('[data-ux-character-edit]')?.addEventListener('click',event=>{
      const diagnostics=$('#characterOriginalPreview');
      if(!diagnostics) return;
      diagnostics.hidden=!diagnostics.hidden;
      const button=event.currentTarget;
      button.setAttribute('aria-expanded',String(!diagnostics.hidden));
      setText(button,diagnostics.hidden?'查看原圖':'收起原圖');
    });
    const summary=$('.ux-character-summary');
    summary?.addEventListener('discard-character-edit',()=>{
      const card=summary.querySelector('.ux-character-inline-input')?.closest('.ux-character-stat');
      if(card)closeInlineEditor(card);
    });
    function closeInlineEditor(card) {
      const editor=card.querySelector('.ux-character-inline-input');
      if (!editor) return;
      editor.remove();
      card.querySelector('.site-stat-value').hidden=false;
      const action=card.querySelector('[data-ux-character-field-edit]');
      action.textContent=action.dataset.editLabel;
      action.setAttribute('aria-label', action.dataset.editLabel+card.querySelector('small').textContent);
    }
    summary?.addEventListener('click',event=>{
      const button=event.target.closest('[data-ux-character-field-edit]');
      if (!button || window.GMSMOcrOperationPresentationV01?.getOwner?.()) return;
      const key=button.dataset.uxCharacterFieldEdit;
      const field=$(`#fieldsGrid [data-field="${CSS.escape(key)}"]`);
      if (!field) return;
      const card=button.closest('.ux-character-stat');
      const previous=summary.querySelector('.ux-character-inline-input');
      if (previous?.closest('.ux-character-stat')===card) {
        previous.setCustomValidity(previous.validity.badInput?'請輸入有效數字':field.validatePanelValue(previous.value));
        if (!previous.reportValidity()) return;
        field.value=previous.value;
        closeInlineEditor(card);
        field.dispatchEvent(new Event('input',{bubbles:true}));
        requestAnimationFrame(()=>summary.querySelector(`[data-ux-character-field-edit="${CSS.escape(key)}"]`)?.focus({preventScroll:true}));
        return;
      }
      if (previous) {
        if(previous.validity.badInput || previous.value!==previous.defaultValue){
          if(!window.confirm('目前的角色能力尚未儲存。要捨棄修改並編輯其他能力嗎？'))return;
        }
        closeInlineEditor(previous.closest('.ux-character-stat'));
      }
      const editor=document.createElement('input');
      editor.className='ux-character-inline-input site-field site-glass-field';
      editor.type='number';
      editor.step=field.step;
      editor.min=field.min;
      editor.max=field.max;
      editor.required=true;
      editor.inputMode=field.step==='1'?'numeric':'decimal';
      editor.addEventListener('input',()=>editor.setCustomValidity(''));
      editor.dataset.attackType=$('#attackTypeSelect').value;
      editor.defaultValue=field.value;
      editor.setAttribute('aria-label', field.getAttribute('aria-label'));
      const value=card.querySelector('.site-stat-value');
      value.hidden=true;
      value.after(editor);
      button.textContent='儲存';
      button.setAttribute('aria-label','儲存'+editor.getAttribute('aria-label'));
      editor.focus({preventScroll:true});
      editor.select();
    });
    summary?.addEventListener('keydown',event=>{
      if (!event.target.matches('.ux-character-inline-input')) return;
      const card=event.target.closest('.ux-character-stat');
      const button=card.querySelector('[data-ux-character-field-edit]');
      if (event.key==='Enter') {
        event.preventDefault();
        button.click();
      } else if (event.key==='Escape') {
        event.preventDefault();
        closeInlineEditor(card);
        button.focus({preventScroll:true});
      }
    });
    $('[data-ux-character-reupload]')?.addEventListener('click',()=>{
      const source=$('.ux-character-source'),upload=$('.upload-card'); if(!source) return;
      // RC2-R1: do not proxy through #clearBtn.  Manual entry can legitimately leave
      // that button disabled, which previously made "重新辨識" a no-op until F5.
      // Ask app.js to clear authoritative character truth while preserving job/BOSS/
      // Battle/HEXA source data, then open the OCR source workspace.
      document.dispatchEvent(new Event('gmsm:character-rerecognition-request'));
      source.dataset.reuploadIntent='1'; source.dataset.reuploadPending='1'; source.open=true;
      upload?.classList.add('ux-character-reupload-open');
      const progress=$('#progressWrap');if(progress)progress.classList.add('hidden');
      setText($('#progressText'),'準備辨識…');setText($('#progressPct'),'0%');
      const progressBar=$('#progressBar');if(progressBar)progressBar.style.width='0%';
      // The character uploader belongs only to Ability Compare.  Never leak the open
      // re-recognition card into Battle Analysis or HEXA workspaces.
      const app=$('#gmsm-efficiency-calculator');
      if(app?.dataset.gmsmView!=='compare'){
        const compareNav=$('.gmsm-workflow [data-gmsm-view="compare"]');
        compareNav?.click();
      }
      requestAnimationFrame(()=>source.scrollIntoView({behavior:'smooth',block:'start'}));
    });

    // Section nav is presentation-only scrolling.
    $$('.ux-section-nav [data-ux-scroll]').forEach(btn=>btn.addEventListener('click',()=>{
      const key=btn.dataset.uxScroll;
      const target= key==='character' ? (characterReady()?$('#resultSection'):$('.upload-card')) : key==='compare' ? $('#calcSection') : key==='battle' ? $('#uxBattleSection') : $('#uxHexaSection');
      target?.scrollIntoView({behavior:'smooth',block:'start'});
    }));
  }

  function syncQuickStart() {
    const charReady=$('[data-quick-start-path="character"]')?.classList.contains('is-ready');
    const battleReady=$('[data-quick-start-path="battle"]')?.classList.contains('is-ready');
    const hexaReady=$('[data-quick-start-path="hexa"]')?.classList.contains('is-ready');
    const simActive=$('[data-quick-start-path="simulation"]')?.classList.contains('is-active');
    setText($('#quickStartCharacterStatus'), charReady ? '已完成' : '尚未提供');
    setText($('#quickStartBattleStatus'), battleReady ? '已完成' : '選填');
    setText($('#quickStartHexaStatus'), hexaReady ? '可用' : (battleReady ? '等待條件' : '需要戰鬥分析'));
    setText($('#quickStartSimulationStatus'), simActive ? '模擬中' : '正式資料');
  }

  function syncOverview() {
    const result=$('#resultSection');
    const charReady=isVisible(result) && $$('[data-field]',result).some(x=>String(x.value).trim()!=='');
    const attack=$('#attackTypeSelect')?.value==='physical'?'物理':'魔法';
    const battle=battleWorkflowState();
    const sim=$('#simulationContextStatus')?.textContent||'';
    const simActive=/Simulation/.test(sim) && !/Formal Character/.test(sim);

    setText($('#uxCharacterOverview'),charReady?`✓ ${attack}角色`:'尚未載入');
    setText($('#uxCharacterOverviewSub'),'');
    setText($('#uxBattleOverview'),battle.fullBurstReady?`✓ ${battle.currentCount} 個來源`:(battle.baselineReady?'等待完整爆發':'尚未完成'));
    setText($('#uxBattleOverviewSub'),'');
    setText($('#uxBaselineOverview'),battle.baselineReady?'✓ 已完成':'尚未完成');
    setText($('#uxBaselineOverviewSub'),'');
    setText($('#uxContextOverview'),simActive?'模擬最大傷害':'正式資料');
    setText($('#uxContextOverviewSub'),'');
    setText($('#uxPlayerCharacterStatus'),charReady?'✓ 已載入':'尚未載入');
    setText($('#uxPlayerBaselineStatus'),battle.baselineReady?'✓ 已完成':'尚未完成');
    setText($('#uxPlayerBurstStatus'),battle.fullBurstReady?`✓ ${battle.currentCount} 個來源`:'尚未完成');
    setText($('#uxPlayerContextStatus'),simActive?'最大傷害模擬':'正式資料');

    const overall=$('#uxOverallStatus');
    if(overall){
      overall.classList.remove('ready','warn','neutral');
      if(charReady && battle.fullBurstReady){ overall.classList.add('ready'); setText(overall,'可以開始分析'); }
      else if(charReady || battle.baselineReady || battle.currentCount){ overall.classList.add('warn'); setText(overall,'資料準備中'); }
      else { overall.classList.add('neutral'); setText(overall,'尚未開始'); }
    }
    const h=$('.ux-overview-heading h2'); if(h) setText(h,'目前資料');
  }

  // app.js remains the owner of Character readiness. This consumes its existing
  // calcReadiness-derived Quick Start signal and changes presentation only.
  function characterRequiredFieldsReady(){
    const type=$('#attackTypeSelect')?.value;
    const keys=type==='physical'
      ? ['physicalAttack','physicalAttackPct','physicalDamagePct','finalDamagePct','bossAttackPct']
      : type==='magic'
        ? ['magicAttack','magicAttackPct','magicDamagePct','finalDamagePct','bossAttackPct']
        : [];
    return keys.length>0 && keys.every(key=>{
      const el=document.querySelector(`[data-field="${key}"]`);
      return Boolean(el && String(el.value).trim()!=='' && Number.isFinite(Number(el.value)));
    });
  }

  function characterReady(){
    return isVisible($('#resultSection'))
      && $('[data-quick-start-path="character"]')?.classList.contains('is-ready')===true
      && characterRequiredFieldsReady();
  }

  // app.js owns readiness: its Quick Start class derives from battleParsedRows.
  // The rendered source-row identity is checked too, so a just-cleared session
  // immediately returns to the upload-first state without parsing presentation text.
  function battleSourceRows(){
    return $$('#battleRows > .battle-row:not(.manual-battle-editor)');
  }

  function battleReady(){
    return $('[data-quick-start-path="battle"]')?.classList.contains('is-ready')===true && battleSourceRows().length>0;
  }

  function battleBaselinePaired(){
    const clear=$('#battleClearNoBurstBtn');
    return Boolean(clear && !clear.disabled);
  }

  function battleWorkflowState(){
    const debug=window.__GMSMDebug;
    const state=debug?.getBattleState?.()||null;
    const baseline=state?.noBurstBaseline||null;
    const activeBaseline=debug?.activeNoBurstBaseline?.()||null;
    const currentCount=battleSourceRows().length;
    const baselineReady=Boolean(baseline)||battleBaselinePaired();
    const baselineCount=Number(baseline?.rows?.length||0);
    // activeNoBurstBaseline() intentionally returns null while the just-saved
    // no-burst source is still the current dataset, so presentation can guide
    // the player to clear it before uploading the real FULL_BURST session.
    const sameDataset=Boolean(baselineReady && baseline && currentCount>0 && !activeBaseline);
    const fullBurstReady=Boolean(activeBaseline && currentCount>0);
    return {state,baseline,activeBaseline,baselineReady,baselineCount,currentCount,sameDataset,fullBurstReady};
  }

  function syncBattleProductState(){
    const flow=battleWorkflowState(),shell=$('#uxBattleSection'),source=$('.ux-battle-source');
    shell?.classList.toggle('ux-battle-ready',flow.fullBurstReady);
    shell?.classList.toggle('ux-battle-baseline-ready',flow.baselineReady);
    shell?.classList.toggle('ux-battle-awaiting-burst',flow.baselineReady&&!flow.fullBurstReady);
    const badge=$('.ux-battle-ready-badge',shell);
    if(badge){
      badge.hidden=true;
      setText(badge,flow.fullBurstReady?'✓ 兩場完成':flow.baselineReady?'✓ 基準已完成':'單場資料');
    }
    if(!source) return;
    const summary=$(':scope > summary',source);
    if(summary) setText(summary,'單場與手動資料');
    source.open=source.dataset.reuploadPending==='1';
  }

  function syncCharacterProductState() {
    const ready=characterReady(),result=$('#resultSection'),upload=$('.upload-card');
    const source=$('.ux-character-source'),sourceBody=$('.ux-character-source-body');
    const diagnostics=$('.ux-character-diagnostics'),diagnosticsBody=$('.ux-character-diagnostics-body');
    const image=$('#imageArea'),status=$('#panelStatus'),debug=$('.debug-panel',result);
    result?.classList.toggle('ux-character-ready',ready);
    upload?.classList.toggle('ux-character-ready',ready);
    const reuploadOpen=source?.dataset.reuploadPending==='1';
    const recognitionReview=source?.dataset.recognitionReview==='1';
    const presented=ready || (source?.dataset.recognitionCompleted==='1' && isVisible(result));
    upload?.classList.toggle('ux-character-source-hidden',Boolean(presented&&!reuploadOpen));
    if(!reuploadOpen) upload?.classList.remove('ux-character-reupload-open');
    const badge=$('.ux-character-ready-badge',result),actions=$('.ux-character-ready-actions',result);
    if(badge) badge.hidden=!ready;
    // RC2-R1: manual entry may be intentionally incomplete, so readiness cannot own
    // the re-recognition control.  Whenever the character editor itself is visible,
    // the player must be able to return to OCR without refreshing the whole page.
    if(actions) actions.hidden=!isVisible(result);
    const hasImage=Boolean(image && !image.classList.contains('hidden'));
    const preview=$('[data-ux-character-edit]',result);
    if(preview)preview.hidden=!hasImage;
    if(diagnostics&&(!hasImage||!isVisible(result)||reuploadOpen)&&!diagnostics.hidden){
      diagnostics.hidden=true;
      const previewButton=$('[data-ux-character-edit]',result);
      previewButton?.setAttribute('aria-expanded','false');
      setText(previewButton,'查看原圖');
    }
    if(diagnosticsBody){
      let note=$('.ux-source-image-note',diagnosticsBody);
      if(!note){note=document.createElement('p');note.className='ux-source-image-note';note.textContent='這份存檔沒有原始截圖。可用「重新辨識」上傳原圖，或在上方核對並修改數值。';diagnosticsBody.appendChild(note);}
      note.hidden=hasImage;diagnostics?.classList.toggle('ux-source-image-unavailable',!hasImage);
    }
    if(presented && !recognitionReview){
      if(status && status.parentElement!==diagnosticsBody) diagnosticsBody?.appendChild(status);
      if(image && image.parentElement!==diagnosticsBody) diagnosticsBody?.appendChild(image);
      if(debug && debug.parentElement!==diagnosticsBody) diagnosticsBody?.appendChild(debug);
      if(source) source.open=reuploadOpen;
    } else {
      if(status && status.parentElement!==sourceBody) sourceBody?.appendChild(status);
      if(image && image.parentElement!==sourceBody) sourceBody?.appendChild(image);
      if(debug && debug.parentElement!==sourceBody) sourceBody?.appendChild(debug);
      if(source) { if(!recognitionReview)delete source.dataset.reuploadPending; source.open=true; }
    }
  }

  let lastCharacterSummaryMarkup = '';
  function syncCharacterSummary() {
    const wrap=$('.ux-character-summary'); if(!wrap) return;
    const type=$('#attackTypeSelect')?.value==='physical'?'physical':'magic';
    const attackLabel=type==='physical'?'物理':'魔法';
    const attack=fieldValue(type==='physical'?'physicalAttack':'magicAttack');
    const attackPct=fieldValue(type==='physical'?'physicalAttackPct':'magicAttackPct');
    const dmg=fieldValue(type==='physical'?'physicalDamagePct':'magicDamagePct');
    const boss=fieldValue('bossAttackPct'),crit=fieldValue('critDamagePct'),final=fieldValue('finalDamagePct'),max=fieldValue('maxDamage'),ied=fieldValue('iedPct');
    const stats=[
      [`${attackLabel}攻擊力`,attack!==null?fmt(attack):'—',`${type}Attack`],
      [`${attackLabel}攻擊力%`,attackPct!==null?`${fmt(attackPct,2)}%`:'—',`${type}AttackPct`],
      [`${attackLabel}傷害%`,dmg!==null?`${fmt(dmg,2)}%`:'—',`${type}DamagePct`],
      ['BOSS攻擊力%',boss!==null?`${fmt(boss,2)}%`:'—','bossAttackPct'],
      ['致命攻擊傷害%',crit!==null?`${fmt(crit,2)}%`:'—','critDamagePct'],
      ['最終傷害%',final!==null?`${fmt(final,2)}%`:'—','finalDamagePct'],
      ['無視防禦率',ied!==null?`${fmt(ied,2)}%`:'—','iedPct'],
      ['最大傷害',max!==null?fmt(max):'—','maxDamage']
    ];
    const html=stats.map(([label,val,key])=>{
      const action=val==='—'?'補填':'修改';
      const missing=$(`#fieldsGrid [data-field="${key}"]`)?.getAttribute('aria-invalid')==='true';
      return `<div class="ux-character-stat site-summary-card${missing?' ux-character-stat-missing':''}">
        <div class="ux-character-stat-heading"><small>${label}</small>
          <button type="button" class="site-action-compact" data-ux-character-field-edit="${key}" data-edit-label="${action}" aria-label="${action}${label}">${action}</button>
        </div>
        <b class="site-stat-value${val==='—'?' is-empty':''}">${val}</b>
      </div>`;
    }).join('');
    if(lastCharacterSummaryMarkup!==html){
      lastCharacterSummaryMarkup=html;
      wrap.innerHTML=html;
      for(const card of wrap.children){
        window.GMSMGlass.decorate(card);
        window.GMSMGlass.setCardRole(card,'info');
      }
    }
    const badge=$('.ux-character-ready-badge');
    if(badge) badge.hidden=true;
    const job=$('#jobSelect')?.selectedOptions?.[0]?.textContent?.trim()||'';
    const profile=$('#gmsmCharacterProfileLabel');
    if(profile) setText(profile,`主要攻擊：${attackLabel}攻擊力`);
    const heading=$('#resultSection .section-heading h2'); if(heading) setText(heading,'確認角色數值');
    const sub=$('#resultSection .ux-section-subtitle'); if(sub) setText(sub,'');
  }

  function syncTargetSummary(){
    const target=$('#targetType')?.value==='boss'?'BOSS':'一般怪物';
    const defense=String($('#targetDefense')?.value||'').trim();
    const skill=String($('#skillDamage')?.value||'').trim();
    const parts=[target];
    if(defense!=='') parts.push(`BOSS無視防禦率 ${defense}%`);
    else parts.push('尚未選擇 BOSS');
    if(skill!=='') parts.push(`技能傷害 ${skill}%`);
    setText($('#uxTargetSummary'),parts.join(' · '));
  }

  function syncCompare() {
    syncTargetSummary();
    // The primary action is now visible after the schemes. Do not repeatedly
    // submit incomplete conditions while the player is editing character data.
    syncCompareProduct();
  }

  function compareCardKey(card){
    if(card.dataset.uxCompareKey) return card.dataset.uxCompareKey;
    const raw=`${$('.result-change',card)?.textContent||''} ${$('.result-plan',card)?.textContent||''}`;
    let key='other';
    if(/最大傷害/.test(raw)) key='maxDamage';
    else if(/新增無視防禦率|無視防禦率/.test(raw)) key='iedSourcePct';
    else if(/BOSS\s*攻擊力/.test(raw)) key='bossAttackPct';
    else if(/最終傷害/.test(raw)) key='finalDamagePct';
    else if(/致命.*傷害/.test(raw)) key='critDamagePct';
    else if(/(?:魔法|物理)攻擊力\(%\)/.test(raw)) key='attackPct';
    else if(/(?:魔法|物理)傷害\(%\)/.test(raw)) key='damagePct';
    else if(/(?:魔法|物理)攻擊力/.test(raw)) key='attack';
    card.dataset.uxCompareKey=key;
    return key;
  }

  function compareCardLabel(card){
    const raw=($('.result-change',card)?.textContent||'').split('·')[0].trim()||'能力';
    return raw
      .replace('魔法攻擊力(%)','魔法攻擊%')
      .replace('物理攻擊力(%)','物理攻擊%')
      .replace('魔法攻擊力','魔法攻擊')
      .replace('物理攻擊力','物理攻擊')
      .replace('魔法傷害(%)','魔法傷害')
      .replace('物理傷害(%)','物理傷害')
      .replace('BOSS 攻擊力(%)','BOSS攻擊力')
      .replace('致命攻擊傷害(%)','致命傷害')
      .replace('致命傷害(%)','致命傷害')
      .replace('最終傷害(%)','最終傷害')
      .replace('新增無視防禦率來源(%)','無視防禦率');
  }

  function makeCompareSection(cls, eyebrow, title){
    const section=document.createElement('section'); section.className=`ux-compare-result-section ${cls}`;
    section.innerHTML=`<header><small>${eyebrow}</small><strong>${title}</strong></header>`;
    const body=document.createElement('div'); body.className='ux-compare-result-cards'; section.appendChild(body);
    return {section,body};
  }

  function demoteCompareDetail(card){
    const tech=$('.result-tech',card),cap=$('.cap-result-detail',card);
    if(tech){
      const summary=$('summary',tech); if(summary) setText(summary,'計算細節');
      if(cap) tech.appendChild(cap);
    }
  }

  function compactGeneralCompareCard(card){
    card.classList.add('ux-per-point-card');
    const key=compareCardKey(card);
    const label=compareCardLabel(card);
    const rank=$('.result-rank',card);
    const plan=$('.result-plan',card);
    const change=$('.result-change',card);
    const gainLabel=$('.result-gain-label',card);
    if(rank) rank.hidden=true;
    if(plan) setText(plan,key==='attack'?'每增加 100 攻擊':'每增加 1 個百分點');
    if(change) setText(change,label);
    if(gainLabel) setText(gainLabel,'傷害增加');
    demoteCompareDetail(card);
  }

  function compactIedCard(card){
    card.classList.remove('best');
    card.classList.add('ux-ied-card');
    const rank=$('.result-rank',card),plan=$('.result-plan',card),change=$('.result-change',card),gainLabel=$('.result-gain-label',card);
    if(rank) rank.hidden=true;
    if(plan) setText(plan,'新增 1% 獨立來源');
    if(change) setText(change,'無視防禦率');
    if(gainLabel) setText(gainLabel,'傷害增加');
    demoteCompareDetail(card);
  }

  function iedToolEvaluation(){
    const calc=window.GMSMIEDSourceReplacementV01;
    const engine=window.GMSMEfficiencyEngine;
    const panel=fieldValue('iedPct');
    const defenseRaw=String($('#targetDefense')?.value??'').trim();
    const defense=defenseRaw===''?null:Number(defenseRaw);
    const skillRaw=String($('#skillIED')?.value??'').trim();
    const skill=skillRaw===''?0:Number(skillRaw);
    if(!calc?.evaluate) return {ok:false,ready:false,reason:'無視防禦替換計算尚未載入。'};
    return calc.evaluate({mode:iedToolState.mode,panelTotalPct:panel,oldSourcePct:iedToolState.oldSource,newSourcePct:iedToolState.newSource,targetDefensePct:defense,skillIEDPct:skill,engine});
  }

  function refreshIedTool(tool){
    if(!tool) return;
    const panel=fieldValue('iedPct');
    setText($('.ux-ied-current b',tool),panel===null?'—':`${fmt(panel,3)}%`);
    const replace=iedToolState.mode==='replace';
    const oldWrap=$('.ux-ied-old-source',tool);
    const arrow=$('.ux-ied-arrow',tool);
    const nextLabel=$('.ux-ied-new-source-label',tool);
    const afterLabel=$('.ux-ied-after-label',tool);
    if(oldWrap) oldWrap.hidden=!replace;
    if(arrow) arrow.hidden=!replace;
    if(nextLabel) setText(nextLabel,replace?'新來源 (%)':'新增來源 (%)');
    if(afterLabel) setText(afterLabel,replace?'替換後總無視':'新增後總無視');
    $$('.ux-ied-mode-button',tool).forEach(btn=>{
      const active=btn.dataset.iedMode===iedToolState.mode;
      btn.classList.toggle('is-active',active);
      btn.setAttribute('aria-pressed',active?'true':'false');
    });
    const result=iedToolEvaluation();
    const total=$('.ux-ied-after-total',tool),gain=$('.ux-ied-gain',tool),note=$('.ux-ied-tool-note',tool);
    if(result.ok && Number.isFinite(Number(result.afterTotalPct))) setText(total,`${fmt(result.afterTotalPct,3)}%`); else setText(total,'—');
    if(result.ready && Number.isFinite(Number(result.gainPct))){
      setText(gain,`${Number(result.gainPct)>=0?'+':''}${Number(result.gainPct).toFixed(4)}%`);
      setText(note,replace
        ? `以 ${fmt(result.oldSourcePct,2)}% → ${fmt(result.newSourcePct,2)}% 的來源替換計算。`
        : `以直接新增 ${fmt(result.newSourcePct,2)}% 獨立來源計算。`);
      tool.classList.add('is-ready'); tool.classList.remove('is-warn');
    }else{
      setText(gain,'—');
      setText(note,result.reason||(replace?'輸入原來源與新來源後會自動計算。':'只要輸入新增來源即可計算。'));
      tool.classList.remove('is-ready'); tool.classList.toggle('is-warn',Boolean(iedToolState.newSource||iedToolState.oldSource));
    }
  }

  function buildIedReplacementTool(){
    const tool=document.createElement('div');
    tool.className='ux-ied-source-tool';
    tool.innerHTML=`<div class="ux-ied-tool-head"><div><small>目前總無視防禦率</small><strong class="ux-ied-current"><b>—</b></strong></div><div class="ux-ied-mode-group" role="group" aria-label="無視防禦率計算方式"><button type="button" class="ux-ied-mode-button" data-ied-mode="replace">來源替換</button><button type="button" class="ux-ied-mode-button" data-ied-mode="add">直接新增</button></div></div><div class="ux-ied-source-fields"><label class="ux-ied-old-source">原來源 (%)<input class="ux-ied-old-input" type="number" min="0" max="100" step="0.01" placeholder="例如 2.4" /></label><span class="ux-ied-arrow">→</span><label><span class="ux-ied-new-source-label">新來源 (%)</span><input class="ux-ied-new-input" type="number" min="0" max="100" step="0.01" placeholder="例如 4" /></label></div><div class="ux-ied-result"><span><small class="ux-ied-after-label">替換後總無視</small><b class="ux-ied-after-total">—</b></span><span><small>這次傷害提升</small><b class="ux-ied-gain">—</b></span></div><p class="ux-ied-tool-note">輸入來源後會自動計算。</p>`;
    const old=$('.ux-ied-old-input',tool),next=$('.ux-ied-new-input',tool);
    old.value=iedToolState.oldSource;
    next.value=iedToolState.newSource;
    $$('.ux-ied-mode-button',tool).forEach(btn=>btn.addEventListener('click',()=>{
      iedToolState.mode=btn.dataset.iedMode==='add'?'add':'replace';
      refreshIedTool(tool);
      if(iedToolState.mode==='add') next.focus(); else old.focus();
    }));
    old.addEventListener('input',()=>{ iedToolState.oldSource=old.value; refreshIedTool(tool); });
    next.addEventListener('input',()=>{ iedToolState.newSource=next.value; refreshIedTool(tool); });
    refreshIedTool(tool);
    return tool;
  }

  function productizeWholeBurstCard(card){
    if(!card || card.dataset.uxDecisionCard==='1') return;
    card.dataset.uxDecisionCard='1';
    const gainLabel=$('.result-gain-label',card);
    const exact=/整場爆發效益/.test(gainLabel?.textContent||'');
    const capGrid=$('.whole-burst-cap-grid',card);
    const capPressure=$('.whole-burst-cap-stat.emphasis strong',capGrid)?.textContent?.trim()||'—';
    const support=$('.whole-burst-support',card);
    const explainer=$('.whole-burst-explainer',card);
    const tech=$('.result-tech',card);

    if(capGrid && !$('.whole-burst-player-cap',card)) {
      const player=document.createElement('div');
      player.className='whole-burst-player-cap';
      player.innerHTML=`<div class="whole-burst-player-cap-head"><span>有碰頂跡象的爆發傷害</span><strong>${capPressure}</strong></div><div class="whole-burst-player-cap-track"><i></i></div>`;
      const pct=Math.max(0,Math.min(100,Number.parseFloat(capPressure)||0));
      const fill=$('i',player); if(fill) fill.style.width=`${pct}%`;
      (support||capGrid).before(player);
    }

    if(explainer){
      explainer.innerHTML=exact
        ? '<strong>目前可直接計算</strong><span>依目前完整爆發資料，這次提高最大傷害可直接計算出整場提升。</span>'
        : '<strong>這個數字怎麼看？</strong><span>目前已有大量爆發傷害碰到上限，提高最大傷害具有提升空間；但提高上限後不一定仍會繼續卡頂，因此目前不宣稱唯一的實際提升值。</span>';
    }

    if(tech){
      tech.classList.add('whole-burst-detail');
      const summary=$('summary',tech); if(summary) setText(summary,'查看卡頂判定細節');
      if(capGrid) tech.prepend(capGrid);
      if(support) tech.appendChild(support);
    }
  }

  function syncCompareProduct(){
    const results=$('#comparisonResults'),cards=$('#resultCards');
    if(!isVisible(results)||!cards) return;
    const direct=$$('.eff-result-card',cards).filter(card=>card.parentElement===cards);
    if(!direct.length) return;

    // UX2-R1: label the runtime-selected winner before its cards are regrouped.
    const winner=direct.find(card=>card.classList.contains('best'));
    const badge=$('#bestResultBadge');
    if(winner && badge) badge.textContent=badge.textContent.replace(/方案 [A-Z]/,match=>match+'（'+($('.result-change',winner)?.textContent?.trim()||'')+'）');
    const keyed=direct.map(card=>({card,key:compareCardKey(card)}));
    const order={attack:0,attackPct:1,damagePct:2,bossAttackPct:3,finalDamagePct:4};
    const general=keyed.filter(x=>Object.hasOwn(order,x.key)).sort((a,b)=>order[a.key]-order[b.key]).map(x=>x.card);
    const ied=keyed.filter(x=>x.key==='iedSourcePct').map(x=>x.card);
    const maxDamage=keyed.filter(x=>x.key==='maxDamage').map(x=>x.card);
    const other=keyed.filter(x=>!Object.hasOwn(order,x.key)&&x.key!=='iedSourcePct'&&x.key!=='maxDamage').map(x=>x.card);
    const product=document.createElement('div'); product.className='ux-compare-product';

    const normal=makeCompareSection('ux-compare-general','一般能力','常用能力提升後，傷害增加多少');
    general.forEach(card=>{ compactGeneralCompareCard(card); normal.body.appendChild(card); });
    if(!general.length){
      const empty=document.createElement('div'); empty.className='ux-compare-empty'; empty.textContent='目前沒有可計算的一般能力。'; normal.body.appendChild(empty);
    }
    product.appendChild(normal.section);

    if(ied.length || fieldValue('iedPct')!==null){
      const special=makeCompareSection('ux-compare-special','特殊能力','無視防禦率來源替換');
      special.body.appendChild(buildIedReplacementTool());
      product.appendChild(special.section);
    }

    const burst=makeCompareSection('ux-compare-burst','傷害上限','最大傷害');
    const whole=maxDamage.find(card=>card.classList.contains('whole-burst-maxdamage'));
    if(whole){
      whole.classList.add('ux-whole-burst-card');
      const rank=$('.result-rank',whole); if(rank) setText(rank,'傷害上限');
      const plan=$('.result-plan',whole); if(plan) setText(plan,'最大傷害');
      productizeWholeBurstCard(whole);
      burst.body.appendChild(whole);
    } else {
      const fallback=document.createElement('div'); fallback.className='ux-compare-burst-fallback';
      fallback.innerHTML='<strong>完成完整爆發後自動判讀</strong><span>建立「無增傷基準 → 完整爆發」後，這裡會顯示提高最大傷害可釋放的爆發空間。</span>';
      burst.body.appendChild(fallback);
      maxDamage.forEach(card=>{
        const rank=$('.result-rank',card); if(rank) setText(rank,'進階校準');
        demoteCompareDetail(card);
        const detail=makeDetails('ux-compare-fallback-details','單技能手動校準',false);
        detail.appendChild(card); burst.body.appendChild(detail);
      });
    }
    product.appendChild(burst.section);

    if(other.length){
      const extra=makeDetails('ux-compare-extra-details','其他自訂比較',false);
      const body=document.createElement('div'); body.className='ux-compare-extra-body'; extra.appendChild(body);
      other.forEach(card=>{ demoteCompareDetail(card); body.appendChild(card); });
      product.appendChild(extra);
    }

    cards.replaceChildren(product);
    const best=$('#bestResultBadge'); if(best) best.hidden=!best.textContent.trim();
    const subtitle=$('#resultsSubtitle'); if(subtitle) subtitle.hidden=true;
    const heading=$('#calcSection .section-heading h2'); if(heading) setText(heading,'未卡頂傷害增幅');
    const sub=$('#calcSection .ux-section-subtitle'); if(sub) setText(sub,'比較能力提升');
  }

  function friendlyBattleStatus(text){
    const t=String(text||'').trim();
    if(!t) return '已解析';
    if(/FULL CAP|穩頂|完全卡頂/.test(t)) return '明顯卡頂';
    if(/PARTIAL CAP|部分/.test(t)) return '部分卡頂';
    if(/浮動過寬/.test(t)) return '暫無法判定';
    if(/可用但建議確認/.test(t)) return '可參考';
    if(/資料不足|不足/.test(t)) return '資料不足';
    if(/未卡頂|OPEN/.test(t)) return '未卡頂';
    return t.replace(/\s*·.*$/,'');
  }

  function polishBattlePairFileLabels(){
    [['#battleBaselinePairFiles','無增傷基準'],['#battleBurstPairFiles','完整爆發']].forEach(([sel,label])=>{
      const el=$(sel); if(!el) return;
      const raw=(el.dataset.uxRawFiles||el.textContent||'').trim();
      const current=(el.textContent||'').trim();
      if(/^已選\s*\d+\s*張：/.test(current)) el.dataset.uxRawFiles=current;
      const source=(el.dataset.uxRawFiles||current).trim();
      const m=source.match(/^已選\s*(\d+)\s*張/);
      if(m){
        el.title=source;
        setText(el,`已選 ${m[1]} 張圖片`);
      } else if(/尚未選擇/.test(current)) {
        el.removeAttribute('title');
      }
      el.setAttribute('aria-label',`${label}：${m?`已選 ${m[1]} 張圖片`:'尚未選擇圖片'}`);
    });
  }

  function polishHexaPlayerCopy(body){
    const route=$('.hexa-player-route-view',body); if(!route) return;
    $$('.hexa-player-route-stats > span',route).forEach(stat=>{
      const label=$('small',stat); if(!label) return;
      const t=(label.textContent||'').trim();
      const map={'顯示節點':'路線階段','真實升級':'升級次數','全部升滿成本':'升滿總成本','固定機體總增幅':'預估總增幅'};
      if(map[t]) setText(label,map[t]);
    });
    const mode=$('.hexa-player-route-mode',route);
    if(mode){
      const b=$('b',mode),span=$('span',mode);
      const t=b?.textContent||'';
      if(span){
        if(/碎片/.test(t)) setText(span,'依每份碎片可換得的傷害提升排序；大氣息只顯示需求。');
        else setText(span,'依每份大氣息可換得的傷害提升排序；碎片只顯示需求。');
      }
    }
    const foot=$('.hexa-player-route-foot',route);
    const footParts=foot?$$(':scope > span',foot):[];
    if(footParts[0]){
      const b=$('b',footParts[0]); if(b) setText(b,'路線說明：');
    }
    const techBody=$('.ux-hexa-technical-body',body);
    if(footParts[1] && techBody && !$('.ux-hexa-confidence-note',techBody)){
      const note=document.createElement('div'); note.className='ux-hexa-confidence-note';
      note.appendChild(footParts[1]); techBody.appendChild(note);
    }
  }

  function syncBattleWorkflow(){
    const flow=battleWorkflowState();
    const baseCard=$('[data-ux-battle-step="baseline"]');
    const burstCard=$('[data-ux-battle-step="burst"]');
    const save=$('[data-ux-battle-step1-save]');
    const uploadBase=$('[data-ux-battle-step1-upload]');
    const startBurst=$('[data-ux-battle-step2-start]');
    const uploadBurst=$('[data-ux-battle-step2-upload]');
    baseCard?.classList.toggle('is-done',flow.baselineReady);
    baseCard?.classList.toggle('is-active',!flow.baselineReady);
    burstCard?.classList.toggle('is-done',flow.fullBurstReady);
    burstCard?.classList.toggle('is-active',flow.baselineReady&&!flow.fullBurstReady);
    burstCard?.classList.toggle('is-locked',!flow.baselineReady);

    if(flow.baselineReady){
      setText($('#uxBattleBaselineStepTitle'),`已完成${flow.baselineCount?` · ${flow.baselineCount} 個傷害來源`:''}`);
      setText($('#uxBattleBaselineStepCopy'),'這份資料只做卡頂基準，不會拿來當完整爆發的傷害占比。');
      if(uploadBase) uploadBase.hidden=true;
      if(save) save.hidden=true;
    } else if(flow.currentCount){
      setText($('#uxBattleBaselineStepTitle'),`目前已載入 ${flow.currentCount} 個傷害來源`);
      setText($('#uxBattleBaselineStepCopy'),'確認這場是「無增傷技能」後，儲存為基準。');
      if(uploadBase) uploadBase.hidden=true;
      if(save){ save.hidden=false; save.disabled=$('#battleSaveNoBurstBtn')?.disabled===true; }
    } else {
      setText($('#uxBattleBaselineStepTitle'),'先上傳無增傷戰鬥');
      setText($('#uxBattleBaselineStepCopy'),'關閉增傷技能，以相同目標完成一場戰鬥分析。');
      if(uploadBase) uploadBase.hidden=false;
      if(save) save.hidden=true;
    }

    if(!flow.baselineReady){
      setText($('#uxBattleBurstStepTitle'),'完成步驟 1 後再上傳');
      setText($('#uxBattleBurstStepCopy'),'完整爆發會用於技能占比、最大傷害與六轉效益。');
      if(startBurst) startBurst.hidden=true;
      if(uploadBurst) uploadBurst.hidden=true;
    } else if(flow.sameDataset){
      setText($('#uxBattleBurstStepTitle'),'基準已保存，下一步上傳完整爆發');
      setText($('#uxBattleBurstStepCopy'),'按下一步會清除目前這場畫面資料；已保存的無增傷基準不會被刪除。');
      if(startBurst){ startBurst.hidden=false; setText(startBurst,'下一步：上傳完整爆發'); }
      if(uploadBurst) uploadBurst.hidden=true;
    } else if(!flow.currentCount){
      setText($('#uxBattleBurstStepTitle'),'等待完整爆發');
      setText($('#uxBattleBurstStepCopy'),'開啟平常爆發使用的增傷技能，再上傳戰鬥分析。');
      if(startBurst){ startBurst.hidden=false; setText(startBurst,'上傳完整爆發'); }
      if(uploadBurst) uploadBurst.hidden=true;
    } else {
      setText($('#uxBattleBurstStepTitle'),`已完成 · ${flow.currentCount} 個傷害來源`);
      setText($('#uxBattleBurstStepCopy'),'這場會用於技能占比、最大傷害與六轉配點。');
      if(startBurst) startBurst.hidden=true;
      if(uploadBurst) uploadBurst.hidden=false;
    }
  }

  function polishBattleRowDetails(row){
    const detail=$('.battle-row-details',row);
    if(!detail) return;
    const summary=$(':scope > summary',detail);
    if(summary) setText(summary,'傷害數值');
    if(detail.dataset.uxPlayerDetail==='1') return;

    const directSpans=$$(':scope > span',detail);
    if(!directSpans.length) return;
    const raw=directSpans[0].textContent||'';
    const min=(raw.match(/Min\s*([^·]+)/i)||[])[1]?.trim();
    const max=(raw.match(/Max\s*([^·]+)/i)||[])[1]?.trim();
    const avg=(raw.match(/平均\s*([^·]+)/)||[])[1]?.trim();
    if(min || avg || max){
      const metrics=document.createElement('div');
      metrics.className='ux-skill-player-metrics';
      metrics.innerHTML=`${min?`<span><small>最低</small><b>${min}</b></span>`:''}${avg?`<span><small>平均</small><b>${avg}</b></span>`:''}${max?`<span><small>最高</small><b>${max}</b></span>`:''}`;
      summary?.after(metrics);
    }

    const evidence=document.createElement('details');
    evidence.className='ux-skill-judgement-details';
    evidence.innerHTML='<summary>查看判定依據</summary><div class="ux-skill-judgement-body"></div>';
    const body=$('.ux-skill-judgement-body',evidence);
    directSpans.forEach(span=>{
      span.innerHTML=span.innerHTML
        .replace(/\bMin\b/g,'最低')
        .replace(/\bMax\b/g,'最高')
        .replace(/\bIED\b/g,'無視防禦率')
        .replace(/\bUI\b/g,'角色面板');
      body.appendChild(span);
    });
    detail.appendChild(evidence);
    detail.dataset.uxPlayerDetail='1';
  }

  function battleCellValue(row,key){
    const input=$(`[data-mb-num="${key}"]`,row);
    const raw=String(input?.value??'').trim();
    if(raw==='') return '—';
    const n=Number(raw);
    return Number.isFinite(n)?n.toLocaleString('zh-TW',{minimumFractionDigits:key==='damageShare'?2:0,maximumFractionDigits:2}):raw;
  }

  function compactBattleDamage(value){
    if(value===null || value===undefined || String(value).trim()==='') return '—';
    const n=Number(String(value??'').replace(/,/g,''));
    if(!Number.isFinite(n)) return '—';
    const abs=Math.abs(n);
    if(abs>=1e9) return `${(n/1e9).toLocaleString('zh-TW',{maximumFractionDigits:2})}B`;
    if(abs>=1e6) return `${(n/1e6).toLocaleString('zh-TW',{maximumFractionDigits:2})}M`;
    if(abs>=1e3) return `${(n/1e3).toLocaleString('zh-TW',{maximumFractionDigits:2})}K`;
    return n.toLocaleString('zh-TW',{maximumFractionDigits:0});
  }

  function battleTimeText(value){
    if(value===null || value===undefined || String(value).trim()==='') return '—';
    const sec=Number(value);
    if(!Number.isFinite(sec)||sec<0) return '—';
    const whole=Math.round(sec);
    const m=Math.floor(whole/60),s=whole%60;
    return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }

  function battleHeaderSnapshot(){
    const editor=$('#battleRows .manual-battle-editor');
    const raw=key=>editor?.querySelector(`[data-key="${key}"]`)?.value;
    const totalRaw=raw('totalDamage'), timeRaw=raw('battleTimeSec'), dpsRaw=raw('dps');
    const dpsMissing=dpsRaw===null || dpsRaw===undefined || String(dpsRaw).trim()==='';
    const totalPresent=totalRaw!==null && totalRaw!==undefined && String(totalRaw).trim()!=='';
    const total=Number(totalRaw), seconds=Number(timeRaw);
    const average=dpsMissing && totalPresent && Number.isFinite(total) && total>=0 && Number.isFinite(seconds) && seconds>0 ? total/seconds : null;
    return {
      time:battleTimeText(timeRaw),
      total:compactBattleDamage(totalRaw),
      dps:compactBattleDamage(average!==null?average:dpsRaw),
      dpsDerived:average!==null
    };
  }

  function syncBattleFormalCaps(rowEls){
    const debug=window.__GMSMDebug, presenter=window.GMSMBattleCapPresentationV01;
    if(!presenter) return;
    let shadow=null,state=null;
    try { shadow=debug?.unifiedShadowSnapshot?.(); state=debug?.getBattleState?.(); } catch(_) {}
    window.GMSMBattleContextPresentationV01?.update(state,shadow);
    const known=cell=>cell?.availability==='KNOWN' && typeof cell.value==='number' && Number.isFinite(cell.value)?cell.value:null;
    const character=shadow?.character, context=shadow?.calculationContext;
    const job=character?.canonicalJobId?.availability==='KNOWN'?character.canonicalJobId.value:'';
    const values={maxDamage:known(character?.fields?.maxDamage),iedPct:known(character?.fields?.iedPct)};
    const targetDefensePct=known(context?.targetDefense);
    const panelReady=Boolean(job) && values.maxDamage!==null && targetDefensePct!==null && (Number(targetDefensePct)===0 || values.iedPct!==null);
    let originKey='';
    try { originKey=debug?.hexaEngine?.()?.allCoreDefinitions?.(job)?.find(core=>core.hexaType==='HEXA_ORIGIN')?.coreKey||''; } catch(_) {}
    rowEls.forEach((element,index)=>{
      const row=state?.rows?.[index];
      let effect=null,internalAssessment=null;
      if(panelReady && row){ try { internalAssessment=(debug?.battleAssessmentCached||debug?.battleAssessment)?.(row)||null; effect=internalAssessment?.skillEffect||null; } catch(_) {} }
      const familyEffect=presenter.confirmedFamilyEffect?.(row?.battleCanonicalName||row?.manualName||$('.battle-name-line strong',element)?.textContent?.replace(/^#\d+\s*/,''),job,window.GMSMSiaSkillEffectsV01);
      if(familyEffect && !effect?.record?.capAutoApply)effect=familyEffect;
      const record=effect?.record;
      let effectReady=Boolean(record && (record.capAutoApply===true || record.independentDamageSource===true));
      let effectReason='待確認此技能的上限效果，暫不假設額外無視為0';
      let effectReasonCode='skill-effects';
      if(record?.capAutoApply===false && record.note) effectReason=`已辨識技能名稱，但尚未確認此技能適用的額外無視效果，暫不自動套用，也不假設為 0。資料註記：${record.note}`;
      if(record?.originCore){
        const level=character?.hexaLevels?.[originKey];
        // C1/C2: UNKNOWN current Origin level is not Lv1 and cannot provide an
        // exact IED/effective-cap input.  Keep raw Battle evidence visible but
        // hold the formal skill-cap result pending until the level is KNOWN.
        const currentCell=level?.currentLevelCell;
        if(currentCell?.state!=='KNOWN'){
          effectReady=false;effectReasonCode='origin-level';effectReason='需要先確認目前起源核心等級，才能套用該等級的 IED／BOSS 效果與有效傷害上限。';
        }
      }
      const skillIED=known(context?.skillFields?.skillIEDPct)??0;
      let extra=record?.capAutoApply===true?effect?.iedPct:0;
      const overrides=window.GMSMBattleContextPresentationV01?.getOverrides(row)||{};
      if(typeof overrides.skillIEDPct==='number'){extra=overrides.skillIEDPct;effectReady=true;}
      if(extra!==0 && (typeof extra!=='number' || !Number.isFinite(extra))){effectReady=false;effectReason='待確認技能額外無視';}
      if(row?.job && job && row.job!==job){effectReady=false;effectReasonCode='conditions';effectReason='技能職業與目前角色不一致，請重新辨識戰鬥資料';}
      const input={jobReady:Boolean(job),values,targetDefensePct,skillIEDPct:skillIED,sampleConfirmed:overrides.sampleConfirmed===true,manualEffect:typeof overrides.skillIEDPct==='number',extraIEDSourcesPct:typeof extra==='number' && extra>0?[extra]:[],effectReady,effectReason,effectReasonCode,effectSource:record?.capAutoApply?record.effectSource:'',effectIEDPct:extra,targetConsistency:internalAssessment?.targetConsistency||null};
      const result=presenter.evaluate(row,input,window.GMSMEfficiencyEngine);
      battleFormalCaps.set(element,window.GMSMBattleContextPresentationV01?.gate(result)||result);
    });
  }

  function battleSkillSnapshot(row,index){
    const rawName=$('.battle-name-line strong',row)?.textContent?.trim()||`技能 ${index+1}`;
    const nameInput=$('[data-mb-name]',row);
    const userEdited=nameInput && nameInput.value!==nameInput.defaultValue;
    const name=(userEdited ? nameInput.value.trim()||`技能 ${index+1}` : rawName).replace(/^#\d+\s*/,'');
    const primary=$('.battle-row-primary-metrics',row)?.textContent||'';
    const shareInput=$('[data-mb-num="damageShare"]',row);
    const hasShare=shareInput && shareInput.value.trim()!=='' && Number.isFinite(Number(shareInput.value));
    const fallbackShare=(primary.match(/占比\s*(?:≈\s*)?([\d.]+)%/)||[])[1];
    const share=hasShare ? `${battleCellValue(row,'damageShare')}%` : fallbackShare!==undefined && Number.isFinite(Number(fallbackShare))?`${Number(fallbackShare).toFixed(2)}%`:'—';
    const cumulative=(primary.match(/累積\s*([^·]+)/)||[])[1]?.trim()||'—';
    const badge=$('.battle-row-badge',row)?.textContent?.trim()||'';
    return {
      sourceIndex:index,
      name,
      nameReview:window.GMSMBattleNameReviewV01?.get(index),
      share,
      shareNum:Number.isFinite(Number.parseFloat(share))?Number.parseFloat(share):-1,
      cumulative,
      min:compactBattleDamage($('[data-mb-num="min"]',row)?.value),
      avg:compactBattleDamage($('[data-mb-num="avg"]',row)?.value),
      max:compactBattleDamage($('[data-mb-num="max"]',row)?.value),
      minExact:battleCellValue(row,'min'),
      avgExact:battleCellValue(row,'avg'),
      maxExact:battleCellValue(row,'max'),
      hits:battleCellValue(row,'hits'),
      uses:battleCellValue(row,'uses'),
      status:battleFormalCaps.get(row)?.label||friendlyBattleStatus(badge)||'—',
      statusReason:battleFormalCaps.get(row)?.reason||badge,
      statusPending:battleFormalCaps.get(row)?.code==='unknown',
      statusManual:Boolean(battleFormalCaps.get(row)?.playerConfirmed),
      statusKnown:['stable-cap','partial-cap','uncapped'].includes(battleFormalCaps.get(row)?.code),
      statusShort:window.GMSMBattleContextPresentationV01?.reasonInfo(battleFormalCaps.get(row))?.label||''
    };
  }

  let battleNameCh=null;
  function addBattleSessionRow(){
    const details=$('.ux-battle-rows-details'),button=$('#battleRows > .manual-battle-editor .mb-add');
    if(details?.dataset.editScope!=='session' || !details.classList.contains('ux-editing') || !button)return false;
    button.click();scheduleSync();return true;
  }

  function prepareBattleSessionEditor(details){
    const desktop=Boolean(window.matchMedia?.('(min-width: 701px)').matches);
    const session=details.dataset.editScope==='session' && details.classList.contains('ux-editing');
    const add=$('[data-ux-battle-add-row]',details),header=$('#battleRows > .manual-battle-editor');
    if(add)add.hidden=!(desktop && session && header?.querySelector('.mb-add'));
    if(!desktop || !session || !header)return;
    for(const [key,label] of [['battleTimeSec','戰鬥時間（秒）'],['totalDamage','綜合傷害'],['dps','平均 DPS']]){
      const parent=header.querySelector(`[data-key="${key}"]`)?.closest('label'),text=parent?.firstChild;
      if(text?.nodeType===3 && text.nodeValue.trim()!==label)text.nodeValue=label+' ';
    }
  }

  function prepareBattleNumericEditor(row){
    if(!window.matchMedia?.('(min-width: 701px)').matches)return;
    const keys=['damageShare','max','min','avg','hits','uses'],editor=$('.manual-battle-row-editor',row);
    const inputs=keys.map(key=>$(`[data-mb-num="${key}"]`,row)).filter(Boolean);
    for(const input of inputs){
      if(input.dataset.uxNumericPresented || input.dataset.uxNumericEdited)continue;
      input.dataset.uxNumericPresented='1';input.title=input.value;
      const key=input.dataset.mbNum,raw=input.value.trim(),value=Number(raw);
      if(raw!=='' && Number.isFinite(value) && !['hits','uses'].includes(key)){
        input.value=String(Number(value.toFixed(2)));input.step='0.01';
      }
    }
    if(editor?.querySelectorAll && editor.appendChild){
      const current=Array.from(editor.querySelectorAll('[data-mb-num]')).map(input=>input.dataset.mbNum).join(',');
      if(current!==keys.join(',')){
        for(const input of inputs)editor.appendChild(input.closest('label'));
        const deleteButton=$('[data-mb-delete]',editor);if(deleteButton)editor.appendChild(deleteButton);
      }
    }
  }
  const manualSkillModes=new WeakMap();
  let manualSkillCatalogJob=null,manualSkillCatalog=[],manualSkillGroups=[];
  function prepareManualBattleSkillPicker(row,index){
    const details=$('.ux-battle-rows-details'),debug=window.__GMSMDebug;
    if(!window.matchMedia?.('(min-width: 701px)').matches || !details?.classList.contains('ux-editing') || !['session','row'].includes(details.dataset.editScope))return;
    const state=debug?.getBattleState?.(),runtimeRow=state?.rows?.[index];
    if(!runtimeRow)return;
    const input=$('[data-mb-name]',row),editor=$('.manual-battle-row-editor',row),job=$('#jobSelect')?.value||'';
    if(!input || !editor || !job)return;
    if(manualSkillCatalogJob!==job){
      const scope=debug?.battleDictionaryScope?.({caller:'manual-skill-picker',reason:'manual selected job skills',phase:'manual editor'});
      // Selection classifications remain review metadata until the M/Excel review is complete.
      manualSkillCatalog=[...new Set((scope?.primarySkills||[]).map(skill=>String(skill.skillName||'').trim()).filter(Boolean))];
      manualSkillGroups=window.GMSMMenuOrderV01?.skillGroups(scope?.primarySkills||[],job)||[{label:'職業技能',names:manualSkillCatalog}];
      manualSkillCatalog=manualSkillGroups.flatMap(group=>group.names);
      manualSkillCatalogJob=job;
    }
    if(!manualSkillCatalog.length)return;
    let picker=$('.ux-battle-manual-skill-picker',editor);
    if(!picker){
      picker=document.createElement('label');picker.className='ux-battle-manual-skill-picker';picker.appendChild(document.createTextNode('技能資料庫 / 自訂名稱'));
      const select=document.createElement('select');select.setAttribute('aria-label','選擇技能或自訂名稱');
      const placeholder=document.createElement('option');placeholder.value='';placeholder.textContent='請選擇技能';select.appendChild(placeholder);
      for(const item of manualSkillGroups){
        const group=document.createElement('optgroup');group.label=item.label;
        for(const name of item.names){const option=document.createElement('option');option.value=name;option.textContent=name;group.appendChild(option);}
        select.appendChild(group);
      }
      const custom=document.createElement('option');custom.value='__custom__';custom.textContent='自訂名稱';select.appendChild(custom);
      picker.appendChild(select);editor.insertBefore(picker,input.closest('label'));
      select.addEventListener('change',()=>{
        if($('#jobSelect')?.value!==job || window.GMSMOcrOperationPresentationV01?.getOwner?.() || debug.getBattleState().recognitionRunning){prepareManualBattleSkillPicker(row,index);return;}
        if(select.value==='__custom__'){
          if(!window.GMSMBattleManualSkillV01?.useCustom(index))return;
          manualSkillModes.set(runtimeRow,{job,mode:'custom'});editor.dataset.manualSkillMode='custom';input.focus();scheduleSync();
        }else if(manualSkillCatalog.includes(select.value)){
          if(window.GMSMBattleManualSkillV01?.select(index,select.value)){manualSkillModes.set(runtimeRow,{job,mode:'database'});scheduleSync();}
        }
      });
    }
    const saved=manualSkillModes.get(runtimeRow),accepted=runtimeRow.dictionaryAccepted?.skillName;
    const mode=accepted && manualSkillCatalog.includes(accepted)?'database':saved?.job===job?saved.mode:runtimeRow.manualName?'custom':'database';
    editor.dataset.manualSkillMode=mode;
    const select=$('select',picker),value=mode==='custom'?'__custom__':manualSkillCatalog.includes(accepted)?accepted:'';
    if(select.value!==value)select.value=value;
    const note=$('.ux-battle-name-reference',editor);
    if(note)setText(note,mode==='custom'?'名稱來源：自訂名稱 · 未配對時無法對應六轉技能':accepted?'名稱來源：技能資料庫':`名稱待核對 · 原始辨識：${runtimeRow.name||'—'} · 請選擇技能或自訂名稱`);
    window.GMSMMenuPickerV01?.enhance(select);
  }

  function prepareBattleNameEditor(row,index){
    const input=$('[data-mb-name]',row), editor=$('.manual-battle-row-editor',row);
    if(!input || !editor) return;
    if(input.dataset.uxOriginalName===undefined) input.dataset.uxOriginalName=input.defaultValue;
    const edited=input.value!==input.defaultValue;
    const current=battleSkillSnapshot(row,index).name;
    // Prefill presentation only: no input/change events, no runtime identity update.
    if(!edited && input.value!==current){ input.value=current; input.defaultValue=current; }
    let note=$('.ux-battle-name-reference',editor);
    if(!note){
      note=document.createElement('div'); note.className='ux-battle-name-reference';
      input.closest('label').after(note);
    }
    const source=edited?'玩家手動修正':$('.battle-msm-lock',row)?'技能資料庫':$('.battle-name-confidence',row)?.textContent?.trim()||'目前辨識結果';
    const original=input.dataset.uxOriginalName||'—';
    if(!editor.dataset?.manualSkillMode)setText(note,`名稱來源：${source}${original!==current?` · 原始辨識：${original}`:''}`);
    if(battleNameCh===null){const names=window.GMSMBattleSkillDictionary?.skills?.map(item=>item.skillName)||[];battleNameCh=Math.max(31,...names.map(name=>Array.from(name||'').reduce((width,ch)=>width+(ch.codePointAt(0)>255?2:1),0)))+3;}
    input.style?.setProperty('--battle-name-ch',String(battleNameCh));
    prepareBattleNumericEditor(row);
    prepareManualBattleSkillPicker(row,index);
  }

  function openBattleRowEditor(index){
    const details=$('.ux-battle-rows-details');
    if(!details) return;
    if(details.open && details.classList.contains('ux-editing') && details.dataset.editScope==='row' && details.dataset.sourceIndex===String(index)){
      closeBattleEditor();
      return;
    }
    window.GMSMBattleEvidencePresentationV01?.select(index);
    dockBattleEditor(details,index);
    details.hidden=false;
    details.open=true; details.dataset.userToggled='1'; details.classList.add('ux-editing');
    details.dataset.editScope='row';
    details.dataset.sourceIndex=String(index);
    const rows=battleSourceRows(); const target=rows[index];
    if(target){
      rows.forEach(row=>row.classList.remove('ux-battle-edit-target'));
      target.classList.add('ux-battle-edit-target');
      prepareBattleNameEditor(target,index);
      const snap=battleSkillSnapshot(target,index);
      const summary=$(':scope > summary',details); if(summary) setText(summary,`修正技能 · ${snap.name}`);
      requestAnimationFrame(()=>{
        details.scrollIntoView({behavior:'smooth',block:'start'});
        target.querySelector('.manual-battle-row-editor input:not([type="hidden"])')?.focus?.({preventScroll:true});
      });
    } else details.scrollIntoView({behavior:'smooth',block:'start'});
  }

  function battleSkillTableHTML(rows){
    if(!rows.length)return '<div class="ux-battle-top-empty">上傳完整爆發後，這裡會列出全部技能資料。</div>';
    const desktop=Boolean(window.matchMedia?.('(min-width: 701px)').matches),tag=desktop?'td':'span';
    const sharedRole=desktop && rows.every(x=>x.statusPending && x.statusShort==='需補角色能力');
    const columns=['技能','占比','累積傷害','最大傷害','最小傷害','平均傷害','段數','次數','穩頂分析','修正'];
    const header=columns.map(label=>desktop?`<th scope="col" role="columnheader">${label}</th>`:`<span role="columnheader">${label}</span>`).join('');
    const body=rows.map((x,rank)=>{
      const reasonButton=!sharedRole && (x.statusPending||x.statusManual||(desktop&&x.statusKnown));
      const status=reasonButton?`<button type="button" class="ux-battle-reason-button" data-battle-reason-index="${x.sourceIndex}" aria-label="查看 ${esc(x.name)} 的${x.statusPending?'待判定原因':'判定依據'}" aria-controls="uxBattleCapDetail">${esc(x.statusPending?x.statusShort||x.status:x.status)} <span aria-hidden="true">›</span></button>`:esc(sharedRole?x.statusShort:x.status);
      const nameReview=x.nameReview?.pending?`<button type="button" class="ux-battle-row-edit ux-battle-name-review-tag" data-battle-source-index="${x.sourceIndex}" title="${esc(x.nameReview.reason)}" aria-label="核對 ${esc(x.name)} 的技能名稱">名稱待核對</button>`:'';
      const cells=[`<div class="ux-battle-compact-skill"><span>${rank+1}</span><b title="${esc(x.name)}">${esc(x.name)}</b>${nameReview}</div>`,esc(x.share),esc(x.cumulative),esc(x.max),esc(x.min),esc(x.avg),esc(x.hits),esc(x.uses),status,`<button type="button" class="ux-battle-row-edit" data-battle-source-index="${x.sourceIndex}" aria-label="修正 ${esc(x.name)}">修正</button>`];
      const titles=[x.name,x.share,x.cumulative,x.maxExact,x.minExact,x.avgExact,x.hits,x.uses,x.statusReason||x.status,''];
      const markup=cells.map((cell,i)=>`<${tag} role="cell" class="${i===1?'ux-battle-compact-share':i===8?'ux-battle-cap-pill':i===9?'ux-battle-edit-cell':''}" title="${esc(titles[i])}">${cell}</${tag}>`).join('');
      return desktop?`<tr class="ux-battle-compact-row" role="row" data-battle-table-source-index="${x.sourceIndex}">${markup}</tr><tr class="ux-battle-inline-row" hidden><td colspan="10" data-battle-inline-index="${x.sourceIndex}"></td></tr>`:`<div class="ux-battle-compact-row" role="row">${markup}</div>`;
    }).join('');
    return desktop?`<table class="ux-battle-fluid-table" aria-label="全部技能辨識結果" aria-colcount="10" aria-rowcount="${rows.length+1}"><thead><tr role="row">${header}</tr></thead><tbody>${body}</tbody></table>`:`<div class="ux-battle-compact-table" role="table" aria-label="全部技能辨識結果" aria-colcount="10" aria-rowcount="${rows.length+1}"><div class="ux-battle-compact-head" role="row">${header}</div>${body}</div>`;
  }

  function syncBattleSkillTable(rowEls){
    closeMissingBattleEditor(rowEls);
    const wrap=$('#uxBattleSkillTable'); if(!wrap) return;
    const rows=rowEls.map((row,index)=>battleSkillSnapshot(row,index)).sort((a,b)=>b.shareNum-a.shareNum||a.sourceIndex-b.sourceIndex);
    const pendingNames=rows.filter(row=>row.nameReview?.pending);
    let nameNotice=$('#uxBattleNameNotice');
    const head=$('.ux-battle-player-head'),actions=$('.ux-battle-player-actions',head);
    if(!nameNotice && head && actions){
      nameNotice=document.createElement('div');nameNotice.id='uxBattleNameNotice';nameNotice.className='ux-battle-name-notice';nameNotice.setAttribute('role','status');
      nameNotice.innerHTML='<span></span><button type="button" class="ux-battle-row-edit">核對名稱</button>';head.insertBefore(nameNotice,actions);
    }
    if(nameNotice){
      nameNotice.hidden=!pendingNames.length;
      setText($('span',nameNotice),`${pendingNames.length} 個技能名稱待核對`);
      const button=$('button',nameNotice);if(button)button.dataset.battleSourceIndex=String(pendingNames[0]?.sourceIndex??'');
      nameNotice.title='傷害數值已保留；請核對名稱，以正確對應六轉技能。';
    }
    setText($('#uxBattleSkillCount'),rows.length?`${rows.length} 個技能`:'等待資料');
    setText($('#uxBattleSkillTitle'),rows.length?`${rows.length} 個技能`:'技能資料');
    setText($('.ux-battle-player-head > div:first-child > small'),window.matchMedia?.('(min-width: 701px)').matches?'依本場樣本判定':'戰鬥分析結果');
    const markup=battleSkillTableHTML(rows);
    if(markup!==battleTableMarkup){
      const editor=$('.ux-battle-rows-details');
      if(editor && wrap.contains(editor))restoreBattleEditor(editor);
      window.GMSMBattleContextPresentationV01?.releaseRowDetail();
      wrap.innerHTML=markup;
      battleTableMarkup=markup;
    }
  }

  function friendlyBattleProgressStage(text=''){
    const raw=String(text||'').trim();
    if(!raw) return '';
    if(/無增傷基準/.test(raw)) return '正在分析無增傷基準的技能與傷害數值…';
    if(/完整爆發/.test(raw)) return '正在分析完整爆發的技能與傷害數值…';
    if(/post processing|dictionary|resolver|模型|skill name/i.test(raw)) return '正在整理技能名稱與辨識結果…';
    if(/OCR|Tesseract|Paddle|辨識/i.test(raw)) return '正在辨識技能與傷害數值…';
    return raw.replace(/post processing:\s*/ig,'').replace(/job-scoped dictionary resolver\s*[·・]?\s*/ig,'').trim();
  }

  function syncBattleProgress(){
    const box=$('#uxBattleProgress'); if(!box) return;
    const pairStatus=$('#battlePairStatus'), legacyStatus=$('#battleStatus');
    const analyze=$('#battlePairAnalyzeBtn'), recognize=$('#battleRecognizeBtn');
    const pairRunning=Boolean((analyze?.textContent||'').includes('正在分析')||pairStatus?.classList.contains('working'));
    const legacyRunning=Boolean((recognize?.textContent||'').includes('辨識中')||legacyStatus?.classList.contains('working'));
    const running=pairRunning||legacyRunning;
    const hasPairIssue=Boolean(pairStatus?.classList.contains('warn')||pairStatus?.classList.contains('danger'));
    const hasLegacyIssue=Boolean(legacyStatus?.classList.contains('warn')||legacyStatus?.classList.contains('danger'));
    const statusText=(pairRunning?pairStatus?.textContent:legacyRunning?legacyStatus?.textContent:hasPairIssue?pairStatus?.textContent:hasLegacyIssue?legacyStatus?.textContent:'')?.trim()||'';
    const completed=battleSourceRows().length>0 && !running;
    const blocked=!running&&!completed&&(hasPairIssue||hasLegacyIssue);
    if(pairStatus) pairStatus.hidden=running||blocked;
    if(completed){box.hidden=true;return;}
    if(!running&&!blocked){box.hidden=true;if(pairStatus)pairStatus.hidden=false;return;}
    box.hidden=false;
    const match=statusText.match(/(\d{1,3})%/); const pct=match?Math.max(0,Math.min(100,Number(match[1]))):null;
    const bar=$('#uxBattleProgressBar');
    box.classList.toggle('is-indeterminate',running&&pct===null);
    box.classList.toggle('is-complete',false);
    box.classList.toggle('is-blocked',blocked);
    if(bar) bar.style.width=blocked?'0%':pct!==null?`${pct}%`:'38%';
    setText($('#uxBattleProgressPct'),blocked?'!':pct!==null?`${pct}%`:'分析中');
    const bossBlocked=blocked && /BOSS|防禦率/.test(statusText);
    const stage=blocked?statusText:friendlyBattleProgressStage(statusText);
    const title=bossBlocked?'請先選擇本場 BOSS':blocked?'目前無法開始分析':/無增傷基準/.test(statusText)?'正在分析無增傷基準':/完整爆發/.test(statusText)?'正在分析完整爆發':'正在分析戰鬥資料';
    setText($('#uxBattleProgressTitle'),title);
    setText($('#uxBattleProgressStage'),blocked?(stage||'請確認戰鬥圖片、職業與必要的 BOSS 條件。'):(stage||'正在讀取圖片與辨識技能數值…'));
    const bossAction=$('#uxBattleProgressBossAction');
    if(bossAction) bossAction.hidden=!bossBlocked;
  }

  function battleCapSummary(rowEls){
    if(!rowEls.length) return '等待資料';
    if(rowEls.every(row=>battleFormalCaps.has(row))) return window.GMSMBattleCapPresentationV01.summary(rowEls.map(row=>battleFormalCaps.get(row)));
    const labels=rowEls.map(row=>friendlyBattleStatus($('.battle-row-badge',row)?.textContent?.trim()||''));
    const capped=labels.filter(x=>/卡頂|上限/.test(x)&&!/未卡頂|無明顯/.test(x)).length;
    const pending=labels.filter(x=>/資料不足|暫無法|等待|待判定|已解析|可參考/.test(x)).length;
    if(!capped) return pending===rowEls.length?'待判定':pending?`${pending} 項待判定`:'無明顯卡頂';
    if(pending) return `${capped} 項卡頂 · ${pending} 項待判定`;
    if(capped===rowEls.length) return '多項技能卡頂';
    return `${capped} 項需留意`;
  }

  function ensureBattleAdvancedSuite(){
    const shell=$('#uxBattleSection'); if(!shell) return;
    const diagnosticMode=new URLSearchParams(window.location?.search||'').get('diagnostics')==='1';
    if(shell.classList.contains('ux-battle-diagnostic-mode')!==diagnosticMode)shell.classList.toggle('ux-battle-diagnostic-mode',diagnosticMode);
    let suite=$('.ux-battle-advanced-suite',shell);
    if(!suite){
      suite=document.createElement('details');
      suite.className='ux-battle-advanced-suite';
      suite.innerHTML='<summary>無增傷基準管理</summary><div class="ux-battle-advanced-body"><details class="ux-battle-data-management"><summary>資料管理</summary><div class="ux-battle-management-body"></div></details><details class="ux-battle-diagnostics"><summary>辨識診斷</summary><p class="ux-battle-advanced-help">辨識有誤或需要回報問題時，再查看以下資料。</p><div class="ux-battle-diagnostics-body"></div></details></div>';
      shell.appendChild(suite);
    }
    const management=$('.ux-battle-management-body',suite),diagnostics=$('.ux-battle-diagnostics-body',suite);
    const mobileOriginal=!diagnosticMode && !window.matchMedia?.('(min-width: 701px)').matches;
    const engineeringCalibration=$('.manual-calibration',shell);
    if(engineeringCalibration) engineeringCalibration.hidden=!diagnosticMode;
    const managementParts=[
      $('.ux-battle-source',shell),
      $('.ux-battle-evidence-details',shell),
      diagnosticMode?engineeringCalibration:null,
      mobileOriginal?$('.ux-battle-preview-details',shell):null
    ].filter(Boolean);
    const diagnosticParts=[
      mobileOriginal?null:$('.ux-battle-preview-details',shell),
      $('.ux-battle-research-details',shell),
      $('#battleSessionSummary'),
      $('#battleCalibrationStatus')
    ].filter(Boolean);
    managementParts.forEach(part=>{ if(part.parentElement!==management) management.appendChild(part); });
    diagnosticParts.forEach(part=>{ if(part.parentElement!==diagnostics) diagnostics.appendChild(part); });
    if(!diagnosticMode){
      $('.ux-battle-data-management',suite).open=true;
      const evidence=$('.ux-battle-evidence-details',suite);if(evidence)evidence.open=true;
    }
    suite.hidden=!diagnosticMode && !$('#battleRows > .battle-row:not(.manual-battle-editor)') && $('#battleClearNoBurstBtn')?.disabled!==false;
  }

  function syncBattleAdvancedPresentation(){
    if(window.GMSMOcrOperationPresentationV01?.getOwner?.())return;
    const suite=$('.ux-battle-advanced-suite');if(!suite)return;
    const management=$('.ux-battle-management-body',suite),diagnostics=$('.ux-battle-diagnostics-body',suite);
    const dual=$('.battle-dual-calibration'),raw=$('#battleDualStatus'),rows=$('#battleDualSummary');
    if(dual && raw && rows){
      let status=$('.ux-battle-pair-status',dual);
      if(!status){status=document.createElement('p');status.className='ux-battle-pair-status';$('.battle-dual-heading',dual)?.after(status);}
      const source=raw.textContent.trim(),paired=raw.classList.contains('ok') && /^✓/.test(source);
      const diagnosticMode=$('#uxBattleSection')?.classList.contains('ux-battle-diagnostic-mode');
      setText(status,paired?(diagnosticMode?source.split('；HEXA')[0].replace('✓ 兩場戰鬥分析已配對','兩場資料已配對'):'兩場資料已配對，可繼續查看六轉分析。'):source);
      status.dataset.state=paired?'ok':raw.classList.contains('danger')?'danger':'pending';
      setText($('.battle-dual-pill',dual),paired?'兩場資料已配對':raw.classList.contains('danger')?'條件需核對':'尚待配對');
      setText($('.battle-dual-heading strong',dual),'已儲存的無增傷基準');
      setText($('.battle-dual-heading small',dual),'系統會自動檢查這場資料並挑選可安全使用的效益基準；一般使用者不需手動選技能或輸入校準值。雙場上傳會自動保存。');
      setText($('#battleSaveNoBurstBtn'),'將本場設為無增傷基準');
      setText($('#battleClearNoBurstBtn'),'清除無增傷基準');
      let comparison=$('.ux-battle-pair-comparison',dual);
      if(!comparison){comparison=makeDetails('ux-battle-pair-comparison','兩場傷害對照',false);const help=document.createElement('p');help.className='ux-battle-advanced-help';help.textContent='這裡提供兩場平均傷害與模型對照；本場穩頂判定請查看上方技能表格。';comparison.appendChild(help);dual.appendChild(comparison);}
      if(rows.parentElement!==comparison)comparison.appendChild(rows);
      comparison.hidden=!rows.querySelector('.battle-dual-item');
      let report=$('.ux-battle-pair-diagnostic',diagnostics);
      if(!report){report=makeDetails('ux-battle-pair-diagnostic','兩場配對詳細資訊',false);const body=document.createElement('div');body.className='ux-battle-pair-diagnostic-body';report.appendChild(body);diagnostics.appendChild(report);}
      if(raw.parentElement!==report)report.appendChild(raw);
      const technical=$('.battle-dual-pairing-note',rows),reportBody=$('.ux-battle-pair-diagnostic-body',report),html=technical?.outerHTML||'';
      if(reportBody.dataset.html!==html){reportBody.dataset.html=html;reportBody.innerHTML=html;}
      let missing=$('.ux-battle-pair-missing',dual);
      if(!missing){missing=document.createElement('p');missing.className='ux-battle-advanced-help ux-battle-pair-missing';status.after(missing);}
      const unmatched=technical?$$(':scope > div',technical).filter(item=>/未配對\s*[1-9]\d*/.test($('b',item)?.textContent||'')).map(item=>item.textContent.trim()):[];
      setText(missing,unmatched.join('；'));missing.hidden=!unmatched.length;
    }
    const research=$('#battleResearchSummary');
    if(research){
      let needed=$('.ux-battle-needed-details',suite);
      if(!needed){needed=makeDetails('ux-battle-needed-details','技能模型核對（開發）',false);const help=document.createElement('p');help.className='ux-battle-advanced-help';help.textContent='這是資料庫模型的核對紀錄，不代表所有列出的技能都無法計算。是否可推薦，依各候選的升級效果、作用範圍及計算結果判定；結果有區間時保留區間，無法分出優劣時不下確定結論。';needed.appendChild(help);const list=document.createElement('ul');needed.appendChild(list);}
      if(needed.parentElement!==diagnostics)diagnostics.appendChild(needed);
      const rabbitRule=window.GMSMSiaSkillEffectsV01?.records?.find(record=>record.battleCanonicalName==='繁星 I - 兔子座VI')?.additionalEffects?.find(effect=>effect.source==='繁星強化 II' && effect.appliesToMasteryVI===false && effect.verification==='USER_CONFIRMED_IN_GAME_UI');
      if(rabbitRule){
        $$('.battle-research-missing',research).forEach(item=>{
          const name=$('.battle-research-item-head b',item.closest('li'))?.textContent||'',span=$('span',item);
          const obsolete=/兔子座VI/.test(name) && /105%.*double count/.test(span?.textContent||'');
          if(obsolete){setText($('b',item),'已確認：');setText(span,'兔子座 VI 不套用原技能「繁星強化 II」＋105%；被動超技能效果仍適用。');item.classList.remove('battle-research-missing');item.classList.add('battle-research-complete');}
        });
      }
      const missing=$$('.battle-research-missing',research).map(item=>{
        const entry=item.closest('li'),name=$('.battle-research-item-head b',entry)?.textContent||'技能';
        const text=($('span',item)?.textContent||'資料待補').replace(/\bSkillDamage\b/g,'技能傷害倍率').replace(/\bIED\b/g,'技能無視防禦').replace(/\bFinal\b/g,'最終傷害效果').replace(/\bHEXA\b/g,'六轉');
        return `${name}：${text}`;
      });
      const unresolved=$$('.battle-global-note.pending',research).map(item=>item.textContent.trim());
      const items=research.classList.contains('hidden')?[]:[...missing,...unresolved],html=items.map(text=>`<li>${esc(text)}</li>`).join(''),list=$('ul',needed);
      if(list.dataset.html!==html){list.dataset.html=html;list.innerHTML=html;}
      setText($(':scope > summary',needed),`技能模型核對（開發 · ${items.length} 項）`);
      needed.hidden=!items.length;
    }
  }

  function arrangeBattleDesktopCards(count){
    const shell=$('#uxBattleSection');if(!shell)return;
    let card=$('#uxBattleResultCard');
    if(!window.matchMedia?.('(min-width: 701px)').matches){
      const summary=$('#uxBattleSummaryGrid'),notice=$('#uxBattleCapNotice');
      if(card && summary && notice && notice.parentElement!==card)summary.after(notice);
      if(card){while(card.firstChild)card.before(card.firstChild);card.remove();}
      const review=$('#uxBattleDataReview');if(review)review.hidden=true;
      return;
    }
    const summary=$('#uxBattleSummaryGrid'),player=$('.ux-battle-player-view',shell),notice=$('#uxBattleCapNotice');
    if(!summary||!player)return;
    if(!card){card=document.createElement('section');card.id='uxBattleResultCard';card.className='ux-battle-result-card';card.setAttribute('aria-label','本場技能分析結果');summary.before(card);}
    for(const part of [summary,player])if(part.parentElement!==card)card.appendChild(part);
    const head=$('.ux-battle-player-head',player);
    const actions=$('.ux-battle-player-actions',head);
    if(notice && head && actions && notice.parentElement!==head)head.insertBefore(notice,actions);
    card.hidden=!count;
  }

  function battleRowEvidencePageIndex(row,imageCount,activeIndex){
    if(!row || !Number.isInteger(imageCount) || imageCount<=0)return null;
    const refs=Array.isArray(row.sourceRefs)?row.sourceRefs:[];
    const raw=refs.filter(ref=>ref?.kind==='BATTLE_OCR_IMAGE').map(ref=>ref.pageIndex);
    if(!refs.length && Array.isArray(row.sources))raw.push(...row.sources);
    const valid=[...new Set(raw.filter(value=>typeof value==='number' && Number.isInteger(value) && value>=0 && value<imageCount))];
    return valid.includes(activeIndex)?activeIndex:valid[0]??null;
  }

  function battleEvidenceTarget(index){
    const state=window.__GMSMDebug?.getBattleState?.()||{};
    if(!Number.isInteger(index) || index<0)return null;
    const active=Number($('#battleFileList .battle-file-chip.active')?.dataset.battleFileIndex);
    const page=battleRowEvidencePageIndex(state.rows?.[index],state.images,active);
    if(page===null)return null;
    const chip=$(`#battleFileList [data-battle-file-index="${page}"]`);
    return chip?{chip,page,active}:null;
  }

  function selectBattleRowEvidence(index,{open=false}={}){
    if(!window.matchMedia?.('(min-width: 701px)').matches)return false;
    const debug=window.__GMSMDebug;
    if(window.GMSMOcrOperationPresentationV01?.getOwner?.() || debug?.getBattleState?.()?.recognitionRunning || debug?.getBattlePairState?.()?.running)return false;
    const target=battleEvidenceTarget(index);if(!target)return false;
    if(target.page!==target.active)target.chip.click();
    syncBattleDataReview(battleSourceRows());
    const review=$('#uxBattleDataReview');
    if(open && review){review.open=true;syncBattleReviewImages();review.scrollIntoView({behavior:'smooth',block:'nearest'});}
    return true;
  }

  function syncBattleReviewImages(){
    const review=$('#uxBattleDataReview');if(!review || !review.open || review.hidden)return;
    const source=$('#battleCanvas'),preview=$('#battlePreviewWrap'),original=$('[data-battle-review-original]',review);
    if(!source || preview?.classList.contains('hidden') || !original)return;
    const state=window.__GMSMDebug?.getBattleState?.()||{},active=$('#battleFileList .battle-file-chip.active')?.dataset.battleFileIndex||'0';
    const key=`${state.datasetRevision}:${state.runSerial}:${active}:${source.width}:${source.height}`;
    if(review.dataset.uxImageKey===key)return;
    original.width=source.width;original.height=source.height;original.getContext('2d').drawImage(source,0,0);
    review.dataset.uxImageKey=key;
  }

  function syncBattleDataReview(rows){
    const player=$('#uxBattleSection .ux-battle-player-view');if(!player)return;
    let review=$('#uxBattleDataReview');
    if(!review){
      review=document.createElement('details');review.id='uxBattleDataReview';review.className='ux-battle-data-review';
      review.innerHTML='<summary>完整戰鬥資料與辨識圖片</summary><p>點開技能判定或修正時，會自動選擇含有該技能的原圖；也可手動切換截圖核對。</p><div class="ux-battle-review-files"></div><div class="ux-battle-review-images"><figure><figcaption>原始圖片</figcaption><canvas data-battle-review-original></canvas></figure></div><div class="ux-battle-review-rows"></div>';
      review.addEventListener('toggle',syncBattleReviewImages);player.appendChild(review);
    }
    review.hidden=!window.matchMedia?.('(min-width: 701px)').matches;
    const hasImage=Boolean(rows.length && $('#battleCanvas')?.width && !$('#battlePreviewWrap')?.classList.contains('hidden'));
    const images=$('.ux-battle-review-images',review),files=$('.ux-battle-review-files',review),body=$('.ux-battle-review-rows',review);
    if(images)images.hidden=!hasImage;
    const chips=$$('#battleFileList [data-battle-file-index]');
    const fileMarkup=hasImage?chips.map(chip=>`<button type="button" class="ghost" data-battle-review-file="${esc(chip.dataset.battleFileIndex)}" aria-pressed="${chip.classList.contains('active')}">${esc(chip.textContent.trim())}</button>`).join(''):'';
    if(files && files.dataset.uxFilesMarkup!==fileMarkup){files.innerHTML=fileMarkup;files.dataset.uxFilesMarkup=fileMarkup;}
    const markup='';
    if(body && body.dataset.uxReviewMarkup!==markup){body.innerHTML=markup;body.dataset.uxReviewMarkup=markup;}
    if(!hasImage)delete review.dataset.uxImageKey;
    setText($('p',review),hasImage?'點開技能判定或修正時，會自動選擇含有該技能的原圖；也可手動切換截圖核對。':'已保留戰鬥分析資料，原始圖片未保留；可在技能列查看或修正數值。');
    syncBattleReviewImages();
  }

  function resetBattlePresentation(){
    const debug=window.__GMSMDebug;
    if(window.GMSMOcrOperationPresentationV01?.getOwner?.() || debug?.getBattleState?.()?.recognitionRunning || debug?.getBattlePairState?.()?.running)return;
    if(typeof debug?.clearBattleAnalysis!=='function')return;
    closeBattleEditor(false);
    debug.clearBattleAnalysis({clearCalibration:true});
    debug.clearNoBurstBaseline?.();
    $('#battlePairResetBtn')?.click();
    const upload=$('.gmsm-battle-upload');if(upload)delete upload.dataset.reuploadPending;
    const review=$('#uxBattleDataReview');if(review){review.open=false;delete review.dataset.uxImageKey;}
    window.GMSMBattleContextPresentationV01?.renderResults([],[]);
    scheduleSync();
  }

  function syncBattle() {
    polishBattlePairFileLabels();
    ensureBattleAdvancedSuite();
    const flow=battleWorkflowState();
    syncBattleWorkflow();
    const s=$('#battleSessionSummary')?.textContent||'';
    const rowEls=battleSourceRows(), count=rowEls.length;
    window.GMSMBattleNameReviewV01?.update(window.__GMSMDebug?.getBattleState?.());
    syncBattleFormalCaps(rowEls);
    arrangeBattleDesktopCards(count);
    syncBattleDataReview(rowEls);
    const reset=$('[data-ux-battle-reset]');if(reset)reset.disabled=Boolean(window.GMSMOcrOperationPresentationV01?.getOwner?.()||window.__GMSMDebug?.getBattleState?.()?.recognitionRunning||window.__GMSMDebug?.getBattlePairState?.()?.running);
    const summaryGrid=$('#uxBattleSummaryGrid'), playerView=$('#uxBattleSection .ux-battle-player-view');
    if(summaryGrid) summaryGrid.hidden=!count;
    if(playerView) playerView.hidden=!count;
    rowEls.forEach(row=>{
      const badge=$('.battle-row-badge',row); if(badge) setText(badge,friendlyBattleStatus(badge.textContent));
      polishBattleRowDetails(row);
      const lock=$('.battle-msm-lock',row); if(lock) lock.title='技能名稱已由遊戲名稱資料確認';
    });
    const header=battleHeaderSnapshot();
    setText($('#uxBattleTime'),count?header.time:'—');
    setText($('#uxBattleTotal'),count?header.total:'—');
    setText($('#uxBattleDps'),count?header.dps:'—');
    const dpsValue=$('#uxBattleDps');
    setText(dpsValue?.previousElementSibling,header.dpsDerived?'平均 DPS':'DPS');
    if(dpsValue) dpsValue.title=header.dpsDerived?'依綜合傷害 ÷ 戰鬥秒數計算（僅摘要顯示）':'戰鬥資料中的 DPS';
    const capValue=$('#uxBattleCapState');
    if(capValue) capValue.title='依正式角色能力、目標防禦及已確認技能效果計算上限，再核對本場樣本；共同最大傷害僅供進階參考。';
    setText($('#uxBattleMain'),count?`${count} 個`:'等待資料');
    setText($('#uxBattleCapState'),battleCapSummary(rowEls));
    syncBattleSkillTable(rowEls);
    window.GMSMBattleContextPresentationV01?.renderResults(rowEls.map(row=>battleFormalCaps.get(row)),rowEls);
    syncBattleProgress();

    const resultHeading=$('.battle-result-heading strong'); if(resultHeading) setText(resultHeading,'技能資料修正');
    const resultCopy=$('.battle-result-heading span'); if(resultCopy) setText(resultCopy,'只在辨識結果需要修正時使用');

    const rowsDetails=$('.ux-battle-rows-details');
    if(rowsDetails){
      prepareBattleSessionEditor(rowsDetails);
      const deleteAction=$('[data-ux-battle-delete-row]',rowsDetails);if(deleteAction)deleteAction.hidden=!(window.matchMedia?.('(min-width: 701px)').matches && rowsDetails.classList.contains('ux-editing') && rowsDetails.dataset.editScope==='row');
      if(rowsDetails.classList.contains('ux-editing'))dockBattleEditor(rowsDetails,rowsDetails.dataset.editScope==='row'?Number(rowsDetails.dataset.sourceIndex):null);
      window.GMSMBattleContextPresentationV01?.refreshInlineRows();
      if(rowsDetails.classList.contains('ux-editing')){
        rowEls.forEach((row,index)=>{
          if(rowsDetails.dataset.editScope==='session' || index===Number(rowsDetails.dataset.sourceIndex)) prepareBattleNameEditor(row,index);
        });
      }
      if(rowsDetails.classList.contains('ux-editing') && rowsDetails.dataset.editScope==='row'){
        const target=rowEls[Number(rowsDetails.dataset.sourceIndex)];
        rowEls.forEach(row=>row.classList.toggle('ux-battle-edit-target',row===target));
        if(target)setText($(':scope > summary',rowsDetails),`修正技能 · ${battleSkillSnapshot(target,Number(rowsDetails.dataset.sourceIndex)).name}`);
      }
      const summary=$(':scope > summary',rowsDetails);
      if(summary && !rowsDetails.classList.contains('ux-editing')) setText(summary,'修正技能資料');
      if(!rowsDetails.classList.contains('ux-editing')){rowsDetails.open=false;rowsDetails.dataset.userToggled='';}
    }
    const researchDetails=$('.ux-battle-research-details'), research=$('#battleResearchSummary');
    if(researchDetails){
      researchDetails.hidden=!isVisible(research);
      const summary=$(':scope > summary',researchDetails); if(summary) setText(summary,'技能資料覆蓋與來源');
    }
    const heading=$('#uxBattleSection .ux-workspace-heading h2'); if(heading) setText(heading,'匯入戰鬥分析');
    const copy=$('#uxBattleSection .ux-workspace-heading p'); if(copy) copy.hidden=true;
  }

  function updateHexaGuideBusyUi(){
    const box=$('#uxHexaAction'),progress=$('#uxHexaActionProgress'),text=$('#uxHexaActionProgressText');
    const busy=Boolean(hexaGuideBusyAction);
    if(box){ box.classList.toggle('is-busy',busy); box.setAttribute('aria-busy',busy?'true':'false'); }
    if(progress) progress.hidden=!busy;
    if(text && busy) setText(text,hexaGuideBusyMessage||'處理中，請稍候…');
    $$('#uxHexaActionButtons button').forEach(btn=>{ btn.disabled=busy; });
  }

  function renderHexaGuidedAction({title='',body='',primary='',primaryAction='',secondary='',secondaryAction='',tone='info'}={}){
    const box=$('#uxHexaAction'); if(!box) return;
    if(!title){
      hexaGuideBusyAction=''; hexaGuideBusyMessage='';
      box.hidden=true; box.dataset.tone=''; updateHexaGuideBusyUi(); return;
    }
    if(hexaGuideBusyAction && primaryAction!==hexaGuideBusyAction){ hexaGuideBusyAction=''; hexaGuideBusyMessage=''; }
    box.hidden=false; box.dataset.tone=tone;
    setText($('#uxHexaActionTitle'),title); setText($('#uxHexaActionBody'),body);
    const buttons=$('#uxHexaActionButtons'); if(!buttons) return;
    buttons.innerHTML='';
    if(primary){ const b=document.createElement('button'); b.type='button'; b.className='primary'; b.dataset.hexaGuideAction=primaryAction; b.textContent=primary; buttons.appendChild(b); }
    if(secondary){ const b=document.createElement('button'); b.type='button'; b.className='ghost'; b.dataset.hexaGuideAction=secondaryAction; b.textContent=secondary; buttons.appendChild(b); }
    updateHexaGuideBusyUi();
  }

  function hexaGuidedState(derivedState,contextText){
    let battle=null,pair=null; try{ battle=window.__GMSMDebug?.getBattleHexaContextStatus?.()||null; pair=window.__GMSMDebug?.r5PairHexaStatus?.()||null; }catch(_){}
    if(derivedState==='PENDING_BATTLE_HEXA_CONTEXT' && (!battle?.battleComplete || (pair?.pair && !pair?.ready))){
      return {headline:'需要確認戰鬥當時六轉',title:'還缺一個歷史條件確認',body:'戰鬥截圖本身沒有六轉等級。前往戰鬥分析，選擇「這兩場當時與目前相同」或設定當時等級；系統不會自行猜測。',primary:'前往戰鬥分析',primaryAction:'battle',tone:'warn'};
    }
    if((derivedState==='STALE' || derivedState==='PENDING_BATTLE_HEXA_CONTEXT') && battle?.differs){
      return {headline:'目前六轉已和戰鬥紀錄不同',title:'歷史戰鬥會保留原本等級',body:'目前六轉已更新，但舊戰鬥不會被重新標記。要用目前六轉做正式路線，請重新取得一場目前條件的完整爆發；舊無增傷基準不會因此強制你重做。',primary:'前往戰鬥分析',primaryAction:'battle',tone:'warn'};
    }
    if(derivedState==='STALE'){
      return {headline:'資料已變更',title:'需要重新計算路線',body:'目前使用的資料 owner 已變更；舊路線會保留為歷史結果，不會冒充目前結果。',primary:'重新計算路線',primaryAction:'recompute',tone:'info'};
    }
    if(derivedState==='PENDING_BATTLE_HEXA_CONTEXT'){
      return {headline:'需要確認戰鬥資料',title:'六轉路線暫停',body:'系統保留了戰鬥資料，但目前還缺正式 Route 需要的歷史條件。前往戰鬥分析會直接看到需要確認的項目。',primary:'前往戰鬥分析',primaryAction:'battle',tone:'warn'};
    }
    return null;
  }

  function syncHexa() {
    const body=$('#hexaEfficiencyBody'); if(!body) return;
    const derivedState=String(body.dataset.currentLevelDerivedState||'');
    const contextAlert=$('.hexa-presentation-alert',body);
    const contextText=String(contextAlert?.textContent||'').replace(/\s+/g,' ').trim();
    const route=$('.hexa-player-route-view',body);
    const next=$('.hexa-player-route-node',route);
    const gainStats=$$('.hexa-player-route-stats > span',route);
    const levelHelp=$('.hexa-persistent-level-editor-head small',body); if(levelHelp) setText(levelHelp,'直接修改目前等級；若戰鬥資料需要更新，上方會告訴你下一步。');
    const persistentRecompute=$('[data-c1-persistent-recompute]',body); if(persistentRecompute) setText(persistentRecompute,'重新計算路線');
    const routeRecompute=$('[data-c4-route-run]',body); if(routeRecompute) setText(routeRecompute,'重新計算路線');

    // RC2-R2: the compact HEXA headline must never present an old Route as the
    // current recommendation.  A level edit intentionally preserves the old
    // Route DOM for reference, while a page re-render can replace it with the
    // Battle/current HEXA mismatch gate.  Both states are stale/pending, not
    // "missing full-burst data".
    let headlineLocked=false;
    const guided=hexaGuidedState(derivedState,contextText);
    if(guided){
      setText($('#uxHexaNext'),guided.headline||guided.title);
      setText($('#uxHexaGain'),'—');
      renderHexaGuidedAction(guided);
      headlineLocked=true;
    } else {
      renderHexaGuidedAction();
    }

    if(!headlineLocked){
      if(next){
        const title=$('b',next)?.textContent?.trim()||'目前已有推薦路線';
        const lv=$('strong',next)?.textContent?.trim()||'';
        setText($('#uxHexaNext'),`${title}${lv?` → ${lv}`:''}`);
      } else {
        const emptyText=String($('.hexa-empty',body)?.textContent||'').replace(/\s+/g,' ').trim();
        if(/完成戰鬥分析後/.test(emptyText)){
          setText($('#uxHexaNext'),'需要完整爆發資料');
          renderHexaGuidedAction({headline:'需要完整爆發資料',title:'先完成一場完整爆發',body:'六轉配點需要知道實際技能占比。前往戰鬥分析，上傳完整爆發後再回來即可。',primary:'前往戰鬥分析',primaryAction:'battle',tone:'info'});
        } else setText($('#uxHexaNext'),'等待計算六轉路線');
      }
      let gain='—';
      for(const stat of gainStats){
        const label=$('small',stat)?.textContent?.trim()||'';
        if(/固定機體總增幅|預估總增幅/.test(label)){ gain=$('b',stat)?.textContent?.trim()||'—'; break; }
      }
      setText($('#uxHexaGain'),gain);
    }

    if(route){
      const flow=$('.hexa-player-route-flow',route);
      const nodes=$$('.hexa-player-route-node',flow);
      const previewCount=8;
      if(flow && nodes.length>previewCount){
        if(!flow.dataset.uxCollapseInitialized){ flow.dataset.uxCollapseInitialized='1'; flow.classList.add('ux-route-collapsed'); }
        nodes.forEach((node,index)=>node.classList.toggle('ux-route-overflow-node',index>=previewCount));
        let btn=$('.ux-route-toggle',route);
        if(!btn){
          btn=document.createElement('button'); btn.type='button'; btn.className='ux-route-toggle';
          flow.after(btn);
          btn.addEventListener('click',()=>{
            const collapsed=flow.classList.toggle('ux-route-collapsed');
            btn.textContent=collapsed?`展開完整路線（${nodes.length} 個節點）`:'收合完整路線';
          });
        }
        btn.textContent=flow.classList.contains('ux-route-collapsed')?`展開完整路線（${nodes.length} 個節點）`:'收合完整路線';
      }
    }

    // Move technical preamble out of the player result layer after each HEXA rerender.
    if(!$('.ux-hexa-technical',body)){
      const summary=$(':scope > .hexa-summary',body);
      const policy=$(':scope > .hexa-policy-note',body);
      const planner=$(':scope > .hexa-route-planner',body);
      const routeHeading=planner?$('.hexa-route-heading',planner):null;
      const routeAlert=planner?$('.hexa-route-alert',planner):null;
      const readiness=$(':scope > .hexa-c4-readiness',body);
      const parts=[summary,policy,routeHeading,routeAlert,readiness].filter(Boolean);
      if(parts.length){
        const d=makeDetails('ux-hexa-technical','資料可信度與計算依據',false);
        const techBody=document.createElement('div'); techBody.className='ux-hexa-technical-body'; d.appendChild(techBody);
        parts.forEach(x=>techBody.appendChild(x)); body.appendChild(d);
      }
    }

    // Put heavyweight audit/evidence/core diagnostics behind a second-level developer gate.
    const advanced=$$('.hexa-advanced-route-details, .hexa-evidence-details, .hexa-core-details',body)
      .filter(x=>!x.closest('.ux-hexa-verification-suite'));
    if(advanced.length){
      let suite=$('.ux-hexa-verification-suite',body);
      if(!suite){
        suite=document.createElement('details');
        suite.className='ux-hexa-verification-suite';
        suite.open=hexaDeveloperOpen;
        suite.innerHTML='<summary><span><b>進階驗證資料</b><small>路線驗證、六核心明細與完整計算紀錄；一般配點不需要展開。</small></span><strong>進階</strong></summary><div class="ux-hexa-verification-body"></div>';
        suite.addEventListener('toggle',()=>{ hexaDeveloperOpen=suite.open; });
        body.appendChild(suite);
      }
      const suiteBody=$('.ux-hexa-verification-body',suite);
      advanced.forEach(item=>{
        item.open=false;
        item.addEventListener('toggle',()=>{
          if(!item.open) return;
          $$(':scope > details',suiteBody).forEach(other=>{ if(other!==item) other.open=false; });
        });
        suiteBody.appendChild(item);
      });
    }
    polishHexaPlayerCopy(body);
    // Keep actual readiness/context restrictions visible; the full database
    // research checklist is never used as a calculation eligibility signal.
    $$('.hexa-route-alert',body).forEach(alert=>{
      if(!alert.classList.contains('pending') && !/目前面板與戰鬥分析建立時不同/.test(alert.textContent||''))return;
      const target=$('.hexa-player-route-view, .hexa-route-planner',body);
      if(target && (alert.parentElement!==target.parentElement || alert.nextElementSibling!==target))target.before(alert);
    });
  }

  document.addEventListener('click',event=>{
    if(event.target.closest?.('[data-mb-delete]') && $('.ux-battle-rows-details')?.dataset.editScope==='row'){
      $('[data-ux-battle-edit-done]')?.click();
      return;
    }
  });

  // Handle result actions before runtime containers can stop click bubbling.
  document.addEventListener('click',event=>{
    if(event.target.closest?.('[data-ux-battle-reset]')){event.preventDefault();event.stopImmediatePropagation();resetBattlePresentation();return;}
    const reviewFile=event.target.closest?.('[data-battle-review-file]');
    if(reviewFile){event.preventDefault();$(`#battleFileList [data-battle-file-index="${Number(reviewFile.dataset.battleReviewFile)}"]`)?.click();requestAnimationFrame(()=>syncBattleDataReview(battleSourceRows()));return;}
    if(event.target.closest?.('[data-ux-battle-delete-row]')){event.preventDefault();event.stopImmediatePropagation();$('.ux-battle-edit-target [data-mb-delete]')?.click();return;}
    if(event.target.closest?.('[data-ux-battle-add-row]')){event.preventDefault();event.stopImmediatePropagation();addBattleSessionRow();return;}
    if(event.target.closest?.('[data-ux-battle-edit-done]')){event.preventDefault();event.stopImmediatePropagation();closeBattleEditor();return;}
    const edit=event.target.closest?.('.ux-battle-row-edit');
    if(!edit) return;
    event.preventDefault();
    openBattleRowEditor(Number(edit.dataset.battleSourceIndex));
  },true);

  function syncTechnicalCopy(){
    // Keep debug semantics but remove engineering wording from player-level quick paths.
    const battlePreviewSummary=$('.ux-battle-preview-details > summary');
    if(battlePreviewSummary) setText(battlePreviewSummary,!window.matchMedia?.('(min-width: 701px)').matches && !$('#uxBattleSection')?.classList.contains('ux-battle-diagnostic-mode')?'原始戰鬥截圖':'OCR 文字與名稱診斷');
    const topTech=$('.ux-top-tech-note > summary');
    if(topTech) setText(topTech,'版本與計算說明');
    const formal=$('#simulationFormalMaxDamage');
    const formalWrap=formal?.closest('.simulation-formal');
    if(formalWrap && formalWrap.firstChild?.nodeType===Node.TEXT_NODE) formalWrap.firstChild.nodeValue='正式最大傷害：';
    const context=$('#simulationContextStatus');
    if(context){
      const t=context.textContent||'';
      if(t==='情境：正式角色資料') setText(context,'目前情境：正式角色資料');
      else if(t.startsWith('情境：最大傷害模擬')) setText(context,t.replace('情境：最大傷害模擬','目前情境：最大傷害模擬'));
    }
    const battleSourceSummary=$('.ux-battle-source > summary');
    if(battleSourceSummary) setText(battleSourceSummary,'單場與手動資料');
    const battleEvidenceSummary=$('.ux-battle-evidence-details > summary');
    if(battleEvidenceSummary) setText(battleEvidenceSummary,'基準管理與兩場對照');
    const battleResearchSummary=$('.ux-battle-research-details > summary');
    if(battleResearchSummary) setText(battleResearchSummary,'技能資料覆蓋與來源');
    const calibration=$('.manual-calibration > summary, .ux-battle-source .manual-calibration > summary');
    if(calibration && /技術|手動校準/.test(calibration.textContent||'')) setText(calibration,'進階校準');
    const calcStatus=$('#calcContextStatus');
    if(calcStatus){
      const t=calcStatus.textContent||'';
      if(/Total IED/.test(t)) calcStatus.textContent=t.replace(/計算用\s*Total IED/gi,'目前有效無視防禦率').replace(/防禦倍率\s*[\d.]+×/g,'');
    }
    syncBattleAdvancedPresentation();
  }

  document.addEventListener('input',event=>{if(event.target.matches?.('[data-mb-num]'))event.target.dataset.uxNumericEdited='1';},true);

  document.addEventListener('gmsm-ocr-start',()=>closeBattleEditor(false));
  document.addEventListener('change',handleBattleProfessionChange,true);

  function syncAll(){
    scheduled=false;
    syncQuickStart(); syncOverview(); syncCharacterProductState(); syncCharacterSummary(); syncCompare(); syncBattleProductState(); syncBattle(); syncHexa(); syncTechnicalCopy();
  }
  function scheduleSync(){ if(scheduled) return; scheduled=true; requestAnimationFrame(syncAll); }

  function initSectionNavSpy(){
    if(!('IntersectionObserver' in window)) return;
    const navButtons=$$('.ux-section-nav [data-ux-scroll]');
    const targets=[
      ['character',$('#resultSection')],
      ['character',$('.upload-card')],
      ['compare',$('#calcSection')],
      ['battle',$('#uxBattleSection')],
      ['hexa',$('#uxHexaSection')]
    ].filter(([,el])=>el);
    if(!targets.length) return;
    const observer=new IntersectionObserver(entries=>{
      const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
      if(!visible) return;
      const pair=targets.find(([,el])=>el===visible.target); if(!pair) return;
      navButtons.forEach(btn=>{
        const active=btn.dataset.uxScroll===pair[0];
        btn.classList.toggle('is-active',active);
        btn.setAttribute('aria-current',active?'true':'false');
      });
    },{rootMargin:'-20% 0px -60% 0px',threshold:[0,.08,.25,.5]});
    targets.forEach(([,el])=>observer.observe(el));
  }

  function boot(){
    enhanceStructure();
    initSectionNavSpy();
    scheduleSync();
    ['input','change','click'].forEach(ev=>document.addEventListener(ev,scheduleSync,true));
    window.addEventListener('resize',scheduleSync);
    const watched=['#resultSection','#comparisonResults','#battleSessionSummary','#battleDualStatus','#battleRows','#battleStatus','#battlePairStatus','#hexaEfficiencyBody','#simulationContextStatus','#quickStart'];
    watched.forEach(sel=>{ const el=$(sel); if(el) new MutationObserver(scheduleSync).observe(el,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','value']}); });
    const fields=$('#fieldsGrid'),source=$('.ux-character-source');
    if(fields && source) new MutationObserver(()=>{
      if(source.dataset.reuploadPending==='1' && source.dataset.reuploadIntent!=='1' && source.dataset.recognitionReview!=='1'){ delete source.dataset.reuploadPending; scheduleSync(); }
    }).observe(fields,{childList:true,subtree:true});
    const battleRows=$('#battleRows'),battleSource=$('.ux-battle-source');
    if(battleRows && battleSource) new MutationObserver(()=>{
      if(battleSource.dataset.reuploadPending==='1' && battleReady()){
        delete battleSource.dataset.reuploadPending;
        scheduleSync();
      }
    }).observe(battleRows,{childList:true,subtree:true});
  }

  window.GMSMBattleEvidencePresentationV01=Object.freeze({select:selectBattleRowEvidence,hasEvidence:index=>Boolean(battleEvidenceTarget(index))});
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot,{once:true}); else boot();
})();

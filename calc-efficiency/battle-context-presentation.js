/* Battle context confirmation and visible explanations; calculation/runtime remain owned by existing modules. */
(function(root){
  'use strict';
  const $=selector=>document.querySelector(selector);
  const esc=value=>String(value??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const known=cell=>cell?.availability==='KNOWN' && typeof cell.value==='number' && Number.isFinite(cell.value)?cell.value:null;
  const text=(element,value)=>{if(element && element.textContent!==value) element.textContent=value;};
  const htmlCache=new WeakMap();
  const html=(element,value)=>{if(element && htmlCache.get(element)!==value){element.innerHTML=value;htmlCache.set(element,value);}};
  const format=value=>value===null||value===undefined?'尚未提供':value.toLocaleString('zh-TW',{maximumFractionDigits:2});
  function createConfirmationGate(){
    let token=null,boss=null,confirmed=false,enabled=false;
    return {
      update(nextToken,nextBoss,hasRows,busy,ready){
        if(!hasRows || busy || token!==nextToken || boss!==nextBoss) confirmed=false;
        token=nextToken;boss=nextBoss;enabled=Boolean(hasRows && !busy && ready);
        return confirmed;
      },
      confirm(){if(enabled) confirmed=true;return confirmed;},
      get confirmed(){return confirmed;}
    };
  }
  function reasonInfo(result){
    const reason=result?.reason||'';
    if(result?.code!=='unknown') return {label:result?.label||'—',action:''};
    if(result.reasonCode==='skill-effects') return {label:'技能效果待確認',action:''};
    if(result.reasonCode==='boss-confirmation') return {label:'待確認 BOSS',action:'boss'};
    if(result.reasonCode==='target-mismatch') return {label:'BOSS條件不一致',action:'boss'};
    if(/待補：.*角色|待補：.*職業/.test(reason)) return {label:'需補角色能力',action:'role'};
    if(/BOSS／目標防禦/.test(reason)) return {label:'需設定 BOSS',action:'boss'};
    if(/實測傷害超過/.test(reason)) return {label:'上限不符',action:'boss'};
    if(result.reasonCode==='origin-level') return {label:'起源條件待確認',action:''};
    if(/HEXA/.test(reason)) return {label:'技能效果待確認',action:''};
    if(/樣本不足/.test(reason)) return {label:'樣本不足',action:''};
    if(/最小／平均／最大/.test(reason)) return {label:'需核對傷害',action:'row'};
    if(/職業.*不一致/.test(reason)) return {label:'職業不符',action:'role'};
    return {label:'技能效果待確認',action:''};
  }
  function commonRoleIssue(results){
    return results.length>0 && results.every(result=>result?.code==='unknown' && reasonInfo(result).label==='需補角色能力');
  }
  function issueSummary(results){
    if(commonRoleIssue(results))return '補上角色能力，即可判定本場卡頂狀態。';
    const pending=results.filter(result=>result?.code==='unknown');
    const mismatch=pending.filter(result=>result?.reasonCode==='target-mismatch');
    if(mismatch.length){const x=mismatch.find(r=>r?.targetConsistency)?.targetConsistency;return x?`技能自身穩定上限反推 BOSS 防禦約 ${x.inferredTargetDefensePct.toFixed(2)}%，目前選擇 ${x.selectedDefensePct.toFixed(0)}%；請核對 BOSS 條件。`:`${mismatch.length} 個技能顯示 BOSS 條件不一致，請先核對防禦率。`;}
    const over=pending.filter(result=>/實測傷害超過/.test(result?.reason||''));
    if(over.length) return `${over.length} 個技能實測傷害超過計算上限，請先核對 BOSS 防禦率，再核對角色能力與技能效果。`;
    const labels=[...new Set(pending.map(result=>reasonInfo(result).label))];
    return pending.length?`${pending.length} 個技能尚待判定：${labels.join('、')}。點擊表格中的原因查看詳情。`:'';
  }
  function compactIssueSummary(results){
    if(commonRoleIssue(results))return '需補角色能力';
    const pending=results.filter(result=>result?.code==='unknown');
    if(!pending.length)return '';
    const mismatch=pending.filter(result=>result?.reasonCode==='target-mismatch');
    if(mismatch.length){const x=mismatch.find(r=>r?.targetConsistency)?.targetConsistency;return x?`BOSS 條件不一致：技能反推約 ${x.inferredTargetDefensePct.toFixed(1)}%，目前 ${x.selectedDefensePct.toFixed(0)}%`:`${mismatch.length} 個技能 BOSS 條件不一致`;}
    const over=pending.filter(result=>/實測傷害超過/.test(result?.reason||''));
    if(over.length)return `${over.length} 個技能傷害上限不符`;
    const labels=[...new Set(pending.map(result=>reasonInfo(result).label))];
    return labels.length<=2?`${pending.length} 個技能待核對：${labels.join('、')}`:`${pending.length} 個技能待核對（${labels.length} 種原因）`;
  }
  const confirmation=createConfirmationGate();
  let selectedIndex=null,lastResults=[],lastRows=[],lastToken=null,runtimeRows=[],currentJob='',currentHexaSignature='',currentCharacterSlot='',currentSessionId='';
  const playerOverrides=new WeakMap();
  const fingerprint=row=>JSON.stringify([row?.job,row?.battleCanonicalName,row?.manualName,row?.min,row?.avg,row?.max,row?.hits]);
  const savedEffectsKey='gmsm-battle-player-cap-effects-v2';
  const legacySavedEffectsKey='gmsm-battle-player-cap-effects-v1';
  let savedEffects={};
  try{savedEffects=JSON.parse(root.localStorage?.getItem(savedEffectsKey)||'{}');if(!savedEffects||typeof savedEffects!=='object'||Array.isArray(savedEffects))savedEffects={};}catch(_){}
  function activeCharacterSlot(){
    try{return String(root.GMSMPlayerStorageV01?.getActiveSlot?.()||'').trim();}catch(_){return '';}
  }
  function preferenceKey(row){
    const job=row?.job||currentJob,name=row?.manualName||row?.battleCanonicalName,slot=currentCharacterSlot||activeCharacterSlot();
    // RC1: persisted player-confirmed Skill IED is character-owned evidence.
    // If a stable slot id is not available, keep it session-only in WeakMap;
    // never fall back to job+skill persistence because two same-job characters
    // with the same HEXA signature must not share a player override.
    return slot && job && job===currentJob && name?JSON.stringify([slot,job,String(name).normalize('NFKC').trim()]):null;
  }
  function getOverrides(row){
    const item=row&&playerOverrides.get(row);
    if(item?.fingerprint===fingerprint(row) && item.hexaSignature===currentHexaSignature && item.characterSlot===(currentCharacterSlot||activeCharacterSlot()))return item.values;
    const key=preferenceKey(row),saved=key?savedEffects[key]:null;
    return saved?.hexaSignature===currentHexaSignature && typeof saved.skillIEDPct==='number' && Number.isFinite(saved.skillIEDPct) && saved.skillIEDPct>=0 && saved.skillIEDPct<=100?{skillIEDPct:saved.skillIEDPct}:{};
  }
  function setOverrides(row,values){
    if(!row)return;
    playerOverrides.set(row,{fingerprint:fingerprint(row),hexaSignature:currentHexaSignature,characterSlot:currentCharacterSlot||activeCharacterSlot(),values:{...values}});
    const key=preferenceKey(row);
    if(key){
      if(typeof values.skillIEDPct==='number')savedEffects[key]={skillIEDPct:values.skillIEDPct,hexaSignature:currentHexaSignature};else delete savedEffects[key];
      try{root.localStorage?.setItem(savedEffectsKey,JSON.stringify(savedEffects));}catch(_){}
    }
  }
  function ensurePanel(){
    const shell=$('#uxBattleSection');if(!shell || $('#uxBattleCapContext')) return;
    const panel=document.createElement('section');panel.id='uxBattleCapContext';panel.className='ux-battle-cap-context';
    panel.setAttribute('aria-label','本場卡頂判定條件');
    panel.innerHTML=`<div class="ux-battle-cap-context-head"><b>本場卡頂判定條件</b><button type="button" class="ghost" data-battle-role-edit>修改角色能力</button></div><div class="ux-battle-cap-context-values"><span>角色最大傷害 <strong id="uxBattleFormalMax">尚未提供</strong></span><span>角色無視 <strong id="uxBattleFormalIED">尚未提供</strong></span></div><div class="ux-battle-boss-field"><span>本場 BOSS／防禦率</span><details id="uxBattleBossCondition" class="gmsm-boss-picker"><summary id="uxBattleBossTrigger" aria-label="選擇本場 BOSS"><span><small>BOSS 條件</small><strong id="uxBattleBossName">請選擇 BOSS</strong></span><b id="uxBattleBossValue">尚未設定</b></summary><div id="uxBattleBossPanel" class="gmsm-boss-picker-panel"></div></details></div><div class="ux-battle-boss-confirm"><span id="uxBattleBossConfirmation" role="status"></span><button type="button" class="ghost" id="uxBattleConfirmBoss">確認本場 BOSS 條件</button></div><details id="uxBattleHexaContext" class="ux-battle-hexa-context"><summary><span><small>本場六轉進度</small><strong id="uxBattleHexaStatus">等待職業資料</strong></span><b aria-hidden="true">⌄</b></summary><div id="uxBattleHexaBody" class="ux-battle-hexa-body"></div></details><p id="uxBattleRoleRequirement" hidden></p>`;
    shell.querySelector('.ux-workspace-heading')?.after(panel);
    const notice=document.createElement('div');notice.id='uxBattleCapNotice';notice.className='ux-battle-cap-notice';notice.hidden=true;notice.setAttribute('role','status');
    notice.innerHTML='<span></span><button type="button" class="ghost" data-battle-boss-edit>核對 BOSS 條件</button>';
    $('#uxBattleSummaryGrid')?.after(notice);
    const detail=document.createElement('section');detail.id='uxBattleCapDetail';detail.className='ux-battle-cap-detail';detail.hidden=true;detail.setAttribute('aria-label','技能卡頂判定詳情');
    $('#uxBattleSkillTable')?.before(detail);

  }
  function arrangeDesktopContext(){
    const panel=$('#uxBattleCapContext'),job=$('.gmsm-battle-context'),pair=$('#battlePairUploader');
    if(!panel || !job || !pair)return;
    if(root.matchMedia?.('(min-width: 701px)').matches){
      const heading=$('#uxBattleSection > .ux-workspace-heading');
      if(heading && heading.nextElementSibling!==panel)heading.after(panel);
      const head=panel.querySelector('.ux-battle-cap-context-head');
      if(head && job.parentElement!==panel)head.after(job);
    }else if(job.parentElement!==pair)pair.prepend(job);
    const values=$('#uxBattleCapContext .ux-battle-cap-context-values'),confirm=$('#uxBattleCapContext .ux-battle-boss-confirm'),boss=$('#uxBattleCapContext .ux-battle-boss-field');
    if(values && confirm){
      if(root.matchMedia?.('(min-width: 701px)').matches){if(confirm.parentElement!==values)values.appendChild(confirm);}
      else if(boss && confirm.parentElement!==panel)boss.after(confirm);
    }
  }
  function forwardBoss(value){
    const button=[...document.querySelectorAll('#gmsmBossPicker [data-boss-defense]')].find(button=>String(Number(button.dataset.bossDefense))===String(Number(value)));
    if(button && value!=='') button.click();
  }
  function confirmationText(hasRows,busy,confirmed,roleReady,defense){
    if(busy) return '正在更新本場條件…';
    return defense!==null && defense>=0?'✓ 已套用目前 BOSS 條件':'請先選擇本場 BOSS';
  }
  function hexaCellLabel(cell){
    if(cell?.state==='KNOWN')return `Lv${Number(cell.value)}`;
    if(cell?.state==='INVALID')return '資料無效';
    return '尚未設定';
  }
  function hexaDraftValue(cell){
    if(cell?.state==='KNOWN')return String(cell.value);
    const raw=cell?.evidence?.raw;
    return cell?.state==='INVALID'&&(typeof raw==='string'||typeof raw==='number')?String(raw):'';
  }
  function renderBattleHexaContext(){
    const details=$('#uxBattleHexaContext'),body=$('#uxBattleHexaBody'),status=$('#uxBattleHexaStatus');
    if(!details||!body||!status)return;
    let data=null,pair=null;try{data=root.__GMSMDebug?.getBattleHexaContextStatus?.()||null;pair=root.__GMSMDebug?.r5PairHexaStatus?.()||null;}catch(_){}
    if(!data?.jobInternal){
      text(status,'請先選擇職業');
      html(body,'<p class="ux-battle-hexa-note">選擇職業後可填目前六轉；戰鬥當時的六轉會另外確認，不會由系統自動推測。</p>');
      details.open=false;return;
    }
    const hasBattle=Boolean(data.battleCaptured),hasPair=Boolean(pair?.pair);
    const missing=Number(data.currentMissing||0);
    let title='目前六轉進度';
    if(hasPair&&pair?.ready) title=data.differs?'目前六轉已和這組戰鬥紀錄不同':'這兩場戰鬥當時的六轉已確認';
    else if(hasPair) title='需要確認這兩場戰鬥當時的六轉';
    else if(hasBattle) title='需要確認這場戰鬥當時的六轉';
    else title=data.currentComplete?'目前六轉進度已完整':`目前尚缺 ${missing} 項`;
    text(status,title);
    if((hasPair&&!pair?.ready) && details.dataset.userToggled!=='1')details.open=true;
    const rows=(data.rows||[]).map(row=>{
      const current=row.currentCell||{},battle=row.battleCell||null;
      const currentText=hexaCellLabel(current),battleText=hasBattle?hexaCellLabel(battle):'尚未確認';
      const changed=hasBattle && battle && (String(battle.state||'UNKNOWN')!==String(current.state||'UNKNOWN') || (battle?.state==='KNOWN'&&Number(battle.value)!==Number(current.value)));
      return `<label class="ux-battle-hexa-row${changed?' is-changed':''}"><span><b>${esc(row.label)}</b><small>${esc(row.hexaType)}</small></span><input type="text" inputmode="numeric" autocomplete="off" data-battle-hexa-core="${esc(row.coreKey)}" value="${esc(hexaDraftValue(current))}" placeholder="1～30"><em><span>目前 ${esc(currentText)}</span>${hasBattle?`<span>戰鬥當時 ${esc(battleText)}</span>`:''}</em><small class="ux-battle-hexa-validation" aria-live="polite"></small></label>`;
    }).join('');
    let note='這裡編輯的是「目前」六轉進度；它不會自動改寫歷史戰鬥。';
    let actions='';
    if(hasPair&&!pair?.ready){
      note='戰鬥截圖本身沒有六轉等級。請只確認一次這兩場戰鬥當時的六轉；系統不會因為目前等級已知就自行推測歷史。';
      actions='<div class="ux-battle-hexa-actions"><button type="button" class="primary" data-r5-hexa-same-current>這兩場當時與目前相同</button><button type="button" class="ghost" data-r5-hexa-exact>設定這兩場當時等級</button></div>';
    }else if(hasPair&&pair?.ready&&data.differs){
      note='你目前的六轉已和這組戰鬥紀錄不同。舊戰鬥會保留當時確認的等級，不會被重新標記；要用目前等級做正式 Route，請重新取得完整爆發戰鬥資料。';
      actions='<div class="ux-battle-hexa-actions"><button type="button" class="ghost" data-r5-hexa-exact>修正這兩場當時等級</button></div>';
    }else if(hasPair&&pair?.ready){
      note='這兩場戰鬥當時的六轉條件已確認。之後目前六轉再升級，也不會改掉這組歷史紀錄。';
      actions='<div class="ux-battle-hexa-actions"><button type="button" class="ghost" data-r5-hexa-exact>修正這兩場當時等級</button></div>';
    }else if(hasBattle){
      note='這場戰鬥的六轉歷史尚未確認；單場資料仍可查看。正式六轉路線需要確認完整爆發當時的六轉。';
      actions='<div class="ux-battle-hexa-actions"><button type="button" class="primary" data-r5-session-hexa-same-current>這場當時與目前相同</button><button type="button" class="ghost" data-r5-session-hexa-exact>設定這場當時等級</button></div>';
    }
    html(body,`<div class="ux-battle-hexa-note"><span>${esc(note)}</span>${actions}</div><div class="ux-battle-hexa-grid">${rows}</div>`);
  }
  function update(state,shadow){
    ensurePanel();
    arrangeDesktopContext();
    root.GMSMBattleJobAdvisoryV01?.update(state);
    const character=shadow?.character,context=shadow?.calculationContext;
    const job=character?.canonicalJobId?.availability==='KNOWN'?character.canonicalJobId.value:'';
    const nextCharacterSlot=activeCharacterSlot();
    const professionChanged=job!==currentJob,characterChanged=nextCharacterSlot!==currentCharacterSlot;
    currentJob=job;currentCharacterSlot=nextCharacterSlot;currentSessionId=String(state?.session?.sessionId||'');currentHexaSignature=JSON.stringify(state?.session?.hexaSnapshot||state?.session?.hexaContextSnapshot||state?.session?.hexaLevels||{});
    const maximum=known(character?.fields?.maxDamage),ied=known(character?.fields?.iedPct),defense=known(context?.targetDefense);
    runtimeRows=state?.rows||[];
    const hasRows=Boolean(state?.rows?.length);
    let busy=Boolean(state?.recognitionRunning);
    try{busy=busy||Boolean(root.__GMSMDebug?.getBattlePairState?.()?.running);}catch(_){}
    const token=`${state?.datasetRevision??''}:${state?.runSerial??''}:${state?.session?.sessionId??''}`;
    if(token!==lastToken || !hasRows || professionChanged || characterChanged) selectedIndex=null;
    lastToken=token;
    confirmation.update(token,defense,hasRows,busy,defense!==null && defense>=0);
    if(hasRows && !busy && defense!==null && defense>=0)confirmation.confirm();
    text($('#uxBattleFormalMax'),format(maximum));text($('#uxBattleFormalIED'),ied===null?'尚未提供':`${format(ied)}%`);
    const picker=$('#uxBattleBossCondition'),source=$('#gmsmBossPickerPanel');
    if(picker){
      if(picker.dataset)picker.dataset.missing=String(defense===null);
      html($('#uxBattleBossPanel'),source?.innerHTML||'<span>BOSS 資料尚未載入。</span>');
      const names=(root.GMSMBossIgnoreDefensePresetsV01?.presets||[]).filter(preset=>Number(preset.ignoreDefensePct)===defense).map(preset=>preset.name);
      const label=defense===null?'請選擇 BOSS':names.length>1?`${names[0]}等 ${names.length} 個 BOSS`:names[0]||'自訂 BOSS 條件';
      text($('#uxBattleBossName'),label);text($('#uxBattleBossValue'),defense===null?'尚未設定':`${defense}%`);
      picker.querySelectorAll('[data-boss-defense]').forEach(button=>{
        const pressed=defense!==null && Number(button.dataset.bossDefense)===defense?'true':'false';
        if(button.getAttribute('aria-pressed')!==pressed)button.setAttribute('aria-pressed',pressed);
      });
    }
    const roleReady=Boolean(job && maximum>0 && ied!==null && ied>=0 && ied<=100);
    text($('#uxBattleBossConfirmation'),confirmationText(hasRows,busy,confirmation.confirmed,roleReady,defense));
    const status=$('#uxBattleBossConfirmation');if(status){status.dataset.applied=String(defense!==null && defense>=0 && !busy);status.dataset.attention=String(defense===null&&!busy);}
    const confirm=$('#uxBattleConfirmBoss');if(confirm){confirm.hidden=true;confirm.disabled=busy||defense===null;}
    const requirement=$('#uxBattleRoleRequirement');if(requirement)requirement.hidden=true;
    renderBattleHexaContext();

  }
  function gate(result){
    if(!confirmation.confirmed && result?.reasonCode!=='missing-inputs') return {code:'unknown',label:'待判定',reasonCode:'boss-confirmation',effectiveCap:null,reason:'請先確認本場 BOSS／防禦率與戰鬥截圖一致，確認後才正式判定卡頂。'};
    return result;
  }
  function refreshInlineRows(){
    for(const row of document.querySelectorAll('#uxBattleSkillTable .ux-battle-inline-row')){
      const slot=row.querySelector?.('[data-battle-inline-index]');
      row.hidden=!Array.from(slot?.children||[]).some(panel=>!panel.hidden && (panel.tagName!=='DETAILS'||panel.open));
    }
  }
  function dockRowPanel(panel,index){
    if(!panel || !root.matchMedia?.('(min-width: 701px)').matches)return false;
    const slot=$(`#uxBattleSkillTable [data-battle-inline-index="${index}"]`);
    if(!slot)return false;
    if(panel.parentElement!==slot)slot.appendChild(panel);
    refreshInlineRows();return true;
  }
  function releaseRowDetail(){
    const detail=$('#uxBattleCapDetail'),table=$('#uxBattleSkillTable');
    if(detail && table?.contains(detail))table.before(detail);
  }
  function renderDetail(){
    const detail=$('#uxBattleCapDetail');if(!detail)return;
    for(const button of document.querySelectorAll('[data-battle-reason-index]')){
      const expanded=selectedIndex!==null && Number(button.dataset.battleReasonIndex)===selectedIndex?'true':'false';
      if(button.getAttribute('aria-expanded')!==expanded)button.setAttribute('aria-expanded',expanded);
    }
    const result=lastResults[selectedIndex],row=lastRows[selectedIndex];
    detail.hidden=!result;if(!result){refreshInlineRows();return;}
    if(!dockRowPanel(detail,selectedIndex))releaseRowDetail();
    const name=row?.querySelector('.battle-name-line strong')?.textContent?.replace(/^#\d+\s*/,'')||`技能 ${selectedIndex+1}`;
    const max=row?.querySelector('[data-mb-num="max"]')?.value;
    const info=reasonInfo(result);
    const actual=runtimeRows[selectedIndex],options=getOverrides(actual);
    const effectEditable=info.label==='技能效果待確認'||typeof options.skillIEDPct==='number';
    const sampleEditable=Boolean(actual?.hits>0 && actual.hits<30);
    const sampleOnly=sampleEditable && (info.label==='樣本不足'||result.code!=='unknown');
    const sampleNeedsConfirmation=sampleEditable && !options.sampleConfirmed;
    const controls=(effectEditable||sampleNeedsConfirmation)?`<div class="ux-battle-player-confirm">${effectEditable?'<b>玩家核對資料</b>':''}${effectEditable?`<label>此技能額外無視防禦（含適用 HEXA，%）<input type="number" min="0" max="100" step="any" data-battle-effect-ied value="${esc(options.skillIEDPct??'')}" placeholder="確認無額外無視時填 0"></label><small>不包含角色面板無視；技能設定依目前角色存檔分開保存在本機，核心設定變更後需重新核對。用於本場卡頂，以及由本場建立的 HEXA Route 上限判定。</small>`:''}${sampleNeedsConfirmation?`<label class="ux-battle-sample-label"><input type="checkbox" data-battle-sample-confirm ${options.sampleConfirmed?'checked=""':''}>已核對本場 ${actual.hits} 次打擊，數值無誤</label>`:''}<span data-battle-confirm-error role="status"></span><button type="button" class="ghost" data-battle-confirm-data>套用玩家確認</button></div>`:'';
    const reset=options.sampleConfirmed||typeof options.skillIEDPct==='number'?'<button type="button" class="ghost" data-battle-confirm-reset>重設玩家確認</button>':'';
    const damage=value=>value===null||value===undefined||String(value).trim()===''?'—':format(Number(value));
    const inferredMetric=result?.targetConsistency?.ready?`<span><small>技能反推 BOSS 防禦</small><strong>${esc(result.targetConsistency.inferredTargetDefensePct.toFixed(2))}%</strong></span>`:'';
    const metrics=result.effectiveCap!==null?`<div class="ux-battle-detail-metrics"><span><small>計算上限</small><strong>${esc(format(result.effectiveCap))}</strong></span><span><small>本場最高傷害</small><strong>${esc(damage(actual?.max??max))}</strong></span><span><small>本場最低傷害</small><strong>${esc(damage(actual?.min??row?.querySelector('[data-mb-num="min"]')?.value))}</strong></span>${inferredMetric}</div>`:'';
    html(detail,`<div class="ux-battle-cap-detail-head"><b>${esc(name)} · ${esc(info.label)}</b><div class="ux-battle-detail-tools">${root.GMSMBattleEvidencePresentationV01?.hasEvidence(selectedIndex)?'<button type="button" class="ghost" data-battle-evidence-open>查看原始圖片</button>':''}${reset}<button type="button" class="ghost" data-battle-reason-close>關閉詳情</button></div></div><p>${esc(result.reason)}</p>${metrics}${result.basis?`<details class="ux-battle-detail-basis"><summary>判定依據</summary><p>${esc(result.basis)}</p></details>`:''}${controls}<div class="ux-battle-cap-detail-actions">${sampleOnly?'':'<button type="button" class="ghost" data-battle-boss-edit>核對 BOSS 條件</button><button type="button" class="ghost" data-battle-role-edit>修改角色能力</button>'}${info.action==='row'?`<button type="button" class="ghost ux-battle-row-edit" data-battle-source-index="${selectedIndex}">修正技能資料</button>`:''}</div>`);
  }
  function renderResults(results,rows){
    lastResults=results;lastRows=rows;
    const desktop=Boolean(root.matchMedia?.('(min-width: 701px)').matches),sharedRole=desktop && commonRoleIssue(results);
    const notice=$('#uxBattleCapNotice'),message=sharedRole||confirmation.confirmed?(desktop?compactIssueSummary(results):issueSummary(results)):'';
    if(notice){
      notice.hidden=!message;text(notice.querySelector('span'),message);notice.title=issueSummary(results);
      if(notice.dataset)notice.dataset.sharedRole=String(sharedRole);
      const button=notice.querySelector('button');
      if(button){
        button.hidden=!(sharedRole||results.some(result=>result?.reasonCode==='target-mismatch'||/實測傷害超過/.test(result?.reason||'')));
        const action=sharedRole?'data-battle-role-edit':'data-battle-boss-edit',other=sharedRole?'data-battle-boss-edit':'data-battle-role-edit';
        if(!button.hasAttribute(action))button.setAttribute(action,'');
        if(button.hasAttribute(other))button.removeAttribute(other);
        const label=sharedRole?'補角色能力':'核對 BOSS 條件';
        text(button,label);if(button.getAttribute?.('aria-label')!==label)button.setAttribute('aria-label',label);
      }
    }
    if(sharedRole)selectedIndex=null;
    renderDetail();
  }
  function refreshContext(){
    const debug=root.__GMSMDebug;
    try{update(debug?.getBattleState?.(),debug?.unifiedShadowSnapshot?.());}catch(_){}
  }
  function openBossEditor(){
    $('#uxBattleCapContext')?.scrollIntoView({behavior:'smooth',block:'center'});
    const picker=$('#uxBattleBossCondition');if(picker)picker.open=true;
    $('#uxBattleBossTrigger')?.focus({preventScroll:true});
  }
  function openRoleEditor(){
    document.querySelector('.gmsm-workflow [data-gmsm-view="compare"]')?.click();
    requestAnimationFrame(()=>{
      if($('#resultSection')?.classList.contains('hidden'))$('#gmsmManualCharacterBtn')?.click();
      else $('[data-ux-character-edit]')?.click();
    });
  }
  function handleClick(event){
    const target=event.target;
    const reason=target.closest?.('[data-battle-reason-index]');
    if(reason){
      event.preventDefault();const index=Number(reason.dataset.battleReasonIndex);
      selectedIndex=selectedIndex===index && !$('#uxBattleCapDetail')?.hidden?null:index;
      if(selectedIndex!==null)root.GMSMBattleEvidencePresentationV01?.select(selectedIndex);
      renderDetail();if(selectedIndex!==null)$('#uxBattleCapDetail')?.scrollIntoView({behavior:'smooth',block:'nearest'});return;
    }
    if(target.closest?.('[data-battle-evidence-open]')){event.preventDefault();root.GMSMBattleEvidencePresentationV01?.select(selectedIndex,{open:true});return;}
    if(target.closest?.('[data-battle-confirm-data]')){
      event.preventDefault();const detail=$('#uxBattleCapDetail'),row=runtimeRows[selectedIndex],options={...getOverrides(row)};
      const input=detail?.querySelector('[data-battle-effect-ied]'),sample=detail?.querySelector('[data-battle-sample-confirm]');
      if(input){const raw=input.value.trim(),ied=Number(raw);if(raw===''||!Number.isFinite(ied)||ied<0||ied>100){text(detail.querySelector('[data-battle-confirm-error]'),'請填入已確認的技能額外無視（0～100）。');return;}options.skillIEDPct=ied;}
      if(sample)options.sampleConfirmed=sample.checked;
      setOverrides(row,options);return;
    }
    if(target.closest?.('[data-battle-confirm-reset]')){event.preventDefault();setOverrides(runtimeRows[selectedIndex],{});return;}
    if(target.closest?.('[data-battle-reason-close]')){event.preventDefault();selectedIndex=null;renderDetail();return;}
    if(target.closest?.('[data-battle-boss-edit]')){event.preventDefault();openBossEditor();return;}
    if(target.closest?.('[data-battle-role-edit]')){event.preventDefault();openRoleEditor();return;}
    if(target.closest?.('[data-r5-session-hexa-same-current]')){event.preventDefault();const result=root.__GMSMDebug?.r5ConfirmSessionHexaSameAsCurrent?.();if(!result?.ok)window.alert(result?.reason==='CURRENT_HEXA_INCOMPLETE'?'請先把目前六轉六顆核心填完整。':'目前無法確認這場戰鬥的六轉資料。');refreshContext();renderBattleHexaContext();return;}
    if(target.closest?.('[data-r5-session-hexa-exact]')){event.preventDefault();let state=null;try{state=root.__GMSMDebug?.getBattleHexaContextStatus?.();}catch(_){}const levels={};for(const row of state?.rows||[]){const initial=row?.battleCell?.state==='KNOWN'?String(row.battleCell.value):(row?.currentCell?.state==='KNOWN'?String(row.currentCell.value):'');const raw=window.prompt(`${row.label}｜這場戰鬥當時的等級（1～30）`,initial);if(raw===null)return;const n=Number(String(raw).trim());if(!Number.isInteger(n)||n<1||n>30){window.alert(`${row.label} 必須輸入 1～30 的整數。`);return;}levels[row.coreKey]=n;}const result=root.__GMSMDebug?.r5ConfirmSessionHexaExact?.(levels);if(!result?.ok)window.alert('六轉歷史資料沒有保存，請再確認輸入。');refreshContext();renderBattleHexaContext();return;}
    if(target.closest?.('[data-r5-hexa-same-current]')){event.preventDefault();const result=root.__GMSMDebug?.r5ConfirmPairHexaSameAsCurrent?.();if(!result?.ok){window.alert(result?.reason==='CURRENT_HEXA_INCOMPLETE'?'請先把目前六轉六顆核心填完整。':'目前無法確認這組戰鬥的六轉資料。');}refreshContext();renderBattleHexaContext();return;}
    if(target.closest?.('[data-r5-hexa-exact]')){event.preventDefault();let state=null;try{state=root.__GMSMDebug?.getBattleHexaContextStatus?.();}catch(_){}const levels={};for(const row of state?.rows||[]){const initial=row?.battleCell?.state==='KNOWN'?String(row.battleCell.value):(row?.currentCell?.state==='KNOWN'?String(row.currentCell.value):'');const raw=window.prompt(`${row.label}｜這兩場戰鬥當時的等級（1～30）`,initial);if(raw===null)return;const n=Number(String(raw).trim());if(!Number.isInteger(n)||n<1||n>30){window.alert(`${row.label} 必須輸入 1～30 的整數。`);return;}levels[row.coreKey]=n;}const result=root.__GMSMDebug?.r5ConfirmPairHexaExact?.(levels);if(!result?.ok)window.alert('六轉歷史資料沒有保存，請再確認輸入。');refreshContext();renderBattleHexaContext();return;}
    if(target.closest?.('[data-battle-hexa-apply-current]')){event.preventDefault();window.alert('R5 不會把目前六轉直接覆寫到舊戰鬥。請使用上方「當時與目前相同」或「設定當時等級」。');return;}
    if(target.closest?.('#uxBattleConfirmBoss')){event.preventDefault();refreshContext();confirmation.confirm();refreshContext();return;}
    const picker=$('#uxBattleBossCondition'),choice=target.closest?.('#uxBattleBossCondition [data-boss-defense]');
    if(choice){
      event.preventDefault();forwardBoss(choice.dataset.bossDefense);refreshContext();confirmation.confirm();refreshContext();
      if(picker)picker.open=false;$('#uxBattleBossTrigger')?.focus({preventScroll:true});return;
    }
    if(picker?.open && !target.closest?.('#uxBattleBossCondition'))picker.open=false;
  }
  async function handleChange(event){
    const input=event.target.closest?.('[data-battle-hexa-core]');
    if(!input)return;
    const row=input.closest('.ux-battle-hexa-row'),message=row?.querySelector('.ux-battle-hexa-validation');
    if(message)text(message,'');input.setCustomValidity?.('');
    let result=null;try{result=await root.__GMSMDebug?.saveBattleHexaLevel?.(input.dataset.battleHexaCore||'',input.value);}catch(error){result={status:'PERSIST_FAILED',reason:String(error?.message||error)};}
    if(result?.status==='SAVED'){
      if(message)text(message,`已保存目前 Lv${result.current?.value}；歷史戰鬥不會自動改變`);
      renderBattleHexaContext();return;
    }
    const msg=result?.status==='REJECTED_UNKNOWN'?'請輸入 Lv1～30；空白不會被當作 Lv1。':result?.status==='REJECTED_INVALID'?'等級必須是 1～30 的整數；0、9.6、31 都不會自動修正。':'等級保存失敗，原本資料未變更。';
    if(message)text(message,msg);input.setCustomValidity?.(msg);input.reportValidity?.();
  }
  document.addEventListener('click',handleClick,true);
  document.addEventListener('change',handleChange,true);
  document.addEventListener('toggle',event=>{if(event.target?.id==='uxBattleHexaContext')event.target.dataset.userToggled='1';},true);
  document.addEventListener('keydown',event=>{if(event.key==='Escape' && event.target.closest?.('#uxBattleBossCondition')){const picker=$('#uxBattleBossCondition');if(picker)picker.open=false;$('#uxBattleBossTrigger')?.focus();}});
  root.GMSMBattleContextPresentationV01=Object.freeze({update,gate,renderResults,reasonInfo,commonRoleIssue,issueSummary,compactIssueSummary,createConfirmationGate,forwardBoss,arrangeDesktopContext,confirmationText,renderBattleHexaContext,handleClick,handleChange,openBossEditor,openRoleEditor,getOverrides,setOverrides,activeCharacterSlot,dockRowPanel,releaseRowDetail,refreshInlineRows});
})(window);

/* UX2-R6.21: Battle desktop context mirror; retain R6.20 routing/edit/reupload guards. */
(() => {
 'use strict';
 // The Battle presenter owns editor docking. This only places the uploader.
 function placeBattleUploadAfterResult(upload,battleShell,player,editor){
  let anchor=editor?.parentElement===battleShell?editor:player;
  while(anchor?.parentElement&&anchor.parentElement!==battleShell)anchor=anchor.parentElement;
  if(anchor?.parentElement===battleShell&&anchor.nextElementSibling!==upload)anchor.after(upload);
 }
 function init() {
  const root=document.getElementById('gmsm-efficiency-calculator');
  if(!root)return;
  const $=(s,ctx=root)=>ctx?.querySelector?.(s)||null,$$=(s,ctx=root)=>[...(ctx?.querySelectorAll?.(s)||[])];
  // C3-R4: OCR workers cannot reliably import local file:// scripts in Chromium.
  // Make the supported launch path explicit before the user reaches OCR instead of
  // allowing a late WorkerGlobalScope/importScripts NetworkError.
  if(location.protocol==='file:'){
    const warning=document.createElement('aside');
    warning.className='gmsm-file-protocol-warning';
    warning.setAttribute('role','alert');
    warning.innerHTML='<strong>目前是直接開啟檔案模式，辨識功能無法正常載入。</strong><span>請關閉這個頁籤，改執行資料夾內的 <b>Start_Web_Test.bat</b>，再使用它開啟的 http://127.0.0.1 網址測試。</span>';
    root.prepend(warning);
  }
  $('#gmsmCompareEmpty')?.remove();
  const text=(s,v)=>{const e=$(s);if(e&&e.textContent!==v)e.textContent=v;};
  const ready=key=>$(`[data-quick-start-path="${key}"]`)?.classList.contains('is-ready')===true;
  const views=['guide','start','character','compare','ied'];
  const workspaceMap=[['.upload-card','compare'],['#resultSection','compare'],['#calcSection','compare'],['#uxBattleSection','battle'],['#uxHexaSection','hexa']];
  for(const selector of ['#uxBattleSection','#uxHexaSection']){
   const retired=$(selector);
   if(retired){retired.hidden=true;retired.inert=true;}
  }
  $('#gmsmDirectCompareIntro')?.removeAttribute('data-gmsm-workspace');
  for(const [s,v] of workspaceMap){const e=$(s);if(e)e.dataset.gmsmWorkspace=v;}
  const directJobMount=$('#gmsmDirectJobMount'),jobSetup=$('#jobSetup');if(directJobMount&&jobSetup&&!directJobMount.contains(jobSetup))directJobMount.appendChild(jobSetup);
  const desktopSetupGrid=$('#gmsmDesktopSetupGrid'),directCompareIntro=$('#gmsmDirectCompareIntro'),characterJobMount=$('#gmsmCharacterJobMount');

  const workflow=$('.gmsm-workflow');
  function updateWorkflowIndicator(){
   if(!workflow)return;
   const current=workflow.querySelector('button[aria-current="page"]')||workflow.querySelector('button[data-gmsm-view="guide"]');
   if(!current)return;
   workflow.style.setProperty('--gmsm-nav-x',`${current.offsetLeft}px`);
   workflow.style.setProperty('--gmsm-nav-w',`${current.offsetWidth}px`);
  }

  const BOSS_SELECTION_STORAGE_KEY='gmsm-efficiency-boss-preset';
  const BOSS_DEFENSE_STORAGE_KEY='gmsm-efficiency-boss-defense';
  function navView(view){if(view==='start'||view==='character')return 'compare';return view;}
  function show(view,focus=true){
   if(view==='gmsmBossPicker')view='ied';
   if(!views.includes(view))view='compare';
   if(view==='start'||view==='character')view='compare';
   root.dataset.gmsmView=view;
   const n=navView(view);$$('.gmsm-workflow button').forEach(b=>b.setAttribute('aria-current',b.dataset.gmsmView===n?'page':'false'));
   requestAnimationFrame(updateWorkflowIndicator);
   // R6.21 edit84: one owner schedules HEXA work.  Navigation only marks the
   // visible workspace ready for that scheduler; Battle detail actions never call
   // the route planner directly.
   if(view==='hexa') window.__GMSMDebug?.requestHexaEfficiencyRefresh?.();
   if(location.hash!==`#${view}`){try{history.pushState(null,'',`#${view}`);}catch(_){}}
   if(focus){const h=view==='guide'?$('#gmsmGuideTitle'):view==='compare'?($('#resultSection:not(.hidden) .section-heading h2')||$('#gmsmDirectTitle')):$(`[data-gmsm-workspace="${view}"]:not(.hidden) h2`);if(h){h.tabIndex=-1;h.focus({preventScroll:true});}window.scrollTo({top:0,behavior:'auto'});}
  }
  function selectedJob(){const type=$('#attackTypeSelect')?.value;return type==='physical'?'物理':type==='magic'?'魔法':'';}
  function defenseReady(){
   const input=runtimeDefense||$('#targetDefense');
   const raw=String(input?.value??'').trim(),value=Number(raw);
   return raw!=='' && Number.isFinite(value) && value>=0 && (typeof input?.checkValidity!=='function' || input.checkValidity());
  }
  function characterFieldsReady(){
   const type=$('#attackTypeSelect')?.value;
   const keys=type==='physical'
    ? ['physicalAttack','physicalAttackPct','physicalDamagePct','finalDamagePct','bossAttackPct']
    : type==='magic'
      ? ['magicAttack','magicAttackPct','magicDamagePct','finalDamagePct','bossAttackPct']
      : [];
   return keys.length>0 && keys.every(key=>{const el=$(`[data-field="${key}"]`);const raw=String(el?.value??'').trim();return raw!==''&&Number.isFinite(Number(raw));});
  }
  function state(){const job=selectedJob(),characterVisible=!$('#resultSection')?.classList.contains('hidden');return {job,selected:!!job,char:characterVisible&&ready('character')&&characterFieldsReady(),battle:ready('battle')||Boolean($('#battleRows > .battle-row:not(.manual-battle-editor)')),hexa:ready('hexa'),defense:defenseReady(),compareShown:!$('#comparisonResults')?.classList.contains('hidden')};}
  function analysisReady(st){return st.char;}

  const setupDefense=$('#gmsmStartDefense'),runtimeDefense=$('#targetDefense');
  const bossPicker=$('#gmsmBossPicker'),bossPickerPanel=$('#gmsmBossPickerPanel'),bossPickerName=$('#gmsmBossPickerName'),bossPickerValue=$('#gmsmBossPickerValue');
  const bossData=window.GMSMBossIgnoreDefensePresetsV01;
  const bossPresets=Array.isArray(bossData?.presets)?bossData.presets:[];
  const bossById=new Map(bossPresets.map(x=>[String(x.id),x]));
  const bossGroups=new Map();
  bossPresets.forEach(preset=>{const d=Number(preset.ignoreDefensePct);if(!bossGroups.has(d))bossGroups.set(d,[]);bossGroups.get(d).push(preset);});
  function bossGroupItems(defense){return bossGroups.get(Number(defense))||[];}
  function bossGroupLabel(defense){
   const items=bossGroupItems(defense);
   if(!items.length)return 'BOSS';
   if(items.length===1)return items[0].name;
   return `${items[0].name}等 ${items.length} 個 BOSS`;
  }
  function selectedBoss(){
   const d=String(runtimeDefense?.value||'').trim();
   return d?bossGroupLabel(Number(d)):'';
  }
  function persistBossDefense(value){try{value!==''?localStorage.setItem(BOSS_DEFENSE_STORAGE_KEY,String(value)):localStorage.removeItem(BOSS_DEFENSE_STORAGE_KEY);localStorage.removeItem(BOSS_SELECTION_STORAGE_KEY);}catch(_){}}
  const equipmentBoss=$('#equipmentBoss');
  const bossPickers=[bossPicker,equipmentBoss];
  function renderBossPickerPanel(){
   if(!bossPickerPanel)return;
   if(!bossPresets.length){bossPickerPanel.innerHTML='<div class="gmsm-boss-picker-loading">BOSS 資料尚未載入。</div>';return;}
   bossPickerPanel.innerHTML=[...bossGroups.entries()].sort((a,b)=>a[0]-b[0]).map(([defense,items])=>`<button type="button" class="gmsm-boss-tier gmsm-boss-tier-line" data-defense="${defense}" data-boss-defense="${defense}" aria-pressed="false" aria-label="選擇 ${defense}% BOSS無視防禦率：${items.map(item=>item.name).join('、')}"><strong class="gmsm-boss-tier-percent">${defense}%</strong><span class="gmsm-boss-tier-names-text">${items.map(item=>`<span>${item.name}</span>`).join('<i aria-hidden="true">·</i>')}</span><span class="gmsm-boss-tier-check" aria-hidden="true">✓</span></button>`).join('');
  }
  function renderBossPicker(){
   if(!runtimeDefense||!bossPicker)return;
   const defense=String(runtimeDefense.value||'').trim();

   textEl(bossPickerName,defense?bossGroupLabel(Number(defense)):'請選擇 BOSS');
   textEl(bossPickerValue,defense?`${defense}%`:'尚未設定');
   textEl($('#equipmentBossName'),bossPickerName.textContent);
   textEl($('#equipmentBossValue'),bossPickerValue.textContent);
   const names=bossGroupItems(defense).map(item=>item.name).join('、');
   textEl($('#gmsmBossCapTarget'),defense?`${names||'BOSS'}（防禦率 ${defense}%）`:'尚未選擇');
   for(const picker of bossPickers) $$('[data-boss-defense]',picker).forEach(button=>button.setAttribute('aria-pressed',defense!==''&&Number(button.dataset.bossDefense)===Number(defense)?'true':'false'));
  }
  function applyBossDefense(defense,{persist=true,dispatch=true}={}){
   if(!runtimeDefense||!Number.isFinite(Number(defense)))return;
   runtimeDefense.value=String(Number(defense));
   delete runtimeDefense.dataset.bossId;
   runtimeDefense.dataset.bossName=bossGroupLabel(defense);
   if(setupDefense)setupDefense.value=runtimeDefense.value;
   if(persist)persistBossDefense(runtimeDefense.value);
   if(dispatch){runtimeDefense.dispatchEvent(new Event('input',{bubbles:true}));runtimeDefense.dispatchEvent(new Event('change',{bubbles:true}));}
   renderBossPicker();
  }
  function restoreBossDefense(){
   let defense='';
   try{defense=String(localStorage.getItem(BOSS_DEFENSE_STORAGE_KEY)||'');if(!defense){const oldId=String(localStorage.getItem(BOSS_SELECTION_STORAGE_KEY)||'');const old=bossById.get(oldId);if(old)defense=String(old.ignoreDefensePct);}}catch(_){}
   if(defense!==''&&bossGroups.has(Number(defense))){const raw=String(runtimeDefense?.value||'').trim();if(raw===''||Number(raw)===Number(defense))applyBossDefense(Number(defense),{persist:true,dispatch:raw===''});}
  }
  renderBossPickerPanel();
  equipmentBoss.querySelector('.gmsm-boss-picker-panel').innerHTML=bossPickerPanel.innerHTML;
  restoreBossDefense();
  renderBossPicker();
  for(const picker of bossPickers){
   const trigger=picker.querySelector('summary');
   const panel=picker.querySelector('.gmsm-boss-picker-panel');
   const floating=typeof panel.showPopover==='function';
   if(floating)panel.setAttribute('popover','manual');
   function positionPanel(){
    if(!picker.open||!floating)return;
    const r=trigger.getBoundingClientRect(),w=Math.min(640,document.documentElement.clientWidth-24);
    const below=innerHeight-r.bottom-18,above=r.top-18;
    panel.style.setProperty('width',w+'px','important');
    panel.style.setProperty('left',Math.max(12,Math.min(r.left,document.documentElement.clientWidth-w-12))+'px','important');
    panel.style.setProperty('max-height',Math.max(100,Math.max(above,below))+'px','important');
    const h=panel.offsetHeight;
    panel.style.setProperty('top',(below>=h||below>=above?r.bottom+6:r.top-h-6)+'px','important');
   }
   picker.addEventListener('toggle',event=>{
    if(event.target!==picker||!floating)return;
    if(picker.open){
     if(!panel.matches(':popover-open'))panel.showPopover();
     positionPanel();
    }else if(panel.matches(':popover-open'))panel.hidePopover();
   });
   window.addEventListener('resize',positionPanel);
   window.addEventListener('scroll',()=>{if(picker.open)picker.open=false;},{passive:true});
   const close=()=>{picker.open=false;trigger.focus({preventScroll:true});};
   picker.addEventListener('click',event=>{
    const button=event.target.closest('[data-boss-defense]');
    if(!button||!runtimeDefense)return;
    applyBossDefense(Number(button.dataset.bossDefense));
    close();
   });
   picker.addEventListener('keydown',event=>{if(event.key==='Escape')close();});
   document.addEventListener('click',event=>{if(picker.open&&!picker.contains(event.target))picker.open=false;});
  }
  function syncDefenseFromRuntime(){if(setupDefense&&runtimeDefense&&setupDefense.value!==runtimeDefense.value)setupDefense.value=runtimeDefense.value;}
  function syncDefenseToRuntime(){if(!setupDefense||!runtimeDefense)return;if(runtimeDefense.value!==setupDefense.value){runtimeDefense.value=setupDefense.value;delete runtimeDefense.dataset.bossId;delete runtimeDefense.dataset.bossName;persistBossDefense('');runtimeDefense.dispatchEvent(new Event('input',{bubbles:true}));}}
  setupDefense?.addEventListener('input',()=>{syncDefenseToRuntime();schedule();});
  setupDefense?.addEventListener('change',()=>{syncDefenseToRuntime();runtimeDefense?.dispatchEvent(new Event('change',{bubbles:true}));});
  runtimeDefense?.addEventListener('input',()=>{syncDefenseFromRuntime();renderBossPicker();schedule();});

  const typeDialog=$('#manualAttackChoice');
  function manualCharacter(){
   if(!selectedJob()){ typeDialog.showModal(); return; }
   $('#gmsmManualCharacterBtn').click();
  }
  typeDialog.addEventListener('close',()=>{
   const value=typeDialog.returnValue;
   typeDialog.returnValue='';
   if(!['physical','magic'].includes(value))return;
   const type=$('#attackTypeSelect');
   type.value=value;
   for(const event of ['input','change'])type.dispatchEvent(new Event(event,{bubbles:true}));
   manualCharacter();
  });
  function scrollToContent(el,behavior='smooth'){
   if(!el)return;
   const sticky=$('.gmsm-context-strip');
   const stickyStyle=sticky?getComputedStyle(sticky):null;
   const stickyTop=Math.max(0,Number.parseFloat(stickyStyle?.top)||0);
   const offset=stickyTop+(sticky?.getBoundingClientRect?.().height||0)+(matchMedia('(max-width:700px)').matches?20:18);
   const top=Math.max(0,el.getBoundingClientRect().top+window.scrollY-offset);
   window.scrollTo({top,behavior});
  }
  function action(key){
   if(key==='guide-start'){show('compare');return;}
   if(key==='guide-battle'){show('battle');return;}
   if(key==='prepare'){show('compare');return;}
   if(key==='job'){show('compare');requestAnimationFrame(()=>$('#attackTypeSelect')?.focus());return;}
   if(key==='context'){show('compare');requestAnimationFrame(()=>{bossPicker?.scrollIntoView({block:'center',behavior:'smooth'});if(bossPicker)bossPicker.open=true;bossPicker?.querySelector('summary')?.focus();});return;}
   if(key==='manual-character'){manualCharacter();return;}
   if(key==='character'){show('compare');requestAnimationFrame(()=>scrollToContent($('#resultSection:not(.hidden)')||$('#dropZone')));return;}
   if(key==='battle'){show('battle');return;}
   if(key==='battle-result'){show('battle');requestAnimationFrame(()=>scrollToContent($('#battleSessionSummary')));return;}
   if(key==='compare'){show('compare');return;}
   if(key==='calculate'){show('compare');requestAnimationFrame(()=>{$('#calculateBtn')?.click();setTimeout(()=>scrollToContent($('#comparisonResults')),80);});return;}
   if(key==='hexa'){show('hexa');return;}
  }
  root.addEventListener('click',e=>{const nav=e.target.closest('button[data-gmsm-view]');if(nav){show(nav.dataset.gmsmView);return;}const a=e.target.closest('[data-gmsm-action]');if(a&&!a.disabled)action(a.dataset.gmsmAction);});
  const defenseHelp=$('#gmsmDefenseHelp'),defenseHelpText=$('#gmsmDefenseHelpText');
  function setDefenseHelp(open){if(!defenseHelp||!defenseHelpText)return;defenseHelp.setAttribute('aria-expanded',open?'true':'false');defenseHelpText.hidden=!open;}
  defenseHelp?.addEventListener('click',()=>setDefenseHelp(defenseHelp.getAttribute('aria-expanded')!=='true'));
  defenseHelp?.addEventListener('keydown',e=>{if(e.key==='Escape'){setDefenseHelp(false);defenseHelp.focus();}});
  root.addEventListener('click',e=>{if(defenseHelpText&&!defenseHelpText.hidden&&!e.target.closest('.gmsm-label-with-help'))setDefenseHelp(false);});

  document.addEventListener('gmsm:manual-character-open',()=>{
   show('compare');
   root.classList.add('gmsm-manual-character');
   requestAnimationFrame(()=>{
    const type=$('#attackTypeSelect');
    if(!type?.value) type?.focus();
    else $('.ux-character-summary [data-ux-character-field-edit]')?.focus();
   });
  });
  document.addEventListener('gmsm:character-rerecognition-reset',()=>{root.classList.remove('gmsm-manual-character');show('compare',false);schedule();});
  $('#uxHelpStart')?.addEventListener('click',()=>show('compare'));

  // Preserve existing paired-upload targets; keep upload editor secondary after data exists.
  const pair=$('#battlePairUploader');let upload;
  if(pair){
   const context=document.createElement('div');context.className='gmsm-battle-context';
   context.innerHTML='<label for="gmsmBattleJobSelect">職業 <select id="gmsmBattleJobSelect" aria-describedby="gmsmBattleJobHint"></select></label><span id="gmsmBattleJobHint"></span>';
   pair.prepend(context);
   upload=document.createElement('details');upload.className='gmsm-battle-upload';upload.open=true;
   const s=document.createElement('summary');s.textContent='提供 / 更換戰鬥分析資料';upload.append(s);pair.before(upload);upload.append(pair);
   const battleProgress=$('#uxBattleProgress');if(battleProgress)upload.append(battleProgress);
   const baseline=$('#battleBaselinePairDropZone'),burst=$('#battleBurstPairDropZone');
   const pairGrid=$('.battle-pair-upload-grid',pair); if(pairGrid&&burst&&baseline) pairGrid.append(burst,baseline);
   baseline?.classList.add('gmsm-battle-baseline-zone');
   burst?.classList.add('gmsm-battle-burst-zone');
   const baselineStep=$('.battle-pair-step',baseline),burstStep=$('.battle-pair-step',burst);
   textEl(baselineStep,'效益校準'); textEl(burstStep,'主要');
   textEl($('strong',baseline),'無增傷基準');
   textEl($('span:not(.battle-pair-step)',baseline),'提供效益基準：系統會自動檢查同角色、同 BOSS 的未卡頂證據。');
   textEl($('strong',burst),'完整爆發');
   textEl($('span:not(.battle-pair-step)',burst),'提供正常爆發戰鬥，用於判定本場卡頂狀態。');
   textEl($('#battlePairStatus'),'完整爆發用來判定本場卡頂；系統會從無增傷基準自動建立可用的效益基準，玩家不需手動挑技能。');
   const manual=$('.gmsm-manual-entry',pair),actions=$('.battle-pair-actions',pair);
   textEl(manual,'手動建立戰鬥資料');
   manual?.classList.add('ghost');
   if(manual&&actions&&manual.parentElement!==actions)actions.insertBefore(manual,$('#battlePairResetBtn')); 
   const status=$('#battlePairStatus');
   if(actions && status && !$('.ux-battle-upload-toolbar',pair)){
    const toolbar=document.createElement('div');toolbar.className='ux-battle-upload-toolbar';
    const stepHint=document.createElement('span');stepHint.id='gmsmBattleActionHint';stepHint.className='gmsm-action-step-hint';stepHint.setAttribute('role','status');stepHint.textContent='請先選擇攻擊類型';
    actions.before(toolbar);toolbar.append(stepHint,actions,status);
   }
   // R6.16: position is state-driven in sync(); before analysis it stays directly under the Battle heading, after results it becomes compact secondary data management.
  }
  function battleGuidanceStep(jobReady,defenseReady,baselineCount,burstCount){
   if(!jobReady)return 'job';
   if(!defenseReady)return 'boss';
   return Number(baselineCount||0)>0&&Number(burstCount||0)>0?'analyze':'images';
  }
  function syncBattleContext(){
   const source=$('#jobSelect'),mirror=$('#gmsmBattleJobSelect');
   if(!source||!mirror)return;
   if(mirror.innerHTML!==source.innerHTML)mirror.innerHTML=source.innerHTML;
   if(mirror.value!==source.value)mirror.value=source.value;
   const missingJob=!source.value;
   let pairState=null;try{pairState=window.__GMSMDebug?.getBattlePairState?.()||null;}catch(_){}
   const baselineCount=Number(pairState?.baselineFiles?.length||0),burstCount=Number(pairState?.burstFiles?.length||0);
   const defenseReady=String($('#targetDefense')?.value||'').trim()!=='';
   const guidanceStep=battleGuidanceStep(!missingJob,defenseReady,baselineCount,burstCount);
   const context=mirror.closest?.('.gmsm-battle-context')||null;
   if(context){context.dataset.missingJob=String(missingJob);context.dataset.guidanceStep=guidanceStep;}
   const pairUploader=$('#battlePairUploader');if(pairUploader?.dataset){pairUploader.dataset.missingJob=String(missingJob);pairUploader.dataset.guidanceStep=guidanceStep;pairUploader.dataset.baselineReady=String(baselineCount>0);pairUploader.dataset.burstReady=String(burstCount>0);}
   const bossCondition=$('#uxBattleBossCondition');if(bossCondition?.dataset)bossCondition.dataset.stepActive=String(guidanceStep==='boss');
   const stepHint=$('#gmsmBattleActionHint');if(stepHint){stepHint.dataset.step=guidanceStep;textEl(stepHint,guidanceStep==='job'?'請先選擇攻擊類型':guidanceStep==='boss'?'請先選擇 BOSS 防禦力':guidanceStep==='images'?'請加入完整爆發與無增傷基準圖片':'圖片已備妥，請開始分析');}
   text('#gmsmBattleJobHint',missingJob?'請先選擇攻擊類型':'與能力比較共用職業設定');
   window.GMSMMenuPickerV01?.enhance(source);
   window.GMSMMenuPickerV01?.enhance(mirror);
  }
  function handleBattleJobChange(event){
   const source=$('#jobSelect');if(!source)return;
   if(source.value!==event.target.value){
    source.value=event.target.value;
    // The canonical runtime retains its confirmation/cancel and data-reset behavior.
    source.dispatchEvent(new Event('change',{bubbles:true}));
   }
   syncBattleContext();
   schedule();
  }
  $('#gmsmBattleJobSelect')?.addEventListener('change',handleBattleJobChange);
  function openBattleUpload(focusBaseline=false){
   if(!upload)return;
   upload.dataset.reuploadPending='1';
   upload.open=true;
   requestAnimationFrame(()=>{
    scrollToContent(upload);
    const target=$(focusBaseline?'#battleBaselinePairDropZone':'#battleBurstPairDropZone');
    target?.focus?.({preventScroll:true});
   });
  }
  root.addEventListener('click',e=>{
   const trigger=e.target.closest?.('[data-ux-battle-reupload],[data-ux-battle-baseline]');
   if(!trigger)return;
   e.preventDefault();
   openBattleUpload(trigger.hasAttribute('data-ux-battle-baseline'));
  });
  const uploadSummary=upload?$(':scope > summary',upload):null;
  function handleBattleUploadSummaryClick(){
   // Commit the intended native toggle before the next presentation sync;
   // the asynchronous toggle event can otherwise arrive after sync reopens it.
   if(upload.open)delete upload.dataset.reuploadPending;
   else upload.dataset.reuploadPending='1';
  }
  uploadSummary?.addEventListener('click',handleBattleUploadSummaryClick);
  upload?.addEventListener('toggle',()=>{if(!upload.open)delete upload.dataset.reuploadPending;});
  $('#battlePairAnalyzeBtn')?.addEventListener('click',()=>{if(upload)delete upload.dataset.reuploadPending;});
  const intro=$('.ux-hexa-intro');if(intro){const cost=document.createElement('div');cost.className='gmsm-hexa-cost';cost.id='gmsmHexaCost';intro.append(cost);}
  const results=$('#comparisonResults'),target=$('#uxTargetBar'),schemes=$('.ux-advanced-compare-tools');
  if(target&&schemes)schemes.before(target);
  if(target)target.open=true;
  // Keep one primary compare button, following the editable schemes.
  // Existing IDs and listeners remain owned by the calculation runtime.
  const uploadCard=$('.upload-card'),resultCard=$('#resultSection');
  if(desktopSetupGrid&&directCompareIntro&&uploadCard){
   desktopSetupGrid.append(directCompareIntro,uploadCard);
   if(resultCard)desktopSetupGrid.after(resultCard);
  } else if(uploadCard&&resultCard) uploadCard.after(resultCard);
  const toolbar=$('.upload-card .toolbar'),crop=$('#cropMode')?.closest('label'),manualAlt=$('.gmsm-character-alternative',uploadCard);
  const cropSelect=$('#cropMode'),manualToolbarButton=manualAlt?.querySelector('button[data-gmsm-action="manual-character"]');
  if(cropSelect)cropSelect.value='auto';
  if(crop){crop.hidden=true;crop.setAttribute('aria-hidden','true');}
  if(toolbar&&manualToolbarButton){
   manualToolbarButton.id='gmsmManualToolbarBtn';
   manualToolbarButton.className='gmsm-manual-toolbar-btn';
   const clearButton=$('#clearBtn',toolbar);
   clearButton?toolbar.insertBefore(manualToolbarButton,clearButton):toolbar.appendChild(manualToolbarButton);
   manualAlt?.remove();
  }
  if(toolbar&&!$('#gmsmCompareActionJobHint')){
   const jobHint=document.createElement('div');jobHint.id='gmsmCompareActionJobHint';jobHint.className='gmsm-action-job-hint';jobHint.setAttribute('role','status');jobHint.textContent='請先選擇攻擊類型';toolbar.after(jobHint);
  }
  text('.upload-card .section-heading h2','提供角色能力');
  text('#resultSection .section-heading h2','確認角色數值');
  text('#calcSection .section-heading h2','未卡頂傷害增幅');
  text('#uxTargetBar > summary','試算條件');
  text('.ux-advanced-compare-tools > summary','想提升哪些能力？');
  text('#dropZone strong','選擇或拖曳角色能力截圖');
  text('.gmsm-character-alternative > span','');
  text('#recognizeBtn','辨識角色能力');

  function makePageGuide(workspace,id){
   const host=$(workspace);if(!host||$('#'+id))return;
   const guide=document.createElement('section');guide.id=id;guide.className='gmsm-page-guide';guide.innerHTML='<div><span class="gmsm-guide-kicker">資料編輯</span><strong class="gmsm-guide-title"></strong><p class="gmsm-guide-copy"></p></div><div class="gmsm-guide-actions"><button type="button" class="gmsm-primary-action gmsm-guide-primary"></button><button type="button" class="gmsm-secondary-action gmsm-guide-secondary"></button></div>';
   const heading=$('.section-heading',host)||$('.ux-workspace-heading',host)||host.firstElementChild;if(heading)heading.after(guide);else host.prepend(guide);
  }
  makePageGuide('.upload-card','gmsmCharacterGuide');makePageGuide('#uxBattleSection','gmsmBattleGuide');makePageGuide('#calcSection','gmsmCompareGuide');makePageGuide('#uxHexaSection','gmsmHexaGuide');
  function setAction(el,label,key,hidden=false){if(!el)return;if(el.hidden!==hidden)el.hidden=hidden;if(el.textContent!==label)el.textContent=label;if(el.dataset.gmsmAction!==key)el.dataset.gmsmAction=key;}
  function setPageGuide(id,title,copy,primary,secondary=null,tone='info'){const g=$('#'+id);if(!g)return;if(g.dataset.tone!==tone)g.dataset.tone=tone;textEl($('.gmsm-guide-title',g),title);textEl($('.gmsm-guide-copy',g),copy);const p=$('.gmsm-guide-primary',g),s=$('.gmsm-guide-secondary',g);if(primary)setAction(p,primary[0],primary[1]);else if(p&&!p.hidden)p.hidden=true;if(secondary)setAction(s,secondary[0],secondary[1]);else if(s&&!s.hidden)s.hidden=true;}
  function textEl(e,v){if(e&&e.textContent!==v)e.textContent=v;}
  function setNavState(view,cls){const b=$(`.gmsm-workflow [data-gmsm-view="${view}"]`);if(!b)return;if(b.classList.contains(cls)&&['is-complete','is-available','is-pending'].filter(x=>b.classList.contains(x)).length===1)return;b.classList.remove('is-complete','is-available','is-pending');b.classList.add(cls);}
  function setSourceState(card,statusEl,readyState,readyText,pendingText){const c=$(`[data-gmsm-data-card="${card}"]`),next=readyState?'complete':'pending';if(c&&c.dataset.state!==next)c.dataset.state=next;text(statusEl,readyState?readyText:pendingText);}

  let lastBattle=false,pending=false;
  function sync(){
   pending=false;syncBattleRequirementLinks();syncDefenseFromRuntime();syncBattleContext();renderBossPicker();const st=state(),canAnalyze=analysisReady(st),def=String(runtimeDefense?.value||'').trim(),boss=selectedBoss();
   // Battle is a separate tool workspace. Keep its data entry first until results exist; after analysis, move the same preserved uploader below the result table.
   // R6.17: DO NOT re-insert the same node on every sync. #uxBattleSection is MutationObserved,
   // and unconditional heading.after(upload)/player.after(upload) created a self-sustaining
   // mutation -> sync -> mutation loop that could starve the Analyze click/workflow.
   if(upload){const battleShell=$('#uxBattleSection'),heading=$('#uxBattleSection > .ux-workspace-heading'),player=$('#uxBattleSection .ux-battle-player-view');if(battleShell){
     if(st.battle&&player){
       const editor=$('.ux-battle-rows-details.ux-editing',battleShell);
       placeBattleUploadAfterResult(upload,battleShell,player,editor);
     }
     else if(heading){const context=$('#uxBattleCapContext');const anchor=window.matchMedia('(min-width: 701px)').matches&&context?.parentElement===battleShell?context:heading;if(anchor.nextElementSibling!==upload)anchor.after(upload);}
     const summary=$(':scope > summary',upload);if(summary){summary.hidden=!st.battle;textEl(summary,st.battle?'更換戰鬥分析資料':'提供戰鬥資料');}
     const shouldOpen=!st.battle||upload.dataset.reuploadPending==='1';if(upload.open!==shouldOpen)upload.open=shouldOpen;
   }}root.classList.toggle('gmsm-r51-context-ready',Boolean(st.selected&&st.defense));root.classList.toggle('gmsm-r51-character-ready',Boolean(st.char));
   const uploadCard=$('.upload-card'),reuploadOpen=uploadCard?.classList.contains('ux-character-reupload-open')===true;
   root.classList.toggle('gmsm-r65-reupload-open',reuploadOpen);
   const resultVisible=!!$('#resultSection:not(.hidden)');
   const charPresented=Boolean(st.char||(resultVisible&&characterFieldsReady()));
   const compareImageArea=$('#imageArea');
   const compareImageReady=Boolean($('#fileInput')?.files?.length||(compareImageArea&&!compareImageArea.classList.contains('hidden'))||$('#recognizeBtn')?.disabled===false);
   const characterSource=$('.ux-character-source');
   const compareReupload=characterSource?.dataset.reuploadPending==='1'||characterSource?.dataset.reuploadIntent==='1';
   const reviewed=resultVisible && !compareReupload && !reuploadOpen &&
    (characterSource?.dataset.recognitionCompleted==='1' || charPresented);
   root.classList.toggle('character-reviewed',reviewed);
   const compareNeedsInput=!st.char||compareReupload;
   root.dataset.compareGuidanceStep=compareNeedsInput&&!compareImageReady?'image':compareNeedsInput?'analyze':'complete';
   const battleRoleRequired=$('#uxBattleCapNotice')?.dataset.sharedRole==='true'&&!$('#uxBattleCapNotice')?.hidden;
   root.dataset.battleRoleRequired=String(battleRoleRequired);
   root.classList.toggle('gmsm-r66-character-present',charPresented);
   const wantedJobMount=charPresented&&characterJobMount?characterJobMount:directJobMount;
   if(wantedJobMount&&jobSetup&&jobSetup.parentElement!==wantedJobMount)wantedJobMount.appendChild(jobSetup);
   $$('.gmsm-character-alternative button').forEach(button=>{button.disabled=false;});
   const manualToolbar=$('#gmsmManualToolbarBtn');if(manualToolbar)manualToolbar.disabled=false;
   const compareJobHint=$('#gmsmCompareActionJobHint');if(compareJobHint)compareJobHint.hidden=true;
   text('.calculator-setup-hint',st.selected?'可隨時切換物理或魔法。':'上傳截圖可自動辨識，也可以自己選物理或魔法。');

   // Step 1: analysis context is intentionally up front.
   const hasDefenseInput=def!=='';
   if(!st.selected&&!hasDefenseInput)text('#gmsmSetupStatus','尚未設定');
   else if(!st.selected)text('#gmsmSetupStatus',`${def}% · 待選攻擊類型`);
   else if(hasDefenseInput&&!st.defense)text('#gmsmSetupStatus',`${st.job} · BOSS 無視防禦率有誤`);
   else if(!st.defense)text('#gmsmSetupStatus',`${st.job} · BOSS 未設定（一般能力可比較）`);
   else text('#gmsmSetupStatus',`${st.job} · ${boss||'BOSS'} · ${def}%`);

   // Step 2: character is required, Battle is an optional capability unlock.
   setSourceState('character','#gmsmCharacterDataStatus',st.char,'完成','尚未提供');
   setSourceState('battle','#gmsmBattleDataStatus',st.battle,'完成','可略過');


   // Step 3: explicit capability unlocks instead of making users infer dependencies.
   const compare=$('#gmsmUnlockCompare'),battle=$('#gmsmUnlockBattle'),hexa=$('#gmsmUnlockHexa');
   if(compare)compare.disabled=!canAnalyze;if(battle)battle.disabled=!st.battle;if(hexa)hexa.disabled=st.job==='施亞'?!st.battle:!st.hexa;
   text('#gmsmCompareStatus',canAnalyze?(st.defense?'可用':'可用 · BOSS 選填'):!st.selected?'待選攻擊類型':!st.char?'缺角色':'未解鎖');
   text('#gmsmBattleResultStatus',st.battle?'可用':'需戰鬥分析');
   text('#gmsmHexaStatus',st.hexa?'可用':st.battle?'尚缺條件':'需戰鬥分析');
   if(canAnalyze&&st.battle)text('#gmsmResultHubSummary','全部可用');
   else if(canAnalyze)text('#gmsmResultHubSummary','能力比較可用');
   else text('#gmsmResultHubSummary','等待必要資料');

   text('#gmsmMiniJob',st.selected?st.job:'自動辨識');
   text('#gmsmMiniStatus',canAnalyze?(st.battle?'全部就緒':'能力比較可用'):'準備中');
   const mini=$('#gmsmMiniNext');if(mini){if(!st.selected)setAction(mini,'選攻擊類型','job');else if(!st.char)setAction(mini,'提供角色能力','character');else setAction(mini,'查看能力比較','compare');}

   setNavState('compare',canAnalyze?'is-complete':'is-available');setNavState('battle',st.battle?'is-complete':'is-available');setNavState('hexa',st.hexa?'is-complete':st.battle?'is-available':'is-pending');const currentTop=navView(root.dataset.gmsmView||'compare');$$('.gmsm-workflow button').forEach(b=>{const next=b.dataset.gmsmView===currentTop?'page':'false';if(b.getAttribute('aria-current')!==next)b.setAttribute('aria-current',next);});updateWorkflowIndicator();

   setPageGuide('gmsmCharacterGuide',st.char?'角色能力已載入':'加入角色能力','',null,null,st.char?'success':'info');
   setPageGuide('gmsmBattleGuide',st.battle?'戰鬥分析已完成':'加入戰鬥分析',st.battle?'':'單場完整爆發僅供本場卡頂判定。',null,null,st.battle?'success':'info');
   setPageGuide('gmsmCompareGuide',canAnalyze?'可以開始比較':'還差角色資料',!st.selected?'先選物理或魔法。':!st.char?'先加入角色能力。':'',canAnalyze?['開始比較','calculate']:(!st.selected?['選擇攻擊類型','job']:['加入角色能力','character']),null,canAnalyze?'success':'warning');
   const compareGuide=$('#gmsmCompareGuide');
   if(compareGuide){if(compareGuide.hidden!==canAnalyze)compareGuide.hidden=canAnalyze;const duplicate=$('.gmsm-guide-primary',compareGuide);if(duplicate&&canAnalyze)duplicate.hidden=true;}
   setPageGuide('gmsmHexaGuide',st.hexa?'六轉配點':'需要戰鬥分析',st.hexa?'':'精確效益需完整爆發、有效未卡頂基準及對應角色／HEXA／BOSS 條件。',st.hexa?null:['前往戰鬥分析','battle'],null,st.hexa?'success':'warning');
   const charGuide=$('#gmsmCharacterGuide'),battleGuide=$('#gmsmBattleGuide'),hexaGuide=$('#gmsmHexaGuide');
   if(charGuide&&!charGuide.hidden)charGuide.hidden=true;
   if(battleGuide&&battleGuide.hidden!==st.battle)battleGuide.hidden=st.battle;
   if(hexaGuide&&hexaGuide.hidden!==st.hexa)hexaGuide.hidden=st.hexa;

   // Keep the original compare context synchronized and explain boss-only normal flow.
   const cg=$('#gmsmContextGuide');if(cg){const tone=canAnalyze?'success':'warning';if(cg.dataset.tone!==tone)cg.dataset.tone=tone;const contextLine=st.defense?`${boss||'BOSS'} · 無視防禦率 ${def}%`:'一般能力可直接比較 · 試算無視防禦率再選 BOSS';const html=canAnalyze?`<span class="gmsm-context-guide-icon" aria-hidden="true">✓</span><div><strong>${st.job}</strong><span>${contextLine}</span></div>`:`<span class="gmsm-context-guide-icon" aria-hidden="true">!</span><div><strong>還差一項</strong><span>${!st.selected?'選擇攻擊類型':'加入角色能力'}</span></div>`;if(cg.innerHTML!==html)cg.innerHTML=html;}

   const skillField=$('#gmsmSkillDamageField');
   if(skillField)skillField.hidden=false;
   const empty=$('#calcSection')?.classList.contains('hidden')??true;root.dataset.gmsmCompareEmpty=String(empty);
   if(upload&&st.battle!==lastBattle){upload.open=!st.battle;lastBattle=st.battle;}
   const stats=$$('.hexa-player-route-stats>span').filter(e=>/成本/.test(e.querySelector('small')?.textContent||''));text('#gmsmHexaCost',stats.length?'路線資源 · '+stats.map(e=>e.textContent.trim().replace(/\s+/g,' ')).join(' · '):'等待六轉資料');
  }

  // R6.7: clearing after reopening recognition must always return to the uploader, never a blank compare workspace.
  $('#clearBtn')?.addEventListener('click',()=>requestAnimationFrame(()=>{
   const source=$('.ux-character-source'),upload=$('.upload-card');
   if(source){delete source.dataset.reuploadPending;source.open=true;}
   upload?.classList.remove('ux-character-reupload-open','ux-character-source-hidden','ux-character-ready');
   root.classList.remove('gmsm-r65-reupload-open','gmsm-r66-character-present','gmsm-r51-character-ready');
   show('compare',false);schedule();
  }));

  function syncBattleRequirementLinks(){
   const nodes=$$('#equipmentCompareResult strong, #gmsmAdvancedMaxDamageResult strong');
   nodes.forEach(el=>{
    const needsBattle=/需要戰鬥(?:分析|卡頂)資料/.test((el.textContent||'').trim());
    if(needsBattle){
      el.classList.add('gmsm-battle-required-link');
      el.dataset.gmsmAction='battle';
      el.setAttribute('role','button');
      el.setAttribute('tabindex','0');
      el.setAttribute('aria-label','前往戰鬥分析');
      el.title='前往戰鬥分析';
    } else if(el.classList.contains('gmsm-battle-required-link')){
      el.classList.remove('gmsm-battle-required-link');
      delete el.dataset.gmsmAction;
      el.removeAttribute('role');
      el.removeAttribute('tabindex');
      el.removeAttribute('aria-label');
      el.removeAttribute('title');
    }
   });
  }
  root.addEventListener('keydown',e=>{
   const link=e.target.closest?.('.gmsm-battle-required-link[data-gmsm-action="battle"]');
   if(link&&(e.key==='Enter'||e.key===' ')){e.preventDefault();action('battle');}
  });

  // Direct-tool convenience: paste a screenshot anywhere on the ability-compare page.
  document.addEventListener('paste',e=>{
   if(root.dataset.gmsmView!=='compare')return;
   const active=document.activeElement;if(active&&/^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)&&!active.matches('.ux-character-inline-input'))return;
   const files=[...(e.clipboardData?.files||[])].filter(f=>/^image\//.test(f.type));if(!files.length)return;
   const input=$('#fileInput');if(!input||typeof DataTransfer==='undefined')return;
   const dt=new DataTransfer();files.forEach(f=>dt.items.add(f));input.files=dt.files;input.dispatchEvent(new Event('change',{bubbles:true}));e.preventDefault();
  });

  function schedule(){if(!pending){pending=true;requestAnimationFrame(sync);}}
  const observer=new MutationObserver(schedule);for(const s of ['#quickStart','#resultSection','#hexaEfficiencyBody','#compareRows','#comparisonResults','#equipmentCompareResult','#gmsmAdvancedMaxDamageResult','#uxBattleSection']){const e=$(s);if(e)observer.observe(e,{childList:true,subtree:true,attributes:true,attributeFilter:['class'],characterData:true});}
  function initialView(){
   const fromHash=location.hash.slice(1);
   if(fromHash==='gmsmBossPicker')return 'ied';
   if(views.includes(fromHash))return fromHash;
   if(fromHash==='battle'||fromHash==='hexa')return 'compare';
   return 'guide';
  }
  root.addEventListener('change',schedule);root.addEventListener('input',schedule);window.addEventListener('hashchange',()=>show(location.hash.slice(1)));window.addEventListener('resize',()=>requestAnimationFrame(updateWorkflowIndicator));
  // Keep the percentage markers in the same coordinate system as the image.
  const phoneGuide=matchMedia('(max-width: 760px)');
  const skillIedInput=$('#gmsmBossCapSkillIed');
  const desktopHint=skillIedInput.placeholder;
  function updateSkillIedHint(){
   skillIedInput.placeholder=phoneGuide.matches?'預設 0%':desktopHint;
  }
  updateSkillIedHint();
  phoneGuide.addEventListener('change',updateSkillIedHint);
  for(const image of root.querySelectorAll('.battle-guide-layout .battle-example')){
   const viewport=document.createElement('div');
   viewport.className='battle-zoom-viewport';
   const toggle=document.createElement('button');
   toggle.type='button';
   toggle.className='site-button site-operation';
   function zoom(on){
    viewport.classList.toggle('is-zoomed',on);
    toggle.setAttribute('aria-pressed',String(on));
    toggle.textContent=on?'縮小圖片（可左右滑動）':'放大圖片';
    viewport.scrollLeft=0;
   }
   function mountGuide(){
    zoom(false);
    if(phoneGuide.matches){
     image.before(viewport);
     viewport.append(image);
     viewport.after(toggle);
    }else if(viewport.isConnected){
     viewport.replaceWith(image);
     toggle.remove();
    }
   }
   const switchZoom=()=>zoom(!viewport.classList.contains('is-zoomed'));
   toggle.addEventListener('click',switchZoom);
   viewport.addEventListener('click',switchZoom);
   phoneGuide.addEventListener('change',mountGuide);
   mountGuide();
  }
  syncDefenseFromRuntime();show(initialView(),false);sync();requestAnimationFrame(updateWorkflowIndicator);
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();

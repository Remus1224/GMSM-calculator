// Single numeric profile. Images and OCR working data live only in the current page.
(function(root){
  'use strict';
  const DB='gmsm-player-slots-v1',ACTIVE='gmsm-player-active-slot-v1';
  const ID='single-profile-v1',PENDING='gmsm-efficiency-single-pending-v1';
  let db,bridge,slot,status,restoring=true,revision=0,ready=false,readyResolve;
  let writingToken=null;
  let lastSignature='',chain=Promise.resolve(),timer,conflict='',failed=false;
  const readyPromise=new Promise(resolve=>{readyResolve=resolve;});
  const $=selector=>document.querySelector(selector);
  const busy=()=>Boolean(root.GMSMOcrOperationPresentationV01?.getOwner() || root.__GMSMDebug?.getBattleState?.().recognitionRunning || root.__GMSMDebug?.getBattlePairState?.().running);
  const uid=()=>root.crypto.randomUUID?.() ?? Array.from(root.crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
  function pendingEdit(){
    const editor=$('.ux-character-summary .ux-character-inline-input');
    return editor && (editor.validity.badInput || editor.value!==editor.defaultValue);
  }
  function confirmDiscard(action){
    return !pendingEdit() || root.confirm(`角色能力尚未儲存。確定要捨棄修改並${action}嗎？取消後可按「儲存」保留修改。`);
  }
  document.addEventListener('gmsm:before-character-image-replace',event=>{
    if(!pendingEdit())return;
    if(!confirmDiscard('換用新的角色截圖')){
      event.preventDefault();
      return;
    }
    $('.ux-character-summary')?.dispatchEvent(new Event('discard-character-edit'));
  });
  function confirmSwitch(target='角色'){
    return confirmDiscard('切換'+target);
  }
  // 必須早於文件層的辨識畫面重設，以及下方清除時的存檔處理。
  root.addEventListener('click',event=>{
    const button=event.target.closest?.('#clearBtn,[data-reset-character],#recognizeBtn,[data-ux-character-reupload]');
    if(!button || button.disabled)return;
    if(button.hasAttribute('data-reset-character')){
      event.preventDefault();
      event.stopImmediatePropagation();
      $('#clearBtn').click();
      return;
    }
    const clear=button.id==='clearBtn';
    if(clear && (busy() || restoring || conflict)){
      event.preventDefault();event.stopImmediatePropagation();
      if(conflict)root.alert(conflict);
      return;
    }
    const accepted=clear
      ? root.confirm((pendingEdit()?'角色能力尚未儲存。':'')+'確定要清除角色資料及試算設定嗎？目前的截圖、未完成的修改與本機存檔都會重置，清除後無法復原。')
      : confirmDiscard('重新辨識角色能力');
    if(!accepted){
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    if(pendingEdit()||clear)$('.ux-character-summary')?.dispatchEvent(new Event('discard-character-edit'));
  },true);
  // 在面板重繪和自動存檔前處理原生選單及自訂選單。
  function guardAttackSwitch(event){
    const control=event.target;
    if(control.id!=='attackTypeSelect'||restoring)return;
    const editor=$('.ux-character-summary .ux-character-inline-input');
    if(!editor)return;
    if(event.type==='input'||control.value===editor.dataset.attackType){
      event.stopImmediatePropagation();
      return;
    }
    if(!confirmSwitch('主要攻擊類型')){
      event.stopImmediatePropagation();
      control.value=editor.dataset.attackType;
      root.GMSMMenuPickerV01?.refresh(control);
      return;
    }
    editor.closest('.ux-character-summary').dispatchEvent(new Event('discard-character-edit'));
  }
  root.addEventListener('input',guardAttackSwitch,true);
  root.addEventListener('change',guardAttackSwitch,true);
  function warnEdit(event){
    if(!pendingEdit())return;
    event.preventDefault();
    event.returnValue=true;
  }
  let lastMessage='',lastError=false;
  function refreshEditStatus(){
    if(pendingEdit())root.addEventListener('beforeunload',warnEdit);
    else root.removeEventListener('beforeunload',warnEdit);
    if(status)message(lastMessage,lastError);
  }
  function message(text,error=false){
    lastMessage=text;lastError=error;
    status.textContent=conflict || (error?text:pendingEdit()?'角色能力尚未儲存，請按「儲存」確認。':text);
    status.hidden=!status.textContent;
    status.dataset.error=String(Boolean(conflict||error||pendingEdit()));
  }
  function request(req){return new Promise((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
  function done(tx){return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('儲存交易中斷'));tx.onerror=()=>reject(tx.error);});}
  function connect(){
    return new Promise((resolve,reject)=>{
      const req=root.indexedDB.open(DB,1);
      let expired=false;
      const timeout=setTimeout(()=>{
        expired=true;
        reject(Error('讀取逾時，請關閉其他分頁後重新整理。'));
      },10000);
      req.onupgradeneeded=()=>{
        req.result.createObjectStore('slots',{keyPath:'id'});
        req.result.createObjectStore('assets',{keyPath:'id'});
      };
      req.onsuccess=()=>{
        clearTimeout(timeout);
        if(expired)req.result.close();else resolve(req.result);
      };
      req.onerror=()=>{clearTimeout(timeout);reject(req.error);};
      req.onblocked=()=>message('請關閉舊版分頁後重新開啟存檔。',true);
    });
  }
  let preserved=null;
  document.addEventListener('gmsm:replacement-start',()=>{preserved=numericState();});
  document.addEventListener('gmsm:replacement-end',()=>{preserved=null;});
  function numericState(){
    const {state:s}=bridge.exportState();
    const cells={};
    if(s.characterShown){
      for(const [key,cell] of Object.entries(s.activeCharacterCells)){
        const value=bridge.panelValue(key);
        if(value!==null)cells[key]={availability:'KNOWN',value,provenance:cell.provenance};
      }
    }
    return {version:1,battle:{rows:[]},characterSlotId:ID,job:s.job,jobInternal:s.jobInternal,
      attackType:s.attackType,manualAttackTypeCell:s.manualAttackTypeCell,
      characterShown:Object.keys(cells).length>0,activeCharacterCells:cells,
      inputs:{skillDamage:s.inputs.skillDamage,targetDefense:s.inputs.targetDefense},
      equipment:s.equipment,trialSettings:s.trialSettings,quickBossPotion:s.quickBossPotion,
      quickDeltas:s.quickDeltas,hexaLevels:s.hexaLevels};
  }
  function apply(state){
    // Never revive hidden values from an inconsistent legacy snapshot.
    const clean={...state,characterSlotId:ID,battle:{rows:[],images:[]},r5:null,r5Migration:null,
      rawText:'',detectedPanel:null,currentViewProfile:null,hasCompared:false};
    if(state.characterShown===false)Object.assign(clean,{recognized:{},activeCharacterCells:{},inferredAttackType:null});
    bridge.importState(clean);
    $('#targetDefense').dispatchEvent(new Event('input',{bubbles:true}));
  }
  async function save(candidate,initializing=false){
    if(conflict)throw Error(conflict);
    if(restoring||!db)throw Error('本機存檔無法使用');
    if(!candidate&&busy()&&!preserved)return;
    const state=candidate||preserved||numericState(),signature=JSON.stringify(state);
    if(signature===lastSignature && !failed)return;
    let next={id:ID,saveToken:uid(),state};
    // Compare and write under the same IndexedDB transaction, including first use.
    const tx=db.transaction('slots','readwrite'),finished=done(tx),store=tx.objectStore('slots');
    const read=store.get(ID);
    writingToken=next.saveToken;
    read.onsuccess=()=>{
      const current=read.result;
      // Concurrent first opens may have read an empty database together.
      // Adopt the winning revision without writing or rotating its token.
      if(initializing && current?.saveToken && JSON.stringify(current.state)===signature){
        next=current;
      }else if(current?.saveToken!==slot.saveToken){
        conflict='其他分頁已更新資料，本頁已暫停儲存。請先記下修改，再重新整理。';
      }else store.put(next);
    };
    try{await finished;}finally{writingToken=null;}
    if(conflict)throw Error(conflict);
    slot=next;lastSignature=signature;failed=false;message('');
  }
  function commitReplacement(){
    const candidate=numericState();
    if(!preserved||!candidate.characterShown)return Promise.reject(Error('尚未完成角色輸入'));
    return enqueue(candidate);
  }
  function enqueue(candidate){
    clearTimeout(timer);
    chain=chain.catch(()=>{}).then(()=>save(candidate)).catch(error=>{
      failed=true;message('自動儲存失敗，請勿關閉分頁。請確認瀏覽器儲存空間後再試。',true);
      throw error;
    });
    return chain;
  }
  function schedule(semantic=false){
    if(restoring||conflict)return;
    if(semantic)revision++;
    clearTimeout(timer);
    timer=setTimeout(()=>enqueue().catch(()=>{}),150);
  }
  function bind(){
    for(const type of ['input','change','click'])document.addEventListener(type,()=>schedule(true),true);
    document.addEventListener('gmsm:character-image-loaded',()=>schedule(true));
    const observer=new MutationObserver(()=>schedule());
    for(const el of document.querySelectorAll('#fieldsGrid,#equipmentARows,#equipmentBRows,#imageArea,#recognizeBtn,#resultSection')){
      observer.observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','class']});
    }
    root.addEventListener('beforeunload',event=>{
      if(failed||conflict){event.preventDefault();event.returnValue=true;}
    });
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden&&!conflict)enqueue().catch(()=>{});
    });
    // A fast refresh may interrupt an in-flight write. Only replay a matching revision.
    root.addEventListener('pagehide',()=>{
      if(restoring||busy()||conflict)return;
      const state=preserved||numericState();
      if(!writingToken && JSON.stringify(state)===lastSignature)return;
      try{sessionStorage.setItem(PENDING,JSON.stringify({token:slot.saveToken,writingToken,state}));}catch{}
      enqueue().catch(()=>{});
    });
  }
  async function init(){
    bridge=root.GMSMPlayerStateBridgeV01;
    status=document.createElement('div');
    status.className='player-storage-status site-tool-notice';
    status.setAttribute('role','alert');status.hidden=true;
    $('#gmsm-efficiency-calculator').prepend(status);
    document.addEventListener('input',event=>{
      if(event.target.matches('.ux-character-inline-input'))refreshEditStatus();
    },true);
    new MutationObserver(records=>{
      if(records.some(record=>[...record.removedNodes].some(node=>
        node.matches?.('.ux-character-inline-input')||node.querySelector?.('.ux-character-inline-input')
      )))refreshEditStatus();
    }).observe($('#resultSection'),{childList:true,subtree:true});
    const app=$('#gmsm-efficiency-calculator');app.inert=true;
    try{
      db=await connect();db.onversionchange=()=>db.close();
      const get=id=>request(db.transaction('slots').objectStore('slots').get(id));
      const saved=await get(ID);
      slot=saved||{id:ID};
      let initial=saved?.state,pending;
      try{
        const oldId=localStorage.getItem(ACTIVE)||sessionStorage.getItem(ACTIVE);
        if(!saved&&oldId)initial=(await get(oldId))?.state;
        pending=JSON.parse(sessionStorage.getItem(PENDING)||'null');
        sessionStorage.removeItem(PENDING);
      }catch{}
      if(pending&&(pending.token===slot.saveToken ||
        (pending.writingToken && pending.writingToken===slot.saveToken)))initial=pending.state;
      if(initial)apply(initial);
      if(saved)lastSignature=JSON.stringify(saved.state);
      restoring=false;
      // Only a first open may join an identical initialization. All user
      // changes (including recovery snapshots) keep strict revision checks.
      await save(undefined,!saved && !pending);
      bind();
    }catch(error){
      failed=true;
      message('無法讀取或儲存本機資料，本頁修改可能無法保留。',true);
    }finally{
      app.inert=false;ready=true;readyResolve(true);
    }
  }
  async function commitHexaLevels(snapshot){
    if(!slot) throw Error('目前角色存檔尚未就緒。');
    if(restoring || busy()) throw Error('辨識或資料還原期間不能更新 HEXA 等級。');
    const previous=slot;
    const nextSnapshot=JSON.parse(JSON.stringify(snapshot||{}));
    const previousRevision=Number(slot?.state?.hexaLevels?.snapshotRevision)||0,nextRevision=Number(nextSnapshot?.snapshotRevision)||0;
    if(nextRevision<previousRevision)throw Error('拒絕較舊的 HEXA snapshot 覆寫目前角色狀態。');
    slot={...slot,state:{...(slot.state||{}),hexaLevels:nextSnapshot}};
    revision++;lastSignature='';
    try{await enqueue();return true;}
    catch(error){slot=previous;lastSignature='';throw error;}
  }
  root.GMSMPlayerStorageV01=Object.freeze({commitReplacement,getActiveSlot:()=>slot?.id,getHexaLevels:()=>slot?.state?.hexaLevels,getSemanticRevision:()=>revision,commitHexaLevels,flush:()=>enqueue(),isReady:()=>ready,whenReady:()=>readyPromise});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window);
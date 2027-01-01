/* Serialize public OCR actions around the existing frozen shared worker runtime. */
(function(root){
  'use strict';
  const $=selector=>document.querySelector(selector);
  const entries={'recognizeBtn':'ability','battleRecognizeBtn':'battle','battlePairAnalyzeBtn':'battle'};
  const labels={ability:'角色能力',battle:'戰鬥分析'};
  const protectedSelector='#fileInput,#clearBtn,[data-reset-character],#battleFileInput,#battleClearBtn,#battlePairResetBtn,#battleBaselinePairInput,#battleBurstPairInput,#jobSelect,#gmsmBattleJobSelect,#attackTypeSelect';
  let owner=null,settled=false;
  const disabledBefore=new Map(),ariaBefore=new Map();
  function battleBusy(){try{return Boolean(root.__GMSMDebug?.getBattleState?.()?.recognitionRunning||root.__GMSMDebug?.getBattlePairState?.()?.running);}catch(_){return false;}}
  function notice(kind){
    const message=kind?`正在辨識${labels[kind]}，請等待完成後再辨識其他資料或修正技能。`:'';
    for(const selector of ['.upload-card','#battlePairUploader']){
      const mount=$(selector);if(!mount)continue;
      let panel=mount.querySelector('[data-gmsm-ocr-lock-notice]');
      if(!panel){panel=document.createElement('p');panel.setAttribute('data-gmsm-ocr-lock-notice','');panel.setAttribute('role','status');panel.style.cssText='color:var(--ux4-accent);font-size:12px;margin:8px 0';mount.appendChild(panel);}
      if(panel.textContent!==message)panel.textContent=message;panel.hidden=!message;
    }
  }
  function apply(){
    notice(owner);
    if(!owner){
      for(const [element,value] of disabledBefore)element.disabled=value;
      disabledBefore.clear();
      for(const [element,value] of ariaBefore){if(value===null)element.removeAttribute('aria-disabled');else element.setAttribute('aria-disabled',value);}
      ariaBefore.clear();return;
    }
    for(const element of document.querySelectorAll(protectedSelector)){
      if(!disabledBefore.has(element))disabledBefore.set(element,element.disabled);
      if(!element.disabled)element.disabled=true;
    }
    for(const id of Object.keys(entries)){
      const button=$('#'+id);if(!button)continue;
      if(!ariaBefore.has(button))ariaBefore.set(button,button.getAttribute('aria-disabled'));
      if(button.getAttribute('aria-disabled')!=='true')button.setAttribute('aria-disabled','true');
    }
  }
  function sync(){
    if(owner && settled){const busy=owner==='ability'?Boolean($('#recognizeBtn')?.disabled):battleBusy();if(!busy)owner=null;}
    if(!owner && battleBusy()){owner='battle';settled=true;}
    apply();
  }
  function blocked(event){event.preventDefault();event.stopImmediatePropagation();notice(owner);}
  function handleClick(event){
    const button=event.target.closest?.('#recognizeBtn,#battleRecognizeBtn,#battlePairAnalyzeBtn');
    if(button){
      if(owner){blocked(event);return;}
      if(button.disabled)return;
      owner=entries[button.id];settled=false;apply();
      document.dispatchEvent(new root.CustomEvent('gmsm-ocr-start'));
      root.requestAnimationFrame(()=>{settled=true;sync();});return;
    }
    if(owner && event.target.closest?.(protectedSelector+',.ux-battle-row-edit,[data-ux-battle-edit],[data-ux-battle-view],[data-ux-battle-edit-done],[data-ux-battle-delete-row],[data-ux-battle-add-row],[data-ux-battle-reset],[data-battle-review-file],[data-battle-evidence-open],[data-battle-job-toggle],[data-battle-job-review],[data-battle-job-dismiss],[data-battle-confirm-data],[data-battle-confirm-reset],[data-battle-role-edit],[data-ux-character-edit],#gmsmManualCharacterBtn'))blocked(event);
  }
    document.addEventListener('click',handleClick,true);
    document.addEventListener('drop',event=>{if(owner && event.target.closest?.('.upload-card,#battlePairUploader,#battleDropZone'))blocked(event);},true);
    document.addEventListener('paste',event=>{if(owner && Array.from(event.clipboardData?.items||[]).some(item=>item.type?.startsWith('image/')))blocked(event);},true);
  function init(){
    const observer=new root.MutationObserver(sync);
    for(const id of Object.keys(entries)){const button=$('#'+id);if(button)observer.observe(button,{attributes:true,attributeFilter:['disabled']});}
    sync();
  }
  // Rollback may disable the recognition button again before observers see it enabled.
  function finishAbility(){
    if(owner!=='ability')return;
    owner=null;settled=true;apply();
  }
  root.GMSMOcrOperationPresentationV01=Object.freeze({handleClick,sync,battleBusy,finishAbility,getOwner:()=>owner});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window);

(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GMSMIEDSourceReplacementV01 = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const VERSION='0.1.0';
  const finite=v=>v!==null&&v!==''&&typeof v!=='undefined'&&Number.isFinite(Number(v));
  const clampPct=v=>Math.max(0,Math.min(100,Number(v)));

  function combine(sources){
    let remain=1;
    for(const raw of (sources||[])){
      if(!finite(raw)) continue;
      const p=clampPct(raw)/100;
      remain*=1-p;
    }
    return (1-remain)*100;
  }

  // Solve the remaining independent IED sources from the already-combined
  // panel total and one known source that is being replaced.
  function removeSource(totalPct, sourcePct){
    if(!(finite(totalPct)&&finite(sourcePct))) return {ok:false,reason:'請輸入目前總無視防禦率與原本來源。'};
    const total=Number(totalPct),source=Number(sourcePct);
    if(total<0||total>100||source<0||source>100) return {ok:false,reason:'無視防禦率需介於 0%～100%。'};
    if(source>total+1e-9) return {ok:false,reason:'原本來源不能高於目前總無視防禦率。'};
    if(source>=100-1e-12){
      if(total>=100-1e-12) return {ok:false,reason:'目前總無視與原本來源皆為 100%，無法唯一反推其他來源。'};
      return {ok:false,reason:'原本來源 100% 與目前總無視不相容。'};
    }
    const remainTotal=1-total/100;
    const remainSource=1-source/100;
    const otherRemain=remainTotal/remainSource;
    if(!(Number.isFinite(otherRemain)&&otherRemain>=-1e-9&&otherRemain<=1+1e-9)) return {ok:false,reason:'目前總無視與原本來源無法形成有效的獨立來源組合。'};
    const otherPct=(1-Math.max(0,Math.min(1,otherRemain)))*100;
    return {ok:true,otherPct};
  }

  function replace({panelTotalPct,oldSourcePct,newSourcePct}){
    if(!finite(newSourcePct)) return {ok:false,reason:'請輸入新的無視防禦來源。'};
    const next=Number(newSourcePct);
    if(next<0||next>100) return {ok:false,reason:'新的無視防禦來源需介於 0%～100%。'};
    const removed=removeSource(panelTotalPct,oldSourcePct);
    if(!removed.ok) return removed;
    const afterTotalPct=combine([removed.otherPct,next]);
    return {ok:true,mode:'REPLACE',beforeTotalPct:Number(panelTotalPct),oldSourcePct:Number(oldSourcePct),newSourcePct:next,otherSourcesCombinedPct:removed.otherPct,afterTotalPct};
  }

  function add({panelTotalPct,newSourcePct}){
    if(!(finite(panelTotalPct)&&finite(newSourcePct))) return {ok:false,reason:'請輸入目前總無視防禦率與新增來源。'};
    const total=Number(panelTotalPct),next=Number(newSourcePct);
    if(total<0||total>100||next<0||next>100) return {ok:false,reason:'無視防禦率需介於 0%～100%。'};
    return {ok:true,mode:'ADD',beforeTotalPct:total,newSourcePct:next,afterTotalPct:combine([total,next])};
  }

  function evaluate({mode='REPLACE',panelTotalPct,oldSourcePct,newSourcePct,targetDefensePct,skillIEDPct=0,engine}={}){
    const base=String(mode).toUpperCase()==='ADD'
      ? add({panelTotalPct,newSourcePct})
      : replace({panelTotalPct,oldSourcePct,newSourcePct});
    if(!base.ok) return base;
    if(!(finite(targetDefensePct)&&Number(targetDefensePct)>=0)) return {...base,ready:false,reason:'請先設定這次試算目標的防禦率。'};
    const e=engine;
    if(!e?.combineIEDPct||!e?.defenseFactor) return {...base,ready:false,reason:'傷害計算引擎尚未載入。'};
    const skill=finite(skillIEDPct)?Number(skillIEDPct):0;
    const beforeEffectivePct=e.combineIEDPct([base.beforeTotalPct,skill]);
    const afterEffectivePct=e.combineIEDPct([base.afterTotalPct,skill]);
    const beforeFactor=e.defenseFactor(Number(targetDefensePct),beforeEffectivePct);
    const afterFactor=e.defenseFactor(Number(targetDefensePct),afterEffectivePct);
    if(!(Number.isFinite(beforeFactor)&&Number.isFinite(afterFactor))||beforeFactor<=0) return {...base,ready:false,beforeEffectivePct,afterEffectivePct,reason:'目前防禦條件下無法形成有效的相對傷害倍率。'};
    const ratio=afterFactor/beforeFactor;
    return {...base,ready:true,targetDefensePct:Number(targetDefensePct),skillIEDPct:skill,beforeEffectivePct,afterEffectivePct,beforeFactor,afterFactor,ratio,gainPct:(ratio-1)*100};
  }

  return Object.freeze({VERSION,combine,removeSource,replace,add,evaluate});
});

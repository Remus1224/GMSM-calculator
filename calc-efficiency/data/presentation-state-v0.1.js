(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  root.GMSMPresentationStateV01=api;
})(typeof window!=='undefined'?window:globalThis,function(){
  'use strict';
  const LABELS=Object.freeze({
    UNKNOWN:'未知', KNOWN_ZERO:'已知 0', KNOWN:'已知', NOT_APPLICABLE:'不適用',
    PENDING_CONTEXT:'待上下文', UNAVAILABLE:'暫不可用', PENDING_IDENTITY:'尚未解析身份',
    DEGRADED_IDENTITY:'身份資訊不完整', BOUNDED:'上下界', RANKING_NOT_ELIGIBLE:'不具排序資格',
    EVIDENCE:'Evidence／公式', MODEL:'模型估算', FALLBACK:'預設 Lv1', PERSISTED:'已儲存等級', USER_CONFIRMED:'玩家已確認', INVALID:'資料無效',
    ASSUMED_ZERO:'未提供，沿用 0', EXPLICIT_ZERO:'明確輸入 0'
  });
  const finite=value=>value!==null&&value!==undefined&&String(value).trim()!==''&&Number.isFinite(Number(value));
  const state=(code,detail='')=>({code,label:LABELS[code]||code,detail});
  function number(value){
    if(!finite(value)) return state('UNKNOWN');
    return Number(value)===0?state('KNOWN_ZERO'):state('KNOWN');
  }
  function advancedInput(raw){
    const text=String(raw??'').trim();
    if(text==='') return state('ASSUMED_ZERO');
    return finite(text)&&Number(text)===0?state('EXPLICIT_ZERO'):state('KNOWN');
  }
  function hexaLevel(storagePresent,value){
    return storagePresent===true?state('PERSISTED',finite(value)?`Lv${Number(value)}`:'') : state('FALLBACK',finite(value)?`Lv${Number(value)}`:'');
  }
  function hexaLevelCell(cell){
    if(!cell||cell.state==='UNKNOWN') return state('UNKNOWN',cell?.reason||'尚未設定目前等級');
    if(cell.state==='INVALID') return state('INVALID',cell?.reason||'目前等級資料無效');
    const kind=String(cell?.provenance?.kind||'PERSISTED_USER_DATA');
    return kind==='USER_CONFIRMED'?state('USER_CONFIRMED',`Lv${Number(cell.value)}`):state('PERSISTED',`Lv${Number(cell.value)}`);
  }
  function identity(result){
    const readiness=String(result?.identityReadiness||'READY');
    const unresolved=finite(result?.unresolvedIdentitySharePct)?Number(result.unresolvedIdentitySharePct):0;
    if(readiness==='PENDING_IDENTITY') return state('PENDING_IDENTITY',unresolved>0?`${unresolved.toFixed(2)}% 傷害尚未解析`:'' );
    if(readiness==='DEGRADED_IDENTITY'||readiness==='BOUND_IDENTITY') return state('DEGRADED_IDENTITY',unresolved>0?`${unresolved.toFixed(2)}% 傷害尚未解析`:'' );
    return state('KNOWN');
  }
  function planner(analysis,progression,contextReady){
    if(contextReady===false) return state('PENDING_CONTEXT','BOSS無視防禦率未知');
    const readiness=String(progression?.routeReadiness||analysis?.recommendation?.status||'');
    if(readiness==='PENDING_CONTEXT') return state('PENDING_CONTEXT');
    if(readiness==='PENDING_IDENTITY') return state('PENDING_IDENTITY');
    if(readiness==='DEGRADED_IDENTITY') return state('DEGRADED_IDENTITY');
    const status=String(analysis?.recommendation?.status||'');
    if(status==='RANGE_OVERLAP'||status==='BOUNDED_RANGE_OVERLAP') return state('BOUNDED','區間重疊，無法唯一排序');
    if(status==='NO_CANDIDATE') return state('UNAVAILABLE','沒有可排序候選');
    const model=(analysis?.candidates||[]).some(x=>x?.comparisonStatus==='MODEL_ONLY'||x?.evidenceClass==='MODEL_ESTIMATE');
    if(model) return state('MODEL','含模型估算；此順序不作精確配點結論');
    return state('EVIDENCE','可依目前 Evidence／公式排序');
  }
  return Object.freeze({LABELS,state,number,advancedInput,hexaLevel,hexaLevelCell,identity,planner});
});

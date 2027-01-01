/* R5-P8 — consumer-specific BattlePair compatibility checks. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GMSMR5PairCompatibilityV1=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const str=v=>String(v??'').trim();
  const num=v=>{const n=Number(v);return Number.isFinite(n)?n:null;};
  const eqNum=(a,b,tol=1e-9)=>{const x=num(a),y=num(b);return x!==null&&y!==null&&Math.abs(x-y)<=tol;};
  const canonicalPanel=(value,keys=[])=>Object.fromEntries(keys.map(k=>[k,num(value?.[k])]));
  function compare({baseline,fullBurst,panelKeys=[]}={}){
    const conflicts=[],incomplete=[];
    if(!baseline||!fullBurst)return {ready:false,conflicts:[],incomplete:['PAIR_SIDE_MISSING']};
    const compareText=(key,a,b,{required=true,knownConflictOnly=false}={})=>{
      const x=str(a),y=str(b);
      if(!x||!y){if(required)incomplete.push(key);return;}
      if(x!==y)conflicts.push({key,baseline:x,fullBurst:y});
    };
    compareText('jobInternal',baseline.jobInternal,fullBurst.jobInternal||fullBurst.job);
    compareText('baselineRole',baseline.role||'BASELINE','BASELINE');
    compareText('fullBurstRole',fullBurst.role||fullBurst.hexaRole||'FULL_BURST','FULL_BURST');
    compareText('attackType',baseline.attackType,fullBurst.attackTypeAtRecognition||fullBurst.attackType);
    compareText('targetType',baseline.targetType,fullBurst.targetTypeAtRecognition||fullBurst.targetType);
    const bIdent=str(baseline.targetIdentity),fIdent=str(fullBurst.targetIdentityAtRecognition||fullBurst.targetIdentity);
    if(bIdent&&fIdent&&bIdent!==fIdent)conflicts.push({key:'targetIdentity',baseline:bIdent,fullBurst:fIdent});
    const bDef=num(baseline.targetDefensePct),fDef=num(fullBurst.targetDefensePctAtRecognition??fullBurst.targetDefensePct);
    if(bDef===null||fDef===null)incomplete.push('targetDefensePct');else if(!eqNum(bDef,fDef))conflicts.push({key:'targetDefensePct',baseline:bDef,fullBurst:fDef});
    const bp=canonicalPanel(baseline.panelStats,panelKeys),fp=canonicalPanel(fullBurst.panelStatsAtRecognition||fullBurst.panelStats,panelKeys);
    for(const key of panelKeys){const a=bp[key],b=fp[key];if(a===null||b===null){incomplete.push(`panel.${key}`);continue;}if(!eqNum(a,b))conflicts.push({key:`panel.${key}`,baseline:a,fullBurst:b});}
    const bt=num(baseline.battleTimeSec),ft=num(fullBurst.battleTimeSec??fullBurst.headerCells?.battleTimeSec?.value);
    if(bt!==null&&ft!==null&&Math.abs(bt-ft)>0.5)conflicts.push({key:'battleTimeSec',baseline:bt,fullBurst:ft});
    const bg=str(baseline.gameMechanicsRevision),fg=str(fullBurst.gameMechanicsRevision);if(bg&&fg&&bg!==fg)conflicts.push({key:'gameMechanicsRevision',baseline:bg,fullBurst:fg});
    return {ready:conflicts.length===0&&incomplete.length===0,conflicts,incomplete};
  }
  return Object.freeze({compare});
});

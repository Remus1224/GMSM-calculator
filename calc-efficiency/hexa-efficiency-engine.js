(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GMSMHexaEfficiencyEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const VERSION = '1.7.0';
  const READY_KINDS = new Set(['FinalDamage', 'ExecutionBranch']);

  function data() { return root.GMSMHexaCalculatorDataV1 || null; }
  function originMap() { return root.GMSMHexaOriginCoreMapV01 || null; }
  function costData() { return root.GMSMHexaCostDataV01 || null; }
  function effectScopeData() { return root.GMSMHexaEffectScopeV01 || null; }
  function specialModelData() { return root.GMSMSiaHexaSpecialModelsV01 || null; }
  function finite(v) { return v !== null && v !== '' && Number.isFinite(Number(v)); }
  function normalizeName(v) {
    return String(v || '').normalize('NFKC').toLowerCase()
      .replace(/[\s\-－—–_·・:：,，.。()（）\[\]【】]/g, '');
  }
  function canonicalJob(job) {
    const raw = String(job || '').trim();
    if (!raw) return '';
    return data()?.jobAliases?.[raw] || raw;
  }
  function coreKeyOf(c) {
    return String(c?.coreCode || c?.recordId || `${c?.job || ''}:${c?.officialSkillName || ''}`).trim();
  }
  function effectRuleForCore(job, coreCode) {
    const j=canonicalJob(job), code=String(coreCode||'').trim();
    return (effectScopeData()?.records||[]).find(r=>canonicalJob(r.job)===j&&String(r.coreCode||'').trim()===code) || null;
  }
  function panelPassiveTransition(core,currentLevel,panelStats={}) {
    const rule=core?.effectRule || effectRuleForCore(core?.job,core?.coreCode);
    const lv=Math.floor(Number(currentLevel)||0);
    if(!rule || rule.scope!=='PANEL_PASSIVE' || lv<1 || lv>=30) return null;
    const comp=(core?.components||[]).find(c=>c.componentKind===rule.componentKind);
    const vals=Array.isArray(comp?.values)?comp.values:[];
    const cur=Number(vals[lv-1]),next=Number(vals[lv]);
    if(!Number.isFinite(cur)||!Number.isFinite(next)) return {ready:false,rule,currentLevel:lv,blocker:'MISSING_LEVEL_VALUE'};
    const delta=next-cur, panelCurrent=Number(panelStats?.[rule.panelStat]);
    const panelReady=Number.isFinite(panelCurrent);
    return {ready:true,rule,currentLevel:lv,nextLevel:lv+1,currentEffectValue:cur,nextEffectValue:next,
      deltaPctPoints:delta,currentValueIncludedInPanel:Boolean(rule.currentValueIncludedInPanel),
      panelCurrentValue:panelReady?panelCurrent:null,panelNextValue:panelReady?panelCurrent+delta:null,
      panelValueReady:panelReady};
  }

  function hexaTypeLabel(type) {
    if (type === 'HEXA_ORIGIN') return '起源技能核心';
    if (type === 'HEXA_MASTERY') return '精通核心';
    if (type === 'HEXA_ENHANCEMENT') return '強化核心';
    return type || 'HEXA';
  }
  function costTypeKey(hexaType) {
    if (hexaType === 'HEXA_ORIGIN') return 'skill';
    if (hexaType === 'HEXA_MASTERY') return 'mastery';
    if (hexaType === 'HEXA_ENHANCEMENT') return 'enhance';
    if (hexaType === 'HEXA_COMMON') return 'common';
    return '';
  }
  function upgradeCost(hexaType,currentLevel) {
    const lv=Math.floor(Number(currentLevel)||0), next=lv+1;
    const key=costTypeKey(hexaType), table=costData()?.tables?.[key];
    if (!key || !table || lv<1 || lv>=30) return {ready:false,hexaType,currentLevel:lv,nextLevel:lv>=30?null:next,big:null,small:null,key};
    const big=Number(table.big?.[next]), small=Number(table.small?.[next]);
    if (!Number.isFinite(big)||!Number.isFinite(small)) return {ready:false,hexaType,currentLevel:lv,nextLevel:next,big:null,small:null,key};
    return {ready:true,hexaType,currentLevel:lv,nextLevel:next,big,small,key};
  }
  function remainingCost(hexaType,currentLevel) {
    const lv=Number(currentLevel);
    if(!Number.isInteger(lv)||lv<1||lv>30) return {ready:false,hexaType,currentLevel:null,big:null,small:null,blocker:'INVALID_LEVEL'};
    let big=0,small=0;
    for(let target=lv+1;target<=30;target++){
      const c=upgradeCost(hexaType,target-1);
      if(!c.ready) return {ready:false,hexaType,currentLevel:lv,big:null,small:null};
      big+=c.big; small+=c.small;
    }
    return {ready:true,hexaType,currentLevel:lv,big,small};
  }
  function cumulativeCostToLevel(hexaType,currentLevel,targetLevel) {
    const from=Number(currentLevel),to=Number(targetLevel);
    if(!Number.isInteger(from)||from<1||from>30||!Number.isInteger(to)||to<1||to>30) return {ready:false,hexaType,currentLevel:Number.isInteger(from)?from:null,targetLevel:Number.isInteger(to)?to:null,big:null,small:null,levels:null,blocker:'INVALID_LEVEL_RANGE'};
    if(to<=from) return {ready:true,hexaType,currentLevel:from,targetLevel:to,big:0,small:0,levels:0};
    let big=0,small=0;
    for(let target=from+1;target<=to;target++){
      const c=upgradeCost(hexaType,target-1);
      if(!c.ready) return {ready:false,hexaType,currentLevel:from,targetLevel:to,big:null,small:null,levels:to-from};
      big+=Number(c.big); small+=Number(c.small);
    }
    return {ready:true,hexaType,currentLevel:from,targetLevel:to,big,small,levels:to-from};
  }
  function componentTransitionToLevel(c,currentLevel,targetLevel) {
    const from=Math.floor(Number(currentLevel)||0),to=Math.floor(Number(targetLevel)||0);
    if(from<1||from>30||to<1||to>30||to<=from) return {ready:false,blocker:'INVALID_LEVEL_RANGE',currentLevel:from,targetLevel:to};
    const values=Array.isArray(c?.values)?c.values:[];
    const cur=Number(values[from-1]),next=Number(values[to-1]);
    if(!Number.isFinite(cur)||!Number.isFinite(next)) return {ready:false,blocker:'MISSING_LEVEL_VALUE',currentLevel:from,targetLevel:to,componentKind:c?.componentKind||''};
    const kind=String(c?.componentKind||'');
    if(kind==='BuffDuration') return {ready:true,currentLevel:from,targetLevel:to,componentKind:kind,currentValue:cur,targetValue:next,deltaValue:next-cur,branch:c?.branch||''};
    if(kind==='FinalDamage') {
      const scale=(1+next/100)/(1+cur/100);
      return {ready:Number.isFinite(scale)&&scale>0,currentLevel:from,targetLevel:to,componentKind:kind,currentValue:cur,targetValue:next,deltaValue:next-cur,relativeScale:scale,relativeGainPct:(scale-1)*100,branch:c?.branch||''};
    }
    if(kind==='ExecutionBranch') {
      const hits=Array.isArray(c?.hitCounts)?c.hitCounts:[];
      const curHits=Number(hits[from-1]),nextHits=Number(hits[to-1]);
      if(!Number.isFinite(curHits)||!Number.isFinite(nextHits)||curHits<=0||nextHits<=0) return {ready:false,blocker:'MISSING_HIT_COUNT',currentLevel:from,targetLevel:to,componentKind:kind};
      const a=cur*curHits,b=next*nextHits;
      const scale=a>0?b/a:NaN;
      return {ready:Number.isFinite(scale)&&scale>0,currentLevel:from,targetLevel:to,componentKind:kind,currentValue:a,targetValue:b,skillDamageCurrent:cur,skillDamageTarget:next,hitCountCurrent:curHits,hitCountTarget:nextHits,deltaValue:b-a,relativeScale:scale,relativeGainPct:(scale-1)*100,branch:c?.branch||''};
    }
    return {ready:false,blocker:'UNSUPPORTED_COMPONENT_KIND',currentLevel:from,targetLevel:to,componentKind:kind,currentValue:cur,targetValue:next,deltaValue:next-cur};
  }
  function importantMilestoneLevels(core,currentLevel) {
    const lv=Number(currentLevel);
    if(!Number.isInteger(lv)||lv<1||lv>30) return [];
    const base=(data()?.policy?.milestoneLevels||[10,20,30]).filter(x=>Number(x)>lv).map(Number);
    if(core?.hexaType==='HEXA_ORIGIN' || core?.hexaType==='HEXA_ENHANCEMENT') return base;
    return base.filter(target=>{
      for(const c of core?.components||[]){
        const vals=Array.isArray(c.values)?c.values:[];
        const now=Number(vals[target-1]),prev=Number(vals[target-2]),prev2=Number(vals[target-3]);
        if(!(Number.isFinite(now)&&Number.isFinite(prev)&&Number.isFinite(prev2))) continue;
        const jump=Math.abs(now-prev),normal=Math.abs(prev-prev2);
        if(jump>normal*1.5+1e-12) return true;
      }
      return false;
    });
  }
  function milestoneForecasts(core,currentLevel,panelStats={}) {
    const lv=Number(currentLevel);
    if(!Number.isInteger(lv)||lv<1||lv>30) return [];
    const targets=importantMilestoneLevels(core,lv);
    return targets.map(targetLevel=>{
      const cost=cumulativeCostToLevel(core?.hexaType,lv,targetLevel);
      const transitions=(core?.components||[]).map(c=>componentTransitionToLevel(c,lv,targetLevel));
      const rule=core?.effectRule||effectRuleForCore(core?.job,core?.coreCode);
      let panelEffect=null;
      if(rule?.scope==='PANEL_PASSIVE') {
        const comp=(core?.components||[]).find(c=>c.componentKind===rule.componentKind);
        const tr=comp?componentTransitionToLevel(comp,lv,targetLevel):null;
        const panelNow=Number(panelStats?.[rule.panelStat]);
        panelEffect=tr?.ready?{ready:true,rule,currentEffectValue:tr.currentValue,targetEffectValue:tr.targetValue,deltaPctPoints:tr.targetValue-tr.currentValue,panelCurrentValue:Number.isFinite(panelNow)?panelNow:null,panelTargetValue:Number.isFinite(panelNow)?panelNow+(tr.targetValue-tr.currentValue):null,panelValueReady:Number.isFinite(panelNow)}:{ready:false,rule};
      }
      const originEffects=core?.hexaType==='HEXA_ORIGIN'?originTransitionEffects(lv,targetLevel):null;
      return {targetLevel,cost,transitions,panelEffect,originEffects};
    });
  }
  function specialModelForCore(job,coreCode) {
    const j=canonicalJob(job),code=String(coreCode||'').trim();
    return (specialModelData()?.records||[]).find(r=>canonicalJob(r.job)===j&&String(r.coreCode||'').trim()===code)||null;
  }
  function costEfficiency(gainPct,cost) {
    const gain=Number(gainPct);
    if(!Number.isFinite(gain)||!cost?.ready) return {ready:false,perBig:null,per100Small:null};
    return {ready:true,perBig:cost.big>0?gain/cost.big:null,per100Small:cost.small>0?gain/cost.small*100:null};
  }
  function linkedNamesOf(c) {
    return [...new Set((c?.battleCanonicalNames || []).map(x => String(x || '').trim()).filter(Boolean))];
  }
  function componentsForJob(job) {
    const j = canonicalJob(job);
    return (data()?.calculatorReadyComponents || []).filter(c => c.job === j);
  }
  function originCoreForJob(job) {
    const j=canonicalJob(job);
    return (originMap()?.records || []).find(r=>r.jobCode===j) || null;
  }
  function originMilestoneBonuses(level) {
    const lv=Number(level);
    if(!Number.isInteger(lv)||lv<1||lv>30) return null;
    if (lv>=30) return {iedPct:50,bossAttackPct:25,stage:30};
    if (lv>=20) return {iedPct:20,bossAttackPct:10,stage:20};
    if (lv>=10) return {iedPct:20,bossAttackPct:0,stage:10};
    return {iedPct:0,bossAttackPct:0,stage:0};
  }
  function originTransitionEffects(currentLevel,nextLevel=currentLevel+1) {
    const before=originMilestoneBonuses(currentLevel),after=originMilestoneBonuses(nextLevel);
    if(!before||!after) return {ready:false,blocker:'INVALID_LEVEL',before:null,after:null,iedChanged:false,bossChanged:false,capCanChange:false,anyChanged:false};
    return {ready:true,before,after,iedChanged:before.iedPct!==after.iedPct,bossChanged:before.bossAttackPct!==after.bossAttackPct,
      capCanChange:before.iedPct!==after.iedPct,anyChanged:before.iedPct!==after.iedPct||before.bossAttackPct!==after.bossAttackPct};
  }
  function allCoreDefinitions(job) {
    const groups = new Map();
    for (const c of componentsForJob(job)) {
      const key = coreKeyOf(c);
      if (!key) continue;
      if (!groups.has(key)) groups.set(key, { coreKey:key, coreCode:c.coreCode || '', recordId:c.recordId || '', job:c.job, hexaType:c.hexaType, components:[] });
      groups.get(key).components.push(c);
    }
    const typeOrder={HEXA_ORIGIN:0,HEXA_MASTERY:1,HEXA_ENHANCEMENT:2};
    return [...groups.values()].map(g => {
      const skillNames=[...new Set(g.components.map(c=>c.officialSkillName).filter(Boolean))];
      const battleCanonicalNames=[...new Set(g.components.flatMap(linkedNamesOf))];
      // Runtime UI must prefer verified in-game Battle canonical names when present.
      const label=(battleCanonicalNames.length?battleCanonicalNames:skillNames).join(' / ') || g.coreCode || g.recordId || g.coreKey;
      const effectRule=effectRuleForCore(g.job,g.coreCode);
      const resolvedLabel=effectRule?.displayName || label;
      return {...g, skillNames, battleCanonicalNames, label:resolvedLabel, sourceLabel:skillNames.join(' / '), effectRule, originCore:g.hexaType==='HEXA_ORIGIN'?originCoreForJob(g.job):null};
    }).sort((a,b)=>(typeOrder[a.hexaType]??9)-(typeOrder[b.hexaType]??9)||String(a.label).localeCompare(String(b.label),'zh-Hant'));
  }
  function linkedCoreDefinitions(job) {
    return allCoreDefinitions(job).filter(c=>c.battleCanonicalNames.length>0);
  }
  function componentScale(c, currentLevel) {
    const level = Number(currentLevel);
    if (!Number.isInteger(level) || level < 1 || level > 30) return { ready:false, blocker:'INVALID_LEVEL' };
    if (level >= 30) return { ready:false, blocker:'MAX_LEVEL', currentLevel:level, nextLevel:null };
    if (!READY_KINDS.has(c?.componentKind)) return { ready:false, blocker:'UNSUPPORTED_COMPONENT_KIND', componentKind:c?.componentKind || '' };
    const values = Array.isArray(c?.values) ? c.values : [];
    const cur = Number(values[level - 1]), next = Number(values[level]);
    if (!Number.isFinite(cur) || !Number.isFinite(next)) return { ready:false, blocker:'MISSING_LEVEL_VALUE' };
    let scale = NaN, currentValue = cur, nextValue = next;
    if (c.componentKind === 'FinalDamage') {
      scale = (1 + next / 100) / (1 + cur / 100);
    } else {
      const hits = Array.isArray(c?.hitCounts) ? c.hitCounts : [];
      const curHits = Number(hits[level - 1]), nextHits = Number(hits[level]);
      if (!Number.isFinite(curHits) || !Number.isFinite(nextHits) || curHits <= 0 || nextHits <= 0) return { ready:false, blocker:'MISSING_HIT_COUNT' };
      currentValue = cur * curHits;
      nextValue = next * nextHits;
      if (!(currentValue > 0)) return { ready:false, blocker:'NON_POSITIVE_EXECUTION_VALUE' };
      scale = nextValue / currentValue;
    }
    if (!Number.isFinite(scale) || scale <= 0) return { ready:false, blocker:'INVALID_RELATIVE_SCALE' };
    return { ready:true, currentLevel:level, nextLevel:level+1, currentValue, nextValue, relativeScale:scale, relativeGainPct:(scale-1)*100, branch:c.branch || '' };
  }
  function normalizeBattleRows(rows, fallbackJob='') {
    return (rows || []).map((r,index) => {
      const job = canonicalJob(r?.job || fallbackJob);
      const battleCanonicalName = String(r?.battleCanonicalName || '').trim();
      const sourceId = String(r?.sourceId || '').trim();
      const damageShare = finite(r?.damageShare) ? Number(r.damageShare) : NaN;
      const min=finite(r?.min)?Number(r.min):null,max=finite(r?.max)?Number(r.max):null,avg=finite(r?.avg)?Number(r.avg):null,hits=finite(r?.hits)?Number(r.hits):null;
      // Hits is Evidence/readiness data for weighted aggregation and cap quality,
      // not a prerequisite for retaining a source-backed numeric Full-Burst row.
      const numericStatsReady=Number.isFinite(min)&&Number.isFinite(avg)&&Number.isFinite(max);
      return { index, job, sourceId, battleCanonicalName, identityResolved:Boolean(battleCanonicalName), normalizedName:normalizeName(battleCanonicalName), damageShare,
        min,max,avg,hits,source:r,numericStatsReady };
    }).filter(r => r.job && Number.isFinite(r.damageShare) && r.damageShare >= 0 && (r.identityResolved || (r.sourceId && r.numericStatsReady)));
  }
  function battleShareMap(rows, job) {
    const j = canonicalJob(job);
    const map = new Map();
    for (const r of normalizeBattleRows(rows,j)) {
      if (r.job !== j) continue;
      const key = r.normalizedName;
      if (!key) continue;
      const old = map.get(key) || {damageShare:0, rows:[], battleCanonicalName:r.battleCanonicalName};
      old.damageShare += r.damageShare;
      old.rows.push(r);
      map.set(key,old);
    }
    return map;
  }
  function evaluateFamily(components, battleName, currentLevel, share) {
    const linked = components.filter(c => linkedNamesOf(c).some(n => normalizeName(n) === normalizeName(battleName)));
    if (!linked.length) return { ready:false, blocker:'NO_COMPONENT', battleCanonicalName:battleName, damageShare:share };
    const scales = linked.map(c => ({component:c, result:componentScale(c,currentLevel)}));
    const failed = scales.find(x => !x.result.ready);
    if (failed) return { ready:false, blocker:failed.result.blocker, battleCanonicalName:battleName, damageShare:share, components:scales };
    const kinds = [...new Set(linked.map(c=>c.componentKind))];
    if (kinds.length !== 1) return { ready:false, blocker:'MIXED_COMPONENT_KIND', battleCanonicalName:battleName, damageShare:share, components:scales };
    const ratios = scales.map(x=>x.result.relativeScale);
    const min = Math.min(...ratios), max = Math.max(...ratios);
    if (max - min > 1e-9) {
      // Do not turn a branch mismatch into a formal READY result.  When every
      // ExecutionBranch has direct SkillDamage × hit-count data, however, we
      // can expose a transparent *estimate* that assumes each listed branch
      // executes once.  This is diagnostic only and is never used for exact
      // ranking until branch composition is directly proven.
      let branchEstimate=null;
      if (kinds.length===1 && kinds[0]==='ExecutionBranch' && scales.every(x=>Number(x.result.currentValue)>0&&Number(x.result.nextValue)>0)) {
        const currentTotal=scales.reduce((sum,x)=>sum+Number(x.result.currentValue),0);
        const nextTotal=scales.reduce((sum,x)=>sum+Number(x.result.nextValue),0);
        if (currentTotal>0 && nextTotal>0) {
          const estimatedRelativeScale=nextTotal/currentTotal;
          branchEstimate={
            method:'DIRECT_HIT_X_DAMAGE_EQUAL_EXECUTION',
            formalReady:false,
            currentTotal,nextTotal,
            estimatedRelativeScale,
            estimatedRelativeGainPct:(estimatedRelativeScale-1)*100,
            estimatedTotalDamageGainPct:Number(share)*(estimatedRelativeScale-1),
            branches:scales.map(x=>({
              branch:x.result.branch||x.component.branch||'',
              currentWeightedValue:Number(x.result.currentValue),
              nextWeightedValue:Number(x.result.nextValue),
              currentWeightPct:Number(x.result.currentValue)/currentTotal*100
            }))
          };
        }
      }
      return { ready:false, blocker:'NEED_BRANCH_COMPOSITION', battleCanonicalName:battleName, damageShare:share, components:scales, branchScales:ratios, branchEstimate };
    }
    const relativeScale = ratios[0];
    const totalDamageGainPct = Number(share) * (relativeScale - 1);
    return { ready:true, battleCanonicalName:battleName, damageShare:Number(share), relativeScale, relativeGainPct:(relativeScale-1)*100, totalDamageGainPct, components:scales };
  }
  function evaluateCore(opts={}) {
    const job = canonicalJob(opts.job);
    const currentLevel = Number(opts.currentLevel);
    const coreKey = String(opts.coreKey || '');
    const core = allCoreDefinitions(job).find(x=>x.coreKey===coreKey);
    if (!core) return {ready:false, blocker:'CORE_NOT_FOUND', job, coreKey, currentLevel};
    if (!Number.isInteger(currentLevel) || currentLevel<1 || currentLevel>30) return {...core,ready:false,blocker:'INVALID_LEVEL',currentLevel};
    const panelEffect=panelPassiveTransition(core,currentLevel,opts.panelStats||{});
    const milestoneForecast=milestoneForecasts(core,currentLevel,opts.panelStats||{});
    const specialModel=specialModelForCore(job,core.coreCode);
    if (currentLevel>=30) return {...core,ready:false,blocker:'MAX_LEVEL',currentLevel,nextLevel:null,families:[],panelEffect,milestoneForecast,specialModel,originEffects:core.hexaType==='HEXA_ORIGIN'?originTransitionEffects(currentLevel,currentLevel):null};
    const normalizedRows=normalizeBattleRows(opts.battleRows || [],job);
    const shares = battleShareMap(opts.battleRows || [],job);
    const numericUniverseRawSharePct=normalizedRows.reduce((sum,row)=>sum+Number(row.damageShare||0),0);
    const unresolvedIdentitySharePct=normalizedRows.filter(row=>!row.identityResolved).reduce((sum,row)=>sum+Number(row.damageShare||0),0);
    const families=[];
    for (const battleName of core.battleCanonicalNames) {
      const shareEntry=shares.get(normalizeName(battleName));
      if (!shareEntry || !(shareEntry.damageShare>0)) continue;
      families.push({...evaluateFamily(core.components,battleName,currentLevel,shareEntry.damageShare),battleRows:shareEntry.rows});
    }
    const originEffects=core.hexaType==='HEXA_ORIGIN'?originTransitionEffects(currentLevel,currentLevel+1):null;
    if (!families.length) return {...core,ready:false,rankingEligible:false,identityReadiness:unresolvedIdentitySharePct>0?'PENDING_IDENTITY':'READY',blocker:unresolvedIdentitySharePct>0?'PENDING_IDENTITY':'NO_MATCHED_BATTLE_SHARE',currentLevel,nextLevel:currentLevel+1,families:[],panelEffect,milestoneForecast,specialModel,originEffects,numericUniverseRawSharePct,unresolvedIdentitySharePct,knownMatchedDamageShare:0};
    const readyFamilies=families.filter(f=>f.ready), blockedFamilies=families.filter(f=>!f.ready);
    const totalDamageGainPct=readyFamilies.reduce((sum,f)=>sum+Number(f.totalDamageGainPct||0),0);
    const matchedDamageShare=readyFamilies.reduce((sum,f)=>sum+Number(f.damageShare||0),0);
    const blockedDamageShare=blockedFamilies.reduce((sum,f)=>sum+Number(f.damageShare||0),0);
    return {...core, ready:readyFamilies.length>0, rankingEligible:unresolvedIdentitySharePct<=0, identityReadiness:unresolvedIdentitySharePct>0?'PENDING_IDENTITY':'READY', partial:readyFamilies.length>0&&blockedFamilies.length>0,
      blocker:readyFamilies.length? (blockedFamilies.length?'PARTIAL_BLOCKED_FAMILIES':'') : (blockedFamilies[0]?.blocker || 'NO_READY_FAMILY'),
      currentLevel,nextLevel:currentLevel+1,families,readyFamilies,blockedFamilies,totalDamageGainPct,matchedDamageShare,blockedDamageShare,panelEffect,milestoneForecast,specialModel,
      milestone:(data()?.policy?.milestoneLevels||[10,20,30]).includes(currentLevel+1),originEffects,numericUniverseRawSharePct,unresolvedIdentitySharePct,knownMatchedDamageShare:matchedDamageShare};
  }
  function evaluateJob(opts={}) {
    const job=canonicalJob(opts.job),levels=opts.levels||{};
    // C1: the numeric legacy entry no longer manufactures Lv1 for missing keys.
    // Missing/invalid keys deliberately reach evaluateCore as NaN and are rejected.
    const cores=allCoreDefinitions(job).map(core=>{
      const raw=levels[core.coreKey],currentLevel=(typeof raw==='number'&&Number.isInteger(raw)&&raw>=1&&raw<=30)?raw:NaN;
      return evaluateCore({job,coreKey:core.coreKey,currentLevel,battleRows:opts.battleRows||[],panelStats:opts.panelStats||{}});
    });
    const ranked=[...cores].sort((a,b)=>{ const ar=a.ready?1:0,br=b.ready?1:0; if(br!==ar)return br-ar; return Number(b.totalDamageGainPct||-Infinity)-Number(a.totalDamageGainPct||-Infinity); });
    return {job,cores,ranked,readyCount:cores.filter(x=>x.ready).length,blockedCount:cores.filter(x=>!x.ready).length};
  }
  function evaluateJobStateAware(opts={}) {
    const job=canonicalJob(opts.job),view=opts.levelView||{},cells=view.cellsByCoreKey||{};
    const cores=allCoreDefinitions(job).map(core=>{
      const cell=cells[core.coreKey]||{state:'UNKNOWN',value:null,reason:'MISSING_ENTRY'};
      if(cell.state!=='KNOWN') return {...core,ready:false,rankingEligible:false,blocker:cell.state==='INVALID'?'CURRENT_LEVEL_INVALID':'CURRENT_LEVEL_UNKNOWN',currentLevel:null,nextLevel:null,families:[],readyFamilies:[],blockedFamilies:[],panelEffect:null,milestoneForecast:[],specialModel:specialModelForCore(job,core.coreCode),originEffects:null,currentLevelCell:cell,totalDamageGainPct:null,matchedDamageShare:0,blockedDamageShare:0};
      return {...evaluateCore({job,coreKey:core.coreKey,currentLevel:cell.value,battleRows:opts.battleRows||[],panelStats:opts.panelStats||{}}),currentLevelCell:cell};
    });
    const ranked=[...cores].sort((a,b)=>{ const ar=a.ready?1:0,br=b.ready?1:0;if(br!==ar)return br-ar;return Number(b.totalDamageGainPct||-Infinity)-Number(a.totalDamageGainPct||-Infinity);});
    return {job,cores,ranked,readyCount:cores.filter(x=>x.ready).length,blockedCount:cores.filter(x=>!x.ready).length,levelGate:{ready:cores.every(x=>x.currentLevelCell?.state==='KNOWN'),unknownKeys:cores.filter(x=>x.currentLevelCell?.state==='UNKNOWN').map(x=>x.coreKey),invalidKeys:cores.filter(x=>x.currentLevelCell?.state==='INVALID').map(x=>x.coreKey)}};
  }
  return { VERSION, canonicalJob, normalizeName, coreKeyOf, hexaTypeLabel, effectRuleForCore, panelPassiveTransition, componentsForJob, allCoreDefinitions, linkedCoreDefinitions, componentScale,
    normalizeBattleRows, evaluateFamily, evaluateCore, evaluateJob, evaluateJobStateAware, originCoreForJob, originMilestoneBonuses, originTransitionEffects,
    costTypeKey, upgradeCost, remainingCost, cumulativeCostToLevel, componentTransitionToLevel, importantMilestoneLevels, milestoneForecasts, specialModelForCore, costEfficiency };
});

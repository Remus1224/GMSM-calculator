(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GMSMHexaRoutePlanner = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const VERSION = '0.26.0-RC2';
  const CONTRIBUTION_UNIVERSE_VERSION = 'FULL_BURST_V1';
  const EPS = 1e-12;
  const CAP_TOUCH_REL = 0.0025;
  // These are evidence bands, not a retention curve.  Sia validation observed
  // Avg/cap 77.7–81.1% as clearly still having room, 95.6% as near-cap, and
  // 100% as stable cap.  The unmeasured middle band is intentionally left as
  // "needs bounds" rather than interpolated into a made-up percentage.
  const OPEN_EVIDENCE_MAX = 0.85;
  const NEAR_CAP_EVIDENCE_MIN = 0.95;
  let opportunityMemoKey = '';
  let opportunityMemoValue = null;
  let routeBudgetAuditMemoKey = '';
  let routeBudgetAuditMemoValue = null;
  const monotonicRouteMemo = new Map();

  function eng(){ return root.GMSMHexaEfficiencyEngine || null; }
  function dmg(){ return root.GMSMEfficiencyEngine || null; }
  function finite(v){ return v!==null && v!=='' && Number.isFinite(Number(v)); }
  function norm(v){ return eng()?.normalizeName ? eng().normalizeName(v) : String(v||'').normalize('NFKC').toLowerCase().replace(/[\s\-－—–_·・:：,，.。()（）\[\]【】]/g,''); }
  function clamp(v,a,b){ return Math.max(a,Math.min(b,Number(v)||0)); }
  function rel(a,b){ return Number.isFinite(Number(a))&&Number.isFinite(Number(b)) ? Math.abs(Number(a)-Number(b))/Math.max(Math.abs(Number(a)),Math.abs(Number(b)),1) : Infinity; }
  function coreLevel(levels,core){
    const x=Number(levels?.[core?.coreKey]);
    return Number.isInteger(x)&&x>=1&&x<=30?x:NaN;
  }
  function currentLevelGate(levels,defs){
    const accepted={},reasons=[];
    for(const core of defs||[]){
      const lv=coreLevel(levels,core);
      if(Number.isInteger(lv))accepted[core.coreKey]=lv;
      else reasons.push({coreKey:core.coreKey,state:'UNKNOWN',reason:'CURRENT_LEVEL_UNKNOWN_OR_INVALID'});
    }
    return {ready:reasons.length===0,levels:accepted,reasons};
  }
  function pendingStatusFromState(state){
    if(state?.blocker==='TARGET_DEFENSE_UNKNOWN') return 'PENDING_TARGET_DEFENSE';
    if(state?.blocker==='ANCHOR_TARGET_DEFENSE_UNKNOWN') return 'PENDING_ANCHOR_TARGET_DEFENSE';
    return 'PENDING_CURRENT_LEVELS';
  }
  function componentValue(core,kind,level){
    const c=(core?.components||[]).find(x=>x.componentKind===kind);
    const v=Number(c?.values?.[Number(level)-1]);
    return Number.isFinite(v)?v:null;
  }
  function skillEffects(){ return root.GMSMSiaSkillEffectsV01?.records || []; }
  function skillEffect(name){ const k=norm(name); return skillEffects().find(x=>norm(x.battleCanonicalName)===k)||null; }

  function aggregateRows(rows,job){
    const map=new Map();
    for(const r of (rows||[])){
      const share=Number(r.damageShare); if(!(Number.isFinite(share)&&share>=0)) continue;
      const name=String(r.battleCanonicalName||'').trim(),sourceId=String(r.sourceId||'').trim();
      // Canonical rows retain their historical family aggregation.  A blank
      // canonical identity is still a numerically valid Full-Burst row only
      // when the parser supplied its existing session-local sourceId.
      if(!name&&!sourceId) continue;
      const key=name?`canonical:${norm(name)}`:`source:${sourceId}`;
      const old=map.get(key)||{job,name,battleCanonicalName:name,sourceId,identityResolved:Boolean(name),damageShare:0,rows:[],manualSkillIEDValues:[],confirmedSkillIEDValues:[],capEffectProvenances:[]};
      old.damageShare+=share; old.rows.push(r);
      if(finite(r?.manualSkillIEDPct)){const v=Number(r.manualSkillIEDPct);if(v>=0&&v<=100)old.manualSkillIEDValues.push(v);}
      if(finite(r?.confirmedSkillIEDPct)){const v=Number(r.confirmedSkillIEDPct);if(v>=0&&v<=100)old.confirmedSkillIEDValues.push(v);}
      if(r?.capEffectProvenance)old.capEffectProvenances.push(String(r.capEffectProvenance));
      map.set(key,old);
    }
    return [...map.values()].map(row=>{
      const manualVals=[...new Set((row.manualSkillIEDValues||[]).map(v=>Number(v).toFixed(8)))].map(Number);
      const confirmedVals=[...new Set((row.confirmedSkillIEDValues||[]).map(v=>Number(v).toFixed(8)))].map(Number);
      const provenances=[...new Set(row.capEffectProvenances||[])];
      return {...row,manualSkillIEDPct:manualVals.length===1?manualVals[0]:null,manualSkillIEDConflict:manualVals.length>1,confirmedSkillIEDPct:confirmedVals.length===1?confirmedVals[0]:null,confirmedSkillIEDConflict:confirmedVals.length>1,capEffectProvenance:provenances.length===1?provenances[0]:(provenances.length?'MIXED':'AUTO_EXACT_OR_UNKNOWN')};
    });
  }
  function fullBurstRows(state){ return Array.isArray(state?.rows)?state.rows:[]; }
  function sumRowShares(rows){ return (rows||[]).reduce((s,r)=>s+(Number.isFinite(Number(r?.damageShare))?Number(r.damageShare):0),0); }
  function contributionScopeSummary(state){
    const rows=fullBurstRows(state), paired=rows.filter(r=>r.baselineRow), burstOnly=rows.filter(r=>!r.baselineRow);
    const pairedKeys=new Set(paired.filter(r=>r.identityResolved).map(r=>norm(r.battleCanonicalName)));
    const baselineOnly=(state?.baselineAgg||[]).filter(r=>r.identityResolved&&!pairedKeys.has(norm(r.battleCanonicalName)));
    return {
      version:CONTRIBUTION_UNIVERSE_VERSION,
      fullBurstRowCount:rows.length,
      fullBurstRawSharePct:sumRowShares(rows),
      pairedRowCount:paired.length,
      pairedRawSharePct:sumRowShares(paired),
      burstOnlyRowCount:burstOnly.length,
      burstOnlyRawSharePct:sumRowShares(burstOnly),
      baselineOnlyRowCount:baselineOnly.length,
      baselineOnlyNames:baselineOnly.map(r=>r.battleCanonicalName),
      policy:'CURRENT_FULL_BURST_ROWS_DEFINE_ROI_UNIVERSE__BASELINE_PAIRING_ONLY_ADDS_CAP_EVIDENCE'
    };
  }
  function inferCommonCap(rows){
    const vals=[];
    for(const r of rows||[]){ const x=Number(r.max); if(Number.isFinite(x)&&x>0) vals.push(x); }
    if(!vals.length) return null;
    let best=null;
    for(const x of vals){
      const members=vals.filter(y=>rel(y,x)<=CAP_TOUCH_REL);
      if(!best || members.length>best.members.length || (members.length===best.members.length && x<best.center)) best={center:x,members};
    }
    return best&&best.members.length>=2 ? best.members.reduce((a,b)=>a+b,0)/best.members.length : null;
  }
  function rowStats(row){
    const sim=row?.simStats;
    if(sim && finite(sim.min) && finite(sim.avg) && finite(sim.max)) return {min:Number(sim.min),avg:Number(sim.avg),max:Number(sim.max),hits:finite(sim.hits)?Number(sim.hits):null,uses:finite(sim.uses)?Number(sim.uses):null};
    const samples=(row?.rows||[]).map(x=>({min:Number(x.min),avg:Number(x.avg),max:Number(x.max),hits:Number(x.hits),uses:Number(x.uses)})).filter(x=>Number.isFinite(x.min)&&Number.isFinite(x.avg)&&Number.isFinite(x.max));
    if(!samples.length) return null;
    const weighted=samples.filter(x=>Number.isFinite(x.hits)&&x.hits>0), wt=weighted.reduce((a,x)=>a+x.hits,0);
    const avg=wt>0?weighted.reduce((a,x)=>a+x.avg*x.hits,0)/wt:samples.reduce((a,x)=>a+x.avg,0)/samples.length;
    const hits=samples.reduce((a,x)=>a+(Number.isFinite(x.hits)&&x.hits>0?x.hits:0),0);
    const uses=samples.reduce((a,x)=>a+(Number.isFinite(x.uses)&&x.uses>0?x.uses:0),0);
    return {min:Math.min(...samples.map(x=>x.min)),avg,max:Math.max(...samples.map(x=>x.max)),hits:hits||null,uses:uses||null};
  }
  function rowCapCode(row,commonCap){
    const st=rowStats(row); if(!st) return 'UNKNOWN';
    // RC2: a generic session-wide max cluster is diagnostic only.  It cannot
    // authenticate a per-skill ceiling.  Only same-row flat evidence may form
    // an observed constraint here; otherwise cap state remains unknown.
    const flat=rel(st.min,st.max)<=CAP_TOUCH_REL && rel(st.avg,st.max)<=CAP_TOUCH_REL && finite(st.hits)&&Number(st.hits)>=5;
    if(flat) return 'FULL_CAP';
    return 'UNCAPPED_OR_UNKNOWN';
  }
  function classifyCapPressure(row,capOverride=null){
    const st=rowStats(row); if(!st) return {code:'UNKNOWN',label:'資料不足',avgCapRatio:null,touchesCap:false};
    const cap=Number(capOverride)>0?Number(capOverride):Number(row?.projectedCap)>0?Number(row.projectedCap):Number(row?.anchorCap)>0?Number(row.anchorCap):null;
    // RC1: observed row.max is evidence, not a self-authenticating damage cap.
    // Without an independently supported formal or same-skill observed cap,
    // cap pressure must remain UNKNOWN rather than creating circular evidence.
    if(!(Number(cap)>0)) return {code:'UNKNOWN',label:'上限未知',avgCapRatio:null,touchesCap:false,cap:null,model:'CAP_UNKNOWN',...st};
    const touches=rel(st.max,cap)<=CAP_TOUCH_REL || st.max>=cap*(1-CAP_TOUCH_REL);
    const twoRun=root.GMSMBattleTwoRunEvidenceV03R7?.classifyAverageCap?.({avg:st.avg,effectiveCap:cap});
    if(twoRun?.state){
      const map={STABLE_CAP:'STABLE_CAP',NEAR_CAP:'NEAR_CAP',MID_CAP_RANGE:'MID_CAP',OPEN:touches?'OPEN_TOP_CLIP':'OPEN',OVER_CAP_CONFLICT:'CAP_CONFLICT',PENDING:'UNKNOWN'};
      return {code:map[twoRun.state]||'UNKNOWN',label:twoRun.label||'資料不足',avgCapRatio:twoRun.avgCapRatio,touchesCap:touches,cap,model:'TWO_RUN_AVG_CAP',...st};
    }
    const ratio=st.avg/cap;
    if(rel(st.avg,cap)<=CAP_TOUCH_REL) return {code:'STABLE_CAP',label:'已穩頂',avgCapRatio:ratio,touchesCap:touches,cap,...st};
    if(ratio>=NEAR_CAP_EVIDENCE_MIN) return {code:'NEAR_CAP',label:'接近打頂',avgCapRatio:ratio,touchesCap:touches,cap,...st};
    if(ratio<=OPEN_EVIDENCE_MAX) return {code:touches?'OPEN_TOP_CLIP':'OPEN',label:touches?'還沒打頂（僅最高段數碰頂）':'還沒打頂',avgCapRatio:ratio,touchesCap:touches,cap,...st};
    return {code:'MID_CAP',label:'中間區間（以範圍計算）',avgCapRatio:ratio,touchesCap:touches,cap,...st};
  }

  function combineIED(values){
    const list=(values||[]).map(Number).filter(Number.isFinite);
    if(dmg()?.combineIEDPct) return dmg().combineIEDPct(list);
    let remain=1; for(const v of list) remain*=1-clamp(v,0,100)/100; return (1-remain)*100;
  }
  function defenseFactor(defPct,iedPct){
    if(!finite(defPct)||!finite(iedPct)) return null;
    if(dmg()?.defenseFactor) return dmg().defenseFactor(Number(defPct),Number(iedPct));
    return Math.max(0,1-Number(defPct)/100*(1-Number(iedPct)/100));
  }
  function effectiveCap(panelStats,targetDefensePct,extraIEDPct){
    const c2=root.GMSMDefenseContextV02;
    if(c2?.evaluateLegacy){
      const snap=c2.evaluateLegacy({values:{maxDamage:panelStats?.maxDamage,iedPct:panelStats?.iedPct},targetDefensePct,extraIEDSourcesPct:Number.isFinite(Number(extraIEDPct))?[Number(extraIEDPct)]:[]});
      return Number.isFinite(snap?.effectiveCap)?{totalIEDPct:snap.totalIEDPct,effectiveCap:snap.effectiveCap,defenseFactor:snap.factor,availability:snap.capAvailability}:null;
    }
    const max=finite(panelStats?.maxDamage)?Number(panelStats.maxDamage):null,panelIED=finite(panelStats?.iedPct)?Number(panelStats.iedPct):null,def=finite(targetDefensePct)?Number(targetDefensePct):null;
    if(!(max>0&&panelIED!==null&&def!==null)) return null;
    const total=combineIED([panelIED,extraIEDPct]),factor=defenseFactor(def,total);
    return {totalIEDPct:total,effectiveCap:max*factor,defenseFactor:factor};
  }
  function inferredTotalIEDFromObservedCap(observedCap,panelStats,targetDefensePct){
    const cap=finite(observedCap)?Number(observedCap):null,max=finite(panelStats?.maxDamage)?Number(panelStats.maxDamage):null,def=finite(targetDefensePct)?Number(targetDefensePct):null;
    if(!(cap>0&&max>0&&def>0)) return null;
    const ratio=cap/max, inferred=1-(1-ratio)/(def/100);
    if(!Number.isFinite(inferred)||inferred<0||inferred>1) return null;
    return inferred*100;
  }
  function missingIndependentIEDFromAnchor(observedTotalIEDPct,anchorPanelIEDPct){
    const total=Number(observedTotalIEDPct),panel=Number(anchorPanelIEDPct);
    if(!(Number.isFinite(total)&&Number.isFinite(panel)&&total>=panel-1e-9&&panel<100)) return 0;
    const rem=(1-total/100)/(1-panel/100),extra=(1-rem)*100;
    return Number.isFinite(extra)?clamp(extra,0,100):0;
  }
  function projectObservedCap(observedCap,anchorPanelStats,anchorDefensePct,currentPanelStats,currentDefensePct){
    const cap=finite(observedCap)?Number(observedCap):null,aMax=finite(anchorPanelStats?.maxDamage)?Number(anchorPanelStats.maxDamage):null,cMax=finite(currentPanelStats?.maxDamage)?Number(currentPanelStats.maxDamage):null;
    const aIED=finite(anchorPanelStats?.iedPct)?Number(anchorPanelStats.iedPct):null,cIED=finite(currentPanelStats?.iedPct)?Number(currentPanelStats.iedPct):null,aDef=finite(anchorDefensePct)?Number(anchorDefensePct):null,cDef=finite(currentDefensePct)?Number(currentDefensePct):null;
    if(!(cap>0&&aMax>0&&cMax>0&&aIED!==null&&cIED!==null&&aDef!==null&&cDef!==null)) return {ready:false,effectiveCap:cap,reason:'MISSING_ANCHOR_PANEL'};
    const inferred=inferredTotalIEDFromObservedCap(cap,anchorPanelStats,aDef);
    if(!Number.isFinite(inferred)) return {ready:true,effectiveCap:cap*(cMax/aMax),anchorCap:cap,inferredTotalIEDPct:null,missingIndependentIEDPct:null,totalIEDPct:null,mode:'MAX_DAMAGE_RATIO_ONLY'};
    const missing=missingIndependentIEDFromAnchor(inferred,aIED),currentTotal=combineIED([cIED,missing]),f=defenseFactor(cDef,currentTotal);
    return {ready:true,effectiveCap:cMax*f,anchorCap:cap,inferredTotalIEDPct:inferred,missingIndependentIEDPct:missing,totalIEDPct:currentTotal,mode:'INFERRED_IED_PROJECTION'};
  }
  function panelContextChanged(anchor,current){
    const keys=['maxDamage','iedPct','magicAttackPct','physicalAttackPct','bossAttackPct','finalDamagePct'];
    return keys.some(k=>{
      const a=Number(anchor?.[k]),b=Number(current?.[k]);
      if(!Number.isFinite(a)&&!Number.isFinite(b)) return false;
      return rel(a,b)>1e-6;
    });
  }

  function staticSkillFinalPct(name){ const r=skillEffect(name); return finite(r?.skillFinalDamagePct)?Number(r.skillFinalDamagePct):null; }
  function matchingSkillFinalCorePct(defs,levels,name,excludeCoreKey=''){
    const key=norm(name); let total=0;
    for(const c of defs||[]){
      if(c.coreKey===excludeCoreKey || c.effectRule?.scope==='PANEL_PASSIVE') continue;
      if(!(c.components||[]).some(x=>x.componentKind==='FinalDamage')) continue;
      if(!(c.battleCanonicalNames||[]).some(n=>norm(n)===key)) continue;
      const v=componentValue(c,'FinalDamage',coreLevel(levels,c)); if(Number.isFinite(v)) total+=v;
    }
    return total;
  }
  function panelFinalScale(panelFinal,skillFinalCurrent,delta){
    if(!finite(panelFinal)||!finite(skillFinalCurrent)||!finite(delta)) return null;
    const pf=Number(panelFinal),sf=Number(skillFinalCurrent),d=Number(delta);
    const a=1+(pf+sf)/100,b=1+(pf+d+sf)/100;
    return a>0?b/a:null;
  }
  function normalizeFormalAttackType(value){
    const type=String(value||'').trim().toUpperCase();
    return type==='PHYSICAL'||type==='MAGIC'?type:'UNKNOWN';
  }
  function selectFormalAttackPct(panelStats,attackType){
    const type=normalizeFormalAttackType(attackType);
    if(type==='UNKNOWN') return {ready:false,attackType:type,statKey:'',value:null,blocker:'PENDING_ATTACK_TYPE'};
    const statKey=type==='PHYSICAL'?'physicalAttackPct':'magicAttackPct';
    if(!finite(panelStats?.[statKey])) return {ready:false,attackType:type,statKey,value:null,blocker:'MISSING_SELECTED_ATTACK_PCT'};
    const value=Number(panelStats[statKey]);
    return {ready:true,attackType:type,statKey,value,blocker:''};
  }
  function normalizeFormalTargetType(value){
    const type=String(value||'').trim().toUpperCase();
    return type==='BOSS'||type==='NORMAL'?type:'UNKNOWN';
  }
  function selectFormalTargetContext(panelStats,targetType){
    const type=normalizeFormalTargetType(targetType);
    if(type==='UNKNOWN') return {ready:false,targetType:type,bossAttackContribution:'PENDING_CONTEXT',bossAttackPct:null,blocker:'PENDING_TARGET_TYPE'};
    if(type==='NORMAL') return {ready:true,targetType:type,bossAttackContribution:'NOT_APPLICABLE',bossAttackPct:0,blocker:''};
    if(!finite(panelStats?.bossAttackPct)) return {ready:false,targetType:type,bossAttackContribution:'APPLICABLE',bossAttackPct:null,blocker:'MISSING_BOSS_ATTACK_PCT'};
    const bossAttackPct=Number(panelStats.bossAttackPct);
    return {ready:true,targetType:type,bossAttackContribution:'APPLICABLE',bossAttackPct,blocker:''};
  }
  function skillDamageFormulaScale(currentSkill,targetSkill,panelStats,originBossBefore=0,originBossAfter=0,attackType='UNKNOWN',targetType='UNKNOWN'){
    const attack=selectFormalAttackPct(panelStats,attackType);
    if(!attack.ready) return attack;
    const target=selectFormalTargetContext(panelStats,targetType);
    if(!target.ready) return target;
    const s0=Number(currentSkill)/100,s1=Number(targetSkill)/100;
    if(!(s0>0&&s1>0)) return {...attack,...target,value:1};
    const attackPct=attack.value/100;
    const boss0=target.bossAttackPct+((target.targetType==='BOSS')?Number(originBossBefore||0):0),boss1=target.bossAttackPct+((target.targetType==='BOSS')?Number(originBossAfter||0):0);
    const a=1+attackPct+s0*(boss0/100),b=1+attackPct+s1*(boss1/100);
    return {...attack,...target,value:(s1/s0)*(a>0?b/a:1)};
  }
  function branchTransition(core,from,to,panelStats,originBefore=null,originAfter=null,targetDefensePct=null,rowName='',attackType='UNKNOWN',targetType='UNKNOWN'){
    const rowKey=norm(rowName);
    const branches=(core.components||[]).filter(c=>c.componentKind==='ExecutionBranch' && (!rowKey || (c.battleCanonicalNames||[]).some(n=>norm(n)===rowKey)));
    if(!branches.length) return null;
    const items=[];
    for(const c of branches){
      const v0=Number(c.values?.[from-1]),v1=Number(c.values?.[to-1]),h0=Number(c.hitCounts?.[from-1]),h1=Number(c.hitCounts?.[to-1]);
      if(!(Number.isFinite(v0)&&Number.isFinite(v1)&&h0>0&&h1>0)) return null;
      const formula=skillDamageFormulaScale(v0,v1,panelStats,originBefore?.bossAttackPct||0,originAfter?.bossAttackPct||0,attackType,targetType);
      if(!formula.ready) return {items:[],blocker:formula.blocker,attackType:formula.attackType,targetType:formula.targetType};
      const baseFormulaScale=formula.value;
      let iedScale=1;
      if(originBefore && originAfter && Number(originBefore.iedPct)!==Number(originAfter.iedPct)){
        const panelIED=finite(panelStats?.iedPct)?Number(panelStats.iedPct):null,def=finite(targetDefensePct)?Number(targetDefensePct):null;
        if(panelIED===null) return {items:[],blocker:'PENDING_PANEL_IED',attackType:formula.attackType,targetType:formula.targetType};
        if(def===null) return {items:[],blocker:'PENDING_TARGET_DEFENSE',attackType:formula.attackType,targetType:formula.targetType};
        const beforeIED=combineIED([panelIED,Number(originBefore.iedPct)||0]),afterIED=combineIED([panelIED,Number(originAfter.iedPct)||0]);
        const fa=defenseFactor(def,beforeIED),fb=defenseFactor(def,afterIED); if(fa>0&&fb>0) iedScale=fb/fa;
      }
      const formulaScale=baseFormulaScale*iedScale,hitScale=h1/h0;
      items.push({branch:c.branch||'',currentSkill:v0,targetSkill:v1,currentHits:h0,targetHits:h1,currentWeight:v0*h0,baseFormulaScale,iedScale,formulaScale,hitScale,totalScale:formulaScale*hitScale});
    }
    const min=Math.min(...items.map(x=>x.totalScale)),max=Math.max(...items.map(x=>x.totalScale));
    return {items,lowScale:min,highScale:max,confidence:max-min<=1e-10?'EXACT':'BOUND_BRANCH'};
  }
  function targetFinalScale(core,from,to,state,rowName){
    const current=componentValue(core,'FinalDamage',from),target=componentValue(core,'FinalDamage',to),panel=Number(state.panelStats.finalDamagePct);
    if(!Number.isFinite(current)||!Number.isFinite(target)||!Number.isFinite(panel)) return null;
    const staticFinal=staticSkillFinalPct(rowName),other=matchingSkillFinalCorePct(state.defs,state.levels,rowName,core.coreKey);
    if(String(rowName||'').trim() && staticFinal===null) return null;
    const sf=staticFinal===null?0:staticFinal;
    const a=1+(panel+sf+other+current)/100,b=1+(panel+sf+other+target)/100;
    return a>0?b/a:null;
  }
  function originBonuses(lv){ return eng()?.originMilestoneBonuses ? eng().originMilestoneBonuses(lv) : {iedPct:0,bossAttackPct:0}; }
  function skillExtraIEDPctForCap(name,state,originLevelOverride=null,confirmedSkillIEDPct=null){
    if(finite(confirmedSkillIEDPct)){const v=Number(confirmedSkillIEDPct);if(v>=0&&v<=100)return v;}
    const rec=skillEffect(name); if(!rec) return null;
    if(rec.originCore){
      const originCore=(state.defs||[]).find(c=>c.hexaType==='HEXA_ORIGIN');
      const lv=finite(originLevelOverride)?Number(originLevelOverride):(originCore?coreLevel(state.levels,originCore):NaN);
      if(!Number.isInteger(lv)||lv<1||lv>30)return null;
      return Number(originBonuses(lv)?.iedPct)||0;
    }
    if(rec.inheritUnderlyingCapEffects && rec.underlyingBattleCanonicalName){ const u=skillEffect(rec.underlyingBattleCanonicalName); if(finite(u?.skillIEDPct)) return Number(u.skillIEDPct); }
    if(rec.capAutoApply && finite(rec.skillIEDPct)) return Number(rec.skillIEDPct);
    return null;
  }
  function exactCapForRow(name,state,panelStats=state.panelStats,targetDefensePct=state.targetDefensePct,originLevelOverride=null,confirmedSkillIEDPct=null){
    const extra=skillExtraIEDPctForCap(name,state,originLevelOverride,confirmedSkillIEDPct); if(!Number.isFinite(extra)) return null;
    return effectiveCap(panelStats,targetDefensePct,extra)?.effectiveCap||null;
  }

  // For a current Battle row, calculate the mathematically supported range of
  // the *next* average hit after a multiplicative per-hit change and cap.
  // If current Max is below current cap, there is no hidden clipping and the
  // result is exact whenever target Max remains below target cap.
  // If current Max already equals cap, Min/Avg/Max cannot recover individual
  // hits.  The lower bound is the endpoint chord of the concave clipped
  // transform; the upper bound is Jensen / hidden-cap endpoint, whichever is
  // larger.  No distribution shape is invented.
  function clippedAverageBounds(stats,formulaScale,targetCap,currentCap=targetCap){
    const st=stats||{},mn=Number(st.min),avg=Number(st.avg),mx=Number(st.max),s=Number(formulaScale),tcap=Number(targetCap),ccap=Number(currentCap);
    if(!(Number.isFinite(mn)&&Number.isFinite(avg)&&Number.isFinite(mx)&&avg>0&&mx>=mn&&s>0)) return {ready:false,reason:'MISSING_MIN_AVG_MAX'};
    if(!(tcap>0) || !(ccap>0)){
      const perHigh=Math.max(1,s);
      return {ready:true,exact:false,currentTouchesCap:null,capKnown:false,lowAvg:avg,highAvg:avg*perHigh,lowScale:1,highScale:perHigh,reason:'CAP_UNKNOWN_BOUND'};
    }
    const currentTouches=ccap>0 && (rel(mx,ccap)<=CAP_TOUCH_REL || mx>=ccap*(1-CAP_TOUCH_REL));
    if(!currentTouches && mx*s<=tcap*(1+1e-12)){
      const next=avg*s; return {ready:true,exact:true,currentTouchesCap:false,lowAvg:next,highAvg:next,lowScale:s,highScale:s,reason:'NO_CLIP'};
    }
    const fmin=Math.min(mn*s,tcap);
    const lowFmax=Math.min(mx*s,tcap);
    const hiddenCapCanOpen=currentTouches && tcap>ccap*(1+1e-9);
    const highFmax=hiddenCapCanOpen?tcap:lowFmax;
    if(Math.abs(mx-mn)<=EPS){
      const low=lowFmax,high=Math.max(lowFmax,highFmax);
      return {ready:true,exact:Math.abs(high-low)<=1e-9,currentTouchesCap:currentTouches,lowAvg:low,highAvg:high,lowScale:low/avg,highScale:high/avg,reason:hiddenCapCanOpen?'FULL_CAP_NEW_CAP_RANGE':'FLAT_CLIPPED'};
    }
    const p=clamp((avg-mn)/(mx-mn),0,1);
    const lower=(1-p)*fmin+p*lowFmax;
    const jensen=Math.min(avg*s,tcap);
    const hiddenExtreme=(1-p)*fmin+p*highFmax;
    const upper=Math.max(lower,jensen,hiddenExtreme);
    return {ready:true,exact:Math.abs(upper-lower)<=1e-9,currentTouchesCap:currentTouches,lowAvg:lower,highAvg:upper,lowScale:lower/avg,highScale:upper/avg,reason:hiddenCapCanOpen?'OBSERVED_CLIP_NEW_CAP_RANGE':'OBSERVED_CLIP_RANGE'};
  }
  function transformedRowBounds(row,formulaScale,hitScale,currentCap,targetCap){
    if(row.beforeCap){
      if(!Number.isFinite(formulaScale)||formulaScale<=0) return {ready:false};
      const scale=formulaScale*hitScale;
      return {ready:true,exact:true,perHitLowScale:formulaScale,perHitHighScale:formulaScale,lowScale:scale,highScale:scale,hitScale};
    }
    const st=rowStats(row),per=clippedAverageBounds(st,formulaScale,targetCap,currentCap);
    if(!per.ready) return {ready:false,reason:per.reason};
    const h=Number(hitScale)>0?Number(hitScale):1;
    // HEXA upgrade components handled here are monotonic buffs.  Small cap-model
    // rounding differences must never turn a positive upgrade into negative damage.
    const perLow=Math.max(1,Number(per.lowScale)||1),perHigh=Math.max(perLow,Number(per.highScale)||perLow);
    const lowAvg=Math.max(Number(st.avg),Number(per.lowAvg)||Number(st.avg)),highAvg=Math.max(lowAvg,Number(per.highAvg)||lowAvg);
    return {ready:true,exact:per.exact&&Math.abs(perHigh-perLow)<=1e-10,perHitLowScale:perLow,perHitHighScale:perHigh,lowScale:h*perLow,highScale:h*perHigh,lowAvg,highAvg,hitScale:h,reason:per.reason};
  }

  function familyRowsForCore(core,rows){ const keys=new Set((core.battleCanonicalNames||[]).map(norm)); return rows.filter(r=>r.identityResolved&&keys.has(norm(r.battleCanonicalName))); }
  function unresolvedIdentityRows(state){ return (state?.rows||[]).filter(r=>!r.identityResolved); }
  function unresolvedIdentityShare(state){ return unresolvedIdentityRows(state).reduce((sum,row)=>sum+Number(state.rowShare(row.key)||0),0); }
  function knownSkillFinalsAreNonNegative(state){
    const sourceJob=String(root.GMSMSiaSkillEffectsV01?.job||'');
    const records=sourceJob===String(state?.job||'')?skillEffects():[];
    return records.length>0 && records.every(r=>!finite(r.skillFinalDamagePct)||Number(r.skillFinalDamagePct)>=0);
  }
  function actionCost(core,from,to){ return eng()?.cumulativeCostToLevel ? eng().cumulativeCostToLevel(core.hexaType,from,to) : {ready:false}; }
  function pendingAttackContextAction(rows,state,attackContext,targetContext){
    const knownAffectedSharePct=(rows||[]).reduce((sum,row)=>sum+Number(state.rowShare(row.key)||0),0),unresolvedIdentitySharePct=unresolvedIdentityShare(state);
    return {lowGainPct:0,highGainPct:0,planGainPct:0,rowScales:{},rowGains:[],rowTargetCaps:{},confidence:'PENDING_CONTEXT',rankingEligible:false,readiness:'PENDING_CONTEXT',attackType:attackContext?.attackType||'UNKNOWN',attackContextBlocker:attackContext?.blocker||'',targetType:targetContext?.targetType||'UNKNOWN',targetContextBlocker:targetContext?.blocker||'',identityReadiness:unresolvedIdentitySharePct>0?'PENDING_IDENTITY':'READY',verifiedCurrentContext:!state.contextMismatch,contributionScope:'DIRECT_FAMILY_ONLY',affectedSharePct:knownAffectedSharePct,knownAffectedSharePct,unresolvedIdentitySharePct,numericUniverseRawSharePct:state.numericUniverseRawSharePct};
  }
  function directCoreAction(core,from,to,state){
    const rows=familyRowsForCore(core,state.rows),unknownRows=unresolvedIdentityRows(state); if(!rows.length&&!unknownRows.length) return null;
    const origin=core.hexaType==='HEXA_ORIGIN',ob=origin?originBonuses(from):null,oa=origin?originBonuses(to):null;
    const hasExecution=(core.components||[]).some(c=>c.componentKind==='ExecutionBranch'&&(c.battleCanonicalNames||[]).length),finalKind=(core.components||[]).some(c=>c.componentKind==='FinalDamage');
    if(!hasExecution&&!finalKind) return null;
    if(hasExecution&&(!state.attackContext?.ready||!state.targetContext?.ready)) return pendingAttackContextAction(rows,state,state.attackContext,state.targetContext);
    let low=0,high=0; const rowScales={},rowGains=[],rowTargetCaps={}; let confidence='EXACT';
    for(const row of rows){
      const currentCap=Number(row.projectedCap)>0?Number(row.projectedCap):null;
      let targetCap=currentCap;
      if(origin){
        const manualIED=finite(row.manualSkillIEDPct)?Number(row.manualSkillIEDPct):null;
        const confirmedIED=finite(row.confirmedSkillIEDPct)?Number(row.confirmedSkillIEDPct):null;
        // The player field explicitly includes applicable HEXA.  Without source
        // decomposition we cannot project that single confirmed value across an
        // Origin IED milestone, so keep the target cap unknown and emit bounds.
        // System-confirmed family effects are static and are not an Origin override.
        const tc=manualIED!==null?null:exactCapForRow(row.battleCanonicalName,state,state.panelStats,state.targetDefensePct,to,confirmedIED);
        if(tc>0){targetCap=tc;rowTargetCaps[row.key]=tc;} else if(manualIED!==null) targetCap=null;
      }
      const branch=branchTransition(core,from,to,state.panelStats,ob,oa,state.targetDefensePct,row.battleCanonicalName,state.attackType,state.targetType);
      const candidates=[];
      if(row.beforeCap&&hasExecution&&(!branch?.items?.length||
        (origin&&ob.iedPct!==oa.iedPct&&finite(row.manualSkillIEDPct)))) return null;
      if(branch?.items?.length){
        for(const item of branch.items){
          const b=transformedRowBounds(row,item.formulaScale,item.hitScale,currentCap,targetCap); if(b.ready)candidates.push({...b,rawFormulaScale:item.formulaScale,rawHitScale:item.hitScale,branch:item.branch});
        }
        if(branch.confidence!=='EXACT') confidence='BOUND_BRANCH';
      } else {
        const raw=targetFinalScale(core,from,to,state,row.battleCanonicalName),b=transformedRowBounds(row,raw,1,currentCap,targetCap);
        if(b.ready)candidates.push({...b,rawFormulaScale:raw,rawHitScale:1,branch:''});
      }
      if(!candidates.length) continue;
      const lowScale=Math.min(...candidates.map(x=>x.lowScale)),highScale=Math.max(...candidates.map(x=>x.highScale));
      const perLow=Math.min(...candidates.map(x=>x.perHitLowScale)),perHigh=Math.max(...candidates.map(x=>x.perHitHighScale));
      const exact=candidates.every(x=>x.exact)&&Math.abs(highScale-lowScale)<=1e-10;
      if(!exact && confidence==='EXACT') confidence='BOUND_CAP';
      const share=state.rowShare(row.key),gLow=share*(lowScale-1),gHigh=share*(highScale-1);
      low+=Math.min(gLow,gHigh); high+=Math.max(gLow,gHigh);
      const capEvidence=classifyCapPressure(row,currentCap);
      rowScales[row.key]={low:lowScale,high:highScale,plan:(lowScale+highScale)/2,statPlan:(perLow+perHigh)/2};
      rowGains.push({battleCanonicalName:row.battleCanonicalName,rowKey:row.key,capCode:row.capCode,capEvidence,sharePct:share,lowGainPct:Math.min(gLow,gHigh),highGainPct:Math.max(gLow,gHigh),planGainPct:(gLow+gHigh)/2,rawLowScale:Math.min(...candidates.map(x=>x.rawFormulaScale*x.rawHitScale)),rawHighScale:Math.max(...candidates.map(x=>x.rawFormulaScale*x.rawHitScale)),rawFormulaLowScale:Math.min(...candidates.map(x=>x.rawFormulaScale)),rawFormulaHighScale:Math.max(...candidates.map(x=>x.rawFormulaScale)),appliedLowScale:lowScale,appliedHighScale:highScale,appliedPlanScale:(lowScale+highScale)/2,appliedStatPlanScale:(perLow+perHigh)/2,bounds:candidates});
    }
    // A blank canonical identity must not silently disappear from the numeric
    // denominator.  It is never guessed to be a match; instead every unknown
    // sourceId row contributes [0, source-backed upper] to this direct family.
    // The upper envelope only uses this core's formal transition variants and
    // observed numeric row bounds—never raw OCR text or fabricated skill data.
    let identityPending=false;
    for(const row of unknownRows){
      const currentCap=Number(row.projectedCap)>0?Number(row.projectedCap):null;
      const targetCap=origin?Infinity:currentCap;
      const candidates=[];
      const branch=branchTransition(core,from,to,state.panelStats,ob,oa,state.targetDefensePct,'',state.attackType,state.targetType);
      if(branch?.items?.length){
        for(const item of branch.items){ const b=transformedRowBounds(row,item.formulaScale,item.hitScale,currentCap,targetCap); if(b.ready)candidates.push({...b,rawFormulaScale:item.formulaScale,rawHitScale:item.hitScale,branch:item.branch}); }
      } else {
        const raw=targetFinalScale(core,from,to,state,''); const b=transformedRowBounds(row,raw,1,currentCap,targetCap); if(b.ready)candidates.push({...b,rawFormulaScale:raw,rawHitScale:1,branch:''});
      }
      if(!candidates.length){ identityPending=true; continue; }
      const highScale=Math.max(1,...candidates.map(x=>Number(x.highScale)||1)),share=state.rowShare(row.key),highGain=share*(highScale-1);
      high+=Math.max(0,highGain); confidence=confidence==='EXACT'?'BOUND_IDENTITY':confidence;
      rowScales[row.key]={low:1,high:highScale,plan:(1+highScale)/2,statPlan:(1+Math.max(...candidates.map(x=>Number(x.perHitHighScale)||1)))/2};
      rowGains.push({battleCanonicalName:'',sourceId:row.sourceId,rowKey:row.key,identityState:'BOUND_IDENTITY',capCode:row.capCode,capEvidence:classifyCapPressure(row,currentCap),sharePct:share,lowGainPct:0,highGainPct:Math.max(0,highGain),planGainPct:Math.max(0,highGain)/2,rawFormulaLowScale:1,rawFormulaHighScale:Math.max(...candidates.map(x=>Number(x.rawFormulaScale)||1)),appliedLowScale:1,appliedHighScale:highScale,bounds:candidates});
    }
    if(!rowGains.length) return null;
    if(state.contextMismatch) confidence=confidence==='EXACT'?'CONTEXT_MISMATCH':'CONTEXT_MISMATCH_RANGE';
    const knownAffectedSharePct=rows.reduce((sum,row)=>sum+Number(state.rowShare(row.key)||0),0),unresolvedIdentitySharePct=unresolvedIdentityShare(state);
    return {lowGainPct:low,highGainPct:high,planGainPct:(low+high)/2,rowScales,rowGains,rowTargetCaps,confidence:identityPending?'PENDING_IDENTITY':confidence,rankingEligible:!identityPending,identityReadiness:identityPending?'PENDING_IDENTITY':(unresolvedIdentitySharePct>0?'BOUND_IDENTITY':'READY'),verifiedCurrentContext:!state.contextMismatch,contributionScope:'DIRECT_FAMILY_ONLY',affectedSharePct:knownAffectedSharePct,knownAffectedSharePct,unresolvedIdentitySharePct,numericUniverseRawSharePct:state.numericUniverseRawSharePct};
  }

  function panelPassiveAction(core,from,to,state){
    const current=componentValue(core,'FinalDamage',from),target=componentValue(core,'FinalDamage',to); if(!Number.isFinite(current)||!Number.isFinite(target)) return null;
    const delta=target-current; let low=0,high=0; const rowScales={},rowGains=[]; let confidence='EXACT';
    for(const row of fullBurstRows(state)){
      if(!row.identityResolved) continue;
      const staticFinal=staticSkillFinalPct(row.battleCanonicalName),otherFinal=matchingSkillFinalCorePct(state.defs,state.levels,row.battleCanonicalName,'');
      const cap=Number(row.projectedCap)>0?Number(row.projectedCap):null;
      if(staticFinal===null){
        const rawUpper=panelFinalScale(state.panelStats.finalDamagePct,otherFinal,delta);
        const b=transformedRowBounds(row,rawUpper,1,cap,cap); if(!b.ready) continue;
        confidence=confidence==='EXACT'?'BOUND_SKILL_FINAL':confidence;
        const share=state.rowShare(row.key),gHigh=Math.max(0,share*(Math.max(1,b.highScale)-1)); high+=gHigh;
        rowScales[row.key]={low:1,high:Math.max(1,b.highScale),plan:(1+Math.max(1,b.highScale))/2,statPlan:(1+Math.max(1,b.perHitHighScale||1))/2};
        rowGains.push({battleCanonicalName:row.battleCanonicalName,rowKey:row.key,capCode:row.capCode,capEvidence:classifyCapPressure(row,cap),sharePct:share,lowGainPct:0,highGainPct:gHigh,rawLowScale:1,rawHighScale:rawUpper,appliedLowScale:1,appliedHighScale:Math.max(1,b.highScale),bounds:[b],effectReadiness:'STATIC_SKILL_FINAL_UNKNOWN'});
        continue;
      }
      const skillFinal=staticFinal+otherFinal,raw=panelFinalScale(state.panelStats.finalDamagePct,skillFinal,delta);
      const b=transformedRowBounds(row,raw,1,cap,cap); if(!b.ready) continue;
      if(!b.exact) confidence='BOUND_CAP';
      const share=state.rowShare(row.key),gLow=share*(b.lowScale-1),gHigh=share*(b.highScale-1); low+=Math.min(gLow,gHigh);high+=Math.max(gLow,gHigh);
      rowScales[row.key]={low:b.lowScale,high:b.highScale,plan:(b.lowScale+b.highScale)/2,statPlan:(b.perHitLowScale+b.perHitHighScale)/2};
      rowGains.push({battleCanonicalName:row.battleCanonicalName,rowKey:row.key,capCode:row.capCode,capEvidence:classifyCapPressure(row,cap),sharePct:share,lowGainPct:Math.min(gLow,gHigh),highGainPct:Math.max(gLow,gHigh),rawLowScale:raw,rawHighScale:raw,appliedLowScale:b.lowScale,appliedHighScale:b.highScale,bounds:[b]});
    }
    const unknownRows=unresolvedIdentityRows(state),canBound=knownSkillFinalsAreNonNegative(state)&&delta>=0;
    let identityPending=false;
    for(const row of unknownRows){
      if(!canBound){ identityPending=true; continue; }
      const cap=Number(row.projectedCap)>0?Number(row.projectedCap):null;
      const raw=panelFinalScale(state.panelStats.finalDamagePct,0,delta),b=transformedRowBounds(row,raw,1,cap,cap); if(!b.ready){ identityPending=true; continue; }
      const highScale=Math.max(1,Number(b.highScale)||1),share=state.rowShare(row.key),highGain=Math.max(0,share*(highScale-1));
      high+=highGain; confidence=confidence==='EXACT'?'BOUND_IDENTITY':confidence;
      rowScales[row.key]={low:1,high:highScale,plan:(1+highScale)/2,statPlan:(1+Number(b.perHitHighScale||1))/2};
      rowGains.push({battleCanonicalName:'',sourceId:row.sourceId,rowKey:row.key,identityState:'BOUND_IDENTITY',capCode:row.capCode,capEvidence:classifyCapPressure(row,cap),sharePct:share,lowGainPct:0,highGainPct:highGain,rawLowScale:1,rawHighScale:raw,appliedLowScale:1,appliedHighScale:highScale,bounds:[b]});
    }
    if(state.contextMismatch) confidence=confidence==='EXACT'?'CONTEXT_MISMATCH':'CONTEXT_MISMATCH_RANGE';
    const unresolvedIdentitySharePct=unresolvedIdentityShare(state);
    return {lowGainPct:low,highGainPct:high,planGainPct:(low+high)/2,rowScales,rowGains,confidence:identityPending?'PENDING_IDENTITY':confidence,rankingEligible:!identityPending,identityReadiness:identityPending?'PENDING_IDENTITY':(unresolvedIdentitySharePct>0?'BOUND_IDENTITY':'READY'),panelDeltaPctPoints:delta,panelStat:core.effectRule?.panelStat||'finalDamagePct',verifiedCurrentContext:!state.contextMismatch,contributionScope:'FULL_BURST_UNIVERSE',affectedSharePct:rowGains.reduce((s,x)=>s+Number(x.sharePct||0),0),unresolvedIdentitySharePct,numericUniverseRawSharePct:state.numericUniverseRawSharePct,includesBurstOnlyRows:rowGains.some(x=>{const r=state.rows.find(z=>z.key===x.rowKey);return r&&!r.baselineRow;})};
  }

  function activeTime(duration,cd,battle){ let t=0;for(let s=0;s<battle;s+=cd)t+=Math.max(0,Math.min(duration,battle-s));return Math.min(battle,t); }
  function saviorAction(core,from,to,state){
    const model=(root.GMSMSiaHexaSpecialModelsV01?.records||[]).find(x=>x.job==='Sia'&&x.coreCode===core.coreCode); if(!model||model.modelKind!=='TIME_BUFF_ESTIMATE') return null;
    const currentExtra=componentValue(core,'BuffDuration',from),targetExtra=componentValue(core,'BuffDuration',to); if(!Number.isFinite(currentExtra)||!Number.isFinite(targetExtra)) return null;
    const battle=state.battleTimeSec||120,base=Number(model.baseBuffDurationSec)||0,cd=Number(model.cooldownSec)||120;
    const a=activeTime(base+currentExtra,cd,battle),b=activeTime(base+targetExtra,cd,battle),delta=Math.max(0,b-a);
    const extras=new Map((model.extraHits||[]).filter(x=>finite(x.baseHitsPerExecution)&&Number(x.baseHitsPerExecution)>0).map(x=>[norm(x.battleCanonicalName),x]));
    let low=0,high=0; const rowScales={},rowGains=[];
    for(const row of fullBurstRows(state)){
      if(!row.identityResolved) continue;
      const hit=extras.get(norm(row.battleCanonicalName)),hitScale=hit?(Number(hit.baseHitsPerExecution)+Number(hit.extraHitsDuringBuff))/Number(hit.baseHitsPerExecution):1;
      const skillFinal=staticSkillFinalPct(row.battleCanonicalName)+matchingSkillFinalCorePct(state.defs,state.levels,row.battleCanonicalName,''),finalScale=panelFinalScale(state.panelStats.finalDamagePct,skillFinal,Number(model.buffFinalDamagePct)||0);
      const cap=Number(row.projectedCap)>0?Number(row.projectedCap):null;
      const per=transformedRowBounds(row,finalScale,1,cap,cap); if(!per.ready) continue;
      const buffLow=hitScale*per.perHitLowScale,buffHigh=hitScale*per.perHitHighScale;
      const mix=(x)=>{ const denom=battle+a*(x-1); return denom>0?(battle+b*(x-1))/denom:1; };
      const hitMix=(duration)=>battle+duration*(hitScale-1);
      const damageMix=(duration,x)=>battle+duration*(x-1);
      const curHits=hitMix(a),nextHits=hitMix(b),hitPlan=curHits>0?nextHits/curHits:1;
      const avgMix=(x)=>{ const curD=damageMix(a,x),nextD=damageMix(b,x); return curD>0&&curHits>0&&nextHits>0 ? (nextD/nextHits)/(curD/curHits) : 1; };
      const avg1=avgMix(buffLow),avg2=avgMix(buffHigh),avgLow=Math.min(avg1,avg2),avgHigh=Math.max(avg1,avg2);
      const s1=mix(buffLow),s2=mix(buffHigh),sLow=Math.min(s1,s2),sHigh=Math.max(s1,s2),share=state.rowShare(row.key);
      const gLow=share*(sLow-1),gHigh=share*(sHigh-1); low+=gLow;high+=gHigh;
      rowScales[row.key]={low:sLow,high:sHigh,plan:(sLow+sHigh)/2,statPlan:(avgLow+avgHigh)/2,hitPlan};
      rowGains.push({battleCanonicalName:row.battleCanonicalName,rowKey:row.key,capCode:row.capCode,capEvidence:classifyCapPressure(row,cap),sharePct:share,lowGainPct:gLow,highGainPct:gHigh,hitScale,hitPlan,avgLowScale:avgLow,avgHighScale:avgHigh,perHitLowScale:per.perHitLowScale,perHitHighScale:per.perHitHighScale});
    }
    const unknownRows=unresolvedIdentityRows(state),canBound=knownSkillFinalsAreNonNegative(state)&&Number(model.buffFinalDamagePct)>=0;
    let identityPending=unknownRows.length>0;
    for(const row of unknownRows){
      const cap=Number(row.projectedCap)>0?Number(row.projectedCap):null;
      let highScale=1;
      if(canBound){
        const raw=panelFinalScale(state.panelStats.finalDamagePct,0,Number(model.buffFinalDamagePct)||0),per=transformedRowBounds(row,raw,1,cap,cap);
        if(per.ready){ const s=Math.max(1,Number(per.highScale)||1),cur=battle+a*(s-1),next=battle+b*(s-1); highScale=cur>0?Math.max(1,next/cur):1; }
      }
      const share=state.rowShare(row.key),highGain=Math.max(0,share*(highScale-1)); high+=highGain;
      rowScales[row.key]={low:1,high:highScale,plan:(1+highScale)/2,statPlan:(1+highScale)/2};
      rowGains.push({battleCanonicalName:'',sourceId:row.sourceId,rowKey:row.key,identityState:'PENDING_IDENTITY',capCode:row.capCode,capEvidence:classifyCapPressure(row,cap),sharePct:share,lowGainPct:0,highGainPct:highGain,hitScale:null,extraHitMappingState:'PENDING_IDENTITY'});
    }
    let confidence=identityPending?'DEGRADED_MODEL':'TIME_WINDOW_ESTIMATE'; if(state.contextMismatch)confidence='CONTEXT_MISMATCH_TIME';
    const unresolvedIdentitySharePct=unresolvedIdentityShare(state);
    return {lowGainPct:low,highGainPct:high,planGainPct:(low+high)/2,rowScales,rowGains,confidence,rankingEligible:!identityPending,buffDurationCurrentSec:base+currentExtra,buffDurationTargetSec:base+targetExtra,deltaActiveSec:delta,verifiedCurrentContext:!state.contextMismatch,contributionScope:'FULL_BURST_TIME_WINDOW_MODEL',affectedSharePct:rowGains.reduce((s,x)=>s+Number(x.sharePct||0),0),unresolvedIdentitySharePct,numericUniverseRawSharePct:state.numericUniverseRawSharePct,extraHitMappingState:identityPending?'PENDING_IDENTITY':'READY',includesBurstOnlyRows:rowGains.some(x=>{const r=state.rows.find(z=>z.key===x.rowKey);return r&&!r.baselineRow;})};
  }

  function evaluateAction(core,from,to,state){
    if(!(to>from&&to<=30)) return null;
    const cost=actionCost(core,from,to); if(!cost?.ready) return null;
    let est=null,kind='DIRECT_SKILL';
    if(core.effectRule?.scope==='PANEL_PASSIVE'){est=panelPassiveAction(core,from,to,state);kind='PANEL_PASSIVE';}
    else if((root.GMSMSiaHexaSpecialModelsV01?.records||[]).some(x=>x.job==='Sia'&&x.coreCode===core.coreCode&&x.modelKind==='TIME_BUFF_ESTIMATE')){est=saviorAction(core,from,to,state);kind='TIME_BUFF';}
    else est=directCoreAction(core,from,to,state);
    if(!est||(kind==='TIME_BUFF'&&state.rows.some(row=>row.beforeCap))) return null;
    const lo=Number(est.lowGainPct),hi=Number(est.highGainPct); if(!(Number.isFinite(lo)&&Number.isFinite(hi))) return null;
    const mid=(lo+hi)/2;
    // TIME_BUFF_ESTIMATE uses an explicit long-run average-time model because the
    // Battle summary has no per-second timeline.  The mechanics/costs are source-backed,
    // but the marginal 0.x-second contents are not observable from Min/Avg/Max/Hits.
    // Keep the estimate for planning, but never promote it into a formal Evidence-only verdict.
    const missingEffectBound=String(est.confidence||'').includes('SKILL_FINAL')||String(est.identityReadiness||'').includes('PENDING');
    const formalEvidenceEligible=kind!=='TIME_BUFF'&&!missingEffectBound;
    const evidenceClass=kind==='TIME_BUFF'?'MODEL_ESTIMATE':missingEffectBound?'FORMAL_BOUND_MISSING_EFFECT':'FORMAL_EVIDENCE';
    return {coreKey:core.coreKey,coreCode:core.coreCode,label:core.label,hexaType:core.hexaType,fromLevel:from,targetLevel:to,levels:to-from,cost,kind,...est,rankingEligible:est.rankingEligible!==false,midGainPct:mid,formalEvidenceEligible:formalEvidenceEligible&&est.rankingEligible!==false,evidenceClass,perBigLow:cost.big>0?lo/cost.big:null,perBigHigh:cost.big>0?hi/cost.big:null,perSmallLow:cost.small>0?lo/cost.small:null,perSmallHigh:cost.small>0?hi/cost.small:null};
  }
  function nextMilestone(level){ return [10,20,30].find(x=>x>level)||null; }

  function makeState(opts={}){
    const e=eng(),job=e?.canonicalJob?e.canonicalJob(opts.job):String(opts.job||''),defs=e?.allCoreDefinitions?e.allCoreDefinitions(job):[];
    const levelGate=currentLevelGate(opts.levels||{},defs);
    if(!levelGate.ready){
      return {ready:false,blocker:'CURRENT_LEVELS_NOT_READY',levelGate,job,defs,levels:{...levelGate.levels},rows:[],baselineAgg:[],panelStats:{...(opts.panelStats||{})},targetDefensePct:null,battleTimeSec:null,commonCap:null,observedCommonCap:null,baselineCommonCap:null,dualBattleReady:false,baselineMatchCount:0,baselineRawMatchCount:0,numericUniverseRawSharePct:0,unresolvedIdentitySharePct:0,contributionUniverse:{version:CONTRIBUTION_UNIVERSE_VERSION,fullBurstRowCount:0,fullBurstRawSharePct:0,pairedRowCount:0,pairedRawSharePct:0,burstOnlyRowCount:0,burstOnlyRawSharePct:0,baselineOnlyRowCount:0,baselineOnlyNames:[],policy:'CURRENT_LEVEL_GATE_BLOCKED'},rowShare(){return 0;}};
    }
    const levels={...levelGate.levels};
    const agg=aggregateRows(opts.battleRows||[],job),observedCommonCap=inferCommonCap(agg.flatMap(x=>x.rows));
    const baselineAgg=aggregateRows(opts.baselineBattleRows||[],job),observedBaselineCommonCap=inferCommonCap(baselineAgg.flatMap(x=>x.rows)),baselineByName=new Map(baselineAgg.filter(r=>r.identityResolved).map(r=>[norm(r.battleCanonicalName),r]));
    const panelStats={...(opts.panelStats||{})},attackType=normalizeFormalAttackType(opts.attackType),attackContext=selectFormalAttackPct(panelStats,attackType),targetType=normalizeFormalTargetType(opts.targetType),targetContext=selectFormalTargetContext(panelStats,targetType),targetDefensePct=finite(opts.targetDefensePct)?Number(opts.targetDefensePct):null;
    if(targetDefensePct===null){
      return {ready:false,blocker:'TARGET_DEFENSE_UNKNOWN',levelGate,job,defs,levels,panelStats,targetDefensePct:null,rows:[],baselineAgg:[],battleTimeSec:null,commonCap:null,observedCommonCap:null,baselineCommonCap:null,dualBattleReady:false,baselineMatchCount:0,baselineRawMatchCount:0,numericUniverseRawSharePct:0,unresolvedIdentitySharePct:0,contributionUniverse:{version:CONTRIBUTION_UNIVERSE_VERSION,fullBurstRowCount:0,fullBurstRawSharePct:0,pairedRowCount:0,pairedRawSharePct:0,burstOnlyRowCount:0,burstOnlyRawSharePct:0,baselineOnlyRowCount:0,baselineOnlyNames:[],policy:'TARGET_DEFENSE_UNKNOWN'},rowShare(){return 0;}};
    }
    const anchorPanelStats={...(opts.battleAnchorPanelStats||opts.baselinePanelStats||opts.panelStats||{})},anchorRaw=(opts.battleAnchorTargetDefensePct ?? opts.baselineTargetDefensePct ?? opts.targetDefensePct),anchorTargetDefensePct=finite(anchorRaw)?Number(anchorRaw):null;
    if(anchorTargetDefensePct===null){
      return {ready:false,blocker:'ANCHOR_TARGET_DEFENSE_UNKNOWN',levelGate,job,defs,levels,panelStats,targetDefensePct,rows:[],baselineAgg:[],battleTimeSec:null,commonCap:null,observedCommonCap:null,baselineCommonCap:null,dualBattleReady:false,baselineMatchCount:0,baselineRawMatchCount:0,numericUniverseRawSharePct:0,unresolvedIdentitySharePct:0,contributionUniverse:{version:CONTRIBUTION_UNIVERSE_VERSION,fullBurstRowCount:0,fullBurstRawSharePct:0,pairedRowCount:0,pairedRawSharePct:0,burstOnlyRowCount:0,burstOnlyRawSharePct:0,baselineOnlyRowCount:0,baselineOnlyNames:[],policy:'ANCHOR_TARGET_DEFENSE_UNKNOWN'},rowShare(){return 0;}};
    }
    const contextMismatch=panelContextChanged(anchorPanelStats,panelStats)||Math.abs(anchorTargetDefensePct-targetDefensePct)>1e-6;
    const commonProjection=observedCommonCap?projectObservedCap(observedCommonCap,anchorPanelStats,anchorTargetDefensePct,panelStats,targetDefensePct):null;
    const projectedCommonCap=contextMismatch&&commonProjection?.ready?Number(commonProjection.effectiveCap):observedCommonCap;
    const stateSeed={job,defs,levels,panelStats,targetDefensePct,anchorPanelStats,anchorTargetDefensePct};
    const rows=agg.map((r,i)=>{
      const simStats=rowStats(r),originalCapCode=rowCapCode(r,observedCommonCap);
      let anchorCap=originalCapCode==='FULL_CAP'&&simStats?.max>0?Number(simStats.max):null;
      const confirmedIED=finite(r.confirmedSkillIEDPct)?Number(r.confirmedSkillIEDPct):null;
      const exactAnchor=exactCapForRow(r.battleCanonicalName,stateSeed,anchorPanelStats,anchorTargetDefensePct,null,confirmedIED),exactCurrent=exactCapForRow(r.battleCanonicalName,stateSeed,panelStats,targetDefensePct,null,confirmedIED);
      if(exactAnchor>0)anchorCap=exactAnchor;
      let projectedCap=exactCurrent>0?exactCurrent:null,capProjection=null;
      if(!(projectedCap>0)&&anchorCap>0){capProjection=projectObservedCap(anchorCap,anchorPanelStats,anchorTargetDefensePct,panelStats,targetDefensePct);projectedCap=contextMismatch?(capProjection?.effectiveCap||anchorCap):anchorCap;}
      // No row.max / generic common-cap fallback here.  A common cluster may
      // diagnose the session, but a row receives a formal cap only from its own
      // exact effect or same-skill observed cap evidence.
      if(!(projectedCap>0))projectedCap=null;
      const baselineRow=r.identityResolved?(baselineByName.get(norm(r.battleCanonicalName))||null):null;
      const rowObj={...r,...(opts.beforeCap===true?{beforeCap:true}:{}),key:r.identityResolved?`r${i}`:`source:${r.sourceId}`,originalCapCode,capCode:originalCapCode,baseShare:r.damageShare,unit:r.damageShare,baselineRow,evidenceRole:baselineRow?'PAIRED':'BURST_ONLY',roiUniverseRole:'FULL_BURST',simStats:simStats?{...simStats}:null,anchorCap,projectedCap,capProjection};
      return rowObj;
    });
    const baselineMatchCount=rows.filter(r=>r.baselineRow).length,rawBase=new Set((opts.baselineBattleRows||[]).filter(r=>String(r?.battleCanonicalName||'').trim()).map(r=>norm(r.battleCanonicalName)).filter(Boolean));
    const baselineRawMatchCount=(opts.battleRows||[]).reduce((n,r)=>String(r?.battleCanonicalName||'').trim()&&rawBase.has(norm(r.battleCanonicalName))?n+1:n,0);
    const numericUniverseRawSharePct=rows.reduce((sum,row)=>sum+Number(row.damageShare||0),0),unresolvedIdentitySharePct=rows.filter(r=>!r.identityResolved).reduce((sum,row)=>sum+Number(row.damageShare||0),0);
    const state={ready:true,levelGate,job,defs,levels,rows,baselineAgg,panelStats,attackType,attackContext,targetType,targetContext,targetDefensePct,battleTimeSec:finite(opts.battleTimeSec)&&Number(opts.battleTimeSec)>0?Number(opts.battleTimeSec):null,commonCap:projectedCommonCap,observedCommonCap,baselineCommonCap:observedBaselineCommonCap,anchorPanelStats,anchorTargetDefensePct,contextMismatch,capProjectionActive:contextMismatch,commonCapProjection:commonProjection,dualBattleReady:baselineMatchCount>0,baselineMatchCount,baselineRawMatchCount,numericUniverseRawSharePct,unresolvedIdentitySharePct,rowShare(key){const total=this.rows.reduce((s,x)=>s+x.unit,0)||100;const r=this.rows.find(x=>x.key===key);return r?r.unit/total*100:0;}};
    for(const r of state.rows) r.capEvidence=classifyCapPressure(r,r.projectedCap);
    state.contributionUniverse=contributionScopeSummary(state);
    return state;
  }
  function milestoneTargets(level,core=null){
    const lv=Number(level); if(!Number.isInteger(lv)||lv<1||lv>30)return []; const base=[10,20,30].filter(x=>x>lv);
    if(!core) return base;
    const sourceBacked=eng()?.importantMilestoneLevels?.(core,lv);
    if(Array.isArray(sourceBacked)) return sourceBacked;
    if(core.hexaType==='HEXA_ORIGIN' || core.hexaType==='HEXA_ENHANCEMENT') return base;
    // Other core types are only promoted to milestone candidates when their
    // current-client level table itself contains an actual jump at 10/20/30.
    // This keeps the planner data-driven instead of assuming every core type has
    // the same milestone bonus pattern.
    return base.filter(target=>{
      for(const c of core.components||[]){
        const vals=Array.isArray(c.values)?c.values:[];
        const now=Number(vals[target-1]),prev=Number(vals[target-2]),prev2=Number(vals[target-3]);
        if(!(Number.isFinite(now)&&Number.isFinite(prev)&&Number.isFinite(prev2)))continue;
        const jump=Math.abs(now-prev),normal=Math.abs(prev-prev2);
        if(jump>normal*1.5+1e-12)return true;
      }
      return false;
    });
  }
  function candidateActions(state,{includeNext=true,includeMilestone=true,allMilestones=true}={}){
    const out=[];
    for(const core of state.defs){
      const from=coreLevel(state.levels,core); if(from>=30)continue;
      const targets=[];
      if(includeNext) targets.push(from+1);
      if(includeMilestone){
        const ms=allMilestones?milestoneTargets(from,core):[nextMilestone(from)].filter(Boolean);
        targets.push(...ms);
      }
      for(const to of [...new Set(targets)].filter(x=>Number(x)>from&&Number(x)<=30)){
        const a=evaluateAction(core,from,to,state);
        if(a) out.push({...a,isMilestone:[10,20,30].includes(Number(to))&&Number(to)>from+1});
      }
    }
    return out;
  }
  function normalizeResourceMode(mode){ return String(mode||'big').toLowerCase()==='small'?'small':'big'; }
  function scoreRange(a,mode){
    const m=normalizeResourceMode(mode),cost=m==='small'?Number(a?.cost?.small):Number(a?.cost?.big),mul=m==='small'?100:1;
    if(!(cost>0))return {low:-Infinity,high:-Infinity};
    return {low:Number(a.lowGainPct)*mul/cost,high:Number(a.highGainPct)*mul/cost};
  }
  function scoreAndRankActions(actions,mode){
    const m=normalizeResourceMode(mode),all=(actions||[]).filter(a=>a.rankingEligible!==false&&Number(a.highGainPct)>EPS);
    for(const a of all){const s=scoreRange(a,m);a.resourceMode=m;a.resourceScoreLow=s.low;a.resourceScoreHigh=s.high;a.resourceScoreMid=(s.low+s.high)/2;}
    all.sort((a,b)=>b.resourceScoreMid-a.resourceScoreMid||b.resourceScoreLow-a.resourceScoreLow||b.resourceScoreHigh-a.resourceScoreHigh||Number(b.highGainPct)-Number(a.highGainPct));
    all.forEach((a,i)=>a.rank=i+1);
    return all;
  }
  function rangesOverlap(a,b){
    if(!a||!b)return false;
    const alo=Number(a.resourceScoreLow),ahi=Number(a.resourceScoreHigh),blo=Number(b.resourceScoreLow),bhi=Number(b.resourceScoreHigh);
    return Number.isFinite(alo)&&Number.isFinite(ahi)&&Number.isFinite(blo)&&Number.isFinite(bhi) && alo<=bhi+1e-12 && blo<=ahi+1e-12;
  }
  function topOverlapGroup(candidates){
    const top=(candidates||[])[0]; if(!top)return [];
    return (candidates||[]).filter(x=>rangesOverlap(top,x));
  }
  function formalRecommendationStatus(candidates,{bounded=false,pending=false,pendingStatus='PENDING_IDENTITY'}={}){
    if(pending) return {top:null,dominant:false,overlapCandidates:[],status:pendingStatus};
    const top=(candidates||[])[0]||null,overlapCandidates=topOverlapGroup(candidates),dominant=Boolean(top&&overlapCandidates.length===1);
    return {top,dominant,overlapCandidates,status:top?(bounded?(dominant?'BOUNDED_CLEAR':'BOUNDED_RANGE_OVERLAP'):(dominant?'CLEAR_TOP':'RANGE_OVERLAP')):'NO_CANDIDATE'};
  }
  function rankedCandidates(state,mode,{includeMilestone=false}={}){
    return scoreAndRankActions(candidateActions(state,{includeNext:true,includeMilestone}),mode);
  }
  function analyzeMode(opts={},resourceMode='big'){
    const state=makeState(opts),m=normalizeResourceMode(resourceMode);
    if(state?.ready===false){const pending=pendingStatusFromState(state);return {version:VERSION,job:state.job,resourceMode:m,immediate:[],milestone:[],milestoneCandidates:[],candidates:[],recommendation:{top:null,dominant:false,overlapCandidates:[],status:pending},levelGate:state.levelGate,routeReadiness:pending,blocker:state.blocker};}
    const immediate=scoreAndRankActions(candidateActions(state,{includeNext:true,includeMilestone:false}),m);
    const milestone=scoreAndRankActions(candidateActions(state,{includeNext:false,includeMilestone:true}).filter(a=>Number(a.levels)>1),m);
    // The formal "current recommendation" compares only the next actual level of
    // each core.  Milestone blocks are a separate planning reference and are never
    // mixed into the same rank list, preventing Lv15→16 and Lv15→20 from appearing
    // as if they were independent competing actions.
    const candidates=immediate;
    const materialActions=candidateActions(state,{includeNext:true,includeMilestone:false}),attackPending=materialActions.some(a=>a.kind==='DIRECT_SKILL'&&a.readiness==='PENDING_CONTEXT'),identityPending=Number(state.unresolvedIdentitySharePct)>EPS&&materialActions.some(a=>a.kind==='DIRECT_SKILL'&&a.rankingEligible===false),pending=attackPending||identityPending,bounded=Number(state.unresolvedIdentitySharePct)>EPS&&!pending,recommendation=formalRecommendationStatus(candidates,{bounded,pending,pendingStatus:attackPending?'PENDING_CONTEXT':'PENDING_IDENTITY'});
    return {version:VERSION,job:state.job,commonCap:state.commonCap,observedCommonCap:state.observedCommonCap,baselineCommonCap:state.baselineCommonCap,capProjectionActive:state.capProjectionActive,contextMismatch:state.contextMismatch,anchorPanelStats:state.anchorPanelStats,anchorTargetDefensePct:state.anchorTargetDefensePct,dualBattleReady:state.dualBattleReady,baselineMatchCount:state.baselineMatchCount,baselineRawMatchCount:state.baselineRawMatchCount,numericUniverseRawSharePct:state.numericUniverseRawSharePct,unresolvedIdentitySharePct:state.unresolvedIdentitySharePct,resourceMode:m,immediate,milestone,milestoneCandidates:milestone,candidates,recommendation,policy:{verifiedMethod:'DIRECT_FORMULA_PLUS_CLIPPED_AVG_BOUNDS_V1',twoBattleClassification:true,noRetentionCurve:true,resourceExchangeInvented:false,rankingResourceOnly:m,requiresCurrentBattleContext:true,midCapInterpolation:false,futureStateMethod:'STEPWISE_PROJECTED_BATTLE_STATE_V2',currentRanking:'NEXT_LEVEL_ONLY',milestonesSeparated:true}};
  }
  function analyze(opts={}){ return {big:analyzeMode(opts,'big'),small:analyzeMode(opts,'small')}; }

  function cloneState(state){
    const out={...state,levels:{...(state.levels||{})},panelStats:{...(state.panelStats||{})},rows:(state.rows||[]).map(r=>({...r,simStats:r.simStats?{...r.simStats}:null,capEvidence:r.capEvidence?{...r.capEvidence}:null,capProjection:r.capProjection?{...r.capProjection}:null}))};
    out.rowShare=function(key){ const total=this.rows.reduce((sum,x)=>sum+Number(x.unit||0),0)||100; const r=this.rows.find(x=>x.key===key); return r?Number(r.unit||0)/total*100:0; };
    return out;
  }
  function stateTotalUnit(state){ return (state.rows||[]).reduce((sum,r)=>sum+Number(r.unit||0),0); }
  function allCoresMax(state){ return (state.defs||[]).every(c=>coreLevel(state.levels,c)>=30); }
  function remainingCoreLevels(state){ return (state.defs||[]).reduce((sum,c)=>sum+Math.max(0,30-coreLevel(state.levels,c)),0); }
  function representativeRawFormulaScale(action,rowKey,statPlan){
    const rg=(action?.rowGains||[]).find(x=>x.rowKey===rowKey);
    const lo=Number(rg?.rawFormulaLowScale),hi=Number(rg?.rawFormulaHighScale);
    if(Number.isFinite(lo)&&Number.isFinite(hi)&&lo>0&&hi>0) return (lo+hi)/2;
    const pl=Number(statPlan); return pl>0?pl:1;
  }
  function applyActionProjected(state,action){
    const before=stateTotalUnit(state);
    const scales=action?.rowScales||{},targetCaps=action?.rowTargetCaps||{};
    for(const row of state.rows||[]){
      const sc=scales[row.key];
      if(sc){
        const totalScale=Number(sc.plan),statScale=Number(sc.statPlan),hitPlan=Number(sc.hitPlan);
        if(Number.isFinite(totalScale)&&totalScale>0) row.unit=Number(row.unit||0)*totalScale;
        const st=rowStats(row);
        if(st && Number.isFinite(statScale)&&statScale>0){
          const raw=representativeRawFormulaScale(action,row.key,statScale);
          const cap=Number(targetCaps[row.key])>0?Number(targetCaps[row.key]):Number(row.projectedCap)>0?Number(row.projectedCap):Infinity;
          row.simStats={
            min:Math.min(Number(st.min)*raw,cap),
            avg:Number(st.avg)*statScale,
            max:Math.min(Number(st.max)*raw,cap),
            hits:Number.isFinite(Number(st.hits)) ? Number(st.hits)*(Number.isFinite(hitPlan)&&hitPlan>0?hitPlan:Math.max(1e-12,totalScale/statScale)) : null,
            uses:Number.isFinite(Number(st.uses))?Number(st.uses):null
          };
        }
      }
      if(Number(targetCaps[row.key])>0) row.projectedCap=Number(targetCaps[row.key]);
    }
    if(action?.kind==='PANEL_PASSIVE' && Number.isFinite(Number(action.panelDeltaPctPoints))){
      const key=String(action.panelStat||'finalDamagePct');
      const cur=Number(state.panelStats?.[key]);
      if(Number.isFinite(cur)) state.panelStats[key]=cur+Number(action.panelDeltaPctPoints);
    }
    state.levels[action.coreKey]=action.targetLevel;
    for(const row of state.rows||[]) row.capEvidence=classifyCapPressure(row,row.projectedCap);
    const after=stateTotalUnit(state);
    return {state,beforeTotalUnit:before,afterTotalUnit:after,appliedGainPct:before>0?(after/before-1)*100:0};
  }
  function applyAction(state,action){ return applyActionProjected(state,action).state; }

  function progressionCandidates(state,mode,{formalEvidenceOnly=false}={}){
    const m=normalizeResourceMode(mode),out=[];
    for(const core of state.defs||[]){
      const from=coreLevel(state.levels,core); if(from>=30) continue;
      const immediate=evaluateAction(core,from,from+1,state); if(!immediate) continue;
      if(formalEvidenceOnly && immediate.formalEvidenceEligible===false) continue;
      const immediateScore=scoreRange(immediate,m);
      out.push({...immediate,resourceMode:m,candidateType:'NEXT_LEVEL',isCommitment:false,rankingBasis:'NEXT_LEVEL_MARGINAL',lookaheadTarget:null,lookaheadGainLowPct:null,lookaheadGainHighPct:null,lookaheadCost:null,actualResourceScoreLow:immediateScore.low,actualResourceScoreHigh:immediateScore.high,resourceScoreLow:immediateScore.low,resourceScoreHigh:immediateScore.high,resourceScoreMid:(immediateScore.low+immediateScore.high)/2});
    }
    out.sort((a,b)=>b.resourceScoreMid-a.resourceScoreMid||b.resourceScoreLow-a.resourceScoreLow||b.resourceScoreHigh-a.resourceScoreHigh||Number(b.highGainPct)-Number(a.highGainPct));
    return out;
  }

  // v0.16.17: a priority decision is not always a single immediately rewarding
  // level.  Source-backed Lv10/20/30 breakpoints can be non-convex investments:
  // the intermediate levels may have zero/weak gain while the endpoint unlocks
  // a real IED/BOSS/Final jump.  Such a breakpoint must be allowed to compete as
  // one FULL-COST commitment action.  Crucially, its payoff is never lent to the
  // intermediate levels: Lv21->30 is ranked by the complete Lv21->30 gain and the
  // complete Lv21->30 cost, and if selected it is displayed as "save/commit to
  // Lv30", not as evidence that Lv21->22 itself is efficient.
  function priorityInvestmentCandidates(state,mode,{formalEvidenceOnly=false}={}){
    const m=normalizeResourceMode(mode),out=[];
    for(const core of state.defs||[]){
      const from=coreLevel(state.levels,core); if(from>=30) continue;
      const immediate=evaluateAction(core,from,from+1,state);
      if(immediate && !(formalEvidenceOnly && immediate.formalEvidenceEligible===false)){
        const sc=scoreRange(immediate,m);
        out.push({...immediate,resourceMode:m,candidateType:'NEXT_LEVEL',isCommitment:false,rankingBasis:'NEXT_LEVEL_MARGINAL',resourceScoreLow:sc.low,resourceScoreHigh:sc.high,resourceScoreMid:(sc.low+sc.high)/2});
      }
      for(const to of milestoneTargets(from,core)){
        if(Number(to)<=from+1) continue;
        const a=evaluateAction(core,from,to,state); if(!a) continue;
        if(formalEvidenceOnly && a.formalEvidenceEligible===false) continue;
        const sc=scoreRange(a,m);
        if(!(Number(sc.high)>EPS)) continue;
        out.push({...a,resourceMode:m,candidateType:'MILESTONE_COMMITMENT',isCommitment:true,commitmentTarget:Number(to),requiresFullCost:true,rankingBasis:'MILESTONE_COMMITMENT_FULL_COST',resourceScoreLow:sc.low,resourceScoreHigh:sc.high,resourceScoreMid:(sc.low+sc.high)/2});
      }
    }
    out.sort((a,b)=>b.resourceScoreMid-a.resourceScoreMid||b.resourceScoreLow-a.resourceScoreLow||b.resourceScoreHigh-a.resourceScoreHigh||Number(b.highGainPct)-Number(a.highGainPct)||Number(a.isCommitment)-Number(b.isCommitment));
    out.forEach((a,i)=>a.priorityRank=i+1);
    return out;
  }

  function completionCandidate(state,mode){
    const m=normalizeResourceMode(mode),all=candidateActions(state,{includeNext:true,includeMilestone:false});
    if(!all.length) return null;
    for(const a of all){ const sc=scoreRange(a,m); a.resourceMode=m;a.resourceScoreLow=sc.low;a.resourceScoreHigh=sc.high;a.resourceScoreMid=(sc.low+sc.high)/2; }
    all.sort((a,b)=>{
      const ca=m==='small'?Number(a.cost?.small):Number(a.cost?.big),cb=m==='small'?Number(b.cost?.small):Number(b.cost?.big);
      return ca-cb || Number(b.highGainPct)-Number(a.highGainPct);
    });
    return all[0]||null;
  }
  function combineConfidence(list){
    const vals=[...new Set((list||[]).map(x=>String(x||'EXACT')))];
    if(vals.some(x=>x.includes('CONTEXT_MISMATCH'))) return 'CONTEXT_MISMATCH_RANGE';
    if(vals.some(x=>x==='BOUND_BRANCH')) return 'BOUND_BRANCH';
    if(vals.some(x=>x==='BOUND_CAP')) return 'BOUND_CAP';
    if(vals.some(x=>x.includes('TIME'))) return 'TIME_WINDOW_ESTIMATE';
    return vals.length===1?vals[0]:'MIXED';
  }
  function compressProgressionSteps(steps,mode){
    const m=normalizeResourceMode(mode),groups=[];
    for(const st of steps||[]){
      let g=groups[groups.length-1];
      // v0.16.21: only merge contiguous NEXT_LEVEL decisions. A milestone
      // commitment is an atomic "save the full package, then jump" decision and
      // must remain a separate user-facing checkpoint even when the same core was
      // selected immediately before/after it. Otherwise a mixed NEXT+COMMITMENT
      // block can be mislabeled as if the whole span should be saved for at once.
      const merge=Boolean(g && !g.isCommitment && !st.isCommitment && g.coreKey===st.coreKey && Number(g.targetLevel)===Number(st.fromLevel));
      if(!merge){
        g={index:groups.length+1,firstStepIndex:Number(st.index)||groups.length+1,lastStepIndex:Number(st.index)||groups.length+1,coreKey:st.coreKey,coreCode:st.coreCode,label:st.label,hexaType:st.hexaType,fromLevel:st.fromLevel,targetLevel:st.targetLevel,levels:0,cost:{big:0,small:0},factorMid:1,factorLow:1,factorHigh:1,rangeOverlap:false,completionOnly:true,confidenceList:[],rankingBasis:[],lookaheadTargets:[],alternatives:new Map(),zeroImmediateSteps:0,isCommitment:false,commitmentTarget:null,cumulativePlanGainPct:st.cumulativePlanGainPct};
        groups.push(g);
      }
      g.targetLevel=st.targetLevel; g.lastStepIndex=Number(st.index)||g.lastStepIndex; g.levels+=Math.max(1,Number(st.targetLevel)-Number(st.fromLevel));
      g.cost.big+=Number(st.cost?.big)||0; g.cost.small+=Number(st.cost?.small)||0;
      g.factorMid*=1+(Number(st.localAppliedGainPct)||0)/100;
      g.factorLow*=1+(Number(st.lowGainPct)||0)/100;
      g.factorHigh*=1+(Number(st.highGainPct)||0)/100;
      g.rangeOverlap=g.rangeOverlap||Boolean(st.rangeOverlap);
      g.completionOnly=g.completionOnly&&Boolean(st.completionOnly);
      g.confidenceList.push(st.confidence||'EXACT');
      if(st.rankingBasis) g.rankingBasis.push(st.rankingBasis);
      if(st.isCommitment){ g.isCommitment=true; g.commitmentTarget=Number(st.commitmentTarget||st.targetLevel)||null; }
      if(Number(st.lookaheadTarget)>0) g.lookaheadTargets.push(Number(st.lookaheadTarget));
      if(Math.abs(Number(st.localAppliedGainPct)||0)<=1e-8) g.zeroImmediateSteps++;
      for(const a of st.alternativeCandidates||[]){ const k=`${a.coreKey}:${a.fromLevel}:${a.targetLevel}`; if(!g.alternatives.has(k))g.alternatives.set(k,a); }
      g.cumulativePlanGainPct=st.cumulativePlanGainPct;
    }
    for(const g of groups){
      g.lowGainPct=(g.factorLow-1)*100; g.highGainPct=(g.factorHigh-1)*100; g.midGainPct=(g.factorMid-1)*100;
      const cost=m==='small'?g.cost.small:g.cost.big,mul=m==='small'?100:1;
      g.resourceScoreLow=cost>0?g.lowGainPct*mul/cost:null; g.resourceScoreHigh=cost>0?g.highGainPct*mul/cost:null; g.resourceScoreMid=cost>0?g.midGainPct*mul/cost:null;
      g.confidence=combineConfidence(g.confidenceList);
      g.milestoneTarget=g.lookaheadTargets.length?Math.max(...g.lookaheadTargets):null;
      g.milestoneDriven=g.rankingBasis.includes('MILESTONE_LOOKAHEAD') && [10,20,30].includes(Number(g.targetLevel));
      g.alternativeCandidates=[...g.alternatives.values()]; delete g.alternatives; delete g.confidenceList; delete g.factorMid; delete g.factorLow; delete g.factorHigh;
    }
    return groups;
  }
  function simulateCanonicalAllMax(opts={},cfg={}){
    // v0.16.20: canonical all-max must be defined by the final level vector,
    // not by repeatedly mutating bounded Min/Avg/Max summaries one level at a
    // time.  Otherwise the exact same all-Lv30 vector can differ from
    // rebuildProjectedStateFromLevels()/the two resource routes.  Rebuild the
    // terminal vector once from the original Battle baseline, then sum source-
    // backed costs independently.
    const initial=makeState(opts),initialTotal=stateTotalUnit(initial)||100,targetLevels={...initial.levels};
    let totalBig=0,totalSmall=0,stepCount=0,stopReason='';
    for(const core of initial.defs||[]){
      const from=coreLevel(initial.levels,core); targetLevels[core.coreKey]=30;
      if(from>=30) continue;
      const cost=eng()?.cumulativeCostToLevel?.(core.hexaType,from,30);
      if(!cost?.ready){stopReason=`NO_COST:${core.coreKey}:Lv${from}->30`;break;}
      totalBig+=Number(cost.big)||0; totalSmall+=Number(cost.small)||0; stepCount+=30-from;
    }
    const rebuilt=stopReason?null:rebuildProjectedStateFromLevels(opts,targetLevels);
    if(!rebuilt&&!stopReason)stopReason='REBUILD_FAILED';
    const complete=Boolean(rebuilt&&allCoresMax(rebuilt)),finalTotal=rebuilt?stateTotalUnit(rebuilt):initialTotal;
    return {complete,stopReason,stepCount,finalLevels:rebuilt?{...rebuilt.levels}:{...initial.levels},totalCost:{big:totalBig,small:totalSmall},gainPct:initialTotal>0?(finalTotal/initialTotal-1)*100:0,uncertainSteps:null,policy:{method:'CANONICAL_ALL_MAX_FINAL_VECTOR_V2',resourceOrderIndependent:true,pathIndependent:true,note:'All-Lv30 is rebuilt once from the original Battle baseline using the final level vector. The same terminal vector therefore matches both resource-route views and budget full-cost evaluation.'}};
  }

  function rebuildProjectedStateFromLevels(opts={},targetLevels={}){
    const st=makeState(opts);
    const defs=[...(st.defs||[])].sort((a,b)=>String(a.coreKey).localeCompare(String(b.coreKey)));
    for(const c of defs){
      const from=coreLevel(st.levels,c);
      const raw=Number(targetLevels?.[c.coreKey]);
      const to=Number.isFinite(raw)?Math.max(from,Math.min(30,Math.floor(raw))):from;
      if(to<=from) continue;
      const a=evaluateAction(c,from,to,st);
      if(!a) return null;
      applyActionProjected(st,a);
    }
    return st;
  }

  function simulatePriorityRoute(opts={},mode='big',cfg={}){
    const resourceMode=normalizeResourceMode(mode),initialState=makeState(opts),initialLevels={...initialState.levels},initialTotal=stateTotalUnit(initialState)||100;
    let state=initialState;
    const maxSteps=Math.max(1,Number(cfg.maxSteps)||180),steps=[];
    let initialRanking=[];
    let totalBig=0,totalSmall=0,uncertainSteps=0,overlapSteps=0,stopReason='';
    for(let i=0;i<maxSteps;i++){
      // v0.16.16: the current first step is NOT filtered or privileged by
      // evidence grade.  Every computable next-level action (FORMAL_EVIDENCE
      // and MODEL_ESTIMATE) enters the same marginal-efficiency ranking.
      // Evidence grade remains metadata for how strongly the result may be
      // claimed; it is not an input that can force the first core.
      const ranked=priorityInvestmentCandidates(state,resourceMode,{formalEvidenceOnly:false});
      if(i===0) initialRanking=ranked.map(x=>({...x,cost:{...(x.cost||{})}}));
      const action=ranked.find(x=>Number(x.resourceScoreHigh)>EPS)||null;
      if(!action){ stopReason='NO_POSITIVE_PRIORITY_INVESTMENT'; break; }
      const alternativeCandidates=ranked.filter(x=>x!==action&&rangesOverlap(action,x)).slice(0,5).map(x=>({coreKey:x.coreKey,label:x.label,fromLevel:x.fromLevel,targetLevel:x.targetLevel,resourceScoreLow:x.resourceScoreLow,resourceScoreHigh:x.resourceScoreHigh,rankingBasis:x.rankingBasis}));
      const rangeOverlap=alternativeCandidates.length>0; if(rangeOverlap) overlapSteps++;
      if(Math.abs(Number(action.highGainPct)-Number(action.lowGainPct))>1e-10 || String(action.confidence||'')!=='EXACT') uncertainSteps++;
      const before=stateTotalUnit(state),beforeLevel=Number(action.fromLevel);
      const nextLevels={...state.levels,[action.coreKey]:Number(action.targetLevel)};
      const rebuilt=rebuildProjectedStateFromLevels(opts,nextLevels);
      if(!rebuilt){ stopReason='REBUILD_FAILED'; break; }
      state=rebuilt;
      const after=stateTotalUnit(state);
      totalBig+=Number(action.cost?.big)||0; totalSmall+=Number(action.cost?.small)||0;
      const score=scoreRange(action,resourceMode),cumulativePlanGainPct=initialTotal>0?(after/initialTotal-1)*100:0;
      steps.push({...action,index:i+1,fromLevel:beforeLevel,targetLevel:action.targetLevel,completionOnly:false,rangeOverlap,alternativeCandidates,localAppliedGainPct:before>0?(after/before-1)*100:0,cumulativePlanGainPct,cumulativeBig:totalBig,cumulativeSmall:totalSmall,resourceScoreLow:score.low,resourceScoreHigh:score.high,resourceScoreMid:(score.low+score.high)/2,remainingLevels:remainingCoreLevels(state),levelsAfter:{...state.levels}});
    }
    const complete=allCoresMax(state);
    if(complete) stopReason='ALL_CORES_MAX';
    else if(!stopReason) stopReason=steps.length>=maxSteps?'MAX_STEPS_REACHED':'NO_POSITIVE_PRIORITY_INVESTMENT';
    const finalTotal=stateTotalUnit(state),displaySegments=compressProgressionSteps(steps,resourceMode);
    return {version:VERSION,resourceMode,job:state.job,isSequential:true,complete,stopReason,steps,displaySegments,initialRanking,upgradeStepCount:steps.length,displaySegmentCount:displaySegments.length,initialLevels,finalLevels:{...state.levels},totalCost:{big:totalBig,small:totalSmall},cumulativePlanGainPct:initialTotal>0?(finalTotal/initialTotal-1)*100:0,uncertainSteps,overlapSteps,completionOnlySteps:0,incompleteCores:(state.defs||[]).filter(c=>coreLevel(state.levels,c)<30).map(c=>({coreKey:c.coreKey,label:c.label,level:coreLevel(state.levels,c),remaining:30-coreLevel(state.levels,c)})),policy:{method:'INVESTMENT_PRIORITY_V5_COMMITMENT',currentStepFromLiveCalculation:true,futureStepsAreSimulation:true,noRetentionCurve:true,midCapInterpolation:false,rangeStepsUseMidStateForContinuation:true,milestoneLookaheadForRanking:false,marginalNextLevelOnly:false,fullCostMilestoneCommitments:true,firstStepEvidenceFilter:false,evidenceGradeAffectsRanking:false,appliesOneDecisionPerStep:true,displayCompressesContiguousInvestments:true,overlapRanksAreCandidateGroups:true,resourcesRankedSeparately:true,zeroGainBridgesNeverRankedIndividually:true,rebuildFromOriginalBattleEachStep:true,pathIndependentForSameLevelVector:true,note:'Every decision ranks real next levels plus source-backed milestone commitments. A milestone competes only as its full from->target package using full gain/full cost; its future payoff is never lent backward to intermediate zero-gain levels.'}};
  }


  // v0.16.20 diagnostic-only route audit.  This does not alter candidate scores
  // or the chosen route.  It reconstructs the state before every investment,
  // records whether the selected leader is supported by non-overlapping score
  // ranges or only by the midpoint ordering used for long-horizon planning, and
  // keeps the strongest competing options visible for switch-point review.
  function auditPriorityRoute(opts={},mode='big',cfg={}){
    const resourceMode=normalizeResourceMode(mode),route=(cfg.route&&Array.isArray(cfg.route.steps)?cfg.route:simulatePriorityRoute(opts,resourceMode,{maxSteps:Number(cfg.maxSteps)||180}));
    let state=makeState(opts),previousCoreKey=null;
    const audits=[];
    for(let i=0;i<(route.steps||[]).length;i++){
      const step=route.steps[i],ranked=priorityInvestmentCandidates(state,resourceMode,{formalEvidenceOnly:false});
      const isSegmentStart=i===0 || step.coreKey!==previousCoreKey;
      // v0.16.26: the monotonic optimizer expands a milestone commitment into
      // real one-level clicks.  Sensitivity must audit the decision that selected
      // the segment (for example Origin Lv21->30), not mislabel the first hidden
      // execution click (Lv21->22 = 0%) as the selected ROI candidate.
      let chosen=ranked.find(x=>x.coreKey===step.coreKey&&Number(x.fromLevel)===Number(step.fromLevel)&&Number(x.targetLevel)===Number(step.targetLevel)&&Boolean(x.isCommitment)===Boolean(step.isCommitment))||null;
      let sensitivityUsesCommitment=false,commitmentTargetLevel=null;
      if(isSegmentStart&&step.optimizerAnchorKey){
        const token=String(step.optimizerAnchorKey).split('|').find(x=>x.startsWith(String(step.coreKey)+':'))||'';
        const anchorTarget=Number(token.slice(token.lastIndexOf(':')+1));
        if(Number.isFinite(anchorTarget)&&anchorTarget>Number(step.targetLevel)){
          const commitment=ranked.find(x=>x.coreKey===step.coreKey&&Number(x.fromLevel)===Number(step.fromLevel)&&Number(x.targetLevel)===anchorTarget&&Boolean(x.isCommitment));
          if(commitment){chosen=commitment;sensitivityUsesCommitment=true;commitmentTargetLevel=anchorTarget;}
        }
      }
      chosen=chosen||ranked[0]||null;
      if(!chosen) break;
      const others=ranked.filter(x=>x!==chosen),maxOtherHigh=others.length?Math.max(...others.map(x=>Number(x.resourceScoreHigh)).filter(Number.isFinite)):-Infinity;
      const overlaps=others.filter(x=>rangesOverlap(chosen,x));
      // `strongestOther` is the runner-up by the same midpoint ordering used by
      // the route. It is not necessarily the candidate whose interval prevents a
      // formal separation. Keep both so the UI never says "these two overlap"
      // when the actual overlap comes from a different third candidate.
      const strongestOther=others[0]||null;
      const overlapBlocker=overlaps[0]||null;
      const maxHighOther=others.slice().sort((a,b)=>Number(b.resourceScoreHigh)-Number(a.resourceScoreHigh))[0]||null;
      const previousCoreCandidate=previousCoreKey?others.find(x=>x.coreKey===previousCoreKey)||null:null;
      const supportedClear=Number.isFinite(Number(chosen.resourceScoreLow)) && Number(chosen.resourceScoreLow)>maxOtherHigh+EPS;
      const status=supportedClear?'SUPPORTED_CLEAR':'RANGE_OVERLAP_MIDPOINT';
      audits.push({
        stepIndex:Number(step.index)||i+1,isSegmentStart,segmentSwitchFrom:previousCoreKey||null,status,supportedClear,
        selectedDecisionKind:sensitivityUsesCommitment?'MILESTONE_COMMITMENT':'NEXT_LEVEL',sensitivityUsesCommitment,rawExecutionTargetLevel:Number(step.targetLevel),commitmentTargetLevel,
        chosen:{coreKey:chosen.coreKey,label:chosen.label,fromLevel:chosen.fromLevel,targetLevel:chosen.targetLevel,isCommitment:Boolean(chosen.isCommitment),rankingBasis:chosen.rankingBasis||null,evidenceClass:chosen.evidenceClass||'FORMAL_EVIDENCE',resourceScoreLow:Number(chosen.resourceScoreLow),resourceScoreMid:Number(chosen.resourceScoreMid),resourceScoreHigh:Number(chosen.resourceScoreHigh),lowGainPct:Number(chosen.lowGainPct),highGainPct:Number(chosen.highGainPct),cost:{...(chosen.cost||{})}},
        strongestOther:strongestOther?{coreKey:strongestOther.coreKey,label:strongestOther.label,fromLevel:strongestOther.fromLevel,targetLevel:strongestOther.targetLevel,isCommitment:Boolean(strongestOther.isCommitment),evidenceClass:strongestOther.evidenceClass||'FORMAL_EVIDENCE',resourceScoreLow:Number(strongestOther.resourceScoreLow),resourceScoreMid:Number(strongestOther.resourceScoreMid),resourceScoreHigh:Number(strongestOther.resourceScoreHigh)}:null,
        overlapBlocker:overlapBlocker?{coreKey:overlapBlocker.coreKey,label:overlapBlocker.label,fromLevel:overlapBlocker.fromLevel,targetLevel:overlapBlocker.targetLevel,isCommitment:Boolean(overlapBlocker.isCommitment),evidenceClass:overlapBlocker.evidenceClass||'FORMAL_EVIDENCE',resourceScoreLow:Number(overlapBlocker.resourceScoreLow),resourceScoreMid:Number(overlapBlocker.resourceScoreMid),resourceScoreHigh:Number(overlapBlocker.resourceScoreHigh)}:null,
        maxHighOther:maxHighOther?{coreKey:maxHighOther.coreKey,label:maxHighOther.label,fromLevel:maxHighOther.fromLevel,targetLevel:maxHighOther.targetLevel,isCommitment:Boolean(maxHighOther.isCommitment),evidenceClass:maxHighOther.evidenceClass||'FORMAL_EVIDENCE',resourceScoreLow:Number(maxHighOther.resourceScoreLow),resourceScoreMid:Number(maxHighOther.resourceScoreMid),resourceScoreHigh:Number(maxHighOther.resourceScoreHigh)}:null,
        previousCoreCandidate:previousCoreCandidate?{coreKey:previousCoreCandidate.coreKey,label:previousCoreCandidate.label,fromLevel:previousCoreCandidate.fromLevel,targetLevel:previousCoreCandidate.targetLevel,isCommitment:Boolean(previousCoreCandidate.isCommitment),evidenceClass:previousCoreCandidate.evidenceClass||'FORMAL_EVIDENCE',resourceScoreLow:Number(previousCoreCandidate.resourceScoreLow),resourceScoreMid:Number(previousCoreCandidate.resourceScoreMid),resourceScoreHigh:Number(previousCoreCandidate.resourceScoreHigh)}:null,
        overlapCandidates:overlaps.slice(0,6).map(x=>({coreKey:x.coreKey,label:x.label,fromLevel:x.fromLevel,targetLevel:x.targetLevel,isCommitment:Boolean(x.isCommitment),evidenceClass:x.evidenceClass||'FORMAL_EVIDENCE',resourceScoreLow:Number(x.resourceScoreLow),resourceScoreMid:Number(x.resourceScoreMid),resourceScoreHigh:Number(x.resourceScoreHigh)})),
        midpointMargin:strongestOther?Number(chosen.resourceScoreMid)-Number(strongestOther.resourceScoreMid):null,
        levelsBefore:{...state.levels}
      });
      // Audit representation may be a full commitment, but execution remains
      // the actual raw one-level checkpoint so all following states stay aligned
      // with the 131 in-game upgrades.
      const nextLevels={...state.levels,[step.coreKey]:Number(step.targetLevel)};
      const rebuilt=rebuildProjectedStateFromLevels(opts,nextLevels); if(!rebuilt) break; state=rebuilt;
      previousCoreKey=step.coreKey;
    }
    const byStep=new Map(audits.map(x=>[Number(x.stepIndex),x]));
    const segmentAudits=(route.displaySegments||[]).map(seg=>({segmentIndex:Number(seg.index),firstStepIndex:Number(seg.firstStepIndex),lastStepIndex:Number(seg.lastStepIndex),audit:byStep.get(Number(seg.firstStepIndex))||null}));
    const switchAudits=audits.filter(x=>x.isSegmentStart);
    const checkpointAudits=segmentAudits.map(x=>x.audit).filter(Boolean);
    return {version:VERSION,resourceMode,route,audits,switchAudits,segmentAudits,checkpointAudits,summary:{
      checkpointCount:checkpointAudits.length,clearCheckpoints:checkpointAudits.filter(x=>x.supportedClear).length,sensitiveCheckpoints:checkpointAudits.filter(x=>!x.supportedClear).length,modelLedCheckpoints:checkpointAudits.filter(x=>x.chosen?.evidenceClass==='MODEL_ESTIMATE').length,
      coreSwitchCount:switchAudits.length,clearSwitches:switchAudits.filter(x=>x.supportedClear).length,sensitiveSwitches:switchAudits.filter(x=>!x.supportedClear).length,modelLedSwitches:switchAudits.filter(x=>x.chosen?.evidenceClass==='MODEL_ESTIMATE').length
    },policy:{method:'ROUTE_SWITCH_SENSITIVITY_AUDIT_V3_COMMITMENT_AWARE',diagnosticOnly:true,rankingUnchanged:true,clearRule:'CHOSEN_LOW_GT_EVERY_OTHER_HIGH',sensitiveRule:'OTHERWISE_MIDPOINT_ROUTE_WITH_ANY_OVERLAP_BLOCKER',checkpointSummaryMatchesDisplayedSegments:true,budgetOptimizerNotUsedToChangeRoute:true}};
  }

  function simulateToMax(opts={},mode='big',cfg={}){
    const resourceMode=normalizeResourceMode(mode),state=makeState(opts),initialLevels={...state.levels},initialTotal=stateTotalUnit(state)||100;
    const maxSegments=Math.max(1,Number(cfg.maxSegments)||240),steps=[];
    let totalBig=0,totalSmall=0,uncertainSteps=0,overlapSteps=0,completionOnlySteps=0,stopReason='';
    for(let i=0;i<maxSegments && !allCoresMax(state);i++){
      // v0.16.16: do not filter the first step by evidence grade.  The route
      // answers the neutral question "which computable NEXT level has the
      // highest marginal resource efficiency from the current state?".
      // FORMAL_EVIDENCE / MODEL_ESTIMATE only changes the claim label, not rank.
      const ranked=priorityInvestmentCandidates(state,resourceMode,{formalEvidenceOnly:false});
      let action=ranked[0]||null,completionOnly=false;
      if(action && !(Number(action.resourceScoreHigh)>EPS)) action=null;
      if(!action){ action=completionCandidate(state,resourceMode); completionOnly=Boolean(action); }
      if(!action){ stopReason='NO_EVALUABLE_ACTION'; break; }
      const alternativeCandidates=completionOnly?[]:ranked.slice(1).filter(x=>rangesOverlap(action,x)).slice(0,5).map(x=>({coreKey:x.coreKey,label:x.label,fromLevel:x.fromLevel,targetLevel:x.targetLevel,resourceScoreLow:x.resourceScoreLow,resourceScoreHigh:x.resourceScoreHigh,rankingBasis:x.rankingBasis,lookaheadTarget:x.lookaheadTarget||null}));
      const rangeOverlap=alternativeCandidates.length>0;
      if(rangeOverlap) overlapSteps++;
      if(Math.abs(Number(action.highGainPct)-Number(action.lowGainPct))>1e-10 || String(action.confidence||'')!=='EXACT') uncertainSteps++;
      if(completionOnly) completionOnlySteps++;
      const before=stateTotalUnit(state),beforeLevel=Number(state.levels[action.coreKey]||action.fromLevel);
      const applied=applyActionProjected(state,action),after=stateTotalUnit(state);
      totalBig+=Number(action.cost?.big)||0; totalSmall+=Number(action.cost?.small)||0;
      const cumulativePlanGainPct=initialTotal>0?(after/initialTotal-1)*100:0;
      const score=completionOnly?scoreRange(action,resourceMode):{low:Number(action.resourceScoreLow),high:Number(action.resourceScoreHigh)};
      steps.push({...action,index:i+1,fromLevel:beforeLevel,targetLevel:action.targetLevel,completionOnly,rangeOverlap,alternativeCandidates,localAppliedGainPct:before>0?(after/before-1)*100:applied.appliedGainPct,cumulativePlanGainPct,cumulativeBig:totalBig,cumulativeSmall:totalSmall,resourceScoreLow:score.low,resourceScoreHigh:score.high,resourceScoreMid:(score.low+score.high)/2,remainingLevels:remainingCoreLevels(state),levelsAfter:{...state.levels}});
    }
    const complete=allCoresMax(state);
    if(!complete && !stopReason) stopReason=steps.length>=maxSegments?'MAX_SEGMENTS_REACHED':'INCOMPLETE';
    const finalTotal=stateTotalUnit(state);
    const incompleteCores=(state.defs||[]).filter(c=>coreLevel(state.levels,c)<30).map(c=>({coreKey:c.coreKey,label:c.label,level:coreLevel(state.levels,c),remaining:30-coreLevel(state.levels,c)}));
    const displaySegments=compressProgressionSteps(steps,resourceMode),canonicalAllMax=simulateCanonicalAllMax(opts,cfg.canonical||{});
    return {version:VERSION,resourceMode,job:state.job,isSequential:true,complete,stopReason,steps,displaySegments,upgradeStepCount:steps.length,displaySegmentCount:displaySegments.length,initialLevels,finalLevels:{...state.levels},totalCost:{big:totalBig,small:totalSmall},cumulativePlanGainPct:initialTotal>0?(finalTotal/initialTotal-1)*100:0,canonicalAllMax,uncertainSteps,overlapSteps,completionOnlySteps,incompleteCores,policy:{method:'INVESTMENT_PRIORITY_V5_COMMITMENT',currentStepFromLiveCalculation:true,futureStepsAreSimulation:true,noRetentionCurve:true,midCapInterpolation:false,rangeStepsUseMidStateForContinuation:true,milestoneLookaheadForRanking:false,firstStepEvidenceFilter:false,evidenceGradeAffectsRanking:false,appliesOneDecisionPerStep:true,marginalNextLevelOnly:false,fullCostMilestoneCommitments:true,zeroGainBridgesNeverRankedIndividually:true,displayCompressesContiguousInvestments:true,overlapRanksAreCandidateGroups:true,resourcesRankedSeparately:true,canonicalAllMaxSharedAcrossModes:true}};
  }
  function levelsKey(state,defs=null){
    const ds=defs||state.defs||[];
    return ds.map(c=>`${c.coreKey}:${coreLevel(state.levels,c)}`).join('|');
  }
  function budgetCostOf(cost,mode){ return normalizeResourceMode(mode)==='small'?Number(cost?.small)||0:Number(cost?.big)||0; }
  function remainingBudgetCost(state,mode){
    const m=normalizeResourceMode(mode); let n=0;
    for(const c of state.defs||[]){ const lv=coreLevel(state.levels,c); if(lv>=30)continue; const x=eng()?.cumulativeCostToLevel?.(c.hexaType,lv,30); if(x?.ready)n+=m==='small'?Number(x.small)||0:Number(x.big)||0; }
    return n;
  }
  function budgetSearchTargets(core,from,state,mode,budgetLeft){
    const out=[from],m=normalizeResourceMode(mode),limit=Math.max(0,Number(budgetLeft)||0);
    for(let to=from+1;to<=30;to++){
      const c=actionCost(core,from,to); if(!c?.ready)continue;
      const rc=m==='small'?Number(c.small):Number(c.big);
      if(Number.isFinite(rc)&&rc<=limit+1e-9)out.push(to);
    }
    return out;
  }
  function pruneBudgetNodes(nodes,budget,maxStates){
    if(nodes.length<=maxStates)return {nodes,pruned:0};
    // Keep a mixture of highest-current-damage states and strong states across
    // the whole spend range.  This avoids a pure greedy beam that would discard
    // a lower-current-gain bridge to a later milestone simply because it costs more now.
    const uniq=new Map();
    for(const n of nodes){ const k=n.key; const old=uniq.get(k); if(!old||n.totalUnit>old.totalUnit+EPS)uniq.set(k,n); }
    const all=[...uniq.values()];
    if(all.length<=maxStates)return {nodes:all,pruned:nodes.length-all.length};
    all.sort((a,b)=>b.totalUnit-a.totalUnit || a.resourceSpent-b.resourceSpent);
    const keep=new Map();
    const add=n=>{ if(n&&!keep.has(n.key))keep.set(n.key,n); };
    const globalN=Math.max(200,Math.floor(maxStates*0.55));
    for(let i=0;i<Math.min(globalN,all.length);i++)add(all[i]);
    const bucketCount=Math.max(24,Math.min(120,Math.floor(Math.sqrt(maxStates)*2)));
    const perBucket=Math.max(3,Math.ceil((maxStates-keep.size)/bucketCount)+1);
    const buckets=Array.from({length:bucketCount},()=>[]);
    const denom=Math.max(1,Number(budget)||1);
    for(const n of all){ const bi=Math.max(0,Math.min(bucketCount-1,Math.floor((n.resourceSpent/denom)*bucketCount))); buckets[bi].push(n); }
    for(const b of buckets){ b.sort((a,c)=>b.totalUnit-c.totalUnit || a.resourceSpent-c.resourceSpent); for(let i=0;i<Math.min(perBucket,b.length);i++)add(b[i]); }
    if(keep.size<maxStates){ for(const n of all){add(n);if(keep.size>=maxStates)break;} }
    return {nodes:[...keep.values()].slice(0,maxStates),pruned:all.length-Math.min(all.length,maxStates)};
  }
  function optimizeBudget(opts={},mode='big',budget=0,cfg={}){
    const m=normalizeResourceMode(mode),initial=makeState(opts),defs=[...(initial.defs||[])].sort((a,b)=>String(a.coreKey).localeCompare(String(b.coreKey)));
    const requested=Math.max(0,Math.floor(Number(budget)||0)),fullCost=remainingBudgetCost(initial,m),limit=Math.min(requested,fullCost),initialTotal=stateTotalUnit(initial)||100;
    if(limit<=0)return {version:VERSION,resourceMode:m,budget:requested,effectiveBudget:limit,fullCost,ready:true,exhaustive:true,searchLimited:false,exploredStates:1,gainPct:0,costUsed:0,unusedBudget:requested,targetLevels:{...initial.levels},allocations:[],policy:{method:'BUDGET_DP_REFINED_V1',claim:'EXACT_ZERO_BUDGET'}};
    if(limit>=fullCost){
      const full=simulateCanonicalAllMax(opts,cfg.canonical||{}),alloc=[];
      for(const c of defs){ const from=coreLevel(initial.levels,c); if(from<30){ const co=actionCost(c,from,30); alloc.push({coreKey:c.coreKey,label:c.label,fromLevel:from,targetLevel:30,levels:30-from,cost:co}); } }
      return {version:VERSION,resourceMode:m,budget:requested,effectiveBudget:limit,fullCost,ready:Boolean(full.complete),exhaustive:true,searchLimited:false,exploredStates:1,gainPct:Number(full.gainPct)||0,costUsed:fullCost,unusedBudget:Math.max(0,requested-fullCost),targetLevels:{...full.finalLevels},allocations:alloc,canonicalAllMax:full,policy:{method:'BUDGET_ALL_MAX_EXACT_V1',claim:'EXACT_ALL_MAX'}};
    }
    // Build one option table per core from the verified current state.  This is
    // intentionally cheap enough for the browser: at most ~131 direct target
    // evaluations for Sia instead of exploring every upgrade ordering.
    const optionSets=[]; let explored=0;
    for(const core of defs){
      const from=coreLevel(initial.levels,core),optsForCore=[{targetLevel:from,cost:0,seedScore:0,seedGainPct:0,action:null}];
      for(let to=from+1;to<=30;to++){
        const action=evaluateAction(core,from,to,initial); explored++; if(!action)continue;
        const rc=budgetCostOf(action.cost,m); if(!(rc>0)||rc>limit)continue;
        const mid=Math.max(0,Number(action.midGainPct)||0),seedScore=Math.log1p(mid/100);
        optsForCore.push({targetLevel:to,cost:rc,seedScore,seedGainPct:mid,action});
      }
      optionSets.push({core,from,options:optsForCore});
    }
    // Multiple-choice knapsack seed: one final target level is chosen for every
    // core under the requested resource budget.  The seed score uses each core's
    // standalone projected gain; the selected vector is then rebuilt with the
    // full state engine and locally refined below, so the displayed gain never
    // comes from this additive seed approximation.
    let dp=new Array(limit+1).fill(null); dp[0]={score:0,targets:{...initial.levels}};
    for(const set of optionSets){
      const next=new Array(limit+1).fill(null);
      for(let spent=0;spent<=limit;spent++){
        const base=dp[spent]; if(!base)continue;
        for(const op of set.options){ const ns=spent+op.cost; if(ns>limit)continue; const score=base.score+op.seedScore,old=next[ns]; if(!old||score>old.score+1e-14)next[ns]={score,targets:{...base.targets,[set.core.coreKey]:op.targetLevel}}; }
      }
      dp=next;
    }
    let seed=null,seedSpent=0;
    for(let spent=0;spent<=limit;spent++){ const x=dp[spent]; if(x&&(!seed||x.score>seed.score+1e-14||(Math.abs(x.score-seed.score)<=1e-14&&spent>seedSpent))){seed=x;seedSpent=spent;} }
    function rebuild(targetLevels){
      const st=makeState(opts); let spent=0; const alloc=[];
      for(const c of defs){
        const from=coreLevel(st.levels,c),to=Math.max(from,Math.min(30,Number(targetLevels?.[c.coreKey]??from))); if(to<=from)continue;
        const a=evaluateAction(c,from,to,st); explored++; if(!a)return null;
        const rc=budgetCostOf(a.cost,m); spent+=rc; if(spent>limit+1e-9)return null;
        applyActionProjected(st,a); alloc.push({coreKey:c.coreKey,label:c.label,fromLevel:from,targetLevel:to,levels:to-from,cost:a.cost,lowGainPct:a.lowGainPct,highGainPct:a.highGainPct,confidence:a.confidence});
      }
      return {state:st,resourceSpent:spent,totalUnit:stateTotalUnit(st),allocations:alloc};
    }
    let best=rebuild(seed?.targets||initial.levels)||{state:initial,resourceSpent:0,totalUnit:initialTotal,allocations:[]};
    // Coordinate refinement uses the complete projected state for every trial.
    // It repairs interaction effects (cap, panel passive, Origin milestones,
    // Savior timing) that cannot be represented by the cheap DP seed score.
    const maxPasses=Math.max(1,Math.min(4,Number(cfg.refinePasses)||2));
    for(let pass=0;pass<maxPasses;pass++){
      let changed=false;
      for(const c of defs){
        const current=coreLevel(best.state.levels,c),fromInitial=coreLevel(initial.levels,c),baseLevels={...best.state.levels}; let localBest=best;
        for(let lv=fromInitial;lv<=30;lv++){
          if(lv===current)continue; const cand=rebuild({...baseLevels,[c.coreKey]:lv}); if(!cand)continue;
          if(cand.totalUnit>localBest.totalUnit+1e-10 || (Math.abs(cand.totalUnit-localBest.totalUnit)<=1e-10&&cand.resourceSpent>localBest.resourceSpent))localBest=cand;
        }
        if(localBest!==best){best=localBest;changed=true;}
      }
      if(!changed)break;
    }
    const gainPct=initialTotal>0?(best.totalUnit/initialTotal-1)*100:0;
    return {version:VERSION,resourceMode:m,budget:requested,effectiveBudget:limit,fullCost,ready:true,exhaustive:false,searchLimited:true,exploredStates:explored,gainPct,costUsed:best.resourceSpent,unusedBudget:Math.max(0,requested-best.resourceSpent),targetLevels:{...best.state.levels},allocations:best.allocations,finalTotalUnit:best.totalUnit,seedCost:seedSpent,policy:{method:'BUDGET_DP_REFINED_V1',claim:'BEST_FOUND_NOT_EXHAUSTIVE',standaloneSeed:true,coordinateRefinement:true,note:'The browser first solves a multiple-choice budget DP using standalone projected gains, then rebuilds the chosen level vector with the full verified state engine and performs coordinate refinement. The displayed damage is from the rebuilt state, not the additive seed. This is a strong best-found allocation, not a mathematical proof over every possible level vector.'}};
  }


  function dualCostOf(action){
    return {big:Math.max(0,Number(action?.cost?.big)||0),small:Math.max(0,Number(action?.cost?.small)||0)};
  }
  function withinDualBudget(cost,bigBudget,smallBudget){
    const c=cost||{};
    return Number(c.big||0)<=Number(bigBudget||0)+1e-9 && Number(c.small||0)<=Number(smallBudget||0)+1e-9;
  }
  function targetVectorKey(targets,defs){
    return (defs||[]).map(c=>{const v=Number(targets?.[c.coreKey]);return `${c.coreKey}:${Number.isInteger(v)&&v>=1&&v<=30?v:'?'}`;}).join('|');
  }
  function paretoPruneDualSeed(nodes,maxStates=12000){
    if(!nodes.length) return {nodes:[],pruned:0,limited:false};
    const sameCost=new Map();
    for(const n of nodes){
      const k=`${n.big}|${n.small}`;
      const old=sameCost.get(k);
      if(!old || Number(n.score)>Number(old.score)+EPS) sameCost.set(k,n);
    }
    const all=[...sameCost.values()].sort((a,b)=>a.big-b.big||a.small-b.small||b.score-a.score);
    const smallVals=[...new Set(all.map(n=>n.small))].sort((a,b)=>a-b);
    const pos=new Map(smallVals.map((v,i)=>[v,i+1]));
    const bit=new Float64Array(smallVals.length+2); bit.fill(-Infinity);
    function query(i){ let best=-Infinity; for(let x=i;x>0;x-=x&-x) if(bit[x]>best)best=bit[x]; return best; }
    function update(i,v){ for(let x=i;x<bit.length;x+=x&-x) if(v>bit[x])bit[x]=v; }
    const kept=[];
    for(const n of all){
      const i=pos.get(n.small),best=query(i);
      if(best>=Number(n.score)-1e-13) continue;
      kept.push(n); update(i,Number(n.score));
    }
    if(kept.length<=maxStates) return {nodes:kept,pruned:nodes.length-kept.length,limited:false};
    // Safety beam only if a very unusual future job produces a huge frontier.
    // Keep the highest seed scores plus coverage across the two-resource plane.
    const ranked=[...kept].sort((a,b)=>b.score-a.score||a.big-b.big||a.small-b.small);
    const out=new Map(),add=n=>{if(n)out.set(targetVectorKey(n.targets,n.defs||[]),n);};
    const topN=Math.max(1000,Math.floor(maxStates*0.60));
    for(let i=0;i<Math.min(topN,ranked.length);i++) add(ranked[i]);
    const buckets=64,per=Math.max(2,Math.ceil((maxStates-out.size)/buckets));
    const maxB=Math.max(...kept.map(n=>n.big),1),maxS=Math.max(...kept.map(n=>n.small),1);
    const grid=Array.from({length:buckets},()=>[]);
    for(const n of kept){
      const bi=Math.min(7,Math.floor(n.big/maxB*8)),si=Math.min(7,Math.floor(n.small/maxS*8));
      grid[bi*8+si].push(n);
    }
    for(const g of grid){g.sort((a,b)=>b.score-a.score);for(let i=0;i<Math.min(per,g.length);i++)add(g[i]);}
    for(const n of ranked){if(out.size>=maxStates)break;add(n);}
    return {nodes:[...out.values()].slice(0,maxStates),pruned:nodes.length-Math.min(maxStates,kept.length),limited:true};
  }
  function buildDualBudgetIndex(opts={},actions=[],cfg={}){
    const initial=makeState(opts),defs=[...(initial.defs||[])].sort((a,b)=>String(a.coreKey).localeCompare(String(b.coreKey))),excludeCoreKey=String(cfg.excludeCoreKey||'');
    const budgets=(actions||[]).map(a=>dualCostOf(a));
    // v0.16.22: route-budget audit may need a frontier that spans cumulative
    // costs far beyond any single candidate action.  Explicit caps let callers
    // build one shared dual-resource frontier up to the complete route cost,
    // without inventing an exchange rate between the two resources.
    const cfgMaxBig=Number.isFinite(Number(cfg.maxBig))?Math.max(0,Number(cfg.maxBig)):0;
    const cfgMaxSmall=Number.isFinite(Number(cfg.maxSmall))?Math.max(0,Number(cfg.maxSmall)):0;
    const maxBig=Math.max(cfgMaxBig,0,...budgets.map(x=>x.big)),maxSmall=Math.max(cfgMaxSmall,0,...budgets.map(x=>x.small));
    const optionSets=[]; let explored=0;
    for(const core of defs){
      const from=coreLevel(initial.levels,core),options=[{targetLevel:from,big:0,small:0,score:0,action:null}];
      // Opportunity cost for a candidate must exclude further investment in that
      // same core before Pareto pruning.  Excluding it only after pruning can erase
      // valid same-cost alternatives that lost to the candidate core in the seed frontier.
      if(core.coreKey===excludeCoreKey){ optionSets.push({core,from,options}); continue; }
      for(let to=from+1;to<=30;to++){
        const cost=actionCost(core,from,to); if(!cost?.ready)continue;
        if(Number(cost.big)>maxBig+1e-9 || Number(cost.small)>maxSmall+1e-9)continue;
        const a=evaluateAction(core,from,to,initial); explored++; if(!a)continue;
        if(cfg.formalEvidenceOnly===true && a.formalEvidenceEligible===false) continue;
        const mid=Math.max(0,Number(a.midGainPct)||0),score=Math.log1p(mid/100);
        options.push({targetLevel:to,big:Number(cost.big)||0,small:Number(cost.small)||0,score,action:a});
      }
      optionSets.push({core,from,options});
    }
    let frontier=[{big:0,small:0,score:0,targets:{...initial.levels},defs}];
    let pruned=0,limited=false;
    const maxStates=Math.max(1500,Math.min(30000,Number(cfg.maxStates)||12000));
    for(const set of optionSets){
      const next=[];
      for(const base of frontier){
        for(const op of set.options){
          const big=base.big+op.big,small=base.small+op.small;
          if(big>maxBig+1e-9||small>maxSmall+1e-9)continue;
          next.push({big,small,score:base.score+op.score,targets:{...base.targets,[set.core.coreKey]:op.targetLevel},defs});
        }
      }
      const pp=paretoPruneDualSeed(next,maxStates); frontier=pp.nodes;pruned+=pp.pruned;limited=limited||pp.limited;
    }
    return {version:VERSION,opts,initial,defs,frontier,optionSets,maxBig,maxSmall,explored,pruned,limited,rebuildCache:new Map()};
  }
  function rebuildDualTargets(index,targets){
    const key=targetVectorKey(targets,index.defs),cached=index.rebuildCache.get(key); if(cached)return cached;
    const st=makeState(index.opts),initialTotal=stateTotalUnit(st)||100,allocations=[]; let big=0,small=0;
    // The displayed continuation state still uses the midpoint of formula-supported
    // Min/Avg/Max bounds, but formal opportunity conclusions never use that midpoint
    // as a hidden game parameter.  We propagate the per-action lower/upper factors
    // alongside it so the final comparison can be made only from supported ranges.
    let lowFactor=1,highFactor=1;
    for(const c of index.defs){
      const from=coreLevel(st.levels,c),to=Math.max(from,Math.min(30,Number(targets?.[c.coreKey]??from))); if(to<=from)continue;
      const a=evaluateAction(c,from,to,st); if(!a){index.rebuildCache.set(key,null);return null;}
      big+=Number(a.cost?.big)||0;small+=Number(a.cost?.small)||0;
      const lo=Math.min(Number(a.lowGainPct)||0,Number(a.highGainPct)||0),hi=Math.max(Number(a.lowGainPct)||0,Number(a.highGainPct)||0);
      lowFactor*=1+lo/100; highFactor*=1+hi/100;
      applyActionProjected(st,a);allocations.push({coreKey:c.coreKey,label:c.label,fromLevel:from,targetLevel:to,levels:to-from,cost:a.cost,lowGainPct:a.lowGainPct,highGainPct:a.highGainPct,confidence:a.confidence});
    }
    const total=stateTotalUnit(st),gainPct=initialTotal>0?(total/initialTotal-1)*100:0;
    const lowGainPct=(lowFactor-1)*100,highGainPct=(highFactor-1)*100;
    const out={key,targetLevels:{...st.levels},state:st,totalUnit:total,gainPct,lowGainPct:Math.min(lowGainPct,highGainPct),highGainPct:Math.max(lowGainPct,highGainPct),big,small,allocations};index.rebuildCache.set(key,out);return out;
  }
  function bestDualAllocation(index,bigBudget,smallBudget,cfg={}){
    const lockCoreKey=String(cfg.lockCoreKey||''),lockMaxLevel=Number(cfg.lockMaxLevel);
    const fit=index.frontier.filter(n=>n.big<=Number(bigBudget)+1e-9&&n.small<=Number(smallBudget)+1e-9&&(!lockCoreKey||Number(n.targets?.[lockCoreKey])<=lockMaxLevel));
    if(!fit.length)return {ready:true,gainPct:0,lowGainPct:0,highGainPct:0,evaluatedBestLowPct:0,evaluatedBestHighPct:0,big:0,small:0,targetLevels:{...index.initial.levels},allocations:[],evaluated:0};
    fit.sort((a,b)=>b.score-a.score||b.big-a.big||b.small-a.small);
    const take=Math.max(8,Math.min(60,Number(cfg.topK)||24)),selected=[];
    const push=n=>{if(n&&!selected.some(x=>targetVectorKey(x.targets,index.defs)===targetVectorKey(n.targets,index.defs)))selected.push(n);};
    for(let i=0;i<Math.min(take,fit.length);i++)push(fit[i]);
    // Keep a few high-spend variants; this is search coverage only, not a game parameter.
    [...fit].sort((a,b)=>(b.big/Math.max(1,bigBudget)+b.small/Math.max(1,smallBudget))-(a.big/Math.max(1,bigBudget)+a.small/Math.max(1,smallBudget))).slice(0,8).forEach(push);
    let best=null,bestLow=null,bestHigh=null,evaluated=0;
    for(const n of selected){
      const r=rebuildDualTargets(index,n.targets);evaluated++;if(!r)continue;if(r.big>bigBudget+1e-9||r.small>smallBudget+1e-9)continue;
      if(!best||r.gainPct>best.gainPct+1e-10||(Math.abs(r.gainPct-best.gainPct)<=1e-10&&(r.big+r.small)>best.big+best.small))best=r;
      if(!bestLow||Number(r.lowGainPct)>Number(bestLow.lowGainPct)+1e-10)bestLow=r;
      if(!bestHigh||Number(r.highGainPct)>Number(bestHigh.highGainPct)+1e-10)bestHigh=r;
    }
    if(!best)best={gainPct:0,lowGainPct:0,highGainPct:0,big:0,small:0,targetLevels:{...index.initial.levels},allocations:[]};
    const evaluatedBestLowPct=Math.max(0,Number(bestLow?.lowGainPct)||0),evaluatedBestHighPct=Math.max(evaluatedBestLowPct,Number(bestHigh?.highGainPct)||0);
    return {ready:true,...best,evaluatedBestLowPct,evaluatedBestHighPct,bestLowAllocation:bestLow||best,bestHighAllocation:bestHigh||best,evaluated,searchLimited:index.limited,frontierSize:index.frontier.length};
  }
  // v0.16.23: shared frontier, but only the selected route resource is a
  // budget constraint.  The other resource is intentionally unconstrained for
  // the audit because the two route modes represent different player bottlenecks:
  // BIG = time-gated Grand Sol Erda is scarce while fragments may be purchased;
  // SMALL = fragments are the scarce budget while Grand Sol Erda spend is shown
  // for planning but is not used to disqualify a configuration.
  function bestResourceAllocation(index,mode,resourceBudget,cfg={}){
    const m=normalizeResourceMode(mode),budget=Math.max(0,Number(resourceBudget)||0);
    const lockCoreKey=String(cfg.lockCoreKey||''),lockMaxLevel=Number(cfg.lockMaxLevel);
    const resourceOf=n=>m==='small'?Number(n.small)||0:Number(n.big)||0;
    const otherOf=n=>m==='small'?Number(n.big)||0:Number(n.small)||0;
    const fit=index.frontier.filter(n=>resourceOf(n)<=budget+1e-9&&(!lockCoreKey||Number(n.targets?.[lockCoreKey])<=lockMaxLevel));
    if(!fit.length)return {ready:true,gainPct:0,lowGainPct:0,highGainPct:0,evaluatedBestLowPct:0,evaluatedBestHighPct:0,big:0,small:0,targetLevels:{...index.initial.levels},allocations:[],evaluated:0,resourceMode:m,resourceBudget:budget};
    fit.sort((a,b)=>b.score-a.score||resourceOf(b)-resourceOf(a)||otherOf(a)-otherOf(b));
    const take=Math.max(12,Math.min(120,Number(cfg.topK)||72)),selected=[];
    const push=n=>{if(n&&!selected.some(x=>targetVectorKey(x.targets,index.defs)===targetVectorKey(n.targets,index.defs)))selected.push(n);};
    for(let i=0;i<Math.min(take,fit.length);i++)push(fit[i]);
    // Add high-spend states on the constrained resource plus low-other-resource
    // variants for coverage.  These are search-coverage choices, not game weights.
    [...fit].sort((a,b)=>resourceOf(b)-resourceOf(a)||b.score-a.score).slice(0,12).forEach(push);
    [...fit].sort((a,b)=>otherOf(a)-otherOf(b)||b.score-a.score).slice(0,12).forEach(push);
    let best=null,bestLow=null,bestHigh=null,evaluated=0;
    for(const n of selected){
      const r=rebuildDualTargets(index,n.targets);evaluated++;if(!r)continue;
      if(resourceOf(r)>budget+1e-9)continue;
      if(!best||r.gainPct>best.gainPct+1e-10||(Math.abs(r.gainPct-best.gainPct)<=1e-10&&(resourceOf(r)>resourceOf(best)+1e-9||(Math.abs(resourceOf(r)-resourceOf(best))<=1e-9&&otherOf(r)<otherOf(best)-1e-9))))best=r;
      if(!bestLow||Number(r.lowGainPct)>Number(bestLow.lowGainPct)+1e-10)bestLow=r;
      if(!bestHigh||Number(r.highGainPct)>Number(bestHigh.highGainPct)+1e-10)bestHigh=r;
    }
    if(!best)best={gainPct:0,lowGainPct:0,highGainPct:0,big:0,small:0,targetLevels:{...index.initial.levels},allocations:[]};
    const evaluatedBestLowPct=Math.max(0,Number(bestLow?.lowGainPct)||0),evaluatedBestHighPct=Math.max(evaluatedBestLowPct,Number(bestHigh?.highGainPct)||0);
    return {ready:true,...best,evaluatedBestLowPct,evaluatedBestHighPct,bestLowAllocation:bestLow||best,bestHighAllocation:bestHigh||best,evaluated,searchLimited:index.limited,frontierSize:index.frontier.length,resourceMode:m,resourceBudget:budget};
  }

  // v0.16.23 diagnostic-only resource-bottleneck route audit.  The route
  // itself remains Commitment Priority.  Every RAW investment checkpoint (not
  // only compressed display rows) is compared against alternative final level
  // vectors using the selected route resource as the ONLY budget constraint.
  //
  // BIG route: Grand Sol Erda is the time-gated bottleneck.  Fragments are not a
  // disqualifying cap because they can be traded/purchased; their requirement is
  // still reported.
  // SMALL route: fragments are the budget bottleneck.  Grand Sol Erda use is
  // still reported but is not used as a second budget gate.
  //
  // This is deliberately BEST_FOUND, not a proof of the mathematical global
  // optimum.  No exchange rate or custom game coefficient is introduced.
  function auditRouteBudgets(opts={},mode='big',cfg={}){
    const resourceMode=normalizeResourceMode(mode);
    const suppliedRoute=cfg.route&&Array.isArray(cfg.route.steps)?cfg.route:null;
    const route=suppliedRoute||simulatePriorityRoute(opts,resourceMode,{maxSteps:Number(cfg.maxSteps)||180});
    const memoKey=opportunitySignature(opts)+'|ROUTE_RESOURCE_BOTTLENECK_AUDIT|'+resourceMode+'|'+JSON.stringify(route.initialLevels||{})+'|'+Number(route.totalCost?.big||0)+'|'+Number(route.totalCost?.small||0)+'|'+Number(route.upgradeStepCount||0);
    if(cfg.cache!==false && !suppliedRoute && routeBudgetAuditMemoValue && routeBudgetAuditMemoKey===memoKey) return routeBudgetAuditMemoValue;
    // The unconstrained resource still needs a finite search ceiling.  The cost
    // to complete every remaining core to Lv30 is the natural exhaustive package
    // boundary; it is not a per-checkpoint budget constraint.
    const maxBig=Math.max(0,Number(route.totalCost?.big)||0),maxSmall=Math.max(0,Number(route.totalCost?.small)||0);
    const stepByIndex=new Map((route.steps||[]).map(x=>[Number(x.index),x]));
    const routeBudgets=(route.displaySegments||[]).map(seg=>{const step=stepByIndex.get(Number(seg.lastStepIndex));return resourceMode==='small'?Number(step?.cumulativeSmall)||0:Number(step?.cumulativeBig)||0;});
    // When auditing the current accuracy-frontier route, reuse the SAME accuracy
    // ensemble that produced its monotonic anchors.  Re-running a second large
    // search is slower and can make the audit disagree merely because different
    // seed vectors were retained.  External/legacy routes still build an index.
    const reusable=route._accuracyIndex&&route._accuracyIndex.resourceMode===resourceMode?route._accuracyIndex:null;
    const index=reusable||buildResourceAccuracyIndex(opts,resourceMode,routeBudgets,{beamPerCost:Number(cfg.beamPerCost)||3,perBudget:Number(cfg.perBudget)||8});
    const topK=Math.max(16,Math.min(120,Number(cfg.topK)||72));
    const resourceKey=resourceMode==='small'?'small':'big',otherKey=resourceMode==='small'?'big':'small';
    const resourceLabel=resourceMode==='small'?'碎片':'大氣息',otherLabel=resourceMode==='small'?'大氣息':'碎片';
    const audits=[];
    for(let i=0;i<(route.steps||[]).length;i++){
      const step=route.steps[i],bigSpent=Math.max(0,Number(step.cumulativeBig)||0),smallSpent=Math.max(0,Number(step.cumulativeSmall)||0);
      const resourceBudget=resourceMode==='small'?smallSpent:bigSpent;
      const routeTargets={...(step.levelsAfter||{})};
      // Accuracy audit: rebuild the ACTUAL final level vector at every in-game
      // checkpoint from the original fixed-machine baseline.  This keeps central
      // gain and supported low/high bounds path-independent instead of multiplying
      // sequential interval approximations through 100+ route clicks.
      const rebuiltRoute=rebuildDualTargets(index,routeTargets);
      const routeEval=rebuiltRoute||{targetLevels:routeTargets,gainPct:Number(step.cumulativePlanGainPct)||0,lowGainPct:Number(step.cumulativePlanGainPct)||0,highGainPct:Number(step.cumulativePlanGainPct)||0,big:bigSpent,small:smallSpent,allocations:[]};
      const found=bestAccuracyResourceAllocation(index,resourceMode,resourceBudget);
      // The route configuration itself is always a legal candidate under its
      // selected-resource budget.  Search pruning must never create a fake loss.
      const best=(found&&Number(found.gainPct)>Number(routeEval.gainPct)+EPS)?found:{...routeEval,ready:true,evaluatedBestLowPct:Number(routeEval.lowGainPct)||0,evaluatedBestHighPct:Number(routeEval.highGainPct)||0,evaluated:Number(found?.evaluated)||0,searchLimited:Boolean(found?.searchLimited),frontierSize:Number(found?.frontierSize)||index.frontier.length,resourceMode,resourceBudget};
      const routeKey=targetVectorKey(routeEval.targetLevels,index.defs),bestKey=targetVectorKey(best.targetLevels,index.defs);
      const gainGapPct=Math.max(0,Number(best.gainPct)-Number(routeEval.gainPct));
      const betterFound=bestKey!==routeKey && gainGapPct>1e-10;
      const routeLow=Math.min(Number(routeEval.lowGainPct)||0,Number(routeEval.highGainPct)||0),routeHigh=Math.max(Number(routeEval.lowGainPct)||0,Number(routeEval.highGainPct)||0);
      const bestLow=Math.min(Number(best.lowGainPct)||0,Number(best.highGainPct)||0),bestHigh=Math.max(Number(best.lowGainPct)||0,Number(best.highGainPct)||0);
      const clearBetter=betterFound && bestLow>routeHigh+EPS;
      const rangesOverlapNow=betterFound && !clearBetter && !(bestHigh<routeLow-EPS);
      const status=!betterFound?'NO_BETTER_FOUND':clearBetter?'BETTER_FOUND_CLEAR':'BETTER_FOUND_RANGE_OVERLAP';
      const routeUsesModel=(routeEval.allocations||[]).some(a=>String(a.confidence||'').includes('TIME'));
      const challengerUsesModel=(best.allocations||[]).some(a=>String(a.confidence||'').includes('TIME'));
      const forwardReachable=betterFound&&levelsDominate(best.targetLevels,routeTargets,index.defs);
      let latestFeasibleBranchStepIndex=0;
      if(betterFound&&!forwardReachable){for(let j=0;j<i;j++){const prevLevels=route.steps[j]?.levelsAfter||route.initialLevels||{};if(levelsDominate(best.targetLevels,prevLevels,index.defs))latestFeasibleBranchStepIndex=Number(route.steps[j]?.index)||j+1;}}
      const challengerRelation=!betterFound?'NONE':forwardReachable?'FORWARD_REACHABLE':'HISTORICAL_REALLOCATION';
      audits.push({
        stepIndex:Number(step.index)||i+1,coreKey:step.coreKey,label:step.label,fromLevel:Number(step.fromLevel),targetLevel:Number(step.targetLevel),isCommitment:Boolean(step.isCommitment),
        budget:{resourceMode,resourceKey,resourceLabel,limit:resourceBudget,big:bigSpent,small:smallSpent,otherResourceKey:otherKey,otherResourceLabel:otherLabel,otherResourceConstrained:false},status,betterFound,clearBetter,rangesOverlap:rangesOverlapNow,gainGapPct,challengerRelation,forwardReachable,latestFeasibleBranchStepIndex,
        route:{gainPct:Number(routeEval.gainPct)||0,lowGainPct:routeLow,highGainPct:routeHigh,big:Number(routeEval.big)||0,small:Number(routeEval.small)||0,targetLevels:{...routeEval.targetLevels},allocations:routeEval.allocations||[],usesModel:routeUsesModel},
        challenger:{gainPct:Number(best.gainPct)||0,lowGainPct:bestLow,highGainPct:bestHigh,big:Number(best.big)||0,small:Number(best.small)||0,targetLevels:{...best.targetLevels},allocations:best.allocations||[],usesModel:challengerUsesModel},
        search:{frontierSize:Number(index.frontier.length)||0,frontierLimited:Boolean(index.limited),evaluated:Number(found?.evaluated)||0,searchLimited:Boolean(found?.searchLimited)},
        levelsAfter:{...routeTargets}
      });
    }
    const byStep=new Map(audits.map(x=>[Number(x.stepIndex),x]));
    const segmentAudits=(route.displaySegments||[]).map(seg=>{
      const xs=[]; for(let n=Number(seg.firstStepIndex);n<=Number(seg.lastStepIndex);n++){ const a=byStep.get(n); if(a)xs.push(a); }
      const endAudit=xs[xs.length-1]||null;
      const worstAudit=xs.slice().sort((a,b)=>Number(b.gainGapPct)-Number(a.gainGapPct))[0]||endAudit;
      return {segmentIndex:Number(seg.index),firstStepIndex:Number(seg.firstStepIndex),lastStepIndex:Number(seg.lastStepIndex),rawCheckpointCount:xs.length,betterFoundCount:xs.filter(x=>x.betterFound).length,clearBetterCount:xs.filter(x=>x.clearBetter).length,endAudit,worstAudit};
    });
    const better=audits.filter(x=>x.betterFound),clear=audits.filter(x=>x.clearBetter),worst=better.slice().sort((a,b)=>Number(b.gainGapPct)-Number(a.gainGapPct))[0]||null;
    const result={version:VERSION,resourceMode,route,audits,segmentAudits,summary:{
      rawCheckpointCount:audits.length,displayCheckpointCount:(route.displaySegments||[]).length,noBetterFoundCount:audits.length-better.length,betterFoundCount:better.length,clearBetterCount:clear.length,overlapBetterCount:better.length-clear.length,maxGapPct:Number(worst?.gainGapPct)||0,worstStepIndex:worst?.stepIndex??null,
      frontierSize:index.evaluatedNodes?.length||index.frontier.length,frontierLimited:Boolean(index.limited),exploredSeedActions:index.explored,prunedSeedStates:index.pruned,rebuildCount:index.rebuildCache.size,fullEvaluatedCount:Number(index.fullEvaluatedCount)||0,forwardBetterCount:better.filter(x=>x.forwardReachable).length,forwardClearBetterCount:clear.filter(x=>x.forwardReachable).length,historicalReallocationCount:better.filter(x=>x.challengerRelation==='HISTORICAL_REALLOCATION').length,historicalClearBetterCount:clear.filter(x=>x.challengerRelation==='HISTORICAL_REALLOCATION').length,constrainedResource:resourceKey,constrainedResourceLabel:resourceLabel,unconstrainedResource:otherKey,unconstrainedResourceLabel:otherLabel
    },worst,policy:{method:'ROUTE_RESOURCE_BOTTLENECK_AUDIT_V2_ACCURACY',diagnosticOnly:true,rankingUnchanged:true,checksEveryRawInvestmentCheckpoint:true,displaySegmentsSummarizeHiddenRawCheckpoints:true,selectedResourceOnlyConstrained:true,constrainedResource:resourceKey,otherResourceConstrained:false,bigRoutePolicy:'BIG_ONLY_BUDGET__SMALL_REPORTED_NOT_GATED',smallRoutePolicy:'SMALL_ONLY_BUDGET__BIG_REPORTED_NOT_GATED',twoResourcesNoExchangeRate:true,routeConfigurationAlwaysIncludedAsBaseline:true,optimizerClaim:'WIDENED_FULL_REBUILD_BEST_FOUND_NOT_EXHAUSTIVE',comparisonValue:'FIXED_MACHINE_REBUILT_FINAL_VECTOR_PROJECTED_GAIN',rangeRule:'CHALLENGER_LOW_GT_ROUTE_HIGH_IS_CLEAR__OTHER_BETTER_MIDPOINTS_ARE_OVERLAP_WARNINGS',note:'The audit follows only the selected resource bottleneck. The accuracy frontier keeps several distinct seed vectors per exact bottleneck cost and performs final candidate pruning after full fixed-machine rebuild. Challengers are also classified as forward-reachable versus historical reallocations that would require an earlier branch. No-better-found remains a search result, not a proof of global optimality.'}};
    if(cfg.cache!==false && !suppliedRoute){routeBudgetAuditMemoKey=memoKey;routeBudgetAuditMemoValue=result;}
    return result;
  }



  // Accuracy Verification search for one-resource route planning.
  // The previous shared dual-resource seed frontier kept only the strongest
  // standalone seed at many resource coordinates before the full fixed-machine
  // engine had a chance to evaluate interaction effects.  That is safe as a
  // fast heuristic, but it can hide a lower-seed level vector whose final
  // rebuilt damage is better after cap / Final / IED / milestone interactions.
  //
  // This index follows the actual route bottleneck: exact BIG-cost buckets for
  // the Grand Sol Erda route or exact SMALL-cost buckets for the fragment route.
  // Each exact cost keeps several DISTINCT seed vectors (mid/low/high coverage),
  // and final pruning/ranking is performed only after selected vectors are
  // rebuilt by the full fixed-machine engine.  It remains BEST_FOUND rather than
  // a mathematical exhaustive proof, but seed pruning is materially less brittle.
  function keepEncodedSeedVariants(list,spent,seedMid,seedLow,seedHigh,code,limit){
    const cand={spent,seedMid,seedLow,seedHigh,code};
    if(!list||!list.length)return [cand];
    for(const x of list)if(x.code===code)return list;
    if(list.length<limit){list.push(cand);return list;}
    let minMid=Infinity,minLow=Infinity,minHigh=Infinity;
    for(const x of list){if(x.seedMid<minMid)minMid=x.seedMid;if(x.seedLow<minLow)minLow=x.seedLow;if(x.seedHigh<minHigh)minHigh=x.seedHigh;}
    // A candidate that cannot improve any retained seed criterion cannot become
    // one of the diverse exact-cost representatives.
    if(seedMid<=minMid+EPS&&seedLow<=minLow+EPS&&seedHigh<=minHigh+EPS)return list;
    const all=list.slice();all.push(cand);
    const out=[],seen=new Set(),add=x=>{if(x&&!seen.has(x.code)&&out.length<limit){seen.add(x.code);out.push(x);}};
    all.sort((a,b)=>Number(b.seedMid)-Number(a.seedMid));
    for(let i=0;i<Math.max(1,limit-2)&&i<all.length;i++)add(all[i]);
    let lowBest=null,highBest=null;
    for(const x of all){if(!lowBest||x.seedLow>lowBest.seedLow+EPS||(Math.abs(x.seedLow-lowBest.seedLow)<=EPS&&x.seedMid>lowBest.seedMid))lowBest=x;if(!highBest||x.seedHigh>highBest.seedHigh+EPS||(Math.abs(x.seedHigh-highBest.seedHigh)<=EPS&&x.seedMid>highBest.seedMid))highBest=x;}
    add(lowBest);add(highBest);
    for(const x of all){if(out.length>=limit)break;add(x);}
    return out;
  }
  function rawCheckpointBudgets(route,resourceMode,defs){
    const out=[0],byKey=new Map((defs||[]).map(c=>[c.coreKey,c]));let spent=0;
    for(const step of route?.steps||[]){
      const core=byKey.get(step.coreKey),from=Number(step.fromLevel)||0,to=Number(step.targetLevel)||from;
      if(core&&to>from+1){
        for(let lv=from;lv<to;lv++){
          const cost=actionCost(core,lv,lv+1);spent+=Math.round(budgetCostOf(cost,resourceMode));out.push(spent);
        }
      }else{spent+=Math.round(budgetCostOf(step.cost,resourceMode));out.push(spent);}
    }
    return [...new Set(out)].sort((a,b)=>a-b);
  }
  // Accuracy Verification search for one-resource route planning.
  // Exact bottleneck-cost DP is kept, but target vectors are encoded as a small
  // integer while the DP is running.  This avoids millions of object spreads in
  // fragment mode and lets us retain several distinct seed variants per exact
  // cost without making the browser unusably slow.  Only after seed selection do
  // candidates enter the full fixed-machine rebuild, and final pruning is based
  // on rebuilt damage rather than the seed approximation.
  function buildResourceAccuracyIndex(opts={},mode='big',budgets=[],cfg={}){
    const resourceMode=normalizeResourceMode(mode),initial=makeState(opts),defs=[...(initial.defs||[])].sort((a,b)=>String(a.coreKey).localeCompare(String(b.coreKey)));
    const fullCost=Math.max(0,Math.round(remainingBudgetCost(initial,resourceMode))),requested=[...new Set((budgets||[]).map(x=>Math.max(0,Math.min(fullCost,Math.round(Number(x)||0)))) )].sort((a,b)=>a-b);
    if(!requested.includes(0))requested.unshift(0);if(!requested.includes(fullCost))requested.push(fullCost);
    const maxBudget=Math.max(0,...requested),beam=Math.max(3,Math.min(8,Number(cfg.beamPerCost)||3)),base=32,factors=defs.map((_,i)=>base**i);
    let initialCode=0;for(let i=0;i<defs.length;i++)initialCode+=coreLevel(initial.levels,defs[i])*factors[i];
    const decode=(code)=>{const targets={...initial.levels};for(let i=0;i<defs.length;i++)targets[defs[i].coreKey]=Math.floor(code/factors[i])%base;return targets;};
    const optionSets=[];let exploredSeedActions=0;
    for(let idx=0;idx<defs.length;idx++){
      const core=defs[idx],from=coreLevel(initial.levels,core),factor=factors[idx],options=[{targetLevel:from,cost:0,seedMid:0,seedLow:0,seedHigh:0,codeDelta:0}];
      for(let to=from+1;to<=30;to++){
        const a=evaluateAction(core,from,to,initial);exploredSeedActions++;if(!a)continue;
        const cost=Math.round(budgetCostOf(a.cost,resourceMode));if(!(cost>0)||cost>maxBudget)continue;
        const lo=Math.max(0,Math.min(Number(a.lowGainPct)||0,Number(a.highGainPct)||0)),hi=Math.max(lo,Number(a.highGainPct)||0),mid=Math.max(0,Number(a.midGainPct)||((lo+hi)/2));
        options.push({targetLevel:to,cost,seedMid:Math.log1p(mid/100),seedLow:Math.log1p(lo/100),seedHigh:Math.log1p(hi/100),codeDelta:(to-from)*factor});
      }
      optionSets.push({core,from,options});
    }
    let dp=new Array(maxBudget+1);dp[0]=[{spent:0,seedMid:0,seedLow:0,seedHigh:0,code:initialCode}];
    let generated=0,seedPruned=0;
    for(const set of optionSets){
      const next=new Array(maxBudget+1);
      for(let spent=0;spent<=maxBudget;spent++){
        const arr=dp[spent];if(!arr)continue;
        for(const st of arr){
          for(const op of set.options){
            const ns=spent+op.cost;if(ns>maxBudget)continue;generated++;
            const oldLen=next[ns]?.length||0;
            const updated=keepEncodedSeedVariants(next[ns],ns,Number(st.seedMid)+Number(op.seedMid),Number(st.seedLow)+Number(op.seedLow),Number(st.seedHigh)+Number(op.seedHigh),st.code+op.codeDelta,beam);
            next[ns]=updated;if(oldLen>=beam&&updated.length===oldLen)seedPruned++;
          }
        }
      }
      dp=next;
    }
    const selected=new Map(),perBudget=Math.max(5,Math.min(32,Number(cfg.perBudget)||8)),boundN=Math.max(3,Math.floor(perBudget/4));
    const add=x=>{if(x)selected.set(x.code,x);};
    const allStates=[];for(let spent=0;spent<=maxBudget;spent++){for(const x of dp[spent]||[])allStates.push(x);}allStates.sort((a,b)=>Number(a.spent)-Number(b.spent));
    const topInsert=(arr,x,key,limit,spendFirst=false)=>{arr.push(x);arr.sort((a,b)=>spendFirst?(Number(b.spent)-Number(a.spent)||Number(b.seedMid)-Number(a.seedMid)):(Number(b[key])-Number(a[key])||Number(b.seedMid)-Number(a.seedMid)||Number(b.spent)-Number(a.spent)));if(arr.length>limit)arr.length=limit;};
    const topMid=[],topLow=[],topHigh=[],topSpent=[];let cursor=0;
    for(const budget of requested){
      while(cursor<allStates.length&&Number(allStates[cursor].spent)<=budget){const x=allStates[cursor++];topInsert(topMid,x,'seedMid',perBudget);topInsert(topLow,x,'seedLow',boundN);topInsert(topHigh,x,'seedHigh',boundN);topInsert(topSpent,x,'seedMid',boundN,true);}
      topMid.forEach(add);topLow.forEach(add);topHigh.forEach(add);topSpent.forEach(add);
    }
    add({spent:0,seedMid:0,seedLow:0,seedHigh:0,code:initialCode});
    let allMaxCode=initialCode;for(let i=0;i<defs.length;i++)allMaxCode+=(30-coreLevel(initial.levels,defs[i]))*factors[i];add({spent:fullCost,seedMid:Infinity,seedLow:Infinity,seedHigh:Infinity,code:allMaxCode});
    const frontier=[...selected.values()].map(x=>({big:0,small:0,score:Number.isFinite(Number(x.seedMid))?Number(x.seedMid):Number.MAX_VALUE,targets:decode(x.code),defs,resourceSpent:x.spent}));
    const index={version:VERSION,opts,initial,defs,frontier,optionSets,maxBig:resourceMode==='big'?maxBudget:Number.MAX_SAFE_INTEGER,maxSmall:resourceMode==='small'?maxBudget:Number.MAX_SAFE_INTEGER,explored:exploredSeedActions,generated,pruned:seedPruned,limited:true,rebuildCache:new Map(),resourceMode,requestedBudgets:requested,beamPerCost:beam,perBudget,evaluatedNodes:[]};
    if(cfg.debugSkipRebuild){index.fullEvaluatedCount=0;index.finalRetainedCount=0;return index;}
    const evaluated=[];
    for(const n of frontier){const ev=rebuildDualTargets(index,n.targets);if(ev)evaluated.push({...ev,resourceSpent:routeResourceSpent(ev,resourceMode),otherSpent:routeOtherSpent(ev,resourceMode)});}
    // Full-state pruning.  Keep several rebuilt leaders at every exact spend so
    // a lower seed estimate is still able to survive when cap / IED / Final or a
    // milestone makes its actual fixed-machine result stronger.
    const byCost=new Map();for(const ev of evaluated){const c=Math.round(ev.resourceSpent),arr=byCost.get(c)||[];arr.push(ev);byCost.set(c,arr);}
    const final=[];
    for(const arr of byCost.values()){
      const keep=new Map(),addEv=x=>{if(x)keep.set(targetVectorKey(x.targetLevels,defs),x);};
      [...arr].sort((a,b)=>Number(b.gainPct)-Number(a.gainPct)).slice(0,Math.max(3,boundN)).forEach(addEv);
      [...arr].sort((a,b)=>Number(b.lowGainPct)-Number(a.lowGainPct)).slice(0,2).forEach(addEv);
      [...arr].sort((a,b)=>Number(b.highGainPct)-Number(a.highGainPct)).slice(0,2).forEach(addEv);
      final.push(...keep.values());
    }
    index.evaluatedNodes=final.sort((a,b)=>Number(a.resourceSpent)-Number(b.resourceSpent)||Number(b.gainPct)-Number(a.gainPct));
    index.fullEvaluatedCount=evaluated.length;index.finalRetainedCount=index.evaluatedNodes.length;
    return index;
  }

  function bestAccuracyResourceAllocation(index,mode,resourceBudget){
    const resourceMode=normalizeResourceMode(mode),budget=Math.max(0,Number(resourceBudget)||0),fit=(index.evaluatedNodes||[]).filter(n=>Number(n.resourceSpent)<=budget+1e-9);
    if(!fit.length)return {ready:true,gainPct:0,lowGainPct:0,highGainPct:0,evaluatedBestLowPct:0,evaluatedBestHighPct:0,big:0,small:0,targetLevels:{...index.initial.levels},allocations:[],evaluated:0,resourceMode,resourceBudget:budget};
    let best=null,bestLow=null,bestHigh=null;
    for(const r of fit){
      if(!best||Number(r.gainPct)>Number(best.gainPct)+EPS||(Math.abs(Number(r.gainPct)-Number(best.gainPct))<=EPS&&Number(r.resourceSpent)>Number(best.resourceSpent)))best=r;
      if(!bestLow||Number(r.lowGainPct)>Number(bestLow.lowGainPct)+EPS)bestLow=r;
      if(!bestHigh||Number(r.highGainPct)>Number(bestHigh.highGainPct)+EPS)bestHigh=r;
    }
    return {ready:true,...best,evaluatedBestLowPct:Math.max(0,Number(bestLow?.lowGainPct)||0),evaluatedBestHighPct:Math.max(0,Number(bestHigh?.highGainPct)||0),bestLowAllocation:bestLow||best,bestHighAllocation:bestHigh||best,evaluated:fit.length,searchLimited:true,frontierSize:index.evaluatedNodes.length,resourceMode,resourceBudget:budget,accuracyIndex:true};
  }

  function levelsDominate(upper,lower,defs){
    return (defs||[]).every(c=>{const u=Number(upper?.[c.coreKey]),l=Number(lower?.[c.coreKey]);return Number.isInteger(u)&&u>=1&&u<=30&&Number.isInteger(l)&&l>=1&&l<=30&&u>=l;});
  }
  function routeResourceSpent(x,mode){ return normalizeResourceMode(mode)==='small'?Number(x?.small)||0:Number(x?.big)||0; }
  function routeOtherSpent(x,mode){ return normalizeResourceMode(mode)==='small'?Number(x?.big)||0:Number(x?.small)||0; }

  // v0.16.24: build a feasible monotonic checkpoint chain from the budget-audit
  // states instead of rewriting a late checkpoint to an allocation that would
  // require refunding already-spent levels.  Candidate anchors come from the
  // existing Commitment Priority route and its best-found resource-bottleneck
  // challengers.  The DAG only allows component-wise non-decreasing level
  // vectors.  Among those feasible anchors we maximize projected damage carried
  // forward over the selected bottleneck-resource progression (area under the
  // gain-vs-resource curve).  This is a route-planning objective, not a game
  // coefficient or resource exchange rate.
  function buildMonotonicAnchorChain(opts={},mode='big',cfg={}){
    const resourceMode=normalizeResourceMode(mode);
    const seedRoute=simulatePriorityRoute(opts,resourceMode,{maxSteps:Number(cfg.maxSteps)||180});
    const st=makeState(opts),defs=st.defs||[],initialLevels={...st.levels};
    const maxBig=Math.max(0,Number(seedRoute.totalCost?.big)||0),maxSmall=Math.max(0,Number(seedRoute.totalCost?.small)||0);
    // Reuse the verified final-vector frontier, but evaluate every retained node
    // with the full fixed-machine engine before optimization.  The seed score is
    // only a search-pruning hint; it never becomes the displayed route gain.
    const seedBudgets=(seedRoute.steps||[]).map(step=>resourceMode==='small'?Number(step.cumulativeSmall)||0:Number(step.cumulativeBig)||0);
    // Accuracy profile: single-resource exact-cost DP with multiple seed variants
    // retained before a full fixed-machine rebuild.  The default profile is the
    // wider production profile; validators can request a narrower profile to
    // measure search sensitivity without making every browser render run both.
    const beamPerCost=Math.max(3,Math.min(8,Number(cfg.accuracyBeamPerCost)||4));
    const perBudget=Math.max(5,Math.min(32,Number(cfg.accuracyPerBudget)||12));
    const index=buildResourceAccuracyIndex(opts,resourceMode,seedBudgets,{beamPerCost,perBudget});
    index.searchProfile={beamPerCost,perBudget,fullEvaluatedCount:Number(index.fullEvaluatedCount)||0,retained:Number(index.finalRetainedCount)||0};
    const seen=new Map(),nodes=[];
    const addEval=(kind,ev,meta={})=>{
      if(!ev?.targetLevels)return;
      const key=targetVectorKey(ev.targetLevels,defs),n={kind,key,targetLevels:{...ev.targetLevels},gainPct:Number(ev.gainPct)||0,lowGainPct:Number(ev.lowGainPct)||0,highGainPct:Number(ev.highGainPct)||0,big:Number(ev.big)||0,small:Number(ev.small)||0,usesModel:Boolean((ev.allocations||[]).some(a=>String(a.confidence||'').includes('TIME'))),...meta};
      n.resourceSpent=routeResourceSpent(n,resourceMode);n.otherSpent=routeOtherSpent(n,resourceMode);
      const old=seen.get(key);if(!old||n.gainPct>old.gainPct+EPS)seen.set(key,n);
    };
    addEval('INITIAL',{targetLevels:initialLevels,gainPct:0,lowGainPct:0,highGainPct:0,big:0,small:0,allocations:[]});
    let evaluatedFrontier=0;
    for(const ev of index.evaluatedNodes||[]){evaluatedFrontier++;if(ev)addEval('ACCURACY_FRONTIER',ev);}
    // Guarantee the current route remains a feasible fallback even if frontier
    // pruning discarded one of its intermediate states.
    for(const step of seedRoute.steps||[]){
      const ev=rebuildDualTargets(index,step.levelsAfter||{});if(ev)addEval('SEED_ROUTE',ev,{sourceStepIndex:Number(step.index)||0});
    }
    const firstRanked=priorityInvestmentCandidates(st,resourceMode,{formalEvidenceOnly:false}),firstAction=firstRanked.find(x=>Number(x.resourceScoreHigh)>EPS)||null;
    let firstKey=null;
    if(firstAction){const lv={...initialLevels,[firstAction.coreKey]:Number(firstAction.targetLevel)},ev=rebuildDualTargets(index,lv);if(ev){addEval('LIVE_FIRST_ACTION',ev,{firstAction:{coreKey:firstAction.coreKey,label:firstAction.label,fromLevel:firstAction.fromLevel,targetLevel:firstAction.targetLevel,isCommitment:Boolean(firstAction.isCommitment)}});firstKey=targetVectorKey(lv,defs);}}
    const allMaxLevels={};for(const c of defs)allMaxLevels[c.coreKey]=30;
    const allMaxEval=rebuildDualTargets(index,allMaxLevels);if(allMaxEval)addEval('ALL_MAX',allMaxEval);
    nodes.push(...seen.values());nodes.sort((a,b)=>a.resourceSpent-b.resourceSpent||a.otherSpent-b.otherSpent||b.gainPct-a.gainPct);
    const initialKey=targetVectorKey(initialLevels,defs),finalKey=targetVectorKey(allMaxLevels,defs),initialIndex=nodes.findIndex(n=>n.key===initialKey),finalIndex=nodes.findIndex(n=>n.key===finalKey);
    if(initialIndex<0||finalIndex<0)return {ready:false,index,seedRoute,nodes,chain:[],policy:{method:'MONOTONIC_ACCURACY_FRONTIER_DAG_V2',reason:'MISSING_ENDPOINT'}};
    const fullCost=Math.max(0,Math.round(nodes[finalIndex].resourceSpent));
    const bestAt=new Array(fullCost+1).fill(0);
    for(const n of nodes){const c=Math.max(0,Math.min(fullCost,Math.round(n.resourceSpent)));bestAt[c]=Math.max(bestAt[c],Number(n.gainPct)||0);}
    for(let c=1;c<=fullCost;c++)bestAt[c]=Math.max(bestAt[c],bestAt[c-1]);
    const prefix=new Array(fullCost+1).fill(0);for(let c=1;c<=fullCost;c++)prefix[c]=prefix[c-1]+bestAt[c];
    const edgeRegret=(a,b)=>{
      const ac=Math.max(0,Math.round(a.resourceSpent)),bc=Math.max(ac+1,Math.round(b.resourceSpent));
      const last=Math.max(ac,Math.min(fullCost,bc-1)),mxHold=Math.max(0,bestAt[last]-Number(a.gainPct));
      const atB=Math.max(0,bestAt[Math.min(fullCost,bc)]-Number(b.gainPct));
      const span=Math.max(0,last-ac),sumBest=span>0?(prefix[last]-prefix[ac]):0;
      const sumHold=Math.max(0,sumBest-Number(a.gainPct)*span);
      return {maxRegret:Math.max(mxHold,atB),totalRegret:sumHold+atB};
    };
    const bestMax=new Array(nodes.length).fill(Infinity),bestSum=new Array(nodes.length).fill(Infinity),bestArea=new Array(nodes.length).fill(-Infinity),prev=new Array(nodes.length).fill(-1),hop=new Array(nodes.length).fill(Infinity);
    const lockedFirstIndex=firstKey?nodes.findIndex(n=>n.key===firstKey):-1;
    if(lockedFirstIndex>=0){const er=edgeRegret(nodes[initialIndex],nodes[lockedFirstIndex]);bestMax[lockedFirstIndex]=er.maxRegret;bestSum[lockedFirstIndex]=er.totalRegret;bestArea[lockedFirstIndex]=0;prev[lockedFirstIndex]=initialIndex;hop[lockedFirstIndex]=1;}
    else {bestMax[initialIndex]=0;bestSum[initialIndex]=0;bestArea[initialIndex]=0;hop[initialIndex]=0;}
    for(let j=(lockedFirstIndex>=0?lockedFirstIndex+1:initialIndex+1);j<nodes.length;j++){
      const b=nodes[j];
      for(let i=0;i<j;i++){
        const a=nodes[i];if(!Number.isFinite(bestMax[i]))continue;if(!(b.resourceSpent>a.resourceSpent+EPS))continue;if(!levelsDominate(b.targetLevels,a.targetLevels,defs))continue;
        const er=edgeRegret(a,b),mx=Math.max(bestMax[i],er.maxRegret),sum=bestSum[i]+er.totalRegret,area=bestArea[i]+Number(a.gainPct)*(b.resourceSpent-a.resourceSpent),h=hop[i]+1;
        const better=mx<bestMax[j]-1e-10||(Math.abs(mx-bestMax[j])<=1e-10&&(sum<bestSum[j]-1e-8||(Math.abs(sum-bestSum[j])<=1e-8&&(area>bestArea[j]+1e-8||(Math.abs(area-bestArea[j])<=1e-8&&h<hop[j])))));
        if(better){bestMax[j]=mx;bestSum[j]=sum;bestArea[j]=area;prev[j]=i;hop[j]=h;}
      }
    }
    if(!Number.isFinite(bestMax[finalIndex]))return {ready:false,index,seedRoute,nodes,chain:[],policy:{method:'MONOTONIC_ACCURACY_FRONTIER_DAG_V2',reason:'NO_MONOTONIC_PATH'}};
    const chain=[];for(let k=finalIndex;k>=0;k=prev[k]){chain.push(nodes[k]);if(k===initialIndex)break;if(prev[k]<0)break;}chain.reverse();
    const seedArea=(()=>{let area=0,lastGain=0,lastCost=0;for(const step of seedRoute.steps||[]){const c=resourceMode==='small'?Number(step.cumulativeSmall)||0:Number(step.cumulativeBig)||0;area+=lastGain*Math.max(0,c-lastCost);lastCost=c;lastGain=Number(step.cumulativePlanGainPct)||lastGain;}return area;})();
    return {ready:true,resourceMode,index,seedRoute,nodes,chain,progressionArea:Number(bestArea[finalIndex])||0,seedProgressionArea:Number(seedArea)||0,maxBestFoundRegret:Number(bestMax[finalIndex])||0,totalBestFoundRegret:Number(bestSum[finalIndex])||0,bestCurveFinalGain:bestAt[fullCost]||0,policy:{method:'MONOTONIC_FRONTIER_DAG_V1',componentwiseNonDecreasing:true,noRollback:true,selectedResourceOnly:true,otherResourceNotConstrained:true,primaryObjective:'MINIMIZE_MAX_PROJECTED_REGRET_TO_BEST_FOUND_RESOURCE_FRONTIER',secondaryObjective:'MINIMIZE_TOTAL_PROJECTED_REGRET',tieBreakObjective:'MAXIMIZE_PROJECTED_GAIN_CARRIED_OVER_BOTTLENECK_RESOURCE',candidateSource:'SINGLE_RESOURCE_EXACT_COST_MULTI_VARIANT_DP__FULL_REBUILT_FRONTIER_PLUS_SEED_ROUTE',frontierNodesEvaluated:evaluatedFrontier,liveFirstActionLocked:Boolean(lockedFirstIndex>=0),firstAction:firstAction?{coreKey:firstAction.coreKey,fromLevel:firstAction.fromLevel,targetLevel:firstAction.targetLevel,isCommitment:Boolean(firstAction.isCommitment)}:null,bestFoundNotExhaustive:true,frontierPrunedBySearch:true,fullRebuildBeforeFinalPrune:true,multipleSeedVariantsPerExactResourceCost:true,noResourceExchangeRate:true}};
  }

  // v0.16.26 Dominance Backtrack.  Historical static challengers cannot be
  // pasted into the current route because doing so can require refunding levels.
  // Each unique challenger is therefore traced back to the latest legal common
  // fork, forced through that exact challenger level vector, and then rejoined at
  // the first current-route state that component-wise contains it.  A replacement
  // is legal only when its held damage is never below the current branch at EVERY
  // integer unit of the selected bottleneck resource and is strictly higher at
  // least once.  Crossing branches are TRADE_OFF and never auto-reordered.
  function dominanceHeldCurve(route,forkStepIndex,rejoinStepIndex,resourceMode){
    const forkStep=forkStepIndex>0?route.steps[forkStepIndex-1]:null;
    const forkSpent=forkStep?Number(resourceMode==='small'?forkStep.cumulativeSmall:forkStep.cumulativeBig)||0:0;
    const forkGain=forkStep?Number(forkStep.cumulativePlanGainPct)||0:0;
    const endStep=route.steps[rejoinStepIndex-1];
    const endSpent=Math.max(0,Math.round((Number(resourceMode==='small'?endStep?.cumulativeSmall:endStep?.cumulativeBig)||0)-forkSpent));
    const curve=new Array(endSpent+1).fill(forkGain);let cursor=forkStepIndex,gain=forkGain;
    for(let budget=0;budget<=endSpent;budget++){
      while(cursor<rejoinStepIndex){
        const s=route.steps[cursor],spent=Math.round((Number(resourceMode==='small'?s.cumulativeSmall:s.cumulativeBig)||0)-forkSpent);
        if(spent>budget)break;gain=Number(s.cumulativePlanGainPct)||0;cursor++;
      }
      curve[budget]=gain;
    }
    return {curve,forkSpent,forkGain,endSpent};
  }
  function dominanceGainForLevels(opts,index,levels,initialTotal){
    if(index){const ev=rebuildDualTargets(index,levels);if(ev)return Number(ev.gainPct)||0;}
    const st=rebuildProjectedStateFromLevels(opts,levels);if(!st)return -Infinity;
    return initialTotal>0?(stateTotalUnit(st)/initialTotal-1)*100:0;
  }
  function searchNoRegretLeg(opts,index,defs,startNode,target,currentCurve,resourceMode,initialTotal){
    if(!levelsDominate(target,startNode.levels,defs))return {ok:false,reason:'TARGET_REQUIRES_ROLLBACK'};
    const varying=defs.filter(c=>{const to=Number(target?.[c.coreKey]),from=Number(startNode.levels?.[c.coreKey]);return Number.isInteger(to)&&Number.isInteger(from)&&to>from;});
    const keyOf=levels=>targetVectorKey(levels,varying);
    const startKey=keyOf(startNode.levels),endKey=keyOf(target);
    const nodes=new Map([[startKey,{...startNode,levels:{...startNode.levels},pathMinMargin:Number.isFinite(startNode.pathMinMargin)?startNode.pathMinMargin:Infinity,pathMarginSum:Number(startNode.pathMarginSum)||0,lastCore:startNode.lastCore||null,switches:Number(startNode.switches)||0,strict:Boolean(startNode.strict)}]]);
    const prev=new Map();let frontier=[startKey];
    for(let depth=0;frontier.length&&depth<240;depth++){
      const nextKeys=new Set();
      for(const key of frontier){
        const node=nodes.get(key);if(!node)continue;
        for(const core of varying){
          const from=Number(node.levels[core.coreKey]),to=Number(target[core.coreKey]);if(!Number.isInteger(from)||!Number.isInteger(to)||from>=to)continue;
          const c=actionCost(core,from,from+1);if(!c?.ready)continue;
          const stepCost=Math.max(0,Math.round(budgetCostOf(c,resourceMode)));if(!(stepCost>0))continue;
          const nextCost=node.cost+stepCost;if(nextCost>=currentCurve.length)continue;
          let holdMin=Infinity,holdMax=-Infinity,holdSum=0,legal=true;
          for(let b=node.cost;b<nextCost;b++){
            const margin=Number(node.gain)-Number(currentCurve[b]??currentCurve[currentCurve.length-1]);
            holdMin=Math.min(holdMin,margin);holdMax=Math.max(holdMax,margin);holdSum+=margin;if(margin<-1e-10){legal=false;break;}
          }
          if(!legal)continue;
          const nextLevels={...node.levels,[core.coreKey]:from+1},nextGain=dominanceGainForLevels(opts,index,nextLevels,initialTotal),margin=nextGain-Number(currentCurve[nextCost]??currentCurve[currentCurve.length-1]);
          if(!(Number.isFinite(nextGain))||margin<-1e-10)continue;
          const nextKey=keyOf(nextLevels),pathMin=Math.min(node.pathMinMargin,holdMin,margin),pathSum=node.pathMarginSum+holdSum+margin;
          const rec={levels:nextLevels,cost:nextCost,gain:nextGain,strict:node.strict||margin>1e-10||holdMax>1e-10,pathMinMargin:pathMin,pathMarginSum:pathSum,lastCore:core.coreKey,switches:node.switches+(node.lastCore&&node.lastCore!==core.coreKey?1:0)};
          const old=nodes.get(nextKey);
          const better=!old||rec.pathMinMargin>old.pathMinMargin+1e-12||(Math.abs(rec.pathMinMargin-old.pathMinMargin)<=1e-12&&(rec.pathMarginSum>old.pathMarginSum+1e-10||(Math.abs(rec.pathMarginSum-old.pathMarginSum)<=1e-10&&(rec.switches<old.switches||(rec.switches===old.switches&&String(core.coreKey)<String(old.lastCore||'~'))))));
          if(better){nodes.set(nextKey,rec);prev.set(nextKey,{key,coreKey:core.coreKey});nextKeys.add(nextKey);}
        }
      }
      frontier=[...nextKeys];
    }
    const end=nodes.get(endKey);if(!end)return {ok:false,reason:'NO_NO_REGRET_PATH'};
    const path=[];let key=endKey;
    while(key!==startKey){const pr=prev.get(key),node=nodes.get(key);if(!pr||!node)return {ok:false,reason:'PATH_RECONSTRUCTION_FAILED'};path.push({coreKey:pr.coreKey,targetLevel:Number(node.levels[pr.coreKey]),levels:{...node.levels},cost:node.cost,gain:node.gain});key=pr.key;}
    path.reverse();return {ok:true,node:end,path};
  }
  function classifyHistoricalDominance(opts,route,auditItem,resourceMode){
    const index=route._accuracyIndex||null,initialState=index?.initial||makeState(opts),defs=index?.defs||initialState.defs||[],initialTotal=stateTotalUnit(initialState)||100;
    const fork=Math.max(0,Number(auditItem.latestFeasibleBranchStepIndex)||0),challenger={...(auditItem.challenger?.targetLevels||{})};
    if(!Object.keys(challenger).length)return {classification:'TRADE_OFF',reason:'NO_CHALLENGER_VECTOR',forkStepIndex:fork};
    const startLevels=fork>0?{...(route.steps[fork-1]?.levelsAfter||{})}:{...(route.initialLevels||initialState.levels||{})};
    if(!levelsDominate(challenger,startLevels,defs))return {classification:'TRADE_OFF',reason:'CHALLENGER_BEFORE_LEGAL_FORK',forkStepIndex:fork};
    let rejoin=0;
    for(let i=Math.max(fork,Number(auditItem.stepIndex||1)-1);i<(route.steps||[]).length;i++){if(levelsDominate(route.steps[i]?.levelsAfter||{},challenger,defs)){rejoin=i+1;break;}}
    if(!(rejoin>fork))return {classification:'TRADE_OFF',reason:'NO_FORWARD_REJOIN',forkStepIndex:fork};
    const held=dominanceHeldCurve(route,fork,rejoin,resourceMode),startGain=dominanceGainForLevels(opts,index,startLevels,initialTotal);
    const startNode={levels:startLevels,cost:0,gain:startGain,strict:false,pathMinMargin:Infinity,pathMarginSum:0,lastCore:null,switches:0};
    const first=searchNoRegretLeg(opts,index,defs,startNode,challenger,held.curve,resourceMode,initialTotal);
    if(!first.ok)return {classification:'TRADE_OFF',reason:first.reason||'BEFORE_CHALLENGER',forkStepIndex:fork,rejoinStepIndex:rejoin};
    const rejoinLevels={...(route.steps[rejoin-1]?.levelsAfter||{})},second=searchNoRegretLeg(opts,index,defs,first.node,rejoinLevels,held.curve,resourceMode,initialTotal);
    if(!second.ok)return {classification:'TRADE_OFF',reason:second.reason||'AFTER_CHALLENGER',forkStepIndex:fork,rejoinStepIndex:rejoin};
    const strict=Boolean(second.node.strict);
    return {classification:strict?'DOMINATED':'EQUIVALENT',reason:strict?'NO_REGRET_STRICT_IMPROVEMENT':'NO_STRICT_IMPROVEMENT',forkStepIndex:fork,rejoinStepIndex:rejoin,challengerStepIndex:Number(auditItem.stepIndex)||null,challengerTargetLevels:challenger,path:[...first.path,...second.path],pathMinMargin:Number(second.node.pathMinMargin),pathMarginSum:Number(second.node.pathMarginSum),switches:Number(second.node.switches)||0};
  }
  function uniqueHistoricalAuditGroups(audit,indexDefs){
    const groups=new Map();
    for(const a of audit?.audits||[]){
      if(a.challengerRelation!=='HISTORICAL_REALLOCATION')continue;
      const k=`${Number(a.latestFeasibleBranchStepIndex)||0}>>${targetVectorKey(a.challenger?.targetLevels||{},indexDefs||[])}`;
      const old=groups.get(k);if(!old||Number(a.gainGapPct)>Number(old.gainGapPct)+EPS)groups.set(k,a);
    }
    return [...groups.values()].sort((a,b)=>Number(b.gainGapPct)-Number(a.gainGapPct)||Number(a.stepIndex)-Number(b.stepIndex));
  }
  function rebuildDominanceRoute(opts,route,resourceMode,decision){
    const fork=decision.forkStepIndex,rejoin=decision.rejoinStepIndex,replacement=decision.path||[];
    const specs=[...(route.steps||[]).slice(0,fork).map(s=>({coreKey:s.coreKey,targetLevel:Number(s.targetLevel),source:s})),...replacement.map(s=>({coreKey:s.coreKey,targetLevel:Number(s.targetLevel),dominance:true})),...(route.steps||[]).slice(rejoin).map(s=>({coreKey:s.coreKey,targetLevel:Number(s.targetLevel),source:s}))];
    let state=makeState(opts),totalBig=0,totalSmall=0,uncertainSteps=0,overlapSteps=0;const steps=[],initialTotal=stateTotalUnit(state)||100,defs=state.defs||[];
    for(let i=0;i<specs.length;i++){
      const spec=specs[i],core=defs.find(c=>c.coreKey===spec.coreKey),from=core?coreLevel(state.levels,core):Number(state.levels[spec.coreKey]);
      if(!core||Number(spec.targetLevel)!==from+1)throw new Error(`DOMINANCE_NON_NEXT_LEVEL:${spec.coreKey}:${from}->${spec.targetLevel}`);
      const action=evaluateAction(core,from,from+1,state);if(!action)throw new Error(`DOMINANCE_ACTION_REBUILD_FAILED:${spec.coreKey}:${from}`);
      const ranked=progressionCandidates(state,resourceMode,{formalEvidenceOnly:false}),rankedAction=ranked.find(x=>x.coreKey===spec.coreKey&&Number(x.targetLevel)===from+1)||action;
      const alternatives=ranked.filter(x=>x!==rankedAction&&rangesOverlap(rankedAction,x)).slice(0,5).map(x=>({coreKey:x.coreKey,label:x.label,fromLevel:x.fromLevel,targetLevel:x.targetLevel,resourceScoreLow:x.resourceScoreLow,resourceScoreHigh:x.resourceScoreHigh,rankingBasis:x.rankingBasis}));
      const before=stateTotalUnit(state),nextLevels={...state.levels,[spec.coreKey]:from+1},rebuilt=rebuildProjectedStateFromLevels(opts,nextLevels);if(!rebuilt)throw new Error(`DOMINANCE_STATE_REBUILD_FAILED:${spec.coreKey}:${from+1}`);state=rebuilt;const after=stateTotalUnit(state);
      totalBig+=Number(action.cost?.big)||0;totalSmall+=Number(action.cost?.small)||0;const sc=scoreRange(action,resourceMode),rangeOverlap=alternatives.length>0;if(rangeOverlap)overlapSteps++;if(Math.abs(Number(action.highGainPct)-Number(action.lowGainPct))>1e-10||String(action.confidence||'')!=='EXACT')uncertainSteps++;
      steps.push({...action,index:i+1,fromLevel:from,targetLevel:from+1,isCommitment:false,completionOnly:false,rangeOverlap,alternativeCandidates:alternatives,localAppliedGainPct:before>0?(after/before-1)*100:0,cumulativePlanGainPct:initialTotal>0?(after/initialTotal-1)*100:0,cumulativeBig:totalBig,cumulativeSmall:totalSmall,resourceScoreLow:sc.low,resourceScoreHigh:sc.high,resourceScoreMid:(sc.low+sc.high)/2,remainingLevels:remainingCoreLevels(state),levelsAfter:{...state.levels},optimizerAnchorKey:spec.source?.optimizerAnchorKey||null,optimizerAnchorKind:spec.dominance?'DOMINANCE_BACKTRACK':(spec.source?.optimizerAnchorKind||null),dominanceBacktrack:Boolean(spec.dominance)});
    }
    const displaySegments=compressProgressionSteps(steps,resourceMode),finalTotal=stateTotalUnit(state);
    return {...route,steps,displaySegments,upgradeStepCount:steps.length,displaySegmentCount:displaySegments.length,finalLevels:{...state.levels},totalCost:{big:totalBig,small:totalSmall},cumulativePlanGainPct:initialTotal>0?(finalTotal/initialTotal-1)*100:0,uncertainSteps,overlapSteps};
  }
  function applyDominanceBacktrack(opts,route,mode='big',cfg={}){
    const resourceMode=normalizeResourceMode(mode),maxPasses=Math.max(1,Math.min(6,Number(cfg.maxPasses)||4));let current=route;const passes=[],applied=[];
    for(let pass=0;pass<maxPasses;pass++){
      const audit=auditRouteBudgets(opts,resourceMode,{route:current,cache:false}),defs=current._accuracyIndex?.defs||makeState(opts).defs||[],groups=uniqueHistoricalAuditGroups(audit,defs),classified=[];
      for(const item of groups){const d=classifyHistoricalDominance(opts,current,item,resourceMode);classified.push({stepIndex:Number(item.stepIndex),gainGapPct:Number(item.gainGapPct)||0,...d});}
      const dominated=classified.filter(x=>x.classification==='DOMINATED');passes.push({pass:pass+1,historicalGroupCount:groups.length,dominatedCount:dominated.length,tradeOffCount:classified.filter(x=>x.classification==='TRADE_OFF').length,equivalentCount:classified.filter(x=>x.classification==='EQUIVALENT').length,classifications:classified.map(x=>({stepIndex:x.stepIndex,gainGapPct:x.gainGapPct,classification:x.classification,reason:x.reason,forkStepIndex:x.forkStepIndex,rejoinStepIndex:x.rejoinStepIndex,pathMinMargin:x.pathMinMargin??null}))});
      if(!dominated.length){current._dominanceAudit=audit;break;}
      dominated.sort((a,b)=>Number(b.gainGapPct)-Number(a.gainGapPct)||Number(a.stepIndex)-Number(b.stepIndex));const chosen=dominated[0];
      current=rebuildDominanceRoute(opts,current,resourceMode,chosen);current._accuracyIndex=route._accuracyIndex;applied.push({pass:pass+1,stepIndex:chosen.stepIndex,gainGapPct:chosen.gainGapPct,forkStepIndex:chosen.forkStepIndex,rejoinStepIndex:chosen.rejoinStepIndex,challengerTargetLevels:{...(chosen.challengerTargetLevels||{})},replacementStepCount:(chosen.path||[]).length,pathMinMargin:chosen.pathMinMargin,pathMarginSum:chosen.pathMarginSum,switches:chosen.switches});
      if(pass===maxPasses-1)current._dominanceAudit=auditRouteBudgets(opts,resourceMode,{route:current,cache:false});
    }
    const finalAudit=current._dominanceAudit||auditRouteBudgets(opts,resourceMode,{route:current,cache:false}),defs=current._accuracyIndex?.defs||makeState(opts).defs||[],remainingGroups=uniqueHistoricalAuditGroups(finalAudit,defs);
    current.dominanceBacktrack={version:VERSION,resourceMode,appliedCount:applied.length,applied,passes,remainingHistoricalGroupCount:remainingGroups.length,remainingHistoricalCheckpointCount:Number(finalAudit.summary?.historicalReallocationCount)||0,remainingMaxStaticGapPct:Number(finalAudit.summary?.maxGapPct)||0,forwardBetterCount:Number(finalAudit.summary?.forwardBetterCount)||0,policy:{method:'HISTORICAL_BRANCH_DOMINANCE_BACKTRACK_V1',selectedResourceOnly:true,noRefund:true,noDowngrade:true,exactHistoricalChallengerWaypoint:true,latestLegalCommonFork:true,rejoinAtFirstDominatingCurrentState:true,noRegretRule:'CANDIDATE_NEVER_BELOW_CURRENT_HELD_GAIN_AT_ANY_INTEGER_SELECTED_RESOURCE_BUDGET_AND_STRICTLY_ABOVE_AT_LEAST_ONCE',tradeOffNeverAutoChanged:true,noEarlyLatePreferenceWeight:true,noResourceExchangeRate:true,pathTieBreak:'MAXIMIZE_MIN_NO_REGRET_MARGIN_THEN_MARGIN_SUM_THEN_MINIMIZE_SWITCHES'}};
    return current;
  }

  function simulateMonotonicRoute(opts={},mode='big',cfg={}){
    const resourceMode=normalizeResourceMode(mode),memoKey=opportunitySignature(opts)+'|MONOTONIC_DOMINANCE|'+resourceMode+'|'+Math.max(3,Math.min(8,Number(cfg.accuracyBeamPerCost)||4))+'|'+Math.max(5,Math.min(32,Number(cfg.accuracyPerBudget)||12));
    if(cfg.cache!==false&&monotonicRouteMemo.has(memoKey))return monotonicRouteMemo.get(memoKey);
    const identityState=makeState(opts);
    if(identityState?.ready===false) return {version:VERSION,resourceMode,job:identityState.job,isSequential:true,complete:false,stopReason:'PENDING_CURRENT_LEVELS',routeReadiness:'PENDING_CURRENT_LEVELS',steps:[],displaySegments:[],upgradeStepCount:0,displaySegmentCount:0,initialLevels:{...identityState.levels},finalLevels:{...identityState.levels},totalCost:{big:0,small:0},cumulativePlanGainPct:0,levelGate:identityState.levelGate,policy:{method:'MONOTONIC_RESOURCE_FRONTIER_ROUTE_V3_DOMINANCE_BACKTRACK',currentLevelGateRequired:true}};
    const attackPending=candidateActions(identityState,{includeNext:true,includeMilestone:false}).some(a=>a.kind==='DIRECT_SKILL'&&a.readiness==='PENDING_CONTEXT');
    if(attackPending) return {version:VERSION,resourceMode,job:identityState.job,isSequential:true,complete:false,stopReason:'PENDING_CONTEXT',routeReadiness:'PENDING_CONTEXT',steps:[],displaySegments:[],upgradeStepCount:0,displaySegmentCount:0,initialLevels:{...identityState.levels},finalLevels:{...identityState.levels},totalCost:{big:0,small:0},cumulativePlanGainPct:0,attackType:identityState.attackType,attackContextBlocker:identityState.attackContext?.blocker||'PENDING_ATTACK_TYPE',policy:{method:'MONOTONIC_RESOURCE_FRONTIER_ROUTE_V3_DOMINANCE_BACKTRACK',attackTypeContextRequired:true}};
    if(Number(identityState.unresolvedIdentitySharePct)>EPS){
      const directPending=candidateActions(identityState,{includeNext:true,includeMilestone:false}).some(a=>a.kind==='DIRECT_SKILL'&&a.rankingEligible===false);
      // The frozen optimizer carries one projected world, not a set of identity
      // worlds.  Do not run it through material unresolved identity as if its
      // midpoint were a formal sequential route.
      return {version:VERSION,resourceMode,job:identityState.job,isSequential:true,complete:false,stopReason:directPending?'PENDING_IDENTITY':'DEGRADED_IDENTITY',routeReadiness:directPending?'PENDING_IDENTITY':'DEGRADED_IDENTITY',steps:[],displaySegments:[],upgradeStepCount:0,displaySegmentCount:0,initialLevels:{...identityState.levels},finalLevels:{...identityState.levels},totalCost:{big:0,small:0},cumulativePlanGainPct:0,identityUnresolvedSharePct:identityState.unresolvedIdentitySharePct,policy:{method:'MONOTONIC_RESOURCE_FRONTIER_ROUTE_V3_DOMINANCE_BACKTRACK',identityUncertaintyNotMultiStateOptimized:true}};
    }
    const anchorPlan=buildMonotonicAnchorChain(opts,resourceMode,cfg);
    if(!anchorPlan.ready) return {...simulatePriorityRoute(opts,resourceMode,{maxSteps:Number(cfg.maxSteps)||180}),optimizerFallback:true,optimizerPolicy:anchorPlan.policy};
    const initialState=makeState(opts),initialLevels={...initialState.levels},initialTotal=stateTotalUnit(initialState)||100,defs=initialState.defs||[];
    let state=initialState,totalBig=0,totalSmall=0,uncertainSteps=0,overlapSteps=0; const steps=[];
    const initialRanking=priorityInvestmentCandidates(state,resourceMode,{formalEvidenceOnly:false}).map(x=>({...x,cost:{...(x.cost||{})}}));
    const anchors=anchorPlan.chain.slice(1); let guard=0,monotonicFailure=false;
    for(const anchor of anchors){
      const target={...anchor.targetLevels};
      if(!levelsDominate(target,state.levels,defs)){monotonicFailure=true;break;}
      while(guard++<420){
        const pending=defs.filter(c=>coreLevel(state.levels,c)<Number(target[c.coreKey]||coreLevel(state.levels,c)));
        if(!pending.length) break;
        // Milestone anchors may represent a multi-level decision, but
        // RAW execution/audit checkpoints must match actual in-game clicks.
        // Therefore every transition is expanded only through true NEXT_LEVEL
        // actions.  Endpoint value may justify committing to the stage, but no
        // Lv21->30 package is treated as one hidden resource checkpoint.
        const ranked=progressionCandidates(state,resourceMode,{formalEvidenceOnly:false});
        const allowed=ranked.filter(a=>Number(a.targetLevel)===Number(a.fromLevel)+1 && Number(a.targetLevel)<=Number(target[a.coreKey]||coreLevel(state.levels,(defs.find(c=>c.coreKey===a.coreKey)||{}))) && Number(a.targetLevel)>Number(state.levels[a.coreKey]||a.fromLevel));
        let action=allowed[0]||null;
        if(!action){
          // If every positive candidate was filtered out, advance one legal level
          // toward the anchor.  This is a feasibility bridge, not a positive ROI
          // claim, and it can never decrease a core.
          let fallback=null;
          for(const c of pending){ const from=coreLevel(state.levels,c),a=evaluateAction(c,from,from+1,state); if(!a)continue; const rc=budgetCostOf(a.cost,resourceMode); if(!fallback||rc<fallback.rc-EPS)fallback={a,rc}; }
          action=fallback?.a||null;
        }
        if(!action) break;
        const beforeLevel=Number(state.levels[action.coreKey]||action.fromLevel),others=ranked.filter(x=>x!==action),alts=others.filter(x=>rangesOverlap(action,x)).slice(0,5).map(x=>({coreKey:x.coreKey,label:x.label,fromLevel:x.fromLevel,targetLevel:x.targetLevel,resourceScoreLow:x.resourceScoreLow,resourceScoreHigh:x.resourceScoreHigh,rankingBasis:x.rankingBasis}));
        const nextLevels={...state.levels,[action.coreKey]:Number(action.targetLevel)};
        // Strict monotonicity guard.
        if(!levelsDominate(nextLevels,state.levels,defs) || !levelsDominate(target,nextLevels,defs)) break;
        const before=stateTotalUnit(state),rebuilt=rebuildProjectedStateFromLevels(opts,nextLevels); if(!rebuilt)break; state=rebuilt; const after=stateTotalUnit(state);
        totalBig+=Number(action.cost?.big)||0;totalSmall+=Number(action.cost?.small)||0;
        const sc=scoreRange(action,resourceMode),rangeOverlap=alts.length>0;if(rangeOverlap)overlapSteps++;
        if(Math.abs(Number(action.highGainPct)-Number(action.lowGainPct))>1e-10||String(action.confidence||'')!=='EXACT')uncertainSteps++;
        steps.push({...action,index:steps.length+1,fromLevel:beforeLevel,targetLevel:Number(action.targetLevel),completionOnly:false,rangeOverlap,alternativeCandidates:alts,localAppliedGainPct:before>0?(after/before-1)*100:0,cumulativePlanGainPct:initialTotal>0?(after/initialTotal-1)*100:0,cumulativeBig:totalBig,cumulativeSmall:totalSmall,resourceScoreLow:sc.low,resourceScoreHigh:sc.high,resourceScoreMid:(sc.low+sc.high)/2,remainingLevels:remainingCoreLevels(state),levelsAfter:{...state.levels},optimizerAnchorKey:anchor.key,optimizerAnchorKind:anchor.kind});
      }
    }
    const complete=allCoresMax(state),stopReason=complete?'ALL_CORES_MAX':monotonicFailure?'MONOTONIC_ROLLBACK_GUARD':'MONOTONIC_EXPANSION_INCOMPLETE',finalTotal=stateTotalUnit(state),displaySegments=compressProgressionSteps(steps,resourceMode),canonicalAllMax=simulateCanonicalAllMax(opts,cfg.canonical||{});
    const result={version:VERSION,resourceMode,job:state.job,isSequential:true,complete,stopReason,steps,displaySegments,initialRanking,upgradeStepCount:steps.length,displaySegmentCount:displaySegments.length,initialLevels,finalLevels:{...state.levels},totalCost:{big:totalBig,small:totalSmall},cumulativePlanGainPct:initialTotal>0?(finalTotal/initialTotal-1)*100:0,canonicalAllMax,uncertainSteps,overlapSteps,completionOnlySteps:0,incompleteCores:defs.filter(c=>coreLevel(state.levels,c)<30).map(c=>({coreKey:c.coreKey,label:c.label,level:coreLevel(state.levels,c),remaining:30-coreLevel(state.levels,c)})),_accuracyIndex:anchorPlan.index,optimizer:{anchorCount:anchorPlan.chain.length,anchorChain:anchorPlan.chain.map(x=>({kind:x.kind,targetLevels:{...x.targetLevels},resourceSpent:x.resourceSpent,otherSpent:x.otherSpent,gainPct:x.gainPct,sourceStepIndex:x.sourceStepIndex||0})),progressionArea:anchorPlan.progressionArea,seedProgressionArea:anchorPlan.seedProgressionArea,areaImprovement:anchorPlan.progressionArea-anchorPlan.seedProgressionArea,maxBestFoundRegret:anchorPlan.maxBestFoundRegret,totalBestFoundRegret:anchorPlan.totalBestFoundRegret,seedRoute:anchorPlan.seedRoute,searchProfile:anchorPlan.index?.searchProfile||null},policy:{method:'MONOTONIC_RESOURCE_FRONTIER_ROUTE_V3_DOMINANCE_BACKTRACK',currentStepFromLiveCalculation:true,futureStepsAreSimulation:true,componentwiseNonDecreasing:true,noRollback:true,resourceBottleneckOnly:true,otherResourceNotConstrained:true,noResourceExchangeRate:true,bestFoundNotExhaustive:true,anchorCandidatesFromAccuracyFrontier:true,fullRebuildBeforeFinalPrune:true,multipleSeedVariantsPerExactResourceCost:true,primaryObjective:'MINIMIZE_MAX_PROJECTED_REGRET_TO_BEST_FOUND_BUDGET_CURVE',actualExecutionCheckpointsAreNextLevelOnly:true,milestoneEndpointsExpandedToEveryInGameLevel:true,rebuildFromOriginalBattleEachStep:true,pathIndependentForSameLevelVector:true,note:'The optimizer may only move each core upward. Historical reallocations are backtracked to their latest legal fork and may rewrite the route only when the exact challenger branch is no-regret under the selected bottleneck resource. Trade-offs are preserved rather than forced into a unique answer.'}};
    const dominanceApplied=cfg.dominanceBacktrack===false?result:applyDominanceBacktrack(opts,result,resourceMode,cfg.dominance||{});
    if(cfg.cache!==false){if(monotonicRouteMemo.size>=6)monotonicRouteMemo.clear();monotonicRouteMemo.set(memoKey,dominanceApplied);}return dominanceApplied;
  }

  function opportunitySignature(opts){
    const compactRows=(rows)=>(rows||[]).map(r=>[r.battleCanonicalName||r.name||'',Number(r.damageShare)||0,Number(r.min)||0,Number(r.avg)||0,Number(r.max)||0,Number(r.hits)||0,Number(r.uses)||0]);
    const rows=Array.isArray(opts?.battleRows)?opts.battleRows:[],base=Array.isArray(opts?.baselineBattleRows)?opts.baselineBattleRows:[];
    const runtimeRevisions={planner:VERSION,calculator:String(root.GMSMHexaCalculatorDataV1?.schemaVersion||''),effects:String(root.GMSMSiaSkillEffectsV01?.schemaVersion||''),cost:String(root.GMSMHexaCostDataV01?.schemaVersion||root.GMSMHexaCostDataV01?.version||'')};
    return JSON.stringify({owner:String(opts?.owner?.signature||''),runtimeRevisions,job:opts?.job||'',attackType:normalizeFormalAttackType(opts?.attackType),targetType:normalizeFormalTargetType(opts?.targetType),levels:opts?.levels||{},panel:opts?.panelStats||{},def:finite(opts?.targetDefensePct)?Number(opts.targetDefensePct):null,time:finite(opts?.battleTimeSec)?Number(opts.battleTimeSec):null,rows:compactRows(rows),base:compactRows(base),anchor:opts?.battleAnchorPanelStats||{},anchorDef:finite(opts?.battleAnchorTargetDefensePct)?Number(opts.battleAnchorTargetDefensePct):null});
  }
  function analyzeOpportunity(opts={},cfg={}){
    const memoKey=opportunitySignature(opts);
    if(cfg.cache!==false && opportunityMemoValue && opportunityMemoKey===memoKey) return opportunityMemoValue;
    const state=makeState(opts);
    if(state?.ready===false){const pending=pendingStatusFromState(state);return {version:VERSION,job:state.job,candidates:[],groups:{advantage:[],overlap:[],alternative:[],model:[]},recommendation:{status:pending,supportedCandidates:[]},search:{frontierSize:0,frontierSizeTotal:0,explored:0,pruned:0,searchLimited:false,rebuilds:0,excludedCoreIndexes:0,cached:false,formalActionCount:0,modelActionCount:0},levelGate:state.levelGate,blocker:state.blocker};}
    const actions=candidateActions(state,{includeNext:true,includeMilestone:true,allMilestones:true}).filter(a=>Number(a.highGainPct)>EPS);
    const formalActions=actions.filter(a=>a.formalEvidenceEligible!==false);
    const modelActions=actions.filter(a=>a.formalEvidenceEligible===false);
    const indexByExcludedCore=new Map();
    // Formal alternatives are built only from formal Evidence actions.  A TIME_BUFF
    // model estimate may still be shown to the player, but it cannot make another
    // core win/lose an Evidence-only comparison.
    const indexFor=(coreKey)=>{ const k=String(coreKey||''); if(!indexByExcludedCore.has(k)) indexByExcludedCore.set(k,buildDualBudgetIndex(opts,formalActions,{...cfg,excludeCoreKey:k,formalEvidenceOnly:true})); return indexByExcludedCore.get(k); };
    const out=[];
    for(const a of formalActions){
      const c=dualCostOf(a),index=indexFor(a.coreKey);
      const bestOther=bestDualAllocation(index,c.big,c.small,{topK:cfg.topK||24});
      const candidateLow=Math.max(0,Math.min(Number(a.lowGainPct)||0,Number(a.highGainPct)||0)),candidateHigh=Math.max(candidateLow,Number(a.highGainPct)||0);
      const alternativeLow=Math.max(0,Number(bestOther.evaluatedBestLowPct)||0),alternativeHigh=Math.max(alternativeLow,Number(bestOther.evaluatedBestHighPct)||0);
      let comparisonStatus='RANGE_OVERLAP';
      if(candidateLow>alternativeHigh+EPS) comparisonStatus='CANDIDATE_ADVANTAGE';
      else if(candidateHigh<alternativeLow-EPS) comparisonStatus='ALTERNATIVE_ADVANTAGE';
      const differenceLowPct=candidateLow-alternativeHigh,differenceHighPct=candidateHigh-alternativeLow;
      const milestone=[10,20,30].includes(Number(a.targetLevel))&&Number(a.targetLevel)>Number(a.fromLevel)+1;
      out.push({...a,candidateType:milestone?'MILESTONE':'NEXT_LEVEL',bestOther,comparisonStatus,differenceLowPct,differenceHighPct,alternativeLowGainPct:alternativeLow,alternativeHighGainPct:alternativeHigh,formalAlternativePool:'FORMAL_EVIDENCE_ONLY'});
    }
    for(const a of modelActions){
      const milestone=[10,20,30].includes(Number(a.targetLevel))&&Number(a.targetLevel)>Number(a.fromLevel)+1;
      out.push({...a,candidateType:milestone?'MILESTONE':'NEXT_LEVEL',bestOther:null,comparisonStatus:'MODEL_ONLY',differenceLowPct:null,differenceHighPct:null,alternativeLowGainPct:null,alternativeHighGainPct:null,formalAlternativePool:'NOT_APPLICABLE'});
    }
    // Do not manufacture a single 1..N ranking across different resource packages.
    // Formal groups use only Evidence-eligible actions; model-only estimates are a
    // separate reference group and cannot change formal wins/losses.
    const order={CANDIDATE_ADVANTAGE:0,RANGE_OVERLAP:1,ALTERNATIVE_ADVANTAGE:2,MODEL_ONLY:3};
    out.sort((a,b)=>(order[a.comparisonStatus]??9)-(order[b.comparisonStatus]??9)||Number(a.candidateType==='MILESTONE')-Number(b.candidateType==='MILESTONE')||String(a.label).localeCompare(String(b.label))||Number(a.targetLevel)-Number(b.targetLevel));
    const groups={advantage:out.filter(x=>x.comparisonStatus==='CANDIDATE_ADVANTAGE'),overlap:out.filter(x=>x.comparisonStatus==='RANGE_OVERLAP'),alternative:out.filter(x=>x.comparisonStatus==='ALTERNATIVE_ADVANTAGE'),model:out.filter(x=>x.comparisonStatus==='MODEL_ONLY')};
    const result={version:VERSION,job:state.job,candidates:out,groups,recommendation:{status:groups.advantage.length?'SUPPORTED_ADVANTAGE_EXISTS':groups.overlap.length?'ONLY_OVERLAP':groups.alternative.length?'ALTERNATIVES_DOMINATE':'NO_FORMAL_CANDIDATE',supportedCandidates:groups.advantage},search:(()=>{const xs=[...indexByExcludedCore.values()];return {frontierSize:Math.max(0,...xs.map(x=>x.frontier.length)),frontierSizeTotal:xs.reduce((n,x)=>n+x.frontier.length,0),explored:xs.reduce((n,x)=>n+x.explored,0),pruned:xs.reduce((n,x)=>n+x.pruned,0),searchLimited:xs.some(x=>x.limited),rebuilds:xs.reduce((n,x)=>n+x.rebuildCache.size,0),excludedCoreIndexes:xs.length,cached:false,formalActionCount:formalActions.length,modelActionCount:modelActions.length};})(),policy:{method:'DUAL_RESOURCE_EVIDENCE_OPPORTUNITY_V3',candidateTargets:'NEXT_PLUS_ALL_FUTURE_10_20_30',twoResourcesNoExchangeRate:true,comparison:'SUPPORTED_FORMAL_CANDIDATE_BOUNDS_VS_FORMAL_EVIDENCE_ALTERNATIVE_BOUNDS_WITH_SAME_OR_LESS_BIG_AND_SMALL',formalConclusionRule:'LOWER_GT_ALT_UPPER__OR__UPPER_LT_ALT_LOWER__ELSE_OVERLAP',singleGlobalRanking:false,relativeEfficiencyScore:false,sourceBackedEnhancementMilestones:true,browserParetoPruning:true,memoizedByBattlePanelLevels:true,noRetentionCurve:true,noInventedGameParameter:true,modelEstimateExcludedFromFormalVerdict:true,modelEstimateKinds:['TIME_BUFF'],claimScope:'EVALUATED_FORMAL_ALTERNATIVES_ONLY'}};
    if(cfg.cache!==false){opportunityMemoKey=memoKey;opportunityMemoValue=result;}
    return result;
  }

  function route(opts={},mode='big'){ const a=analyzeMode(opts,mode),progression=simulateToMax(opts,mode); return {lens:a.resourceMode,steps:a.candidates,isSequential:false,recommendation:a.recommendation,progression}; }
  function partialCapCalibration(row,commonCap,baselineRow=null){
    const cap=Number(commonCap)>0?Number(commonCap):Number(row?.projectedCap),burst=classifyCapPressure(row,cap),base=baselineRow?rowStats(baselineRow):null;
    return {ready:burst.code!=='UNKNOWN',mode:baselineRow?'DUAL_BATTLE_CLASSIFICATION':'SINGLE_BATTLE_CLASSIFICATION',severity:burst.code,label:burst.label,avgCapRatio:burst.avgCapRatio,avg:burst.avg,min:burst.min,max:burst.max,cap:burst.cap,baselineReady:Boolean(base),baselineAvg:base?.avg??null,baselineMin:base?.min??null,baselineMax:base?.max??null,reason:'CLASSIFICATION_ONLY_NO_RETENTION_CURVE'};
  }
  return {VERSION,CONTRIBUTION_UNIVERSE_VERSION,fullBurstRows,contributionScopeSummary,OPEN_EVIDENCE_MAX,NEAR_CAP_EVIDENCE_MIN,makeState,candidateActions,progressionCandidates,priorityInvestmentCandidates,evaluateAction,applyAction,applyActionProjected,rebuildProjectedStateFromLevels,simulatePriorityRoute,buildMonotonicAnchorChain,buildResourceAccuracyIndex,bestAccuracyResourceAllocation,simulateMonotonicRoute,applyDominanceBacktrack,classifyHistoricalDominance,auditPriorityRoute,auditRouteBudgets,simulateToMax,simulateCanonicalAllMax,optimizeBudget,analyzeOpportunity,buildDualBudgetIndex,bestDualAllocation,bestResourceAllocation,milestoneTargets,compressProgressionSteps,route,analyzeMode,analyze,nextMilestone,normalizeResourceMode,normalizeFormalAttackType,selectFormalAttackPct,normalizeFormalTargetType,selectFormalTargetContext,rowStats,rowCapCode,classifyCapPressure,clippedAverageBounds,projectObservedCap,inferredTotalIEDFromObservedCap,exactCapForRow,partialCapCalibration,skillDamageFormulaScale,scoreRange,rangesOverlap,topOverlapGroup,formalRecommendationStatus};
});

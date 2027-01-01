/*
 * Package C2 — Defense / IED / Effective Cap Single Truth.
 *
 * This module is intentionally small and formula-only.  It keeps UNKNOWN as
 * UNKNOWN, preserves the DEF=0 mathematical shortcut, and provides the reverse
 * target-defense diagnostic used to detect a Battle/BOSS context mismatch.
 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GMSMDefenseContextV02=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';

  const VERSION='0.2.0';
  const finite=v=>v!==null&&v!==''&&typeof v!=='undefined'&&Number.isFinite(Number(v));
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,Number(v)));
  const pct=v=>Number(v)/100;

  function combineIEDPct(values){
    let remain=1;
    for(const raw of values||[]){
      if(!finite(raw)) continue;
      remain*=1-clamp(pct(raw),0,1);
    }
    return (1-remain)*100;
  }

  function defenseFactor(targetDefensePct,totalIEDPct){
    if(!finite(targetDefensePct)||!finite(totalIEDPct)) return null;
    const def=Math.max(0,pct(targetDefensePct)),ied=clamp(pct(totalIEDPct),0,1);
    return Math.max(0,1-def*(1-ied));
  }

  function normalizedUnknownRequired(ctx){
    const list=Array.isArray(ctx?.requiredIEDSources)?ctx.requiredIEDSources:[];
    return list.filter(source=>{
      const state=String(source?.state||'KNOWN').toUpperCase();
      return state!=='KNOWN' || !finite(source?.valuePct);
    }).map(source=>({label:String(source?.label||'IED來源'),state:String(source?.state||'UNKNOWN'),reason:String(source?.reason||'UNKNOWN_SOURCE')}));
  }

  function evaluateLegacy(ctx={}){
    const vals=ctx.values||{};
    const targetDefensePct=finite(ctx.targetDefensePct)?Number(ctx.targetDefensePct):null;
    const panelIEDPct=finite(vals.iedPct)?Number(vals.iedPct):null;
    const skillIEDPct=finite(ctx.skillIEDPct)?Number(ctx.skillIEDPct):0;
    const extraIEDSourcesPct=Array.isArray(ctx.extraIEDSourcesPct)?ctx.extraIEDSourcesPct.filter(finite).map(Number):[];
    const unknownRequiredIEDSources=normalizedUnknownRequired(ctx);
    const maxDamage=finite(vals.maxDamage)?Number(vals.maxDamage):null;
    const defenseKnown=targetDefensePct!==null;
    const panelIEDKnown=panelIEDPct!==null;
    const requiredIEDReady=unknownRequiredIEDSources.length===0;

    // total IED is independent from target DEF.  Preserve it when all its own
    // dependencies are known even if the BOSS/target defense is not selected.
    const totalIEDPct=(panelIEDKnown&&requiredIEDReady)
      ? combineIEDPct([panelIEDPct,skillIEDPct,...extraIEDSourcesPct])
      : null;

    if(!defenseKnown){
      return {version:VERSION,targetDefensePct:null,defenseKnown:false,panelIEDPct,panelIEDKnown,skillIEDPct,extraIEDSourcesPct,unknownRequiredIEDSources,totalIEDPct,factor:null,maxDamage,effectiveCap:null,capAvailability:'PENDING_TARGET_DEFENSE'};
    }

    // DEF=0 mathematically removes all IED dependencies from the cap itself.
    if(targetDefensePct===0){
      return {version:VERSION,targetDefensePct,defenseKnown:true,panelIEDPct,panelIEDKnown,skillIEDPct,extraIEDSourcesPct,unknownRequiredIEDSources,totalIEDPct,factor:1,maxDamage,effectiveCap:maxDamage!==null?maxDamage:null,capAvailability:maxDamage!==null?'FULLY_AVAILABLE':'PENDING_MAX_DAMAGE'};
    }

    if(!panelIEDKnown || !requiredIEDReady){
      return {version:VERSION,targetDefensePct,defenseKnown:true,panelIEDPct,panelIEDKnown,skillIEDPct,extraIEDSourcesPct,unknownRequiredIEDSources,totalIEDPct:null,factor:null,maxDamage,effectiveCap:null,capAvailability:!panelIEDKnown?'PENDING_PANEL_IED':'PENDING_REQUIRED_IED_SOURCE'};
    }

    const factor=defenseFactor(targetDefensePct,totalIEDPct);
    const effectiveCap=(factor!==null&&maxDamage!==null)?maxDamage*factor:null;
    return {version:VERSION,targetDefensePct,defenseKnown:true,panelIEDPct,panelIEDKnown,skillIEDPct,extraIEDSourcesPct,unknownRequiredIEDSources,totalIEDPct,factor,maxDamage,effectiveCap,capAvailability:effectiveCap!==null?'FULLY_AVAILABLE':'PENDING_MAX_DAMAGE'};
  }

  function inferTargetDefense({observedCap,maxDamage,totalIEDPct}={}){
    if(!(finite(observedCap)&&Number(observedCap)>0&&finite(maxDamage)&&Number(maxDamage)>0&&finite(totalIEDPct))) return {ready:false,reason:'MISSING_INPUT',targetDefensePct:null};
    const cap=Number(observedCap),max=Number(maxDamage),ied=clamp(Number(totalIEDPct),0,100)/100;
    if(ied>=1-1e-12) return {ready:false,reason:'IED_100_UNIDENTIFIABLE',targetDefensePct:null};
    const ratio=cap/max;
    const inferred=(1-ratio)/(1-ied);
    if(!Number.isFinite(inferred)||inferred<0||inferred>1.5) return {ready:false,reason:'OUT_OF_DOMAIN',targetDefensePct:null};
    const targetDefensePct=inferred*100;
    if(targetDefensePct<0||targetDefensePct>100) return {ready:false,reason:'OUT_OF_RANGE',targetDefensePct:null};
    return {ready:true,reason:null,targetDefensePct,observedCap:cap,maxDamage:max,totalIEDPct:Number(totalIEDPct)};
  }

  function compareObservedTarget({observedCap,maxDamage,totalIEDPct,selectedDefensePct,evidenceCount=0,capTolerance=0.006,mismatchCapTolerance=0.01,defenseTolerancePct=0.75,mismatchDefensePct=1.5}={}){
    const inferred=inferTargetDefense({observedCap,maxDamage,totalIEDPct});
    if(!inferred.ready || !finite(selectedDefensePct)) return {code:'PENDING',ready:false,reason:inferred.reason||'TARGET_DEFENSE_UNKNOWN',inferredTargetDefensePct:inferred.targetDefensePct??null,selectedDefensePct:finite(selectedDefensePct)?Number(selectedDefensePct):null};
    if(Number(evidenceCount)<3) return {code:'INSUFFICIENT_EVIDENCE',ready:false,reason:'OBSERVED_CAP_EVIDENCE_TOO_SMALL',inferredTargetDefensePct:inferred.targetDefensePct,selectedDefensePct:Number(selectedDefensePct)};
    const selected=Number(selectedDefensePct),factor=defenseFactor(selected,totalIEDPct),calculatedCap=factor!==null?Number(maxDamage)*factor:null;
    const relativeCapDiff=(finite(calculatedCap)&&finite(observedCap))?Math.abs(Number(calculatedCap)-Number(observedCap))/Math.max(Math.abs(Number(calculatedCap)),Math.abs(Number(observedCap)),1):Infinity;
    const defenseDiffPct=Math.abs(selected-inferred.targetDefensePct);
    const consistent=relativeCapDiff<=capTolerance || defenseDiffPct<=defenseTolerancePct;
    const mismatch=relativeCapDiff>=mismatchCapTolerance && defenseDiffPct>=mismatchDefensePct;
    return {code:consistent?'CONSISTENT':mismatch?'MISMATCH':'REVIEW',ready:true,reason:consistent?null:mismatch?'SELECTED_TARGET_CONFLICTS_WITH_BATTLE_CAP':'TARGET_REVIEW_REQUIRED',selectedDefensePct:selected,inferredTargetDefensePct:inferred.targetDefensePct,defenseDiffPct,relativeCapDiff,observedCap:Number(observedCap),calculatedCap,totalIEDPct:Number(totalIEDPct),evidenceCount:Number(evidenceCount)};
  }

  return Object.freeze({VERSION,combineIEDPct,defenseFactor,evaluateLegacy,inferTargetDefense,compareObservedTarget});
});

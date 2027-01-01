/*
 * Package C3-R7 — Historical two-run Battle model alignment.
 *
 * Research basis (2026-08-25 archive):
 * - 六轉核心效益配點_實機驗證報告_v23_最終定稿
 * - MSM_Pro_v34 §16.3–16.4
 * - calculator_impact_audit
 *
 * Normal 120-second Battle Analysis does NOT require the aggregate Min/Max row
 * to look like one clean ±5% single-hit distribution.  The two-run cap
 * classification uses Full-Burst average damage against the formal per-skill
 * effective cap.  The ±5% model remains reserved for precise uncapped
 * single-hit/random calibration.
 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GMSMBattleTwoRunEvidenceV03R7=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';

  const VERSION='0.3.7';
  // These are the existing product thresholds used by the verified HEXA route
  // classifier.  C3-R7 changes ownership/usage, not these thresholds.
  const OPEN_EVIDENCE_MAX=0.85;
  const NEAR_CAP_EVIDENCE_MIN=0.95;
  const CAP_MATCH_REL=0.0025;

  const finite=v=>v!==null&&v!==''&&typeof v!=='undefined'&&Number.isFinite(Number(v));
  const rel=(a,b)=>Math.abs(Number(a)-Number(b))/Math.max(Math.abs(Number(a)),Math.abs(Number(b)),1);

  const STATE=Object.freeze({
    STABLE_CAP:'STABLE_CAP',
    NEAR_CAP:'NEAR_CAP',
    MID_CAP_RANGE:'MID_CAP_RANGE',
    OPEN:'OPEN',
    OVER_CAP_CONFLICT:'OVER_CAP_CONFLICT',
    PENDING:'PENDING'
  });

  function classifyAverageCap(input={}){
    const avg=finite(input.avg)?Number(input.avg):null;
    const cap=finite(input.effectiveCap)?Number(input.effectiveCap):null;
    if(!(avg!==null&&avg>=0&&cap!==null&&cap>0)){
      return {version:VERSION,state:STATE.PENDING,label:'等待有效上限',avgCapRatio:null,ready:false};
    }
    const ratio=avg/cap;
    if(ratio>1.005){
      return {version:VERSION,state:STATE.OVER_CAP_CONFLICT,label:'條件待核對',avgCapRatio:ratio,ready:false,avg,effectiveCap:cap};
    }
    // Stable cap uses the existing cap matching tolerance.  This is intentionally
    // strict; a 95–99% average is not silently upgraded to "stable".
    if(rel(avg,cap)<=CAP_MATCH_REL){
      return {version:VERSION,state:STATE.STABLE_CAP,label:'已穩頂',avgCapRatio:ratio,ready:true,avg,effectiveCap:cap};
    }
    if(ratio>=NEAR_CAP_EVIDENCE_MIN){
      return {version:VERSION,state:STATE.NEAR_CAP,label:'接近打頂',avgCapRatio:ratio,ready:true,avg,effectiveCap:cap};
    }
    if(ratio<=OPEN_EVIDENCE_MAX){
      return {version:VERSION,state:STATE.OPEN,label:'還沒打頂',avgCapRatio:ratio,ready:true,avg,effectiveCap:cap};
    }
    return {version:VERSION,state:STATE.MID_CAP_RANGE,label:'卡頂區間 · 以範圍計算',avgCapRatio:ratio,ready:true,avg,effectiveCap:cap};
  }

  function classifyPair(input={}){
    const baselineAvg=finite(input.baselineAvg)?Number(input.baselineAvg):null;
    const burstAvg=finite(input.burstAvg)?Number(input.burstAvg):null;
    const capResult=classifyAverageCap({avg:burstAvg,effectiveCap:input.effectiveCap});
    const burstVsBaseline=(baselineAvg!==null&&baselineAvg>0&&burstAvg!==null)?burstAvg/baselineAvg:null;
    return {...capResult,baselineAvg,burstAvg,burstVsBaseline,mode:'TWO_RUN_AVG_CAP'};
  }

  function summarize(items=[]){
    const counts={STABLE_CAP:0,NEAR_CAP:0,MID_CAP_RANGE:0,OPEN:0,OVER_CAP_CONFLICT:0,PENDING:0};
    for(const item of items||[]){
      const state=String(item?.state||STATE.PENDING);
      if(Object.prototype.hasOwnProperty.call(counts,state)) counts[state]++;
    }
    return {version:VERSION,mode:'TWO_RUN_AVG_CAP',evaluatedCount:(items||[]).length,counts};
  }

  return Object.freeze({VERSION,STATE,OPEN_EVIDENCE_MAX,NEAR_CAP_EVIDENCE_MIN,CAP_MATCH_REL,classifyAverageCap,classifyPair,summarize});
});

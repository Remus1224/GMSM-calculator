/*
 * Package C3 — Battle Evidence Separation / Calibration Safety.
 *
 * Raw Battle observations are not the same thing as a validated uncapped D.
 * This pure module classifies whether a row is only an observation/candidate,
 * is blocked by cap/context evidence, or is safe enough to publish as a
 * validated uncapped calibration input for Damage Compare.
 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GMSMBattleEvidenceV03=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';

  const VERSION='0.3.1-RC2';
  const STATE=Object.freeze({
    OBSERVATION_ONLY:'OBSERVATION_ONLY',
    CANDIDATE_UNCAPPED:'CANDIDATE_UNCAPPED',
    VALIDATED_UNCAPPED:'VALIDATED_UNCAPPED',
    BLOCKED:'BLOCKED'
  });
  const finite=v=>v!==null&&v!==''&&typeof v!=='undefined'&&Number.isFinite(Number(v));

  function classifyCalibration(input={}){
    const min=Number(input.min),max=Number(input.max),avg=finite(input.avg)?Number(input.avg):null,hits=finite(input.hits)?Number(input.hits):null;
    if(!(Number.isFinite(min)&&Number.isFinite(max)&&min>0&&max>=min)){
      return {version:VERSION,state:STATE.BLOCKED,canAutoCalibrate:false,reason:'INVALID_DAMAGE_RANGE',label:'資料不足',middle:null,halfWidth:null};
    }
    const middle=(min+max)/2;
    const halfWidth=(max-min)/(max+min);
    const targetConsistencyCode=String(input.targetConsistencyCode||'PENDING').toUpperCase();
    if(targetConsistencyCode==='MISMATCH'){
      return {version:VERSION,state:STATE.BLOCKED,canAutoCalibrate:false,reason:'TARGET_CONTEXT_MISMATCH',label:'BOSS 條件不一致',middle,halfWidth};
    }
    if(input.observedCapReached===true){
      return {version:VERSION,state:STATE.BLOCKED,canAutoCalibrate:false,reason:'OBSERVED_CAP_REACHED',label:'觀測到傷害上限',middle,halfWidth};
    }
    if(hits!==null&&hits>0&&hits<30){
      return {version:VERSION,state:STATE.OBSERVATION_ONLY,canAutoCalibrate:false,reason:'SAMPLE_TOO_SMALL',label:'樣本偏少',middle,halfWidth};
    }
    if(halfWidth<0.025){
      return {version:VERSION,state:STATE.OBSERVATION_ONLY,canAutoCalibrate:false,reason:'RANGE_TOO_NARROW',label:'浮動過窄',middle,halfWidth};
    }
    if(halfWidth>0.075){
      return {version:VERSION,state:STATE.BLOCKED,canAutoCalibrate:false,reason:'RANGE_TOO_WIDE',label:'浮動過寬',middle,halfWidth};
    }

    if(hits===null||!Number.isInteger(hits)||hits<50){
      return {version:VERSION,state:STATE.OBSERVATION_ONLY,canAutoCalibrate:false,reason:'SAMPLE_METADATA_REQUIRED',label:'樣本資訊不足',middle,halfWidth};
    }
    const highDistribution=halfWidth>=0.04&&halfWidth<=0.06&&hits>=50;
    if(!highDistribution){
      return {version:VERSION,state:STATE.CANDIDATE_UNCAPPED,canAutoCalibrate:false,reason:'DISTRIBUTION_CANDIDATE_ONLY',label:'候選未卡頂 · 待驗證',middle,halfWidth};
    }
    if(input.controlledEvidence!==true){
      return {version:VERSION,state:STATE.CANDIDATE_UNCAPPED,canAutoCalibrate:false,reason:'CONTROLLED_EVIDENCE_REQUIRED',label:'候選未卡頂 · 缺受控條件證據',middle,halfWidth};
    }

    const cap=finite(input.formalCap)?Number(input.formalCap):null;
    const capKind=String(input.capKind||'UNKNOWN').toUpperCase();
    if(!(cap!==null&&cap>0&&['EXACT','LOWER_BOUND'].includes(capKind))){
      return {version:VERSION,state:STATE.CANDIDATE_UNCAPPED,canAutoCalibrate:false,reason:'FORMAL_CAP_NOT_READY',label:'候選未卡頂 · 缺正式上限',middle,halfWidth,formalCap:null,capKind};
    }

    // A row at/near the formal cap cannot establish an uncapped D.  A row over
    // a claimed exact/lower-bound cap is a formula/context conflict, also not D.
    if(max>cap*1.03){
      return {version:VERSION,state:STATE.BLOCKED,canAutoCalibrate:false,reason:'OBSERVED_OVER_FORMAL_CAP',label:'公式條件待核對',middle,halfWidth,formalCap:cap,capKind};
    }
    if(max>=cap*0.985){
      return {version:VERSION,state:STATE.BLOCKED,canAutoCalibrate:false,reason:'NEAR_FORMAL_CAP',label:'接近有效上限',middle,halfWidth,formalCap:cap,capKind};
    }

    // The existing combat model uses approximately 0.95..1.05 random spread.
    // To publish D, the formal cap (or a mathematically safe lower bound on it)
    // must still sit above the modeled upper endpoint with a small safety margin.
    const modeledUpper=middle*1.05;
    const requiredCap=modeledUpper*1.005;
    if(cap<requiredCap){
      return {version:VERSION,state:STATE.CANDIDATE_UNCAPPED,canAutoCalibrate:false,reason:'INSUFFICIENT_CAP_HEADROOM',label:'候選未卡頂 · 上限餘裕不足',middle,halfWidth,formalCap:cap,capKind,modeledUpper,requiredCap};
    }

    return {
      version:VERSION,state:STATE.VALIDATED_UNCAPPED,canAutoCalibrate:true,reason:null,label:'已驗證未卡頂',
      middle,halfWidth,formalCap:cap,capKind,modeledUpper,requiredCap,
      evidence:{hits,avg,distribution:'RANDOM_095_105',capHeadroomPct:(cap/modeledUpper-1)*100}
    };
  }

  return Object.freeze({VERSION,STATE,classifyCalibration});
});

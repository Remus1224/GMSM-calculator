/*
 * Package C3-R1 — automatic Battle baseline calibration selection.
 *
 * The player never chooses or enters D in the normal product flow.  This pure
 * selector receives only rows that have already gone through the C3 evidence
 * classifier and chooses the strongest VALIDATED_UNCAPPED baseline evidence.
 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GMSMBattleCalibrationAutoV03R1=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';

  const VERSION='0.3.1';
  const finite=v=>v!==null&&v!==''&&typeof v!=='undefined'&&Number.isFinite(Number(v));

  function normalizedCandidate(item,index){
    const evidenceState=String(item?.evidenceState||item?.assessment?.calibrationEvidence?.state||'');
    const middle=finite(item?.middle)?Number(item.middle):Number(item?.assessment?.middle);
    const hits=finite(item?.hits)?Number(item.hits):0;
    const sharePct=finite(item?.sharePct)?Number(item.sharePct):0;
    const headroom=finite(item?.capHeadroomPct)?Number(item.capHeadroomPct):Number(item?.assessment?.calibrationEvidence?.evidence?.capHeadroomPct||0);
    return {
      index:Number.isFinite(Number(item?.index))?Number(item.index):index,
      skillName:String(item?.skillName||''),
      evidenceState,middle,hits,sharePct,capHeadroomPct:Number.isFinite(headroom)?headroom:0,
      assessment:item?.assessment||null,
      row:item?.row||null
    };
  }

  function compare(a,b){
    // Sample strength is primary.  Damage share breaks ties in favor of a row
    // that contributes materially to the observed fight.  Cap headroom is the
    // final deterministic tie-breaker among already-validated evidence.
    if(b.hits!==a.hits) return b.hits-a.hits;
    if(b.sharePct!==a.sharePct) return b.sharePct-a.sharePct;
    if(b.capHeadroomPct!==a.capHeadroomPct) return b.capHeadroomPct-a.capHeadroomPct;
    return a.index-b.index;
  }

  function chooseBestValidated(items=[]){
    const all=(items||[]).map(normalizedCandidate);
    const validated=all.filter(x=>x.evidenceState==='VALIDATED_UNCAPPED'&&Number.isFinite(x.middle)&&x.middle>0).sort(compare);
    const best=validated[0]||null;
    return {
      version:VERSION,
      status:best?'SELECTED':'NO_VALIDATED_BASELINE',
      best,
      validatedCount:validated.length,
      candidateCount:all.filter(x=>x.evidenceState==='CANDIDATE_UNCAPPED'||x.evidenceState==='OBSERVATION_ONLY').length,
      blockedCount:all.filter(x=>x.evidenceState==='BLOCKED').length,
      evaluatedCount:all.length
    };
  }

  return Object.freeze({VERSION,chooseBestValidated});
});

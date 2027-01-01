/*
 * Package C3-R7 — precise-random calibration audit.
 *
 * This audit ONLY answers whether a row is suitable for the strict ±5% single-
 * hit calibration/D path.  Failure here does NOT invalidate the normal
 * 120-second two-run Avg/effective-cap model.
 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GMSMBattleBaselineAuditV03R7=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const VERSION='0.3.7';
  const REASONS=Object.freeze({
    VALIDATED_UNCAPPED:{label:'精確 ±5% 校準可用',group:'PRECISION_D',tone:'ok'},
    SAMPLE_TOO_SMALL:{label:'精確校準樣本不足',group:'PRECISION_D',tone:'warn'},
    RANGE_TOO_NARROW:{label:'不適合精確 ±5% 校準',group:'PRECISION_D',tone:'neutral'},
    RANGE_TOO_WIDE:{label:'不適合精確 ±5% 校準',group:'PRECISION_D',tone:'neutral'},
    DISTRIBUTION_CANDIDATE_ONLY:{label:'精確 ±5% 校準證據不足',group:'PRECISION_D',tone:'neutral'},
    FORMAL_CAP_NOT_READY:{label:'精確校準缺正式有效上限',group:'CAP',tone:'warn'},
    INSUFFICIENT_CAP_HEADROOM:{label:'精確校準上限餘裕不足',group:'CAP',tone:'warn'},
    NEAR_FORMAL_CAP:{label:'不作未卡頂精確校準',group:'CAP',tone:'neutral'},
    OBSERVED_OVER_FORMAL_CAP:{label:'實測超過目前公式上限',group:'CONTEXT',tone:'danger'},
    OBSERVED_CAP_REACHED:{label:'不作未卡頂精確校準',group:'CAP',tone:'neutral'},
    TARGET_CONTEXT_MISMATCH:{label:'BOSS 條件不一致',group:'CONTEXT',tone:'danger'},
    INVALID_DAMAGE_RANGE:{label:'傷害資料不足',group:'DATA',tone:'danger'},
    C3_CLASSIFIER_UNAVAILABLE:{label:'精確校準驗證器未載入',group:'SYSTEM',tone:'danger'},
    ASSESSMENT_BLOCKED:{label:'目前不可作精確單段校準',group:'OTHER',tone:'warn'}
  });
  const finite=v=>v!==null&&v!==''&&typeof v!=='undefined'&&Number.isFinite(Number(v));
  function reasonCode(item={}){
    const a=item.assessment||{},ce=a.calibrationEvidence||{};
    if(ce.reason) return String(ce.reason);
    if(String(ce.state||'')==='VALIDATED_UNCAPPED'||a.usable===true) return 'VALIDATED_UNCAPPED';
    if(String(a?.targetConsistency?.code||'').toUpperCase()==='MISMATCH') return 'TARGET_CONTEXT_MISMATCH';
    const label=String(a.label||''),reason=String(a.reason||'');
    if(/FULL CAP|PARTIAL CAP|共同上限|疑似穩頂|疑似卡頂|穩頂|卡頂區間/.test(label)) return 'OBSERVED_CAP_REACHED';
    if(/公式上限待補技能效果/.test(label)||/實測.*高於.*有效最大傷害/.test(reason)) return 'OBSERVED_OVER_FORMAL_CAP';
    if(/資料不足/.test(label)||/缺少有效的最大／最小/.test(reason)) return 'INVALID_DAMAGE_RANGE';
    return 'ASSESSMENT_BLOCKED';
  }
  function auditRow(item={},index=0){
    const a=item.assessment||{},ce=a.calibrationEvidence||{},row=item.row||{};
    const code=reasonCode(item),meta=REASONS[code]||{label:code,group:'OTHER',tone:'warn'};
    const min=finite(row.min)?Number(row.min):null,max=finite(row.max)?Number(row.max):null,avg=finite(row.avg)?Number(row.avg):null;
    const hits=finite(item.hits)?Number(item.hits):(finite(row.hits)?Number(row.hits):null);
    const sharePct=finite(item.sharePct)?Number(item.sharePct):(finite(row.sessionSharePct)?Number(row.sessionSharePct):finite(row.sharePct)?Number(row.sharePct):null);
    const middle=finite(item.middle)?Number(item.middle):(finite(a.middle)?Number(a.middle):(min!==null&&max!==null?(min+max)/2:null));
    const halfWidth=finite(ce.halfWidth)?Number(ce.halfWidth):(finite(a.halfWidth)?Number(a.halfWidth):(min!==null&&max!==null&&max+min>0?(max-min)/(max+min):null));
    const formalCap=finite(ce.formalCap)?Number(ce.formalCap):finite(ce?.capEvidence?.cap)?Number(ce.capEvidence.cap):finite(a.effectiveCap)?Number(a.effectiveCap):null;
    const capHeadroomPct=finite(ce?.evidence?.capHeadroomPct)?Number(ce.evidence.capHeadroomPct):finite(item.capHeadroomPct)?Number(item.capHeadroomPct):null;
    const state=String(ce.state||item.evidenceState||(a.usable?'VALIDATED_UNCAPPED':'BLOCKED'));
    return {index:Number.isFinite(Number(item.index))?Number(item.index):index,skillName:String(item.skillName||row.battleCanonicalName||row.rawName||`技能 ${index+1}`),state,reasonCode:code,reasonLabel:meta.label,reasonGroup:meta.group,tone:meta.tone,min,max,avg,hits,sharePct,middle,halfWidth,halfWidthPct:halfWidth===null?null:halfWidth*100,formalCap,capHeadroomPct,assessmentLabel:String(a.label||''),assessmentReason:String(a.reason||''),twoRunStillEligible:!['TARGET_CONTEXT_MISMATCH','INVALID_DAMAGE_RANGE','OBSERVED_OVER_FORMAL_CAP'].includes(code)};
  }
  function summarize(rows=[]){
    const map=new Map();
    for(const row of rows){
      const code=row.reasonCode||'ASSESSMENT_BLOCKED',meta=REASONS[code]||{label:code,group:'OTHER',tone:'warn'},cur=map.get(code)||{code,label:meta.label,group:meta.group,tone:meta.tone,count:0};
      cur.count++;map.set(code,cur);
    }
    return [...map.values()].sort((a,b)=>b.count-a.count||a.label.localeCompare(b.label,'zh-Hant'));
  }
  function auditRows(items=[]){
    const rows=(items||[]).map(auditRow),reasonCounts=summarize(rows);
    const validatedCount=rows.filter(r=>r.state==='VALIDATED_UNCAPPED').length;
    const candidateCount=rows.filter(r=>['CANDIDATE_UNCAPPED','OBSERVATION_ONLY'].includes(r.state)).length;
    const blockedCount=rows.filter(r=>r.state==='BLOCKED').length;
    return {version:VERSION,scope:'PRECISE_RANDOM_D_ONLY',evaluatedCount:rows.length,validatedCount,candidateCount,blockedCount,reasonCounts,rows,dominantReasons:reasonCounts.filter(x=>x.code!=='VALIDATED_UNCAPPED').slice(0,3)};
  }
  function reasonMeta(code){ return REASONS[String(code||'')]||{label:String(code||'未知原因'),group:'OTHER',tone:'warn'}; }
  return Object.freeze({VERSION,REASONS,reasonCode,auditRow,auditRows,reasonMeta});
});

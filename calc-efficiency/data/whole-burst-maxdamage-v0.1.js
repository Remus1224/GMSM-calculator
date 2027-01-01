(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  root.GMSMWholeBurstMaxDamageV01=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const VERSION='WHOLE_BURST_MAX_DAMAGE_V1_RC2';
  const CAP_TOUCH_REL=0.0025;
  const finite=v=>v!==null&&v!==''&&v!==undefined&&Number.isFinite(Number(v));
  const rel=(a,b)=>finite(a)&&finite(b)?Math.abs(Number(a)-Number(b))/Math.max(Math.abs(Number(a)),Math.abs(Number(b)),1):Infinity;
  const sum=(rows,key)=>rows.reduce((total,row)=>total+Number(row[key]||0),0);

  // This deliberately consumes only source-backed numeric rows. Canonical identity
  // and Hits are not numeric-existence requirements for the FULL_BURST universe.
  function numericRow(row){
    if(!finite(row?.damageShare)||!finite(row?.min)||!finite(row?.avg)||!finite(row?.max)) return false;
    const share=Number(row?.damageShare);
    const min=Number(row?.min),avg=Number(row?.avg),max=Number(row?.max);
    return Number.isFinite(share)&&share>=0&&Number.isFinite(min)&&min>=0&&Number.isFinite(avg)&&avg>=0&&Number.isFinite(max)&&max>=0&&max>=min&&avg>=min&&avg<=max;
  }
  function capState(row,observedCap){
    const min=Number(row.min),avg=Number(row.avg),max=Number(row.max),hits=finite(row.hits)?Number(row.hits):NaN;
    const flat=rel(min,max)<=CAP_TOUCH_REL&&rel(avg,max)<=CAP_TOUCH_REL&&(!Number.isFinite(hits)||hits>=5);
    if(flat) return 'STABLE_CAP';
    // A session-wide common cap is diagnostic only; it cannot prove this row's
    // ceiling. Without per-row formal/same-skill evidence, remain UNKNOWN.
    return 'UNKNOWN';
  }
  function unavailable(code,extra={}){ return {version:VERSION,ready:false,status:code,...extra}; }

  function evaluate(input={}){
    if(input.simulationStatus==='SIMULATION_VALUE_REQUIRED'||input.simulationStatus==='SIMULATION_VALUE_INVALID') return unavailable(input.simulationStatus);
    if(input.role!=='FULL_BURST') return unavailable('NO_FULL_BURST');
    const all=Array.isArray(input.rows)?input.rows:[];
    if(!all.length) return unavailable('NO_FULL_BURST');
    const universeSharePct=sum(all,'damageShare');
    const eligible=all.filter(numericRow);
    const numericSharePct=sum(eligible,'damageShare');
    const coveragePct=Number.isFinite(Number(input.coveragePct))?Number(input.coveragePct):null;
    const effectiveMaxDamage=Number(input.effectiveCalculationMaxDamage);
    if(!Number.isFinite(effectiveMaxDamage)) return unavailable('EFFECTIVE_MAX_DAMAGE_UNKNOWN',{universeSharePct,numericSharePct,coveragePct});
    if(effectiveMaxDamage===0) return unavailable('EFFECTIVE_MAX_DAMAGE_ZERO',{universeSharePct,numericSharePct,coveragePct});
    const beforeCap=Number(input.beforeEffectiveCap),afterCap=Number(input.afterEffectiveCap);
    if(!(beforeCap>0&&afterCap>=beforeCap)) return unavailable('EFFECTIVE_CAP_UNAVAILABLE',{universeSharePct,numericSharePct,coveragePct});
    if(!eligible.length) return unavailable('NO_NUMERIC_FULL_BURST_ROWS',{universeSharePct,numericSharePct,coveragePct});
    const observedCap=Number(input.observedCap);
    const capRatio=afterCap/beforeCap;
    const capUpperGainPct=(capRatio-1)*100;
    const capMath=input.capMath;
    const rows=eligible.map(row=>{
      const state=capState(row,observedCap);
      // capGainRange is the existing validated clipped-hit primitive. With only
      // Min/Avg/Max summaries, it supplies a conservative outcome envelope; no
      // synthetic per-row D or center estimate is introduced here.
      const envelope=capMath?.capGainRange&&capMath?.RANDOM_MIN
        ? capMath.capGainRange(beforeCap/Number(capMath.RANDOM_MIN),beforeCap,beforeCap/Number(capMath.RANDOM_MIN),afterCap)
        : null;
      const lowGainPct=0;
      const highGainPct=(state==='PROVEN_UNCAPPED'?0:capUpperGainPct);
      return {sourceId:String(row.sourceId||''),identityResolved:Boolean(row.battleCanonicalName),damageShare:Number(row.damageShare),state,hasHits:finite(row.hits),lowGainPct,highGainPct,validatedEnvelope:envelope?{minGainPct:Number(envelope.minGainPct),maxGainPct:Number(envelope.maxGainPct)}:null};
    });
    const lowGainPct=rows.reduce((total,row)=>total+row.damageShare*row.lowGainPct/100,0);
    const highGainPct=rows.reduce((total,row)=>total+row.damageShare*row.highGainPct/100,0);
    const stableCapSharePct=sum(rows.filter(row=>row.state==='STABLE_CAP'),'damageShare');
    const partialCapSharePct=sum(rows.filter(row=>row.state==='PARTIAL_CAP'),'damageShare');
    const openSharePct=sum(rows.filter(row=>row.state==='PROVEN_UNCAPPED'),'damageShare');
    const unknownCapSharePct=sum(rows.filter(row=>row.state==='UNKNOWN'),'damageShare');
    const unresolvedSharePct=sum(rows.filter(row=>!row.identityResolved),'damageShare');
    const missingHitsSharePct=sum(rows.filter(row=>!row.hasHits),'damageShare');
    const numericUniverseComplete=numericSharePct>=98&&((coveragePct===null)||coveragePct>=98);
    return {version:VERSION,ready:true,status:numericUniverseComplete?'READY':'PARTIAL_NUMERIC_UNIVERSE',estimateKind:Math.abs(highGainPct-lowGainPct)<1e-12?'POINT_ESTIMATE':'RANGE_ESTIMATE',effectiveCalculationMaxDamage:effectiveMaxDamage,beforeEffectiveCap:beforeCap,afterEffectiveCap:afterCap,universeSharePct,numericSharePct,coveragePct,lowGainPct,highGainPct,stableCapSharePct,partialCapSharePct,openSharePct,unknownCapSharePct,unresolvedSharePct,missingHitsSharePct,rowCount:rows.length,rows};
  }
  return {VERSION,CAP_TOUCH_REL,numericRow,capState,evaluate};
});

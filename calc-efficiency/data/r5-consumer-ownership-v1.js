/* R5-P4/P8 — deterministic owner signatures for derived consumers. */
(function(root,factory){
  let repos=null;if(typeof module==='object'&&module.exports)repos=require('./r5-state-repositories-v1.js');else repos=root.GMSMR5StateRepositoriesV1;
  const api=factory(repos);if(typeof module==='object'&&module.exports)module.exports=api;else root.GMSMR5ConsumerOwnershipV1=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(r5){
  'use strict';
  if(!r5)throw new Error('GMSMR5StateRepositoriesV1 is required');
  const token=(kind,payload)=>r5.makeOwnerToken(kind,payload||{});
  function routeOwner({characterSlotId,jobInternal,currentRevision,currentSignature,currentStateSignature='',fullBurstRef,pairRef=null,annotationSignature='',effectSchema='',datasetRevision='',modelRevision='',targetSignature=''}={}){
    return token('R5_ROUTE_OWNER_V2',{characterSlotId:characterSlotId??null,jobInternal:jobInternal??null,currentRevision:currentRevision??null,currentSignature:currentSignature??'',currentStateSignature:String(currentStateSignature||''),fullBurstRef:fullBurstRef??null,pairRef:pairRef??null,annotationSignature:String(annotationSignature||''),effectSchema:String(effectSchema||''),datasetRevision:String(datasetRevision||''),modelRevision:String(modelRevision||''),targetSignature:String(targetSignature||'')});
  }
  function calibrationOwner({pairRef,baselineRef,fullBurstRef,contextSignature='',annotationSignature='',algorithmRevision='',effectSchema='',datasetRevision=''}={}){
    return token('R5_CALIBRATION_OWNER_V2',{pairRef:pairRef??null,baselineRef:baselineRef??null,fullBurstRef:fullBurstRef??null,contextSignature:String(contextSignature||''),annotationSignature:String(annotationSignature||''),algorithmRevision:String(algorithmRevision||''),effectSchema:String(effectSchema||''),datasetRevision:String(datasetRevision||'')});
  }
  function capOwner({sessionRef,annotationSignature='',targetSignature='',formulaRevision='',pairRef=null,calibrationOwnerSignature=''}={}){
    return token('R5_CAP_OWNER_V1',{sessionRef:sessionRef??null,annotationSignature:String(annotationSignature||''),targetSignature:String(targetSignature||''),formulaRevision:String(formulaRevision||''),pairRef:pairRef??null,calibrationOwnerSignature:String(calibrationOwnerSignature||'')});
  }
  return Object.freeze({routeOwner,calibrationOwner,capOwner,same:r5.sameOwnerToken});
});

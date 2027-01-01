/*
 * RC2-R4-R3 — Initial Battle HEXA metadata backfill contract.
 *
 * This module distinguishes two very different operations:
 *   1. UNKNOWN -> KNOWN metadata completion for an already captured paired Battle.
 *   2. KNOWN -> DIFFERENT gameplay progression after the Battle happened.
 *
 * Only (1) may backfill historical Battle metadata, and only when both Battle runs
 * belong to the same explicit pair transaction and every historical KNOWN cell is
 * compatible with the newly completed Current HEXA vector.  A KNOWN conflict is
 * never overwritten.
 */
(function(root,factory){
  const current=(typeof module==='object'&&module.exports)?require('./current-hexa-state-v2.js'):root.GMSMCurrentHexaStateV2;
  const api=factory(current);
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GMSMBattleHexaMetadataBackfillV01=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(current){
  'use strict';

  const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  const norm=s=>String(s??'').trim();
  const contextState=context=>context&&typeof context==='object'&&context.state&&typeof context.state==='object'?context.state:null;

  function cell(snapshot,jobId,coreKey){
    return current?.getCell?current.getCell(snapshot,String(jobId||''),String(coreKey||'')):{state:'UNKNOWN',value:null,reason:'REPOSITORY_UNAVAILABLE'};
  }

  function signature(snapshot,jobId,coreKeys=[]){
    return JSON.stringify([...coreKeys].map(String).sort().map(coreKey=>{
      const c=cell(snapshot,jobId,coreKey),known=c?.state==='KNOWN'&&Number.isFinite(Number(c.value));
      return [coreKey,String(c?.state||'UNKNOWN'),known?Number(c.value):null];
    }));
  }

  function currentVectorState(currentState,jobId,coreKeys=[]){
    const rows=[...coreKeys].map(String).map(coreKey=>({coreKey,cell:cell(currentState,jobId,coreKey)}));
    const unknown=rows.filter(r=>r.cell?.state!=='KNOWN');
    return {complete:rows.length>0&&unknown.length===0,rows,missingKeys:unknown.map(r=>r.coreKey)};
  }

  function assessContext({context,currentState,jobId,coreKeys=[]}={}){
    const historical=contextState(context),currentView=currentVectorState(currentState,jobId,coreKeys);
    if(!currentView.complete) return {eligible:false,compatible:false,needsBackfill:false,reason:'CURRENT_HEXA_INCOMPLETE',missingCurrentKeys:currentView.missingKeys,missingHistoricalKeys:[],conflicts:[],matchedKnownKeys:[]};
    if(!historical) return {eligible:false,compatible:false,needsBackfill:false,reason:'NO_CAPTURED_HEXA_STATE',missingCurrentKeys:[],missingHistoricalKeys:[...coreKeys].map(String),conflicts:[],matchedKnownKeys:[]};
    const historicalOwner=context?.characterId??historical?.characterId??null,currentOwner=currentState?.characterId??null;
    if(historicalOwner!==null&&currentOwner!==null&&String(historicalOwner)!==String(currentOwner)){
      return {eligible:false,compatible:false,needsBackfill:false,reason:'CHARACTER_OWNER_MISMATCH',missingCurrentKeys:[],missingHistoricalKeys:[],conflicts:[{coreKey:'__character__',historicalValue:historicalOwner,currentValue:currentOwner}],matchedKnownKeys:[]};
    }
    if(context?.jobInternal&&norm(context.jobInternal)!==norm(jobId)){
      return {eligible:false,compatible:false,needsBackfill:false,reason:'JOB_OWNER_MISMATCH',missingCurrentKeys:[],missingHistoricalKeys:[],conflicts:[{coreKey:'__job__',historicalValue:context.jobInternal,currentValue:jobId}],matchedKnownKeys:[]};
    }
    const conflicts=[],missingHistoricalKeys=[],matchedKnownKeys=[];
    for(const coreKey of [...coreKeys].map(String)){
      const oldCell=cell(historical,jobId,coreKey),nowCell=cell(currentState,jobId,coreKey);
      if(oldCell?.state==='KNOWN'){
        if(nowCell?.state!=='KNOWN'||Number(oldCell.value)!==Number(nowCell.value)) conflicts.push({coreKey,historicalState:String(oldCell?.state||'UNKNOWN'),historicalValue:oldCell?.state==='KNOWN'?Number(oldCell.value):null,currentState:String(nowCell?.state||'UNKNOWN'),currentValue:nowCell?.state==='KNOWN'?Number(nowCell.value):null});
        else matchedKnownKeys.push(coreKey);
      } else missingHistoricalKeys.push(coreKey);
    }
    if(conflicts.length) return {eligible:false,compatible:false,needsBackfill:false,reason:'HISTORICAL_KNOWN_CONFLICT',missingCurrentKeys:[],missingHistoricalKeys,conflicts,matchedKnownKeys};
    return {eligible:missingHistoricalKeys.length>0,compatible:true,needsBackfill:missingHistoricalKeys.length>0,reason:missingHistoricalKeys.length?'INITIAL_METADATA_COMPLETION':'ALREADY_COMPLETE_AND_MATCHING',missingCurrentKeys:[],missingHistoricalKeys,conflicts:[],matchedKnownKeys};
  }

  function assessPair({baselineContext,activeContext,currentState,jobId,coreKeys=[],baselinePairTransactionId='',activePairTransactionId=''}={}){
    const baseId=norm(baselinePairTransactionId),activeId=norm(activePairTransactionId);
    if(!baseId||!activeId||baseId!==activeId){
      return {eligible:false,reason:'PAIR_TRANSACTION_MISMATCH',pairTransactionId:'',baseline:null,active:null};
    }
    const baseline=assessContext({context:baselineContext,currentState,jobId,coreKeys});
    const active=assessContext({context:activeContext,currentState,jobId,coreKeys});
    if(!baseline.compatible||!active.compatible){
      return {eligible:false,reason:baseline.reason==='HISTORICAL_KNOWN_CONFLICT'||active.reason==='HISTORICAL_KNOWN_CONFLICT'?'HISTORICAL_KNOWN_CONFLICT':(!baseline.compatible?baseline.reason:active.reason),pairTransactionId:baseId,baseline,active};
    }
    if(!baseline.needsBackfill&&!active.needsBackfill){
      return {eligible:false,reason:'PAIR_ALREADY_COMPLETE_AND_MATCHING',pairTransactionId:baseId,baseline,active};
    }
    return {eligible:true,reason:'INITIAL_PAIRED_METADATA_COMPLETION',pairTransactionId:baseId,baseline,active};
  }

  function backfillContext(context,currentState,{jobId,coreKeys=[],pairTransactionId='',appliedAt=null,trigger='CURRENT_HEXA_COMPLETED'}={}){
    if(!current?.serialize) throw new Error('CURRENT_HEXA_REPOSITORY_UNAVAILABLE');
    const assessment=assessContext({context,currentState,jobId,coreKeys});
    if(!assessment.compatible) throw new Error(assessment.reason||'BACKFILL_INCOMPATIBLE');
    if(!assessment.needsBackfill) return clone(context);
    const state=current.serialize(currentState),now=appliedAt||new Date().toISOString(),next=clone(context)||{};
    next.state=clone(state);
    next.jobInternal=String(jobId||next.jobInternal||'');
    next.characterId=state?.characterId??next.characterId??null;
    next.snapshotRevision=Number(state?.snapshotRevision)||0;
    next.levelSignature=signature(state,jobId,coreKeys);
    next.complete=true;
    next.knownCount=[...coreKeys].length;
    next.unknownCount=0;
    next.invalidCount=0;
    next.metadataBackfill={
      version:1,kind:'INITIAL_METADATA_COMPLETION',trigger:String(trigger||'CURRENT_HEXA_COMPLETED'),appliedAt:now,
      pairTransactionId:String(pairTransactionId||''),historicalCapturedAt:context?.capturedAt||null,
      previousLevelSignature:String(context?.levelSignature||''),previousMissingKeys:[...assessment.missingHistoricalKeys],
      preservedKnownKeys:[...assessment.matchedKnownKeys]
    };
    return next;
  }

  return Object.freeze({signature,currentVectorState,assessContext,assessPair,backfillContext});
});

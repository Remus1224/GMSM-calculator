/*
 * R5-P3/P8 — BattlePair + historical metadata runtime.
 *
 * Core rule: Current HEXA is never historical Battle evidence unless the user
 * explicitly confirms it.  Raw BattleSession evidence stays immutable; later
 * metadata is revisioned through HistoricalAnnotation + PairAssertion.
 */
(function(root,factory){
  let repos=null,currentHexa=null;
  if(typeof module==='object'&&module.exports){
    repos=require('./r5-state-repositories-v1.js');
    currentHexa=require('./current-hexa-state-v2.js');
  }else{
    repos=root.GMSMR5StateRepositoriesV1;
    currentHexa=root.GMSMCurrentHexaStateV2;
  }
  const api=factory(repos,currentHexa);
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GMSMR5BattlePairContextV1=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(r5,c1){
  'use strict';
  if(!r5)throw new Error('GMSMR5StateRepositoriesV1 is required');
  const clone=v=>r5.clone?r5.clone(v):JSON.parse(JSON.stringify(v));
  const freeze=v=>r5.deepFreeze?r5.deepFreeze(v):Object.freeze(v);
  const str=v=>String(v??'').trim();
  const FIELD_PREFIX='battleHexa.';
  const ASSERT_SAME='PAIR_BATTLE_HEXA_SAME_AS_CURRENT';
  const ASSERT_EXACT='PAIR_BATTLE_HEXA_EXACT';
  const allowedLevel=v=>Number.isInteger(Number(v))&&Number(v)>=1&&Number(v)<=30;

  function sessionRef(ref){
    if(!ref||!str(ref.sessionId)||!Number.isInteger(Number(ref.sessionRevision)))return null;
    return {sessionId:str(ref.sessionId),sessionRevision:Number(ref.sessionRevision)};
  }
  function hexaFieldPath(coreKey){return `${FIELD_PREFIX}${str(coreKey)}`;}
  function pairAssertionId(pairId,pairRevision,kind){return `assert_${str(pairId)}_${Number(pairRevision)||1}_${String(kind).toLowerCase()}`;}
  function annotationProvenance(kind,extra={}){return {kind,...clone(extra)};}
  function currentVector({snapshot,jobId,coreKeys}){
    if(!c1||!snapshot||!str(jobId)||!Array.isArray(coreKeys)||!coreKeys.length)return {ready:false,levels:{},reasons:['CURRENT_CONTEXT_UNAVAILABLE']};
    const view=c1.jobView(snapshot,jobId,coreKeys.map(coreKey=>({coreKey})));
    const vector=c1.validatedVector(view,{requiredKeys:coreKeys});
    return {ready:Boolean(vector.ready),levels:clone(vector.levels||{}),reasons:clone(vector.reasons||[]),snapshotRevision:Number(vector.snapshotRevision)||0,characterId:vector.characterId??null};
  }

  function createRuntime(options={}){
    const bundle=options.bundle;
    if(!bundle?.sessionRepository||!bundle?.annotationRepository||!bundle?.pairRepository)throw new Error('R5 repository bundle is required');
    const clock=typeof options.clock==='function'?options.clock:()=>new Date().toISOString();
    const pairBySlot=new Map();

    function getSession(ref){const r=sessionRef(ref);return r?bundle.sessionRepository.getRevision(r.sessionId,r.sessionRevision):null;}
    function ensurePair({pairId=null,characterSlotId,jobInternal,baselineSessionRef,fullBurstSessionRef}={}){
      const base=sessionRef(baselineSessionRef),burst=sessionRef(fullBurstSessionRef);
      if(!base||!burst)return null;
      const slot=str(characterSlotId),job=str(jobInternal);
      if(!slot||!job)return null;
      const key=`${slot}::${job}`;
      let existingId=pairId||pairBySlot.get(key)||null;
      let pair=existingId?bundle.pairRepository.getCurrent(existingId):null;
      if(!pair){
        pair=bundle.pairRepository.createPair({characterSlotId:slot,jobInternal:job,baselineSessionRef:base,fullBurstSessionRef:burst,status:r5.PAIR_STATUS.INCOMPLETE,assertions:[]});
      }else{
        const changed=pair.baselineSessionRef.sessionId!==base.sessionId||pair.baselineSessionRef.sessionRevision!==base.sessionRevision||pair.fullBurstSessionRef.sessionId!==burst.sessionId||pair.fullBurstSessionRef.sessionRevision!==burst.sessionRevision;
        if(changed)pair=bundle.pairRepository.revisePair(pair.pairId,{baselineSessionRef:base,fullBurstSessionRef:burst,status:r5.PAIR_STATUS.INCOMPLETE},{reason:'PAIR_SESSION_REFERENCE_CHANGED'});
      }
      pairBySlot.set(key,pair.pairId);
      return pair;
    }
    function latestCell(ref,coreKey){
      const r=sessionRef(ref);if(!r)return null;
      return bundle.annotationRepository.getLatest(r.sessionId,hexaFieldPath(coreKey));
    }
    function pairHexaStatus(pairId,coreKeys=[]){
      const pair=bundle.pairRepository.getCurrent(str(pairId));
      if(!pair)return {ready:false,state:'PAIR_MISSING',pair:null,cells:[],diffs:[],missing:[...coreKeys]};
      const cells=[],diffs=[],missing=[];
      for(const coreKey of coreKeys){
        const b=latestCell(pair.baselineSessionRef,coreKey),f=latestCell(pair.fullBurstSessionRef,coreKey);
        const bKnown=b?.knowledgeState===r5.KNOWLEDGE_STATE.KNOWN&&allowedLevel(b.value);
        const fKnown=f?.knowledgeState===r5.KNOWLEDGE_STATE.KNOWN&&allowedLevel(f.value);
        const same=bKnown&&fKnown&&Number(b.value)===Number(f.value);
        cells.push({coreKey,baseline:b,fullBurst:f,same});
        if(!bKnown||!fKnown)missing.push(coreKey);
        else if(!same)diffs.push({coreKey,baseline:Number(b.value),fullBurst:Number(f.value)});
      }
      const ready=coreKeys.length>0&&!missing.length&&!diffs.length;
      return {ready,state:diffs.length?'CONFLICTED':(missing.length?'INCOMPLETE':'READY'),pair,cells,diffs,missing,levels:ready?Object.fromEntries(cells.map(x=>[x.coreKey,Number(x.baseline.value)])):null};
    }
    function writeHexaAnnotations(pair,levels,{provenanceKind,sourceRef=null}={}){
      const recordedAt=clock();
      for(const ref of [pair.baselineSessionRef,pair.fullBurstSessionRef]){
        for(const [coreKey,raw] of Object.entries(levels||{})){
          if(!allowedLevel(raw))throw new Error(`invalid HEXA level for ${coreKey}`);
          bundle.annotationRepository.appendAnnotation({
            sessionRef:ref,fieldPath:hexaFieldPath(coreKey),value:Number(raw),knowledgeState:r5.KNOWLEDGE_STATE.KNOWN,
            provenance:annotationProvenance(provenanceKind,{recordedAt}),sourceRef:clone(sourceRef),recordedAt
          });
        }
      }
    }
    function confirmSameAsCurrent({pairId,currentSnapshot,jobInternal,coreKeys}={}){
      const pair=bundle.pairRepository.getCurrent(str(pairId));if(!pair)throw new Error('pair not found');
      const vector=currentVector({snapshot:currentSnapshot,jobId:jobInternal||pair.jobInternal,coreKeys});
      if(!vector.ready)return {ok:false,reason:'CURRENT_HEXA_INCOMPLETE',vector};
      writeHexaAnnotations(pair,vector.levels,{provenanceKind:r5.PROVENANCE.USER_CONFIRMED_SAME_AS_CURRENT,sourceRef:{currentSnapshotRevision:vector.snapshotRevision,characterId:vector.characterId}});
      const assertion={assertionId:pairAssertionId(pair.pairId,pair.pairRevision+1,ASSERT_SAME),type:ASSERT_SAME,provenance:{kind:r5.PROVENANCE.USER_CONFIRMED_SAME_AS_CURRENT},payload:{levels:clone(vector.levels),currentSnapshotRevision:vector.snapshotRevision},recordedAt:clock()};
      const next=bundle.pairRepository.revisePair(pair.pairId,{assertions:[...(pair.assertions||[]),assertion],status:r5.PAIR_STATUS.READY_FOR_FORMAL_EVIDENCE},{reason:'BATTLE_HEXA_CONFIRMED_SAME_AS_CURRENT'});
      return {ok:true,pair:next,levels:clone(vector.levels),status:pairHexaStatus(next.pairId,coreKeys)};
    }
    function confirmExact({pairId,levels,coreKeys}={}){
      const pair=bundle.pairRepository.getCurrent(str(pairId));if(!pair)throw new Error('pair not found');
      const normalized={};
      for(const coreKey of coreKeys||Object.keys(levels||{})){if(!allowedLevel(levels?.[coreKey]))return {ok:false,reason:'INVALID_EXACT_LEVEL',coreKey};normalized[coreKey]=Number(levels[coreKey]);}
      writeHexaAnnotations(pair,normalized,{provenanceKind:r5.PROVENANCE.USER_CONFIRMED_EXACT,sourceRef:{kind:'PLAYER_BATTLE_TIME_ENTRY'}});
      const assertion={assertionId:pairAssertionId(pair.pairId,pair.pairRevision+1,ASSERT_EXACT),type:ASSERT_EXACT,provenance:{kind:r5.PROVENANCE.USER_CONFIRMED_EXACT},payload:{levels:clone(normalized)},recordedAt:clock()};
      const next=bundle.pairRepository.revisePair(pair.pairId,{assertions:[...(pair.assertions||[]),assertion],status:r5.PAIR_STATUS.READY_FOR_FORMAL_EVIDENCE},{reason:'BATTLE_HEXA_CONFIRMED_EXACT'});
      return {ok:true,pair:next,levels:clone(normalized),status:pairHexaStatus(next.pairId,coreKeys)};
    }
    function detachPair({characterSlotId,jobInternal,pairId=null}={}){
      const key=`${str(characterSlotId)}::${str(jobInternal)}`;const current=pairBySlot.get(key)||null;
      if(!current)return false;if(pairId&&str(pairId)!==str(current))return false;pairBySlot.delete(key);return true;
    }
    function exportState(){return {activePairIds:Object.fromEntries(pairBySlot),repositoryBundle:bundle.serialize()};}
    function restoreActivePairs(map={}){pairBySlot.clear();for(const [k,v] of Object.entries(map||{})){if(str(k)&&str(v))pairBySlot.set(k,str(v));}}
    return Object.freeze({bundle,ensurePair,pairHexaStatus,confirmSameAsCurrent,confirmExact,latestCell,detachPair,exportState,restoreActivePairs});
  }

  return Object.freeze({FIELD_PREFIX,ASSERT_SAME,ASSERT_EXACT,hexaFieldPath,currentVector,createRuntime});
});

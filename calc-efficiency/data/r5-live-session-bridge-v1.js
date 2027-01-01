/*
 * R5-P2 — Live BattleSession revision bridge.
 *
 * This is a shadow-ownership bridge: the existing R4 UI state remains the
 * player-facing projection, while every OCR/manual Battle session is mirrored
 * into the R5 repository with immutable raw source + explicit revisions.
 *
 * P2 does NOT create BattlePair assertions, migrate Route/D/cap ownership, or
 * remove R4 synchronization paths. Those are later packages.
 */
(function(root,factory){
  let repos=null;
  if(typeof module==='object'&&module.exports) repos=require('./r5-state-repositories-v1.js');
  else repos=root.GMSMR5StateRepositoriesV1;
  const api=factory(repos);
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GMSMR5LiveSessionBridgeV1=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(r5){
  'use strict';
  if(!r5)throw new Error('GMSMR5StateRepositoriesV1 is required');

  const cloneSafe=value=>{
    const seen=new WeakSet();
    const walk=v=>{
      if(v===null||typeof v!=='object')return v;
      if(typeof Element!=='undefined'&&v instanceof Element)return undefined;
      if(typeof HTMLImageElement!=='undefined'&&v instanceof HTMLImageElement)return undefined;
      if(typeof File!=='undefined'&&v instanceof File)return undefined;
      if(seen.has(v))return '[Circular]';seen.add(v);
      if(Array.isArray(v))return v.map(walk).filter(x=>x!==undefined);
      const out={};for(const [k,x] of Object.entries(v)){if(['img','file'].includes(k))continue;const y=walk(x);if(y!==undefined)out[k]=y;}return out;
    };
    return walk(value);
  };
  const str=v=>String(v??'').trim();

  function inferSourceKind(session){
    const id=str(session?.sessionId).toLowerCase();
    const provenance=str(session?.provenance).toUpperCase();
    if(id.startsWith('manual_')||provenance.includes('MANUAL')||session?.manual===true)return r5.SOURCE_KIND.MANUAL;
    return r5.SOURCE_KIND.OCR;
  }
  function inferRole(session){
    const role=str(session?.hexaRole||session?.role||'UNASSIGNED').toUpperCase();
    if(role==='NO_BURST_BASELINE'||role==='BASELINE')return r5.SESSION_ROLE.BASELINE;
    if(role==='FULL_BURST')return r5.SESSION_ROLE.FULL_BURST;
    return r5.SESSION_ROLE.UNASSIGNED;
  }
  function sessionRows(session){return Array.isArray(session?.rows)?session.rows:[];}
  function projection(session){
    return {
      parsedRows:cloneSafe(sessionRows(session)),
      role:inferRole(session),
      battleOccurredAt:session?.battleOccurredAt??null,
      contextObservations:cloneSafe({
        battleTimeSec:session?.battleTimeSec??session?.headerCells?.battleTimeSec?.value??null,
        totalDamage:session?.totalDamage??session?.headerCells?.totalDamage?.value??null,
        dps:session?.dps??session?.headerCells?.dps?.value??null,
        targetDefensePct:session?.targetDefensePctAtRecognition??session?.targetDefensePct??null,
        targetType:session?.targetTypeAtRecognition??session?.targetType??null,
        targetIdentity:session?.targetIdentityAtRecognition??session?.targetIdentity??null,
        attackType:session?.attackTypeAtRecognition??session?.attackType??null,
        panelStats:cloneSafe(session?.panelStatsAtRecognition??session?.panelStats??null),
        gameMechanicsRevision:session?.gameMechanicsRevision??null,
        hexaRole:session?.hexaRole??null,
        pairTransactionIdHint:session?.pairTransactionId??null,
        legacySessionId:session?.sessionId??null
      })
    };
  }

  function createRuntime(options={}){
    const bundle=options.bundle||r5.createRepositoryBundle({clock:options.clock,sessionIdFactory:options.sessionIdFactory,annotationIdFactory:options.annotationIdFactory,pairIdFactory:options.pairIdFactory});
    const slotResolver=typeof options.slotResolver==='function'?options.slotResolver:()=>str(options.characterSlotId||'default-slot');
    const jobResolver=typeof options.jobResolver==='function'?options.jobResolver:()=>str(options.jobInternal||'UNKNOWN_JOB');
    const objectRefs=new WeakMap();
    const legacyIdRefs=new Map();

    function resolveOwner(session,opts={}){
      const characterSlotId=str(opts.characterSlotId||slotResolver(session));
      const jobInternal=str(opts.jobInternal||session?.jobInternal||session?.job||jobResolver(session));
      if(!characterSlotId)throw new Error('R5 live session characterSlotId is required');
      if(!jobInternal)throw new Error('R5 live session jobInternal is required');
      return {characterSlotId,jobInternal};
    }

    function mappedRef(session){
      if(!session||typeof session!=='object')return null;
      const weak=objectRefs.get(session);if(weak)return weak;
      const legacyId=str(session.sessionId);return legacyId?legacyIdRefs.get(legacyId)||null:null;
    }

    function sessionRefFromProjection(session){
      const ref=session?.r5SessionRef;
      if(!ref||!str(ref.sessionId)||!Number.isInteger(Number(ref.sessionRevision)))return null;
      return {sessionId:str(ref.sessionId),sessionRevision:Number(ref.sessionRevision)};
    }

    function bind(session,r5Session){
      const ref=Object.freeze({sessionId:r5Session.sessionId,sessionRevision:r5Session.sessionRevision});
      objectRefs.set(session,ref);
      if(session&&typeof session==='object')session.r5SessionRef={sessionId:ref.sessionId,sessionRevision:ref.sessionRevision};
      const legacyId=str(session?.sessionId);if(legacyId)legacyIdRefs.set(legacyId,ref);
      return ref;
    }

    function captureSession(session,opts={}){
      if(!session||typeof session!=='object')return null;
      const persistedRef=sessionRefFromProjection(session);
      if(persistedRef){
        const restored=bundle.sessionRepository.getRevision(persistedRef.sessionId,persistedRef.sessionRevision)||bundle.sessionRepository.getCurrent(persistedRef.sessionId);
        if(restored){bind(session,restored);return restored;}
      }
      const existing=mappedRef(session);
      if(existing){
        const current=bundle.sessionRepository.getCurrent(existing.sessionId);
        if(current)return current;
      }
      const owner=resolveOwner(session,opts),sourceKind=opts.sourceKind||inferSourceKind(session),role=opts.role||inferRole(session);
      const p=projection(session);
      const created=bundle.sessionRepository.createSession({
        characterSlotId:owner.characterSlotId,jobInternal:owner.jobInternal,sourceKind,role,
        sourceRefs:cloneSafe(opts.sourceRefs||session?.sourceRefs||[]),
        rawObservation:cloneSafe(session),
        parsedRows:p.parsedRows,
        recognizedAt:str(opts.recognizedAt||session?.recognizedAt||session?.capturedAt||session?.pairCapturedAt||new Date().toISOString()),
        battleOccurredAt:p.battleOccurredAt,
        contextObservations:p.contextObservations
      });
      bind(session,created);return created;
    }

    function reviseSession(session,{reason='LIVE_PROJECTION_EDIT'}={}){
      if(!session||typeof session!=='object')return null;
      const captured=captureSession(session);const p=projection(session);
      const revised=bundle.sessionRepository.reviseSession(captured.sessionId,p,{reason});
      bind(session,revised);return revised;
    }

    function currentRef(session){
      const ref=mappedRef(session);if(!ref)return null;
      const current=bundle.sessionRepository.getCurrent(ref.sessionId);return current?Object.freeze({sessionId:current.sessionId,sessionRevision:current.sessionRevision}):null;
    }
    function currentSession(session){const ref=currentRef(session);return ref?bundle.sessionRepository.getRevision(ref.sessionId,ref.sessionRevision):null;}
    function bindExisting(session,ref){
      if(!session||typeof session!=='object'||!ref)return null;
      const restored=bundle.sessionRepository.getRevision(str(ref.sessionId),Number(ref.sessionRevision))||bundle.sessionRepository.getCurrent(str(ref.sessionId));
      if(!restored)return null;bind(session,restored);session.r5SessionRef={sessionId:restored.sessionId,sessionRevision:restored.sessionRevision};return restored;
    }
    function importBundle(envelope){bundle.load(envelope);legacyIdRefs.clear();return bundle.serialize();}
    function exportBundle(){return bundle.serialize();}

    return Object.freeze({bundle,captureSession,reviseSession,currentRef,currentSession,bindExisting,importBundle,exportBundle,inferSourceKind,inferRole});
  }

  return Object.freeze({createRuntime,inferSourceKind,inferRole,cloneSafe});
});

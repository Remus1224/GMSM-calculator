/*
 * R5-P1 — Conservative legacy migration layer.
 *
 * Safety rules:
 * - preserve the original legacy payload verbatim (JSON-safe clone);
 * - migration is deterministic/idempotent;
 * - Current state is never used to repair Battle-time history;
 * - legacy Battle HEXA numerics are retained only as untrusted hints;
 * - equal values / same pair transaction never become provenance;
 * - uncertain Battle metadata remains UNKNOWN for formal use.
 */
(function(root,factory){
  let repos=null;
  if(typeof module==='object'&&module.exports) repos=require('./r5-state-repositories-v1.js');
  else repos=root.GMSMR5StateRepositoriesV1;
  const api=factory(repos);
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GMSMR5LegacyMigrationV1=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(r5){
  'use strict';
  if(!r5) throw new Error('GMSMR5StateRepositoriesV1 is required');

  const MIGRATION_VERSION=1;
  const RESULT_SCHEMA='GMSM_R5_LEGACY_MIGRATION_RESULT_V1';
  const BACKUP_SCHEMA='GMSM_R5_LEGACY_BACKUP_V1';
  const clone=r5.clone;
  const freeze=r5.deepFreeze;
  const stable=r5.stableStringify;
  const isObject=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const str=v=>String(v??'').trim();
  const validLevel=v=>typeof v==='number'&&Number.isInteger(v)&&v>=1&&v<=30;

  function fingerprint(text){
    const bytes=typeof TextEncoder!=='undefined'?new TextEncoder().encode(String(text)):Array.from(String(text)).map(ch=>ch.charCodeAt(0)&0xff);
    let h=0xcbf29ce484222325n;
    const prime=0x100000001b3n,mask=0xffffffffffffffffn;
    for(const b of bytes){h^=BigInt(b);h=(h*prime)&mask;}
    return h.toString(16).padStart(16,'0');
  }
  function deterministicId(prefix,payload){return `${prefix}_${fingerprint(stable(payload))}`;}

  function detectSourceKind(legacySession){
    const id=str(legacySession?.sessionId).toLowerCase();
    const provenance=str(legacySession?.provenance).toUpperCase();
    if(id.startsWith('manual_')||provenance.includes('MANUAL')||legacySession?.manual===true)return r5.SOURCE_KIND.MANUAL;
    return r5.SOURCE_KIND.OCR;
  }

  function legacyRows(side,state){
    if(Array.isArray(side?.rows))return clone(side.rows);
    if(side===state?.battle?.session&&Array.isArray(state?.battle?.rows))return clone(state.battle.rows);
    return [];
  }

  function candidateHexaCells(context){
    if(!isObject(context))return [];
    const state=isObject(context.state)?context.state:context;
    const out=[];
    if(isObject(state.entries)){
      for(const [key,cell] of Object.entries(state.entries)){
        const parts=String(key).split('::');
        const coreKey=parts.length>1?parts.slice(1).join('::'):String(cell?.coreKey||key);
        const raw=isObject(cell)?cell.value:cell;
        out.push({coreKey,rawValue:validLevel(raw)?raw:null,rawCell:clone(cell)});
      }
    } else {
      for(const [key,value] of Object.entries(state)){
        if(['schemaVersion','characterId','snapshotRevision','sourceStatus','migration'].includes(key))continue;
        if(key.includes('::')){
          const parts=key.split('::'),coreKey=parts.slice(1).join('::');
          const raw=isObject(value)?value.value:value;
          out.push({coreKey,rawValue:validLevel(raw)?raw:null,rawCell:clone(value)});
        }
      }
    }
    const seen=new Set();return out.filter(x=>x.coreKey&&!seen.has(x.coreKey)&&(seen.add(x.coreKey),true));
  }

  function legacyContext(side){return isObject(side?.hexaContextSnapshot)?side.hexaContextSnapshot:null;}

  function migrateLegacyPlayerState(input,options={}){
    // Passing the exact P1 result back into the migrator is a no-op.
    if(isObject(input)&&input.migrationSchema===RESULT_SCHEMA&&Number(input.migrationVersion)===MIGRATION_VERSION){
      return freeze(clone(input));
    }
    const legacyState=isObject(input?.state)&&!('battle' in input)?input.state:input;
    if(!isObject(legacyState))throw new Error('legacy player state must be an object');
    const migratedAt=str(options.migratedAt||'1970-01-01T00:00:00.000Z');
    const characterSlotId=str(options.characterSlotId||legacyState.characterSlotId||'legacy-slot');
    const jobInternal=str(options.jobInternal||legacyState.job||legacyState.battle?.session?.jobInternal||legacyState.battle?.session?.job||legacyState.battle?.baseline?.jobInternal||'UNKNOWN_JOB');
    if(!characterSlotId)throw new Error('characterSlotId is required');
    if(!jobInternal)throw new Error('jobInternal is required');

    const backupPayload=clone(legacyState);
    const backupSignature=fingerprint(stable(backupPayload));
    const bundle=r5.createRepositoryBundle({
      clock:()=>migratedAt,
      sessionIdFactory:()=>{throw new Error('migration session IDs must be deterministic');},
      annotationIdFactory:()=>{throw new Error('migration annotation IDs must be deterministic');},
      pairIdFactory:()=>{throw new Error('migration pair IDs must be deterministic');}
    });
    const warnings=[];

    function migrateSide(side,role,label){
      if(!isObject(side))return null;
      const rawForId={role,label,side,rows:legacyRows(side,legacyState),slot:characterSlotId,job:jobInternal};
      const sessionId=deterministicId(role===r5.SESSION_ROLE.BASELINE?'legacy_baseline':'legacy_burst',rawForId);
      const sourceKind=detectSourceKind(side);
      const recognizedAt=str(side.recognizedAt||side.capturedAt||side.pairCapturedAt||migratedAt);
      const session=bundle.sessionRepository.createSession({
        sessionId,characterSlotId,jobInternal,sourceKind,role,
        sourceRefs:[{kind:'LEGACY_PROFILE',backupSignature,label,sourceRuntimeId:side.sourceRuntimeId??null}],
        rawObservation:{legacySnapshot:clone(side),legacyRows:legacyRows(side,legacyState),legacySourceKindVerified:sourceKind===r5.SOURCE_KIND.MANUAL?true:false},
        parsedRows:legacyRows(side,legacyState),recognizedAt,
        contextObservations:{
          migratedFromProfileVersion:legacyState.version??null,
          recognizedAtKind:side.recognizedAt||side.capturedAt||side.pairCapturedAt?'LEGACY_RETAINED_TIMESTAMP':'MIGRATION_IMPORT_FALLBACK',
          targetDefensePctHint:side.targetDefensePctAtRecognition??side.targetDefensePct??null,
          targetTypeHint:side.targetTypeAtRecognition??side.targetType??null,
          targetIdentityHint:side.targetIdentityAtRecognition??side.targetIdentity??null,
          attackTypeHint:side.attackTypeAtRecognition??side.attackType??null,
          pairTransactionIdHint:side.pairTransactionId??null
        }
      });
      const cells=candidateHexaCells(legacyContext(side));
      if(!cells.length)warnings.push(`${label}:LEGACY_HEXA_MISSING`);
      for(const cell of cells){
        const annotationId=deterministicId('legacy_ann',{sessionId,field:`battleHexa.${cell.coreKey}`,candidate:cell.rawValue,rawCell:cell.rawCell});
        bundle.annotationRepository.appendAnnotation({
          annotationId,
          sessionRef:{sessionId:session.sessionId,sessionRevision:session.sessionRevision},
          fieldPath:`battleHexa.${cell.coreKey}`,
          value:cell.rawValue,
          knowledgeState:r5.KNOWLEDGE_STATE.UNKNOWN,
          provenance:{kind:r5.PROVENANCE.LEGACY_UNTRUSTED,sourceSchema:'legacy-v1',candidateOnly:true},
          sourceRef:{kind:'LEGACY_HEXA_HINT',candidateValue:cell.rawValue,rawCell:cell.rawCell,backupSignature},
          recordedAt:migratedAt
        });
      }
      if(cells.some(x=>x.rawValue===1))warnings.push(`${label}:LEGACY_NUMERIC_ONE_UNTRUSTED`);
      return session;
    }

    const baselineLegacy=isObject(legacyState.battle?.baseline)?legacyState.battle.baseline:null;
    const burstLegacy=isObject(legacyState.battle?.session)?legacyState.battle.session:(Array.isArray(legacyState.battle?.rows)&&legacyState.battle.rows.length?{rows:legacyState.battle.rows}:null);
    const baseline=migrateSide(baselineLegacy,r5.SESSION_ROLE.BASELINE,'BASELINE');
    const burst=migrateSide(burstLegacy,r5.SESSION_ROLE.FULL_BURST,'FULL_BURST');

    let pair=null;
    if(baseline&&burst){
      pair=bundle.pairRepository.createPair({
        pairId:deterministicId('legacy_pair',{baseline:baseline.sessionId,burst:burst.sessionId,slot:characterSlotId,job:jobInternal}),
        characterSlotId,jobInternal,
        baselineSessionRef:{sessionId:baseline.sessionId,sessionRevision:baseline.sessionRevision},
        fullBurstSessionRef:{sessionId:burst.sessionId,sessionRevision:burst.sessionRevision},
        status:r5.PAIR_STATUS.INCOMPLETE,assertions:[]
      });
      const bctx=legacyContext(baselineLegacy),fctx=legacyContext(burstLegacy);
      if(bctx&&fctx&&stable(candidateHexaCells(bctx).map(x=>[x.coreKey,x.rawValue]))===stable(candidateHexaCells(fctx).map(x=>[x.coreKey,x.rawValue]))) warnings.push('PAIR:LEGACY_NUMERIC_HEXA_EQUAL_BUT_UNPROVEN');
      if(str(baselineLegacy?.pairTransactionId)&&str(baselineLegacy?.pairTransactionId)===str(burstLegacy?.pairTransactionId)) warnings.push('PAIR:LEGACY_TRANSACTION_RETAINED_AS_HINT_ONLY');
    }

    const currentOwner=r5.bridgeCurrentCharacterState({
      characterSlotId,jobInternal,
      revision:Number.isInteger(Number(legacyState.hexaLevels?.snapshotRevision))?Number(legacyState.hexaLevels.snapshotRevision):0,
      currentHexaSnapshot:clone(legacyState.hexaLevels??null),
      panelStats:clone(legacyState.recognized??null),
      targetDefaults:clone(legacyState.inputs??null)
    });

    const result={
      migrationSchema:RESULT_SCHEMA,
      migrationVersion:MIGRATION_VERSION,
      migratedAt,
      sourceProfileVersion:legacyState.version??null,
      characterSlotId,jobInternal,
      legacyBackup:{schema:BACKUP_SCHEMA,backupSignature,payload:backupPayload,readOnly:true},
      currentCharacterState:currentOwner,
      repositoryBundle:bundle.serialize(),
      migratedRefs:{baselineSessionId:baseline?.sessionId||null,fullBurstSessionId:burst?.sessionId||null,pairId:pair?.pairId||null},
      warnings:Array.from(new Set(warnings)).sort(),
      resolution:{battleTimeMetadata:'USER_CONFIRMATION_REQUIRED_WHEN_FORMAL_CONSUMER_NEEDS_IT',currentUsedAsHistory:false}
    };
    result.migrationFingerprint=fingerprint(stable({...result,migrationFingerprint:undefined}));
    return freeze(result);
  }

  function legacyBackupArtifact(result){
    if(!isObject(result)||result.migrationSchema!==RESULT_SCHEMA)throw new Error('R5-P1 migration result required');
    return freeze(clone(result.legacyBackup));
  }

  return Object.freeze({MIGRATION_VERSION,RESULT_SCHEMA,BACKUP_SCHEMA,fingerprint,deterministicId,candidateHexaCells,migrateLegacyPlayerState,legacyBackupArtifact});
});

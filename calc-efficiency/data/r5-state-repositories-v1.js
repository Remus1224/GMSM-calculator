/*
 * R5-P0 — State schema + repositories foundation.
 *
 * Scope is deliberately narrow:
 * - CurrentCharacterState owner bridge
 * - BattleSession repository
 * - HistoricalAnnotation repository
 * - BattlePair repository
 * - deterministic revision/owner-token helpers
 *
 * This module does NOT migrate legacy data, modify player UI, run formulas,
 * change Route logic, or copy Current state into Battle history.
 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GMSMR5StateRepositoriesV1=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';

  const SCHEMA_VERSION=1;
  const REPOSITORY_VERSION=1;

  const ENTITY=Object.freeze({
    CURRENT_CHARACTER_STATE:'CurrentCharacterState',
    BATTLE_SESSION:'BattleSession',
    HISTORICAL_ANNOTATION:'HistoricalAnnotation',
    BATTLE_PAIR:'BattlePair',
    PAIR_ASSERTION:'PairAssertion',
    OWNER_TOKEN:'OwnerToken'
  });

  const SOURCE_KIND=Object.freeze({OCR:'OCR',MANUAL:'MANUAL'});
  const SESSION_ROLE=Object.freeze({BASELINE:'BASELINE',FULL_BURST:'FULL_BURST',UNASSIGNED:'UNASSIGNED'});
  const KNOWLEDGE_STATE=Object.freeze({KNOWN:'KNOWN',UNKNOWN:'UNKNOWN',INVALID:'INVALID'});
  const PROVENANCE=Object.freeze({
    CAPTURED_FROM_SOURCE:'CAPTURED_FROM_SOURCE',
    USER_CONFIRMED_EXACT:'USER_CONFIRMED_EXACT',
    USER_CONFIRMED_SAME_AS_CURRENT:'USER_CONFIRMED_SAME_AS_CURRENT',
    MIGRATED_TYPED_TRUSTED:'MIGRATED_TYPED_TRUSTED',
    LEGACY_UNTRUSTED:'LEGACY_UNTRUSTED'
  });
  const PAIR_STATUS=Object.freeze({
    INCOMPLETE:'INCOMPLETE',
    CONFLICTED:'CONFLICTED',
    ORPHANED:'ORPHANED',
    READY_FOR_FORMAL_EVIDENCE:'READY_FOR_FORMAL_EVIDENCE',
    READY_FOR_PRECISE_D:'READY_FOR_PRECISE_D',
    READY_FOR_ROUTE_ENHANCEMENT:'READY_FOR_ROUTE_ENHANCEMENT'
  });

  const REPO_SCHEMA=Object.freeze({
    BUNDLE:'GMSM_R5_REPOSITORY_BUNDLE_V1',
    SESSIONS:'GMSM_R5_BATTLE_SESSION_REPOSITORY_V1',
    ANNOTATIONS:'GMSM_R5_HISTORICAL_ANNOTATION_REPOSITORY_V1',
    PAIRS:'GMSM_R5_BATTLE_PAIR_REPOSITORY_V1'
  });

  const isObject=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
  const str=v=>String(v??'').trim();
  const assert=(condition,message)=>{if(!condition)throw new Error(message);};
  const assertString=(value,name)=>{const s=str(value);assert(s,`${name} is required`);return s;};
  const assertRevision=(value,name='revision',{allowZero=false}={})=>{
    const n=Number(value);
    assert(Number.isInteger(n)&&(allowZero?n>=0:n>=1),`${name} must be an integer ${allowZero?'>= 0':'>= 1'}`);
    return n;
  };

  function clone(value){
    if(value===undefined)return undefined;
    if(value===null||typeof value!=='object')return value;
    if(Array.isArray(value))return value.map(clone);
    const out={};
    for(const [k,v] of Object.entries(value))out[k]=clone(v);
    return out;
  }

  function deepFreeze(value){
    if(value&&typeof value==='object'&&!Object.isFrozen(value)){
      Object.freeze(value);
      for(const v of Object.values(value))deepFreeze(v);
    }
    return value;
  }

  function canonicalize(value){
    if(value===undefined)return {__r5Undefined:true};
    if(value===null||typeof value==='string'||typeof value==='boolean')return value;
    if(typeof value==='number'){
      assert(Number.isFinite(value),'owner token payload cannot contain non-finite numbers');
      return Object.is(value,-0)?0:value;
    }
    if(Array.isArray(value))return value.map(canonicalize);
    assert(isObject(value),'owner token payload must be JSON-compatible');
    const out={};
    for(const key of Object.keys(value).sort())out[key]=canonicalize(value[key]);
    return out;
  }

  function stableStringify(value){return JSON.stringify(canonicalize(value));}

  function defaultClock(){return new Date().toISOString();}
  let fallbackSequence=0;
  function defaultIdFactory(prefix){
    return ()=>{
      if(typeof globalThis!=='undefined'&&globalThis.crypto&&typeof globalThis.crypto.randomUUID==='function'){
        return `${prefix}_${globalThis.crypto.randomUUID()}`;
      }
      fallbackSequence+=1;
      return `${prefix}_${Date.now().toString(36)}_${fallbackSequence.toString(36)}`;
    };
  }

  function makeOwnerToken(ownerKind,payload){
    const kind=assertString(ownerKind,'ownerKind');
    const canonicalPayload=canonicalize(payload||{});
    const signature=stableStringify({schemaVersion:SCHEMA_VERSION,ownerKind:kind,payload:canonicalPayload});
    return deepFreeze({
      schemaVersion:SCHEMA_VERSION,
      entityType:ENTITY.OWNER_TOKEN,
      ownerKind:kind,
      signature,
      payload:clone(canonicalPayload)
    });
  }
  function sameOwnerToken(a,b){return !!a&&!!b&&str(a.signature)===str(b.signature);}

  function normalizeSessionRef(ref,name='sessionRef'){
    assert(isObject(ref),`${name} must be an object`);
    return deepFreeze({
      sessionId:assertString(ref.sessionId,`${name}.sessionId`),
      sessionRevision:assertRevision(ref.sessionRevision,`${name}.sessionRevision`)
    });
  }

  function bridgeCurrentCharacterState(input={}){
    const characterSlotId=assertString(input.characterSlotId,'characterSlotId');
    const jobInternal=assertString(input.jobInternal,'jobInternal');
    const revision=assertRevision(input.revision??0,'revision',{allowZero:true});
    const value=deepFreeze({
      schemaVersion:SCHEMA_VERSION,
      entityType:ENTITY.CURRENT_CHARACTER_STATE,
      characterSlotId,
      jobInternal,
      revision,
      currentHexaSnapshot:clone(input.currentHexaSnapshot??null),
      panelStats:clone(input.panelStats??null),
      targetDefaults:clone(input.targetDefaults??null)
    });
    return deepFreeze({...value,ownerToken:makeOwnerToken('CURRENT_CHARACTER_STATE',{
      characterSlotId,jobInternal,revision
    })});
  }

  function validateSessionRole(role){
    const r=str(role||SESSION_ROLE.UNASSIGNED);
    assert(Object.values(SESSION_ROLE).includes(r),'invalid BattleSession role');
    return r;
  }
  function validateSourceKind(kind){
    const k=str(kind);
    assert(Object.values(SOURCE_KIND).includes(k),'sourceKind must be OCR or MANUAL');
    return k;
  }

  function buildSessionRevision(input,{sessionId,sessionRevision,previousRevision=null,createdAt,revisionReason='CREATE'}={}){
    const characterSlotId=assertString(input.characterSlotId,'characterSlotId');
    const jobInternal=assertString(input.jobInternal,'jobInternal');
    const sourceKind=validateSourceKind(input.sourceKind);
    const role=validateSessionRole(input.role);
    const id=assertString(sessionId||input.sessionId,'sessionId');
    const rev=assertRevision(sessionRevision||input.sessionRevision,'sessionRevision');
    const recognizedAt=str(input.recognizedAt||createdAt)||null;
    assert(recognizedAt,'recognizedAt is required');
    const sourceRefs=Array.isArray(input.sourceRefs)?clone(input.sourceRefs):[];
    const parsedRows=Array.isArray(input.parsedRows)?clone(input.parsedRows):[];
    const rawObservation=clone(input.rawObservation??null);
    const contextObservations=clone(input.contextObservations??null);
    const value={
      schemaVersion:SCHEMA_VERSION,
      entityType:ENTITY.BATTLE_SESSION,
      sessionId:id,
      sessionRevision:rev,
      previousRevision:previousRevision===null?null:assertRevision(previousRevision,'previousRevision'),
      revisionReason:assertString(revisionReason,'revisionReason'),
      characterSlotId,
      jobInternal,
      sourceKind,
      sourceRefs,
      rawObservation,
      parsedRows,
      role,
      recognizedAt,
      battleOccurredAt:input.battleOccurredAt==null?null:str(input.battleOccurredAt),
      contextObservations,
      createdAt:str(createdAt||input.createdAt||recognizedAt),
      revisedAt:str(input.revisedAt||createdAt||recognizedAt)
    };
    value.ownerToken=makeOwnerToken('BATTLE_SESSION_REVISION',{
      sessionId:id,sessionRevision:rev,characterSlotId,jobInternal
    });
    return deepFreeze(value);
  }

  function createBattleSessionRepository(options={}){
    const clock=typeof options.clock==='function'?options.clock:defaultClock;
    const idFactory=typeof options.idFactory==='function'?options.idFactory:defaultIdFactory('battle');
    const records=new Map();

    function storeRevision(session){
      let rec=records.get(session.sessionId);
      if(!rec){rec={currentRevision:0,revisions:new Map()};records.set(session.sessionId,rec);}
      assert(!rec.revisions.has(session.sessionRevision),`duplicate session revision ${session.sessionId}@${session.sessionRevision}`);
      rec.revisions.set(session.sessionRevision,session);
      rec.currentRevision=Math.max(rec.currentRevision,session.sessionRevision);
      return session;
    }

    function createSession(input={}){
      const now=clock();
      const sessionId=assertString(input.sessionId||idFactory(),'sessionId');
      assert(!records.has(sessionId),`sessionId already exists: ${sessionId}`);
      return storeRevision(buildSessionRevision({...input,role:input.role||SESSION_ROLE.UNASSIGNED,recognizedAt:input.recognizedAt||now},{
        sessionId,sessionRevision:1,previousRevision:null,createdAt:now,revisionReason:'CREATE'
      }));
    }

    function getRevision(sessionId,revision){
      const id=assertString(sessionId,'sessionId');
      const rev=assertRevision(revision,'sessionRevision');
      return records.get(id)?.revisions.get(rev)||null;
    }
    function getCurrent(sessionId){
      const id=assertString(sessionId,'sessionId');
      const rec=records.get(id);return rec?rec.revisions.get(rec.currentRevision)||null:null;
    }

    function reviseSession(sessionId,patch={},options2={}){
      const current=getCurrent(sessionId);assert(current,`unknown sessionId: ${sessionId}`);
      assert(isObject(patch),'session patch must be an object');
      const forbidden=['sessionId','sessionRevision','characterSlotId','jobInternal','sourceKind','sourceRefs','rawObservation','recognizedAt','createdAt','entityType','schemaVersion'];
      for(const key of forbidden)assert(!(key in patch),`immutable BattleSession source field cannot be revised: ${key}`);
      const now=clock(),nextRevision=current.sessionRevision+1;
      const merged={
        ...clone(current),
        ...clone(patch),
        sessionId:current.sessionId,
        characterSlotId:current.characterSlotId,
        jobInternal:current.jobInternal,
        sourceKind:current.sourceKind,
        sourceRefs:clone(current.sourceRefs),
        rawObservation:clone(current.rawObservation),
        recognizedAt:current.recognizedAt,
        createdAt:current.createdAt,
        revisedAt:now,
        role:patch.role===undefined?current.role:patch.role
      };
      return storeRevision(buildSessionRevision(merged,{
        sessionId:current.sessionId,sessionRevision:nextRevision,previousRevision:current.sessionRevision,
        createdAt:current.createdAt,revisionReason:options2.reason||'EDITED_PROJECTION'
      }));
    }

    function listBySlot(characterSlotId){
      const slot=assertString(characterSlotId,'characterSlotId');
      return deepFreeze(Array.from(records.values()).map(r=>r.revisions.get(r.currentRevision)).filter(s=>s.characterSlotId===slot));
    }
    function listAllCurrent(){return deepFreeze(Array.from(records.values()).map(r=>r.revisions.get(r.currentRevision)));}

    function serialize(){
      const serializedRecords=[];
      for(const [sessionId,rec] of Array.from(records.entries()).sort((a,b)=>a[0].localeCompare(b[0]))){
        serializedRecords.push({
          sessionId,currentRevision:rec.currentRevision,
          revisions:Array.from(rec.revisions.entries()).sort((a,b)=>a[0]-b[0]).map(([,v])=>clone(v))
        });
      }
      return deepFreeze({schema:REPO_SCHEMA.SESSIONS,version:REPOSITORY_VERSION,records:serializedRecords});
    }

    function load(envelope){
      assert(isObject(envelope)&&envelope.schema===REPO_SCHEMA.SESSIONS&&Number(envelope.version)===REPOSITORY_VERSION,'invalid BattleSession repository envelope');
      records.clear();
      for(const row of envelope.records||[]){
        assert(isObject(row),'invalid BattleSession record');
        const revisions=(row.revisions||[]).slice().sort((a,b)=>Number(a.sessionRevision)-Number(b.sessionRevision));
        for(const raw of revisions){
          const session=buildSessionRevision(raw,{
            sessionId:raw.sessionId,sessionRevision:raw.sessionRevision,previousRevision:raw.previousRevision,
            createdAt:raw.createdAt,revisionReason:raw.revisionReason
          });
          storeRevision(session);
        }
        const rec=records.get(row.sessionId);
        assert(rec&&rec.currentRevision===Number(row.currentRevision),'BattleSession currentRevision mismatch');
        const first=rec.revisions.get(1);
        for(const s of rec.revisions.values()){
          assert(stableStringify(s.rawObservation)===stableStringify(first.rawObservation),'BattleSession rawObservation changed across revisions');
          assert(stableStringify(s.sourceRefs)===stableStringify(first.sourceRefs),'BattleSession sourceRefs changed across revisions');
          assert(s.characterSlotId===first.characterSlotId&&s.jobInternal===first.jobInternal&&s.sourceKind===first.sourceKind,'BattleSession immutable owner/source changed across revisions');
        }
      }
      return api;
    }

    const api=Object.freeze({createSession,reviseSession,getCurrent,getRevision,listBySlot,listAllCurrent,serialize,load});
    if(options.initialState)load(options.initialState);
    return api;
  }

  function validateKnowledgeState(state){
    const s=str(state);assert(Object.values(KNOWLEDGE_STATE).includes(s),'invalid knowledgeState');return s;
  }
  function validateProvenance(provenance){
    assert(isObject(provenance),'provenance must be an object');
    const kind=assertString(provenance.kind,'provenance.kind');
    assert(Object.values(PROVENANCE).includes(kind),'invalid provenance.kind');
    return deepFreeze({...clone(provenance),kind});
  }

  function createHistoricalAnnotationRepository(options={}){
    const sessionRepository=options.sessionRepository;
    assert(sessionRepository&&typeof sessionRepository.getRevision==='function','sessionRepository is required');
    const clock=typeof options.clock==='function'?options.clock:defaultClock;
    const idFactory=typeof options.idFactory==='function'?options.idFactory:defaultIdFactory('annotation');
    const records=new Map();
    const histories=new Map();
    const keyOf=(sessionId,fieldPath)=>`${sessionId}::${fieldPath}`;

    function appendAnnotation(input={}){
      const ref=normalizeSessionRef(input.sessionRef);
      const session=sessionRepository.getRevision(ref.sessionId,ref.sessionRevision);
      assert(session,`annotation session revision not found: ${ref.sessionId}@${ref.sessionRevision}`);
      const fieldPath=assertString(input.fieldPath,'fieldPath');
      const knowledgeState=validateKnowledgeState(input.knowledgeState);
      const provenance=validateProvenance(input.provenance);
      if(knowledgeState===KNOWLEDGE_STATE.KNOWN)assert(input.value!==undefined,'KNOWN annotation requires a value');
      const historyKey=keyOf(ref.sessionId,fieldPath);
      const history=histories.get(historyKey)||[];
      const annotationRevision=history.length+1;
      const annotationId=assertString(input.annotationId||idFactory(),'annotationId');
      assert(!records.has(annotationId),`annotationId already exists: ${annotationId}`);
      const recordedAt=str(input.recordedAt||clock());assert(recordedAt,'recordedAt is required');
      const value=deepFreeze({
        schemaVersion:SCHEMA_VERSION,
        entityType:ENTITY.HISTORICAL_ANNOTATION,
        annotationId,
        annotationRevision,
        sessionRef:ref,
        characterSlotId:session.characterSlotId,
        jobInternal:session.jobInternal,
        fieldPath,
        value:clone(input.value===undefined?null:input.value),
        knowledgeState,
        provenance,
        sourceRef:clone(input.sourceRef??null),
        recordedAt,
        previousAnnotationId:history.length?history[history.length-1]:null,
        ownerToken:makeOwnerToken('HISTORICAL_ANNOTATION_REVISION',{
          annotationId,annotationRevision,sessionId:ref.sessionId,sessionRevision:ref.sessionRevision,fieldPath
        })
      });
      records.set(annotationId,value);
      history.push(annotationId);histories.set(historyKey,history);
      return value;
    }

    function getById(annotationId){return records.get(assertString(annotationId,'annotationId'))||null;}
    function getHistory(sessionId,fieldPath){
      const key=keyOf(assertString(sessionId,'sessionId'),assertString(fieldPath,'fieldPath'));
      return deepFreeze((histories.get(key)||[]).map(id=>records.get(id)));
    }
    function getLatest(sessionId,fieldPath){const h=getHistory(sessionId,fieldPath);return h.length?h[h.length-1]:null;}
    function listForSession(sessionId){
      const id=assertString(sessionId,'sessionId');
      return deepFreeze(Array.from(records.values()).filter(x=>x.sessionRef.sessionId===id).sort((a,b)=>a.recordedAt.localeCompare(b.recordedAt)||a.annotationRevision-b.annotationRevision));
    }
    function serialize(){
      return deepFreeze({schema:REPO_SCHEMA.ANNOTATIONS,version:REPOSITORY_VERSION,records:Array.from(records.values()).sort((a,b)=>a.annotationId.localeCompare(b.annotationId)).map(clone)});
    }
    function load(envelope){
      assert(isObject(envelope)&&envelope.schema===REPO_SCHEMA.ANNOTATIONS&&Number(envelope.version)===REPOSITORY_VERSION,'invalid HistoricalAnnotation repository envelope');
      records.clear();histories.clear();
      const grouped=new Map();
      for(const raw of envelope.records||[]){
        const ref=normalizeSessionRef(raw.sessionRef);
        const session=sessionRepository.getRevision(ref.sessionId,ref.sessionRevision);
        assert(session,`annotation restore session revision not found: ${ref.sessionId}@${ref.sessionRevision}`);
        assert(raw.characterSlotId===session.characterSlotId&&raw.jobInternal===session.jobInternal,'annotation owner mismatch during restore');
        const fieldPath=assertString(raw.fieldPath,'fieldPath');
        const key=keyOf(ref.sessionId,fieldPath);
        if(!grouped.has(key))grouped.set(key,[]);
        grouped.get(key).push(raw);
      }
      for(const rows of grouped.values())rows.sort((a,b)=>Number(a.annotationRevision)-Number(b.annotationRevision));
      const all=Array.from(grouped.values()).flat().sort((a,b)=>String(a.recordedAt).localeCompare(String(b.recordedAt))||Number(a.annotationRevision)-Number(b.annotationRevision));
      // Rebuild by exact revision order per field without relying on generated IDs.
      for(const raw of all){
        const key=keyOf(raw.sessionRef.sessionId,raw.fieldPath);
        const currentCount=(histories.get(key)||[]).length;
        assert(Number(raw.annotationRevision)===currentCount+1,'annotation revision gap during restore');
        const restored=appendAnnotation({...clone(raw),annotationId:raw.annotationId,recordedAt:raw.recordedAt});
        assert(restored.annotationRevision===Number(raw.annotationRevision),'annotation revision mismatch during restore');
      }
      return api;
    }
    const api=Object.freeze({appendAnnotation,getById,getHistory,getLatest,listForSession,serialize,load});
    if(options.initialState)load(options.initialState);
    return api;
  }

  function normalizePairAssertion(assertion){
    assert(isObject(assertion),'pair assertion must be an object');
    const type=assertString(assertion.type,'pair assertion.type');
    const provenance=validateProvenance(assertion.provenance);
    return deepFreeze({
      assertionId:assertString(assertion.assertionId,'pair assertion.assertionId'),
      type,
      provenance,
      payload:clone(assertion.payload??null),
      recordedAt:assertString(assertion.recordedAt,'pair assertion.recordedAt')
    });
  }

  function createBattlePairRepository(options={}){
    const sessionRepository=options.sessionRepository;
    assert(sessionRepository&&typeof sessionRepository.getRevision==='function','sessionRepository is required');
    const clock=typeof options.clock==='function'?options.clock:defaultClock;
    const idFactory=typeof options.idFactory==='function'?options.idFactory:defaultIdFactory('pair');
    const records=new Map();

    function resolveRef(ref,name){
      const normalized=normalizeSessionRef(ref,name);
      const session=sessionRepository.getRevision(normalized.sessionId,normalized.sessionRevision);
      assert(session,`${name} not found: ${normalized.sessionId}@${normalized.sessionRevision}`);
      return {ref:normalized,session};
    }
    function validatePairRefs(characterSlotId,jobInternal,baselineRef,fullBurstRef){
      const base=resolveRef(baselineRef,'baselineSessionRef'),burst=resolveRef(fullBurstRef,'fullBurstSessionRef');
      assert(base.ref.sessionId!==burst.ref.sessionId,'baseline and full-burst must reference different sessions');
      for(const x of [base,burst]){
        assert(x.session.characterSlotId===characterSlotId,'cross-slot BattlePair is forbidden');
        assert(x.session.jobInternal===jobInternal,'cross-job BattlePair is forbidden');
      }
      if(base.session.role!==SESSION_ROLE.UNASSIGNED)assert(base.session.role===SESSION_ROLE.BASELINE,'baseline session role mismatch');
      if(burst.session.role!==SESSION_ROLE.UNASSIGNED)assert(burst.session.role===SESSION_ROLE.FULL_BURST,'full-burst session role mismatch');
      return {base,burst};
    }
    function validatePairStatus(status){const s=str(status||PAIR_STATUS.INCOMPLETE);assert(Object.values(PAIR_STATUS).includes(s),'invalid BattlePair status');return s;}

    function buildPairRevision(input,{pairId,pairRevision,previousRevision=null,createdAt,revisionReason='CREATE'}={}){
      const characterSlotId=assertString(input.characterSlotId,'characterSlotId');
      const jobInternal=assertString(input.jobInternal,'jobInternal');
      const baseRef=normalizeSessionRef(input.baselineSessionRef,'baselineSessionRef');
      const burstRef=normalizeSessionRef(input.fullBurstSessionRef,'fullBurstSessionRef');
      validatePairRefs(characterSlotId,jobInternal,baseRef,burstRef);
      const assertions=Array.isArray(input.assertions)?input.assertions.map(normalizePairAssertion):[];
      const id=assertString(pairId||input.pairId,'pairId');
      const rev=assertRevision(pairRevision||input.pairRevision,'pairRevision');
      const created=str(createdAt||input.createdAt||clock());
      const updated=str(input.updatedAt||created);
      const pair={
        schemaVersion:SCHEMA_VERSION,
        entityType:ENTITY.BATTLE_PAIR,
        pairId:id,
        pairRevision:rev,
        previousRevision:previousRevision===null?null:assertRevision(previousRevision,'previousRevision'),
        revisionReason:assertString(revisionReason,'revisionReason'),
        characterSlotId,
        jobInternal,
        baselineSessionRef:baseRef,
        fullBurstSessionRef:burstRef,
        status:validatePairStatus(input.status),
        assertions,
        createdAt:created,
        updatedAt:updated
      };
      pair.ownerToken=makeOwnerToken('BATTLE_PAIR_REVISION',{
        pairId:id,pairRevision:rev,characterSlotId,jobInternal,
        baselineSessionRef:baseRef,fullBurstSessionRef:burstRef
      });
      return deepFreeze(pair);
    }

    function storeRevision(pair){
      let rec=records.get(pair.pairId);
      if(!rec){rec={currentRevision:0,revisions:new Map()};records.set(pair.pairId,rec);}
      assert(!rec.revisions.has(pair.pairRevision),`duplicate pair revision ${pair.pairId}@${pair.pairRevision}`);
      rec.revisions.set(pair.pairRevision,pair);rec.currentRevision=Math.max(rec.currentRevision,pair.pairRevision);return pair;
    }

    function createPair(input={}){
      const pairId=assertString(input.pairId||idFactory(),'pairId');assert(!records.has(pairId),`pairId already exists: ${pairId}`);
      const now=clock();
      return storeRevision(buildPairRevision({...input,status:input.status||PAIR_STATUS.INCOMPLETE},{pairId,pairRevision:1,createdAt:now,revisionReason:'CREATE'}));
    }
    function getRevision(pairId,revision){return records.get(assertString(pairId,'pairId'))?.revisions.get(assertRevision(revision,'pairRevision'))||null;}
    function getCurrent(pairId){const id=assertString(pairId,'pairId'),rec=records.get(id);return rec?rec.revisions.get(rec.currentRevision)||null:null;}
    function revisePair(pairId,patch={},options2={}){
      const current=getCurrent(pairId);assert(current,`unknown pairId: ${pairId}`);assert(isObject(patch),'pair patch must be an object');
      const forbidden=['pairId','pairRevision','characterSlotId','jobInternal','createdAt','entityType','schemaVersion'];
      for(const key of forbidden)assert(!(key in patch),`immutable BattlePair identity cannot be revised: ${key}`);
      const now=clock();
      const merged={...clone(current),...clone(patch),pairId:current.pairId,characterSlotId:current.characterSlotId,jobInternal:current.jobInternal,createdAt:current.createdAt,updatedAt:now};
      return storeRevision(buildPairRevision(merged,{
        pairId:current.pairId,pairRevision:current.pairRevision+1,previousRevision:current.pairRevision,
        createdAt:current.createdAt,revisionReason:options2.reason||'PAIR_RELATIONSHIP_REVISION'
      }));
    }
    function listBySlot(characterSlotId){
      const slot=assertString(characterSlotId,'characterSlotId');
      return deepFreeze(Array.from(records.values()).map(r=>r.revisions.get(r.currentRevision)).filter(p=>p.characterSlotId===slot));
    }
    function serialize(){
      const serialized=[];
      for(const [pairId,rec] of Array.from(records.entries()).sort((a,b)=>a[0].localeCompare(b[0]))){
        serialized.push({pairId,currentRevision:rec.currentRevision,revisions:Array.from(rec.revisions.entries()).sort((a,b)=>a[0]-b[0]).map(([,v])=>clone(v))});
      }
      return deepFreeze({schema:REPO_SCHEMA.PAIRS,version:REPOSITORY_VERSION,records:serialized});
    }
    function load(envelope){
      assert(isObject(envelope)&&envelope.schema===REPO_SCHEMA.PAIRS&&Number(envelope.version)===REPOSITORY_VERSION,'invalid BattlePair repository envelope');
      records.clear();
      for(const row of envelope.records||[]){
        const revisions=(row.revisions||[]).slice().sort((a,b)=>Number(a.pairRevision)-Number(b.pairRevision));
        for(const raw of revisions){
          const pair=buildPairRevision(raw,{pairId:raw.pairId,pairRevision:raw.pairRevision,previousRevision:raw.previousRevision,createdAt:raw.createdAt,revisionReason:raw.revisionReason});
          storeRevision(pair);
        }
        const rec=records.get(row.pairId);assert(rec&&rec.currentRevision===Number(row.currentRevision),'BattlePair currentRevision mismatch');
      }
      return api;
    }
    const api=Object.freeze({createPair,revisePair,getCurrent,getRevision,listBySlot,serialize,load});
    if(options.initialState)load(options.initialState);
    return api;
  }

  function createRepositoryBundle(options={}){
    const sessionRepository=createBattleSessionRepository({clock:options.clock,idFactory:options.sessionIdFactory});
    const annotationRepository=createHistoricalAnnotationRepository({sessionRepository,clock:options.clock,idFactory:options.annotationIdFactory});
    const pairRepository=createBattlePairRepository({sessionRepository,clock:options.clock,idFactory:options.pairIdFactory});

    function serialize(){
      return deepFreeze({
        schema:REPO_SCHEMA.BUNDLE,version:REPOSITORY_VERSION,
        sessions:sessionRepository.serialize(),
        annotations:annotationRepository.serialize(),
        pairs:pairRepository.serialize()
      });
    }
    function load(envelope){
      assert(isObject(envelope)&&envelope.schema===REPO_SCHEMA.BUNDLE&&Number(envelope.version)===REPOSITORY_VERSION,'invalid R5 repository bundle envelope');
      sessionRepository.load(envelope.sessions);
      annotationRepository.load(envelope.annotations);
      pairRepository.load(envelope.pairs);
      return api;
    }
    const api=Object.freeze({sessionRepository,annotationRepository,pairRepository,serialize,load});
    if(options.initialState)load(options.initialState);
    return api;
  }

  return Object.freeze({
    SCHEMA_VERSION,REPOSITORY_VERSION,ENTITY,SOURCE_KIND,SESSION_ROLE,KNOWLEDGE_STATE,PROVENANCE,PAIR_STATUS,REPO_SCHEMA,
    clone,deepFreeze,stableStringify,makeOwnerToken,sameOwnerToken,normalizeSessionRef,
    bridgeCurrentCharacterState,
    createBattleSessionRepository,createHistoricalAnnotationRepository,createBattlePairRepository,createRepositoryBundle
  });
});

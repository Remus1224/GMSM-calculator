/*
 * Package C1 — Current HEXA State Contract runtime.
 *
 * This module owns only current-level truth.  It deliberately does not know
 * Battle cap math, Route search, ROI formulas, OCR, or UI layout.
 */
(function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GMSMCurrentHexaStateV2=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';

  const SCHEMA_VERSION=2;
  const STATE=Object.freeze({UNKNOWN:'UNKNOWN',KNOWN:'KNOWN',INVALID:'INVALID'});
  const PROVENANCE=Object.freeze({
    USER_CONFIRMED:'USER_CONFIRMED',PERSISTED_USER_DATA:'PERSISTED_USER_DATA',
    LEGACY_FALLBACK:'LEGACY_FALLBACK',LEGACY_AMBIGUOUS:'LEGACY_AMBIGUOUS',
    ABSENT:'ABSENT',INVALID_SOURCE:'INVALID_SOURCE'
  });
  const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  const freeze=v=>{
    if(v&&typeof v==='object'&&!Object.isFrozen(v)){
      Object.freeze(v);for(const x of Object.values(v))freeze(x);
    }
    return v;
  };
  const keyOf=(jobId,coreKey)=>`${String(jobId||'').trim()}::${String(coreKey||'').trim()}`;
  const validInt=v=>typeof v==='number'&&Number.isInteger(v)&&v>=1&&v<=30;
  const cellBase=(ctx={})=>({schemaVersion:SCHEMA_VERSION,characterId:ctx.characterId??null,canonicalJobId:ctx.jobId??null,coreKey:ctx.coreKey??null,revision:Number.isInteger(ctx.revision)?ctx.revision:0});
  function knownCell(value,ctx={},provenance={kind:PROVENANCE.PERSISTED_USER_DATA}){
    return freeze({...cellBase(ctx),state:STATE.KNOWN,value,reason:null,provenance:clone(provenance),evidence:clone(ctx.evidence||null)});
  }
  function unknownCell(reason='MISSING_ENTRY',ctx={},provenance={kind:PROVENANCE.ABSENT}){
    return freeze({...cellBase(ctx),state:STATE.UNKNOWN,value:null,reason,provenance:clone(provenance),evidence:clone(ctx.evidence||null)});
  }
  function invalidCell(reason='INVALID_TYPE',ctx={},provenance={kind:PROVENANCE.INVALID_SOURCE}){
    return freeze({...cellBase(ctx),state:STATE.INVALID,value:null,reason,provenance:clone(provenance),evidence:clone(ctx.evidence||null)});
  }

  function classifyNumeric(raw,ctx={},provenance={kind:PROVENANCE.PERSISTED_USER_DATA}){
    if(raw===undefined)return unknownCell('UNDEFINED_VALUE',{...ctx,evidence:{raw:null}},provenance);
    if(raw===null)return unknownCell('NULL_VALUE',{...ctx,evidence:{raw:null}},provenance);
    if(typeof raw==='string'){
      if(raw.trim()==='') return unknownCell('EMPTY_VALUE',{...ctx,evidence:{raw}},provenance);
      return invalidCell('INVALID_TYPE',{...ctx,evidence:{raw}},provenance);
    }
    if(typeof raw!=='number') return invalidCell('INVALID_TYPE',{...ctx,evidence:{raw:clone(raw)}},provenance);
    if(!Number.isFinite(raw)) return invalidCell('NON_FINITE_NUMBER',{...ctx,evidence:{raw:String(raw)}},provenance);
    if(!Number.isInteger(raw)) return invalidCell('NON_INTEGER',{...ctx,evidence:{raw}},provenance);
    if(raw<1||raw>30) return invalidCell('OUT_OF_RANGE',{...ctx,evidence:{raw}},provenance);
    return knownCell(raw,ctx,provenance);
  }

  function parseManualText(raw,ctx={}){
    if(raw===undefined||raw===null) return unknownCell(raw===null?'NULL_VALUE':'UNDEFINED_VALUE',{...ctx,evidence:{raw:raw??null}},{kind:'DRAFT'});
    if(typeof raw==='number') return classifyNumeric(raw,ctx,{kind:'DRAFT'});
    if(typeof raw!=='string') return invalidCell('INVALID_TYPE',{...ctx,evidence:{raw:clone(raw)}},{kind:'DRAFT'});
    const text=raw.trim();
    if(!text) return unknownCell('EMPTY_VALUE',{...ctx,evidence:{raw}},{kind:'DRAFT'});
    if(!/^-?\d+(?:\.\d+)?$/.test(text)) return invalidCell('INVALID_TEXT',{...ctx,evidence:{raw}},{kind:'DRAFT'});
    const neg=text.startsWith('-'),body=neg?text.slice(1):text;
    const [whole,frac='']=body.split('.');
    if(frac && /[1-9]/.test(frac)) return invalidCell('NON_INTEGER',{...ctx,evidence:{raw}},{kind:'DRAFT'});
    const sign=neg?-1n:1n;
    let integer;
    try{integer=sign*BigInt(whole||'0');}catch(_){return invalidCell('INVALID_TEXT',{...ctx,evidence:{raw}},{kind:'DRAFT'});}
    if(integer<1n||integer>30n) return invalidCell('OUT_OF_RANGE',{...ctx,evidence:{raw}},{kind:'DRAFT'});
    return knownCell(Number(integer),ctx,{kind:'DRAFT'});
  }

  function validateV2Cell(raw,ctx={}){
    if(!raw||typeof raw!=='object'||Array.isArray(raw)) return invalidCell('INVALID_CELL_SHAPE',{...ctx,evidence:{raw:clone(raw)}},{kind:PROVENANCE.INVALID_SOURCE});
    const state=String(raw.state||'');
    const merged={...ctx,revision:Number.isInteger(raw.revision)?raw.revision:(ctx.revision||0),evidence:clone(raw.evidence||null)};
    const prov=raw.provenance&&typeof raw.provenance==='object'?clone(raw.provenance):{kind:PROVENANCE.INVALID_SOURCE};
    // RC2 defensive persistence boundary: a v2 cell cannot override the envelope
    // owner/job/core supplied by its map key.  Stored identity, when present, is
    // evidence that must agree with the authoritative envelope.
    if(raw.characterId!==undefined&&raw.characterId!==null&&ctx.characterId!==undefined&&ctx.characterId!==null&&String(raw.characterId)!==String(ctx.characterId))
      return invalidCell('CHARACTER_OWNER_MISMATCH',{...merged,evidence:{...(merged.evidence||{}),storedCharacterId:raw.characterId}},prov);
    if(raw.canonicalJobId!==undefined&&raw.canonicalJobId!==null&&String(raw.canonicalJobId)!==String(ctx.jobId||''))
      return invalidCell('CORE_JOB_MISMATCH',{...merged,evidence:{...(merged.evidence||{}),storedJobId:raw.canonicalJobId}},prov);
    if(raw.coreKey!==undefined&&raw.coreKey!==null&&String(raw.coreKey)!==String(ctx.coreKey||''))
      return invalidCell('CORE_KEY_MISMATCH',{...merged,evidence:{...(merged.evidence||{}),storedCoreKey:raw.coreKey}},prov);
    if(state===STATE.KNOWN){
      if(!validInt(raw.value)) return invalidCell('INVALID_CELL_SHAPE',{...merged,evidence:{...(merged.evidence||{}),rawValue:clone(raw.value)}},prov);
      if(![PROVENANCE.USER_CONFIRMED,PROVENANCE.PERSISTED_USER_DATA].includes(String(prov?.kind||'')))
        return invalidCell('UNTRUSTED_KNOWN_PROVENANCE',{...merged,evidence:{...(merged.evidence||{}),storedProvenance:prov?.kind||null}},prov);
      return knownCell(raw.value,merged,prov);
    }
    if(state===STATE.UNKNOWN) return unknownCell(String(raw.reason||'MISSING_ENTRY'),merged,prov);
    if(state===STATE.INVALID) return invalidCell(String(raw.reason||'INVALID_CELL_SHAPE'),merged,prov);
    return invalidCell('INVALID_CELL_SHAPE',{...merged,evidence:{...(merged.evidence||{}),rawState:state}},prov);
  }

  function normalizeLegacyEntry(raw,ctx={}){
    const classified=classifyNumeric(raw,ctx,{kind:PROVENANCE.PERSISTED_USER_DATA,sourceSchema:'legacy-v1'});
    if(classified.state!==STATE.KNOWN) return classified;
    if(classified.value===1){
      return unknownCell('LEGACY_AMBIGUOUS_ONE',{...ctx,evidence:{raw:1,candidateValue:1,sourceSchema:'legacy-v1'}},{kind:'LEGACY_AMBIGUOUS_ONE',sourceSchema:'legacy-v1'});
    }
    return knownCell(classified.value,ctx,{kind:PROVENANCE.PERSISTED_USER_DATA,sourceSchema:'legacy-v1',confirmedAt:null});
  }

  function fromPersistence(raw,{characterId=null}={}){
    if(raw&&typeof raw==='object'&&!Array.isArray(raw)&&Number(raw.schemaVersion)===SCHEMA_VERSION&&raw.entries&&typeof raw.entries==='object'&&!Array.isArray(raw.entries)){
      if(characterId!==null&&characterId!==undefined&&raw.characterId!==null&&raw.characterId!==undefined&&String(raw.characterId)!==String(characterId))
        return freeze({schemaVersion:SCHEMA_VERSION,characterId,snapshotRevision:0,sourceStatus:'INVALID_ENVELOPE_OWNER',entries:{},migration:{reason:'CHARACTER_OWNER_MISMATCH',storedCharacterId:raw.characterId}});
      const owner=characterId??raw.characterId??null,revision=Number.isInteger(raw.snapshotRevision)?raw.snapshotRevision:0,entries={};
      for(const [key,value] of Object.entries(raw.entries)){
        const split=key.split('::'),jobId=split.shift()||'',coreKey=split.join('::');
        entries[key]=validateV2Cell(value,{characterId:owner,jobId,coreKey,revision});
      }
      return freeze({schemaVersion:SCHEMA_VERSION,characterId:owner,snapshotRevision:revision,sourceStatus:'READY',entries,migration:clone(raw.migration||null)});
    }
    if(raw===undefined||raw===null) raw={};
    if(typeof raw!=='object'||Array.isArray(raw)){
      return freeze({schemaVersion:SCHEMA_VERSION,characterId,snapshotRevision:0,sourceStatus:'INVALID_ENVELOPE',entries:{},migration:{from:'legacy-v1',reason:'INVALID_ENVELOPE',raw:clone(raw)}});
    }
    const entries={};
    for(const [key,value] of Object.entries(raw)){
      if(!key.includes('::')) continue;
      const split=key.split('::'),jobId=split.shift()||'',coreKey=split.join('::');
      entries[key]=normalizeLegacyEntry(value,{characterId,jobId,coreKey,revision:0});
    }
    return freeze({schemaVersion:SCHEMA_VERSION,characterId,snapshotRevision:0,sourceStatus:'READY',entries,migration:{from:'legacy-v1',committed:false}});
  }

  function getCell(snapshot,jobId,coreKey){
    const key=keyOf(jobId,coreKey),ctx={characterId:snapshot?.characterId??null,jobId:String(jobId||''),coreKey:String(coreKey||''),revision:Number(snapshot?.snapshotRevision)||0};
    const raw=snapshot?.entries?.[key];
    if(!raw) return unknownCell('MISSING_ENTRY',ctx,{kind:PROVENANCE.ABSENT});
    const cell=validateV2Cell(raw,ctx);
    if(cell.canonicalJobId&&cell.canonicalJobId!==ctx.jobId) return invalidCell('CORE_JOB_MISMATCH',{...ctx,evidence:{storedJobId:cell.canonicalJobId}},cell.provenance);
    if(cell.coreKey&&cell.coreKey!==ctx.coreKey) return invalidCell('INVALID_CELL_SHAPE',{...ctx,evidence:{storedCoreKey:cell.coreKey}},cell.provenance);
    return cell;
  }

  function jobView(snapshot,jobId,defs=[]){
    const cellsByCoreKey={},knownKeys=[],unknownKeys=[],invalidKeys=[];
    for(const core of defs||[]){
      const coreKey=String(core?.coreKey||'');if(!coreKey)continue;
      const cell=getCell(snapshot,jobId,coreKey);cellsByCoreKey[coreKey]=cell;
      if(cell.state===STATE.KNOWN)knownKeys.push(coreKey);else if(cell.state===STATE.INVALID)invalidKeys.push(coreKey);else unknownKeys.push(coreKey);
    }
    return freeze({schemaVersion:SCHEMA_VERSION,characterId:snapshot?.characterId??null,jobId:String(jobId||''),snapshotRevision:Number(snapshot?.snapshotRevision)||0,definitionsStatus:Array.isArray(defs)?'READY':'UNAVAILABLE',cellsByCoreKey,knownKeys,unknownKeys,invalidKeys,complete:unknownKeys.length===0&&invalidKeys.length===0&&Object.keys(cellsByCoreKey).length>0});
  }

  function validatedVector(view,{requiredKeys=null}={}){
    const keys=Array.isArray(requiredKeys)?requiredKeys:Object.keys(view?.cellsByCoreKey||{}),levels={},reasons=[];
    for(const key of keys){
      const cell=view?.cellsByCoreKey?.[key]||unknownCell('MISSING_ENTRY',{jobId:view?.jobId||'',coreKey:key,revision:view?.snapshotRevision||0});
      if(cell.state!==STATE.KNOWN){reasons.push({coreKey:key,state:cell.state,reason:cell.reason||'CURRENT_LEVEL_UNKNOWN'});continue;}
      levels[key]=cell.value;
    }
    return freeze({ready:reasons.length===0,characterId:view?.characterId??null,jobId:view?.jobId||'',snapshotRevision:view?.snapshotRevision||0,levels:freeze(levels),reasons:freeze(reasons)});
  }

  function commit(snapshot,{characterId=null,jobId,coreKey,rawInput,confirmedAt=null}={}){
    const draft=parseManualText(rawInput,{characterId:characterId??snapshot?.characterId??null,jobId:String(jobId||''),coreKey:String(coreKey||''),revision:Number(snapshot?.snapshotRevision)||0});
    const current=getCell(snapshot,jobId,coreKey);
    if(draft.state===STATE.UNKNOWN) return freeze({status:'REJECTED_UNKNOWN',committed:false,current,draft,reason:draft.reason});
    if(draft.state===STATE.INVALID) return freeze({status:'REJECTED_INVALID',committed:false,current,draft,reason:draft.reason});
    const revision=(Number(snapshot?.snapshotRevision)||0)+1,key=keyOf(jobId,coreKey),entries={...(snapshot?.entries||{})};
    entries[key]=knownCell(draft.value,{characterId:characterId??snapshot?.characterId??null,jobId:String(jobId||''),coreKey:String(coreKey||''),revision},{kind:PROVENANCE.USER_CONFIRMED,confirmedAt:confirmedAt||new Date().toISOString(),sourceSchema:'c1-v2'});
    const next=freeze({schemaVersion:SCHEMA_VERSION,characterId:characterId??snapshot?.characterId??null,snapshotRevision:revision,sourceStatus:'READY',entries,migration:{...(clone(snapshot?.migration)||{}),committed:true,version:SCHEMA_VERSION}});
    return freeze({status:'SAVED',committed:true,current:entries[key],draft,snapshot:next});
  }

  function serialize(snapshot){
    return clone({schemaVersion:SCHEMA_VERSION,characterId:snapshot?.characterId??null,snapshotRevision:Number(snapshot?.snapshotRevision)||0,sourceStatus:snapshot?.sourceStatus||'READY',entries:snapshot?.entries||{},migration:snapshot?.migration||null});
  }

  return Object.freeze({SCHEMA_VERSION,STATE,PROVENANCE,keyOf,knownCell,unknownCell,invalidCell,parseManualText,fromPersistence,getCell,jobView,validatedVector,commit,serialize});
});

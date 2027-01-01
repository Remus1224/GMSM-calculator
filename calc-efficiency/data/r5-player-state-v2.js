/* R5-P5/P8 — versioned player-state envelope helper. */
(function(root,factory){
  const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GMSMR5PlayerStateV2=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const SCHEMA='GMSM_PLAYER_STATE_V2',VERSION=2;
  const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  function wrap({legacyState=null,r5State=null,characterSlotId=null,jobInternal=null}={}){return {schema:SCHEMA,version:VERSION,characterSlotId:characterSlotId??null,jobInternal:jobInternal??null,legacyState:clone(legacyState),r5State:clone(r5State),savedAt:new Date().toISOString()};}
  function unwrap(payload){if(payload?.schema===SCHEMA&&Number(payload?.version)===VERSION)return {kind:'R5_V2',...clone(payload)};return {kind:'LEGACY_V1',legacyState:clone(payload)};}
  function slotCompatible(payload,slotId,jobInternal){const p=unwrap(payload);if(p.kind!=='R5_V2')return {ok:true,legacy:true};const slotOk=!p.characterSlotId||!slotId||String(p.characterSlotId)===String(slotId);const jobOk=!p.jobInternal||!jobInternal||String(p.jobInternal)===String(jobInternal);return {ok:slotOk&&jobOk,slotOk,jobOk,legacy:false,reason:slotOk?(jobOk?'OK':'JOB_OWNER_MISMATCH'):'SLOT_OWNER_MISMATCH'};}
  return Object.freeze({SCHEMA,VERSION,wrap,unwrap,slotCompatible});
});

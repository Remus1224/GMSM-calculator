'use strict';
// C4-RC1 Route worker: the heavy route search owns no DOM and receives one immutable
// structured-clone snapshot per explicit user request.
self.window=self;
importScripts(
  'data/defense-context-v0.2.js',
  'efficiency-engine.js',
  'data/hexa-origin-core-map-v0.1.js',
  'data/hexa-calculator-data-v1.js',
  'data/sia-skill-effects-v0.1.js',
  'data/hexa-cost-data-v0.1.js',
  'data/hexa-effect-scope-v0.1.js',
  'data/sia-hexa-special-models-v0.1.js',
  'data/battle-two-run-evidence-v0.3r7.js',
  'hexa-efficiency-engine.js',
  'hexa-route-planner.js',
  'data/hexa-route-execution-v0.4.js'
);
self.onmessage=(event)=>{
  const msg=event?.data||{};
  if(msg.type==='PING'){
    self.postMessage({type:'PONG',requestId:msg.requestId||0,workerVersion:self.GMSMHexaRouteExecutionV04?.VERSION||'UNKNOWN'});
    return;
  }
  if(msg.type!=='RUN') return;
  const requestId=Number(msg.requestId)||0;
  try{
    const bundle=self.GMSMHexaRouteExecutionV04.compute(msg.payload||{});
    const owner=msg.owner||msg.payload?.routeOpts?.owner||bundle?.owner||null;
    self.postMessage({type:'RESULT',requestId,owner,bundle});
  }catch(error){
    self.postMessage({type:'ERROR',requestId,error:{name:String(error?.name||'Error'),message:String(error?.message||error),stack:String(error?.stack||'')}});
  }
};

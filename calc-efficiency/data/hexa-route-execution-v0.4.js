(function(root,factory){
  const api=factory(root);
  if(typeof module==='object'&&module.exports) module.exports=api;
  else root.GMSMHexaRouteExecutionV04=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(root){
  'use strict';
  const VERSION='C4_ROUTE_EXECUTION_V1';
  function plain(value,seen=new WeakSet()){
    if(value===null||value===undefined) return value;
    if(typeof value==='number'||typeof value==='string'||typeof value==='boolean') return value;
    if(typeof value==='function') return undefined;
    if(typeof value!=='object') return String(value);
    if(seen.has(value)) return undefined;
    seen.add(value);
    let result;
    if(Array.isArray(value)) result=value.map(v=>plain(v,seen)).filter(v=>v!==undefined);
    else if(value instanceof Map){
      const out=[];
      for(const [k,v] of value.entries()) out.push([plain(k,seen),plain(v,seen)]);
      result={__c4Type:'Map',entries:out};
    } else if(value instanceof Set) result={__c4Type:'Set',values:[...value].map(v=>plain(v,seen))};
    else {
      const out={};
      for(const key of Object.keys(value)){
        // Internal planner indexes can contain large reusable state and methods. They
        // are needed while computing dominance, but never by the presentation layer.
        if(key==='_accuracyIndex'||key==='_dominanceAudit') continue;
        const v=plain(value[key],seen);
        if(v!==undefined) out[key]=v;
      }
      result=out;
    }
    seen.delete(value);
    return result;
  }
  function stable(value){
    if(value===null||value===undefined) return value;
    if(Array.isArray(value)) return value.map(stable);
    if(typeof value==='object'){ const out={}; for(const key of Object.keys(value).sort()){ const v=stable(value[key]); if(v!==undefined) out[key]=v; } return out; }
    if(typeof value==='number') return Number.isFinite(value)?value:String(value);
    if(typeof value==='string'||typeof value==='boolean') return value;
    return undefined;
  }
  function signature(payload={}){
    const mode=String(payload.mode||'big').toLowerCase()==='small'?'small':'big';
    return JSON.stringify(stable({mode,routeOpts:payload.routeOpts||{}}));
  }
  function compute(payload={}){
    const planner=root.GMSMHexaRoutePlanner;
    if(!planner) throw new Error('HEXA_ROUTE_PLANNER_UNAVAILABLE');
    const routeOpts=payload.routeOpts||{};
    const mode=String(payload.mode||'big').toLowerCase()==='small'?'small':'big';
    const advancedAudit=Boolean(payload.advancedAudit);
    const started=(root.performance&&typeof root.performance.now==='function')?root.performance.now():Date.now();
    const contributionState=planner.makeState?planner.makeState(routeOpts):null;
    const routeAnalysis=planner.analyzeMode?planner.analyzeMode(routeOpts,mode):(planner.analyze?planner.analyze(routeOpts)?.[mode]:null);
    const opportunityAnalysis=planner.analyzeOpportunity?planner.analyzeOpportunity(routeOpts,{maxStates:12000,topK:24,cache:true}):null;
    const fullProgression=planner.simulateMonotonicRoute
      ? planner.simulateMonotonicRoute(routeOpts,mode,{maxSteps:180,maxStates:30000,topK:72,cache:true})
      : (planner.simulatePriorityRoute?planner.simulatePriorityRoute(routeOpts,mode,{maxSteps:180}):(planner.simulateToMax?planner.simulateToMax(routeOpts,mode,{maxSegments:240}):null));
    const routeSensitivityAudit=advancedAudit&&planner.auditPriorityRoute&&fullProgression
      ? planner.auditPriorityRoute(routeOpts,mode,{maxSteps:180,route:fullProgression}) : null;
    const routeBudgetAudit=advancedAudit&&planner.auditRouteBudgets&&fullProgression
      ? planner.auditRouteBudgets(routeOpts,mode,{route:fullProgression,maxSteps:180,maxStates:30000,topK:72,cache:false}) : null;
    const ended=(root.performance&&typeof root.performance.now==='function')?root.performance.now():Date.now();
    return plain({
      version:VERSION,
      plannerVersion:planner.VERSION||null,
      mode,
      advancedAudit,
      owner:plain(routeOpts.owner||null),
      elapsedMs:Math.max(0,Number(ended)-Number(started)),
      contributionUniverse:contributionState?.contributionUniverse||null,
      routeAnalysis,
      opportunityAnalysis,
      fullProgression,
      routeSensitivityAudit,
      routeBudgetAudit
    });
  }
  return {VERSION,compute,plain,stable,signature};
});

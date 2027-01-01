(() => {
  'use strict';

  // P8A models one hypothetical input only. It returns a calculation view and
  // never owns or mutates Formal Character or Battle evidence.
  function finite(value) {
    // RC2-R3 correctness: missing Formal Character data is UNKNOWN, never 0.
    // JavaScript Number(null) / Number('') both become 0, so reject missing
    // values before numeric coercion. Explicit numeric zero remains valid.
    if (value === null || value === undefined || String(value).trim() === '') return null;
    const n=Number(value);
    return Number.isFinite(n) ? n : null;
  }

  function resolve({formalValues={}, enabled=false, rawMaxDamage=''}={}) {
    const formalMaxDamage=finite(formalValues.maxDamage);
    const raw=String(rawMaxDamage ?? '').trim();
    const override=raw==='' ? null : finite(raw);
    const overrideValid=override!==null && override>=0;
    const status=!enabled
      ? 'FORMAL'
      : raw==='' ? 'SIMULATION_VALUE_REQUIRED'
      : overrideValid ? 'SIMULATION_OVERRIDE'
      : 'SIMULATION_VALUE_INVALID';
    const effectiveCalculationMaxDamage=status==='FORMAL'
      ? formalMaxDamage
      : status==='SIMULATION_OVERRIDE' ? override : null;
    return Object.freeze({
      kind:'MAX_DAMAGE_SIMULATION_V1', status, enabled:Boolean(enabled),
      formalMaxDamage, simulatedMaxDamage:overrideValid ? override : null,
      effectiveCalculationMaxDamage,
      values:Object.freeze({...formalValues,maxDamage:effectiveCalculationMaxDamage})
    });
  }

  window.GMSMSimulationContextV01=Object.freeze({resolve});
})();

(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.GMSMEfficiencyEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const VERSION = '0.10.0';
  const RANDOM_MIN = 0.95;
  const RANDOM_MAX = 1.05;

  const CHANGE_DEFS = {
    physicalAttack: { label: '物理攻擊力', unit: '數值', group: 'physical' },
    physicalAttackPct: { label: '物理攻擊力(%)', unit: '百分點', group: 'physical' },
    physicalDamagePct: { label: '物理傷害(%)', unit: '百分點', group: 'physical' },
    magicAttack: { label: '魔法攻擊力', unit: '數值', group: 'magic' },
    magicAttackPct: { label: '魔法攻擊力(%)', unit: '百分點', group: 'magic' },
    magicDamagePct: { label: '魔法傷害(%)', unit: '百分點', group: 'magic' },
    bossAttackPct: { label: 'BOSS 攻擊力(%)', unit: '百分點', group: 'common', bossOnly: true },
    critDamagePct: { label: '致命攻擊傷害(%)', unit: '百分點', group: 'common' },
    finalDamagePct: { label: '最終傷害(%)', unit: '百分點', group: 'common' },
    skillDamage: { label: '技能傷害(%)', unit: '百分點', group: 'skill' },
    skillSpecificDamage: { label: '技能額外物理／魔法傷害(%)', unit: '百分點', group: 'skill' },
    skillFinalDamage: { label: '技能最終傷害(%)', unit: '百分點', group: 'skill' },
    iedSourcePct: { label: '新增無視防禦率來源(%)', unit: '獨立來源', group: 'defense' },
    maxDamage: { label: '最大傷害', unit: '數值', group: 'cap' }
  };

  function pct(v) { return Number(v || 0) / 100; }
  function finite(v) { return v !== null && v !== '' && typeof v !== 'undefined' && Number.isFinite(Number(v)); }
  function clamp01(v) { return Math.max(0, Math.min(1, Number(v) || 0)); }

  function attackKeys(type) {
    if (type === 'physical') return { attack: 'physicalAttack', attackPct: 'physicalAttackPct', damagePct: 'physicalDamagePct', label: '物理' };
    if (type === 'magic') return { attack: 'magicAttack', attackPct: 'magicAttackPct', damagePct: 'magicDamagePct', label: '魔法' };
    return null;
  }

  function validTargetType(type) { return type === 'boss' || type === 'normal'; }
  function candidateConsumesBaselineCritDamage(change) { return change?.key === 'critDamagePct'; }

  function validateContext(ctx, options = {}) {
    const keys = attackKeys(ctx.attackType);
    const vals = ctx.values || {};
    const missing = [];
    if (!keys) missing.push('attackType');
    if (!validTargetType(ctx.targetType)) missing.push('targetType');
    if (keys) [keys.attack, keys.attackPct, keys.damagePct, 'finalDamagePct'].forEach(k => { if (!finite(vals[k])) missing.push(k); });
    if (ctx.targetType === 'boss' && !finite(vals.bossAttackPct)) missing.push('bossAttackPct');
    if (!finite(ctx.skillDamage)) missing.push('skillDamage');
    if (!finite(ctx.skillSpecificDamage)) missing.push('skillSpecificDamage');
    if (!finite(ctx.skillFinalDamage)) missing.push('skillFinalDamage');
    if (options.requireCritDamage && !finite(vals.critDamagePct)) missing.push('critDamagePct');
    return { ok: missing.length === 0, missing, keys };
  }

  function formula(ctx, options) {
    const check = validateContext(ctx, options);
    if (!check.ok) {
      const err = new Error('缺少公式必要欄位');
      err.missing = check.missing;
      err.status = (check.missing.includes('attackType') || check.missing.includes('targetType')) ? 'PENDING_CONTEXT' : 'NOT_READY';
      throw err;
    }
    const vals = ctx.values;
    const keys = check.keys;
    const atk = Number(vals[keys.attack]);
    if (!(atk > 0)) throw new Error(`${keys.label}攻擊力必須大於 0`);

    const skill = pct(ctx.skillDamage);
    const damageTerm = 1 + pct(vals[keys.damagePct]) + pct(ctx.skillSpecificDamage);
    const finalTerm = 1 + pct(vals.finalDamagePct) + pct(ctx.skillFinalDamage);
    const attackPercent = pct(vals[keys.attackPct]);
    const bossAttack = pct(vals.bossAttackPct);
    const attackTerm = ctx.targetType === 'boss'
      ? 1 + attackPercent + skill * bossAttack
      : 1 + attackPercent;

    const critDamage = finite(vals.critDamagePct) ? pct(vals.critDamagePct) : 0;
    const critTerm = 1.2 + critDamage;

    const total = atk * skill * damageTerm * finalTerm * attackTerm * critTerm;
    return {
      total,
      terms: { atk, skill, damageTerm, finalTerm, attackTerm, critTerm },
      keys
    };
  }

  function combineIEDPct(sourcesPct) {
    let remain = 1;
    (sourcesPct || []).forEach(v => {
      if (!finite(v)) return;
      remain *= 1 - clamp01(pct(v));
    });
    return (1 - remain) * 100;
  }

  function defenseFactor(monsterDefensePct, totalIEDPct) {
    const md = Math.max(0, pct(monsterDefensePct));
    const ied = clamp01(pct(totalIEDPct));
    return Math.max(0, 1 - md * (1 - ied));
  }

  function defenseSnapshot(ctx) {
    // C2: all formal defense/cap consumers share the same UNKNOWN-preserving
    // evaluator.  Keep a local fallback only for isolated legacy/unit loads
    // where the C2 module has not been installed.
    if (root?.GMSMDefenseContextV02?.evaluateLegacy) return root.GMSMDefenseContextV02.evaluateLegacy(ctx||{});
    const vals = ctx.values || {};
    const targetDefensePct = finite(ctx.targetDefensePct) ? Number(ctx.targetDefensePct) : null;
    const panelIEDPct = finite(vals.iedPct) ? Number(vals.iedPct) : null;
    const skillIEDPct = finite(ctx.skillIEDPct) ? Number(ctx.skillIEDPct) : 0;
    const extraIEDSourcesPct = Array.isArray(ctx.extraIEDSourcesPct) ? ctx.extraIEDSourcesPct.filter(finite).map(Number) : [];
    const defenseKnown = targetDefensePct !== null;
    const maxDamage = finite(vals.maxDamage) ? Number(vals.maxDamage) : null;
    const totalIEDPct = panelIEDPct !== null ? combineIEDPct([panelIEDPct, skillIEDPct, ...extraIEDSourcesPct]) : null;
    if (!defenseKnown) return { targetDefensePct:null, defenseKnown:false, panelIEDPct, skillIEDPct, extraIEDSourcesPct, totalIEDPct, factor:null, maxDamage, effectiveCap:null };
    if (targetDefensePct===0) return { targetDefensePct, defenseKnown:true, panelIEDPct, skillIEDPct, extraIEDSourcesPct, totalIEDPct, factor:1, maxDamage, effectiveCap:maxDamage };
    if (totalIEDPct===null) return { targetDefensePct, defenseKnown:true, panelIEDPct, skillIEDPct, extraIEDSourcesPct, totalIEDPct:null, factor:null, maxDamage, effectiveCap:null };
    const factor = defenseFactor(targetDefensePct, totalIEDPct);
    return { targetDefensePct, defenseKnown:true, panelIEDPct, skillIEDPct, extraIEDSourcesPct, totalIEDPct, factor, maxDamage, effectiveCap:factor!==null&&maxDamage!==null?maxDamage*factor:null };
  }

  function capStatus(uncappedMiddle, effectiveCap) {
    if (!(finite(uncappedMiddle) && Number(uncappedMiddle) > 0 && finite(effectiveCap) && Number(effectiveCap) >= 0)) {
      return { code: 'unknown', label: '未校準' };
    }
    const d = Number(uncappedMiddle);
    const c = Number(effectiveCap);
    if (c >= RANDOM_MAX * d) return { code: 'uncapped', label: '未卡頂' };
    if (c <= RANDOM_MIN * d) return { code: 'stable-cap', label: '穩頂' };
    return { code: 'partial-cap', label: '卡頂區間' };
  }

  function clippedHit(uncappedMiddle, effectiveCap, randomFactor) {
    const d = Number(uncappedMiddle);
    const c = Number(effectiveCap);
    const r = Number(randomFactor);
    if (!(Number.isFinite(d) && d >= 0 && Number.isFinite(c) && c >= 0 && Number.isFinite(r))) return null;
    return Math.min(d * r, c);
  }

  function capGainRange(beforeD, beforeC, afterD, afterC, samples = 401) {
    const beforeMidHit = clippedHit(beforeD, beforeC, 1);
    const afterMidHit = clippedHit(afterD, afterC, 1);
    if (!(beforeMidHit > 0) || afterMidHit === null) return null;

    const middleRatio = afterMidHit / beforeMidHit;
    let minRatio = Infinity;
    let maxRatio = -Infinity;
    const n = Math.max(11, Math.floor(samples));
    for (let i = 0; i < n; i += 1) {
      const r = RANDOM_MIN + (RANDOM_MAX - RANDOM_MIN) * (i / (n - 1));
      const b = clippedHit(beforeD, beforeC, r);
      const a = clippedHit(afterD, afterC, r);
      if (!(b > 0) || a === null) continue;
      const ratio = a / b;
      if (ratio < minRatio) minRatio = ratio;
      if (ratio > maxRatio) maxRatio = ratio;
    }
    if (!Number.isFinite(minRatio) || !Number.isFinite(maxRatio)) return null;
    return {
      middleRatio,
      middleGainPct: (middleRatio - 1) * 100,
      minGainPct: (minRatio - 1) * 100,
      maxGainPct: (maxRatio - 1) * 100
    };
  }

  function cloneContext(ctx) {
    return {
      values: { ...(ctx.values || {}) },
      attackType: ctx.attackType,
      targetType: ctx.targetType,
      skillDamage: Number(ctx.skillDamage),
      skillSpecificDamage: Number(ctx.skillSpecificDamage),
      skillFinalDamage: Number(ctx.skillFinalDamage),
      targetDefensePct: finite(ctx.targetDefensePct) ? Number(ctx.targetDefensePct) : null,
      skillIEDPct: finite(ctx.skillIEDPct) ? Number(ctx.skillIEDPct) : 0,
      uncappedMiddle: finite(ctx.uncappedMiddle) ? Number(ctx.uncappedMiddle) : null,
      extraIEDSourcesPct: Array.isArray(ctx.extraIEDSourcesPct) ? [...ctx.extraIEDSourcesPct] : []
    };
  }

  function applyChange(ctx, change) {
    const next = cloneContext(ctx);
    const key = change.key;
    const delta = Number(change.delta);
    if (!finite(delta)) throw new Error('比較方案的增加值不是有效數字');
    if (!CHANGE_DEFS[key]) throw new Error(`不支援的比較項目：${key}`);

    if (key === 'skillDamage') next.skillDamage += delta;
    else if (key === 'skillSpecificDamage') next.skillSpecificDamage += delta;
    else if (key === 'skillFinalDamage') next.skillFinalDamage += delta;
    else if (key === 'iedSourcePct') next.extraIEDSourcesPct.push(delta);
    else {
      if (!finite(next.values[key])) throw new Error(`目前缺少「${CHANGE_DEFS[key].label}」`);
      next.values[key] = Number(next.values[key]) + delta;
    }
    return next;
  }

  function compare(ctx, change) {
    const def = CHANGE_DEFS[change.key];
    if (!def) throw new Error('未知比較項目');
    const requireCritDamage = candidateConsumesBaselineCritDamage(change);
    const context = validateContext(ctx, { requireCritDamage });
    if (!context.ok) {
      const err = new Error('缺少公式必要欄位');
      err.missing = context.missing;
      err.status = (context.missing.includes('attackType') || context.missing.includes('targetType')) ? 'PENDING_CONTEXT' : 'NOT_READY';
      throw err;
    }
    if (def.bossOnly && ctx.targetType !== 'boss') {
      return {
        ok: true,
        gainPct: 0,
        ratio: 1,
        formulaGainPct: 0,
        uncappedEffectiveGainPct: 0,
        label: def.label,
        delta: Number(change.delta),
        note: '一般怪物模式下，BOSS 攻擊力不作用。',
        kind: 'normal'
      };
    }

    const before = formula(ctx, { requireCritDamage });
    const afterCtx = applyChange(ctx, change);
    const after = formula(afterCtx, { requireCritDamage });
    const formulaRatio = after.total / before.total;
    const formulaGainPct = (formulaRatio - 1) * 100;
    const warnings = [];
    let kind = 'normal';

    if (change.key === 'critDamagePct') {
      const critRate = Number(ctx.values?.critRate);
      if (!finite(critRate) || critRate < 100) {
        warnings.push('目前致命攻擊率未達 100% 或未取得；此結果代表「致命一擊本身」的傷害增幅，不等同整體平均傷害增幅。');
        kind = 'critical-hit';
      } else {
        warnings.push('此結果仍未扣除目標的致命攻擊抵抗。');
      }
    }

    const beforeDefense = defenseSnapshot(ctx);
    const afterDefense = defenseSnapshot(afterCtx);
    let defenseRatio = 1;
    let defenseReady = true;
    if (beforeDefense.factor === null || afterDefense.factor === null) {
      defenseReady = false;
      defenseRatio = null;
      if (change.key === 'iedSourcePct') warnings.push(ctx.targetDefensePct===null?'目標防禦率尚未設定，因此無法計算新增 IED 的實際效益。':'目標防禦率大於 0，但沒有取得角色面板無視防禦率，因此無法計算新增 IED 的實際效益。');
    } else if (beforeDefense.factor === 0) {
      defenseReady = false;
      defenseRatio = null;
      warnings.push('目前無視防禦等效傷害倍率為 0，無法由相對倍率推導變更後傷害。');
    } else {
      defenseRatio = afterDefense.factor / beforeDefense.factor;
    }

    const uncappedEffectiveRatio = defenseRatio === null ? null : formulaRatio * defenseRatio;
    const uncappedEffectiveGainPct = uncappedEffectiveRatio === null ? null : (uncappedEffectiveRatio - 1) * 100;

    const d = finite(ctx.uncappedMiddle) && Number(ctx.uncappedMiddle) > 0 ? Number(ctx.uncappedMiddle) : null;
    let cap = null;
    if (d !== null && defenseReady && beforeDefense.effectiveCap !== null && afterDefense.effectiveCap !== null && uncappedEffectiveRatio !== null) {
      const afterD = d * uncappedEffectiveRatio;
      cap = {
        beforeD: d,
        afterD,
        beforeC: beforeDefense.effectiveCap,
        afterC: afterDefense.effectiveCap,
        beforeStatus: capStatus(d, beforeDefense.effectiveCap),
        afterStatus: capStatus(afterD, afterDefense.effectiveCap),
        gain: capGainRange(d, beforeDefense.effectiveCap, afterD, afterDefense.effectiveCap)
      };
    }

    if (change.key === 'maxDamage' && !cap) {
      warnings.push('最大傷害不會提高未卡頂傷害；需要「未卡頂基準中間值 D」才能估計目前卡頂狀態與最大傷害的即時效益。');
    }
    if (change.key === 'iedSourcePct') {
      warnings.push('新增無視防禦率以「新的獨立來源」計算，採補集乘法，不是直接把面板 IED 加上同樣百分點。');
    }

    return {
      ok: true,
      gainPct: formulaGainPct,
      ratio: formulaRatio,
      formulaGainPct,
      formulaRatio,
      defenseRatio,
      uncappedEffectiveRatio,
      uncappedEffectiveGainPct,
      label: def.label,
      delta: Number(change.delta),
      unit: def.unit,
      kind,
      warnings,
      beforeTerms: before.terms,
      afterTerms: after.terms,
      beforeDefense,
      afterDefense,
      cap
    };
  }

  function compareMany(ctx, changes) {
    return changes.map((change, index) => {
      try {
        return { index, change, ...compare(ctx, change) };
      } catch (error) {
        return { index, change, ok: false, status: error.status || 'NOT_READY', error: error.message || String(error), missing: error.missing || [] };
      }
    });
  }

  function availableChanges(attackType, targetType) {
    const keys = attackKeys(attackType);
    if (!keys || !validTargetType(targetType)) return [];
    const order = [keys.attack, keys.attackPct, keys.damagePct];
    if (targetType === 'boss') order.push('bossAttackPct');
    order.push('critDamagePct', 'finalDamagePct', 'skillDamage', 'skillSpecificDamage', 'skillFinalDamage', 'iedSourcePct', 'maxDamage');
    return order.map(key => ({ key, ...CHANGE_DEFS[key] }));
  }

  return {
    VERSION, RANDOM_MIN, RANDOM_MAX, CHANGE_DEFS, attackKeys, validTargetType, candidateConsumesBaselineCritDamage, validateContext, formula,
    combineIEDPct, defenseFactor, defenseSnapshot, capStatus, clippedHit, capGainRange,
    compare, compareMany, availableChanges
  };
});

/* Battle result presentation: reuse the frozen defense formula with formal inputs. */
(function(root){
  'use strict';
  const numeric=value=>typeof value==='number' && Number.isFinite(value);
  const tolerance=0.006;
  // Only explicitly registered, job-scoped families share confirmed cap effects.
  function familyName(name){
    return String(name||'').normalize('NFKC').trim().replace(/\s*(?=[IVXLCDM]+$)(?=[IVXLCDM]*[IVXLCDM]$)M{0,3}(?:CM|CD|D?C{0,3})(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{0,3})$/i,'').trim();
  }
  function confirmedFamilyEffect(name,job,catalog){
    if(!name || catalog?.job!==job)return null;
    const normalized=familyName(name);
    const record=catalog.records?.find(item=>item.capAutoApply===true && item.capFamilyMatch==='trailingRomanNumeral' && item.skillFamilyName===normalized && numeric(item.skillIEDPct));
    return record?{record,iedPct:record.skillIEDPct}:null;
  }
  function evaluate(row,context,engine){
    const pending=(reason,reasonCode='conditions',extra={})=>({code:'unknown',label:'待判定',reason,reasonCode,effectiveCap:null,...extra});
    const values=context?.values||{};
    const missing=[];
    if(!context?.jobReady) missing.push('職業');
    if(!numeric(values.maxDamage)||values.maxDamage<=0) missing.push('角色最大傷害');
    // DEF=0 is a mathematical special case: exact cap does not require IED.
    const targetKnown=numeric(context?.targetDefensePct)&&context.targetDefensePct>=0;
    if(!targetKnown) missing.push('BOSS／目標防禦');
    if(targetKnown && context.targetDefensePct>0 && (!numeric(values.iedPct)||values.iedPct<0||values.iedPct>100)) missing.push('角色無視防禦');
    if(missing.length) return pending(`待補：${missing.join('、')}`,'missing-inputs');
    // DEF=0 => cap is exactly MaxDamage; skill/panel IED readiness is irrelevant
    // to the cap, while the IED fields themselves may remain unknown.
    if(context.targetDefensePct>0 && !context.effectReady) return pending(context.effectReason||'待確認此技能的上限效果／HEXA條件',context.effectReasonCode||'conditions');
    if(!engine?.defenseSnapshot) return pending('上限公式尚未就緒');
    const defense=engine.defenseSnapshot(context);
    const cap=defense?.effectiveCap;
    if(!numeric(cap)||cap<=0) return pending('尚無有效傷害上限');
    if(!numeric(row?.min)||!numeric(row?.max)||row.min<=0||row.max<row.min || (numeric(row.avg)&&(row.avg<row.min||row.avg>row.max))) return pending('請核對技能最小／平均／最大傷害');
    if(!numeric(row.hits)||!Number.isInteger(row.hits)||row.hits<=0) return pending('請核對有效打擊次數');
    if(row.hits<30 && !context.sampleConfirmed) return pending('打擊樣本不足30次；確認資料無誤後，可依本場樣本判定');

    // C2-R1: target consistency may only use an observed cap from the SAME
    // skill/effect context.  Session-wide common caps are observational evidence
    // only and must never be paired with another skill's IED/HEXA effect.
    const targetConsistency=context.targetConsistency||null;
    if(targetConsistency?.code==='MISMATCH') {
      return pending(`${targetConsistency.sourceSkill||'本技能'} 的 Min／Avg／Max 高度一致，形成技能自身觀測上限 ${Math.round(targetConsistency.observedCap).toLocaleString('zh-TW')}；依同一技能的角色 IED／HEXA 效果反推 BOSS 防禦約 ${targetConsistency.inferredTargetDefensePct.toFixed(2)}%，但目前選擇 ${targetConsistency.selectedDefensePct.toFixed(0)}%。請先核對 BOSS 條件，再判定卡頂。`,'target-mismatch',{label:'BOSS條件不一致',effectiveCap:cap,targetConsistency,observedCap:Number(targetConsistency.observedCap)});
    }

    if(row.max>cap*(1+tolerance)) return {...pending('實測傷害超過計算上限，請核對技能／HEXA效果、角色能力與BOSS條件','cap-exceeded',{targetConsistency}),effectiveCap:cap};
    const matched=row.max>=cap*(1-tolerance);
    const stable=matched && row.min>=cap*(1-tolerance);
    const code=stable?'stable-cap':matched?'partial-cap':'uncapped';
    const label=stable?'穩頂':matched?'卡頂':'未卡頂';
    const explanation=stable?'本場最低與最高傷害都接近上限，因此判定為穩頂。':matched?'本場最高傷害接近上限，最低傷害仍低於上限，因此判定為卡頂。':'本場最高傷害低於計算上限，因此判定為未卡頂。';
    const scope=row.hits<30?`你已核對這 ${row.hits} 次打擊的資料無誤。打擊次數較少，結果只適用這些打擊，不代表其他場次也會相同。`:'判定僅適用本場戰鬥；角色能力、BOSS 或技能條件改變後，需重新判定。';
    const effectBasis=numeric(context.effectIEDPct)?`技能額外無視 ${context.effectIEDPct}%（${context.manualEffect?'玩家設定':'系統確認'}）。`:'';
    const targetBasis=targetConsistency?.code==='CONSISTENT'?`${targetConsistency.sourceSkill||'本技能'} 的技能自身穩定上限反推 BOSS 防禦約 ${targetConsistency.inferredTargetDefensePct.toFixed(2)}%，與目前 ${targetConsistency.selectedDefensePct.toFixed(0)}% 條件一致。`:'';
    const basis=`上限已計入目前角色能力、BOSS 條件與已確認技能／HEXA效果。${effectBasis}${targetBasis}判定時以 ±0.6% 作為接近上限的範圍。`;
    return {code,label,effectiveCap:cap,playerConfirmed:Boolean(context.manualEffect||context.sampleConfirmed),reason:explanation+scope,basis,targetConsistency};
  }
  function summary(results){
    const counts={'stable-cap':0,'partial-cap':0,uncapped:0,unknown:0};
    results.forEach(result=>counts[result?.code||'unknown']++);
    return [['stable-cap','穩頂'],['partial-cap','卡頂'],['uncapped','未卡頂'],['unknown','待判定']].filter(([code])=>counts[code]).map(([code,label])=>`${counts[code]} 項${label}`).join(' · ')||'等待資料';
  }
  root.GMSMBattleCapPresentationV01=Object.freeze({evaluate,summary,familyName,confirmedFamilyEffect});
})(window);

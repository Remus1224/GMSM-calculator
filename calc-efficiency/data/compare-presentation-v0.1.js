window.GMSMComparePresentationV01 = Object.freeze({
  version: '0.2.0',
  labels: Object.freeze({
    physicalAttack: '物理攻擊力',
    physicalAttackPct: '物理攻擊力%',
    physicalDamagePct: '物理傷害%',
    magicAttack: '魔法攻擊力',
    magicAttackPct: '魔法攻擊力%',
    magicDamagePct: '魔法傷害%',
    bossAttackPct: 'BOSS攻擊力%',
    critDamagePct: '致命攻擊傷害%',
    finalDamagePct: '最終傷害%',
    skillDamage: '技能傷害%',
    skillSpecificDamage: '技能額外物理／魔法傷害%',
    skillFinalDamage: '技能最終傷害%',
    iedSourcePct: '新增無視防禦率來源%',
    maxDamage: '最大傷害'
  }),
  quickDelta: Object.freeze({
    attack: 100,
    attackPct: 1,
    damagePct: 1,
    bossAttackPct: 1,
    finalDamagePct: 1,
    critDamagePct: 1,
    skillDamage: 1
  }),
  equipmentKeys: Object.freeze([
    'physicalAttack','physicalAttackPct','physicalDamagePct',
    'magicAttack','magicAttackPct','magicDamagePct',
    'bossAttackPct','finalDamagePct','critDamagePct','iedSourcePct','maxDamage'
  ])
});

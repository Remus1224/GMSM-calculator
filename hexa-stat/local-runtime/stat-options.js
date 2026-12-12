const statOptions = [
  { id: 1, title: '物理/魔法攻擊力增加', prefix: '物理/魔法攻擊力', percent: false,
    main: [350,500,700,900,1100,1400,1700,2200,2700,3400],
    sub: [175,250,350,450,550,700,850,1100,1350,1700] },
  { id: 2, title: '物理/魔法傷害(%)增加', prefix: '物理/魔法傷害', percent: true,
    main: [1.9,2.7,3.8,4.9,6.0,7.6,9.2,11.9,14.6,18.4],
    sub: [1.0,1.4,1.9,2.5,3.0,3.8,4.6,6.0,7.3,9.2] },
  { id: 3, title: '致命攻擊傷害(%)增加', prefix: '致命攻擊傷害', percent: true,
    main: [1.8,2.6,3.6,4.6,5.6,7.1,8.6,11.1,13.6,17.1],
    sub: [0.9,1.3,1.8,2.3,2.8,3.6,4.3,5.6,6.8,8.6] },
  { id: 4, title: '最大傷害增加', prefix: '最大傷害', percent: false,
    main: [10000000,20000000,30000000,45000000,60000000,75000000,95000000,125000000,180000000,250000000],
    sub: [5000000,10000000,15000000,22500000,30000000,37500000,47500000,62500000,90000000,125000000] },
  { id: 5, title: '最終傷害(%)增加', prefix: '最終傷害', percent: true,
    main: [1.2,1.7,2.4,3.1,3.8,4.8,5.8,7.5,9.2,11.6],
    sub: [0.6,0.9,1.2,1.6,1.9,2.4,2.9,3.8,4.6,5.8] },
  { id: 6, title: '無視防禦率(%)增加', prefix: '無視防禦率', percent: true,
    main: [1.0,1.4,2.0,2.6,3.2,4.1,5.0,6.5,8.0,10.1],
    sub: [0.5,0.7,1.0,1.3,1.6,2.1,2.5,3.3,4.0,5.1] },
];

function formatStatBonus(option, slot, level) {
  const value = level === 0 ? 0 : (slot === 0 ? option.main : option.sub)[level - 1];
  return option.percent ? value.toFixed(1) + '%' : value.toLocaleString('zh-TW');
}

function statChangeIssue(draft, slotIndex, cores) {
  const [main, first, second] = draft;
  if (new Set(draft).size !== 3) return '同一核心的三條屬性不能重複。';
  const subCounts = new Map();
  for (const { available, slotIndex: otherIndex, options } of cores) {
    if (!available) continue;
    if (otherIndex === slotIndex) {
      if (draft.every((id, index) => id === options[index])) return '這組屬性與現有組合相同。';
      continue;
    }
    if (options[0] === main) return '其他核心已使用這項主要屬性。';
    for (const id of options.slice(1)) {
      if (id !== first && id !== second) continue;
      const count = (subCounts.get(id) ?? 0) + 1;
      if (count >= 2) return '這項附加屬性已在其他核心使用兩次。';
      subCounts.set(id, count);
    }
  }
  return '';
}

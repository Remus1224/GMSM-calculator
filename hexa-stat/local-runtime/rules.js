let hexaEventEnabled = false;

function baseMainProbability(level) {
  if (level <= 2) return 0.35;
  if (level <= 6) return 0.20;
  if (level === 7) return 0.15;
  if (level === 8) return 0.10;
  if (level === 9) return 0.05;
  return 0;
}

function mainProbability(level) {
  const base = baseMainProbability(level);
  return hexaEventEnabled && level >= 5 && level < 10 ? base * 1.2 : base;
}

function fragmentCost(level) {
  if (level <= 2) return 10;
  if (level <= 5) return 20;
  if (level <= 8) return 30;
  return 50;
}

function probabilities([main, first, second]) {
  const primary = mainProbability(main);
  const openSubstats = Number(first < 10) + Number(second < 10);
  const share = openSubstats ? (1 - primary) / openSubstats : 0;
  return [primary, first < 10 ? share : 0, second < 10 ? share : 0];
}

function rollUpgrade(levels, random = Math.random) {
  if (levels.reduce((sum, level) => sum + level, 0) >= 20) return -1;
  if (levels[0] < 10 && random() < mainProbability(levels[0])) return 0;
  if (levels[1] < 10 && levels[2] < 10) return random() < 0.5 ? 1 : 2;
  if (levels[1] < 10) return 1;
  if (levels[2] < 10) return 2;
  return -1;
}

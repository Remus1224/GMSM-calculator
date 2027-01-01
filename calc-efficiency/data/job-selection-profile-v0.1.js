/*
 * UX5 player-confirmed job-selection metadata.
 *
 * This is intentionally separate from the frozen P1 canonical HEXA attack-type
 * registry.  It supplies only the job-selection context that was missing from
 * that frozen 45-job contract; hidden future jobs stay in data but do not enter
 * the current player selector.
 */
window.GMSMJobSelectionProfileV01 = Object.freeze({
  schemaVersion:'v0.1',
  updatedAt:'2026-09-03',
  attackTypes:Object.freeze({
    '米哈逸':'PHYSICAL',
    '凱殷':'PHYSICAL',
    '伊利恩':'MAGIC',
    '卡莉':'PHYSICAL',
    '虎影':'PHYSICAL',
    '神之子':'PHYSICAL',
    '蓮':'PHYSICAL',
    '墨玄':'PHYSICAL',
    '艾伊爾':'PHYSICAL'
  }),
  source:'PLAYER_CONFIRMED_PROJECT_CONTEXT_2026_09_03'
});

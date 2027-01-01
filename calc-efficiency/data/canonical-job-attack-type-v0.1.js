/*
 * Canonical formal job attack-type metadata.
 *
 * This registry is intentionally data-only in P1B.2.  Consumers must request
 * an explicit reviewed attackType; UNKNOWN is never a fallback to either side.
 */
window.GMSMCanonicalJobAttackTypeV01 = Object.freeze({
  schemaVersion: 'v0.1',
  allowedAttackTypes: Object.freeze(['PHYSICAL', 'MAGIC', 'UNKNOWN']),
  records: Object.freeze([
    ...['Adele','Aran','Ark','Blaster','BowMaster','Buccaneer','Cadena','Cannoneer','DarkKnight','DemonAvenger','DemonSlayer','DualBlade','Erel','EunWol','Hayato','Hero','Kaiser','MarksMan','Mercedes','NightLord','NightWalker','Paladin','Pathfinder','Phantom','Shadower','SoulMaster','Striker','WildHunter','WindBreaker','Xenon'].map(canonicalJobId => Object.freeze({
      canonicalJobId, canonicalJobName: canonicalJobId, attackType: 'PHYSICAL',
      evidenceMethod: 'OFFICIAL_JOB_SERIES_TAXONOMY',
      evidenceReference: 'https://forum.nexon.com/MapleStoryMGlobal-tw/board_view?thread=3065869',
      reviewState: 'REVIEWED_ACCEPTED'
    })),
    ...['AngelicBuster','ArchMageFP','ArchMageIL','BattleMage','Bishop','Captain','Evan','FlameWizard','Kanna','Kinesis','Lynn','Luminous','Mechanic','Sia'].map(canonicalJobId => Object.freeze({
      canonicalJobId, canonicalJobName: canonicalJobId, attackType: 'MAGIC',
      evidenceMethod: 'OFFICIAL_JOB_SERIES_TAXONOMY',
      evidenceReference: 'https://forum.nexon.com/MapleStoryMGlobal-tw/board_view?thread=3065869',
      reviewState: 'REVIEWED_ACCEPTED'
    })),
    Object.freeze({
      canonicalJobId: 'Lara', canonicalJobName: 'Lara', attackType: 'MAGIC',
      evidenceMethod: 'REVIEWED_COMPOSITE_OFFICIAL',
      evidenceReference: Object.freeze([
        'https://forum.nexon.com/MapleStoryMGlobal-tw/board_view?thread=3065869',
        'https://forum.nexon.com/MapleStoryMGlobal-tw/board_view?thread=3510977'
      ]),
      reviewState: 'REVIEWED_ACCEPTED'
    })
  ])
});

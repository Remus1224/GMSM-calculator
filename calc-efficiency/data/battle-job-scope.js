/*
 * Battle Session supported job scope
 * v0.14.30: one source of truth for player-facing job selection and auto inference.
 *
 * ACTIVE     : 51 PC-backed jobs included in Dictionary v0.6 runtime / resolver regression.
 * VALIDATION : M-only job temporarily enabled for real Battle Session validation; observed names are a subset, not a complete catalog.
 * DEFERRED   : kept out of current scope; existing research data may remain archived.
 * REMOVED    : intentionally unsupported and must not enter runtime dictionary / OCR candidates.
 */
window.GMSMBattleJobScope = Object.freeze({
  version: '0.6',
  updatedAt: '2026-09-03',
  active: Object.freeze([
    {name:'英雄',jobIDs:['110','111','112']},
    {name:'聖騎士',jobIDs:['120','121','122']},
    {name:'黑騎士',jobIDs:['130','131','132']},
    {name:'大魔導士(火、毒)',jobIDs:['210','211','212']},
    {name:'大魔導士(冰、雷)',jobIDs:['220','221','222']},
    {name:'主教',jobIDs:['230','231','232']},
    {name:'箭神',jobIDs:['310','311','312']},
    {name:'神射手',jobIDs:['320','321','322']},
    {name:'開拓者',jobIDs:['301','330','331','332']},
    {name:'夜使者',jobIDs:['410','411','412']},
    {name:'暗影神偷',jobIDs:['420','421','422']},
    {name:'影武者',jobIDs:['430','431','432','433','434']},
    {name:'拳霸',jobIDs:['510','511','512']},
    {name:'槍神',jobIDs:['520','521','522']},
    {name:'重砲指揮官',jobIDs:['501','530','531','532']},
    {name:'聖魂劍士',jobIDs:['1100','1110','1111','1112']},
    {name:'烈焰巫師',jobIDs:['1200','1210','1211','1212']},
    {name:'破風使者',jobIDs:['1300','1310','1311','1312']},
    {name:'暗夜行者',jobIDs:['1400','1410','1411','1412']},
    {name:'閃雷悍將',jobIDs:['1500','1510','1511','1512']},
    {name:'米哈逸',selectable:false,releaseState:'FUTURE_HIDDEN',jobIDs:['5000','5100','5110','5111','5112']},
    {name:'狂狼勇士',jobIDs:['2000','2100','2110','2111','2112']},
    {name:'龍魔導士',jobIDs:['2001','2200','2211','2214','2217']},
    {name:'精靈遊俠',jobIDs:['2002','2300','2310','2311','2312']},
    {name:'幻影俠盜',jobIDs:['2003','2400','2410','2411','2412']},
    {name:'夜光',jobIDs:['2004','2700','2710','2711','2712']},
    {name:'隱月',jobIDs:['2005','2500','2510','2511','2512']},
    {name:'爆拳槍神',jobIDs:['3700','3710','3711','3712']},
    {name:'煉獄巫師',jobIDs:['3200','3210','3211','3212']},
    {name:'狂豹獵人',jobIDs:['3300','3310','3311','3312']},
    {name:'機甲戰神',jobIDs:['3500','3510','3511','3512']},
    {name:'惡魔殺手',jobIDs:['3100','3110','3111','3112']},
    {name:'惡魔復仇者',jobIDs:['3101','3120','3121','3122']},
    {name:'傑諾',jobIDs:['3002','3600','3610','3611','3612']},
    {name:'凱撒',jobIDs:['6000','6100','6110','6111','6112']},
    {name:'凱殷',selectable:true,releaseState:'RELEASED',jobIDs:['6003','6300','6310','6311','6312']},
    {name:'卡蒂娜',jobIDs:['6002','6400','6410','6411','6412']},
    {name:'天使破壞者',jobIDs:['6001','6500','6510','6511','6512']},
    {name:'阿戴爾',jobIDs:['15002','15100','15110','15111','15112']},
    {name:'伊利恩',selectable:false,releaseState:'FUTURE_HIDDEN',jobIDs:['15000','15200','15210','15211','15212']},
    {name:'卡莉',selectable:false,releaseState:'FUTURE_HIDDEN',jobIDs:['15003','15400','15410','15411','15412']},
    {name:'亞克',jobIDs:['15001','15500','15510','15511','15512']},
    {name:'菈菈',jobIDs:['16001','16200','16210','16211','16212']},
    {name:'虎影',selectable:true,releaseState:'RELEASED',jobIDs:['16000','16400','16410','16411','16412']},
    {name:'凱內西斯',jobIDs:['14000','14200','14210','14211','14212']},
    {name:'神之子',selectable:false,releaseState:'FUTURE_HIDDEN',jobIDs:['10000','10100','10110','10111','10112']},
    {name:'蓮',selectable:false,releaseState:'FUTURE_HIDDEN',jobIDs:['16002','16100','16110','16111','16112']},
    {name:'琳恩',jobIDs:['17001','17200','17210','17211','17212','17214']},
    {name:'劍豪',jobIDs:['4001','4100','4110','4111','4112']},
    {name:'陰陽師',jobIDs:['4002','4200','4210','4211','4212']},
    {name:'墨玄',selectable:false,releaseState:'FUTURE_HIDDEN',jobIDs:['17000','17500','17510','17511','17512']}
  ]),
  validation: Object.freeze([
    {name:'施亞',selectable:true,releaseState:'RELEASED',jobIDs:['MSM_SIA'],reason:'12 筆實機已觀測技能已加入 Dictionary runtime；仍僅代表 observed subset，不視為完整技能表'},
    {name:'艾伊爾',selectable:true,releaseState:'RELEASED',jobIDs:['MSM_AYIR'],reason:'11 筆實機已觀測戰鬥技能已加入 Dictionary runtime；僅代表 observed subset，不視為完整技能表'},
    {name:'葉里',selectable:true,releaseState:'RELEASED',jobIDs:['MSM_YELI'],reason:'使用者要求開放葉里萊特；可手動輸入，專屬技能名稱與六轉資料仍待核對'}
  ]),
  deferred: Object.freeze([
  ]),
  removed: Object.freeze([
    {name:'幻獸師',jobIDs:['11000','11200','11210','11211','11212','11214'],reason:'專案支援範圍移除'}
  ])
});

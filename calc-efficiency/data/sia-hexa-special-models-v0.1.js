window.GMSMSiaHexaSpecialModelsV01 = {
  schemaVersion: "v0.16.14-sia-time-buff-model-v2",
  records: [
    {
      job: "Sia",
      coreCode: "HexaCore_Sia_CircleofSavior",
      displayName: "強化救世主之環",
      modelKind: "TIME_BUFF_ESTIMATE",
      baseSkill: "救世主之環",
      baseBuffDurationSec: 40,
      cooldownSec: 120,
      buffFinalDamagePct: 25,
      extraHits: [
        { battleCanonicalName: "繁星 I - 兔子座VI", baseHitsPerExecution: 12, extraHitsDuringBuff: 1, evidence: "遊戲 UI：救世主之環 Buff 中兔子座打擊次數額外 +1；兔子座VI 目前已確認 8+4 hits。" },
        { battleCanonicalName: "繁星XI - 月狠座", baseHitsPerExecution: 34, extraHitsDuringBuff: 14, includeActivationFamily: true, evidence: "遊戲 UI：救世主之環 Buff 中月狠座打擊次數額外 +14；月狠座目前已確認 34 hits，重啟平衡聚合到同一 underlying family。" },
        { battleCanonicalName: "繁星 IV - 蝴蝶座", baseHitsPerExecution: null, extraHitsDuringBuff: 2, evidence: "遊戲 UI：救世主之環 Buff 中蝴蝶座打擊次數額外 +2；目前本場沒有可安全對應的直接 Battle family / base hit count，因此暫不納數值估算。" }
      ],
      independentBuffs: [
        { name: "內在力量", finalDamagePct: 10, durationSec: 60, scalesWithSaviorDuration: false, evidence: "玩家實機確認：內在力量為獨立 60 秒 Buff；救世主之環延長不會延長此 60 秒。" }
      ],
      estimationPolicy: {
        distribution: "UNIFORM_FIXED_BATTLE_BASELINE",
        estimateClass: "MODEL_ESTIMATE",
        formalOpportunityEligible: false,
        note: "以 120 秒 Battle 的平均輸出／觸發結構估算 Buff 延長的長期平均效益。這不是逐秒實測，也不是 Evidence-only 的嚴格上下界；多出的 0.x 秒實際會遇到哪些技能不固定，因此只作規劃參考，不得影響正式優劣判定。FULL CAP 的既有 hit 不吃 Final +25%，但額外 hit 仍可增加傷害；PARTIAL CAP 只反映 Final/cap 部分的數值範圍。",
        doNotExtendIndependentBuffs: true,
        doNotInventButterflyAttribution: true
      },
      evidenceGrade: "MECHANICS_CONFIRMED__TIMING_MODEL_ESTIMATE",
      formalOpportunityEligible: false
    }
  ]
};

(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const els = {
    jobSetup: $('jobSetup'), jobSelect: $('jobSelect'), jobAttackTypeDisplay: $('jobAttackTypeDisplay'), jobSetupStatus: $('jobSetupStatus'), uxPlayerJobStatus: $('uxPlayerJobStatus'),
    fileInput: $('fileInput'), dropZone: $('dropZone'), cropMode: $('cropMode'), recognizeBtn: $('recognizeBtn'), clearBtn: $('clearBtn'), battleExperimentBtn: $('battleExperimentBtn'),
    imageArea: $('imageArea'), sourceCanvas: $('sourceCanvas'), ocrCanvas: $('ocrCanvas'), progressWrap: $('progressWrap'),
    progressText: $('progressText'), progressPct: $('progressPct'), progressBar: $('progressBar'), errorBox: $('errorBox'),
    resultSection: $('resultSection'), recognitionSummary: $('recognitionSummary'), fieldsGrid: $('fieldsGrid'), rawText: $('rawText'),
    attackTypeSelect: $('attackTypeSelect'), attackTypeStatus: $('attackTypeStatus'), attackTypeHint: $('attackTypeHint'),
    calcSection: $('calcSection'), targetType: $('targetType'), skillDamage: $('skillDamage'), skillMagicDamage: $('skillMagicDamage'),
    skillFinalDamage: $('skillFinalDamage'), calculateBtn: $('calculateBtn'), panelStatus: $('panelStatus'), viewProfileStatus: $('viewProfileStatus'),
    calcContextStatus: $('calcContextStatus'), maxDamageSimulationEnabled: $('maxDamageSimulationEnabled'), maxDamageSimulationValue: $('maxDamageSimulationValue'), simulationContext: $('simulationContext'), simulationFormalMaxDamage: $('simulationFormalMaxDamage'), simulationContextStatus: $('simulationContextStatus'), compareRows: $('compareRows'), addCompareRow: $('addCompareRow'), comparisonResults: $('comparisonResults'),
    quickEfficiencyGrid: $('quickEfficiencyGrid'), equipmentARows: $('equipmentARows'), equipmentBRows: $('equipmentBRows'), equipmentCompareOutput: $('equipmentCompareOutput'), equipmentCompareStatus: $('equipmentCompareStatus'), addEquipmentARow: $('addEquipmentARow'), addEquipmentBRow: $('addEquipmentBRow'),
    advancedIedDelta: $('gmsmAdvancedIedDelta'), advancedIedResult: $('gmsmAdvancedIedResult'), advancedMaxDamageDelta: $('gmsmAdvancedMaxDamageDelta'), advancedMaxDamageResult: $('gmsmAdvancedMaxDamageResult'), advancedMaxCurrent: $('gmsmAdvancedMaxCurrent'),
    resultCards: $('resultCards'), bestResultBadge: $('bestResultBadge'), resultsSubtitle: $('resultsSubtitle'),
    baselineSummary: $('baselineSummary'), resetCompareRows: $('resetCompareRows'),
    targetDefense: $('targetDefense'), skillIED: $('skillIED'), uncappedMiddle: $('uncappedMiddle'), capModelStatus: $('capModelStatus'),
    battleFileInput: $('battleFileInput'), battleDropZone: $('battleDropZone'), battleRecognizeBtn: $('battleRecognizeBtn'), battleClearBtn: $('battleClearBtn'),
    battleBaselinePairInput: $('battleBaselinePairInput'), battleBaselinePairDropZone: $('battleBaselinePairDropZone'), battleBaselinePairFiles: $('battleBaselinePairFiles'),
    battleBurstPairInput: $('battleBurstPairInput'), battleBurstPairDropZone: $('battleBurstPairDropZone'), battleBurstPairFiles: $('battleBurstPairFiles'),
    battlePairAnalyzeBtn: $('battlePairAnalyzeBtn'), battlePairResetBtn: $('battlePairResetBtn'), battlePairStatus: $('battlePairStatus'),
    battleStatus: $('battleStatus'), battleCanvas: $('battleCanvas'), battlePreviewWrap: $('battlePreviewWrap'), battleRows: $('battleRows'),
    battleCalibrationStatus: $('battleCalibrationStatus'), battleRawText: $('battleRawText'), battleDebugPanel: $('battleDebugPanel'),
    battleNameDebugPanel: $('battleNameDebugPanel'), battleNameDebugGrid: $('battleNameDebugGrid'),
    battleFileList: $('battleFileList'), battleSessionSummary: $('battleSessionSummary'), battleEfficiencyBaselineStatus: $('battleEfficiencyBaselineStatus'), battleEfficiencyBaselineAudit: $('battleEfficiencyBaselineAudit'), battleEfficiencyBaselineAuditSummary: $('battleEfficiencyBaselineAuditSummary'), battleEfficiencyBaselineAuditBody: $('battleEfficiencyBaselineAuditBody'), battleResearchSummary: $('battleResearchSummary'),
    battleSaveNoBurstBtn: $('battleSaveNoBurstBtn'), battleClearNoBurstBtn: $('battleClearNoBurstBtn'), battleDualStatus: $('battleDualStatus'), battleDualSummary: $('battleDualSummary'),
    battleCopyNeedsBtn: $('battleCopyNeedsBtn'), battleNameEngineMode: $('battleNameEngineMode'), battleNameAssistMode: $('battleNameAssistMode'), battleNameEngineStatus: $('battleNameEngineStatus'),
    battleDictionaryStatus: $('battleDictionaryStatus'), battleDictionaryJob: $('battleDictionaryJob'), battleDictionaryTier: $('battleDictionaryTier'),
    battleDictionaryFamily: $('battleDictionaryFamily'), battleDictionaryAuto: $('battleDictionaryAuto'), battleDictionaryResolveBtn: $('battleDictionaryResolveBtn'), battleDictionaryClearMemoryBtn: $('battleDictionaryClearMemoryBtn'),
    battleDictionaryCustom: $('battleDictionaryCustom'), battleDictionaryProbe: $('battleDictionaryProbe'), battleDictionaryProbeBtn: $('battleDictionaryProbeBtn'), battleDictionaryProbeResult: $('battleDictionaryProbeResult'),
    hexaEfficiencyPanel: $('hexaEfficiencyPanel'), hexaEfficiencyBody: $('hexaEfficiencyBody'),
    hexaMaxDamageSimulation: $('hexaMaxDamageSimulation'), hexaMaxDamageSimulationEnabled: $('hexaMaxDamageSimulationEnabled'), hexaMaxDamageSimulationValue: $('hexaMaxDamageSimulationValue'), hexaMaxDamageSimulationFormal: $('hexaMaxDamageSimulationFormal'), hexaMaxDamageSimulationStatus: $('hexaMaxDamageSimulationStatus'),
    quickStart: $('quickStart'), quickStartCharacterStatus: $('quickStartCharacterStatus')
  };

  // v0.16.2：Verified HEXA Route Refinement。兩場戰鬥分析負責目前卡頂分類；
  // 下一段效益由已驗證傷害公式、Min/Avg/Max 截頂上下界與遊戲內 HEXA 效果直接計算，不使用 H／S 曲線。
  // v0.15.17：PARTIAL CAP 改用本場 Min / Avg / cap 的 Battle 校正；每種資源只輸出一條推薦路線。
  // v0.15.14：同步 HEXA 單卡與路線完整 Battle/BOSS 公式；恢復救世主特殊模型 Runtime 載入；修正長 ROI 區間排版。
  // v0.16.12：Battle 占有率加入累積傷害一致性硬校驗；核心卡拆開下一級與里程碑效益；修正 PDF 跨頁 grid 重疊。
  // v0.16.40：Full-Burst Contribution Universe。完整爆發場定義 HEXA ROI 母體；兩場同名配對只提供卡頂 Evidence，不決定全域型效果是否參與。PANEL_PASSIVE／救世主時間模型逐列作用於完整爆發 universe；DIRECT_SKILL 只作用對應 family。
  // v0.16.34：Battle Absolute-Scale Consensus；補上 Header 的絕對量級歧義處理。若 Total 與 DPS 的單位同時遺失，Total≈DPS×Time 只能決定比例、不能決定 M/B/T；保留歧義，先做列 OCR，再用多列『累積傷害÷占有率』形成絕對量級錨點，最後才計算覆蓋率。
  // v0.16.33：Battle Structured Metadata Parser；Battle Header 改為固定 ROI + Total≈DPS×Time 約束 + 多圖共識，先確認 Session metadata 再做技能列 OCR。計算／HEXA／路線不變。
  // v0.16.32：Same-Class Screenshot Robustness；修正 Battle 綜合傷害 B/M/T 單位 OCR 量級錯位。先以 DPS×戰鬥時間冗餘證據校正 totalDamage，再進技能列 OCR／Share×Total／覆蓋率檢查；另避免重要整數欄專用 crop 左側截字造成假衝突。傷害公式、HEXA、路線完全不變。
  // v0.16.31：Asset Route Icons Hotfix；修正 v0.16.30 移除 Battle Route crop helper 後，開發 debug export 仍引用舊 helper，造成前端初始化在上傳事件綁定前中止。計算／路線完全不變。
  // v0.16.30：HEXA Asset Route Icons；玩家 Route icon 改用拆檔取得的原始 32×32 RGBA 素材。施亞六顆核心皆有正式資產映射；不再用 Battle 截圖裁切作主顯示。圖示只屬 presentation layer，計算核心與 v0.16.29 路線完全不變。
  // v0.16.29：HEXA Battle Route Icons；曾嘗試從 Battle Session 裁切 route icon，因實際顯示品質不足，v0.16.30 已改為原始資產。
  // v0.16.27：HEXA Calculation Trace；只新增玩家可展開的手算驗證 trace，不修改傷害公式、HEXA 效果、成本、候選排序、Dominance Backtrack 或路線。
  // v0.16.26：HEXA Route Dominance Backtrack；傷害公式不變。完整路線禁止核心降級/退款，第一步仍由目前 live calculation 自然排序，後續以單一瓶頸資源 best-found frontier 規劃可實際一路執行的單向路徑。
  // v0.16.13：HEXA Current-Step Boundary；完整路線的第一個真實下一級不再與後續 projected same-core steps 壓縮合併。
  // v0.16.11：修正路線語意：確定 0% 顯示為本場暫緩；分支收斂不再標成上下界；0% 補滿等級移出效益路線。
  // v0.16.2：目前下一級與里程碑參考分離；完整路線壓縮為投資區段，區間重疊不再假裝精確排序。
  // 下一級與從目前直達下一個 Lv10/20/30 里程碑可同場比較；不虛構資源交換比。
  // v0.15.11：救世主之環加入固定 Battle 時間比例估算；HEXA 加入 Lv10/20/30 里程碑前瞻與累積成本，避免只看下一級。
  // v0.15.10：補上沙漏座 [被動] Final 面板規則；重啟平衡 [被動] 魔攻視為已在 UI；鳴叫聲 Final +10% 改為鳴叫期間的條件式暫時增傷。
  // v0.15.6：Battle context（目標防禦率／角色 IED／最大傷害等）變更時，重新計算全部 Battle SkillEffect cap，避免沿用 0% 防禦舊 snapshot。
  // v0.15.6：極限屬性追加傷害與施亞標記效果分離；提升光線/爆炸繼承已確認 V Core family 效果。
  // v0.15.3：修正 SkillEffect runtime 未載入、完整 HEXA 核心集合與 activation-path family 聚合。
  // 重啟平衡保留獨立 Battle row，但在 HEXA 層映射到目前指定的月狠座 underlying family。
  // Battle dedupe 加入 Hits 硬閘門，避免不同技能因同一共同卡頂值而 false merge；HEXA UI 加入觀測 FULL/PARTIAL CAP 與 Origin milestone 顯示。
  // v0.14.18：Battle Session 防串場：辨識期間鎖定上傳、加入 dataset/run token、不同綜合傷害硬閘門與 >102% 覆蓋防護，避免上一場非同步結果混入下一場。
  // v0.14.19：Dictionary v0.4 / HIGH Review R1。只新增 6 筆有明確直接或條件傷害證據的 PRIMARY；其餘 HIGH 逐筆標記為待 M 實機驗證、重複或維持排除。Resolver 主邏輯不變。
  // v0.14.20：破風使者實機回歸。新增 8 筆 M 實機已確認職業技能。
  // v0.14.25：恢復新職業琳恩（與已移除的幻獸師分離），加入 172xx PC 底庫與 11 筆 M 實機名稱；結構列若既有數值補強仍失敗，再以原始灰階 numeric-strip rescue 補列。
  // v0.14.26：漏列救援改為逐欄位 Numeric Column Rescue；已找到 Row Band 但整列/數值帶 OCR 都失敗時，分別辨識累積、Max、Min、Avg、Hits、Uses，避免單一欄 OCR 失敗讓整列靜默消失。
  // v0.14.27：修正 v0.14.26 實機仍漏掉『蒼空追擊』。新增英數專用 OCR worker、低品質 row 也強制進數值救援，並加入 Row-Band Never-Drop：偵測到列後即使數值仍不完整也保留 provisional row，不再靜默消失。
  // v0.14.29：新增艾伊爾 M-only VALIDATION observed subset（11 筆實機名稱）；既有 Row Never-Drop / ENG numeric rescue 保持不變。
  // v0.14.30：穩定化基準；不修改 OCR/Resolver/Session 行為。統一發佈 metadata、Regression Manifest 與名稱/Badge 可複製間距。
  // v0.14.31：Battle UI Cleanup；只收合開發診斷、精簡 Session/SkillData/技能列資訊層級，不修改 OCR、Resolver、Row、Numeric Rescue、Session Merge 或傷害公式。
  // v0.14.23：施亞 12 筆實機已觀測技能正式進 Dictionary v0.5（observed subset），不再只依賴 M-only overlay；保留純 OCR 診斷作 baseline。
  // 同版修正：M 正式名稱衝突檢查尊重已知 OCR aliases，避免「繁呈 - 兔子座VI £／星光強化山」等已知 OCR 變體誤報。
  // v0.14.17：占有率 OCR 加入低信心／不合理值救援：主 OCR 與累積傷害反算不一致時，才啟動 native-color threshold + PSM 8 第二路徑。
  // v0.14.16：將占有率 OCR 正式接入結構化 row pipeline；以 row band 動態找橘色百分比，並正確標示 derived 估算。
  // v0.14.13：Dictionary v0.3 Scope Cleanup。當時 Resolver 只使用 50 個 ACTIVE 職業；v0.14.21 另開放施亞 VALIDATION，葉里／艾伊爾仍暫緩；幻獸師持續移除。
  // v0.14.10：MapleStory M 實機正式名稱字典層：PC WZ 只負責候選/SkillID/Family，遊戲內確認名稱優先保留；新增 M Variant（如 III強化）與共通來源 Resolver 短路。
  // v0.14.9：Adaptive Name ROI：PP-OCRv5 先跑穩定主裁切，只對弱列追加多裁切／多前處理救援；所有救援候選保留給 Scoped Dictionary，並提供逐列 ROI 診斷，不再靠提高 fuzzy 猜字。
  // v0.14.8：統一 ScopedCandidatePool、Family Margin 與 Variant 第二階段；所有可見候選都走同一職業範圍，避免低信心參考繞過 Scope；同 Family 不再互相吃掉主技能信心。
  // v0.14.7：候選 Scope 分層隔離＋Variant Evidence 2.0；優先本職／合法五轉命名空間，再納入共通來源；無明確 VI 證據時降低 VI 候選權重。
  // v0.14.6：跨職業 Resolver 收斂：中文字結構相似度、技能家族／版本分離、Base Job 聚合與高可信 ownership scope；版本證據不足時不硬選 I／II／III／VI。
  // v0.14.5：跨職業共通修正：自動探索 40001～40005 五轉 shared namespace、canonical substring recovery、VI variant 證據、戰鬥數值單位一致性修復與 Session Cap 重新計算。
  // v0.14.4：Unresolved Resolver：擴充低信心候選、一鍵職業字典選擇、SkillData 名稱閘門與整場自動化摘要；仍不依賴批次 Icon 資料庫。
  // Skill Dictionary 升級 v0.2：reqSkill 可反推五／六轉技能所屬職業；職業預設自動推定，OCR 完成後自動執行 Resolver。
  // 技能名稱改為 Hybrid OCR：原本 Tesseract 路徑保留，再加入官方 PaddleOCR.js / PP-OCRv5 的獨立瀏覽器端候選。
  // 兩套引擎都只提供「證據」，乾淨主名稱受保護；明顯亂碼只有在跨圖或跨引擎證據足夠時才允許自動救援。
  // 施亞僅納入已由 MapleStory M 戰鬥分析畫面／使用者明確確認的 M 實機名稱；v0.14.21 起以 VALIDATION 身分參與實機測試，未確認名稱仍不硬猜。
  // 手機完整截圖、影片截圖、不同解析度／縮放／裁切範圍可以混用；不以整張圖片尺寸作為同場／同技能判斷依據。
  // 我的最愛是玩家自訂欄位，因此不再硬性要求 12/12，而是檢查目前傷害公式真正需要的欄位。
  const FIELD_DEFS = [
    { key:'physicalAttack', name:'物理攻擊力', unit:'數值', group:'physical', calc:true },
    { key:'physicalAttackPct', name:'物理攻擊力%', unit:'%', group:'physical', calc:true },
    { key:'physicalDamagePct', name:'物理傷害%', unit:'%', group:'physical', calc:true },
    { key:'magicAttack', name:'魔法攻擊力', unit:'數值', group:'magic', calc:true },
    { key:'magicAttackPct', name:'魔法攻擊力%', unit:'%', group:'magic', calc:true },
    { key:'magicDamagePct', name:'魔法傷害%', unit:'%', group:'magic', calc:true },
    { key:'bossAttackPct', name:'BOSS攻擊力%', unit:'%', group:'common', calc:true },
    { key:'critDamagePct', name:'致命攻擊傷害%', unit:'%', group:'common', calc:true },
    { key:'maxDamage', name:'最大傷害', unit:'數值', group:'common', calc:false },
    { key:'finalDamagePct', name:'最終傷害%', unit:'%', group:'common', calc:true },
    { key:'iedPct', name:'無視防禦率%', unit:'%', group:'common', calc:false }
  ];

  let image = null;
  let abilitySource=null, abilitySourceUrl='';
  function setAbilitySource(source){
    if(abilitySourceUrl) URL.revokeObjectURL(abilitySourceUrl);
    abilitySource=source;
    abilitySourceUrl=source?URL.createObjectURL(source.blob):'';
    const link=$('characterOriginalImageLink');
    link.hidden=!abilitySourceUrl;
    if(abilitySourceUrl) link.href=abilitySourceUrl;
    else link.removeAttribute('href');
  }
  let recognized = {};
  const characterReviewImages = new WeakMap();
  // P7B: row identity is session-local state, never a function of OCR values,
  // ordering, canonical identity, or source evidence.
  let battleRowIdSerial = 0;
  const allocateBattleRowId=()=>`row_${String(++battleRowIdSerial).padStart(4,'0')}`;
  // Number('') is zero, but an empty editor field is deliberately unknown.
  // Preserve an explicitly typed 0 as known evidence.
  const battleCell=(value,provenance='MANUAL_CONFIRMED',sourceRefs=[])=>String(value??'').trim()!==''&&Number.isFinite(Number(value))
    ? {value:Number(value),availability:'KNOWN',provenance,sourceRefs}
    : {value:null,availability:'UNKNOWN',provenance:'UNKNOWN',sourceRefs};
  function applyBattleRowCells(row) {
    for(const key of ['damageShare','min','avg','max','hits','uses']) {
      const cell=row.activeCells?.[key]; if(!cell) continue;
      row[key]=cell.availability==='KNOWN'?cell.value:null;
    }
    return row;
  }
  function createManualBattleSession({job='',hexaRole='UNASSIGNED',header={}}={}) {
    if(!['UNASSIGNED','FULL_BURST','BASELINE'].includes(hexaRole)) throw new Error('Manual Battle role must be explicit.');
    battleRowIdSerial=0;
    return {sessionId:`manual_session_${Date.now()}`,hexaRole,job,provenance:'MANUAL_CONFIRMED',headerCells:{battleTimeSec:battleCell(header.battleTimeSec),totalDamage:battleCell(header.totalDamage),dps:battleCell(header.dps)},rows:[]};
  }
  function addManualBattleRow(session,values={}) {
    const row={rowId:allocateBattleRowId(),sourceId:null,sourceRefs:[{kind:'MANUAL_BATTLE'}],name:String(values.name||''),displaySkillName:String(values.displaySkillName||values.name||''),battleCanonicalName:String(values.battleCanonicalName||''),activeCells:{}};
    row.sourceId=row.rowId;
    for(const key of ['damageShare','min','avg','max','hits','uses']) row.activeCells[key]=battleCell(values[key]);
    return applyBattleRowCells(row);
  }
  function updateManualBattleRow(row,key,value) {
    if(!row||!['damageShare','min','avg','max','hits','uses'].includes(key)) return row;
    row.activeCells=row.activeCells||{};
    // Materialize untouched OCR cells before changing one field, so the active
    // row remains a complete projection while retaining its original evidence.
    for(const field of ['damageShare','min','avg','max','hits','uses']) {
      if(!row.activeCells[field]) row.activeCells[field]=battleCell(row[field],'BATTLE_OCR',row.sourceRefs||[]);
    }
    const prior=row.activeCells[key],refs=[...(prior?.sourceRefs||[]),...(prior?.provenance==='BATTLE_OCR'?[{kind:'BATTLE_OCR_HISTORY',value:prior.value}]:[])];
    row.activeCells[key]=battleCell(value,'MANUAL_CONFIRMED',refs);
    const result=applyBattleRowCells(row);
    r5ReviseLiveBattleSession('MANUAL_ROW_NUMERIC_EDIT');
    return result;
  }
  function updateManualBattleHeader(key,value) {
    if(!battleSessionInfo || !['battleTimeSec','totalDamage','dps'].includes(key)) return;
    battleSessionInfo.headerCells=battleSessionInfo.headerCells||{};
    if(!battleSessionInfo.headerCells[key]) battleSessionInfo.headerCells[key]=battleCell(battleSessionInfo[key],'BATTLE_OCR',battleSessionInfo.sourceRefs||[]);
    battleSessionInfo.headerCells[key]=battleCell(value,'MANUAL_CONFIRMED',battleSessionInfo.headerCells[key].sourceRefs||[]);
    if(key==='battleTimeSec') battleSessionInfo.battleTimeSec=battleSessionInfo.headerCells[key].availability==='KNOWN'?battleSessionInfo.headerCells[key].value:null;
    if(key==='totalDamage') battleSessionInfo.totalDamage=battleSessionInfo.headerCells[key].availability==='KNOWN'?battleSessionInfo.headerCells[key].value:null;
    if(key==='dps') battleSessionInfo.dps=battleSessionInfo.headerCells[key].availability==='KNOWN'?battleSessionInfo.headerCells[key].value:null;
    r5ReviseLiveBattleSession('MANUAL_HEADER_EDIT');
  }
  function setManualBattleCanonical(row,value) {
    if(!row) return row;
    const prior=String(row.battleCanonicalName||'').trim(),next=String(value||'').trim();
    row.identityHistory=[...(row.identityHistory||[]),...(prior?[{kind:'BATTLE_CANONICAL_HISTORY',value:prior,provenance:row.manualCanonicalIdentity?'MANUAL_CONFIRMED':'BATTLE_OCR'}]:[])];
    row.battleCanonicalName=next; row.manualCanonicalIdentity=next||null;
    r5ReviseLiveBattleSession('MANUAL_CANONICAL_EDIT');
    return row;
  }
  function validManualBattleRow(row) {
    const c=row?.activeCells||{},req=['damageShare','min','avg','max'];
    if(req.some(k=>c[k]?.availability!=='KNOWN')||Number(c.damageShare.value)<0||Number(c.min.value)>Number(c.avg.value)||Number(c.avg.value)>Number(c.max.value)) return false;
    return !['hits','uses'].some(k=>c[k]?.availability==='KNOWN'&&Number(c[k].value)<0);
  }
  function startManualBattleSession(role='UNASSIGNED') {
    const session=createManualBattleSession({hexaRole:role,header:{battleTimeSec:120}});
    battleSessionInfo=session; battleParsedRows=session.rows; battleSelectedIndex=null;
    stampBattleHexaContext(session,{force:true});
    r5CaptureLiveBattleSession(session,{role:role==='BASELINE'?window.GMSMR5StateRepositoriesV1?.SESSION_ROLE?.BASELINE:(role==='FULL_BURST'?window.GMSMR5StateRepositoriesV1?.SESSION_ROLE?.FULL_BURST:undefined)});
    renderBattleRows(); renderBattleSessionSummary(); requestHexaEfficiencyRefresh();
    rerenderComparisonResultsIfVisible();
    return session;
  }
  function addManualBattleRowToActiveSession(values={}) {
    if(battleSessionInfo?.provenance!=='MANUAL_CONFIRMED') throw new Error('No active Manual Battle session.');
    const row=addManualBattleRow(battleSessionInfo,values); battleSessionInfo.rows.push(row); battleParsedRows=battleSessionInfo.rows;
    r5ReviseLiveBattleSession('MANUAL_ROW_ADDED');
    renderBattleRows(); rerenderComparisonResultsIfVisible(); return row;
  }
  function manualBattleTimeEligibility(session=battleSessionInfo) {
    const cell=session?.headerCells?.battleTimeSec;
    if(session?.provenance!=='MANUAL_CONFIRMED') {
      const value=session?.battleTimeSec;
      const ready=value!==null&&value!==''&&typeof value!=='undefined'&&Number.isFinite(Number(value))&&Number(value)>0;
      return {manual:false,ready,value:ready?Number(value):null};
    }
    const ready=cell?.availability==='KNOWN'&&cell.value!==null&&cell.value!==''&&Number.isFinite(Number(cell.value))&&Number(cell.value)>0;
    return {manual:true,ready,value:ready?Number(cell.value):null};
  }
  // P7B-R3E: re-OCR is a whole-session replacement decision.  It deliberately
  // has no row matching or correction transfer between independent sessions.
  let pendingOcrBattleSession=null;
  function battleSessionHasManualCorrections(session=battleSessionInfo) {
    if(!session) return false;
    if(session.provenance==='MANUAL_CONFIRMED') return true;
    if(Object.values(session.headerCells||{}).some(cell=>cell?.provenance==='MANUAL_CONFIRMED')) return true;
    return (session.rows||battleParsedRows||[]).some(row=>row?.manualName||row?.manualCanonicalIdentity||Object.values(row?.activeCells||{}).some(cell=>cell?.provenance==='MANUAL_CONFIRMED'));
  }
  function keepCurrentBattleAfterOcrCandidate() { pendingOcrBattleSession=null; return false; }
  function replaceCurrentBattleWithOcrCandidate() {
    const candidate=pendingOcrBattleSession; if(!candidate) return false;
    pendingOcrBattleSession=null;
    battleSessionInfo=candidate.session; battleParsedRows=candidate.session.rows; battleImages=candidate.images; battleSelectedIndex=null;
    r5CaptureLiveBattleSession(battleSessionInfo);
    r5ReviseLiveBattleSession('OCR_CANDIDATE_REPLACEMENT');
    renderBattleRows(); renderBattleSessionSummary(); renderBattleResearchSummary(); renderBattleFileList(); updateBattleDictionaryStatus(); renderDualBattleStatus();
    rerenderComparisonResultsIfVisible();
    return true;
  }
  function decideOcrBattleSessionReplacement(candidate) {
    pendingOcrBattleSession=candidate;
    const replace=window.confirm('目前 Battle Session 含有手動修正資料。\n\n「確定」：以新的 OCR 結果取代\n「取消」：保留目前手動修正資料');
    return replace?replaceCurrentBattleWithOcrCandidate():keepCurrentBattleAfterOcrCandidate();
  }
  // P6B: OCR evidence and the active consumer value are intentionally
  // separate, so a manual correction cannot be reported as OCR provenance.
  let activeCharacterCells = {};
  let manualAttackTypeCell = null;
  const CHARACTER_FIELD_KEYS = FIELD_DEFS.map(def=>def.key);
  function characterKnownCell(value, provenance, sourceId, previousEvidence=null) {
    return {value:Number(value),availability:'KNOWN',provenance,sourceId,previousEvidence};
  }
  function characterUnknownCell(previousEvidence=null) {
    return {value:null,availability:'UNKNOWN',provenance:'UNKNOWN',sourceId:null,previousEvidence};
  }
  const integerStat=key=>['physicalAttack','magicAttack','maxDamage'].includes(key);
  function numericError(raw,{integer=false,min=0,max=Number.MAX_SAFE_INTEGER,optional=false}={}){
    const text=String(raw??'').trim();
    if(!text)return optional?'':'請填寫數值';
    if(!/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text))return '請輸入一般數字';
    const n=Number(text);
    if(max===100&&(n<min||n>max))return '請輸入 0～100%';
    if(n<min)return min===1?'請輸入大於 0 的整數':'不可小於 0';
    if(n>max)return '數值過大';
    if(integer&&text.includes('.'))return '請輸入整數';
    if(/\.\d{3}/.test(text))return '最多兩位小數';
    return '';
  }
  function fieldError(input,options){
    const error=input.validity.badInput?'請輸入有效數字':numericError(input.value,options);
    input.setAttribute('aria-invalid',String(Boolean(error)));
    return error;
  }
  function panelError(key,text){
    return numericError(text,{integer:integerStat(key),min:integerStat(key)?1:0,max:key==='iedPct'?100:undefined});
  }
  function validSkill(raw){
    return !numericError(raw,{integer:true,min:1});
  }
  function panelNumber(key,raw) {
    if(typeof raw!=='number'&&typeof raw!=='string')return null;
    const text=String(raw).trim();
    if(!/^[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?$/.test(text))return null;
    const normalized=text.replaceAll(',','');
    if(panelError(key,normalized))return null;
    const value=Number(normalized);
    if(!Number.isFinite(value))return null;
    if(key==='maxDamage'&&(!Number.isSafeInteger(value)||value<=0))return null;
    if(key==='iedPct'&&(value<0||value>100))return null;
    return value;
  }
  function ocrCharacterEvidence(record,key) {
    const value=panelNumber(key,record?.value);
    return value===null?null:{kind:'CHARACTER_OCR',value,confidence:record.confidence,source:record.source||'',method:record.method||''};
  }
  function restoreCharacterCells(saved={}) {
    const cells={};
    for(const key of CHARACTER_FIELD_KEYS){
      const cell=saved?.[key],record=recognized[key];
      const evidence=ocrCharacterEvidence(record,key);
      const value=panelNumber(key,cell?.value);
      // An explicit clear keeps its previous evidence, but is not permission to reuse it.
      if(cell?.availability==='KNOWN'&&value!==null&&(!record?.reviewValues?.length||cell.provenance==='MANUAL_CONFIRMED')){
        cells[key]={...cell,value};
      }else if(cell?.manualCleared||cell?.provenance==='MANUAL_CONFIRMED'||
               (cell?.availability==='UNKNOWN'&&cell.previousEvidence)||record?.reviewValues?.length){
        cells[key]={...cell,availability:'UNKNOWN',value:null};
      }else if(evidence){
        cells[key]={...characterKnownCell(evidence.value,'CHARACTER_OCR','ocr:'+key),ocrEvidence:evidence,pendingOcrEvidence:null};
      }else if(cell){
        cells[key]={...cell,availability:'UNKNOWN',value:null};
      }
    }
    return cells;
  }
  function panelValue(key){
    const cell=activeCharacterCells[key];
    return cell?.availability==='KNOWN'?panelNumber(key,cell.value):null;
  }
  function applyOcrCharacterCells(ocrResults=recognized) {
    for (const key of CHARACTER_FIELD_KEYS) {
      const evidence=ocrCharacterEvidence(ocrResults[key],key),prior=activeCharacterCells[key];
      if (prior?.provenance==='MANUAL_CONFIRMED') {
        activeCharacterCells[key]={...prior,ocrEvidence:evidence,pendingOcrEvidence:evidence&&Number(evidence.value)!==Number(prior.value)?evidence:null};
      } else if (ocrResults[key]?.reviewValues?.length) {
        activeCharacterCells[key]={...characterUnknownCell(evidence),ocrEvidence:evidence};
      } else if (evidence) {
        activeCharacterCells[key]={...characterKnownCell(evidence.value,'CHARACTER_OCR',`ocr:${key}`,prior?.previousEvidence||null),ocrEvidence:evidence,pendingOcrEvidence:null};
      } else {
        activeCharacterCells[key]=characterUnknownCell(prior?.ocrEvidence||prior?.previousEvidence||null);
      }
    }
    r5BumpCurrentStateRevision('CHARACTER_OCR_COMMIT');
  }
  function setManualCharacterCell(key, raw) {
    if (!CHARACTER_FIELD_KEYS.includes(key)) return;
    const value=panelNumber(key,raw),prior=activeCharacterCells[key];
    if(value===null){
      activeCharacterCells[key]={...characterUnknownCell(prior?.ocrEvidence||prior?.previousEvidence||null),manualCleared:true};
      r5BumpCurrentStateRevision(`PANEL_${key}_UNKNOWN`);
      return;
    }
    const previousEvidence=prior?.ocrEvidence||ocrCharacterEvidence(recognized[key],key)||prior?.previousEvidence||null;
    activeCharacterCells[key]={...characterKnownCell(value,'MANUAL_CONFIRMED',`manual:${key}`,previousEvidence),ocrEvidence:previousEvidence,pendingOcrEvidence:null};
    r5BumpCurrentStateRevision(`PANEL_${key}_COMMIT`);
  }
  function activeCharacterCell(key) { return activeCharacterCells[key]||characterUnknownCell(ocrCharacterEvidence(recognized[key],key)); }
  let worker = null;
  let nameWorker = null;
  let numericWorker = null;
  // P-OCR51 production structured-row lane workers. Both use the exact same
  // chi_tra+eng / PSM6 / 1900px contract as the primary general worker. On the
  // strict dual-Sia route the 15 structured rows are distributed 5+5+5.
  let structuredShadowWorker = null;
  let structuredThirdWorker = null;
  let paddleNameOCR = null;
  let paddleNameOCRInitPromise = null;
  let paddleNameOCRUnavailable = false;
  const paddleRuntimeUrl = path => new URL(path, document.baseURI).href;
  const PADDLE_OCR_MODULE_URL = paddleRuntimeUrl('./vendor/paddleocr/runtime/index.mjs');
  const PADDLE_OCR_DET_MODEL_URL = paddleRuntimeUrl('./vendor/paddleocr/models/PP-OCRv5_mobile_det_onnx_infer.tar');
  const PADDLE_OCR_REC_MODEL_URL = paddleRuntimeUrl('./vendor/paddleocr/models/PP-OCRv5_mobile_rec_onnx_infer.tar');
  const PADDLE_OCR_WASM_PATH = paddleRuntimeUrl('./vendor/paddleocr/ort/dist/');
  let inferredAttackType = null;
  let detectedPanel = null;
  let currentViewProfile = null;
  let battleImage = null;
  let battleImages = [];
  // UX4-B: two independent file selections feed the existing single-session OCR
  // pipeline sequentially.  These File references are presentation/workflow
  // state only; parsed Battle state remains owned by the existing pipeline.
  let battlePairBaselineFiles = [];
  let battlePairBurstFiles = [];
  let battlePairWorkflowRunning = false;
  // RC2-R4-R2: a two-run analysis is one atomic evidence transaction. Freeze
  // player/target/HEXA ownership once before the first OCR pass so async slot
  // restoration or mid-workflow state changes cannot give Baseline and Burst
  // different formal contexts.
  let battlePairFrozenContext = null;
  // P-OCR10: keep the Battle result column's layout height stable while a
  // dual-Battle workflow clears the saved baseline and transitions to burst.
  // This prevents the browser from re-anchoring the viewport into a different
  // page section when the baseline DOM is temporarily removed.
  let battlePairLayoutGuard = null;
  // P-OCR2: while a two-sided workflow immediately proceeds to Full Burst,
  // defer intermediate Baseline consumer refreshes until the final authoritative pass.
  let battlePairDeferBaselineRefresh = false;
  // P-OCR11: in a two-sided run, the baseline is evidence that is saved and
  // immediately cleared. Keep its data/model work authoritative, but do not
  // build the large result/HEXA consumer tree only to remove it again.
  let battlePairBaselineHeadless = false;
  let battleActiveFileIndex = 0;
  let battleParsedRows = [];
  let battleSelectedIndex = null;
  let battleCalibration = null;
  let battleNoBurstBaseline = null;
  let battleSessionInfo = null;
  // R5-P2: shadow the legacy Battle projection into the R5 immutable-source /
  // revisioned-session repository.  The legacy R4 objects remain the live UI
  // projection until later R5 packages move consumers to repository ownership.
  const r5LiveBattleSessions = window.GMSMR5LiveSessionBridgeV1?.createRuntime?.({
    slotResolver:()=>String(window.GMSMPlayerStorageV01?.getActiveSlot?.()||'legacy-active-slot'),
    jobResolver:()=>String(currentBattleFormalJob?.()?.internal||els.jobSelect?.value||'UNKNOWN_JOB')
  })||null;
  function r5CaptureLiveBattleSession(session=battleSessionInfo,opts={}) {
    if(!r5LiveBattleSessions || !session) return null;
    try { return r5LiveBattleSessions.captureSession(session,opts); }
    catch(error) { console.warn('[R5-P2] BattleSession capture skipped',error); return null; }
  }
  function r5ReviseLiveBattleSession(reason,session=battleSessionInfo) {
    if(!r5LiveBattleSessions || !session) return null;
    try { return r5LiveBattleSessions.reviseSession(session,{reason:String(reason||'LIVE_PROJECTION_EDIT')}); }
    catch(error) { console.warn('[R5-P2] BattleSession revision skipped',error); return null; }
  }
  function r5LiveBattleSessionRef(session=battleSessionInfo) {
    if(!r5LiveBattleSessions || !session) return null;
    try { return r5LiveBattleSessions.currentRef(session); }
    catch(error) { console.warn('[R5-P2] BattleSession ref lookup skipped',error); return null; }
  }
  // R5-P8: formal pair/history runtime.  Current state is never copied into
  // Battle-time metadata without an explicit player confirmation.
  const r5BattlePairContext = (window.GMSMR5BattlePairContextV1 && r5LiveBattleSessions?.bundle)
    ? window.GMSMR5BattlePairContextV1.createRuntime({bundle:r5LiveBattleSessions.bundle}) : null;
  let r5ActivePairId = null;
  let r5RestoreQuarantine = null;
  let r5MigrationState = null;
  let r5CurrentStateRevision = 0;
  // R5-P8-R4: pending automatic-D ownership is a runtime capability, not a
  // persisted permission bit.  Objects restored from disk are intentionally
  // absent from this WeakSet and therefore cannot be re-labelled as current D.
  const r5FreshPendingCalibrationObjects = new WeakSet();
  const R5_ROUTE_MODEL_REVISION='R5_ROUTE_MODEL_20260922_ASTRA_CLOSURE_R2';
  const R5_CALIBRATION_ALGORITHM_REVISION='R5_PRECISE_D_20260922';
  const R5_CAP_FORMULA_REVISION='R5_CAP_20260922_R2';
  function r5ActiveSlotId(){return String(window.GMSMPlayerStorageV01?.getActiveSlot?.()||'legacy-active-slot');}
  function r5BumpCurrentStateRevision(reason='CURRENT_COMMIT'){r5CurrentStateRevision=Math.max(0,Number(r5CurrentStateRevision)||0)+1;return {revision:r5CurrentStateRevision,reason:String(reason||'CURRENT_COMMIT')};}
  function r5CapDataFormulaRevision(){return JSON.stringify({formula:R5_CAP_FORMULA_REVISION,calculator:String(window.GMSMHexaCalculatorDataV1?.schemaVersion||''),effects:String(window.GMSMSiaSkillEffectsV01?.schemaVersion||''),defense:String(window.GMSMDefenseContextV02?.VERSION||window.GMSMDefenseContextV02?.version||'')});}
  function r5PairRef(pair=null){const p=pair||((r5ActivePairId&&r5LiveBattleSessions?.bundle?.pairRepository)?r5LiveBattleSessions.bundle.pairRepository.getCurrent(r5ActivePairId):null);return p?{pairId:p.pairId,pairRevision:p.pairRevision}:null;}
  function r5AnnotationSignature(ref){
    if(!ref?.sessionId||!r5LiveBattleSessions?.bundle?.annotationRepository)return '';
    const rows=r5LiveBattleSessions.bundle.annotationRepository.listForSession(ref.sessionId)||[];
    return JSON.stringify(rows.map(a=>[a.fieldPath,a.annotationRevision,a.knowledgeState,a.value,a.provenance?.kind||'']));
  }
  function r5DatasetModelRevision(){return JSON.stringify({routeModel:R5_ROUTE_MODEL_REVISION,calculator:String(window.GMSMHexaCalculatorDataV1?.schemaVersion||''),cost:String(window.GMSMHexaCostDataV01?.schemaVersion||window.GMSMHexaCostDataV01?.version||''),planner:String(window.GMSMHexaRoutePlanner?.VERSION||window.GMSMHexaRoutePlanner?.version||''),execution:String(window.GMSMHexaRouteExecutionV04?.VERSION||window.GMSMHexaRouteExecutionV04?.version||'')});}
  function r5CalibrationDependencyRevision(){return JSON.stringify({datasetModel:r5DatasetModelRevision(),capDataFormula:r5CapDataFormulaRevision()});}
  function r5CurrentPanelSignature(){const values=currentValues?.()||{};return JSON.stringify(Object.fromEntries((CHARACTER_FIELD_KEYS||[]).map(k=>[k,values?.[k]??null])));}
  function r5InvalidateActivePair(reason='PAIR_INVALIDATED',status='ORPHANED'){
    if(!r5ActivePairId||!r5LiveBattleSessions?.bundle?.pairRepository)return null;
    try{const repo=r5LiveBattleSessions.bundle.pairRepository,p=repo.getCurrent(r5ActivePairId);if(!p)return null;const st=window.GMSMR5StateRepositoriesV1?.PAIR_STATUS?.[status]||status;const next=repo.revisePair(p.pairId,{status:st},{reason});r5BattlePairContext?.detachPair?.({characterSlotId:p.characterSlotId,jobInternal:p.jobInternal,pairId:p.pairId});r5ActivePairId=null;return next;}catch(error){console.warn('[R5-ASTRA] pair invalidation failed',error);r5ActivePairId=null;return null;}
  }
  function r5FormalSessionProjection(ref,fallback={}){
    const r=ref?.sessionId&&r5LiveBattleSessions?.bundle?.sessionRepository?.getRevision(ref.sessionId,ref.sessionRevision);
    const c=r?.contextObservations||{};
    return {jobInternal:r?.jobInternal||fallback?.jobInternal||fallback?.job||'',role:r?.role||fallback?.hexaRole||fallback?.role||'UNASSIGNED',attackType:c.attackType??c.attackTypeHint??fallback?.attackTypeAtRecognition??fallback?.attackType??'',targetType:c.targetType??c.targetTypeHint??fallback?.targetTypeAtRecognition??fallback?.targetType??'',targetIdentity:c.targetIdentity??c.targetIdentityHint??fallback?.targetIdentityAtRecognition??fallback?.targetIdentity??'',targetDefensePct:c.targetDefensePct??c.targetDefensePctHint??fallback?.targetDefensePctAtRecognition??fallback?.targetDefensePct??null,panelStats:c.panelStats??fallback?.panelStatsAtRecognition??fallback?.panelStats??null,battleTimeSec:c.battleTimeSec??fallback?.battleTimeSec??fallback?.headerCells?.battleTimeSec?.value??null,gameMechanicsRevision:c.gameMechanicsRevision??fallback?.gameMechanicsRevision??''};
  }
  function r5TrustedSessionHexaLevels(ref,jobInternal=''){
    const repo=r5LiveBattleSessions?.bundle?.annotationRepository,r5=window.GMSMR5StateRepositoriesV1;
    const job=String(jobInternal||currentBattleFormalJob()?.internal||'');
    const keys=r5CoreKeys(job);
    if(!repo||!r5||!ref?.sessionId||!keys.length)return {ready:false,levels:{},missing:keys};
    const trusted=new Set([r5.PROVENANCE.CAPTURED_FROM_SOURCE,r5.PROVENANCE.USER_CONFIRMED_EXACT,r5.PROVENANCE.USER_CONFIRMED_SAME_AS_CURRENT,r5.PROVENANCE.MIGRATED_TYPED_TRUSTED]);
    const levels={},missing=[];
    for(const coreKey of keys){
      const ann=repo.getLatest(ref.sessionId,`battleHexa.${coreKey}`);
      const n=Number(ann?.value),known=ann?.knowledgeState===r5.KNOWLEDGE_STATE.KNOWN&&Number.isInteger(n)&&n>=1&&n<=30&&trusted.has(String(ann?.provenance?.kind||''));
      if(!known)missing.push(coreKey);else levels[coreKey]=n;
    }
    return {ready:!missing.length,levels,missing};
  }
  function r5ProjectTrustedSessionHexaToLegacy(session,ref,jobInternal=''){
    if(!session)return null;
    const trusted=r5TrustedSessionHexaLevels(ref,jobInternal);
    if(!trusted.ready){session.hexaContextSnapshot=null;return null;}
    const job=String(jobInternal||currentBattleFormalJob()?.internal||'');
    const repo=window.GMSMCurrentHexaStateV2,characterId=r5ActiveSlotId();let snapshot=repo?.fromPersistence?.({schemaVersion:2,characterId,snapshotRevision:0,sourceStatus:'READY',entries:{}},{characterId});
    if(!snapshot||!repo?.commit){session.hexaContextSnapshot=null;return null;}
    for(const [coreKey,value] of Object.entries(trusted.levels)){const change=repo.commit(snapshot,{characterId,jobId:job,coreKey,rawInput:value,confirmedAt:new Date().toISOString()});if(!change.committed){session.hexaContextSnapshot=null;return null;}snapshot=change.snapshot;}
    const state=repo.serialize(snapshot),context={schemaVersion:1,capturedAt:new Date().toISOString(),jobInternal:job,characterId,snapshotRevision:Number(snapshot.snapshotRevision)||0,state,levelSignature:battleHexaLevelSignature(job,snapshot),complete:true,knownCount:Object.keys(trusted.levels).length,unknownCount:0,invalidCount:0,r5HistoricalMetadata:true,r5Provenance:'R5_TRUSTED_ANNOTATION'};
    session.hexaContextSnapshot=context;return context;
  }
  function r5CanonicalJobForState(state={}){
    const explicit=String(state.jobInternal||'').trim(),display=String(state.job||'').trim(),eng=hexaEngine();
    const raw=explicit||display,canonical=eng?.canonicalJob?.(raw)||eng?.canonicalJob?.(display);
    return String(canonical||currentBattleFormalJob()?.internal||explicit||display||'UNKNOWN_JOB');
  }
  function r5CurrentCalibrationOwnerToken(){
    const pair=r5EnsureFormalPair()||((r5ActivePairId&&r5LiveBattleSessions?.bundle?.pairRepository)?r5LiveBattleSessions.bundle.pairRepository.getCurrent(r5ActivePairId):null);
    if(!pair)return null;const api=window.GMSMR5ConsumerOwnershipV1;if(!api?.calibrationOwner)return null;
    return api.calibrationOwner({pairRef:r5PairRef(pair),baselineRef:pair.baselineSessionRef,fullBurstRef:pair.fullBurstSessionRef,contextSignature:battleCalibrationContextSignature(pair.jobInternal||''),annotationSignature:JSON.stringify([r5AnnotationSignature(pair.baselineSessionRef),r5AnnotationSignature(pair.fullBurstSessionRef)]),algorithmRevision:R5_CALIBRATION_ALGORITHM_REVISION,effectSchema:String(window.GMSMSiaSkillEffectsV01?.schemaVersion||''),datasetRevision:r5CalibrationDependencyRevision()});
  }
  function r5RouteLiveOwnerToken(jobInternal=''){
    const api=window.GMSMR5ConsumerOwnershipV1;if(!api?.routeOwner)return null;
    const fullBurstRef=r5LiveBattleSessionRef(battleSessionInfo);if(!fullBurstRef)return null;
    const pairStatus=r5PairHexaStatus(),compat=r5PairFormalCompatibility();const consumePair=Boolean(pairStatus?.ready&&compat?.ready);
    const current=loadHexaLevels();return api.routeOwner({characterSlotId:r5ActiveSlotId(),jobInternal:String(jobInternal||currentBattleFormalJob()?.internal||''),currentRevision:r5CurrentStateRevision,currentSignature:battleHexaLevelSignature(String(jobInternal||currentBattleFormalJob()?.internal||''),current),currentStateSignature:r5CurrentPanelSignature(),fullBurstRef,pairRef:consumePair&&pairStatus?.pair?r5PairRef(pairStatus.pair):null,annotationSignature:JSON.stringify([r5AnnotationSignature(fullBurstRef),consumePair&&pairStatus?.pair?r5AnnotationSignature(pairStatus.pair.baselineSessionRef):'']),effectSchema:String(window.GMSMSiaSkillEffectsV01?.schemaVersion||''),datasetRevision:r5DatasetModelRevision(),modelRevision:R5_ROUTE_MODEL_REVISION,targetSignature:JSON.stringify([formalTargetTypeFromScenario(),targetDefensePctValue(),els.targetDefense?.dataset?.bossId||'',els.targetDefense?.dataset?.bossName||'',String(currentBattleFormalJob()?.attackType||inferredAttackType||els.attackTypeSelect?.value||'')])});
  }
  function r5CoreDefinitions(jobInternal='') {
    const eng=hexaEngine();
    const job=String(jobInternal||currentBattleFormalJob()?.internal||'');
    return job?(eng?.allCoreDefinitions?eng.allCoreDefinitions(job):(eng?.linkedCoreDefinitions?eng.linkedCoreDefinitions(job):[])):[];
  }
  function r5CoreKeys(jobInternal='') { return r5CoreDefinitions(jobInternal).map(x=>String(x.coreKey||'')).filter(Boolean); }
  function r5EnsureFormalPair() {
    if(!r5BattlePairContext || !battleNoBurstBaseline || !battleSessionInfo || !battleParsedRows.length) return null;
    const baselineRef=battleNoBurstBaseline.r5SessionRef||null;
    const fullBurstRef=r5LiveBattleSessionRef(battleSessionInfo);
    const job=String(currentBattleFormalJob()?.internal||battleNoBurstBaseline.jobInternal||'');
    const slot=String(window.GMSMPlayerStorageV01?.getActiveSlot?.()||'legacy-active-slot');
    if(!baselineRef||!fullBurstRef||!job) return null;
    try {
      const pair=r5BattlePairContext.ensurePair({pairId:r5ActivePairId,characterSlotId:slot,jobInternal:job,baselineSessionRef:baselineRef,fullBurstSessionRef:fullBurstRef});
      if(pair) r5ActivePairId=pair.pairId;
      return pair||null;
    } catch(error) { console.warn('[R5-P8] Pair creation skipped',error); return null; }
  }
  function r5PairHexaStatus() {
    const pair=r5EnsureFormalPair();
    const job=String(pair?.jobInternal||currentBattleFormalJob()?.internal||'');
    if(!pair||!r5BattlePairContext) return {ready:false,state:'PAIR_MISSING',pair:null,missing:r5CoreKeys(job),diffs:[]};
    try { return r5BattlePairContext.pairHexaStatus(pair.pairId,r5CoreKeys(job)); }
    catch(error){ return {ready:false,state:'PAIR_ERROR',pair,error:String(error?.message||error),missing:r5CoreKeys(job),diffs:[]}; }
  }
  function r5PairFormalCompatibility() {
    const pair=r5EnsureFormalPair();
    const api=window.GMSMR5PairCompatibilityV1;
    if(!pair||!api?.compare||!battleNoBurstBaseline||!battleSessionInfo) return {ready:false,conflicts:[],incomplete:['PAIR_NOT_AVAILABLE']};
    try {
      const base=r5FormalSessionProjection(pair.baselineSessionRef,battleNoBurstBaseline);
      const burst=r5FormalSessionProjection(pair.fullBurstSessionRef,battleSessionInfo);
      return api.compare({baseline:base,fullBurst:burst,panelKeys:CHARACTER_FIELD_KEYS||[]});
    }
    catch(error){ return {ready:false,conflicts:[],incomplete:['PAIR_COMPATIBILITY_ERROR'],error:String(error?.message||error)}; }
  }
  function r5ProjectConfirmedHexaToLegacy(levels,{kind='USER_CONFIRMED_EXACT'}={}) {
    const job=String(currentBattleFormalJob()?.internal||battleNoBurstBaseline?.jobInternal||'');
    if(!job || !levels) return null;
    const repo=window.GMSMCurrentHexaStateV2;
    const characterId=window.GMSMPlayerStorageV01?.getActiveSlot?.()||null;
    let snapshot=repo?.fromPersistence?repo.fromPersistence({schemaVersion:2,characterId,snapshotRevision:1,sourceStatus:'READY',entries:{}},{characterId}):null;
    if(!snapshot || !repo?.commit) return null;
    for(const [coreKey,value] of Object.entries(levels)) {
      const change=repo.commit(snapshot,{characterId,jobId:job,coreKey,rawInput:Number(value),confirmedAt:new Date().toISOString()});
      if(!change.committed) return null;
      snapshot=change.snapshot;
    }
    const state=repo.serialize(snapshot);
    const context={schemaVersion:1,capturedAt:new Date().toISOString(),jobInternal:job,characterId,snapshotRevision:Number(snapshot.snapshotRevision)||0,state,levelSignature:battleHexaLevelSignature(job,snapshot),complete:true,knownCount:Object.keys(levels).length,unknownCount:0,invalidCount:0,r5HistoricalMetadata:true,r5Provenance:kind,r5PairId:r5ActivePairId};
    if(battleSessionInfo) battleSessionInfo.hexaContextSnapshot=cloneTrace(context);
    if(battleNoBurstBaseline) battleNoBurstBaseline.hexaContextSnapshot=cloneTrace(context);
    saveNoBurstBaselineToStorage();
    return context;
  }
  function r5ConfirmPairHexaSameAsCurrent() {
    const pair=r5EnsureFormalPair();
    const job=String(pair?.jobInternal||currentBattleFormalJob()?.internal||'');
    if(!pair||!job||!r5BattlePairContext) return {ok:false,reason:'PAIR_NOT_AVAILABLE'};
    const result=r5BattlePairContext.confirmSameAsCurrent({pairId:pair.pairId,currentSnapshot:loadHexaLevels(),jobInternal:job,coreKeys:r5CoreKeys(job)});
    if(result?.ok){r5ProjectConfirmedHexaToLegacy(result.levels,{kind:'USER_CONFIRMED_SAME_AS_CURRENT'});refreshBattleDerivedContext({refreshHexa:false});renderDualBattleStatus();publishAutomaticBaselineCalibration(battleNoBurstBaseline,{announce:false});requestHexaEfficiencyRefresh();rerenderComparisonResultsIfVisible();}
    return result;
  }
  function r5ConfirmPairHexaExact(levels) {
    const pair=r5EnsureFormalPair();
    const job=String(pair?.jobInternal||currentBattleFormalJob()?.internal||'');
    if(!pair||!job||!r5BattlePairContext) return {ok:false,reason:'PAIR_NOT_AVAILABLE'};
    const result=r5BattlePairContext.confirmExact({pairId:pair.pairId,levels,coreKeys:r5CoreKeys(job)});
    if(result?.ok){r5ProjectConfirmedHexaToLegacy(result.levels,{kind:'USER_CONFIRMED_EXACT'});refreshBattleDerivedContext({refreshHexa:false});renderDualBattleStatus();publishAutomaticBaselineCalibration(battleNoBurstBaseline,{announce:false});requestHexaEfficiencyRefresh();rerenderComparisonResultsIfVisible();}
    return result;
  }
  function r5ConfirmSessionHexaExact(levels,{sameAsCurrent=false}={}) {
    const ref=r5LiveBattleSessionRef(battleSessionInfo),repo=r5LiveBattleSessions?.bundle?.annotationRepository,r5=window.GMSMR5StateRepositoriesV1;
    const job=String(currentBattleFormalJob()?.internal||'');if(!ref||!repo||!r5||!job)return {ok:false,reason:'SESSION_NOT_AVAILABLE'};
    const keys=r5CoreKeys(job),normalized={};for(const key of keys){const n=Number(levels?.[key]);if(!Number.isInteger(n)||n<1||n>30)return {ok:false,reason:'INVALID_EXACT_LEVEL',coreKey:key};normalized[key]=n;}
    for(const [coreKey,value] of Object.entries(normalized))repo.appendAnnotation({sessionRef:ref,fieldPath:`battleHexa.${coreKey}`,value,knowledgeState:r5.KNOWLEDGE_STATE.KNOWN,provenance:{kind:sameAsCurrent?r5.PROVENANCE.USER_CONFIRMED_SAME_AS_CURRENT:r5.PROVENANCE.USER_CONFIRMED_EXACT},sourceRef:sameAsCurrent?{currentSnapshotRevision:loadHexaLevels()?.snapshotRevision??null}:{kind:'PLAYER_BATTLE_TIME_ENTRY'},recordedAt:new Date().toISOString()});
    // Project only the explicitly confirmed session for legacy consumers; never touch baseline.
    const repoC1=window.GMSMCurrentHexaStateV2,characterId=r5ActiveSlotId();let snapshot=repoC1.fromPersistence({schemaVersion:2,characterId,snapshotRevision:1,sourceStatus:'READY',entries:{}},{characterId});for(const [coreKey,value] of Object.entries(normalized))snapshot=repoC1.commit(snapshot,{characterId,jobId:job,coreKey,rawInput:value,confirmedAt:new Date().toISOString()}).snapshot;
    battleSessionInfo.hexaContextSnapshot={schemaVersion:1,capturedAt:new Date().toISOString(),jobInternal:job,characterId,snapshotRevision:Number(snapshot.snapshotRevision)||0,state:repoC1.serialize(snapshot),levelSignature:battleHexaLevelSignature(job,snapshot),complete:true,knownCount:keys.length,unknownCount:0,invalidCount:0,r5HistoricalMetadata:true,r5Provenance:sameAsCurrent?'USER_CONFIRMED_SAME_AS_CURRENT':'USER_CONFIRMED_EXACT',r5SessionOnly:true};
    refreshBattleDerivedContext({refreshHexa:false});requestHexaEfficiencyRefresh();rerenderComparisonResultsIfVisible();return {ok:true,levels:normalized,sessionRef:ref};
  }
  function r5ConfirmSessionHexaSameAsCurrent(){const job=String(currentBattleFormalJob()?.internal||''),view=currentHexaLevelsForJob(job),vector=window.GMSMCurrentHexaStateV2?.validatedVector?.(view,{requiredKeys:r5CoreKeys(job)});if(!vector?.ready)return {ok:false,reason:'CURRENT_HEXA_INCOMPLETE'};return r5ConfirmSessionHexaExact(vector.levels,{sameAsCurrent:true});}
  let battleDatasetRevision = 0;
  let battleRecognitionRunSerial = 0;
  let battleRecognitionRunning = false;
  // Development-only Battle OCR timing trace. It records observations only;
  // no OCR result, retry condition, or resolver decision reads this state.
  let battlePerformanceTrace = null;
  // P-OCR1: development-only trace for the complete dual-Battle workflow.
  // This only observes timing/scroll state; no OCR, parser, resolver, or render
  // decision reads from it.
  let battlePairPerformanceReport = null;
  let battlePairScrollListener = null;
  // Development-only trace for a single interactive Max Damage input event.
  // It is observational only and does not schedule, cache, or alter recalculation.
  let interactivePerformanceTrace = null;
  let battleRenderContext = null;
  // P-OCR2: memoize shared-namespace inference for the current Battle evidence.
  // This is a pure reuse cache: the key includes dataset revision + selected job +
  // all name evidence, so edits/new sessions automatically miss and recompute.
  let battleSharedNamespaceMemo = {key:null,value:null,valid:false};
  let maxDamageRefreshTimer = null;
  let maxDamagePendingRefresh = null;
  let battleRowViewModelTraceContext = null;
  let battleDecodeTimings = [];
  let hexaRouteResourceMode = 'big';
  // R6.21 edit84: HEXA is an expensive derived workspace.  Battle/Character
  // mutations invalidate it, but they must never synchronously build a hidden
  // route planner.  One scheduler owns all refreshes and coalesces rapid edits.
  let hexaRefreshDirty = true;
  let hexaRefreshScheduled = false;
  let hexaAdvancedAuditRequested = false;
  let hexaRefreshSerial = 0;
  // C4: route search is an explicit, immutable-snapshot job. Normal HEXA
  // rendering may calculate lightweight effect/readiness state, but it never
  // runs the heavy route planner by itself. The heavy bundle lives in a Worker
  // so the UI remains responsive while dominance/budget correctness is retained.
  let hexaRouteWorker = null;
  let hexaRoutePreparedRequest = null;
  let hexaRouteRunState = {status:'IDLE',requestId:0,snapshotKey:'',result:null,error:null,startedAt:0,completedAt:0,advancedAudit:false};
  let hexaRouteRequestSerial = 0;
  let hexaBudgetBig = 500;
  let hexaBudgetSmall = 5000;
  const BATTLE_MAX_IMAGES = 8;
  const BATTLE_NO_BURST_STORAGE_KEY = 'gmsm-battle-no-burst-baseline-v1';
  const BATTLE_RUNTIME_ID = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const SIA_RESEARCH_COVERAGE_TARGET = 90;
  const HEXA_LEVEL_STORAGE_KEY = 'gmsm-hexa-current-levels-v1';
  const BATTLE_NAME_MEMORY_KEY = 'gmsm-battle-source-name-memory-v3';
  const BATTLE_NAME_MEMORY_LEGACY_KEY = 'gmsm-battle-source-name-memory-v2';
  const BATTLE_NAME_MEMORY_SCHEMA = 3;
  const BATTLE_NAME_MEMORY_MATCH_THRESHOLD = 0.985;
  const BATTLE_NAME_MEMORY_REPLACE_THRESHOLD = 0.985;
  const BATTLE_GLOBAL_ICON_MEMORY_KEY = 'gmsm-global-source-icon-memory-v1';
  // v0.12.6：這裡只允許「全職業共通／系統來源」，不放任何施亞職業技能名稱。
  // aliases 只用於這些全域來源的常見 OCR 形變；不是職業技能名稱字典。
  const GLOBAL_DAMAGE_SOURCES = [
    {name:'鏡之蜘蛛', category:'common', aliases:['鏡之蜘蛛','鏡之元銖','鏡之元蛛','鏡之蜘姝'], anchors:['鏡之']},
    {name:'攻擊時追加技能傷害', category:'added', aliases:['攻擊時追加技能傷害','追加技能傷害'], anchors:['追加技能傷害']},
    {name:'艾爾達斯的新星', category:'common', aliases:['艾爾達斯的新星'], anchors:['艾爾達斯','新星']}
  ];
  const BATTLE_SOURCE_CATEGORIES = {
    class:'職業技能',
    common:'共通技能',
    added:'追加傷害',
    other:'其他'
  };
  const SIA_SKILL_EFFECT_DATA = window.GMSMSiaSkillEffectsV01 || {records:[]};
  const SIA_SKILL_EFFECT_BY_NAME = new Map((SIA_SKILL_EFFECT_DATA.records||[]).map(r=>[String(r.battleCanonicalName||'').trim(),r]));

  function currentSiaOriginLevel(snapshot=null) {
    const repo=window.GMSMCurrentHexaStateV2;
    try {
      if (!repo) return {state:'UNKNOWN',value:null,reason:'C1_REPOSITORY_UNAVAILABLE'};
      const eng=hexaEngine();
      if (!eng) return repo.unknownCell('CORE_DEFINITION_UNAVAILABLE',{jobId:'Sia',coreKey:null});
      const cores=(eng.allCoreDefinitions?eng.allCoreDefinitions('Sia'):eng.linkedCoreDefinitions('Sia'))||[];
      const origins=cores.filter(x=>x.hexaType==='HEXA_ORIGIN');
      if (origins.length!==1) return origins.length?repo.invalidCell('AMBIGUOUS_CORE_ID',{jobId:'Sia',coreKey:null}):repo.unknownCell('CORE_DEFINITION_UNAVAILABLE',{jobId:'Sia',coreKey:null});
      return currentHexaLevelForCore('Sia',origins[0],snapshot||loadHexaLevels());
    } catch (error) {
      return repo?.unknownCell?.('SOURCE_UNAVAILABLE',{jobId:'Sia',coreKey:null,evidence:{message:String(error?.message||error)}})||{state:'UNKNOWN',value:null,reason:'SOURCE_UNAVAILABLE'};
    }
  }

  function siaSkillEffectRecord(name) {
    return SIA_SKILL_EFFECT_BY_NAME.get(String(name||'').trim()) || null;
  }

  function battleSkillEffectSnapshot(row,traceDetail={}) {
    const job=String(row?.job||battleTraceSync('Battle row VM: formal job / dictionary scope lookup',()=>withBattleRowViewModelTraceContext(traceDetail,()=>currentBattleFormalJob()),{...traceDetail,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'})?.internal||'');
    const name=String(row?.battleCanonicalName||battleRowDisplayName(row)||'').trim();
    if (job!=='Sia' && battleTraceSync('Battle row VM: formal job / dictionary scope lookup',()=>withBattleRowViewModelTraceContext(traceDetail,()=>currentBattleFormalJob()),{...traceDetail,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'})?.internal!=='Sia') return null;
    const rec=siaSkillEffectRecord(name);
    if (!rec) return null;
    let ied=Number(rec.skillIEDPct||0), sourceIED=ied>0?[`${rec.effectSource||name}: IED +${ied}%`]:[];
    let originLevel=null,originLevelCell=null,originBonus=null,underlying=null;
    if (rec.originCore) {
      originLevelCell=battleTraceSync('Battle row VM: HEXA origin level typed lookup',()=>currentSiaOriginLevel(battleHexaSnapshotForCalculation()),{...traceDetail,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
      if(originLevelCell?.state==='KNOWN') {
        originLevel=Number(originLevelCell.value);
        const eng=hexaEngine(); originBonus=eng?.originMilestoneBonuses?eng.originMilestoneBonuses(originLevel):null;
        ied=Number(originBonus?.iedPct||0);
        sourceIED=ied>0?[`起源 Lv${originLevel}: IED +${ied}%`]:[];
      } else {
        // C1: unknown/invalid current Origin level is not Lv1 and cannot feed exact cap math.
        ied=null; sourceIED=[];
      }
    }
    if (rec.inheritUnderlyingCapEffects && rec.underlyingBattleCanonicalName) {
      underlying=siaSkillEffectRecord(rec.underlyingBattleCanonicalName);
      if (underlying?.skillIEDPct) { ied=Number(underlying.skillIEDPct); sourceIED=[`${rec.underlyingBattleCanonicalName}: IED +${ied}%`]; }
    }
    let ds=null;
    try {
      const ctx=formalBattleCalculationContext();
      const extras=[...(Array.isArray(ctx.extraIEDSourcesPct)?ctx.extraIEDSourcesPct:[])];
      if (rec.capAutoApply && Number.isFinite(Number(ied)) && Number(ied)>0) extras.push(Number(ied));
      if (!(rec.originCore && originLevelCell?.state!=='KNOWN')) ds=battleTraceSync('Battle row VM: skill effective-cap defense snapshot',()=>engine().defenseSnapshot({...ctx,extraIEDSourcesPct:extras}),{...traceDetail,maxDamageDependency:'DYNAMIC_WITH_MAX_DAMAGE'});
    } catch (_) {}
    const tags=[];
    if(rec.alternateCast&&rec.underlyingBattleCanonicalName) tags.push(`替代施放 → ${rec.underlyingBattleCanonicalName}`);
    if(rec.skillMagicDamagePct) tags.push(`技能魔傷 +${rec.skillMagicDamagePct}%`);
    if(rec.skillFinalDamagePct) tags.push(`技能 Final +${rec.skillFinalDamagePct}%`);
    if(rec.capAutoApply&&Number.isFinite(Number(ied))&&Number(ied)>0) tags.push(...sourceIED);
    if(rec.originCore&&originLevelCell?.state!=='KNOWN') tags.push(`起源目前等級：${originLevelCell?.state==='INVALID'?'資料無效':'尚未確認'}`);
    if(rec.originCore&&originBonus?.bossAttackPct) tags.push(`起源 Lv${originLevel}: BOSS +${Number(originBonus.bossAttackPct)}%`);
    if(rec.passiveMagicAttackPct) {
      if(rec.passiveMagicAttackScope==='PANEL_PASSIVE' || rec.passiveMagicAttackIncludedInPanel) tags.push(`角色面板被動：魔法攻擊力 +${rec.passiveMagicAttackPct}%（已包含在 UI）`);
      else tags.push(`來源被動：魔法攻擊力 +${rec.passiveMagicAttackPct}%`);
    }
    if(Array.isArray(rec.additionalEffects)) for(const e of rec.additionalEffects){
      if(e?.type==='ConditionalFinalDamageBuffPct'&&Number.isFinite(Number(e.value))) tags.push(`暫時增傷：${e.source||'條件效果'}發動期間 Final +${Number(e.value)}%`);
      else if(e?.type==='FinalDamagePct'&&Number.isFinite(Number(e.value))) tags.push(`${e.source||'追加效果'} Final +${Number(e.value)}%`);
    }
    if(rec.skillDamagePct) tags.push(`技能傷害 ${rec.skillDamagePct}%`);
    if(rec.hitCount) tags.push(`${rec.hitCount} 段/一次技能描述`);
    if(rec.retriggerCooldownSec) tags.push(`再次發動冷卻 ${rec.retriggerCooldownSec}s`);
    return {record:rec,iedPct:ied,originLevel,originLevelCell,originBonus,underlying,defense:ds,tags,currentLevelReady:!rec.originCore||originLevelCell?.state==='KNOWN'};
  }

  function formalBattleRowsForHexa(jobInternal) {
    const rows=[];
    for (const r of battleParsedRows) {
      // sourceId is the existing session-local row identity.  It is deliberately
      // separate from canonical identity: an unresolved but numerically valid row
      // must remain available to the Full-Burst numeric universe without inventing
      // a canonical skill name.
      const playerCapOverride=window.GMSMBattleContextPresentationV01?.getOverrides?.(r)||{};
      const manualSkillIEDPct=(typeof playerCapOverride.skillIEDPct==='number'&&Number.isFinite(playerCapOverride.skillIEDPct)&&playerCapOverride.skillIEDPct>=0&&playerCapOverride.skillIEDPct<=100)?Number(playerCapOverride.skillIEDPct):null;
      const fx=jobInternal==='Sia'?siaSkillEffectRecord(r.battleCanonicalName):null;
      // RC1 / Codex C6 closure: the public Battle family resolver and the Route
      // planner must share the same confirmed cap-effect evidence.  This is only
      // the explicitly registered trailing-Roman family rule; it is not fuzzy
      // matching and it is still job-scoped.  A player-confirmed value wins.
      const familyCapEffect=(!fx&&jobInternal==='Sia')?window.GMSMBattleCapPresentationV01?.confirmedFamilyEffect?.(r.battleCanonicalName,'Sia',window.GMSMSiaSkillEffectsV01):null;
      const familySkillIEDPct=(typeof familyCapEffect?.iedPct==='number'&&Number.isFinite(familyCapEffect.iedPct)&&familyCapEffect.iedPct>=0&&familyCapEffect.iedPct<=100)?Number(familyCapEffect.iedPct):null;
      const confirmedSkillIEDPct=manualSkillIEDPct!==null?manualSkillIEDPct:familySkillIEDPct;
      const capEffectProvenance=manualSkillIEDPct!==null?'PLAYER_CONFIRMED_BATTLE_SLOT':familySkillIEDPct!==null?'CONFIRMED_JOB_FAMILY_EFFECT':'AUTO_EXACT_OR_UNKNOWN';
      const base={job:r.job,sourceId:r.sourceId,battleCanonicalName:r.battleCanonicalName,damageShare:r.damageShare,min:r.min,max:r.max,avg:r.avg,hits:r.hits,uses:r.uses,sourceBattleCanonicalName:r.battleCanonicalName,manualSkillIEDPct,confirmedSkillIEDPct,capEffectProvenance};
      if (fx?.alternateCast && fx.underlyingBattleCanonicalName) rows.push({...base,battleCanonicalName:fx.underlyingBattleCanonicalName,activationPath:r.battleCanonicalName});
      else rows.push(base);
    }
    return rows;
  }

  function currentHexaLevelForCore(jobInternal,core,snapshot=null) {
    const repo=window.GMSMCurrentHexaStateV2;
    if(!repo) return {state:'UNKNOWN',value:null,reason:'C1_REPOSITORY_UNAVAILABLE'};
    if(!core?.coreKey) return repo.invalidCell('AMBIGUOUS_CORE_ID',{jobId:String(jobInternal||''),coreKey:null});
    return repo.getCell(snapshot||loadHexaLevels(),String(jobInternal||''),String(core.coreKey));
  }

  function currentHexaLevelsForJob(jobInternal,snapshot=null) {
    const repo=window.GMSMCurrentHexaStateV2,eng=hexaEngine();
    const defs=eng?.allCoreDefinitions?eng.allCoreDefinitions(jobInternal):(eng?.linkedCoreDefinitions?eng.linkedCoreDefinitions(jobInternal):[]);
    if(!repo) return {jobId:String(jobInternal||''),snapshotRevision:0,cellsByCoreKey:{},knownKeys:[],unknownKeys:(defs||[]).map(x=>x.coreKey),invalidKeys:[],complete:false};
    return repo.jobView(snapshot||loadHexaLevels(),String(jobInternal||''),defs||[]);
  }

  function currentHexaNumericVectorForJob(jobInternal,snapshot=null) {
    const repo=window.GMSMCurrentHexaStateV2,view=currentHexaLevelsForJob(jobInternal,snapshot);
    return repo?.validatedVector?repo.validatedVector(view):{ready:false,levels:{},reasons:[{reason:'C1_REPOSITORY_UNAVAILABLE'}]};
  }

  // C3-R6: Battle HEXA Context Snapshot.  Current HEXA state remains owned by
  // C1, but every Battle Session freezes the exact C1 snapshot that was active
  // when the Battle was recognized/created.  Later HEXA upgrades must not
  // silently reinterpret historical Battle damage.
  function battleHexaLevelSignature(jobInternal,snapshot) {
    const view=currentHexaLevelsForJob(jobInternal,snapshot);
    return JSON.stringify(Object.entries(view?.cellsByCoreKey||{}).sort(([a],[b])=>a.localeCompare(b)).map(([coreKey,cell])=>[coreKey,String(cell?.state||'UNKNOWN'),cell?.state==='KNOWN'?Number(cell.value):null]));
  }

  // RC2-R3: player-facing comparison for two immutable Battle HEXA snapshots.
  // This is presentation evidence only; it never mutates Current or Battle state.
  function battleHexaSnapshotDiff(jobInternal,leftSnapshot,rightSnapshot) {
    const eng=hexaEngine();
    const defs=eng?.allCoreDefinitions?eng.allCoreDefinitions(jobInternal):(eng?.linkedCoreDefinitions?eng.linkedCoreDefinitions(jobInternal):[]);
    const left=currentHexaLevelsForJob(jobInternal,leftSnapshot);
    const right=currentHexaLevelsForJob(jobInternal,rightSnapshot);
    return (defs||[]).map(core=>{
      const a=left?.cellsByCoreKey?.[core.coreKey]||null;
      const b=right?.cellsByCoreKey?.[core.coreKey]||null;
      const aKnown=a?.state==='KNOWN'&&Number.isFinite(Number(a.value));
      const bKnown=b?.state==='KNOWN'&&Number.isFinite(Number(b.value));
      const same=String(a?.state||'UNKNOWN')===String(b?.state||'UNKNOWN') && (!aKnown || !bKnown || Number(a.value)===Number(b.value));
      return {coreKey:String(core.coreKey||''),label:String(core.label||core.coreKey||''),leftState:String(a?.state||'UNKNOWN'),rightState:String(b?.state||'UNKNOWN'),leftValue:aKnown?Number(a.value):null,rightValue:bKnown?Number(b.value):null,same};
    }).filter(row=>!row.same);
  }

  function battleHexaDiffText(rows,leftLabel='無增傷基準',rightLabel='完整爆發') {
    if(!Array.isArray(rows)||!rows.length) return '';
    const show=(state,value)=>state==='KNOWN'&&Number.isFinite(Number(value))?`Lv${Number(value)}`:'未知';
    return rows.map(row=>`${row.label}：${leftLabel} ${show(row.leftState,row.leftValue)} → ${rightLabel} ${show(row.rightState,row.rightValue)}`).join('；');
  }

  function captureBattleHexaContextSnapshot(jobInternal='') {
    const repo=window.GMSMCurrentHexaStateV2;
    const job=String(jobInternal||currentBattleFormalJob()?.internal||'');
    const snapshot=loadHexaLevels();
    const serialized=repo?.serialize?repo.serialize(snapshot):JSON.parse(JSON.stringify(snapshot||{}));
    const view=job?currentHexaLevelsForJob(job,snapshot):null;
    return {
      schemaVersion:1,
      capturedAt:new Date().toISOString(),
      jobInternal:job,
      characterId:serialized?.characterId??null,
      snapshotRevision:Number(serialized?.snapshotRevision)||0,
      state:serialized,
      levelSignature:job?battleHexaLevelSignature(job,snapshot):'',
      complete:Boolean(view?.complete),
      knownCount:Number(view?.knownKeys?.length||0),
      unknownCount:Number(view?.unknownKeys?.length||0),
      invalidCount:Number(view?.invalidKeys?.length||0)
    };
  }

  function createBattlePairFrozenContext() {
    const job=currentBattleFormalJob();
    const currentHexaCandidateSnapshot=captureBattleHexaContextSnapshot(job?.internal||'');
    return {
      version:2,transactionId:`battle_pair_${Date.now()}_${Math.random().toString(36).slice(2)}`,capturedAt:new Date().toISOString(),
      jobInternal:String(job?.internal||''),jobDisplay:String(job?.display||''),attackType:String(job?.attackType||'UNKNOWN'),
      panelStats:cloneTrace(currentValues()),targetDefensePct:targetDefensePctValue(),targetType:formalTargetTypeFromScenario(),
      targetIdentity:String(els.targetDefense?.dataset?.bossName||''),hexaContextSnapshot:null,currentHexaCandidateSnapshot:cloneTrace(currentHexaCandidateSnapshot)
    };
  }

  function applyBattlePairFrozenContext(session=battleSessionInfo) {
    const frozen=battlePairFrozenContext;
    if(!session || !frozen) return false;
    session.panelStatsAtRecognition=cloneTrace(frozen.panelStats||{});
    session.targetDefensePctAtRecognition=frozen.targetDefensePct;
    session.targetTypeAtRecognition=frozen.targetType;
    session.targetIdentityAtRecognition=frozen.targetIdentity;
    session.attackTypeAtRecognition=frozen.attackType;
    session.hexaContextSnapshot=emptyBattleHexaContext(frozen.jobInternal||session?.job||'');
    session.pairTransactionId=frozen.transactionId;
    session.pairCapturedAt=frozen.capturedAt;
    session.hexaRole=battlePairBaselineHeadless?'NO_BURST_BASELINE':'FULL_BURST';
    r5CaptureLiveBattleSession(session);
    return true;
  }

  function stampBattleRecognitionContext(session=battleSessionInfo) {
    if(!session) return null;
    if(battlePairWorkflowRunning && battlePairFrozenContext){ applyBattlePairFrozenContext(session); return session; }
    session.panelStatsAtRecognition={...currentValues()};
    session.targetDefensePctAtRecognition=targetDefensePctValue();
    session.targetTypeAtRecognition=formalTargetTypeFromScenario();
    session.targetIdentityAtRecognition=String(els.targetDefense?.dataset?.bossName||'');
    session.attackTypeAtRecognition=String(currentBattleFormalJob()?.attackType||'UNKNOWN');
    stampBattleHexaContext(session,{force:true});
    r5CaptureLiveBattleSession(session);
    return session;
  }

  function battlePairFrozenIntegrity() {
    const frozen=battlePairFrozenContext,baseline=battleNoBurstBaseline,active=battleSessionInfo;
    if(!frozen) return {ok:true,reason:'NOT_DUAL_TRANSACTION'};
    if(!baseline || !active) return {ok:false,reason:'PAIR_SIDE_MISSING'};
    if(String(baseline.pairTransactionId||'')!==String(frozen.transactionId||'') || String(active.pairTransactionId||'')!==String(frozen.transactionId||'')) return {ok:false,reason:'PAIR_TRANSACTION_ID_MISMATCH'};
    const job=String(frozen.jobInternal||baseline.jobInternal||currentBattleFormalJob()?.internal||'');
    const baseState=baseline?.hexaContextSnapshot?.state?battleHexaSnapshotState(baseline.hexaContextSnapshot):null;
    const activeState=active?.hexaContextSnapshot?.state?battleHexaSnapshotState(active.hexaContextSnapshot):null;
    if(!baseState || !activeState) return {ok:false,reason:'PAIR_HEXA_SNAPSHOT_MISSING'};
    if(battleHexaLevelSignature(job,baseState)!==battleHexaLevelSignature(job,activeState)) return {ok:false,reason:'PAIR_HEXA_SIGNATURE_MISMATCH'};
    const baseDefense=Number(baseline.targetDefensePct),activeDefense=Number(active.targetDefensePctAtRecognition);
    if(!(Number.isFinite(baseDefense)&&Number.isFinite(activeDefense)&&Math.abs(baseDefense-activeDefense)<=1e-9)) return {ok:false,reason:'PAIR_TARGET_DEFENSE_MISMATCH'};
    const panelKeys=CHARACTER_FIELD_KEYS||[];
    const panelSig=values=>JSON.stringify(Object.fromEntries(panelKeys.map(key=>[key,values?.[key]===null||values?.[key]===undefined?null:(Number.isFinite(Number(values[key]))?Number(values[key]):null)])));
    if(panelSig(baseline.panelStats)!==panelSig(active.panelStatsAtRecognition)) return {ok:false,reason:'PAIR_PANEL_CONTEXT_MISMATCH'};
    return {ok:true,reason:'PAIR_CONTEXT_IDENTICAL'};
  }

  function battleHexaSnapshotState(context=battleSessionInfo?.hexaContextSnapshot) {
    const repo=window.GMSMCurrentHexaStateV2;
    if(context?.state && typeof context.state==='object') return repo?.fromPersistence?repo.fromPersistence(context.state,{characterId:context.characterId??context.state.characterId??null}):context.state;
    return null;
  }

  function emptyBattleHexaSnapshot() {
    const repo=window.GMSMCurrentHexaStateV2;
    const characterId=window.GMSMPlayerStorageV01?.getActiveSlot?.()||null;
    return repo?.fromPersistence?repo.fromPersistence({schemaVersion:2,characterId,snapshotRevision:0,sourceStatus:'READY',entries:{},migration:{reason:'BATTLE_HEXA_SNAPSHOT_MISSING'}},{characterId}):{schemaVersion:2,characterId,snapshotRevision:0,sourceStatus:'READY',entries:{}};
  }

  function battleHexaSnapshotForCalculation() {
    // No active Battle yet: previews may use current C1 state.  Once rows exist,
    // formal Battle math must use the frozen session snapshot.  Legacy sessions
    // without a snapshot become UNKNOWN rather than borrowing today's levels.
    if(battleSessionInfo && battleParsedRows.length) return battleHexaSnapshotState()||emptyBattleHexaSnapshot();
    return loadHexaLevels();
  }

  function emptyBattleHexaContext(jobInternal='') {
    const repo=window.GMSMCurrentHexaStateV2;
    const characterId=window.GMSMPlayerStorageV01?.getActiveSlot?.()||null;
    const state=repo?.serialize?.(emptyBattleHexaSnapshot())||emptyBattleHexaSnapshot();
    return {schemaVersion:1,capturedAt:new Date().toISOString(),jobInternal:String(jobInternal||''),characterId,snapshotRevision:0,state,levelSignature:'',complete:false,knownCount:0,unknownCount:r5CoreKeys(jobInternal).length,invalidCount:0,r5HistoricalMetadata:false,r5Provenance:'UNKNOWN'};
  }

  function stampBattleHexaContext(session=battleSessionInfo,{force=false}={}) {
    if(!session) return null;
    // R5: analysing a Battle does not prove Battle-time HEXA. Keep the formal
    // historical context UNKNOWN until an explicit user confirmation/annotation.
    if(!force && session.hexaContextSnapshot?.r5HistoricalMetadata===true) return session.hexaContextSnapshot;
    session.hexaContextSnapshot=emptyBattleHexaContext(session?.job||currentBattleFormalJob()?.internal||'');
    return session.hexaContextSnapshot;
  }

  function initialPairedBattleHexaBackfillPlan(jobInternal='',currentSnapshot=loadHexaLevels()) {
    const helper=window.GMSMBattleHexaMetadataBackfillV01,eng=hexaEngine();
    const job=String(jobInternal||currentBattleFormalJob()?.internal||'');
    const defs=job?(eng?.allCoreDefinitions?eng.allCoreDefinitions(job):(eng?.linkedCoreDefinitions?eng.linkedCoreDefinitions(job):[])):[];
    if(!helper?.assessPair || !job || !defs.length || !battleSessionInfo || !battleNoBurstBaseline || !battleParsedRows.length){
      return {eligible:false,reason:'PAIR_NOT_AVAILABLE',pairTransactionId:'',baseline:null,active:null};
    }
    return helper.assessPair({
      baselineContext:battleNoBurstBaseline.hexaContextSnapshot||null,
      activeContext:battleSessionInfo.hexaContextSnapshot||null,
      currentState:currentSnapshot,jobId:job,coreKeys:defs.map(x=>String(x.coreKey||'')).filter(Boolean),
      baselinePairTransactionId:battleNoBurstBaseline.pairTransactionId||'',activePairTransactionId:battleSessionInfo.pairTransactionId||''
    });
  }

  function applyInitialPairedBattleHexaBackfill(jobInternal='',currentSnapshot=loadHexaLevels(),{trigger='CURRENT_HEXA_COMPLETED'}={}) {
    return {applied:false,eligible:false,reason:'R5_EXPLICIT_CONFIRMATION_REQUIRED',trigger};
  }

  function battleHexaContextStatus() {
    const jobInfo=currentBattleFormalJob();
    const eng=hexaEngine();
    const defs=jobInfo.internal?(eng?.allCoreDefinitions?eng.allCoreDefinitions(jobInfo.internal):(eng?.linkedCoreDefinitions?eng.linkedCoreDefinitions(jobInfo.internal):[])):[];
    const currentSnapshot=loadHexaLevels();
    const currentView=jobInfo.internal?currentHexaLevelsForJob(jobInfo.internal,currentSnapshot):null;
    const battleContext=battleSessionInfo?.hexaContextSnapshot||null;
    const battleSnapshot=battleHexaSnapshotState(battleContext);
    const battleView=jobInfo.internal&&battleSnapshot?currentHexaLevelsForJob(jobInfo.internal,battleSnapshot):null;
    const currentSignature=jobInfo.internal?battleHexaLevelSignature(jobInfo.internal,currentSnapshot):'';
    const battleSignature=jobInfo.internal&&battleSnapshot?battleHexaLevelSignature(jobInfo.internal,battleSnapshot):'';
    const baselineContext=battleNoBurstBaseline?.hexaContextSnapshot||null;
    const baselineSnapshot=baselineContext?.state?battleHexaSnapshotState(baselineContext):null;
    const baselineView=jobInfo.internal&&baselineSnapshot?currentHexaLevelsForJob(jobInfo.internal,baselineSnapshot):null;
    const samePairTransaction=Boolean(battleSessionInfo?.pairTransactionId && battleNoBurstBaseline?.pairTransactionId && String(battleSessionInfo.pairTransactionId)===String(battleNoBurstBaseline.pairTransactionId));
    const rows=(defs||[]).map(core=>({
      coreKey:String(core.coreKey||''),label:String(core.label||core.coreKey||''),hexaType:String(core.hexaType||''),
      currentCell:currentView?.cellsByCoreKey?.[core.coreKey]||null,battleCell:battleView?.cellsByCoreKey?.[core.coreKey]||null
    }));
    return {
      jobInternal:jobInfo.internal||'',jobDisplay:jobInfo.display||'',rows,
      currentComplete:Boolean(currentView?.complete),currentKnown:Number(currentView?.knownKeys?.length||0),currentMissing:Number((currentView?.unknownKeys?.length||0)+(currentView?.invalidKeys?.length||0)),
      battleCaptured:Boolean(battleContext?.state),battleCapturedAt:battleContext?.capturedAt||null,battleComplete:Boolean(battleView?.complete),
      battleMissing:Number((battleView?.unknownKeys?.length||0)+(battleView?.invalidKeys?.length||0)),
      baselineCaptured:Boolean(baselineContext?.state),baselineComplete:Boolean(baselineView?.complete),
      samePairTransaction,pairedMetadataIncomplete:Boolean(samePairTransaction && ((!battleView?.complete)||(baselineView&&!baselineView.complete))),
      differs:Boolean(battleContext?.state && currentSignature!==battleSignature),currentSignature,battleSignature,
      currentSnapshotRevision:Number(currentView?.snapshotRevision)||0,battleSnapshotRevision:Number(battleView?.snapshotRevision)||0,
      metadataBackfillKind:String(battleContext?.metadataBackfill?.kind||'')
    };
  }

  async function saveBattleHexaLevel(coreKey,rawValue) {
    const job=currentBattleFormalJob()?.internal||'';
    if(!job) return {status:'PERSIST_FAILED',committed:false,reason:'JOB_UNRESOLVED'};
    // This edits the shared C1 current state only. Existing Battle snapshots stay
    // immutable until the explicit "apply current to this Battle" action below.
    return await saveHexaLevel(job,coreKey,rawValue);
  }

  function applyCurrentHexaToBattleSession() {
    return {ok:false,reason:'R5_HISTORY_IMMUTABLE',message:'R5 不允許把目前六轉直接覆寫到歷史戰鬥；請使用明確的 Battle-time 六轉確認。'};
  }

  function battleResearchDescriptor(row) {
    const job=String(row?.job||currentBattleFormalJob()?.internal||'');
    const name=String(row?.battleCanonicalName||battleRowDisplayName(row,row?.sessionRank?row.sessionRank-1:0)||'').trim();
    if(job!=='Sia') return {known:[],missing:['SkillDamage%','技能專屬物/魔傷、Final、IED'],notes:['HEXA：若受六轉強化，後續補等級成長表']};
    const eng=hexaEngine();
    const fx=battleSkillEffectSnapshot(row);
    const known=[],missing=[],notes=[];
    const defs=eng?.allCoreDefinitions?eng.allCoreDefinitions(job):[];
    const norm=eng?.normalizeName?eng.normalizeName(name):name;
    const cores=defs.filter(c=>(c.battleCanonicalNames||[]).some(n=>(eng?.normalizeName?eng.normalizeName(n):n)===norm));

    if(fx?.record?.alternateCast&&fx.record.underlyingBattleCanonicalName){
      known.push(`替代施放 → ${fx.record.underlyingBattleCanonicalName}（不建立獨立 SkillDamage）`);
      if(Number.isFinite(Number(fx.record.passiveMagicAttackPct))) {
        if(fx.record.passiveMagicAttackScope==='PANEL_PASSIVE' || fx.record.passiveMagicAttackIncludedInPanel) known.push(`角色面板被動：魔法攻擊力 +${Number(fx.record.passiveMagicAttackPct)}%（已包含在 UI／本次 Battle 基準）`);
        else known.push(`來源被動：魔法攻擊力 +${Number(fx.record.passiveMagicAttackPct)}%`);
      }
      notes.push('Battle row 保留獨立；HEXA family 聚合到指定星座。面板被動目前值不重複加算。');
      return {known,missing,notes};
    }

    let hasDirectDamage=false;
    for(const core of cores){
      const levelCell=currentHexaLevelForCore(job,core,battleHexaSnapshotForCalculation());
      const linked=(core.components||[]).filter(c=>(c.battleCanonicalNames||[]).some(n=>(eng?.normalizeName?eng.normalizeName(n):n)===norm));
      if(levelCell?.state!=='KNOWN'){
        missing.push(`${eng.hexaTypeLabel(core.hexaType)} 目前等級${levelCell?.state==='INVALID'?'資料無效':'尚未確認'}`);
        continue;
      }
      const lv=Number(levelCell.value);
      const exec=linked.filter(c=>c.componentKind==='ExecutionBranch');
      if(exec.length){
        hasDirectDamage=true;
        const vals=exec.map(c=>{
          const dmg=Number((c.values||[])[lv-1]),hits=Number((c.hitCounts||[])[lv-1]);
          const branch=String(c.branch||'').replace('FirstAttack','第一段').replace('SecondAttack','最後一擊').replace('primary','主要').replace('enhanced','強化').replace('initial','初始').replace('summon','召喚');
          return `${branch||'execution'} ${Number.isFinite(dmg)?dmg+'%':'?'}${Number.isFinite(hits)?` × ${hits} 段`:''}`;
        });
        known.push(`${eng.hexaTypeLabel(core.hexaType)} Lv${lv} 直接倍率：${vals.join(' / ')}`);
        const ev=eng.evaluateFamily?eng.evaluateFamily(core.components,name,lv,Number(row?.sessionSharePct||row?.damageShare||0)):null;
        if(ev?.branchEstimate){
          const bs=ev.branchEstimate;
          const weights=(bs.branches||[]).map(b=>`${String(b.branch||'branch').replace('FirstAttack','第一段').replace('SecondAttack','最後一擊')} ${Number(b.currentWeightPct).toFixed(2)}%`).join(' / ');
          notes.push(`branch 粗估（段數×倍率、每段各執行一次）：${weights}；技能 Lv${lv}→${lv+1} Raw ≈ +${Number(bs.estimatedRelativeGainPct).toFixed(4)}%，全場 ≈ +${Number(bs.estimatedTotalDamageGainPct).toFixed(6)}%。`);
          notes.push('此值只作估算；精確 composition 尚未證實，不納正式未卡頂排名。');
        }
      }
      const finals=linked.filter(c=>c.componentKind==='FinalDamage');
      if(finals.length){
        const vals=finals.map(c=>Number((c.values||[])[lv-1])).filter(Number.isFinite);
        if(vals.length) known.push(`${eng.hexaTypeLabel(core.hexaType)} Lv${lv} 成長表已知：Final ${[...new Set(vals)].join('/')}%`);
      }
      const buffs=linked.filter(c=>c.componentKind==='BuffDuration');
      if(buffs.length) known.push(`${eng.hexaTypeLabel(core.hexaType)} BuffDuration progression 已存在`);
    }
    if(fx?.record?.skillDamagePct){known.push(`遊戲 UI SkillDamage ${Number(fx.record.skillDamagePct)}%`);hasDirectDamage=true;}
    if(fx?.record?.hitCount) known.push(`遊戲 UI hit count ${Number(fx.record.hitCount)}`);
    if(fx?.record?.skillMagicDamagePct) known.push(`技能專屬魔傷 +${Number(fx.record.skillMagicDamagePct)}%`);
    if(fx?.record?.skillFinalDamagePct) known.push(`技能 Final +${Number(fx.record.skillFinalDamagePct)}%`);
    if(fx?.iedPct) known.push(`技能／核心 IED +${Number(fx.iedPct)}%`);
    if(fx?.record?.originCore&&fx.originBonus){
      known.push(`Origin Lv${fx.originLevel}：IED +${Number(fx.originBonus.iedPct||0)}% / BOSS +${Number(fx.originBonus.bossAttackPct||0)}%`);
      missing.push('精確 FirstAttack／最後一擊實際 composition（目前僅提供 段數×倍率粗估）');
    } else if(fx?.record?.originCore&&fx?.originLevelCell?.state!=='KNOWN') {
      missing.push(`Origin 目前等級${fx?.originLevelCell?.state==='INVALID'?'資料無效':'尚未確認'}；不以 Lv1 代替`);
    }
    if(Array.isArray(fx?.record?.additionalEffects)) for(const e of fx.record.additionalEffects){
      if(e?.type==='SkillDamageBonusPct') known.push(`${e.source||'被動'} SkillDamage +${Number(e.value)}%（已保存、不自動重複套用）`);
      else if(e?.type==='ConditionalFinalDamageBuffPct') known.push(`${e.source||'條件式增傷'}：僅發動期間 Final +${Number(e.value)}%（暫時 Buff；本次 Battle 基準已包含實際觸發）`);
      else if(e?.type==='FinalDamagePct') known.push(`${e.source||'效果'} Final +${Number(e.value)}%`);
      else if(e?.type==='StarlightSkillDamageBonusPct') known.push(`星光 SkillDamage +${Number(e.value)}%`);
      else if(e?.type==='StarlightAdditionalDamageBonusPct') known.push(`星光追加傷害 +${Number(e.value)}%`);
    }

    if(name==='繁星XI - 月狠座') notes.push('鳴叫聲形象 Final +10% 是鳴叫期間的暫時 Buff；目前固定 Battle 基準下不需要先重建精確 uptime，只有做完整時間軸模擬時才需要。');
    else if(name==='繁星 I - 兔子座VI') missing.push('繁星強化 II +105% 與 VI 直接 285% 的包含關係，避免 double count');
    else if(name==='星光強化 III') missing.push('星光／追加星光／串聯傷害 attribution，以及「強化星光」V Core target 關係');
    else if(!hasDirectDamage) missing.push('基礎 SkillDamage／execution 直接數值');

    if(fx?.tags?.length) notes.push(`已確認效果：${fx.tags.join('、')}`);
    if(!missing.length) notes.push('目前主要 SkillData 已具備；若為 PARTIAL CAP，精確實戰壓縮仍需更細粒度 hit distribution。');
    return {known:[...new Set(known)],missing:[...new Set(missing)],notes:[...new Set(notes)]};
  }

  const BATTLE_JOB_SCOPE = window.GMSMBattleJobScope || {active:[],validation:[],deferred:[],removed:[]};
  const ACTIVE_BATTLE_JOBS = Object.freeze([...(BATTLE_JOB_SCOPE.active||[])]);
  const VALIDATION_BATTLE_JOBS = Object.freeze([...(BATTLE_JOB_SCOPE.validation||[])]);
  const CANONICAL_BATTLE_JOBS = Object.freeze([...ACTIVE_BATTLE_JOBS,...VALIDATION_BATTLE_JOBS].map(x=>Object.freeze({
    name:String(x.name||''),jobIDs:Object.freeze([...(x.jobIDs||[])].map(String)),
    scopeState:VALIDATION_BATTLE_JOBS.some(v=>String(v.name||'')===String(x.name||''))?'validation':'active',
    selectable:x.selectable!==false,releaseState:String(x.releaseState||'RELEASED')
  })));
  const SELECTABLE_BATTLE_JOBS = Object.freeze(CANONICAL_BATTLE_JOBS.filter(x=>x.selectable!==false));
  const JOB_SELECTION_STORAGE_KEY = 'gmsm-selected-job-v1';
  const DEFERRED_BATTLE_JOBS = Object.freeze([...(BATTLE_JOB_SCOPE.deferred||[])]);
  const REMOVED_BATTLE_JOBS = Object.freeze([...(BATTLE_JOB_SCOPE.removed||[])]);
  const BATTLE_SKILL_DICTIONARY = window.GMSMBattleSkillDictionary || null;
  const MSM_CONFIRMED_SKILL_DICTIONARY = window.GMSMConfirmedBattleSkillNames || {entries:[]};
  function installMSMConfirmedSkillNames() {
    if (!BATTLE_SKILL_DICTIONARY?.skills || !Array.isArray(MSM_CONFIRMED_SKILL_DICTIONARY?.entries)) return 0;
    let installed=0,overlaid=0,appended=0;
    for (const e of MSM_CONFIRMED_SKILL_DICTIONARY.entries) {
      // M 實機名稱檔可保留暫緩研究資料；runtime 只安裝目前 ACTIVE／VALIDATION 的職業。
      // 若原始 PC Dictionary 已有同一 skillID，直接在該 record 上疊 M 正式顯示名稱，避免每筆都追加一個重複候選。
      if (!dictionaryCanonicalDefinitionByName(String(e?.jobName||'').trim())) continue;
      const battleName=String(e?.battleName||'').trim();
      if (!battleName) continue;
      const entrySkillID=String(e.skillID||'').trim();
      const existing=entrySkillID ? BATTLE_SKILL_DICTIONARY.skills.find(s=>String(s?.skillID||'')===entrySkillID) : null;
      const priorName=String(existing?.skillName||'').trim();
      const canonicalName=String(e.canonicalSkillName||priorName||battleName).trim();
      const aliases=[...new Set([battleName,priorName,...(existing?.aliases||[]),...(e.aliases||[]),canonicalName].map(x=>String(x||'').trim()).filter(Boolean))];
      const record=existing||{};
      Object.assign(record,{
        tier:'PRIMARY', score:Math.max(130,Number(record.score||0)),
        jobID:String(e.jobID||record.jobID||e.ownerJobID||'MSM'), jobName:String(e.jobName||record.jobName||''),
        ownerJobID:String(e.ownerJobID||record.ownerJobID||e.jobID||''), ownerJobName:String(e.ownerJobName||e.jobName||record.ownerJobName||''),
        skillID:String(e.skillID||record.skillID||`msm:${installed+1}`), skillName:battleName, reqSkill:String(e.reqSkill||record.reqSkill||''), global:false,
        reason:'MapleStory M 戰鬥分析實機已觀測名稱',
        msmConfirmed:true, verification:String(e.verification||'observed_in_battle'), evidenceCount:Number(e.evidenceCount||1), catalogCompleteness:String(e.catalogCompleteness||'unknown'), observedSubset:e.observedSubset!==false, battleName, canonicalSkillName:canonicalName,
        familyName:String(e.familyName||record.familyName||'').trim(), variant:String(e.variant||record.variant||''),
        aliases,
        verifiedSource:String(e.source||'MapleStory M 遊戲內畫面'), verifiedAt:String(e.verifiedAt||MSM_CONFIRMED_SKILL_DICTIONARY.updatedAt||'')
      });
      if (existing) overlaid++; else { BATTLE_SKILL_DICTIONARY.skills.push(record); appended++; }
      installed++;
    }
    BATTLE_SKILL_DICTIONARY.stats=BATTLE_SKILL_DICTIONARY.stats||{};
    BATTLE_SKILL_DICTIONARY.stats.msmConfirmed=installed;
    BATTLE_SKILL_DICTIONARY.stats.msmConfirmedOverlaid=overlaid;
    BATTLE_SKILL_DICTIONARY.stats.msmConfirmedAppended=appended;
    BATTLE_SKILL_DICTIONARY.msmConfirmedVersion=MSM_CONFIRMED_SKILL_DICTIONARY.version||'1';
    return installed;
  }
  const MSM_CONFIRMED_SKILL_COUNT = installMSMConfirmedSkillNames();
  const BATTLE_DICTIONARY_CUSTOM_KEY = 'gmsm-battle-custom-skill-names-v1';
  let battleDictionaryLastScope = null;
  let battleDictionaryInferredProfile = null;
  let battleDictionaryInferredSharedNamespace = null;
  let activeOCRMode = 'ability';
  let settingCalibrationValue = false;

  function showError(msg) {
    els.errorBox.textContent = msg;
    els.errorBox.classList.remove('hidden');
  }
  function hideError() { els.errorBox.classList.add('hidden'); }
  function setProgress(status, p=0) {
    els.progressWrap.classList.remove('hidden');
    const pct = Math.max(0, Math.min(100, Math.round(p * 100)));
    els.progressText.textContent = status;
    els.progressPct.textContent = `${pct}%`;
    els.progressBar.style.width = `${pct}%`;
  }

  function setBattleStatus(message, state='neutral') {
    if (!els.battleStatus) return;
    els.battleStatus.className = `battle-status ${state}`;
    const latest=battlePerformanceTrace?.progress?.[battlePerformanceTrace.progress.length-1];
    const prefix=state==='working' && latest && !/^\d+%\s·/.test(String(message))
      ? `${Math.round(Number(latest.progress||0)*100)}% · ${latest.stage} · `
      : '';
    els.battleStatus.textContent = `${prefix}${message}`;
  }

  function beginBattlePerformanceTrace(imageCount=0) {
    battlePerformanceTrace={
      startedAt:performance.now(), endedAt:null, totalElapsedMs:null,
      imageCount, phases:[], operations:[], progress:[], images:[],
      battleRowRender:[],
      counters:{createWorker:0,ensureWorkerCalls:0,ensureBattleNumericWorkerCalls:0,ensureNameWorkerCalls:0,
        tesseractRecognize:{general:0,numeric:0,name:0}, paddleInference:0,
        adaptiveRoiAttempts:0, preprocessingVariants:0, adaptiveRoiAttemptsByRow:{}, preprocessingVariantsByRow:{},
        dedicatedNameFullSkips:0,dedicatedNamePsm13Skips:0,dedicatedNameFastPathRows:0},
      decodeTimings:battleDecodeTimings.map(x=>({...x})), currentContext:null
    };
    return battlePerformanceTrace;
  }

  function battleTraceContext(detail={}) {
    return {...(battlePerformanceTrace?.currentContext||{}),...detail};
  }

  function battleTraceRecord(name,startedAt,detail={}) {
    const elapsedMs=Math.max(0,performance.now()-startedAt);
    let record=null;
    if (battlePerformanceTrace) {
      record={name,elapsedMs,...battleTraceContext(detail)};
      battlePerformanceTrace.operations.push(record);
    }
    if (interactivePerformanceTrace?.active) interactiveTraceRecord(name,elapsedMs,detail);
    return record;
  }

  function interactiveTraceRecord(name,elapsedMs,detail={}) {
    if (!interactivePerformanceTrace) return null;
    const record={name,elapsedMs:Math.max(0,Number(elapsedMs)||0),...detail};
    interactivePerformanceTrace.operations.push(record);
    if (/canonical projection/i.test(name)) interactivePerformanceTrace.counters.canonicalProjectionCalls++;
    if (/dictionary resolver|resolveBattleRowsWithDictionary/i.test(name)) interactivePerformanceTrace.counters.dictionaryResolverCalls++;
    return record;
  }

  function interactiveTraceSync(name,work,detail={}) {
    if (!interactivePerformanceTrace?.active) return work();
    const startedAt=performance.now();
    try { return work(); }
    finally { interactiveTraceRecord(name,performance.now()-startedAt,detail); }
  }

  function beginInteractivePerformanceTrace(event) {
    const target=event?.target||null;
    interactivePerformanceTrace={
      kind:'maxDamage interactive recalculation', active:true, startedAt:performance.now(), endedAt:null, totalElapsedMs:null,
      inputValue:String(target?.value??''), field:String(target?.dataset?.field||''),
      operations:[], phases:[], slowestOperations:[],
      eventCounts:{input:Number(event?.inputCount||1),change:0,genericInputHandler:1,genericChangeHandler:0,commitReason:String(event?.commitReason||'immediate')},
      counters:{ocrRecognizeCalls:0,paddleInferenceCalls:0,renderBattleRows:0,renderHexaEfficiencyPanel:0,dictionaryResolverCalls:0,canonicalProjectionCalls:0,sharedBattleRenderContextBuilds:0,dictionaryScopeBuilds:0,sharedNamespaceInferenceCalls:0},
      expectedPhaseStatus:{}, eventTrail:[{type:'input',atMs:0}]
    };
    return interactivePerformanceTrace;
  }

  function finalizeInteractivePerformanceTrace() {
    const trace=interactivePerformanceTrace;
    if (!trace) return null;
    trace.active=false;
    trace.endedAt=performance.now();
    trace.totalElapsedMs=trace.endedAt-trace.startedAt;
    const byName={};
    for (const op of trace.operations) {
      const stat=byName[op.name]||(byName[op.name]={totalElapsedMs:0,callCount:0,maxSingleCallMs:0});
      const elapsedMs=Number(op.elapsedMs||0);
      stat.totalElapsedMs+=elapsedMs; stat.callCount++; stat.maxSingleCallMs=Math.max(stat.maxSingleCallMs,elapsedMs);
    }
    trace.phases=Object.entries(byName).map(([name,stat])=>({name,...stat})).sort((a,b)=>b.totalElapsedMs-a.totalElapsedMs);
    trace.slowestOperations=[...trace.operations].sort((a,b)=>b.elapsedMs-a.elapsedMs).slice(0,20);
    trace.viewModelPreparation=summarizeBattleRowViewModelOperations(trace.operations);
    const phaseGroups={
      'effective max-damage calculation':['effective max-damage calculation'],
      'Battle cap-state recalculation':['Battle cap-state recalculation'],
      'Battle row data/model rebuild':['Battle row data/model rebuild'],
      'Battle row/list DOM render':['Battle row/list DOM render'],
      'baseline/burst pairing refresh':['baseline/burst pairing refresh'],
      'baseline/burst cap/evidence calculation':['baseline/burst cap/evidence calculation'],
      'full-burst contribution universe':['full-burst contribution universe'],
      'HEXA effect calculation':['HEXA effect calculation'],
      'BIG route planning':['BIG route planning'],
      'SMALL route planning':['SMALL route planning'],
      'HEXA opportunity analysis':['HEXA opportunity analysis'],
      'monotonic progression':['monotonic progression'],
      'dominance/backtrack':['route dominance/backtrack'],
      'HEXA route/card render':['HEXA core card/DOM generation','route card/DOM generation','HEXA calculation-trace DOM generation','HEXA panel DOM commit']
    };
    for (const [label,parts] of Object.entries(phaseGroups)) {
      const matched=Object.entries(byName).filter(([name])=>parts.some(part=>name.includes(part))).map(([,stat])=>stat);
      const stat=matched.length?matched.reduce((sum,item)=>({totalElapsedMs:sum.totalElapsedMs+item.totalElapsedMs,callCount:sum.callCount+item.callCount,maxSingleCallMs:Math.max(sum.maxSingleCallMs,item.maxSingleCallMs)}),{totalElapsedMs:0,callCount:0,maxSingleCallMs:0}):null;
      trace.expectedPhaseStatus[label]=stat?{status:'EXECUTED',...stat}:{status:'NOT_INVOKED',callCount:0,totalElapsedMs:0,maxSingleCallMs:0};
    }
    console.info('[GMSM interactive performance trace]',trace);
    return trace;
  }

  function runMaxDamageInteractiveTrace(event,work) {
    beginInteractivePerformanceTrace(event);
    try { return interactiveTraceSync('stat input handling',work,{field:'maxDamage'}); }
    finally { finalizeInteractivePerformanceTrace(); }
  }

  function runMaxDamageRefresh(event) {
    const refresh=()=>{
      updateSimulationContextUi();
      updateHexaSimulationContextUi();
      interactiveTraceSync('recognition summary render',()=>updateRecognitionSummary());
      interactiveTraceSync('calculation context render',()=>updateCalcContextStatus());
      interactiveTraceSync('comparison/baseline metadata refresh',()=>updateAllCompareRowMeta());
      interactiveTraceSync('Battle derived-context refresh',()=>refreshBattleDerivedContext());
      interactiveTraceSync('Damage Compare context refresh',()=>rerenderComparisonResultsIfVisible());
    };
    return runMaxDamageInteractiveTrace(event,refresh);
  }

  function cancelPendingMaxDamageRefresh() {
    if (maxDamageRefreshTimer!==null) { clearTimeout(maxDamageRefreshTimer); maxDamageRefreshTimer=null; }
  }

  function commitPendingMaxDamageRefresh(reason,event=null) {
    if (!maxDamagePendingRefresh) return false;
    const pending=maxDamagePendingRefresh;
    maxDamagePendingRefresh=null;
    cancelPendingMaxDamageRefresh();
    runMaxDamageRefresh({target:event?.target||pending.target,inputCount:pending.inputCount,commitReason:reason});
    return true;
  }

  function scheduleMaxDamageRefresh(event) {
    const target=event?.target;
    if (!target) return;
    const prior=maxDamagePendingRefresh;
    maxDamagePendingRefresh={target,inputCount:(prior?.inputCount||0)+1};
    cancelPendingMaxDamageRefresh();
    maxDamageRefreshTimer=setTimeout(()=>commitPendingMaxDamageRefresh('debounce'),450);
  }

  function maxDamageResultSnapshot() {
    return JSON.stringify({
      rows:els.battleRows?.innerHTML||'',
      hexa:els.hexaEfficiencyBody?.innerHTML||'',
      dual:els.battleDualStatus?.innerHTML||'',
      session:els.battleSessionSummary?.innerHTML||''
    });
  }

  function runMaxDamageFinalValueEqualityRegression(value) {
    const input=document.querySelector('[data-field="maxDamage"]');
    if (!input) return {pass:false,reason:'maxDamage input unavailable'};
    cancelPendingMaxDamageRefresh(); maxDamagePendingRefresh=null;
    input.value=String(value);
    runMaxDamageRefresh({target:input,inputCount:1,commitReason:'focused-regression-first'});
    const first=maxDamageResultSnapshot();
    runMaxDamageRefresh({target:input,inputCount:1,commitReason:'focused-regression-repeat'});
    const second=maxDamageResultSnapshot();
    return {pass:first===second,finalValue:String(value),firstLength:first.length,secondLength:second.length,trace:window.__GMSMDebug?.getInteractivePerformanceTrace?.()||null};
  }

  async function battleTraceAwait(name,work,detail={}) {
    const startedAt=performance.now();
    try { return await work(); }
    finally { battleTraceRecord(name,startedAt,detail); }
  }

  function battleTraceSync(name,work,detail={}) {
    const startedAt=performance.now();
    try { return work(); }
    finally { battleTraceRecord(name,startedAt,detail); }
  }

  function freezeBattleRenderScope(scope) {
    return Object.freeze({...scope,skills:Object.freeze([...(scope?.skills||[])]),primarySkills:Object.freeze([...(scope?.primarySkills||[])])});
  }

  function beginBattleRenderContext(reason='render') {
    if (battleRenderContext) return {owned:false,context:battleRenderContext};
    const startedAt=performance.now();
    const scope=freezeBattleRenderScope(battleDictionaryScope({allowSharedRenderContext:false,caller:'beginBattleRenderContext',reason,phase:'Battle shared render context construction'}));
    battleRenderContext=Object.freeze({scope,reason});
    if (interactivePerformanceTrace?.active) interactivePerformanceTrace.counters.sharedBattleRenderContextBuilds=(interactivePerformanceTrace.counters.sharedBattleRenderContextBuilds||0)+1;
    battleTraceRecord('Battle shared render context construction',startedAt,{reason,scopeSkillCount:scope.skills.length,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
    return {owned:true,context:battleRenderContext};
  }

  function endBattleRenderContext(handle) {
    if (handle?.owned) battleRenderContext=null;
  }

  function withBattleRowViewModelTraceContext(detail,work) {
    const prior=battleRowViewModelTraceContext;
    battleRowViewModelTraceContext={...(prior||{}),...(detail||{})};
    try { return work(); }
    finally { battleRowViewModelTraceContext=prior; }
  }

  function battleRowViewModelTraceRecord(name,startedAt,detail={}) {
    if (!battleRowViewModelTraceContext) return;
    battleTraceRecord(name,startedAt,{...battleRowViewModelTraceContext,...detail});
  }

  function battleTraceCounter(key,amount=1) {
    if (!battlePerformanceTrace) return;
    battlePerformanceTrace.counters[key]=(Number(battlePerformanceTrace.counters[key])||0)+amount;
  }

  function battleTraceBattleRowRender(record) {
    if (!battlePerformanceTrace) return;
    battlePerformanceTrace.battleRowRender.push({...record});
  }

  function battleTraceRowCounter(key,rowIndex,amount=1) {
    if (!battlePerformanceTrace || !Number.isFinite(Number(rowIndex))) return;
    const target=battlePerformanceTrace.counters[key]||(battlePerformanceTrace.counters[key]={});
    target[rowIndex]=(Number(target[rowIndex])||0)+amount;
  }

  function battleTraceRecognize(workerKind,name,work,detail={}) {
    if (battlePerformanceTrace) {
      const bucket=battlePerformanceTrace.counters.tesseractRecognize;
      bucket[workerKind]=(Number(bucket[workerKind])||0)+1;
    }
    return battleTraceAwait(`Tesseract ${workerKind}: ${name}`,work,detail);
  }

  function battleTraceStage(stage,progress,detail={}) {
    if (battlePerformanceTrace) battlePerformanceTrace.progress.push({atMs:performance.now()-battlePerformanceTrace.startedAt,stage,progress,...battleTraceContext(detail)});
    const image=Number.isFinite(detail.imageIndex)?` · image ${detail.imageIndex+1}/${detail.imageCount}`:'';
    const row=Number.isFinite(detail.rowIndex)?` · row ${detail.rowIndex+1}/${detail.rowCount}`:'';
    setBattleStatus(`${Math.round(progress*100)}% · ${stage}${image}${row}`,'working');
  }

  function summarizeBattleRowViewModelOperations(operations=[]) {
    const relevant=(operations||[]).filter(op=>/^Battle row VM:|^Battle row (CAP\/status derivation|display-name resolution|numeric evidence formatting|SkillData\/status derivation|memory-conflict UI preparation|model\/view-model preparation)/.test(String(op?.name||'')));
    const byName={};
    for (const op of relevant) {
      const stat=byName[op.name]||(byName[op.name]={name:op.name,totalElapsedMs:0,callCount:0,maxSingleCallMs:0,perRow:{},dependencies:new Set()});
      const elapsedMs=Number(op.elapsedMs||0);
      stat.totalElapsedMs+=elapsedMs; stat.callCount++; stat.maxSingleCallMs=Math.max(stat.maxSingleCallMs,elapsedMs);
      if (op.maxDamageDependency) stat.dependencies.add(String(op.maxDamageDependency));
      if (Number.isFinite(Number(op.rowIndex))) {
        const key=String(op.rowIndex);
        const row=stat.perRow[key]||(stat.perRow[key]={rowIndex:Number(op.rowIndex),totalElapsedMs:0,callCount:0,maxSingleCallMs:0});
        row.totalElapsedMs+=elapsedMs; row.callCount++; row.maxSingleCallMs=Math.max(row.maxSingleCallMs,elapsedMs);
      }
    }
    const helpers=Object.values(byName).map(stat=>({name:stat.name,totalElapsedMs:stat.totalElapsedMs,callCount:stat.callCount,maxSingleCallMs:stat.maxSingleCallMs,maxDamageDependency:[...stat.dependencies],perRow:Object.values(stat.perRow).sort((a,b)=>a.rowIndex-b.rowIndex)})).sort((a,b)=>b.totalElapsedMs-a.totalElapsedMs);
    const repeatedGlobalWork=helpers.filter(x=>/all-row scan|dictionary scope|primary-skill scan|formal job \/ dictionary scope|shared namespace inference|candidate-pool construction/i.test(x.name));
    return {
      helpers,
      repeatedGlobalWork,
      staticForMaxDamage:helpers.filter(x=>x.maxDamageDependency.includes('STATIC_FOR_BATTLE_SESSION')),
      dynamicForMaxDamage:helpers.filter(x=>x.maxDamageDependency.includes('DYNAMIC_WITH_MAX_DAMAGE'))
    };
  }


  function cloneTrace(value) {
    try { return value ? JSON.parse(JSON.stringify(value)) : null; }
    catch (_) { return null; }
  }

  function battlePairScopeSnapshot() {
    let scope=null;
    try { scope=battleDictionaryScope({caller:'P-OCR1 performance audit',reason:'job-scope snapshot',phase:'instrumentation'}); }
    catch (_) {}
    return {
      selectedJob:String(els.battleDictionaryJob?.value||''),
      jobLabel:String(scope?.label||''),
      candidateCount:Number(scope?.skills?.length||0),
      primaryCandidateCount:Number(scope?.primarySkills?.length||0),
      globalFallbackUsed:String(els.battleDictionaryJob?.value||'')==='__AUTO__',
      workerWarmAtStart:{general:Boolean(worker),structured2:Boolean(structuredShadowWorker),structured3:Boolean(structuredThirdWorker),numeric:Boolean(numericWorker),name:Boolean(nameWorker),paddle:Boolean(paddleNameOCR)}
    };
  }

  function battlePairScrollSnapshot(label,detail={}) {
    if (!battlePairPerformanceReport) return;
    const root=document.scrollingElement||document.documentElement;
    battlePairPerformanceReport.scrollSnapshots.push({
      atMs:performance.now()-battlePairPerformanceReport.startedAt,
      label,
      scrollY:Number(window.scrollY||root?.scrollTop||0),
      viewportHeight:Number(window.innerHeight||0),
      documentHeight:Number(root?.scrollHeight||0),
      activeElement:String(document.activeElement?.id||document.activeElement?.className||document.activeElement?.tagName||''),
      stage:String(battlePairPerformanceReport.currentStage||''),
      ...detail
    });
  }

  function beginBattlePairPerformanceReport(baselineCount,burstCount) {
    if (battlePairScrollListener) window.removeEventListener('scroll',battlePairScrollListener);
    battlePairPerformanceReport={
      version:'P-OCR1', startedAt:performance.now(), endedAt:null,totalElapsedMs:null,
      baselineCount:Number(baselineCount||0),burstCount:Number(burstCount||0),
      scope:battlePairScopeSnapshot(), phases:[], sessions:{baseline:null,burst:null},
      scrollSnapshots:[],scrollEvents:[],currentStage:'start'
    };
    battlePairScrollListener=()=>{
      if(!battlePairPerformanceReport) return;
      const root=document.scrollingElement||document.documentElement;
      battlePairPerformanceReport.scrollEvents.push({
        atMs:performance.now()-battlePairPerformanceReport.startedAt,
        scrollY:Number(window.scrollY||root?.scrollTop||0),
        stage:String(battlePairPerformanceReport.currentStage||''),
        activeElement:String(document.activeElement?.id||document.activeElement?.className||document.activeElement?.tagName||'')
      });
    };
    window.addEventListener('scroll',battlePairScrollListener,{passive:true});
    battlePairScrollSnapshot('workflow start');
    return battlePairPerformanceReport;
  }

  async function battlePairPerfPhase(name,work,detail={}) {
    if(!battlePairPerformanceReport) return await work();
    battlePairPerformanceReport.currentStage=name;
    battlePairScrollSnapshot(`${name}: before`,detail);
    const startedAt=performance.now();
    try { return await work(); }
    finally {
      const elapsedMs=performance.now()-startedAt;
      battlePairPerformanceReport.phases.push({name,elapsedMs,...detail});
      battlePairScrollSnapshot(`${name}: after`,{...detail,elapsedMs});
    }
  }

  function battlePairPerfSync(name,work,detail={}) {
    if(!battlePairPerformanceReport) return work();
    battlePairPerformanceReport.currentStage=name;
    battlePairScrollSnapshot(`${name}: before`,detail);
    const startedAt=performance.now();
    try { return work(); }
    finally {
      const elapsedMs=performance.now()-startedAt;
      battlePairPerformanceReport.phases.push({name,elapsedMs,...detail});
      battlePairScrollSnapshot(`${name}: after`,{...detail,elapsedMs});
    }
  }

  function battlePairPerformanceText(report=battlePairPerformanceReport) {
    if(!report) return '[BATTLE PERF] no report';
    const sec=ms=>(Number(ms||0)/1000).toFixed(3)+' s';
    const lines=['[BATTLE PERF START]'];
    lines.push(`TOTAL ${sec(report.totalElapsedMs)}`);
    lines.push(`Job ${report.scope?.selectedJob||'—'} · candidates ${report.scope?.candidateCount??'—'} · primary ${report.scope?.primaryCandidateCount??'—'} · global fallback ${report.scope?.globalFallbackUsed?'YES':'NO'}`);
    const warm=report.scope?.workerWarmAtStart||{};
    lines.push(`Workers warm at start: general=${!!warm.general} structured2=${!!warm.structured2} structured3=${!!warm.structured3} numeric=${!!warm.numeric} name=${!!warm.name} paddle=${!!warm.paddle}`);
    lines.push('');
    lines.push('Workflow phases:');
    (report.phases||[]).forEach(x=>lines.push(`- ${x.name}: ${sec(x.elapsedMs)}`));
    for(const key of ['baseline','burst']){
      const t=report.sessions?.[key]; if(!t) continue;
      lines.push(''); lines.push(`${key==='baseline'?'Baseline':'Full Burst'} OCR: ${sec(t.totalElapsedMs)}`);
      (t.images||[]).forEach((x,i)=>lines.push(`  image ${i+1} ${x.imageName||''}: total ${sec(x.totalElapsedMs)} · header ${sec(x.headerElapsedMs)} · rows ${sec(x.rowPipelineElapsedMs)} · bands ${x.bandCount||0}`));
      const phases=(t.phases||[]).slice(0,15);
      lines.push('  slow phases:'); phases.forEach(x=>lines.push(`    ${x.name}: ${sec(x.elapsedMs)} · calls ${x.callCount||1}`));
      const c=t.counters||{};
      lines.push(`  workers created ${c.createWorker||0}; recognize calls general=${c.tesseractRecognize?.general||0} structured2=${c.tesseractRecognize?.structured2||0} structured3=${c.tesseractRecognize?.structured3||0} numeric=${c.tesseractRecognize?.numeric||0} name=${c.tesseractRecognize?.name||0}; paddle=${c.paddleInference||0}`);
      lines.push(`  shared namespace memo hits=${c.sharedNamespaceMemoHits||0} · misses=${c.sharedNamespaceMemoMisses||0}`);
      lines.push(`  header full-text runs=${c.headerFullTextRuns||0} · skipped=${c.headerFullTextSkips||0} · group structured anchors=${c.headerGroupStructuredAnchors||0} · derived-DPS anchors=${c.headerGroupDerivedDpsAnchors||0} · first-page structured anchors=${c.headerFirstStructuredAnchors||0} · reference-assisted=${c.headerReferenceAssistedSkips||0} · outlier-assisted=${c.headerReferenceOutlierSkips||0} · safety fallbacks=${c.headerFullTextFallbacks||0}`);
      lines.push(`  name fast path full-skips=${c.dedicatedNameFullSkips||0} · psm13-skips=${c.dedicatedNamePsm13Skips||0} · rows=${c.dedicatedNameFastPathRows||0}`);
      lines.push(`  structured share fast-path skips=${c.structuredShareFastPathSkips||0}`);
      lines.push(`  deferred post-list HEXA refreshes=${c.deferredPostListHexaRefreshes||0} · deferred pair/comparison refreshes=${c.deferredPairComparisonRefreshes||0}`);
      lines.push(`  P-OCR22 PSM13 controlled suppression dual-Sia=${c.namePsm13DualSiaSuppressions||0} · protected fallbacks=${c.namePsm13DualSiaProtectedFallbacks||0}`);
      lines.push(`  P-OCR27 selective Paddle runtime enabled=${c.namePaddleSelectiveRuntimeEnabled||0} · provisional rows=${c.namePaddleSelectiveProvisionalRows||0} · uncertain merged=${c.namePaddleSelectiveUncertainRows||0} · targeted merged=${c.namePaddleSelectiveTargetedMergedRows||0}`);
      lines.push(`  P-OCR27 Paddle source coverage=${c.namePaddleSelectiveTargetedSourceRows||0}/${c.namePaddleSelectiveExpectedSourceRows||0} · targeted batches=${c.namePaddleSelectiveTargetedBatches||0} · used=${c.namePaddleSelectivePaddleUsed||0} · initialized=${c.namePaddleSelectivePaddleInitialized||0} · targeted OCR=${sec(c.namePaddleSelectiveTargetedOcrMs||0)}`);
      lines.push(`  P-OCR27 safety full-Paddle fallbacks=${c.namePaddleSelectiveFullFallbacks||0} · full fallback batches=${c.namePaddleSelectiveFullFallbackBatches||0} · post-target unresolved (diagnostic)=${c.namePaddleSelectivePostTargetUnresolved||0} · mapping failures=${c.namePaddleSelectiveMappingFailures||0} · re-resolves=${c.namePaddleSelectiveReresolves||0}`);
      lines.push(`  P-OCR29 Selective-path PSM13 production suppression=${c.namePsm13SelectiveProductionSuppressions||0} · protected-rescue skips=${c.namePsm13SelectiveProtectedRescueSkips||0}`);
      if (c.namePaddleSelectiveLocalizedReresolveRuns) lines.push(`  P-OCR31 localized dictionary re-resolve runs=${c.namePaddleSelectiveLocalizedReresolveRuns||0} · targeted rows=${c.namePaddleSelectiveLocalizedTargetRows||0} · preserved non-target=${c.namePaddleSelectiveLocalizedPreservedRows||0} · namespace reused=${c.namePaddleSelectiveLocalizedNamespaceReused||0} · mapping failures=${c.namePaddleSelectiveLocalizedMappingFailures||0} · full-session resolver fallbacks=${c.namePaddleSelectiveLocalizedFullResolverFallbacks||0}`);
      if (c.namePsm6ShadowRuns) lines.push(`  P-OCR32 no-PSM6 shadow rows=${c.namePsm6ShadowRows||0} · same-final=${c.namePsm6ShadowSameFinal||0} · changed-final=${c.namePsm6ShadowChangedFinal||0} · uncertain current/shadow=${c.namePsm6ShadowCurrentUncertain||0}/${c.namePsm6ShadowUncertain||0} · same-target-set=${c.namePsm6ShadowSameTargetSet||0} · shadow source coverage=${c.namePsm6ShadowTargetedSourceRows||0}/${c.namePsm6ShadowExpectedSourceRows||0} · namespace same=${c.namePsm6ShadowNamespaceSame||0} · changed=${c.namePsm6ShadowNamespaceChanged||0} · mapping-fail=${c.namePsm6ShadowMappingFail||0}`);
      if (c.namePsm6StagedShadowRuns) lines.push(`  P-OCR33 staged PSM6 shadow keep merged=${c.namePsm6StagedKeepMergedRows||0} · source calls=${c.namePsm6StagedSourceRows||0}/${c.namePsm6StagedTotalSourceRows||0} · saved=${Math.max(0,(c.namePsm6StagedTotalSourceRows||0)-(c.namePsm6StagedSourceRows||0))} · target current/staged=${c.namePsm6StagedCurrentUncertain||0}/${c.namePsm6StagedUncertain||0} · same-target-set=${c.namePsm6StagedSameTargetSet||0} · same-final=${c.namePsm6StagedSameFinal||0} · changed-final=${c.namePsm6StagedChangedFinal||0} · namespace same=${c.namePsm6StagedNamespaceSame||0} · changed=${c.namePsm6StagedNamespaceChanged||0} · mapping-fail=${c.namePsm6StagedMappingFail||0}`);
      if (c.namePsm6DeferredRuntimeEnabled) lines.push(`  P-OCR34 deferred PSM6 runtime enabled=${c.namePsm6DeferredRuntimeEnabled||0} · initial uncertain=${c.namePsm6DeferredInitialUncertain||0} · source OCR=${c.namePsm6DeferredSourceOcr||0}/${c.namePsm6DeferredTotalSourceRows||0} · saved=${Math.max(0,(c.namePsm6DeferredTotalSourceRows||0)-(c.namePsm6DeferredSourceOcr||0))} · staged uncertain=${c.namePsm6DeferredStagedUncertain||0} · subset-safe=${c.namePsm6DeferredSubsetSafe||0} · full-PSM6 fallbacks=${c.namePsm6DeferredFullFallbacks||0} · fallback source OCR=${c.namePsm6DeferredFallbackSourceOcr||0} · mapping failures=${c.namePsm6DeferredMappingFailures||0}`);
      if (c.namePsm6StagedLocalizedRuns) lines.push(`  P-OCR36 staged localized dictionary re-resolve runs=${c.namePsm6StagedLocalizedRuns||0} · targeted rows=${c.namePsm6StagedLocalizedTargetRows||0} · preserved rows=${c.namePsm6StagedLocalizedPreservedRows||0} · namespace reused=${c.namePsm6StagedLocalizedNamespaceReused||0} · mapping failures=${c.namePsm6StagedLocalizedMappingFailures||0} · state-guard failures=${c.namePsm6StagedLocalizedStateGuardFailures||0} · full-session resolver fallbacks=${c.namePsm6StagedLocalizedFullResolverFallbacks||0}`);
      if (c.structuredTripleLaneRuns) lines.push(`  P-OCR51 triple-general structured-row production lanes runs=${c.structuredTripleLaneRuns||0} · lane-A=${c.structuredTripleLaneACalls||0} · lane-B=${c.structuredTripleLaneBCalls||0} · lane-C=${c.structuredTripleLaneCCalls||0} · row fallbacks=${c.structuredTripleLaneRowFallbacks||0} · lane failures=${c.structuredTripleLaneFailures||0} · B-init fallback=${c.structuredTripleLaneBInitFallback||0} · C-init fallback=${c.structuredTripleLaneCInitFallback||0} · dual fallback runs=${c.structuredTripleLaneDualFallbackRuns||0} · single fallback runs=${c.structuredTripleLaneSingleFallbackRuns||0}`);
      if (c.pocr60HeaderTripleRuns) lines.push(`  P-OCR60 header structured 3x3 production runs=${c.pocr60HeaderTripleRuns||0} · calls=${c.pocr60HeaderTripleCalls||0} · lanes A/B/C=${c.pocr60HeaderTripleLaneA||0}/${c.pocr60HeaderTripleLaneB||0}/${c.pocr60HeaderTripleLaneC||0} · field fallbacks=${c.pocr60HeaderTripleFieldFallbacks||0} · fallback failures=${c.pocr60HeaderTripleFallbackFailures||0} · B-init fallback=${c.pocr60HeaderTripleBInitFallback||0} · C-init fallback=${c.pocr60HeaderTripleCInitFallback||0} · sequential fallback runs=${c.pocr60HeaderTripleSequentialFallbackRuns||0}`);
      if (c.pocr64GlobalStructuredRuns) lines.push(`  P-OCR64 global structured-row production runs=${c.pocr64GlobalStructuredRuns||0} · calls=${c.pocr64GlobalStructuredCalls||0} · lanes A/B/C=${c.pocr64GlobalStructuredLaneA||0}/${c.pocr64GlobalStructuredLaneB||0}/${c.pocr64GlobalStructuredLaneC||0} · row fallbacks=${c.pocr64GlobalStructuredRowFallbacks||0} · fallback failures=${c.pocr64GlobalStructuredFallbackFailures||0} · B-init fallback=${c.pocr64GlobalStructuredBInitFallback||0} · C-init fallback=${c.pocr64GlobalStructuredCInitFallback||0} · legacy per-image fallback runs=${c.pocr64GlobalStructuredLegacyFallbackRuns||0}`);
      if (c.pocr67EphemeralDualRuns) lines.push(`  P-OCR67 ephemeral dual-name production runs=${c.pocr67EphemeralDualRuns||0} · calls=${c.pocr67EphemeralDualCalls||0} · lanes A/B=${c.pocr67EphemeralDualLaneA||0}/${c.pocr67EphemeralDualLaneB||0} · row fallbacks=${c.pocr67EphemeralDualRowFallbacks||0} · fallback failures=${c.pocr67EphemeralDualFallbackFailures||0} · worker-init fallback=${c.pocr67EphemeralDualWorkerInitFallback||0} · serial fallback runs=${c.pocr67EphemeralDualSerialFallbackRuns||0} · init=${sec(c.pocr67EphemeralDualInitMs||0)} · lane-A=${sec(c.pocr67EphemeralDualLaneAMs||0)} · lane-B=${sec(c.pocr67EphemeralDualLaneBMs||0)} · terminate=${sec(c.pocr67EphemeralDualTerminateMs||0)} · wall=${sec(c.pocr67EphemeralDualWallMs||0)}`);
      if (c.pocr73UsesDashCandidates) lines.push(`  P-OCR73 structured Uses dash-guard production candidates=${c.pocr73UsesDashCandidates||0} · skipped rescues=${c.pocr73UsesDashSkips||0} · legacy rescues=${c.pocr73UsesLegacyRescues||0} · dash-lowconf legacy=${c.pocr73UsesDashLowConfidenceLegacy||0}`);
      if (c.pocr78r1AuditRuns) lines.push(`  P-OCR78-R1 Selective Paddle contribution audit runs=${c.pocr78r1AuditRuns||0} · uncertain groups=${c.pocr78r1UncertainGroups||0} · mapped groups=${c.pocr78r1MappedGroups||0} · expected/targets=${c.pocr78r1ExpectedSources||0}/${c.pocr78r1MappedSources||0} · contribution groups=${c.pocr78r1ContributionGroups||0} · identity changed=${c.pocr78r1IdentityChanged||0} · unchanged=${c.pocr78r1IdentityUnchanged||0} · newly ready=${c.pocr78r1NewlyReady||0} · post unresolved=${c.pocr78r1PostUnresolved||0} · exact-support groups=${c.pocr78r1GroupsAnyExactSupport||0} · best-source exact=${c.pocr78r1GroupsBestSourceExact||0} · only-nonbest exact=${c.pocr78r1GroupsOnlyNonBestExact||0} · exact source hits=${c.pocr78r1ExactSourceHits||0} · audit mapping failures=${c.pocr78r1MappingFailures||0}`);
      if (c.pocr82SelectorRuns) lines.push(`  P-OCR82 pre-ready Paddle selector production runs=${c.pocr82SelectorRuns||0} · active=${c.pocr82SelectorActive||0} · uncertain=${c.pocr82UncertainGroups||0} · pre-ready skipped=${c.pocr82PreReadySkippedGroups||0} (sources=${c.pocr82PreReadySkippedSources||0}) · pre-not-ready selected=${c.pocr82PreNotReadySelectedGroups||0} (sources=${c.pocr82PreNotReadySelectedSources||0}) · selector fallbacks=${c.pocr82SelectorFallbacks||0} · skipped-row guard failures=${c.pocr82SkippedGuardFailures||0}`);
      if (Array.isArray(c.namePaddleSelectiveFallbackReasons)) c.namePaddleSelectiveFallbackReasons.forEach(x=>lines.push(`    P-OCR27 fallback ${x}`));
      lines.push(`  baseline headless consumer skips=${c.baselineHeadlessConsumerSkips||0}`);
    }
    const guards=report.layoutGuards||[];
    if (guards.length) {
      lines.push(''); lines.push('Layout guard:');
      guards.forEach(x=>lines.push(`- ${x.event} · height=${Math.round(x.height||0)} · docMin=${Math.round(x.documentHeight||0)} · correction=${Number(x.correction||0).toFixed(1)} px · y=${Math.round(x.beforeY||0)} -> ${Math.round(x.afterY||0)}`));
    }
    lines.push(''); lines.push('Scroll timeline:');
    (report.scrollSnapshots||[]).forEach(x=>lines.push(`- ${sec(x.atMs)} · y=${Math.round(x.scrollY||0)} · h=${Math.round(x.documentHeight||0)} · ${x.label} · active=${x.activeElement||'—'}`));
    const stability=report.scrollStability||[];
    if(stability.length){
      lines.push('Scroll stabilization:');
      stability.forEach(x=>lines.push(`- ${x.name}: y ${Math.round(x.beforeY||0)} -> ${Math.round(x.afterY||0)} · corrected delta ${Number(x.delta||0).toFixed(1)} px`));
    }
    const events=report.scrollEvents||[];
    if(events.length){
      lines.push(`Scroll events (${events.length}):`);
      events.slice(-20).forEach(x=>lines.push(`- ${sec(x.atMs)} · y=${Math.round(x.scrollY||0)} · stage=${x.stage||'—'} · active=${x.activeElement||'—'}`));
    }
    lines.push('[BATTLE PERF END]');
    return lines.join('\n');
  }

  function finalizeBattlePairPerformanceReport() {
    if(!battlePairPerformanceReport) return null;
    battlePairPerformanceReport.endedAt=performance.now();
    battlePairPerformanceReport.totalElapsedMs=battlePairPerformanceReport.endedAt-battlePairPerformanceReport.startedAt;
    battlePairPerformanceReport.currentStage='complete';
    battlePairScrollSnapshot('workflow complete');
    if (battlePairScrollListener) {
      window.removeEventListener('scroll',battlePairScrollListener);
      battlePairScrollListener=null;
    }
    const text=battlePairPerformanceText(battlePairPerformanceReport);
    battlePairPerformanceReport.text=text;
    console.info(text);
    return battlePairPerformanceReport;
  }

  function finalizeBattlePerformanceTrace() {
    if (!battlePerformanceTrace) return null;
    battlePerformanceTrace.endedAt=performance.now();
    battlePerformanceTrace.totalElapsedMs=battlePerformanceTrace.endedAt-battlePerformanceTrace.startedAt;
    const byName={};
    for (const op of battlePerformanceTrace.operations) {
      const stat=byName[op.name]||(byName[op.name]={totalElapsedMs:0,callCount:0,maxSingleCallMs:0});
      const elapsedMs=Number(op.elapsedMs||0);
      stat.totalElapsedMs+=elapsedMs;
      stat.callCount++;
      stat.maxSingleCallMs=Math.max(stat.maxSingleCallMs,elapsedMs);
    }
    battlePerformanceTrace.phases=Object.entries(byName).map(([name,stat])=>({name,elapsedMs:stat.totalElapsedMs,totalElapsedMs:stat.totalElapsedMs,callCount:stat.callCount,maxSingleCallMs:stat.maxSingleCallMs})).sort((a,b)=>b.totalElapsedMs-a.totalElapsedMs);
    battlePerformanceTrace.slowestOperations=[...battlePerformanceTrace.operations].sort((a,b)=>b.elapsedMs-a.elapsedMs).slice(0,20);
    battlePerformanceTrace.viewModelPreparation=summarizeBattleRowViewModelOperations(battlePerformanceTrace.operations);
    battlePerformanceTrace.images=(battleImages||[]).map(item=>({...item.performanceTrace})).filter(Boolean);
    console.info('[GMSM Battle performance trace]',battlePerformanceTrace);
    return battlePerformanceTrace;
  }

  function setBattleCalibrationStatus(message, state='neutral') {
    if (!els.battleCalibrationStatus) return;
    els.battleCalibrationStatus.className = `battle-calibration-status ${state}`;
    els.battleCalibrationStatus.textContent = message;
  }

  // A replacement is a page-local draft. Keep the previous image only in memory.
  let previousCharacter=null,replacementBusy=false,cancelRequested=false;
  const replacementBar=document.createElement('div');
  replacementBar.className='character-replacement';
  replacementBar.innerHTML='<span role="status"></span><button type="button" class="ghost site-operation-text" id="cancelCharacterReplacement">取消並返回</button><button type="button" class="primary site-important-action" id="finishCharacterReplacement">完成並取代</button>';
  const replacementNote=replacementBar.querySelector('span');
  const finishButton=replacementBar.querySelector('#finishCharacterReplacement');
  function presentReplacement(editing=false,notice=''){
    if(!previousCharacter)return;
    const anchor=editing?document.querySelector('.ux-character-summary'):els.recognizeBtn.closest('.toolbar');
    if(editing)anchor.before(replacementBar);else anchor.after(replacementBar);
    finishButton.hidden=!editing;
    replacementNote.textContent=(notice||(editing?'請核對新數值，完成後才會取代原存檔。':'原角色已保留，可取消返回。'))+' 完成或取消前，試算設定暫停使用。';
  }
  const trialNotice=document.createElement('p');
  trialNotice.className='site-tool-notice';
  trialNotice.setAttribute('role','status');
  trialNotice.textContent='重新辨識期間暫停試算設定。請回到「能力比較」完成辨識或取消並返回。';
  function pauseTrialSettings(paused){
    // Keep character editing, navigation and reset available during replacement.
    document.querySelectorAll('#equipmentStableCard, #quickEfficiencySection, #equipmentCompareSection, #gmsmAdvancedDirect .gmsm-advanced-boss-setting, #gmsmAdvancedDirect .gmsm-boss-cap-controls, #gmsmAdvancedDirect .gmsm-advanced-comparison-card')
      .forEach(panel=>{panel.inert=paused;});
    if(paused)document.querySelector('.gmsm-boss-setting-heading').append(trialNotice);
    else trialNotice.remove();
  }
  function beginReplacement(){
    $('replacementError')?.remove();
    if(previousCharacter||els.resultSection.classList.contains('hidden')||!hasCharacterDraft())return;
    previousCharacter=exportPlayerState();
    if(abilitySource)previousCharacter.media.ability={...abilitySource,img:image};
    pauseTrialSettings(true);
    document.dispatchEvent(new Event('gmsm:replacement-start'));
  }
  function endReplacement(){
    previousCharacter=null;cancelRequested=false;
    replacementBar.remove();
    pauseTrialSettings(false);
    document.dispatchEvent(new Event('gmsm:replacement-end'));
  }
  function rollbackReplacement(reason=''){
    if(!previousCharacter)return;
    const saved=previousCharacter;
    document.querySelector('.ux-character-summary')?.dispatchEvent(new Event('discard-character-edit'));
    importPlayerState(saved.state,saved.media);
    els.targetDefense.dispatchEvent(new Event('input',{bubbles:true}));
    if(reason){
      const notice=document.createElement('p');
      notice.className='site-tool-notice';notice.setAttribute('role','alert');
      notice.id='replacementError';notice.textContent=reason+' 已還原原角色。';
      document.querySelector('.ux-character-summary').before(notice);
    }
  }
  function allPanelValuesReady(){
    return calcReadiness().ready && ['critDamagePct','iedPct','maxDamage'].every(key=>panelValue(key)!==null);
  }
  async function finishReplacement(){
    if(!previousCharacter||replacementBusy)return;
    if(els.resultSection.querySelector('.ux-character-summary .ux-character-inline-input:not([readonly])')){
      replacementNote.textContent='請先按「儲存」確認正在修改的欄位。';return;
    }
    if(!calcReadiness().ready){
      replacementNote.textContent='請先選擇攻擊類型，補齊攻擊力、攻擊力%、傷害%、BOSS 攻擊力及最終傷害。';return;
    }
    if(!allPanelValuesReady()&&!window.confirm('部分能力尚未填寫，空白欄位不會沿用原數值。確定取代原角色嗎？'))return;
    replacementBusy=true;
    const app=$('gmsm-efficiency-calculator');app.inert=true;
    try{
      await window.GMSMPlayerStorageV01.commitReplacement();
      endReplacement();
    }catch{
      rollbackReplacement('新數值未能儲存。');
    }finally{app.inert=false;replacementBusy=false;}
  }
  finishButton.addEventListener('click',finishReplacement);
  replacementBar.querySelector('#cancelCharacterReplacement').addEventListener('click',()=>{
    if(replacementBusy)return;
    const owner=window.GMSMOcrOperationPresentationV01?.getOwner();
    if(owner==='ability'){
      cancelRequested=true;
      replacementNote.textContent='正在取消，待這一步辨識結束後返回原角色。';
    }else if(!owner)rollbackReplacement();
  });
  document.addEventListener('gmsm:manual-character-open',()=>presentReplacement(true));
  let characterImageRequest=0;
  function loadFile(file) {
    hideError();
    if (!file || !file.type.startsWith('image/')){
      if(previousCharacter)return rollbackReplacement('圖片格式不支援。');
      return showError('請選擇 PNG、JPG 或 WEBP 圖片。');
    }
    const request=++characterImageRequest;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      if(request!==characterImageRequest || window.GMSMOcrOperationPresentationV01?.getOwner())return;
      if(!document.dispatchEvent(new Event('gmsm:before-character-image-replace',{cancelable:true})))return;
      // Only discard the previous panel after decoding and confirmation, before binding the new image.
      resetCharacterForRerecognition();
      document.dispatchEvent(new Event('gmsm:character-image-accepted'));
      image = img;
      setAbilitySource({blob:file,id:crypto.randomUUID()});
      detectedPanel = detectAbilityPanel(img);
      drawSource();
      prepareOCRCanvas();
      updatePanelStatus();
      els.imageArea.classList.remove('hidden');
      els.recognizeBtn.disabled = false;
      els.clearBtn.disabled = false;
      els.resultSection.classList.add('hidden');
      els.calcSection.classList.add('hidden');
      document.dispatchEvent(new Event('gmsm:character-image-loaded'));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      if(request===characterImageRequest){if(previousCharacter)rollbackReplacement('圖片讀取失敗。');else showError('圖片讀取失敗。');}
    };
    img.src = url;
  }

  function isHeaderPixel(r,g,b) {
    // MapleStory M「角色能力值」標題列的深藍灰。刻意使用範圍而非單一 RGB，容忍縮放/JPEG/不同裝置色彩。
    return r >= 32 && r <= 105 && g >= 42 && g <= 130 && b >= 62 && b <= 160 && (b-r) >= 16 && (b-g) >= 7;
  }

  function longestRun(flags) {
    let bestStart=-1,bestEnd=-1,start=-1;
    for (let i=0;i<=flags.length;i++) {
      const on = i < flags.length && flags[i];
      if (on && start < 0) start=i;
      if ((!on || i===flags.length) && start >= 0) {
        const end=i-1;
        if (bestStart < 0 || end-start > bestEnd-bestStart) { bestStart=start; bestEnd=end; }
        start=-1;
      }
    }
    return bestStart < 0 ? null : {start:bestStart,end:bestEnd,length:bestEnd-bestStart+1};
  }

  function detectAbilityPanel(img) {
    // 純瀏覽器、無 OpenCV：先降採樣，再找大面積連續的深藍標題列。
    const maxW=900, scale=Math.min(1,maxW/img.naturalWidth);
    const w=Math.max(1,Math.round(img.naturalWidth*scale));
    const h=Math.max(1,Math.round(img.naturalHeight*scale));
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(img,0,0,w,h);
    const d=ctx.getImageData(0,0,w,h).data;
    const mask=new Uint8Array(w*h);
    const rowCounts=new Uint32Array(h);
    for (let y=0;y<h;y++) {
      let count=0;
      for (let x=0;x<w;x++) {
        const i=(y*w+x)*4;
        const on=isHeaderPixel(d[i],d[i+1],d[i+2]);
        if (on) { mask[y*w+x]=1; count++; }
      }
      rowCounts[y]=count;
    }

    const minRowCount=Math.max(65,Math.round(w*0.09));
    const groups=[]; let gs=-1;
    for (let y=0;y<=h;y++) {
      const on=y<h && rowCounts[y]>=minRowCount;
      if (on && gs<0) gs=y;
      if ((!on || y===h) && gs>=0) { groups.push([gs,y-1]); gs=-1; }
    }

    let best=null;
    for (const [y0,y1] of groups) {
      const gh=y1-y0+1;
      if (gh < Math.max(5,Math.round(h*0.008))) continue;
      const cols=new Uint32Array(w);
      let total=0;
      for (let y=y0;y<=y1;y++) for (let x=0;x<w;x++) if (mask[y*w+x]) { cols[x]++; total++; }
      const flags=Array.from(cols,v=>v>=Math.max(2,gh*0.42));
      const run=longestRun(flags); if (!run) continue;
      if (run.length < Math.max(150,Math.round(w*0.20))) continue;
      const density=total/(gh*Math.max(1,run.length));
      const score=run.length*gh*Math.min(1.15,density+0.15);
      if (!best || score>best.score) best={x0:run.start,x1:run.end,y0,y1,width:run.length,height:gh,density,score};
    }
    if (!best) return null;

    const inv=1/scale;
    const panelX=Math.max(0,Math.round(best.x0*inv));
    const panelW=Math.min(img.naturalWidth-panelX,Math.round(best.width*inv));
    const headerY=Math.max(0,Math.round(best.y0*inv));
    const headerBottom=Math.min(img.naturalHeight-1,Math.round((best.y1+1)*inv));
    const widthFrac=panelW/img.naturalWidth;
    const density=Math.max(0,Math.min(1,best.density));
    const confidence=Math.round(Math.max(55,Math.min(99,58+density*24+Math.min(.35,widthFrac)*42)));
    return { x:panelX, y:headerY, w:panelW, headerBottom, headerH:headerBottom-headerY, confidence, method:'header-anchor' };
  }

  function statsRectFromPanel(panel) {
    const W=panel.w;
    // 這組不是「螢幕比例」，而是角色能力面板內的比例；PC 大/小視窗實測幾乎一致。
    const x=panel.x + W*0.18;
    const y=panel.headerBottom + W*0.055;
    const w=W*0.46;
    const h=W*0.39;
    return clipRect({x,y,w,h});
  }

  function attackRectFromPanel(panel) {
    const W=panel.w;
    return clipRect({
      x:panel.x + W*0.175,
      y:panel.headerBottom + W*0.040,
      w:W*0.475,
      h:W*0.225
    });
  }

  function clipRect(r) {
    const x=Math.max(0,Math.round(r.x)), y=Math.max(0,Math.round(r.y));
    const x2=Math.min(image.naturalWidth,Math.round(r.x+r.w));
    const y2=Math.min(image.naturalHeight,Math.round(r.y+r.h));
    return {x,y,w:Math.max(1,x2-x),h:Math.max(1,y2-y)};
  }

  function drawSource() {
    const c=els.sourceCanvas;
    const maxW=1200;
    const scale=Math.min(1,maxW/image.naturalWidth);
    c.width=Math.round(image.naturalWidth*scale);
    c.height=Math.round(image.naturalHeight*scale);
    const ctx=c.getContext('2d');
    ctx.drawImage(image,0,0,c.width,c.height);
    if (els.cropMode.value==='auto' && detectedPanel) {
      const sx=c.width/image.naturalWidth, sy=c.height/image.naturalHeight;
      const stats=statsRectFromPanel(detectedPanel);
      ctx.save();
      ctx.lineWidth=Math.max(2,2*scale);
      ctx.strokeStyle='#24b36b';
      ctx.strokeRect(detectedPanel.x*sx,detectedPanel.y*sy,detectedPanel.w*sx,detectedPanel.headerH*sy);
      ctx.strokeStyle='#ff6b35';
      ctx.strokeRect(stats.x*sx,stats.y*sy,stats.w*sx,stats.h*sy);
      ctx.restore();
    }
  }

  function updatePanelStatus() {
    if (!els.panelStatus) return;
    if (els.cropMode.value==='full') {
      els.panelStatus.className='panel-status neutral';
      els.panelStatus.textContent='正在辨識整張圖片。';
      return;
    }
    if (detectedPanel) {
      els.panelStatus.className='panel-status ok';
      els.panelStatus.textContent=`已找到角色能力區域 · 辨識信心 ${detectedPanel.confidence}%`;
    } else {
      els.panelStatus.className='panel-status warn';
      els.panelStatus.textContent='無法自動找到角色能力區域，已改用整張圖片繼續辨識。若結果有誤，請保留圖片並回報。';
    }
  }

  function isSmallSource() {
    if (!image) return false;
    return image.naturalWidth < 1000 || image.naturalHeight < 620;
  }

  function getLegacyCropRect() {
    const w=image.naturalWidth,h=image.naturalHeight;
    if (isSmallSource()) return {x:Math.round(w*.175),y:Math.round(h*.225),w:Math.round(w*.475),h:Math.round(h*.705)};
    return {x:Math.round(w*.225),y:Math.round(h*.275),w:Math.round(w*.385),h:Math.round(h*.655)};
  }

  function getCropRect() {
    const w=image.naturalWidth,h=image.naturalHeight;
    if (els.cropMode.value==='full') return {x:0,y:0,w,h};
    if (detectedPanel) return statsRectFromPanel(detectedPanel);
    return getLegacyCropRect();
  }

  function enhanceRectToCanvas(rect,targetWidth=1600,contrast=1.24) {
    const scale=Math.max(1.6,Math.min(6,targetWidth/Math.max(1,rect.w)));
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(rect.w*scale)); c.height=Math.max(1,Math.round(rect.h*scale));
    const ctx=c.getContext('2d',{willReadFrequently:true}); ctx.imageSmoothingEnabled=true;
    ctx.drawImage(image,rect.x,rect.y,rect.w,rect.h,0,0,c.width,c.height);
    const im=ctx.getImageData(0,0,c.width,c.height),d=im.data;
    let min=255,max=0;
    for (let i=0;i<d.length;i+=4) { const g=Math.round(.299*d[i]+.587*d[i+1]+.114*d[i+2]); min=Math.min(min,g);max=Math.max(max,g);d[i]=d[i+1]=d[i+2]=g; }
    const span=Math.max(38,max-min);
    for (let i=0;i<d.length;i+=4) { let g=(d[i]-min)*255/span; g=Math.max(0,Math.min(255,(g-128)*contrast+128)); d[i]=d[i+1]=d[i+2]=g; }
    ctx.putImageData(im,0,0); return c;
  }

  function prepareOCRCanvas() {
    if (!image) return;
    const rect=getCropRect();
    const enhanced=enhanceRectToCanvas(rect,detectedPanel?1650:1400,detectedPanel?1.24:1.18);
    const c=els.ocrCanvas; c.width=enhanced.width;c.height=enhanced.height;
    c.getContext('2d').drawImage(enhanced,0,0);
  }

  function makeAttackRowsCanvas() {
    if (!image) return null;
    if (detectedPanel) return enhanceRectToCanvas(attackRectFromPanel(detectedPanel),1750,1.28);
    const w=image.naturalWidth,h=image.naturalHeight,small=isSmallSource();
    const rect=small?{x:Math.round(w*.175),y:Math.round(h*.215),w:Math.round(w*.49),h:Math.round(h*.43)}:{x:Math.round(w*.225),y:Math.round(h*.265),w:Math.round(w*.405),h:Math.round(h*.34)};
    return enhanceRectToCanvas(clipRect(rect),small?1750:1550,1.25);
  }

  function makeFullStatsCanvas() {
    if (!image) return null;
    const base=getCropRect();
    // Anchor 模式第二 OCR 使用同一面板基準，但略向四周擴張，形成真正不同的取樣。
    const rect=detectedPanel?clipRect({x:base.x-detectedPanel.w*.018,y:base.y-detectedPanel.w*.018,w:base.w+detectedPanel.w*.036,h:base.h+detectedPanel.w*.035}):base;
    return enhanceRectToCanvas(rect,1850,1.34);
  }

  // v0.12.1：純數值欄位（物攻／魔攻／最大傷害）增加「數字欄專用 OCR」。
  // 角色能力主 OCR 需要同時辨識中文字與數字，偶爾會把 9 誤成 0（實測 84,093 → 84,003）。
  // 這裡不以固定技能/職業資料修正，而是利用已辨識到的欄位列序，重新裁切該列右側數字欄，
  // 用單行與數字白名單複讀。讀值衝突時由玩家核對。
  function fieldNumericOrdinal(text, key) {
    if (!text) return null;
    const parsed=parseOCR(text);
    const r=parsed.result[key]||parsed.formatRejected[key];
    if (!r || !Number.isInteger(r.lineIndex)) return null;
    const lines=text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    let ordinal=-1;
    for (let i=0;i<=r.lineIndex && i<lines.length;i++) {
      if (numericToken(norm(lines[i]))) ordinal++;
    }
    return ordinal>=0?ordinal:null;
  }

  function abilityValueRectFromOrdinal(ordinal) {
    if (!image || !detectedPanel || !Number.isFinite(Number(ordinal)) || Number(ordinal)<0) return null;
    const stats=statsRectFromPanel(detectedPanel);
    const W=detectedPanel.w;
    // 面板內部固定表格比例；不是依螢幕解析度硬編碼。
    const firstRowTop=stats.y + W*0.0415;
    const rowPitch=W*0.0250;
    const rowH=W*0.0275;
    return clipRect({
      x:stats.x + stats.w*0.57,
      y:firstRowTop + Number(ordinal)*rowPitch,
      w:stats.w*0.36,
      h:rowH
    });
  }

  function makeAbilityValueCanvas(ordinal, contrast=1.22) {
    const rect=abilityValueRectFromOrdinal(ordinal);
    if (!rect) return null;
    return enhanceRectToCanvas(rect,900,contrast);
  }

  function parseFocusedInteger(text) {
    const m=String(text||'').match(/(?:\d{1,3}(?:,\d{3})+|\d{2,})/g);
    if (!m?.length) return null;
    const token=m[m.length-1];
    const value=Number(token.replace(/,/g,''));
    return Number.isFinite(value)&&value>0?{value,token}:null;
  }

  function parseFocusedAbilityValue(text, percent) {
    const token=String(text||'').normalize('NFKC').trim().replace(/\s+%$/,'%');
    const format=percent
      ? /^[+-]?\d+(?:\.\d+)?%$/
      : /^(?:\d+|\d{1,3}(?:,\d{3})+)$/;
    if (!format.test(token)) return null;
    const value=Number(token.replace(/[,%]/g,''));
    return Number.isFinite(value) ? {value,token} : null;
  }

  function markAbilityReview(record, candidate, source) {
    return {...record,confidence:Math.min(record.confidence||68,68),source,
      reviewValues:[...new Set([record.value,...(record.reviewValues||[]),candidate])]};
  }

  function locateAbilityValueRects(blocks, canvas, crop) {
    const matches=new Map();
    const duplicates=new Set();
    for (const block of blocks||[]) {
      for (const paragraph of block.paragraphs||[]) {
        for (const line of paragraph.lines||[]) {
          const parsed=parseOCR(line.text||'');
          const fields=Object.entries({...parsed.formatRejected,...parsed.result});
          if (fields.length!==1) continue;
          const [key, field]=fields[0];
          if (!['label','format-rejected'].includes(field.method)||field.confidence<90) continue;
          const words=line.words||[];
          const digitWord=words.findLast(word=>/\d/.test(word.text.normalize('NFKC')));
          if (!digitWord?.bbox||!line.bbox) continue;
          const {y0,y1}=line.bbox;
          const height=y1-y0;
          if (height<=0||height>canvas.width*.065) continue;
          // Use a fixed right-hand value column with vertical bounds from the recognized text line.
          // The OCR word locates the right edge; extra room on the left keeps dropped leading digits.
          const left=Math.min(canvas.width*.60,digitWord.bbox.x0-2*height);
          if (left<canvas.width*.43||digitWord.bbox.x1<canvas.width*.60) continue;
          const right=Math.min(canvas.width,digitWord.bbox.x1+height*.45);
          const scaleX=crop.w/canvas.width, scaleY=crop.h/canvas.height;
          const rect=clipRect({
            x:crop.x+left*scaleX, y:crop.y+(y0-height*.17)*scaleY,
            w:(right-left)*scaleX, h:height*1.34*scaleY
          });
          if (matches.has(key)) duplicates.add(key);
          else matches.set(key,rect);
        }
      }
    }
    for (const key of duplicates) matches.delete(key);
    return matches;
  }

  async function verifyAbilityFields(w, ocrTexts, locatedRects=new Map()) {
    if (!detectedPanel || !w) return [];
    const notes=[];
    const formatRejected=ocrTexts.map(text=>parseOCR(text).formatRejected);
    await w.setParameters({tessedit_pageseg_mode:'7',tessedit_char_whitelist:'0123456789,.%+-'});
    try {
      for (const {key,unit} of FIELD_DEFS) {
        const current=recognized[key];
        if (!current && !formatRejected.some(fields=>fields[key])) continue;
        if (current && !Number.isFinite(Number(current.value))) continue;
        const located=locatedRects.get(key);
        const ordinals=located?[]:[...new Set(ocrTexts.map(text=>fieldNumericOrdinal(text,key)).filter(i=>i!=null))];
        const canvas=located?enhanceRectToCanvas(located,900,1.18)
          :ordinals.length===1?makeAbilityValueCanvas(ordinals[0]):null;
        if (!canvas) continue;
        try {
          const ret=await w.recognize(canvas);
          const percent=unit==='%';
          const focused=parseFocusedAbilityValue(ret?.data?.text,percent);
          if (!current) {
            if (focused) {
              recognized[key]={value:focused.value,confidence:92,method:'focused-format-recovery',
                source:`標籤已確認，數值由單格複讀取得：${focused.token}`};
              notes.push(`${key}: 百分比格式複讀確認 ${focused.token}`);
            }
            continue;
          }
          if (current.reviewValues?.length) characterReviewImages.set(current,canvas.toDataURL());
          if (!focused || focused.value===Number(current.value)) continue;
          const oldDigits=String(Math.abs(Number(current.value)));
          const newDigits=focused.token.replace(/,/g,'');
          // Crops that only contain the tail of a long integer offer no second reading.
          if (!percent && oldDigits.length>=4 && newDigits.length<oldDigits.length && oldDigits.endsWith(newDigits)) continue;
          const review=markAbilityReview(current,focused.value,`數字欄 OCR 不一致：主=${current.value}；複讀=${focused.token}`);
          recognized[key]=review;
          characterReviewImages.set(review,canvas.toDataURL());
          notes.push(`${key}: ${current.value} / ${focused.token}（待確認）`);
        } catch (error) {
          notes.push(`${key}: 數字欄補強失敗 ${error?.message||error}`);
        }
      }
    } finally {
      await w.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'});
    }
    return notes;
  }


  function norm(s) {
    return (s || '')
      .normalize('NFKC')
      .replace(/[\s·•‧。:：|｜]/g,'')
      .replace(/[﹪％]/g,'%')
      .replace(/[，]/g,',')
      .replace(/boss/ig,'BOSS');
  }

  function numericToken(line) {
    const candidates = line.match(/[+-]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?\s*%?/g);
    if (!candidates || !candidates.length) return null;
    const token = candidates[candidates.length - 1].replace(/\s/g,'');
    const value = Number(token.replace(/[,%]/g,''));
    if (!Number.isFinite(value)) return null;
    return { value, percent: token.includes('%'), token };
  }

  function editDistance(a,b) {
    if (!a) return b.length; if (!b) return a.length;
    const dp = Array.from({length:b.length+1},(_,j)=>j);
    for (let i=1;i<=a.length;i++) {
      let prev=dp[0]; dp[0]=i;
      for (let j=1;j<=b.length;j++) {
        const tmp=dp[j];
        dp[j]=Math.min(dp[j]+1, dp[j-1]+1, prev+(a[i-1]===b[j-1]?0:1));
        prev=tmp;
      }
    }
    return dp[b.length];
  }

  function labelScore(label, aliases) {
    let best = 0;
    for (const alias of aliases) {
      if (label.includes(alias)) return 1;
      const slice = label.slice(0, Math.max(alias.length+2, Math.min(label.length, alias.length+5)));
      const dist = editDistance(slice, alias);
      const s = 1 - dist / Math.max(slice.length, alias.length, 1);
      best = Math.max(best, s);
    }
    return best;
  }

  function parseOCR(text) {
    const lines = text.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    const result = {};

    // v0.4：同一 OCR 行只能被一個欄位使用，並對物理／魔法加入硬性分組防線。
    // 這可避免「魔法攻擊力 1,568」同時被誤配成物理攻擊力與魔法攻擊力。
    const defs = [
      {key:'physicalAttackPct', aliases:['物理攻擊力(%)','物理攻擊力%','理攻擊力(%)','理攻擊力%'], requirePct:true, attackGroup:'physical'},
      {key:'magicAttackPct', aliases:['魔法攻擊力(%)','魔法攻擊力%','法攻擊力(%)','法攻擊力%'], requirePct:true, attackGroup:'magic'},
      {key:'physicalDamagePct', aliases:['物理傷害(%)','物理傷害%','理傷害(%)','理傷害%'], requirePct:true, attackGroup:'physical'},
      {key:'magicDamagePct', aliases:['魔法傷害(%)','魔法傷害%','法傷害(%)','法傷害%'], requirePct:true, attackGroup:'magic'},
      {key:'physicalAttack', aliases:['物理攻擊力','理攻擊力'], forbidPct:true, attackGroup:'physical'},
      {key:'magicAttack', aliases:['魔法攻擊力','法攻擊力'], forbidPct:true, attackGroup:'magic'},
      {key:'bossAttackPct', aliases:['BOSS攻擊力(%)','BOSS攻擊力%','BOSS攻擊力','JSS攻擊力(%)','JSS攻擊力%'], requirePct:true},
      {key:'critRate', aliases:['致命攻擊率(%)','致命攻擊率%','致命攻擊率','命攻擊率(%)','命攻擊率%'], requirePct:true},
      {key:'critDamagePct', aliases:['致命攻擊傷害(%)','致命攻擊傷害%','致命攻擊傷害','命攻擊傷害(%)','命攻擊傷害%'], requirePct:true},
      {key:'maxDamage', aliases:['最大傷害','大傷害'], forbidPct:true},
      {key:'finalDamagePct', aliases:['最終傷害(%)','最終傷害%','最終傷害','終傷害(%)','終傷害%'], requirePct:true},
      {key:'iedPct', aliases:['無視防禦率(%)','無視防禦率%','無視防禦率','視防禦率(%)','視防禦率%'], requirePct:true}
    ];

    const lineInfo = lines.map((raw, idx) => {
      const n = norm(raw);
      const num = numericToken(n);
      const label = num ? n.slice(0, Math.max(0, n.lastIndexOf(num.token))) : n;
      return {raw,n,num,label,idx};
    });

    const usedLines = new Set();
    const formatRejected = {};

    function groupCompatible(li, group) {
      if (!group) return true;
      const label = li.label || '';
      // 六個主能力絕對不能去吃 BOSS／致命／最大／最終／無視等後段欄位。
      // v0.4 小視窗曾把「致命攻擊傷害 157.8%」誤配成「魔法傷害」。
      if (/BOSS|致命|命攻擊|最大|最終|無視|防禦/.test(label)) return false;
      if (group === 'physical') {
        if (/魔法|法攻擊|法傷害/.test(label)) return false;
      } else if (group === 'magic') {
        if (/物理|理攻擊|理傷害/.test(label)) return false;
      }
      return true;
    }

    function semanticCompatible(li, def) {
      const label = li.label || '';
      // v0.8 Favorites 可能缺某些欄位；不能讓後面的相似中文字被貪婪地錯配到缺欄。
      if (def.key === 'bossAttackPct') return /BOSS|JSS/.test(label);
      if (def.key === 'critRate') return /(?:致命|命攻擊)/.test(label) && /率/.test(label) && !/傷害/.test(label);
      if (def.key === 'critDamagePct') return /(?:致命|命攻擊)/.test(label) && /傷害/.test(label);
      if (def.key === 'maxDamage') return /(?:最大傷害|大傷害)/.test(label) && !/HP/i.test(label);
      if (def.key === 'finalDamagePct') return /(?:最終傷害|終傷害)/.test(label) && !/HP/i.test(label);
      if (def.key === 'iedPct') return /(?:無視防禦|視防禦)/.test(label);
      return true;
    }

    for (const def of defs) {
      let best = null;
      const rejected=[];
      for (const li of lineInfo) {
        if (!li.num || usedLines.has(li.idx)) continue;
        if (!groupCompatible(li, def.attackGroup)) continue;
        if (!semanticCompatible(li, def)) continue;
        const score = labelScore(li.label, def.aliases);
        if (def.requirePct && !li.num.percent) {
          if (def.aliases.some(alias=>norm(alias)===li.label)) rejected.push(li);
          continue;
        }
        if (def.forbidPct && (li.num.percent||li.label.includes('%'))) continue;
        if (!best || score > best.score) best = {...li,score};
      }
      if (best && best.score >= 0.52) {
        const confidence = best.score >= .88 ? 96 : Math.round(58 + best.score*32);
        result[def.key] = { value: best.num.value, confidence, source: best.raw, lineIndex: best.idx, method:'label' };
        usedLines.add(best.idx);
      } else if(rejected.length===1) {
        const [candidate]=rejected;
        formatRejected[def.key]={lineIndex:candidate.idx,method:'format-rejected',confidence:96};
      }
    }

    // PC「我的最愛」六個主能力的順序固定：
    // 物攻 → 物攻% → 物傷% → 魔攻 → 魔攻% → 魔傷%。
    // 若標籤某一列 OCR 破字，但同一組另外兩列已定位，可用列位置可靠補回。
    function recoverTriplet(keys) {
      const expectedPct = [false, true, true];
      const baseVotes = new Map();
      keys.forEach((key, offset) => {
        const r = result[key];
        if (!r) return;
        const base = r.lineIndex - offset;
        baseVotes.set(base, (baseVotes.get(base) || 0) + 1);
      });
      if (!baseVotes.size) return;

      const ranked = [...baseVotes.entries()].sort((a,b) => b[1]-a[1]);
      const [base, votes] = ranked[0];
      // 只有一個錨點時不跨三列大膽猜；至少兩列一致才視為強結構證據。
      if (votes < 2) return;

      keys.forEach((key, offset) => {
        if (result[key]) return;
        const idx = base + offset;
        const li = lineInfo.find(x => x.idx === idx);
        if (!li?.num || usedLines.has(li.idx)) return;
        if (li.num.percent !== expectedPct[offset]) return;
        result[key] = {
          value: li.num.value,
          confidence: 92,
          source: `順序補值：${li.raw}`,
          lineIndex: li.idx,
          method:'row-order'
        };
        usedLines.add(li.idx);
      });
    }

    recoverTriplet(['physicalAttack','physicalAttackPct','physicalDamagePct']);
    recoverTriplet(['magicAttack','magicAttackPct','magicDamagePct']);

    // 更保守的一階相鄰 fallback：只在「前後兩個已知欄位指向同一列」時使用。
    const orderedMainKeys = ['physicalAttack','physicalAttackPct','physicalDamagePct','magicAttack','magicAttackPct','magicDamagePct'];
    for (let i=0; i<orderedMainKeys.length; i++) {
      const key = orderedMainKeys[i];
      if (result[key]) continue;
      const prevKey = orderedMainKeys[i-1];
      const nextKey = orderedMainKeys[i+1];
      const expectedPctFlag = key.endsWith('Pct');
      const candidates = [];
      if (prevKey && result[prevKey]) candidates.push(result[prevKey].lineIndex + 1);
      if (nextKey && result[nextKey]) candidates.push(result[nextKey].lineIndex - 1);
      if (candidates.length < 2 || candidates[0] !== candidates[1]) continue;
      const li = lineInfo.find(x => x.idx === candidates[0]);
      if (!li?.num || usedLines.has(li.idx) || expectedPctFlag !== li.num.percent) continue;
      result[key] = { value:li.num.value, confidence:86, source:`相鄰補值：${li.raw}`, lineIndex:li.idx, method:'neighbor' };
      usedLines.add(li.idx);
    }


    // v0.4：若「物攻% + 物傷%」都已定位，但物攻標籤在裁切邊界破掉，
    // 接受緊鄰在物攻%前方的「純數值列」作為物理攻擊力。魔法組同理。
    function recoverLeadingValue(key, pctKey, damageKey) {
      if (result[key] || !result[pctKey] || !result[damageKey]) return;
      if (result[damageKey].lineIndex !== result[pctKey].lineIndex + 1) return;
      const pctIdx = result[pctKey].lineIndex;
      const candidates = lineInfo
        .filter(li => li.idx < pctIdx && li.idx >= pctIdx - 2 && li.num && !li.num.percent && !usedLines.has(li.idx))
        .sort((a,b) => b.idx-a.idx);
      if (!candidates.length) return;
      const li = candidates[0];
      result[key] = { value:li.num.value, confidence:88, source:`首列補值：${li.raw}`, lineIndex:li.idx, method:'leading-row' };
      usedLines.add(li.idx);
    }
    recoverLeadingValue('physicalAttack','physicalAttackPct','physicalDamagePct');
    recoverLeadingValue('magicAttack','magicAttackPct','magicDamagePct');

    if (!result.iedPct && result.finalDamagePct) {
      const finalIdx = result.finalDamagePct.lineIndex;
      const candidates = lineInfo.filter(li => li.idx > finalIdx && li.num?.percent && !usedLines.has(li.idx) && li.num.value >= 0 && li.num.value <= 100);
      if (candidates.length) {
        result.iedPct = { value:candidates[0].num.value, confidence:55, source:`順序補值：${candidates[0].raw}`, lineIndex:candidates[0].idx, method:'row-order' };
        usedLines.add(candidates[0].idx);
      }
    }

    return {result, lines, formatRejected};
  }

  function detectViewProfile(text, result) {
    const t = norm(text || '');
    if (/我的最愛/.test(t)) return {type:'favorites', label:'我的最愛', reliable:true, reason:'OCR 直接辨識到「我的最愛」'};
    if (/攻擊類型/.test(t)) return {type:'attack-type', label:'攻擊類型', reliable:true, reason:'OCR 直接辨識到「攻擊類型」'};

    const pCount = ['physicalAttack','physicalAttackPct','physicalDamagePct'].filter(k => result[k]).length;
    const mCount = ['magicAttack','magicAttackPct','magicDamagePct'].filter(k => result[k]).length;
    if (pCount >= 2 && mCount >= 2) return {type:'attack-type', label:'攻擊類型（推定）', reliable:true, reason:'物理／魔法兩組主能力同時存在，符合攻擊類型頁結構'};
    if ((pCount === 0 && mCount === 3) || (mCount === 0 && pCount === 3)) {
      return {type:'favorites', label:'我的最愛（推定）', reliable:false, reason:'只出現一組完整主能力，符合自訂最愛欄位特徵'};
    }
    return {type:'unknown', label:'未確定', reliable:false, reason:'無法由標題或欄位組合確定目前分頁'};
  }

  function calcRequiredKeys(type = els.attackTypeSelect.value, target = els.targetType.value) {
    if (type !== 'physical' && type !== 'magic') return [];
    if (target !== 'boss' && target !== 'normal') return [];
    const keys = type === 'physical'
      ? {attack:'physicalAttack', attackPct:'physicalAttackPct', damagePct:'physicalDamagePct'}
      : {attack:'magicAttack', attackPct:'magicAttackPct', damagePct:'magicDamagePct'};
    const req = [keys.attack, keys.attackPct, keys.damagePct, 'finalDamagePct'];
    if (target === 'boss') req.push('bossAttackPct');
    return req;
  }

  function calcReadiness() {
    const attackType=els.attackTypeSelect.value,targetType=els.targetType.value;
    const contextMissing=[];
    if (attackType !== 'physical' && attackType !== 'magic') contextMissing.push('attackType');
    if (targetType !== 'boss' && targetType !== 'normal') contextMissing.push('targetType');
    const req = calcRequiredKeys();
    const vals=currentValues();
    const missing = req.filter(k => vals[k] === null || vals[k] === undefined || vals[k] === '' || !Number.isFinite(Number(vals[k])));
    const skillRaw = els.skillDamage ? els.skillDamage.value.trim() : '';
    const skillOK = validSkill(skillRaw);
    // Skill damage is no longer a global readiness gate.  Only candidates whose
    // formula actually depends on it are marked pending at calculation time.
    return {required:req, missing, contextMissing, skillOK, ready:contextMissing.length === 0 && missing.length === 0};
  }

  function updateRecognitionSummary() {
    const count = FIELD_DEFS.filter(def => recognized[def.key]).length;
    const low = FIELD_DEFS.filter(def => recognized[def.key] && recognized[def.key].confidence < 75).length;
    const ready = calcReadiness();
    const notice=$('characterOcrReviewNotice');
    const type=els.attackTypeSelect.value;
    const applicable=FIELD_DEFS.filter(def=>def.group==='common'||def.group===type);
    const missing=applicable.filter(def=>activeCharacterCell(def.key).availability!=='KNOWN');
    const missingKeys=new Set(missing.map(def=>def.key));
    const hasOcrText=Boolean(els.rawText.textContent.trim());
    notice.hidden=!hasOcrText||!missing.length;
    $('characterOcrFillMissing').dataset.field=missing[0]?.key||'';
    if(!notice.hidden){
      const text=missing.length===applicable.length
        ? '這張圖片未辨識出可用的角色能力，請手動輸入，或換一張清楚的截圖。'
        : `請核對原圖並手動補填：${missing.map(def=>def.name).join('、')}。`;
      const message=$('characterOcrReviewText');
      if(message.textContent!==text) message.textContent=text;
    }
    for(const input of els.fieldsGrid.querySelectorAll('[data-field]')){
      const needsFill=hasOcrText&&missingKeys.has(input.dataset.field);
      input.closest('.field-card').classList.toggle('character-ocr-missing-field',needsFill);
      if(needsFill) input.setAttribute('aria-invalid','true');
      else input.removeAttribute('aria-invalid');
    }
    const profile = currentViewProfile?.label || '未確定';
    if (ready.ready) {
      els.recognitionSummary.textContent = `${profile} · 已辨識 ${count}/${FIELD_DEFS.length} · 目前公式 ${ready.required.length}/${ready.required.length} 可計算 ✓${low ? ` · ${low} 項待確認` : ''}`;
    } else {
      const names = [...ready.contextMissing,...ready.missing].map(k => k==='job'?'職業':(FIELD_DEFS.find(d => d.key === k)?.name || k)).join('、');
      els.recognitionSummary.textContent = `${profile} · 已辨識 ${count}/${FIELD_DEFS.length} · 尚缺：${names}${low ? ` · ${low} 項待確認` : ''}`;
    }
  }

  function inferPrimaryAttackType(result) {
    const p = Number(result.physicalAttack?.value);
    const m = Number(result.magicAttack?.value);
    const profile = currentViewProfile?.type;
    const pComplete = ['physicalAttack','physicalAttackPct','physicalDamagePct'].every(k => Number.isFinite(Number(result[k]?.value)));
    const mComplete = ['magicAttack','magicAttackPct','magicDamagePct'].every(k => Number.isFinite(Number(result[k]?.value)));
    if (profile === 'favorites') {
      if (mComplete && !pComplete) return {type:'magic', reliable:true, reason:'我的最愛中已辨識完整魔法三欄；物理三欄未列出'};
      if (pComplete && !mComplete) return {type:'physical', reliable:true, reason:'我的最愛中已辨識完整物理三欄；魔法三欄未列出'};
    }
    if (Number.isFinite(p) && Number.isFinite(m)) {
      if (m > p * 1.08) return {type:'magic', reliable:true, reason:`魔法攻擊力 ${formatNumber(m)} 高於物理攻擊力 ${formatNumber(p)}`};
      if (p > m * 1.08) return {type:'physical', reliable:true, reason:`物理攻擊力 ${formatNumber(p)} 高於魔法攻擊力 ${formatNumber(m)}`};
      return {type: m >= p ? 'magic' : 'physical', reliable:false, reason:'兩種攻擊力數值接近，請人工確認主要攻擊類型'};
    }
    if (Number.isFinite(m) && !Number.isFinite(p)) {
      const pp = Number(result.physicalAttackPct?.value), pd = Number(result.physicalDamagePct?.value);
      const mp = Number(result.magicAttackPct?.value), md = Number(result.magicDamagePct?.value);
      if (Number.isFinite(pp) && Number.isFinite(pd) && Number.isFinite(mp) && Number.isFinite(md) && pp > mp*1.5 && pd > md*1.5) {
        return {type:'physical', reliable:false, reason:'物理攻擊力純數值仍缺失，但物攻%／物傷明顯高於魔法組；暫選物理，請確認'};
      }
      return {type:'magic', reliable:false, reason:'只成功辨識到魔法攻擊力；請確認物理攻擊力是否漏辨識'};
    }
    if (Number.isFinite(p) && !Number.isFinite(m)) {
      const pp = Number(result.physicalAttackPct?.value), pd = Number(result.physicalDamagePct?.value);
      const mp = Number(result.magicAttackPct?.value), md = Number(result.magicDamagePct?.value);
      if (Number.isFinite(pp) && Number.isFinite(pd) && Number.isFinite(mp) && Number.isFinite(md) && mp > pp*1.5 && md > pd*1.5) {
        return {type:'magic', reliable:false, reason:'魔法攻擊力純數值仍缺失，但魔攻%／魔傷明顯高於物理組；暫選魔法，請確認'};
      }
      return {type:'physical', reliable:false, reason:'只成功辨識到物理攻擊力；請確認魔法攻擊力是否漏辨識'};
    }
    return {type:'magic', reliable:false, reason:'未能由攻擊力判斷，請手動選擇'};
  }

  function formatNumber(n) { return Number(n).toLocaleString('zh-TW', {maximumFractionDigits:2}); }

  // v0.16.40 D1：所有 Tesseract worker 共用固定的本機 runtime assets。
  // 這只 localize dependency path；不改 languages、OEM、OCR parameters 或辨識流程。
  const LOCAL_TESSERACT_OPTIONS = Object.freeze({
    workerPath: new URL('./vendor/tesseract/runtime/worker.min.js', document.baseURI).href,
    corePath: new URL('./vendor/tesseract/core/', document.baseURI).href,
    langPath: new URL('./vendor/tesseract/lang/', document.baseURI).href,
  });

  async function ensureWorker() {
    battleTraceCounter('ensureWorkerCalls');
    if (worker) return worker;
    if (!window.Tesseract) throw new Error('Tesseract.js 載入失敗。請確認網路連線後重新整理頁面。');
    battleTraceCounter('createWorker');
    worker = await battleTraceAwait('Tesseract general worker initialization',()=>Tesseract.createWorker(['chi_tra','eng'], 1, {
      ...LOCAL_TESSERACT_OPTIONS,
      logger: m => {
        const statusMap = {
          'loading tesseract core':'載入 OCR 核心', 'initializing tesseract':'初始化 OCR',
          'loading language traineddata':'下載繁體中文模型', 'initializing api':'初始化語言模型',
          'recognizing text': activeOCRMode === 'battle' ? '辨識戰鬥分析' : '辨識角色能力值'
        };
        const label = statusMap[m.status] || m.status || '處理中…';
        const progress = Number(m.progress || 0);
        if (activeOCRMode === 'battle') {
          setBattleStatus(`${label} ${Math.round(progress*100)}%`, 'working');
        } else {
          setProgress(label, progress);
        }
      }
    }));
    await battleTraceAwait('Tesseract general worker parameters',()=>worker.setParameters({ tessedit_pageseg_mode: '6', preserve_interword_spaces: '1' }));
    return worker;
  }

  // v0.14.27：Battle 數值最後救援使用 eng-only worker。
  // 主 worker 同時載入 chi_tra + eng，對大多數表格很好；但實機證明少數非常乾淨的數字列仍可能在 mixed-language 模型下整列失敗。
  // 這個 worker 採 lazy init，只有 numeric rescue 真正需要時才建立，避免正常 Session 增加啟動成本。
  async function ensureBattleStructuredShadowWorker() {
    if (structuredShadowWorker) return structuredShadowWorker;
    if (!window.Tesseract) throw new Error('Tesseract.js 載入失敗。請確認網路連線後重新整理頁面。');
    battleTraceCounter('createWorker');
    structuredShadowWorker = await battleTraceAwait('P-OCR51 structured lane-B worker initialization',()=>Tesseract.createWorker(['chi_tra','eng'], 1, {
      ...LOCAL_TESSERACT_OPTIONS,
      // Secondary production lane stays silent: the primary worker owns progress UI.
      logger: ()=>{}
    }));
    await battleTraceAwait('P-OCR51 structured lane-B worker parameters',()=>structuredShadowWorker.setParameters({
      tessedit_pageseg_mode:'6',
      tessedit_char_whitelist:'',
      preserve_interword_spaces:'1'
    }));
    return structuredShadowWorker;
  }



  async function ensureBattleStructuredThirdWorker() {
    if (structuredThirdWorker) return structuredThirdWorker;
    if (!window.Tesseract) throw new Error('Tesseract.js 載入失敗。請確認網路連線後重新整理頁面。');
    battleTraceCounter('createWorker');
    structuredThirdWorker = await battleTraceAwait('P-OCR51 structured lane-C worker initialization',()=>Tesseract.createWorker(['chi_tra','eng'], 1, {
      ...LOCAL_TESSERACT_OPTIONS,
      logger: ()=>{}
    }));
    await battleTraceAwait('P-OCR51 structured lane-C worker parameters',()=>structuredThirdWorker.setParameters({
      tessedit_pageseg_mode:'6',
      tessedit_char_whitelist:'',
      preserve_interword_spaces:'1'
    }));
    return structuredThirdWorker;
  }


  async function ensureBattleNumericWorker() {
    battleTraceCounter('ensureBattleNumericWorkerCalls');
    if (numericWorker) return numericWorker;
    if (!window.Tesseract) throw new Error('Tesseract.js 載入失敗。請確認網路連線後重新整理頁面。');
    battleTraceCounter('createWorker');
    numericWorker = await battleTraceAwait('Tesseract numeric worker initialization',()=>Tesseract.createWorker(['eng'], 1, {
      ...LOCAL_TESSERACT_OPTIONS,
      logger: m => {
        if (activeOCRMode !== 'battle') return;
        if (m.status === 'loading language traineddata') setBattleStatus(`載入數值救援模型 ${Math.round(Number(m.progress||0)*100)}%`,'working');
      }
    }));
    await battleTraceAwait('Tesseract numeric worker parameters',()=>numericWorker.setParameters({
      tessedit_pageseg_mode:'7',
      tessedit_char_whitelist:'0123456789.,KMBTkmbt- ',
      preserve_interword_spaces:'1',
      classify_enable_learning:'0',
      classify_enable_adaptive_matcher:'0',
      user_defined_dpi:'300'
    }));
    return numericWorker;
  }

  // v0.13.0：Tesseract 名稱 worker 仍保留，作 Hybrid OCR 的相容／備援引擎。
  // 實測同一批影片截圖時，chi_tra-only 對小型繁中技能名稱的單行辨識比混合英語模型穩；
  // worker 採 lazy init，只在 Battle Session 名稱階段建立。
  async function ensureNameWorker() {
    battleTraceCounter('ensureNameWorkerCalls');
    if (nameWorker) return nameWorker;
    if (!window.Tesseract) throw new Error('Tesseract.js 載入失敗。請確認網路連線後重新整理頁面。');
    battleTraceCounter('createWorker');
    nameWorker = await battleTraceAwait('Tesseract name worker initialization',()=>Tesseract.createWorker(['chi_tra'], 1, {
      ...LOCAL_TESSERACT_OPTIONS,
      logger: m => {
        if (activeOCRMode !== 'battle') return;
        if (m.status === 'loading language traineddata') setBattleStatus(`載入技能名稱繁中模型 ${Math.round(Number(m.progress||0)*100)}%`, 'working');
      }
    }));
    await battleTraceAwait('Tesseract name worker parameters',()=>nameWorker.setParameters({
      tessedit_pageseg_mode:'6',
      preserve_interword_spaces:'1',
      classify_enable_learning:'0',
      classify_enable_adaptive_matcher:'0',
      user_defined_dpi:'300'
    }));
    return nameWorker;
  }

  function battleNameEngineMode() {
    return els.battleNameEngineMode?.value === 'tesseract' ? 'tesseract' : 'hybrid';
  }

  function battleNameAssistMode() {
    return els.battleNameAssistMode?.value === 'ocr-only' ? 'ocr-only' : 'assisted';
  }

  function battleOcrOnlyMode() {
    return battleNameAssistMode()==='ocr-only';
  }

  function setBattleNameEngineStatus(message,state='neutral') {
    if (!els.battleNameEngineStatus) return;
    els.battleNameEngineStatus.className=`battle-name-engine-status ${state}`;
    els.battleNameEngineStatus.textContent=message;
  }

  // v0.13.0：官方 PaddleOCR.js 於瀏覽器內直接執行 PP-OCRv5。
  // 只用於「技能名稱裁圖」，不碰既有 Battle Session 數值 OCR。載入失敗時自動回到 Tesseract。
  async function ensurePaddleNameOCR() {
    if (battleNameEngineMode()==='tesseract') return null;
    if (paddleNameOCR) return paddleNameOCR;
    if (paddleNameOCRUnavailable) return null;
    if (paddleNameOCRInitPromise) return paddleNameOCRInitPromise;
    paddleNameOCRInitPromise=(async()=>{
      try {
        if (location.protocol==='file:') {
          throw new Error('目前以 file:// 本機檔案開啟；PaddleOCR.js 模型需要由 Web origin 取得資源，因此本次實際只能使用 Tesseract。正式 HTTPS 網站環境可啟用 PP-OCRv5。');
        }
        setBattleNameEngineStatus('正在載入 PP-OCRv5 瀏覽器模型；第一次使用可能需要一些時間…','working');
        const mod=await battleTraceAwait('Paddle initialization: module import',()=>import(PADDLE_OCR_MODULE_URL));
        const PaddleOCR=mod?.PaddleOCR;
        if (!PaddleOCR?.create) throw new Error('PaddleOCR.js 模組格式不符');
        try {
          paddleNameOCR=await battleTraceAwait('Paddle initialization: backend auto',()=>PaddleOCR.create({
            lang:'ch', ocrVersion:'PP-OCRv5',
            textDetectionBatchSize:4, textRecognitionBatchSize:8,
            textDetectionModelName:'PP-OCRv5_mobile_det', textDetectionModelAsset:{url:PADDLE_OCR_DET_MODEL_URL},
            textRecognitionModelName:'PP-OCRv5_mobile_rec', textRecognitionModelAsset:{url:PADDLE_OCR_REC_MODEL_URL},
            ortOptions:{backend:'auto',wasmPaths:PADDLE_OCR_WASM_PATH}
          }));
        } catch (firstError) {
          // WebGPU / auto 在部分瀏覽器或 file:// 測試環境可能不可用；再以 WASM 重試一次。
          paddleNameOCR=await battleTraceAwait('Paddle initialization: WASM fallback',()=>PaddleOCR.create({
            lang:'ch', ocrVersion:'PP-OCRv5',
            textDetectionBatchSize:4, textRecognitionBatchSize:8,
            textDetectionModelName:'PP-OCRv5_mobile_det', textDetectionModelAsset:{url:PADDLE_OCR_DET_MODEL_URL},
            textRecognitionModelName:'PP-OCRv5_mobile_rec', textRecognitionModelAsset:{url:PADDLE_OCR_REC_MODEL_URL},
            ortOptions:{backend:'wasm',wasmPaths:PADDLE_OCR_WASM_PATH,numThreads:1,simd:true}
          }));
        }
        setBattleNameEngineStatus('PP-OCRv5 已啟用：技能名稱採 Hybrid OCR；數值仍使用既有穩定流程。','ok');
        return paddleNameOCR;
      } catch (error) {
        console.warn('[GMSM] PaddleOCR.js unavailable; fallback to Tesseract.',error);
        paddleNameOCRUnavailable=true;
        paddleNameOCR=null;
        setBattleNameEngineStatus(`PP-OCRv5 載入失敗，已自動使用 Tesseract 備援：${error?.message||error}`,'warn');
        return null;
      } finally {
        paddleNameOCRInitPromise=null;
      }
    })();
    return paddleNameOCRInitPromise;
  }

  function paddleResultToBattleCandidates(result,origin='paddleocr-v5') {
    const items=(result?.items||[]).map(item=>({
      text:normalizeBattleNameDisplay(parseBattleNameOnlyText(item?.text||'') || item?.text||''),
      score:Number(item?.score||0),
      poly:item?.poly||null
    })).filter(x=>x.text && x.text!=='未辨識技能名稱');
    if (!items.length) return [];
    // 名稱裁圖理論上只有一行；若 detector 切成多段，依 x 方向合併後也保留單段候選。
    const byX=[...items].sort((a,b)=>{
      const ax=Array.isArray(a.poly)?Math.min(...a.poly.map(p=>Number(p?.[0]??0))):0;
      const bx=Array.isArray(b.poly)?Math.min(...b.poly.map(p=>Number(p?.[0]??0))):0;
      return ax-bx;
    });
    const joined=normalizeBattleNameDisplay(byX.map(x=>x.text).join(' '));
    const joinedScore=byX.reduce((sum,x)=>sum+x.score,0)/Math.max(1,byX.length);
    const candidates=[...items.map(x=>({name:x.text,confidence:x.score*100,origin}))];
    if (joined && byX.length>1) candidates.push({name:joined,confidence:joinedScore*100,origin:`${origin}-joined`});
    const seen=new Map();
    for (const c of candidates) {
      const key=normalizeBattleNameLoose(c.name); if (!key) continue;
      const prev=seen.get(key);
      if (!prev || battleNameCandidateScore(c.name,c.confidence)>battleNameCandidateScore(prev.name,prev.confidence)) seen.set(key,c);
    }
    return [...seen.values()].sort((a,b)=>battleNameCandidateScore(b.name,b.confidence)-battleNameCandidateScore(a.name,a.confidence) || b.confidence-a.confidence);
  }

  function paddleResultToBattleName(result) {
    return paddleResultToBattleCandidates(result)[0]||null;
  }

  function battlePaddleCandidateWeak(candidate) {
    if (!candidate?.name) return true;
    const name=normalizeBattleNameDisplay(candidate.name);
    const cjk=(name.match(/[\u3400-\u9fff]/g)||[]).length;
    const letters=(name.match(/[A-Za-z]/g)||[]).length;
    const anomaly=battleNameAnomaly(name);
    const conf=Number(candidate.confidence||0);
    if (!name || normalizeBattleNameLoose(name).length<=1) return true;
    if (cjk===0 && letters<=2) return true;
    if (cjk<=1 && name.length<=5) return true;
    if (anomaly.suspicious && conf<72) return true;
    if (battleNameQuality(name)<5 && conf<70) return true;
    return conf<24;
  }

  // v0.14.9：技能圖示本身的高彩度區不一定從圖示頂端開始。
  // 例如紅黑／灰階 icon 可能讓 detectBattleRowBands() 的 band.top 比真正技能名稱低 20~35px，
  // 若名稱 ROI 只跟著 band.top，短技能名稱就可能被整行裁掉。這裡改在名稱欄本身搜尋「中性深色文字線」。
  // 只依 UI 幾何與像素特徵找文字，不使用任何技能名稱或職業資料。
  function battleNameTextLineRect(panel,band,sourceImage=battleImage) {
    if (!panel || !band || !sourceImage) return null;
    const W=panel.w;
    const imgW=Number(sourceImage.naturalWidth||sourceImage.width||0), imgH=Number(sourceImage.naturalHeight||sourceImage.height||0);
    if (!imgW || !imgH) return null;
    const scan=clipBattleRectForImage({
      x:panel.x+W*0.096,
      y:Math.max(panel.headerBottom,band.center-W*0.058),
      w:W*0.220,
      h:W*0.058
    },sourceImage);
    if (scan.w<8 || scan.h<8) return null;
    try {
      const c=document.createElement('canvas');
      c.width=Math.max(1,Math.round(scan.w)); c.height=Math.max(1,Math.round(scan.h));
      const ctx=c.getContext('2d',{willReadFrequently:true});
      ctx.drawImage(sourceImage,scan.x,scan.y,scan.w,scan.h,0,0,c.width,c.height);
      const d=ctx.getImageData(0,0,c.width,c.height).data;
      const counts=new Float32Array(c.height);
      for (let y=0;y<c.height;y++) {
        let n=0;
        for (let x=0;x<c.width;x++) {
          const i=(y*c.width+x)*4, r=d[i],g=d[i+1],b=d[i+2];
          const mx=Math.max(r,g,b),mn=Math.min(r,g,b);
          // 技能名稱為灰黑字；排除橘色佔有率、藍色進度條與高彩度圖示殘影。
          if (mx<190 && mn<170 && mx-mn<34) n++;
        }
        counts[y]=n;
      }
      // 三列平滑，避免繁中字筆畫上下斷裂造成多個小 group。
      const smooth=new Float32Array(c.height);
      for (let y=0;y<c.height;y++) smooth[y]=(counts[Math.max(0,y-1)]+counts[y]+counts[Math.min(c.height-1,y+1)])/3;
      const threshold=Math.max(2.4,c.width*0.010);
      const groups=[]; let start=-1,lastOn=-1;
      for (let y=0;y<=c.height;y++) {
        const on=y<c.height && smooth[y]>=threshold;
        if (on) { if (start<0) start=y; lastOn=y; continue; }
        // 允許文字筆畫中間 1px 空洞。
        if (start>=0 && y<c.height && y-lastOn<=2) continue;
        if (start>=0) {
          const end=lastOn, height=end-start+1;
          if (height>=3) {
            let ink=0; for (let yy=start;yy<=end;yy++) ink+=counts[yy];
            const cy=(start+end)/2;
            // 技能名稱通常在 band.center 上方；同等 ink 時偏好靠近 center-W*0.030 的文字線。
            const target=(band.center-scan.y)-W*0.030;
            const distance=Math.abs(cy-target);
            groups.push({start,end,height,ink,score:ink-distance*0.45});
          }
          start=-1; lastOn=-1;
        }
      }
      if (!groups.length) return null;
      groups.sort((a,b)=>b.score-a.score || b.ink-a.ink);
      const best=groups[0];
      const padY=Math.max(4,Math.round(W*0.006));
      return clipBattleRectForImage({
        x:panel.x+W*0.096,
        y:scan.y+best.start-padY,
        w:W*0.224,
        h:Math.max(W*0.031,best.height+padY*2)
      },sourceImage);
    } catch (error) {
      console.warn('[GMSM] battle name text-line detector failed; use geometry fallback.',error);
      return null;
    }
  }

  function battleNameAdaptiveRects(panel,band,sourceImage=battleImage) {
    const W=panel.w;
    const h=Math.max(W*0.027,Math.min(W*0.042,(band.bottom-band.top)*0.72));
    const detected=battleNameTextLineRect(panel,band,sourceImage);
    // 主裁切仍保留 v0.12.7 的穩定座標。弱列的救援則同時使用：
    // 1) 名稱欄像素自動找出的文字線；2) 以 band.center 為基準的幾何 fallback；3) 較寬 soft crop。
    // 這特別處理「icon 彩色像素 band.top 偏低，名稱其實在 band.top 上方」的列。
    const raw=[
      {key:'primary-gray',variant:'gray',rect:battleNameOnlyRectFromBand(panel,band,sourceImage),primary:true},
      ...(detected?[{key:'line-raw',variant:'raw',rect:detected},{key:'line-gray',variant:'gray',rect:detected}]:[]),
      {key:'center-raw',variant:'raw',rect:{x:panel.x+W*0.096,y:Math.max(panel.headerBottom,band.center-W*0.041),w:W*0.205,h:W*0.038}},
      {key:'wide-soft',variant:'soft',rect:{x:panel.x+W*0.090,y:Math.max(panel.headerBottom,band.center-W*0.046),w:W*0.250,h:W*0.046}}
    ];
    const seen=new Set(),out=[];
    for (const x of raw) {
      const rect=clipBattleRectForImage(x.rect,sourceImage);
      if (rect.w<=4||rect.h<=4) continue;
      const k=[Math.round(rect.x),Math.round(rect.y),Math.round(rect.w),Math.round(rect.h),x.variant].join(':');
      if (seen.has(k)) continue; seen.add(k); out.push({...x,rect});
    }
    return out;
  }

  function aggregatePaddleAdaptiveCandidates(candidates=[]) {
    const groups=new Map();
    for (const c of candidates) {
      const name=normalizeBattleNameDisplay(c?.name||'');
      const key=normalizeBattleNameLoose(name); if (!key) continue;
      const prev=groups.get(key)||{name,confidence:0,origins:new Set(),cropKeys:new Set(),count:0,maxConfidence:0};
      prev.count++;
      prev.origins.add(c.origin||'paddleocr-v5');
      if (c.cropKey) prev.cropKeys.add(c.cropKey);
      prev.maxConfidence=Math.max(prev.maxConfidence,Number(c.confidence||0));
      prev.confidence=Math.max(prev.confidence,Number(c.confidence||0));
      groups.set(key,prev);
    }
    const out=[...groups.values()].map(g=>{
      const agreement=Math.max(0,g.cropKeys.size-1);
      const anomaly=battleNameAnomaly(g.name);
      const quality=battleNameQuality(g.name);
      const aggregateScore=battleNameCandidateScore(g.name,g.maxConfidence)+Math.min(8,agreement*3.5)+(anomaly.suspicious?0:Math.min(3,agreement));
      return {name:g.name,confidence:g.maxConfidence,origin:g.cropKeys.size>1?'paddleocr-v5-adaptive-consensus':'paddleocr-v5',cropSupport:g.cropKeys.size,aggregateScore,quality,anomaly};
    });
    return out.sort((a,b)=>b.aggregateScore-a.aggregateScore || b.cropSupport-a.cropSupport || b.confidence-a.confidence || b.quality-a.quality);
  }

  async function recognizeBattleNamesPaddleBatch(panel,bands) {
    if (battleNameEngineMode()==='tesseract' || !panel || !bands?.length) return bands?.map(()=>null)||[];
    const ocr=await ensurePaddleNameOCR();
    if (!ocr) return bands.map(()=>null);
    try {
      // Pass 1：沿用既有穩定主裁切；只有弱列才進 Pass 2，避免把整場 OCR 時間乘上 3~4 倍。
      const primarySpecs=bands.map(b=>battleNameAdaptiveRects(panel,b)[0]||{key:'primary-gray',variant:'gray',rect:battleNameOnlyRectFromBand(panel,b),primary:true});
      const primaryCanvases=primarySpecs.map(spec=>makeBattleNameOCRCanvas(spec.rect,spec.variant));
      battleTraceCounter('adaptiveRoiAttempts',primaryCanvases.length);
      battleTraceCounter('preprocessingVariants',primaryCanvases.length);
      primaryCanvases.forEach((_,rowIndex)=>{ battleTraceRowCounter('adaptiveRoiAttemptsByRow',rowIndex); battleTraceRowCounter('preprocessingVariantsByRow',rowIndex); });
      setBattleNameEngineStatus(`PP-OCRv5 正在辨識 ${primaryCanvases.length} 個技能名稱…`,'working');
      battleTraceCounter('paddleInference');
      const primaryResults=await battleTraceAwait('Paddle name OCR: primary batch',()=>ocr.predict(primaryCanvases,{
        textRecScoreThresh:0.10,
        textDetLimitSideLen:1080,
        textDetLimitType:'max'
      }),{rowCount:primaryCanvases.length,pass:'primary'});
      const packs=bands.map((band,i)=>({candidates:[],diagnostics:[],adaptiveUsed:false}));
      for (let i=0;i<bands.length;i++) {
        const spec=primarySpecs[i]||battleNameAdaptiveRects(panel,bands[i])[0];
        const list=paddleResultToBattleCandidates(primaryResults?.[i],`paddleocr-v5:${spec?.key||'primary'}`);
        for (const c of list) packs[i].candidates.push({...c,cropKey:spec?.key||'primary'});
        packs[i].diagnostics.push({key:spec?.key||'primary',variant:spec?.variant||'gray',rect:spec?.rect||battleNameOnlyRectFromBand(panel,bands[i]),candidate:list[0]||null,rescue:false});
      }

      const rescueJobs=[];
      for (let i=0;i<bands.length;i++) {
        const best=aggregatePaddleAdaptiveCandidates(packs[i].candidates)[0]||null;
        if (!battlePaddleCandidateWeak(best)) continue;
        const specs=battleNameAdaptiveRects(panel,bands[i]).slice(1);
        for (const spec of specs) {
          const canvas=makeBattleNameOCRCanvas(spec.rect,spec.variant);
          if (canvas) rescueJobs.push({rowIndex:i,spec,canvas});
        }
        packs[i].adaptiveUsed=specs.length>0;
      }

      if (rescueJobs.length) {
        battleTraceCounter('adaptiveRoiAttempts',rescueJobs.length);
        battleTraceCounter('preprocessingVariants',rescueJobs.length);
        rescueJobs.forEach(job=>{ battleTraceRowCounter('adaptiveRoiAttemptsByRow',job.rowIndex); battleTraceRowCounter('preprocessingVariantsByRow',job.rowIndex); });
        setBattleNameEngineStatus(`PP-OCRv5 主裁切完成；正在對 ${new Set(rescueJobs.map(x=>x.rowIndex)).size} 個弱列做自適應裁切補強…`,'working');
        try {
          battleTraceCounter('paddleInference');
          const rescueResults=await battleTraceAwait('Paddle name OCR: adaptive rescue batch',()=>ocr.predict(rescueJobs.map(x=>x.canvas),{
            textRecScoreThresh:0.05,
            textDetLimitSideLen:1280,
            textDetLimitType:'max',
            textDetThresh:0.18,
            textDetBoxThresh:0.28,
            textDetUnclipRatio:1.35
          }),{rowCount:rescueJobs.length,pass:'adaptive-rescue'});
          rescueJobs.forEach((job,j)=>{
            const list=paddleResultToBattleCandidates(rescueResults?.[j],`paddleocr-v5:${job.spec.key}`);
            for (const c of list) packs[job.rowIndex].candidates.push({...c,cropKey:job.spec.key});
            packs[job.rowIndex].diagnostics.push({key:job.spec.key,variant:job.spec.variant,rect:job.spec.rect,candidate:list[0]||null,rescue:true});
          });
        } catch (rescueError) {
          // Adaptive rescue 是加分路徑；即使第二批因某張 crop / backend 失敗，也絕不丟掉第一批 PP-OCRv5 結果。
          console.warn('[GMSM] PaddleOCR adaptive ROI rescue failed; keep primary pass.',rescueError);
          rescueJobs.forEach(job=>packs[job.rowIndex].diagnostics.push({key:job.spec.key,variant:job.spec.variant,rect:job.spec.rect,candidate:null,rescue:true,error:String(rescueError?.message||rescueError)}));
        }
      }

      let adaptiveRows=0,usable=0;
      const parsed=packs.map(pack=>{
        const ranked=aggregatePaddleAdaptiveCandidates(pack.candidates).slice(0,8);
        const best=ranked[0]||null;
        if (best) usable++;
        if (pack.adaptiveUsed) adaptiveRows++;
        return {best,candidates:ranked,diagnostics:pack.diagnostics,adaptiveUsed:pack.adaptiveUsed};
      });
      setBattleNameEngineStatus(`PP-OCRv5 已完成本張圖片：取得 ${usable}/${bands.length} 個名稱候選${adaptiveRows?`；其中 ${adaptiveRows} 列啟用自適應 ROI 補強`:''}。將與 Tesseract／技能字典交叉比對。`,'ok');
      return parsed;
    } catch (error) {
      console.warn('[GMSM] PaddleOCR predict failed; keep Tesseract result.',error);
      setBattleNameEngineStatus(`PP-OCRv5 本次辨識失敗，已保留 Tesseract 結果：${error?.message||error}`,'warn');
      return bands.map(()=>null);
    }
  }

  async function recognize() {
    hideError();
    if (!image) return;
    els.recognizeBtn.disabled = true;
    let failure=false,completed=false;
    try {
      prepareOCRCanvas();
      activeOCRMode = 'ability';
      setProgress('準備 OCR…',0.02);
      const w = await ensureWorker();
      if(cancelRequested)return;
      const ret = await w.recognize(els.ocrCanvas,{}, {text:true,blocks:true});
      if(cancelRequested)return;
      const locatedRects=detectedPanel?locateAbilityValueRects(ret.data.blocks,els.ocrCanvas,getCropRect()):new Map();
      const text = ret.data.text || '';
      const parsed = parseOCR(text);
      recognized = parsed.result;
      const provisionalProfile = detectViewProfile(text, recognized);
      currentViewProfile = provisionalProfile;

      const allMainKeys = ['physicalAttack','physicalAttackPct','physicalDamagePct','magicAttack','magicAttackPct','magicDamagePct'];
      const physicalMain = ['physicalAttack','physicalAttackPct','physicalDamagePct'];
      const magicMain = ['magicAttack','magicAttackPct','magicDamagePct'];
      let mainKeys = allMainKeys;
      const manualType=manualAttackTypeCell?.value?.toLowerCase();
      if (manualType==='physical'||manualType==='magic') {
        mainKeys=manualType==='physical'?physicalMain:magicMain;
      } else if (provisionalProfile.type === 'favorites') {
        const pc = physicalMain.filter(k => recognized[k]).length;
        const mc = magicMain.filter(k => recognized[k]).length;
        mainKeys = mc >= pc ? magicMain : physicalMain;
      }
      const allKeys = FIELD_DEFS.map(x => x.key);
      const missingMain = mainKeys.filter(k => !recognized[k]);
      const lowAny = allKeys.some(k => (!manualType || !allMainKeys.includes(k) || mainKeys.includes(k)) &&
        recognized[k] && recognized[k].confidence < 90);
      let supplementalText = '';

      // v0.8 Anchor 模式會在缺欄／低信心時以同一面板基準、不同擴張範圍再跑一次。
      // Legacy 小視窗仍固定雙 OCR，保留 v0.5 相容性。
      if ((!detectedPanel && isSmallSource()) || missingMain.length || lowAny) {
        setProgress(detectedPanel ? 'Anchor 補強辨識（第二 OCR）…' : (isSmallSource() ? '小視窗補強辨識（第二 OCR）…' : '補強辨識低信心欄位…'), 0.80);
        const detailCanvas = makeFullStatsCanvas();
        if (detailCanvas) {
          const supplemental = await w.recognize(detailCanvas);
          if(cancelRequested)return;
          supplementalText = supplemental.data.text || '';
          const parsed2 = parseOCR(supplementalText).result;
          for (const key of allKeys) {
            const a = recognized[key], b = parsed2[key];
            if (!a && b) {
              recognized[key] = {...b, confidence:Math.min(b.confidence, 94), source:`補強 OCR：${b.source}`};
              continue;
            }
            if (!a || !b) continue;
            if (Number(a.value) === Number(b.value)) {
              recognized[key] = {...a, confidence:Math.min(98, Math.max(a.confidence, b.confidence) + 2), source:`雙 OCR 一致：${a.source}`};
              continue;
            }
            // v0.16.32：第二 OCR 若只是低信心／順序推定值，不能反過來把主 OCR 的高信心標籤值降成待確認。
            // 這可避免窄面板補強 crop 跨列時，把「無視防禦率 26%」與下一列「道具掉落率 14%」混成衝突。
            const supplementalIsWeakStructure=Number(b.confidence||0)<75 || ['row-order','neighbor','leading-row'].includes(String(b.method||''));
            if (Number(a.confidence||0)>=90 && supplementalIsWeakStructure) {
              recognized[key] = {...a, confidence:Math.min(98,Math.max(Number(a.confidence||0),94)), source:`主 OCR 高信心保留；補強僅弱結構候選=${b.value}`};
            } else {
              recognized[key] = markAbilityReview(a,b.value,`雙 OCR 不一致：主=${a.value}；補強=${b.value}`);
            }
          }
        }
      }

      // 攻擊類型檢查六個主能力；我的最愛只補目前實際出現的主攻三欄。
      const stillMissingMain = mainKeys.filter(k => !recognized[k]);
      let attackSupplementText = '';
      if (stillMissingMain.length) {
        setProgress(`攻擊六列專用補強（缺 ${stillMissingMain.length} 欄）…`, 0.90);
        const attackCanvas = makeAttackRowsCanvas();
        if (attackCanvas) {
          const supplemental = await w.recognize(attackCanvas);
          if(cancelRequested)return;
          attackSupplementText = supplemental.data.text || '';
          const parsed3 = parseOCR(attackSupplementText).result;
          for (const key of mainKeys) {
            if (!recognized[key] && parsed3[key]) {
              recognized[key] = {...parsed3[key], confidence:Math.min(parsed3[key].confidence, 92), source:`攻擊區補強 OCR：${parsed3[key].source}`};
            }
          }
        }
      }

      // v0.12.1：對純整數的重要欄位做單列數字 OCR 驗證，降低 9/0、8/3 等單字元誤讀。
      let focusedNumberNotes=[];
      if (detectedPanel) {
        setProgress('重要數值欄專用驗證…',0.96);
        focusedNumberNotes=await verifyAbilityFields(w,[text,supplementalText,attackSupplementText].filter(Boolean),locatedRects);
        if(cancelRequested)return;
      }

      const reviewKeys=allKeys.filter(key=>recognized[key]?.reviewValues?.length);
      if (reviewKeys.length && detectedPanel) {
        setProgress('核對有歧異的角色能力…',0.98);
        try {
          const reviewCanvas=enhanceRectToCanvas(getCropRect(),2100,1.08);
          const reviewPass=await w.recognize(reviewCanvas);
          const reviewResults=parseOCR(reviewPass.data.text||'').result;
          for (const key of reviewKeys) {
            const current=recognized[key];
            const candidate=reviewResults[key];
            if (candidate?.method!=='label'||candidate.confidence<90||!current.reviewValues.includes(candidate.value)) continue;
            // A clear label with a matching prior reading resolves a two-value disagreement.
            if (current.reviewValues.length!==2) continue;
            const {reviewValues,...record}=current;
            recognized[key]={...record,...candidate,source:`角色面板複讀一致：${candidate.source}`};
            focusedNumberNotes.push(`${key}: 角色面板複讀確認 ${candidate.value}`);
          }
        } catch (error) {
          focusedNumberNotes.push(`角色面板複讀失敗：${error?.message||error}`);
        }
      }

      if(cancelRequested)return;
      const profileText = [text, supplementalText, attackSupplementText].filter(Boolean).join('\n');
      currentViewProfile = detectViewProfile(profileText, recognized);
      applyOcrCharacterCells(recognized);
      if (els.viewProfileStatus) {
        els.viewProfileStatus.textContent = `畫面 Profile：${currentViewProfile.label}${currentViewProfile.reliable ? ' ✓' : ' ⚠'} · ${currentViewProfile.reason}`;
      }

      const inferred = inferPrimaryAttackType(recognized);
      inferredAttackType=inferred.reliable?inferred.type:null;
      els.attackTypeSelect.value=manualType||inferredAttackType||'';
      window.GMSMMenuPickerV01?.refresh(els.attackTypeSelect);
      const selected=els.attackTypeSelect.value;
      els.attackTypeStatus.textContent=selected
        ? `${manualType?'手動選擇':'已辨識'}：${selected==='magic'?'魔法':'物理'}`
        : '請選擇物理或魔法';
      els.attackTypeHint.textContent=inferred.reason;

      const debugParts = [ text || '(主 OCR 沒有辨識到文字)'];
      if (supplementalText) debugParts.push(`--- v0.11 Anchor/全能力補強 OCR ---\n${supplementalText}`);
      if (attackSupplementText) debugParts.push(`--- v0.11 攻擊六列補強 OCR ---\n${attackSupplementText}`);
      if (focusedNumberNotes.length) debugParts.push(`--- v0.12.1 重要數值欄專用驗證 ---\n${focusedNumberNotes.join('\n')}`);
      els.rawText.textContent = debugParts.join('\n\n');
      if(previousCharacter&&!CHARACTER_FIELD_KEYS.some(key=>panelValue(key)!==null)){
        failure=true;return;
      }
      renderFields();
      setProgress('辨識完成',1);
      els.resultSection.classList.remove('hidden');
      els.calcSection.classList.remove('hidden');
      if (!window.GMSMCharacterRecognitionPresentationV01?.complete()) els.resultSection.scrollIntoView({behavior:'smooth',block:'start'});
      completed=true;
    } catch (err) {
      failure=true;
      console.error(err);
      showError(`辨識失敗：${err?.message || err}。請重新上傳截圖，或手動輸入角色能力。`);
    } finally {
      els.recognizeBtn.disabled = false;
      const hasRecognizedFields = CHARACTER_FIELD_KEYS.some(key => panelValue(key) !== null);
      const analyticsStatus = cancelRequested ? 'cancelled' : failure || !completed || !hasRecognizedFields
        ? 'failure' : allPanelValuesReady() ? 'success' : 'partial';
      window.GMSMAnalytics?.efficiency?.('ocr', analyticsStatus);
      window.GMSMOcrOperationPresentationV01?.finishAbility?.();
      if(previousCharacter){
        if(cancelRequested)rollbackReplacement();
        else if(failure)rollbackReplacement('未能辨識新截圖。');
        else if(completed&&allPanelValuesReady())await finishReplacement();
        else presentReplacement(true,'部分能力尚未辨識，請核對後再取代。');
      }
    }
  }

  function renderFields() {
    els.fieldsGrid.innerHTML = '';
    let count = 0, low = 0;
    for (const def of FIELD_DEFS) {
      const r = recognized[def.key], cell=activeCharacterCell(def.key);
      if (r) count++;
      if (r && r.confidence < 75) low++;
      const card = document.createElement('div');
      card.className = `field-card ${r && r.confidence < 75 ? 'low':''} field-${def.group}`;
      card.innerHTML = `
        <div class="field-top"><span class="field-name">${def.name}</span><span class="confidence">${r ? `信心 ${r.confidence}%` : '未辨識'}</span></div>
        <input aria-label="${def.name}" data-field="${def.key}" type="number" step="${integerStat(def.key)?1:0.01}" min="${integerStat(def.key)?1:0}" max="${def.key==='iedPct'?100:Number.MAX_SAFE_INTEGER}" value="${panelValue(def.key)??''}" placeholder="請手動輸入" />
        <div class="field-unit">${def.unit} · ${cell.provenance==='CHARACTER_OCR'?'OCR':cell.provenance==='MANUAL_CONFIRMED'?(cell.previousEvidence?'手動修正':'手動輸入'):'未知'}${cell.pendingOcrEvidence?' · OCR 與已確認手動值不同，未自動覆寫':''}</div>`;
      if (r?.reviewValues?.length && cell.availability!=='KNOWN') {
        const review=document.createElement('div');
        review.className='field-unit';
        const crop=characterReviewImages.get(r);
        if (crop) {
          const preview=document.createElement('img');
          preview.src=crop;
          preview.alt=`${def.name}數值裁片`;
          preview.style.maxWidth='100%';
          review.appendChild(preview);
        }
        const candidates=r.reviewValues.filter(Number.isFinite).map(value=>`${value}${def.unit==='%'?'%':''}`);
        review.append(document.createTextNode(`需核對原圖。OCR 候選：${candidates.join('／')}。請輸入正確值。`));
        card.appendChild(review);
      }
      const panelInput=card.querySelector('input[data-field]');
      panelInput.validatePanelValue=raw=>panelError(def.key,raw);
      els.fieldsGrid.appendChild(card);
    }
    updateRecognitionSummary();
    highlightActiveAttackGroup();
    ensureDefaultCompareRows();
    refreshCompareOptions();
    updateCalcContextStatus();
    updateAllCompareRowMeta();
    // v0.15.6：能力 OCR／手動值改變後，Battle SkillEffect 的有效上限也依賴這些值。
    // 若已有 Battle Session，必須整體重算，而不是保留辨識當下的舊 context。
    if (battleParsedRows.length) renderBattleRows();
  }

  function highlightActiveAttackGroup() {
    const type = els.attackTypeSelect.value;
    document.querySelectorAll('.field-physical,.field-magic').forEach(x => x.classList.remove('active-group'));
    document.querySelectorAll(`.field-${type}`).forEach(x => x.classList.add('active-group'));
  }

  function escapeHtml(s) { return s.replace(/[&<>\"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','\"':'&quot;'}[c])); }

  function currentValues() {
    const values = {};
    for(const key of CHARACTER_FIELD_KEYS)values[key]=panelValue(key);
    return values;
  }

  function simulationContext({panelOnly=false}={}) {
    const formalValues=currentValues();
    const resolver=window.GMSMSimulationContextV01;
    if (!resolver?.resolve) return {kind:'MAX_DAMAGE_SIMULATION_V1',status:'FORMAL',enabled:false,formalMaxDamage:formalValues.maxDamage,simulatedMaxDamage:null,effectiveCalculationMaxDamage:formalValues.maxDamage,values:formalValues};
    return resolver.resolve({formalValues,enabled:!panelOnly && Boolean(els.maxDamageSimulationEnabled?.checked),rawMaxDamage:els.maxDamageSimulationValue?.value??''});
  }

  function updateSimulationContextUi() {
    const sim=simulationContext();
    if (els.maxDamageSimulationValue) els.maxDamageSimulationValue.disabled=!sim.enabled;
    if (!els.simulationContextStatus || !els.simulationContext) return sim;
    const formal=Number.isFinite(sim.formalMaxDamage)?Math.round(sim.formalMaxDamage).toLocaleString('zh-TW'):'未知';
    const effective=Number.isFinite(sim.effectiveCalculationMaxDamage)?Math.round(sim.effectiveCalculationMaxDamage).toLocaleString('zh-TW'):'未知';
    if (els.simulationFormalMaxDamage) els.simulationFormalMaxDamage.textContent=formal;
    els.simulationContext.classList.toggle('simulation-active',sim.status==='SIMULATION_OVERRIDE');
    els.simulationContext.classList.toggle('simulation-invalid',sim.status==='SIMULATION_VALUE_REQUIRED'||sim.status==='SIMULATION_VALUE_INVALID');
    els.simulationContextStatus.textContent=sim.status==='FORMAL'
      ? '情境：正式角色資料'
      : sim.status==='SIMULATION_OVERRIDE'
        ? `情境：模擬最大傷害 · ${effective}`
        : '情境：模擬最大傷害 · 請輸入非負的試算最大傷害（留白不是 0）';
    renderQuickStart();
    return sim;
  }

  // UX4-B: HEXA owns a separate MaxDamage what-if context.  It reuses the
  // accepted P8 resolver but does not write Formal Character and is not read by
  // Damage Compare / Whole-Burst MaxDamage.  Only HEXA consumers call this.
  function hexaSimulationContext() {
    const formalValues=currentValues();
    const resolver=window.GMSMSimulationContextV01;
    if (!resolver?.resolve) return {kind:'HEXA_MAX_DAMAGE_SIMULATION_V1',status:'FORMAL',enabled:false,formalMaxDamage:formalValues.maxDamage,simulatedMaxDamage:null,effectiveCalculationMaxDamage:formalValues.maxDamage,values:formalValues};
    const resolved=resolver.resolve({formalValues,enabled:Boolean(els.hexaMaxDamageSimulationEnabled?.checked),rawMaxDamage:els.hexaMaxDamageSimulationValue?.value??''});
    return {...resolved,kind:'HEXA_MAX_DAMAGE_SIMULATION_V1'};
  }

  function updateHexaSimulationContextUi() {
    const sim=hexaSimulationContext();
    if (els.hexaMaxDamageSimulationValue) els.hexaMaxDamageSimulationValue.disabled=!sim.enabled;
    const formal=Number.isFinite(sim.formalMaxDamage)?Math.round(sim.formalMaxDamage).toLocaleString('zh-TW'):'未知';
    const effective=Number.isFinite(sim.effectiveCalculationMaxDamage)?Math.round(sim.effectiveCalculationMaxDamage).toLocaleString('zh-TW'):'未知';
    if (els.hexaMaxDamageSimulationFormal) els.hexaMaxDamageSimulationFormal.textContent=formal;
    if (els.hexaMaxDamageSimulation) {
      els.hexaMaxDamageSimulation.classList.toggle('simulation-active',sim.status==='SIMULATION_OVERRIDE');
      els.hexaMaxDamageSimulation.classList.toggle('simulation-invalid',sim.status==='SIMULATION_VALUE_REQUIRED'||sim.status==='SIMULATION_VALUE_INVALID');
    }
    if (els.hexaMaxDamageSimulationStatus) {
      els.hexaMaxDamageSimulationStatus.textContent=sim.status==='FORMAL'
        ? '目前使用角色原本的最大傷害'
        : sim.status==='SIMULATION_OVERRIDE'
          ? `六轉路線採用模擬最大傷害 ${effective}`
          : '請輸入有效的模擬最大傷害；留白不代表 0。';
    }
    return sim;
  }

  // P9A is a presentation-only guide. It reads authoritative state but never
  // writes character cells, Battle Evidence, or Simulation Context.
  function renderQuickStart() {
    if (!els.quickStart) return;
    const calc=calcReadiness();
    const characterPath=els.quickStart.querySelector('[data-quick-start-path="character"]');
    els.quickStartCharacterStatus.textContent=calc.ready
      ? '角色資料已具備；可前往傷害比較。'
      : '上傳角色能力截圖並確認欄位後，即可做傷害比較。';
    characterPath?.classList.toggle('is-ready',calc.ready);
  }

  function selectedAttackKeys(type = els.attackTypeSelect.value) {
    if (type === 'physical') return {attack:'physicalAttack', attackPct:'physicalAttackPct', damagePct:'physicalDamagePct', label:'物理'};
    return {attack:'magicAttack', attackPct:'magicAttackPct', damagePct:'magicDamagePct', label:'魔法'};
  }

  function engine() {
    if (!window.GMSMEfficiencyEngine) throw new Error('效益計算引擎載入失敗。');
    return window.GMSMEfficiencyEngine;
  }

  // P5B presentation-only adapter. It formats producer state; it never derives
  // readiness, changes input values, or participates in any calculation.
  function presentationState() {
    return window.GMSMPresentationStateV01 || null;
  }

  function presentationBadge(state, extraClass='') {
    if (!state) return '';
    const code=String(state.code||'UNKNOWN').toLowerCase();
    const detail=state.detail?` · ${escapeHtml(state.detail)}`:'';
    return `<span class="presentation-state ${code} ${extraClass}">${escapeHtml(state.label||state.code)}${detail}</span>`;
  }

  function advancedInputPresentation() {
    const p=presentationState();
    if (!p) return [];
    return [
      ['技能額外傷害',p.advancedInput(els.skillMagicDamage?.value)],
      ['技能最終傷害',p.advancedInput(els.skillFinalDamage?.value)],
      ['技能／核心 IED',p.advancedInput(els.skillIED?.value)]
    ];
  }

  function targetDefensePctValue() {
    const raw=String(els.targetDefense?.value ?? '').trim();
    if(raw==='') return null;
    const v=Number(raw);
    return Number.isFinite(v)&&v>=0?v:null;
  }

  function targetDefenseContextReady() {
    return targetDefensePctValue() !== null;
  }

  function compareChangeNeedsSkillDamage(key) {
    const keys=selectedAttackKeys();
    return key===keys.attackPct || key==='bossAttackPct' || key==='skillDamage';
  }

  function manualSkillBonuses() {
    const damage=$('manualSkillDamage'),final=$('manualSkillFinal');
    const label=selectedAttackKeys().label;
    const errors=[damage,final].map(el=>fieldError(el,{optional:true}));
    const invalid=errors.some(Boolean);
    const specific=Number(damage.value),extra=Number(final.value);
    $('manualDamageLabel').textContent='技能專屬'+label+'傷害%';
    $('manualBonusSummary').textContent=invalid?'｜請修正數值':specific||extra
      ? '｜'+label[0]+'傷 +'+specific+'%・終傷 +'+extra+'%' : '（選填）';
    const warning=$('manualBonusError');
    warning.hidden=!invalid;
    warning.textContent=errors.map((e,i)=>e?(i?'技能最終傷害':'技能專屬傷害')+'：'+e:'').filter(Boolean).join('，');
    return {invalid,specific,extra};
  }

  function clearManualSkillBonuses(){
    $('manualSkillDamage').value=$('manualSkillFinal').value='';
    renderQuickEfficiency();
    renderEquipmentComparison();
  }

  function comparisonContext() {
    // The public comparison has no simulation or legacy skill bonus controls.
    const simulation=simulationContext({panelOnly:true});
    const values = {...simulation.values,critRate:100};
    // Apply the potion to the comparison copy only, never the imported stats.
    if ($('quickBossPotion').checked && Number.isFinite(values.bossAttackPct)) {
      values.bossAttackPct += 50;
    }
    const skillRaw=String(els.skillDamage?.value ?? '').trim();
    return {
      values, simulation,
      attackType: els.attackTypeSelect.value,
      targetType: 'boss',
      skillDamage: validSkill(skillRaw)?Number(skillRaw):NaN,
      skillSpecificDamage: Number($('manualSkillDamage').value),
      skillFinalDamage: Number($('manualSkillFinal').value),
      targetDefensePct: targetDefensePctValue(),
      skillIEDPct: 0,
      uncappedMiddle: null
    };
  }

  // C2: Battle formal cap must never inherit Damage Compare's MaxDamage
  // simulation.  It uses the persisted/formal character values plus the
  // explicitly selected Battle target context.
  function formalBattleCalculationContext() {
    // RC2: Damage Compare's scenario skill-IED field is not Battle evidence.
    // Battle skill IED must come from the row's registered effect or the
    // session-scoped player-confirmed Battle override.
    return {
      values:currentValues(),
      simulation:{kind:'BATTLE_FORMAL',status:'FORMAL',enabled:false},
      attackType:els.attackTypeSelect.value,
      targetType:els.targetType.value,
      targetDefensePct:targetDefensePctValue(),
      skillIEDPct:0,
      extraIEDSourcesPct:[]
    };
  }

  function changeDef(key) {
    return engine().CHANGE_DEFS[key] || null;
  }

  function comparePresentation() {
    return window.GMSMComparePresentationV01 || null;
  }

  function playerChangeLabel(key) {
    return comparePresentation()?.labels?.[key] || changeDef(key)?.label || key;
  }

  function currentChangeValue(key, ctx=comparisonContext()) {
    if (key === 'skillDamage') return Number(ctx.skillDamage);
    if (key === 'skillSpecificDamage') return Number(ctx.skillSpecificDamage);
    if (key === 'skillFinalDamage') return Number(ctx.skillFinalDamage);
    if (key === 'iedSourcePct') return NaN;
    return Number(ctx.values?.[key]);
  }

  function formatChangeValue(key, value) {
    if (!Number.isFinite(Number(value))) return '—';
    const v=Number(value);
    const def=changeDef(key);
    if (def?.unit === '百分點') return `${v.toLocaleString('zh-TW',{maximumFractionDigits:2})}%`;
    if (def?.unit === '獨立來源') return `${v.toLocaleString('zh-TW',{maximumFractionDigits:2})}%`;
    return v.toLocaleString('zh-TW',{maximumFractionDigits:2});
  }

  function deltaUnitLabel(key) {
    const unit=changeDef(key)?.unit;
    if (unit === '百分點') return '增加百分點';
    if (unit === '獨立來源') return '新增獨立來源 (%)';
    return '增加數值';
  }

  function formatDeltaText(key, delta) {
    const def=changeDef(key);
    if (def?.unit === '百分點') return `${signed(delta,2)} 個百分點`;
    if (def?.unit === '獨立來源') return `${signed(delta,2)}% 獨立來源`;
    return `${signed(delta,2)}`;
  }

  function updateBaselineSummary() {
    if (!els.baselineSummary) return;
    const ctx=comparisonContext();
    const vals=ctx.values;
    const keys=selectedAttackKeys();
    const chunks=[];
    const add=(label,key,suffix='')=>{ const v=Number(vals[key]); if (Number.isFinite(v)) chunks.push(`<span><b>${label}</b> ${v.toLocaleString('zh-TW',{maximumFractionDigits:2})}${suffix}</span>`); };
    add(`${keys.label}攻擊力`,keys.attack);
    add(`${keys.label}攻擊力%`,keys.attackPct,'%');
    add(`${keys.label}傷害%`,keys.damagePct,'%');
    if (els.targetType.value==='boss') add('BOSS攻擊力%','bossAttackPct','%');
    add('致命攻擊傷害%','critDamagePct','%');
    add('最終傷害%','finalDamagePct','%');
    add('最大傷害','maxDamage');
    if (ctx.simulation?.status==='SIMULATION_OVERRIDE') chunks.push(`<span><b>Formal 最大傷害</b> ${Math.round(ctx.simulation.formalMaxDamage).toLocaleString('zh-TW')}</span><span><b>試算最大傷害</b> ${Math.round(ctx.simulation.effectiveCalculationMaxDamage).toLocaleString('zh-TW')}</span>`);
    add('面板無視防禦率','iedPct','%');
    const skillRaw=String(els.skillDamage?.value ?? '').trim();
    const skill=skillRaw===''?NaN:Number(skillRaw);
    if (Number.isFinite(skill)) chunks.push(`<span><b>目前技能倍率</b> ${skill.toLocaleString('zh-TW',{maximumFractionDigits:2})}%</span>`);
    const ds=engine().defenseSnapshot(ctx);
    if (Number.isFinite(ds.totalIEDPct)) chunks.push(`<span><b>計算用 Total IED</b> ${ds.totalIEDPct.toLocaleString('zh-TW',{maximumFractionDigits:3})}%</span>`);
    if (Number.isFinite(ds.factor)) chunks.push(`<span><b>無視防禦等效倍率</b> ${ds.factor.toFixed(6)}×</span>`);
    if (Number.isFinite(ds.effectiveCap)) chunks.push(`<span><b>有效最大傷害</b> ${Math.round(ds.effectiveCap).toLocaleString('zh-TW')}</span>`);
    if (Number.isFinite(Number(ctx.uncappedMiddle)) && Number(ctx.uncappedMiddle)>0) chunks.push(`<span><b>戰鬥效益基準</b> ${battleCalibration?.skillName?escapeHtml(battleCalibration.skillName):'已建立'}</span>`);
    els.baselineSummary.innerHTML=chunks.length ? chunks.join('') : '尚未取得足夠能力。';
  }

  function updateCapModelStatus() {
    if (!els.capModelStatus) return;
    const ctx=comparisonContext();
    const d=Number(ctx.uncappedMiddle);
    const ds=engine().defenseSnapshot(ctx);
    if (!(Number.isFinite(d) && d>0)) {
      els.capModelStatus.className='cap-model-status neutral';
      els.capModelStatus.textContent='尚未建立可驗證的戰鬥效益基準：其他能力仍可比較；最大傷害的即時價值暫不排名。';
      return;
    }
    if (!Number.isFinite(ds.effectiveCap)) {
      els.capModelStatus.className='cap-model-status warn';
      els.capModelStatus.textContent='戰鬥效益基準已存在，但目前無法得到有效最大傷害。請確認最大傷害、BOSS無視防禦率與角色無視防禦率。';
      return;
    }
    const status=engine().capStatus(d,ds.effectiveCap);
    const sourceText=battleCalibrationIsValidated() ? ` · 自動戰鬥基準：${battleCalibration.skillName}` : (battleCalibration?.source==='manual' ? ' · 工程手動校準' : '');
    els.capModelStatus.className=`cap-model-status ${status.code==='uncapped'?'ok':status.code==='partial-cap'?'warn':'danger'}`;
    els.capModelStatus.textContent=`目前狀態：${status.label}${sourceText} · 有效最大傷害 ${Math.round(ds.effectiveCap).toLocaleString('zh-TW')}`;
  }

  function updateCompareRowMeta(row) {
    if (!row) return;
    const key=row.querySelector('.compare-field')?.value;
    const rawDelta=Number(row.querySelector('.compare-delta')?.value);
    const label=row.querySelector('.delta-caption');
    const preview=row.querySelector('.compare-preview');
    const ctx=comparisonContext();
    const delta=effectiveCompareRowDelta(row,ctx);
    const normalized=Number.isFinite(Number(row.dataset.normalizedCurrentPct)) && Number(row.dataset.normalizedCurrentPct)>0;
    if (label) label.textContent=normalized ? '目前值的 %' : deltaUnitLabel(key);
    if (!preview) return;
    if (!Number.isFinite(delta)) { preview.textContent='目前值／變更後值會顯示在這裡'; return; }
    if (key === 'iedSourcePct') {
      const before=engine().defenseSnapshot(ctx);
      const afterCtx={...ctx,extraIEDSourcesPct:[...(ctx.extraIEDSourcesPct||[]),delta]};
      const after=engine().defenseSnapshot(afterCtx);
      if (Number.isFinite(before.totalIEDPct) && Number.isFinite(after.totalIEDPct)) {
        preview.textContent=`計算用 Total IED ${before.totalIEDPct.toFixed(3)}% → ${after.totalIEDPct.toFixed(3)}%（新增 ${delta}% 獨立來源）`;
      } else preview.textContent=`新增 ${delta}% 獨立 IED 來源；需面板 IED 才能算目標防禦效益`;
      return;
    }
    const current=currentChangeValue(key,ctx);
    if (!Number.isFinite(current)) { preview.textContent='目前值／變更後值會顯示在這裡'; return; }
    preview.textContent=`${formatChangeValue(key,current)} → ${formatChangeValue(key,current+delta)}（${formatDeltaText(key,delta)}）`;
  }

  function updateAllCompareRowMeta() {
    interactiveTraceSync('comparison row metadata',()=>[...els.compareRows.querySelectorAll('.compare-row')].forEach(updateCompareRowMeta));
    interactiveTraceSync('effective max-damage calculation',()=>{ updateBaselineSummary(); updateCapModelStatus(); });
    renderQuickEfficiency();
    renderAdvancedDirect();
    scheduleEquipmentComparison();
  }

  function calcFieldLabel(key) {
    if (engine().CHANGE_DEFS[key]) return playerChangeLabel(key);
    const def = FIELD_DEFS.find(d => d.key === key);
    return def?.name || key;
  }

  function updateCalcContextStatus() {
    if (!els.calcContextStatus) return;
    const ready = calcReadiness();
    const keys = selectedAttackKeys();
    const skillRaw=String(els.skillDamage?.value ?? '').trim();
    const skill = skillRaw==='' ? NaN : Number(skillRaw);
    const missingNames = [...ready.contextMissing,...ready.missing].map(calcFieldLabel);
    const advancedNotes=advancedInputPresentation().filter(([,x])=>x.code==='ASSUMED_ZERO').map(([name,x])=>`${name} ${x.label}`);
    const advancedSuffix=advancedNotes.length?` · ${advancedNotes.join('；')}`:'';
    if (missingNames.length) {
      els.calcContextStatus.className='calc-context-status warn';
      els.calcContextStatus.textContent=`尚缺：${missingNames.join('、')}。補齊後才能做完整方案比較。${advancedSuffix}`;
      updateCapModelStatus();
      renderQuickStart();
      return;
    }
    const target = els.targetType.value === 'boss' ? 'BOSS' : '一般怪物';
    const ctx=comparisonContext();
    const ds=engine().defenseSnapshot(ctx);
    if (ctx.targetDefensePct===null) {
      els.calcContextStatus.className='calc-context-status ok';
      els.calcContextStatus.textContent=`✓ 一般能力可比較 · ${target} · ${keys.label}攻擊；無視防禦率、最大傷害與卡頂相關分析再選擇 BOSS${advancedSuffix}`;
    } else if (Number(ctx.targetDefensePct)>0 && ds.totalIEDPct===null) {
      els.calcContextStatus.className='calc-context-status warn';
      els.calcContextStatus.textContent=`✓ 一般能力可比較 · ${target} · ${keys.label}攻擊；BOSS無視防禦率 ${Number(ctx.targetDefensePct)}% 已設定，但缺少角色面板無視防禦率，無視防禦／有效最大傷害暫不可用${advancedSuffix}`;
    } else {
      const defenseText=Number.isFinite(ds.factor) ? ` · 目前有效無視防禦率 ${ds.totalIEDPct.toFixed(3)}%` : '';
      const skillText=Number.isFinite(skill)?` · 技能傷害 ${skill}%`:'';
      els.calcContextStatus.className='calc-context-status ok';
      els.calcContextStatus.textContent=`✓ 可計算 · ${target} · ${keys.label}攻擊${skillText}${defenseText}${advancedSuffix}`;
    }
    updateCapModelStatus();
    renderQuickStart();
  }

  function availableCompareOptions() {
    return engine().availableChanges(els.attackTypeSelect.value, els.targetType.value);
  }

  function optionMarkup(selected) {
    return availableCompareOptions().map(def => `<option value="${def.key}"${def.key===selected?' selected':''}>${escapeHtml(playerChangeLabel(def.key))}</option>`).join('');
  }

  function defaultCompareSpecs() {
    const keys=selectedAttackKeys();
    // R6.1 player default: the six common stats the user most often compares.
    // BOSS ignore-defense is not a prerequisite for these rows. Attack% and
    // BOSS Attack% do depend on the selected skill's damage multiplier in the
    // current verified formula, so those two rows stay pending until that value
    // is supplied; the other four rows can still calculate immediately.
    return [
      {key:keys.attack,delta:100},
      {key:keys.attackPct,delta:1},
      {key:keys.damagePct,delta:1},
      {key:'bossAttackPct',delta:1},
      {key:'finalDamagePct',delta:1},
      {key:'critDamagePct',delta:1},
      {key:'skillDamage',delta:1}
    ];
  }

  const quickEfficiencyCustomDeltas = new Map();
  // Live previews are per editor. Only confirmed deltas belong to the saved character.
  const quickDeltaDrafts = new Map();
  const quickEfficiencyEditingKeys = new Set();
  // Invalid drafts stay local to this edit. Only valid values enter the saved settings.
  const invalidQuickDeltas=new Map();
  function validateQuickDelta(input){
    return fieldError(input,{integer:integerStat(input.dataset.quickDelta)});
  }
  function markQuickDelta(input,message){
    const card=input.closest('[data-quick-key]');
    input.setAttribute('aria-invalid',String(Boolean(message)));
    card.classList.toggle('has-delta-error',Boolean(message));
    card.querySelector('.quick-delta-error').textContent=message;
    if(message)card.dataset.quickGain='';
  }
  let quickEfficiencyFormulaKey = '';
  const compactFormula = matchMedia('(max-width: 760px)');
  function positionQuickFormula(){
    const grid=els.quickEfficiencyGrid, panel=$('quickEfficiencyFormula');
    const cards=[...grid.querySelectorAll('[data-quick-key], .gmsm-quick-ied-link')];
    const i=cards.findIndex(card=>card.dataset.quickKey===quickEfficiencyFormulaKey);
    const anchor=compactFormula.matches && !panel.hidden && i>=0 ? cards[i | 1] || cards[i] : grid;
    if(anchor.nextElementSibling!==panel) anchor.after(panel);
  }
  compactFormula.addEventListener('change',positionQuickFormula);

  function quickEfficiencySpecs() {
    const keys=selectedAttackKeys();
    const defaults=[
      {key:keys.attack,delta:100},
      {key:keys.attackPct,delta:1},
      {key:keys.damagePct,delta:1},
      {key:'bossAttackPct',delta:1},
      {key:'finalDamagePct',delta:1},
      {key:'critDamagePct',delta:1},
      {key:'skillDamage',delta:1}
    ];
    return defaults.map(spec=>{
      const custom=quickDeltaDrafts.has(spec.key)
        ? Number(quickDeltaDrafts.get(spec.key)) : quickEfficiencyCustomDeltas.get(spec.key);
      return {...spec,delta:Number.isFinite(custom)&&custom>=0?custom:spec.delta};
    });
  }

  function quickGainValue(result) {
    if (!result?.ok) return null;
    // R6.8: `uncappedEffectiveGainPct === null` means the BOSS-defense layer is
    // unavailable/optional, not a real 0% gain.  `Number(null)` is 0 in JS,
    // which previously made every quick-efficiency card show +0.0000% after
    // certain context-clearing / no-BOSS flows.  Only consume the effective
    // gain when the producer actually supplied a numeric value; otherwise fall
    // back to the defense-independent formula gain.
    const effective=result.uncappedEffectiveGainPct;
    if(effective!==null && effective!==undefined && effective!=='' && Number.isFinite(Number(effective))) return Number(effective);
    const formula=result.formulaGainPct;
    return formula!==null && formula!==undefined && formula!=='' && Number.isFinite(Number(formula)) ? Number(formula) : null;
  }

  function quickCardMarkup(spec,result) {
    const gain=quickGainValue(result),needsSkill=result?.status==='PENDING_CONTEXT'&&result?.missing?.includes('skillDamage');
    const editing=quickEfficiencyEditingKeys.has(spec.key);
    const resultText=Number.isFinite(gain)?equipmentGainText(gain):'';
    const note=needsSkill?(els.skillDamage.value?'請填正整數':'請填寫技能傷害%'):'資料不足';
    const unit=spec.key===selectedAttackKeys().attack?'':'%';
    const deltaText=`${Number(spec.delta.toFixed(2))}${unit}`;
    return `<article class="gmsm-quick-efficiency-card site-summary-card${Number.isFinite(gain)?'':' is-pending'}${editing?' is-editing':''}" data-quick-key="${escapeHtml(spec.key)}" data-quick-gain="${Number.isFinite(gain)?gain:''}">
      <div class="gmsm-quick-card-title"><div class="gmsm-quick-card-name"><strong>${escapeHtml(playerChangeLabel(spec.key))}</strong><span class="gmsm-quick-delta-static"><span class="delta-prefix">增加 </span>${escapeHtml(deltaText)}</span></div><button type="button" class="gmsm-quick-custom-toggle" data-quick-edit="${escapeHtml(spec.key)}">${editing?'完成':'自訂'}</button></div>
      <label class="gmsm-quick-delta-editor"><span>增加</span><span class="gmsm-ied-percent-field gmsm-quick-delta-field"><input class="gmsm-quick-delta-input" data-quick-delta="${escapeHtml(spec.key)}" type="number" min="0" step="0.01" value="${escapeHtml(String(spec.delta))}">${unit?'<b aria-hidden="true">%</b>':''}</span></label>
      <div class="gmsm-quick-whole-result"><b class="site-stat-value" data-quick-whole-value></b></div>
      <div class="gmsm-quick-result">${resultText?`<span class="gmsm-quick-uncapped-label">未卡頂</span><b class="site-stat-value">${escapeHtml(resultText)}</b>`:`<small${needsSkill?' class="site-tool-notice" data-severity="critical"':''}>${note}</small>`}</div>
      <small class="quick-delta-error site-tool-notice" data-severity="critical" role="status"></small>
      <button type="button" class="site-button gmsm-quick-formula-toggle" data-quick-formula="${escapeHtml(spec.key)}" aria-controls="quickEfficiencyFormula" aria-expanded="${quickEfficiencyFormulaKey===spec.key}" aria-label="計算方式">計算<span class="quick-action-extra">方式</span></button>
    </article>`;
  }

  let guideFinalGain = null;
  let guideFinalDelta = null;
  const weightedGain = (gain, share) => gain * share / 100;

  function renderWholeExample(enabled, remaining) {
    const text = $('wholeExampleText');
    const result = $('wholeExampleResult');
    result.textContent = '';
    if (!enabled || remaining === null) {
      text.textContent = !enabled
        ? '整場增幅約等於未卡頂增幅乘上未卡頂傷害占比。開啟「整場估算」並填入穩頂占比，就能看到你的試算。'
        : '請在上方填入 0～100% 的穩頂傷害占比，查看你的試算。';
      return;
    }
    if (!Number.isFinite(guideFinalGain)) {
      text.textContent = '請先補齊角色數值，才能試算最終傷害提升後的整場增幅。';
      return;
    }
    text.textContent = `以最終傷害增加 ${formatNumber(guideFinalDelta)}% 為例，穩頂傷害占 ${formatNumber(100 - remaining)}%，未卡頂傷害占 ${formatNumber(remaining)}%。預估整場增幅約為`;
    result.textContent = `${guideFinalGain.toFixed(4)}% × ${formatNumber(remaining)}% ＝ ${equipmentGainText(weightedGain(guideFinalGain, remaining)).replace(/^\+/, '')}`;
  }

  // Validate the entered precision before converting to a number. Never round invalid shares.
  function readDamageShare(input,maximum=100){
    const raw=input.value.trim();
    if(!/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(raw)||input.validity.badInput)return null;
    const value=input.valueAsNumber;
    return Number.isFinite(value)&&value>=0&&value<=maximum?value:null;
  }

  function stableDamageShare(){
    return $('equipmentStableEnabled').checked?readDamageShare($('equipmentStableShareNumber')):null;
  }

  function renderQuickWholeEstimates() {
    const enabled=$('equipmentStableEnabled').checked;
    $('quickEfficiencyWholeFormulaRule').hidden=!enabled;
    $('quickEfficiencyWholeFormulaExample').hidden=!enabled;
    const stable=stableDamageShare();
    const stableValid=stable!==null;
    const remaining=stableValid?Number((100-stable).toFixed(2)):null;
    const showWhole=stableValid;
    const waitingForStableShare=enabled&&!stableValid;
    $('quickEstimateDescription').textContent=enabled?'依穩頂傷害占比估算各項能力對整場傷害的影響。':'比較各項能力增加後，所選技能的未卡頂傷害增幅。';
    els.quickEfficiencyGrid.dataset.wholeEstimate=String(enabled);
    els.quickEfficiencyGrid.toggleAttribute('data-whole-estimate-pending',waitingForStableShare);
    $('quickWholeEstimateHint').hidden=!showWhole||!els.quickEfficiencyGrid.querySelector('[data-quick-key]');
    $('quickEfficiencyTitle').textContent=enabled?'預估整場傷害增幅':'未卡頂傷害增幅';
    $('quickGainMeaning').textContent=waitingForStableShare?'請先填入有效的穩頂傷害占比。':showWhole
      ?'是預估整場傷害增幅，點「計算方式」可查看未卡頂增幅。'
      :'是所選技能的預估未卡頂傷害增幅。';
    let notice='依所選技能試算未卡頂傷害增幅，部分卡頂或穩頂時，實戰增幅可能較低。';
    if(enabled&&!stableValid)notice='請先在上方設定穩頂傷害占比，才能估算整場增幅。';
    $('quickGainNotice').textContent=showWhole?'':notice;
    renderWholeExample(enabled, remaining);
    const skillInput=$('quickSkillShare');
    const showShare=enabled;
    $('quickSkillShareField').hidden=!showShare;
    $('quickSkillShareHint').hidden=!showShare;
    $('skillBattleShareGuide').hidden=!showShare;
    $('battleShareGuide').hidden=!enabled;
    const skillShare=stableValid?readDamageShare(skillInput,remaining):null;
    const shareInvalid=stableValid&&skillShare===null&&(skillInput.value!==''||skillInput.validity.badInput);
    const shareError=`請輸入 0～${remaining}% 的技能有效傷害占比，最多兩位小數`;
    const limit=$('quickSkillShareLimit');
    limit.classList.toggle('site-tool-notice',!stableValid||shareInvalid);
    limit.dataset.severity='critical';
    limit.textContent=!stableValid?'請先在上方填妥穩頂傷害占比，才能輸入這招的占比。':
      shareInvalid?' '+shareError+'。':` 目前最多可填 ${formatNumber(remaining)}%，最多兩位小數。`;
    if(skillInput){
      skillInput.max=String(remaining??100);
      skillInput.disabled=!stableValid;
      skillInput.placeholder=stableValid?'選填':'先填上方';
      skillInput.setAttribute('aria-invalid',String(stableValid&&shareInvalid));
      skillInput.title=remaining===null?'請先設定穩頂傷害占比':`所選技能未卡頂傷害占整場總傷害的比例（0～${formatNumber(remaining)}%）`;
    }
    const scores=[];
    for(const card of els.quickEfficiencyGrid.querySelectorAll('[data-quick-key]')){
      const output=card.querySelector('[data-quick-whole-value]');
      if(!output)continue;
      const gain=card.dataset.quickGain===''?null:Number(card.dataset.quickGain);
      const isSkill=card.dataset.quickKey==='skillDamage';
      const weight=isSkill?(shareInvalid?null:remaining===0?0:skillShare):remaining;
      const ready=remaining!==null&&Number.isFinite(gain)&&Number.isFinite(weight);
      const estimate=ready?weightedGain(gain,weight):null;
      const score=enabled?estimate:gain;
      scores.push({card,score:Number.isFinite(score)?(tinyGain(score)?score:Number(score.toFixed(4))):null});
      let text='待試算';
      let hint='請先補齊試算所需數值';
      if(ready){
        text=equipmentGainText(estimate);
        hint=isSkill&&remaining!==0?'依這招的有效傷害占比估算':'依上方穩頂占比估算';
      } else if(!stableValid){
        text='請填穩頂占比';
        hint='請先填入有效的穩頂傷害占比';
      } else if(isSkill&&shareInvalid){
        text=skillInput.valueAsNumber>remaining?'占比超出':'占比無效';
        hint=shareError;
      } else if(isSkill&&Number.isFinite(gain)&&skillShare===null){
        text='請填占比';
        hint='填入這招的有效傷害占比後試算整場增幅';
      }
      if(output.textContent!==text)output.textContent=text;
      output.classList.toggle('is-pending',!ready);
      output.dataset.tone=stableValid&&isSkill&&shareInvalid?'negative':ready&&Math.abs(estimate)>=0.00005?estimate>0?'success':'negative':'neutral';
      output.title=hint;
      if(card.dataset.quickKey===quickEfficiencyFormulaKey){
        const rule=$('quickEfficiencyWholeFormulaRule');
        const example=$('quickEfficiencyWholeFormulaExample');
        rule.textContent=isSkill?'整場估算 = 未卡頂傷害增幅 × 這招的有效傷害占比':'整場估算 = 未卡頂傷害增幅 × (1 − 穩頂傷害占比)';
        if(ready){
          renderFormulaSteps(example,[{formula:`整場估算 = ${equipmentGainText(gain)} × ${formatNumber(weight)}% = `,result:equipmentGainText(estimate)}]);
        } else {
          example.textContent=hint+'。';
        }
      }
    }
    const available=scores.filter(item=>item.score!==null);
    const best=Math.max(0,...available.map(item=>item.score));
    const priority=$('gearSearchPriority');
    priority.hidden=!scores.length||(enabled&&!stableValid);
    const mode=showWhole?'預估整場':'未卡頂';
    const names=items=>items.map(({card})=>playerChangeLabel(card.dataset.quickKey)).join('、');
    const tied=available.filter(item=>item.score===best).length>1;
    for(const {card,score} of scores){
      const wins=best>0 && score===best;
      card.classList.toggle('is-best',wins);
    }
    const title=$('gainRankSummary');
    const body=$('gainRankList');
    const list=document.createElement('ol');
    available.sort((a,b)=>b.score-a.score);
    let rank=0;
    available.forEach(({card,score},index)=>{
      if(!index||score!==available[index-1].score)rank=index+1;
      const row=document.createElement('li');
      const value=document.createElement('strong');
      value.textContent=equipmentGainText(score);
      const position=document.createElement('span');
      position.className='gain-position';
      position.textContent=rank+'.';
      const name=document.createElement('span');
      name.textContent=playerChangeLabel(card.dataset.quickKey);
      row.append(position,' ',name,' ',value);
      list.append(row);
    });
    const missing=scores.filter(item=>item.score===null);
    const note=!available.length?'請補齊數值後再比較。':!best?'目前沒有正增幅。':'';
    if(best>0){
      const value=document.createElement('strong');
      value.textContent=equipmentGainText(best);
      const leaders=names(available.filter(item=>item.score===best));
      title.replaceChildren((tied?'並列最高效益｜':'最高效益｜')+leaders+' ',value);
    }else title.textContent=note;
    body.replaceChildren();
    if(available.length){
      list.setAttribute('aria-label',mode+'增幅排名');
      body.append(list);
    }
    if(missing.length)body.append('未列入：'+names(missing)+'（請檢查增加值、占比或所需資料）。');
  }

  function resetQuickSkillUncappedShare() {
    const input=$('quickSkillShare');
    if(input)input.value='';
    renderQuickWholeEstimates();
  }

  function renderQuickEfficiencyFormula(ctx,specs,results) {
    const panel=$('quickEfficiencyFormula');
    const index=specs.findIndex(spec=>spec.key===quickEfficiencyFormulaKey);
    panel.hidden=index<0||invalidQuickDeltas.has(quickEfficiencyFormulaKey);
    positionQuickFormula();
    if(panel.hidden)return;
    const spec=specs[index],result=results[index],key=spec.key,keys=selectedAttackKeys();
    const attackLabel=playerChangeLabel(keys.attack);
    const attackPctLabel=playerChangeLabel(keys.attackPct);
    const damageLabel=playerChangeLabel(keys.damagePct);
    const isBoss=ctx.targetType==='boss';
    const attackRule=`攻擊乘區 = 1 ＋ ${attackPctLabel}`+(isBoss?' ＋ 技能傷害倍率 × BOSS攻擊力%':'');
    const rules={
      [keys.attack]:{term:'atk',label:attackLabel,rule:`未卡頂傷害增幅 = (提升後${attackLabel} ÷ 提升前${attackLabel} − 1) × 100%`},
      [keys.attackPct]:{term:'attackTerm',label:'攻擊乘區',rule:attackRule},
      [keys.damagePct]:{term:'damageTerm',label:'傷害乘區',rule:`傷害乘區 = 1 ＋ ${damageLabel} ＋ 技能額外傷害%`},
      bossAttackPct:{term:'attackTerm',label:'攻擊乘區',rule:isBoss?attackRule:'一般怪物模式下，BOSS攻擊力% 不影響傷害。'},
      finalDamagePct:{term:'finalTerm',label:'最終傷害乘區',rule:'最終傷害乘區 = 1 ＋ 最終傷害% ＋ 技能最終傷害%'},
      critDamagePct:{term:'critTerm',label:'致命傷害乘區',rule:'致命傷害乘區 = 1.2 ＋ 致命攻擊傷害%'},
      skillDamage:{term:'skill',label:'技能傷害倍率',rule:`${attackRule}\n未卡頂傷害增幅 = (提升後技能倍率 ÷ 提升前技能倍率 × 提升後攻擊乘區 ÷ 提升前攻擊乘區 − 1) × 100%`}
    };
    const definition=rules[key];
    $('quickEfficiencyFormulaTitle').textContent=`${playerChangeLabel(key)}的計算方式`;
    if(key==='bossAttackPct'&&!isBoss){
      $('quickEfficiencyFormulaRule').textContent=definition.rule;
      renderFormulaSteps($('quickEfficiencyFormulaExample'),[{formula:'未卡頂傷害增幅 = ',result:'0.0000%'}]);
      return;
    }
    $('quickEfficiencyFormulaRule').textContent=definition.rule+(key!==keys.attack&&key!=='skillDamage'?`\n未卡頂傷害增幅 = (提升後${definition.label} ÷ 提升前${definition.label} − 1) × 100%`:'')+(key===keys.attack?'':'\n百分比以小數代入。');
    if(!result?.ok||!result.beforeTerms||!result.afterTerms||!Number.isFinite(quickGainValue(result))){
      $('quickEfficiencyFormulaExample').textContent='請先補齊所需數值，系統會自動代入計算。';
      return;
    }
    const number=value=>Number(value.toFixed(8)).toString();
    const before=number(result.beforeTerms[definition.term]),after=number(result.afterTerms[definition.term]);
    const current=key==='skillDamage'?ctx.skillDamage:ctx.values[key];
    const unit=key===keys.attack?'':'%';
    const decimal=value=>number(Number(value||0)/100);
    const changed=(field,value,afterChange)=>Number(value||0)+(afterChange&&key===field?spec.delta:0);
    const attackExpression=afterChange=>{
      const attack=decimal(changed(keys.attackPct,ctx.values[keys.attackPct],afterChange));
      if(!isBoss)return `1 ＋ ${attack}`;
      const skill=decimal(changed('skillDamage',ctx.skillDamage,afterChange));
      const boss=decimal(changed('bossAttackPct',ctx.values.bossAttackPct,afterChange));
      return `1 ＋ ${attack} ＋ ${skill} × ${boss}`;
    };
    const termExpression=afterChange=>{
      const value=changed(key,current,afterChange);
      switch(definition.term){
        case 'atk': return '';
        case 'attackTerm': return attackExpression(afterChange);
        case 'damageTerm': return `1 ＋ ${decimal(value)} ＋ ${decimal(ctx.skillSpecificDamage)}`;
        case 'finalTerm': return `1 ＋ ${decimal(value)} ＋ ${decimal(ctx.skillFinalDamage)}`;
        case 'critTerm': return `1.2 ＋ ${decimal(value)}`;
        case 'skill': return `${number(value)} ÷ 100`;
      }
    };
    const termStep=(label,expression,value)=>`${label} = ${expression?expression+' = ':''}${value}`;
    const steps=[`目前${playerChangeLabel(key)} ${formatNumber(current)}${unit} → ${formatNumber(Number(current)+spec.delta)}${unit}`,
      termStep(`提升前${definition.label}`,termExpression(false),before),
      termStep(`提升後${definition.label}`,termExpression(true),after)];
    let ratio=`${after} ÷ ${before}`;
    if(key==='skillDamage'){
      const attackBefore=number(result.beforeTerms.attackTerm),attackAfter=number(result.afterTerms.attackTerm);
      steps.push(termStep('提升前攻擊乘區',attackExpression(false),attackBefore),termStep('提升後攻擊乘區',attackExpression(true),attackAfter));
      ratio+=` × ${attackAfter} ÷ ${attackBefore}`;
    }
    steps.push({formula:`未卡頂傷害增幅 = (${ratio} − 1) × 100% = `,result:equipmentGainText(quickGainValue(result)).replace(/^\+/,'')});
    renderFormulaSteps($('quickEfficiencyFormulaExample'),steps);
  }

  function updateFinalExample(delta, finalResult) {
    guideFinalDelta=delta;
    const finalGain=quickGainValue(finalResult);
    const finalDamage=currentValues().finalDamagePct;
    const showExample=Number.isFinite(finalGain)&&Number.isFinite(finalDamage);
    guideFinalGain=showExample?finalGain:null;
    $('gearSearchExample').hidden=!showExample;
    if(showExample){
      $('gearSearchExampleChange').textContent=`${formatNumber(finalDamage)}% → ${formatNumber(finalDamage+delta)}%（增加 ${formatNumber(delta)}%）`;
      $('gearSearchExampleGain').textContent=`${finalGain.toFixed(4)}%`;
    }
  }

  function renderGearSearchGuide(ctx, ready) {
    const guide=$('gearSearchGuide');
    const details=$('quickEfficiencyDetails');
    if (!guide || !details) return;
    guide.hidden=details.hidden=!ready;
    if (!ready) return;

    const keys=selectedAttackKeys();
    const specs=[keys.damagePct,'finalDamagePct','bossAttackPct',keys.attackPct,'critDamagePct',keys.attack]
      .map(key=>({key,delta:key===keys.attack?100:1}));
    const results=compareSpecsWithConditionalContext(ctx,specs);
    const options=[];

    for (const result of results) {
      const gain=result.formulaGainPct;
      if (!result.ok || result.kind==='critical-hit' || !Number.isFinite(gain) || gain<=0) continue;
      const {key,delta}=result.change;
      // These gear changes add to one factor of the uncapped formula.
      options.push({key,amount:delta/gain,label:playerChangeLabel(key)});
    }
    options.sort((a,b)=>{
      if (a.key===keys.attack) return 1;
      if (b.key===keys.attack) return -1;
      return a.amount-b.amount;
    });
    const rows=$('gearSearchRows');
    const missing=specs.filter(spec=>!options.some(option=>option.key===spec.key));
    rows.innerHTML=options.map(({key,amount,label})=>{
      const isAttack=key===keys.attack;
      const units=amount*(isAttack?1:10);
      const rounded=Math.ceil(units-Number.EPSILON*Math.abs(units)*16);
      const display=isAttack?formatNumber(rounded):(rounded/10).toFixed(1);
      return `<li class="site-record-cell"><span>${escapeHtml(label)}</span><strong class="site-stat-value">+${display}<small>${isAttack?' 攻':'%'}</small></strong></li>`;
    }).join('');
    for(const {key} of missing){
      const item=document.createElement('li');
      item.className='site-record-cell gear-missing';
      const name=document.createElement('span');
      name.textContent=playerChangeLabel(key);
      const reason=document.createElement('small');
      reason.textContent=!(Number($('skillDamage').value)>0) && [keys.attackPct,'bossAttackPct'].includes(key)
        ? '請填技能傷害%' : '資料不足';
      item.append(name,reason);
      rows.append(item);
    }
    rows.hidden=!options.length;
    $('gearSearchEmpty').hidden=Boolean(options.length);
  }

  function renderQuickEfficiency() {
    $('quickPotionHint').hidden=!$('quickBossPotion').checked;
    if (!els.quickEfficiencyGrid) return;
    const ready=calcReadiness();
    const specs=quickEfficiencySpecs();
    const missingPanel=$('quickEfficiencyMissing');
    const missingText=$('quickEfficiencyMissingText');
    const fillButton=$('quickEfficiencyFillMissing');
    if (missingPanel && missingText && fillButton) {
      missingPanel.hidden=ready.ready||!ready.missing.length||Boolean(ready.contextMissing.length);
      if (!missingPanel.hidden) {
        const message=`還缺角色能力：${ready.missing.map(calcFieldLabel).join('、')}。補填後會自動顯示增幅。`;
        if (missingText.textContent!==message) missingText.textContent=message;
      }
    }
    if(els.quickEfficiencyGrid.contains($('quickEfficiencyFormula'))) els.quickEfficiencyGrid.after($('quickEfficiencyFormula'));
    const bonus=manualSkillBonuses();
    if (!ready.ready || bonus.invalid) {
      $('gearSearchPriority').hidden=true;
      renderGearSearchGuide(null,false);
      $('quickWholeEstimateHint').hidden=true;
      $('quickEfficiencyFormula').hidden=true;
      els.quickEfficiencyGrid.innerHTML='';
      return;
    }
    const ctx=comparisonContext();
    renderGearSearchGuide(ctx,true);
    const results=compareSpecsWithConditionalContext(ctx,specs);
    const finalIndex=specs.findIndex(spec=>spec.key==='finalDamagePct');
    updateFinalExample(specs[finalIndex].delta,invalidQuickDeltas.has('finalDamagePct')?null:results[finalIndex]);
    const ied=ctx.values.iedPct;
    const iedValue=Number.isFinite(ied)?`<b class="site-stat-value">${escapeHtml(formatNumber(ied))}%</b>`:'<small class="site-tool-notice" data-severity="critical">請補填無視防禦率</small>';
    els.quickEfficiencyGrid.innerHTML=results.map((r,index)=>quickCardMarkup(specs[index],r)).join('')+`
      <article class="gmsm-quick-efficiency-card site-summary-card gmsm-quick-ied-link">
        <div class="gmsm-quick-card-title"><div class="gmsm-quick-card-name"><strong>無視防禦率</strong><span class="gmsm-quick-ied-current">目前</span></div></div>
        <div class="gmsm-quick-result">${iedValue}</div>
        <button type="button" class="gmsm-quick-ied-toggle" data-gmsm-view="ied" aria-label="前往試算"><span class="quick-action-extra">前往</span>試算</button>
        <div class="gmsm-quick-whole-result gmsm-quick-ied-note"><span>依 BOSS 條件試算</span></div>
      </article>`;
    for(const card of els.quickEfficiencyGrid.children){
      window.GMSMGlass.decorate(card);
      window.GMSMGlass.setCardRole(card,'info');
    }
    for(const input of els.quickEfficiencyGrid.querySelectorAll('[data-quick-delta]')){
      input.step=integerStat(input.dataset.quickDelta)?'1':'0.01';
      const draft=invalidQuickDeltas.get(input.dataset.quickDelta);
      if(draft){input.value=draft.value;markQuickDelta(input,draft.message);}
      else if(quickDeltaDrafts.has(input.dataset.quickDelta))input.value=quickDeltaDrafts.get(input.dataset.quickDelta);
    }
    renderQuickEfficiencyFormula(ctx,specs,results);
    renderQuickWholeEstimates();
  }

  function focusQuickDelta(key) {
    const input=els.quickEfficiencyGrid?.querySelector(`[data-quick-delta="${CSS.escape(key)}"]`);
    if (!input) return;
    input.focus({preventScroll:true});
    try{input.select();}catch(_){}
  }


  function focusCharacterField(key) {
    if (!key) return;
    const action=els.resultSection.querySelector(`[data-ux-character-field-edit="${CSS.escape(key)}"]`);
    const editor=action?.closest('.ux-character-stat')?.querySelector('.ux-character-inline-input');
    if (editor) editor.focus({preventScroll:true});
    else action?.click();
  }

  function bindQuickEfficiencyEditing() {
    if (!els.quickEfficiencyGrid) return;
    $('resetQuickDeltas').addEventListener('click',()=>{
      invalidQuickDeltas.clear();
      quickDeltaDrafts.clear();
      quickEfficiencyCustomDeltas.clear();
      quickEfficiencyEditingKeys.clear();
      renderQuickEfficiency();
    });
    $('quickBossPotion').addEventListener('change',()=>{
      renderQuickEfficiency();
      renderEquipmentComparison();
    });
    $('characterOcrFillMissing')?.addEventListener('click',event=>focusCharacterField(event.currentTarget.dataset.field));
    $('quickEfficiencyFillMissing')?.addEventListener('click',()=>focusCharacterField(calcReadiness().missing[0]));
    els.quickEfficiencyGrid.addEventListener('pointerdown',event=>{
      const button=event.target.closest('.is-editing [data-quick-edit]');
      if(button&&button.closest('.is-editing')?.contains(document.activeElement))event.preventDefault();
    });
    els.quickEfficiencyGrid.addEventListener('click',event=>{
      const formulaButton=event.target.closest('[data-quick-formula]');
      if(formulaButton){
        const key=formulaButton.dataset.quickFormula;
        quickEfficiencyFormulaKey=quickEfficiencyFormulaKey===key?'':key;
        renderQuickEfficiency();
        els.quickEfficiencyGrid.querySelector(`[data-quick-formula="${CSS.escape(key)}"]`)?.focus({preventScroll:true});
        return;
      }
      const button=event.target.closest('[data-quick-edit]');
      if(!button)return;
      const key=String(button.dataset.quickEdit||'');
      if(!key)return;
      if(quickEfficiencyEditingKeys.has(key)){
        const input=button.closest('[data-quick-key]').querySelector('[data-quick-delta]');
        const message=validateQuickDelta(input);
        if(message){
          invalidQuickDeltas.set(key,{value:input.value,message});
          markQuickDelta(input,message);
          renderQuickWholeEstimates();
          focusQuickDelta(key);
          return;
        }
        quickEfficiencyCustomDeltas.set(key,input.valueAsNumber);
        quickDeltaDrafts.delete(key);
        invalidQuickDeltas.delete(key);
        quickEfficiencyEditingKeys.delete(key);
      }else quickEfficiencyEditingKeys.add(key);
      renderQuickEfficiency();
      if(quickEfficiencyEditingKeys.has(key))requestAnimationFrame(()=>focusQuickDelta(key));
    });
    $('quickSkillShare').addEventListener('input',renderQuickWholeEstimates);
    els.quickEfficiencyGrid.addEventListener('input',event=>{
      const input=event.target.closest('[data-quick-delta]');
      if(!input)return;
      const key=input.dataset.quickDelta,value=input.valueAsNumber;
      const message=validateQuickDelta(input);
      markQuickDelta(input,message);
      if(message){
        invalidQuickDeltas.set(key,{value:input.value,message});
        if(key==='finalDamagePct')updateFinalExample(0,null);
        if(quickEfficiencyFormulaKey===key)$('quickEfficiencyFormula').hidden=true;
      }else{
        invalidQuickDeltas.delete(key);
        quickDeltaDrafts.set(key,input.value);
        const ctx=comparisonContext(),specs=quickEfficiencySpecs();
        const results=compareSpecsWithConditionalContext(ctx,specs);
        const result=results[specs.findIndex(spec=>spec.key===key)];
        if(key==='finalDamagePct')updateFinalExample(value,result);
        const card=input.closest('[data-quick-key]');
        const gain=quickGainValue(result);
        card.dataset.quickGain=gain??'';
        const amount=card.querySelector('.gmsm-quick-result .site-stat-value');
        if(amount && gain!==null)amount.textContent=equipmentGainText(gain);
        if(quickEfficiencyFormulaKey===key)renderQuickEfficiencyFormula(ctx,specs,results);
      }
      renderQuickWholeEstimates();
    });
    els.quickEfficiencyGrid.addEventListener('keydown',event=>{
      const input=event.target.closest('[data-quick-delta]');
      if(!input||event.key!=='Enter')return;
      if(event.isComposing)return;
      event.preventDefault();
      input.closest('[data-quick-key]').querySelector('[data-quick-edit]').focus();
    });
  }

  function equipmentCompareKeys() {
    const keys=selectedAttackKeys();
    // Equipment comparison is for gear-provided stats. Skill damage is a
    // skill-context input, not an equipment row. IED and MaxDamage are
    // available here and surface their prerequisites when needed.
    return [keys.attack,keys.attackPct,keys.damagePct,'bossAttackPct','finalDamagePct','critDamagePct','iedSourcePct','maxDamage'];
  }

  function equipmentFieldMeta(key) {
    const attackKey=selectedAttackKeys().attack;
    if (key===attackKey) return {unit:'',step:'1',placeholder:'100',max:''};
    if (key==='maxDamage') return {unit:'',step:'1',placeholder:'10000000',max:''};
    if (key==='iedSourcePct') return {unit:'%',step:'0.01',placeholder:'1',max:'100'};
    return {unit:'%',step:'0.01',placeholder:'1',max:''};
  }

  function equipmentFieldLabel(key) {
    if (key==='iedSourcePct') return '無視防禦率';
    return playerChangeLabel(key);
  }

  function mappedEquipmentKey(key) {
    const active=selectedAttackKeys();
    const other=selectedAttackKeys(active.attack==='physicalAttack'?'magic':'physical');
    for(const stat of ['attack','attackPct','damagePct']){
      if(key===other[stat])return active[stat];
    }
    return key;
  }

  function equipmentOptionMarkup(selected='') {
    const keys=equipmentCompareKeys();
    return `<option value="">選擇能力</option>${keys.map(key=>`<option value="${key}"${key===selected?' selected':''}>${escapeHtml(equipmentFieldLabel(key))}</option>`).join('')}`;
  }

  function addEquipmentRow(side,spec={}) {
    const host=side==='A'?els.equipmentARows:els.equipmentBRows;
    if (!host || host.children.length>=8) return;
    const row=document.createElement('div');
    row.className='gmsm-equipment-row';
    const selected=mappedEquipmentKey(spec.key||'');
    const meta=equipmentFieldMeta(selected);
    const value=escapeHtml(String(spec.value??'').trim());
    row.innerHTML=`<select class="gmsm-equipment-field" aria-label="${side} 裝備能力">${equipmentOptionMarkup(selected)}</select><label><input class="gmsm-equipment-value" type="number" min="0" step="${meta.step}" ${meta.max?`max="${meta.max}"`:''} value="${value}" placeholder="${meta.placeholder}" inputmode="decimal"><span>${escapeHtml(meta.unit)}</span></label><button type="button" class="gmsm-equipment-remove" title="移除能力" aria-label="移除能力">×</button>`;
    host.appendChild(row);
    const select=row.querySelector('.gmsm-equipment-field'),input=row.querySelector('.gmsm-equipment-value'),unit=row.querySelector('label span');
    const updateMeta=()=>{
      const next=equipmentFieldMeta(select.value);
      unit.textContent=next.unit;
      input.step=next.step;
      input.placeholder=next.placeholder;
      if(next.max)input.max=next.max;else input.removeAttribute('max');
    };
    select.addEventListener('change',()=>{updateMeta();scheduleEquipmentComparison();});
    input.addEventListener('input',scheduleEquipmentComparison);
    row.querySelector('.gmsm-equipment-remove').addEventListener('click',()=>{row.remove();scheduleEquipmentComparison();});
    updateMeta();
  }

  // Percentages need enough precision to distinguish adjacent 0.01 steps.
  function safeEquipmentValue(key,value){
    return integerStat(key) ? Number.isSafeInteger(value) : Math.abs(value)<2**46;
  }

  function readEquipmentSide(side) {
    const host=side==='A'?els.equipmentARows:els.equipmentBRows;
    const totals={},counts={};let used=0,invalid=false,invalidReason='';
    [...(host?.querySelectorAll('.gmsm-equipment-row')||[])].forEach((row,index)=>{
      if(invalid)return;
      const key=row.querySelector('.gmsm-equipment-field')?.value||'';
      const input=row.querySelector('.gmsm-equipment-value');
      const raw=String(input?.value??'').trim();
      input.removeAttribute('aria-invalid');
      if(!key && raw==='' && !input.validity.badInput)return;
      if(!key || (raw===''&&!input.validity.badInput)){
        invalid=true;
        const prompt=!key?'請選擇能力':`請填寫「${equipmentFieldLabel(key)}」的數值`;
        invalidReason=`裝備 ${side} 第 ${index+1} 列${prompt}，或清空整列。`;
        return;
      }
      const error=fieldError(input,{integer:integerStat(key),max:key==='iedSourcePct'?100:undefined});
      if(error){invalid=true;invalidReason=`裝備 ${side} 第 ${index+1} 列「${equipmentFieldLabel(key)}」${error}。`;return;}
      const value=Number(raw);
      counts[key]=(counts[key]||0)+1;
      if (key==='iedSourcePct' && counts[key]>1){invalid=true;invalidReason='同一件裝備請只輸入一筆無視防禦率來源。';return;}
      const total=(totals[key]||0)+value;
      if(!safeEquipmentValue(key,total)){
        invalid=true;
        invalidReason=`裝備 ${side} 的「${equipmentFieldLabel(key)}」合計超出安全計算範圍，請調低數值。`;
        return;
      }
      totals[key]=total;used+=1;
    });
    return {totals,used,invalid,invalidReason};
  }

  function equipmentSwapNeedsSkill(a,b) {
    const keys=new Set([...Object.keys(a),...Object.keys(b)]);
    return [...keys].some(key=>Math.abs(Number(b[key]||0)-Number(a[key]||0))>1e-12 && compareChangeNeedsSkillDamage(key));
  }

  function validateEquipmentRemoval(totals) {
    // A is included in the visible panel. Check before B or the trial potion can offset it.
    for (const [key,amount] of Object.entries(totals)) {
      const current=panelValue(key==='iedSourcePct'?'iedPct':key);
      if (!Number.isFinite(current) || amount<=current+1e-9) continue;
      const unit=equipmentFieldMeta(key).unit;
      throw new Error(`目前裝備 A 的「${equipmentFieldLabel(key)}」合計 ${formatNumber(amount)}${unit}，超過角色面板的 ${formatNumber(current)}${unit}。請確認裝備數值或是否重複輸入。`);
    }
  }

  function applyEquipmentSwapContext(base,a,b) {
    const next={...base,values:{...(base.values||{})},extraIEDSourcesPct:[...(base.extraIEDSourcesPct||[])]};
    const keys=new Set([...Object.keys(a),...Object.keys(b)]);
    for (const key of keys) {
      const delta=Number(b[key]||0)-Number(a[key]||0);
      if (!Number.isFinite(delta)) throw new Error('裝備能力合計超出可計算範圍。');
      if (Math.abs(delta)<1e-12 || key==='iedSourcePct') continue;
      const panel=next.values?.[key];
      if(Number.isFinite(panel)&&(!safeEquipmentValue(key,panel)||!safeEquipmentValue(key,panel+delta))){
        throw new Error(`「${equipmentFieldLabel(key)}」的面板或換裝後數值超出安全計算範圍，請檢查輸入。`);
      }
      if (key==='maxDamage') {
        const current=next.values?.maxDamage;
        if (!Number.isSafeInteger(current)||current<=0) throw new Error('目前角色缺少有效的「最大傷害」。');
        const after=current+delta;
        if (!Number.isSafeInteger(after)||after<=0) throw new Error('更換後的最大傷害必須為有效的正整數。');
        next.values.maxDamage=after;
      } else {
        const current=next.values?.[key];
        if (!Number.isFinite(current)) throw new Error(`目前角色缺少「${equipmentFieldLabel(key)}」。`);
        const after=current+delta;
        if (key===selectedAttackKeys().attack && !(after>0)) throw new Error('更換後的攻擊力必須大於 0。');
        next.values[key]=after;
      }
    }

    return next;
  }

  function equipmentDeltaSummary(a,b,trial) {
    const parts=[];
    for (const key of equipmentCompareKeys()) {
      const delta=Number(b[key]||0)-Number(a[key]||0);
      if (!Number.isFinite(delta)||Math.abs(delta)<1e-12) continue;
      if(key==='iedSourcePct'&&trial?.ready){
        parts.push(`面板無視防禦率 ${formatNumber(trial.beforeTotalPct)}% → ${formatNumber(trial.afterTotalPct)}%`);
        continue;
      }
      const meta=equipmentFieldMeta(key);
      const unit=meta.unit==='%'?'%':(key==='maxDamage'?'':'');
      const value=key==='maxDamage'?Math.round(delta).toLocaleString('zh-TW'):Number(delta.toFixed(2));
      parts.push(`${equipmentFieldLabel(key)} ${delta>=0?'+':''}${value}${unit}`);
    }
    return parts;
  }

  let equipmentGainEstimate=null;

  function tinyGain(gain){
    return gain!==0 && Math.abs(gain)<0.0001;
  }
  function equipmentGainText(gain) {
    if(tinyGain(gain))return gain>0?'增幅 < 0.0001%':'降幅 < 0.0001%';
    return `${gain>0?'+':''}${gain.toFixed(4)}%`;
  }

  function setEquipmentGain(id,gain) {
    const element=$(id);
    element.textContent=equipmentGainText(gain);
    element.classList.toggle('is-tiny-gain',tinyGain(gain));
    element.dataset.tone=gain===0?'neutral':gain>0?'success':'negative';
  }

  function renderEquipmentStableEstimate() {
    const share=stableDamageShare();
    const valid=share!==null;
    const boundaryRow=$('equipmentBoundaryRow');
    $('equipmentMathWhole').hidden=!equipmentGainEstimate||!valid;
    $('equipmentStableOutcome').hidden=!equipmentGainEstimate||!valid;
    if(!equipmentGainEstimate||!valid){
      $('equipmentStableGain').textContent='—';
      $('equipmentStableGain').dataset.tone='neutral';
      boundaryRow.hidden=true;
      return;
    }
    const {uncappedGain,capGain}=equipmentGainEstimate;
    const gain=uncappedGain*(1-share/100)+capGain*share/100;
    setEquipmentGain('equipmentStableGain',gain);
    $('equipmentMathWhole').textContent=`整場增幅 ≈ 未卡頂增幅 × 未卡頂占比 ＋ 上限增幅 × 穩頂占比。
${equipmentGainText(uncappedGain)} × ${formatNumber(100-share)}% ＋ ${equipmentGainText(capGain)} × ${share}% ≈ ${equipmentGainText(gain)}`;
    const difference=capGain-uncappedGain;
    const boundary=difference===0?NaN:-uncappedGain/difference*100;
    const element=$('equipmentStableBoundary');
    const hasBoundary=Number.isFinite(boundary)&&boundary>0&&boundary<100;
    boundaryRow.hidden=false;
    $('equipmentAdviceLabel').textContent=hasBoundary?'裝備效益分界點':'裝備比較建議';
    const ratioLabel=$('equipmentBoundaryRatio');
    if(!hasBoundary){
      ratioLabel.textContent='';
      const tied=value=>value===0;
      const better=uncappedGain+capGain>0?'B':'A';
      if(tied(uncappedGain)&&tied(capGain)) element.textContent='兩件裝備的預估效益相同。';
      else if(tinyGain(gain)) element.textContent='兩件裝備的預估效益極為接近。';
      else if(tied(uncappedGain)||tied(capGain)) element.textContent=`穩頂占比為 ${tied(uncappedGain)?0:100}% 時兩件效益相同，其餘占比下裝備 ${better} 較有利。`;
      else element.textContent=`無論穩頂占比多少，裝備 ${better} 都較有利。`;
      return;
    }
    const ratio=Number(boundary.toFixed(2));
    ratioLabel.textContent=`約 ${ratio}%`;
    const relation=share===boundary?'正好落在':share===ratio?'接近':share<boundary?'低於':'高於';
    const advice=Math.abs(gain)<0.0001?'兩件裝備效益相近':gain>0?'換成裝備 B 較有利':'保留裝備 A 較有利';
    element.innerHTML=`你的穩頂傷害占比為 <strong>${formatNumber(share)}%</strong>，${relation}分界點，${advice}。`;
  }

  function bindEquipmentStableEstimate() {
    const input=$('equipmentStableShareNumber');
    const toggle=$('equipmentStableEnabled');
    const syncEstimates=()=>{
      const enabled=toggle.checked;
      $('equipmentStableControls').hidden=!enabled;
      $('equipmentStableShareWarning').hidden=!enabled;
      input.disabled=!enabled;
      const blank=input.value.trim()==='';
      const valid=stableDamageShare()!==null;
      input.required=enabled;
      const invalid=enabled&&!valid;
      input.setAttribute('aria-invalid',String(invalid));
      const hint=$('equipmentStableShareHint');
      if (!enabled) hint.innerHTML='預設比較未卡頂時的傷害增幅。啟用後，可估算<strong class="site-tool-notice" data-severity="operation">整場戰鬥的傷害增幅</strong>。';
      else if (blank&&!input.validity.badInput) hint.textContent='請先填寫穩頂傷害占比，沒有穩頂技能請填 0。';
      else if (invalid) hint.textContent='請輸入 0～100% 的穩頂傷害占比，最多兩位小數。';
      else {
        const share=Number(input.value);
        const remaining=Number((100-share).toFixed(8));
        hint.innerHTML=`穩頂傷害占 ${share}%，一般能力提升只會影響剩下 <strong class="site-tool-notice" data-severity="operation">${remaining}%</strong> 的傷害。`;
      }
      hint.classList.toggle('is-invalid',invalid);
      renderEquipmentStableEstimate();
      renderAdvancedDirect();
      renderQuickWholeEstimates();
    };
    input.addEventListener('input',syncEstimates);
    toggle.addEventListener('change',syncEstimates);

    syncEstimates();
  }

  function renderEquipmentComparison() {
    if (!els.equipmentCompareOutput) return;
    $('equipmentBossPotion').checked=$('quickBossPotion').checked;
    $('equipmentArmor').checked=$('iedArmorBreak').checked;
    equipmentGainEstimate=null;
    $('equipmentMathBase').textContent='';
    $('equipmentMathCap').textContent='';
    $('equipmentMathWhole').textContent='';
    $('equipmentCompareResult').hidden=false;
    $('equipmentCompareMetrics').hidden=true;
    const ready=calcReadiness(),a=readEquipmentSide('A'),b=readEquipmentSide('B');
    $('equipmentStableCard').hidden=!ready.ready;
    renderEquipmentStableEstimate();
    const status=(text,tone='')=>{if(els.equipmentCompareStatus){els.equipmentCompareStatus.hidden=!text;els.equipmentCompareStatus.textContent=text;els.equipmentCompareStatus.dataset.tone=tone;}};
    if (!ready.ready) {
      status('等待角色能力','pending');
      const hint=ready.missing.length?'請補填角色面板的「'+ready.missing.map(equipmentFieldLabel).join('」、「')+'」。':'請先選擇主要攻擊類型。';
      els.equipmentCompareOutput.innerHTML='<span class="gmsm-equipment-result-label">比較結果</span><strong>先完成角色能力</strong><small>'+escapeHtml(hint)+'</small>';
      return;
    }
    if(manualSkillBonuses().invalid){
      status('請檢查輸入','warning');
      els.equipmentCompareOutput.textContent='請先修正上方的技能額外加成。';
      return;
    }
    if (a.invalid||b.invalid) {
      status('請檢查輸入','warning');
      els.equipmentCompareOutput.innerHTML=`<span class="gmsm-equipment-result-label">比較結果</span><strong>請檢查裝備能力</strong><small>${escapeHtml(a.invalidReason||b.invalidReason||'請修正後再比較。')}</small>`;
      return;
    }
    if (!a.used || !b.used) {
      status('');
      els.equipmentCompareOutput.innerHTML='<span class="gmsm-equipment-result-label">比較結果</span><strong>輸入目前裝備 A 與新裝備 B</strong>';
      return;
    }

    const diff=(key)=>Number(b.totals[key]||0)-Number(a.totals[key]||0);
    const hasIed=Math.abs(diff('iedSourcePct'))>1e-12;
    const hasMax=Math.abs(diff('maxDamage'))>1e-12;
    const requiresCrit=Math.abs(diff('critDamagePct'))>1e-12;
    // An absent equipment row contributes zero. A missing panel value is unknown.
    const missing=[];
    if(requiresCrit&&!Number.isFinite(panelValue('critDamagePct')))missing.push('致命攻擊傷害%');
    if(hasIed&&!Number.isFinite(panelValue('iedPct')))missing.push('無視防禦率');
    if(hasMax&&!Number.isFinite(panelValue('maxDamage')))missing.push('最大傷害');
    if(missing.length){
      status('等待角色能力','pending');
      els.equipmentCompareOutput.innerHTML='<span class="gmsm-equipment-result-label">比較結果</span><strong>目前無法完成比較</strong><small>目前角色缺少有效的「'+missing.join('」、「')+'」。請先在角色面板補填。</small>';
      return;
    }
    const targetDefense=targetDefensePctValue();
    if (hasIed && targetDefense===null) {
      status('還缺 BOSS 條件','warning');
      els.equipmentCompareOutput.innerHTML='<span class="gmsm-equipment-result-label">比較結果</span><strong>先選擇 BOSS</strong><small>無視防禦率變動需要 BOSS 防禦率。請在上方選擇 BOSS。</small>';
      return;
    }

    const skillRaw=String(els.skillDamage?.value??'').trim(),hasSkill=validSkill(skillRaw);
    const needsSkill=equipmentSwapNeedsSkill(a.totals,b.totals);
    if (needsSkill&&!hasSkill) {
      status('還缺技能倍率','warning');
      els.equipmentCompareOutput.innerHTML='<span class="gmsm-equipment-result-label">比較結果</span><strong>技能傷害% 請填寫大於 0 的整數</strong><small>此裝備差異包含攻擊力%或 BOSS攻擊力%。</small>';
      return;
    }

    try {
      validateEquipmentRemoval(a.totals);
      const rawCtx=comparisonContext();
      const ctx=hasSkill?rawCtx:{...rawCtx,skillDamage:100};
      const before=engine().formula(ctx,{requireCritDamage:requiresCrit});
      const afterCtx=applyEquipmentSwapContext(ctx,a.totals,b.totals);
      const after=engine().formula(afterCtx,{requireCritDamage:requiresCrit});
      if (![before.total,after.total].every(value=>Number.isFinite(value)&&value>0)) {
        throw new Error('換裝前後的傷害必須大於 0。請確認角色面板及裝備數值。');
      }
      const formulaRatio=after.total/before.total;
      const {skill,armor,valid,skillIEDPct,error}=bossTrialSettings();
      if((hasIed||hasMax)&&!valid) throw new Error(error);
      const oldSource=a.totals.iedSourcePct||0;
      const trial=targetDefense!==null&&valid&&Number.isFinite(ctx.values.iedPct)
        ? evaluateBossTrial(ctx.values.iedPct,hasIed&&oldSource>0?'REPLACE':'ADD',
            oldSource,hasIed?b.totals.iedSourcePct||0:0,targetDefense,skillIEDPct)
        : null;
      if(hasIed&&!trial?.ready) throw new Error(trial?.reason||'請先填寫角色的無視防禦率。');
      const defenseRatio=hasIed?trial.ratio:1;
      const uncappedGain=(formulaRatio*defenseRatio-1)*100;
      const maxRatio=hasMax?afterCtx.values.maxDamage/ctx.values.maxDamage:1;
      const capGain=(maxRatio*defenseRatio-1)*100;
      if(!Number.isFinite(uncappedGain)||!Number.isFinite(capGain)){
        throw new Error('目前資料無法計算裝備效益。');
      }
      const useBossCap=trial?.ready&&Number.isFinite(ctx.values.maxDamage)&&ctx.values.maxDamage>0;
      const beforeCap=useBossCap?ctx.values.maxDamage*trial.beforeFactor:ctx.values.maxDamage;
      const afterCap=useBossCap?afterCtx.values.maxDamage*trial.afterFactor:afterCtx.values.maxDamage;
      const capLabel=useBossCap||hasIed?'對 BOSS 的單擊上限增幅':'最大傷害上限增幅';
      const capNumbers=Number.isFinite(beforeCap)&&beforeCap>0&&Number.isFinite(afterCap)
        ? `${formatNumber(Math.round(beforeCap))} → ${formatNumber(Math.round(afterCap))}`
        : '';
      const capNote=capGain===0?'上限相同':capNumbers||(hasIed?`BOSS 防禦率 ${formatNumber(targetDefense)}%`:'依面板最大傷害計算');
      $('equipmentUncappedNote').textContent=hasSkill?'依所選技能試算':'';
      $('equipmentCapLabel').textContent=capLabel;
      $('equipmentCapNote').textContent=capNote;
      setEquipmentGain('equipmentUncappedGain',uncappedGain);
      setEquipmentGain('equipmentCapGain',capGain);
      const changes=equipmentDeltaSummary(a.totals,b.totals,trial);
      if(hasIed||(useBossCap&&hasMax)) changes.push(`BOSS 防禦率 ${formatNumber(targetDefense)}% · 技能額外無視 ${formatNumber(skill)}% · ${armor?'已':'未'}計入破壞防具`);
      if(!changes.length)changes.push('兩件能力相同');
      changes.push($('quickBossPotion').checked?'魔王秘藥已啟用':'魔王秘藥未啟用');
      $('equipmentComparisonChanges').textContent=changes.join(' · ');
      const factor=n=>n!==1&&Number(n.toFixed(7))===1?n:Number(n.toFixed(7));
      const bonusTerms=`技能專屬${selectedAttackKeys().label}傷害 +${ctx.skillSpecificDamage}%、技能最終傷害 +${ctx.skillFinalDamage}%（換裝前後相同）`;
      $('equipmentMathBase').textContent=`${bonusTerms}
未卡頂增幅 ≈（換裝傷害倍率 × 防禦修正倍率 − 1）× 100%
（${factor(formulaRatio)} × ${factor(defenseRatio)} − 1）× 100% ≈ ${equipmentGainText(uncappedGain)}`;
      $('equipmentMathCap').textContent=`上限增幅 ≈（最大傷害倍率 × 防禦修正倍率 − 1）× 100%
（${factor(maxRatio)} × ${factor(defenseRatio)} − 1）× 100% ≈ ${equipmentGainText(capGain)}`;
      equipmentGainEstimate={uncappedGain,capGain};
      $('equipmentCompareResult').hidden=true;
      $('equipmentCompareMetrics').hidden=false;
      renderEquipmentStableEstimate();
      status('');
    } catch (error) {
      status('無法比較','warning');
      els.equipmentCompareOutput.innerHTML=`<span class="gmsm-equipment-result-label">比較結果</span><strong>目前無法完成比較</strong><small>${escapeHtml(error?.message||String(error))}</small>`;
    }
  }

  let equipmentCompareTimer=0;
  function scheduleEquipmentComparison() {
    clearTimeout(equipmentCompareTimer);
    equipmentCompareTimer=setTimeout(renderEquipmentComparison,280);
  }

  function refreshEquipmentCompareOptions() {
    for (const host of [els.equipmentARows,els.equipmentBRows]) {
      if (!host) continue;
      [...host.querySelectorAll('.gmsm-equipment-row')].forEach(row=>{
        const select=row.querySelector('.gmsm-equipment-field'),prior=select?.value||'';
        if (!select) return;
        select.innerHTML=equipmentOptionMarkup(mappedEquipmentKey(prior));
        const input=row.querySelector('.gmsm-equipment-value'),unit=row.querySelector('label span'),meta=equipmentFieldMeta(select.value);if(unit)unit.textContent=meta.unit;if(input){input.step=meta.step;input.placeholder=meta.placeholder;if(meta.max)input.max=meta.max;else input.removeAttribute('max');}
      });
    }
    scheduleEquipmentComparison();
  }

  function setAdvancedResult(el,label,value,note='',tone='') {
    if(!el)return;
    el.dataset.tone=tone;
    el.innerHTML=`<span>${escapeHtml(label)}</span><strong>${escapeHtml(value)}</strong>${note?`<small>${escapeHtml(note)}</small>`:''}`;
  }

  // 僅用於無視與大傷分頁。先消除乘法帶來的浮點尾差，再截斷百分比。
  function remainingPct(totalIed) {
    const tenths = Number(((100 - totalIed) * 10).toFixed(10));
    return Math.trunc(tenths) / 10;
  }
  function remainingStep(totalIed) {
    return `${Number((100 - totalIed).toFixed(9))}% → ${remainingPct(totalIed).toFixed(1)}%`;
  }
  const bossTrialDefense = {
    combineIEDPct(values) { return window.GMSMDefenseContextV02.combineIEDPct(values); },
    defenseFactor(bossPct,totalIed) {
      if (bossPct == null || totalIed == null) return null;
      return Math.max(0, 1 - bossPct * remainingPct(totalIed) / 10000);
    }
  };

  // Preserve incomplete text (e.g. "-") instead of letting number inputs serialize it as empty.
  function syncSkillIed(raw){
    const reason=numericError(raw,{max:100,optional:true});
    const error=reason?'技能額外無視防禦率'+(reason==='請輸入一般數字'?'請輸入有效數字':reason)+'。':'';
    for(const field of [$('gmsmBossCapSkillIed'),$('equipmentSkillIed')]){
      if(field.value!==raw)field.value=raw;
      field.setCustomValidity(error);
      field.setAttribute('aria-invalid',String(Boolean(error)));
    }
    return error;
  }

  function bossTrialSettings() {
    const input=$('gmsmBossCapSkillIed');
    const skill=Number(input.value),armor=$('iedArmorBreak').checked;
    const error=syncSkillIed(input.value);
    return {skill,armor,error,valid:!error,skillIEDPct:error?null:armor?bossTrialDefense.combineIEDPct([skill,25]):skill};
  }

  function evaluateBossTrial(panelTotalPct,mode,oldSourcePct,newSourcePct,targetDefensePct,skillIEDPct) {
    return window.GMSMIEDSourceReplacementV01.evaluate({
      mode,panelTotalPct,oldSourcePct,newSourcePct,targetDefensePct,skillIEDPct,engine:bossTrialDefense
    });
  }


  function renderBossCapDiagram({defense,exampleDefense,exampleIed,exampleFactor,exampleMax,actualContext,actualMax,skillIed,skillValid}) {
    const baseline=defense.defenseFactor(exampleDefense,0);
    const recovered=Math.max(0,exampleFactor-baseline);
    const blocked=Math.max(0,1-exampleFactor);
    const pct=value=>`${formatNumber(value*100)}%`;
    const setBar=(id,segments,description)=>{
      const bar=$(id);
      bar.setAttribute('aria-label',description);
      // Mobile: keep small labels outside the bar without changing segment proportions.
      const labels=['原本傷害','面板無視','技能額外無視','破壞防具'];
      const outside=([value],i)=>value>0 && value<(i===0?0.16:i===segments.length-1?0.34:0.24);
      bar.parentElement.dataset.breakdown=segments
        .map((part,i)=>outside(part,i)?(i===segments.length-1?'BOSS 擋下 '+part[1].split(' ')[0]:labels[i]+' '+part[1]):'')
        .filter(Boolean).join('\n');
      segments.forEach(([value,label],index)=>{
        const segment=bar.children[index];
        segment.toggleAttribute('data-label-outside',outside(segments[index],index));
        segment.style.flexGrow=String(value*100);
        segment.hidden=value<=0;
        segment.textContent=value>=0.12?label:'';
      });
    };
    $('gmsmCapDiagramCaption').textContent=`${actualContext?'目前條件':'示範條件'}：BOSS 防禦 ${formatNumber(exampleDefense)}%、${actualMax?'面板最大傷害':'示範最大傷害'} ${formatNumber(exampleMax)}`;
    $('gmsmCapDiagramCurrentLabel').textContent=`有無視 ${formatNumber(exampleIed)}%`;
    setBar('gmsmCapDiagramBaseline',[[baseline,pct(baseline)],[1-baseline,`${pct(1-baseline)} 防禦`]],`可打 ${pct(baseline)}，BOSS 防禦抵擋 ${pct(1-baseline)}`);
    setBar('gmsmCapDiagramCurrent',[[baseline,pct(baseline)],[recovered,`+${pct(recovered)}`],[blocked,`${pct(blocked)} 防禦`]],`原有傷害 ${pct(baseline)}，無視防禦抵銷 ${pct(recovered)}，剩餘防禦 ${pct(blocked)}`);
    $('gmsmCapDiagramBaselineValue').textContent=formatNumber(Math.round(exampleMax*baseline));
    $('gmsmCapDiagramCurrentValue').textContent=formatNumber(Math.round(exampleMax*exampleFactor));
    $('gmsmCapDiagramMeaning').textContent=`沒有無視時，這隻 BOSS 會擋掉 ${formatNumber(exampleDefense)}% 的傷害，上限只剩 ${formatNumber(Math.round(exampleMax*baseline))}。\n有 ${formatNumber(exampleIed)}% 無視後，剩餘比例 ${remainingStep(exampleIed)}，BOSS 擋掉 ${pct(blocked)}，最高就能打到 ${formatNumber(Math.round(exampleMax*exampleFactor))}（面板的 ${pct(exampleFactor)}）。`;
    const skillRow=$('gmsmCapDiagramSkillRow');
    const skillMeaning=$('gmsmCapDiagramSkillMeaning');
    skillRow.hidden=skillMeaning.hidden=!Number.isFinite(skillIed);
    const skillTotal=defense.combineIEDPct([exampleIed,skillIed??0]);
    const skillFactor=defense.defenseFactor(exampleDefense,skillTotal);
    const skillRecovered=Math.max(0,skillFactor-exampleFactor);
    const skillBlocked=Math.max(0,1-skillFactor);
    const skillMax=Math.round(exampleMax*skillFactor);
    $('gmsmCapDiagramSkillLabel').textContent=`加技能額外無視 ${formatNumber(skillIed??0)}%`;
    setBar('gmsmCapDiagramSkill',[[baseline,pct(baseline)],[recovered,`+${pct(recovered)}`],[skillRecovered,`+${pct(skillRecovered)}`],[skillBlocked,`${pct(skillBlocked)} 防禦`]],`原有傷害 ${pct(baseline)}，面板無視增加 ${pct(recovered)}，技能額外無視再增加 ${pct(skillRecovered)}，剩餘防禦 ${pct(skillBlocked)}`);
    $('gmsmCapDiagramSkillValue').textContent=formatNumber(skillMax);
    skillMeaning.querySelector('span').textContent=`是技能額外無視增加的上限。剩餘比例 ${remainingStep(skillTotal)}，BOSS 擋掉 ${pct(skillBlocked)}。\n單擊上限從 ${formatNumber(Math.round(exampleMax*exampleFactor))} 提高到 ${formatNumber(skillMax)}（面板的 ${pct(skillFactor)}）。`;
    const armorRow=$('gmsmCapDiagramArmorRow');
    const armorMeaning=$('gmsmCapDiagramArmorMeaning');
    armorRow.hidden=armorMeaning.hidden=!skillValid;
    if(armorRow.hidden) return;
    const armorTotal=defense.combineIEDPct([exampleIed,skillIed??0,25]);
    const armorFactor=defense.defenseFactor(exampleDefense,armorTotal);
    const armorRecovered=Math.max(0,armorFactor-skillFactor);
    const armorBlocked=Math.max(0,1-armorFactor);
    const armorMax=Math.round(exampleMax*armorFactor);
    setBar('gmsmCapDiagramArmor',[[baseline,pct(baseline)],[recovered,`+${pct(recovered)}`],[skillRecovered,`+${pct(skillRecovered)}`],[armorRecovered,`+${pct(armorRecovered)}`],[armorBlocked,`${pct(armorBlocked)} 防禦`]],`加破壞防具後的上限為 ${pct(armorFactor)}，其中破壞防具再增加 ${pct(armorRecovered)}，剩餘防禦 ${pct(armorBlocked)}`);
    $('gmsmCapDiagramArmorValue').textContent=formatNumber(armorMax);
    armorMeaning.querySelector('span').textContent=`是破壞防具帶來的提升。這裡將破壞防具視為獨立的 25% 無視防禦率，合併後的剩餘比例 ${remainingStep(armorTotal)}。\n單擊上限由 ${formatNumber(skillMax)} 變為 ${formatNumber(armorMax)}（面板的 ${pct(armorFactor)}）。\n每段最多再多打 ${formatNumber(armorMax-skillMax)}。`;
  }

  function renderFormulaSteps(element,steps) {
    const content=document.createDocumentFragment();
    steps.forEach((step,index)=>{
      if(index)content.append('\n');
      if(typeof step==='string'){
        content.append(step);
        return;
      }
      content.append(step.formula);
      const result=document.createElement('strong');
      result.className='gmsm-formula-result';
      result.textContent=step.result;
      content.append(result);
    });
    element.replaceChildren(content);
  }

  function renderBossCapPreview(values,targetDefense) {
    const status=$('gmsmBossCapStatus'), results=$('gmsmBossCapResults');
    const skillInput=$('gmsmBossCapSkillIed');
    const skillIed=Number(skillInput.value);
    const {maxDamage,iedPct}=values;
    const defense=bossTrialDefense;
    const actualContext=Number.isFinite(targetDefense)&&(Number.isFinite(iedPct)||targetDefense===0);
    const exampleDefense=actualContext?targetDefense:80;
    const exampleIed=actualContext?(iedPct??0):50;
    const exampleFactor=defense.defenseFactor(exampleDefense,exampleIed);
    const actualMax=actualContext&&Number.isSafeInteger(maxDamage)&&maxDamage>0;
    const exampleMax=actualMax?maxDamage:100000000;
    const trial=bossTrialSettings();
    renderBossCapDiagram({defense,exampleDefense,exampleIed,exampleFactor,exampleMax,actualContext,actualMax,skillIed:skillInput.value.trim()&&trial.valid?skillIed:null,skillValid:trial.valid});
    let message='';
    if(targetDefense===null) message='請先選擇 BOSS。';
    else if(!Number.isSafeInteger(maxDamage)||maxDamage<=0) message='請填寫角色的最大傷害。';
    else if(!Number.isFinite(iedPct)&&targetDefense!==0) message='請填寫角色的無視防禦率。';
    else if(!trial.valid) message=trial.error;
    status.textContent=message;
    status.hidden=!message;
    results.hidden=Boolean(message);
    const formulaExample=$('gmsmBossCapFormulaExample');
    if(message){
      formulaExample.textContent=message;
      return;
    }

    const decimal=value=>Number((value/100).toFixed(10));
    const steps=[
      `最大傷害 ${formatNumber(maxDamage)}、BOSS 防禦率 ${formatNumber(targetDefense)}%\n面板無視 ${Number.isFinite(iedPct)?formatNumber(iedPct)+'%':'未知'}、技能額外無視 ${formatNumber(skillIed)}%`
    ];
    const cap=(label,...additionalIed)=>{
      const totalIed=defense.combineIEDPct([iedPct,...additionalIed]);
      const factor=defense.defenseFactor(targetDefense,totalIed);
      const value=formatNumber(Math.round(maxDamage*factor));
      if(Number.isFinite(iedPct)){
        const sources=[iedPct,...additionalIed].map(source=>`(1 − ${decimal(source)})`).join(' × ');
        steps.push(`\n${label}：剩餘比例 = ${sources} = ${remainingStep(totalIed)}`,
          {formula:`上限 = ${formatNumber(maxDamage)} × [1 − ${decimal(targetDefense)} × ${decimal(remainingPct(totalIed))}] = `,result:value});
      } else {
        steps.push({formula:`${label}：BOSS 防禦率為 0%，單擊上限 = `,result:value});
      }
      return value;
    };
    $('gmsmBossCapCurrent').textContent=cap('一般攻擊');
    $('gmsmBossCapWithSkill').textContent=cap('技能額外無視',skillIed);
    $('gmsmBossCapWithArmor').textContent=cap('技能額外無視＋破壞防具',skillIed,25);
    renderFormulaSteps(formulaExample,steps);
  }

  function renderIedFormulaExample(mode,skillIEDPct,skill,armor,result=null) {
    const extra=`(1 − ${Number((skill/100).toFixed(10))})${armor?' × (1 − 0.25)':''}`;
    const actual=Boolean(result?.ready);
    const sample=actual?result:window.GMSMIEDSourceReplacementV01.evaluate({
      mode,panelTotalPct:62.86,oldSourcePct:5,newSourcePct:mode==='ADD'?1:10,targetDefensePct:70,skillIEDPct,engine:bossTrialDefense
    });
    if(!sample.ready) return;
    const decimal=value=>Number((value/100).toFixed(10));
    const before=decimal(sample.beforeTotalPct);
    const next=decimal(sample.newSourcePct);
    const sourceStep=sample.mode==='REPLACE'
      ? `1 − [(1 − ${before}) ÷ (1 − ${decimal(sample.oldSourcePct)})] × (1 − ${next})`
      : `1 − (1 − ${before}) × (1 − ${next})`;
    const defense=decimal(sample.targetDefensePct);
    const steps=[
      ...(actual?[]:['示範數值（填齊後會自動更新）']),
      `面板無視：${sourceStep} = ${Number(sample.afterTotalPct.toFixed(9))}%`,
      `原有效無視：1 − (1 − ${before}) × ${extra} = ${Number(sample.beforeEffectivePct.toFixed(9))}%`,
      `新有效無視：1 − (1 − ${decimal(sample.afterTotalPct)}) × ${extra} = ${Number(sample.afterEffectivePct.toFixed(9))}%`,
      `提升前剩餘比例：${remainingStep(sample.beforeEffectivePct)}\n提升前倍率：1 − ${defense} × ${decimal(remainingPct(sample.beforeEffectivePct))} = ${sample.beforeFactor.toFixed(8)}`,
      `提升後剩餘比例：${remainingStep(sample.afterEffectivePct)}\n提升後倍率：1 − ${defense} × ${decimal(remainingPct(sample.afterEffectivePct))} = ${sample.afterFactor.toFixed(8)}`,
      {formula:`傷害倍率增幅：(${sample.afterFactor.toFixed(8)} ÷ ${sample.beforeFactor.toFixed(8)} − 1) × 100% = `,result:`${sample.gainPct.toFixed(4)}%`}
    ];
    renderFormulaSteps($('gmsmIedFormulaExample'),steps);
  }

  function renderMaxBenefit(max,share) {
    const whole=share!==null;
    const limitLabel=whole?'預估整場傷害增幅':'最大傷害上限增幅';
    $('maxShareRule').hidden=!whole;
    $('maxShareWarning').textContent=whole
      ? `穩頂占比 ${share}%，假設這些攻擊都能打到新上限。`
      : '打不到新上限，實際傷害增幅會低於試算的上限增幅。';
    const maxReady=Number.isSafeInteger(max)&&max>0;
    if(els.advancedMaxCurrent) els.advancedMaxCurrent.textContent=maxReady?formatNumber(max):'—';
    const rawDelta=String(els.advancedMaxDamageDelta?.value??'').trim();
    const maxDelta=Number(rawDelta);
    const deltaError=fieldError(els.advancedMaxDamageDelta,{integer:true});
    const maxDeltaReady=!deltaError&&Number.isSafeInteger(max+maxDelta);
    const actual=maxReady&&maxDeltaReady;
    const base=actual?max:800927699;
    const increase=actual?maxDelta:10000000;
    const capGain=increase/base*100;
    const gain=whole?capGain*share/100:capGain;
    const formatCapGain=value=>tinyGain(value)?equipmentGainText(value):value.toFixed(whole||value<0.01?4:2)+'%';
    const percent=formatCapGain(gain);
    const steps=[
      ...(actual?[]:['示範數值（填齊後會自動更新）']),
      {formula:`提升後面板最大傷害：${formatNumber(base)} ＋ ${formatNumber(increase)} = `,result:formatNumber(base+increase)},
      {formula:`上限增幅：${formatNumber(increase)} ÷ ${formatNumber(base)} × 100% = `,result:formatCapGain(capGain)}
    ];
    if(whole) steps.push({formula:`整場增幅：${formatCapGain(capGain)} × ${share}% ≈ `,result:percent});
    renderFormulaSteps($('gmsmMaxFormulaExample'),steps);
    if(!maxReady){
      setAdvancedResult(els.advancedMaxDamageResult,limitLabel,'請填寫目前最大傷害','','pending');
    } else if(!maxDeltaReady){
      setAdvancedResult(els.advancedMaxDamageResult,limitLabel,'請檢查增加值',deltaError||'加總後的最大傷害過大','warning');
    } else {

      setAdvancedResult(els.advancedMaxDamageResult,limitLabel,tinyGain(gain)?percent:`+${percent}`,
        `${formatNumber(max)} → ${formatNumber(max+maxDelta)}`,'success');
    }
  }

  function renderAdvancedDirect() {
    const mode=$('gmsmAdvancedIedMode').querySelector('input:checked').value;
    const replacing=mode==='REPLACE';
    $('gmsmAdvancedIedOldField').hidden=!replacing;
    $('gmsmAdvancedIedNewLabel').textContent=replacing?'新的來源':'新增來源';
    const values=currentValues();
    $('gmsmAdvancedIedCurrent').textContent=Number.isFinite(values.iedPct)?`${formatNumber(values.iedPct)}%`:'—';
    const share=stableDamageShare();
    renderMaxBenefit(values.maxDamage,share);
    const targetDefense=targetDefensePctValue();
    renderBossCapPreview(values,targetDefense);
    const iedLabel=share===null?'對指定 BOSS 的傷害倍率增幅':'預估整場傷害增幅';
    const {skill,armor,skillIEDPct,valid,error}=bossTrialSettings();
    $('armorFactor').hidden=!armor;
    if(!valid){
      const message=error;
      $('iedShareHint').textContent=message;
      $('gmsmIedFormulaExample').textContent=message;
      setAdvancedResult(els.advancedIedResult,iedLabel,'請檢查技能額外無視','','warning');
      return;
    }
    const condition=skill ? `技能額外無視 ${skill}%` : '面板無視';
    const armorHint=armor?'已計入破壞防具 25%':'未計入破壞防具';
    $('iedShareHint').textContent=share===null
      ? `依${condition}試算，${armorHint}。`
      : `假設整場套用${condition}，${armorHint}。`;
    renderIedFormulaExample(mode,skillIEDPct,skill,armor);
    if(targetDefense===null){
      setAdvancedResult(els.advancedIedResult,iedLabel,'先選擇 BOSS','','pending');
      return;
    }
    const oldSource=$('gmsmAdvancedIedOld');
    const newSource=els.advancedIedDelta;
    const oldError=replacing?fieldError(oldSource,{max:100,optional:true}):'';
    const newError=fieldError(newSource,{max:100,optional:true});
    if(oldError||newError){
      const message=oldError?'原本來源'+oldError:(replacing?'新的來源':'新增來源')+newError;
      setAdvancedResult(els.advancedIedResult,iedLabel,message,'','warning');
      $('gmsmIedFormulaExample').textContent=message;
      return;
    }
    if(!newSource.value||(replacing&&!oldSource.value)){
      setAdvancedResult(els.advancedIedResult,iedLabel,'請填寫來源倍率','','pending');
      return;
    }
    const result=evaluateBossTrial(values.iedPct,mode,oldSource.value,newSource.value,targetDefense,skillIEDPct);
    if(!result.ready){
      setAdvancedResult(els.advancedIedResult,iedLabel,'目前無法計算',result.reason,'warning');
      return;
    }
    renderIedFormulaExample(mode,skillIEDPct,skill,armor,result);
    const gain=result.gainPct;
    const detail=`面板無視防禦率 ${formatNumber(result.beforeTotalPct)}% → ${formatNumber(result.afterTotalPct)}%`;
    setAdvancedResult(els.advancedIedResult,iedLabel,equipmentGainText(gain),detail,'success');
  }

  function bindAdvancedDirect() {
    $('equipmentBossPotion').addEventListener('change',event=>{
      const potion=$('quickBossPotion');
      potion.checked=event.target.checked;
      potion.dispatchEvent(new Event('change',{bubbles:true}));
    });
    $('equipmentArmor').addEventListener('change',event=>{
      $('iedArmorBreak').checked=event.target.checked;
      $('iedArmorBreak').dispatchEvent(new Event('change',{bubbles:true}));
    });
    const refreshTrials=()=>{renderAdvancedDirect();renderEquipmentComparison();};
    $('iedArmorBreak').addEventListener('change',refreshTrials);
    for(const field of [$('equipmentSkillIed'),$('gmsmBossCapSkillIed')])field.addEventListener('input',event=>{
      syncSkillIed(event.target.value);
      refreshTrials();
    });
    els.targetDefense.addEventListener('input',refreshTrials);
    $('gmsmAdvancedIedMode').addEventListener('change',renderAdvancedDirect);
    [els.advancedIedDelta,els.advancedMaxDamageDelta,$('gmsmAdvancedIedOld')].filter(Boolean).forEach(input=>input.addEventListener('input',()=>renderAdvancedDirect()));
  }

  function initEquipmentComparison() {
    if (!els.equipmentARows||!els.equipmentBRows) return;
    if (!els.equipmentARows.children.length) addEquipmentRow('A');
    if (!els.equipmentBRows.children.length) addEquipmentRow('B');
    els.addEquipmentARow?.addEventListener('click',()=>addEquipmentRow('A'));
    els.addEquipmentBRow?.addEventListener('click',()=>addEquipmentRow('B'));
    bindEquipmentStableEstimate();
    renderEquipmentComparison();
  }

  function addCompareRow(spec={}) {
    const rows=[...els.compareRows.querySelectorAll('.compare-row')];
    if (rows.length >= 8) return;
    const fallback=availableCompareOptions()[0]?.key || 'finalDamagePct';
    const selected=availableCompareOptions().some(x=>x.key===spec.key) ? spec.key : fallback;
    const row=document.createElement('div');
    row.className='compare-row';
    row.innerHTML=`
      <div class="compare-letter">${String.fromCharCode(65+rows.length)}</div>
      <label>能力項目<select class="compare-field">${optionMarkup(selected)}</select></label>
      <label class="delta-label"><span class="delta-caption">${deltaUnitLabel(selected)}</span><input class="compare-delta" type="number" step="0.01" value="${Number.isFinite(Number(spec.delta))?Number(spec.delta):10}" /></label>
      <button class="remove-row" type="button" title="移除方案">×</button>
      <div class="compare-preview">目前值／變更後值會顯示在這裡</div>`;
    if (Number.isFinite(Number(spec.normalizedCurrentPct)) && Number(spec.normalizedCurrentPct)>0) {
      row.dataset.normalizedCurrentPct=String(Number(spec.normalizedCurrentPct));
    }
    els.compareRows.appendChild(row);
    row.querySelector('.remove-row').addEventListener('click',()=>{ els.compareRows.dataset.playerDefaults='0'; row.remove(); relabelCompareRows(); invalidateResults(); });
    row.querySelector('.compare-field').addEventListener('change',()=>{ delete row.dataset.normalizedCurrentPct; els.compareRows.dataset.playerDefaults='0'; updateCompareRowMeta(row); invalidateResults(); });
    row.querySelector('.compare-delta').addEventListener('input',()=>{ els.compareRows.dataset.playerDefaults='0'; updateCompareRowMeta(row); invalidateResults(); });
    relabelCompareRows();
    updateCompareRowMeta(row);
  }

  function relabelCompareRows() {
    [...els.compareRows.querySelectorAll('.compare-row')].forEach((row,i)=>{
      row.querySelector('.compare-letter').textContent=String.fromCharCode(65+i);
      row.querySelector('.remove-row').disabled=els.compareRows.children.length<=1;
    });
    if (els.addCompareRow) els.addCompareRow.disabled=els.compareRows.children.length>=8;
  }

  function ensureDefaultCompareRows(force=false) {
    if (!els.compareRows) return;
    if (force) els.compareRows.innerHTML='';
    if (els.compareRows.children.length) return;
    els.compareRows.dataset.playerDefaults='1';
    defaultCompareSpecs().forEach(addCompareRow);
  }

  function refreshCompareOptions() {
    refreshEquipmentCompareOptions();
    if (!els.compareRows) return;
    if (els.compareRows.dataset.playerDefaults==='1') {
      ensureDefaultCompareRows(true);
      updateBaselineSummary();
      invalidateResults();
      return;
    }
    ensureDefaultCompareRows();
    const opts=availableCompareOptions();
    const valid=new Set(opts.map(x=>x.key));
    [...els.compareRows.querySelectorAll('.compare-row')].forEach(row=>{
      const sel=row.querySelector('.compare-field');
      const prev=sel.value;
      sel.innerHTML=optionMarkup(valid.has(prev)?prev:opts[0]?.key);
      updateCompareRowMeta(row);
    });
    updateBaselineSummary();
    invalidateResults();
  }

  function effectiveCompareRowDelta(row,ctx=comparisonContext()) {
    const raw=Number(row.querySelector('.compare-delta')?.value);
    if (!Number.isFinite(raw)) return raw;
    const pctOfCurrent=Number(row.dataset.normalizedCurrentPct);
    if (!(Number.isFinite(pctOfCurrent) && pctOfCurrent>0)) return raw;
    const key=row.querySelector('.compare-field')?.value;
    const current=currentChangeValue(key,ctx);
    if (!Number.isFinite(current)) return NaN;
    return current * raw / 100;
  }

  function readCompareSpecs() {
    const ctx=comparisonContext();
    return [...els.compareRows.querySelectorAll('.compare-row')].map(row=>({
      key:row.querySelector('.compare-field').value,
      delta:effectiveCompareRowDelta(row,ctx)
    }));
  }

  function signed(n,digits=2) {
    const v=Number(n);
    return `${v>=0?'+':''}${v.toLocaleString('zh-TW',{maximumFractionDigits:digits})}`;
  }

  function invalidateResults() {
    if (!els.comparisonResults) return;
    els.comparisonResults.classList.add('hidden');
    els.bestResultBadge.textContent='';
  }


  function parseCompactNumber(raw) {
    if (raw === null || raw === undefined) return null;
    const cleaned = String(raw).trim().replace(/[，,]/g,'').replace(/O/g,'0').replace(/o/g,'0');
    const m = cleaned.match(/^(-?\d+(?:\.\d+)?)\s*([KMBT])?%?$/i);
    if (!m) return null;
    let value = Number(m[1]);
    if (!Number.isFinite(value)) return null;
    const mult = {K:1e3,M:1e6,B:1e9,T:1e12}[String(m[2]||'').toUpperCase()] || 1;
    return value * mult;
  }

  function parseBattleAnalysisText(text) {
    const rawLines = String(text||'').replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean);
    const headerWords = /戰鬥分析結果|戰鬥時間|綜合傷害|DPS|佔有率|累積傷害|最大傷害|最小傷害|平均傷害|打擊次數|使用次數|分析結果可能/;
    const numRe = /\d[\d,]*(?:\.\d+)?\s*(?:[KMBT])?%?/gi;
    const rows=[];
    let pendingName='';
    let pendingFragment='';

    function parseCandidate(candidate) {
      const matches=[...candidate.matchAll(numRe)];
      if (matches.length < 5) return null;
      let name=candidate.slice(0,matches[0].index).replace(/^[^\p{L}\p{N}]+/u,'').trim();
      name=name.replace(/[\s·•:：\-—]+$/,'').trim();
      if (!name || headerWords.test(name)) return null;
      const tokens=matches.map(m=>({raw:m[0].replace(/\s+/g,''), value:parseCompactNumber(m[0]), percent:m[0].includes('%')})).filter(x=>x.value!==null);
      if (tokens.length < 5) return null;

      // v0.11.2：戰鬥分析表格不能只依賴「% 字元是否被 OCR 出來」決定欄位位移。
      // 真實案例中 41.71% 可能被辨識成 41.71，若直接當累積傷害，整列就會向右錯一欄。
      // 因此同時嘗試「首欄是佔有率」與「沒有佔有率」兩種排列，再用表格語意選分數最高者。
      function scoreLayout(pos, sharePct) {
        const remain=tokens.slice(pos);
        if (remain.length < 5) return null;
        const cumulative=remain[0]?.value ?? null;
        const max=remain[1]?.value ?? null;
        const min=remain[2]?.value ?? null;
        const avg=remain[3]?.value ?? null;
        const hits=remain[4]?.value ?? null;
        const uses=remain[5]?.value ?? null;
        if (![cumulative,max,min,avg,hits].every(Number.isFinite)) return null;
        if (cumulative<=0 || max<=0 || min<=0 || avg<=0 || hits<=0 || max<min) return null;

        let score=0;
        if (pos===1) {
          if (Number.isFinite(sharePct) && sharePct>=0 && sharePct<=100) score+=5; else score-=8;
          if (tokens[0]?.percent) score+=5;
          else if (Number.isFinite(sharePct) && sharePct<=100) score+=2; // 容忍 OCR 漏掉 %
        } else if (tokens[0]?.percent) score-=10;

        if (cumulative>=max) score+=3; else score-=5;
        if (avg>=min*0.97 && avg<=max*1.03) score+=6; else score-=7;
        const spread=max/min;
        if (spread<=1.25) score+=3; else if (spread<=1.6) score+=1; else score-=4;

        const roundedHits=Math.round(hits);
        if (Math.abs(hits-roundedHits)<0.001) score+=2;
        if (Number.isFinite(uses) && uses>0 && uses<=hits) score+=1;

        // 戰鬥分析的「累積傷害 ≈ 平均每擊 × 打擊次數」是極強的欄位一致性訊號。
        const impliedHits=cumulative/avg;
        if (Number.isFinite(impliedHits) && impliedHits>0) {
          const rel=Math.abs(impliedHits-hits)/Math.max(1,hits);
          if (rel<=0.03) score+=10;
          else if (rel<=0.08) score+=7;
          else if (rel<=0.20) score+=3;
          else score-=8;
        }
        return {score,sharePct:pos===1?sharePct:null,cumulative,max,min,avg,hits,uses,pos};
      }

      const candidates=[];
      if (tokens.length>=6) {
        const rawShare=Number(tokens[0].raw.replace('%','').replace(/,/g,''));
        candidates.push(scoreLayout(1,rawShare));
      }
      candidates.push(scoreLayout(0,null));
      const best=candidates.filter(Boolean).sort((a,b)=>b.score-a.score)[0];
      if (!best || best.score < 2) return null;
      return {name,sharePct:best.sharePct,cumulative:best.cumulative,max:best.max,min:best.min,avg:best.avg,hits:best.hits,uses:best.uses,source:candidate,layoutScore:best.score};
    }

    function addRow(row) {
      if (!row) return;
      const existing=rows.findIndex(r=>r.name===row.name);
      if (existing>=0) {
        const completeness=[row.max,row.min,row.avg,row.hits,row.uses].filter(Number.isFinite).length;
        const old=[rows[existing].max,rows[existing].min,rows[existing].avg,rows[existing].hits,rows[existing].uses].filter(Number.isFinite).length;
        if (completeness>old) rows[existing]=row;
      } else rows.push(row);
    }

    for (const line0 of rawLines) {
      const line=line0.replace(/[｜|]/g,' ').replace(/\s+/g,' ').trim();
      if (headerWords.test(line)) { pendingName=''; pendingFragment=''; continue; }
      const matches=[...line.matchAll(numRe)];
      const lead=matches.length ? line.slice(0,matches[0].index).trim() : line;
      if (!matches.length) {
        if (line.length>=2 && line.length<=50 && !/BOSS|All|ALL/i.test(line)) pendingName=line;
        continue;
      }

      // Table OCR sometimes breaks one skill row into two physical lines. Preserve a short partial row and merge it with the next numeric-only fragment.
      if (matches.length < 5) {
        if (lead) pendingFragment=line;
        else if (pendingFragment) pendingFragment += ` ${line}`;
        else if (pendingName) { pendingFragment=`${pendingName} ${line}`; pendingName=''; }
        if (pendingFragment && [...pendingFragment.matchAll(numRe)].length>=5) {
          addRow(parseCandidate(pendingFragment));
          pendingFragment=''; pendingName='';
        }
        continue;
      }

      let candidate=line;
      if (!lead && pendingFragment) candidate=`${pendingFragment} ${line}`;
      else if (!lead && pendingName) candidate=`${pendingName} ${line}`;
      else if (lead && pendingFragment && !/[\p{L}]/u.test(lead)) candidate=`${pendingFragment} ${line}`;
      addRow(parseCandidate(candidate));
      pendingFragment=''; pendingName='';
    }
    return rows.slice(0,20);
  }

  function parseBattleDamageToken(raw) {
    if (raw===null || raw===undefined) return null;
    const cleaned=String(raw).normalize('NFKC').replace(/[，,\s]/g,'').replace(/[Oo]/g,'0').replace(/[Il|]/g,'1').toUpperCase();
    // Battle UI damage values are rendered with two decimals followed by M/B/T.
    // A thin capital B is repeatedly recognized as a trailing 8 (e.g. 508.61B -> 508.618).
    // Treat that exact three-decimal/no-unit shape as a direct glyph recovery, not as
    // derived rounding. This restores the unit and preserves the two decimals displayed by UI.
    // Some OCR passes preserve the real B *and* hallucinate its left stroke as an
    // extra trailing 8 (508.61B -> 508.618B). The Battle UI only renders two
    // decimals, so this is the same glyph-recovery case as unitless 508.618.
    const bGlyph=cleaned.match(/(\d+\.\d{2})8B?$/);
    const hits=[...cleaned.matchAll(/(\d+(?:\.\d+)?)([KMBT]?)/g)].filter(m=>Number(m[1])>0);
    if (!hits.length) return null;
    const m=hits.sort((a,b)=>(Boolean(b[2])-Boolean(a[2])) || b[1].length-a[1].length)[0];
    const coefficient=Number(m[1]),unit=String(m[2]||'').toUpperCase();
    if (!Number.isFinite(coefficient)||coefficient<=0) return null;
    const mult={K:1e3,M:1e6,B:1e9,T:1e12}[unit]||1;
    const glyphCoefficient=bGlyph&&(!unit||unit==='B')?Number(bGlyph[1]):null;
    const duplicatedExplicitBGlyph=unit==='B'&&Number.isFinite(glyphCoefficient)&&glyphCoefficient>0;
    const resolvedCoefficient=duplicatedExplicitBGlyph?glyphCoefficient:coefficient;
    return {raw:String(raw),coefficient:resolvedCoefficient,unit,value:resolvedCoefficient*mult,unitKnown:Boolean(unit),unitRecoveredFromGlyph:false,displayDecimals:(String(resolvedCoefficient).split('.')[1]||'').length,bGlyphCandidate:Number.isFinite(glyphCoefficient)&&glyphCoefficient>0?{coefficient:glyphCoefficient,unit:'B',value:glyphCoefficient*1e9,displayDecimals:(bGlyph[1].split('.')[1]||'').length}:null};
  }

  function battleDirectDamageValue(raw) {
    const token=parseBattleDamageToken(raw);
    if(token?.bGlyphCandidate&&Number.isFinite(token.bGlyphCandidate.value)) return token.bGlyphCandidate.value;
    return token&&Number.isFinite(token.value)?token.value:null;
  }

  function parseBattleTimeToken(raw) {
    const cleaned=String(raw||'').replace(/[O]/gi,'0').replace(/[Il|]/g,'1').replace(/；|;/g,':');
    const m=cleaned.match(/(\d{1,2})\s*[:：]\s*(\d{2})/);
    if(!m) return null;
    const mm=Number(m[1]),ss=Number(m[2]);
    if(!Number.isFinite(mm)||!Number.isFinite(ss)||ss<0||ss>=60) return null;
    return {raw:String(raw),text:`${String(mm).padStart(2,'0')}:${String(ss).padStart(2,'0')}`,seconds:mm*60+ss};
  }

  function parseBattleSessionMeta(text) {
    const raw=String(text||'').replace(/\r/g,' ').replace(/[，]/g,',').replace(/：/g,':');
    const compact=raw.replace(/\s+/g,' ');
    const timeMatch=compact.match(/戰鬥時間\s*([0-9OIl:]{3,10})/i);
    const totalMatch=compact.match(/綜合傷害\s*([0-9OIl.,]+\s*[KMBT]?)/i);
    const dpsMatch=compact.match(/DPS\s*([0-9OIl.,]+\s*[KMBT]?)/i);
    const timeToken=timeMatch?parseBattleTimeToken(timeMatch[1]):null;
    const totalToken=totalMatch?parseBattleDamageToken(totalMatch[1]):null;
    const dpsToken=dpsMatch?parseBattleDamageToken(dpsMatch[1]):null;
    return {
      battleTime: timeToken?.text||'',
      totalDamage: totalToken?.value??null,
      dps: dpsToken?.value??null,
      battleTimeToken:timeToken,totalDamageToken:totalToken,dpsToken,
      // v0.12.2：BOSS / ALL 兩個字本來就會同時出現在畫面上，不能靠文字 OCR 判斷哪顆 Radio 被選中。
      // mode 由 detectBattleMode() 的像素狀態補上；無法可靠判斷時保持未知，不製造假警告。
      mode: '',
      raw: compact.slice(0,600)
    };
  }

  function battleMetaTokenVariants(token,source='unknown') {
    if (!token || !Number.isFinite(Number(token.coefficient)) || Number(token.coefficient)<=0) return [];
    const coeff=Number(token.coefficient),unit=String(token.unit||'').toUpperCase();
    const unitPow={K:1,M:2,B:3,T:4};
    const out=[];
    const add=(pow,penalty,label,extra={})=>{ if(pow<0||pow>4)return; out.push({value:coeff*Math.pow(1000,pow),penalty,source,label,pow,...extra}); };
    if (unit && unitPow[unit]!==undefined) {
      const p=unitPow[unit]; add(p,0,'OCR-unit'); add(p-1,4,'unit-shift--'); add(p+1,4,'unit-shift++');
    } else {
      // Battle Analysis 的 Total / DPS 實務以 M/B/T 為主；單位未讀到時讓三種量級進入約束求解。
      add(2,1.5,'unit-missing-M'); add(3,1.5,'unit-missing-B'); add(4,2.0,'unit-missing-T');
      if(token.bGlyphCandidate&&Number.isFinite(token.bGlyphCandidate.coefficient)) {
        out.push({value:Number(token.bGlyphCandidate.value),penalty:0.20,source,label:'glyph-8-as-B-candidate',pow:3,recoveredGlyph:true});
      }
    }
    return out;
  }

  function resolveBattleDamagePair(totalToken,dpsToken,seconds) {
    const sec=Number(seconds);
    if(!(Number.isFinite(sec)&&sec>0)) return null;
    const tv=battleMetaTokenVariants(totalToken,'total'),dv=battleMetaTokenVariants(dpsToken,'dps');
    if(!tv.length||!dv.length) return null;
    const candidates=[];
    for(const t of tv) for(const d of dv) {
      const diff=relativeDiff(t.value,d.value*sec);
      const unanchoredGlyph=!totalToken.unitKnown&&!dpsToken.unitKnown&&(t.recoveredGlyph||d.recoveredGlyph);
      const score=diff*100+t.penalty+d.penalty+(unanchoredGlyph?5:0);
      candidates.push({total:t,dps:d,diff,score});
    }
    candidates.sort((a,b)=>a.score-b.score);
    const best=candidates[0]||null;
    if(!best||best.diff>0.12) return null;
    // v0.16.35：若 Total 與 DPS 都沒有可辨識單位，M/M、B/B、T/T 可能同時滿足
    // Total≈DPS×Time。此時約束只能決定比例，不能決定絕對量級；不得把迭代順序中的 M 當成答案。
    const near=candidates.filter(x=>Math.abs(x.score-best.score)<=1e-8 && x.diff<=0.12);
    const scaleKeys=new Set(near.map(x=>`${x.total.pow}:${x.dps.pow}`));
    const absoluteTotals=[...new Set(near.map(x=>Math.round(Math.log10(Math.max(1,x.total.value)))))];
    const rawScaleCandidates=(!totalToken.unitKnown&&!dpsToken.unitKnown)
      ? candidates.filter(x=>!x.total.recoveredGlyph&&!x.dps.recoveredGlyph&&x.diff<=0.12)
      : [];
    const rawScaleKeys=new Set(rawScaleCandidates.map(x=>`${x.total.pow}:${x.dps.pow}`));
    const rawAbsoluteTotals=new Set(rawScaleCandidates.map(x=>Math.round(Math.log10(Math.max(1,x.total.value)))));
    best.scaleAmbiguous=(scaleKeys.size>1&&absoluteTotals.length>1)||(rawScaleKeys.size>1&&rawAbsoluteTotals.size>1);
    best.alternativeScaleCount=Math.max(scaleKeys.size,rawScaleKeys.size);
    return best;
  }

  function battleMetaEvidenceList(structuredToken,fullToken,kind) {
    const out=[];
    const add=(token,origin,sourcePenalty)=>{
      if(!token||!Number.isFinite(Number(token.coefficient))||Number(token.coefficient)<=0)return;
      const key=`${Number(token.coefficient)}|${String(token.unit||'').toUpperCase()}`;
      if(out.some(x=>x.key===key&&x.origin===origin))return;
      out.push({token,origin,sourcePenalty,key,kind});
    };
    add(structuredToken,'structured',0);
    add(fullToken,'full-text',0.35);
    return out;
  }

  function resolveBattleDamageEvidence(totalEvidence,dpsEvidence,seconds) {
    const sec=Number(seconds);
    if(!(Number.isFinite(sec)&&sec>0))return null;
    const candidates=[];
    for(const te of totalEvidence||[]) for(const de of dpsEvidence||[]) {
      const pair=resolveBattleDamagePair(te.token,de.token,sec);
      if(!pair)continue;
      const unitAnchor=(te.token.unitKnown?1:0)+(de.token.unitKnown?1:0);
      const score=pair.score+Number(te.sourcePenalty||0)+Number(de.sourcePenalty||0)-unitAnchor*0.30;
      candidates.push({...pair,score,totalOrigin:te.origin,dpsOrigin:de.origin,totalToken:te.token,dpsToken:de.token});
    }
    candidates.sort((a,b)=>a.score-b.score);
    const best=candidates[0]||null;
    if(!best)return null;
    const near=candidates.filter(x=>x.score<=best.score+0.20 && x.diff<=0.12);
    const totals=near.map(x=>x.total.value).sort((a,b)=>a-b);
    const spread=totals.length>1?totals[totals.length-1]/Math.max(1,totals[0]):1;
    // 如果已有至少一個 OCR 明確讀到單位，這個單位就是絕對量級錨點；
    // 只有所有近最佳證據都缺單位且存在 1000 倍以上等價解時才標記 absolute-scale ambiguous。
    const anyKnownAnchor=near.some(x=>Boolean(x.totalToken?.unitKnown||x.dpsToken?.unitKnown));
    best.scaleAmbiguous=Boolean(best.scaleAmbiguous || (!anyKnownAnchor && spread>=100));
    best.alternativeScaleCount=Math.max(Number(best.alternativeScaleCount||1),near.length);
    return best;
  }

  function mergeBattleMetaEvidence(fullMeta,structuredMeta) {
    const full={...(fullMeta||{})},st=structuredMeta||{};
    const timeToken=st.battleTimeToken||full.battleTimeToken||null;
    const battleTime=timeToken?.text||st.battleTime||full.battleTime||'';
    const sec=battleTimeToSeconds(battleTime);
    const totalEvidence=battleMetaEvidenceList(st.totalDamageToken,full.totalDamageToken,'total');
    const dpsEvidence=battleMetaEvidenceList(st.dpsToken,full.dpsToken,'dps');
    const pair=resolveBattleDamageEvidence(totalEvidence,dpsEvidence,sec);
    const totalToken=pair?.totalToken||st.totalDamageToken||full.totalDamageToken||null;
    const dpsToken=pair?.dpsToken||st.dpsToken||full.dpsToken||null;
    const out={...full,battleTime,battleTimeToken:timeToken,totalDamageToken:totalToken,dpsToken,structuredMeta:st};
    if(pair) {
      out.totalDamage=pair.total.value; out.dps=pair.dps.value;
      out.metadataConstraintDiff=pair.diff; out.metadataConstraintResolved=true;
      out.metadataAbsoluteScaleAmbiguous=Boolean(pair.scaleAmbiguous);
      out.metadataAlternativeScaleCount=Number(pair.alternativeScaleCount||1);
      out.totalDamageSource=`constraint ${pair.totalOrigin||'unknown'} (${pair.total.label})`;
      out.dpsSource=`constraint ${pair.dpsOrigin||'unknown'} (${pair.dps.label})`;
      out.totalDamageOCR=full.totalDamage; out.dpsOCR=full.dps;
    } else {
      // 結構 ROI 若本身無法通過 Total≈DPS×Time 約束，不可反過來覆蓋全文 OCR 的有效值。
      if(!(Number.isFinite(Number(out.totalDamage))&&Number(out.totalDamage)>0) && st.totalDamageToken?.value) out.totalDamage=st.totalDamageToken.value;
      if(!(Number.isFinite(Number(out.dps))&&Number(out.dps)>0) && st.dpsToken?.value) out.dps=st.dpsToken.value;
      out.metadataAbsoluteScaleAmbiguous=false;
    }
    const reconciled=reconcileBattleSessionMeta(out);
    // reconcileBattleSessionMeta 只能處理『其中一邊已有絕對量級』的 1000^k 錯位。
    // 若兩邊同時缺單位，保留 ambiguity flag，交給列資料的 Share×Cumulative 絕對量級錨點。
    reconciled.metadataAbsoluteScaleAmbiguous=Boolean(out.metadataAbsoluteScaleAmbiguous);
    return reconciled;
  }

  function battleMetadataRects(panel) {
    if(!panel) return null;
    const W=panel.w,y=panel.headerBottom+W*0.004,h=W*0.056;
    return {
      battleTime:clipBattleRect({x:panel.x+W*0.372,y,w:W*0.093,h}),
      totalDamage:clipBattleRect({x:panel.x+W*0.620,y,w:W*0.115,h}),
      dps:clipBattleRect({x:panel.x+W*0.865,y,w:W*0.120,h})
    };
  }

  async function recognizeBattleStructuredMeta(w,panel) {
    if(!w||!panel) return null;
    const rects=battleMetadataRects(panel);
    if(!rects) return null;
    const result={source:'structured-header-roi',rects,debug:[]};
    const run=async(kind,rect,whitelist)=>{
      const canvas=enhanceBattleRectToCanvas(rect,kind==='battleTime'?720:820,1.65);
      if(!canvas) return {text:'',confidence:0};
      await w.setParameters({tessedit_pageseg_mode:'7',tessedit_char_whitelist:whitelist,preserve_interword_spaces:'1'});
      const ret=await battleTraceRecognize('general',`header structured ${kind}`,()=>w.recognize(canvas),{headerField:kind});
      const text=String(ret.data.text||'').trim(),confidence=Number(ret.data.confidence||0);
      result.debug.push(`${kind}: ${JSON.stringify(text)} (${confidence.toFixed(1)}%)`);
      return {text,confidence};
    };
    try {
      const t=await run('battleTime',rects.battleTime,'0123456789:');
      const total=await run('totalDamage',rects.totalDamage,'0123456789.,KMBTkmbt');
      const dps=await run('dps',rects.dps,'0123456789.,KMBTkmbt');
      result.battleTimeToken=parseBattleTimeToken(t.text);
      result.totalDamageToken=parseBattleDamageToken(total.text);
      result.dpsToken=parseBattleDamageToken(dps.text);
      result.battleTime=result.battleTimeToken?.text||'';
      result.totalDamage=result.totalDamageToken?.value??null;
      result.dps=result.dpsToken?.value??null;
      result.confidence={battleTime:t.confidence,totalDamage:total.confidence,dps:dps.confidence};
      return result;
    } finally {
      await w.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'});
    }
  }


  // P-OCR60 — production candidate for the strict dual-Sia path. P-OCR59 proved
  // that the three existing chi_tra+eng workers reproduce all 9 Header ROI raw
  // strings, parsed token semantics, values and confidences exactly. Reuse those
  // workers here as three independent lanes: battleTime / totalDamage / dps.
  // No new worker is created. If either secondary worker cannot initialize, the
  // caller falls back to the proven sequential recognizeBattleStructuredMeta().
  // Individual field failures are retried on the primary worker only after all
  // lanes stop, so the primary worker is never used concurrently by two paths.
  async function battlePocr60HeaderTripleProduction(w,items) {
    const list=Array.isArray(items)?items:[];
    if(!w||list.length!==3||list.some(x=>!x?.panel)) return {used:false,metas:null};
    const scope=battleDictionaryScope({caller:'P-OCR60',reason:'header structured 3x3 production gate',phase:'header'});
    if(!battleSelectivePaddleRuntimeEnabled(scope)) return {used:false,metas:null};
    battleTraceCounter('pocr60HeaderTripleRuns');
    let laneB=null,laneC=null;
    try { laneB=await ensureBattleStructuredShadowWorker(); }
    catch (_) { battleTraceCounter('pocr60HeaderTripleBInitFallback'); battleTraceCounter('pocr60HeaderTripleSequentialFallbackRuns'); return {used:false,metas:null}; }
    try { laneC=await ensureBattleStructuredThirdWorker(); }
    catch (_) { battleTraceCounter('pocr60HeaderTripleCInitFallback'); battleTraceCounter('pocr60HeaderTripleSequentialFallbackRuns'); return {used:false,metas:null}; }

    const previousImage=battleImage,previousActiveFileIndex=battleActiveFileIndex;
    const packets=[];
    try {
      for(let imageIndex=0;imageIndex<list.length;imageIndex++) {
        const item=list[imageIndex];
        battleImage=item.img; battleActiveFileIndex=imageIndex;
        const rects=battleMetadataRects(item.panel);
        const specs=[
          ['battleTime',rects?.battleTime,'0123456789:',720,0],
          ['totalDamage',rects?.totalDamage,'0123456789.,KMBTkmbt',820,1],
          ['dps',rects?.dps,'0123456789.,KMBTkmbt',820,2]
        ];
        for(const [kind,rect,whitelist,width,lane] of specs) {
          const canvas=rect?enhanceBattleRectToCanvas(rect,width,1.65):null;
          packets.push({imageIndex,item,kind,rect,whitelist,lane,canvas,ret:null,text:'',confidence:0,elapsedMs:0});
        }
      }
    } finally {
      battleImage=previousImage; battleActiveFileIndex=previousActiveFileIndex;
    }
    battleTraceCounter('pocr60HeaderTripleCalls',packets.length);
    const lanes=[packets.filter(x=>x.lane===0),packets.filter(x=>x.lane===1),packets.filter(x=>x.lane===2)];
    battleTraceCounter('pocr60HeaderTripleLaneA',lanes[0].length);
    battleTraceCounter('pocr60HeaderTripleLaneB',lanes[1].length);
    battleTraceCounter('pocr60HeaderTripleLaneC',lanes[2].length);
    const workers=[w,laneB,laneC], traceWorkers=['general','structured2','structured3'];
    const labels=['P-OCR60 header battleTime lane-A','P-OCR60 header totalDamage lane-B','P-OCR60 header dps lane-C'];
    const runLane=async(laneIndex)=>{
      const rw=workers[laneIndex], lane=lanes[laneIndex];
      if(!rw||!lane.length)return;
      await rw.setParameters({tessedit_pageseg_mode:'7',tessedit_char_whitelist:lane[0].whitelist,preserve_interword_spaces:'1'});
      for(const packet of lane) {
        if(!packet.canvas){ battleTraceCounter('pocr60HeaderTripleLaneFailures'); continue; }
        const started=performance.now();
        try {
          packet.ret=await battleTraceRecognize(traceWorkers[laneIndex],labels[laneIndex],()=>rw.recognize(packet.canvas),{pocr60:true,imageIndex:packet.imageIndex,headerField:packet.kind});
          packet.text=String(packet.ret?.data?.text||'').trim();
          packet.confidence=Number(packet.ret?.data?.confidence||0);
        } catch (_) {
          packet.ret=null;
          battleTraceCounter('pocr60HeaderTripleLaneFailures');
        } finally { packet.elapsedMs=performance.now()-started; }
      }
    };
    try {
      await battleTraceAwait('P-OCR60 header structured triple-lane production wall',()=>Promise.all([runLane(0),runLane(1),runLane(2)]),{calls:packets.length,laneA:lanes[0].length,laneB:lanes[1].length,laneC:lanes[2].length});
    } finally {
      await Promise.allSettled(workers.map(rw=>rw?.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'})));
    }

    // Retry only failed/missing fields on the primary worker, serially and after
    // all three lanes are idle. This preserves the original single-worker output.
    for(const packet of packets) {
      if(packet.ret&&packet.text) continue;
      battleTraceCounter('pocr60HeaderTripleFieldFallbacks');
      if(!packet.canvas) continue;
      try {
        await w.setParameters({tessedit_pageseg_mode:'7',tessedit_char_whitelist:packet.whitelist,preserve_interword_spaces:'1'});
        const started=performance.now();
        packet.ret=await battleTraceRecognize('general','P-OCR60 header primary field fallback',()=>w.recognize(packet.canvas),{pocr60:true,imageIndex:packet.imageIndex,headerField:packet.kind});
        packet.text=String(packet.ret?.data?.text||'').trim();
        packet.confidence=Number(packet.ret?.data?.confidence||0);
        packet.elapsedMs+=performance.now()-started;
      } catch (_) { battleTraceCounter('pocr60HeaderTripleFallbackFailures'); }
    }
    await w.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'});

    const metas=list.map((item,imageIndex)=>{
      const rects=battleMetadataRects(item.panel);
      const byKind=Object.fromEntries(packets.filter(x=>x.imageIndex===imageIndex).map(x=>[x.kind,x]));
      const t=byKind.battleTime||{}, total=byKind.totalDamage||{}, dps=byKind.dps||{};
      const result={source:'structured-header-roi',rects,debug:[
        `battleTime: ${JSON.stringify(t.text||'')} (${Number(t.confidence||0).toFixed(1)}%)`,
        `totalDamage: ${JSON.stringify(total.text||'')} (${Number(total.confidence||0).toFixed(1)}%)`,
        `dps: ${JSON.stringify(dps.text||'')} (${Number(dps.confidence||0).toFixed(1)}%)`
      ]};
      result.battleTimeToken=parseBattleTimeToken(t.text||'');
      result.totalDamageToken=parseBattleDamageToken(total.text||'');
      result.dpsToken=parseBattleDamageToken(dps.text||'');
      result.battleTime=result.battleTimeToken?.text||'';
      result.totalDamage=result.totalDamageToken?.value??null;
      result.dps=result.dpsToken?.value??null;
      result.confidence={battleTime:Number(t.confidence||0),totalDamage:Number(total.confidence||0),dps:Number(dps.confidence||0)};
      result.pocr60ElapsedMs=Math.max(Number(t.elapsedMs||0),Number(total.elapsedMs||0),Number(dps.elapsedMs||0));
      return result;
    });
    return {used:true,metas};
  }

  function clusterBattleMetaValues(values,tolerance=0.02) {
    const clusters=[];
    for(const item of values.filter(x=>Number.isFinite(Number(x?.value))&&Number(x.value)>0)) {
      let best=null;
      for(const c of clusters) { const diff=relativeDiff(Number(item.value),c.value); if(diff<=tolerance&&(!best||diff<best.diff)) best={c,diff}; }
      if(!best) clusters.push({value:Number(item.value),items:[item]});
      else { best.c.items.push(item); const xs=best.c.items.map(x=>Number(x.value)).sort((a,b)=>a-b); best.c.value=xs[Math.floor(xs.length/2)]; }
    }
    return clusters.sort((a,b)=>b.items.length-a.items.length);
  }

  function resolveBattleSessionMetaConsensus(items) {
    const valid=(items||[]).filter(Boolean),reasons=[];
    const totalEvidence=valid.map((x,i)=>({value:Number(x.meta?.totalDamage),index:i})).filter(x=>Number.isFinite(x.value)&&x.value>0);
    const dpsEvidence=valid.map((x,i)=>({value:Number(x.meta?.dps),index:i})).filter(x=>Number.isFinite(x.value)&&x.value>0);
    const times=valid.map((x,i)=>({text:String(x.meta?.battleTime||''),seconds:battleTimeToSeconds(x.meta?.battleTime),index:i})).filter(x=>Number.isFinite(x.seconds));
    const totalClusters=clusterBattleMetaValues(totalEvidence,0.025),dpsClusters=clusterBattleMetaValues(dpsEvidence,0.035);
    const chooseCluster=(clusters,count,label)=>{
      if(!clusters.length)return null;
      if(clusters.length===1)return clusters[0];
      const top=clusters[0];
      // 只有「多數頁已通過 Total≈DPS×Time 約束、離群頁未通過約束」時，才把單張視為 OCR outlier。
      // 若離群頁自己的 Total/DPS/Time 也彼此一致，較可能真的混入另一場，禁止用多數票硬蓋掉。
      const topStrong=top.items.some(ev=>Boolean(valid[ev.index]?.meta?.metadataConstraintResolved));
      const outliers=clusters.slice(1).flatMap(c=>c.items);
      const outliersWeak=outliers.length>0&&outliers.every(ev=>!valid[ev.index]?.meta?.metadataConstraintResolved);
      if(count>=3&&top.items.length>=2&&top.items.length>clusters[1].items.length&&topStrong&&outliersWeak)return top;
      const worst=clusters.slice(1).some(c=>relativeDiff(c.value,top.value)>0.08);
      if(worst)reasons.push(`${label}無法形成可靠多圖共識`);
      return top;
    };
    const tc=chooseCluster(totalClusters,totalEvidence.length,'綜合傷害'),dc=chooseCluster(dpsClusters,dpsEvidence.length,'DPS');
    let timeText='';
    if(times.length) {
      const counts=new Map(); times.forEach(x=>counts.set(x.text,(counts.get(x.text)||0)+1));
      const ranked=[...counts.entries()].sort((a,b)=>b[1]-a[1]);
      if(ranked.length===1||ranked[0][1]>ranked[1][1]) timeText=ranked[0][0];
      else if(ranked.length>1) reasons.push('戰鬥時間無法形成可靠多圖共識');
    }
    const canonical={battleTime:timeText,totalDamage:tc?.value??null,dps:dc?.value??null};
    if(Number.isFinite(canonical.totalDamage)&&Number.isFinite(canonical.dps)&&battleTimeToSeconds(canonical.battleTime)>0) {
      const diff=relativeDiff(canonical.totalDamage,canonical.dps*battleTimeToSeconds(canonical.battleTime));
      if(diff>0.12) reasons.push(`綜合傷害與 DPS×時間不一致（差 ${(diff*100).toFixed(1)}%）`);
      canonical.constraintDiff=diff;
    }
    if(!reasons.length) {
      valid.forEach(item=>{
        const before={battleTime:item.meta?.battleTime,totalDamage:item.meta?.totalDamage,dps:item.meta?.dps};
        item.meta={...(item.meta||{}),...canonical,metadataConsensus:true,metadataBeforeConsensus:before};
      });
    }
    return {ok:!reasons.length,reasons,canonical,totalClusters,dpsClusters};
  }

  function battleRowAbsoluteTotalEstimate(row) {
    if(!row)return null;
    const share=Number(row.sharePct),cum=Number(row.cumulative);
    const source=String(row.shareSource||'');
    if(!(Number.isFinite(share)&&share>=0.20&&share<=100&&Number.isFinite(cum)&&cum>0))return null;
    if(!battleShareSourceIsObserved(source))return null;
    if(String(row.cumulativeSource||'')==='Share×Total')return null; // circular evidence
    return cum*100/share;
  }

  function resolveBattleSessionAbsoluteScaleFromRows(items) {
    const valid=(items||[]).filter(Boolean);
    const ambiguous=valid.some(x=>Boolean(x.meta?.metadataAbsoluteScaleAmbiguous));
    const evidence=[];
    valid.forEach((item,pageIndex)=>{
      (item.rows||[]).forEach((row,rowIndex)=>{
        const value=battleRowAbsoluteTotalEstimate(row);
        if(Number.isFinite(value)&&value>0)evidence.push({value,pageIndex,rowIndex,share:Number(row.sharePct),cumulative:Number(row.cumulative)});
      });
    });
    const clusters=clusterBattleMetaValues(evidence,0.06);
    const top=clusters[0]||null;
    if(!top||top.items.length<2) {
      return {ok:!ambiguous,changed:false,ambiguous,evidenceCount:evidence.length,reasons:ambiguous?['Header 的 Total/DPS 絕對量級仍不明，且技能列不足以由「累積傷害÷占有率」形成至少 2 筆一致錨點']:[],clusters};
    }
    const rowTotal=Number(top.value);
    const currentTotals=valid.map(x=>Number(x.meta?.totalDamage)).filter(x=>Number.isFinite(x)&&x>0);
    const currentTotal=currentTotals.length?currentTotals.sort((a,b)=>a-b)[Math.floor(currentTotals.length/2)]:null;
    if(!(Number.isFinite(currentTotal)&&currentTotal>0))return {ok:false,changed:false,ambiguous,evidenceCount:evidence.length,reasons:['Header 缺少可供量級對齊的綜合傷害候選'],clusters};
    let best={shift:0,value:currentTotal,diff:relativeDiff(currentTotal,rowTotal)};
    for(const shift of [-3,-2,-1,1,2,3]) {
      const value=currentTotal*Math.pow(1000,shift),diff=relativeDiff(value,rowTotal);
      if(diff<best.diff)best={shift,value,diff};
    }
    const currentDiff=relativeDiff(currentTotal,rowTotal);
    const canRepair=best.shift!==0 && best.diff<=0.08 && (ambiguous || currentDiff>=0.50) && (best.diff<=currentDiff*0.20);
    if(canRepair) {
      const factor=Math.pow(1000,best.shift);
      valid.forEach(item=>{
        if(!item.meta)return;
        const before={totalDamage:item.meta.totalDamage,dps:item.meta.dps};
        if(Number.isFinite(Number(item.meta.totalDamage)))item.meta.totalDamage=Number(item.meta.totalDamage)*factor;
        if(Number.isFinite(Number(item.meta.dps)))item.meta.dps=Number(item.meta.dps)*factor;
        item.meta.metadataBeforeRowScale=before;
        item.meta.metadataAbsoluteScaleAmbiguous=false;
        item.meta.metadataAbsoluteScaleResolvedByRows=true;
        item.meta.metadataAbsoluteScaleShift=best.shift;
        item.meta.totalDamageSource='row Share×Cumulative absolute-scale consensus';
        item.meta.dpsSource='row Share×Cumulative absolute-scale consensus';
      });
      return {ok:true,changed:true,shift:best.shift,factor,rowTotal,bestDiff:best.diff,evidenceCount:evidence.length,clusterCount:top.items.length,clusters};
    }
    if(ambiguous) {
      return {ok:false,changed:false,ambiguous:true,rowTotal,currentTotal,bestDiff:best.diff,evidenceCount:evidence.length,reasons:[`Header 絕對量級仍有歧義；技能列錨點約 ${rowTotal.toExponential(4)}，但無法安全對齊現有 Header 候選`],clusters};
    }
    return {ok:true,changed:false,rowTotal,currentTotal,bestDiff:best.diff,evidenceCount:evidence.length,clusterCount:top.items.length,clusters};
  }

  function finalizeBattleRowsWithResolvedMetadata(items) {
    (items||[]).forEach(item=>{
      const total=Number(item?.meta?.totalDamage);
      if(!(Number.isFinite(total)&&total>0))return;
      item.rows=(item.rows||[]).map(row=>{
        let out={...row};
        if((!Number.isFinite(out.cumulative)||out.cumulative<=0) && Number.isFinite(Number(out.sharePct)) && Number(out.sharePct)>0 && battleShareSourceIsObserved(out.shareSource)) {
          out.cumulative=total*Number(out.sharePct)/100; out.cumulativeEstimated=true; out.cumulativeSource='Share×Total'; out.numericIncomplete=true;
        }
        return reconcileBattleRowNumbers(out,null,total);
      });
    });
  }

  function reconcileBattleSessionMeta(meta) {
    const out={...(meta||{})};
    const total=Number(out.totalDamage), dps=Number(out.dps), sec=battleTimeToSeconds(out.battleTime);
    if (!(Number.isFinite(total)&&total>0&&Number.isFinite(dps)&&dps>0&&Number.isFinite(sec)&&sec>0)) return out;

    // Battle Analysis 同時顯示「綜合傷害、DPS、戰鬥時間」。三者具有 total ≈ DPS × seconds 的冗餘關係。
    // OCR 偶爾只把單位 B 誤成 M/T；只允許 1000^k 的量級修正，且校正後必須明顯貼近 DPS×時間。
    const expected=dps*sec;
    const currentDiff=relativeDiff(total,expected);
    let best={value:total,shift:0,diff:currentDiff};
    for (const shift of [-3,-2,-1,1,2,3]) {
      const value=total*Math.pow(1000,shift);
      const diff=relativeDiff(value,expected);
      if (diff<best.diff) best={value,shift,diff};
    }
    const powerLike=best.shift!==0 && best.diff<=0.08;
    const materiallyBetter=Number.isFinite(currentDiff) && (currentDiff>=0.50 || best.diff<=currentDiff*0.15);
    if (powerLike && materiallyBetter) {
      out.totalDamageOCR=total;
      out.totalDamage=best.value;
      out.totalDamageReconciled=true;
      out.totalDamageScaleShift=best.shift;
      out.totalDamageSource='DPS×Time unit-scale reconcile';
      out.totalDamageExpectedFromDps=expected;
      out.totalDamageReconcileDiff=best.diff;
    }
    return out;
  }

  function relativeDiff(a,b) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) return Infinity;
    return Math.abs(a-b)/Math.max(1,Math.abs(a),Math.abs(b));
  }

  function battleNameSimilarity(a,b) {
    const norm=v=>String(v||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
    const x=norm(a),y=norm(b);
    if (!x || !y) return 0;
    if (x===y) return 1;
    return Math.max(0,1-editDistance(x,y)/Math.max(x.length,y.length,1));
  }

  function normalizeBattleNameLoose(v) {
    return String(v||'')
      .normalize('NFKC')
      .toLowerCase()
      .replace(/[|｜]/g,' ')
      .replace(/[^\p{L}\p{N}]+/gu,'')
      .trim();
  }

  // v0.12.7：只做「排版型」正規化，不修改中文字本身。
  // 遊戲技能名稱常把 CJK 與羅馬數字直接相連，例如「技能名XI」；OCR 偶爾會插入多餘空白。
  // 這裡只移除 CJK↔CJK、CJK↔純羅馬數字之間的 OCR 空白，不把「狼」改成「狠」或反之。
  function normalizeBattleNameDisplay(v) {
    let t=String(v||'').normalize('NFKC').replace(/[\t\r\n]+/g,' ').replace(/\s+/g,' ').trim();
    if (!t) return '';
    t=t.replace(/([\u3400-\u9fff])\s+(?=[\u3400-\u9fff])/g,'$1');
    // CJK + Roman numeral，例如「技能名 XI」→「技能名XI」。只處理 I/V/X 組成的獨立 token。
    t=t.replace(/([\u3400-\u9fff])\s+(?=(?:XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I)(?:\s|$|[-－]))/g,'$1');
    // Roman numeral + CJK，例如「VI 光線」的意外空白；若中間有連字號則不碰。
    t=t.replace(/((?:XII|XI|X|IX|VIII|VII|VI|V|IV|III|II|I))\s+(?=[\u3400-\u9fff])/g,'$1');
    return t.replace(/\s+/g,' ').trim();
  }

  function chooseBattleNameCandidate(currentName,currentConfidence,candidates=[]) {
    const current=normalizeBattleNameDisplay(currentName);
    const curA=battleNameAnomaly(current);
    const curQ=battleNameQuality(current);
    const curScore=battleNameCandidateScore(current,currentConfidence||0);
    const usable=(candidates||[]).map(c=>{
      const name=normalizeBattleNameDisplay(c?.name||c?.text||'');
      return {...c,name,anomaly:battleNameAnomaly(name),quality:battleNameQuality(name),candidateScore:battleNameCandidateScore(name,c?.confidence||0)};
    }).filter(c=>c.name && c.name!=='未辨識技能名稱').sort((a,b)=>b.candidateScore-a.candidateScore);
    const best=usable[0];
    if (!best) return {name:current||'未辨識技能名稱',replaced:false,reason:'no-candidate',alternatives:usable};
    if (!current || current==='未辨識技能名稱') return {name:best.name,replaced:true,reason:'missing-current',chosen:best,alternatives:usable};

    const sameLoose=normalizeBattleNameLoose(current)===normalizeBattleNameLoose(best.name);
    if (sameLoose) {
      // 只有空白／全半形差異時可安全採用較整潔版本；不改任何漢字。
      const chosen=best.candidateScore>curScore+1?best.name:current;
      return {name:chosen,replaced:chosen!==current,reason:'same-text-layout',chosen:best,alternatives:usable};
    }

    // 乾淨名稱與同張截圖的新 OCR 發生「字本身」衝突時，保留目前名稱。
    // 這是刻意的保守策略：沒有正式技能字典時，無法知道「狼／狠」哪個才是遊戲文字。
    if (!curA.suspicious && curQ>=7) {
      return {name:current,replaced:false,reason:'clean-current-conflict',chosen:best,alternatives:usable};
    }

    // 只有原名稱明顯可疑，而且專用單行 OCR 明顯更乾淨時才覆蓋。
    const improvement=(curA.score-best.anomaly.score)*5 + (best.quality-curQ) + (best.candidateScore-curScore)*0.35;
    if ((curA.suspicious || curQ<5) && !best.anomaly.suspicious && improvement>=4) {
      return {name:best.name,replaced:true,reason:'rescue-suspicious-current',chosen:best,alternatives:usable};
    }
    return {name:current,replaced:false,reason:'insufficient-evidence',chosen:best,alternatives:usable};
  }

  function uniqueBattleNames(list) {
    const out=[], seen=new Set();
    for (const raw of list||[]) {
      const name=String(raw||'').replace(/\s+/g,' ').trim();
      const key=normalizeBattleNameLoose(name);
      if (!name || !key || name==='未辨識技能名稱' || seen.has(key)) continue;
      seen.add(key); out.push(name);
    }
    return out;
  }

  function battleNameAnomaly(name) {
    const t=String(name||'').normalize('NFKC').trim();
    if (!t) return {score:99,suspicious:true,reasons:['空白']};
    const reasons=[];
    let score=0;
    const weird=(t.match(/[=><\[\]{}￥¥$@#%^&*\\_]/g)||[]).length;
    if (weird) { score+=weird*3; reasons.push('異常符號'); }
    if (/[\uFFFD]/.test(t)) { score+=8; reasons.push('替代字元'); }
    const latinRuns=(t.match(/[A-Za-z]{2,}/g)||[]);
    const roman=/^(?:I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII)$/i;
    const allowed=/^(?:HEXA?)$/i;
    const gibberish=latinRuns.filter(x=>!roman.test(x)&&!allowed.test(x));
    if (gibberish.length) { score+=gibberish.length*3; reasons.push('可疑英文字串'); }
    const punct=(t.match(/[^\p{L}\p{N}\s\-－・·]/gu)||[]).length;
    if (punct>=2) { score+=Math.min(6,punct); if (!reasons.includes('異常符號')) reasons.push('符號過多'); }
    if (/^[^\p{L}\p{N}]+|[^\p{L}\p{N})）]$/u.test(t)) { score+=2; reasons.push('首尾雜訊'); }
    if (/^\d+(?:\s|[-－]|$)/.test(t) && /[\u3400-\u9fff]/.test(t)) { score+=4; reasons.push('數字開頭'); }
    const cjkCount=(t.match(/[\u3400-\u9fff]/g)||[]).length;
    const digitCount=(t.match(/\d/g)||[]).length;
    if (cjkCount<=2 && digitCount && t.length<=8) { score+=3; reasons.push('短字串混入數字'); }
    if (t.length>34) { score+=4; reasons.push('過長'); }
    return {score,suspicious:score>=3,reasons};
  }

  function battleNameCandidateScore(name,confidence=0) {
    const q=battleNameQuality(name);
    const a=battleNameAnomaly(name);
    const conf=Number.isFinite(Number(confidence))?Number(confidence):0;
    return q-a.score*4+Math.max(0,Math.min(100,conf))*0.04;
  }

  function battleBestNameEvidence(row,sourceIndex=0) {
    const candidates=[];
    const add=(name,origin,confidence)=>{
      const n=normalizeBattleNameDisplay(name);
      if (!n || n==='未辨識技能名稱' || !normalizeBattleNameLoose(n)) return;
      candidates.push({name:n,origin,confidence:Number(confidence||0),candidateScore:battleNameCandidateScore(n,confidence),quality:battleNameQuality(n),anomaly:battleNameAnomaly(n)});
    };
    add(row?.name,row?.nameSource||'row-ocr',row?.rowOCRConfidence);
    const label=parseBattleRowLabelText(row?.labelOCR||'');
    add(label.name,'label-ocr',row?.labelConfidence);
    candidates.sort((a,b)=>b.candidateScore-a.candidateScore || b.quality-a.quality);
    const best=candidates[0]||{name:'未辨識技能名稱',origin:'none',confidence:0,candidateScore:-999,quality:-99,anomaly:{score:99,suspicious:true,reasons:['無可用名稱']}};
    return {...best,sourceIndex:Number(sourceIndex)||0};
  }

  // v0.13.0：每張圖片、每個 OCR 引擎都只能提供一票候選，不可在單張內用多 PSM 疊票。
  function battleBestDedicatedNameEvidence(row,sourceIndex=0) {
    const current=normalizeBattleNameDisplay(row?.name||'');
    const list=(row?.nameOnlyOCR||[]).map(c=>{
      const name=normalizeBattleNameDisplay(c?.name||'');
      return {name,origin:c?.origin||'name-only-ocr',confidence:Number(c?.confidence||0),candidateScore:battleNameCandidateScore(name,c?.confidence||0),quality:battleNameQuality(name),anomaly:battleNameAnomaly(name),sourceIndex:Number(sourceIndex)||0};
    }).filter(c=>c.name && c.name!=='未辨識技能名稱' && normalizeBattleNameLoose(c.name)!==normalizeBattleNameLoose(current));
    list.sort((a,b)=>b.candidateScore-a.candidateScore || b.confidence-a.confidence || b.quality-a.quality);
    return list[0]||null;
  }


  // P-OCR21 — session-level no-PSM13 shadow.
  // P-OCR20 proved that PSM13 never changed the immediate dedicated-name decision
  // on the current fixture, but that is not enough: PSM13 candidates can still
  // contribute to cross-image name consensus and the job-scoped dictionary resolver.
  // These helpers rebuild that downstream evidence with PSM13 removed, without
  // performing any additional OCR and without changing the production result.
  function battleBestDedicatedNameEvidenceWithoutPsm13(row,sourceIndex=0) {
    const clone={...row,nameOnlyOCR:(row?.nameOnlyOCR||[]).filter(c=>!/psm13/i.test(String(c?.origin||'')))};
    return battleBestDedicatedNameEvidence(clone,sourceIndex);
  }

  function battlePsm13ShadowDedicatedEvidenceForMergedRow(row,runImages=[]) {
    const sources=Array.isArray(row?.sources)?row.sources:[];
    const sourceRows=Array.isArray(row?.sourceRows)?row.sourceRows:[];
    const evidence=[];
    let mappingFail=0;
    for (let i=0;i<sources.length;i++) {
      const pageIndex=Number(sources[i]);
      const rowIndex=Number(sourceRows[i]);
      const sourceRow=runImages?.[pageIndex]?.rows?.[rowIndex];
      if (!sourceRow) { mappingFail++; continue; }
      const ev=battleBestDedicatedNameEvidenceWithoutPsm13(sourceRow,pageIndex);
      if (ev) evidence.push(ev);
    }
    return {evidence:normalizeBattleNameEvidence(evidence),mappingFail};
  }

  function battlePsm13ShadowFinalIdentity(row,top,autoDecision,familyResolution) {
    const category=String(row?.category||'class');
    const src=String(row?.nameResolution?.source||'');
    if (category!=='class' || ['global-icon','global-library','user-memory','user-confirm','skill-dictionary-user'].includes(src)) {
      return `external:${category}:${dictionaryNormalize(battleRowDisplayName(row))||dictionaryNormalize(row?.name||'')}`;
    }
    if (familyResolution) return `family:${dictionaryNormalize(familyResolution.familyName||'')}`;
    if (autoDecision?.accept && top?.skillName) return `canonical:${dictionaryNormalize(top.canonicalSkillName||top.skillName)}`;
    return `ocr:${dictionaryNormalize(row?.name||'')}`;
  }

  function battlePsm13SessionShadow(runImages,finalRows,scope) {
    if (!battlePerformanceTrace || !Array.isArray(finalRows) || !finalRows.length || !scope?.skills?.length) return null;
    const shadows=[];
    let mappingFail=0;
    for (const row of finalRows) {
      const rebuilt=battlePsm13ShadowDedicatedEvidenceForMergedRow(row,runImages);
      mappingFail+=Number(rebuilt.mappingFail||0);
      const shadow={...row,
        nameEvidence:(row?.nameEvidence||[]).map(x=>({...x})),
        dedicatedNameEvidence:rebuilt.evidence.map(x=>({...x})),
        paddleNameEvidence:(row?.paddleNameEvidence||[]).map(x=>({...x})),
        paddleNameAlternatives:(row?.paddleNameAlternatives||[]).map(x=>({...x})),
        dictionaryCandidates:[],dictionaryReferenceCandidates:[],dictionaryName:null,dictionaryAccepted:null,
        battleName:null,canonicalSkillName:null,skillFamily:null,skillVariant:'',dictionaryFamilyName:null,
        dictionaryFamilyResolution:null,variantPending:false,dictionaryAutoReason:''
      };
      // resolveBattleRowName only mutates the supplied row.  The global/icon-memory
      // lookup is read-only here; avoid the one write side effect by setting a
      // shadow-only marker consumed by the resolver below.
      shadow.__pocr21ShadowNoMemoryWrite=true;
      resolveBattleRowName(shadow);
      shadow.dictionaryCandidates=resolveNameAgainstDictionarySmart(battleDictionaryRowEvidence(shadow),scope,6);
      shadows.push(shadow);
    }
    reinforceBattleDictionaryCandidates(shadows);

    let sameOcrName=0,sameDictTop=0,sameAuto=0,sameFinal=0,changedFinal=0;
    for (let i=0;i<shadows.length;i++) {
      const current=finalRows[i],shadow=shadows[i];
      if (!current || !shadow) continue;
      const currentOcr=dictionaryNormalize(current.name||'');
      const shadowOcr=dictionaryNormalize(shadow.name||'');
      if (currentOcr===shadowOcr) sameOcrName++;

      const currentTop=current.dictionaryCandidates?.[0]||null;
      const shadowTop=shadow.dictionaryCandidates?.[0]||null;
      if (dictionaryNormalize(currentTop?.skillName||'')===dictionaryNormalize(shadowTop?.skillName||'')) sameDictTop++;

      const shadowCurrent=dictionaryNormalize(battleRowDisplayName(shadow));
      const shadowFamily=(!shadow.manualName)?dictionaryFamilyResolutionForRow(shadow):null;
      const shadowDecision=shadowFamily?{accept:false,reason:'family'}:dictionaryAutoDecision(shadow,shadowTop,shadowCurrent);
      const currentAuto=String(current.dictionaryAutoReason||'');
      const shadowAuto=String(shadowDecision?.reason||'');
      const currentAccepted=Boolean(current.dictionaryName||current.dictionaryAccepted||current.variantPending);
      const shadowAccepted=Boolean(shadowFamily || shadowDecision?.accept);
      if (currentAccepted===shadowAccepted && (currentAccepted?currentAuto===shadowAuto:true)) sameAuto++;

      let currentIdentity='';
      if (current.variantPending) currentIdentity=`family:${dictionaryNormalize(current.dictionaryFamilyName||current.dictionaryFamilyResolution?.familyName||'')}`;
      else if (current.canonicalSkillName) currentIdentity=`canonical:${dictionaryNormalize(current.canonicalSkillName)}`;
      else currentIdentity=battlePsm13ShadowFinalIdentity(current,currentTop,{accept:false},null);
      const shadowIdentity=battlePsm13ShadowFinalIdentity(shadow,shadowTop,shadowDecision,shadowFamily);
      if (currentIdentity===shadowIdentity) sameFinal++; else changedFinal++;
    }
    battleTraceCounter('namePsm13SessionShadowRows',shadows.length);
    battleTraceCounter('namePsm13SessionShadowSameOcrName',sameOcrName);
    battleTraceCounter('namePsm13SessionShadowSameDictTop',sameDictTop);
    battleTraceCounter('namePsm13SessionShadowSameAutoDecision',sameAuto);
    battleTraceCounter('namePsm13SessionShadowSameFinalIdentity',sameFinal);
    battleTraceCounter('namePsm13SessionShadowChangedFinalIdentity',changedFinal);
    battleTraceCounter('namePsm13SessionShadowMappingFail',mappingFail);
    return {rows:shadows.length,sameOcrName,sameDictTop,sameAuto,sameFinal,changedFinal,mappingFail};
  }


  // P-OCR32 — no-PSM6 zero-extra-OCR shadow.
  // The production P-OCR31 path is untouched.  Before targeted Paddle, rebuild a
  // shadow Session with every Tesseract dedicated-name PSM6 candidate removed and
  // compare the exact Selective-Paddle target set plus shared namespace.  After the
  // normal P-OCR31 final result exists, rebuild the same shadow again while keeping
  // the real targeted Paddle evidence and compare final identity.  These helpers do
  // dictionary/name-resolution work only; they never invoke OCR and never mutate the
  // production rows.
  function battlePsm6ShadowScope(baseScope,rows=[]) {
    if (!baseScope?.profile) return {scope:baseScope,namespaceSame:true,namespaceIdentity:'NONE'};
    const inferred=inferBattleSharedNamespace(baseScope.profile,rows)||null;
    const currentIdentity=battleSelectivePaddleNamespaceIdentity(baseScope.sharedNamespaceInference||null);
    const shadowIdentity=battleSelectivePaddleNamespaceIdentity(inferred);
    const custom=(baseScope.skills||[]).filter(s=>s?.custom);
    const extraShared=(inferred && !inferred.configured)?[inferred.jobID]:[];
    const base=dictionarySkillsForProfile(baseScope.profile,{
      family:Boolean(baseScope.family),
      tier:baseScope.tier==='primary'?'primary':'all',
      extraSharedSourceJobIDs:extraShared
    });
    const skills=[...custom,...base];
    const primarySkills=[...custom,...base.filter(s=>s.tier==='PRIMARY' || s.custom)];
    return {
      scope:{...baseScope,skills,primarySkills,sharedNamespaceInference:inferred},
      namespaceSame:currentIdentity===shadowIdentity,
      namespaceIdentity:shadowIdentity
    };
  }

  function battlePsm6ShadowRows(rows=[],baseScope,{keepPaddle=false}={}) {
    const shadows=[];
    let mappingFail=0;
    for (const row of rows||[]) {
      const key=battleSelectivePaddleSourceMembershipKey(row);
      if (!key) mappingFail++;
      const shadow={...row,
        nameEvidence:(row?.nameEvidence||[]).map(x=>({...x})),
        dedicatedNameEvidence:(row?.dedicatedNameEvidence||[]).filter(x=>!/psm6/i.test(String(x?.origin||''))).map(x=>({...x})),
        paddleNameEvidence:keepPaddle?(row?.paddleNameEvidence||[]).map(x=>({...x})):[],
        paddleNameAlternatives:keepPaddle?(row?.paddleNameAlternatives||[]).map(x=>({...x})):[],
        dictionaryCandidates:[],dictionaryReferenceCandidates:[],dictionaryName:null,dictionaryAccepted:null,
        battleName:null,canonicalSkillName:null,skillFamily:null,skillVariant:'',dictionaryFamilyName:null,
        dictionaryFamilyResolution:null,variantPending:false,dictionaryAutoReason:'',dictionaryExactMatch:false,
        dictionarySkippedReason:'',memoryConflict:null,userMemoryCandidate:null
      };
      shadow.__pocr21ShadowNoMemoryWrite=true;
      resolveBattleRowName(shadow);
      shadows.push(shadow);
    }
    const scopeInfo=battlePsm6ShadowScope(baseScope,shadows);
    const shadowScope=scopeInfo.scope;
    for (const shadow of shadows) {
      if (['common','added','other'].includes(shadow.manualCategory||shadow.category||'class')) {
        shadow.dictionaryCandidates=[];
        shadow.dictionarySkippedReason='non-class-source';
        continue;
      }
      shadow.dictionaryCandidates=resolveNameAgainstDictionarySmart(battleDictionaryRowEvidence(shadow),shadowScope,6);
    }
    reinforceBattleDictionaryCandidates(shadows);
    return {rows:shadows,scope:shadowScope,namespaceSame:scopeInfo.namespaceSame,namespaceIdentity:scopeInfo.namespaceIdentity,mappingFail};
  }

  function battlePsm6ShadowTargetKeys(rows=[],scope=null) {
    const keys=[];
    for (const row of rows||[]) {
      const feature=battlePaddleSelectiveFeature(row,scope);
      if (!feature?.uncertain) continue;
      const key=battleSelectivePaddleSourceMembershipKey(row);
      if (key) keys.push(key);
    }
    return [...new Set(keys)].sort();
  }

  function battlePsm6ShadowSameKeySet(a=[],b=[]) {
    if (a.length!==b.length) return false;
    for (let i=0;i<a.length;i++) if (a[i]!==b[i]) return false;
    return true;
  }

  function battlePsm6ProvisionalShadow(rows,scope,runImages,currentTargetKeys=[]) {
    const shadow=battlePsm6ShadowRows(rows,scope,{keepPaddle:false});
    const shadowTargetKeys=battlePsm6ShadowTargetKeys(shadow.rows,shadow.scope);
    let expected=0,covered=0,mappingFail=Number(shadow.mappingFail||0);
    const byKey=new Map((shadow.rows||[]).map(r=>[battleSelectivePaddleSourceMembershipKey(r),r]));
    for (const key of shadowTargetKeys) {
      const row=byKey.get(key);
      if (!row) { mappingFail++; continue; }
      const coverage=battleSelectivePaddleSourceTargets(runImages,row,-1);
      expected+=Number(coverage?.expected||0);
      covered+=Number(coverage?.targets?.length||0);
      mappingFail+=Number(coverage?.missing||0);
    }
    return {
      shadowRows:shadow.rows,shadowScope:shadow.scope,
      currentTargetKeys:[...(currentTargetKeys||[])].sort(),shadowTargetKeys,
      sameTargetSet:battlePsm6ShadowSameKeySet([...(currentTargetKeys||[])].sort(),shadowTargetKeys),
      namespaceSame:Boolean(shadow.namespaceSame),expected,covered,mappingFail
    };
  }

  function battlePsm6FinalShadow(finalRows,scope,provisionalShadow) {
    const shadow=battlePsm6ShadowRows(finalRows,scope,{keepPaddle:true});
    let sameFinal=0,changedFinal=0,sameAuto=0;
    for (let i=0;i<shadow.rows.length;i++) {
      const current=finalRows[i],test=shadow.rows[i];
      if (!current || !test) continue;
      const currentIdentity=battlePaddleSelectiveFinalIdentity(current);
      const testIdentity=battlePaddleSelectiveFinalIdentity(test);
      if (currentIdentity===testIdentity) sameFinal++; else changedFinal++;

      const currentTop=current.dictionaryCandidates?.[0]||null;
      const testTop=test.dictionaryCandidates?.[0]||null;
      const currentFamily=(!current.manualName)?dictionaryFamilyResolutionForRow(current):null;
      const testFamily=(!test.manualName)?dictionaryFamilyResolutionForRow(test):null;
      const currentDecision=currentFamily?{accept:false,reason:'family'}:dictionaryAutoDecision(current,currentTop,dictionaryNormalize(battleRowDisplayName(current)));
      const testDecision=testFamily?{accept:false,reason:'family'}:dictionaryAutoDecision(test,testTop,dictionaryNormalize(battleRowDisplayName(test)));
      if (Boolean(currentFamily||currentDecision?.accept)===Boolean(testFamily||testDecision?.accept)
          && String(currentFamily?'family':currentDecision?.reason||'')===String(testFamily?'family':testDecision?.reason||'')) sameAuto++;
    }
    const namespaceSame=Boolean(provisionalShadow?.namespaceSame) && Boolean(shadow.namespaceSame);
    battleTraceCounter('namePsm6ShadowRuns');
    battleTraceCounter('namePsm6ShadowRows',shadow.rows.length);
    battleTraceCounter('namePsm6ShadowSameFinal',sameFinal);
    battleTraceCounter('namePsm6ShadowChangedFinal',changedFinal);
    battleTraceCounter('namePsm6ShadowSameAuto',sameAuto);
    battleTraceCounter('namePsm6ShadowCurrentUncertain',provisionalShadow?.currentTargetKeys?.length||0);
    battleTraceCounter('namePsm6ShadowUncertain',provisionalShadow?.shadowTargetKeys?.length||0);
    if (provisionalShadow?.sameTargetSet) battleTraceCounter('namePsm6ShadowSameTargetSet');
    battleTraceCounter('namePsm6ShadowExpectedSourceRows',provisionalShadow?.expected||0);
    battleTraceCounter('namePsm6ShadowTargetedSourceRows',provisionalShadow?.covered||0);
    if (namespaceSame) battleTraceCounter('namePsm6ShadowNamespaceSame');
    else battleTraceCounter('namePsm6ShadowNamespaceChanged');
    battleTraceCounter('namePsm6ShadowMappingFail',Number(provisionalShadow?.mappingFail||0)+Number(shadow.mappingFail||0));
    return {rows:shadow.rows.length,sameFinal,changedFinal,sameAuto,namespaceSame};
  }



  // P-OCR33 — staged-PSM6 zero-extra-OCR shadow.
  // P-OCR32 proved that removing all PSM6 evidence is not safe, but its no-PSM6
  // provisional target set also tells us exactly which merged rows would need a
  // dedicated-name rescue if PSM6 were deferred.  This shadow reintroduces the
  // already-captured PSM6 evidence only on those no-PSM6-uncertain rows, then
  // recomputes the provisional target set and final identity.  No OCR is invoked.
  // mergeBattleSessionRows groups rows using structured row.name + numeric/icon
  // evidence; dedicatedNameEvidence is accumulated only after grouping, so this
  // merged-row simulation matches the stage boundary relevant to deferred PSM6.
  function battlePsm6StagedShadowRows(rows=[],baseScope,keepPsm6Keys=[],{keepPaddle=false}={}) {
    const keep=new Set(keepPsm6Keys||[]),shadows=[];
    let mappingFail=0;
    for (const row of rows||[]) {
      const key=battleSelectivePaddleSourceMembershipKey(row);
      if (!key) mappingFail++;
      const keepPsm6=Boolean(key && keep.has(key));
      const shadow={...row,
        nameEvidence:(row?.nameEvidence||[]).map(x=>({...x})),
        dedicatedNameEvidence:(row?.dedicatedNameEvidence||[]).filter(x=>keepPsm6 || !/psm6/i.test(String(x?.origin||''))).map(x=>({...x})),
        paddleNameEvidence:keepPaddle?(row?.paddleNameEvidence||[]).map(x=>({...x})):[],
        paddleNameAlternatives:keepPaddle?(row?.paddleNameAlternatives||[]).map(x=>({...x})):[],
        dictionaryCandidates:[],dictionaryReferenceCandidates:[],dictionaryName:null,dictionaryAccepted:null,
        battleName:null,canonicalSkillName:null,skillFamily:null,skillVariant:'',dictionaryFamilyName:null,
        dictionaryFamilyResolution:null,variantPending:false,dictionaryAutoReason:'',dictionaryExactMatch:false,
        dictionarySkippedReason:'',memoryConflict:null,userMemoryCandidate:null
      };
      shadow.__pocr21ShadowNoMemoryWrite=true;
      resolveBattleRowName(shadow);
      shadows.push(shadow);
    }
    const scopeInfo=battlePsm6ShadowScope(baseScope,shadows);
    const shadowScope=scopeInfo.scope;
    for (const shadow of shadows) {
      if (['common','added','other'].includes(shadow.manualCategory||shadow.category||'class')) {
        shadow.dictionaryCandidates=[];
        shadow.dictionarySkippedReason='non-class-source';
        continue;
      }
      shadow.dictionaryCandidates=resolveNameAgainstDictionarySmart(battleDictionaryRowEvidence(shadow),shadowScope,6);
    }
    reinforceBattleDictionaryCandidates(shadows);
    return {rows:shadows,scope:shadowScope,namespaceSame:scopeInfo.namespaceSame,namespaceIdentity:scopeInfo.namespaceIdentity,mappingFail};
  }

  function battlePsm6StagedProvisionalShadow(rows,scope,runImages,currentTargetKeys=[],noPsm6Shadow=null) {
    const keepKeys=[...(noPsm6Shadow?.shadowTargetKeys||[])].sort();
    const staged=battlePsm6StagedShadowRows(rows,scope,keepKeys,{keepPaddle:false});
    const stagedTargetKeys=battlePsm6ShadowTargetKeys(staged.rows,staged.scope);
    const byKey=new Map((rows||[]).map(r=>[battleSelectivePaddleSourceMembershipKey(r),r]));
    let expected=0,covered=0,mappingFail=Number(staged.mappingFail||0);
    for (const key of keepKeys) {
      const row=byKey.get(key);
      if (!row) { mappingFail++; continue; }
      const coverage=battleSelectivePaddleSourceTargets(runImages,row,-1);
      expected+=Number(coverage?.expected||0);
      covered+=Number(coverage?.targets?.length||0);
      mappingFail+=Number(coverage?.missing||0);
    }
    const totalSourceRows=(runImages||[]).reduce((sum,item)=>sum+Number(item?.rows?.length||0),0);
    const current=[...(currentTargetKeys||[])].sort();
    return {
      keepKeys,stagedRows:staged.rows,stagedScope:staged.scope,stagedTargetKeys,
      currentTargetKeys:current,sameTargetSet:battlePsm6ShadowSameKeySet(current,stagedTargetKeys),
      namespaceSame:Boolean(staged.namespaceSame),expected,covered,totalSourceRows,mappingFail
    };
  }

  function battlePsm6StagedFinalShadow(finalRows,scope,provisionalShadow) {
    const staged=battlePsm6StagedShadowRows(finalRows,scope,provisionalShadow?.keepKeys||[],{keepPaddle:true});
    let sameFinal=0,changedFinal=0,sameAuto=0;
    for (let i=0;i<staged.rows.length;i++) {
      const current=finalRows[i],test=staged.rows[i];
      if (!current || !test) continue;
      if (battlePaddleSelectiveFinalIdentity(current)===battlePaddleSelectiveFinalIdentity(test)) sameFinal++; else changedFinal++;
      const currentTop=current.dictionaryCandidates?.[0]||null,testTop=test.dictionaryCandidates?.[0]||null;
      const currentFamily=(!current.manualName)?dictionaryFamilyResolutionForRow(current):null;
      const testFamily=(!test.manualName)?dictionaryFamilyResolutionForRow(test):null;
      const currentDecision=currentFamily?{accept:false,reason:'family'}:dictionaryAutoDecision(current,currentTop,dictionaryNormalize(battleRowDisplayName(current)));
      const testDecision=testFamily?{accept:false,reason:'family'}:dictionaryAutoDecision(test,testTop,dictionaryNormalize(battleRowDisplayName(test)));
      if (Boolean(currentFamily||currentDecision?.accept)===Boolean(testFamily||testDecision?.accept)
          && String(currentFamily?'family':currentDecision?.reason||'')===String(testFamily?'family':testDecision?.reason||'')) sameAuto++;
    }
    const namespaceSame=Boolean(provisionalShadow?.namespaceSame) && Boolean(staged.namespaceSame);
    battleTraceCounter('namePsm6StagedShadowRuns');
    battleTraceCounter('namePsm6StagedKeepMergedRows',provisionalShadow?.keepKeys?.length||0);
    battleTraceCounter('namePsm6StagedSourceRows',provisionalShadow?.covered||0);
    battleTraceCounter('namePsm6StagedTotalSourceRows',provisionalShadow?.totalSourceRows||0);
    battleTraceCounter('namePsm6StagedCurrentUncertain',provisionalShadow?.currentTargetKeys?.length||0);
    battleTraceCounter('namePsm6StagedUncertain',provisionalShadow?.stagedTargetKeys?.length||0);
    if (provisionalShadow?.sameTargetSet) battleTraceCounter('namePsm6StagedSameTargetSet');
    battleTraceCounter('namePsm6StagedSameFinal',sameFinal);
    battleTraceCounter('namePsm6StagedChangedFinal',changedFinal);
    battleTraceCounter('namePsm6StagedSameAuto',sameAuto);
    if (namespaceSame) battleTraceCounter('namePsm6StagedNamespaceSame');
    else battleTraceCounter('namePsm6StagedNamespaceChanged');
    battleTraceCounter('namePsm6StagedMappingFail',Number(provisionalShadow?.mappingFail||0)+Number(staged.mappingFail||0));
    return {rows:staged.rows.length,sameFinal,changedFinal,sameAuto,namespaceSame};
  }


  // P-OCR34 — deferred/selective PSM6 production helpers.
  // The strict dual-Sia route can now postpone dedicated-name OCR until after
  // the first structured-only Session resolve. Only raw source rows belonging
  // to the resulting uncertain merged rows receive PSM6. A subset guard and a
  // full-PSM6 evidence fallback preserve the P-OCR31 behavior if staging ever
  // reveals a target outside the initial no-PSM6 uncertainty set.
  function battlePsm6DeferredTargetKey(target) {
    if (!target) return '';
    const p=Number(target.pageIndex),r=Number(target.rowIndex);
    return Number.isFinite(p)&&Number.isFinite(r)?`${p}:${r}`:'';
  }

  function battlePsm6DeferredTargetsForMerged(runImages,entries=[]) {
    const byKey=new Map();
    let expected=0,missing=0;
    for (const entry of entries||[]) {
      const row=entry?.row||entry;
      const mergedIndex=Number.isFinite(Number(entry?.mergedIndex))?Number(entry.mergedIndex):-1;
      const coverage=battleSelectivePaddleSourceTargets(runImages,row,mergedIndex);
      expected+=Number(coverage?.expected||0);
      missing+=Number(coverage?.missing||0);
      for (const target of coverage?.targets||[]) {
        const key=battlePsm6DeferredTargetKey(target);
        if (key && !byKey.has(key)) byKey.set(key,target);
      }
    }
    return {targets:[...byKey.values()],expected,missing};
  }

  function battlePsm6DeferredAllSourceTargets(runImages=[]) {
    const targets=[];
    let total=0,missing=0;
    for (let pageIndex=0;pageIndex<(runImages||[]).length;pageIndex++) {
      const item=runImages[pageIndex];
      const rows=item?.rows||[];
      for (let rowIndex=0;rowIndex<rows.length;rowIndex++) {
        total++;
        const sourceRow=rows[rowIndex];
        const panel=item?.panel||null;
        const band=sourceRow?.rowBand||item?.detectedBands?.[rowIndex]||null;
        if (!item?.img || !sourceRow || !panel || !band) { missing++; continue; }
        targets.push({mergedIndex:-1,pageIndex,rowIndex,item,sourceRow,panel,band,sourceImage:item.img,clarityScore:0});
      }
    }
    return {targets,total,missing};
  }

  async function recognizeBattleNamesPsm6Deferred(w,targets=[],scope=null) {
    const previousImage=battleImage;
    const previousActiveFileIndex=battleActiveFileIndex;
    let completed=0;
    try {
      for (const target of targets||[]) {
        const row=target?.sourceRow;
        if (!row || !target?.item?.img || !target?.panel || !target?.band) return {ok:false,completed,reason:'invalid-target'};
        battleImage=target.item.img;
        battleActiveFileIndex=Number(target.pageIndex);
        const nameOnly=await recognizeBattleNameOnly(w,target.panel,target.band,row.name,row.rowOCRConfidence,scope,null);
        row.nameOnlyOCR=(nameOnly?.candidates||[]).map(x=>({name:x.name,confidence:x.confidence,origin:x.origin,raw:x.raw}));
        row.nameOnlyDecision=nameOnly?.decision?.reason||'';
        row.nameOnlyDeferredResolved=true;
        completed++;
      }
      return {ok:completed===(targets||[]).length,completed,reason:completed===(targets||[]).length?'':'count-mismatch'};
    } finally {
      battleImage=previousImage;
      battleActiveFileIndex=previousActiveFileIndex;
    }
  }


  // P-OCR67 — ephemeral second chi_tra name worker production candidate.
  // Eligibility is deliberately limited to the sealed dual-Sia staged-PSM6 path
  // and the measured 9/11 source-target shapes. The second worker exists only for
  // this name stage, after P64 Structured Row has finished, and is terminated before
  // the resolver/Paddle path continues. Source images are explicit per target so the
  // two lanes never depend on mutable global battleImage state.
  async function recognizeBattleNamesPsm6DeferredEphemeralDual(w,targets=[],scope=null) {
    const list=Array.isArray(targets)?targets:[];
    const eligible=Boolean(battleSelectivePaddleRuntimeEnabled(scope) && (list.length===9 || list.length===11));
    if (!eligible) {
      battleTraceCounter('pocr67EphemeralDualSerialFallbackRuns');
      return recognizeBattleNamesPsm6Deferred(w,list,scope);
    }

    battleTraceCounter('pocr67EphemeralDualRuns');
    battleTraceCounter('pocr67EphemeralDualCalls',list.length);
    const laneAIndices=[],laneBIndices=[];
    for (let i=0;i<list.length;i++) (i%3===1?laneBIndices:laneAIndices).push(i);
    battleTraceCounter('pocr67EphemeralDualLaneA',laneAIndices.length);
    battleTraceCounter('pocr67EphemeralDualLaneB',laneBIndices.length);

    const wallStart=performance.now();
    let temp=null,initMs=0,laneAMs=0,laneBMs=0,terminateMs=0;
    const results=new Array(list.length);
    const failed=new Set();
    const primary=await ensureNameWorker();

    const initStart=performance.now();
    try {
      battleTraceCounter('createWorker');
      temp=await Tesseract.createWorker(['chi_tra'],1,{...LOCAL_TESSERACT_OPTIONS,logger:()=>{}});
      await temp.setParameters({
        tessedit_pageseg_mode:'6',
        tessedit_char_whitelist:'',
        preserve_interword_spaces:'1',
        classify_enable_learning:'0',
        classify_enable_adaptive_matcher:'0',
        user_defined_dpi:'300'
      });
      initMs=performance.now()-initStart;
    } catch (_) {
      initMs=performance.now()-initStart;
      battleTraceCounter('pocr67EphemeralDualWorkerInitFallback');
      battleTraceCounter('pocr67EphemeralDualSerialFallbackRuns');
      if (temp) { try { await temp.terminate(); } catch (_) {} }
      const fallback=await recognizeBattleNamesPsm6Deferred(w,list,scope);
      if (battlePerformanceTrace) {
        const c=battlePerformanceTrace.counters;
        c.pocr67EphemeralDualInitMs=(c.pocr67EphemeralDualInitMs||0)+initMs;
        c.pocr67EphemeralDualWallMs=(c.pocr67EphemeralDualWallMs||0)+(performance.now()-wallStart);
      }
      return fallback;
    }

    const runLane=async(indices,worker,label)=>{
      const laneStart=performance.now();
      for (const i of indices) {
        const target=list[i],row=target?.sourceRow,sourceImage=target?.sourceImage||target?.item?.img||null;
        if (!row || !sourceImage || !target?.panel || !target?.band) { failed.add(i); continue; }
        try {
          const nameOnly=await recognizeBattleNameOnly(
            w,target.panel,target.band,row.name,row.rowOCRConfidence,scope,null,
            {worker,sourceImage,tracePrefix:label}
          );
          results[i]={
            candidates:(nameOnly?.candidates||[]).map(x=>({name:x.name,confidence:x.confidence,origin:x.origin,raw:x.raw})),
            decision:nameOnly?.decision?.reason||''
          };
        } catch (_) { failed.add(i); }
      }
      return performance.now()-laneStart;
    };

    try {
      [laneAMs,laneBMs]=await Promise.all([
        runLane(laneAIndices,primary,'P-OCR67 ephemeral dual-name lane-A production'),
        runLane(laneBIndices,temp,'P-OCR67 ephemeral dual-name lane-B production')
      ]);
    } finally {
      const termStart=performance.now();
      try { await temp.terminate(); } catch (_) {}
      terminateMs=performance.now()-termStart;
      temp=null;
    }

    let completed=0;
    for (let i=0;i<list.length;i++) {
      if (failed.has(i) || !results[i]) continue;
      const row=list[i]?.sourceRow;
      if (!row) { failed.add(i); continue; }
      row.nameOnlyOCR=results[i].candidates;
      row.nameOnlyDecision=results[i].decision;
      row.nameOnlyDeferredResolved=true;
      completed++;
    }

    if (failed.size) {
      battleTraceCounter('pocr67EphemeralDualRowFallbacks',failed.size);
      for (const i of [...failed].sort((a,b)=>a-b)) {
        const single=await recognizeBattleNamesPsm6Deferred(w,[list[i]],scope);
        if (single?.ok) completed++;
        else battleTraceCounter('pocr67EphemeralDualFallbackFailures');
      }
    }

    const wallMs=performance.now()-wallStart;
    if (battlePerformanceTrace) {
      const c=battlePerformanceTrace.counters;
      c.pocr67EphemeralDualInitMs=(c.pocr67EphemeralDualInitMs||0)+initMs;
      c.pocr67EphemeralDualLaneAMs=(c.pocr67EphemeralDualLaneAMs||0)+laneAMs;
      c.pocr67EphemeralDualLaneBMs=(c.pocr67EphemeralDualLaneBMs||0)+laneBMs;
      c.pocr67EphemeralDualTerminateMs=(c.pocr67EphemeralDualTerminateMs||0)+terminateMs;
      c.pocr67EphemeralDualWallMs=(c.pocr67EphemeralDualWallMs||0)+wallMs;
    }
    return {ok:completed===list.length,completed,reason:completed===list.length?'':'fallback-failed'};
  }

  function battlePsm6DeferredKeySubset(subset=[],superset=[]) {
    const allowed=new Set(superset||[]);
    return (subset||[]).every(x=>allowed.has(x));
  }

  // P-OCR26 — Dual-Sia Selective Paddle Runtime.
  // P-OCR25 established that, on the validated dual-Sia fixture, the `uncertain`
  // predicate is sufficient to preserve the full-Paddle final identity while only
  // requesting Paddle evidence for 4/11 baseline and 4/13 Full-Burst merged rows.
  // This production gate is intentionally narrower than battlePairWorkflowRunning:
  // both sides must be present, the player-selected fixed profile must be Sia, and
  // Hybrid OCR must still be enabled. Single-side, Manual, AUTO/all-job, OCR-only,
  // and every other job keep the pre-P-OCR26 full-Paddle path unchanged.
  function battleSelectivePaddleRuntimeEnabled(scope=null) {
    return Boolean(
      battlePairWorkflowRunning
      && battlePairBaselineFiles.length>0
      && battlePairBurstFiles.length>0
      && battleNameEngineMode()!=='tesseract'
      && String(scope?.profile?.jobName||'')==='施亞'
      && !['__AUTO__','__ALL__','__OCR_ONLY__'].includes(String(scope?.jobID||''))
    );
  }

  // This is the exact P-OCR25 `uncertain` policy, promoted unchanged to production.
  // Do not casually relax/tighten these thresholds: they are the measured policy,
  // not a generic confidence heuristic.
  function battlePaddleSelectiveFeature(row,scope) {
    const top=row?.dictionaryCandidates?.[0]||null;
    const current=dictionaryNormalize(battleRowDisplayName(row));
    const family=(!row?.manualName)?dictionaryFamilyResolutionForRow(row):null;
    const decision=family?{accept:false,reason:'family'}:dictionaryAutoDecision(row,top,current);
    const exactKeys=new Set();
    const exactSupportSources=new Set();
    const topKey=dictionaryNormalize(top?.canonicalSkillName||top?.skillName||'');
    const inspect=(name,sourceIndex)=>{
      const exact=battleScopedExactDictionarySkill(name,scope);
      if (!exact) return;
      exactKeys.add(exact.skillKey);
      if (topKey && exact.skillKey===topKey && Number.isFinite(Number(sourceIndex))) exactSupportSources.add(Number(sourceIndex));
    };
    inspect(row?.name,-1);
    for (const e of row?.nameEvidence||[]) inspect(e?.name,e?.sourceIndex);
    for (const e of row?.dedicatedNameEvidence||[]) inspect(e?.name,e?.sourceIndex);
    const score=Number(top?.matchScore||0), margin=Number(top?.margin||0);
    const exactSupport=exactSupportSources.size;
    const exactKeyCount=exactKeys.size;
    const uncertain=Boolean(family || !decision?.accept || exactKeyCount!==1 || score<0.78 || margin<0.10);
    return {top,decision,family,score,margin,exactSupport,exactKeyCount,exactKeys:[...exactKeys],uncertain};
  }

  function battlePaddleSelectiveFinalIdentity(row) {
    const top=row?.dictionaryCandidates?.[0]||null;
    const current=dictionaryNormalize(battleRowDisplayName(row));
    const family=(!row?.manualName)?dictionaryFamilyResolutionForRow(row):null;
    const decision=family?{accept:false,reason:'family'}:dictionaryAutoDecision(row,top,current);
    if (row?.variantPending) return `family:${dictionaryNormalize(row.dictionaryFamilyName||row.dictionaryFamilyResolution?.familyName||'')}`;
    if (row?.canonicalSkillName) return `canonical:${dictionaryNormalize(row.canonicalSkillName)}`;
    return battlePsm13ShadowFinalIdentity(row,top,decision,family);
  }

  // P-OCR30 probe only: create stable comparison keys from raw source membership.
  // This does not change production OCR/resolution. It only verifies whether the
  // second full-session dictionary resolve ever changes non-target rows or the
  // inferred shared namespace after targeted Paddle evidence is added.
  function battleSelectivePaddleSourceMembershipKey(row) {
    const sources=Array.isArray(row?.sources)?row.sources:[];
    const sourceRows=Array.isArray(row?.sourceRows)?row.sourceRows:[];
    if (!sources.length || sources.length!==sourceRows.length) return '';
    return sources.map((sourceIndex,i)=>`${Number(sourceIndex)}:${Number(sourceRows[i])}`).sort().join('|');
  }

  function battleSelectivePaddleNamespaceIdentity(value) {
    if (!value) return 'NONE';
    return `${String(value.jobID||'')}|${value.configured?'configured':'inferred'}|${String(value.confidence||'')}`;
  }

  // P-OCR31: the targeted Paddle remerge rebuilds row objects. Non-target rows did
  // not receive any new OCR evidence, and P-OCR30 proved their final identity plus
  // shared namespace remain unchanged. Preserve only the dictionary/resolution state
  // on those rows; all structural/numeric/evidence fields still come from the fresh
  // merged Session.
  function battleCopyDictionaryResolutionState(target,source) {
    if (!target || !source) return target;
    const fields=[
      'manualName','dictionaryName','battleName','canonicalSkillName','skillFamily','skillVariant',
      'category','manualCategory','dictionaryCandidates','dictionaryReferenceCandidates',
      'dictionarySkippedReason','dictionaryExactMatch','dictionaryAutoReason','dictionaryFamilyName',
      'variantPending','dictionaryFamilyResolution','dictionaryAccepted','dictionaryOwnership',
      'msmOfficialConflict','memoryConflict','userMemoryCandidate','nameResolution'
    ];
    for (const key of fields) if (Object.prototype.hasOwnProperty.call(source,key)) target[key]=source[key];
    return target;
  }

  function battleSelectivePaddleFallbackReason(reason) {
    if (!battlePerformanceTrace) return;
    const list=battlePerformanceTrace.counters.namePaddleSelectiveFallbackReasons||(battlePerformanceTrace.counters.namePaddleSelectiveFallbackReasons=[]);
    const text=String(reason||'unknown');
    if (!list.includes(text)) list.push(text);
  }

  // P-OCR27 — P-OCR25's zero-diff result kept full Paddle evidence for every
  // raw source image belonging to each eligible merged row. P-OCR26 incorrectly
  // narrowed that contract again to one "clearest" source crop. Keep the clarity
  // ordering for diagnostics, but production now requires complete source coverage
  // for every uncertain merged row before it can claim the P-OCR25 evidence shape.
  function battleSelectivePaddleSourceTargets(runImages,row,mergedIndex) {
    const sources=Array.isArray(row?.sources)?row.sources:[];
    const sourceRows=Array.isArray(row?.sourceRows)?row.sourceRows:[];
    if (!sources.length || sources.length!==sourceRows.length) return {targets:[],expected:sources.length,missing:Math.max(sources.length,sourceRows.length,1)};
    const candidates=[];
    let missing=0;
    for (let i=0;i<sources.length;i++) {
      const pageIndex=Number(sources[i]),rowIndex=Number(sourceRows[i]);
      const item=runImages?.[pageIndex],sourceRow=item?.rows?.[rowIndex];
      const panel=item?.panel||null,band=sourceRow?.rowBand||item?.detectedBands?.[rowIndex]||null;
      if (!item?.img || !sourceRow || !panel || !band) { missing++; continue; }
      const dedicated=battleBestDedicatedNameEvidence(sourceRow,pageIndex);
      const name=normalizeBattleNameDisplay(dedicated?.name||sourceRow?.name||'');
      const anomaly=battleNameAnomaly(name);
      const quality=battleNameQuality(name);
      const rowConfidence=Number(sourceRow?.rowOCRConfidence||0);
      const dedicatedConfidence=Number(dedicated?.confidence||0);
      const mathQuality=Number(battleRowMathQuality(sourceRow)||0);
      const clarityScore=(anomaly.suspicious?-60:0)+(quality*7)+(rowConfidence*0.35)+(dedicatedConfidence*0.45)+(mathQuality*2);
      candidates.push({mergedIndex,pageIndex,rowIndex,item,sourceRow,panel,band,sourceImage:item.img,clarityScore});
    }
    candidates.sort((a,b)=>b.clarityScore-a.clarityScore || a.pageIndex-b.pageIndex || a.rowIndex-b.rowIndex);
    return {targets:candidates,expected:sources.length,missing};
  }

  // Retained for debug/compatibility callers that only want the best source.
  function battleSelectivePaddleSourceTarget(runImages,row,mergedIndex) {
    return battleSelectivePaddleSourceTargets(runImages,row,mergedIndex).targets[0]||null;
  }

  function battleApplyPaddlePackToSourceRow(sourceRow,paddlePack) {
    if (!sourceRow) return;
    sourceRow.paddleNameOCR=(paddlePack?.candidates||[]).map(c=>({name:c.name,confidence:c.confidence,origin:c.origin||'paddleocr-v5',cropSupport:Number(c.cropSupport||1)}));
    sourceRow.paddleOCRDiagnostics=(paddlePack?.diagnostics||[]).map(d=>({key:d.key,variant:d.variant,rect:d.rect?{...d.rect}:null,candidate:d.candidate?{name:d.candidate.name,confidence:d.candidate.confidence}:null,rescue:Boolean(d.rescue)}));
    sourceRow.paddleAdaptiveUsed=Boolean(paddlePack?.adaptiveUsed);
  }

  // One side-level Paddle call can contain crops from different screenshots because
  // each crop is materialized against its own source image before predict().
  async function recognizeBattleNamesPaddleTargeted(targets=[]) {
    const jobs=(targets||[]).filter(t=>t?.sourceImage&&t?.panel&&t?.band&&t?.sourceRow);
    if (!jobs.length) return {ok:false,reason:'no-targets',packs:[]};
    const startedAt=performance.now();
    try {
      const paddleWasReady=Boolean(paddleNameOCR);
      const ocr=await ensurePaddleNameOCR();
      if (!ocr) return {ok:false,reason:'paddle-unavailable',packs:[]};
      if (battlePerformanceTrace) {
        battlePerformanceTrace.counters.namePaddleSelectivePaddleUsed=1;
        if (!paddleWasReady) battlePerformanceTrace.counters.namePaddleSelectivePaddleInitialized=1;
      }
      const primarySpecs=[],primaryCanvases=[];
      for (const job of jobs) {
        const spec=battleNameAdaptiveRects(job.panel,job.band,job.sourceImage)[0]||{key:'primary-gray',variant:'gray',rect:battleNameOnlyRectFromBand(job.panel,job.band,job.sourceImage),primary:true};
        const canvas=makeBattleNameOCRCanvas(spec.rect,spec.variant,job.sourceImage);
        if (!canvas) return {ok:false,reason:`target-canvas:${job.pageIndex}:${job.rowIndex}`,packs:[]};
        primarySpecs.push(spec); primaryCanvases.push(canvas);
      }
      battleTraceCounter('adaptiveRoiAttempts',primaryCanvases.length);
      battleTraceCounter('preprocessingVariants',primaryCanvases.length);
      battleTraceCounter('namePaddleSelectiveTargetedBatches');
      battleTraceCounter('paddleInference');
      setBattleNameEngineStatus(`P-OCR27：PP-OCRv5 補強 ${jobs.length} 個不確定 merged-row 來源裁切…`,'working');
      const primaryResults=await battleTraceAwait('P-OCR27 Paddle targeted primary batch',()=>ocr.predict(primaryCanvases,{
        textRecScoreThresh:0.10,
        textDetLimitSideLen:1080,
        textDetLimitType:'max'
      }),{rowCount:jobs.length,pass:'targeted-primary'});
      const packs=jobs.map(()=>({candidates:[],diagnostics:[],adaptiveUsed:false}));
      for (let i=0;i<jobs.length;i++) {
        const spec=primarySpecs[i];
        const list=paddleResultToBattleCandidates(primaryResults?.[i],`paddleocr-v5:${spec?.key||'primary'}`);
        for (const c of list) packs[i].candidates.push({...c,cropKey:spec?.key||'primary'});
        packs[i].diagnostics.push({key:spec?.key||'primary',variant:spec?.variant||'gray',rect:spec?.rect||null,candidate:list[0]||null,rescue:false});
      }

      const rescueJobs=[];
      for (let i=0;i<jobs.length;i++) {
        const best=aggregatePaddleAdaptiveCandidates(packs[i].candidates)[0]||null;
        if (!battlePaddleCandidateWeak(best)) continue;
        const specs=battleNameAdaptiveRects(jobs[i].panel,jobs[i].band,jobs[i].sourceImage).slice(1);
        for (const spec of specs) {
          const canvas=makeBattleNameOCRCanvas(spec.rect,spec.variant,jobs[i].sourceImage);
          if (canvas) rescueJobs.push({targetIndex:i,spec,canvas});
        }
        packs[i].adaptiveUsed=specs.length>0;
      }
      if (rescueJobs.length) {
        battleTraceCounter('adaptiveRoiAttempts',rescueJobs.length);
        battleTraceCounter('preprocessingVariants',rescueJobs.length);
        battleTraceCounter('namePaddleSelectiveTargetedBatches');
        battleTraceCounter('paddleInference');
        const rescueResults=await battleTraceAwait('P-OCR27 Paddle targeted adaptive rescue batch',()=>ocr.predict(rescueJobs.map(x=>x.canvas),{
          textRecScoreThresh:0.05,
          textDetLimitSideLen:1280,
          textDetLimitType:'max',
          textDetThresh:0.18,
          textDetBoxThresh:0.28,
          textDetUnclipRatio:1.35
        }),{rowCount:rescueJobs.length,pass:'targeted-adaptive-rescue'});
        rescueJobs.forEach((job,j)=>{
          const list=paddleResultToBattleCandidates(rescueResults?.[j],`paddleocr-v5:${job.spec.key}`);
          for (const c of list) packs[job.targetIndex].candidates.push({...c,cropKey:job.spec.key});
          packs[job.targetIndex].diagnostics.push({key:job.spec.key,variant:job.spec.variant,rect:job.spec.rect,candidate:list[0]||null,rescue:true});
        });
      }
      const parsed=packs.map(pack=>({
        best:aggregatePaddleAdaptiveCandidates(pack.candidates)[0]||null,
        candidates:aggregatePaddleAdaptiveCandidates(pack.candidates).slice(0,8),
        diagnostics:pack.diagnostics,
        adaptiveUsed:pack.adaptiveUsed
      }));
      setBattleNameEngineStatus(`P-OCR27：Selective Paddle 完成 ${parsed.filter(x=>x.best).length}/${jobs.length} 個來源裁切。`,'ok');
      return {ok:true,reason:'ok',packs:parsed,elapsedMs:performance.now()-startedAt};
    } catch (error) {
      console.warn('[GMSM] P-OCR27 targeted Paddle failed; request full-Paddle safety fallback.',error);
      setBattleNameEngineStatus(`P-OCR27 Selective Paddle 失敗，切回完整 Paddle 安全路徑：${error?.message||error}`,'warn');
      return {ok:false,reason:`targeted-error:${String(error?.message||error)}`,packs:[],elapsedMs:performance.now()-startedAt};
    } finally {
      battleTraceCounter('namePaddleSelectiveTargetedOcrMs',performance.now()-startedAt);
    }
  }

  async function battleRunFullPaddleSafetyFallback(runImages,scope,reason='unspecified') {
    battleTraceCounter('namePaddleSelectiveFullFallbacks');
    battleSelectivePaddleFallbackReason(reason);
    const paddleWasReady=Boolean(paddleNameOCR);
    let usable=0;
    for (let i=0;i<runImages.length;i++) {
      const item=runImages[i];
      const panel=item?.panel,bands=item?.detectedBands||[];
      if (!panel || !bands.length) continue;
      battleImage=item.img;
      battleActiveFileIndex=i;
      battleTraceCounter('namePaddleSelectiveFullFallbackBatches');
      const packs=await recognizeBattleNamesPaddleBatch(panel,bands);
      for (let rowIndex=0;rowIndex<bands.length;rowIndex++) {
        const sourceRow=item?.rows?.[rowIndex];
        if (!sourceRow) continue;
        const pack=packs?.[rowIndex]||null;
        battleApplyPaddlePackToSourceRow(sourceRow,pack);
        if (pack?.best || pack?.candidates?.length) usable++;
        // Reconstruct the original P-OCR22 full-Paddle evidence shape for rows
        // that would have taken P-OCR6's Structured+Paddle exact full skip.
        const fast=battleDedicatedNameFastPathDecision(sourceRow.name,pack,scope);
        if (fast.skipAll) {
          sourceRow.nameOnlyOCR=[];
          sourceRow.nameOnlyDecision=`p-ocr6-fast:${fast.reason}`;
          sourceRow.nameOnlyFastPath={...fast};
        }
      }
    }
    if (paddleNameOCR && battlePerformanceTrace) {
      battlePerformanceTrace.counters.namePaddleSelectivePaddleUsed=1;
      if (!paddleWasReady) battlePerformanceTrace.counters.namePaddleSelectivePaddleInitialized=1;
    }
    return {usable};
  }

  function battleSelectivePaddleFindMergedRowBySource(rows,target) {
    return (rows||[]).find(row=>{
      const sources=Array.isArray(row?.sources)?row.sources:[];
      const sourceRows=Array.isArray(row?.sourceRows)?row.sourceRows:[];
      for (let i=0;i<Math.min(sources.length,sourceRows.length);i++) {
        if (Number(sources[i])===Number(target?.pageIndex) && Number(sourceRows[i])===Number(target?.rowIndex)) return true;
      }
      return false;
    })||null;
  }

  function battleBestPaddleNameEvidence(row,sourceIndex=0) {
    const current=normalizeBattleNameDisplay(row?.name||'');
    const list=(row?.paddleNameOCR||[]).map(c=>{
      const name=normalizeBattleNameDisplay(c?.name||'');
      return {name,origin:c?.origin||'paddleocr-v5',confidence:Number(c?.confidence||0),candidateScore:battleNameCandidateScore(name,c?.confidence||0),quality:battleNameQuality(name),anomaly:battleNameAnomaly(name),sourceIndex:Number(sourceIndex)||0};
    }).filter(c=>c.name && c.name!=='未辨識技能名稱' && normalizeBattleNameLoose(c.name)!==normalizeBattleNameLoose(current));
    list.sort((a,b)=>b.candidateScore-a.candidateScore || b.confidence-a.confidence || b.quality-a.quality);
    return list[0]||null;
  }

  function normalizeBattleNameEvidence(evidence) {
    const bySource=new Map();
    (evidence||[]).forEach((ev,i)=>{
      let item;
      if (typeof ev==='string') item={sourceIndex:i,name:ev,origin:'legacy',confidence:0,candidateScore:battleNameCandidateScore(ev,0),quality:battleNameQuality(ev),anomaly:battleNameAnomaly(ev)};
      else if (ev&&typeof ev==='object') {
        const name=normalizeBattleNameDisplay(ev.name);
        if (!name || name==='未辨識技能名稱') return;
        item={...ev,name,sourceIndex:Number.isFinite(Number(ev.sourceIndex))?Number(ev.sourceIndex):i};
        if (!Number.isFinite(item.candidateScore)) item.candidateScore=battleNameCandidateScore(name,item.confidence||0);
        if (!item.anomaly) item.anomaly=battleNameAnomaly(name);
      } else return;
      const prev=bySource.get(item.sourceIndex);
      if (!prev || item.candidateScore>prev.candidateScore) bySource.set(item.sourceIndex,item);
    });
    return [...bySource.values()].sort((a,b)=>a.sourceIndex-b.sourceIndex);
  }

  function battleNameConsensus(evidence) {
    const votes=normalizeBattleNameEvidence(evidence);
    if (!votes.length) return {name:'未辨識技能名稱',level:'low',consistency:'low',score:0,support:0,supportCount:0,observations:[],observationCount:0,independentImageCount:0,anomaly:battleNameAnomaly('')};
    let best=null;
    for (let idx=0;idx<votes.length;idx++) {
      const v=votes[idx];
      const others=votes.filter((_,j)=>j!==idx);
      const sims=others.map(x=>battleNameSimilarity(v.name,x.name));
      const support=sims.length?sims.reduce((a,b)=>a+b,0)/sims.length:0;
      const supportCount=others.filter(x=>battleNameSimilarity(v.name,x.name)>=0.72).length+1;
      const qualityTerm=Math.max(-20,Math.min(35,v.candidateScore||0));
      const score=support*100+qualityTerm*0.35+supportCount*3;
      if (!best || score>best.score || (score===best.score && v.candidateScore>best.candidateScore)) best={...v,score,support,supportCount};
    }
    let consistency='low';
    if (votes.length>=2 && best.support>=0.72 && best.supportCount>=2) consistency='high';
    else if (votes.length>=2 && (best.support>=0.45 || best.supportCount>=2)) consistency='medium';
    const level=consistency==='high'?'high':(consistency==='medium'?'medium':'low');
    return {...best,level,consistency,observations:uniqueBattleNames(votes.map(x=>x.name)),observationCount:votes.length,independentImageCount:votes.length,votes};
  }

  function matchGlobalDamageSource(observations) {
    const names=uniqueBattleNames((observations||[]).map(x=>typeof x==='string'?x:x?.name));
    let best=null;
    for (const src of GLOBAL_DAMAGE_SOURCES) {
      const canonical=normalizeBattleNameLoose(src.name);
      for (const raw of names) {
        const n=normalizeBattleNameLoose(raw);
        if (!n) continue;
        let score=battleNameSimilarity(raw,src.name);
        let evidence='fuzzy';
        if (n===canonical || n.includes(canonical) || (canonical.includes(n) && n.length>=6)) { score=Math.max(score,0.99); evidence='exact'; }
        for (const alias of src.aliases||[]) {
          const a=normalizeBattleNameLoose(alias);
          if (a.length>=4 && (n.includes(a)||a.includes(n)&&n.length>=5)) { score=Math.max(score,0.95); evidence='alias'; }
        }
        const anchors=(src.anchors||[]).map(normalizeBattleNameLoose).filter(Boolean);
        const anchorHits=anchors.filter(a=>a.length>=2 && n.includes(a)).length;
        if (anchorHits && score<0.86) {
          const anchorScore=anchors.length>1 ? (anchorHits===anchors.length?0.88:0.72) : (anchors[0].length>=5?0.90:0.68);
          score=Math.max(score,anchorScore); evidence='anchor';
        }
        if (!best || score>best.score) best={...src,score,evidence,raw};
      }
    }
    return best;
  }

  function loadBattleNameMemory() {
    try {
      const raw=localStorage.getItem(BATTLE_NAME_MEMORY_KEY);
      const payload=raw?JSON.parse(raw):null;
      const data=Array.isArray(payload)?payload:(payload&&payload.schema===BATTLE_NAME_MEMORY_SCHEMA?payload.items:[]);
      return Array.isArray(data)?data.filter(x=>x&&x.name&&Array.isArray(x.vector)&&Number(x.schema||BATTLE_NAME_MEMORY_SCHEMA)===BATTLE_NAME_MEMORY_SCHEMA):[];
    } catch (_) { return []; }
  }

  function saveBattleNameMemory(items) {
    try { localStorage.setItem(BATTLE_NAME_MEMORY_KEY,JSON.stringify({schema:BATTLE_NAME_MEMORY_SCHEMA,items:(items||[]).slice(-180)})); } catch (_) {}
  }

  function clearBattleNameMemory({includeLegacy=true}={}) {
    try {
      localStorage.removeItem(BATTLE_NAME_MEMORY_KEY);
      if (includeLegacy) localStorage.removeItem(BATTLE_NAME_MEMORY_LEGACY_KEY);
    } catch (_) {}
    for (const row of battleParsedRows) { row.userMemoryCandidate=null; row.memoryConflict=null; }
  }

  function loadGlobalIconMemory() {
    try {
      const raw=localStorage.getItem(BATTLE_GLOBAL_ICON_MEMORY_KEY);
      const data=raw?JSON.parse(raw):[];
      return Array.isArray(data)?data.filter(x=>x&&x.name&&Array.isArray(x.vector)):[];
    } catch (_) { return []; }
  }

  function saveGlobalIconMemory(items) {
    try { localStorage.setItem(BATTLE_GLOBAL_ICON_MEMORY_KEY,JSON.stringify((items||[]).slice(-80))); } catch (_) {}
  }

  function rememberGlobalIcon(row,globalMatch) {
    if (battleOcrOnlyMode()) return;
    if (!row?.iconFingerprint?.vector || !globalMatch?.name || globalMatch.score<0.90) return;
    const items=loadGlobalIconMemory();
    const found=items.findIndex(x=>x.name===globalMatch.name && battleIconSimilarity(row.iconFingerprint,{vector:x.vector})>=0.92);
    const item={name:globalMatch.name,category:globalMatch.category,vector:[...row.iconFingerprint.vector],hash:row.iconFingerprint.hash||'',confirmedAt:Date.now()};
    if (found>=0) items[found]=item; else items.push(item);
    saveGlobalIconMemory(items);
  }

  function matchGlobalIconMemory(fp) {
    if (!fp?.vector) return null;
    let best=null;
    for (const item of loadGlobalIconMemory()) {
      const sim=battleIconSimilarity(fp,{vector:item.vector});
      if (Number.isFinite(sim) && (!best||sim>best.similarity)) best={...item,similarity:sim};
    }
    return best&&best.similarity>=0.985?best:null;
  }

  function matchBattleNameMemory(fp) {
    if (!fp?.vector) return null;
    let best=null;
    for (const item of loadBattleNameMemory()) {
      const sim=battleIconSimilarity(fp,{vector:item.vector});
      if (!Number.isFinite(sim)) continue;
      if (!best || sim>best.similarity) best={...item,similarity:sim};
    }
    return best && best.similarity>=BATTLE_NAME_MEMORY_MATCH_THRESHOLD ? best : null;
  }

  function forgetBattleNameMemoryForRow(row) {
    if (!row?.iconFingerprint?.vector) return false;
    const items=loadBattleNameMemory();
    const kept=items.filter(item=>{
      const sim=battleIconSimilarity(row.iconFingerprint,{vector:item.vector});
      return !(Number.isFinite(sim)&&sim>=BATTLE_NAME_MEMORY_MATCH_THRESHOLD);
    });
    saveBattleNameMemory(kept);
    return kept.length!==items.length;
  }

  function rememberBattleSourceName(row,name,category='class',meta={}) {
    if (battleOcrOnlyMode()) return;
    if (!row?.iconFingerprint?.vector || !name) return;
    const items=loadBattleNameMemory();
    let bestIndex=-1,bestSim=0;
    for (let i=0;i<items.length;i++) {
      const sim=battleIconSimilarity(row.iconFingerprint,{vector:items[i].vector});
      if (Number.isFinite(sim) && sim>bestSim) { bestSim=sim; bestIndex=i; }
    }
    const item={
      schema:BATTLE_NAME_MEMORY_SCHEMA,
      name:String(name).trim(),
      category:BATTLE_SOURCE_CATEGORIES[category]?category:'class',
      vector:[...row.iconFingerprint.vector],
      hash:row.iconFingerprint.hash||'',
      confirmedAt:Date.now(),
      origin:String(meta.origin||'user'),
      skillID:String(meta.skillID||''),
      profileKey:String(meta.profileKey||battleDictionaryLastScope?.profile?.key||battleDictionaryInferredProfile?.profile?.key||'')
    };
    if (bestIndex>=0 && bestSim>=BATTLE_NAME_MEMORY_REPLACE_THRESHOLD && String(items[bestIndex]?.profileKey||'')===String(item.profileKey||'')) items[bestIndex]=item; else items.push(item);
    saveBattleNameMemory(items);
  }

  function resolveBattleRowName(row) {
    const evidence=normalizeBattleNameEvidence(row?.nameEvidence?.length?row.nameEvidence:[battleBestNameEvidence(row,(row?.sources||[])[0]||0)]);
    const dedicatedEvidence=normalizeBattleNameEvidence(row?.dedicatedNameEvidence||[]);
    const paddleEvidence=normalizeBattleNameEvidence(row?.paddleNameEvidence||[]);
    row.nameEvidence=evidence;
    row.dedicatedNameEvidence=dedicatedEvidence;
    row.paddleNameEvidence=paddleEvidence;
    row.nameObservations=evidence.map(x=>x.name);
    const consensus=battleNameConsensus(evidence);
    const dedicatedConsensus=battleNameConsensus(dedicatedEvidence);
    const paddleConsensus=battleNameConsensus(paddleEvidence);
    const paddleAltForLookup=(row?.paddleNameAlternatives||[]).map((x,i)=>({name:x?.name||'',sourceIndex:Number.isFinite(Number(x?.sourceIndex))?Number(x.sourceIndex):1000+i,origin:x?.origin||'paddle-adaptive',confidence:Number(x?.confidence||0)}));
    // Adaptive 同張多 crop 不進名稱共識投票，但可用於「已知共通來源」或技能字典的 lookup。
    // 純 OCR 診斷時，這三個名稱輔助來源全部停用，避免已知名稱反向污染 OCR 基準。
    const ocrOnly=battleOcrOnlyMode();
    const globalMatch=ocrOnly?null:matchGlobalDamageSource([...evidence,...dedicatedEvidence,...paddleEvidence,...paddleAltForLookup]);
    const memory=ocrOnly?null:matchBattleNameMemory(row?.iconFingerprint);
    const globalIcon=ocrOnly?null:matchGlobalIconMemory(row?.iconFingerprint);

    row.nameSuggestion=null;
    row.ocrNameSuggestion=null;
    row.pendingGlobalCandidate=false;
    row.nameResolution={source:'ocr',level:consensus.level,consistency:consensus.consistency,score:consensus.score||0,support:consensus.support||0,supportCount:consensus.supportCount||0,observations:[...(consensus.observations||[])],observationCount:consensus.observationCount||0,independentImageCount:consensus.independentImageCount||0,anomaly:consensus.anomaly||battleNameAnomaly(consensus.name)};
    row.category=ocrOnly?'class':(row.manualCategory||row.category||'class');

    // v0.14.3：已確認名稱記憶不再在字典 Resolver 前「短路」。
    // 先保留為一份證據，等職業字典完成後再檢查是否與 canonical 候選衝突。
    row.userMemoryCandidate=memory?{...memory}:null;
    row.memoryConflict=null;

    if (globalIcon) {
      row.name=globalIcon.name;
      row.category=row.manualCategory||globalIcon.category||row.category||'class';
      row.nameResolution={...row.nameResolution,source:'global-icon',level:'high',consistency:'confirmed',score:globalIcon.similarity,anomaly:battleNameAnomaly(globalIcon.name)};
      return row;
    }

    if (globalMatch && globalMatch.score>=0.86) {
      row.name=globalMatch.name;
      row.category=row.manualCategory||globalMatch.category;
      row.nameResolution={...row.nameResolution,source:'global-library',level:'high',consistency:'confirmed',score:globalMatch.score,evidence:globalMatch.evidence,anomaly:battleNameAnomaly(globalMatch.name)};
      if (!row?.__pocr21ShadowNoMemoryWrite) rememberGlobalIcon(row,globalMatch);
      return row;
    }

    // 主名稱仍以整列／標籤 OCR 共識為準；PP-OCRv5 與 Tesseract 專用 OCR 都是旁路證據。
    row.name=consensus.name||row.name||'未辨識技能名稱';
    const primaryAnomaly=battleNameAnomaly(row.name);
    const primaryQ=battleNameQuality(row.name);

    const dedicatedName=dedicatedConsensus?.name||'';
    const dedicatedAnomaly=battleNameAnomaly(dedicatedName);
    const dedicatedImages=Number(dedicatedConsensus?.independentImageCount||0);
    const dedicatedConsistency=dedicatedConsensus?.consistency||'low';
    const dedicatedQ=battleNameQuality(dedicatedName);

    const paddleName=paddleConsensus?.name||'';
    const paddleAnomaly=battleNameAnomaly(paddleName);
    const paddleImages=Number(paddleConsensus?.independentImageCount||0);
    const paddleConsistency=paddleConsensus?.consistency||'low';
    const paddleQ=battleNameQuality(paddleName);

    const crossEngineAgreement=primaryAnomaly.suspicious && dedicatedName && paddleName
      && !dedicatedAnomaly.suspicious && !paddleAnomaly.suspicious
      && battleNameSimilarity(dedicatedName,paddleName)>=0.82
      && Math.min(Number(dedicatedConsensus?.confidence||0),Number(paddleConsensus?.confidence||0))>=35;
    const paddleCrossImageRescue=primaryAnomaly.suspicious && paddleName && !paddleAnomaly.suspicious
      && paddleImages>=2 && paddleConsistency==='high' && paddleQ>=primaryQ-1 && primaryAnomaly.score>=3;
    const tessCrossImageRescue=primaryAnomaly.suspicious && dedicatedName && !dedicatedAnomaly.suspicious
      && dedicatedImages>=2 && dedicatedConsistency==='high' && dedicatedQ>=primaryQ-1 && primaryAnomaly.score>=3;

    if (crossEngineAgreement) {
      // 同一張圖也可以由「兩個不同 OCR 引擎」形成獨立證據，但只限原名稱明顯亂碼。
      const chosen=paddleQ>=dedicatedQ?paddleName:dedicatedName;
      row.name=chosen;
      row.nameResolution={...row.nameResolution,source:'hybrid-cross-engine',level:'medium',consistency:'cross-engine',score:Math.max(paddleConsensus.score||0,dedicatedConsensus.score||0),anomaly:battleNameAnomaly(chosen)};
    } else if (paddleCrossImageRescue) {
      row.name=paddleName;
      row.nameResolution={...row.nameResolution,source:'paddleocr-cross-image',level:'medium',consistency:'high',score:paddleConsensus.score||0,independentImageCount:paddleImages,anomaly:paddleAnomaly};
    } else if (tessCrossImageRescue) {
      row.name=dedicatedName;
      row.nameResolution={...row.nameResolution,source:'ocr-rescue-cross-image',level:'medium',consistency:'high',score:dedicatedConsensus.score||0,independentImageCount:dedicatedImages,anomaly:dedicatedAnomaly};
    } else {
      // 沒有足夠自動救援證據：從 PP-OCRv5 / Tesseract 候選中挑「更乾淨」的一個給使用者一鍵採用。
      const candidates=[];
      const pushCandidate=(name,consensusObj,anomaly,q,source)=>{
        if (!name || name==='未辨識技能名稱' || Number(consensusObj?.independentImageCount||0)<=0 || normalizeBattleNameLoose(name)===normalizeBattleNameLoose(row.name)) return;
        const sim=battleNameSimilarity(row.name,name);
        const clearlyBetter=(!anomaly.suspicious && (primaryAnomaly.suspicious || q>=primaryQ+3))
          || (primaryAnomaly.score-anomaly.score>=3 && q>=primaryQ);
        if (clearlyBetter && sim<0.98) candidates.push({name,score:consensusObj?.score||0,confidence:Number(consensusObj?.confidence||0),source,independentImageCount:Number(consensusObj?.independentImageCount||0),consistency:consensusObj?.consistency||'low',quality:q});
      };
      pushCandidate(paddleName,paddleConsensus,paddleAnomaly,paddleQ,'paddleocr-v5');
      pushCandidate(dedicatedName,dedicatedConsensus,dedicatedAnomaly,dedicatedQ,'tesseract-dedicated');
      candidates.sort((a,b)=>(b.source==='paddleocr-v5'?2:0)-(a.source==='paddleocr-v5'?2:0) || b.quality-a.quality || b.confidence-a.confidence);
      if (candidates.length) row.ocrNameSuggestion=candidates[0];
    }

    if (globalMatch && globalMatch.score>=0.62) {
      row.nameSuggestion={name:globalMatch.name,category:globalMatch.category,score:globalMatch.score,source:'global-library'};
      row.pendingGlobalCandidate=true;
    }
    return row;
  }



  function battleNameConfidenceLabel(row) {
    const r=row?.nameResolution||{};
    if (r.source==='user-memory') return {text:'已確認名稱',cls:'confirmed'};
    if (r.source==='skill-dictionary-user') return {text:row?.dictionaryAccepted?.msmConfirmed?'M 正式名稱':'字典已採用',cls:'dictionary'};
    if (r.source==='skill-dictionary-auto') return {text:row?.dictionaryAccepted?.msmConfirmed?'M 正式名稱':'字典高信心',cls:'dictionary'};
    if (r.source==='skill-dictionary-family') return {text:'技能家族已確認',cls:'dictionary'};
    if ((r.source==='global-library' || r.source==='global-icon') && String(row?.category||'')==='added' && String(battleRowDisplayName(row)||'').trim()==='攻擊時追加技能傷害') return {text:'極限屬性',cls:'global'};
    if (r.source==='global-library' || r.source==='global-icon') return {text:'共通來源',cls:'global'};
    if (r.source==='hybrid-cross-engine') return {text:'雙引擎一致',cls:'medium'};
    if (r.source==='paddleocr-cross-image') return {text:'PP-OCRv5跨圖一致',cls:'medium'};
    if (r.source==='ocr-rescue-cross-image') return {text:'Tesseract跨圖一致',cls:'medium'};
    if (r.consistency==='high') return {text:'跨圖一致',cls:'consistent'};
    if (r.consistency==='medium') return {text:'跨圖部分一致',cls:'medium'};
    return {text:'名稱待確認',cls:'low'};
  }

  function battleNameQualityLabel(row) {
    const r=row?.nameResolution||{};
    if (r.source==='skill-dictionary-family') return {text:'版本待確認',cls:'verify',title:'技能家族已確認，但 I／II／III／VI 等版本證據不足'};
    if (['user-memory','skill-dictionary-user','skill-dictionary-auto','global-library','global-icon'].includes(r.source)) return null;
    const a=r.anomaly||battleNameAnomaly(battleRowDisplayName(row));
    if (a.suspicious) return {text:'名稱疑似亂碼',cls:'low',title:(a.reasons||[]).join('、')};
    if (r.consistency==='high' || r.consistency==='medium') return {text:'名稱待確認',cls:'verify',title:'OCR 一致不等於正式技能名稱已驗證'};
    return null;
  }

  function battleCategoryLabel(key) { return BATTLE_SOURCE_CATEGORIES[key]||BATTLE_SOURCE_CATEGORIES.class; }

  function battleIconSimilarity(a,b) {
    const av=a?.vector,bv=b?.vector;
    if (!Array.isArray(av) || !Array.isArray(bv) || av.length!==bv.length || !av.length) return null;
    let sum=0;
    for (let i=0;i<av.length;i++) sum+=Math.abs(Number(av[i]||0)-Number(bv[i]||0));
    return Math.max(0,Math.min(1,1-sum/(av.length*255)));
  }

  function battleRowsLikelySame(a,b) {
    if (!a || !b) return false;
    const hitDiff=(Number.isFinite(a.hits)&&Number.isFinite(b.hits))?Math.abs(Math.round(a.hits)-Math.round(b.hits)):Infinity;
    const cumDiff=relativeDiff(a.cumulative,b.cumulative);
    const avgDiff=relativeDiff(a.avg,b.avg),maxDiff=relativeDiff(a.max,b.max),minDiff=relativeDiff(a.min,b.min);
    const iconSim=battleIconSimilarity(a.iconFingerprint,b.iconFingerprint);
    const nameSim=battleNameSimilarity(a.name,b.name);

    // v0.15.1：同場不同技能可能因共同 Damage Cap 讓 Min/Max/Avg 幾乎相同。
    // 真正跨截圖的同一列 Hits 應一致；OCR 容許 ±2，但超過後禁止只靠卡頂數值/圖示相似度合併。
    if (Number.isFinite(hitDiff) && hitDiff>2) return false;
    // 累積傷害是同一場同一技能最穩定的身份數值之一；差距過大直接視為不同列。
    if (Number.isFinite(cumDiff) && cumDiff>0.03) return false;

    // v0.12.4：同一列在不同截圖中，累積傷害可能因 2 位小數顯示／OCR 變成 1.22B vs 1.23B。
    // 若 Hits + Min/Max/Avg 幾乎完全一致，再由圖示或名稱提供第二證據，就允許 2.5% 內的累積傷害 rounding tolerance。
    const numericTwin=hitDiff===0 && avgDiff<=0.006 && maxDiff<=0.006 && minDiff<=0.006 && cumDiff<=0.025;
    const identitySupport=(Number.isFinite(iconSim)&&iconSim>=0.82) || nameSim>=0.55;
    if (numericTwin && identitySupport) return true;

    let score=0;
    if (hitDiff===0) score+=5; else if (hitDiff<=2) score+=2; else if (Number.isFinite(hitDiff)) score-=4;
    if (cumDiff<=0.006) score+=6; else if (cumDiff<=0.020) score+=3; else score-=5;
    if (avgDiff<=0.006) score+=5; else if (avgDiff<=0.012) score+=4; else score-=3;
    if (maxDiff<=0.006) score+=3; else if (maxDiff<=0.015) score+=2;
    if (minDiff<=0.006) score+=3; else if (minDiff<=0.015) score+=2;
    if (Number.isFinite(iconSim)) {
      if (iconSim>=0.92) score+=7; else if (iconSim>=0.84) score+=4; else if (iconSim<0.68) score-=4;
    }
    if (nameSim===1) score+=4; else if (nameSim>=0.72) score+=2;
    return score>=11;
  }

  function detectBattleSessionCap(rows) {
    const candidates=(rows||[]).filter(r=>Number.isFinite(r.max)&&r.max>0&&(!Number.isFinite(r.hits)||r.hits>=30));
    const clusters=[];
    for (const row of candidates) {
      let best=null;
      for (const c of clusters) {
        const d=relativeDiff(row.max,c.value);
        if (d<=0.0015 && (!best||d<best.d)) best={c,d};
      }
      if (!best) clusters.push({value:row.max,values:[row.max],rows:[row]});
      else {
        best.c.values.push(row.max); best.c.rows.push(row);
        const vals=[...best.c.values].sort((a,b)=>a-b); best.c.value=vals[Math.floor(vals.length/2)];
      }
    }
    const qualified=clusters.filter(c=>c.rows.length>=3).map(c=>({
      value:c.value,count:c.rows.length,
      sharePct:c.rows.reduce((sum,r)=>sum+(Number(r.sessionSharePct)||0),0),
      sourceIds:c.rows.map(r=>r.sourceId).filter(Boolean)
    })).sort((a,b)=>b.count-a.count || b.sharePct-a.sharePct);
    return {clusters:qualified,primary:qualified[0]||null};
  }

  function refreshBattleSessionCapSignal() {
    const signal=detectBattleSessionCap(battleParsedRows||[]);
    if (battleSessionInfo) battleSessionInfo.capSignal=signal;
    return signal;
  }


  function battleRowDisplayName(row,index=null) {
    // A trusted current dictionary identity is the formal/display authority for
    // this session.  Keep a saved-memory conflict visible separately instead of
    // allowing stale raw OCR or a stale memory label to hide that identity.
    const trustedCanonical=battleRowHasTrustedAcceptedCanonicalIdentity(row)?String(row?.canonicalSkillName||'').trim():'';
    return String(row?.manualName||trustedCanonical||row?.dictionaryName||row?.dictionaryFamilyName||row?.name||((index!==null)?`第 ${index+1} 列`:'未辨識技能名稱'));
  }

  function battleTimeToSeconds(text) {
    const raw=String(text||'').trim();
    const m=raw.match(/^(\d{1,2}):(\d{2})$/);
    if(!m) return null;
    const a=Number(m[1]),b=Number(m[2]);
    if(!Number.isFinite(a)||!Number.isFinite(b)||b<0||b>=60) return null;
    return a*60+b;
  }

  function sessionMetaCompatibility(items) {
    const metas=items.map(x=>x.meta).filter(Boolean);
    const totals=metas.map(x=>x.totalDamage).filter(Number.isFinite);
    const times=metas.map(x=>x.battleTime).filter(Boolean);
    const modes=metas.map(x=>x.mode).filter(Boolean);
    const warnings=[];
    if (totals.length>=2) {
      const base=totals[0];
      if (totals.some(x=>relativeDiff(x,base)>0.015)) warnings.push('不同截圖的「綜合傷害」差異超過 1.5%，可能不是同一場戰鬥。');
    }
    if (times.length>=2 && new Set(times).size>1) warnings.push('不同截圖的戰鬥時間不一致，請確認是否為同一場結果。');
    if (modes.length>=2 && new Set(modes).size>1) warnings.push('BOSS／ALL 模式不一致。');
    return {ok:!warnings.length,warnings};
  }

  function battleShareSourceQuality(source) {
    const s=String(source||'');
    if (s==='share-band-ocr' || s==='share-band-ocr-rescue' || s==='share-column-ocr') return 5;
    if (s==='skill-column-ocr' || s==='structured-label-ocr') return 4;
    if (s==='structured-row-ocr') return 3;
    if (!s) return 2; // 舊 parser 有 sharePct 但未標來源時，仍視為 OCR 觀測值。
    if (s==='derived' || s==='累積傷害÷綜合傷害') return 0;
    return 1;
  }

  function battleShareSourceIsObserved(source) {
    return battleShareSourceQuality(source)>0;
  }

  function battleProvisionalRowEligibility(row) {
    const provisional=String(row?.method||'').includes('row-band-provisional');
    if(!provisional) return {eligible:true,provisional:false,reasons:[]};
    const numericKeys=['cumulative','max','min','avg','hits'].filter(k=>Number.isFinite(row?.[k])&&Number(row[k])>0);
    const name=normalizeBattleNameDisplay(row?.name||'');
    const cjk=(name.match(/[\u3400-\u9fff]/g)||[]).length;
    const numericEligible=numericKeys.includes('cumulative')&&numericKeys.includes('hits')&&numericKeys.length>=4;
    const nameEligible=name&&name!=='未辨識技能名稱'&&(cjk>=2||battleNameQuality(name)>=5);
    const reasons=[];
    if(!numericEligible) reasons.push(`numeric evidence ${numericKeys.length}/5`);
    if(!nameEligible) reasons.push('name evidence insufficient');
    return {eligible:Boolean(numericEligible&&nameEligible),provisional:true,numericKeys,name,nameEligible,numericEligible,reasons};
  }

  function mergeBattleSessionRows(items) {
    const merged=[];
    const diagnosticRows=[];
    let rawRowCount=0,eligibleRawRowCount=0;
    items.forEach((item,pageIndex)=>{
      (item.rows||[]).forEach((row,rowIndex)=>{
        rawRowCount++;
        const eligibility=battleProvisionalRowEligibility(row);
        if(!eligibility.eligible) {
          diagnosticRows.push({pageIndex,rowIndex,row:{...row},eligibility});
          return;
        }
        eligibleRawRowCount++;
        const incoming={...reconcileBattleRowNumbers(row,null,item.meta?.totalDamage),sources:[pageIndex],sourceRows:[rowIndex]};
        incoming.nameEvidence=[battleBestNameEvidence(incoming,pageIndex)];
        const dedicated=battleBestDedicatedNameEvidence(incoming,pageIndex);
        incoming.dedicatedNameEvidence=dedicated?[dedicated]:[];
        const paddle=battleBestPaddleNameEvidence(incoming,pageIndex);
        incoming.paddleNameEvidence=paddle?[paddle]:[];
        incoming.paddleNameAlternatives=(incoming.paddleNameOCR||[]).map(c=>({...c,sourceIndex:pageIndex}));
        incoming.paddleOCRDiagnostics=(incoming.paddleOCRDiagnostics||[]).map(d=>({...d,sourceIndex:pageIndex,rowIndex}));
        incoming.nameObservations=incoming.nameEvidence.map(x=>x.name);
        let match=-1;
        for (let i=0;i<merged.length;i++) {
          // v0.16.40 Full-Burst Contribution Universe:
          // 同一張 Battle 截圖內的每一列都是真實不同傷害來源；重複列只可能來自跨截圖捲動重疊。
          // 因此同 pageIndex 絕對禁止互相去重，避免數值接近的不同技能（例如月狠座 vs 繁星重啟平衡）被誤合併。
          if ((merged[i].sources||[]).includes(pageIndex)) continue;
          if (battleRowsLikelySame(merged[i],incoming)) { match=i; break; }
        }
        if (match<0) {
          merged.push(incoming);
        } else {
          const old=merged[match];
          old.sources=[...new Set([...(old.sources||[]),pageIndex])];
          old.sourceRows=[...(old.sourceRows||[]),rowIndex];
          old.nameEvidence=normalizeBattleNameEvidence([...(old.nameEvidence||[]),...(incoming.nameEvidence||[])]);
          old.dedicatedNameEvidence=normalizeBattleNameEvidence([...(old.dedicatedNameEvidence||[]),...(incoming.dedicatedNameEvidence||[])]);
          old.paddleNameEvidence=normalizeBattleNameEvidence([...(old.paddleNameEvidence||[]),...(incoming.paddleNameEvidence||[])]);
          old.paddleNameAlternatives=[...(old.paddleNameAlternatives||[]),...(incoming.paddleNameAlternatives||[])];
          old.paddleOCRDiagnostics=[...(old.paddleOCRDiagnostics||[]),...(incoming.paddleOCRDiagnostics||[])];
          old.nameObservations=old.nameEvidence.map(x=>x.name);
          if (battleNameQuality(incoming.name)>battleNameQuality(old.name)) old.name=incoming.name;
          if (!old.iconFingerprint && incoming.iconFingerprint) old.iconFingerprint=incoming.iconFingerprint;
          if (Number.isFinite(incoming.sharePct) && incoming.sharePct>0) {
            const oldValid=Number.isFinite(old.sharePct) && old.sharePct>0;
            const incomingBetter=battleShareSourceQuality(incoming.shareSource)>battleShareSourceQuality(old.shareSource);
            if (!oldValid || incomingBetter) {
              old.sharePct=incoming.sharePct;
              old.shareSource=incoming.shareSource;
              old.shareOnlyOCR=incoming.shareOnlyOCR||old.shareOnlyOCR;
              old.shareOnlyConfidence=incoming.shareOnlyConfidence??old.shareOnlyConfidence;
              old.shareOnlyRect=incoming.shareOnlyRect||old.shareOnlyRect;
            }
          }
          // Merge overlapping screenshots field-by-field. A higher aggregate layout
          // score must not replace a direct UI number with a derived/reconciled value.
          for(const k of ['cumulative','max','min','avg','hits','uses']) {
            if(!Number.isFinite(incoming[k])) continue;
            const iv=Number(incoming[k]);
            if(!Number.isFinite(old[k])) { old[k]=incoming[k]; old.numericEvidence=old.numericEvidence||{}; if(incoming.numericEvidence?.[k]) old.numericEvidence[k]=incoming.numericEvidence[k]; continue; }
            const ov=Number(old[k]);
            if(relativeDiff(iv,ov)<=1e-9) continue;
            const oldDerived=(k==='cumulative'&&Boolean(old.cumulativeEstimated));
            const incomingDerived=(k==='cumulative'&&Boolean(incoming.cumulativeEstimated));
            if(oldDerived&&!incomingDerived) { old[k]=incoming[k]; old.cumulativeEstimated=false; old.cumulativeSource=incoming.cumulativeSource||old.cumulativeSource; old.numericEvidence=old.numericEvidence||{}; if(incoming.numericEvidence?.[k]) old.numericEvidence[k]=incoming.numericEvidence[k]; continue; }
            old.crossImageNumericConflicts=old.crossImageNumericConflicts||{};
            old.crossImageNumericConflicts[k]=[...(old.crossImageNumericConflicts[k]||[]),{kept:ov,incoming:iv,pageIndex,rowIndex,keptDerived:oldDerived,incomingDerived}];
          }
          old.numericEvidenceCandidates={...(old.numericEvidenceCandidates||{})};
          for(const k of ['cumulative','max','min','avg','hits','uses']) {
            const incomingEvidence=incoming.numericEvidence?.[k]||null;
            if(incomingEvidence) old.numericEvidenceCandidates[k]=[...(old.numericEvidenceCandidates[k]||[]),incomingEvidence];
          }
          if (Number(incoming.layoutScore||0)>Number(old.layoutScore||0)) {
            ['source','layoutScore','labelOCR','labelConfidence','method'].forEach(k=>{
              if (incoming[k]!==undefined && incoming[k]!==null) old[k]=incoming[k];
            });
          }
        }
      });
    });
    const totals=items.map(x=>x.meta?.totalDamage).filter(Number.isFinite);
    const totalDamage=totals.length ? totals.sort((a,b)=>a-b)[Math.floor(totals.length/2)] : null;
    for (let i=0;i<merged.length;i++) merged[i]=reconcileBattleRowNumbers(merged[i],null,totalDamage);
    merged.sort((a,b)=>(Number(b.cumulative)||0)-(Number(a.cumulative)||0));
    merged.forEach(row=>{
      row.rowId=allocateBattleRowId();
      // Legacy consumers call this opaque stable key sourceId. It is not OCR
      // provenance; sourceRefs retain the actual image evidence.
      row.sourceId=row.rowId;
      row.sourceRefs=(row.sources||[]).map(pageIndex=>({kind:'BATTLE_OCR_IMAGE',pageIndex}));
      resolveBattleRowName(row);
    });
    const parsedDamage=merged.reduce((sum,r)=>sum+(Number(r.cumulative)||0),0);
    const parsedCoveragePct=Number.isFinite(totalDamage)&&totalDamage>0 ? parsedDamage/totalDamage*100 : null;
    let cumulativeCoverage=0;
    merged.forEach((row,index)=>{
      // v0.14.14：遊戲畫面本身已有「占有率」。當累積傷害以 2 位 M/B 顯示時，
      // 用 rounded cumulative / totalDamage 反算會產生可見偏差（凱殷 19.91% 曾被算成 19.87%）。
      // 因此優先保留 OCR 到的占有率，但先用反算值做合理性檢查；差太大時才回退 derived。
      const derivedShare=Number.isFinite(totalDamage) && totalDamage>0 && Number.isFinite(row.cumulative)
        ? row.cumulative/totalDamage*100
        : NaN;
      const observedShare=Number(row.sharePct);
      const observedValid=Number.isFinite(observedShare) && observedShare>0 && observedShare<=100;
      const observedFromUI=observedValid && battleShareSourceIsObserved(row.shareSource);
      const derivedValid=Number.isFinite(derivedShare) && derivedShare>=0 && derivedShare<=100;
      // v0.16.12 Battle Share Integrity: the displayed share and the independent
      // cumulativeDamage / totalDamage ratio are redundant evidence.  Do not
      // allow a single OCR digit error to survive merely because it is within a
      // broad relative tolerance.  0.05 percentage point still tolerates normal
      // two-decimal display rounding (including the known 19.91 vs 19.87 case).
      const shareTolerance=derivedValid?0.05:Infinity;
      const shareDelta=observedFromUI&&derivedValid?Math.abs(observedShare-derivedShare):null;
      const observedPlausible=observedFromUI && (!derivedValid || shareDelta<=shareTolerance+1e-12);
      // Direct UI share owns the displayed value. cumulative / total is redundant
      // evidence: it may fill a missing share or flag a conflict, but never replaces
      // an observed UI percentage merely because the rounded fields disagree.
      const share=observedFromUI?observedShare:(derivedValid?derivedShare:(observedValid?observedShare:0));
      row.sessionDerivedSharePct=derivedValid?derivedShare:null;
      row.sessionObservedSharePct=observedValid?observedShare:null;
      row.sessionShareDeltaPct=Number.isFinite(shareDelta)?shareDelta:null;
      row.sessionShareConflict=Boolean(observedFromUI&&derivedValid&&!observedPlausible);
      row.sessionShareSource=observedFromUI?(observedPlausible?'battle-ui':'battle-ui-conflict'):'derived';
      row.sessionSharePct=Math.max(0,share);
      row.sessionRank=index+1;
      row.coverageBeforePct=cumulativeCoverage;
      cumulativeCoverage+=row.sessionSharePct;
      row.coverageAfterPct=cumulativeCoverage;
      row.researchPriority=false;
    });
    const compatibility=sessionMetaCompatibility(items);
    const sessionTimes=items.map(x=>String(x.meta?.battleTime||'').trim()).filter(Boolean);
    const battleTime=sessionTimes.length?sessionTimes.sort()[Math.floor(sessionTimes.length/2)]:'';
    const battleTimeSec=battleTimeToSeconds(battleTime);
    const capSignal=detectBattleSessionCap(merged);
    const provisional={rows:merged,totalDamage,rawRowCount,eligibleRawRowCount,duplicatesRemoved:Math.max(0,eligibleRawRowCount-merged.length),provisionalRowsExcluded:diagnosticRows.length,diagnosticRows,compatibility,parsedCoveragePct,capSignal,battleTime,battleTimeSec};
    const completeness=battleSessionCompleteness(provisional);
    if (completeness.canResearch) {
      let classCoverage=0;
      merged.forEach(row=>{
        const eligible=(row.category||'class')==='class' && !row.pendingGlobalCandidate;
        row.classCoverageBeforePct=classCoverage;
        const withinTarget=eligible && row.classCoverageBeforePct < SIA_RESEARCH_COVERAGE_TARGET;
        if (eligible) classCoverage+=Number(row.sessionSharePct||0);
        row.classCoverageAfterPct=classCoverage;
        row.researchTarget=withinTarget;
        row.researchNamePending=withinTarget && !battleRowNameReadyForSkillData(row);
        row.researchPriority=withinTarget && battleRowNameReadyForSkillData(row);
      });
    }
    return {...provisional,completeness};
  }

  function refreshBattleResearchPriorities() {
    const can=Boolean(battleSessionInfo?.completeness?.canResearch);
    let classCoverage=0;
    battleParsedRows.forEach(row=>{
      const eligible=(row.category||'class')==='class' && !row.pendingGlobalCandidate;
      row.classCoverageBeforePct=classCoverage;
      const withinTarget=Boolean(can && eligible && row.classCoverageBeforePct<SIA_RESEARCH_COVERAGE_TARGET);
      if (eligible) classCoverage+=Number(row.sessionSharePct||0);
      row.classCoverageAfterPct=classCoverage;
      row.researchTarget=withinTarget;
      row.researchNamePending=withinTarget && !battleRowNameReadyForSkillData(row);
      row.researchPriority=withinTarget && battleRowNameReadyForSkillData(row);
    });
  }

  function requiredSiaResearchRows() {
    if (!battleSessionInfo?.completeness?.canResearch) return [];
    return battleParsedRows.filter(r=>r.researchPriority && (r.category||'class')==='class' && !r.pendingGlobalCandidate && battleRowNameReadyForSkillData(r));
  }

  function pendingResearchNameRows() {
    if (!battleSessionInfo?.completeness?.canResearch) return [];
    return battleParsedRows.filter(r=>r.researchNamePending && (r.category||'class')==='class' && !r.pendingGlobalCandidate);
  }

  function battleRowFlatCapEvidence(row) {
    if(!row) return null;
    const min=Number(row.min),avg=Number(row.avg),max=Number(row.max),hits=Number(row.hits);
    if(!(Number.isFinite(min)&&Number.isFinite(avg)&&Number.isFinite(max)&&max>0)) return null;
    if(Number.isFinite(hits) && hits<30) return null;
    const near=(a,b,t=0.004)=>Number.isFinite(a)&&Number.isFinite(b)&&relativeDiff(a,b)<=t;
    if(!near(min,max,0.004)||!near(avg,max,0.004)) return null;
    return {ready:true,kind:'SKILL_FLAT_CAP',observedCap:max,hits:Number.isFinite(hits)?hits:null};
  }

  function battleTargetConsistencyFromRow(row,sessionCap=null,traceDetail={}) {
    const evidence=battleRowFlatCapEvidence(row);
    const c2=window.GMSMDefenseContextV02;
    if(!evidence?.ready || !c2?.compareObservedTarget || !row) return null;
    const fx=battleSkillEffectSnapshot(row,traceDetail);
    if(!fx?.record?.capAutoApply || fx.currentLevelReady===false) return null;
    const ds=fx.defense;
    if(!Number.isFinite(Number(ds?.totalIEDPct)) || !Number.isFinite(Number(ds?.maxDamage)) || !Number.isFinite(Number(ds?.targetDefensePct))) return null;
    const result=c2.compareObservedTarget({observedCap:Number(evidence.observedCap),maxDamage:Number(ds.maxDamage),totalIEDPct:Number(ds.totalIEDPct),selectedDefensePct:Number(ds.targetDefensePct),evidenceCount:Math.max(3,Number(evidence.hits)||3)});
    return {...result,sourceSkill:battleRowDisplayName(row),effectIEDPct:fx.iedPct,evidenceKind:evidence.kind,evidenceHits:evidence.hits};
  }

  function battleBestTargetConsistency(capValue) {
    let bestMismatch=null,bestConsistent=null,bestReview=null;
    for(const row of (battleParsedRows||[])){
      const result=battleTargetConsistencyFromRow(row,null);
      if(!result) continue;
      if(result.code==='MISMATCH') {
        if(!bestMismatch || Number(result.evidenceHits||0)>Number(bestMismatch.evidenceHits||0)) bestMismatch=result;
      } else if(result.code==='CONSISTENT') {
        if(!bestConsistent || Number(result.evidenceHits||0)>Number(bestConsistent.evidenceHits||0)) bestConsistent=result;
      } else if(!bestReview) bestReview=result;
    }
    return bestMismatch||bestConsistent||bestReview;
  }

  function battleCapDiagnostic(capValue) {
    const cap=Number(capValue),ctx=formalBattleCalculationContext(),maxDamage=Number(ctx.values?.maxDamage),defPct=Number(ctx.targetDefensePct);
    if (!(Number.isFinite(cap)&&cap>0&&Number.isFinite(maxDamage)&&maxDamage>0&&Number.isFinite(defPct)&&defPct>0)) return null;
    const ratio=cap/maxDamage, def=defPct/100;
    const inferred=1-(1-ratio)/def;
    const ds=engine().defenseSnapshot(ctx),calcIED=Number.isFinite(ds.totalIEDPct)?Number(ds.totalIEDPct):null,calcCap=Number.isFinite(ds.effectiveCap)?Number(ds.effectiveCap):null;
    const inferredPct=(Number.isFinite(inferred)&&inferred>=0&&inferred<=1)?inferred*100:null;
    let missingSourcePct=null;
    if (Number.isFinite(calcIED) && Number.isFinite(inferredPct) && inferredPct>calcIED+0.01 && calcIED<100) {
      missingSourcePct=(1-(1-inferred)/(1-calcIED/100))*100;
      if (!(Number.isFinite(missingSourcePct)&&missingSourcePct>=0&&missingSourcePct<=100)) missingSourcePct=null;
    }
    const targetConsistency=battleBestTargetConsistency(cap);
    return {cap,maxDamage,defPct,inferredTotalIEDPct:inferredPct,calculatedTotalIEDPct:calcIED,
      calculatedCap:calcCap,missingIndependentIEDPct:missingSourcePct,targetConsistency};
  }

  function hexaObservedCapState(family) {
    const rows=(family?.battleRows||[]).map(x=>x.source||x).filter(Boolean);
    if (!rows.length) return {code:'UNKNOWN',label:'沒有 Battle 每擊數值'};
    const row=rows[0],min=Number(row.min??row.battleMin),max=Number(row.max??row.battleMax),avg=Number(row.avg??row.battleAvg),hits=Number(row.hits??row.battleHits);
    const common=Number(battleSessionInfo?.capSignal?.primary?.value);
    const rel=(a,b)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.max(Math.abs(a),Math.abs(b),1)>0?Math.abs(a-b)/Math.max(Math.abs(a),Math.abs(b),1):Infinity;
    const internallyFlat=Number.isFinite(min)&&Number.isFinite(max)&&Number.isFinite(avg)&&rel(min,max)<=0.0025&&rel(avg,max)<=0.0025&&(Number.isFinite(hits)?hits>=5:true);
    if (internallyFlat) return {code:'FULL_CAP',label:'FULL CAP',observedCap:max,commonCap:Number.isFinite(common)?common:null};
    if (Number.isFinite(common)&&Number.isFinite(max)&&rel(max,common)<=0.0025) return {code:'PARTIAL_CAP',label:'PARTIAL CAP',observedCap:common,commonCap:common};
    return {code:'UNCAPPED_OR_UNKNOWN',label:'未觀測到共同卡頂',observedCap:null,commonCap:Number.isFinite(common)?common:null};
  }

  function hexaCapAdjustedFamily(family,core) {
    const cap=hexaObservedCapState(family),raw=family?.ready?Number(family.totalDamageGainPct):null;
    const capCanChange=Boolean(core?.originEffects?.capCanChange);
    if (cap.code==='FULL_CAP' && !capCanChange) return {cap,mode:'EXACT_ZERO',gain:0,label:'本場已完全卡頂；此級不提高傷害上限'};
    if (cap.code==='PARTIAL_CAP' && family?.ready) return {cap,mode:'UPPER_BOUND',gain:raw,label:'部分卡頂；Raw ROI 僅為未卡頂上限'};
    if (cap.code==='FULL_CAP' && capCanChange) return {cap,mode:'CAP_MILESTONE',gain:null,label:'下一級會改變 Origin IED／有效上限，需重新估算卡頂後收益'};
    if (family?.ready) return {cap,mode:'RAW_UPPER_BOUND',gain:raw,label:'未觀測到卡頂不等於已證明未卡頂；Raw ROI 僅作未截頂上限'};
    return {cap,mode:'BLOCKED',gain:null,label:hexaBlockerText(family?.blocker)};
  }

  function hexaActiveTimeWithinBattle(buffDurationSec,cooldownSec,battleSec) {
    const duration=Math.max(0,Number(buffDurationSec)||0),cd=Math.max(0.001,Number(cooldownSec)||0),windowSec=Math.max(0,Number(battleSec)||0);
    if(!(duration>0&&windowSec>0)) return 0;
    let active=0;
    for(let start=0;start<windowSec;start+=cd) active+=Math.max(0,Math.min(duration,windowSec-start));
    return Math.min(windowSec,active);
  }

  function hexaSaviorTimeEstimate(core,formalRows,targetLevel=null) {
    const model=core?.specialModel;
    if(!model || model.modelKind!=='TIME_BUFF_ESTIMATE') return null;
    const comp=(core.components||[]).find(c=>c.componentKind==='BuffDuration');
    const vals=Array.isArray(comp?.values)?comp.values:[];
    const from=Number(core?.currentLevel);
    if(!Number.isInteger(from)||from<1||from>30) return {ready:false,blocker:'CURRENT_LEVEL_UNKNOWN'};
    const to=Math.max(from,Math.min(30,Number(targetLevel)||Number(core.nextLevel)||from));
    const currentExtra=Number(vals[from-1]),targetExtra=Number(vals[to-1]);
    if(!Number.isFinite(currentExtra)||!Number.isFinite(targetExtra)) return {ready:false,blocker:'MISSING_BUFF_DURATION'};
    const battleSec=(battleSessionInfo?.battleTimeSec!==null&&battleSessionInfo?.battleTimeSec!==''&&Number.isFinite(Number(battleSessionInfo?.battleTimeSec))&&Number(battleSessionInfo?.battleTimeSec)>0)?Number(battleSessionInfo.battleTimeSec):null;
    const base=Number(model.baseBuffDurationSec)||0,cd=Number(model.cooldownSec)||120;
    const currentDuration=base+currentExtra,targetDuration=base+targetExtra;
    const currentActive=hexaActiveTimeWithinBattle(currentDuration,cd,battleSec);
    const targetActive=hexaActiveTimeWithinBattle(targetDuration,cd,battleSec);
    const deltaActive=Math.max(0,targetActive-currentActive);
    if(!(battleSec>0)) return {ready:false,blocker:'MISSING_BATTLE_TIME'};
    const panelFinal=Number(currentValues()?.finalDamagePct);
    const buffFinal=Number(model.buffFinalDamagePct)||0;
    const finalScale=Number.isFinite(panelFinal)?(1+(panelFinal+buffFinal)/100)/(1+panelFinal/100):(1+buffFinal/100);
    const extraMap=new Map((model.extraHits||[]).filter(x=>Number.isFinite(Number(x.baseHitsPerExecution))&&Number(x.baseHitsPerExecution)>0).map(x=>[hexaEngine().normalizeName(x.battleCanonicalName),x]));
    let low=0,high=0,knownShare=0,partialShare=0,fullShare=0;
    const details=[];
    for(const r of (formalRows||[])) {
      const share=Number(r.damageShare);
      if(!(Number.isFinite(share)&&share>0)) continue;
      const cap=hexaObservedCapState({battleRows:[{source:r.source||r}]});
      const hitRule=extraMap.get(hexaEngine().normalizeName(r.battleCanonicalName));
      const hitScale=hitRule?(Number(hitRule.baseHitsPerExecution)+Number(hitRule.extraHitsDuringBuff))/Number(hitRule.baseHitsPerExecution):1;
      let lowScale,highScale,mode;
      if(cap.code==='FULL_CAP') { lowScale=highScale=hitScale; mode=hitScale>1?'FULL_CAP_EXTRA_HITS':'FULL_CAP_ZERO_FINAL'; fullShare+=share; }
      else if(cap.code==='PARTIAL_CAP') { lowScale=hitScale; highScale=hitScale*finalScale; mode='PARTIAL_RANGE'; partialShare+=share; }
      else { lowScale=highScale=hitScale*finalScale; mode='TIME_RATIO_ESTIMATE'; }
      const gainFor=(scale)=>{
        if(!(scale>0)||!(deltaActive>0)) return 0;
        const denom=battleSec+currentActive*(scale-1);
        return denom>0?share*(deltaActive*(scale-1)/denom):0;
      };
      const a=gainFor(lowScale),b=gainFor(highScale);
      low+=Math.min(a,b); high+=Math.max(a,b); knownShare+=share;
      if(hitRule || cap.code==='FULL_CAP' || cap.code==='PARTIAL_CAP') details.push({battleCanonicalName:r.battleCanonicalName,damageShare:share,capCode:cap.code,mode,hitScale,lowGainPct:Math.min(a,b),highGainPct:Math.max(a,b)});
    }
    const butterfly=(model.extraHits||[]).find(x=>/蝴蝶/.test(String(x.battleCanonicalName||'')));
    const omittedButterfly=Boolean(butterfly && !(formalRows||[]).some(r=>hexaEngine().normalizeName(r.battleCanonicalName)===hexaEngine().normalizeName(butterfly.battleCanonicalName)));
    return {ready:true,model,currentLevel:from,targetLevel:to,battleSec,currentExtraSec:currentExtra,targetExtraSec:targetExtra,baseBuffDurationSec:base,currentBuffDurationSec:currentDuration,targetBuffDurationSec:targetDuration,currentActiveSec:currentActive,targetActiveSec:targetActive,deltaActiveSec:deltaActive,buffFinalDamagePct:buffFinal,finalScale,lowGainPct:low,highGainPct:high,knownSharePct:knownShare,partialSharePct:partialShare,fullSharePct:fullShare,details,omittedButterfly,estimateKind:Math.abs(high-low)<1e-12?'POINT_ESTIMATE':'RANGE_ESTIMATE'};
  }

  function hexaOriginFutureCap(originEffects) {
    if(!originEffects?.after) return null;
    const vals=hexaSimulationContext().values,maxDamage=Number(vals.maxDamage),panelIED=Number(vals.iedPct),defPct=targetDefensePctValue(),extraIED=Number(originEffects.after.iedPct);
    if(!(Number.isFinite(maxDamage)&&maxDamage>0&&Number.isFinite(panelIED)&&Number.isFinite(defPct))) return null;
    const totalIED=engine().combineIEDPct([panelIED,extraIED]);
    const factor=engine().defenseFactor(defPct,totalIED);
    return {totalIEDPct:totalIED,factor,effectiveCap:maxDamage*factor};
  }

  function renderBattleSessionSummary() {
    renderQuickStart();
    if (!els.battleSessionSummary) return;
    if (!battleSessionInfo || !battleParsedRows.length) {
      els.battleSessionSummary.className='battle-session-summary neutral';
      els.battleSessionSummary.textContent='等待戰鬥資料。';
      return;
    }
    const info=battleSessionInfo;
    const total=Number.isFinite(info.totalDamage)?formatBattleDamage(info.totalDamage):'未知';
    const coverage=Number.isFinite(info.parsedCoveragePct)?info.parsedCoveragePct.toFixed(2):'—';
    const pri=requiredSiaResearchRows();
    const comp=info.completeness||battleSessionCompleteness(info);
    // Manual sessions have no OCR screenshot compatibility record.
    const compatibility=info.compatibility||{ok:false,warnings:['尚未取得截圖相容性檢查結果。']};
    const state=(!compatibility.ok || comp.level!=='ok')?'warn':'ok';
    els.battleSessionSummary.className=`battle-session-summary ${comp.level==='danger'?'warn':state}`;
    const resolverStats=battleResolverSummary();
    const pendingNames=pendingResearchNameRows();
    const dictScope=battleDictionaryScope({caller:'renderBattleSessionSummary',reason:'summary scope label and resolver counts',phase:'other post-Battle render'});
    const scopeLabel=dictScope.skills.length?dictScope.label:'自動判斷：尚未確定職業';
    const researchCompact=comp.canResearch
      ? `名稱 ${resolverStats.confirmed.length}/${resolverStats.classRows.length} 已確認 · ${pri.length} 個技能列入 90% SkillData 目標${pendingNames.length?` · ${pendingNames.length} 個名稱待確認`:''}`
      : 'SkillData 清單暫停：請先補齊 Battle Session。';
    const freshCap=refreshBattleSessionCapSignal();
    const capDiag=freshCap?.primary?battleCapDiagnostic(freshCap.primary.value):null;
    const targetMismatch=capDiag?.targetConsistency?.code==='MISMATCH';
    const capMismatch=targetMismatch || Boolean(capDiag&&Number.isFinite(capDiag.calculatedCap)&&Math.abs(capDiag.calculatedCap-capDiag.cap)/Math.max(capDiag.cap,1)>0.005);
    const capDiagText=capDiag&&Number.isFinite(capDiag.inferredTotalIEDPct)?` · 在目前 BOSS 防禦假設下反推等效 Total IED 約 ${capDiag.inferredTotalIEDPct.toFixed(3)}%${capDiag.missingIndependentIEDPct!==null?`（相對目前輸入來源，尚差約 ${capDiag.missingIndependentIEDPct.toFixed(2)}% 的獨立 IED 等效來源）`:''}`:'';
    const targetDiagText=capDiag?.targetConsistency?.ready?` · 以 ${escapeHtml(capDiag.targetConsistency.sourceSkill||'已確認技能')} 自身的穩定觀測上限與同技能 IED／HEXA 效果反推 BOSS 防禦約 ${capDiag.targetConsistency.inferredTargetDefensePct.toFixed(2)}%${targetMismatch?`（目前選擇 ${capDiag.targetConsistency.selectedDefensePct.toFixed(0)}%，條件不一致）`:'（與目前選擇一致）'}`:'';
    const capLine=freshCap?.primary ? `<em class="battle-cap-signal ${capMismatch?'mismatch':''}">本場共同 Max 群：${escapeHtml(formatBattleDamage(freshCap.primary.value))} · ${freshCap.primary.count} 個傷害來源${capDiagText}${targetDiagText}${!targetDiagText&&capMismatch&&capDiag?.calculatedCap?` · 目前公式 cap ${escapeHtml(formatBattleDamage(capDiag.calculatedCap))}，兩者不一致`:''}。</em>` : '';
    const warningLines=(Array.isArray(compatibility.warnings)?compatibility.warnings:[]).map(w=>`<em>${escapeHtml(w)}</em>`).join('');
    const resolverDetail=comp.canResearch
      ? `職業技能已確認 ${resolverStats.confirmed.length}/${resolverStats.classRows.length}${resolverStats.unresolved.length?`；待確認 ${resolverStats.unresolved.length} 個（${resolverStats.unresolvedShare.toFixed(2)}% 傷害）`:''}。目前可先補 ${pri.length} 個已確認名稱的高占比 SkillData。`
      : '完整性未過門檻，暫不產生 SkillData 待補清單。';
    els.battleSessionSummary.innerHTML=`
      <div class="battle-summary-primary"><strong>${battleImages.length} 張截圖 · ${battleParsedRows.length} 個傷害來源</strong><span>解析覆蓋 ${coverage}% · ${escapeHtml(comp.label)}</span></div>
      <div class="battle-summary-secondary"><span>${escapeHtml(scopeLabel)}</span><span>${escapeHtml(researchCompact)}</span></div>
      <details class="battle-session-details"><summary>解析詳細資訊</summary><div class="battle-session-detail-body">
        <span>去重 ${Number.isFinite(info.duplicatesRemoved)?info.duplicatesRemoved:'—'} 列 · 戰鬥總傷害 ${escapeHtml(total)}</span>
        <span>${escapeHtml(comp.reason)}</span>
        ${warningLines}${capLine}
        <span>Dictionary：${escapeHtml(scopeLabel)} · 已自動執行 Resolver</span>
        <span>${escapeHtml(resolverDetail)}</span>
      </div></details>`;
  }

  function renderBattleResearchSummary() {
    if (!els.battleResearchSummary || !els.battleCopyNeedsBtn) return;
    if (!battleParsedRows.length) {
      els.battleResearchSummary.classList.add('hidden');
      els.battleCopyNeedsBtn.disabled=true;
      return;
    }
    const comp=battleSessionInfo?.completeness||battleSessionCompleteness(battleSessionInfo);
    if (!comp.canResearch) {
      els.battleResearchSummary.innerHTML=`<details class="battle-research-details"><summary><span><strong>技能資料補完</strong><small>目前暫停</small></span><b>Session 未完整</b></summary><div class="battle-research-detail-body"><p class="muted compact">${escapeHtml(comp.reason)}</p><p class="muted compact">先把 Battle Session 掃描完整，避免因 OCR 漏掉高占比技能而整理錯資料。</p></div></details>`;
      els.battleResearchSummary.classList.remove('hidden');
      els.battleCopyNeedsBtn.disabled=true;
      return;
    }
    const needed=requiredSiaResearchRows();
    const pendingNames=pendingResearchNameRows();
    const knownGlobal=battleParsedRows.filter(r=>['common','added'].includes(r.category));
    const pendingGlobal=battleParsedRows.filter(r=>r.pendingGlobalCandidate && (r.category||'class')==='class');
    const targetRows=battleParsedRows.filter(r=>r.researchTarget && (r.category||'class')==='class' && !r.pendingGlobalCandidate);
    const targetCoverage=targetRows.reduce((sum,r)=>sum+Number(r.sessionSharePct||0),0);
    const readyCoverage=needed.reduce((sum,r)=>sum+Number(r.sessionSharePct||0),0);
    const pendingCoverage=pendingNames.reduce((sum,r)=>sum+Number(r.sessionSharePct||0),0);
    const descriptors=new Map(needed.map(row=>[row,battleResearchDescriptor(row)]));
    const items=needed.map(row=>{ const d=descriptors.get(row)||{known:[],missing:[],notes:[]}; const known=d.known.length?`<div class="battle-research-known"><b>已知</b><span>${d.known.map(escapeHtml).join(' · ')}</span></div>`:''; const missing=d.missing.length?`<div class="battle-research-missing"><b>仍缺</b><span>${d.missing.map(escapeHtml).join(' · ')}</span></div>`:`<div class="battle-research-complete"><b>目前無需重複補技能倍率／IED／Final</b></div>`; const notes=d.notes.length?`<div class="battle-research-note">${d.notes.map(escapeHtml).join(' · ')}</div>`:''; return `<li><div class="battle-research-item-head"><b>#${row.sessionRank} ${escapeHtml(battleRowDisplayName(row,row.sessionRank-1))}</b><span>${row.sessionSharePct.toFixed(2)}% · 目標累積 ${Math.min(100,row.classCoverageAfterPct||0).toFixed(2)}%</span></div>${known}${missing}${notes}</li>`; }).join('');
    const unresolvedLine=pendingNames.length?`<div class="battle-unresolved-summary"><strong>先確認 ${pendingNames.length} 個高占比技能名稱</strong><span>合計 ${pendingCoverage.toFixed(2)}% 戰鬥傷害；未確認前不會進入正式 SkillData 清單。</span><ul>${pendingNames.map(r=>`<li>#${r.sessionRank} ${escapeHtml(battleRowDisplayName(r,r.sessionRank-1))} · ${Number(r.sessionSharePct||0).toFixed(2)}%</li>`).join('')}</ul></div>`:'';
    const globalLine=knownGlobal.length?`<p class="battle-global-note">已分類 ${knownGlobal.length} 個共通或追加來源：${knownGlobal.map(r=>escapeHtml(battleRowDisplayName(r,r.sessionRank-1))).join('、')}。這些不列入職業專屬 SkillData 清單。</p>`:'';
    const pendingLine=pendingGlobal.length?`<p class="battle-global-note pending">另有 ${pendingGlobal.length} 個「待確認共通來源」暫時排除：${pendingGlobal.map(r=>escapeHtml(r.nameSuggestion?.name||battleRowDisplayName(r,r.sessionRank-1))).join('、')}。</p>`:'';
    els.battleResearchSummary.innerHTML=`<details class="battle-research-details"><summary><span><strong>技能資料完整度</strong><small>${needed.length} 個主要技能 · 目標範圍 ${targetCoverage.toFixed(2)}%</small></span><b>Battle 目標覆蓋 ${readyCoverage.toFixed(2)}% / ${SIA_RESEARCH_COVERAGE_TARGET}%</b></summary><div class="battle-research-detail-body">${globalLine}${pendingLine}${unresolvedLine}<ol>${items}</ol></div></details>`;
    els.battleResearchSummary.classList.remove('hidden');
    els.battleCopyNeedsBtn.disabled=!needed.length;
  }

  function battleNeedsText() {
    const comp=battleSessionInfo?.completeness||battleSessionCompleteness(battleSessionInfo);
    if (!comp.canResearch) return `Battle Session 尚未完整\n${comp.reason}`;
    const needed=requiredSiaResearchRows();
    const lines=['Battle Session｜技能資料完整度 / 真正待補項目',`截圖：${battleImages.length} 張｜不重複傷害來源：${battleParsedRows.length}｜Battle 目標覆蓋：${SIA_RESEARCH_COVERAGE_TARGET}%`,''];
    needed.forEach(row=>{
      const d=battleResearchDescriptor(row);
      lines.push(`#${row.sessionRank} ${battleRowDisplayName(row,row.sessionRank-1)}｜占比 ${row.sessionSharePct.toFixed(2)}%｜目標範圍累積 ${Math.min(100,row.classCoverageAfterPct||0).toFixed(2)}%`);
      if(d.known.length) lines.push(`  - 已知：${d.known.join('；')}`);
      if(d.missing.length) lines.push(`  - 仍缺：${d.missing.join('；')}`);
      else lines.push('  - 仍缺：目前沒有需要重複補的 SkillDamage／IED／Final 欄位');
      for(const n of d.notes) lines.push(`  - 備註：${n}`);
    });
    const pending=pendingResearchNameRows();
    if (pending.length) {
      lines.push('','待確認名稱（確認前不列入 SkillData）：');
      pending.forEach(row=>lines.push(`  - #${row.sessionRank} ${battleRowDisplayName(row,row.sessionRank-1)}｜占比 ${row.sessionSharePct.toFixed(2)}%`));
    }
    return lines.join('\n');
  }

  function renderBattleNameDiagnostics() {
    if (!els.battleNameDebugPanel || !els.battleNameDebugGrid) return;
    const entries=[];
    battleImages.forEach((item,imageIndex)=>{
      (item.rows||[]).forEach((row,rowIndex)=>{
        const diags=row?.paddleOCRDiagnostics||[];
        if (!diags.length) return;
        entries.push({item,imageIndex,row,rowIndex,diags});
      });
    });
    if (!entries.length) {
      els.battleNameDebugGrid.innerHTML='';
      els.battleNameDebugPanel.classList.add('hidden');
      return;
    }
    els.battleNameDebugGrid.innerHTML=entries.map((e,entryIndex)=>{
      const title=`圖片 ${e.imageIndex+1} · 第 ${e.rowIndex+1} 列 · ${battleRowDisplayName(e.row,e.rowIndex)}`;
      const crops=e.diags.map((d,di)=>`<div class="battle-name-debug-crop"><canvas data-bdiag-entry="${entryIndex}" data-bdiag-crop="${di}"></canvas><b>${escapeHtml(d.key||'crop')}${d.rescue?' · rescue':''}</b><span>${d.candidate?`${escapeHtml(d.candidate.name)} · ${Math.round(Number(d.candidate.confidence||0))}%`:'未取得文字'}</span></div>`).join('');
      return `<article class="battle-name-debug-card"><div class="battle-name-debug-title"><strong>${escapeHtml(title)}</strong><span>${e.row.paddleAdaptiveUsed?'Adaptive ROI 已啟用':'主裁切'}</span></div><div class="battle-name-debug-crops">${crops}</div></article>`;
    }).join('');
    els.battleNameDebugPanel.classList.remove('hidden');
    els.battleNameDebugGrid.querySelectorAll('canvas[data-bdiag-entry]').forEach(canvas=>{
      const e=entries[Number(canvas.dataset.bdiagEntry)],d=e?.diags?.[Number(canvas.dataset.bdiagCrop)];
      if (!e?.item?.img || !d?.rect) return;
      const preview=makeBattleNameOCRCanvas(d.rect,d.variant||'gray',e.item.img);
      if (!preview) return;
      const maxW=300,scale=Math.min(1,maxW/preview.width);
      canvas.width=Math.max(1,Math.round(preview.width*scale));
      canvas.height=Math.max(1,Math.round(preview.height*scale));
      const ctx=canvas.getContext('2d'); ctx.imageSmoothingEnabled=true; ctx.drawImage(preview,0,0,canvas.width,canvas.height);
    });
  }

  function drawBattlePreview() {
    if (!battleImage || !els.battleCanvas) return;
    const maxW=1200;
    const scale=Math.min(1,maxW/battleImage.naturalWidth);
    const c=els.battleCanvas;
    c.width=Math.max(1,Math.round(battleImage.naturalWidth*scale));
    c.height=Math.max(1,Math.round(battleImage.naturalHeight*scale));
    c.getContext('2d').drawImage(battleImage,0,0,c.width,c.height);
  }

  function battlePanelNormalizationInfo(img,panel) {
    if (!img) return null;
    const referenceWidth=1600;
    const pw=panel?.w || img.naturalWidth;
    return {
      sourceWidth:img.naturalWidth, sourceHeight:img.naturalHeight,
      panelWidth:pw, referenceWidth, scale:referenceWidth/Math.max(1,pw),
      mode:panel?'panel-anchor':'full-image-fallback'
    };
  }

  function makeBattleOCRCanvas(panel=null) {
    if (!battleImage) return null;
    // v0.12.3：metadata OCR 也先以「該張圖自己的戰鬥分析面板」裁切。
    // 影片截圖常帶黑邊、播放器 UI 或不同畫布尺寸；先裁面板再標準化，避免同一場不同截圖互相影響。
    const src=panel ? {
      x:Math.max(0,panel.x),
      y:Math.max(0,panel.y),
      w:Math.min(panel.w,battleImage.naturalWidth-panel.x),
      h:Math.min(battleImage.naturalHeight-panel.y,Math.max(panel.w*0.62,(panel.headerBottom-panel.y)+panel.w*0.48))
    } : {x:0,y:0,w:battleImage.naturalWidth,h:battleImage.naturalHeight};
    const targetW=panel ? 1800 : Math.max(1500,Math.min(2400,battleImage.naturalWidth < 1200 ? battleImage.naturalWidth*2.2 : battleImage.naturalWidth*1.35));
    const scale=targetW/Math.max(1,src.w);
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(src.w*scale));
    c.height=Math.max(1,Math.round(src.h*scale));
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(battleImage,src.x,src.y,src.w,src.h,0,0,c.width,c.height);
    const im=ctx.getImageData(0,0,c.width,c.height), d=im.data;
    for (let i=0;i<d.length;i+=4) {
      const y=Math.round(d[i]*0.299+d[i+1]*0.587+d[i+2]*0.114);
      const v=Math.max(0,Math.min(255,(y-128)*1.30+142));
      d[i]=d[i+1]=d[i+2]=v;
    }
    ctx.putImageData(im,0,0);
    c.__battleSourceRect=src;
    c.__battleScale=scale;
    return c;
  }


  // v0.12.2：戰鬥分析改為「結構化表格 OCR」。
  // 重要原則：這裡完全不含施亞或任何職業的技能名稱字典，也不利用已知正式名稱修正 OCR。
  // 先用 UI 本身的幾何／色彩結構找出視窗與每一列技能，再逐列 OCR；未來換職業仍使用同一套流程。
  function detectBattlePanel(img) {
    if (!img) return null;
    const maxW=1200, scale=Math.min(1,maxW/img.naturalWidth);
    const w=Math.max(1,Math.round(img.naturalWidth*scale));
    const h=Math.max(1,Math.round(img.naturalHeight*scale));
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(img,0,0,w,h);
    const d=ctx.getImageData(0,0,w,h).data;
    const mask=new Uint8Array(w*h), rowCounts=new Uint32Array(h);
    for (let y=0;y<h;y++) {
      let count=0;
      for (let x=0;x<w;x++) {
        const i=(y*w+x)*4;
        const on=isHeaderPixel(d[i],d[i+1],d[i+2]);
        if (on) { mask[y*w+x]=1; count++; }
      }
      rowCounts[y]=count;
    }
    const minRowCount=Math.max(65,Math.round(w*0.09));
    const groups=[]; let gs=-1;
    for (let y=0;y<=h;y++) {
      const on=y<h && rowCounts[y]>=minRowCount;
      if (on && gs<0) gs=y;
      if ((!on || y===h) && gs>=0) { groups.push([gs,y-1]); gs=-1; }
    }
    let best=null;
    for (const [y0,y1] of groups) {
      const gh=y1-y0+1;
      if (gh<Math.max(5,Math.round(h*0.008))) continue;
      const cols=new Uint32Array(w);
      for (let y=y0;y<=y1;y++) for (let x=0;x<w;x++) if (mask[y*w+x]) cols[x]++;
      const threshold=Math.max(2,gh*0.42);
      let first=-1,last=-1,active=0;
      for (let x=0;x<w;x++) if (cols[x]>=threshold) { if (first<0) first=x; last=x; active++; }
      if (first<0) continue;
      const span=last-first+1, occupancy=active/Math.max(1,span);
      // 容忍影片播放器控制條等覆蓋在標題列中間：看整體 span + occupancy，不要求單一連續色帶。
      if (span<Math.max(250,Math.round(w*0.28)) || occupancy<0.43 || span/Math.max(1,gh)<7) continue;
      const score=span*gh*(occupancy+0.20);
      if (!best || score>best.score) best={x0:first,y0,y1,width:span,height:gh,occupancy,score};
    }
    if (!best) return null;
    const inv=1/scale;
    const x=Math.max(0,Math.round(best.x0*inv));
    const y=Math.max(0,Math.round(best.y0*inv));
    const pw=Math.min(img.naturalWidth-x,Math.round(best.width*inv));
    const headerBottom=Math.min(img.naturalHeight-1,Math.round((best.y1+1)*inv));
    return {x,y,w:pw,headerBottom,headerH:headerBottom-y,confidence:Math.round(Math.max(60,Math.min(99,60+best.occupancy*35))),method:'battle-header-structure'};
  }

  function detectBattleMode(img,panel) {
    if (!img || !panel) return '';
    const c=document.createElement('canvas'); c.width=img.naturalWidth; c.height=img.naturalHeight;
    const ctx=c.getContext('2d',{willReadFrequently:true}); ctx.drawImage(img,0,0);
    const d=ctx.getImageData(0,0,c.width,c.height).data;
    const W=panel.w;
    const points=[
      {mode:'BOSS',cx:panel.x+W*0.030,cy:panel.headerBottom+W*0.045},
      {mode:'ALL', cx:panel.x+W*0.092,cy:panel.headerBottom+W*0.045}
    ];
    const scores=points.map(p=>{
      let n=0,total=0; const rr=Math.max(9,Math.round(W*0.015));
      const x0=Math.max(0,Math.floor(p.cx-rr)),x1=Math.min(c.width-1,Math.ceil(p.cx+rr));
      const y0=Math.max(0,Math.floor(p.cy-rr)),y1=Math.min(c.height-1,Math.ceil(p.cy+rr));
      for (let y=y0;y<=y1;y++) for (let x=x0;x<=x1;x++) {
        if ((x-p.cx)*(x-p.cx)+(y-p.cy)*(y-p.cy)>rr*rr) continue;
        const i=(y*c.width+x)*4, r=d[i],g=d[i+1],b=d[i+2]; total++;
        if (b>100 && b-r>25 && b-g>8) n++;
      }
      return {mode:p.mode,score:n/Math.max(1,total)};
    }).sort((a,b)=>b.score-a.score);
    if (scores[0].score>=0.035 && scores[0].score>=scores[1].score*1.8+0.005) return scores[0].mode;
    return '';
  }

  function detectBattleRowBands(img,panel) {
    if (!img || !panel) return [];
    // v0.12.3：只對該張圖已定位出的 panel 做固定寬度標準化。
    // 不再以整張 screenshot 寬度決定縮放，因此手機全螢幕、影片截圖、黑邊／裁切後尺寸不同都走同一座標系。
    const targetW=1200;
    const srcX=Math.max(0,panel.x), srcY=Math.max(0,panel.headerBottom);
    const srcW=Math.min(panel.w,img.naturalWidth-srcX);
    const srcH=Math.min(img.naturalHeight-srcY,panel.w*0.58);
    if (srcW<=0 || srcH<=0) return [];
    const scale=targetW/srcW;
    const w=targetW, h=Math.max(1,Math.round(srcH*scale));
    const c=document.createElement('canvas'); c.width=w; c.height=h;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(img,srcX,srcY,srcW,srcH,0,0,w,h);
    const d=ctx.getImageData(0,0,w,h).data;
    const x1=Math.max(0,Math.round(w*0.020)), x2=Math.min(w,Math.round(w*0.130));
    const y1=Math.max(0,Math.round(w*0.070)), y2=Math.min(h,Math.round(w*0.520));
    const counts=new Uint16Array(Math.max(0,y2-y1));
    for (let y=y1;y<y2;y++) {
      let n=0;
      for (let x=x1;x<x2;x++) {
        const i=(y*w+x)*4, r=d[i],g=d[i+1],b=d[i+2];
        const mx=Math.max(r,g,b),mn=Math.min(r,g,b);
        if (mx-mn>42 && mx>70) n++;
      }
      counts[y-y1]=n;
    }
    const threshold=Math.max(6,Math.round((x2-x1)*0.08));
    const active=Array.from(counts,v=>v>=threshold);
    for (let i=0;i<active.length;) {
      if (active[i]) { i++; continue; }
      let j=i; while (j<active.length && !active[j]) j++;
      if (i>0 && j<active.length && j-i<=5) for (let k=i;k<j;k++) active[k]=true;
      i=j;
    }
    const bands=[]; let start=-1;
    for (let i=0;i<=active.length;i++) {
      const on=i<active.length && active[i];
      if (on && start<0) start=i;
      if ((!on || i===active.length) && start>=0) {
        const len=i-start;
        if (len>=Math.max(18,Math.round(w*0.020))) {
          const top=srcY+(start+y1)/scale, bottom=srcY+(i-1+y1)/scale;
          bands.push({top,bottom,center:(top+bottom)/2,height:bottom-top+1,normalized:true});
        }
        start=-1;
      }
    }
    const dedup=[];
    for (const b of bands) {
      const old=dedup[dedup.length-1];
      if (old && Math.abs(b.center-old.center)<panel.w*0.025) {
        if (b.height>old.height) dedup[dedup.length-1]=b;
      } else dedup.push(b);
    }

    // v0.14.1：有些技能圖示接近紅黑／灰階，單靠「高彩度圖示像素」可能漏掉整列。
    // 戰鬥分析各 Row 的垂直間距高度規律，因此只在「兩個已偵測列之間恰好缺一列」時補一個幾何候選。
    // 這不使用任何技能名稱，也不憑空補頭尾列；後續仍必須通過數值 OCR 與 Avg×Hits 一致性才會成為有效 Row。
    if (dedup.length>=3) {
      const gaps=[];
      for (let i=1;i<dedup.length;i++) {
        const g=dedup[i].center-dedup[i-1].center;
        if (g>panel.w*0.045 && g<panel.w*0.095) gaps.push(g);
      }
      if (gaps.length) {
        const sorted=[...gaps].sort((a,b)=>a-b);
        const step=sorted[Math.floor(sorted.length/2)];
        const medianH=[...dedup].map(x=>x.height).sort((a,b)=>a-b)[Math.floor(dedup.length/2)]||step*0.6;
        const filled=[];
        for (let i=0;i<dedup.length;i++) {
          if (i>0) {
            const prev=dedup[i-1],cur=dedup[i],gap=cur.center-prev.center;
            const ratio=gap/Math.max(1,step);
            const missing=Math.round(ratio)-1;
            if (missing>=1 && missing<=2 && Math.abs(ratio-(missing+1))<=0.22) {
              for (let m=1;m<=missing;m++) {
                const center=prev.center+gap*m/(missing+1);
                const hGuess=Math.max(panel.w*0.030,Math.min(panel.w*0.060,medianH));
                filled.push({top:center-hGuess/2,bottom:center+hGuess/2,center,height:hGuess,normalized:true,inferredGap:true});
              }
            }
          }
          filled.push(dedup[i]);
        }
        return filled.slice(0,14);
      }
    }
    return dedup.slice(0,14);
  }

  function battleRowRectFromBand(panel,band) {
    return clipBattleRect({
      x:panel.x+panel.w*0.050,
      y:Math.max(panel.headerBottom,band.top-panel.w*0.015),
      w:panel.w*0.920,
      h:(band.bottom-band.top)+panel.w*0.030
    });
  }

  function battleLabelRectFromBand(panel,band) {
    return clipBattleRect({
      x:panel.x+panel.w*0.075,
      y:Math.max(panel.headerBottom,band.top-panel.w*0.014),
      w:panel.w*0.205,
      h:(band.bottom-band.top)+panel.w*0.031
    });
  }

  // v0.12.7：名稱專用區域只取技能列第一行，避開第二行佔有率、藍色進度條與右側累積傷害。
  function battleNameOnlyRectFromBand(panel,band,sourceImage=battleImage) {
    const W=panel.w;
    return clipBattleRectForImage({
      x:panel.x+W*0.086,
      y:Math.max(panel.headerBottom,band.top-W*0.006),
      w:W*0.190,
      h:Math.max(W*0.027,Math.min(W*0.036,(band.bottom-band.top)*0.58))
    },sourceImage);
  }

  function makeBattleNameOCRCanvas(rect,variant='soft',sourceImage=battleImage) {
    if (!sourceImage || !rect) return null;
    const scale=Math.max(4.2,Math.min(7.0,1080/Math.max(1,rect.w)));
    const pad=Math.round(14*scale/5);
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(rect.w*scale)+pad*2);
    c.height=Math.max(1,Math.round(rect.h*scale)+pad*2);
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,c.width,c.height);
    ctx.imageSmoothingEnabled=true;
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(sourceImage,rect.x,rect.y,rect.w,rect.h,pad,pad,c.width-pad*2,c.height-pad*2);
    const im=ctx.getImageData(0,0,c.width,c.height),d=im.data;
    if (variant==='raw') {
      // PP-OCRv5 以自然影像訓練；Adaptive rescue 會保留一條原色高倍率路徑，避免灰階前處理吃掉短中文字的抗鋸齒資訊。
      return c;
    } else if (variant==='gray') {
      // v0.12.9：保留原始灰階與抗鋸齒。小型中文字最怕過早強拉對比／二值化。
      for (let i=0;i<d.length;i+=4) {
        const g=Math.round(.299*d[i]+.587*d[i+1]+.114*d[i+2]);
        d[i]=d[i+1]=d[i+2]=g;
      }
    } else if (variant==='soft') {
      for (let i=0;i<d.length;i+=4) {
        const g=Math.round(.299*d[i]+.587*d[i+1]+.114*d[i+2]);
        // 遊戲名稱是深灰字、背景接近白色；避免全域 min/max 拉伸把筆畫吃掉。
        const v=Math.max(0,Math.min(255,(g-150)*1.38+150));
        d[i]=d[i+1]=d[i+2]=v;
      }
    } else {
      // 第二候選使用溫和二值化。門檻刻意偏高，以保留細小繁中文字筆畫。
      for (let i=0;i<d.length;i+=4) {
        const g=Math.round(.299*d[i]+.587*d[i+1]+.114*d[i+2]);
        const v=g<205?0:255;
        d[i]=d[i+1]=d[i+2]=v;
      }
    }
    ctx.putImageData(im,0,0);
    return c;
  }

  function parseBattleNameOnlyText(text) {
    const lines=String(text||'').replace(/\r/g,'\n').split(/\n+/).map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
    const candidates=[];
    for (let line of lines) {
      line=line.replace(/\d{1,3}(?:\.\d+)?\s*[%％﹪]/g,' ')
        .replace(/\d[\d,]*(?:\.\d+)?\s*[KMBT]/gi,' ')
        .replace(/^[^\p{L}\p{N}]+/u,'')
        .replace(/[\s·•:：]+$/g,'')
        .replace(/\s+/g,' ').trim();
      if (!line || /^\d+(?:\.\d+)?$/.test(line)) continue;
      if (/戰鬥分析|佔有率|累積傷害|最大傷害|最小傷害|平均傷害|打擊次數|使用次數/.test(line)) continue;
      line=normalizeBattleNameDisplay(line);
      if (line) candidates.push(line);
    }
    candidates.sort((a,b)=>battleNameCandidateScore(b,0)-battleNameCandidateScore(a,0));
    return candidates[0]||'';
  }

  function chooseDedicatedBattleNameCandidate(currentName,candidates=[]) {
    const current=normalizeBattleNameDisplay(currentName);
    const clean=(candidates||[]).map(c=>{
      const name=normalizeBattleNameDisplay(c?.name||'');
      return {...c,name,confidence:Number(c?.confidence||0),quality:battleNameQuality(name),anomaly:battleNameAnomaly(name)};
    }).filter(c=>c.name && c.name!=='未辨識技能名稱')
      .sort((a,b)=>b.confidence-a.confidence || b.quality-a.quality);
    if (!clean.length) return {name:current||'未辨識技能名稱',replaced:false,reason:'no-dedicated-candidate',alternatives:clean};
    const best=clean[0], second=clean[1]||null;
    if (!current || current==='未辨識技能名稱') {
      const ok=!best.anomaly.suspicious && best.confidence>=35;
      return {name:ok?best.name:current||'未辨識技能名稱',replaced:ok,reason:ok?'dedicated-missing-current':'dedicated-too-weak',chosen:best,alternatives:clean};
    }
    if (normalizeBattleNameLoose(current)===normalizeBattleNameLoose(best.name)) {
      return {name:best.name,replaced:best.name!==current,reason:'dedicated-same-text',chosen:best,alternatives:clean};
    }
    const curA=battleNameAnomaly(current);
    const curCjk=(current.match(/[\u3400-\u9fff]/g)||[]).length;
    const curOnlySafe=/^[\u3400-\u9fffA-Za-z0-9\s\-－・·]+$/u.test(current);
    // 兩三個純中文字（例：極點、連結）非常容易被單字 OCR 高信心誤換，保守保留。
    if (!curA.suspicious && curOnlySafe && curCjk>0 && curCjk<=2) {
      return {name:current,replaced:false,reason:'protect-short-clean-current',chosen:best,alternatives:clean};
    }
    const gap=best.confidence-(second?.confidence??0);
    const pairSim=second?battleNameSimilarity(best.name,second.name):0;
    const currentSim=battleNameSimilarity(current,best.name);
    // 強證據 A：最佳候選本身乾淨，且信心明顯領先另一 PSM。
    const decisiveGap=!best.anomaly.suspicious && best.confidence>=42 && gap>=12;
    // 強證據 B：兩個獨立 PSM 對同一名稱高度接近，且都比目前名字更像一條正常名稱。
    const psmAgreement=second && !best.anomaly.suspicious && !second.anomaly.suspicious && best.confidence>=34 && second.confidence>=28 && pairSim>=0.72 && gap>=8;
    // 如果原名本身含明顯亂碼，門檻稍低；純中文字衝突仍需要強證據。
    if ((curA.suspicious && !best.anomaly.suspicious && best.confidence>=30) || decisiveGap || (psmAgreement && currentSim<0.82)) {
      return {name:best.name,replaced:true,reason:curA.suspicious?'dedicated-rescue-garbage':(decisiveGap?'dedicated-confidence-gap':'dedicated-psm-consensus'),chosen:best,alternatives:clean};
    }
    return {name:current,replaced:false,reason:'dedicated-ambiguous-keep-current',chosen:best,alternatives:clean};
  }

  // P-OCR6 — Job-scoped dual-engine name fast path.
  // The final dictionary resolver already treats an exact in-scope name as authoritative.
  // When the structured row OCR and PP-OCRv5 independently resolve to the same exact
  // selected-job/common canonical skill, another 1–2 Tesseract name passes are redundant.
  // This helper is used only to decide whether extra OCR is needed; it never writes a
  // canonical identity and therefore does not bypass the existing Resolver / UNKNOWN policy.
  function battleScopedExactDictionarySkill(name,scope=null) {
    const display=normalizeBattleNameDisplay(name);
    const key=dictionaryNormalize(display);
    if (!key || !scope?.skills?.length) return null;
    const hits=[];
    for (const skill of scope.skills) {
      if (!skill?.skillName) continue;
      const layer=dictionarySkillScopeLayer(skill,scope);
      if (layer.rank>=8) continue;
      const candidateNames=[skill.skillName,...(skill.aliases||[]),skill.canonicalSkillName]
        .map(x=>normalizeBattleNameDisplay(x)).filter(Boolean);
      if (!candidateNames.some(x=>dictionaryNormalize(x)===key)) continue;
      hits.push(skill);
    }
    if (!hits.length) return null;
    const canonicalKeys=[...new Set(hits.map(x=>dictionaryNormalize(x.skillName)).filter(Boolean))];
    if (canonicalKeys.length!==1) return null;
    const skill=hits.find(x=>dictionaryNormalize(x.skillName)===canonicalKeys[0])||hits[0];
    return {skillName:skill.skillName,skillKey:canonicalKeys[0],skill,query:display};
  }

  function battlePaddleExactScopedSkill(paddlePack,scope=null) {
    const candidates=(paddlePack?.candidates||[]).filter(Boolean);
    for (const c of candidates) {
      const conf=Number(c?.confidence||0);
      if (conf<28 || battleNameAnomaly(c?.name||'').suspicious) continue;
      const exact=battleScopedExactDictionarySkill(c.name,scope);
      if (exact) return {...exact,confidence:conf,paddleCandidate:c};
    }
    return null;
  }

  function battleDedicatedNameFastPathDecision(currentName,paddlePack,scope=null) {
    if (!scope?.profile || ['__AUTO__','__ALL__','__OCR_ONLY__'].includes(String(scope.jobID||''))) return {skipAll:false,reason:'scope-not-fixed'};
    const current=normalizeBattleNameDisplay(currentName);
    const anomaly=battleNameAnomaly(current);
    if (!current || current==='未辨識技能名稱' || anomaly.suspicious || battleNameQuality(current)<5) return {skipAll:false,reason:'current-not-clean'};
    const currentExact=battleScopedExactDictionarySkill(current,scope);
    if (!currentExact) return {skipAll:false,reason:'current-not-exact'};
    const paddleExact=battlePaddleExactScopedSkill(paddlePack,scope);
    if (!paddleExact || paddleExact.skillKey!==currentExact.skillKey) return {skipAll:false,reason:'paddle-not-same-exact'};
    const cjk=(current.match(/[\u3400-\u9fff]/g)||[]).length;
    const shortName=cjk>0 && cjk<=2 && normalizeBattleNameLoose(current).length<=4;
    const minPaddleConf=shortName?45:28;
    if (Number(paddleExact.confidence||0)<minPaddleConf) return {skipAll:false,reason:'paddle-confidence-low'};
    // Exact Roman / tagged variants stay exact because the current OCR string itself matched
    // the scoped dictionary alias/name. A different explicit variant cannot pass skillKey equality.
    return {skipAll:true,reason:'structured+paddle-exact',skillName:currentExact.skillName,paddleConfidence:paddleExact.confidence,shortName};
  }

  async function recognizeBattleNameOnly(w,panel,band,currentName='',currentConfidence=0,scope=null,paddlePack=null,options=null) {
    const sourceImage=options?.sourceImage||battleImage;
    const rect=battleNameOnlyRectFromBand(panel,band,sourceImage);
    const candidates=[];
    const nw=options?.worker||await ensureNameWorker();
    const tracePrefix=String(options?.tracePrefix||'').trim();
    const run=async(variant,psm)=>{
      const canvas=makeBattleNameOCRCanvas(rect,variant,sourceImage);
      if (!canvas) return null;
      await nw.setParameters({tessedit_pageseg_mode:String(psm),tessedit_char_whitelist:'',preserve_interword_spaces:'1',user_defined_dpi:'300'});
      const traceLabel=tracePrefix?`${tracePrefix} ${variant} psm${psm}`:`skill-name adaptive ${variant} psm${psm}`;
      const ret=await battleTraceRecognize('name',traceLabel,()=>nw.recognize(canvas),{variant,psm});
      const name=parseBattleNameOnlyText(ret.data.text||'');
      if (name) candidates.push({name,confidence:Number(ret.data.confidence||0),origin:`name-chi_tra-${variant}-psm${psm}`,raw:ret.data.text||''});
      return ret;
    };
    // PSM 6 對短單行 CJK + 羅馬數字較穩；PSM 13 對部分純中文字列更好。
    await run('gray',6);
    const first=candidates[0];
    const currentA=battleNameAnomaly(currentName);
    const differs=first && normalizeBattleNameLoose(first.name)!==normalizeBattleNameLoose(currentName);
    let skipPsm13=false;
    if (first && scope?.profile && !battleNameAnomaly(first.name).suspicious) {
      const firstExact=battleScopedExactDictionarySkill(first.name,scope);
      const paddleExact=battlePaddleExactScopedSkill(paddlePack,scope);
      if (firstExact && paddleExact && firstExact.skillKey===paddleExact.skillKey && Number(paddleExact.confidence||0)>=32) {
        skipPsm13=true;
        battleTraceCounter('dedicatedNamePsm13Skips');
      }
    }

    // P-OCR22 — controlled production suppression, deliberately limited to the
    // exact path that has session-level zero-diff evidence: dual-Battle + fixed Sia.
    // P-OCR21 showed same final canonical identity for 11/11 baseline and 13/13
    // Full-Burst merged rows with all PSM13 evidence removed.  We still keep PSM13
    // as a rescue when either the structured name or PSM6 candidate is missing /
    // anomalous, so this does not become a global or unconditional OCR downgrade.
    const dualSiaSuppression=Boolean(
      !skipPsm13
      && battlePairWorkflowRunning
      && String(scope?.profile?.jobName||'')==='施亞'
      && first
      && !currentA.suspicious
      && !battleNameAnomaly(first.name).suspicious
    );
    if (dualSiaSuppression) {
      skipPsm13=true;
      battleTraceCounter('namePsm13DualSiaSuppressions');
    }

    // P-OCR29 — P-OCR28 proved that, after full-source Selective Paddle, removing
    // every PSM13 candidate preserved both final identity and auto-decision for
    // the measured dual-Sia fixture (Baseline 11/11; Full Burst 13/13). Promote
    // that evidence only on the same strict Selective-Paddle runtime scope.
    // PSM6 and Structured Row OCR still run first; uncertain merged rows still
    // receive full-source targeted Paddle and retain the existing full-Paddle
    // safety fallback. All non-Selective routes keep their pre-P-OCR29 behavior.
    const selectivePsm13Suppression=Boolean(
      !skipPsm13
      && battleSelectivePaddleRuntimeEnabled(scope)
    );
    if (selectivePsm13Suppression) {
      const wouldNeedProtectedRescue=Boolean(!first || currentA.suspicious || differs || Number(first?.confidence||0)<70);
      skipPsm13=true;
      battleTraceCounter('namePsm13SelectiveProductionSuppressions');
      if (wouldNeedProtectedRescue) battleTraceCounter('namePsm13SelectiveProtectedRescueSkips');
    }

    let ranPsm13=false;
    if (!skipPsm13 && (!first || currentA.suspicious || differs || first.confidence<70)) {
      await run('gray',13);
      ranPsm13=true;
      if (battlePairWorkflowRunning && String(scope?.profile?.jobName||'')==='施亞') {
        battleTraceCounter('namePsm13DualSiaProtectedFallbacks');
      }
    }
    // 兩個灰階候選仍都很差時才做一次溫和二值化，不把二值化當主路徑。
    const bestNow=[...candidates].sort((a,b)=>Number(b.confidence||0)-Number(a.confidence||0))[0];
    if (!bestNow || (battleNameAnomaly(bestNow.name).suspicious && currentA.suspicious)) await run('binary',6);
    const decision=chooseDedicatedBattleNameCandidate(currentName,candidates);

    return {rect,candidates,decision};
  }


  function battleIconRectFromBand(panel,band,img=battleImage) {
    if (!img || !panel || !band) return null;
    const W=panel.w;
    const raw={x:panel.x+W*0.024,y:band.center-W*0.0305,w:W*0.061,h:W*0.061};
    const x=Math.max(0,Math.round(raw.x)),y=Math.max(0,Math.round(raw.y));
    const x2=Math.min(img.naturalWidth,Math.round(raw.x+raw.w)),y2=Math.min(img.naturalHeight,Math.round(raw.y+raw.h));
    return {x,y,w:Math.max(1,x2-x),h:Math.max(1,y2-y)};
  }

  // v0.16.30 — Player Route Asset Icons (presentation-only).
  // Route cards use unpacked original 32×32 RGBA assets supplied for Sia.
  // These files are display-only: they do not participate in OCR, SkillData,
  // damage calculation, Evidence, ROI, Commitment, Dominance, or route search.
  // The in-game Battle canonical name remains 月狠座; the source asset bundle
  // happened to name the matching file 月狼座, which is only provenance metadata.
  const HEXA_PLAYER_ROUTE_ASSET_ICONS=Object.freeze({
    HexaCore_Sia_PrimalAsterism:{src:'assets/hexa-route-icons/sia/primal_asterism.png',sourceName:'原初星輝'},
    HexaCore_Sia_Ray_VI:{src:'assets/hexa-route-icons/sia/ray_rabbit_vi.png',sourceName:'光線VI／兔子座VI'},
    HexaCore_Sia_Shine:{src:'assets/hexa-route-icons/sia/shine.png',sourceName:'閃耀'},
    HexaCore_Sia_Stellar_Hourglass:{src:'assets/hexa-route-icons/sia/stellar_hourglass.png',sourceName:'沙漏座強化'},
    HexaCore_Sia_CircleofSavior:{src:'assets/hexa-route-icons/sia/circle_of_savior.png',sourceName:'救世主之環'},
    HexaCore_Sia_Stellar_Wolf:{src:'assets/hexa-route-icons/sia/stellar_wolf.png',sourceName:'月狼座（素材檔名；遊戲顯示仍為月狠座）'}
  });

  function hexaPlayerRouteIconHtml(coreKey,defs,eng) {
    const core=(defs||[]).find(x=>String(x.coreKey)===String(coreKey));
    const asset=HEXA_PLAYER_ROUTE_ASSET_ICONS[String(coreKey)];
    if (asset) {
      return `<span class="hexa-player-route-icon asset" title="原始拆檔素材：${escapeHtml(asset.sourceName)}"><img src="${escapeHtml(asset.src)}" alt="${escapeHtml(core?.label||'HEXA 核心')}" draggable="false"></span>`;
    }
    const type=String(core?.hexaType||'');
    let glyph='核',typeCls='generic';
    if (type==='HEXA_ORIGIN') { glyph='起'; typeCls='origin'; }
    else if (type==='HEXA_MASTERY') { glyph='精'; typeCls='mastery'; }
    else if (String(core?.label||'').includes('救世主')) { glyph='救'; typeCls='savior'; }
    else if (String(core?.label||'').includes('沙漏')) { glyph='沙'; typeCls='enhance'; }
    else if (String(core?.label||'').includes('閃耀')) { glyph='閃'; typeCls='enhance'; }
    else if (type==='HEXA_ENHANCEMENT') { glyph='強'; typeCls='enhance'; }
    return `<span class="hexa-player-route-icon fallback ${typeCls}" title="尚未提供原始核心圖示；暫用核心 badge">${escapeHtml(glyph)}</span>`;
  }

  function battleIconFingerprint(img,panel,band) {
    const rect=battleIconRectFromBand(panel,band,img);
    if (!rect || rect.w<4 || rect.h<4) return null;
    const N=6,c=document.createElement('canvas'); c.width=N;c.height=N;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(img,rect.x,rect.y,rect.w,rect.h,0,0,N,N);
    const d=ctx.getImageData(0,0,N,N).data,vector=[],lum=[];
    for (let i=0;i<d.length;i+=4) {
      vector.push(d[i],d[i+1],d[i+2]);
      lum.push(Math.round(.299*d[i]+.587*d[i+1]+.114*d[i+2]));
    }
    const avg=lum.reduce((a,b)=>a+b,0)/lum.length;
    const bits=lum.map(v=>v>=avg?'1':'0').join('');
    let hash=''; for (let i=0;i<bits.length;i+=4) hash+=parseInt(bits.slice(i,i+4).padEnd(4,'0'),2).toString(16);
    return {hash,vector};
  }

  function normalizeBattleNumericRaw(raw) {
    return String(raw||'')
      .replace(/[，,]/g,'')
      .replace(/[OQ]/g,'0').replace(/o/g,'0')
      .replace(/(\d)[\-–—](\d)/g,'$1.$2');
  }

  function cleanBattleStructuredName(raw) {
    return String(raw||'')
      .replace(/\d{1,3}(?:[.\-]\d+)?\s*[%％﹪]/g,' ')
      .replace(/(^|\s)\d{1,3}(?=\s|$)/g,' ')
      .replace(/[｜|]+/g,' ')
      .replace(/^[^\p{L}\p{N}]+/u,'')
      .replace(/[\s·•:：]+$/g,'')
      .replace(/\s+/g,' ')
      .trim();
  }

  function parseBattleStructuredRowText(text) {
    const candidate=String(text||'').replace(/\r/g,' ').replace(/[｜|]/g,' ').replace(/\s+/g,' ').trim();
    if (!candidate) return null;
    // 結構列裡仍可能在技能名稱附近辨識出羅馬數字／雜訊數字；因此不是假設「第一個數字就是佔有率」。
    const re=/\d[\d,]*(?:[.\-]\d+)?\s*(?:[KMBT])?%?/gi;
    const matches=[...candidate.matchAll(re)];
    const tokens=matches.map(m=>{
      const raw=normalizeBattleNumericRaw(m[0]).replace(/\s+/g,'');
      const v=parseCompactNumber(raw);
      return {raw,value:v,percent:/[%％﹪]/.test(m[0]),index:m.index};
    }).filter(x=>Number.isFinite(x.value));
    if (tokens.length<5) return null;

    function scaledCumulative(token,avg,hits) {
      if (!token || !Number.isFinite(token.value) || !Number.isFinite(avg) || !Number.isFinite(hits)) return token?.value;
      const direct=parseBattleDamageToken(token.raw);
      if (direct?.unitKnown) return direct.value;
      if (direct?.bGlyphCandidate) return direct.bGlyphCandidate.value;
      const implied=avg*hits;
      let best={v:token.value,d:relativeDiff(token.value,implied)};
      for (const mult of [1e3,1e6,1e9,1e12]) {
        const v=token.value*mult,d=relativeDiff(v,implied);
        if (d<best.d) best={v,d};
      }
      // 例如 OCR 把 180.90B 的 B 吃掉；只有 A≈Avg×Hits 強烈支持時才補量級。
      return best.d<=0.12?best.v:token.value;
    }

    let best=null;
    function evaluate(start,hasShare) {
      const dataStart=start+(hasShare?1:0), remain=tokens.slice(dataStart);
      if (remain.length<5) return null;
      let cumulative=remain[0].value;
      const max=battleDirectDamageValue(remain[1].raw),min=battleDirectDamageValue(remain[2].raw),avg=battleDirectDamageValue(remain[3].raw),hits=remain[4].value;
      const uses=remain[5]?.value ?? null;
      if (![cumulative,max,min,avg,hits].every(Number.isFinite) || max<=0 || min<=0 || avg<=0 || hits<=0) return null;
      cumulative=scaledCumulative(remain[0],avg,hits);
      let score=0,sharePct=null;
      if (hasShare) {
        const n=Number(normalizeBattleNumericRaw(tokens[start].raw).replace(/[%KMBT]/gi,''));
        if (!Number.isFinite(n) || n<0 || n>100) return null;
        sharePct=n; score+=tokens[start].percent?12:5;
      }
      if (/[KMBT]/i.test(remain[0].raw)) score+=5;
      if ([1,2,3].every(i=>/[KMBT]/i.test(remain[i]?.raw||''))) score+=5;
      if (cumulative>=max) score+=3; else score-=6;
      if (avg>=min*0.97 && avg<=max*1.03) score+=8; else score-=10;
      const impliedHits=cumulative/avg, rel=Math.abs(impliedHits-hits)/Math.max(1,hits);
      if (rel<=0.03) score+=14; else if (rel<=0.08) score+=10; else if (rel<=0.20) score+=4; else score-=12;
      if (Math.abs(hits-Math.round(hits))<0.001) score+=2;
      if (Number.isFinite(uses) && uses>0 && uses<=hits) score+=1;
      const nameEnd=hasShare?tokens[start].index:remain[0].index;
      const name=cleanBattleStructuredName(candidate.slice(0,nameEnd));
      const numericEvidence={
        cumulative:{value:cumulative,raw:remain[0].raw,origin:'structured-row',direct:true},
        max:{value:max,raw:remain[1].raw,origin:'structured-row',direct:true},
        min:{value:min,raw:remain[2].raw,origin:'structured-row',direct:true},
        avg:{value:avg,raw:remain[3].raw,origin:'structured-row',direct:true},
        hits:{value:hits,raw:remain[4].raw,origin:'structured-row',direct:true},
        uses:Number.isFinite(uses)?{value:uses,raw:remain[5]?.raw||'',origin:'structured-row',direct:true}:null
      };
      return {name:name||'未辨識技能名稱',sharePct,shareSource:hasShare?'structured-row-ocr':null,cumulative,max,min,avg,hits,uses,source:candidate,layoutScore:score,method:'structured-row',numericEvidence};
    }
    for (let i=0;i<tokens.length;i++) {
      if (i+6<=tokens.length) {
        const rawN=Number(normalizeBattleNumericRaw(tokens[i].raw).replace(/[%KMBT]/gi,''));
        if (tokens[i].percent || (Number.isFinite(rawN)&&rawN>=0&&rawN<=100)) {
          const r=evaluate(i,true); if (r && (!best||r.layoutScore>best.layoutScore)) best=r;
        }
      }
      if (i+5<=tokens.length) {
        const r=evaluate(i,false); if (r && (!best||r.layoutScore>best.layoutScore)) best=r;
      }
    }
    return best && best.layoutScore>=6 ? best : null;
  }

  function battleNumericStripRectFromBand(panel,band) {
    return clipBattleRect({
      x:panel.x+panel.w*0.205,
      y:Math.max(panel.headerBottom,band.center-panel.w*0.031),
      w:panel.w*0.755,
      h:panel.w*0.062
    });
  }

  function parseBattleNumericStripText(text) {
    const raw=String(text||'').replace(/\r/g,' ').replace(/[｜|]/g,' ').replace(/\s+/g,' ').trim();
    if (!raw) return null;
    const re=/\d[\d,]*(?:[.\-]\d+)?\s*(?:[KMBT])?/gi;
    const tokens=[...raw.matchAll(re)].map(m=>{
      const token=normalizeBattleNumericRaw(m[0]).replace(/\s+/g,'');
      return {raw:token,value:parseCompactNumber(token)};
    }).filter(x=>Number.isFinite(x.value));
    if (tokens.length<5) return null;

    let best=null;
    for (let start=0;start<=tokens.length-5;start++) {
      const t=tokens.slice(start);
      let cumulative=t[0]?.value, max=battleDirectDamageValue(t[1]?.raw), min=battleDirectDamageValue(t[2]?.raw), avg=battleDirectDamageValue(t[3]?.raw), hits=t[4]?.value, uses=t[5]?.value ?? null;
      if (![cumulative,max,min,avg,hits].every(Number.isFinite) || max<=0 || min<=0 || avg<=0 || hits<=0) continue;
      const implied=avg*hits;
      const cumulativeToken=parseBattleDamageToken(t[0].raw);
      if (cumulativeToken?.unitKnown) {
        cumulative=cumulativeToken.value;
      } else if (cumulativeToken?.bGlyphCandidate) {
        cumulative=cumulativeToken.bGlyphCandidate.value;
      } else if (!/[KMBT]/i.test(t[0].raw)) {
        let chosen={v:cumulative,d:relativeDiff(cumulative,implied)};
        for (const mult of [1e3,1e6,1e9,1e12]) {
          const v=cumulative*mult,d=relativeDiff(v,implied);
          if (d<chosen.d) chosen={v,d};
        }
        if (chosen.d<=0.12) cumulative=chosen.v;
      }
      let score=0;
      if (avg>=min*0.97 && avg<=max*1.03) score+=10; else score-=12;
      const rel=relativeDiff(cumulative,implied);
      if (rel<=0.02) score+=16; else if (rel<=0.06) score+=11; else if (rel<=0.15) score+=4; else score-=14;
      if (Math.abs(hits-Math.round(hits))<0.001) score+=3;
      if ([1,2,3].every(i=>/[KMBT]/i.test(t[i]?.raw||''))) score+=4;
      if (Number.isFinite(uses) && uses>0 && uses<=hits) score+=1;
      const cand={cumulative,max,min,avg,hits,uses,layoutScore:score,source:raw,method:'numeric-strip',numericEvidence:{
        cumulative:{value:cumulative,raw:t[0]?.raw||'',origin:'numeric-strip',direct:true},
        max:{value:max,raw:t[1]?.raw||'',origin:'numeric-strip',direct:true},
        min:{value:min,raw:t[2]?.raw||'',origin:'numeric-strip',direct:true},
        avg:{value:avg,raw:t[3]?.raw||'',origin:'numeric-strip',direct:true},
        hits:{value:hits,raw:t[4]?.raw||'',origin:'numeric-strip',direct:true},
        uses:Number.isFinite(uses)?{value:uses,raw:t[5]?.raw||'',origin:'numeric-strip',direct:true}:null
      }};
      if (!best || cand.layoutScore>best.layoutScore) best=cand;
    }
    return best && best.layoutScore>=4 ? best : null;
  }

  function battleRowMathQuality(row) {
    if (!row || ![row.max,row.min,row.avg,row.hits].every(Number.isFinite)) return -99;
    if (row.max<=0 || row.min<=0 || row.avg<=0 || row.hits<=0 || row.max<row.min) return -99;
    let score=0;
    if (row.avg>=row.min*0.97 && row.avg<=row.max*1.03) score+=5; else score-=8;
    if (Number.isFinite(row.cumulative) && row.cumulative>0) {
      const rel=relativeDiff(row.cumulative,row.avg*row.hits);
      if (rel<=0.02) score+=8; else if (rel<=0.06) score+=5; else if (rel<=0.15) score+=1; else score-=8;
    }
    if (Math.abs(row.hits-Math.round(row.hits))<0.001) score+=2;
    return score;
  }

  function reconcileBattleHitMagnitudeUnits(row) {
    if (!row) return row;
    const vals=['max','min','avg'].map(k=>Number(row[k]));
    const hits=Number(row.hits),cum=Number(row.cumulative);
    if (!vals.every(v=>Number.isFinite(v)&&v>0) || !Number.isFinite(hits) || hits<=0) return row;
    const [max0,min0,avg0]=vals;
    const targetAvg=(Number.isFinite(cum)&&cum>0&&!row.cumulativeEstimated)?cum/hits:null;
    const obvious=max0<min0 || avg0<Math.min(max0,min0)*0.8 || avg0>Math.max(max0,min0)*1.25 || max0/Math.max(1,min0)>500 || (targetAvg && relativeDiff(avg0,targetAvg)>0.25);
    if (!obvious) return row;
    const powers=[-3,-2,-1,0,1,2,3];
    const scale=k=>Math.pow(1000,k);
    function candidateScore(mx,mn,av,kmx,kmn,kav) {
      if (![mx,mn,av].every(v=>Number.isFinite(v)&&v>0)) return -1e9;
      let sc=0;
      if (mn<=av && av<=mx) sc+=24; else sc-=40;
      const spread=mx/Math.max(1,mn);
      if (spread<=8) sc+=6; else if (spread<=30) sc+=3; else if (spread<=100) sc-=2; else sc-=18*Math.min(4,Math.log10(spread));
      if (targetAvg) {
        const lr=Math.abs(Math.log10(av/targetAvg));
        sc+=Math.max(-45,18-30*lr);
        if (mn<=targetAvg*1.08 && mx>=targetAvg*0.92) sc+=5;
      } else {
        const center=Math.sqrt(Math.max(1,mx*mn));
        sc+=Math.max(-12,5-8*Math.abs(Math.log10(av/center)));
      }
      sc-=0.75*(Math.abs(kmx)+Math.abs(kmn)+Math.abs(kav));
      return sc;
    }
    const current=candidateScore(max0,min0,avg0,0,0,0);
    let best={score:current,max:max0,min:min0,avg:avg0,kmx:0,kmn:0,kav:0};
    for (const kmx of powers) for (const kmn of powers) for (const kav of powers) {
      if (kmx===0&&kmn===0&&kav===0) continue;
      const mx=max0*scale(kmx),mn=min0*scale(kmn),av=avg0*scale(kav);
      const sc=candidateScore(mx,mn,av,kmx,kmn,kav);
      if (sc>best.score) best={score:sc,max:mx,min:mn,avg:av,kmx,kmn,kav};
    }
    if (best.score<current+6 || (best.kmx===0&&best.kmn===0&&best.kav===0)) return row;
    row.unitReconcileOriginal={max:max0,min:min0,avg:avg0};
    row.max=best.max; row.min=best.min; row.avg=best.avg;
    row.unitReconciled=true;
    row.unitReconcileShifts={max:best.kmx,min:best.kmn,avg:best.kav};
    return row;
  }

  function reconcileBattleCumulativeScaleWithObservedShare(row,totalDamage) {
    if (!row) return row;
    const total=Number(totalDamage),share=Number(row.sharePct),cum=Number(row.cumulative);
    const observed=Number.isFinite(share)&&share>0&&share<=100&&battleShareSourceIsObserved(row.shareSource);
    if(!(Number.isFinite(total)&&total>0&&observed)) return row;
    const expected=total*share/100;
    if(!(Number.isFinite(expected)&&expected>0)) return row;
    // v0.16.36：若 cumulative 本身漏讀，但 UI Share 與 Session Total 都是獨立可靠證據，
    // 直接用 Share×Total 補回「估算 cumulative」。這只用於恢復結構完整度／coverage，
    // 並保留 provenance；不把估算值偽裝成遊戲原始 OCR。
    if(!(Number.isFinite(cum)&&cum>0)) {
      row.cumulativeOCR=Number.isFinite(cum)?cum:null;
      row.cumulative=expected;
      row.cumulativeEstimated=true;
      row.cumulativeSource='Share×Total';
      row.cumulativeFromObservedShare=true;
      row.cumulativeScaleExpectedFromShare=expected;
      return row;
    }
    if(String(row.cumulativeSource||'')==='Share×Total') return row; // circular evidence
    const currentDiff=relativeDiff(cum,expected);
    let best={shift:0,value:cum,diff:currentDiff};
    for(const shift of [-3,-2,-1,1,2,3]) {
      const value=cum*Math.pow(1000,shift),diff=relativeDiff(value,expected);
      if(diff<best.diff) best={shift,value,diff};
    }
    // v0.16.35：Battle UI 的橘色占有率與 Session Total 是獨立證據。
    // 若 cumulative 恰好只差 1000^k，先修 cumulative，不能反過來用錯誤 cumulative 覆蓋正確 UI share。
    const canRepair=best.shift!==0 && best.diff<=0.08 && (currentDiff>=0.50 || best.diff<=currentDiff*0.20);
    if(canRepair) {
      row.cumulativeScaleOriginal=cum;
      row.cumulative=best.value;
      row.cumulativeScaleReconciled=true;
      row.cumulativeScaleShift=best.shift;
      row.cumulativeScaleExpectedFromShare=expected;
      row.cumulativeScaleDiff=best.diff;
      row.cumulativeSource=row.cumulativeSource?`${row.cumulativeSource}+Share×Total-scale`:'Share×Total-scale';
      row.cumulativeEstimated=false;
    } else if(currentDiff>0.15) {
      row.cumulativeShareConflict=true;
      row.cumulativeShareExpected=expected;
      row.cumulativeShareDiff=currentDiff;
    }
    return row;
  }

  function reconcileBattleRowNumbers(row,numericRescue=null,totalDamage=null) {
    if (!row && !numericRescue) return null;
    const out={...(row||{name:'未辨識技能名稱'} )};
    if (numericRescue && (battleRowMathQuality(out)<8 || Number(numericRescue.layoutScore||0)>Number(out.layoutScore||0)+4)) {
      let changed=false;
      for (const k of ['cumulative','max','min','avg','hits','uses']) {
        if (!Number.isFinite(numericRescue[k])) continue;
        const incomingValue=Number(numericRescue[k]),currentValue=Number.isFinite(out[k])?Number(out[k]):NaN;
        out.numericEvidenceCandidates=out.numericEvidenceCandidates||{};
        out.numericEvidenceCandidates[k]=[
          ...(out.numericEvidenceCandidates[k]||[]),
          ...(out.numericEvidence?.[k]?[out.numericEvidence[k]]:[]),
          ...(numericRescue.numericEvidence?.[k]?[numericRescue.numericEvidence[k]]:[{value:incomingValue,origin:'numeric-rescue',direct:true}])
        ];
        if (!Number.isFinite(currentValue)) { out[k]=incomingValue; out.numericEvidence=out.numericEvidence||{}; out.numericEvidence[k]=numericRescue.numericEvidence?.[k]||{value:incomingValue,origin:'numeric-rescue',direct:true}; changed=true; continue; }
        if (relativeDiff(currentValue,incomingValue)<=1e-9) continue;
        const beforeQuality=battleRowMathQuality(out),trial={...out,[k]:incomingValue},afterQuality=battleRowMathQuality(trial);
        // Both values are direct OCR candidates. Replace field-by-field only when the
        // independent row constraints materially prefer the rescue; otherwise retain
        // the existing direct observation and expose the conflict.
        if(k!=='uses' && afterQuality>=beforeQuality+4) {
          out[k]=incomingValue; changed=true;
          out.numericEvidence=out.numericEvidence||{};
          out.numericEvidence[k]=numericRescue.numericEvidence?.[k]||{value:incomingValue,origin:'numeric-rescue',direct:true};
          out.numericEvidenceResolution=out.numericEvidenceResolution||{};
          out.numericEvidenceResolution[k]='direct-candidate-math-quality';
        } else {
          out.numericEvidenceConflicts=out.numericEvidenceConflicts||{};
          out.numericEvidenceConflicts[k]={kept:currentValue,rejected:incomingValue,keptOrigin:out.numericEvidence?.[k]?.origin||out.method||'row',rejectedOrigin:numericRescue.numericEvidence?.[k]?.origin||numericRescue.method||'rescue'};
        }
      }
      out.numericRescue=changed;
      out.numericOCR=numericRescue.source;
      out.method=out.method?`${out.method}+numeric-strip`:'numeric-strip';
      out.layoutScore=Math.max(Number(out.layoutScore||0),Number(numericRescue.layoutScore||0));
    }

    // 先用「畫面直接觀測到的占有率 × Session Total」固定 cumulative 的絕對量級，
    // 再讓 cumulative / hits 去協助 Max/Min/Avg。順序不能反過來，否則 M↔B 誤讀會被放大成整列 1000 倍。
    reconcileBattleCumulativeScaleWithObservedShare(out,totalDamage);
    reconcileBattleHitMagnitudeUnits(out);

    // Battle Analysis 自帶冗餘：累積傷害 ≈ 平均每擊 × 打擊次數。
    // 這可用來修正影片縮放造成的 B/M 單位漏讀或單欄 OCR 誤讀，不需要知道任何技能名稱。
    if ([out.max,out.min,out.avg,out.hits].every(Number.isFinite) && out.max>=out.min && out.avg>=out.min*0.97 && out.avg<=out.max*1.03 && out.hits>0) {
      const implied=out.avg*out.hits;
      const badCum=!Number.isFinite(out.cumulative) || out.cumulative<=0 || relativeDiff(out.cumulative,implied)>0.08;
      if (badCum && implied>out.max && Math.abs(out.hits-Math.round(out.hits))<0.01) {
        const directCumulative=Number.isFinite(out.cumulative)&&out.cumulative>0&&!out.cumulativeEstimated&&String(out.cumulativeSource||'')!=='Share×Total';
        const observedShare=Number.isFinite(Number(out.sharePct))&&Number(out.sharePct)>0&&Number(out.sharePct)<=100&&battleShareSourceIsObserved(out.shareSource);
        const expectedFromShare=(Number.isFinite(Number(totalDamage))&&Number(totalDamage)>0&&observedShare)?Number(totalDamage)*Number(out.sharePct)/100:null;
        // 如果 Avg×Hits 和獨立 Share×Total 明顯衝突，不允許 Avg×Hits 把已知正確量級的 cumulative 改壞。
        const impliedSupported=!Number.isFinite(expectedFromShare)||relativeDiff(implied,expectedFromShare)<=0.12;
        if(impliedSupported && !directCumulative) {
          out.cumulativeOCR=Number.isFinite(out.cumulative)?out.cumulative:null;
          out.cumulative=implied;
          out.cumulativeEstimated=true;
          out.cumulativeSource='Avg×Hits';
        } else {
          out.avgHitsConflict=true;
          out.avgHitsConflictReason=directCumulative?'direct-cumulative-precedence':'share-total-disagrees';
          out.avgHitsImpliedCumulative=implied;
          out.avgHitsExpectedFromShare=expectedFromShare;
        }
      }
    }
    // Avg×Hits 或 numeric rescue 後再檢查一次 cumulative 量級。
    reconcileBattleCumulativeScaleWithObservedShare(out,totalDamage);
    if (Number.isFinite(totalDamage) && totalDamage>0 && Number.isFinite(out.cumulative) && out.cumulative>=0) {
      const derivedShare=out.cumulative/totalDamage*100;
      const observedShare=Number(out.sharePct);
      const observedValid=Number.isFinite(observedShare)&&observedShare>0&&observedShare<=100&&battleShareSourceIsObserved(out.shareSource);
      if (!observedValid) {
        if(Number.isFinite(derivedShare)&&derivedShare>=0&&derivedShare<=100) {
          out.sharePct=derivedShare;
          out.shareSource='derived';
        }
      } else {
        // 高品質 UI share 是獨立證據，只記錄 derived 衝突，不用荒謬 derived 值覆蓋它。
        out.preMergeDerivedSharePct=Number.isFinite(derivedShare)?derivedShare:null;
        out.preMergeShareDeltaPct=Number.isFinite(derivedShare)?Math.abs(observedShare-derivedShare):null;
        if(!Number.isFinite(derivedShare)||derivedShare<0||derivedShare>100||Math.abs(observedShare-derivedShare)>1.0) out.preMergeShareConflict=true;
      }
    }
    return out;
  }

  async function recognizeBattleNumericStrip(w,panel,band) {
    const rect=battleNumericStripRectFromBand(panel,band);
    const canvas=enhanceBattleRectToCanvas(rect,1700,1.35);
    if (!canvas) return {row:null,raw:''};
    await w.setParameters({tessedit_pageseg_mode:'7',tessedit_char_whitelist:'0123456789.,KMBTkmbt- ',preserve_interword_spaces:'1'});
    const ret=await battleTraceRecognize('general','numeric strip',()=>w.recognize(canvas));
    const raw=ret.data.text||'';
    return {row:parseBattleNumericStripText(raw),raw,confidence:Number(ret.data.confidence||0)};
  }


  // v0.14.25：少數高解析度 Battle 列在全域 min/max 拉伸後反而會把細字黏掉。
  // 只在既有 structured row + numeric strip 都無法建立列時，使用原始灰階、輕微對比的第二救援。
  // 這條路徑不依賴技能名稱，也不會覆蓋已成功的列，因此不影響既有 regression。
  function makeBattleNumericRawRescueCanvas(rect,targetWidth=1900) {
    if (!battleImage || !rect) return null;
    const scale=Math.max(2,Math.min(5,targetWidth/Math.max(1,rect.w)));
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(rect.w*scale));
    c.height=Math.max(1,Math.round(rect.h*scale));
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(battleImage,rect.x,rect.y,rect.w,rect.h,0,0,c.width,c.height);
    const im=ctx.getImageData(0,0,c.width,c.height),d=im.data;
    for (let i=0;i<d.length;i+=4) {
      const g=Math.round(.299*d[i]+.587*d[i+1]+.114*d[i+2]);
      const v=Math.max(0,Math.min(255,(g-128)*1.10+128));
      d[i]=d[i+1]=d[i+2]=v;
    }
    ctx.putImageData(im,0,0);
    return c;
  }

  async function recognizeBattleNumericStripRawRescue(w,panel,band) {
    const rect=battleNumericStripRectFromBand(panel,band);
    const canvas=makeBattleNumericRawRescueCanvas(rect,1900);
    if (!canvas) return {row:null,raw:'',confidence:0};
    let best=null;
    for (const psm of ['7','6']) {
      await w.setParameters({tessedit_pageseg_mode:psm,tessedit_char_whitelist:'0123456789.,KMBTkmbt- ',preserve_interword_spaces:'1',user_defined_dpi:'300'});
      const ret=await battleTraceRecognize('general',`numeric raw rescue psm${psm}`,()=>w.recognize(canvas),{psm}),raw=ret.data.text||'',row=parseBattleNumericStripText(raw);
      if (!row) continue;
      const cand={row,raw,confidence:Number(ret.data.confidence||0),psm};
      if (!best || Number(row.layoutScore||0)>Number(best.row.layoutScore||0) || (Number(row.layoutScore||0)===Number(best.row.layoutScore||0)&&cand.confidence>best.confidence)) best=cand;
    }
    return best||{row:null,raw:'',confidence:0};
  }

  // v0.14.27：mixed-language numeric OCR 仍失敗時，先用 eng-only worker 對同一數值帶重跑。
  // 琳恩「蒼空追擊」的實機列本身數字非常清楚；這條路徑專門隔離語言模型干擾，不使用技能名稱或職業字典。
  async function recognizeBattleNumericStripEngRescue(panel,band) {
    const rect=battleNumericStripRectFromBand(panel,band);
    const canvas=makeBattleNumericRawRescueCanvas(rect,1900);
    if (!canvas) return {row:null,raw:'',confidence:0};
    let nw=null;
    try { nw=await ensureBattleNumericWorker(); } catch (_) { return {row:null,raw:'',confidence:0}; }
    let best=null;
    for (const psm of ['7','6','13']) {
      await nw.setParameters({tessedit_pageseg_mode:psm,tessedit_char_whitelist:'0123456789.,KMBTkmbt- ',preserve_interword_spaces:'1',user_defined_dpi:'300'});
      const ret=await battleTraceRecognize('numeric',`numeric eng rescue psm${psm}`,()=>nw.recognize(canvas),{psm}),raw=ret.data.text||'',row=parseBattleNumericStripText(raw);
      if (!row) continue;
      const cand={row,raw,confidence:Number(ret.data.confidence||0),psm};
      if (!best || Number(row.layoutScore||0)>Number(best.row.layoutScore||0) || (Number(row.layoutScore||0)===Number(best.row.layoutScore||0)&&cand.confidence>best.confidence)) best=cand;
      if (Number(row.layoutScore||0)>=18 && cand.confidence>=55) break;
    }
    return best||{row:null,raw:'',confidence:0};
  }


  // v0.14.29：整列英數救援。
  // v0.14.27 實機證明 Row-Band Never-Drop 已有效，但少數列的 numeric strip / per-column OCR 仍可能同時失敗。
  // 對完整 Row Band 只允許數字、百分號與 K/M/B/T，讓 Tesseract 忽略技能名稱與圖示；
  // 再由 parseBattleStructuredRowText 以「Share → Cum → Max → Min → Avg → Hits → Uses」和 Avg×Hits 冗餘挑出正確序列。
  // 這條路徑不依賴技能字典，也不把 share×total 的估算當成真實欄位。
  function battleNumericWideRectFromBand(panel,band) {
    if (!panel || !band) return null;
    const W=panel.w;
    return clipBattleRect({
      x:panel.x+W*0.070,
      y:Math.max(panel.headerBottom,band.center-W*0.0325),
      w:W*0.895,
      h:W*0.065
    });
  }

  async function recognizeBattleNumericWideEngRescue(panel,band) {
    const rect=battleNumericWideRectFromBand(panel,band);
    const canvas=makeBattleNumericRawRescueCanvas(rect,2300);
    if (!canvas) return {row:null,raw:'',confidence:0};
    let nw=null;
    try { nw=await ensureBattleNumericWorker(); } catch (_) { return {row:null,raw:'',confidence:0}; }
    let best=null;
    for (const psm of ['6','7']) {
      await nw.setParameters({
        tessedit_pageseg_mode:psm,
        tessedit_char_whitelist:'0123456789.,%KMBTkmbt- ',
        preserve_interword_spaces:'1',
        user_defined_dpi:'300'
      });
      const ret=await battleTraceRecognize('numeric',`numeric wide eng rescue psm${psm}`,()=>nw.recognize(canvas),{psm}),raw=ret.data.text||'';
      const parsed=parseBattleStructuredRowText(raw);
      if (!parsed) continue;
      parsed.name='未辨識技能名稱';
      parsed.method='numeric-wide-eng';
      parsed.source=raw;
      const quality=battleRowMathQuality(parsed);
      const cand={row:parsed,raw,confidence:Number(ret.data.confidence||0),psm,quality};
      if (!best || cand.quality>best.quality || (cand.quality===best.quality && Number(parsed.layoutScore||0)>Number(best.row.layoutScore||0)) || (cand.quality===best.quality && Number(parsed.layoutScore||0)===Number(best.row.layoutScore||0) && cand.confidence>best.confidence)) best=cand;
      if (quality>=12 && cand.confidence>=45) break;
    }
    return best||{row:null,raw:'',confidence:0};
  }

  // v0.14.26：最終漏列救援採「逐欄位」而不是再 OCR 整條 numeric strip。
  // Battle Analysis 欄位在 panel 內的位置固定；Row Band 只決定 Y，因此不同解析度/裁切仍可使用。
  // 這條路徑只在前面所有 row parser 都失敗時執行，避免干擾既有成功列。
  function battleNumericColumnRectsFromBand(panel,band) {
    if (!panel || !band) return {};
    const W=panel.w;
    const y=Math.max(panel.headerBottom,band.center-W*0.0295);
    const h=W*0.059;
    const spec={cumulative:[0.190,0.132],max:[0.323,0.120],min:[0.488,0.120],avg:[0.642,0.126],hits:[0.797,0.094],uses:[0.895,0.072]};
    const out={};
    for (const [key,[x,w]] of Object.entries(spec)) out[key]=clipBattleRect({x:panel.x+W*x,y,w:W*w,h});
    return out;
  }

  function parseBattleNumericCellText(text,key) {
    const raw=normalizeBattleNumericRaw(String(text||'')).replace(/[|｜]/g,' ').replace(/\s+/g,' ').trim();
    if (!raw) return null;
    if (key==='hits' || key==='uses') {
      const nums=raw.match(/\d[\d,]*/g)||[];
      const vals=nums.map(x=>Number(x.replace(/,/g,''))).filter(Number.isFinite);
      if (!vals.length) return null;
      const v=vals[vals.length-1];
      return v>=0?Math.round(v):null;
    }
    const tokens=raw.match(/\d[\d,]*(?:[.\-]\d+)?\s*(?:[KMBT])?/gi)||[];
    const parsed=tokens.map(t=>{ const compact=t.replace(/\s+/g,''); return {raw:compact,value:battleDirectDamageValue(compact)}; }).filter(x=>Number.isFinite(x.value)&&x.value>=0);
    if (!parsed.length) return null;
    parsed.sort((a,b)=>(/[KMBT]/i.test(b.raw)?1:0)-(/[KMBT]/i.test(a.raw)?1:0));
    return parsed[0].value;
  }

  function makeBattleNumericColumnCanvas(rect,targetWidth=620,contrast=1.08) {
    if (!battleImage || !rect) return null;
    const scale=Math.max(2.5,Math.min(6,targetWidth/Math.max(1,rect.w)));
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(rect.w*scale)); c.height=Math.max(1,Math.round(rect.h*scale));
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingEnabled=true; ctx.drawImage(battleImage,rect.x,rect.y,rect.w,rect.h,0,0,c.width,c.height);
    const im=ctx.getImageData(0,0,c.width,c.height),d=im.data;
    for (let i=0;i<d.length;i+=4) { const g=Math.round(.299*d[i]+.587*d[i+1]+.114*d[i+2]); const v=Math.max(0,Math.min(255,(g-128)*contrast+128)); d[i]=d[i+1]=d[i+2]=v; }
    ctx.putImageData(im,0,0); return c;
  }

  async function recognizeBattleNumericColumnsRescue(w,panel,band) {
    const rects=battleNumericColumnRectsFromBand(panel,band),values={},raw={},confidence={};
    const order=['cumulative','max','min','avg','hits','uses'];
    let rw=w;
    try { rw=await ensureBattleNumericWorker(); } catch (_) {}
    for (const key of order) {
      const rect=rects[key],canvas=makeBattleNumericColumnCanvas(rect,key==='hits'||key==='uses'?500:650,1.08);
      if (!canvas) continue;
      const whitelist=(key==='hits'||key==='uses')?'0123456789,':'0123456789.,KMBTkmbt';
      let best=null;
      for (const psm of ['7','8','13']) {
        await rw.setParameters({tessedit_pageseg_mode:psm,tessedit_char_whitelist:whitelist,preserve_interword_spaces:'1',user_defined_dpi:'300'});
        const ret=await battleTraceRecognize(rw===numericWorker?'numeric':'general',`numeric column ${key} psm${psm}`,()=>rw.recognize(canvas),{column:key,psm}),txt=ret.data.text||'',v=parseBattleNumericCellText(txt,key),conf=Number(ret.data.confidence||0);
        if (!Number.isFinite(v)) continue;
        const cand={value:v,text:txt,confidence:conf,psm}; if (!best || cand.confidence>best.confidence) best=cand;
        if (psm==='7' && conf>=55) break;
      }
      if (best) { values[key]=best.value; raw[key]=String(best.text||'').trim(); confidence[key]=best.confidence; } else { raw[key]=''; confidence[key]=0; }
    }
    // Uses 是可選欄；其餘五欄只要完整且符合 Battle Analysis 自身數學冗餘即可接受。
    const required=['cumulative','max','min','avg','hits'];
    if (!required.every(k=>Number.isFinite(values[k])&&values[k]>0)) return {row:null,raw,confidence,rects,values};
    if (values.max<values.min || values.avg<values.min*0.97 || values.avg>values.max*1.03) return {row:null,raw,confidence,rects,values};
    if (relativeDiff(values.cumulative,values.avg*values.hits)>0.16 || Math.abs(values.hits-Math.round(values.hits))>0.01) return {row:null,raw,confidence,rects,values};
    const numericEvidence={};
    for(const key of order) numericEvidence[key]=Number.isFinite(values[key])?{value:values[key],raw:raw[key]||'',confidence:Number(confidence[key]||0),origin:'numeric-column',direct:true}:null;
    const row={name:'未辨識技能名稱',cumulative:values.cumulative,max:values.max,min:values.min,avg:values.avg,hits:Math.round(values.hits),uses:Number.isFinite(values.uses)&&values.uses>0?Math.round(values.uses):null,source:order.map(k=>`${k}=${raw[k]||'(none)'}`).join(' | '),method:'numeric-columns-rescue-eng',layoutScore:22,numericColumnsRescue:true,numericEvidence};
    return {row,raw,confidence,rects,values};
  }

  // P-OCR73 — strict dual-Sia production guard for Uses cells that are already
  // directly represented by a terminal dash in the Structured Row OCR source.
  // P72 proved that a conservative dash hint plus row OCR confidence >=55 never
  // rescued to a positive Uses value on the validated fixture (11 safe rows).
  // Preserve row.uses as null; this is only an OCR-cost skip, not a semantic
  // conversion to 0 or any applicability-state upgrade.
  function battlePocr73StructuredUsesDashHint(row) {
    if (!row || Number.isFinite(row.uses) || String(row.method||'')!=='structured-row') return false;
    const source=String(row.source||'').replace(/\r/g,' ').replace(/\s+/g,' ').trim();
    const hits=Number(row.hits);
    if (!source || !Number.isFinite(hits) || hits<=0) return false;
    const hitToken=String(Math.round(hits));
    const normalized=normalizeBattleNumericRaw(source).replace(/[，,]/g,'').replace(/\s+/g,' ').trim();
    const idx=normalized.lastIndexOf(hitToken);
    if (idx<0) return false;
    const tail=normalized.slice(idx+hitToken.length).trim();
    return !!tail && /[-–—−﹣－]/u.test(tail) && !/[0-9\p{L}]/u.test(tail);
  }

  async function recognizeBattleUsesColumn(w,panel,band,hits=null) {
    const rect=battleNumericColumnRectsFromBand(panel,band).uses;
    const canvas=makeBattleNumericColumnCanvas(rect,560,1.12);
    if(!canvas) return {value:null,raw:'',confidence:0,rect};
    let rw=w;
    try { rw=await ensureBattleNumericWorker(); } catch (_) {}
    let best=null;
    for(const psm of ['7','8']) {
      await rw.setParameters({tessedit_pageseg_mode:psm,tessedit_char_whitelist:'0123456789,-',preserve_interword_spaces:'1',user_defined_dpi:'300'});
      const ret=await battleTraceRecognize(rw===numericWorker?'numeric':'general',`uses column psm${psm}`,()=>rw.recognize(canvas),{column:'uses',psm}),raw=String(ret.data.text||'').trim(),value=parseBattleNumericCellText(raw,'uses'),confidence=Number(ret.data.confidence||0);
      if(!Number.isFinite(value)||value<=0) continue;
      if(Number.isFinite(hits)&&value>Number(hits)) continue;
      const cand={value:Math.round(value),raw,confidence,psm,rect};
      if(!best||cand.confidence>best.confidence) best=cand;
      if(confidence>=55) break;
    }
    if(rw===w) await w.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'});
    return best||{value:null,raw:'',confidence:0,rect};
  }

  // P-OCR10 — Structured share fast path.
  // The primary row OCR already sees the orange share percentage on many rows.
  // When that directly observed percentage is internally consistent with the
  // same row's cumulative damage and the session Total, a second share-only OCR
  // pass is redundant.  Any disagreement keeps the existing dedicated share OCR.
  function battleStructuredShareFastPathEligible(row,totalDamage) {
    if (!row || String(row.shareSource||'')!=='structured-row-ocr') return false;
    const share=Number(row.sharePct),cum=Number(row.cumulative),total=Number(totalDamage);
    if (!(Number.isFinite(share)&&share>=0&&share<=100&&Number.isFinite(cum)&&cum>=0&&Number.isFinite(total)&&total>0)) return false;
    const derived=cum/total*100;
    if (!(Number.isFinite(derived)&&derived>=0&&derived<=100)) return false;
    const abs=Math.abs(share-derived);
    const rel=relativeDiff(share,derived);
    // Battle Analysis displays share to a small number of decimals.  Require
    // very tight agreement before skipping the dedicated orange-share crop.
    return abs<=0.12 || rel<=0.018;
  }

  // P-OCR64 — strict dual-Sia production candidate. P-OCR63 proved that the
  // three per-image Structured Row barriers can be removed without changing raw
  // OCR, parsed semantics, or confidence. For the proven 3-images × 5-rows shape,
  // prebuild all 15 exact 1900px/1.28 row crops and run one 5/5/5 batch on the
  // existing general/structured2/structured3 workers. Every downstream numeric,
  // name, Paddle, resolver, merge, and per-image processing step remains ordered
  // exactly as before. Any worker-init or unrecovered row failure falls back to
  // the SEALED P-OCR51 per-image path.
  async function battlePocr64PrepareGlobalStructuredRows(w,items) {
    const list=Array.isArray(items)?items:[];
    const scope=battleDictionaryScope({caller:'P-OCR64',reason:'global structured-row production gate',phase:'row'});
    const provenShape=!!w && list.length===3 && list.every(item=>item?.img&&item?.panel&&Array.isArray(item?.detectedBands)&&item.detectedBands.length===5);
    if(!provenShape || !battleSelectivePaddleRuntimeEnabled(scope) || !battlePerformanceTrace) return null;

    battleTraceCounter('pocr64GlobalStructuredRuns');
    let laneBWorker=null,laneCWorker=null;
    try { laneBWorker=await ensureBattleStructuredShadowWorker(); }
    catch (_) { battleTraceCounter('pocr64GlobalStructuredBInitFallback'); battleTraceCounter('pocr64GlobalStructuredLegacyFallbackRuns'); return null; }
    try { laneCWorker=await ensureBattleStructuredThirdWorker(); }
    catch (_) { battleTraceCounter('pocr64GlobalStructuredCInitFallback'); battleTraceCounter('pocr64GlobalStructuredLegacyFallbackRuns'); return null; }

    const previousImage=battleImage,previousActiveFileIndex=battleActiveFileIndex;
    const packets=[];
    try {
      for(let imageIndex=0;imageIndex<list.length;imageIndex++) {
        const item=list[imageIndex],panel=item.panel,bands=item.detectedBands;
        battleImage=item.img; battleActiveFileIndex=imageIndex;
        for(let rowIndex=0;rowIndex<bands.length;rowIndex++) {
          const rect=battleRowRectFromBand(panel,bands[rowIndex]);
          const canvas=enhanceBattleRectToCanvas(rect,1900,1.28);
          const globalIndex=imageIndex*5+rowIndex;
          packets.push({imageIndex,rowIndex,lane:globalIndex%3,rect,canvas,ret:null});
        }
      }
    } finally { battleImage=previousImage; battleActiveFileIndex=previousActiveFileIndex; }

    if(packets.length!==15 || packets.some(packet=>!packet.canvas)) {
      battleTraceCounter('pocr64GlobalStructuredLegacyFallbackRuns');
      for(const packet of packets) packet.canvas=null;
      return null;
    }

    battleTraceCounter('pocr64GlobalStructuredCalls',packets.length);
    const lanes=[0,1,2].map(lane=>packets.filter(packet=>packet.lane===lane));
    battleTraceCounter('pocr64GlobalStructuredLaneA',lanes[0].length);
    battleTraceCounter('pocr64GlobalStructuredLaneB',lanes[1].length);
    battleTraceCounter('pocr64GlobalStructuredLaneC',lanes[2].length);
    const workers=[w,laneBWorker,laneCWorker],traceWorkers=['general','structured2','structured3'];
    const labels=['P-OCR64 global structured lane-A OCR','P-OCR64 global structured lane-B OCR','P-OCR64 global structured lane-C OCR'];
    const runLane=async(laneIndex)=>{
      const rw=workers[laneIndex];
      await rw.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'});
      for(const packet of lanes[laneIndex]) {
        try {
          packet.ret=await battleTraceRecognize(traceWorkers[laneIndex],labels[laneIndex],()=>rw.recognize(packet.canvas),{pocr64:true,imageIndex:packet.imageIndex,rowIndex:packet.rowIndex,rowCount:5});
          packet.canvas=null;
        } catch (_) { packet.ret=null; }
      }
    };

    setBattleStatus('結構化列全域三線辨識 5+5+5…','working');
    await battleTraceAwait('P-OCR64 global structured-row triple-lane production wall',()=>Promise.all([runLane(0),runLane(1),runLane(2)]),{calls:15,laneA:5,laneB:5,laneC:5});

    // Retry only failed rows on the proven primary worker after every lane has
    // stopped. If even that fails, discard the global batch and let P-OCR51 run.
    await w.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'});
    for(const packet of packets) {
      if(packet.ret) continue;
      battleTraceCounter('pocr64GlobalStructuredRowFallbacks');
      try {
        packet.ret=await battleTraceRecognize('general','P-OCR64 global structured primary fallback',()=>w.recognize(packet.canvas),{imageIndex:packet.imageIndex,rowIndex:packet.rowIndex,rowCount:5});
        packet.canvas=null;
      } catch (_) { battleTraceCounter('pocr64GlobalStructuredFallbackFailures'); packet.ret=null; }
    }
    if(packets.some(packet=>!packet.ret)) {
      battleTraceCounter('pocr64GlobalStructuredLegacyFallbackRuns');
      for(const packet of packets) packet.canvas=null;
      return null;
    }

    return list.map((_,imageIndex)=>packets.filter(packet=>packet.imageIndex===imageIndex).sort((a,b)=>a.rowIndex-b.rowIndex).map(packet=>({i:packet.rowIndex,rect:packet.rect,canvas:null,ret:packet.ret,pocr64:true})));
  }

  // P-OCR51: strict dual-Sia production candidate. Structured-row OCR keeps the
  // exact P-OCR49 quality contract, but the 15 row crops are distributed across
  // three identical workers (5+5+5). If lane B cannot initialize, fall back to
  // the proven single-worker path. If only lane C cannot initialize, fall back
  // to the SEALED P-OCR49-style dual lane. Any individual row failure is retried
  // on the primary worker only after all active lanes have stopped.
  async function recognizeBattleRowsStructurally(w,panel,bands,totalDamage=null,precomputedStructured=null) {
    const rows=[], debug=[];
    if (!w || !panel || !bands?.length) return {rows,debug};
    const nameFastScope=battleDictionaryScope({caller:'recognizeBattleRowsStructurally',reason:'P-OCR6 dedicated-name fast path scope',phase:'row name fast path'});
    const selectivePaddleRuntime=battleSelectivePaddleRuntimeEnabled(nameFastScope);
    // P-OCR26 Stage A: dual-Sia runs Structured + Tesseract first. Every other
    // route keeps the exact pre-P-OCR26 per-image full Paddle batch.
    const paddleNames=selectivePaddleRuntime?bands.map(()=>null):await recognizeBattleNamesPaddleBatch(panel,bands);
    await w.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'});
    const hasPocr64Precomputed=Array.isArray(precomputedStructured)&&precomputedStructured.length===bands.length&&precomputedStructured.every((packet,i)=>packet?.ret&&Number(packet.i)===i);
    let laneBWorker=null, laneCWorker=null;
    const structuredPackets=hasPocr64Precomputed
      ? precomputedStructured.map((packet,i)=>({i,rect:packet.rect||battleRowRectFromBand(panel,bands[i]),canvas:null,ret:packet.ret,pocr64:true}))
      : bands.map((band,i)=>({i,rect:battleRowRectFromBand(panel,band),canvas:null,ret:null}));
    if(!hasPocr64Precomputed) {
      for (const packet of structuredPackets) packet.canvas=enhanceBattleRectToCanvas(packet.rect,1900,1.28);

      if (selectivePaddleRuntime) {
        battleTraceCounter('structuredTripleLaneRuns');
        try { laneBWorker=await ensureBattleStructuredShadowWorker(); }
        catch (_) { battleTraceCounter('structuredTripleLaneBInitFallback'); laneBWorker=null; }
        if (laneBWorker) {
          try { laneCWorker=await ensureBattleStructuredThirdWorker(); }
          catch (_) { battleTraceCounter('structuredTripleLaneCInitFallback'); laneCWorker=null; }
        }
      }
    }

    const recognizeLane=async(items,rw,traceWorker,label,counterKey)=>{
      for (const packet of items) {
        if (!packet.canvas) continue;
        try {
          battleTraceCounter(counterKey);
          packet.ret=await battleTraceRecognize(traceWorker,label,()=>rw.recognize(packet.canvas),{rowIndex:packet.i,rowCount:bands.length});
          packet.canvas=null;
        } catch (_) {
          battleTraceCounter('structuredTripleLaneFailures');
          packet.ret=null;
        }
      }
    };

    if (hasPocr64Precomputed) {
      // Structured OCR already completed once for all 15 rows by P-OCR64.
    } else if (laneBWorker && laneCWorker) {
      const laneOffset=Number(battlePerformanceTrace?.currentContext?.imageIndex||0)*bands.length;
      const lanes=[0,1,2].map(mod=>structuredPackets.filter(x=>(x.i+laneOffset)%3===mod));
      setBattleStatus(`結構化列三線辨識 ${lanes[0].length}+${lanes[1].length}+${lanes[2].length}…`,'working');
      await battleTraceAwait('P-OCR51 structured row triple-lane wall',()=>Promise.all([
        recognizeLane(lanes[0],w,'general','structured row OCR','structuredTripleLaneACalls'),
        recognizeLane(lanes[1],laneBWorker,'structured2','P-OCR51 structured row lane-B OCR','structuredTripleLaneBCalls'),
        recognizeLane(lanes[2],laneCWorker,'structured3','P-OCR51 structured row lane-C OCR','structuredTripleLaneCCalls')
      ]),{rowCount:bands.length,laneA:lanes[0].length,laneB:lanes[1].length,laneC:lanes[2].length});
    } else if (laneBWorker) {
      // Third-worker initialization failed: preserve the SEALED P-OCR49 8+7 behavior.
      battleTraceCounter('structuredTripleLaneDualFallbackRuns');
      const laneOffset=Number(battlePerformanceTrace?.currentContext?.imageIndex||0)*bands.length;
      const laneA=structuredPackets.filter(x=>(x.i+laneOffset)%2===0), laneB=structuredPackets.filter(x=>(x.i+laneOffset)%2===1);
      setBattleStatus(`結構化列雙線安全回退 ${laneA.length}+${laneB.length}…`,'working');
      await battleTraceAwait('P-OCR51 structured row dual fallback wall',()=>Promise.all([
        recognizeLane(laneA,w,'general','structured row OCR','structuredTripleLaneACalls'),
        recognizeLane(laneB,laneBWorker,'structured2','P-OCR51 structured row lane-B OCR','structuredTripleLaneBCalls')
      ]),{rowCount:bands.length,laneA:laneA.length,laneB:laneB.length});
    } else {
      // Lane-B initialization failure retains the original single-worker safety path.
      if (selectivePaddleRuntime) battleTraceCounter('structuredTripleLaneSingleFallbackRuns');
      for (const packet of structuredPackets) {
        if (!packet.canvas) continue;
        battleTraceCounter('structuredTripleLaneACalls');
        try {
          packet.ret=await battleTraceRecognize('general','structured row OCR',()=>w.recognize(packet.canvas),{rowIndex:packet.i,rowCount:bands.length});
          packet.canvas=null;
        } catch (_) {
          battleTraceCounter('structuredTripleLaneFailures');
          packet.ret=null;
        }
      }
    }

    // Safety: retry only missing/failed rows on the proven primary worker after all
    // active lanes have stopped, so the primary worker is never shared concurrently.
    for (const packet of structuredPackets) {
      if (packet.ret || !packet.canvas) continue;
      battleTraceCounter('structuredTripleLaneRowFallbacks');
      packet.ret=await battleTraceRecognize('general','P-OCR51 structured row primary fallback',()=>w.recognize(packet.canvas),{rowIndex:packet.i,rowCount:bands.length});
      packet.canvas=null;
    }
    for (let i=0;i<bands.length;i++) {
      const packet=structuredPackets[i],ret=packet?.ret||null;
      if (!ret) continue;
      battleTraceStage('numeric OCR',0.20+(0.62*(Number(battlePerformanceTrace?.currentContext?.imageIndex||0)/Math.max(1,Number(battlePerformanceTrace?.currentContext?.imageCount||1))))+(0.62/Math.max(1,Number(battlePerformanceTrace?.currentContext?.imageCount||1)))*(i/Math.max(1,bands.length)),{rowIndex:i,rowCount:bands.length});
      setBattleStatus(`結構化列處理 ${i+1}/${bands.length}…`,'working');
      const raw=ret.data.text||'';
      let row=parseBattleStructuredRowText(raw);
      let numericRaw='';

      // 只有整列 OCR 失敗或「累積≈平均×Hits」內部一致性不足時，才追加純數字欄 OCR。
      // 如此可處理影片縮放／壓縮造成的 1617.16B → 1617.16、B/M 漏字等問題，又避免每列都增加大量 OCR 時間。
      if (!row || battleRowMathQuality(row)<8) {
        setBattleStatus(`數值欄補強 ${i+1}/${bands.length}…`,'working');
        const nr=await recognizeBattleNumericStrip(w,panel,bands[i]);
        numericRaw=nr.raw||'';
        row=reconcileBattleRowNumbers(row,nr.row,totalDamage);
        // v0.14.27：救援條件改成「不存在 OR 數學品質仍不足」，而不是只有 row === null。
        // 避免一個勉強被 parser 建立、但數值錯配的低品質 row 阻擋後續更可靠的救援。
        if (!row || battleRowMathQuality(row)<8) {
          setBattleStatus(`數值欄原始灰階救援 ${i+1}/${bands.length}…`,'working');
          const rr=await recognizeBattleNumericStripRawRescue(w,panel,bands[i]);
          if (rr.raw) numericRaw=[numericRaw,`[raw-rescue psm${rr.psm||'?'}] ${rr.raw}`].filter(Boolean).join('\n');
          row=reconcileBattleRowNumbers(row,rr.row,totalDamage);
          if (rr.row && row) row.numericRawRescue=true;
        }
        if (!row || battleRowMathQuality(row)<8) {
          setBattleStatus(`英數專用數值救援 ${i+1}/${bands.length}…`,'working');
          const er=await recognizeBattleNumericStripEngRescue(panel,bands[i]);
          if (er.raw) numericRaw=[numericRaw,`[eng-rescue psm${er.psm||'?'}] ${er.raw}`].filter(Boolean).join('\n');
          row=reconcileBattleRowNumbers(row,er.row,totalDamage);
          if (er.row && row) row.numericEngRescue=true;
        }
        if (!row || battleRowMathQuality(row)<8) {
          setBattleStatus(`整列英數數值救援 ${i+1}/${bands.length}…`,'working');
          const wr=await recognizeBattleNumericWideEngRescue(panel,bands[i]);
          if (wr.raw) numericRaw=[numericRaw,`[wide-eng psm${wr.psm||'?'}] ${wr.raw}`].filter(Boolean).join('\n');
          row=reconcileBattleRowNumbers(row,wr.row,totalDamage);
          if (wr.row && row) row.numericWideEngRescue=true;
        }
        if (!row || battleRowMathQuality(row)<8) {
          setBattleStatus(`數值逐欄救援 ${i+1}/${bands.length}…`,'working');
          const cr=await recognizeBattleNumericColumnsRescue(w,panel,bands[i]);
          const crText=Object.entries(cr.raw||{}).map(([k,v])=>`${k}=${v||'(無)'}`).join(' | ');
          if (crText) numericRaw=[numericRaw,`[column-rescue] ${crText}`].filter(Boolean).join('\n');
          row=reconcileBattleRowNumbers(row,cr.row,totalDamage);
          if (cr.row && row) row.numericColumnsRescue=true;
        }
        // Row-Band Never-Drop：只要畫面結構已經明確偵測到一列，就保留 provisional row。
        // 名稱與橘色占有率仍可在後續獨立辨識；若數值救援依舊失敗，UI 會顯示資料不足而不是讓整列消失。
        if (!row) {
          row={name:'未辨識技能名稱',cumulative:null,max:null,min:null,avg:null,hits:null,uses:null,source:'row-band-provisional',method:'row-band-provisional',layoutScore:-99,numericIncomplete:true};
        }
        await w.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'});
      } else {
        row=reconcileBattleRowNumbers(row,null,totalDamage);
      }

      if (row) {
        row.rowBand={...bands[i]}; row.rowOCRConfidence=Number(ret.data.confidence||0);
        row.iconFingerprint=battleIconFingerprint(battleImage,panel,bands[i]);

        // Uses is optional and therefore must not decide whether the other five
        // numeric columns are accepted. Recover it independently from its fixed ROI.
        if(!Number.isFinite(row.uses)&&Number.isFinite(row.hits)&&row.hits>0) {
          battleTraceCounter('pocr73UsesDashCandidates');
          const pocr73DashHint=Boolean(selectivePaddleRuntime && battlePocr73StructuredUsesDashHint(row));
          const pocr73Skip=Boolean(pocr73DashHint && Number(row.rowOCRConfidence||0)>=55);
          if(pocr73Skip) {
            battleTraceCounter('pocr73UsesDashSkips');
            row.usesOnlyOCR='-';
            row.usesOnlyConfidence=Number(row.rowOCRConfidence||0);
            row.usesOnlyRect=null;
            row.usesDashEvidence=true;
            row.usesDashEvidenceOrigin='structured-row-terminal-dash';
          } else {
            battleTraceCounter('pocr73UsesLegacyRescues');
            if(pocr73DashHint) battleTraceCounter('pocr73UsesDashLowConfidenceLegacy');
            setBattleStatus(`使用次數欄補強 ${i+1}/${bands.length}…`,'working');
            const usesEvidence=await recognizeBattleUsesColumn(w,panel,bands[i],row.hits);
            row.usesOnlyOCR=usesEvidence.raw||'';
            row.usesOnlyConfidence=Number(usesEvidence.confidence||0);
            row.usesOnlyRect=usesEvidence.rect?{...usesEvidence.rect}:null;
            if(Number.isFinite(usesEvidence.value)&&usesEvidence.value>0) {
              row.uses=usesEvidence.value;
              row.numericEvidence=row.numericEvidence||{};
              row.numericEvidence.uses={value:usesEvidence.value,raw:usesEvidence.raw||'',confidence:Number(usesEvidence.confidence||0),origin:'uses-column',direct:true};
            }
          }
        }

        // v0.13.0：Tesseract 與 PP-OCRv5 都是「旁路候選」，不直接覆蓋乾淨的整列 OCR 主名稱。
        // v0.12.8 實測證明：專用 OCR 能救回部分名稱，但也可能把原本較好的名稱改壞。
        // 因此主名稱先維持 v0.12.6 的穩定路徑；專用 OCR 只保存候選，跨不同截圖有一致證據時才可能在 Session 層採用。
        setBattleStatus(`技能名稱專用辨識 ${i+1}/${bands.length}…`,'working');
        const traceImage=Number(battlePerformanceTrace?.currentContext?.imageIndex||0);
        const traceImages=Math.max(1,Number(battlePerformanceTrace?.currentContext?.imageCount||1));
        battleTraceStage('skill-name OCR',0.20+0.62*((traceImage+(i/Math.max(1,bands.length)))/traceImages),{rowIndex:i,rowCount:bands.length});
        const paddlePack=paddleNames?.[i]||null;
        const nameFast=battleDedicatedNameFastPathDecision(row.name,paddlePack,nameFastScope);
        let nameOnly=null;
        if (nameFast.skipAll) {
          battleTraceCounter('dedicatedNameFullSkips');
          battleTraceCounter('dedicatedNameFastPathRows');
          row.nameOnlyOCR=[];
          row.nameOnlyDecision=`p-ocr6-fast:${nameFast.reason}`;
          row.nameOnlyFastPath={...nameFast};
        } else if (selectivePaddleRuntime) {
          // P-OCR34: strict dual-Sia Selective-Paddle route defers PSM6 until the
          // structured-only merged Session identifies which rows actually need it.
          row.nameOnlyOCR=[];
          row.nameOnlyDecision='p-ocr34-deferred-psm6';
          row.nameOnlyDeferred=true;
          battleTraceCounter('namePsm6DeferredRowSkips');
        } else {
          nameOnly=await recognizeBattleNameOnly(w,panel,bands[i],row.name,row.rowOCRConfidence,nameFastScope,paddlePack);
          row.nameOnlyOCR=(nameOnly.candidates||[]).map(x=>({name:x.name,confidence:x.confidence,origin:x.origin,raw:x.raw}));
          row.nameOnlyDecision=nameOnly.decision?.reason||'';
        }
        row.paddleNameOCR=(paddlePack?.candidates||[]).map(c=>({name:c.name,confidence:c.confidence,origin:c.origin||'paddleocr-v5',cropSupport:Number(c.cropSupport||1)}));
        row.paddleOCRDiagnostics=(paddlePack?.diagnostics||[]).map(d=>({key:d.key,variant:d.variant,rect:{...d.rect},candidate:d.candidate?{name:d.candidate.name,confidence:d.candidate.confidence}:null,rescue:Boolean(d.rescue)}));
        row.paddleAdaptiveUsed=Boolean(paddlePack?.adaptiveUsed);
        await w.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'});

        // v0.14.17：真正接到主流程。直接用已偵測的 row band 搜尋橘色占有率，
        // 避免 fixed row index 在不同裁切／縮放下偏移；成功時覆寫 derived / 整列 OCR 的近似值。
        try {
          if (battleStructuredShareFastPathEligible(row,totalDamage)) {
            battleTraceCounter('structuredShareFastPathSkips');
            row.shareOnlyOCR='';
            row.shareOnlyConfidence=Number(row.rowOCRConfidence||0);
            row.shareOnlyRect=null;
            row.shareOnlyPrimaryOCR='';
            row.shareOnlyRescueOCR='';
            row.shareOnlyFastPath='structured-row-consistent';
          } else {
            const expectedShare=(Number.isFinite(totalDamage)&&totalDamage>0&&Number.isFinite(row.cumulative))
              ? row.cumulative/totalDamage*100
              : null;
            const shareOnly=await recognizeBattleShareOnlyFromBand(w,panel,bands[i],expectedShare);
            row.shareOnlyOCR=shareOnly.text||'';
            row.shareOnlyConfidence=Number(shareOnly.confidence||0);
            row.shareOnlyRect=shareOnly.rect?{...shareOnly.rect}:null;
            row.shareOnlyPrimaryOCR=shareOnly.primaryText||'';
            row.shareOnlyRescueOCR=shareOnly.rescueText||'';
            if (Number.isFinite(shareOnly.sharePct) && shareOnly.sharePct>=0 && shareOnly.sharePct<=100) {
              row.sharePct=shareOnly.sharePct;
              row.shareSource=shareOnly.source||'share-band-ocr';
            }
          }
        } catch (_) {}
        await w.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'});

        const cjk=(String(row.name).match(/[\u3400-\u9fff]/g)||[]).length;
        if (cjk<2 || battleNameQuality(row.name)<5 || row.name==='未辨識技能名稱') {
          const labelCanvas=enhanceBattleRectToCanvas(battleLabelRectFromBand(panel,bands[i]),980,1.45);
          if (labelCanvas) {
            const rr=await battleTraceRecognize('general','structured label OCR',()=>w.recognize(labelCanvas),{rowIndex:i,rowCount:bands.length});
            const info=parseBattleRowLabelText(rr.data.text||'');
            if (info.name && battleNameQuality(info.name)>battleNameQuality(row.name)) {
              row.name=info.name; row.nameSource='structured-label-ocr';
            }
            if (!Number.isFinite(row.sharePct) && Number.isFinite(info.sharePct)) { row.sharePct=info.sharePct; row.shareSource='structured-label-ocr'; }
            row.labelOCR=rr.data.text||''; row.labelConfidence=Number(rr.data.confidence||0);
          }
        }
        row.name=normalizeBattleNameDisplay(row.name)||'未辨識技能名稱';
        // 如果所有數值 OCR 都失敗，但橘色占有率已由畫面直接讀到，至少以 Share×Total 保留該列的近似累積傷害。
        // 這只用於防止漏列與完整度診斷；Min/Max/Avg/Hits 缺失時仍會被 battleAssessment 標成『資料不足』，不會進 SkillData 自動校準。
        if ((!Number.isFinite(row.cumulative) || row.cumulative<=0) && Number.isFinite(totalDamage) && totalDamage>0 && Number.isFinite(row.sharePct) && row.sharePct>0 && battleShareSourceIsObserved(row.shareSource)) {
          row.cumulative=totalDamage*row.sharePct/100; row.cumulativeEstimated=true; row.cumulativeSource='Share×Total'; row.numericIncomplete=true;
        }
        row=reconcileBattleRowNumbers(row,null,totalDamage);
        rows.push(row);
      }
      const rec=row?`\n  -> ${row.name} | cum=${row.cumulative}${row.cumulativeEstimated?' (Avg×Hits 修復)':''} max=${row.max} min=${row.min} avg=${row.avg} hits=${row.hits}`:'\n  -> PARSE_FAIL';
      const nameDbg=row?.nameOnlyFastPath?`\n  [名稱 Fast Path] ${row.nameOnlyFastPath.skillName||row.name} · ${row.nameOnlyDecision||'-'}`:(row?.nameOnlyOCR?.length?`\n  [Tesseract 名稱 OCR] ${row.nameOnlyOCR.map(x=>`${x.name} (${Math.round(x.confidence||0)}%)`).join(' | ')} · decision=${row.nameOnlyDecision||'-'}`:'');
      const paddleDbg=row?.paddleNameOCR?.length?`\n  [PP-OCRv5${row.paddleAdaptiveUsed?' Adaptive':''}] ${row.paddleNameOCR.map(x=>`${x.name} (${Math.round(x.confidence||0)}%${Number(x.cropSupport||1)>1?`, crops×${x.cropSupport}`:''})`).join(' | ')}`:'';
      const shareDbg=row?.shareOnlyOCR!==undefined?`\n  [占有率 OCR] ${String(row.shareOnlyOCR||'(無)').trim()} · parsed=${Number.isFinite(row.sharePct)?row.sharePct:'-'} · source=${row.shareSource||'-'}`:'';
      debug.push(`[列 ${i+1}] ${raw.trim()||'(無文字)'}${numericRaw?`\n  [數值補強] ${numericRaw.trim()}`:''}${nameDbg}${paddleDbg}${shareDbg}${rec}`);
    }
    await w.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'});
    return {rows,debug};
  }

  function battleSessionCompleteness(info) {
    const c=Number(info?.parsedCoveragePct);
    if (!Number.isFinite(c)) return {level:'danger',canResearch:false,label:'無法確認完整度',reason:'缺少可用的綜合傷害，暫不產生技能資料待補清單。'};
    if (c>=98) return {level:'ok',canResearch:true,label:'完整',reason:`已解析 ${c.toFixed(2)}% 戰鬥傷害。`};
    if (c>=95) return {level:'warn',canResearch:true,label:'可用／少量缺漏',reason:`已解析 ${c.toFixed(2)}%；仍可能漏掉少量低占比技能。`};
    if (c>=90) return {level:'warn',canResearch:true,label:'部分完整',reason:`已解析 ${c.toFixed(2)}%；可先建立高占比清單，但建議補齊缺頁。`};
    return {level:'danger',canResearch:false,label:'Battle Session 不完整',reason:`只解析 ${c.toFixed(2)}% 戰鬥傷害，低於 90%；暫停 SkillData 待補清單，先修正漏頁／漏列。`};
  }


  // v0.11.3：完整表格 OCR 對「技能名稱」不友善（左側同時有圖示、橘色佔有率、藍色進度條）。
  // 因此先利用與角色能力值相同的深藍標題列 Anchor 找到戰鬥分析視窗，
  // 再針對每一列的「技能名稱＋佔有率」做小區域高倍率第二 OCR；數值主欄仍沿用原本表格 parser。
  function clipBattleRectForImage(r,sourceImage=battleImage) {
    if (!sourceImage) return {x:0,y:0,w:1,h:1};
    const x=Math.max(0,Math.round(r.x)), y=Math.max(0,Math.round(r.y));
    const x2=Math.min(sourceImage.naturalWidth,Math.round(r.x+r.w));
    const y2=Math.min(sourceImage.naturalHeight,Math.round(r.y+r.h));
    return {x,y,w:Math.max(1,x2-x),h:Math.max(1,y2-y)};
  }

  function clipBattleRect(r) { return clipBattleRectForImage(r,battleImage); }

  function enhanceBattleRectToCanvas(rect,targetWidth=900,contrast=1.42) {
    if (!battleImage) return null;
    const scale=Math.max(2.2,Math.min(7,targetWidth/Math.max(1,rect.w)));
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(rect.w*scale));
    c.height=Math.max(1,Math.round(rect.h*scale));
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(battleImage,rect.x,rect.y,rect.w,rect.h,0,0,c.width,c.height);
    const im=ctx.getImageData(0,0,c.width,c.height), d=im.data;
    let min=255,max=0;
    for (let i=0;i<d.length;i+=4) {
      const g=Math.round(.299*d[i]+.587*d[i+1]+.114*d[i+2]);
      min=Math.min(min,g); max=Math.max(max,g);
      d[i]=d[i+1]=d[i+2]=g;
    }
    const span=Math.max(42,max-min);
    for (let i=0;i<d.length;i+=4) {
      let g=(d[i]-min)*255/span;
      g=Math.max(0,Math.min(255,(g-128)*contrast+128));
      d[i]=d[i+1]=d[i+2]=g;
    }
    ctx.putImageData(im,0,0);
    return c;
  }

  function battleRowLabelRect(panel,index) {
    const W=panel.w;
    // 實測戰鬥分析表格：第一技能列約在 headerBottom + 0.095W，列高約 0.070W。
    // 這是「戰鬥分析視窗內比例」，不是整張螢幕解析度比例。
    return clipBattleRect({
      x:panel.x + W*0.088,
      y:panel.headerBottom + W*(0.093 + index*0.070),
      w:W*0.155,
      h:W*0.069
    });
  }

  function battleShareSearchRectFromBand(panel,band) {
    const W=panel.w;
    return clipBattleRect({
      x:panel.x+W*0.105,
      y:Math.max(panel.headerBottom,band.top-W*0.004),
      w:W*0.105,
      h:(band.bottom-band.top)+W*0.026
    });
  }

  function battleShareRectFromBand(panel,band) {
    if (!battleImage || !panel || !band) return null;
    const search=battleShareSearchRectFromBand(panel,band);
    const c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(search.w)); c.height=Math.max(1,Math.round(search.h));
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.drawImage(battleImage,search.x,search.y,search.w,search.h,0,0,c.width,c.height);
    const d=ctx.getImageData(0,0,c.width,c.height).data;
    let minX=c.width,minY=c.height,maxX=-1,maxY=-1,count=0;
    for (let y=0;y<c.height;y++) for (let x=0;x<c.width;x++) {
      const i=(y*c.width+x)*4, r=d[i],g=d[i+1],b=d[i+2];
      const orange=(r>=165 && r-g>=24 && r-b>=38 && g<=220 && b<=205);
      if (!orange) continue;
      count++; minX=Math.min(minX,x); maxX=Math.max(maxX,x); minY=Math.min(minY,y); maxY=Math.max(maxY,y);
    }
    if (count<18 || maxX<minX || maxY<minY) return null;
    const padX=Math.max(3,Math.round(panel.w*0.004));
    const padY=Math.max(2,Math.round(panel.w*0.003));
    return clipBattleRect({
      x:search.x+minX-padX,
      y:search.y+minY-padY,
      w:(maxX-minX+1)+padX*2,
      h:(maxY-minY+1)+padY*2
    });
  }

  function battleRowShareRect(panel,index) {
    const label=battleRowLabelRect(panel,index);
    // Battle Analysis 的橘色占有率固定在技能名稱下方。用 label rect 的相對位置，
    // 可同時支援 PC / 手機與不同裁切比例。
    return clipBattleRect({
      x:label.x + label.w*0.12,
      y:label.y + label.h*0.43,
      w:label.w*0.62,
      h:label.h*0.38
    });
  }

  function enhanceBattleShareRectToCanvas(rect,targetWidth=560) {
    if (!battleImage || !rect) return null;
    const c=document.createElement('canvas');
    const scale=Math.max(1,targetWidth/Math.max(1,rect.w));
    c.width=Math.max(1,Math.round(rect.w*scale));
    c.height=Math.max(1,Math.round(rect.h*scale));
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(battleImage,rect.x,rect.y,rect.w,rect.h,0,0,c.width,c.height);
    const im=ctx.getImageData(0,0,c.width,c.height),d=im.data;
    // 主路徑沿用 v0.14.16，避免已成功列退步。
    for (let i=0;i<d.length;i+=4) {
      const r=d[i],g=d[i+1],b=d[i+2];
      const orange=(r>=175 && r-g>=28 && r-b>=45 && g<=210 && b<=190);
      const v=orange?0:255;
      d[i]=d[i+1]=d[i+2]=v; d[i+3]=255;
    }
    ctx.putImageData(im,0,0);
    return c;
  }

  function enhanceBattleShareRectToCanvasRescue(rect) {
    if (!battleImage || !rect) return null;
    // v0.14.17：先在原始像素上做色彩分離，再只放大約 4 倍。
    // 這可避免先放大再 threshold 時把 7 / 0 / 5 的細筆畫吃掉或黏在一起。
    const native=document.createElement('canvas');
    native.width=Math.max(1,Math.round(rect.w));
    native.height=Math.max(1,Math.round(rect.h));
    const nctx=native.getContext('2d',{willReadFrequently:true});
    nctx.drawImage(battleImage,rect.x,rect.y,rect.w,rect.h,0,0,native.width,native.height);
    const im=nctx.getImageData(0,0,native.width,native.height),d=im.data;
    for (let i=0;i<d.length;i+=4) {
      const r=d[i],g=d[i+1],b=d[i+2];
      // 比主路徑更寬鬆，但仍要求紅色優勢；保留遊戲字型細小的抗鋸齒橘色像素。
      const orange=(r>=130 && r-g>=12 && r-b>=20 && (r>g*1.06 || r-b>35));
      const v=orange?0:255;
      d[i]=d[i+1]=d[i+2]=v; d[i+3]=255;
    }
    nctx.putImageData(im,0,0);

    const pad=20,scale=4;
    const out=document.createElement('canvas');
    out.width=native.width*scale+pad*2;
    out.height=native.height*scale+pad*2;
    const octx=out.getContext('2d',{willReadFrequently:true});
    octx.fillStyle='#fff'; octx.fillRect(0,0,out.width,out.height);
    octx.imageSmoothingEnabled=true;
    try { octx.imageSmoothingQuality='high'; } catch (_) {}
    octx.drawImage(native,pad,pad,native.width*scale,native.height*scale);
    return out;
  }

  function battleShareExpectedTolerance(expectedShare) {
    const e=Number(expectedShare);
    // Battle UI share is displayed to 0.01 percentage point.  A dedicated OCR
    // result that differs from cumulativeDamage / totalDamage by >0.05 pp is
    // treated as a digit-conflict and must go through rescue/fallback instead
    // of silently overriding the redundant damage evidence.  The 0.05 pp
    // window intentionally still preserves the historical 19.91 vs 19.87
    // rounded-display case (0.04 pp), while rejecting 8.71 vs 8.7668 (0.0568 pp).
    return Number.isFinite(e)?0.05:Infinity;
  }

  function battleShareCandidatePlausible(value,expectedShare) {
    const v=Number(value),e=Number(expectedShare);
    if (!Number.isFinite(v) || v<0 || v>100) return false;
    if (!Number.isFinite(e) || e<0 || e>100) return true;
    return Math.abs(v-e)<=battleShareExpectedTolerance(e);
  }

  function parseBattleShareOnlyText(text) {
    const raw=String(text||'').normalize('NFKC').replace(/[,，]/g,'.').replace(/\s+/g,' ').trim();
    if (!raw) return null;
    const matches=[...raw.matchAll(/(\d{1,2}(?:\.\d{1,2})?)\s*%?/g)]
      .map(m=>Number(m[1])).filter(n=>Number.isFinite(n)&&n>=0&&n<=100);
    if (!matches.length) return null;
    // Battle Analysis 單列占有率通常是帶兩位小數；若 OCR 同時看到雜訊數字，
    // 優先採用第一個合理的小數值。
    const decimal=matches.find(n=>Math.abs(n-Math.round(n))>1e-6);
    return Number.isFinite(decimal)?decimal:matches[0];
  }

  async function recognizeBattleShareRect(w,rect,expectedShare=null) {
    const canvas=enhanceBattleShareRectToCanvas(rect,560);
    if (!canvas) return {sharePct:null,text:'',confidence:0,rect:null,source:null};
    await w.setParameters({
      tessedit_pageseg_mode:'7',
      preserve_interword_spaces:'1',
      tessedit_char_whitelist:'0123456789.%'
    });
    const ret=await battleTraceRecognize('general','share OCR primary',()=>w.recognize(canvas));
    const primary={
      sharePct:parseBattleShareOnlyText(ret.data.text||''),
      text:ret.data.text||'',
      confidence:Number(ret.data.confidence||0),
      rect,
      source:'share-band-ocr'
    };
    if (battleShareCandidatePlausible(primary.sharePct,expectedShare)) return primary;

    // v0.14.17：只有主 OCR 缺值，或和累積傷害÷總傷害差距明顯時才跑第二次 OCR，
    // 避免每一列都增加成本。PSM 8 對單一「xx.xx%」字串的 7 / 0 / 5 比 PSM 7 更穩。
    const rescueCanvas=enhanceBattleShareRectToCanvasRescue(rect);
    if (!rescueCanvas) return primary;
    await w.setParameters({
      tessedit_pageseg_mode:'8',
      preserve_interword_spaces:'1',
      tessedit_char_whitelist:'0123456789.%'
    });
    const rr=await battleTraceRecognize('general','share OCR rescue',()=>w.recognize(rescueCanvas));
    const rescue={
      sharePct:parseBattleShareOnlyText(rr.data.text||''),
      text:rr.data.text||'',
      confidence:Number(rr.data.confidence||0),
      rect,
      source:'share-band-ocr-rescue',
      primaryText:primary.text,
      primarySharePct:primary.sharePct,
      primaryConfidence:primary.confidence
    };
    if (battleShareCandidatePlausible(rescue.sharePct,expectedShare)) return rescue;

    // 兩路都不可信時不要把錯 OCR 偽裝成精確 UI 值；回傳 null，後續明確使用 derived 估算。
    return {
      sharePct:null,
      text:[primary.text,rescue.text].filter(Boolean).join(' | '),
      confidence:Math.max(primary.confidence,rescue.confidence),
      rect,
      source:null,
      primaryText:primary.text,
      rescueText:rescue.text
    };
  }

  async function recognizeBattleShareOnlyFromBand(w,panel,band,expectedShare=null) {
    const rect=battleShareRectFromBand(panel,band);
    if (!rect) return {sharePct:null,text:'',confidence:0,rect:null,source:null};
    return recognizeBattleShareRect(w,rect,expectedShare);
  }

  // 舊固定 index crop 僅保留相容／debug；正式 row pipeline 使用 band-based 動態 crop。
  async function recognizeBattleShareOnly(w,panel,index,expectedShare=null) {
    return recognizeBattleShareRect(w,battleRowShareRect(panel,index),expectedShare);
  }

  function battleNameQuality(name) {
    const t=String(name||'').trim();
    if (!t) return -99;
    const cjk=(t.match(/[\u3400-\u9fff]/g)||[]).length;
    const latin=(t.match(/[A-Za-z]/g)||[]).length;
    const roman=(t.match(/(?:^|[\s\-])(?:I|II|III|IV|V|VI)(?:$|[\s\-])/g)||[]).length;
    const weird=(t.match(/[#@￥$%&*?]/g)||[]).length;
    let score=cjk*2+Math.min(4,latin)+roman*3-weird*5;
    if (t.length>=2 && t.length<=28) score+=3;
    if (/戰鬥分析|佔有率|累積傷害|最大傷害|最小傷害|平均傷害|打擊次數/.test(t)) score-=20;
    if (!/[\p{L}]/u.test(t)) score-=20;
    return score;
  }

  function parseBattleRowLabelText(text) {
    const raw=String(text||'').replace(/\r/g,'').replace(/[｜|]/g,' ').trim();
    if (!raw) return {name:'',sharePct:null};
    const lines=raw.split('\n').map(x=>x.replace(/\s+/g,' ').trim()).filter(Boolean);
    let sharePct=null;
    for (const line of lines) {
      const pm=line.match(/(\d{1,3}(?:\.\d+)?)\s*[%％﹪]/);
      if (pm) {
        const n=Number(pm[1]);
        if (Number.isFinite(n) && n>=0 && n<=100) { sharePct=n; break; }
      }
    }
    // 容忍專用 OCR 把 % 漏掉：只在小區域內、且 0~100 的小數才當佔有率候選。
    if (!Number.isFinite(sharePct)) {
      const nums=[...raw.matchAll(/(?:^|\s)(\d{1,3}(?:\.\d+)?)(?=\s|$)/g)].map(m=>Number(m[1])).filter(n=>Number.isFinite(n)&&n>=0&&n<=100);
      if (nums.length) sharePct=nums[0];
    }

    const candidates=[];
    for (const line0 of lines) {
      let line=line0
        .replace(/\d{1,3}(?:\.\d+)?\s*[%％﹪]/g,' ')
        .replace(/\d[\d,]*(?:\.\d+)?\s*[KMBT]/gi,' ')
        .replace(/^[^\p{L}\p{N}]+/u,' ')
        .replace(/[\s·•:：]+$/g,' ')
        .replace(/\s+/g,' ')
        .trim();
      if (!line) continue;
      if (/^\d+(?:\.\d+)?$/.test(line)) continue;
      if (/戰鬥分析|佔有率|累積傷害|最大傷害|最小傷害|平均傷害|打擊次數|使用次數/.test(line)) continue;
      candidates.push(line);
    }
    candidates.sort((a,b)=>battleNameQuality(b)-battleNameQuality(a));
    return {name:candidates[0]||'',sharePct};
  }

  async function rescueBattleRowLabels(w,rows) {
    if (!battleImage || !rows?.length) return {rows,panel:null,rescued:0};
    const panel=detectAbilityPanel(battleImage);
    // 戰鬥分析標題列通常非常寬；若抓到的小區域不是主視窗，就不要硬套座標。
    if (!panel || panel.w < battleImage.naturalWidth*0.55) return {rows,panel:null,rescued:0};
    let rescued=0;
    for (let i=0;i<rows.length;i++) {
      const rect=battleRowLabelRect(panel,i);
      const canvas=enhanceBattleRectToCanvas(rect,980,1.46);
      if (!canvas) continue;
      setBattleStatus(`技能名稱補強 ${i+1}/${rows.length}…`,'working');
      await w.setParameters({ tessedit_pageseg_mode:'6', preserve_interword_spaces:'1', tessedit_char_whitelist:'' });
      const ret=await battleTraceRecognize('general','legacy skill-label rescue',()=>w.recognize(canvas),{rowIndex:i,rowCount:rows.length});
      const info=parseBattleRowLabelText(ret.data.text||'');
      const oldName=rows[i].name;
      if (info.name && battleNameQuality(info.name) >= battleNameQuality(oldName)) {
        rows[i].name=info.name;
        rows[i].nameSource='skill-column-ocr';
        rescued++;
      }
      if (Number.isFinite(info.sharePct) && info.sharePct>=0 && info.sharePct<=100) {
        rows[i].sharePct=info.sharePct;
        rows[i].shareSource='skill-column-ocr';
      }
      rows[i].labelOCR=ret.data.text||'';
      rows[i].labelConfidence=Number(ret.data.confidence||0);

      // v0.14.15：占有率再用橘色數字專用 crop 獨立 OCR。
      // 這不是由 rounded M/B 累積傷害反推，因此可保留遊戲畫面真正顯示的 19.91 / 10.59 / 15.98 等值。
      try {
        const shareOnly=await recognizeBattleShareOnly(w,panel,i);
        rows[i].shareOnlyOCR=shareOnly.text;
        rows[i].shareOnlyConfidence=shareOnly.confidence;
        if (Number.isFinite(shareOnly.sharePct) && shareOnly.sharePct>=0 && shareOnly.sharePct<=100) {
          rows[i].sharePct=shareOnly.sharePct;
          rows[i].shareSource='share-column-ocr';
        }
      } catch (_) {
        // 專用 share OCR 是補強層；失敗時保留原本 label OCR / derived fallback。
      }
    }
    // share-only OCR 會暫時設定數字 whitelist；離開前恢復，避免污染後續技能名稱 OCR。
    try { await w.setParameters({tessedit_char_whitelist:'',tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'}); } catch (_) {}
    return {rows,panel,rescued};
  }

  function setBattleRecognitionBusy(busy) {
    battleRecognitionRunning=Boolean(busy);
    if (els.battleFileInput) els.battleFileInput.disabled=Boolean(busy);
    els.battleDropZone?.classList.toggle('battle-busy',Boolean(busy));
    if (els.battleRecognizeBtn) els.battleRecognizeBtn.disabled=Boolean(busy) || !jobSelectionReady() || !battleImages.length;
  }

  function battleRunStaleError() {
    const err=new Error('Battle Session run superseded');
    err.code='BATTLE_RUN_STALE';
    return err;
  }

  function assertBattleRunCurrent(runSerial,datasetRevision) {
    if (runSerial!==battleRecognitionRunSerial || datasetRevision!==battleDatasetRevision) throw battleRunStaleError();
  }

  function battleHardSessionCompatibility(items) {
    const valid=(items||[]).filter(Boolean);
    const totals=valid.map(x=>Number(x.meta?.totalDamage)).filter(Number.isFinite).filter(x=>x>0);
    const times=valid.map(x=>String(x.meta?.battleTime||'').trim()).filter(Boolean);
    const modes=valid.map(x=>String(x.meta?.mode||'').trim()).filter(Boolean);
    const reasons=[];
    if (totals.length>=2) {
      const sorted=[...totals].sort((a,b)=>a-b);
      const median=sorted[Math.floor(sorted.length/2)];
      const worst=Math.max(...totals.map(x=>relativeDiff(x,median)));
      // 同一場 Battle Analysis 的綜合傷害在每張截圖應一致；8% 已遠大於顯示 rounding/OCR 可接受範圍。
      if (worst>0.08) reasons.push(`不同圖片的綜合傷害差異過大（最大偏差 ${(worst*100).toFixed(1)}%）`);
    }
    if (modes.length>=2 && new Set(modes).size>1) reasons.push('BOSS／ALL 模式不一致');
    // 單獨的時間 OCR 偶爾可能誤讀，因此只有在綜合傷害也出現明顯差異時才把時間差當成硬錯誤。
    if (times.length>=2 && new Set(times).size>1 && reasons.some(x=>x.includes('綜合傷害'))) reasons.push('戰鬥時間也不一致');
    return {ok:!reasons.length,reasons};
  }

  function battleMergedCoverageSuspicious(merged) {
    return Number.isFinite(merged?.parsedCoveragePct) && Number(merged.parsedCoveragePct)>102;
  }

  function loadBattleImageObject(file,index) {
    return new Promise((resolve,reject)=>{
      const startedAt=performance.now();
      const url=URL.createObjectURL(file);
      const img=new Image();
      img.onload=()=>{ URL.revokeObjectURL(url); battleDecodeTimings.push({imageIndex:index,imageName:file.name||`截圖 ${index+1}`,elapsedMs:performance.now()-startedAt,width:img.naturalWidth,height:img.naturalHeight}); resolve({id:`battle-${Date.now()}-${index}`,file,name:file.name||`截圖 ${index+1}`,img,status:'loaded',rows:[],meta:null,rawText:'',rescued:0,error:'',sourceWidth:img.naturalWidth,sourceHeight:img.naturalHeight,normalization:null}); };
      img.onerror=()=>{ URL.revokeObjectURL(url); reject(new Error(`${file.name||`第 ${index+1} 張`} 圖片讀取失敗`)); };
      img.src=url;
    });
  }

  function setActiveBattleFile(index) {
    if (!battleImages.length) return;
    battleActiveFileIndex=Math.max(0,Math.min(battleImages.length-1,Number(index)||0));
    battleImage=battleImages[battleActiveFileIndex].img;
    drawBattlePreview();
    els.battlePreviewWrap?.classList.remove('hidden');
    renderBattleFileList();
  }

  function renderBattleFileList() {
    if (!els.battleFileList) return;
    if (!battleImages.length) { els.battleFileList.innerHTML=''; return; }
    els.battleFileList.innerHTML=battleImages.map((item,i)=>{
      const state=item.status==='done'?'ok':(item.status==='error'?'danger':(item.status==='working'?'working':'neutral'));
      const dim=item.sourceWidth&&item.sourceHeight?`${item.sourceWidth}×${item.sourceHeight}`:'';
      const detail=item.status==='done'?`${item.rows.length} 列 · ${dim}`:(item.status==='error'?'失敗':(dim||'等待'));
      return `<button type="button" class="battle-file-chip ${state} ${i===battleActiveFileIndex?'active':''}" data-battle-file-index="${i}"><span>${i+1}</span><b>${escapeHtml(item.name)}</b><small>${detail}</small></button>`;
    }).join('');
    els.battleFileList.querySelectorAll('[data-battle-file-index]').forEach(btn=>btn.addEventListener('click',()=>setActiveBattleFile(Number(btn.dataset.battleFileIndex))));
  }

  function battlePairImageFiles(fileList) {
    return [...(fileList||[])].filter(file=>file?.type?.startsWith('image/')).slice(0,BATTLE_MAX_IMAGES);
  }

  function setBattlePairStatus(text,state='neutral') {
    if (!els.battlePairStatus) return;
    els.battlePairStatus.className=`battle-pair-status ${state}`;
    els.battlePairStatus.textContent=text;
  }

  function renderBattlePairUploader() {
    const fileText=(files,empty)=>files.length?`已選 ${files.length} 張：${files.map(f=>f.name||'圖片').join('、')}`:empty;
    if (els.battleBaselinePairFiles) els.battleBaselinePairFiles.textContent=fileText(battlePairBaselineFiles,'尚未選擇圖片');
    if (els.battleBurstPairFiles) els.battleBurstPairFiles.textContent=fileText(battlePairBurstFiles,'尚未選擇圖片');
    els.battleBaselinePairDropZone?.classList.toggle('has-files',battlePairBaselineFiles.length>0);
    els.battleBurstPairDropZone?.classList.toggle('has-files',battlePairBurstFiles.length>0);
    if (els.battlePairAnalyzeBtn) {
      const base=Boolean(battlePairBaselineFiles.length),burst=Boolean(battlePairBurstFiles.length),jobReady=jobSelectionReady();
      els.battlePairAnalyzeBtn.disabled=battlePairWorkflowRunning||!jobReady||(!base&&!burst);
      els.battlePairAnalyzeBtn.textContent=battlePairWorkflowRunning?'正在分析…':!jobReady?'請先選擇職業':base&&burst?'分析兩場':base?'分析無增傷基準':'分析完整爆發';
    }
    if (els.battlePairResetBtn) els.battlePairResetBtn.disabled=battlePairWorkflowRunning||(!battlePairBaselineFiles.length&&!battlePairBurstFiles.length);
  }

  function setBattlePairFiles(role,fileList) {
    if (battlePairWorkflowRunning) return;
    const files=battlePairImageFiles(fileList);
    if (!files.length && fileList?.length) {
      setBattlePairStatus('請選擇 PNG、JPG 或 WEBP 圖片。','warn');
      return;
    }
    if (role==='baseline') battlePairBaselineFiles=files;
    else battlePairBurstFiles=files;
    renderBattlePairUploader();
    const base=battlePairBaselineFiles.length,burst=battlePairBurstFiles.length;
    setBattlePairStatus(base&&burst
      ? `兩場都已準備：無增傷 ${base} 張、完整爆發 ${burst} 張。可以一次開始分析。`
      : base ? `無增傷基準已選 ${base} 張。可直接分析，或再選完整爆發後一次完成兩場。`
      : burst ? `完整爆發已選 ${burst} 張。可直接分析；若要提高卡頂判定可信度，也可以補上無增傷基準。`
      : '可以同時準備兩場圖片，再一次開始分析；也可以只分析其中一場。','neutral');
  }

  function resetBattlePairFiles(clearResults=false) {
    if (battlePairWorkflowRunning) return;
    if(clearResults){clearBattleAnalysis({clearCalibration:true});clearNoBurstBaseline();battleCalibration=null;if(els.uncappedMiddle)els.uncappedMiddle.value='';}
    battlePairBaselineFiles=[]; battlePairBurstFiles=[];
    if (els.battleBaselinePairInput) els.battleBaselinePairInput.value='';
    if (els.battleBurstPairInput) els.battleBurstPairInput.value='';
    renderBattlePairUploader();
    setBattlePairStatus(clearResults?'已清除戰鬥分析、無增傷基準及已選圖片；角色能力保留。':'已清除尚未分析的圖片。','neutral');
  }

  function battlePairCurrentSessionReady(requireResearch=true) {
    if(!battleParsedRows.length) return false;
    if(!requireResearch) return true;
    const completeness=battleSessionInfo?.completeness || battleSessionCompleteness(battleSessionInfo);
    return Boolean(completeness?.canResearch);
  }

  function battlePairInstantScrollTo(y) {
    const root=document.documentElement;
    const body=document.body;
    const prevRootBehavior=root?.style?.scrollBehavior||'';
    const prevBodyBehavior=body?.style?.scrollBehavior||'';
    // `behavior:auto` still follows CSS `scroll-behavior:smooth`. Temporarily
    // force CSSOM scrolling to be immediate so an internal Battle transition
    // cannot start a visible smooth-scroll animation on mobile browsers.
    if (root) root.style.scrollBehavior='auto';
    if (body) body.style.scrollBehavior='auto';
    try { window.scrollTo(0,Math.max(0,Number(y)||0)); }
    finally {
      if (root) root.style.scrollBehavior=prevRootBehavior;
      if (body) body.style.scrollBehavior=prevBodyBehavior;
    }
  }

  function beginBattlePairLayoutGuard() {
    if (battlePairLayoutGuard) return battlePairLayoutGuard;
    const target=els.battleRows?.closest?.('.battle-result-column')||els.battleRows?.parentElement||null;
    const root=document.scrollingElement||document.documentElement;
    const body=document.body;
    const rect=target?.getBoundingClientRect?.()||null;
    const height=Math.max(0,Number(rect?.height||target?.offsetHeight||0));
    const documentHeight=Math.max(0,Number(root?.scrollHeight||document.documentElement?.scrollHeight||body?.scrollHeight||0));
    const lockedScrollY=Number(window.scrollY||root?.scrollTop||0);
    battlePairLayoutGuard={
      target,
      previousMinHeight:target?.style?.minHeight||'',
      height,
      root,
      body,
      documentHeight,
      lockedScrollY,
      previousBodyMinHeight:body?.style?.minHeight||'',
      previousRootOverflowAnchor:document.documentElement?.style?.overflowAnchor||'',
      previousBodyOverflowAnchor:body?.style?.overflowAnchor||''
    };
    if (target && height>0) target.style.minHeight=`${Math.ceil(height)}px`;
    // Keep the whole page at least as tall as it was when the dual workflow
    // started. This prevents scrollTop from being clamped while the baseline
    // DOM is intentionally headless/cleared before Full Burst is rendered.
    if (body && documentHeight>0) body.style.minHeight=`${Math.ceil(documentHeight)}px`;
    if (document.documentElement) document.documentElement.style.overflowAnchor='none';
    if (body) body.style.overflowAnchor='none';
    if (battlePairPerformanceReport) {
      battlePairPerformanceReport.layoutGuards=(battlePairPerformanceReport.layoutGuards||[]).concat([{event:'begin',height,documentHeight,lockedScrollY,atMs:performance.now()-battlePairPerformanceReport.startedAt}]);
    }
    return battlePairLayoutGuard;
  }

  function endBattlePairLayoutGuard() {
    const guard=battlePairLayoutGuard;
    if (!guard) return;
    const beforeY=Number(window.scrollY||document.documentElement?.scrollTop||0);
    if (guard.target) guard.target.style.minHeight=guard.previousMinHeight;
    if (guard.body) guard.body.style.minHeight=guard.previousBodyMinHeight;
    if (document.documentElement) document.documentElement.style.overflowAnchor=guard.previousRootOverflowAnchor;
    if (guard.body) guard.body.style.overflowAnchor=guard.previousBodyOverflowAnchor;
    battlePairLayoutGuard=null;
    const afterY=Number(window.scrollY||0);
    if (battlePairPerformanceReport) {
      battlePairPerformanceReport.layoutGuards=(battlePairPerformanceReport.layoutGuards||[]).concat([{event:'end',beforeY,afterY,correction:afterY-beforeY,atMs:performance.now()-battlePairPerformanceReport.startedAt}]);
    }
  }

  function battlePairStableScrollSync(name,work) {
    const beforeY=Number(window.scrollY||document.documentElement?.scrollTop||0);
    const result=battlePairPerfSync(name,work);
    const afterWorkY=Number(window.scrollY||document.documentElement?.scrollTop||0);
    let correction=0;
    // P-OCR12: preserve the viewport's absolute scroll position during internal
    // dual-Battle DOM transitions. The old anchor-top compensation used
    // scrollBy(delta); with the site's smooth-scroll CSS that compensation was
    // itself the ~970 px animated jump seen after baseline save.
    if (battlePairWorkflowRunning && battlePairLayoutGuard && Math.abs(afterWorkY-beforeY)>1) {
      battlePairInstantScrollTo(beforeY);
      correction=Number(window.scrollY||0)-afterWorkY;
    }
    if (battlePairPerformanceReport) {
      battlePairPerformanceReport.scrollStability=(battlePairPerformanceReport.scrollStability||[]).concat([{name,beforeY,afterY:Number(window.scrollY||0),delta:correction,rawDelta:afterWorkY-beforeY}]);
    }
    return result;
  }

  async function runBattlePairWorkflow() {
    if (battlePairWorkflowRunning) return false;
    if (!jobSelectionReady()) { setBattlePairStatus('請先在頁面上方選擇職業，再開始戰鬥分析。','warn'); return false; }
    const storage=window.GMSMPlayerStorageV01;
    if(storage?.whenReady && !storage.isReady?.()){
      setBattlePairStatus('正在同步角色存檔與六轉資料，完成後會自動開始分析…','working');
      await storage.whenReady();
      if (!jobSelectionReady()) { setBattlePairStatus('角色存檔同步後職業尚未確認，請先選擇職業再分析。','warn'); return false; }
    }
    const baselineFiles=[...battlePairBaselineFiles],burstFiles=[...battlePairBurstFiles];
    if (!baselineFiles.length && !burstFiles.length) return false;
    if (baselineFiles.length && targetDefensePctValue()===null) {
      setBattlePairStatus('建立無增傷基準前，請先在上方「計算目標」填入這次 BOSS 的防禦率。未知不能當成 0%。','warn');
      return false;
    }
    if (baselineFiles.length && burstFiles.length) {
      const fp=files=>files.map(f=>`${f.name||''}:${Number(f.size||0)}:${Number(f.lastModified||0)}`).sort().join('|');
      if (fp(baselineFiles)===fp(burstFiles)) {
        setBattlePairStatus('左右兩邊目前選到相同圖片。無增傷基準與完整爆發應該是兩場不同的戰鬥分析。','warn');
        return false;
      }
    }
    beginBattlePairPerformanceReport(baselineFiles.length,burstFiles.length);
    battlePairFrozenContext=(baselineFiles.length&&burstFiles.length)?createBattlePairFrozenContext():null;
    battlePairWorkflowRunning=true;
    renderBattlePairUploader();
    // Start the layout/scroll guard before the first destructive clear so the
    // viewport stays stable for the entire two-battle transaction, not only
    // for the baseline→burst midpoint.
    if (baselineFiles.length && burstFiles.length) beginBattlePairLayoutGuard();
    const setStage=(text,state='working')=>{
      if (battlePairPerformanceReport) battlePairPerformanceReport.currentStage=text;
      setBattlePairStatus(text,state);
    };
    try {
      if (baselineFiles.length) {
        setStage(`步驟 1/2：正在分析無增傷基準（${baselineFiles.length} 張）…`);
        battlePairStableScrollSync('baseline: clear prior session',()=>clearBattleAnalysis({clearCalibration:true}));
        await battlePairPerfPhase('baseline: load/decode images',()=>loadBattleFiles(baselineFiles));
        if (!battleImages.length) throw new Error('無增傷基準圖片載入失敗。');
        if (battlePairPerformanceReport) { battlePairPerformanceReport.currentStage='baseline: OCR + parse + resolve + render'; battlePairScrollSnapshot('baseline: OCR + parse + resolve + render: before'); }
        const baselineOcrStarted=performance.now();
        battlePairBaselineHeadless=Boolean(burstFiles.length);
        try { await recognizeBattleAnalysis(); }
        finally { battlePairBaselineHeadless=false; }
        if (battlePairPerformanceReport) {
          const elapsedMs=performance.now()-baselineOcrStarted;
          battlePairPerformanceReport.phases.push({name:'baseline: OCR + parse + resolve + render',elapsedMs});
          battlePairScrollSnapshot('baseline: OCR + parse + resolve + render: after',{elapsedMs});
          battlePairPerformanceReport.sessions.baseline=cloneTrace(battlePerformanceTrace);
        }
        if (!battlePairCurrentSessionReady()) throw new Error('無增傷基準辨識未達可保存條件；請先確認左側圖片或 BOSS無視防禦率。');
        let baselineSaved=false;
        battlePairDeferBaselineRefresh=Boolean(burstFiles.length);
        try { baselineSaved=battlePairPerfSync('baseline: save evidence',()=>saveCurrentBattleAsNoBurstBaseline()); }
        finally { battlePairDeferBaselineRefresh=false; }
        if (!baselineSaved) throw new Error('無增傷基準未能保存；請確認職業、資料完整度與 BOSS無視防禦率。');
        // A baseline is Evidence only.  Do not leave the just-saved baseline as
        // the active FULL_BURST universe when the user has not supplied a burst.
        // P-OCR10: if a burst immediately follows, freeze the result-column height
        // across the clear/load transition so mobile browser scroll anchoring does
        // not jump to a different section while the baseline DOM disappears.
        battlePairStableScrollSync('baseline: clear active session after save',()=>clearBattleAnalysis({clearCalibration:true}));
        setStage(burstFiles.length?'無增傷基準已保存；開始分析完整爆發…':'✓ 無增傷基準已完成並保存。','ok');
      }
      if (burstFiles.length) {
        setStage(`正在分析完整爆發（${burstFiles.length} 張）…`);
        // Baseline+Burst already cleared the active session immediately after
        // saving the baseline. Avoid a second redundant destructive clear.
        if (baselineFiles.length) battlePairPerfSync('burst: clear prior session',()=>{});
        else battlePairStableScrollSync('burst: clear prior session',()=>clearBattleAnalysis({clearCalibration:true}));
        await battlePairPerfPhase('burst: load/decode images',()=>loadBattleFiles(burstFiles));
        if (!battleImages.length) throw new Error('完整爆發圖片載入失敗。');
        if (battlePairPerformanceReport) { battlePairPerformanceReport.currentStage='burst: OCR + parse + resolve + render'; battlePairScrollSnapshot('burst: OCR + parse + resolve + render: before'); }
        const burstOcrStarted=performance.now();
        await recognizeBattleAnalysis();
        if (battlePairPerformanceReport) {
          const elapsedMs=performance.now()-burstOcrStarted;
          battlePairPerformanceReport.phases.push({name:'burst: OCR + parse + resolve + render',elapsedMs});
          battlePairScrollSnapshot('burst: OCR + parse + resolve + render: after',{elapsedMs});
          battlePairPerformanceReport.sessions.burst=cloneTrace(battlePerformanceTrace);
        }
        if (!battlePairCurrentSessionReady(false)) throw new Error('完整爆發沒有解析出可用傷害來源；請先確認右側圖片。');
        if(baselineFiles.length && burstFiles.length){
          const integrity=battlePairFrozenIntegrity();
          if(!integrity.ok) throw new Error(`兩場分析的固定條件一致性檢查失敗（${integrity.reason}）。資料已保留，但不會建立正式配對；請重新按「分析兩場」。`);
        }
        setStage(baselineFiles.length
          ? `✓ 兩場分析完成：無增傷基準已保存，完整爆發已建立 ${battleParsedRows.length} 個傷害來源。兩場使用同一份角色／BOSS／六轉固定條件。`
          : `✓ 完整爆發分析完成：${battleParsedRows.length} 個傷害來源。`,'ok');
      }
      battlePairPerfSync('final: dual-Battle status render',()=>renderDualBattleStatus());
      // R6.21 edit83: do not synchronously build the hidden HEXA route planner while
      // the paired Battle transaction still owns the UI busy state. A cold BOSS
      // defense/context signature can make the route audits expensive enough to
      // block the main thread before battlePairWorkflowRunning reaches finally.
      // HEXA is recalculated on demand when the player actually opens that workspace.
      battlePairPerfSync('final: HEXA refresh deferred until HEXA workspace',()=>{});
      battlePairPerfSync('final: comparison refresh',()=>rerenderComparisonResultsIfVisible());
      endBattlePairLayoutGuard();
      return true;
    } catch (err) {
      endBattlePairLayoutGuard();
      setStage(`分析中止：${err?.message||err}`,'danger');
      return false;
    } finally {
      battlePairBaselineHeadless=false;
      endBattlePairLayoutGuard();
      battlePairWorkflowRunning=false;
      battlePairFrozenContext=null;
      battlePairPerfSync('final: uploader state restore',()=>renderBattlePairUploader());
      finalizeBattlePairPerformanceReport();
    }
  }

  async function loadBattleFiles(fileList) {
    if (battleRecognitionRunning) {
      if (els.battleFileInput) els.battleFileInput.value='';
      setBattleStatus('目前正在辨識上一個 Battle Session；為避免不同場結果串在一起，請等待完成或先按「清除 Battle Session」再上傳新圖片。','warn');
      return;
    }
    const files=[...fileList].filter(file=>file?.type?.startsWith('image/')).slice(0,BATTLE_MAX_IMAGES);
    if (!files.length) { showError('戰鬥分析請選擇 PNG、JPG 或 WEBP 圖片。'); return; }
    const thisRevision=++battleDatasetRevision;
    battleDecodeTimings=[];
    battleRecognitionRunSerial++;
    try {
      setBattleStatus(`載入 ${files.length} 張戰鬥分析…`,'working');
      const loaded=await Promise.all(files.map(loadBattleImageObject));
      if (thisRevision!==battleDatasetRevision) return;
      battleImages=loaded;
      battleParsedRows=[]; battleSelectedIndex=null; battleSessionInfo=null; battleDictionaryInferredProfile=null; battleDictionaryInferredSharedNamespace=null;
      const preserveBaselineAuto=String(battleCalibration?.source||'')==='battle-baseline-auto' && Boolean(battleNoBurstBaseline?.autoCalibration);
      if (battleCalibrationIsBattleDerived() && !preserveBaselineAuto) setCalibrationValue(null,null);
      if(!preserveBaselineAuto) battleCalibration=els.uncappedMiddle?.value.trim()?{source:'manual'}:null;
      else publishAutomaticBaselineCalibration(battleNoBurstBaseline,{announce:false});
      setActiveBattleFile(0);
      if (els.battleRecognizeBtn) els.battleRecognizeBtn.disabled=!jobSelectionReady();
      if (els.battleClearBtn) els.battleClearBtn.disabled=false;
      if (els.battleRows) els.battleRows.innerHTML='<div class="battle-empty">圖片已載入，按「辨識全部圖片」建立 Battle Session。</div>';
      if (els.battleSessionSummary) { els.battleSessionSummary.className='battle-session-summary neutral'; els.battleSessionSummary.textContent=`已載入 ${battleImages.length} 張圖片，尚未辨識。`; }
      renderBattleResearchSummary();
      setBattleStatus(`✓ 已載入 ${battleImages.length} 張圖片。每張會獨立定位戰鬥分析視窗並標準化；尺寸、縮放與裁切範圍不必一致。`,'ok');
      setBattleCalibrationStatus('尚未建立 Battle Session。','neutral');
      renderDualBattleStatus();
    } catch (err) {
      showError(err?.message||String(err));
      setBattleStatus('部分戰鬥分析圖片讀取失敗。','danger');
    }
  }

  function battleCalibrationIsBattleDerived(cal=battleCalibration) {
    return ['battle-baseline-auto','battle-validated','battle-candidate','battle-rejected','battle-auto','battle-legacy-unverified'].includes(String(cal?.source||''));
  }

  function battleCalibrationIsValidated(cal=battleCalibration) {
    if(!(['battle-baseline-auto','battle-validated'].includes(String(cal?.source||'')) && String(cal?.evidenceState||'')==='VALIDATED_UNCAPPED')) return false;
    if(String(cal?.source||'')==='battle-baseline-auto'){const owner=r5CurrentCalibrationOwnerToken();return Boolean(owner?.signature&&String(cal?.r5OwnerSignature||'')===String(owner.signature));}
    return true;
  }

  function battleCalibrationContextSignature(jobInternal='',sourceContext=null) {
    const source=sourceContext&&typeof sourceContext==='object'?sourceContext:{};
    const job=String(jobInternal||source.jobInternal||currentBattleFormalJob()?.internal||'');
    const values=source.panelStats||currentValues();
    const hexaSnapshot=source.hexaSnapshot||loadHexaLevels();
    const view=currentHexaLevelsForJob(job,hexaSnapshot);
    const levelCells=Object.entries(view?.cellsByCoreKey||{}).sort(([a],[b])=>a.localeCompare(b)).map(([coreKey,cell])=>[coreKey,String(cell?.state||'UNKNOWN'),cell?.state==='KNOWN'?Number(cell.value):null]);
    const characterFields=Object.fromEntries((CHARACTER_FIELD_KEYS||[]).map(key=>[key,values?.[key]===null||typeof values?.[key]==='undefined'?null:(Number.isFinite(Number(values[key]))?Number(values[key]):null)]));
    const has=(key)=>Object.prototype.hasOwnProperty.call(source,key);
    return JSON.stringify({
      ownerVersion:'RC2_EVIDENCE_OWNER_V1',
      characterSlot:has('characterSlot')?source.characterSlot:(window.GMSMPlayerStorageV01?.getActiveSlot?.()||null),
      job,
      targetDefensePct:has('targetDefensePct')?source.targetDefensePct:targetDefensePctValue(),
      targetType:has('targetType')?source.targetType:formalTargetTypeFromScenario(),
      targetIdentity:has('targetIdentity')?String(source.targetIdentity||''):String(els.targetDefense?.dataset?.bossName||''),
      characterFields,
      attackType:String(has('attackType')?source.attackType:(currentBattleFormalJob()?.attackType||inferredAttackType||els.attackTypeSelect?.value||'')),
      skillEffectSchema:String(window.GMSMSiaSkillEffectsV01?.schemaVersion||''),
      hexa:levelCells
    });
  }

  function automaticBaselineCalibrationSelection() {
    const chooser=window.GMSMBattleCalibrationAutoV03R1;
    if(!chooser?.chooseBestValidated) return {status:'SELECTOR_UNAVAILABLE',best:null,evaluatedCount:0,validatedCount:0,candidateCount:0,blockedCount:0,audit:null};
    const items=(battleParsedRows||[]).map((row,index)=>{
      const assessment=battleAssessment(row,{rowIndex:index,reason:'baseline-auto-selection'});
      const share=Number.isFinite(Number(row?.sessionSharePct))?Number(row.sessionSharePct):Number.isFinite(Number(row?.sharePct))?Number(row.sharePct):0;
      return {
        index,row,skillName:battleRowDisplayName(row,index),assessment,
        evidenceState:String(assessment?.calibrationEvidence?.state||'BLOCKED'),
        middle:assessment?.middle,hits:row?.hits,sharePct:share,
        capHeadroomPct:assessment?.calibrationEvidence?.evidence?.capHeadroomPct
      };
    });
    const selection=chooser.chooseBestValidated(items);
    const auditor=window.GMSMBattleBaselineAuditV03R7||window.GMSMBattleBaselineAuditV03R3;
    const audit=auditor?.auditRows?auditor.auditRows(items):null;
    return {...selection,audit};
  }

  function automaticBaselineCalibrationSummaryText(b=battleNoBurstBaseline) {
    const auto=b?.autoCalibration;
    if(auto?.evidenceState==='VALIDATED_UNCAPPED' && Number.isFinite(Number(auto.middle)) && Number(auto.middle)>0) return `精確 ±5% 單段校準已建立：${auto.skillName||'已驗證技能'}`;
    if(b?.autoCalibrationScan) return `無增傷基準已建立；精確 ±5% 單段校準未取得（已檢查 ${Number(b.autoCalibrationScan.evaluatedCount||0)} 列），不影響兩場 Avg／有效上限模型`;
    return '無增傷基準尚未完成精確校準掃描';
  }


  // C3-R2: player-visible baseline status is a persistent product surface, not a transient toast.
  function automaticBaselinePresentationState(b=battleNoBurstBaseline) {
    if(!b) return {code:'MISSING',tone:'neutral',icon:'○',title:'尚未建立',detail:'完成無增傷基準後，系統會自動挑選可安全使用的技能。'};
    const auto=b?.autoCalibration;
    if(auto?.evidenceState==='VALIDATED_UNCAPPED' && Number.isFinite(Number(auto.middle)) && Number(auto.middle)>0) {
      const currentSignature=battleCalibrationContextSignature(b.jobInternal||'');
      const currentOwner=r5CurrentCalibrationOwnerToken();
      if(String(auto.contextSignature||'')!==String(currentSignature||'') || !currentOwner?.signature || String(auto.r5OwnerSignature||'')!==String(currentOwner.signature)) {
        return {code:'STALE',tone:'warn',icon:'!',title:'需要重新取得',detail:'角色能力、BOSS 或 HEXA 條件已變更；舊基準已停止使用。'};
      }
      return {code:'READY',tone:'ok',icon:'✓',title:'已自動建立',detail:`採用 ${auto.skillName||'已驗證技能'}；系統會自動使用，不需手動選技能。`,skillName:auto.skillName||''};
    }
    if(b?.autoCalibrationScan) {
      const n=Number(b.autoCalibrationScan.evaluatedCount||0);
      const why=baselineAuditReasonSummary(b);
      return {code:'NO_PRECISE_RANDOM',tone:'neutral',icon:'✓',title:'無增傷基準已建立',detail:`已檢查 ${n} 個技能${why?`；精確校準：${why}`:''}。120 秒兩場模型仍可使用 Avg／有效上限；最大傷害在資訊不足時以範圍表示。`};
    }
    return {code:'PENDING',tone:'neutral',icon:'○',title:'等待無增傷基準',detail:'系統尚未完成安全基準掃描。'};
  }

  function renderBattleEfficiencyBaselineStatus() {
    const el=els.battleEfficiencyBaselineStatus;
    if(!el) return;
    const st=automaticBaselinePresentationState();
    el.className=`battle-efficiency-baseline-status ${st.tone}`;
    el.dataset.state=st.code;
    el.innerHTML=`<span class="battle-efficiency-baseline-icon" aria-hidden="true">${escapeHtml(st.icon)}</span><span><small>戰鬥效益基準</small><strong>${escapeHtml(st.title)}</strong><em>${escapeHtml(st.detail)}</em></span>`;
  }

  function baselineAuditReasonSummary(b=battleNoBurstBaseline) {
    const audit=b?.autoCalibrationAudit;
    if(!audit?.reasonCounts?.length) return '';
    return audit.reasonCounts.filter(x=>x?.code!=='VALIDATED_UNCAPPED').slice(0,3).map(x=>`${x.label} ${Number(x.count||0)}`).join('、');
  }

  function formatBaselineAuditDamage(value) {
    const n=Number(value);
    return Number.isFinite(n)&&n>0?formatBattleDamage(n):'—';
  }

  function renderBattleEfficiencyBaselineAudit() {
    const details=els.battleEfficiencyBaselineAudit, summary=els.battleEfficiencyBaselineAuditSummary, body=els.battleEfficiencyBaselineAuditBody;
    if(!details||!summary||!body) return;
    const b=battleNoBurstBaseline;
    const scan=b?.autoCalibrationScan;
    if(!b||!scan){details.hidden=true;body.innerHTML='';summary.textContent='';return;}
    details.hidden=false;
    const audit=b?.autoCalibrationAudit;
    if(!audit?.rows?.length){
      summary.textContent=`已檢查 ${Number(scan.evaluatedCount||0)} 個技能`;
      body.innerHTML='<div class="battle-baseline-audit-legacy"><b>這份基準來自較早版本</b><span>當時沒有保存逐技能判定原因。重新分析一次無增傷基準後，這裡會列出每個技能為何通過或被排除。</span></div>';
      return;
    }
    const reasonText=baselineAuditReasonSummary(b);
    summary.textContent=`已檢查 ${Number(audit.evaluatedCount||0)} 個技能${reasonText?` · ${reasonText}`:''}`;
    const chips=(audit.reasonCounts||[]).map(x=>`<span class="battle-baseline-audit-chip ${escapeHtml(String(x.tone||'warn'))}"><b>${escapeHtml(String(x.label||x.code||''))}</b><em>${Number(x.count||0)}</em></span>`).join('');
    const rows=(audit.rows||[]).map(r=>{
      const range=Number.isFinite(Number(r.halfWidthPct))?`${Number(r.halfWidthPct).toFixed(2)}%`:'—';
      const share=Number.isFinite(Number(r.sharePct))?`${Number(r.sharePct).toFixed(2)}%`:'—';
      const hits=Number.isFinite(Number(r.hits))?Math.round(Number(r.hits)).toLocaleString('zh-TW'):'—';
      const cap=formatBaselineAuditDamage(r.formalCap);
      const min=formatBaselineAuditDamage(r.min),max=formatBaselineAuditDamage(r.max);
      const stateLabel=r.state==='VALIDATED_UNCAPPED'?'精確校準可用':(['CANDIDATE_UNCAPPED','OBSERVATION_ONLY'].includes(r.state)?'僅不作精確校準':'不作精確校準');
      return `<div class="battle-baseline-audit-row ${escapeHtml(String(r.tone||'warn'))}"><div class="battle-baseline-audit-row-head"><span><b>${escapeHtml(String(r.skillName||'技能'))}</b><small>${escapeHtml(stateLabel)} · ${escapeHtml(String(r.reasonLabel||r.reasonCode||''))}</small></span><strong>${escapeHtml(String(r.reasonLabel||''))}</strong></div><div class="battle-baseline-audit-metrics"><span>占比 <b>${escapeHtml(share)}</b></span><span>打擊 <b>${escapeHtml(hits)}</b></span><span>Min / Max <b>${escapeHtml(min)} / ${escapeHtml(max)}</b></span><span>半幅 <b>${escapeHtml(range)}</b></span><span>有效上限 <b>${escapeHtml(cap)}</b></span></div><p>${escapeHtml(String(r.assessmentReason||'依目前精確單段校準規則判定。'))}${r.twoRunStillEligible?'<br><b>兩場模型：</b>仍保留供 Avg／有效上限配對。':''}</p></div>`;
    }).join('');
    body.innerHTML=`<div class="battle-baseline-audit-intro"><b>這裡只檢查是否適合「精確 ±5% 單段校準」。</b><span>歷史實機研究已把一般 120 秒兩場模式與精確單段 Random 校準分開：Min／Max 不符合 ±5% 只代表不建立精確 D，不代表這個技能不能用於兩場 Avg／有效上限卡頂分類與 HEXA 效益。</span></div><div class="battle-baseline-audit-chips">${chips}</div><div class="battle-baseline-audit-list">${rows}</div>`;
  }

  function renderEfficiencyBaselinePresentation() {
    renderBattleEfficiencyBaselineStatus();
    renderBattleEfficiencyBaselineAudit();
  }

  function publishAutomaticBaselineCalibration(b=battleNoBurstBaseline,{announce=true}={}) {
    const pairHexa=r5PairHexaStatus();
    const pairCompatibility=r5PairFormalCompatibility();
    if(!pairHexa?.ready || !pairCompatibility?.ready){
      if(String(battleCalibration?.source||'')==='battle-baseline-auto') setCalibrationValue(null,null);
      if(announce && b){
        const why=!pairHexa?.ready?'兩場歷史六轉尚未完成確認':'兩場角色／BOSS／面板條件尚未證明一致';
        setBattleCalibrationStatus(`無增傷基準仍保留；${why}，精確 D 暫不啟用。`,'neutral');
      }
      renderEfficiencyBaselinePresentation();
      return false;
    }
    const auto=b?.autoCalibration;
    if(!b || !auto || auto.evidenceState!=='VALIDATED_UNCAPPED' || !(Number.isFinite(Number(auto.middle))&&Number(auto.middle)>0)) {
      if(String(battleCalibration?.source||'')==='battle-baseline-auto') setCalibrationValue(null,null);
      if(announce && b) setBattleCalibrationStatus(`${automaticBaselineCalibrationSummaryText(b)}。精確 D 未建立時不輸出偽精確點估計；兩場模型與可證明的上下界仍照常使用。`,'neutral');
      renderEfficiencyBaselinePresentation();
      return false;
    }
    const currentSignature=battleCalibrationContextSignature(b.jobInternal||'');
    const calibrationOwner=r5CurrentCalibrationOwnerToken();
    const pair=r5EnsureFormalPair();
    const pendingRef=auto?.r5PendingBaselineSessionRef||null;
    const currentBaselineRef=pair?.baselineSessionRef||b?.r5SessionRef||null;
    const pendingCanBind=Boolean(
      auto?.r5OwnerPendingAtCreation===true &&
      r5FreshPendingCalibrationObjects.has(auto) &&
      pendingRef?.sessionId && currentBaselineRef?.sessionId &&
      String(pendingRef.sessionId)===String(currentBaselineRef.sessionId) &&
      Number(pendingRef.sessionRevision)===Number(currentBaselineRef.sessionRevision) &&
      String(auto?.r5PendingOriginDatasetRevision||'')===String(r5DatasetModelRevision()) &&
      String(auto?.r5PendingOriginDependencyRevision||'')===String(r5CalibrationDependencyRevision()) &&
      String(auto?.r5PendingOriginAlgorithmRevision||'')===String(R5_CALIBRATION_ALGORITHM_REVISION)
    );
    if(String(auto.contextSignature||'')!==String(currentSignature||'') || !calibrationOwner?.signature || (!auto.r5OwnerSignature && !pendingCanBind) || (auto.r5OwnerSignature && String(auto.r5OwnerSignature)!==String(calibrationOwner.signature))) {
      if(String(battleCalibration?.source||'')==='battle-baseline-auto') setCalibrationValue(null,null);
      if(announce) setBattleCalibrationStatus('無增傷基準仍保留，但角色能力、BOSS、HEXA 或資料版本已變更；原自動效益基準已停用，請重新取得或重新計算基準。','warn');
      renderEfficiencyBaselinePresentation();
      return false;
    }
    if(battleCalibration?.source==='manual' && els.uncappedMiddle?.value.trim()) { renderEfficiencyBaselinePresentation(); return false; }
    setCalibrationValue(Number(auto.middle),{
      source:'battle-baseline-auto',evidenceState:'VALIDATED_UNCAPPED',skillName:auto.skillName,rowIndex:auto.rowIndex,
      assessment:auto.assessment||null,baselineSavedAt:b.savedAt||'',contextSignature:auto.contextSignature,r5OwnerSignature:calibrationOwner.signature
    });
    auto.r5OwnerSignature=calibrationOwner.signature;
    auto.r5OwnerPendingAtCreation=false;
    r5FreshPendingCalibrationObjects.delete(auto);
    if(announce) setBattleCalibrationStatus(`✓ 戰鬥效益基準已自動建立：${auto.skillName||'已驗證技能'}。系統會自行使用，不需手動選技能或輸入額外數值。`,'ok');
    renderEfficiencyBaselinePresentation();
    return true;
  }

  function revalidateAutomaticBaselineCalibration({announce=false}={}) {
    if(String(battleCalibration?.source||'')!=='battle-baseline-auto' && !battleNoBurstBaseline?.autoCalibration) return false;
    return publishAutomaticBaselineCalibration(battleNoBurstBaseline,{announce});
  }

  function battleCalibrationCapEvidence(row,fx,rowCapReady,rowCap,traceDetail={}) {
    if (rowCapReady) {
      const exact=Boolean(fx?.record?.capAutoApply && fx?.currentLevelReady!==false);
      return {cap:Number(rowCap),kind:exact?'EXACT':'LOWER_BOUND',source:exact?'SKILL_EFFECT_EXACT':'PANEL_LOWER_BOUND'};
    }
    try {
      const ds=battleTraceSync('Battle calibration: formal lower-bound cap',()=>engine().defenseSnapshot(formalBattleCalculationContext()),{...traceDetail,maxDamageDependency:'DYNAMIC_WITH_MAX_DAMAGE'});
      const cap=Number(ds?.effectiveCap);
      if(Number.isFinite(cap)&&cap>0) return {cap,kind:'LOWER_BOUND',source:'PANEL_LOWER_BOUND'};
    } catch (_) {}
    return {cap:null,kind:'UNKNOWN',source:'FORMAL_CAP_NOT_READY'};
  }

  function battleCalibrationEvidenceForRow(row,fx,rowCapReady,rowCap,targetConsistency,traceDetail={}) {
    const classifier=window.GMSMBattleEvidenceV03;
    if(!classifier?.classifyCalibration) return {state:'BLOCKED',canAutoCalibrate:false,reason:'C3_CLASSIFIER_UNAVAILABLE',label:'校準驗證器未載入'};
    const capEvidence=battleCalibrationCapEvidence(row,fx,rowCapReady,rowCap,traceDetail);
    const result=classifier.classifyCalibration({
      min:row?.min,max:row?.max,avg:row?.avg,hits:row?.hits,
      formalCap:capEvidence.cap,capKind:capEvidence.kind,
      targetConsistencyCode:targetConsistency?.code||'PENDING',
      observedCapReached:false,
      controlledEvidence:row?.controlledCalibrationEvidence===true
    });
    return {...result,capEvidence};
  }

  const battleAssessmentMemo=new WeakMap();
  function battleAssessmentHexaContextSignature(formalJob=null){
    const job=String(formalJob?.internal||currentBattleFormalJob()?.internal||'');
    // RC1-R1: Battle assessment cache ownership must follow the same immutable
    // Battle HEXA snapshot used by battleSkillEffectSnapshot().  Using only the
    // *current* C1 snapshotRevision allowed an old Lv30 assessment to survive
    // after the user explicitly rebound the Battle snapshot to Lv21, because the
    // current revision was already Lv21 and therefore did not change again.
    if(battleSessionInfo && battleParsedRows.length && battleSessionInfo?.hexaContextSnapshot?.state){
      const context=battleSessionInfo.hexaContextSnapshot;
      const state=battleHexaSnapshotState(context);
      const signature=job&&state?battleHexaLevelSignature(job,state):String(context?.levelSignature||'');
      return JSON.stringify(['BATTLE',context?.characterId??state?.characterId??null,context?.snapshotRevision??state?.snapshotRevision??null,signature,context?.capturedAt||'']);
    }
    let current=null;
    try{current=loadHexaLevels();}catch(_){}
    const signature=job&&current?battleHexaLevelSignature(job,current):'';
    return JSON.stringify(['CURRENT',current?.characterId??null,current?.snapshotRevision??null,signature]);
  }
  function battleAssessmentCacheSignature(row){
    let ctx=null,formalJob=null;
    try{ctx=formalBattleCalculationContext();}catch(_){}
    try{formalJob=currentBattleFormalJob();}catch(_){}
    const cap=battleSessionInfo?.capSignal?.primary||null,values=ctx?.values||{};
    const playerOverride=window.GMSMBattleContextPresentationV01?.getOverrides?.(row)||{};
    const allValues=Object.fromEntries((CHARACTER_FIELD_KEYS||[]).map(key=>[key,values?.[key]===null||typeof values?.[key]==='undefined'?null:(Number.isFinite(Number(values[key]))?Number(values[key]):null)]));
    return JSON.stringify([
      'R5_ASSESSMENT_CACHE_V2',battleDatasetRevision,battleSessionInfo?.sessionId||'',r5LiveBattleSessionRef(battleSessionInfo),r5AnnotationSignature(r5LiveBattleSessionRef(battleSessionInfo)),formalJob?.internal||'',battleAssessmentHexaContextSignature(formalJob),
      window.GMSMPlayerStorageV01?.getActiveSlot?.()||null,allValues,ctx?.targetDefensePct??null,ctx?.targetType??null,
      ctx?.skillIEDPct??null,Array.isArray(ctx?.extraIEDSourcesPct)?ctx.extraIEDSourcesPct:null,
      typeof playerOverride?.skillIEDPct==='number'?playerOverride.skillIEDPct:null,playerOverride?.sampleConfirmed===true,
      r5CapDataFormulaRevision(),String(window.GMSMSiaSkillEffectsV01?.schemaVersion||''),cap?.value??null,cap?.count??null,
      row?.sourceId??null,row?.battleCanonicalName??'',row?.manualName??'',row?.min??null,row?.avg??null,row?.max??null,row?.hits??null,row?.uses??null
    ]);
  }
  function battleAssessmentCached(row,traceDetail={}){
    if(!row || (typeof row!=='object'&&typeof row!=='function')) return battleAssessment(row,traceDetail);
    const signature=battleAssessmentCacheSignature(row),cached=battleAssessmentMemo.get(row);
    if(cached?.signature===signature)return cached.value;
    const value=battleAssessment(row,traceDetail);battleAssessmentMemo.set(row,{signature,value});return value;
  }

  function battleAssessment(row,traceDetail={}) {
    if (!row || !Number.isFinite(row.min) || !Number.isFinite(row.max) || row.min<=0 || row.max<row.min) {
      return {usable:false,state:'danger',label:'資料不足',reason:'缺少有效的最大／最小每擊傷害。'};
    }
    const middle=(row.min+row.max)/2;
    const halfWidth=(row.max-row.min)/(row.max+row.min);
    const hitCount=Number(row.hits);
    const sessionCap=battleTraceSync('Battle row VM: session cap signal / all-row scan',()=>refreshBattleSessionCapSignal()?.primary,{...traceDetail,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
    const fx=battleTraceSync('Battle row VM: skill-data / effect lookup',()=>battleSkillEffectSnapshot(row,traceDetail),{...traceDetail,maxDamageDependency:'DYNAMIC_WITH_MAX_DAMAGE'});
    const rowCap=Number(fx?.defense?.effectiveCap);
    const rowCapReady=Number.isFinite(rowCap)&&rowCap>0;
    const near=(a,b,t=0.004)=>Number.isFinite(a)&&Number.isFinite(b)&&relativeDiff(a,b)<=t;
    const flatAt=(cap,t=0.004)=>near(row.max,cap,t)&&near(row.min,cap,t)&&(Number.isFinite(row.avg)?near(row.avg,cap,t):true);
    const targetConsistency=battleTargetConsistencyFromRow(row,sessionCap,traceDetail);
    if(targetConsistency?.code==='MISMATCH') {
      return {usable:false,state:'warn',label:'BOSS 條件不一致',middle,halfWidth,sessionCap,effectiveCap:targetConsistency.calculatedCap,skillEffect:fx,targetConsistency,
        reason:`${targetConsistency.sourceSkill||'本技能'} 的 Min／Avg／Max 高度一致，形成技能自身觀測上限 ${formatBattleDamage(targetConsistency.observedCap)}；依同一技能的目前角色 IED／HEXA 效果反推 BOSS 防禦約 ${targetConsistency.inferredTargetDefensePct.toFixed(2)}%，目前選擇 ${targetConsistency.selectedDefensePct.toFixed(0)}%，因此暫停卡頂與未卡頂判定，請先核對 BOSS 條件。`};
    }

    // Skill-specific cap is checked first when it is directly supported by in-game effects (Origin milestone / explicit IED).
    if (fx?.record?.capAutoApply && rowCapReady && near(row.max,rowCap,0.006)) {
      const full=flatAt(rowCap,0.006);
      const label=fx.record.originCore?(full?'FULL CAP · 起源專屬':'PARTIAL CAP · 起源專屬'):(full?'FULL CAP · 技能上限':'PARTIAL CAP · 技能上限');
      return {usable:false,state:full?'danger':'warn',label,middle,halfWidth,effectiveCap:rowCap,skillEffect:fx,
        reason:`已套用已確認技能效果後，預測有效上限 ${formatBattleDamage(rowCap)}；本列 ${full?'Min／Avg／Max 均貼近該上限':'Max 已碰到該上限'}，不由此列反推未卡頂 D。`};
    }

    // A high-confidence session common cap has precedence over a conflicting generic panel-only formula cap.
    if (sessionCap && sessionCap.count>=3) {
      if (near(row.max,sessionCap.value,0.004)) {
        const full=flatAt(sessionCap.value,0.004);
        return {usable:false,state:full?'danger':'warn',label:full?'FULL CAP · 共同上限':'PARTIAL CAP · 共同上限',middle,halfWidth,sessionCap,skillEffect:fx,
          reason:`同一場有 ${sessionCap.count} 個不同傷害來源的 Max 聚集在 ${formatBattleDamage(sessionCap.value)}；本列 ${full?'Min／Avg／Max 均貼近共同上限':'Max 命中共同上限'}，不自動用 Min／Max 反推未卡頂 D。`};
      }
      let genericCap=null;
      try { genericCap=battleTraceSync('Battle row VM: generic effective-cap defense snapshot',()=>engine().defenseSnapshot(formalBattleCalculationContext()).effectiveCap,{...traceDetail,maxDamageDependency:'DYNAMIC_WITH_MAX_DAMAGE'}); } catch (_) {}
      const genericConflicts=Number.isFinite(genericCap)&&genericCap>0&&relativeDiff(genericCap,sessionCap.value)>0.01;
      if (!genericConflicts && Number.isFinite(genericCap) && genericCap>0 && row.max>=genericCap*0.985) {
        const stable=row.min>=genericCap*0.985;
        return {usable:false,state:stable?'danger':'warn',label:stable?'疑似穩頂':'疑似卡頂區間',middle,halfWidth,effectiveCap:genericCap,skillEffect:fx,
          reason:stable?'最大／最小傷害都貼近目前公式有效最大傷害，無法安全反推未卡頂 D。':'最大傷害貼近目前公式有效最大傷害。'};
      }
      // If the generic panel-only cap conflicts with observed session cap, it is diagnostic only and must not create a false cap label.
    } else {
      let effectiveCap=null;
      try { effectiveCap=rowCapReady?rowCap:battleTraceSync('Battle row VM: generic effective-cap defense snapshot',()=>engine().defenseSnapshot(formalBattleCalculationContext()).effectiveCap,{...traceDetail,maxDamageDependency:'DYNAMIC_WITH_MAX_DAMAGE'}); } catch (_) {}
      if (Number.isFinite(effectiveCap) && effectiveCap>0) {
        if (row.max > effectiveCap*1.03) {
          return {usable:false,state:'warn',label:'公式上限待補技能效果',middle,halfWidth,effectiveCap,skillEffect:fx,reason:'實測最大傷害高於目前已知效果推得的有效最大傷害；優先檢查未納入的技能／核心 IED，而不是直接判定 Battle 資料錯誤。'};
        }
        if (row.max >= effectiveCap*0.985) {
          const stable=row.min>=effectiveCap*0.985;
          return {usable:false,state:stable?'danger':'warn',label:stable?'疑似穩頂':'疑似卡頂區間',middle,halfWidth,effectiveCap,skillEffect:fx,reason:stable?'最大／最小傷害都貼近有效最大傷害，無法安全反推出未卡頂 D。':'最大傷害已貼近有效最大傷害。'};
        }
      }
    }
    const calibrationEvidence=battleCalibrationEvidenceForRow(row,fx,rowCapReady,rowCap,targetConsistency,traceDetail);
    const evidenceState=String(calibrationEvidence?.state||'BLOCKED');
    let evidenceReason='此列目前只保留為戰鬥觀測，不寫入能力比較校準。';
    if(calibrationEvidence?.reason==='SAMPLE_TOO_SMALL') evidenceReason=`打擊次數 ${Math.round(hitCount)} 次，樣本不足以驗證未卡頂分布。`;
    else if(calibrationEvidence?.reason==='RANGE_TOO_NARROW') evidenceReason='Min／Max 浮動過窄，可能是特殊傷害型態、樣本不足或仍存在上限；只保留觀測。';
    else if(calibrationEvidence?.reason==='RANGE_TOO_WIDE') evidenceReason='Min／Max 浮動超過目前已驗證的單一技能隨機範圍；禁止寫入校準。';
    else if(calibrationEvidence?.reason==='DISTRIBUTION_CANDIDATE_ONLY') evidenceReason=`傷害分布可作未卡頂候選，但證據強度不足；數學中點 ${Math.round(middle).toLocaleString('zh-TW')} 不會自動寫入能力比較。`;
    else if(calibrationEvidence?.reason==='FORMAL_CAP_NOT_READY') evidenceReason='傷害分布看似可用，但目前缺少可證明「未碰上限」的正式有效上限，因此只保留候選觀測。';
    else if(calibrationEvidence?.reason==='INSUFFICIENT_CAP_HEADROOM') evidenceReason=`目前正式上限與 0.95～1.05 模型上緣距離不足，無法證明樣本完全未被截頂；只保留候選觀測。`;
    else if(calibrationEvidence?.reason==='NEAR_FORMAL_CAP') evidenceReason='本列已接近正式有效上限，不能作未卡頂基準。';
    else if(calibrationEvidence?.reason==='OBSERVED_OVER_FORMAL_CAP') evidenceReason='實測已超過目前正式有效上限，需先核對角色／BOSS／技能效果，禁止校準。';
    else if(evidenceState==='VALIDATED_UNCAPPED') evidenceReason=`已驗證傷害分布與正式上限有足夠餘裕；(Min + Max) / 2 = ${Math.round(middle).toLocaleString('zh-TW')} 可作為未卡頂 D。`;
    const state=evidenceState==='VALIDATED_UNCAPPED'?'ok':(evidenceState==='BLOCKED'?'danger':'warn');
    return {usable:evidenceState==='VALIDATED_UNCAPPED',state,label:calibrationEvidence?.label||'待驗證',middle,halfWidth,effectiveCap:calibrationEvidence?.capEvidence?.cap??(rowCapReady?rowCap:null),skillEffect:fx,calibrationEvidence,reason:evidenceReason};
  }

  function setCalibrationValue(value, sourceInfo=null) {
    if (!els.uncappedMiddle) return;
    settingCalibrationValue=true;
    els.uncappedMiddle.value=Number.isFinite(Number(value)) && Number(value)>0 ? String(Math.round(Number(value))) : '';
    settingCalibrationValue=false;
    battleCalibration=sourceInfo;
    updateCapModelStatus();
    updateCalcContextStatus();
    updateBaselineSummary();
    updateAllCompareRowMeta();
    invalidateResults();
  }

  function applyBattleRowCalibration(index) {
    const row=battleParsedRows[index];
    if (!row) return;
    const displayName=battleRowDisplayName(row,index);
    battleSelectedIndex=index;
    const assessment=battleAssessmentCached(row,{rowIndex:index,reason:'player-calibration-selection'});
    if (battleCalibration?.source==='manual' && els.uncappedMiddle?.value.trim()) {
      setBattleCalibrationStatus(`${displayName}：已選擇；目前仍使用手動 D。清空手動 D 後再重新選擇技能列，即可改用戰鬥分析自動校準。`,'neutral');
      renderBattleRows();
      return;
    }
    const evidenceState=String(assessment?.calibrationEvidence?.state||'BLOCKED');
    if (assessment.usable && evidenceState==='VALIDATED_UNCAPPED') {
      setCalibrationValue(assessment.middle,{source:'battle-validated',evidenceState,rowIndex:index,skillName:displayName,assessment});
      setBattleCalibrationStatus(`✓ ${displayName}：已驗證未卡頂。${assessment.reason} ${Number.isFinite(row.hits)?`打擊 ${Math.round(row.hits)} 次。`:''}` ,assessment.state);
    } else {
      if (battleCalibrationIsBattleDerived()) setCalibrationValue(null,null);
      const candidate=['CANDIDATE_UNCAPPED','OBSERVATION_ONLY'].includes(evidenceState);
      battleCalibration={source:candidate?'battle-candidate':'battle-rejected',evidenceState,rowIndex:index,skillName:displayName,assessment};
      setBattleCalibrationStatus(`${displayName}：${candidate?'僅保留候選觀測，不寫入能力比較。':'不可作校準。'} ${assessment.label}。${assessment.reason}`,assessment.state);
      updateCapModelStatus();
      invalidateResults();
    }
    renderBattleRows();
  }

  function editBattleRowName(index) {
    const row=battleParsedRows[index];
    if (!row) return;
    const before=battleRowDisplayName(row,index);
    const next=window.prompt('確認／修正技能顯示名稱。確認後會依技能圖示記在此瀏覽器；之後同一圖示可自動套用。這不影響技能 ID、去重或傷害數值。',before);
    if (next===null) return;
    const trimmed=String(next).trim();
    if (!trimmed) return;
    row.manualName=trimmed;
    row.dictionaryName=null;
    row.dictionaryAccepted=null;
    row.msmOfficialConflict=null;
    row.pendingGlobalCandidate=false;
    const gm=matchGlobalDamageSource([trimmed]);
    if (gm && gm.score>=0.86 && !row.manualCategory) row.category=gm.category;
    row.nameResolution={source:'user-memory',level:'high',score:1,observations:[...(row.nameObservations||[])]};
    rememberBattleSourceName(row,trimmed,row.category||'class',{origin:'user-edit'});
    refreshBattleResearchPriorities();
    renderBattleRows();
    renderBattleResearchSummary();
    renderBattleSessionSummary();
    if (battleSelectedIndex===index && battleCalibrationIsBattleDerived()) {
      battleCalibration.skillName=trimmed; updateCapModelStatus();
    }
  }

  function confirmBattleNameSuggestion(index) {
    const row=battleParsedRows[index];
    const sug=row?.nameSuggestion;
    if (!row || !sug?.name) return;
    row.manualName=sug.name;
    row.dictionaryName=null;
    row.dictionaryAccepted=null;
    row.msmOfficialConflict=null;
    row.category=sug.category||row.category||'class';
    row.manualCategory=row.category;
    row.nameSuggestion=null; row.pendingGlobalCandidate=false;
    row.nameResolution={source:'user-memory',level:'high',score:1,observations:[...(row.nameObservations||[])]};
    rememberBattleSourceName(row,row.manualName,row.category,{origin:'user-confirm'});
    refreshBattleResearchPriorities();
    renderBattleRows(); renderBattleResearchSummary(); renderBattleSessionSummary();
  }

  function confirmBattleOcrNameSuggestion(index) {
    const row=battleParsedRows[index];
    const sug=row?.ocrNameSuggestion;
    if (!row || !sug?.name) return;
    row.manualName=sug.name;
    row.dictionaryName=null;
    row.dictionaryAccepted=null;
    row.msmOfficialConflict=null;
    row.ocrNameSuggestion=null;
    row.nameResolution={source:'user-memory',level:'high',score:1,observations:[...(row.nameObservations||[])]};
    rememberBattleSourceName(row,row.manualName,row.category||'class');
    refreshBattleResearchPriorities();
    renderBattleRows(); renderBattleResearchSummary(); renderBattleSessionSummary();
  }

  function setBattleRowCategory(index,category) {
    const row=battleParsedRows[index];
    if (!row || !BATTLE_SOURCE_CATEGORIES[category]) return;
    row.manualCategory=category; row.category=category;
    row.pendingGlobalCandidate=false;
    const name=battleRowDisplayName(row,index);
    if (row.iconFingerprint?.vector && name && name!=='未辨識技能名稱' && ['user-memory','skill-dictionary-user'].includes(row.nameResolution?.source)) {
      rememberBattleSourceName(row,name,category,{origin:'category-update'});
    }
    refreshBattleResearchPriorities();
    renderBattleRows(); renderBattleResearchSummary(); renderBattleSessionSummary();
  }

  function dictionaryNormalizeRomanNumerals(v) {
    const map={
      'Ⅰ':'I','Ⅱ':'II','Ⅲ':'III','Ⅳ':'IV','Ⅴ':'V','Ⅵ':'VI','Ⅶ':'VII','Ⅷ':'VIII','Ⅸ':'IX','Ⅹ':'X','Ⅺ':'XI','Ⅻ':'XII',
      'ⅰ':'I','ⅱ':'II','ⅲ':'III','ⅳ':'IV','ⅴ':'V','ⅵ':'VI','ⅶ':'VII','ⅷ':'VIII','ⅸ':'IX','ⅹ':'X','ⅺ':'XI','ⅻ':'XII',
      'Ｉ':'I','Ｖ':'V','Ｘ':'X','ⅼ':'I'
    };
    return String(v||'').replace(/[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹⅺⅻＩＶＸⅼ]/g,ch=>map[ch]||ch);
  }

  function dictionaryNormalize(v) {
    return normalizeBattleNameLoose(dictionaryNormalizeRomanNumerals(v).replace(/[Il]/g,'I'));
  }

  function dictionaryBigramDice(a,b) {
    const x=dictionaryNormalize(a),y=dictionaryNormalize(b);
    if (!x || !y) return 0;
    if (x===y) return 1;
    if (x.length<2 || y.length<2) return x===y?1:0;
    const m=new Map();
    for (let i=0;i<x.length-1;i++) { const g=x.slice(i,i+2); m.set(g,(m.get(g)||0)+1); }
    let hit=0;
    for (let i=0;i<y.length-1;i++) { const g=y.slice(i,i+2),n=m.get(g)||0; if (n>0) { hit++; m.set(g,n-1); } }
    return (2*hit)/Math.max(1,(x.length-1)+(y.length-1));
  }

  function dictionaryLcsRatio(a,b) {
    const x=dictionaryNormalize(a),y=dictionaryNormalize(b);
    if (!x || !y) return 0;
    const prev=new Uint16Array(y.length+1),cur=new Uint16Array(y.length+1);
    for (let i=1;i<=x.length;i++) {
      for (let j=1;j<=y.length;j++) cur[j]=x[i-1]===y[j-1]?prev[j-1]+1:Math.max(prev[j],cur[j-1]);
      prev.set(cur); cur.fill(0);
    }
    return prev[y.length]/Math.max(x.length,y.length,1);
  }

  function dictionaryCharOverlap(a,b) {
    const x=new Set([...dictionaryNormalize(a)]),y=new Set([...dictionaryNormalize(b)]);
    if (!x.size || !y.size) return 0;
    let hit=0; for (const c of x) if (y.has(c)) hit++;
    return hit/Math.max(1,new Set([...x,...y]).size);
  }


  function dictionaryLongestCommonSubstringRatio(a,b) {
    const x=dictionaryNormalize(a),y=dictionaryNormalize(b);
    if (!x || !y) return {ratio:0,length:0};
    const prev=new Uint16Array(y.length+1),cur=new Uint16Array(y.length+1);
    let best=0;
    for (let i=1;i<=x.length;i++) {
      for (let j=1;j<=y.length;j++) {
        cur[j]=x[i-1]===y[j-1]?prev[j-1]+1:0;
        if (cur[j]>best) best=cur[j];
      }
      prev.set(cur); cur.fill(0);
    }
    return {ratio:best/Math.max(1,Math.min(x.length,y.length)),length:best};
  }

  function dictionaryCjkOnly(v) {
    return [...normalizeBattleNameDisplay(dictionaryNormalizeRomanNumerals(v))].filter(ch=>/\p{Script=Han}/u.test(ch)).join('');
  }

  function dictionaryCjkStructureEvidence(a,b) {
    const x=dictionaryCjkOnly(a),y=dictionaryCjkOnly(b);
    if (!x || !y) return {score:0,queryLength:x.length,candidateLength:y.length,positionRatio:0,orderedRatio:0,longestRatio:0,longestLength:0,lengthRatio:0,positionMatches:0};
    const minLen=Math.min(x.length,y.length),maxLen=Math.max(x.length,y.length);
    let pos=0;
    for (let i=0;i<minLen;i++) if (x[i]===y[i]) pos++;
    const positionRatio=pos/Math.max(1,minLen);
    const orderedRatio=dictionaryLcsRatio(x,y);
    const local=dictionaryLongestCommonSubstringRatio(x,y);
    const lengthRatio=minLen/Math.max(1,maxLen);
    let score=local.ratio*.34+positionRatio*.28+orderedRatio*.18+lengthRatio*.20;
    // 同長度且有 2 個以上「同位置」中文字相符，是遊戲小字 OCR 很重要的結構證據。
    if (minLen>=4 && lengthRatio>=0.80 && pos>=2) score+=0.08;
    if (minLen>=4 && local.length>=2 && local.ratio>=0.38) score+=0.04;
    return {score:Math.max(0,Math.min(1,score)),queryLength:x.length,candidateLength:y.length,positionRatio,orderedRatio,longestRatio:local.ratio,longestLength:local.length,lengthRatio,positionMatches:pos};
  }

  function dictionarySkillFamilyParts(v) {
    const display=normalizeBattleNameDisplay(dictionaryNormalizeRomanNumerals(v));
    const tags=[];
    let core=display;
    // 通用處理技能前綴，如 [具現]、[處刑]、[具現/處刑]；也容忍 OCR 漏掉左括號的「具現]...」。
    core=core.replace(/^\s*[［\[]?\s*([^］\]]{1,16})[］\]]\s*/g,(_,tag)=>{ tags.push(dictionaryNormalize(tag)); return ''; });
    let roman='',modifier='';
    // MapleStory M 會出現「III強化」這類 Variant；Roman 不一定位於整個名稱最後。
    const strengthened=core.match(/(XII|XI|VIII|VII|VI|IV|IX|III|II|I|V|X)\s*(強化)$/i);
    if (strengthened) {
      roman=String(strengthened[1]||'').toUpperCase(); modifier=String(strengthened[2]||'');
      core=core.slice(0,Math.max(0,core.length-strengthened[0].length)).replace(/[\s\-－:：]+$/,'');
    } else {
      roman=(core.match(/(VIII|VII|VI|IV|IX|XII|XI|III|II|I|V|X)$/i)||[])[1]||'';
      if (roman) core=core.replace(new RegExp(`${roman}$`,'i'),'').replace(/[\s\-－:：]+$/,'');
    }
    const family=dictionaryNormalize(core);
    return {family,tags:tags.filter(Boolean),roman:String(roman||'').toUpperCase(),modifier,variantLabel:`${String(roman||'').toUpperCase()}${modifier}`,display,coreDisplay:core.trim()};
  }

  function dictionarySkillFamilyLabel(v) {
    const display=normalizeBattleNameDisplay(dictionaryNormalizeRomanNumerals(v));
    const parts=dictionarySkillFamilyParts(display);
    if (!parts.family) return display;
    const prefix=(display.match(/^\s*[［\[][^］\]]+[］\]]\s*/)||[])[0]||'';
    return normalizeBattleNameDisplay(`${prefix}${parts.coreDisplay}`);
  }

  function dictionaryVariantCompatibility(a,b) {
    const x=dictionarySkillFamilyParts(a),y=dictionarySkillFamilyParts(b);
    if (!x.family || !y.family) return {familyScore:0,variantBonus:0};
    const familyScore=dictionarySimilarityBase(x.family,y.family);
    let variantBonus=0;
    if (x.tags.length && y.tags.length) {
      const hit=x.tags.some(t=>y.tags.includes(t));
      variantBonus+=hit?0.035:-0.015;
    }
    if (x.roman && y.roman) variantBonus+=x.roman===y.roman?0.025:-0.02;
    if (x.modifier || y.modifier) variantBonus+=x.modifier===y.modifier?0.015:-0.015;
    return {familyScore,variantBonus};
  }

  function dictionarySimilarityBase(a,b) {
    const x=dictionaryNormalize(a),y=dictionaryNormalize(b);
    if (!x || !y) return 0;
    if (x===y) return 1;
    const edit=battleNameSimilarity(x,y);
    const lcs=dictionaryLcsRatio(x,y);
    const dice=dictionaryBigramDice(x,y);
    const chars=dictionaryCharOverlap(x,y);
    const local=dictionaryLongestCommonSubstringRatio(x,y);
    let score=edit*.43+lcs*.24+dice*.17+chars*.10+local.ratio*.06;
    if (local.length>=4 && local.ratio>=0.60) score+=.10;
    else if (local.length>=3 && local.ratio>=0.68) score+=.07;
    if ((x.includes(y)||y.includes(x)) && Math.min(x.length,y.length)>=3) score+=.055;
    if (x[0]===y[0]) score+=.015;
    if (x.slice(-1)===y.slice(-1)) score+=.01;
    return Math.max(0,Math.min(1,score));
  }

  function dictionarySimilarity(a,b) {
    const base=dictionarySimilarityBase(a,b);
    if (!base) return 0;
    const fam=dictionaryVariantCompatibility(a,b);
    let score=base;
    // Family evidence is only a secondary boost. It can separate [prefix]/VI variants,
    // but cannot rescue OCR that has lost essentially all core characters (e.g. "Go一").
    if (fam.familyScore>=0.72) score=Math.max(score,Math.min(1,base*0.88+fam.familyScore*0.12+fam.variantBonus));
    return Math.max(0,Math.min(1,score));
  }

  function dictionaryExplicitVariantEvidence(v) {
    // v0.14.7：版本證據只看原始顯示字串中的「明確尾碼」，不把 OCR 的 l / I 雜訊當羅馬數字。
    // Unicode 羅馬數字仍正規化，但不做 dictionaryNormalize() 的 Il -> I 轉換。
    let t=normalizeBattleNameDisplay(String(v||''));
    t=t.replace(/[ⅠⅡⅢⅣⅤⅥⅦⅧⅨⅩⅪⅫⅰⅱⅲⅳⅴⅵⅶⅷⅸⅹⅺⅻ]/g,ch=>({
      'Ⅰ':'I','Ⅱ':'II','Ⅲ':'III','Ⅳ':'IV','Ⅴ':'V','Ⅵ':'VI','Ⅶ':'VII','Ⅷ':'VIII','Ⅸ':'IX','Ⅹ':'X','Ⅺ':'XI','Ⅻ':'XII',
      'ⅰ':'I','ⅱ':'II','ⅲ':'III','ⅳ':'IV','ⅴ':'V','ⅵ':'VI','ⅶ':'VII','ⅷ':'VIII','ⅸ':'IX','ⅹ':'X','ⅺ':'XI','ⅻ':'XII'
    }[ch]||ch));
    const m=t.match(/(?:^|(?<=[\p{Script=Han}\]］)）]))(XII|XI|VIII|VII|VI|IV|IX|III|II|V|I)\s*(?:強化)?\s*$/iu);
    return String(m?.[1]||'').toUpperCase();
  }

  function dictionaryDirectionalVariantAdjustment(query,candidate) {
    // v0.14.7 Variant Evidence 2.0：query 是 OCR、candidate 是正式名稱。
    // VI 的存在／不存在是獨立方向性證據；即使 OCR 前半段很亂，只要對 candidate family 還有最低限度文字結構相似度，也要避免普通版與 VI 長期同分。
    // I/II/III 等版本仍維持保守策略；證據不足時交由 Skill Family / Variant Pending，而不是硬猜。
    const q=dictionarySkillFamilyParts(query),c=dictionarySkillFamilyParts(candidate);
    const explicit=dictionaryExplicitVariantEvidence(query);
    const familyBase=(q.family&&c.family)?dictionarySimilarityBase(q.family,c.family):0;
    const familyStruct=c.family?dictionaryCjkStructureEvidence(query,c.family):{score:0,longestLength:0};
    const related=familyBase>=0.28 || Number(familyStruct.score||0)>=0.28 || Number(familyStruct.longestLength||0)>=2;
    let adjust=0;
    if (related) {
      if (c.roman==='VI') {
        if (explicit==='VI') adjust+=0.080;
        else if (explicit) adjust-=0.100;
        else adjust-=0.105;
      } else if (!c.roman && explicit==='VI') {
        adjust-=0.075;
      } else if (explicit && c.roman) {
        adjust += explicit===c.roman ? 0.045 : -0.065;
      } else if (explicit && !c.roman) {
        adjust-=0.045;
      }
      if (q.tags.length) {
        if (c.tags.length && q.tags.some(t=>c.tags.includes(t))) adjust+=0.030;
        else if (c.tags.length) adjust-=0.025;
        else adjust-=0.015;
      }
    }
    return adjust;
  }

  function dictionaryEvidenceSimilarity(query,candidate) {
    const q=dictionaryNormalize(query),c=dictionaryNormalize(candidate);
    if (!q || !c) return 0;
    if (q===c) return 1;
    let score=dictionarySimilarity(query,candidate);
    // Canonical substring recovery：OCR 前後混入雜訊，但完整正式名稱仍原封不動存在時，視為強證據。
    // 只允許「OCR 包含 canonical」這個方向；不因 candidate 只是 OCR 的延長版（例如多了 VI）就當 exact。
    if (c.length>=3 && q.includes(c)) {
      const extra=Math.max(0,q.length-c.length);
      score=Math.max(score, extra<=2?0.995:(extra<=5?0.985:0.965));
    }
    // v0.14.6：中文字結構相似度。它只在雙方都有至少 4 個中文字時提供 floor，
    // 利用同位置字、連續片段與字數，處理「部分漢字正確但其餘字形誤判」的小字 OCR。
    const struct=dictionaryCjkStructureEvidence(query,candidate);
    if (Math.min(struct.queryLength,struct.candidateLength)>=4 && struct.lengthRatio>=0.72) {
      let structuralFloor=0.35+struct.score*0.45;
      if (struct.positionMatches>=2 && struct.longestLength>=2 && struct.lengthRatio>=0.80) structuralFloor+=0.035;
      score=Math.max(score,Math.min(0.79,structuralFloor));
    }
    score+=dictionaryDirectionalVariantAdjustment(query,candidate);
    return Math.max(0,Math.min(1,score));
  }

  function dictionaryJobFamilyIds(jobID) {
    const id=String(jobID||'').trim();
    if (!id || id==='__ALL__') return new Set();
    const out=new Set([id]);
    // v0.14.7：只在「倒數第二碼不是 0」時展開最後一碼的轉職兄弟。
    // 例如 1312 -> 1310/1311/1312、412 -> 410/411/412；
    // 但 16001/16002、6002/6003 這類其實是不同職業入口，不能互相當成同職系。
    if (id.length>=3 && id[id.length-2]!=='0') {
      const branch=id.slice(0,-1);
      for (const j of (BATTLE_SKILL_DICTIONARY?.jobs||[])) {
        const jid=String(j.jobID);
        if (jid.length===id.length && jid.startsWith(branch)) out.add(jid);
      }
    }
    // 只對真正的轉職階段 ID（倒數第二碼非 0）回溯兩級：412 -> 410 -> 400；16212 -> 16210 -> 16200。
    // 16001/16002、6002/6003 這類職業入口不往 16000/6000 回溯，避免不同職業被接成同一候選池。
    if (id.length>=2 && id[id.length-2]!=='0') {
      for (let zeros=1;zeros<=Math.min(2,id.length-1);zeros++) {
        const candidate=id.slice(0,id.length-zeros)+'0'.repeat(zeros);
        if (candidate!==id) out.add(candidate);
      }
    }
    return out;
  }

  function dictionaryProfileByKey(key) {
    const text=String(key||'');
    if (text.startsWith('canonical:')) return dictionaryCanonicalProfileByName(text.slice('canonical:'.length));
    return (BATTLE_SKILL_DICTIONARY?.profiles||[]).find(p=>String(p.key)===text)||null;
  }

  function dictionaryProfileIds(profile,{family=true}={}) {
    const out=new Set();
    if (!profile) return out;
    for (const id0 of (profile.jobIDs||[])) {
      const id=String(id0);
      if (!id) continue;
      out.add(id);
      if (family) for (const x of dictionaryJobFamilyIds(id)) out.add(x);
    }
    return out;
  }

  function dictionaryCanonicalDefinitionByName(name) {
    const key=String(name||'').trim();
    return CANONICAL_BATTLE_JOBS.find(x=>x.name===key)||null;
  }

  const dictionaryCanonicalJobIdsCache=new Map();
  let dictionaryKnownJobIdsCache=null;
  function dictionaryCanonicalJobIds(def) {
    const cacheKey=String(def?.name||'');
    if (cacheKey && dictionaryCanonicalJobIdsCache.has(cacheKey)) return dictionaryCanonicalJobIdsCache.get(cacheKey);
    const ids=new Set((def?.jobIDs||[]).map(String));
    const db=BATTLE_SKILL_DICTIONARY;
    if (db?.skills?.length) {
      if (!dictionaryKnownJobIdsCache) dictionaryKnownJobIdsCache=new Set(db.skills.map(s=>String(s.jobID||'')));
      // PC WZ 的六轉技能常放在「四轉 jobID 最後一碼 2 → 4」的命名空間。
      // 例：16212 → 16214、6312 → 6314、112 → 114。只在該 jobID 實際存在時加入。
      for (const id of [...ids]) {
        if (/^\d+$/.test(id) && id.endsWith('2')) {
          const sixth=id.slice(0,-1)+'4';
          if (dictionaryKnownJobIdsCache.has(sixth)) ids.add(sixth);
        }
      }
    }
    if (cacheKey) dictionaryCanonicalJobIdsCache.set(cacheKey,ids);
    return ids;
  }

  function dictionaryCanonicalDefinitionForSkill(skill) {
    if (!skill) return null;
    const owner=String(skill.ownerJobID||'').trim(),jid=String(skill.jobID||'').trim();
    for (const def of CANONICAL_BATTLE_JOBS) {
      const ids=dictionaryCanonicalJobIds(def);
      if (owner && ids.has(owner)) return def;
      if (!owner && jid && ids.has(jid)) return def;
    }
    return null;
  }

  function dictionaryCanonicalProfileByName(name) {
    const def=dictionaryCanonicalDefinitionByName(name),db=BATTLE_SKILL_DICTIONARY;
    if (!def) return null;
    const ids=dictionaryCanonicalJobIds(def);
    const shared=new Set();
    for (const p of (db?.profiles||[])) {
      if ((p.jobIDs||[]).some(id=>ids.has(String(id)))) {
        for (const sid of (p.sharedSourceJobIDs||[])) shared.add(String(sid));
      }
    }
    let candidateCount=0;
    if (db?.skills?.length) {
      candidateCount=db.skills.filter(skill=>dictionarySkillMatchesIds(skill,ids)).length;
    }
    return {
      key:`canonical:${def.name}`, jobName:def.name, jobIDs:[...ids],
      sharedSourceJobIDs:[...shared], candidateCount, canonical:true, scopeState:def.scopeState||'active'
    };
  }

  function selectedJobDefinition() {
    const name=String(els.jobSelect?.value||'').trim();
    if(!name) return null;
    return SELECTABLE_BATTLE_JOBS.find(x=>x.name===name)||null;
  }

  function jobSelectionReady() { return Boolean(selectedJobDefinition()); }

  function jobSelectionAttackTypeRecord(jobName) {
    const type=String(window.GMSMJobSelectionProfileV01?.attackTypes?.[String(jobName||'').trim()]||'').toUpperCase();
    return ['PHYSICAL','MAGIC'].includes(type)?{attackType:type,source:'UX5_JOB_SELECTION'}:null;
  }

  function selectedJobAttackInfo(def=selectedJobDefinition()) {
    if(!def) return {ready:false,attackType:'UNKNOWN',internal:'',display:''};
    const eng=hexaEngine();
    const internal=eng?.canonicalJob?eng.canonicalJob(def.name):def.name;
    const formal=formalAttackTypeForCanonicalJob(internal,def.name);
    const supplemental=jobSelectionAttackTypeRecord(def.name);
    const attack=formal.ready?formal:(supplemental?{attackType:supplemental.attackType,record:supplemental,ready:true}:formal);
    return {...attack,internal,display:def.name};
  }

  function jobAttackTypeLabel(type) {
    return String(type||'').toUpperCase()==='MAGIC'?'魔法':(String(type||'').toUpperCase()==='PHYSICAL'?'物理':'尚未確認');
  }

  function selectedJobHasHexaData(def=selectedJobDefinition()) {
    if(!def) return false;
    const eng=hexaEngine();
    const internal=eng?.canonicalJob?eng.canonicalJob(def.name):def.name;
    const defs=eng?.allCoreDefinitions?eng.allCoreDefinitions(internal):[];
    return Array.isArray(defs)&&defs.length>0;
  }

  function updateJobSelectionUi() {
    const def=selectedJobDefinition(),attack=selectedJobAttackInfo(def);
    const ready=Boolean(def&&attack.ready);
    els.jobSetup?.classList.toggle('is-required',!def);
    els.jobSetup?.classList.toggle('is-selected',Boolean(def));
    if(els.jobAttackTypeDisplay) els.jobAttackTypeDisplay.textContent=def?(attack.ready?jobAttackTypeLabel(attack.attackType):'攻擊類型待補'):'選擇職業後自動設定';
    if(els.uxPlayerJobStatus) els.uxPlayerJobStatus.textContent=def?`${def.name} · ${jobAttackTypeLabel(attack.attackType)}`:'尚未選擇';
    if(els.jobSetupStatus) {
      if(!def) els.jobSetupStatus.textContent='請先選擇職業，再開始角色或戰鬥分析。';
      else {
        const hexa=selectedJobHasHexaData(def)?'六轉資料可用':'六轉資料尚未完整';
        els.jobSetupStatus.textContent=`已鎖定 ${def.name}；戰鬥技能只比對 ${def.name} 與共通技能。${hexa}。`;
      }
    }
    if(els.battleRecognizeBtn && !battleRecognitionRunning) els.battleRecognizeBtn.disabled=!ready || !battleImages.length;
    renderBattlePairUploader();
    return {def,attack,ready};
  }

  function resetAutoDictionaryIdentityForJobChange(rows=battleParsedRows) {
    for(const row of rows) {
      const source=String(row?.nameResolution?.source||'');
      const dictionaryDerived=['skill-dictionary-auto','skill-dictionary-user','user-memory'].includes(source);
      if(dictionaryDerived) {
        if(source!=='skill-dictionary-auto') row.manualName=null;
        row.dictionaryName=null; row.dictionaryAccepted=null; row.dictionaryFamilyName=null; row.dictionaryFamilyResolution=null;
        row.dictionaryOwnership=null; row.variantPending=false; row.msmOfficialConflict=null; row.memoryConflict=null; row.userMemoryCandidate=null;
        row.canonicalSkillName=null; row.skillFamily=null; row.skillVariant=null;
        row.nameResolution={...(row.nameResolution||{}),source:'ocr',level:'low',consistency:'job-changed'};
      }
      row.dictionaryCandidates=[]; row.dictionaryReferenceCandidates=[]; row.dictionaryExactMatch=false; row.dictionaryAutoReason='';
    }
  }

  const skillMultiplierManualHint='技能說明寫 500%，就填 500。多段技能請填想比較的那一段。';

  function skillMultiplierOptions() {
    const job=$('skillMultiplierJob').value;
    const {internal}=selectedJobAttackInfo(SELECTABLE_BATTLE_JOBS.find(option=>option.name===job)||null);
    const catalog=window.GMSMSkillMultiplierPresetsV1||{};
    const presets=catalog[internal]||[];
    if(internal==='Sia') return presets;
    const verifiedNames=window.GMSMSkillMultiplierNamesV1?.[internal]||[];
    const pilotOrigins=presets.filter(choice=>choice.group==='起源技能').map(({id,name,group})=>({id,name,group}));
    const names=pilotOrigins.length
      ? [...pilotOrigins,...verifiedNames.filter(choice=>choice.group==='精通技能')]
      : verifiedNames;
    const groups=window.GMSMSkillMultiplierJobGroupsV1||[];
    const group=groups.find(entry=>entry.jobs.includes(job))||
      groups.find(entry=>entry.verifiedOwnerCodes?.includes(internal));
    if(!group) return names;
    const stars=window.GMSMStellarCodeMultipliersV1?.[group.id]||[];
    return [...names,...(stars.length?stars:[{id:group.id,name:group.name,group:'星辰代碼'}])];
  }

  function selectedSkillMultiplierChoice() {
    return skillMultiplierOptions().find(choice=>choice.id===$('skillMultiplierSkill').value);
  }

  function updateSkillMultiplierLevels() {
    const level=$('skillMultiplierLevel');
    const choice=selectedSkillMultiplierChoice();
    level.replaceChildren(new Option('選擇等級',''));
    for (const value of Object.keys(choice?.levels||{})) level.add(new Option(`Lv.${value}`,value));
    level.disabled=level.options.length===1;
    $('skillMultiplierLevelField').hidden=level.disabled;
  }

  function resetSkillMultiplierChoices() {
    const choices=skillMultiplierOptions();
    const skill=$('skillMultiplierSkill');
    skill.replaceChildren(new Option('選擇技能',''));
    const groups=new Map();
    for (const choice of choices) {
      if (!groups.has(choice.group)) {
        const group=document.createElement('optgroup');
        group.label=choice.group;
        groups.set(choice.group,group);
        skill.appendChild(group);
      }
      groups.get(choice.group).appendChild(new Option(choice.name,choice.id));
    }
    skill.add(new Option('自訂','custom'));
    skill.disabled=!$('skillMultiplierJob').value;
    updateSkillMultiplierLevels();
    $('skillMultiplierHint').textContent=$('skillMultiplierJob').value&&!choices.length
      ? '這個職業目前沒有可顯示的技能資料。請手動輸入技能傷害%。'
      : skillMultiplierManualHint;
  }

  function skillPresetHint(choice,multiplier){
    return `已帶入技能傷害 ${multiplier}%。${choice.note==='依遊戲技能說明的逐級顯示值試算。'?'':choice.note||''}`;
  }
  function applySkillMultiplierChoice() {
    const choice=selectedSkillMultiplierChoice();
    const level=$('skillMultiplierLevel').value;
    const multiplier=choice?.multiplier??choice?.levels?.[level];
    els.skillDamage.value=multiplier??'';
    $('skillMultiplierHint').textContent=multiplier
      ? skillPresetHint(choice,multiplier)
      : !choice?.levels && $('skillMultiplierSkill').value
        ? ['請手動輸入技能傷害%。',choice?.note].filter(Boolean).join('')
        : '選擇技能與等級，或手動輸入單段倍率。';
    els.skillDamage.dispatchEvent(new Event('input',{bubbles:true}));
  }

  function applySelectedJob(name,{persist=true,reprocess=true,previousName=''}={}) {
    const def=SELECTABLE_BATTLE_JOBS.find(x=>x.name===String(name||'').trim())||null;
    const next=def?.name||'';
    if(els.jobSelect && els.jobSelect.value!==next) els.jobSelect.value=next;
    if(els.battleDictionaryJob) {
      const value=def?`canonical:${def.name}`:'';
      if(els.battleDictionaryJob.value!==value) els.battleDictionaryJob.value=value;
    }
    battleDictionaryInferredProfile=null; battleDictionaryInferredSharedNamespace=null; battleDictionaryLastScope=null;
    if(persist) {
      try { next?localStorage.setItem(JOB_SELECTION_STORAGE_KEY,next):localStorage.removeItem(JOB_SELECTION_STORAGE_KEY); } catch(_) {}
    }
    if (previousName && previousName!==next) els.skillDamage.value='';
    const state=updateJobSelectionUi();
    const policy=applyManualAttackTypePolicy();
    if(policy.locked) {
      els.attackTypeStatus.textContent=`${policy.formal.display} · ${jobAttackTypeLabel(policy.formal.attackType)}`;
      els.attackTypeHint.textContent='主要攻擊類型已依你選擇的職業自動設定。';
    }
    if(reprocess && next && battleParsedRows.length) {
      resetAutoDictionaryIdentityForJobChange();
      const scope=battleDictionaryScope({caller:'applySelectedJob',reason:'player job selection changed',phase:'job-scoped resolver'});
      if(scope.skills.length) resolveBattleRowsWithDictionary({render:false});
      syncBattleFormalFields();
      refreshBattleResearchPriorities(); renderBattleRows(); renderBattleResearchSummary(); renderBattleSessionSummary();
    }
    if(Object.keys(recognized).length || Object.keys(activeCharacterCells).length) {
      highlightActiveAttackGroup(); ensureDefaultCompareRows(true); refreshCompareOptions(); updateCalcContextStatus(); updateAllCompareRowMeta(); rerenderComparisonResultsIfVisible();
    }
    requestHexaEfficiencyRefresh(); updateBattleDictionaryStatus();
    return state;
  }

  function initializeJobSelectionUI() {
    if(!els.jobSelect) return;
    const current=String(els.jobSelect.value||'');
    els.jobSelect.innerHTML='<option value="">請選擇職業</option>';
    const frag=document.createDocumentFragment();
    for(const def of SELECTABLE_BATTLE_JOBS) {
      const o=document.createElement('option'); o.value=def.name; o.textContent=def.name; frag.appendChild(o);
    }
    els.jobSelect.appendChild(frag);
    let stored='';
    try { stored=String(localStorage.getItem(JOB_SELECTION_STORAGE_KEY)||'').trim(); } catch(_) {}
    const initial=SELECTABLE_BATTLE_JOBS.some(x=>x.name===stored)?stored:(SELECTABLE_BATTLE_JOBS.some(x=>x.name===current)?current:'');
    applySelectedJob(initial,{persist:false,reprocess:false});
    els.jobSelect.addEventListener('change',()=>{
      const previous=String(els.jobSelect.dataset.appliedJob||'');
      const next=String(els.jobSelect.value||'');
      if(previous && next!==previous && (battleParsedRows.length || activeNoBurstBaseline())) {
        const ok=window.confirm(`更換職業會清除目前的戰鬥分析與無增傷基準，避免把 ${previous} 的技能資料套到其他職業。是否繼續？`);
        if(!ok) { els.jobSelect.value=previous; return; }
        clearBattleAnalysis({clearCalibration:true}); clearNoBurstBaseline(); resetBattlePairFiles();
      }
      if(previous && next!==previous && (image || Object.keys(recognized).length || Object.keys(activeCharacterCells).length)) {
        const clearCharacter=window.confirm(`要同時清除 ${previous} 已辨識的角色能力與圖片嗎？

確定：清除角色資料
取消：保留目前角色資料（更換職業後請自行確認數值仍適用）`);
        if(clearCharacter) clearCharacterDataForJobChange();
      }
      applySelectedJob(next,{persist:true,reprocess:true,previousName:previous});
      els.jobSelect.dataset.appliedJob=next;
    });
    els.jobSelect.dataset.appliedJob=initial;
  }

  function dictionaryCanonicalProfileForProfile(profile) {
    if (!profile) return null;
    const pids=new Set((profile.jobIDs||[]).map(String));
    let best=null,bestHits=0;
    for (const def of CANONICAL_BATTLE_JOBS) {
      const hits=[...dictionaryCanonicalJobIds(def)].reduce((n,id)=>n+(pids.has(String(id))?1:0),0);
      if (hits>bestHits) { best=def; bestHits=hits; }
    }
    return best?dictionaryCanonicalProfileByName(best.name):null;
  }

  function dictionaryCustomNames() {
    const text=String(els.battleDictionaryCustom?.value||'');
    const seen=new Set(),out=[];
    text.split(/\r?\n/).map(x=>normalizeBattleNameDisplay(x)).filter(Boolean).forEach(name=>{
      const k=dictionaryNormalize(name); if (!k || seen.has(k)) return; seen.add(k);
      out.push({tier:'CUSTOM',score:100,jobID:'MSM',ownerJobID:'MSM',jobName:'MapleStory M 自訂',ownerJobName:'MapleStory M 自訂',skillID:`custom:${out.length+1}`,skillName:name,custom:true});
    });
    return out;
  }

  function dictionarySkillMatchesIds(skill,ids) {
    if (!skill || !ids?.size) return false;
    return ids.has(String(skill.jobID||'')) || ids.has(String(skill.ownerJobID||''));
  }

  function dictionarySkillsForProfile(profile,{family=true,tier='smart',extraSharedSourceJobIDs=[]}={}) {
    const db=BATTLE_SKILL_DICTIONARY;
    if (!db?.skills?.length || !profile) return [];
    const ids=dictionaryProfileIds(profile,{family});
    const sharedSourceIds=new Set([...(profile.sharedSourceJobIDs||[]),...(extraSharedSourceJobIDs||[])].map(String));
    let base=db.skills.filter(s=>dictionarySkillMatchesIds(s,ids) || sharedSourceIds.has(String(s.jobID||'')) || s.global===true || String(s.jobID)==='000' || (String(s.jobID)==='40000' && !s.ownerJobID));
    base=base.filter(s=>!s.eligibility || window.GMSMSkillEligibilityV01?.allows(s,ids,profile.jobName));
    if (tier==='primary') base=base.filter(s=>s.tier==='PRIMARY');
    return base;
  }

  function dictionaryProfileKeyForSkill(skill) {
    const db=BATTLE_SKILL_DICTIONARY;
    if (!skill || !db?.profiles?.length) return '';
    const ownerName=String(skill.ownerJobName||'').trim();
    if (ownerName) {
      const p=db.profiles.find(x=>x.jobName===ownerName);
      if (p) return p.key;
    }
    const ids=[String(skill.ownerJobID||''),String(skill.jobID||'')].filter(Boolean);
    for (const p of db.profiles) {
      const pids=new Set((p.jobIDs||[]).map(String));
      if (ids.some(x=>pids.has(x))) return p.key;
    }
    return '';
  }

  function battleDictionaryAllInferenceSkills() {
    const db=BATTLE_SKILL_DICTIONARY;
    if (!db?.skills?.length) return [];
    // v0.14.23：自動判斷允許 50 個 PC-backed ACTIVE 職業＋施亞 Dictionary v0.5 VALIDATION profile。
    // runtime 字典仍移除 GM／活動／800xxx／非支援 profile；DEFERRED/REMOVED 職業不參與推定。
    return db.skills.filter(s=>s.tier==='PRIMARY' && !s.global && dictionaryCanonicalDefinitionForSkill(s));
  }

  function dictionaryBaseJobName(name) {
    let x=String(name||'').trim();
    if (!x) return x;
    x=x.replace(/\s*[-－]\s*[1-4一二三四]轉\s*$/,'').replace(/[（(][一二三四1-4]轉[）)]\s*$/,'');
    const suffixes=['的祕笈','祕笈','的秘笈','秘笈','入門','嚮導','之路','的基本','的基礎'];
    for (const suf of suffixes) if (x.endsWith(suf) && x.length>suf.length+1) { x=x.slice(0,-suf.length); break; }
    return x.trim()||String(name||'').trim();
  }

  function dictionaryMergedProfile(baseName,members=[]) {
    const jobIDs=new Set(),shared=new Set(); let candidateCount=0;
    for (const p of members) {
      for (const id of (p?.jobIDs||[])) jobIDs.add(String(id));
      for (const id of (p?.sharedSourceJobIDs||[])) shared.add(String(id));
      candidateCount+=Number(p?.candidateCount||0);
    }
    return {key:`base:${baseName}`,jobName:baseName,jobIDs:[...jobIDs],sharedSourceJobIDs:[...shared],candidateCount,memberProfiles:members.map(p=>p.key)};
  }

  function dictionaryProfileFamilyGroup(profile) {
    const db=BATTLE_SKILL_DICTIONARY;
    if (!profile || !db?.profiles?.length) return {members:profile?[profile]:[],groupKey:profile?.key||'',baseName:dictionaryBaseJobName(profile?.jobName||'')};
    const direct=new Set((profile.jobIDs||[]).map(String));
    const expanded=dictionaryProfileIds(profile,{family:true});
    const members=db.profiles.filter(p=>(p.jobIDs||[]).some(id=>expanded.has(String(id))));
    if (!members.some(p=>p.key===profile.key)) members.push(profile);
    // 顯示名稱優先取同職系中較高轉職（jobID 數值較大）的 profile，再去掉「祕笈／之路」等階段詞。
    const representative=[...members].sort((a,b)=>{
      const am=Math.max(0,...(a.jobIDs||[]).map(x=>Number(x)||0)),bm=Math.max(0,...(b.jobIDs||[]).map(x=>Number(x)||0));
      return bm-am || Number(b.candidateCount||0)-Number(a.candidateCount||0);
    })[0]||profile;
    const baseName=dictionaryBaseJobName(representative.jobName)||dictionaryBaseJobName(profile.jobName)||profile.jobName;
    const groupKey=`family:${[...new Set(members.map(p=>p.key))].sort().join('|')}`;
    return {members,groupKey,baseName};
  }

  function inferBattleValidationProfile(rows=battleParsedRows) {
    const db=BATTLE_SKILL_DICTIONARY;
    if (!db?.skills?.length || !rows?.length) return null;
    const validationDefs=CANONICAL_BATTLE_JOBS.filter(x=>x.scopeState==='validation');
    if (!validationDefs.length) return null;
    const ranked=[];
    for (const def of validationDefs) {
      const profile=dictionaryCanonicalProfileByName(def.name);
      if (!profile) continue;
      const skills=db.skills.filter(skill=>skill.msmConfirmed===true && dictionaryCanonicalDefinitionForSkill(skill)?.name===def.name);
      if (!skills.length) continue;
      let score=0,strong=0,veryStrong=0,support=0;
      const examples=[];
      for (const row of rows) {
        if (['common','added','other'].includes(row?.manualCategory||row?.category||'class')) continue;
        const evidence=battleDictionaryRowEvidence(row);
        if (!evidence.length) continue;
        const top=resolveNameAgainstDictionary(evidence,skills,2)[0];
        if (!top) continue;
        const m=Number(top.matchScore||0);
        const len=dictionaryNormalize(top.skillName).length;
        // M-only 驗證職業只把長名稱／高相似度視為職業辨識錨點。
        // 「極點／連結」等短詞可增加 support，但不允許單獨把職業判成施亞。
        const useful=(len>=4 && m>=0.68) || (len>=3 && m>=0.86) || m>=0.97;
        if (!useful) continue;
        support++;
        const w=Math.max(0,m-0.56);
        score+=w*w*(top.msmConfirmed?1.35:1);
        if ((len>=4 && m>=0.80) || m>=0.94) strong++;
        if ((len>=4 && m>=0.90) || m>=0.975) veryStrong++;
        if (examples.length<6) examples.push({ocr:top.bestEvidence||'',skill:top.skillName,matchScore:m});
      }
      let confidence='low';
      if ((veryStrong>=2 || strong>=3) && support>=2 && score>=0.18) confidence='high';
      else if ((veryStrong>=1 || strong>=2) && support>=2 && score>=0.09) confidence='medium';
      ranked.push({key:`canonical:${def.name}`,baseName:def.name,profile,score,strong,veryStrong,rows:support,support,best:Math.max(0,...examples.map(x=>x.matchScore)),examples,confidence,validationEvidence:true});
    }
    ranked.sort((a,b)=>b.score-a.score || b.veryStrong-a.veryStrong || b.strong-a.strong || b.support-a.support);
    const top=ranked[0],second=ranked[1];
    if (!top || top.confidence==='low') return null;
    const margin=top.score-(second?.score||0),ratio=top.score/Math.max(0.0001,second?.score||0.0001);
    return {...top,margin,ratio,runnerUp:second||null};
  }

  function inferBattleDictionaryProfile(rows=battleParsedRows) {
    const db=BATTLE_SKILL_DICTIONARY;
    if (!db?.skills?.length || !rows?.length) return null;
    // v0.14.23：VALIDATION 職業先用自身 Dictionary v0.5 已觀測候選做獨立聚合。
    // 只在多列強證據達 high 時提前鎖定，避免 PC 4,000+ 候選以弱 fuzzy 數量優勢誤判職業。
    const validationFirst=inferBattleValidationProfile(rows);
    if (validationFirst?.confidence==='high') return validationFirst;
    const skills=battleDictionaryAllInferenceSkills();
    const scores=new Map();
    for (const row of rows) {
      const evidence=battleDictionaryRowEvidence(row);
      if (!evidence.length) continue;
      const candidates=resolveNameAgainstDictionary(evidence,skills,12);
      // v0.14.13：所有 1~4 轉／WZ 書名先收斂成使用者可見的單一 ACTIVE 職業。
      const perJob=new Map();
      for (const c of candidates) {
        if (c.matchScore<0.50) continue;
        const def=dictionaryCanonicalDefinitionForSkill(c);
        if (!def) continue;
        const profile=dictionaryCanonicalProfileByName(def.name);
        if (!profile) continue;
        const old=perJob.get(def.name);
        if (!old || c.matchScore>old.c.matchScore) perJob.set(def.name,{c,profile});
      }
      for (const [jobName,item] of perJob) {
        const {c,profile}=item;
        const x=scores.get(jobName)||{key:`canonical:${jobName}`,baseName:jobName,score:0,strong:0,veryStrong:0,rows:0,best:0,examples:[]};
        const w=Math.max(0,c.matchScore-0.43);
        x.score+=w*w*(c.tier==='PRIMARY'?1:0.82);
        x.rows++;
        if (c.matchScore>=0.70) x.strong++;
        if (c.matchScore>=0.84) x.veryStrong++;
        x.best=Math.max(x.best,c.matchScore);
        if (x.examples.length<4) x.examples.push({ocr:c.bestEvidence||'',skill:c.skillName,matchScore:c.matchScore});
        scores.set(jobName,x);
      }
    }
    const ranked=[...scores.values()].sort((a,b)=>b.score-a.score || b.veryStrong-a.veryStrong || b.strong-a.strong);
    if (!ranked.length) return null;
    const buildProfile=(x)=>dictionaryCanonicalProfileByName(x?.baseName||'');
    const top=ranked[0],second=ranked[1];
    const profile=buildProfile(top);
    if (!profile) return null;
    const margin=top.score-(second?.score||0), ratio=top.score/Math.max(0.0001,second?.score||0.0001);
    let confidence='low';
    if ((top.veryStrong>=2 || top.strong>=3) && top.score>=0.20 && (margin>=0.07 || ratio>=1.30)) confidence='high';
    else if ((top.strong>=2 || top.veryStrong>=1) && top.score>=0.10 && (margin>=0.035 || ratio>=1.18)) confidence='medium';
    const general={...top,profile,confidence,margin,ratio,runnerUp:second?{...second,profile:buildProfile(second)}:null};
    if (validationFirst?.confidence==='medium' && general.confidence==='low') return validationFirst;
    return general;
  }

  const BATTLE_SHARED_5TH_NAMESPACE_IDS = ['40001','40002','40003','40004','40005'];

  function inferBattleSharedNamespace(profile,rows=battleParsedRows) {
    // v0.14.5：不把任何「單一職業 = 4000X」的對照特例寫死。
    // 若 profile 本身已由 reqSkill 推得 shared namespace，就沿用；否則用整場多列 OCR 證據在 40001～40005 之間自動探索。
    const db=BATTLE_SKILL_DICTIONARY;
    if (!profile || !db?.skills?.length) return null;
    const configured=(profile.sharedSourceJobIDs||[]).map(String).filter(x=>BATTLE_SHARED_5TH_NAMESPACE_IDS.includes(x));
    if (configured.length) return {jobID:configured[0],configured:true,confidence:'high',support:99,score:1,margin:1};
    const namespaceSkills=new Map();
    for (const ns of BATTLE_SHARED_5TH_NAMESPACE_IDS) {
      const list=db.skills.filter(s=>String(s.jobID||'')===ns && s.tier==='PRIMARY' && s.skillName);
      if (list.length) namespaceSkills.set(ns,list);
    }
    const ranked=[];
    for (const [ns,skills] of namespaceSkills) {
      let score=0,strong=0,veryStrong=0;
      const matches=[];
      for (const row of (rows||[])) {
        const ev=battleDictionaryRowEvidence(row);
        if (!ev.length) continue;
        const top=resolveNameAgainstDictionary(ev,skills,2)[0];
        if (!top) continue;
        const m=Number(top.matchScore||0),margin=Number(top.margin||0);
        if (m>=0.60) {
          score+=Math.max(0,m-0.48)**2;
          matches.push({row,skill:top.skillName,matchScore:m,margin});
          if (m>=0.76 && margin>=0.07) strong++;
          if (m>=0.90 && margin>=0.05) veryStrong++;
        }
      }
      ranked.push({jobID:ns,score,strong,veryStrong,support:matches.length,matches});
    }
    ranked.sort((a,b)=>b.score-a.score || b.veryStrong-a.veryStrong || b.strong-a.strong || b.support-a.support);
    const top=ranked[0],second=ranked[1];
    if (!top || top.support<2) return null;
    const margin=top.score-(second?.score||0),ratio=top.score/Math.max(0.0001,second?.score||0.0001);
    let confidence='low';
    if ((top.veryStrong>=2 || top.strong>=3) && (margin>=0.06 || ratio>=1.35)) confidence='high';
    else if ((top.strong>=2 || top.veryStrong>=1) && (margin>=0.025 || ratio>=1.18)) confidence='medium';
    if (confidence==='low') return null;
    return {...top,confidence,margin,ratio,runnerUp:second||null,configured:false};
  }

  function battleSharedNamespaceMemoKey(profile,rows=battleParsedRows) {
    const profileKey=String(profile?.jobName||profile?.jobID||profile?.key||'');
    const evidenceKey=(rows||[]).map((row,index)=>{
      const evidence=battleDictionaryRowEvidence(row).map(e=>e.key).sort().join(',');
      return `${row?.rowId||index}:${evidence}`;
    }).join('|');
    return `${battleDatasetRevision}::${profileKey}::${evidenceKey}`;
  }

  function inferBattleSharedNamespaceMemoized(profile,rows=battleParsedRows) {
    const key=battleSharedNamespaceMemoKey(profile,rows);
    if (battleSharedNamespaceMemo.valid && battleSharedNamespaceMemo.key===key) {
      battleTraceCounter('sharedNamespaceMemoHits');
      return battleSharedNamespaceMemo.value;
    }
    const value=inferBattleSharedNamespace(profile,rows);
    battleSharedNamespaceMemo={key,value,valid:true};
    battleTraceCounter('sharedNamespaceMemoMisses');
    return value;
  }

  function battleDictionaryScope({allowSharedRenderContext=true,caller='unknown',reason='unspecified',phase='unspecified'}={}) {
    const scopeStartedAt=performance.now();
    const scopeTrace=(scope,mode)=>{
      battleTraceRecord('dictionary scope construction',scopeStartedAt,{caller,reason,phase,mode,rowRenderContext:Boolean(battleRenderContext)});
      return scope;
    };
    if (allowSharedRenderContext && battleRenderContext?.scope) {
      battleDictionaryLastScope=battleRenderContext.scope;
      return scopeTrace(battleRenderContext.scope,'shared-reuse');
    }
    if (interactivePerformanceTrace?.active) interactivePerformanceTrace.counters.dictionaryScopeBuilds++;
    if (battleOcrOnlyMode()) {
      const scope={skills:[],primarySkills:[],label:'純 OCR 診斷（技能字典／M 正式名稱／名稱記憶停用）',jobID:'__OCR_ONLY__',tier:'none',family:false,customCount:0,profile:null,inferred:false,sharedNamespaceInference:null,ocrOnly:true};
      battleDictionaryLastScope=scope;
      return scopeTrace(scope,'fresh');
    }
    const db=BATTLE_SKILL_DICTIONARY;
    if (!db?.skills?.length) return scopeTrace({skills:[],primarySkills:[],label:'字典未載入',jobID:'',tier:'smart',profile:null,inferred:false},'fresh');
    const selected=String(els.battleDictionaryJob?.value||'');
    const tier=String(els.battleDictionaryTier?.value||'smart');
    const family=Boolean(els.battleDictionaryFamily?.checked);
    const customStartedAt=performance.now();
    const custom=dictionaryCustomNames();
    battleRowViewModelTraceRecord('Battle row VM: dictionary custom-name / localStorage lookup',customStartedAt,{maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
    let profile=null,inferred=false;
    if (selected==='__AUTO__') {
      profile=battleDictionaryInferredProfile?.profile||null;
      inferred=Boolean(profile);
    } else if (selected.startsWith('canonical:')) {
      profile=dictionaryCanonicalProfileByName(selected.slice('canonical:'.length));
    } else if (selected.startsWith('profile:') || selected.startsWith('name:')) {
      // 舊測試／舊書籤相容：若原始 WZ profile 可對應玩家職業，先收斂到單一職業。
      const raw=dictionaryProfileByKey(selected.replace(/^profile:/,'name:')) || dictionaryProfileByKey(selected);
      profile=dictionaryCanonicalProfileForProfile(raw)||raw;
    }
    battleDictionaryInferredSharedNamespace=null;
    let base=[];
    if (selected==='__ALL__') base=db.skills;
    else if (profile) {
      const sharedNamespaceStartedAt=performance.now();
      battleDictionaryInferredSharedNamespace=battleParsedRows.length?inferBattleSharedNamespaceMemoized(profile,battleParsedRows):null;
      if (battleParsedRows.length && interactivePerformanceTrace?.active) interactivePerformanceTrace.counters.sharedNamespaceInferenceCalls++;
      if (battleParsedRows.length) {
        battleTraceRecord('inferBattleSharedNamespace',sharedNamespaceStartedAt,{caller,reason,phase,rowRenderContext:Boolean(battleRenderContext),battleRowCount:(battleParsedRows||[]).length});
        battleRowViewModelTraceRecord('Battle row VM: shared namespace inference / common-namespace scan',sharedNamespaceStartedAt,{maxDamageDependency:'STATIC_FOR_BATTLE_SESSION',battleRowCount:(battleParsedRows||[]).length});
      }
      const extraShared=(battleDictionaryInferredSharedNamespace && !battleDictionaryInferredSharedNamespace.configured)?[battleDictionaryInferredSharedNamespace.jobID]:[];
      const profileSkillsStartedAt=performance.now();
      base=dictionarySkillsForProfile(profile,{family,tier:tier==='primary'?'primary':'all',extraSharedSourceJobIDs:extraShared});
      battleRowViewModelTraceRecord('Battle row VM: profile dictionary candidate-pool construction',profileSkillsStartedAt,{maxDamageDependency:'STATIC_FOR_BATTLE_SESSION',candidateCount:base.length});
    }
    else if (selected && selected!=='__AUTO__') {
      const ids=family?dictionaryJobFamilyIds(selected):new Set([selected]);
      base=db.skills.filter(s=>dictionarySkillMatchesIds(s,ids) || s.global===true || String(s.jobID)==='000' || (String(s.jobID)==='40000' && !s.ownerJobID));
      base=base.filter(s=>!s.eligibility || window.GMSMSkillEligibilityV01?.allows(s,ids,''));
      if (tier==='primary') base=base.filter(s=>s.tier==='PRIMARY');
    }
    const skills=[...custom,...base];
    const primarySkills=[...custom,...base.filter(s=>s.tier==='PRIMARY' || s.custom)];
    let label='';
    if (selected==='__AUTO__') {
      const shared=battleDictionaryInferredSharedNamespace && !battleDictionaryInferredSharedNamespace.configured ? ` · 五轉共通 ${battleDictionaryInferredSharedNamespace.jobID} 自動推定` : '';
      label=profile?`自動判斷：${profile.jobName}${battleDictionaryInferredProfile?.confidence?`（${battleDictionaryInferredProfile.confidence==='high'?'高':'中'}信心）`:''}${profile.scopeState==='validation'?' · 實機驗證中':''}${shared}`:'自動判斷：尚未確定職業';
    }
    else if (selected==='__ALL__') label='全部 PC 候選（除錯）';
    else if (profile) label=`${profile.jobName}${profile.scopeState==='validation'?'（實機驗證中）':''}${family?'＋職系':''}${battleDictionaryInferredSharedNamespace && !battleDictionaryInferredSharedNamespace.configured?` · 五轉共通 ${battleDictionaryInferredSharedNamespace.jobID} 自動推定`:''}`;
    else if (custom.length) label='僅自訂 M 名稱';
    else label='尚未選職業';
    battleDictionaryLastScope={skills,primarySkills,label,jobID:selected,tier,family,customCount:custom.length,profile,inferred,sharedNamespaceInference:battleDictionaryInferredSharedNamespace};
    return scopeTrace(battleDictionaryLastScope,'fresh');
  }

  function battleDictionaryRowEvidence(row) {
    const out=[];
    const push=(name,source,weight=1)=>{ name=normalizeBattleNameDisplay(name); if (!name || name==='未辨識技能名稱') return; const k=dictionaryNormalize(name); if (!k) return; if (!out.some(x=>x.key===k)) out.push({name,key:k,source,weight}); };
    push(row?.manualName,'manual',1.08); push(row?.name,'main',1);
    for (const e of row?.nameEvidence||[]) push(e?.name,'row',.96);
    for (const e of row?.dedicatedNameEvidence||[]) push(e?.name,'tesseract',.92);
    for (const e of row?.paddleNameEvidence||[]) push(e?.name,'paddle',.94);
    // v0.14.9：Adaptive ROI 的同張多裁切只作候選證據，不在 Session 共識層重複投票；字典可看到不同裁切留下的合法文字，以便從「P / o」之外找到真正名稱。
    for (const e of row?.paddleNameAlternatives||[]) push(e?.name,'paddle-adaptive',.91);
    push(row?.ocrNameSuggestion?.name,'suggestion',.9);
    return out;
  }

  function resolveNameAgainstDictionary(queryOrEvidence,scopeSkills,limit=5) {
    const evidence=Array.isArray(queryOrEvidence)?queryOrEvidence:[{name:String(queryOrEvidence||''),source:'probe',weight:1}];
    if (!evidence.length || !scopeSkills?.length) return [];
    const results=[];
    for (const skill of scopeSkills) {
      const name=skill.skillName; if (!name) continue;
      const candidateNames=[...new Set([name,...(skill.aliases||[]),skill.canonicalSkillName].map(x=>normalizeBattleNameDisplay(x)).filter(Boolean))];
      const sims=[];
      for (const e of evidence) for (const candidateName of candidateNames) {
        const sim=dictionaryEvidenceSimilarity(e.name,candidateName);
        const structure=dictionaryCjkStructureEvidence(e.name,candidateName);
        sims.push({sim,weighted:sim*Number(e.weight||1),e,structure,candidateName});
      }
      sims.sort((a,b)=>b.weighted-a.weighted);
      const best=sims[0]?.sim||0;
      if (best<0.20) continue;
      const second=sims[1]?.sim||0;
      const support=sims.filter(x=>x.sim>=0.58).length;
      let score=best*.88+Math.min(.08,second*.08)+Math.min(.04,Math.max(0,support-1)*.02);
      if (skill.tier==='PRIMARY') score+=.016;
      if (skill.custom) score+=.02;
      if (skill.msmConfirmed) score+=.035;
      score=Math.max(0,Math.min(1,score));
      const bestStruct=[...sims].sort((a,b)=>(b.structure?.score||0)-(a.structure?.score||0))[0]?.structure||{};
      results.push({...skill,matchScore:score,bestEvidence:sims[0]?.e?.name||'',bestEvidenceSource:sims[0]?.e?.source||'',support,
        structureScore:Number(bestStruct.score||0),structurePositionMatches:Number(bestStruct.positionMatches||0),structureLongestLength:Number(bestStruct.longestLength||0),structureLengthRatio:Number(bestStruct.lengthRatio||0),
        matchedCandidateName:sims[0]?.candidateName||name});
    }
    results.sort((a,b)=>b.matchScore-a.matchScore || Number(Boolean(b.msmConfirmed))-Number(Boolean(a.msmConfirmed)) || (b.tier==='PRIMARY'?1:0)-(a.tier==='PRIMARY'?1:0) || String(a.skillName).localeCompare(String(b.skillName),'zh-Hant'));
    const seen=new Set(),unique=[];
    for (const r of results) { const k=dictionaryNormalize(r.skillName); if (seen.has(k)) continue; seen.add(k); unique.push(r); if (unique.length>=limit) break; }
    const top=unique[0]?.matchScore||0,second=unique[1]?.matchScore||0;
    return unique.map((r,i)=>({...r,margin:i===0?top-second:0,confidence:(r.matchScore>=.88&&(i!==0||top-second>=.045))?'high':(r.matchScore>=.70?'medium':'low')}));
  }

  const dictionaryOwnerMultiplicityCache=new Map();

  function dictionarySkillOwnerMultiplicity(skill) {
    const key=dictionaryNormalize(skill?.skillName||'');
    if (!key) return 0;
    if (dictionaryOwnerMultiplicityCache.has(key)) return dictionaryOwnerMultiplicityCache.get(key);
    const owners=new Set();
    for (const s of (BATTLE_SKILL_DICTIONARY?.skills||[])) {
      if (dictionaryNormalize(s?.skillName||'')!==key) continue;
      const owner=String(s?.ownerJobID||s?.jobID||'');
      if (owner) owners.add(owner);
    }
    const n=owners.size; dictionaryOwnerMultiplicityCache.set(key,n); return n;
  }

  function dictionarySkillScopeLayer(skill,scope) {
    if (!skill) return {rank:9,key:'invalid',label:'無效候選'};
    if (skill.custom) return {rank:0,key:'job',label:'MapleStory M 自訂'};
    if (!scope?.profile || scope?.jobID==='__ALL__') return {rank:0,key:'all',label:'全部候選'};
    const jobID=String(skill.jobID||''),ownerJobID=String(skill.ownerJobID||'');
    const ids=dictionaryProfileIds(scope.profile,{family:true});
    const shared=new Set([...(scope.profile?.sharedSourceJobIDs||[]),scope.sharedNamespaceInference?.jobID].filter(Boolean).map(String));
    if (skill.global===true || jobID==='000' || jobID==='40000') return {rank:2,key:'common',label:'全職共通'};
    // 同名技能被複製到大量職業入口時，視為泛用／系統候選，不讓它冒充本職專屬 Top candidate。
    if (dictionarySkillOwnerMultiplicity(skill)>=8) return {rank:2,key:'common',label:'跨職業重複'};
    if (ownerJobID && ids.has(ownerJobID)) return {rank:0,key:'job',label:'本職'};
    if (ids.has(jobID)) return {rank:0,key:'job',label:'本職／轉職'};
    if (shared.has(jobID)) {
      if (ownerJobID && !ids.has(ownerJobID)) return {rank:8,key:'foreign',label:'其他職業專屬'};
      return {rank:1,key:'shared',label:'合法五轉／職系命名空間'};
    }
    if (ownerJobID && !ids.has(ownerJobID)) return {rank:8,key:'foreign',label:'其他職業專屬'};
    return {rank:3,key:'fallback',label:'低優先候選'};
  }

  function dictionaryCandidateFamilyKey(skillOrName) {
    const name=typeof skillOrName==='string'?skillOrName:(skillOrName?.skillName||'');
    return dictionarySkillFamilyParts(name).family || dictionaryNormalize(name);
  }

  function dictionaryVariantSignature(skillOrName) {
    const name=typeof skillOrName==='string'?skillOrName:(skillOrName?.skillName||'');
    const p=dictionarySkillFamilyParts(name);
    return `${(p.tags||[]).slice().sort().join('/')}|${p.roman||''}|${p.modifier||''}|${(!p.tags?.length&&!p.roman&&!p.modifier)?'plain':''}`;
  }

  function dictionaryAnnotateFamilyMargins(rows) {
    if (!rows?.length) return rows||[];
    const top=rows[0];
    const topFamily=dictionaryCandidateFamilyKey(top);
    const topVariant=dictionaryVariantSignature(top);
    let differentFamily=null,sameFamilyVariant=null;
    for (let i=1;i<rows.length;i++) {
      const r=rows[i];
      if (!differentFamily && dictionaryCandidateFamilyKey(r)!==topFamily) differentFamily=r;
      if (!sameFamilyVariant && dictionaryCandidateFamilyKey(r)===topFamily && dictionaryVariantSignature(r)!==topVariant) sameFamilyVariant=r;
      if (differentFamily && sameFamilyVariant) break;
    }
    const topScore=Number(top.matchScore||0);
    const familyMargin=Math.max(0,topScore-Number(differentFamily?.matchScore||0));
    const variantMargin=sameFamilyVariant?Math.max(0,topScore-Number(sameFamilyVariant.matchScore||0)):1;
    return rows.map((r,i)=>i===0?{...r,
      familyKey:topFamily,
      familyMargin,
      variantMargin,
      runnerUpDifferentFamily:differentFamily?{skillName:differentFamily.skillName,matchScore:Number(differentFamily.matchScore||0)}:null,
      runnerUpSameFamilyVariant:sameFamilyVariant?{skillName:sameFamilyVariant.skillName,matchScore:Number(sameFamilyVariant.matchScore||0)}:null
    }:r);
  }

  function dictionaryScopedCandidatePool(scope,{primaryOnly=false,referenceOnly=false}={}) {
    if (!scope?.skills?.length) return [];
    const source=(primaryOnly && scope.primarySkills?.length)?scope.primarySkills:scope.skills;
    const profile=scope.profile||null;
    const rows=[];
    for (const skill of source) {
      if (!skill?.skillName) continue;
      const layer=dictionarySkillScopeLayer(skill,scope);
      if (layer.rank>=8) continue;
      // 人工低信心參考比主 Resolver 更保守：未能證明 owner 的 4000X 大池技能不搶佔選單。
      // 真正由 reqSkill / ownerJobID 歸屬本職的五轉技能仍保留。
      if (referenceOnly && layer.key==='shared' && !skill.ownerJobID && !skill.custom) continue;
      rows.push({...skill,scopeKey:layer.key,scopeRank:layer.rank,scopeLabel:layer.label});
    }
    // 低信心手動選擇時優先「實戰已驗證來源」與較高資料庫分數，避免大量功能／被動名稱干擾。
    if (referenceOnly) rows.sort((a,b)=>{
      const av=String(a.reason||'').includes('實戰已驗證來源')?1:0,bv=String(b.reason||'').includes('實戰已驗證來源')?1:0;
      return bv-av || Number(a.scopeRank||0)-Number(b.scopeRank||0) || Number(b.score||0)-Number(a.score||0) || String(a.skillName).localeCompare(String(b.skillName),'zh-Hant');
    });
    return rows;
  }

  function dictionaryFinalizeLayeredCandidates(rows,limit=5) {
    const seen=new Set(),out=[];
    [...rows].sort((a,b)=>b.matchScore-a.matchScore || Number(Boolean(b.msmConfirmed))-Number(Boolean(a.msmConfirmed)) || Number(a.scopeRank||0)-Number(b.scopeRank||0) || (b.tier==='PRIMARY'?1:0)-(a.tier==='PRIMARY'?1:0) || String(a.skillName).localeCompare(String(b.skillName),'zh-Hant')).forEach(r=>{
      const k=dictionaryNormalize(r.skillName); if (!k || seen.has(k) || out.length>=limit) return; seen.add(k); out.push(r);
    });
    const top=Number(out[0]?.matchScore||0),second=Number(out[1]?.matchScore||0);
    const annotated=out.map((r,i)=>({...r,margin:i===0?Math.max(0,top-second):0,confidence:(r.matchScore>=.88&&(i!==0||top-second>=.045))?'high':(r.matchScore>=.70?'medium':'low')}));
    return dictionaryAnnotateFamilyMargins(annotated);
  }

  function resolveNameAgainstDictionaryLayered(evidence,skills,scope,limit=5) {
    if (!skills?.length) return [];
    if (!scope?.profile || scope?.jobID==='__ALL__') return resolveNameAgainstDictionary(evidence,skills,limit);
    const buckets={job:[],shared:[],common:[],fallback:[]};
    for (const skill of skills) {
      const layer=dictionarySkillScopeLayer(skill,scope);
      if (layer.rank>=8) continue;
      const key=buckets[layer.key]?layer.key:'fallback';
      buckets[key].push(skill);
    }
    const run=(key)=>resolveNameAgainstDictionary(evidence,buckets[key],Math.max(limit,8)).map(r=>({...r,scopeKey:key,scopeRank:dictionarySkillScopeLayer(r,scope).rank}));
    const job=run('job'),shared=run('shared'),common=run('common'),fallback=run('fallback');
    let chosen=[...job];
    let best=Number(job[0]?.matchScore||0);
    // 本職有合理答案時，不讓五轉大池中「只是字形像」的其他技能塞進 Top candidates；
    // 只有 shared 明顯勝過本職時才跨層（例如真正的 4000X V 技能）。
    if (!best || best<0.58 || Number(shared[0]?.matchScore||0)>=best+0.08) chosen.push(...shared);
    best=Math.max(best,Number(shared[0]?.matchScore||0));
    // 共通來源只有在本職／shared 證據偏弱，或它本身明顯更強時才進主要候選。
    if (!best || best<0.56 || Number(common[0]?.matchScore||0)>=best+0.10) chosen.push(...common);
    best=Math.max(best,Number(common[0]?.matchScore||0));
    if (!best || best<0.44) chosen.push(...fallback);
    return dictionaryFinalizeLayeredCandidates(chosen,limit);
  }

  function resolveNameAgainstDictionarySmart(evidence,scope,limit=5) {
    if (!scope?.skills?.length) return [];
    if (scope.tier==='all') return resolveNameAgainstDictionaryLayered(evidence,scope.skills,scope,limit);
    if (scope.tier==='primary') return resolveNameAgainstDictionaryLayered(evidence,scope.primarySkills,scope,limit);
    const primary=resolveNameAgainstDictionaryLayered(evidence,scope.primarySkills,scope,limit);
    const p=primary[0];
    if (p && (p.matchScore>=0.76 || (p.matchScore>=0.68 && p.margin>=0.08))) return primary;
    return resolveNameAgainstDictionaryLayered(evidence,scope.skills,scope,limit);
  }


  function resolveNameAgainstDictionaryLoose(evidence,scope,limit=5) {
    // v0.14.4：只供「待確認」列顯示參考候選，絕不作自動採用。
    // 若 OCR 已完全崩壞，文字相似度可能接近 0；此時只列該職業的合法 PRIMARY/自訂技能，
    // 並把已在本 Session 高信心確認過的 canonical 名稱往後排，方便玩家一鍵挑選。
    if (!scope?.skills?.length) return [];
    const ev=Array.isArray(evidence)?evidence:[{name:String(evidence||''),source:'loose',weight:1}];
    const used=new Set((battleParsedRows||[]).map(r=>{
      const ready=Boolean(r?.manualName || r?.dictionaryName || r?.dictionaryAccepted?.skillName);
      return ready?dictionaryNormalize(battleRowDisplayName(r)):'';
    }).filter(Boolean));
    const source=dictionaryScopedCandidatePool(scope,{primaryOnly:Boolean(scope.primarySkills?.length),referenceOnly:true});
    const rows=[];
    for (const skill of source) {
      const sims=ev.map(e=>dictionaryEvidenceSimilarity(e?.name||'',skill.skillName)).filter(Number.isFinite);
      const best=sims.length?Math.max(...sims):0;
      const nameKey=dictionaryNormalize(skill.skillName);
      let score=best;
      if (skill.custom) score+=0.03;
      if (skill.msmConfirmed) score+=0.08;
      if (String(skill.reason||'').includes('實戰已驗證來源')) score+=0.055;
      else if (Number(skill.score||0)>=100) score+=0.035;
      else if (Number(skill.score||0)<55) score-=0.020;
      if (used.has(nameKey)) score-=0.035;
      rows.push({...skill,matchScore:Math.max(0,Math.min(1,score)),referenceOnly:true,alreadyUsed:used.has(nameKey)});
    }
    rows.sort((a,b)=>b.matchScore-a.matchScore || Number(a.alreadyUsed)-Number(b.alreadyUsed) || (b.tier==='PRIMARY'?1:0)-(a.tier==='PRIMARY'?1:0) || String(a.skillName).localeCompare(String(b.skillName),'zh-Hant'));
    const out=[],seen=new Set();
    for (const r of rows) {
      const k=dictionaryNormalize(r.skillName); if (!k || seen.has(k)) continue;
      seen.add(k); out.push(r); if (out.length>=limit) break;
    }
    return out;
  }

  function dictionarySkillOwnership(skill,profile=null) {
    if (!skill) return {scope:'unknown',category:'class',label:'職業技能',confident:false};
    if (skill.msmConfirmed) return {scope:'job',category:'class',label:'M 實機確認職業技能',confident:true};
    if (skill.custom) return {scope:'job',category:'class',label:'職業技能',confident:true};
    const jobID=String(skill.jobID||''),ownerJobID=String(skill.ownerJobID||'');
    if (ownerJobID) return {scope:'job',category:'class',label:'職業技能',confident:true};
    if (skill.global===true || jobID==='40000' || jobID==='000') return {scope:'shared',category:'common',label:'共通技能',confident:true};
    // 40001~40005 同時含職業五轉與職系共通。只有最穩定的「x000」入口技能在缺少 owner/reqSkill 時標成職系共通；其餘維持職業來源，避免把本職五轉誤分類。
    if (BATTLE_SHARED_5TH_NAMESPACE_IDS.includes(jobID) && !ownerJobID && /1000$/.test(String(skill.skillID||''))) return {scope:'class-common',category:'common',label:'職系共通',confident:true};
    return {scope:'job',category:'class',label:'職業技能',confident:false};
  }

  function dictionaryMSMConfirmedFamilyVariantCandidate(row) {
    // v0.14.21 policy: an observed Roman variant is positive evidence for that exact variant only.
    // Family-only OCR must stay variantPending because III / VI (and other variants) can coexist across levels / enhancement states.
    // Explicit Roman evidence is still handled by normal candidate scoring + dictionaryAutoDecision.
    return null;
  }

  function dictionaryFamilyResolutionForRow(row) {
    const candidates=row?.dictionaryCandidates||[];
    const top=candidates[0]; if (!top?.skillName) return null;
    const topParts=dictionarySkillFamilyParts(top.skillName);
    if (!topParts.family) return null;
    const same=candidates.filter(c=>{
      const p=dictionarySkillFamilyParts(c.skillName);
      return p.family===topParts.family && p.roman;
    });
    const romans=[...new Set(same.map(c=>dictionarySkillFamilyParts(c.skillName).roman).filter(Boolean))];
    if (same.length<2 || romans.length<2) return null;
    const evidence=battleDictionaryRowEvidence(row);
    const explicitRomans=evidence.map(e=>dictionaryExplicitVariantEvidence(e.name)).filter(Boolean);
    if (explicitRomans.length) return null;
    const topKey=dictionaryNormalize(top.skillName);
    const hasCanonicalContainment=evidence.some(e=>{
      const q=dictionaryNormalize(e.name); return topKey.length>=3 && q.includes(topKey);
    });
    if (hasCanonicalContainment) return null;
    const familyLabel=dictionarySkillFamilyLabel(top.skillName);
    const familyScore=Math.max(0,...evidence.map(e=>dictionaryEvidenceSimilarity(e.name,familyLabel)));
    const secondSame=Number(same[1]?.matchScore||0),gap=Number(top.matchScore||0)-secondSame;
    if (familyScore<0.66 || gap>=0.18) return null;
    return {familyName:familyLabel,familyKey:topParts.family,score:familyScore,variantPending:true,variants:same.map(c=>({...c,roman:dictionarySkillFamilyParts(c.skillName).roman}))};
  }

  function dictionaryConflictNormalize(v) {
    // v0.14.24：PP-OCRv5 偶爾會在繁中 UI 中輸出少量簡體字（例：強→强）。
    // 這個正規化只用在「M 正式名稱衝突」判斷，不改寫顯示名稱、Resolver 候選或 Variant 證據，
    // 因此只降低假衝突，不會把缺少 Roman 尾碼的 OCR 直接當成某個版本的正證據。
    const simpToTrad={
      '强':'強','发':'發','术':'術','龙':'龍','风':'風','击':'擊','链':'鏈','锁':'鎖','结':'結','伤':'傷',
      '护':'護','灵':'靈','现':'現','处':'處','终':'終','极':'極','点':'點','弹':'彈','枪':'槍','剑':'劍',
      '铁':'鐵','锚':'錨','鹰':'鷹','辉':'輝','启':'啟','续':'續','冲':'衝','阵':'陣','踪':'蹤','师':'師',
      '导':'導','猎':'獵','战':'戰','恶':'惡','复':'復','圣':'聖','骑':'騎','体':'體','质':'質','术':'術'
    };
    const t=[...String(v||'')].map(ch=>simpToTrad[ch]||ch).join('');
    return dictionaryNormalize(t);
  }

  function dictionaryCoreHasStandaloneRomanToken(v) {
    const text=String(v||'');
    return /(?:^|[\s\-－:：])(?:XII|XI|VIII|VII|VI|IV|IX|III|II|I|V|X)(?=$|[\s\-－:：])/i.test(text)
      || /(?:XII|XI|VIII|VII|VI|IV|IX|III|II|I|V|X)\s*(?=[\-－:：])/i.test(text);
  }

  function dictionaryCoreWithoutStandaloneRomanTokens(v) {
    return dictionaryConflictNormalize(String(v||'')
      .replace(/(?:^|[\s\-－:：])(?:XII|XI|VIII|VII|VI|IV|IX|III|II|I|V|X)(?=$|[\s\-－:：])/ig,' ')
      .replace(/(?:XII|XI|VIII|VII|VI|IV|IX|III|II|I|V|X)\s*(?=[\-－:：])/ig,''));
  }

  // A confirmed M candidate can carry a terminal Variant (for example VI)
  // while one OCR channel omits an earlier, standalone Roman family marker.
  // With the same explicit terminal Variant and no competing family marker in
  // the evidence, this is an identity-compatible OCR alias, not a conflict.
  // A present-but-different Roman marker still remains a blocking conflict.
  function dictionaryVariantQualifiedCompatibleAlias(officialParts,evidenceParts) {
    if (!officialParts?.roman || officialParts.roman!==evidenceParts?.roman) return false;
    if (dictionaryCoreHasStandaloneRomanToken(evidenceParts.coreDisplay)) return false;
    const officialCore=dictionaryCoreWithoutStandaloneRomanTokens(officialParts.coreDisplay);
    const evidenceCore=dictionaryCoreWithoutStandaloneRomanTokens(evidenceParts.coreDisplay);
    return Boolean(officialCore && evidenceCore && officialCore===evidenceCore);
  }

  function detectMSMOfficialNameConflict(row,officialName='') {
    const officialDisplay=String(officialName||row?.dictionaryAccepted?.battleName||row?.dictionaryAccepted?.skillName||'').trim();
    const officialNormalized=normalizeBattleNameDisplay(officialDisplay);
    if (!row || !officialNormalized) return null;
    const officialKey=dictionaryConflictNormalize(officialNormalized);
    if (!officialKey) return null;
    const channels=[
      {source:'整列 OCR', evidence:row.nameEvidence||[]},
      {source:'Tesseract 名稱 OCR', evidence:row.dedicatedNameEvidence||[]},
      {source:'PP-OCRv5', evidence:row.paddleNameEvidence||[]}
    ];
    const conflicts=[];
    for (const ch of channels) {
      const consensus=battleNameConsensus(ch.evidence);
      const evidenceName=normalizeBattleNameDisplay(consensus?.name||'');
      if (!evidenceName || evidenceName==='未辨識技能名稱') continue;
      if (Number(consensus?.independentImageCount||0)<2 || consensus?.consistency!=='high') continue;
      const anomaly=battleNameAnomaly(evidenceName);
      if (anomaly.suspicious || battleNameQuality(evidenceName)<4) continue;
      const evidenceKey=dictionaryConflictNormalize(evidenceName);
      if (!evidenceKey || evidenceKey===officialKey) continue;

      // v0.14.24：若兩邊都明確帶 Roman 版本，而且 Family 相同但 Roman 不同，這是版本層級的真衝突。
      // 例如正式 III、兩張獨立截圖一致讀到 VI；不能被一般的低誤報規則吞掉。
      const officialParts=dictionarySkillFamilyParts(officialNormalized);
      const evidenceParts=dictionarySkillFamilyParts(evidenceName);
      const officialFamilyKey=dictionaryConflictNormalize(officialParts.coreDisplay||officialNormalized);
      const evidenceFamilyKey=dictionaryConflictNormalize(evidenceParts.coreDisplay||evidenceName);
      if (officialParts.roman && evidenceParts.roman && officialParts.roman!==evidenceParts.roman && officialFamilyKey && officialFamilyKey===evidenceFamilyKey) {
        conflicts.push({
          officialName:officialDisplay||officialNormalized,evidenceName,source:ch.source,
          independentImageCount:Number(consensus.independentImageCount||0),
          consistency:String(consensus.consistency||''), similarity:1,
          observations:[...(consensus.observations||[])], variantConflict:true
        });
        continue;
      }

      // The explicit terminal Variant agrees and only an earlier standalone
      // Roman family marker was omitted by OCR. Keep the accepted M identity.
      if (dictionaryVariantQualifiedCompatibleAlias(officialParts,evidenceParts)) continue;

      // v0.14.23：若 OCR 結果本來就是此 M 技能已知 alias，代表這是已驗證的 OCR 變體，不得反過來挑戰正式名稱。
      const knownAliasKeys=new Set((row?.dictionaryAccepted?.aliases||[]).map(x=>dictionaryConflictNormalize(x)).filter(Boolean));
      if (knownAliasKeys.has(evidenceKey)) continue;

      // v0.14.15：正式名稱鎖定以「低誤報」為優先。
      // 1) 官方名稱只是 OCR 結果的完整前綴/後綴時，多半是尾端多讀一字、數值或雜訊，不視為衝突。
      if (evidenceKey.startsWith(officialKey) || evidenceKey.endsWith(officialKey) || officialKey.startsWith(evidenceKey) || officialKey.endsWith(evidenceKey)) continue;
      // 2) 官方名稱沒有數字/拉丁字母，但 OCR 多出數字/英文，視為欄位污染。
      const officialHasAscii=/[A-Za-z0-9]/.test(officialNormalized);
      if (!officialHasAscii && /[A-Za-z0-9]/.test(evidenceName)) continue;
      // 3) 同長度僅一個字不同，典型是單字 OCR 誤判（紫焱→紫狹）；不自動挑戰 M 正式名稱。
      const ed=editDistance(officialKey,evidenceKey);
      if (officialKey.length===evidenceKey.length && ed<=1) continue;

      // 真正值得警告的案例應是「乾淨、重複、結構性差異」。
      // 例如：武器變換終章 ↔ 武器變換最終章（中間缺一個實際中文字）。
      const similarity=Math.max(battleNameSimilarity(evidenceName,officialNormalized),dictionaryEvidenceSimilarity(evidenceName,officialNormalized));
      if (similarity<0.72) continue;
      const lenDelta=Math.abs(officialKey.length-evidenceKey.length);
      if (ed>Math.max(2,lenDelta+1)) continue;
      conflicts.push({
        officialName:officialDisplay||officialNormalized,evidenceName,source:ch.source,
        independentImageCount:Number(consensus.independentImageCount||0),
        consistency:String(consensus.consistency||''), similarity,
        observations:[...(consensus.observations||[])]
      });
    }
    if (!conflicts.length) return null;
    conflicts.sort((a,b)=>b.independentImageCount-a.independentImageCount || b.similarity-a.similarity);
    return conflicts[0];
  }

  function acceptBattleMSMOfficialConflictEvidence(index) {
    const row=battleParsedRows[index], conflict=row?.msmOfficialConflict;
    if (!row || !conflict?.evidenceName) return false;
    row.manualName=normalizeBattleNameDisplay(conflict.evidenceName);
    row.dictionaryName=null;
    row.dictionaryAccepted=null;
    row.dictionaryFamilyName=null;
    row.variantPending=false;
    row.dictionaryFamilyResolution=null;
    row.msmOfficialConflict=null;
    row.nameResolution={...(row.nameResolution||{}),source:'user-confirm',level:'high',consistency:'reconfirmed',score:1,anomaly:battleNameAnomaly(row.manualName)};
    rememberBattleSourceName(row,row.manualName,row.category||'class',{origin:'msm-official-conflict-evidence'});
    refreshBattleResearchPriorities();
    return true;
  }

  function battleRowNameReadyForSkillData(row) {
    if (!row) return false;
    if (row.variantPending || row.dictionaryFamilyName) return false;
    if (['common','added','other'].includes(row.category||'class')) return true;
    // Memory conflict prevents use of a weak or unresolved candidate, but must
    // not erase an independently confirmed exact current dictionary identity.
    if ((row.memoryConflict && !battleRowHasTrustedAcceptedCanonicalIdentity(row)) || row.msmOfficialConflict) return false;
    if (row.manualName || row.dictionaryName) return true;
    const src=String(row.nameResolution?.source||'');
    if (['skill-dictionary-auto','skill-dictionary-user','user-memory','user-confirm','global-source','global-icon-memory'].includes(src)) return true;
    return false;
  }

  function battleResolverSummary(rows=battleParsedRows) {
    const classRows=(rows||[]).filter(r=>(r.category||'class')==='class' && !r.pendingGlobalCandidate);
    const confirmed=classRows.filter(battleRowNameReadyForSkillData);
    const unresolved=classRows.filter(r=>!battleRowNameReadyForSkillData(r));
    const unresolvedShare=unresolved.reduce((sum,r)=>sum+Number(r.sessionSharePct||0),0);
    const auto=confirmed.filter(r=>String(r.nameResolution?.source||'').startsWith('skill-dictionary-auto')).length;
    const manual=confirmed.filter(r=>['skill-dictionary-user','user-memory','user-confirm'].includes(String(r.nameResolution?.source||'')) || Boolean(r.manualName)).length;
    return {classRows,confirmed,unresolved,unresolvedShare,auto,manual};
  }

  function reinforceBattleDictionaryCandidates(rows=battleParsedRows) {
    // v0.14.2：同一場中，若兩個獨立 BattleSource 的「原始 OCR 名稱」相同，
    // 且字典第一候選也相同，視為額外 Session 證據。名稱相同不代表傷害來源要合併。
    // 這層只提高候選可信度，不使用技能 Icon，也不建立職業專用硬編碼。
    const groups=new Map();
    rows.forEach((row,index)=>{
      const top=row?.dictionaryCandidates?.[0];
      if (!top?.skillName || Number(top.matchScore||0)<0.48) return;
      const rawKey=dictionaryNormalize(row?.manualName || row?.name || '');
      const skillKey=dictionaryNormalize(top.skillName);
      if (!rawKey || rawKey.length<2 || !skillKey) return;
      const key=`${rawKey}::${skillKey}`;
      if (!groups.has(key)) groups.set(key,[]);
      groups.get(key).push({row,index,top});
    });
    for (const items of groups.values()) {
      if (items.length<2) continue;
      const count=items.length;
      const bonus=Math.min(0.14,0.10+Math.max(0,count-2)*0.02);
      for (const {row,top} of items) {
        const base=Number(top.baseMatchScore ?? top.matchScore ?? 0);
        top.baseMatchScore=base;
        top.sessionSupportCount=count;
        top.sessionBonus=bonus;
        top.matchScore=Math.min(0.99,base+bonus);
        const second=Number(row.dictionaryCandidates?.[1]?.matchScore||0);
        top.margin=Math.max(0,top.matchScore-second);
        top.confidence=top.matchScore>=0.88?'high':(top.matchScore>=0.62?'medium':'low');
      }
    }
    return rows;
  }

  function dictionaryAutoDecision(row,top,current) {
    if (!top?.skillName) return {accept:false,reason:''};
    const exact=dictionaryNormalize(top.skillName)===current;
    if (exact) return {accept:true,reason:'exact'};
    const score=Number(top.matchScore||0),margin=Number(top.margin||0);
    const familyMargin=Number.isFinite(Number(top.familyMargin))?Number(top.familyMargin):margin;
    const variantMargin=Number.isFinite(Number(top.variantMargin))?Number(top.variantMargin):margin;
    const base=Number(top.baseMatchScore ?? score);
    const support=Number(top.sessionSupportCount||0);
    const anomaly=battleNameAnomaly(battleRowDisplayName(row));
    const topParts=dictionarySkillFamilyParts(top.skillName);
    const rowEvidence=battleDictionaryRowEvidence(row);
    // v0.14.10：Variant 證據先於 raw Top2 margin。若 OCR 明確讀到 [前綴]／Roman（含 III強化），
    // 同 Family 的普通版不得因為 99% vs 100% 的微小分差把正確 Variant 擋成待確認。
    const explicitTagMatch=topParts.tags.length>0 && rowEvidence.some(e=>{
      const p=dictionarySkillFamilyParts(e.name);
      return p.tags.some(t=>topParts.tags.includes(t)) && p.family && topParts.family && dictionarySimilarityBase(p.family,topParts.family)>=0.66;
    });
    const explicitRomanMatch=Boolean(topParts.roman) && rowEvidence.some(e=>{
      const roman=dictionaryExplicitVariantEvidence(e.name);
      const p=dictionarySkillFamilyParts(e.name);
      return roman===topParts.roman && p.family && topParts.family && dictionarySimilarityBase(p.family,topParts.family)>=0.62;
    });
    if (top.msmConfirmed && score>=0.82 && (exact || familyMargin>=0.08)) return {accept:true,reason:'msm-confirmed'};
    if (explicitTagMatch && score>=0.72 && familyMargin>=0.08) return {accept:true,reason:'variant-tag-evidence'};
    if (explicitRomanMatch && score>=0.72 && familyMargin>=0.08) return {accept:true,reason:'variant-roman-evidence'};
    // 非 exact 的第一／第二候選幾乎同分時，不論絕對分數多高都禁止靜默自動採用。
    if (row?.dictionaryCandidates?.[1] && margin<0.035 && support<2) return {accept:false,reason:'ambiguous'};
    // Session 重複證據：相同 OCR 名稱在兩個以上獨立傷害來源都指向同一候選。
    if (support>=2 && base>=0.50 && score>=0.62 && margin>=0.18) return {accept:true,reason:'session-repeat'};
    // 候選本身不必到極端高分；若第一名領先第二名夠多，職業範圍內可安全採用。
    if (score>=0.75 && margin>=0.14) return {accept:true,reason:'margin'};
    // v0.14.7：高結構一致時可以用較小 margin；例如 OCR 只錯一個字，但普通版與 VI 已由 Variant Evidence 拉開。
    if (Number(top.structureScore||0)>=0.84 && Number(top.structurePositionMatches||0)>=2 && Number(top.structureLongestLength||0)>=2 && Number(top.structureLengthRatio||0)>=0.82 && score>=0.68 && margin>=0.07 && !top.custom) return {accept:true,reason:'strong-cjk-structure'};
    // v0.14.6：中文字結構證據。要求至少 2 個同位置中文字、連續 2 字與近似字數，且第一候選明顯領先。
    if (Number(top.structureScore||0)>=0.50 && Number(top.structurePositionMatches||0)>=2 && Number(top.structureLongestLength||0)>=2 && Number(top.structureLengthRatio||0)>=0.78 && score>=0.56 && margin>=0.14 && !top.custom) return {accept:true,reason:'cjk-structure'};
    // v0.14.8：先比較「不同技能 Family」而不是讓 [前綴]/普通/VI 互相吃掉 Margin。
    // 只有 Top 為普通版、沒有明確前綴／羅馬版本證據、同 Family variant 仍有至少 7pp 優勢時才可採用；
    // 因此可恢復「普通版 Family 已明顯勝出」的案例，但不會把 I/II/III/VI 等版本硬猜掉。
    const explicitTag=rowEvidence.some(e=>dictionarySkillFamilyParts(e.name).tags.length>0);
    const explicitRoman=rowEvidence.some(e=>Boolean(dictionaryExplicitVariantEvidence(e.name)));
    const plainVariant=!topParts.tags.length && !topParts.roman;
    if (plainVariant && !explicitTag && !explicitRoman && score>=0.60 && familyMargin>=0.15 && variantMargin>=0.07 && Number(top.structureLongestLength||0)>=2 && !top.custom) return {accept:true,reason:'family-margin-plain'};
    // v0.14.4：中等分數但第一名明顯領先時允許自動採用。
    // 例如保留主要字形、且第一名相對其他 Family 明顯領先的情況。
    if (score>=0.60 && margin>=0.20 && !top.custom) return {accept:true,reason:'clear-margin'};
    if (anomaly.suspicious && score>=0.72 && margin>=0.15) return {accept:true,reason:'anomaly'};
    if (score>=0.78 && margin>=0.24) return {accept:true,reason:'separated'};
    if (score>=0.965) return {accept:true,reason:'very-high'};
    return {accept:false,reason:''};
  }

  function updateBattleDictionaryStatus() {
    if (!els.battleDictionaryStatus) return;
    const ocrOnly=battleOcrOnlyMode();
    const dictControls=[els.battleDictionaryJob,els.battleDictionaryTier,els.battleDictionaryFamily,els.battleDictionaryAuto,els.battleDictionaryResolveBtn,els.battleDictionaryClearMemoryBtn,els.battleDictionaryCustom,els.battleDictionaryProbe,els.battleDictionaryProbeBtn];
    for (const control of dictControls) if (control) control.disabled=ocrOnly;
    if (ocrOnly) {
      els.battleDictionaryStatus.className='battle-dictionary-status neutral';
      els.battleDictionaryStatus.textContent='純 OCR 診斷：字典／M 正式名稱／名稱記憶／共通名稱庫／職業自動推定皆停用';
      return;
    }
    const db=BATTLE_SKILL_DICTIONARY;
    if (!db?.skills?.length) {
      els.battleDictionaryStatus.className='battle-dictionary-status error';
      els.battleDictionaryStatus.textContent='技能字典未載入';
      if (els.battleDictionaryResolveBtn) els.battleDictionaryResolveBtn.disabled=true;
      return;
    }
    const scope=battleDictionaryScope({caller:'updateBattleDictionaryStatus',reason:'dictionary status UI',phase:'dictionary status render'});
    const enabled=scope.skills.length>0;
    const infer=battleDictionaryInferredProfile;
    let extra='';
    if (String(els.battleDictionaryJob?.value||'')==='__AUTO__') {
      if (infer?.profile) extra=` · ${infer.strong} 列支持${infer.runnerUp?.profile?` · 次選 ${infer.runnerUp.profile.jobName}`:''}`;
      else if (battleParsedRows.length) extra=' · 尚無足夠證據，請手動選職業';
    }
    els.battleDictionaryStatus.className=`battle-dictionary-status ${enabled?'ok':(battleParsedRows.length?'warn':'neutral')}`;
    const scopedMsmNames=enabled?[...new Set(scope.skills.filter(s=>s.msmConfirmed && dictionarySkillScopeLayer(s,scope).rank<8).map(s=>dictionaryNormalize(s.battleName||s.skillName)).filter(Boolean))]:[];
    const msmCount=enabled?scopedMsmNames.length:MSM_CONFIRMED_SKILL_COUNT;
    const msmMeta=msmCount?` · M 實機確認 ${msmCount} 筆（已觀測子集）`:'';
    els.battleDictionaryStatus.textContent=enabled?`${scope.label} · ${scope.skills.length.toLocaleString('zh-TW')} 候選${msmMeta}${extra}`:`字典 v${db.version||'?'} 已載入 ${db.stats?.battleCandidates||db.skills.length} 筆${msmMeta}${extra}`;
    if (els.battleDictionaryResolveBtn) els.battleDictionaryResolveBtn.disabled=!enabled || !battleParsedRows.length;
  }

  function initializeBattleDictionaryUI() {
    const db=BATTLE_SKILL_DICTIONARY;
    if (!els.battleDictionaryJob) return;
    els.battleDictionaryJob.innerHTML='<option value="">由上方職業設定同步</option><option value="__AUTO__" hidden>自動判斷職業（僅除錯）</option>';
    const frag=document.createDocumentFragment();
    for (const def of SELECTABLE_BATTLE_JOBS) {
      const p=dictionaryCanonicalProfileByName(def.name);
      const o=document.createElement('option');
      o.value=`canonical:${def.name}`;
      o.textContent=def.scopeState==='validation'?`${def.name} · 實機驗證中 · ${p?.candidateCount||0} 筆已觀測候選`:(p?.candidateCount?`${def.name} · ${p.candidateCount} 筆`:`${def.name} · M 專屬／待補字典`);
      frag.appendChild(o);
    }
    els.battleDictionaryJob.appendChild(frag);
    els.battleDictionaryJob.disabled=true;
    try { if (els.battleDictionaryCustom) els.battleDictionaryCustom.value=localStorage.getItem(BATTLE_DICTIONARY_CUSTOM_KEY)||''; } catch (_) {}
    updateBattleDictionaryStatus();
  }

  function dictionaryCandidateHasTrustedConfirmedCanonicalIdentity(candidate) {
    return Boolean(candidate?.msmConfirmed===true
      && Number(candidate.matchScore)===1
      && String(candidate.canonicalSkillName||'').trim());
  }

  function battleRowHasTrustedAcceptedCanonicalIdentity(row) {
    const accepted=row?.dictionaryAccepted;
    const acceptedCanonical=String(accepted?.canonicalSkillName||'').trim();
    return Boolean(dictionaryCandidateHasTrustedConfirmedCanonicalIdentity(accepted)
      && acceptedCanonical
      && acceptedCanonical===String(row?.canonicalSkillName||'').trim()
      && String(row?.skillFamily||accepted?.familyName||'').trim()
      && ['skill-dictionary-auto','skill-dictionary-user'].includes(String(row?.nameResolution?.source||'')));
  }

  function applyBattleDictionaryCandidate(rowIndex,candidateIndex=0,{auto=false,preserveMemoryConflict=false}={}) {
    const row=battleParsedRows[rowIndex],cand=row?.dictionaryCandidates?.[candidateIndex];
    if (!row || !cand?.skillName) return false;
    const finalName=String(cand.battleName||cand.skillName).trim();
    if (auto) {
      row.dictionaryName=finalName;
    } else {
      row.manualName=finalName;
      row.dictionaryName=null;
    }
    row.battleName=finalName;
    row.canonicalSkillName=String(cand.canonicalSkillName||cand.skillName).trim();
    row.skillFamily=cand.msmConfirmed&&cand.familyName?String(cand.familyName).trim():normalizeBattleNameDisplay(cand.familyName||dictionarySkillFamilyLabel(cand.canonicalSkillName||cand.skillName));
    row.skillVariant=String(cand.variant||dictionarySkillFamilyParts(finalName).variantLabel||'');
    row.dictionaryAccepted={...cand,acceptedAt:Date.now(),auto:Boolean(auto),battleName:finalName,canonicalSkillName:row.canonicalSkillName,familyName:row.skillFamily};
    row.msmOfficialConflict=cand.msmConfirmed?detectMSMOfficialNameConflict(row,finalName):null;
    row.dictionaryFamilyName=null; row.variantPending=false; row.dictionaryFamilyResolution=null;
    const ownership=dictionarySkillOwnership(cand,battleDictionaryLastScope?.profile||null); row.dictionaryOwnership=ownership;
    if (!row.manualCategory && ownership.confident) row.category=ownership.category;
    row.nameResolution={...(row.nameResolution||{}),source:auto?'skill-dictionary-auto':'skill-dictionary-user',level:'high',consistency:'dictionary',score:cand.matchScore,anomaly:battleNameAnomaly(finalName)};
    if (!preserveMemoryConflict) row.memoryConflict=null;
    // 自動 Resolver 結果只存在當次 Session，不寫入「玩家已確認」記憶，也不成為下一次 Resolver 的文字證據。
    if (!auto) rememberBattleSourceName(row,row.manualName,row.category||'class',{origin:'dictionary-user',skillID:cand.skillID||'',profileKey:battleDictionaryLastScope?.profile?.key||''});
    refreshBattleResearchPriorities();
    return true;
  }

  function applyTrustedDictionaryIdentityDespiteMemoryConflict(rowIndex,candidateIndex=0) {
    const row=battleParsedRows[rowIndex],candidate=row?.dictionaryCandidates?.[candidateIndex];
    if (!row?.memoryConflict || !dictionaryCandidateHasTrustedConfirmedCanonicalIdentity(candidate)) return false;
    // This is intentionally session-only: auto application never writes player
    // memory, and preserving memoryConflict keeps the disagreement explicit.
    return applyBattleDictionaryCandidate(rowIndex,candidateIndex,{auto:true,preserveMemoryConflict:true});
  }

  function applyBattleDictionaryReferenceName(rowIndex,name) {
    const row=battleParsedRows[rowIndex];
    name=normalizeBattleNameDisplay(name);
    if (!row || !name || name==='未辨識技能名稱') return false;
    const scope=battleDictionaryScope({caller:'applyBattleDictionaryReferenceName',reason:'validate user-selected dictionary name',phase:'manual dictionary action'});
    const legal=(scope.skills||[]).find(s=>dictionaryNormalize(s.skillName)===dictionaryNormalize(name));
    if (!legal) return false;
    row.manualName=legal.skillName;
    row.dictionaryName=null;
    row.dictionaryAccepted={...legal,matchScore:Number(legal.matchScore||0),acceptedAt:Date.now(),auto:false,referenceSelection:true};
    row.msmOfficialConflict=null;
    row.dictionaryFamilyName=null; row.variantPending=false; row.dictionaryFamilyResolution=null;
    const ownership=dictionarySkillOwnership(legal,battleDictionaryLastScope?.profile||null); row.dictionaryOwnership=ownership;
    if (!row.manualCategory && ownership.confident) row.category=ownership.category;
    row.nameResolution={...(row.nameResolution||{}),source:'skill-dictionary-user',level:'high',consistency:'user-selected',score:1,anomaly:battleNameAnomaly(legal.skillName)};
    row.memoryConflict=null;
    rememberBattleSourceName(row,row.manualName,row.category||'class',{origin:'dictionary-user-unresolved',skillID:legal.skillID||'',profileKey:battleDictionaryLastScope?.profile?.key||''});
    refreshBattleResearchPriorities();
    return true;
  }

  function battleMemoryEvidenceAgreement(row,name) {
    const target=String(name||'').trim();
    if (!target) return 0;
    const evidence=[];
    const push=(x)=>{ const n=normalizeBattleNameDisplay(x); if (n) evidence.push(n); };
    push(row?.name);
    for (const e of row?.nameEvidence||[]) push(e?.name);
    for (const e of row?.dedicatedNameEvidence||[]) push(e?.name);
    for (const e of row?.paddleNameEvidence||[]) push(e?.name);
    for (const e of row?.paddleNameAlternatives||[]) push(e?.name);
    push(row?.ocrNameSuggestion?.name);
    let best=0;
    for (const e of evidence) best=Math.max(best,dictionaryEvidenceSimilarity(e,target));
    return best;
  }

  function battleMemoryProfileCompatible(memory,scope) {
    const current=String(scope?.profile?.key||battleDictionaryLastScope?.profile?.key||'');
    const stored=String(memory?.profileKey||'');
    if (!current) return false;
    // v3 記憶必須有職業範圍；v2 舊記憶不自動跨版沿用。
    return Boolean(stored && stored===current);
  }

  function battleMemoryDictionaryConflict(row,top) {
    const memory=row?.userMemoryCandidate;
    if (!memory?.name || !top?.skillName) return null;
    const memKey=dictionaryNormalize(memory.name), topKey=dictionaryNormalize(top.skillName);
    if (!memKey || !topKey || memKey===topKey) return null;
    const score=Number(top.matchScore||0),margin=Number(top.margin||0);
    // 只有字典提供有意義的反證時才顯示衝突；避免弱候選干擾真正的人工確認。
    if (score<0.62 && margin<0.10) return null;
    return {memory:{...memory},dictionary:{...top},score,margin};
  }

  function reconcileBattleNameMemory(row,index,top,scope=null) {
    const memory=row?.userMemoryCandidate;
    row.memoryConflict=null;
    if (!memory?.name) return {useMemory:false,conflict:false};
    const memoryAgreement=battleMemoryEvidenceAgreement(row,memory.name);
    if (!battleMemoryProfileCompatible(memory,scope)) return {useMemory:false,conflict:false,ignored:'profile-mismatch'};
    // Icon 只能當輔助。若本次 OCR／PP-OCR 文字與記憶名稱幾乎無關，不能因相似藍色圖示而覆蓋。
    if (memoryAgreement<0.45) return {useMemory:false,conflict:false,ignored:'text-disagrees'};
    if (!top?.skillName) {
      if (memoryAgreement<0.60) return {useMemory:false,conflict:false,ignored:'weak-memory-only'};
      // v3 記憶只在同職業且本次文字仍有相容證據時沿用；不再只靠 Icon。
      row.manualName=memory.name;
      row.dictionaryName=null;
      row.category=row.manualCategory||memory.category||row.category||'class';
      row.nameResolution={...(row.nameResolution||{}),source:'user-memory',level:'high',consistency:'confirmed',score:Number(memory.similarity||1),anomaly:battleNameAnomaly(memory.name)};
      return {useMemory:true,conflict:false};
    }
    if (dictionaryNormalize(memory.name)===dictionaryNormalize(top.skillName)) {
      row.manualName=memory.name;
      row.dictionaryName=null;
      row.category=row.manualCategory||memory.category||row.category||'class';
      row.nameResolution={...(row.nameResolution||{}),source:'user-memory',level:'high',consistency:'dictionary-aligned',score:Math.max(Number(memory.similarity||0),Number(top.matchScore||0)),anomaly:battleNameAnomaly(memory.name)};
      return {useMemory:true,conflict:false};
    }
    const conflict=battleMemoryDictionaryConflict(row,top);
    if (conflict) {
      row.memoryConflict=conflict;
      // 衝突時不讓舊記憶覆蓋當次 OCR，也不讓 auto Resolver 靜默改掉玩家曾確認的名稱。
      if (row.nameResolution?.source==='user-memory') row.nameResolution={...(row.nameResolution||{}),source:'ocr',level:'low'};
      return {useMemory:false,conflict:true};
    }
    // 字典反證不足，仍尊重 v2 的人工記憶。
    row.manualName=memory.name;
    row.category=row.manualCategory||memory.category||row.category||'class';
    row.nameResolution={...(row.nameResolution||{}),source:'user-memory',level:'high',consistency:'confirmed',score:Number(memory.similarity||1),anomaly:battleNameAnomaly(memory.name)};
    return {useMemory:true,conflict:false};
  }

  // edit29 manual skill bridge: reuse validated dictionary selection and existing identity reset.
  window.GMSMBattleManualSkillV01=Object.freeze({
    select(rowIndex,name) {
      if(battleRecognitionRunning || !applyBattleDictionaryReferenceName(rowIndex,name)) return false;
      resolveBattleRowsWithDictionary({render:false});
      syncBattleFormalFields();
      r5ReviseLiveBattleSession('MANUAL_DICTIONARY_SELECTION');
      renderBattleRows(); renderBattleResearchSummary(); renderBattleSessionSummary();
      requestHexaEfficiencyRefresh(); renderComparisonTable();
      return true;
    },
    useCustom(rowIndex) {
      const row=battleParsedRows[rowIndex];
      if(battleRecognitionRunning || !row) return false;
      const manualName=row.manualName;
      resetAutoDictionaryIdentityForJobChange([row]);
      row.manualName=manualName;
      setManualBattleCanonical(row,'');
      return true;
    }
  });
  // end edit29 manual skill bridge.

  function resolveBattleRowsWithDictionary({render=true}={}) {
    const scope=battleDictionaryScope({caller:'resolveBattleRowsWithDictionary',reason:'resolver candidate scope',phase:'dictionary resolver'});
    if (!scope.skills.length) { updateBattleDictionaryStatus(); return []; }
    // 第一階段只做逐列候選；第二階段再加入 Session 級重複證據，避免處理順序影響結果。
    for (let i=0;i<battleParsedRows.length;i++) {
      const row=battleParsedRows[i];
      // 每次 Resolver 從 OCR／人工名稱重新開始；上一輪自動字典名稱不能反過來成為自己的證據。
      row.dictionaryName=null; row.battleName=null; row.canonicalSkillName=null; row.skillFamily=null; row.skillVariant='';
      if (row.nameResolution?.source==='skill-dictionary-auto') row.nameResolution={...(row.nameResolution||{}),source:'ocr',level:'low'};
      // 已由全域來源庫正式分類的共通／追加／其他來源，不再進職業技能字典猜測。
      if (['common','added','other'].includes(row.manualCategory||row.category||'class')) {
        row.dictionaryCandidates=[]; row.dictionaryReferenceCandidates=[]; row.dictionarySkippedReason='non-class-source';
        row.dictionaryExactMatch=false; row.dictionaryAutoReason=''; row.dictionaryFamilyName=null; row.variantPending=false; row.dictionaryFamilyResolution=null;
        continue;
      }
      row.dictionarySkippedReason='';
      row.dictionaryCandidates=resolveNameAgainstDictionarySmart(battleDictionaryRowEvidence(row),scope,6);
      row.dictionaryReferenceCandidates=[];
      row.dictionaryExactMatch=false;
      row.dictionaryAutoReason='';
      row.dictionaryFamilyName=null; row.variantPending=false; row.dictionaryFamilyResolution=null;
    }
    reinforceBattleDictionaryCandidates(battleParsedRows);
    for (let i=0;i<battleParsedRows.length;i++) {
      const row=battleParsedRows[i];
      const top=row.dictionaryCandidates?.[0];
      // 先處理 v2 人工名稱記憶；若與本次職業字典高可信候選衝突，要求重新確認。
      const memState=reconcileBattleNameMemory(row,i,top,scope);
      const current=dictionaryNormalize(battleRowDisplayName(row,i));
      const exact=Boolean(top && dictionaryNormalize(top.skillName)===current);
      row.dictionaryExactMatch=exact;
      row.dictionaryAutoReason='';
      // v0.14.21: do not infer a Roman variant from the fact that only one M variant has been observed so far.
      // If OCR has no explicit suffix, dictionaryFamilyResolutionForRow must keep the row variantPending.
      const familyResolution=(!row.manualName && !memState.useMemory && !memState.conflict)?dictionaryFamilyResolutionForRow(row):null;
      if (familyResolution) {
        row.dictionaryFamilyResolution=familyResolution;
        row.dictionaryFamilyName=familyResolution.familyName;
        row.variantPending=true;
        row.nameResolution={...(row.nameResolution||{}),source:'skill-dictionary-family',level:'medium',consistency:'family',score:familyResolution.score,anomaly:battleNameAnomaly(familyResolution.familyName)};
        continue;
      }
      if (memState.conflict) {
        applyTrustedDictionaryIdentityDespiteMemoryConflict(i,0);
        continue;
      }
      if (memState.useMemory || !els.battleDictionaryAuto?.checked || !top) continue;
      const decision=dictionaryAutoDecision(row,top,current);
      row.dictionaryAutoReason=decision.reason||'';
      if (decision.accept) applyBattleDictionaryCandidate(i,0,{auto:true});
    }
    // v0.14.8：對仍未確認的職業技能建立「僅供人工選擇」的同一 ScopedCandidatePool 候選；低信心 UI 不得繞過職業 Scope。
    // 這些候選永遠不會因為剩餘技能或低相似度而自動套用。
    for (let i=0;i<battleParsedRows.length;i++) {
      const row=battleParsedRows[i];
      if ((row.category||'class')!=='class' || battleRowNameReadyForSkillData(row)) continue;
      row.dictionaryReferenceCandidates=resolveNameAgainstDictionaryLoose(battleDictionaryRowEvidence(row),scope,5);
    }
    refreshBattleResearchPriorities();
    if (render) { renderBattleRows(); renderBattleResearchSummary(); renderBattleSessionSummary(); }
    updateBattleDictionaryStatus();
    return battleParsedRows.map(r=>r.dictionaryCandidates||[]);
  }

  // P-OCR31 production candidate: re-resolve only merged rows that actually
  // received targeted Paddle evidence. The previously resolved scope/namespace is
  // reused verbatim (P-OCR30 proved namespace zero-diff). Non-target rows retain the
  // provisional dictionary state copied onto the fresh remerge.
  function resolveBattleRowsWithDictionaryLocalized({targetSourceKeys,scope,render=true}={}) {
    const keys=targetSourceKeys instanceof Set?targetSourceKeys:new Set(Array.isArray(targetSourceKeys)?targetSourceKeys:[]);
    if (!scope?.skills?.length || !keys.size) return {ok:false,targetIndices:[],reason:'missing-scope-or-targets'};
    const targetIndices=[];
    for (let i=0;i<battleParsedRows.length;i++) {
      const key=battleSelectivePaddleSourceMembershipKey(battleParsedRows[i]);
      if (key && keys.has(key)) targetIndices.push(i);
    }
    if (targetIndices.length!==keys.size) return {ok:false,targetIndices,reason:`target-mapping:${targetIndices.length}/${keys.size}`};

    battleDictionaryLastScope=scope;
    battleDictionaryInferredSharedNamespace=scope.sharedNamespaceInference||null;

    for (const i of targetIndices) {
      const row=battleParsedRows[i];
      row.dictionaryName=null; row.battleName=null; row.canonicalSkillName=null; row.skillFamily=null; row.skillVariant='';
      if (row.nameResolution?.source==='skill-dictionary-auto') row.nameResolution={...(row.nameResolution||{}),source:'ocr',level:'low'};
      if (['common','added','other'].includes(row.manualCategory||row.category||'class')) {
        row.dictionaryCandidates=[]; row.dictionaryReferenceCandidates=[]; row.dictionarySkippedReason='non-class-source';
        row.dictionaryExactMatch=false; row.dictionaryAutoReason=''; row.dictionaryFamilyName=null; row.variantPending=false; row.dictionaryFamilyResolution=null;
        continue;
      }
      row.dictionarySkippedReason='';
      row.dictionaryCandidates=resolveNameAgainstDictionarySmart(battleDictionaryRowEvidence(row),scope,6);
      row.dictionaryReferenceCandidates=[];
      row.dictionaryExactMatch=false;
      row.dictionaryAutoReason='';
      row.dictionaryFamilyName=null; row.variantPending=false; row.dictionaryFamilyResolution=null;
    }

    // Session repeat support can span targeted and preserved rows. Recompute the
    // bonus layer over the complete current Session, but make acceptance decisions
    // only for targeted rows.
    reinforceBattleDictionaryCandidates(battleParsedRows);
    for (const i of targetIndices) {
      const row=battleParsedRows[i];
      const top=row.dictionaryCandidates?.[0];
      const memState=reconcileBattleNameMemory(row,i,top,scope);
      const current=dictionaryNormalize(battleRowDisplayName(row,i));
      const exact=Boolean(top && dictionaryNormalize(top.skillName)===current);
      row.dictionaryExactMatch=exact;
      row.dictionaryAutoReason='';
      const familyResolution=(!row.manualName && !memState.useMemory && !memState.conflict)?dictionaryFamilyResolutionForRow(row):null;
      if (familyResolution) {
        row.dictionaryFamilyResolution=familyResolution;
        row.dictionaryFamilyName=familyResolution.familyName;
        row.variantPending=true;
        row.nameResolution={...(row.nameResolution||{}),source:'skill-dictionary-family',level:'medium',consistency:'family',score:familyResolution.score,anomaly:battleNameAnomaly(familyResolution.familyName)};
        continue;
      }
      if (memState.conflict) {
        applyTrustedDictionaryIdentityDespiteMemoryConflict(i,0);
        continue;
      }
      if (memState.useMemory || !els.battleDictionaryAuto?.checked || !top) continue;
      const decision=dictionaryAutoDecision(row,top,current);
      row.dictionaryAutoReason=decision.reason||'';
      if (decision.accept) applyBattleDictionaryCandidate(i,0,{auto:true});
    }
    for (const i of targetIndices) {
      const row=battleParsedRows[i];
      if ((row.category||'class')!=='class' || battleRowNameReadyForSkillData(row)) continue;
      row.dictionaryReferenceCandidates=resolveNameAgainstDictionaryLoose(battleDictionaryRowEvidence(row),scope,5);
    }
    refreshBattleResearchPriorities();
    if (render) { renderBattleRows(); renderBattleResearchSummary(); renderBattleSessionSummary(); }
    return {ok:true,targetIndices};
  }

  function renderBattleDictionaryProbe() {
    if (!els.battleDictionaryProbeResult) return;
    const q=String(els.battleDictionaryProbe?.value||'').trim();
    const scope=battleDictionaryScope({caller:'renderBattleDictionaryProbe',reason:'dictionary probe scope',phase:'dictionary probe render'});
    if (!q) { els.battleDictionaryProbeResult.textContent='輸入一段 OCR 文字後再搜尋。'; return; }
    if (!scope.skills.length) { els.battleDictionaryProbeResult.textContent='請先選職業，或先貼上 MapleStory M 自訂技能名稱。'; return; }
    const rows=resolveNameAgainstDictionarySmart([{name:q,source:'probe',weight:1}],scope,8);
    if (!rows.length) { els.battleDictionaryProbeResult.textContent='沒有足夠接近的候選。'; return; }
    els.battleDictionaryProbeResult.innerHTML=rows.map((r,i)=>`<div class="dict-probe-item"><span>${i+1}. <b>${escapeHtml(r.skillName)}</b> <span class="battle-dict-meta">${escapeHtml(r.custom?'MSM 自訂':`${r.ownerJobName||r.jobName||r.jobID} · ${r.tier}`)}</span></span><strong>${(r.matchScore*100).toFixed(1)}%</strong></div>`).join('');
  }

  function hexaEngine() {
    if (!window.GMSMHexaEfficiencyEngine) return null;
    return window.GMSMHexaEfficiencyEngine;
  }

  function rawHexaPersistenceSource() {
    const playerStorage=window.GMSMPlayerStorageV01;
    const characterId=playerStorage?.getActiveSlot?.()||null;
    const playerLevels=playerStorage?.getHexaLevels?.();
    if(playerLevels!==undefined&&playerLevels!==null) return {raw:playerLevels,characterId,source:'PLAYER_SLOT'};
    try {
      const text=localStorage.getItem(HEXA_LEVEL_STORAGE_KEY);
      if(text===null) return {raw:{},characterId,source:'LOCAL_STORAGE_EMPTY'};
      try{return {raw:JSON.parse(text),characterId,source:'LOCAL_STORAGE'};}
      catch(error){return {raw:`__C1_INVALID_JSON__:${String(error?.message||error)}`,characterId,source:'LOCAL_STORAGE_INVALID_JSON'};}
    } catch (error) { return {raw:`__C1_STORAGE_UNAVAILABLE__:${String(error?.message||error)}`,characterId,source:'LOCAL_STORAGE_UNAVAILABLE'}; }
  }

  function loadHexaLevels() {
    const repo=window.GMSMCurrentHexaStateV2,source=rawHexaPersistenceSource();
    if(!repo?.fromPersistence) return {schemaVersion:2,characterId:source.characterId,snapshotRevision:0,sourceStatus:'UNAVAILABLE',entries:{},migration:{reason:'C1_REPOSITORY_UNAVAILABLE'}};
    return repo.fromPersistence(source.raw,{characterId:source.characterId});
  }

  function exportHexaLevelsForPersistence() {
    const source=rawHexaPersistenceSource(),repo=window.GMSMCurrentHexaStateV2;
    // C1 migration is read-only until an explicit HEXA-level commit.  Unrelated
    // character autosaves must not silently turn a legacy candidate into v2 truth.
    if(source.raw&&typeof source.raw==='object'&&!Array.isArray(source.raw)&&Number(source.raw.schemaVersion)===2&&repo?.serialize) return repo.serialize(loadHexaLevels());
    try{return JSON.parse(JSON.stringify(source.raw&&typeof source.raw==='object'&&!Array.isArray(source.raw)?source.raw:{}));}catch(_){return {};}
  }

  function markHexaLevelDerivedStale() {
    hexaRefreshDirty=true;
    if(els.hexaEfficiencyBody){
      els.hexaEfficiencyBody.dataset.currentLevelDerivedState='STALE';
      const summary=els.hexaEfficiencyBody.querySelector('.hexa-summary');
      if(summary&&!summary.querySelector('.c1-level-stale-note')) summary.insertAdjacentHTML('beforeend','<span class="c1-level-stale-note"><b>HEXA 等級已保存。</b> 目前效益／路線結果已標記為待重新計算；保存動作本身不執行 Route search。</span>');
    }
  }

  function ensureHexaStaleRecomputeControl(){
    if(!els.hexaEfficiencyBody || els.hexaEfficiencyBody.querySelector('[data-c1-stale-recompute]')) return;
    const host=els.hexaEfficiencyBody.querySelector('.hexa-summary')||els.hexaEfficiencyBody.firstElementChild;
    if(!host) return;
    host.insertAdjacentHTML('afterend','<div class="c1-stale-results-banner"><span><b>目前表格保留顯示。</b> 下列效益／路線仍是修改等級前的 snapshot；不會在輸入時消失或自動重算。</span><button type="button" class="primary" data-c1-stale-recompute>重新計算 HEXA 效益</button></div>');
    els.hexaEfficiencyBody.querySelector('[data-c1-stale-recompute]')?.addEventListener('click',()=>requestHexaRouteCalculation());
  }

  async function saveHexaLevel(job,coreKey,level) {
    const repo=window.GMSMCurrentHexaStateV2;
    if(!repo?.commit) return {status:'PERSIST_FAILED',committed:false,reason:'C1_REPOSITORY_UNAVAILABLE',current:null,draft:null};
    const before=loadHexaLevels(),characterId=window.GMSMPlayerStorageV01?.getActiveSlot?.()||before.characterId||null;
    const change=repo.commit(before,{characterId,jobId:String(job||''),coreKey:String(coreKey||''),rawInput:level});
    if(!change.committed) return change;
    r5BumpCurrentStateRevision(`HEXA_${String(coreKey||'')}_COMMIT`);
    const payload=repo.serialize(change.snapshot);
    try {
      if(window.GMSMPlayerStorageV01?.commitHexaLevels) await window.GMSMPlayerStorageV01.commitHexaLevels(payload);
      else localStorage.setItem(HEXA_LEVEL_STORAGE_KEY,JSON.stringify(payload));
      try{localStorage.setItem(HEXA_LEVEL_STORAGE_KEY,JSON.stringify(payload));}catch(_){}
      markHexaLevelDerivedStale();
      return {...change,initialPairBackfill:{applied:false,reason:'R5_EXPLICIT_CONFIRMATION_REQUIRED'}};
    } catch (error) {
      return {status:'PERSIST_FAILED',committed:false,reason:'PERSIST_FAILED',error:String(error?.message||error),current:repo.getCell(before,job,coreKey),draft:change.draft};
    }
  }

  function formalAttackTypeForCanonicalJob(canonicalJobId,displayName='') {
    const canonical=String(canonicalJobId||'').trim(),display=String(displayName||'').trim();
    const registry=window.GMSMCanonicalJobAttackTypeV01;
    const record=(registry?.records||[]).find(entry=>String(entry?.canonicalJobId||'').trim()===canonical || (display && String(entry?.canonicalJobName||'').trim()===display))||null;
    const attackType=String(record?.attackType||'UNKNOWN').trim().toUpperCase();
    if (!record || record.reviewState!=='REVIEWED_ACCEPTED' || !['PHYSICAL','MAGIC','UNKNOWN'].includes(attackType)) {
      return {attackType:'UNKNOWN',record:null,ready:false};
    }
    return {attackType,record,ready:attackType!=='UNKNOWN'};
  }

  function formalTargetTypeFromScenario() {
    const selected=String(els.targetType?.value||'').trim().toLowerCase();
    return selected==='boss'?'BOSS':(selected==='normal'?'NORMAL':'UNKNOWN');
  }

  function currentBattleFormalJob() {
    const eng=hexaEngine();
    if (!eng) return {internal:'',display:'',attackType:'UNKNOWN'};
    const scope=battleDictionaryScope({caller:'currentBattleFormalJob',reason:'formal job projection',phase:'canonical/HEXA projection'});
    const display=String(scope?.profile?.jobName||'').trim();
    const internal=display?eng.canonicalJob(display):'';
    const formal=formalAttackTypeForCanonicalJob(internal,display);
    const supplemental=jobSelectionAttackTypeRecord(display);
    const attackType=formal.ready?formal.attackType:(supplemental?.attackType||'UNKNOWN');
    return {internal,display,attackType};
  }

  function applyManualAttackTypePolicy() {
    els.attackTypeSelect.disabled=false;
    const selected=String(els.attackTypeSelect.value||'').toUpperCase();
    manualAttackTypeCell=['PHYSICAL','MAGIC'].includes(selected)
      ? {value:selected,availability:'KNOWN',provenance:'MANUAL_CONFIRMED',sourceId:'manual:attackType'}
      : null;
    return {locked:false};
  }

  function syncBattleFormalFields() {
    const job=currentBattleFormalJob();
    for (let i=0;i<battleParsedRows.length;i++) {
      const row=battleParsedRows[i];
      const ready=battleRowNameReadyForSkillData(row);
      // UI display labels may be aliases. Once a current dictionary decision is
      // ready for formal use, preserve its verified canonical identity for the
      // formal model instead of re-inferring identity from the display string.
      const source=String(row.nameResolution?.source||'');
      const acceptedCanonical=String(row.dictionaryAccepted?.canonicalSkillName||'').trim();
      const currentCanonical=String(row.canonicalSkillName||'').trim();
      const acceptedIdentity=ready && (row.category||'class')==='class'
        && ['skill-dictionary-auto','skill-dictionary-user'].includes(source)
        && acceptedCanonical && currentCanonical===acceptedCanonical;
      const name=acceptedIdentity?acceptedCanonical:(ready?String(battleRowDisplayName(row,i)||'').trim():'');
      const share=Number.isFinite(Number(row.sessionSharePct))?Number(row.sessionSharePct):(Number.isFinite(Number(row.sharePct))?Number(row.sharePct):NaN);
      row.job=job.internal;
      row.jobDisplayName=job.display;
      row.battleCanonicalName=name;
      row.damageShare=Number.isFinite(share)?share:null;
      row.damageShareSource=String(row.sessionShareSource||row.shareSource||'');
      // v0.15.1：HEXA cap-aware UI 只讀 Battle 已觀測的 Min/Max/Avg/Hits，不假造命中分布。
      row.battleMin=Number.isFinite(Number(row.min))?Number(row.min):null;
      row.battleMax=Number.isFinite(Number(row.max))?Number(row.max):null;
      row.battleAvg=Number.isFinite(Number(row.avg))?Number(row.avg):null;
      row.battleHits=Number.isFinite(Number(row.hits))?Number(row.hits):null;
    }
    return battleParsedRows;
  }

  // Synthetic contract fixture for the resolver regression page. It exercises
  // the same accepted-candidate, readiness, display, and formal projection
  // functions used by production, without loading an OCR image or mutating
  // localStorage name memory.
  function runTrustedDictionaryMemoryConflictRegression() {
    const savedRows=battleParsedRows;
    const savedScope=battleDictionaryLastScope;
    const savedCandidate={
      skillName:'正式技能 VI', battleName:'正式技能 VI', canonicalSkillName:'正式技能 VI',
      familyName:'正式技能', variant:'VI', msmConfirmed:true, matchScore:1, margin:1, aliases:[]
    };
    const savedMemory={name:'過期記憶技能',category:'class',profileKey:'regression-profile',similarity:1};
    const makeRow=(candidate)=>({
      name:'雜訊 OCR 技能名稱', category:'class', userMemoryCandidate:{...savedMemory},
      memoryConflict:{memory:{...savedMemory},dictionary:{...candidate},score:Number(candidate.matchScore),margin:Number(candidate.margin)},
      dictionaryCandidates:[candidate], nameResolution:{source:'ocr',level:'low'},
      sessionSharePct:12.5, min:1, max:2, avg:1.5, hits:1
    });
    try {
      battleDictionaryLastScope=null;
      const confirmed=makeRow({...savedCandidate});
      battleParsedRows=[confirmed];
      const rememberedBefore=JSON.stringify(confirmed.userMemoryCandidate);
      const applied=applyTrustedDictionaryIdentityDespiteMemoryConflict(0,0);
      syncBattleFormalFields();
      const direct=formalBattleRowsForHexa('Sia')[0]||{};
      const caseA={
        applied, memoryConflictRetained:Boolean(confirmed.memoryConflict),
        dictionaryAccepted:Boolean(confirmed.dictionaryAccepted), canonicalSkillName:confirmed.canonicalSkillName||'',
        skillFamily:confirmed.skillFamily||'', battleCanonicalName:confirmed.battleCanonicalName||'',
        displayName:battleRowDisplayName(confirmed,0), directSkillIdentity:direct.battleCanonicalName||'',
        savedMemoryUnchanged:rememberedBefore===JSON.stringify(confirmed.userMemoryCandidate)
      };
      caseA.pass=caseA.applied && caseA.memoryConflictRetained && caseA.dictionaryAccepted
        && caseA.canonicalSkillName===savedCandidate.canonicalSkillName && caseA.skillFamily===savedCandidate.familyName
        && caseA.battleCanonicalName===savedCandidate.canonicalSkillName && caseA.displayName===savedCandidate.canonicalSkillName
        && caseA.directSkillIdentity===savedCandidate.canonicalSkillName && caseA.savedMemoryUnchanged;

      const weak=makeRow({...savedCandidate,matchScore:0.99});
      battleParsedRows=[weak];
      const weakApplied=applyTrustedDictionaryIdentityDespiteMemoryConflict(0,0);
      syncBattleFormalFields();
      const caseB={
        applied:weakApplied, memoryConflictRetained:Boolean(weak.memoryConflict),
        canonicalSkillName:weak.canonicalSkillName||'', battleCanonicalName:weak.battleCanonicalName||'',
        ready:battleRowNameReadyForSkillData(weak)
      };
      caseB.pass=!caseB.applied && caseB.memoryConflictRetained && !caseB.canonicalSkillName && !caseB.battleCanonicalName && !caseB.ready;
      return {pass:caseA.pass&&caseB.pass,caseA,caseB};
    } finally {
      battleParsedRows=savedRows;
      battleDictionaryLastScope=savedScope;
    }
  }

  function saveNoBurstBaselineToStorage() {
    try {
      if (battleNoBurstBaseline) sessionStorage.setItem(BATTLE_NO_BURST_STORAGE_KEY,JSON.stringify(battleNoBurstBaseline));
      else sessionStorage.removeItem(BATTLE_NO_BURST_STORAGE_KEY);
    } catch (_) {}
  }

  function loadNoBurstBaselineFromStorage() {
    try {
      const raw=JSON.parse(sessionStorage.getItem(BATTLE_NO_BURST_STORAGE_KEY)||'null');
      if (raw && raw.version===1 && Array.isArray(raw.rows)) {
        battleNoBurstBaseline=raw;
        // R5-P8: sessionStorage is a legacy projection.  Restore/bind a real
        // R5 BattleSession owner immediately so a page reload cannot leave the
        // baseline outside Pair/revision ownership.  This does NOT infer any
        // Battle-time HEXA metadata; it only restores the historical session.
        if(r5LiveBattleSessions){
          const existingRef=raw.r5SessionRef||null;
          const restored=existingRef?r5LiveBattleSessions.bindExisting?.(raw,existingRef):null;
          if(!restored){
            const captured=r5CaptureLiveBattleSession(raw,{role:'BASELINE',jobInternal:String(raw.jobInternal||'')||undefined});
            if(captured) raw.r5SessionRef={sessionId:captured.sessionId,sessionRevision:captured.sessionRevision};
          }
        }
      }
    } catch (_) { battleNoBurstBaseline=null; }
    return battleNoBurstBaseline;
  }

  function activeNoBurstBaseline(jobInternal='') {
    const b=battleNoBurstBaseline;
    if (!b || !Array.isArray(b.rows) || !b.rows.length) return null;
    if (jobInternal && b.jobInternal && b.jobInternal!==jobInternal) return null;
    // The session that was just saved is still the no-burst source itself. Do not compare it to itself.
    if (b.sourceRuntimeId===BATTLE_RUNTIME_ID && Number.isFinite(Number(b.sourceDatasetRevision)) && Number(b.sourceDatasetRevision)===Number(battleDatasetRevision)) return null;
    return b;
  }

  function dualBattlePairingDetails(baselineRows,currentRows) {
    const eng=hexaEngine();
    const norm=eng?.normalizeName ? x=>eng.normalizeName(x) : x=>String(x||'').normalize('NFKC').replace(/\s+/g,'').toLowerCase();
    const keyed=rows=>(rows||[]).map((row,index)=>({row,index,key:norm(row?.battleCanonicalName)})).filter(x=>x.key);
    const base=keyed(baselineRows), current=keyed(currentRows);
    const baseKeys=new Set(base.map(x=>x.key)), currentKeys=new Set(current.map(x=>x.key));
    const matchedCurrent=current.filter(x=>baseKeys.has(x.key));
    const unmatchedBaseline=base.filter(x=>!currentKeys.has(x.key)).map(x=>x.row);
    const unmatchedCurrent=current.filter(x=>!baseKeys.has(x.key)).map(x=>x.row);
    return {
      matchedCount: matchedCurrent.length,
      baselineCount:(baselineRows||[]).length,
      currentCount:(currentRows||[]).length,
      unmatchedBaseline,
      unmatchedCurrent
    };
  }

  function dualBattleMatchedCount(baselineRows,currentRows) {
    return dualBattlePairingDetails(baselineRows,currentRows).matchedCount;
  }

  function historicalTwoRunEvidence(avg,cap) {
    const model=window.GMSMBattleTwoRunEvidenceV03R7;
    if(model?.classifyAverageCap) return model.classifyAverageCap({avg,effectiveCap:cap});
    const a=Number(avg),c=Number(cap);
    if(!(Number.isFinite(a)&&Number.isFinite(c)&&c>0)) return {state:'PENDING',label:'資料不足',avgCapRatio:null,ready:false};
    const ratio=a/c;
    if(Math.abs(a-c)/Math.max(Math.abs(a),Math.abs(c),1)<=0.0025) return {state:'STABLE_CAP',label:'已穩頂',avgCapRatio:ratio,ready:true};
    if(ratio>=0.95) return {state:'NEAR_CAP',label:'接近打頂',avgCapRatio:ratio,ready:true};
    if(ratio<=0.85) return {state:'OPEN',label:'還沒打頂',avgCapRatio:ratio,ready:true};
    return {state:'MID_CAP_RANGE',label:'卡頂區間 · 以範圍計算',avgCapRatio:ratio,ready:true};
  }

  function renderDualBattleStatus() {
    if (!els.battleDualStatus) return;
    if (els.battleDualSummary) els.battleDualSummary.innerHTML='';
    const currentJobForSave=currentBattleFormalJob();
    const currentCompleteness=battleSessionInfo?.completeness || battleSessionCompleteness(battleSessionInfo);
    const currentDefense=targetDefensePctValue();
    const saveBlockers=[];
    if (!battleParsedRows.length) saveBlockers.push('尚未建立 Battle Session');
    else {
      if (!currentCompleteness?.canResearch) saveBlockers.push(currentCompleteness?.reason || 'Battle Session 完整度不足');
      if (!currentJobForSave.internal) saveBlockers.push('職業尚未確認');
      if (currentDefense===null) saveBlockers.push('BOSS無視防禦率尚未設定');
    }
    if (els.battleSaveNoBurstBtn) {
      els.battleSaveNoBurstBtn.disabled=saveBlockers.length>0;
      els.battleSaveNoBurstBtn.title=saveBlockers.length?`目前不能保存正式基準：${saveBlockers.join('；')}`:'目前 Session 已符合正式無增傷基準保存條件';
    }
    if (els.battleClearNoBurstBtn) els.battleClearNoBurstBtn.disabled=!battleNoBurstBaseline;
    const b=battleNoBurstBaseline;
    if (!b) {
      if (battleParsedRows.length && saveBlockers.length) {
        els.battleDualStatus.className='battle-dual-status warn';
        els.battleDualStatus.textContent=`目前不能保存正式無增傷基準：${saveBlockers.join('；')}。請先修正以上項目，按鈕會自動恢復可用。`;
      } else if (battleParsedRows.length) {
        els.battleDualStatus.className='battle-dual-status ok';
        els.battleDualStatus.textContent='✓ 目前 Battle Session 已符合正式無增傷基準保存條件；可按「將目前 Session 設為無增傷技能基準」，再載入完整爆發場。';
      } else {
        els.battleDualStatus.className='battle-dual-status neutral';
        els.battleDualStatus.textContent='正式 HEXA 效益配點與完整點滿模擬建議需要兩場戰鬥分析：請先將一場「無增傷技能」保存為基準，再載入「增傷技能全開」的正常完整爆發場。';
      }
      return;
    }
    const same=b.sourceRuntimeId===BATTLE_RUNTIME_ID && Number(b.sourceDatasetRevision)===Number(battleDatasetRevision);
    const currentJob=currentBattleFormalJob();
    if (same) {
      els.battleDualStatus.className='battle-dual-status ok';
      els.battleDualStatus.textContent=`✓ 無增傷技能基準已保存：${b.jobDisplay||b.jobInternal||'目前職業'} · ${b.rows.length} 個傷害來源。${automaticBaselineCalibrationSummaryText(b)}。請清除目前 Session，再載入「增傷技能全開」戰鬥分析；基準不會被清除。`;
      return;
    }
    if (!battleParsedRows.length) {
      els.battleDualStatus.className='battle-dual-status ok';
      els.battleDualStatus.textContent=`✓ 無增傷技能基準已保存：${b.jobDisplay||b.jobInternal||'目前職業'} · ${b.rows.length} 個傷害來源。${automaticBaselineCalibrationSummaryText(b)}。等待載入「增傷技能全開」戰鬥分析。`;
      return;
    }
    const r5PairStatus=r5PairHexaStatus();
    if(r5PairStatus?.pair && !r5PairStatus.ready){
      els.battleDualStatus.className='battle-dual-status warn';
      els.battleDualStatus.textContent='✓ 兩場戰鬥分析已保留。還需要確認一次「這兩場戰鬥當時的六轉等級」；戰鬥截圖本身沒有這項資料，系統不會用目前六轉自動推測歷史。請展開上方「本場六轉進度」完成確認。';
      return;
    }
    const r5Compatibility=r5PairFormalCompatibility();
    if(r5PairStatus?.pair && r5PairStatus.ready && !r5Compatibility.ready){
      els.battleDualStatus.className='battle-dual-status danger';
      const issue=(r5Compatibility.conflicts?.[0]?.key||r5Compatibility.incomplete?.[0]||'條件').replace(/^panel\./,'角色能力 ');
      els.battleDualStatus.textContent=`兩場戰鬥仍會保留，但目前不能建立正式兩場 Evidence：${issue} 尚未證明一致。單場完整爆發與不依賴兩場配對的功能仍可使用。`;
      return;
    }
    if (currentJob.internal && b.jobInternal && currentJob.internal!==b.jobInternal) {
      els.battleDualStatus.className='battle-dual-status danger';
      els.battleDualStatus.textContent=`無增傷技能基準是 ${b.jobDisplay||b.jobInternal}，目前戰鬥分析是 ${currentJob.display||currentJob.internal}；職業不同，不能作正式兩場驗證。`;
      return;
    }
    battleTraceSync('canonical projection within baseline/burst refresh',()=>syncBattleFormalFields(),{maxDamageDependency:'STATIC_FOR_BATTLE_SESSION',classification:'IDENTITY_INVARIANT_CANDIDATE'});
    const formalDefense=targetDefensePctValue();
    if (formalDefense===null) {
      els.battleDualStatus.className='battle-dual-status warn';
      els.battleDualStatus.textContent='兩場 Battle 已存在，但BOSS無視防禦率尚未設定；未知不能以 0% 代替。請先填入本次測試目標的防禦率，再建立正式卡頂分類與 HEXA 判定。';
      return;
    }
    const currentRows=battleTraceSync('baseline/burst formal rows',()=>formalBattleRowsForHexa(currentJob.internal||b.jobInternal||''));
    const pairing=battleTraceSync('baseline/burst pairing calculation',()=>dualBattlePairingDetails(b.rows,currentRows));
    const matched=pairing.matchedCount;
    const planner=window.GMSMHexaRoutePlanner;
    const timeEligibility=manualBattleTimeEligibility();
    const currentJobId=currentJob.internal||b.jobInternal||'';
    const baselineHexaState=b?.hexaContextSnapshot?.state?window.GMSMCurrentHexaStateV2?.fromPersistence?.(b.hexaContextSnapshot.state,{characterId:b.hexaContextSnapshot.characterId??null}):null;
    const activeHexaState=battleHexaSnapshotState();
    if(!baselineHexaState || !activeHexaState){
      els.battleDualStatus.className='battle-dual-status warn';
      els.battleDualStatus.textContent=`✓ 兩場戰鬥分析已配對 ${matched} 列；其中至少一場缺少「戰鬥當時 HEXA 快照」。為避免用現在等級重解釋舊戰鬥，正式雙場／HEXA 判定暫停。請重新分析該場，或在目前戰鬥使用「以目前六轉進度重新判定」。`;
      return;
    }
    const baselineHexaSignature=battleHexaLevelSignature(currentJobId,baselineHexaState);
    const activeHexaSignature=battleHexaLevelSignature(currentJobId,activeHexaState);
    if(baselineHexaSignature!==activeHexaSignature){
      const diffRows=battleHexaSnapshotDiff(currentJobId,baselineHexaState,activeHexaState);
      const diffText=battleHexaDiffText(diffRows);
      els.battleDualStatus.className='battle-dual-status danger';
      els.battleDualStatus.textContent=`兩場戰鬥分析的 HEXA 進度不同，不能當作同條件正式配對。${diffText?`差異：${diffText}。`:''}無增傷基準與完整爆發必須使用相同六轉進度；原始 Battle 數據仍保留。`;
      return;
    }
    const levelVector=currentHexaNumericVectorForJob(currentJobId,activeHexaState);
    const st=planner?.makeState&&timeEligibility.ready&&levelVector.ready?battleTraceSync('baseline/burst cap/evidence calculation',()=>planner.makeState({job:currentJobId,attackType:currentJob.attackType,targetType:formalTargetTypeFromScenario(),levels:levelVector.levels,battleRows:currentRows,baselineBattleRows:b.rows,panelStats:currentValues(),targetDefensePct:formalDefense,battleTimeSec:timeEligibility.ready?timeEligibility.value:null,battleAnchorPanelStats:b.panelStats||battleSessionInfo?.panelStatsAtRecognition||currentValues(),battleAnchorTargetDefensePct:(b.targetDefensePct ?? battleSessionInfo?.targetDefensePctAtRecognition ?? targetDefensePctValue())})):null;
    if(!levelVector.ready){
      const pending=(levelVector.reasons||[]).map(x=>`${x.coreKey}:${x.state==='INVALID'?'資料無效':'未設定'}`).slice(0,4).join('、');
      els.battleDualStatus.className='battle-dual-status warn';
      els.battleDualStatus.textContent=`✓ 兩場戰鬥分析已配對 ${matched} 列；目前 HEXA 等級資料尚未完整（${pending||'待設定'}），所以正式 HEXA／技能專屬有效上限維持待判定。Battle 原始數據與共同上限觀測仍保留。`;
      return;
    }
    const familyMatched=Number(st?.baselineMatchCount||0);
    const universe=st?.contributionUniverse||{};
    if (st?.contextMismatch) {
      els.battleDualStatus.className='battle-dual-status danger';
      els.battleDualStatus.textContent=`目前角色面板／BOSS 設定已和這兩場戰鬥分析建立時不同。可查看假設試算，但正式 HEXA 判定請用目前面板重新取得「無增傷技能＋增傷技能全開」兩場。`;
    } else {
      els.battleDualStatus.className=matched?'battle-dual-status ok':'battle-dual-status warn';
      els.battleDualStatus.textContent=matched
        ? `✓ 兩場戰鬥分析已配對：無增傷 ${pairing.baselineCount} 列 ↔ 爆發 ${pairing.currentCount} 列；120 秒正式卡頂採「完整爆發 Avg／技能有效上限」模型；${automaticBaselineCalibrationSummaryText(b)}；直接同名配對 ${matched} 列；未配對：無增傷 ${pairing.unmatchedBaseline.length} 列 / 爆發 ${pairing.unmatchedCurrent.length} 列；HEXA family 配對 Evidence ${familyMatched} 群。完整爆發 ROI 母體保留 ${Number(universe.fullBurstRowCount||0)} 群 / ${Number(universe.fullBurstRawSharePct||0).toFixed(2)}% raw share。`
        : '已保存無增傷技能基準，但目前完整爆發戰鬥分析尚無同名技能可配對；請先確認兩場的職業／技能名稱解析是否一致。';
    }
    if (matched && st && els.battleDualSummary) {
      const items=st.rows.filter(r=>r.baselineRow).sort((a,z)=>Number(z.baseShare||0)-Number(a.baseShare||0)).map(r=>{
        const plannerEv=r.capEvidence || planner?.classifyCapPressure?.(r,Number(r.projectedCap)||st.commonCap) || {};
        const base=planner?.rowStats?.(r.baselineRow), burst=planner?.rowStats?.(r);
        const baseAvg=Number(base?.avg),burstAvg=Number(burst?.avg),cap=Number(plannerEv?.cap||r.projectedCap||st.commonCap);
        const ev=historicalTwoRunEvidence(burstAvg,cap);
        const ratio=Number(ev?.avgCapRatio);
        const sourceNames=[...new Set((r.rows||[]).map(x=>x.sourceBattleCanonicalName||x.activationPath||x.battleCanonicalName).filter(Boolean))];
        const sourceCount=sourceNames.length;
        const merged=sourceCount>1?` · HEXA 聚合來源：${sourceNames.map(x=>escapeHtml(x)).join(' + ')}`:'';
        const capText=Number.isFinite(cap)&&cap>0?` · 有效上限 ${formatBattleDamage(cap)}`:'';
        return `<div class="battle-dual-item"><span><b>${escapeHtml(r.battleCanonicalName)}</b><small>${Number.isFinite(baseAvg)?`無增傷平均 ${formatBattleDamage(baseAvg)} → `:''}完整爆發平均 ${formatBattleDamage(burstAvg)}${Number.isFinite(ratio)?` · 平均/上限 ${ratio>1&&ratio<=1.005?'≈100.0%':`${(ratio*100).toFixed(1)}%`}`:''}${capText}${merged}</small></span><strong>${escapeHtml(ev.label||'資料不足')}</strong></div>`;
      }).join('');
      const rowName=r=>escapeHtml(r?.battleCanonicalName||r?.rawName||'名稱待確認');
      const unmatchedBase=pairing.unmatchedBaseline.length?`<div><b>無增傷未配對 ${pairing.unmatchedBaseline.length}：</b>${pairing.unmatchedBaseline.map(rowName).join('、')}</div>`:'<div><b>無增傷未配對：</b>0</div>';
      const unmatchedBurst=pairing.unmatchedCurrent.length?`<div><b>爆發未配對 ${pairing.unmatchedCurrent.length}：</b>${pairing.unmatchedCurrent.map(rowName).join('、')}</div>`:'<div><b>爆發未配對：</b>0</div>';
      const pairingNote=`<div class="battle-dual-pairing-note"><div><b>完整爆發 ROI 母體：</b>${Number(universe.fullBurstRowCount||0)} 群 · raw share ${Number(universe.fullBurstRawSharePct||0).toFixed(2)}%</div><div><b>兩場 Evidence：</b>原始來源 無增傷 ${pairing.baselineCount} / 爆發 ${pairing.currentCount} · 直接同名配對 ${matched} · family 配對 ${familyMatched}</div><div><b>burst-only：</b>${Number(universe.burstOnlyRowCount||0)} 群 · raw share ${Number(universe.burstOnlyRawSharePct||0).toFixed(2)}%</div>${unmatchedBase}${unmatchedBurst}<small>完整爆發場定義 HEXA ROI 母體。兩場配對只增加卡頂 Evidence；burst-only 來源仍會參與全域面板被動／時間 Buff 等適用於全場的效果。DIRECT_SKILL 只作用它實際對應的技能 family。</small></div>`;
      els.battleDualSummary.innerHTML=items?`<div class="battle-dual-summary-title"><b>兩場戰鬥分析｜目前卡頂 Evidence（${familyMatched} 個可配對 family）</b><span>由 ${matched} 個可同名配對來源建立；只描述卡頂 Evidence，不代表完整爆發 ROI 只有這些來源。</span></div>${pairingNote}${items}`:'';
    }
  }

  function saveCurrentBattleAsNoBurstBaseline() {
    const deferRefresh=Boolean(battlePairDeferBaselineRefresh);
    syncBattleFormalFields();
    const completeness=battleSessionInfo?.completeness || battleSessionCompleteness(battleSessionInfo);
    if (!battleParsedRows.length || !completeness?.canResearch) {
      const reason=battleParsedRows.length?(completeness?.reason||'Battle Session 完整度不足'):'尚未建立 Battle Session';
      setBattleCalibrationStatus(`無法保存正式無增傷基準：${reason}`,'warn');
      renderDualBattleStatus();
      requestHexaEfficiencyRefresh();
      return false;
    }
    const defense=targetDefensePctValue();
    if (defense===null) {
      setBattleCalibrationStatus('無法保存正式無增傷基準：請先選擇這場戰鬥的 BOSS 與 BOSS無視防禦率；未知不能再以 0% 代替。','warn');
      renderDualBattleStatus();
      requestHexaEfficiencyRefresh();
      return false;
    }
    const job=currentBattleFormalJob();
    if (!job.internal) {
      setBattleCalibrationStatus('無法保存正式無增傷基準：請先確認職業已解析。','warn');
      renderDualBattleStatus();
      return false;
    }
    const rows=formalBattleRowsForHexa(job.internal).map(r=>({
      job:r.job,battleCanonicalName:r.battleCanonicalName,damageShare:Number(r.damageShare),min:Number(r.min),max:Number(r.max),avg:Number(r.avg),hits:Number(r.hits),uses:Number(r.uses),sourceBattleCanonicalName:r.sourceBattleCanonicalName,activationPath:r.activationPath||''
    })).filter(r=>r.battleCanonicalName && Number.isFinite(r.avg));
    if (!rows.length) {
      setBattleCalibrationStatus('無法保存無爆發基準：沒有可配對的正式 Battle 技能列。','warn');
      return false;
    }
    const timeEligibility=manualBattleTimeEligibility();
    const autoSelection=automaticBaselineCalibrationSelection();
    const autoBest=autoSelection?.best||null;
    const sourceHexaSnapshot=battleHexaSnapshotState(battleSessionInfo?.hexaContextSnapshot)||loadHexaLevels();
    const sourcePanelStats=cloneTrace(battleSessionInfo?.panelStatsAtRecognition||currentValues());
    const sourceDefense=(battleSessionInfo?.targetDefensePctAtRecognition!==null&&battleSessionInfo?.targetDefensePctAtRecognition!==undefined&&Number.isFinite(Number(battleSessionInfo.targetDefensePctAtRecognition)))?Number(battleSessionInfo.targetDefensePctAtRecognition):defense;
    const sourceTargetType=String(battleSessionInfo?.targetTypeAtRecognition||formalTargetTypeFromScenario());
    const sourceTargetIdentity=String(battleSessionInfo?.targetIdentityAtRecognition||els.targetDefense?.dataset?.bossName||'');
    const sourceAttackType=String(battleSessionInfo?.attackTypeAtRecognition||job.attackType||'UNKNOWN');
    const contextSignature=battleCalibrationContextSignature(job.internal,{panelStats:sourcePanelStats,hexaSnapshot:sourceHexaSnapshot,targetDefensePct:sourceDefense,targetType:sourceTargetType,targetIdentity:sourceTargetIdentity,attackType:sourceAttackType,characterSlot:battleSessionInfo?.hexaContextSnapshot?.characterId??window.GMSMPlayerStorageV01?.getActiveSlot?.()??null});
    const autoCalibration=autoBest?{
      version:1,evidenceState:'VALIDATED_UNCAPPED',skillName:autoBest.skillName,rowIndex:autoBest.index,middle:Number(autoBest.middle),
      hits:Number(autoBest.hits||0),sharePct:Number(autoBest.sharePct||0),capHeadroomPct:Number(autoBest.capHeadroomPct||0),
      contextSignature,assessment:autoBest.assessment||null
    }:null;
    const sessionHexaContext=battleSessionInfo?.hexaContextSnapshot?.state?JSON.parse(JSON.stringify(battleSessionInfo.hexaContextSnapshot)):null;
    r5ReviseLiveBattleSession('BASELINE_FORMAL_PROJECTION');
    const r5BaselineSessionRef=r5LiveBattleSessionRef(battleSessionInfo);
    if(autoCalibration && r5BaselineSessionRef){
      autoCalibration.r5OwnerPendingAtCreation=true;
      autoCalibration.r5PendingBaselineSessionRef={...r5BaselineSessionRef};
      autoCalibration.r5PendingOriginDatasetRevision=r5DatasetModelRevision();
      autoCalibration.r5PendingOriginDependencyRevision=r5CalibrationDependencyRevision();
      autoCalibration.r5PendingOriginAlgorithmRevision=R5_CALIBRATION_ALGORITHM_REVISION;
      r5FreshPendingCalibrationObjects.add(autoCalibration);
    }
    battleNoBurstBaseline={version:1,savedAt:new Date().toISOString(),sourceRuntimeId:BATTLE_RUNTIME_ID,sourceDatasetRevision:battleDatasetRevision,jobInternal:job.internal,jobDisplay:job.display,battleTimeSec:timeEligibility.ready?timeEligibility.value:null,targetDefensePct:sourceDefense,targetType:sourceTargetType,targetIdentity:sourceTargetIdentity,attackType:sourceAttackType,panelStats:sourcePanelStats,hexaContextSnapshot:sessionHexaContext,pairTransactionId:battleSessionInfo?.pairTransactionId||null,r5SessionRef:r5BaselineSessionRef,rows,autoCalibration,autoCalibrationAudit:autoSelection?.audit||null,autoCalibrationScan:{status:autoSelection?.status||'NO_VALIDATED_BASELINE',evaluatedCount:Number(autoSelection?.evaluatedCount||0),validatedCount:Number(autoSelection?.validatedCount||0),candidateCount:Number(autoSelection?.candidateCount||0),blockedCount:Number(autoSelection?.blockedCount||0),reasonCounts:autoSelection?.audit?.reasonCounts||[]},calibrationContextSignature:contextSignature};
    saveNoBurstBaselineToStorage();
    if(battleCalibration?.source!=='manual') publishAutomaticBaselineCalibration(battleNoBurstBaseline,{announce:!deferRefresh});
    else renderEfficiencyBaselinePresentation();
    // In the dual-Battle workflow the Full-Burst pass begins immediately.
    // Avoid three expensive intermediate refreshes that are superseded a few
    // milliseconds later; the workflow performs authoritative final refreshes.
    if (!deferRefresh) {
      renderDualBattleStatus();
      requestHexaEfficiencyRefresh();
      rerenderComparisonResultsIfVisible();
    }
    return true;
  }

  function clearNoBurstBaseline() {
    if(String(battleCalibration?.source||'')==='battle-baseline-auto') setCalibrationValue(null,null);
    // Explicit baseline deletion ends the current formal pair identity.  Raw
    // BattleSession evidence remains in the R5 repository, but a later newly
    // saved baseline starts a new Pair instead of silently inheriting the old
    // pair's assertions/provenance.
    r5InvalidateActivePair('BASELINE_DELETED','ORPHANED');
    battleNoBurstBaseline=null;
    saveNoBurstBaselineToStorage();
    renderEfficiencyBaselinePresentation();
    renderDualBattleStatus();
    requestHexaEfficiencyRefresh();
    rerenderComparisonResultsIfVisible();
  }

  function hexaBlockerText(code) {
    const map={
      INVALID_LEVEL:'等級必須為 Lv1～30', MAX_LEVEL:'已達 Lv30', NO_MATCHED_BATTLE_SHARE:'本場沒有已驗證的 Battle 占比',
      NEED_BRANCH_COMPOSITION:'execution branch 成長倍率不同；需要精確 composition。若有直接 段數×倍率可顯示粗估，但不納正式排名',
      UNSUPPORTED_COMPONENT_KIND:'此 component 不是可直接換算傷害的類型', MISSING_LEVEL_VALUE:'缺少該等級直接數值',
      MISSING_HIT_COUNT:'缺少 execution hit count', MIXED_COMPONENT_KIND:'同一 family 混合不同 component kind',
      PARTIAL_BLOCKED_FAMILIES:'部分 family 可算、部分仍被阻擋', NO_READY_FAMILY:'沒有可安全計算的 family'
    };
    return map[code]||code||'目前不可計算';
  }

  function hexaWorkspaceVisible() {
    const root=document.getElementById('gmsm-efficiency-calculator');
    return root?.dataset?.gmsmView==='hexa';
  }

  function c4Clone(value) {
    try { return typeof structuredClone==='function' ? structuredClone(value) : JSON.parse(JSON.stringify(value)); }
    catch (_) { return JSON.parse(JSON.stringify(value)); }
  }

  function c4RouteSnapshotKey(routeOpts,mode) {
    const exec=window.GMSMHexaRouteExecutionV04;
    if (exec?.signature) return exec.signature({routeOpts,mode});
    return JSON.stringify({mode:String(mode||'big'),routeOpts});
  }

  function c4RouteReadinessSummary(items=[]) {
    const blocking=items.filter(x=>x.blocking&&x.state!=='READY');
    const degraded=items.filter(x=>!x.blocking&&x.state!=='READY');
    return {items,ready:blocking.length===0,blocking,degraded};
  }

  function c4RouteReadinessHtml(model) {
    const items=model?.items||[];
    const rows=items.map(item=>{
      const state=String(item.state||'PENDING');
      const cls=state==='READY'?'ready':state==='DEGRADED'?'degraded':'pending';
      return `<div class="hexa-c4-readiness-item ${cls}"><span><b>${escapeHtml(item.label||'')}</b><small>${escapeHtml(item.detail||'')}</small></span><strong>${escapeHtml(state==='READY'?'就緒':state==='DEGRADED'?'可用但證據較少':'待補')}</strong></div>`;
    }).join('');
    return `<section class="hexa-c4-readiness"><div class="hexa-c4-readiness-head"><span><b>六轉路線計算準備度</b><small>只有按下「計算六轉路線」才會啟動重型搜尋；一般頁面刷新與 HEXA 等級保存都不會自動跑 Route。</small></span><strong class="${model?.ready?'ready':'pending'}">${model?.ready?'可計算':'尚未就緒'}</strong></div><div class="hexa-c4-readiness-grid">${rows}</div></section>`;
  }

  function terminateHexaRouteWorker() {
    try { hexaRouteWorker?.terminate?.(); } catch (_) {}
    hexaRouteWorker=null;
  }

  function ensureHexaRouteWorker() {
    if (hexaRouteWorker) return hexaRouteWorker;
    if (typeof Worker!=='function') return null;
    const worker=new Worker(`hexa-route-worker.js?v=R621-C4RC2-${Date.now()}`);
    worker.onmessage=(event)=>{
      const msg=event?.data||{};
      if (msg.type!=='RESULT' && msg.type!=='ERROR') return;
      if (Number(msg.requestId)!==Number(hexaRouteRunState.requestId)) return;
      const completedAt=performance.now();
      if (msg.type==='ERROR') {
        hexaRouteRunState={...hexaRouteRunState,status:'ERROR',error:msg.error||{message:'Route worker failed'},completedAt};
      } else {
        const liveOwner=r5RouteLiveOwnerToken(hexaRouteRunState.ownerJobInternal||'');
        const envelopeOwner=msg.owner||null;
        const bundleOwner=msg.bundle?.owner||null;
        const resultOwnersAgree=Boolean(
          envelopeOwner?.signature && bundleOwner?.signature &&
          String(envelopeOwner.signature)===String(bundleOwner.signature)
        );
        const ownerStillCurrent=Boolean(
          liveOwner?.signature && liveOwner.signature===hexaRouteRunState.ownerSignature &&
          resultOwnersAgree &&
          String(envelopeOwner.signature)===String(hexaRouteRunState.ownerSignature) &&
          String(bundleOwner.signature)===String(hexaRouteRunState.ownerSignature)
        );
        hexaRouteRunState={...hexaRouteRunState,status:ownerStillCurrent?'READY':'STALE',result:ownerStillCurrent?(msg.bundle||null):hexaRouteRunState.result,error:null,completedAt,advancedAudit:Boolean(msg.bundle?.advancedAudit)};
      }
      requestHexaEfficiencyRefresh({preserveAdvanced:true});
    };
    worker.onerror=(event)=>{
      hexaRouteRunState={...hexaRouteRunState,status:'ERROR',error:{message:String(event?.message||'Route worker error')},completedAt:performance.now()};
      terminateHexaRouteWorker();
      requestHexaEfficiencyRefresh({preserveAdvanced:true});
    };
    hexaRouteWorker=worker;
    return worker;
  }

  function requestHexaRouteCalculation({advancedAudit=false}={}) {
    // Build/refresh the lightweight context first. This function is called only
    // from an explicit player action (route button / route-mode button / audit).
    hexaRoutePreparedRequest=null;
    renderHexaEfficiencyPanel();
    const prepared=hexaRoutePreparedRequest;
    if (!prepared?.readiness?.ready) {
      requestHexaEfficiencyRefresh({preserveAdvanced:true});
      return false;
    }
    const requestId=++hexaRouteRequestSerial;
    const snapshotKey=prepared.snapshotKey;
    const payload=c4Clone({...prepared.payload,advancedAudit:Boolean(advancedAudit)});
    hexaAdvancedAuditRequested=Boolean(advancedAudit);
    const ownerJobInternal=String(prepared.payload?.routeOpts?.job||'');const liveOwner=r5RouteLiveOwnerToken(ownerJobInternal);
    hexaRouteRunState={status:'RUNNING',requestId,snapshotKey,ownerSignature:liveOwner?.signature||'',ownerToken:c4Clone(liveOwner||null),ownerJobInternal,result:hexaRouteRunState.snapshotKey===snapshotKey?hexaRouteRunState.result:null,error:null,startedAt:performance.now(),completedAt:0,advancedAudit:Boolean(advancedAudit)};
    requestHexaEfficiencyRefresh({preserveAdvanced:true});
    const worker=ensureHexaRouteWorker();
    if (worker) {
      worker.postMessage({type:'RUN',requestId,owner:c4Clone(liveOwner||null),payload});
      return true;
    }
    // Very old/locked-down browsers may not provide Worker. Keep correctness by
    // using the exact same execution bundle only after the user's explicit click.
    setTimeout(()=>{
      if (requestId!==hexaRouteRunState.requestId) return;
      try {
        const bundle=window.GMSMHexaRouteExecutionV04?.compute?.(payload);
        const liveOwner=r5RouteLiveOwnerToken(hexaRouteRunState.ownerJobInternal||'');
        const resultOwner=bundle?.owner||null;
        const ownerStillCurrent=Boolean(liveOwner?.signature && liveOwner.signature===hexaRouteRunState.ownerSignature && resultOwner?.signature && String(resultOwner.signature)===String(hexaRouteRunState.ownerSignature));
        hexaRouteRunState={...hexaRouteRunState,status:ownerStillCurrent?'READY':'STALE',result:ownerStillCurrent?(bundle||null):hexaRouteRunState.result,error:null,completedAt:performance.now(),advancedAudit:Boolean(bundle?.advancedAudit)};
      } catch (error) {
        hexaRouteRunState={...hexaRouteRunState,status:'ERROR',error:{message:String(error?.message||error)},completedAt:performance.now()};
      }
      requestHexaEfficiencyRefresh({preserveAdvanced:true});
    },0);
    return true;
  }

  function requestHexaEfficiencyRefresh({advancedAudit=false,preserveAdvanced=false}={}) {
    hexaRefreshDirty=true;
    if (advancedAudit) hexaAdvancedAuditRequested=true;
    else if (!preserveAdvanced) hexaAdvancedAuditRequested=false;
    // RC1 scheduler contract: one pending timer/RAF owns the whole coalescing
    // window.  `hexaRefreshScheduled` stays true until the frame commits or is
    // cancelled, so a mutation arriving between timer and RAF cannot enqueue a
    // second frame.  Visibility/busy are revalidated again inside RAF.
    if (!hexaWorkspaceVisible()) return false;
    if (hexaRefreshScheduled) return true;
    hexaRefreshScheduled=true;
    const serial=++hexaRefreshSerial;
    const release=()=>{ if(serial===hexaRefreshSerial) hexaRefreshScheduled=false; };
    const attempt=()=>{
      if (serial!==hexaRefreshSerial) { hexaRefreshScheduled=false; return; }
      if (!hexaWorkspaceVisible()) { release(); return; }
      if (battlePairWorkflowRunning || battleRecognitionRunning) { setTimeout(attempt,120); return; }
      requestAnimationFrame(()=>{
        if (serial!==hexaRefreshSerial) { hexaRefreshScheduled=false; return; }
        if (!hexaWorkspaceVisible()) { release(); return; }
        if (battlePairWorkflowRunning || battleRecognitionRunning) { setTimeout(attempt,120); return; }
        if (!hexaRefreshDirty) { release(); return; }
        renderHexaEfficiencyPanel();
        hexaRefreshDirty=false;
        release();
      });
    };
    setTimeout(attempt,0);
    return true;
  }

  function renderHexaCurrentLevelSetup(jobInfo,defs) {
    if(els.hexaEfficiencyBody) els.hexaEfficiencyBody.dataset.currentLevelDerivedState='LEVEL_SETUP';
    const repo=window.GMSMCurrentHexaStateV2,pstate=presentationState();
    const view=currentHexaLevelsForJob(jobInfo.internal),complete=Boolean(view?.complete);
    const rows=(defs||[]).map(core=>{
      const cell=view?.cellsByCoreKey?.[core.coreKey]||repo?.unknownCell?.('MISSING_ENTRY',{jobId:jobInfo.internal,coreKey:core.coreKey});
      const raw=cell?.evidence?.raw;
      const draftValue=cell?.state==='KNOWN'?String(cell.value):(cell?.state==='INVALID'&&(typeof raw==='string'||typeof raw==='number')?String(raw):'');
      const stateLabel=cell?.state==='KNOWN'?(cell?.provenance?.kind==='USER_CONFIRMED'?'玩家已確認':'已儲存'):(cell?.state==='INVALID'?'資料無效':'尚未設定');
      const reason=cell?.state==='KNOWN'?`Lv${cell.value}`:String(cell?.reason||'MISSING_ENTRY');
      return `<label class="hexa-c1-level-row"><span><b>${escapeHtml(core.label)}</b><small>${escapeHtml(engLabel(core.hexaType))}</small></span><input class="hexa-c1-level-input" data-core-key="${escapeHtml(core.coreKey)}" inputmode="numeric" autocomplete="off" value="${escapeHtml(draftValue)}" placeholder="1～30"><em data-c1-state="${escapeHtml(String(cell?.state||'UNKNOWN'))}">${escapeHtml(stateLabel)} · ${escapeHtml(reason)}</em></label>`;
    }).join('');
    function engLabel(type){ const eng=hexaEngine();return eng?.hexaTypeLabel?eng.hexaTypeLabel(type):String(type||''); }
    els.hexaEfficiencyBody.innerHTML=`<div class="hexa-presentation-alert ${complete?'':'warn'}"><b>${complete?'✓ 目前 HEXA 等級資料已完整':'需要設定目前 HEXA 等級'}</b><span>${complete?'等級保存本身不會執行 Route search。請按下「重新計算 HEXA 效益」才會使用這份新 snapshot 重新計算。':'UNKNOWN 不會再當作 Lv1。請填入每顆核心目前的實際等級；空白與非法數值都不會被自動改成 1。'}</span></div><div class="hexa-c1-level-setup">${rows}</div><div class="hexa-c1-actions"><button type="button" class="primary" data-c1-hexa-recompute ${complete?'':'disabled'}>重新計算 HEXA 效益</button><small>這個按鈕才會明確啟動效益／Route 計算。</small></div>`;
    els.hexaEfficiencyBody.querySelectorAll('.hexa-c1-level-input').forEach(input=>input.addEventListener('change',async()=>{
      input.setCustomValidity('');input.classList.remove('c1-input-invalid');
      input.closest('.hexa-c1-level-row')?.querySelector('.c1-inline-validation')?.remove();
      const result=await saveHexaLevel(jobInfo.internal,input.dataset.coreKey||'',input.value);
      if(result?.status==='SAVED') { renderHexaCurrentLevelSetup(jobInfo,defs); return; }
      const msg=result?.status==='REJECTED_UNKNOWN'?'請輸入 Lv1～30 的目前等級；空白不會變成 Lv1。':result?.status==='REJECTED_INVALID'?'等級必須是 1～30 的整數；0、9.6、31 等資料都不會被改成其他等級。':'等級保存失敗，原本資料未變更。';
      input.classList.add('c1-input-invalid');
      input.closest('.hexa-c1-level-row')?.insertAdjacentHTML('beforeend',`<small class="c1-inline-validation">${escapeHtml(msg)}</small>`);
      input.setCustomValidity(msg);input.reportValidity();
    }));
    els.hexaEfficiencyBody.querySelector('[data-c1-hexa-recompute]')?.addEventListener('click',()=>requestHexaRouteCalculation());
    return view;
  }

  function persistentHexaLevelEditorHtml(jobInfo,defs,levelView) {
    const pstate=presentationState();
    const rows=(defs||[]).map(core=>{
      const cell=levelView?.cellsByCoreKey?.[core.coreKey];
      const value=cell?.state==='KNOWN'?String(cell.value):'';
      const label=cell?.state==='KNOWN'?(cell?.provenance?.kind==='USER_CONFIRMED'?'玩家已確認':'已儲存'):(cell?.state==='INVALID'?'資料無效':'尚未設定');
      const reason=cell?.state==='KNOWN'?`Lv${cell.value}`:String(cell?.reason||'MISSING_ENTRY');
      return `<label class="hexa-c1-level-row hexa-persistent-level-row"><span><b>${escapeHtml(core.label)}</b><small>${escapeHtml(hexaEngine()?.hexaTypeLabel?.(core.hexaType)||String(core.hexaType||''))}</small></span><input class="hexa-persistent-level-input" data-core-key="${escapeHtml(core.coreKey)}" inputmode="numeric" autocomplete="off" value="${escapeHtml(value)}" placeholder="1～30"><em data-c1-state="${escapeHtml(String(cell?.state||'UNKNOWN'))}">${escapeHtml(label)} · ${escapeHtml(reason)}</em></label>`;
    }).join('');
    return `<section class="hexa-persistent-level-editor"><div class="hexa-persistent-level-editor-head"><span><b>目前 HEXA 等級</b><small>隨時可修改。保存只更新等級資料並將下方結果標記為待重新計算，不會直接啟動 Route search。</small></span><button type="button" class="primary" data-c1-persistent-recompute>重新計算 HEXA 效益</button></div><div class="hexa-c1-level-setup hexa-persistent-level-grid">${rows}</div></section>`;
  }

  function bindPersistentHexaLevelEditor(jobInfo,defs) {
    if(!els.hexaEfficiencyBody) return;
    els.hexaEfficiencyBody.querySelectorAll('.hexa-persistent-level-input').forEach(input=>input.addEventListener('change',async()=>{
      input.setCustomValidity('');input.classList.remove('c1-input-invalid','c1-input-saved');
      input.closest('.hexa-c1-level-row')?.querySelector('.c1-inline-validation')?.remove();
      const result=await saveHexaLevel(jobInfo.internal,input.dataset.coreKey||'',input.value);
      if(result?.status==='SAVED'){
        input.value=String(result.current?.value??input.value);
        input.classList.add('c1-input-saved');
        const em=input.closest('.hexa-c1-level-row')?.querySelector('em');
        if(em){em.dataset.c1State='KNOWN';em.textContent=`玩家已確認 · Lv${result.current?.value}`;}
        markHexaLevelDerivedStale();
        ensureHexaStaleRecomputeControl();
        return;
      }
      const msg=result?.status==='REJECTED_UNKNOWN'?'請輸入 Lv1～30 的目前等級；空白不會變成 Lv1。':result?.status==='REJECTED_INVALID'?'等級必須是 1～30 的整數；0、9.6、31 等資料都不會被改成其他等級。':'等級保存失敗，原本資料未變更。';
      input.classList.add('c1-input-invalid');
      input.closest('.hexa-c1-level-row')?.insertAdjacentHTML('beforeend',`<small class="c1-inline-validation">${escapeHtml(msg)}</small>`);
      input.setCustomValidity(msg);input.reportValidity();
    }));
    els.hexaEfficiencyBody.querySelector('[data-c1-persistent-recompute]')?.addEventListener('click',()=>requestHexaRouteCalculation());
  }

  function updateHexaBeforeCapPreview({calculate=false}={}) {
    const status=$('hexaBeforeCapStatus'), results=$('hexaBeforeCapResults');
    if(!status||!results) return;
    results.replaceChildren();
    const job=currentBattleFormalJob(), planner=window.GMSMHexaRoutePlanner;
    const preview=$('hexaBeforeCapPreview');
    const isSia=job.internal==='Sia';
    preview.hidden=!isSia;
    preview.closest('#uxHexaSection')?.classList.toggle('hexa-standalone-active',isSia);
    if(!isSia) return false;
    const levelFields=$('hexaBeforeCapLevels');
    if(!levelFields.childElementCount){
      const cores=hexaEngine()?.allCoreDefinitions('Sia')||[];
      levelFields.innerHTML=cores.map(core=>`<label><span>${escapeHtml(core.label)}</span><input type="number" min="1" max="30" step="1" required data-core="${escapeHtml(core.coreKey)}" placeholder="Lv."></label>`).join('');
    }
    const inputs=[...levelFields.querySelectorAll('input')];
    const levels=Object.fromEntries(inputs.map(input=>[input.dataset.core,Number(input.value)]));
    const defense=targetDefensePctValue(), panel=currentValues();
    let message='';
    if(!battleParsedRows.length) message='請先到「戰鬥分析」匯入一場施亞的打王紀錄。';
    else if(!inputs.length||inputs.some(input=>!input.checkValidity())) message='請填完這場戰鬥使用的核心等級。';
    else if(defense===null||defense>100||!Number.isFinite(panel.iedPct)) message='請填寫角色無視防禦率並選擇這場的 BOSS 防禦條件。';
    $('hexaBeforeCapRun').disabled=Boolean(message);
    status.textContent=message||'可比較下一級與有特殊效果的等級。';
    if(message||!calculate) return true;

    const big=$('hexaBeforeCapBig'), small=$('hexaBeforeCapSmall');
    if(!big.checkValidity()||!small.checkValidity()){
      status.textContent='材料數量請填 0 或正整數。';
      return;
    }
    const state=planner.makeState({
      job:'Sia',attackType:job.attackType,targetType:'BOSS',
      levels,battleRows:formalBattleRowsForHexa('Sia'),
      panelStats:panel,targetDefensePct:defense,beforeCap:true
    });
    const candidates=state.ready?planner.candidateActions(state,{allMilestones:false}):[];
    const ranked=candidates.filter(action=>action.rankingEligible&&action.lowGainPct>0&&
      (!big.value||action.cost.big<=Number(big.value))&&
      (!small.value||action.cost.small<=Number(small.value)));
    ranked.sort((a,b)=>b.lowGainPct-a.lowGainPct||b.highGainPct-a.highGainPct);
    if(!ranked.length){
      status.textContent='目前沒有符合材料條件、且能確認有增幅的升級。請檢查技能辨識結果及材料數量。';
      return;
    }
    const best=ranked[0];
    const overlapping=ranked.slice(1).some(action=>action.highGainPct>=best.lowGainPct);
    status.textContent=overlapping?'前幾項的增幅範圍重疊，可依材料選擇。':'第一列是在目前條件下預估增幅最高的選項。';
    const gainText=action=>{
      const low=action.lowGainPct.toFixed(3), high=action.highGainPct.toFixed(3);
      return low===high?`+${low}%`:`+${low}%～+${high}%`;
    };
    results.innerHTML=`<ul class="hexa-before-cap-list">${ranked.map(action=>`
      <li><div><strong>${escapeHtml(action.label)}</strong><small>Lv.${action.fromLevel} → Lv.${action.targetLevel}</small></div>
      <span>大核 ${action.cost.big} · 小核 ${action.cost.small}</span><b>${gainText(action)}</b></li>`).join('')}</ul>
      <p>用本場技能占比估算整場增幅。已打頂的技能占比可能偏低。資料不足及依賴增益施放時間的核心先略過。</p>`;
  }

  $('hexaBeforeCapLevels')?.addEventListener('input',()=>updateHexaBeforeCapPreview());
  $('hexaBeforeCapRun')?.addEventListener('click',()=>updateHexaBeforeCapPreview({calculate:true}));
  for(const id of ['hexaBeforeCapBig','hexaBeforeCapSmall']){
    $(id)?.addEventListener('input',()=>updateHexaBeforeCapPreview());
  }

  function renderHexaEfficiencyPanel() {
    // RC2: a prepared Route request is a disposable render artifact, never an
    // authoritative request. Any render/state transition invalidates it; an
    // explicit click rebuilds from current state before dispatch.
    hexaRoutePreparedRequest=null;
    if (interactivePerformanceTrace?.active) interactivePerformanceTrace.counters.renderHexaEfficiencyPanel++;
    if (!els.hexaEfficiencyBody) return;
    const eng=hexaEngine();
    if (!eng || !window.GMSMHexaCalculatorDataV1) { els.hexaEfficiencyBody.innerHTML='<div class="hexa-empty warn">HEXA Calculator v1 資料未載入。</div>'; return; }
    battleTraceSync('canonical projection within HEXA refresh',()=>syncBattleFormalFields(),{maxDamageDependency:'STATIC_FOR_BATTLE_SESSION',classification:'IDENTITY_INVARIANT_CANDIDATE'});
    if (updateHexaBeforeCapPreview()) return;
    if (!battleParsedRows.length) { els.hexaEfficiencyBody.innerHTML='<div class="hexa-empty">完成戰鬥分析後，這裡會依目前面板、技能實戰數據、HEXA 等級與升級成本，同時計算「下一級」與尚未取得的重要里程碑，並比較同樣兩種資源改投其他核心時的機會成本。正式使用建議搭配兩場戰鬥分析。</div>'; return; }
    const jobInfo=currentBattleFormalJob();
    if (!jobInfo.display || !jobInfo.internal) { els.hexaEfficiencyBody.innerHTML='<div class="hexa-empty warn">尚未確定職業。請讓技能字典完成自動判斷，或手動選擇職業後再計算 HEXA 效益。</div>'; return; }
    const defs=(eng.allCoreDefinitions?eng.allCoreDefinitions(jobInfo.internal):eng.linkedCoreDefinitions(jobInfo.internal));
    const linkedDefs=eng.linkedCoreDefinitions(jobInfo.internal);
    if (!defs.length) { els.hexaEfficiencyBody.innerHTML=`<div class="hexa-empty"><strong>${escapeHtml(jobInfo.display)}</strong> 已辨識，但目前 Calculator v1 尚無可顯示的 HEXA 核心資料。</div>`; return; }
    const formalDefense=targetDefensePctValue();
    const pstate=presentationState();
    const levelSnapshot=loadHexaLevels();
    const levelView=currentHexaLevelsForJob(jobInfo.internal,levelSnapshot);
    const levelVector=window.GMSMCurrentHexaStateV2?.validatedVector?.(levelView)||{ready:false,levels:{},reasons:[{reason:'C1_REPOSITORY_UNAVAILABLE'}]};
    if(!levelVector.ready){ renderHexaCurrentLevelSetup(jobInfo,defs); return; }
    const levels={...levelVector.levels},levelPresentation={};
    for (const core of defs) levelPresentation[core.coreKey]=pstate?.hexaLevelCell?.(levelView.cellsByCoreKey[core.coreKey])||null;
    const persistentLevelEditor=persistentHexaLevelEditorHtml(jobInfo,defs,levelView);
    // R5 consumer-specific gate: formal Route depends on the FULL_BURST
    // historical HEXA context and Current HEXA, but baseline is optional/degraded
    // unless a paired consumer (for example precise D) actually needs it.
    const battleHexaStatus=battleHexaContextStatus();
    let battleHexaGate=null;
    if(battleParsedRows.length){
      if(!battleHexaStatus.battleCaptured || !battleHexaStatus.battleComplete){
        battleHexaGate={title:'需要確認這場戰鬥當時的六轉等級',body:'戰鬥截圖本身沒有六轉等級。請到「戰鬥分析」確認「當時與目前相同」，或設定這組戰鬥當時的六轉等級；系統不會自行用目前等級改寫歷史資料。'};
      } else if(battleHexaStatus.differs){
        battleHexaGate={title:'你目前的六轉已和這組戰鬥紀錄不同',body:'歷史戰鬥資料會保留原本確認的六轉等級。這版正式 Route 不會把目前等級套回舊戰鬥；請以目前六轉重新取得完整爆發戰鬥資料後再計算。'};
      }
    }
    if(battleHexaGate){
      els.hexaEfficiencyBody.dataset.currentLevelDerivedState='PENDING_BATTLE_HEXA_CONTEXT';
      els.hexaEfficiencyBody.innerHTML=`<div class="hexa-presentation-alert warn"><b>${escapeHtml(battleHexaGate.title)}</b><span>${escapeHtml(battleHexaGate.body)}</span></div>${persistentLevelEditor}`;
      bindPersistentHexaLevelEditor(jobInfo,defs);
      return;
    }
    const plannerContextReady=formalDefense!==null&&levelVector.ready;
    const formalRows=formalBattleRowsForHexa(jobInfo.internal);
    const hexaSimulation=updateHexaSimulationContextUi();
    if (hexaSimulation.status==='SIMULATION_VALUE_REQUIRED' || hexaSimulation.status==='SIMULATION_VALUE_INVALID') {
      els.hexaEfficiencyBody.innerHTML='<div class="hexa-empty warn"><strong>HEXA 最大傷害模擬尚未完成。</strong><span>請輸入有效的模擬最大傷害，或關閉「使用自訂最大傷害」回到目前角色數值。</span></div>';
      return;
    }
    const calculationContext={...comparisonContext(),values:hexaSimulation.values,simulation:hexaSimulation};
    const result=battleTraceSync('HEXA effect calculation',()=>eng.evaluateJobStateAware?eng.evaluateJobStateAware({job:jobInfo.internal,levelView,battleRows:formalRows,panelStats:calculationContext.values}):eng.evaluateJob({job:jobInfo.internal,levels,battleRows:formalRows,panelStats:calculationContext.values}));
    const identitySource=result.cores.find(core=>String(core.identityReadiness||'READY')!=='READY')||result.cores[0]||null;
    const identityPresentation=pstate?.identity(identitySource)||null;
    const hexaContextNote=plannerContextReady?'':`<div class="hexa-presentation-alert"><b>BOSS無視防禦率：未知。</b> HEXA Effect 仍顯示目前可獨立取得的核心／身份／等級狀態；Planner、IED、有效最大傷害與卡頂後正式排序維持待上下文，不以 0% 防禦代替。</div>`;
    const allFamilyNames=[...new Set(defs.flatMap(c=>c.battleCanonicalNames))];
    const linkedShare=allFamilyNames.reduce((sum,name)=>{ const key=eng.normalizeName(name); return sum+formalRows.filter(r=>r.job===jobInfo.internal&&eng.normalizeName(r.battleCanonicalName)===key&&Number.isFinite(Number(r.damageShare))).reduce((s,r)=>s+Number(r.damageShare),0); },0);

    const prepared=result.cores.map(core=>{
      const familyStates=(core.families||[]).map(f=>({family:f,adjusted:hexaCapAdjustedFamily(f,core)}));
      const exactParts=familyStates.filter(x=>x.adjusted.mode==='EXACT_ZERO');
      const upperParts=familyStates.filter(x=>['UPPER_BOUND','RAW_UPPER_BOUND'].includes(x.adjusted.mode));
      const exactGain=exactParts.reduce((s,x)=>s+Number(x.adjusted.gain||0),0);
      const upperGain=upperParts.reduce((s,x)=>s+Number(x.adjusted.gain||0),0);
      const hasUnknown=familyStates.some(x=>['UPPER_BOUND','RAW_UPPER_BOUND','CAP_MILESTONE','BLOCKED'].includes(x.adjusted.mode));
      const hasPanelPassive=Boolean(core.panelEffect?.ready&&core.panelEffect?.rule?.scope==='PANEL_PASSIVE');
      const displayMode=hasPanelPassive?'PANEL_PASSIVE':(!familyStates.length?'NO_BATTLE_LINK':(hasUnknown?(upperParts.length?'BOUND':'BLOCKED'):'EXACT'));
      const nextCost=eng.upgradeCost?eng.upgradeCost(core.hexaType,core.currentLevel):{ready:false};
      const remainCost=eng.remainingCost?eng.remainingCost(core.hexaType,core.currentLevel):{ready:false};
      const costGain=displayMode==='EXACT'?exactGain:(displayMode==='BOUND'?(exactGain+upperGain):NaN);
      const saviorEstimate=core.specialModel?.modelKind==='TIME_BUFF_ESTIMATE'?hexaSaviorTimeEstimate(core,formalRows):null;
      const finalDisplayMode=saviorEstimate?.ready?'TIME_ESTIMATE':displayMode;
      const finalCostGain=finalDisplayMode==='TIME_ESTIMATE'?Number(saviorEstimate.highGainPct):costGain;
      const efficiency=eng.costEfficiency?eng.costEfficiency(finalCostGain,nextCost):{ready:false};
      return {...core,familyStates,exactGain,upperGain,displayMode:finalDisplayMode,baseDisplayMode:displayMode,capExact:finalDisplayMode==='EXACT',nextCost,remainCost,efficiency,saviorEstimate};
    });
    const routePlanner=window.GMSMHexaRoutePlanner || null;
    const r5RoutePairHexa=r5PairHexaStatus();
    const r5RoutePairCompatibility=r5PairFormalCompatibility();
    // R5: baseline is an optional enhancement for Route.  If the pair is not
    // formally compatible, omit baseline from Route rather than blocking the
    // full-burst contribution universe.
    const dualBaseline=(r5RoutePairHexa?.ready && r5RoutePairCompatibility?.ready)?activeNoBurstBaseline(jobInfo.internal):null;
    const timeEligibility=manualBattleTimeEligibility();
    const routeOpts={
      job:jobInfo.internal,attackType:jobInfo.attackType,targetType:formalTargetTypeFromScenario(),levels,battleRows:formalRows,baselineBattleRows:dualBaseline?.rows||[],panelStats:calculationContext.values,
      targetDefensePct:formalDefense,battleTimeSec:timeEligibility.ready?timeEligibility.value:null,
      battleAnchorPanelStats:dualBaseline?.panelStats||battleSessionInfo?.panelStatsAtRecognition||currentValues(),
      battleAnchorTargetDefensePct:(dualBaseline?.targetDefensePct ?? battleSessionInfo?.targetDefensePctAtRecognition ?? targetDefensePctValue()),
      owner:(()=>{
        const pairStatus=r5PairHexaStatus();
        const fullBurstRef=r5LiveBattleSessionRef(battleSessionInfo);
        const currentSnapshot=loadHexaLevels();
        const ownerApi=window.GMSMR5ConsumerOwnershipV1;
        const token=ownerApi?.routeOwner?.({
          characterSlotId:r5ActiveSlotId(),
          jobInternal:jobInfo.internal,currentRevision:r5CurrentStateRevision,
          currentSignature:battleHexaLevelSignature(jobInfo.internal,currentSnapshot),currentStateSignature:r5CurrentPanelSignature(),fullBurstRef,
          pairRef:(r5RoutePairHexa?.ready&&r5RoutePairCompatibility?.ready&&pairStatus?.pair)?r5PairRef(pairStatus.pair):null,
          annotationSignature:JSON.stringify([r5AnnotationSignature(fullBurstRef),(r5RoutePairHexa?.ready&&r5RoutePairCompatibility?.ready&&pairStatus?.pair)?r5AnnotationSignature(pairStatus.pair.baselineSessionRef):'']),
          effectSchema:String(window.GMSMSiaSkillEffectsV01?.schemaVersion||''),datasetRevision:r5DatasetModelRevision(),modelRevision:R5_ROUTE_MODEL_REVISION,
          targetSignature:JSON.stringify([formalTargetTypeFromScenario(),formalDefense,els.targetDefense?.dataset?.bossId||'',els.targetDefense?.dataset?.bossName||'',String(jobInfo.attackType||'')])
        });
        return token||{version:'R5_ROUTE_OWNER_V1',characterSlot:window.GMSMPlayerStorageV01?.getActiveSlot?.()||null,job:jobInfo.internal,fullBurstRef,pairRef:pairStatus?.pair?{pairId:pairStatus.pair.pairId,pairRevision:pairStatus.pair.pairRevision}:null,currentHexaRevision:currentSnapshot?.snapshotRevision??null,currentHexaSignature:battleHexaLevelSignature(jobInfo.internal,currentSnapshot)};
      })()
    };
    // C4 readiness is evaluated without route search. makeState is a lightweight
    // deterministic preflight and is safe to run while the workspace renders.
    const contributionState=plannerContextReady&&timeEligibility.ready&&routePlanner?.makeState?battleTraceSync('full-burst contribution universe',()=>routePlanner.makeState(routeOpts)):null;
    const values=calculationContext.values||{};
    const panelIed=(values.iedPct!==null&&values.iedPct!==''&&typeof values.iedPct!=='undefined'&&Number.isFinite(Number(values.iedPct)))?Number(values.iedPct):null;
    const formalMaxDamage=(values.maxDamage!==null&&values.maxDamage!==''&&typeof values.maxDamage!=='undefined'&&Number.isFinite(Number(values.maxDamage)))?Number(values.maxDamage):null;
    const defenseIedReady=formalDefense!==null&&formalMaxDamage!==null&&formalMaxDamage>0&&(Number(formalDefense)===0||panelIed!==null);
    const attackContext=routePlanner?.selectFormalAttackPct?routePlanner.selectFormalAttackPct(values,jobInfo.attackType):{ready:Boolean(jobInfo.attackType)};
    const formalTargetType=formalTargetTypeFromScenario();
    const targetContext=routePlanner?.selectFormalTargetContext?routePlanner.selectFormalTargetContext(values,formalTargetType):{ready:Boolean(formalTargetType)};
    const formulaStatsReady=values.finalDamagePct!==null&&values.finalDamagePct!==''&&typeof values.finalDamagePct!=='undefined'&&Number.isFinite(Number(values.finalDamagePct))&&Boolean(targetContext?.ready);
    const resourceCostsReady=Boolean(routePlanner&&window.GMSMHexaCostDataV01&&defs.every(core=>Number(levels[core.coreKey])>=30||eng.upgradeCost?.(core.hexaType,Number(levels[core.coreKey]))?.ready));
    const baselineEvidenceReady=Boolean(dualBaseline?.rows?.length);
    // RC1 / Codex C9 closure: Route contribution weights must come from a
    // Battle session explicitly classified as FULL_BURST.  Manual BASELINE or
    // UNASSIGNED sessions remain useful evidence, but must never silently
    // become the full-burst ROI universe.
    const battleRole=String(battleSessionInfo?.hexaRole||'UNASSIGNED').toUpperCase();
    const battleRoleReady=battleRole==='FULL_BURST';
    const routeReadiness=c4RouteReadinessSummary([
      {key:'levels',label:'目前 HEXA 等級',state:levelVector.ready?'READY':'PENDING',blocking:true,detail:levelVector.ready?'所有核心皆為已知合法等級':'仍有 UNKNOWN / INVALID 等級'},
      {key:'defense',label:'角色上限／無視／BOSS 防禦',state:defenseIedReady?'READY':'PENDING',blocking:true,detail:defenseIedReady?`MaxDamage、${Number(formalDefense).toFixed(0)}% DEF 與必要 IED 已具備`:'DEF>0 時需要正式 MaxDamage 與 panel IED；未知不以 0 代替'},
      {key:'attack',label:'正式攻擊類型／攻擊%',state:attackContext?.ready?'READY':'PENDING',blocking:true,detail:attackContext?.ready?`${String(jobInfo.attackType||'').toUpperCase()} · ${attackContext.statKey||'attack'} 已具備`:String(attackContext?.blocker||'缺少正式攻擊類型／對應攻擊%')},
      {key:'formulaStats',label:'正式 Final／目標增傷能力',state:formulaStatsReady?'READY':'PENDING',blocking:true,detail:formulaStatsReady?`${formalTargetType==='BOSS'?'BOSS攻擊力% 與 ':''}Final Damage% 已具備`:`${!Number.isFinite(Number(values.finalDamagePct))?'缺少 Final Damage%；':''}${targetContext?.ready?'':String(targetContext?.blocker||'缺少目標增傷能力')}`},
      {key:'battleRole',label:'完整爆發資料用途',state:battleRoleReady?'READY':'PENDING',blocking:true,detail:battleRoleReady?'目前 Battle 明確標記為完整爆發，可作 Route contribution universe':`目前 Battle 用途為 ${battleRole||'UNASSIGNED'}；請提供或標記「完整爆發」資料後再計算 Route`},
      {key:'battleSnapshot',label:'Battle HEXA 快照',state:'READY',blocking:true,detail:'目前 Battle 已有完整且與 current 明確分離的 HEXA snapshot'},
      {key:'baseline',label:'無增傷基準 Evidence',state:baselineEvidenceReady?'READY':'DEGRADED',blocking:false,detail:baselineEvidenceReady?'兩場 Evidence 可用；卡頂資訊較完整':'未提供也可用完整爆發 ROI 母體；部分卡頂證據較少'},
      {key:'resources',label:'核心成本／路線資源資料',state:resourceCostsReady?'READY':'PENDING',blocking:true,detail:resourceCostsReady?'成本與 Route Planner 資料完整':'缺少核心成本或 Route Planner 資料'},
      {key:'time',label:'Battle 時間',state:timeEligibility.ready?'READY':'PENDING',blocking:true,detail:timeEligibility.ready?`${timeEligibility.manual?'手動':'辨識'}戰鬥時間可用`:'等待有效戰鬥時間'},
      {key:'preflight',label:'Planner 前置狀態',state:contributionState?.ready===false?'PENDING':'READY',blocking:true,detail:contributionState?.ready===false?String(contributionState.blocker||'PENDING_CONTEXT'):'完整爆發 contribution universe 可建立'}
    ]);
    const snapshotKey=c4RouteSnapshotKey(routeOpts,hexaRouteResourceMode);
    hexaRoutePreparedRequest={snapshotKey,payload:{routeOpts:c4Clone(routeOpts),mode:hexaRouteResourceMode},readiness:routeReadiness};
    if(hexaRouteRunState.status==='RUNNING'&&hexaRouteRunState.snapshotKey&&hexaRouteRunState.snapshotKey!==snapshotKey){
      terminateHexaRouteWorker();
      hexaRouteRunState={...hexaRouteRunState,status:hexaRouteRunState.result?'STALE':'IDLE',requestId:++hexaRouteRequestSerial,error:null,completedAt:performance.now()};
    }
    const routeBundle=(hexaRouteRunState.result&&hexaRouteRunState.snapshotKey===snapshotKey)?hexaRouteRunState.result:null;
    const contributionUniverse=routeBundle?.contributionUniverse||contributionState?.contributionUniverse||null;
    const routeAnalysis=routeBundle?.routeAnalysis||null;
    const opportunityAnalysis=routeBundle?.opportunityAnalysis||null;
    // C4 keeps the exact verified monotonic + dominance/budget implementation.
    // The only change is ownership: it runs in the Worker after an explicit request.
    const fullProgression=routeBundle?.fullProgression||null;
    const routeSensitivityAudit=routeBundle?.routeSensitivityAudit||null;
    const routeBudgetAudit=routeBundle?.routeBudgetAudit||null;
    const opportunityByCoreTarget=new Map((opportunityAnalysis?.candidates||[]).map(a=>[`${a.coreKey}::${Number(a.fromLevel)}::${Number(a.targetLevel)}`,a]));
    const routeImmediateByCore=new Map((routeAnalysis?.immediate||[]).map(a=>[a.coreKey,a]));
    for(const core of prepared) core.routeAction=routeImmediateByCore.get(core.coreKey)||null;

    const exactShare=prepared.reduce((s,c)=>s+c.familyStates.filter(x=>x.adjusted.mode==='EXACT_ZERO').reduce((z,x)=>z+Number(x.family.damageShare||0),0),0);
    const partialShare=prepared.reduce((s,c)=>s+c.familyStates.filter(x=>x.adjusted.mode==='UPPER_BOUND').reduce((z,x)=>z+Number(x.family.damageShare||0),0),0);
    const blockedShare=Math.max(0,linkedShare-exactShare-partialShare);
    const progressionText=(core)=>{
      const lv=Number(core.currentLevel);
      if(!Number.isInteger(lv)||lv<1||lv>30) return '目前等級尚未確認';
      if(lv>=30) return '已達 Lv30';
      const rows=[];
      const seen=new Set();
      for(const c of (core.components||[])){
        const vals=Array.isArray(c.values)?c.values:[];
        const a=Number(vals[lv-1]),b=Number(vals[lv]);
        if(!Number.isFinite(a)||!Number.isFinite(b)) continue;
        const kind=String(c.componentKind||'');
        let txt='';
        if(kind==='FinalDamage') txt=core.effectRule?.scope==='PANEL_PASSIVE'?`[被動] 面板 Final ${a}% → ${b}%（差 +${(b-a).toFixed(1)} 個百分點）`:`Final ${a}% → ${b}%`;
        else if(kind==='BuffDuration') txt=`HEXA 追加 Buff 時間 +${a}s → +${b}s`;
        else continue;
        if(!seen.has(txt)){seen.add(txt);rows.push(txt);}
      }
      return rows.join(' · ');
    };

    const formatCost=(c)=>c?.ready?`大氣息 ${Number(c.big).toLocaleString('zh-TW')} · 碎片 ${Number(c.small).toLocaleString('zh-TW')}`:'—';
    const formatPctRange=(lo,hi,digits=6)=>{
      const a=Number(lo),b=Number(hi);
      if(!(Number.isFinite(a)&&Number.isFinite(b))) return '—';
      if(Math.abs(b-a)<1e-10) return `+${b.toFixed(digits)}%`;
      return `+${a.toFixed(digits)}%～${b.toFixed(digits)}%`;
    };
    const formatEfficiency=(core)=>{
      if(!core?.nextCost?.ready) return '';
      const a=core.routeAction,lo=Number(a?.lowGainPct),hi=Number(a?.highGainPct),big=Number(core.nextCost.big),small=Number(core.nextCost.small);
      if(!(Number.isFinite(lo)&&Number.isFinite(hi))){
        if(core.displayMode==='EXACT' && Number.isFinite(Number(core.exactGain)) && Math.abs(Number(core.exactGain))<=1e-12) return '<span class="hexa-cost-eff muted">本場下一級效益 +0%；不列入正收益排行</span>';
        return '<span class="hexa-cost-eff muted">目前資料不足，暫不列入正式成本排行</span>';
      }
      const parts=[];
      if(big>0) parts.push(`${formatPctRange(lo/big,hi/big)} / 大氣息`);
      if(small>0) parts.push(`${formatPctRange(lo/small*100,hi/small*100)} / 100 碎片`);
      return `<span class="hexa-cost-eff ${Math.abs(hi-lo)>1e-10?'estimate':''}">${parts.join(' · ')}</span>`;
    };

    const recommendationState=(core)=>{
      if(Number(core.currentLevel)>=30) return {key:'max',label:'已滿等',sub:'無下一級'};
      const a=core.routeAction,lo=Number(a?.lowGainPct),hi=Number(a?.highGainPct),conf=String(a?.confidence||'');
      if(conf.startsWith('CONTEXT_MISMATCH')) return {key:'data',label:'需重測',sub:'目前面板與戰鬥分析不同'};
      if(Number.isFinite(lo)&&Number.isFinite(hi)){
        if(hi<=1e-12) return {key:'pause',label:'本場暫緩',sub:'下一段目前為 0%'};
        if(Math.abs(hi-lo)<1e-10 && conf==='EXACT') return {key:'comparable',label:'可直接比較',sub:'公式直接計算'};
        if(conf.includes('TIME')) return {key:'estimate',label:'模型估算',sub:'平均時間分布｜不參與正式 Evidence 排名'};
        return {key:'bound',label:'區間可比較',sub:'Min / 平均 / Max 上下界'};
      }
      if(core.displayMode==='EXACT' && Number.isFinite(Number(core.exactGain)) && Math.abs(Number(core.exactGain))<=1e-12) return {key:'pause',label:'本場暫緩',sub:'下一級已確認為 +0%'};
      if(core.displayMode==='NO_BATTLE_LINK') return {key:'data',label:'資料不足',sub:'尚無安全換算'};
      return {key:'data',label:'資料不足',sub:'目前不可安全排名'};
    };

    const milestoneForecastHtml=(core)=>{
      const forecasts=Array.isArray(core.milestoneForecast)?core.milestoneForecast:[];
      if(!forecasts.length) return '';
      const rows=forecasts.map(f=>{
        const parts=[];
        if(f.cost?.ready) parts.push(`從目前升至 Lv${f.targetLevel} 成本 ${formatCost(f.cost)}`);
        if(f.panelEffect?.ready){ const p=f.panelEffect; const panelTxt=p.panelValueReady?`角色${p.rule?.panelStatLabel||'能力'} ${Number(p.panelCurrentValue).toFixed(2)}% → ${Number(p.panelTargetValue).toFixed(2)}%`:`[被動] ${Number(p.currentEffectValue).toFixed(1)}% → ${Number(p.targetEffectValue).toFixed(1)}%`; parts.push(panelTxt); }
        const buffTr=(f.transitions||[]).find(x=>x.ready&&x.componentKind==='BuffDuration');
        if(buffTr) parts.push(`HEXA 追加 Buff 時間 +${Number(buffTr.currentValue).toFixed(1)}s → +${Number(buffTr.targetValue).toFixed(1)}s`);
        const fd=(f.transitions||[]).filter(x=>x.ready&&x.componentKind==='FinalDamage');
        if(fd.length && !f.panelEffect?.ready){ const uniq=[...new Set(fd.map(x=>`${Number(x.currentValue).toFixed(1)}%→${Number(x.targetValue).toFixed(1)}%`))]; parts.push(`Final ${uniq.join(' / ')}`); }
        const exec=(f.transitions||[]).filter(x=>x.ready&&x.componentKind==='ExecutionBranch');
        if(exec.length){ const desc=exec.slice(0,2).map(x=>`${x.branch||'分支'} ${Number(x.skillDamageCurrent).toFixed(0)}%→${Number(x.skillDamageTarget).toFixed(0)}%`).join('；'); parts.push(desc); }
        if(f.originEffects){ const a=f.originEffects.before,b=f.originEffects.after; parts.push(`Origin：IED +${a.iedPct}% → +${b.iedPct}%・BOSS +${a.bossAttackPct}% → +${b.bossAttackPct}%`); const cap=hexaOriginFutureCap(f.originEffects); if(cap?.effectiveCap) parts.push(`依目前面板有效上限約 ${formatBattleDamage(cap.effectiveCap)}`); }
        const formal=opportunityByCoreTarget.get(`${core.coreKey}::${Number(core.currentLevel)}::${Number(f.targetLevel)}`)||null;
        const gainHtml=formal&&Number.isFinite(Number(formal.lowGainPct))&&Number.isFinite(Number(formal.highGainPct))
          ? `<strong class="hexa-lookahead-gain">${formal.evidenceClass==='MODEL_ESTIMATE'?'平均模型估算總傷':'里程碑總傷'} ${escapeHtml(formatPctRange(formal.lowGainPct,formal.highGainPct,6))}</strong>`:'';
        return `<div class="hexa-lookahead-row"><b>目前 → Lv${f.targetLevel}</b><span>${parts.map(escapeHtml).join(' · ')}${gainHtml}</span></div>`;
      }).join('');
      return rows?`<div class="hexa-lookahead"><div class="hexa-lookahead-title"><b>目前可比較的里程碑區段</b><span>核心卡片只顯示資料中仍未取得的重要 Lv10 / 20 / 30 跳點；強化核心的跳升直接來自目前客戶端等級數值表</span></div>${rows}</div>`:'';
    };

    const routeGainText=(a)=>formatPctRange(a?.lowGainPct,a?.highGainPct,4);
    const routeReportForecastMeta=(a)=>{
      const lo=Number(a?.lowGainPct),hi=Number(a?.highGainPct),c=String(a?.confidence||''),kind=String(a?.kind||'');
      if(!(Number.isFinite(lo)&&Number.isFinite(hi))) return null;
      if(c==='EXACT') return {label:'120 秒公式預測',value:hi,note:'已驗證公式可直接得到單一值'};
      // The sealed Lv15→16 blind test used the supported upper edge as the
      // pre-upgrade ROI forecast when partial clipping prevented a unique Avg.
      // This is a report-aligned forecast marker, not a replacement for the
      // conservative evidence interval used by the formal opportunity verdict.
      if(c==='BOUND_CAP' && kind==='DIRECT_SKILL') return {label:'120 秒事前預測上緣（實機報告方法）',value:hi,note:'部分碰頂時，最終實測報告以可支持上緣作升級前效益對照'};
      return null;
    };
    const routeConfidenceLabel=(a)=>{
      const c=String(a?.confidence||''),lo=Number(a?.lowGainPct),hi=Number(a?.highGainPct);
      const converged=Number.isFinite(lo)&&Number.isFinite(hi)&&Math.abs(hi-lo)<1e-10;
      if(c==='EXACT') return '公式直接計算';
      if(converged && c==='BOUND_BRANCH') return '分支結果一致';
      if(converged && c==='BOUND_CAP') return '截頂結果收斂';
      if(c==='BOUND_CAP') return '部分截頂上下界';
      if(c==='BOUND_BRANCH') return '技能分支上下界';
      if(c.includes('TIME')) return converged?'平均時間模型單值':'平均輸出模型估算';
      if(c.startsWith('CONTEXT_MISMATCH')) return '面板已改變，需重測';
      return converged?'資料支持單值':'資料支持區間';
    };
    const routeBoundReason=(a)=>{
      const c=String(a?.confidence||'');
      const lo=Number(a?.lowGainPct),hi=Number(a?.highGainPct);
      if(c.startsWith('CONTEXT_MISMATCH')) return '目前面板與建立 Battle 時不同，因此上下界只能作假設試算。';
      if(c.includes('TIME')) return '這不是 Evidence-only 的嚴格上下界。Battle 摘要沒有逐秒時間軸，無法知道 Buff 多出的 0.x 秒實際遇到哪些技能；目前數值是假設 120 秒輸出／觸發在長期平均上可均攤的模型估算，只供規劃參考。';
      if(Number.isFinite(lo)&&Number.isFinite(hi)&&Math.abs(hi-lo)<1e-10) return '上下界相同：目前資料沒有造成不可辨識的截頂／分支差異，因此可直接由公式得到單一結果。';
      if(c==='BOUND_CAP') return '上下界不同：技能已有部分傷害碰到最大傷害上限；Battle 只保存 Min／平均／Max，沒有每一擊完整分布。下界是只靠摘要資料可保證的保守值，上界是同一資料可支持的最高值；這不是公式誤差區間。施亞 Lv15→16 的事前盲測也曾出現寬區間，而實測結果落在／非常接近預測上緣。';
      if(c==='BOUND_BRANCH') return '上下界不同：來源資料存在多個可成立的技能分支／執行路徑，且分支成長不同；正式結果保留各分支可支持結果的最低到最高範圍，不自行取一條當真值。';
      return '上下界代表目前資料與公式能支持的最低／最高總傷增幅；不另外把幾何中點當成預測值或正式判定依據。';
    };
    const routePlannerHtml=()=>{
      const oa=opportunityAnalysis;
      const routePresentation=pstate?.planner(routeAnalysis,fullProgression,plannerContextReady)||null;
      if(!oa){
        const currentRunning=hexaRouteRunState.status==='RUNNING'&&hexaRouteRunState.snapshotKey===snapshotKey;
        const currentError=hexaRouteRunState.status==='ERROR'&&hexaRouteRunState.snapshotKey===snapshotKey;
        const stale=Boolean(hexaRouteRunState.result&&hexaRouteRunState.snapshotKey!==snapshotKey);
        const blockers=(routeReadiness.blocking||[]).map(x=>x.label).join('、');
        const statusText=currentRunning?'背景計算中：路線搜尋已移到 Worker，頁面可繼續操作。':currentError?`路線計算失敗：${String(hexaRouteRunState.error?.message||'未知錯誤')}`:!routeReadiness.ready?`尚未就緒：${blockers||'待補上下文'}`:stale?'目前資料已變更；前一次路線屬舊 snapshot，請重新計算。':'資料已就緒。按下按鈕後才會建立 immutable snapshot 並執行 Route。';
        const modeSwitch=`<div class="hexa-route-mode-switch"><button type="button" class="hexa-route-mode-btn ${hexaRouteResourceMode==='big'?'active':''}" data-hexa-route-mode="big">大氣息優先路線</button><button type="button" class="hexa-route-mode-btn ${hexaRouteResourceMode==='small'?'active':''}" data-hexa-route-mode="small">碎片優先路線</button></div>`;
        return `${c4RouteReadinessHtml(routeReadiness)}<section class="hexa-route-planner c4-explicit-route"><div class="hexa-route-heading"><span><b>HEXA 效益配點</b><small>C4：一般刷新只更新輕量 Effect / readiness；重型 Route 只有明確要求才執行。</small></span>${modeSwitch}</div><div class="hexa-route-alert ${currentError?'warn':routeReadiness.ready?'':'pending'}">${escapeHtml(statusText)}</div><div class="hexa-c4-route-actions"><button type="button" class="primary" data-c4-route-run ${(!routeReadiness.ready||currentRunning)?'disabled':''}>${currentRunning?'六轉路線計算中…':stale?'重新計算六轉路線':'計算六轉路線'}</button><small>${routeReadiness.ready?'會在背景 Worker 執行原本的 Monotonic Route + Dominance Backtrack；不刪減 correctness audit。':'先補齊上方待補項目。'}</small></div></section>`;
      }
      const candidates=oa.candidates||[];
      const evidence=routeAnalysis?.dualBattleReady?'兩場戰鬥分析已配對；目前卡頂分類可直接使用。':'尚未配對兩場戰鬥分析；目前結果只能視為單場資料試算。';
      const contextMismatch=Boolean(routeAnalysis?.contextMismatch);
      const warn=contextMismatch?'<div class="hexa-route-alert"><b>目前面板與戰鬥分析建立時不同。</b> 下列數值只作假設試算；正式判定請用目前面板重新取得兩場戰鬥分析。</div>':'<div class="hexa-route-alert"><b>Verified HEXA：</b>正式判定只使用客戶端核心數值、已確認升級成本、目前面板、兩場戰鬥分析與已驗證公式。救世主 Buff 延長的平均時間模型另列參考，不進入正式候選／替代方案勝負；不設定資源交換比，也不加入自訂效益權重或遊戲參數。</div>';
      const typeLabel=(x)=>x.candidateType==='MILESTONE'?`里程碑投資 · ${Number(x.levels)||1} 級`:'下一級';
      const milestoneSourceNote=(x)=>{
        if(x.candidateType!=='MILESTONE') return '';
        if(x.hexaType==='HEXA_ORIGIN') return 'Origin Lv10 / 20 / 30 已確認效果納入';
        if(x.hexaType==='HEXA_ENHANCEMENT') return '強化核心客戶端 Lv10 / 20 / 30 數值跳升已納入';
        return '客戶端等級表已確認能力跳點納入';
      };
      const altAllocText=(x)=>{
        const alt=x.bestOther||{};
        const alloc=(alt.allocations||[]).filter(a=>Number(a.targetLevel)>Number(a.fromLevel)).slice(0,4).map(a=>`${a.label} Lv${a.fromLevel}→${a.targetLevel}`);
        return alloc.length?`${alloc.join('、')}${(alt.allocations||[]).length>4?'…':''}`:'無其他可用升級';
      };
      const comparisonMeta=(x)=>{
        if(x.comparisonStatus==='MODEL_ONLY') return {cls:'model-only',title:'平均模型估算｜不參與正式優劣判定',detail:'Buff 延長的 0.x 秒實際技能內容不固定；僅作長期平均規劃參考'};
        if(x.comparisonStatus==='CANDIDATE_ADVANTAGE') return {cls:'efficient',title:'已評估替代方案中具優勢',detail:`候選下界仍高於已評估替代方案上界至少 +${Math.max(0,Number(x.differenceLowPct)||0).toFixed(4)}%`};
        if(x.comparisonStatus==='ALTERNATIVE_ADVANTAGE') return {cls:'dominated',title:'同資源有較強已評估配法',detail:`已評估替代方案下界仍高於候選上界至少 +${Math.max(0,-Number(x.differenceHighPct)||0).toFixed(4)}%`};
        const lo=Number(x.differenceLowPct),hi=Number(x.differenceHighPct);
        return {cls:'overlap',title:'區間重疊｜無法確定優劣',detail:Number.isFinite(lo)&&Number.isFinite(hi)?`候選－替代方案可支持差值 ${lo>=0?'+':''}${lo.toFixed(4)}% ～ ${hi>=0?'+':''}${hi.toFixed(4)}%`:'目前資料不足以分離兩者區間'};
      };
      const renderCandidate=(x)=>{
        const meta=comparisonMeta(x),sourceNote=milestoneSourceNote(x);
        const altLow=Number(x.alternativeLowGainPct),altHigh=Number(x.alternativeHighGainPct);
        const lo=Number(x.lowGainPct),hi=Number(x.highGainPct),hasRange=Number.isFinite(lo)&&Number.isFinite(hi)&&Math.abs(hi-lo)>=1e-10;
        const forecast=routeReportForecastMeta(x);
        const forecastText=forecast?`<small class="hexa-report-forecast"><b>${escapeHtml(forecast.label)}：</b>+${Number(forecast.value).toFixed(4)}% · ${escapeHtml(forecast.note)}</small>`:'';
        const isModel=x.comparisonStatus==='MODEL_ONLY'||x.evidenceClass==='MODEL_ESTIMATE';
        const intervalLabel=isModel?'平均模型估算範圍':hasRange?'保守證據區間':'證據結果';
        const historicalBlind=''; // v0.16.18: regression evidence remains formula validation only and never changes ranking.

        const alternativeHtml=isModel
          ? '<small><b>正式 Evidence 比較：</b>不參與。此模型值不會成為其他核心的替代方案，也不會讓自身得到正式優勢／劣勢結論。</small>'
          : `<small>同樣或更少資源的已評估替代方案總傷增幅：${escapeHtml(formatPctRange(altLow,altHigh,4))}</small><small>代表替代配置：${escapeHtml(altAllocText(x))}</small>`;
        return `<div class="hexa-route-step opportunity ${meta.cls}"><div class="hexa-opportunity-main"><div class="hexa-opportunity-title"><b>${escapeHtml(x.label)} Lv${x.fromLevel} → Lv${x.targetLevel}</b><span class="hexa-opportunity-type ${x.candidateType==='MILESTONE'?'milestone':'next'}">${escapeHtml(typeLabel(x))}</span></div>${forecastText}<small><b>${intervalLabel}：</b>${escapeHtml(routeGainText(x))} · ${escapeHtml(routeConfidenceLabel(x))}${sourceNote?` · ${escapeHtml(sourceNote)}`:''}</small>${historicalBlind}<small class="hexa-bound-reason">${isModel?'模型限制':'上下界來源'}：${escapeHtml(routeBoundReason(x))}</small><small>已確認成本：大氣息 ${Number(x.cost.big).toLocaleString('zh-TW')} · 碎片 ${Number(x.cost.small).toLocaleString('zh-TW')}</small>${alternativeHtml}</div><div class="hexa-opportunity-score"><b>${escapeHtml(meta.title)}</b><span class="${meta.cls==='dominated'?'loss':meta.cls==='efficient'?'win':'neutral'}">${escapeHtml(meta.detail)}</span></div></div>`;
      };
      const groups=oa.groups||{};
      const groupHtml=(title,sub,items,cls)=>items?.length?`<div class="hexa-opportunity-group ${cls}"><div class="hexa-opportunity-group-head"><b>${escapeHtml(title)}</b><span>${escapeHtml(sub)}</span></div>${items.map(renderCandidate).join('')}</div>`:'';
      const grouped=groupHtml('已評估替代方案中具優勢','只有候選下界仍高於「正式 Evidence 替代方案」上界時，才下這個正式結論；模型估算不會混入替代方案。',groups.advantage||[],'supported')+
        groupHtml('區間重疊｜目前無法確定','候選與正式 Evidence 替代方案的公式／Battle 支持區間互相重疊，不用中央估計硬判輸贏。',groups.overlap||[],'overlap')+
        groupHtml('同資源已有較強已評估配法','只有正式 Evidence 替代方案下界仍高於候選上界時，才判定候選在目前資源級距較弱。',groups.alternative||[],'dominated')+
        groupHtml('平均模型估算｜不參與正式判定','救世主之環的 Buff 延長依 120 秒平均輸出／觸發結構估算；保留參考值與成本，但不會影響任何 Evidence-only 正式勝負。',groups.model||[],'model-only');
      const perf=oa.search||{};
      const perfText=`已評估前緣 ${Number(perf.frontierSize||0).toLocaleString('zh-TW')} · 初始狀態 ${Number(perf.explored||0).toLocaleString('zh-TW')} · 完整狀態重算 ${Number(perf.rebuilds||0).toLocaleString('zh-TW')}${perf.searchLimited?' · 搜尋空間已剪枝':''}`;
      const summary=`正式結論不使用人工相對分數、不以中央估計排序，也不把不同資源規模硬排成第 1～N 名。正式替代方案只允許由 Evidence-eligible 核心組成；救世主 Buff 延長的平均時間模型保留參考值，但不會進入正式候選／替代方案勝負。可唯一計算時顯示單一公式預測；單段增傷型部分截頂仍保留完整保守區間。`;
      const bounds=`下界與上界不是「預測誤差 ±X%」。部分碰頂時，Battle 只保留 Min／平均／Max，逐 Hit 分布已消失，因此同一組摘要資料可以對應多種被截頂比例：下界是完全不假設分布仍能保證的最低增幅，上界是同一資料可支持的最高增幅。這件事在 Lv15→16 實機盲測前就已存在：08 三者全開的固定 Hit 事前預測本來就是 +0.1537%～+0.2827%，而升級後實測換算為 +0.2886%；最終報告拿預測上緣 +0.2827% 與實測比較，差 0.0059 個百分點。因此「區間很寬」與「公式上緣預測很準」可以同時成立。`;
      const validation=`公式 regression 參考（不參與排序）：單段增傷型精通 Lv15→16 已完成先封存、後升級盲測；13 筆可直接給單值的預測 MAE 約 0.099%、最大約 0.274%。這些歷史實測只用來驗證公式沒有回歸，不會替精通加分、鎖定第一順位或寫入核心效果。`;
      // v0.16.20：不再把「現在怎麼點」當主結果；完整路線才是主要產品輸出。
      const decisionSummaryHtml='';
      const progressionHtml=(()=>{
        const fp=fullProgression;
        if(!fp) return '';
        // v0.16.20 route guide deliberately uses the engine's own contiguous
        // display segments.  It does NOT split the current first level away
        // from the following same-core projected levels: the user-facing goal
        // is a checkpoint path such as A→Lv4, B→Lv1, C→Lv5, A→Lv8.
        const segs=Array.isArray(fp.displaySegments)?fp.displaySegments:[];
        const auditBySegment=new Map((routeSensitivityAudit?.segmentAudits||[]).map(x=>[Number(x.segmentIndex),x.audit]));
        const auditSummary=routeSensitivityAudit?.summary||{};
        const budgetBySegment=new Map((routeBudgetAudit?.segmentAudits||[]).map(x=>[Number(x.segmentIndex),x]));
        const budgetSummary=routeBudgetAudit?.summary||{};
        const modeLabel=hexaRouteResourceMode==='small'?'碎片':'大氣息';
        const modeUnit=hexaRouteResourceMode==='small'?'每 100 碎片':'每 1 大氣息';
        const routeSwitch=`<div class="hexa-route-mode-switch"><button type="button" class="hexa-route-mode-btn ${hexaRouteResourceMode==='big'?'active':''}" data-hexa-route-mode="big">大氣息優先路線</button><button type="button" class="hexa-route-mode-btn ${hexaRouteResourceMode==='small'?'active':''}" data-hexa-route-mode="small">碎片優先路線</button></div>`;
        const routeState=routePlanner?.makeState?battleTraceSync('full-burst contribution universe: route card state rebuild',()=>routePlanner.makeState(routeOpts)):null;
        const defs=Array.isArray(routeState?.defs)?routeState.defs:[];
        const initialLevels=fp.initialLevels||routeState?.levels||{};
        const finalLevels=fp.finalLevels||{};
        const startChips=defs.map(c=>`<span><b>${escapeHtml(c.label)}</b> Lv${Number(initialLevels[c.coreKey])}</span>`).join('');
        const allMax=defs.length>0&&defs.every(c=>Number(finalLevels[c.coreKey]||0)>=30);
        const completedCount=defs.filter(c=>Number(finalLevels[c.coreKey]||0)>=30).length;
        const totalCost=fp.totalCost||{};
        const routeStatus=allMax
          ? `已排到 ${completedCount}/${defs.length} 核心 Lv30`
          : `目前排到 ${completedCount}/${defs.length} 核心 Lv30；停止原因 ${fp.stopReason||'UNKNOWN'}`;
        const projectedGain=Number(fp.cumulativePlanGainPct);
        const projectedGainText=Number.isFinite(projectedGain)?`${projectedGain>=0?'+':''}${projectedGain.toFixed(4)}%`:'—';
        const routeRows=segs.map((g,i)=>{
          const lo=Number(g.lowGainPct),hi=Number(g.highGainPct),costBig=Number(g.cost?.big)||0,costSmall=Number(g.cost?.small)||0;
          const scoreLo=Number(g.resourceScoreLow),scoreHi=Number(g.resourceScoreHigh);
          const gainText=Number.isFinite(lo)&&Number.isFinite(hi)?formatPctRange(lo,hi,4):'—';
          const scoreText=Number.isFinite(scoreLo)&&Number.isFinite(scoreHi)?`${formatPctRange(scoreLo,scoreHi,5)} / ${modeUnit}`:'—';
          const target=Number(g.targetLevel),from=Number(g.fromLevel);
          const commitment=Boolean(g.isCommitment);
          const completion=Boolean(g.completionOnly)||!(Number(hi)>1e-12);
          const grade=String(g.confidence||'').includes('TIME')?'模型估算':'Evidence / 公式投影';
          const flags=[];
          if(commitment) flags.push(`里程碑承諾｜持續投入至 Lv${target}`);
          else flags.push(`Lv${from} → Lv${target}`);
          flags.push(grade);
          if(g.rangeOverlap) flags.push('排序區間有重疊');
          if(completion) flags.push('補滿／低即時效益');
          const audit=auditBySegment.get(Number(g.index));
          const auditHtml=(()=>{
            if(!audit?.chosen) return '';
            const c=audit.chosen,o=audit.strongestOther,block=audit.overlapBlocker,prev=audit.previousCoreCandidate;
            const cScore=formatPctRange(Number(c.resourceScoreLow),Number(c.resourceScoreHigh),5);
            const cKind=c.isCommitment?`Lv${c.fromLevel}→Lv${c.targetLevel} 里程碑`:`Lv${c.fromLevel}→Lv${c.targetLevel}`;
            const cls=audit.supportedClear?'clear':'sensitive';
            const title=audit.supportedClear?'切換驗證｜支持區間已分離':'切換驗證｜仍有其他候選區間重疊';
            const parts=[`本段開始時選中：${c.label} ${cKind} = ${cScore} / ${modeUnit}`];
            if(o){ const os=formatPctRange(Number(o.resourceScoreLow),Number(o.resourceScoreHigh),5); parts.push(`中央值第二名：${o.label} Lv${o.fromLevel}→Lv${o.targetLevel} = ${os} / ${modeUnit}`); }
            if(block && (!o || block.coreKey!==o.coreKey || Number(block.targetLevel)!==Number(o.targetLevel) || Boolean(block.isCommitment)!==Boolean(o.isCommitment))){ const bs=formatPctRange(Number(block.resourceScoreLow),Number(block.resourceScoreHigh),5); parts.push(`實際造成區間重疊：${block.label} Lv${block.fromLevel}→Lv${block.targetLevel} = ${bs} / ${modeUnit}`); }
            if(prev && (!o || prev.coreKey!==o.coreKey || Number(prev.targetLevel)!==Number(o.targetLevel)) && (!block || prev.coreKey!==block.coreKey || Number(prev.targetLevel)!==Number(block.targetLevel))){ const ps=formatPctRange(Number(prev.resourceScoreLow),Number(prev.resourceScoreHigh),5); parts.push(`上一核心若繼續：${prev.label} Lv${prev.fromLevel}→Lv${prev.targetLevel} = ${ps} / ${modeUnit}`); }
            if(c.evidenceClass==='MODEL_ESTIMATE') parts.push('此切換由平均時間模型估算節點領先，可信度低於正式 Evidence 節點');
            parts.push(audit.supportedClear?'選中方案下界仍高於所有其他候選上界，這個切換較穩定。':'重疊判定會檢查全部候選，不只中央值第二名；此處只代表目前中央代表值路線，不宣稱是唯一最佳切換等級。');
            return `<div class="hexa-guide-audit ${cls}"><b>${escapeHtml(title)}</b><span>${escapeHtml(parts.join('；'))}</span></div>`;
          })();
          const budgetSeg=budgetBySegment.get(Number(g.index));
          const budgetHtml=(()=>{
            if(!budgetSeg?.endAudit) return '';
            const end=budgetSeg.endAudit,worst=budgetSeg.worstAudit||end;
            const rawCount=Number(budgetSeg.rawCheckpointCount)||1,betterCount=Number(budgetSeg.betterFoundCount)||0;
            const fmtGain=v=>`${Number(v)>=0?'+':''}${Number(v||0).toFixed(4)}%`;
            const allocationText=(a)=>{
              const xs=(a?.allocations||[]).map(x=>`${x.label}→Lv${Number(x.targetLevel)}`).filter(Boolean);
              return xs.length?xs.join('、'):'維持目前起點';
            };
            if(betterCount===0){
              const b=end?.budget||{};
              return `<div class="hexa-guide-budget-audit pass"><b>${escapeHtml((b.resourceLabel||modeLabel)+'瓶頸預算稽核')}｜目前搜尋未找到更高投影配置</b><span>本顯示段涵蓋 ${rawCount} 個實際投資 checkpoint；底層每一步都用當時自己的 ${escapeHtml(b.resourceLabel||modeLabel)} 累積耗用作上限。此處顯示的是本段最後一個 checkpoint：${escapeHtml(b.resourceLabel||modeLabel)} ≤ ${Number(b.limit||0).toLocaleString('zh-TW')}；${escapeHtml(b.otherResourceLabel||(hexaRouteResourceMode==='small'?'大氣息':'碎片'))}不作此模式的預算淘汰門檻。段末路線累積：大氣息 ${Number(b.big||0).toLocaleString('zh-TW')} · 碎片 ${Number(b.small||0).toLocaleString('zh-TW')}。這是目前搜尋結果，不宣稱已窮舉所有等級組合。</span></div>`;
            }
            const b=worst.budget||{},routeGain=fmtGain(worst.route?.gainPct),bestGain=fmtGain(worst.challenger?.gainPct),gap=fmtGain(worst.gainGapPct);
            const historical=worst.challengerRelation==='HISTORICAL_REALLOCATION',forward=Boolean(worst.forwardReachable);
            const cls=forward&&worst.clearBetter?'clear':'warn';
            const auditLabel=(b.resourceLabel||modeLabel)+'瓶頸預算稽核';
            const title=historical
              ? `${auditLabel}｜較早分岔可形成更高靜態配置（不是現在可退款重配）`
              : (worst.clearBetter?`${auditLabel}｜找到可直接前進且支持區間明確更高的配置`:`${auditLabel}｜找到可直接前進的更高投影配置`);
            const stepDesc=rawCount>1?`本段 ${rawCount} 個實際 checkpoint 中有 ${betterCount} 個找到較高靜態配置；最大差異出現在底層第 ${Number(worst.stepIndex)} 步（${worst.label} → Lv${Number(worst.targetLevel)}）。`:`此 checkpoint 找到較高靜態配置。`;
            let relationNote='';
            if(historical){ const branch=Number(worst.latestFeasibleBranchStepIndex)||0; relationNote=branch>0?`這個配置在目前狀態已需要降低至少一顆已投入核心，不能從現在直接切換；若要形成這條替代路線，最晚需在底層第 ${branch} 步完成後就改走不同分支。`:'這個配置需要從目前起點以前／起點本身就走不同分支，不能在此 checkpoint 直接切換。'; }
            else if(forward) relationNote='此替代配置的核心等級全部不低於目前路線，因此在等級不可退款的條件下仍屬可直接前進候選。';
            const rangeNote=worst.clearBetter?'替代配置下界仍高於目前路線上界；但是否能用來修改推薦仍需先看它是不是可直接前進。':'兩邊支持區間仍重疊，因此這不是 Evidence-only 的唯一最優證明。';
            const modelNote=worst.challenger?.usesModel?' 替代配置含救世主平均時間模型，可信度需維持 MODEL_ESTIMATE。':'';
            return `<div class="hexa-guide-budget-audit ${cls}"><b>${escapeHtml(title)}</b><span>${escapeHtml(stepDesc)} ${escapeHtml(b.resourceLabel||modeLabel)}上限 ${Number(b.limit||0).toLocaleString('zh-TW')}；目前路線 ${escapeHtml(routeGain)}（大氣息 ${Number(worst.route?.big||0).toLocaleString('zh-TW')} · 碎片 ${Number(worst.route?.small||0).toLocaleString('zh-TW')}），目前找到 ${escapeHtml(bestGain)}（大氣息 ${Number(worst.challenger?.big||0).toLocaleString('zh-TW')} · 碎片 ${Number(worst.challenger?.small||0).toLocaleString('zh-TW')}），高 ${escapeHtml(gap)} 個百分點。${escapeHtml(b.otherResourceLabel||(hexaRouteResourceMode==='small'?'大氣息':'碎片'))}在此模式只顯示需求、不作預算門檻。替代配置：${escapeHtml(allocationText(worst.challenger))}。${escapeHtml(relationNote+' '+rangeNote+modelNote)} 搜尋為 best-found，不宣稱全域窮舉最佳。</span></div>`;
          })();
          return `<div class="hexa-guide-step${commitment?' commitment':''}${completion?' completion':''}"><span class="hexa-guide-index">${i+1}</span><div class="hexa-guide-main"><div class="hexa-guide-step-title"><b>${escapeHtml(g.label)} → Lv${target}</b><span>${escapeHtml(flags.join(' · '))}</span></div><div class="hexa-guide-step-detail"><span>此段預估增幅 ${escapeHtml(gainText)}</span><span>成本：大氣息 ${costBig.toLocaleString('zh-TW')} · 碎片 ${costSmall.toLocaleString('zh-TW')}</span><span>${escapeHtml(modeLabel)}排序效益 ${escapeHtml(scoreText)}</span></div>${auditHtml}${budgetHtml}${commitment?`<small>此段視為完整投資階段；中間等級不會借用終點收益。排到這一步後，後續取得資源時持續投入此核心直到 Lv${target}；里程碑成本代表整個階段的累積投入，不要求一次持有完整資源；大氣息 20/20 持有上限不影響這個跨時間累積投入概念。</small>`:''}</div></div>`;
        }).join('');
        const initialAll=Array.isArray(fp.initialRanking)?fp.initialRanking:[];
        const initialBestByCore=[];
        const initialSeen=new Set();
        for(const x of initialAll){ if(initialSeen.has(x.coreKey)) continue; initialSeen.add(x.coreKey); initialBestByCore.push(x); }
        const initialRankHtml=initialBestByCore.length?`<div class="hexa-current-investment-ranking"><div class="hexa-opportunity-group-head"><b>當前六核心橫向比較（詳細）</b><span>這不是另一條配點順序；只是把路線起點時，每顆核心最有效率的下一級／正式里程碑攤開，方便檢查第一段為何被選中。</span></div>${initialBestByCore.map((x,i)=>{
          const commitment=Boolean(x.isCommitment||x.candidateType==='MILESTONE_COMMITMENT');
          const costBig=Number(x.cost?.big)||0,costSmall=Number(x.cost?.small)||0;
          const scoreLo=Number(x.resourceScoreLow),scoreHi=Number(x.resourceScoreHigh);
          const scoreText=Number.isFinite(scoreLo)&&Number.isFinite(scoreHi)?formatPctRange(scoreLo,scoreHi,5):'—';
          const gainText=formatPctRange(Number(x.lowGainPct),Number(x.highGainPct),4);
          const grade=x.evidenceClass==='MODEL_ESTIMATE'?'模型估算':'Evidence';
          const kind=commitment?`完整里程碑｜Lv${Number(x.fromLevel)}→Lv${Number(x.targetLevel)}`:`下一級｜Lv${Number(x.fromLevel)}→Lv${Number(x.targetLevel)}`;
          return `<div class="hexa-route-step progression current-ranking${commitment?' commitment':''}"><span class="hexa-route-index">${i+1}</span><div><b>${escapeHtml(x.label)}</b><small>${escapeHtml(kind)} · ${escapeHtml(grade)} · 預估增幅 ${escapeHtml(gainText)}</small><small>成本：大氣息 ${costBig.toLocaleString('zh-TW')} · 碎片 ${costSmall.toLocaleString('zh-TW')} · ${escapeHtml(modeLabel)}效益 ${escapeHtml(scoreText)} / ${escapeHtml(modeUnit)}</small></div></div>`;
        }).join('')}</div>`:'';
        // v0.16.29 Player Route View: use the exact same displaySegments as the
        // verified route, but present only the player-facing checkpoint path by
        // default.  Detailed Audit/Evidence remains available below and never
        // feeds back into planning.
        const playerNodes=segs.map((g,i)=>{
          const target=Number(g.targetLevel),from=Number(g.fromLevel);
          const model=String(g.confidence||'').includes('TIME');
          const nodeCls=[model?'model':'',g.rangeOverlap?'overlap':''].filter(Boolean).join(' ');
          const iconHtml=hexaPlayerRouteIconHtml(g.coreKey,defs,eng);
          return `<div class="hexa-player-route-node ${nodeCls}"><span class="hexa-player-route-number">${i+1}</span>${iconHtml}<div class="hexa-player-route-copy"><b>${escapeHtml(g.label)}</b><strong>Lv${target}</strong><small>目前節點 Lv${from} → Lv${target}</small></div></div>${i<segs.length-1?'<span class="hexa-player-route-arrow" aria-hidden="true">→</span>':''}`;
        }).join('');
        const modelSegments=segs.filter(g=>String(g.confidence||'').includes('TIME')).length;
        const commitmentSegments=segs.filter(g=>Boolean(g.isCommitment || auditBySegment.get(Number(g.index))?.chosen?.isCommitment)).length;
        const playerRoute=`<div class="hexa-player-route-view"><div class="hexa-player-route-head"><span><b>玩家配點路線</b><small>照順序把核心升到標示的目標等級；同核心連續多級已合併顯示，底層仍是逐級重算。</small></span>${routeSwitch}</div><div class="hexa-player-route-mode"><b>${escapeHtml(modeLabel)}優先</b><span>${hexaRouteResourceMode==='small'?'只用「傷害 / 碎片」決定此路線的資源效率；大氣息只顯示需求。':'只用「傷害 / 大氣息」決定此路線的資源效率；碎片只顯示需求。'}</span></div><div class="hexa-player-route-stats"><span><small>顯示節點</small><b>${segs.length}</b></span><span><small>真實升級</small><b>${Number(fp.upgradeStepCount||0)}</b></span><span><small>全部升滿成本</small><b>${Number(totalCost.big||0).toLocaleString('zh-TW')} 大氣息 · ${Number(totalCost.small||0).toLocaleString('zh-TW')} 碎片</b></span><span><small>固定機體總增幅</small><b>${escapeHtml(projectedGainText)}</b></span></div><div class="hexa-player-route-start"><small>目前起點</small><div>${startChips||'<span>尚無 HEXA 等級資料</span>'}</div></div><div class="hexa-player-route-flow">${playerNodes||'<div class="hexa-route-empty">目前沒有可建立的配點路線。</div>'}</div><div class="hexa-player-route-foot"><span><b>怎麼讀：</b>主路線只看「核心 → 目標 Lv」並依序操作；普通連點與里程碑承諾都已在底層逐級處理，不要求一次持有整包資源。</span><span><b>可信度：</b>目前 ${modelSegments} 段含救世主之環平均時間模型；${commitmentSegments} 個顯示節點起始於里程碑決策。區間重疊不宣稱唯一最佳；已知 no-regret dominance 仍會自動修正。</span></div></div>`;
        const advancedGuide=`<div class="hexa-full-progression hexa-route-guide"><div class="hexa-full-progression-head"><span><b>工程路線 Audit</b><small>與玩家路線使用完全相同的 displaySegments；這裡保留逐段 ROI、Sensitivity、Budget Audit、Historical Reallocation 與起點六核心比較。</small></span>${routeSwitch}</div><div class="hexa-route-guide-scope"><b>${escapeHtml(modeLabel)}效率優先</b><span>大氣息與碎片沒有自訂交換率，因此兩種視角各自產生一條完整路線。v0.16.40 延續結構化 Battle parser，並鎖定只允許跨截圖去重；同時保留正式基準保存 guard／就地提示；顯示層沿用 v0.16.31；單一瓶頸資源 accuracy frontier、Dominance Backtrack、Trade-off 與 Evidence 規則完整沿用 v0.16.27。</span></div><div class="hexa-route-guide-start"><b>目前起點</b><div>${startChips||'<span>尚無 HEXA 等級資料</span>'}</div></div><div class="hexa-route-guide-summary"><span><small>路線段數</small><b>${segs.length}</b></span><span><small>模擬投資決策</small><b>${Number(fp.upgradeStepCount||0)}</b></span><span><small>一路跑完狀態</small><b>${escapeHtml(routeStatus)}</b></span><span><small>累積成本</small><b>大氣息 ${Number(totalCost.big||0).toLocaleString('zh-TW')} · 碎片 ${Number(totalCost.small||0).toLocaleString('zh-TW')}</b></span><span><small>固定機體下投影總增幅</small><b>${escapeHtml(projectedGainText)}</b></span><span><small>Checkpoint 敏感度</small><b>明確 ${Number(auditSummary.clearCheckpoints??auditSummary.clearSwitches??0)} · 重疊 ${Number(auditSummary.sensitiveCheckpoints??auditSummary.sensitiveSwitches??0)}${Number(auditSummary.modelLedCheckpoints??auditSummary.modelLedSwitches??0)?` · 模型領先 ${Number(auditSummary.modelLedCheckpoints??auditSummary.modelLedSwitches??0)}`:''}</b></span><span><small>瓶頸資源預算稽核</small><b>${Number(budgetSummary.rawCheckpointCount||0)} 個實際 checkpoint · 可直接前進改善 ${Number(budgetSummary.forwardBetterCount||0)}（明確 ${Number(budgetSummary.forwardClearBetterCount||0)}） · 歷史重配 ${Number(budgetSummary.historicalReallocationCount||0)}${Number(budgetSummary.maxGapPct)>0?` · 靜態最大差 +${Number(budgetSummary.maxGapPct).toFixed(4)}pp`:''}</b></span></div><div class="hexa-route-guide-note"><b>Audit 語意：</b><span>普通連點只是顯示合併，底層仍逐級執行。里程碑成本是跨時間累積投入；大氣息 20/20 持有上限不代表玩家要一次持有完整成本。第一個實際動作仍取自 live calculation，後續禁止降級／退款。Historical Reallocation 先回溯合法共同分岔點，只有 no-regret dominance 才改寫；Trade-off 保留。「未找到更高」不等於全域窮舉最佳。</span></div><div class="hexa-route-guide-list">${routeRows||'<div class="hexa-route-empty">目前沒有可建立的配點路線。</div>'}</div>${initialRankHtml}</div>`;
        const advancedReady=Boolean(routeBundle?.advancedAudit&&routeSensitivityAudit&&routeBudgetAudit);
        const advancedRunning=hexaAdvancedAuditRequested&&!advancedReady&&hexaRouteRunState.status==='RUNNING'&&hexaRouteRunState.snapshotKey===snapshotKey;
        const advancedContent=advancedReady?advancedGuide:advancedRunning?'<div class="hexa-route-empty"><b>工程 Audit 背景計算中。</b><span>正在 Worker 執行 Sensitivity / Budget 搜尋；主頁面仍可操作。</span></div>':'<div class="hexa-route-empty"><b>工程 Audit 尚未執行。</b><span>這一區包含高成本的 Sensitivity / Budget 搜尋；只有展開時才會明確要求計算，不會由戰鬥分析或背景狀態同步偷偷觸發。</span></div>';
        return `${playerRoute}<details class="hexa-advanced-route-details"${hexaAdvancedAuditRequested?' open':''}><summary><span><b>進階驗證｜工程路線 Audit</b><small>逐段查看 Sensitivity、瓶頸資源 Budget Audit、Historical Reallocation 與完整起點比較。</small></span><strong>${advancedReady?`${Number(fp.upgradeStepCount||0)} checkpoints · ${segs.length} 段`:advancedRunning?'背景計算中':'展開後計算'}</strong></summary>${advancedContent}</details>`;
      })();
      const workerMs=Number(routeBundle?.elapsedMs);
      const routeFreshness=hexaRouteRunState.snapshotKey===snapshotKey?'目前 snapshot':'舊 snapshot';
      return `${c4RouteReadinessHtml(routeReadiness)}<section class="hexa-route-planner"><div class="hexa-route-heading"><span><b>HEXA 效益配點｜Verified Engine v13</b><small>C4 背景 Worker：Monotonic Route、Dominance Backtrack 與既有 correctness 規則保持不變；只有執行位置與 request ownership 改變。</small></span>${presentationBadge(routePresentation,'route-status')}</div><div class="hexa-c4-route-result-meta"><span><b>${escapeHtml(routeFreshness)}</b>${Number.isFinite(workerMs)?` · 背景計算 ${workerMs.toFixed(0)} ms`:''}</span><button type="button" class="ghost" data-c4-route-run>重新計算六轉路線</button></div>${warn}${progressionHtml}<details class="hexa-evidence-details"><summary><span><b>進階驗證｜正式 Evidence 詳細判定</b><small>候選上下界、同資源替代方案、公式驗證與區間原因；需要查證推薦時再展開。</small></span><strong>${escapeHtml(perfText)}</strong></summary><div class="hexa-evidence-body"><div class="hexa-opportunity-summary"><b>正式判定原則</b><span>${escapeHtml(summary)}</span></div><div class="hexa-report-validation"><b>已實機驗證的基準</b><span>${escapeHtml(validation)}</span></div><div class="hexa-bounds-explainer"><b>為什麼「區間很寬」但盲測誤差很小？</b><span>${escapeHtml(bounds)}</span></div><div class="hexa-route-single"><div class="hexa-route-column opportunity-column"><div class="hexa-route-column-title"><b>正式候選詳細比較</b><span>正式 Evidence 判定只使用資料／公式支持的核心；救世主平均時間模型另列參考。</span></div>${grouped||'<div class="hexa-route-empty">目前沒有可安全計算的正收益候選。</div>'}</div></div></div></details></section>`;
    };

    const routeFamilyGain=(core,battleName)=>{
      const key=eng.normalizeName(battleName);
      return (core.routeAction?.rowGains||[]).find(x=>eng.normalizeName(x.battleCanonicalName)===key)||null;
    };

    // v0.16.27 Calculation Trace: diagnostic-only player audit.  This section
    // reads the exact already-computed action/bounds/cost objects; it never feeds
    // a value back into ranking, route planning, Evidence verdicts, or dominance.
    const manualVerificationHtml=()=>{
      if(!routePlanner || !fullProgression?.steps?.length) return '';
      const firstStep=fullProgression.steps[0];
      const traceState=routePlanner.makeState?battleTraceSync('full-burst contribution universe: calculation trace state rebuild',()=>routePlanner.makeState(routeOpts)):null;
      const traceCore=traceState?.defs?.find(c=>c.coreKey===firstStep.coreKey)||null;
      const action=traceCore&&routePlanner.evaluateAction?routePlanner.evaluateAction(traceCore,Number(firstStep.fromLevel),Number(firstStep.targetLevel),traceState):null;
      if(!action) return '';
      const vals=currentValues(),keys=selectedAttackKeys();
      const attackPct=Number(vals[keys.attackPct]),bossPct=Number(vals.bossAttackPct),panelIED=Number(vals.iedPct),maxDamage=Number(vals.maxDamage),defPct=Number(formalDefense);
      const actionLo=Number(action.lowGainPct),actionHi=Number(action.highGainPct),costBig=Number(action.cost?.big)||0,costSmall=Number(action.cost?.small)||0;
      const roiBigLo=costBig>0?actionLo/costBig:null,roiBigHi=costBig>0?actionHi/costBig:null,roiSmallLo=costSmall>0?actionLo*100/costSmall:null,roiSmallHi=costSmall>0?actionHi*100/costSmall:null;
      const compTextFor=(name)=>{
        const parts=[];
        for(const c of traceCore.components||[]){
          if(c.componentKind!=='ExecutionBranch') continue;
          if(!(c.battleCanonicalNames||[]).some(n=>eng.normalizeName(n)===eng.normalizeName(name))) continue;
          const a=Number(c.values?.[Number(action.fromLevel)-1]),b=Number(c.values?.[Number(action.targetLevel)-1]);
          if(Number.isFinite(a)&&Number.isFinite(b)){ const t=`${a}%→${b}%`; if(!parts.includes(t)) parts.push(t); }
        }
        return parts.join(' / ');
      };
      const rowHtml=(action.rowGains||[]).map(rg=>{
        const ev=rg.capEvidence||{},b=(rg.bounds||[])[0]||{},mn=Number(ev.min),avg=Number(ev.avg),mx=Number(ev.max),cap=Number(ev.cap),rawLo=Number(rg.rawFormulaLowScale),rawHi=Number(rg.rawFormulaHighScale),share=Number(rg.sharePct);
        const rawText=Number.isFinite(rawLo)&&Number.isFinite(rawHi)?formatPctRange((rawLo-1)*100,(rawHi-1)*100,6):'—';
        const p=Number.isFinite(mn)&&Number.isFinite(avg)&&Number.isFinite(mx)&&mx>mn?(avg-mn)/(mx-mn):null;
        const lowAvg=Number(b.lowAvg),highAvg=Number(b.highAvg);
        const skillFx=siaSkillEffectRecord(rg.battleCanonicalName);
        let capFormula='';
        let extraIED=NaN;
        if(traceCore.hexaType==='HEXA_ORIGIN'&&eng.originMilestoneBonuses){
          extraIED=Number(eng.originMilestoneBonuses(Number(action.fromLevel))?.iedPct);
        } else if(skillFx?.inheritUnderlyingCapEffects&&skillFx?.underlyingBattleCanonicalName){
          extraIED=Number(siaSkillEffectRecord(skillFx.underlyingBattleCanonicalName)?.skillIEDPct);
        } else if(skillFx?.capAutoApply){
          extraIED=Number(skillFx.skillIEDPct);
        }
        if(Number.isFinite(panelIED)&&Number.isFinite(extraIED)&&Number.isFinite(defPct)&&Number.isFinite(maxDamage)&&maxDamage>0){
          const totalIed=(1-(1-panelIED/100)*(1-extraIED/100))*100;
          const factor=Math.max(0,1-(defPct/100)*(1-totalIed/100));
          capFormula=`Total IED = 1-(1-${panelIED.toFixed(2)}%)(1-${extraIED.toFixed(2)}%) = ${totalIed.toFixed(3)}%；防禦倍率 = ${factor.toFixed(6)}；有效上限 ≈ ${Math.round(maxDamage*factor).toLocaleString('zh-TW')}`;
        } else if(Number.isFinite(cap)) capFormula=`本列有效上限 ${Math.round(cap).toLocaleString('zh-TW')}`;
        const statText=compTextFor(rg.battleCanonicalName);
        const formulaDetail=statText&&Number.isFinite(rawHi)?`技能倍率 ${statText}；原始公式倍率 ${rawText}`:`原始公式倍率 ${rawText}`;
        const clipped=Number.isFinite(mn)&&Number.isFinite(avg)&&Number.isFinite(mx)?`Battle Min / Avg / Max = ${formatBattleDamage(mn)} / ${formatBattleDamage(avg)} / ${formatBattleDamage(mx)}${Number.isFinite(p)?`；p=(Avg-Min)/(Max-Min)=${p.toFixed(6)}`:''}${Number.isFinite(lowAvg)&&Number.isFinite(highAvg)?`；升級後 Avg 支持 ${formatBattleDamage(lowAvg)}～${formatBattleDamage(highAvg)}`:''}`:'';
        return `<li><b>${escapeHtml(rg.battleCanonicalName)}</b><span>${escapeHtml(formulaDetail)}</span><span>${escapeHtml(capFormula)}</span><span>${escapeHtml(clipped)}</span><span>戰鬥占比 ${Number.isFinite(share)?share.toFixed(4):'—'}%；對全場貢獻 ${escapeHtml(formatPctRange(rg.lowGainPct,rg.highGainPct,6))}</span></li>`;
      }).join('');
      const dom=fullProgression.dominanceBacktrack||{},budget=routeBudgetAudit?.summary||null;
      const firstKind=firstStep.isCommitment?`里程碑承諾 Lv${firstStep.fromLevel}→Lv${firstStep.commitmentTarget||firstStep.targetLevel}`:`實際下一級 Lv${firstStep.fromLevel}→Lv${firstStep.targetLevel}`;
      const formulaLine=Number.isFinite(attackPct)&&Number.isFinite(bossPct)?`BOSS 技能倍率核心式：R=(S1/S0)×[1+${keys.label}攻擊%+S1×BOSS%] / [1+${keys.label}攻擊%+S0×BOSS%]；目前 ${keys.label}攻擊 ${attackPct.toFixed(2)}%、BOSS ${bossPct.toFixed(2)}%。`:'';
      const roiLine=`總傷支持 ${formatPctRange(actionLo,actionHi,6)}；大氣息 ROI ${Number.isFinite(roiBigLo)?formatPctRange(roiBigLo,roiBigHi,6):'—'} / 1；碎片 ROI ${Number.isFinite(roiSmallLo)?formatPctRange(roiSmallLo,roiSmallHi,6):'—'} / 100。`;
      return `<details class="hexa-evidence-details hexa-calculation-trace"><summary><span><b>進階驗證｜玩家手算 Calculation Trace</b><small>把目前第一個實際動作拆成公式、有效上限、Min/Avg/Max 上下界與資源 ROI；只讀取既有計算結果，不參與排序。</small></span><strong>v0.16.40</strong></summary><div class="hexa-evidence-body"><div class="hexa-opportunity-summary"><b>1. 目前第一步</b><span>${escapeHtml(action.label)} · ${escapeHtml(firstKind)} · ${action.evidenceClass==='MODEL_ESTIMATE'?'MODEL_ESTIMATE':'Evidence'} · 成本 大氣息 ${costBig.toLocaleString('zh-TW')} / 碎片 ${costSmall.toLocaleString('zh-TW')}</span><span>${escapeHtml(formulaLine)}</span></div><div class="hexa-report-validation"><b>2. 逐技能手算來源</b><ul>${rowHtml||'<li>此動作沒有直接 Battle 技能列；請看模型／面板被動說明。</li>'}</ul></div><div class="hexa-bounds-explainer"><b>3. 合計與 ROI</b><span>${escapeHtml(roiLine)}</span><span>正式上下界不是「公式誤差 ±X%」；部分碰頂時只使用 Battle Min／Avg／Max 與有效上限能保證／支持的範圍。</span><span><a href="docs/GMSM_HEXA_Verification_Report_v24_v0.16.26.pdf" target="_blank" rel="noopener">開啟 v24 手算驗證報告（PDF）</a></span></div><div class="hexa-opportunity-summary"><b>4. 路線層驗證</b><span>本模式 ${Number(fullProgression.upgradeStepCount||0)} 個真實逐級 checkpoint；${Number(fullProgression.displaySegmentCount||0)} 個顯示段；終點成本 大氣息 ${Number(fullProgression.totalCost?.big||0).toLocaleString('zh-TW')} / 碎片 ${Number(fullProgression.totalCost?.small||0).toLocaleString('zh-TW')}；固定機體終點 +${Number(fullProgression.cumulativePlanGainPct||0).toFixed(10)}%。</span><span>${budget?`Dominance Backtrack：本次自動改寫 ${Number(dom.appliedCount||0)} 組；剩餘 Historical ${Number(dom.remainingHistoricalCheckpointCount??budget.historicalReallocationCount??0)} checkpoint / ${Number(dom.remainingHistoricalGroupCount||0)} 組；可直接前進改善 ${Number(budget.forwardBetterCount||0)}。只有 no-regret dominance 才會改路，Trade-off 不強迫排序。`:`Dominance Backtrack：本次自動改寫 ${Number(dom.appliedCount||0)} 組；重型 Budget Audit 尚未展開，因此不把「未執行」顯示成 0 個改善。`}</span></div></div></details>`;
    };

    const cards=battleTraceSync('HEXA core card/DOM generation',()=>prepared.map(core=>{
      const next=core.nextLevel,rec=recommendationState(core);
      const familyRows=core.familyStates.map(({family:f,adjusted:a})=>{
        const activationSources=[...new Set((f.battleRows||[]).map(x=>x.source?.sourceBattleCanonicalName||x.source?.activationPath||x.source?.battleCanonicalName||x.sourceBattleCanonicalName||x.activationPath||'').filter(Boolean))];
        const activationNote=activationSources.length>1?` · 聚合 ${activationSources.length} 個戰鬥分析來源`:(activationSources.length===1&&activationSources[0]!==f.battleCanonicalName?` · 來源 ${activationSources[0]}`:'');
        const rg=core.routeAction?.kind==='DIRECT_SKILL'?routeFamilyGain(core,f.battleCanonicalName):null;
        const lo=Number(rg?.lowGainPct),hi=Number(rg?.highGainPct),routeReady=Number.isFinite(lo)&&Number.isFinite(hi);
        const ev=rg?.capEvidence||{};
        const capLabel=ev.label||({FULL_CAP:'已穩頂',PARTIAL_CAP:'部分碰頂',UNCAPPED_OR_UNKNOWN:'還沒打頂'}[a.cap.code]||a.cap.label||'資料不足');
        const status=`<span class="hexa-cap-badge ${String(a.cap.code||'unknown').toLowerCase()}">${escapeHtml(capLabel)}</span>`;
        if(routeReady){
          const rawFormula=Number(rg.rawFormulaHighScale),rawHit=Number(rg.rawHighScale),rawParts=[];
          if(Number.isFinite(rawFormula)) rawParts.push(`單段公式 ${(rawFormula-1)*100>=0?'+':''}${((rawFormula-1)*100).toFixed(4)}%`);
          if(Number.isFinite(rawHit)&&Number.isFinite(rawFormula)&&Math.abs(rawHit-rawFormula)>1e-9) rawParts.push(`含段數後理論 ${(rawHit-1)*100>=0?'+':''}${((rawHit-1)*100).toFixed(4)}%`);
          const avgRatio=Number(ev.avgCapRatio),avgRatioText=avgRatio>1&&avgRatio<=1.005?'≈100.0%':`${(avgRatio*100).toFixed(1)}%`,evText=Number.isFinite(avgRatio)?`${capLabel} · 平均/上限 ${avgRatioText}`:capLabel;
          const cls=Math.abs(hi-lo)<1e-10?(hi<=1e-12?'capped':''):'partial-cap';
          return `<li class="${cls}"><span><b>${escapeHtml(f.battleCanonicalName)} ${status}</b><small>戰鬥占比 ${Number(f.damageShare||0).toFixed(2)}%${activationNote}${rawParts.length?` · ${rawParts.join(' · ')}`:''} · ${escapeHtml(evText)}${Math.abs(hi-lo)>1e-10?' · 以 Min / 平均 / Max 輸出上下界':''}</small></span><strong>${formatPctRange(lo,hi,6)}</strong></li>`;
        }
        if (a.mode==='EXACT_ZERO') return `<li class="capped"><span><b>${escapeHtml(f.battleCanonicalName)} ${status}</b><small>戰鬥占比 ${Number(f.damageShare).toFixed(2)}%${activationNote} · 本場已穩頂，且此候選沒有可計算的提高上限／新增段數效果</small></span><strong>+0.000000%</strong></li>`;
        if (a.mode==='RAW_UPPER_BOUND') return `<li><span><b>${escapeHtml(f.battleCanonicalName)} ${status}</b><small>戰鬥占比 ${Number(f.damageShare).toFixed(2)}%${activationNote} · 未觀測到卡頂僅代表缺少截頂證據；Raw ROI 只保留為上限</small></span><strong>≤ +${Number(a.gain||0).toFixed(6)}%</strong></li>`;
        const branchEstimate=f.branchEstimate?` · 段數×倍率粗估：技能 +${Number(f.branchEstimate.estimatedRelativeGainPct).toFixed(4)}%、全場 +${Number(f.branchEstimate.estimatedTotalDamageGainPct).toFixed(6)}%（不納正式排名）`:'';
        return `<li class="blocked"><span><b>${escapeHtml(f.battleCanonicalName)} ${status}</b><small>戰鬥占比 ${Number(f.damageShare||0).toFixed(2)}%${activationNote} · ${escapeHtml(a.label)}${branchEstimate}</small></span><strong>資料不足</strong></li>`;
      }).join('');
      const panelFx=core.panelEffect;
      const panelPassiveNote=core.displayMode==='PANEL_PASSIVE'&&panelFx?.ready?(()=>{ const rule=panelFx.rule||{}; const now=Number(panelFx.currentEffectValue),nxt=Number(panelFx.nextEffectValue),delta=Number(panelFx.deltaPctPoints); const panelNow=Number(panelFx.panelCurrentValue),panelNext=Number(panelFx.panelNextValue); const panelText=panelFx.panelValueReady?`${rule.panelStatLabel||'角色能力'} ${panelNow.toFixed(2)}% → ${panelNext.toFixed(2)}%`:`${rule.panelStatLabel||'角色能力'}：目前面板值未取得`; return `<div class="hexa-core-note panel-passive"><b>[被動] 已確認為角色面板能力</b><span>目前核心 +${now}% 已包含在角色 UI，禁止再次加算。</span><span>Lv${core.currentLevel} → Lv${core.nextLevel}：+${now}% → +${nxt}%，只套差值 <b>+${delta.toFixed(1)} 個百分點</b>。</span><span>${escapeHtml(panelText)}</span><span>下一段效益會依各戰鬥分析技能的已知 Skill Final、有效上限與 Min / 平均 / Max 直接計算；部分截頂只輸出資料可支持的上下界，不換算增傷保留率。</span></div>`; })():'';
      const sav=core.saviorEstimate;
      const savRoute=core.routeAction?.kind==='TIME_BUFF'?core.routeAction:null;
      const savLow=Number(savRoute?.lowGainPct ?? sav?.lowGainPct),savHigh=Number(savRoute?.highGainPct ?? sav?.highGainPct);
      const saviorNote=core.displayMode==='TIME_ESTIMATE'&&sav?.ready?`<div class="hexa-core-note time-estimate"><b>平均輸出模型估算｜救世主之環</b><span>本場 ${Number(sav.battleSec).toFixed(0)} 秒；目前 Buff 約 ${Number(sav.currentBuffDurationSec).toFixed(1)} 秒 → 下一級 ${Number(sav.targetBuffDurationSec).toFixed(1)} 秒（有效時間 +${Number(sav.deltaActiveSec).toFixed(1)} 秒）。</span><span>延長期間套用：Final +${Number(sav.buffFinalDamagePct).toFixed(0)}%、兔子座 +1 段、月狠座 +14 段；蜘蛛座 +2 段因本場尚無安全直接技能群／基礎段數對應，暫不納入數值。</span><span>內在力量 Final +10% 為獨立 60 秒，不隨救世主之環 HEXA 延長，故不重複計入此級邊際收益。</span><span>依目前 120 秒技能分布的長期平均估算：${Number.isFinite(savLow)&&Number.isFinite(savHigh)?(Math.abs(savHigh-savLow)<1e-9?`總傷約 <b>+${savHigh.toFixed(6)}%</b>`:`總傷約 <b>+${savLow.toFixed(6)}% ～ +${savHigh.toFixed(6)}%</b>`):'目前估算值待計算'}。<b>這不是嚴格 Evidence 上下界</b>：Buff 多出的 0.x 秒實際會遇到哪些技能不固定，因此只作規劃參考，不參與正式優劣判定。Final/cap 部分仍使用已驗證公式，不使用 H 或增傷保留率。</span></div>`:'';
      const noFamily=!core.familyStates.length?(saviorNote||panelPassiveNote||`<div class="hexa-core-note"><b>本場尚無可安全換算的 戰鬥分析技能群</b>${progressionText(core)?`<span>${escapeHtml(progressionText(core))}</span>`:''}<span>核心仍完整顯示；不因本場沒有直接 link 而隱藏。</span></div>`):'';
      const lookahead=milestoneForecastHtml(core);
      const milestone=core.milestone?`<span class="hexa-milestone">里程碑 Lv${next}</span>`:'';
      let originNote='';
      if(core.hexaType==='HEXA_ORIGIN'&&core.originEffects){ const a=core.originEffects.before,b=core.originEffects.after; originNote=`<div class="hexa-origin-effects"><b>Origin 共通效果</b><span>目前：IED +${a.iedPct}% · BOSS +${a.bossAttackPct}%</span><span>下一級：IED +${b.iedPct}% · BOSS +${b.bossAttackPct}%${core.originEffects.anyChanged?' · 觸發里程碑':''}</span></div>`; }
      let gainText='—',gainSub='目前不可給出精確卡頂後 ROI';
      const directRoute=core.routeAction?.kind==='DIRECT_SKILL'?core.routeAction:null;
      const directLo=Number(directRoute?.lowGainPct),directHi=Number(directRoute?.highGainPct),directHasRange=Number.isFinite(directLo)&&Number.isFinite(directHi)&&Math.abs(directHi-directLo)>=1e-10;
      if(directHasRange){
        gainText=formatPctRange(directLo,directHi,6);
        gainSub=String(directRoute?.confidence||'').includes('BRANCH')?'來源分支尚未唯一辨識；卡片與正式候選一致保留完整區間，不取上界當單值':'目前資料只能支持上下界；卡片與正式候選一致保留完整區間';
      }
      else if(core.displayMode==='EXACT'){
        const g=Number.isFinite(directHi)?directHi:core.exactGain;
        gainText=`+${Number(g).toFixed(6)}%`;gainSub=directRoute?'已與下一段排行共用完整戰鬥分析／BOSS 公式':'已依目前實戰狀態計算';
      }
      else if(core.displayMode==='BOUND'){
        const lo=Number(directRoute?.lowGainPct),hi=Number(directRoute?.highGainPct);
        gainText=Number.isFinite(lo)&&Number.isFinite(hi)?formatPctRange(lo,hi,6):`≤ +${(core.exactGain+core.upperGain).toFixed(6)}%`;
        gainSub='部分截頂：由 Min / 平均 / Max 與有效上限計算上下界；不假設逐段傷害分布';
      }
      else if(core.displayMode==='PANEL_PASSIVE'){
        const a=core.routeAction,lo=Number(a?.lowGainPct),hi=Number(a?.highGainPct);
        if(Number.isFinite(lo)&&Number.isFinite(hi)) gainText=Math.abs(hi-lo)<1e-10?`≈ +${hi.toFixed(6)}%`:`≈ +${lo.toFixed(6)}%～${hi.toFixed(6)}%`;
        else gainText='待換算';
        gainSub='面板 [被動] 只套下一級差值；部分截頂使用 Min / 平均 / Max 上下界';
      }
      else if(core.displayMode==='TIME_ESTIMATE'&&core.saviorEstimate?.ready){ const x=core.routeAction?.kind==='TIME_BUFF'?core.routeAction:core.saviorEstimate; const lo=Number(x.lowGainPct),hi=Number(x.highGainPct); gainText=Number.isFinite(lo)&&Number.isFinite(hi)?(Math.abs(hi-lo)<1e-9?`≈ +${hi.toFixed(6)}%`:`≈ +${lo.toFixed(6)}%～${hi.toFixed(6)}%`):'待換算'; gainSub='平均時間模型估算；實際 0.x 秒技能內容不固定，因此不參與正式 Evidence 排名';}
      else if(core.displayMode==='NO_BATTLE_LINK'){gainText='—';gainSub=core.components?.some(c=>c.componentKind==='BuffDuration')?'需要 uptime／Buff 模型':'本場沒有可安全換算的直接傷害占比';}
      return `<article class="hexa-core-card ${core.capExact?'ready':core.displayMode==='BOUND'?'partial':core.displayMode==='PANEL_PASSIVE'?'panel-passive':core.displayMode==='TIME_ESTIMATE'?'time-estimate':core.displayMode==='NO_BATTLE_LINK'?'unlinked':'blocked'}">
        <div class="hexa-core-status ${rec.key}"><b>${escapeHtml(rec.label)}</b><small>${escapeHtml(rec.sub)}</small></div><div class="hexa-core-main">
          <div class="hexa-core-title"><span><b>${escapeHtml(core.label)}</b><small>${escapeHtml(eng.hexaTypeLabel(core.hexaType))}</small></span>${milestone}</div>
          <div class="hexa-level-row"><label>目前等級 <input class="hexa-level-input" data-core-key="${escapeHtml(core.coreKey)}" type="number" min="1" max="30" step="1" value="${Number(core.currentLevel)}"></label>${presentationBadge(levelPresentation[core.coreKey])}<span>${next?`Lv${core.currentLevel} → Lv${next}`:'已達 Lv30'}</span></div>
          <div class="hexa-cost-row"><span><b>下一級成本</b> ${escapeHtml(formatCost(core.nextCost))}</span>${core.remainCost?.ready&&core.currentLevel<30?`<span>升至 Lv30 尚需 ${escapeHtml(formatCost(core.remainCost))}</span>`:''}${formatEfficiency(core)}</div>
          ${originNote}${familyRows?`<ul class="hexa-family-list">${familyRows}</ul>`:''}${noFamily}${lookahead}
        </div><div class="hexa-core-gain"><span>下一級預估總傷</span><strong>${gainText}</strong><small>${escapeHtml(gainSub)}</small></div></article>`;
    }).join(''));
    const routeHtml=battleTraceSync('route card/DOM generation',()=>routePlannerHtml());
    const manualHtml=battleTraceSync('HEXA calculation-trace DOM generation',()=>manualVerificationHtml());
    battleTraceSync('HEXA panel DOM commit',()=>{ els.hexaEfficiencyBody.dataset.currentLevelDerivedState='FRESH'; els.hexaEfficiencyBody.innerHTML=`
      <div class="hexa-summary"><span><strong>${escapeHtml(jobInfo.display)}</strong> · ${calculationContext.simulation?.status==='SIMULATION_OVERRIDE'?'MaxDamage Simulation':'Formal Character'} · 完整 HEXA ${defs.length} 個核心 · 直接技能 linkage ${linkedDefs.length} 個核心 · ${presentationBadge(identityPresentation)}</span><span>${plannerContextReady?`完整爆發 ROI 母體 <b>${Number(contributionUniverse?.fullBurstRawSharePct||0).toFixed(2)}%</b> · ${Number(contributionUniverse?.fullBurstRowCount||0)} 群；兩場配對 Evidence ${Number(contributionUniverse?.pairedRawSharePct||0).toFixed(2)}%；burst-only ${Number(contributionUniverse?.burstOnlyRawSharePct||0).toFixed(2)}%`:'完整爆發效益母體與路線統計等待 BOSS無視防禦率；不以 0% 代替未知。'}</span><span>直接技能可辨識占比 ${linkedShare.toFixed(2)}% · 直接可算 ${exactShare.toFixed(2)}% · 需上下界 ${partialShare.toFixed(2)}% · direct-family 暫無安全換算 ${blockedShare.toFixed(2)}%</span></div>
      <div class="hexa-policy-note"><b>v0.16.40 Full-Burst Contribution Universe：</b>完整爆發場 100% 傷害來源定義 ROI 母體；兩場同名配對只提供卡頂 Evidence。沙漏座／強化閃耀這類 PANEL_PASSIVE 逐列作用完整爆發 universe（包含 burst-only）；DIRECT_SKILL 只作用對應 family；救世主維持完整爆發時間模型。</div>
      ${persistentLevelEditor}
      ${hexaContextNote}${routeHtml}
      ${manualHtml}
      <details class="hexa-core-details"><summary><span><b>進階驗證｜六核心目前狀態與下一級明細</b><small>查看每顆核心的目前等級、成本、Battle 連結、卡頂分類與下一級上下界。</small></span><strong>${defs.length} 核心</strong></summary><div class="hexa-core-list">${cards}</div></details>`; });
    bindPersistentHexaLevelEditor(jobInfo,defs);
    els.hexaEfficiencyBody.querySelectorAll('[data-c4-route-run]').forEach(btn=>btn.addEventListener('click',()=>requestHexaRouteCalculation()));
    const advancedRouteDetails=els.hexaEfficiencyBody.querySelector('.hexa-advanced-route-details');
    advancedRouteDetails?.addEventListener('toggle',()=>{
      if (advancedRouteDetails.open && !hexaAdvancedAuditRequested) {
        hexaAdvancedAuditRequested=true;
        requestHexaRouteCalculation({advancedAudit:true});
      }
    });
    els.hexaEfficiencyBody.querySelectorAll('.hexa-level-input').forEach(input=>input.addEventListener('change',async()=>{
      input.setCustomValidity('');input.classList.remove('c1-input-invalid');
      input.parentElement?.querySelector('.c1-inline-validation')?.remove();
      const result=await saveHexaLevel(jobInfo.internal,input.dataset.coreKey||'',input.value);
      if(result?.status==='SAVED'){
        input.value=String(result.current?.value??input.value);
        input.classList.add('c1-input-saved');
        // C1 UX retention: keep the already-rendered result table in place.
        // It is explicitly stale until the user requests recomputation.
        markHexaLevelDerivedStale();
        ensureHexaStaleRecomputeControl();
        return;
      }
      const msg=result?.status==='REJECTED_UNKNOWN'?'請輸入 Lv1～30 的目前等級；空白不會變成 Lv1。':result?.status==='REJECTED_INVALID'?'等級必須是 1～30 的整數；不會自動四捨五入、截斷或夾到合法範圍。':'等級保存失敗，原本資料未變更。';
      input.classList.add('c1-input-invalid');
      input.insertAdjacentHTML('afterend',`<small class="c1-inline-validation">${escapeHtml(msg)}</small>`);
      input.setCustomValidity(msg);input.reportValidity();
    }));
    els.hexaEfficiencyBody.querySelectorAll('.hexa-route-mode-btn').forEach(btn=>btn.addEventListener('click',()=>{
      const mode=btn.dataset.hexaRouteMode==='small'?'small':'big';
      if(mode===hexaRouteResourceMode) return;
      hexaRouteResourceMode=mode;
      hexaAdvancedAuditRequested=false;
      hexaRoutePreparedRequest=null;
      renderHexaEfficiencyPanel();
      requestHexaRouteCalculation();
    }));
  }

  function renderBattleRows({refreshHexa=true}={}) {
    if (interactivePerformanceTrace?.active) interactivePerformanceTrace.counters.renderBattleRows++;
    if (!els.battleRows) return;
    const renderContextHandle=beginBattleRenderContext('battle-row-render');
    try {
    if (!battleParsedRows.length) {
      if (battleSessionInfo?.provenance==='MANUAL_CONFIRMED') {
        const s=battleSessionInfo,cell=k=>s.headerCells?.[k]?.availability==='KNOWN'?s.headerCells[k].value:(String(s[k]??'').trim()!==''&&Number.isFinite(Number(s[k]))?s[k]:'');
        els.battleRows.innerHTML=`<div class="battle-empty manual-battle-editor"><b>手動戰鬥資料</b> <label>資料用途 <select class="mb-role"><option value="UNASSIGNED">尚未指定用途</option><option value="FULL_BURST">完整爆發</option><option value="BASELINE">無增傷基準</option></select></label> <label>時間 <input class="mb-header" data-key="battleTimeSec" type="number" value="${cell('battleTimeSec')}"></label> <label>總傷害 <input class="mb-header" data-key="totalDamage" type="number" value="${cell('totalDamage')}"></label> <label>DPS <input class="mb-header" data-key="dps" type="number" value="${cell('dps')}"></label> <button type="button" class="mb-add">新增列</button></div>`;
        els.battleRows.querySelector('.mb-role').value=s.hexaRole;
        els.battleRows.querySelector('.mb-role').addEventListener('change',e=>{s.hexaRole=e.target.value;r5ReviseLiveBattleSession('ROLE_CORRECTION',s);r5InvalidateActivePair('ROLE_CORRECTION','ORPHANED');renderBattleRows();requestHexaEfficiencyRefresh();rerenderComparisonResultsIfVisible();});
        els.battleRows.querySelectorAll('.mb-header').forEach(input=>input.addEventListener('input',e=>{updateManualBattleHeader(e.target.dataset.key,e.target.value);requestHexaEfficiencyRefresh();rerenderComparisonResultsIfVisible();}));
        els.battleRows.querySelector('.mb-add').addEventListener('click',()=>addManualBattleRowToActiveSession());
      } else {
        els.battleRows.innerHTML='<div class="battle-empty">沒有辨識到完整技能列。<button type="button" class="manual-battle-start">手動建立戰鬥資料</button></div>';
        els.battleRows.querySelector('.manual-battle-start')?.addEventListener('click',()=>startManualBattleSession('UNASSIGNED'));
      }
      requestHexaEfficiencyRefresh(); return;
    }
    const rowRenderBatch={preparationMs:0,markupAndDetachedCommitMs:0,bindingAndLookupMs:0,domInsertionMs:0,layoutMs:0,layoutReadCount:0};
    const listClearStartedAt=performance.now();
    els.battleRows.innerHTML='';
    if (battleSessionInfo) {
      const s=battleSessionInfo,cell=k=>s.headerCells?.[k]?.availability==='KNOWN'?s.headerCells[k].value:(String(s[k]??'').trim()!==''&&Number.isFinite(Number(s[k]))?s[k]:'');
      const editor=document.createElement('div'); editor.className='battle-row manual-battle-editor';
      editor.innerHTML=`<b>${s.provenance==='MANUAL_CONFIRMED'?'手動戰鬥資料':'Battle 資料修正'}</b> <label>資料用途 <select class="mb-role"><option value="UNASSIGNED">尚未指定用途</option><option value="FULL_BURST">完整爆發</option><option value="BASELINE">無增傷基準</option></select></label> <label>時間 <input class="mb-header" data-key="battleTimeSec" type="number" value="${cell('battleTimeSec')}"></label> <label>總傷害 <input class="mb-header" data-key="totalDamage" type="number" value="${cell('totalDamage')}"></label> <label>DPS <input class="mb-header" data-key="dps" type="number" value="${cell('dps')}"></label>${s.provenance==='MANUAL_CONFIRMED'?'<button type="button" class="mb-add">新增列</button>':''}`;
      editor.querySelector('.mb-role').value=s.hexaRole||'UNASSIGNED';
      editor.querySelector('.mb-role').addEventListener('change',e=>{s.hexaRole=e.target.value;r5ReviseLiveBattleSession('ROLE_CORRECTION',s);r5InvalidateActivePair('ROLE_CORRECTION','ORPHANED');renderBattleRows();requestHexaEfficiencyRefresh();rerenderComparisonResultsIfVisible();});
      editor.querySelectorAll('.mb-header').forEach(input=>input.addEventListener('input',e=>{updateManualBattleHeader(e.target.dataset.key,e.target.value);requestHexaEfficiencyRefresh();rerenderComparisonResultsIfVisible();}));
      editor.querySelector('.mb-add')?.addEventListener('click',()=>addManualBattleRowToActiveSession()); els.battleRows.appendChild(editor);
    }
    battleTraceRecord('Battle list clear innerHTML commit',listClearStartedAt);
    battleParsedRows.forEach((row,index)=>{
      const rowStartedAt=performance.now();
      const preparationStartedAt=performance.now();
      const a=battleTraceSync('Battle row CAP/status derivation',()=>battleAssessmentCached(row,{rowIndex:index}),{rowIndex:index,maxDamageDependency:'DYNAMIC_WITH_MAX_DAMAGE'});
      const div=document.createElement('div');
      div.className=`battle-row ${battleSelectedIndex===index?'selected':''}`;
      const numericFormattingStartedAt=performance.now();
      const mid=(Number.isFinite(row.min)&&Number.isFinite(row.max))?(row.min+row.max)/2:null;
      const share=Number.isFinite(row.sessionSharePct)?row.sessionSharePct:row.sharePct;
      const shareText=Number.isFinite(share)?(row.sessionShareSource==='derived-integrity'?`占比 ≈ ${share.toFixed(2)}%（累積傷害校驗） · `:(row.sessionShareSource==='derived'?`占比 ≈ ${share.toFixed(2)}%（估算） · `:`占比 ${share.toFixed(2)}% · `)):'';
      const avgText=Number.isFinite(row.avg)?`平均 ${formatBattleDamage(row.avg)} · `:'';
      battleTraceRecord('Battle row numeric evidence formatting',numericFormattingStartedAt,{rowIndex:index});
      const researchReady=Boolean(battleSessionInfo?.completeness?.canResearch);
      const category=row.category||'class';
      const skillDataStatusStartedAt=performance.now();
      const researchTag=!researchReady
        ? '<span class="battle-row-research secondary">待掃描完整</span>'
        : (['common','added'].includes(category)
          ? `<span class="battle-row-research global">${escapeHtml(battleCategoryLabel(category))}</span>`
          : (row.pendingGlobalCandidate
            ? '<span class="battle-row-research pending-global">待確認共通來源</span>'
            : (row.researchNamePending?'<span class="battle-row-research name-pending">先確認名稱</span>':(row.researchPriority?'<span class="battle-row-research priority">優先補 SkillData</span>':'<span class="battle-row-research secondary">低占比後補</span>'))));
      battleTraceRecord('Battle row SkillData/status derivation',skillDataStatusStartedAt,{rowIndex:index});
      const sourceCount=(row.sources||[]).length;
      const displayName=battleTraceSync('Battle row display-name resolution',()=>battleRowDisplayName(row,index),{rowIndex:index,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
      const conf=battleTraceSync('Battle row VM: name-confidence label',()=>battleNameConfidenceLabel(row),{rowIndex:index,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
      const nameQuality=battleTraceSync('Battle row VM: name-quality / anomaly label',()=>battleNameQualityLabel(row),{rowIndex:index,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
      const mOfficialLocked=Boolean(row.dictionaryAccepted?.msmConfirmed && ['skill-dictionary-auto','skill-dictionary-user'].includes(row.nameResolution?.source));
      const capBlocked=Boolean(a.sessionCap || /FULL CAP|PARTIAL CAP|卡頂|穩頂/.test(a.label||''));
      const calibrationFormattingStartedAt=performance.now();
      const middleText=Number.isFinite(mid)
        ? (a.usable ? `校準中間 ${formatBattleDamage(mid)}` : (capBlocked?'未卡頂中間值：不可由此列推定':`數學中點 ${formatBattleDamage(mid)}（未採用）`))
        : '數值資料不足';
      battleTraceRecord('Battle row numeric evidence formatting',calibrationFormattingStartedAt,{rowIndex:index,displayName});
      const suggestion=!mOfficialLocked && row.nameSuggestion?.name
        ? `<span class="battle-name-suggestion">可能是：<b>${escapeHtml(row.nameSuggestion.name)}</b><button type="button" class="battle-name-confirm">確認</button></span>`
        : '';
      const ocrSuggestion=!mOfficialLocked && row.ocrNameSuggestion?.name
        ? `<span class="battle-name-suggestion ocr ${row.ocrNameSuggestion.source==='paddleocr-v5'?'paddle':''}">${row.ocrNameSuggestion.source==='paddleocr-v5'?'PP-OCRv5':'Tesseract'} 候選：<b>${escapeHtml(row.ocrNameSuggestion.name)}</b><button type="button" class="battle-ocr-name-confirm">採用</button></span>`
        : '';
      const memoryConflictStartedAt=performance.now();
      const memoryConflict=row.memoryConflict
        ? `<span class="battle-memory-conflict"><b>名稱記憶衝突</b><span>已儲存：${escapeHtml(row.memoryConflict.memory.name)} ／ 本次字典：${escapeHtml(row.memoryConflict.dictionary.skillName)} ${(Number(row.memoryConflict.score||0)*100).toFixed(0)}%</span><button type="button" class="battle-memory-use-dictionary">改用字典</button><button type="button" class="battle-memory-keep">維持已儲存</button><button type="button" class="battle-memory-forget">忘記這筆</button></span>`
        : '';
      battleTraceRecord('Battle row memory-conflict UI preparation',memoryConflictStartedAt,{rowIndex:index,displayName,hasMemoryConflict:Boolean(row.memoryConflict)});
      const dictionarySuggestionsStartedAt=performance.now();
      const dictionarySuggestions=!mOfficialLocked && (row.dictionaryCandidates||[]).length
        ? `<span class="battle-dictionary-suggestions"><span class="dict-label">技能字典：</span>${(row.dictionaryCandidates||[]).slice(0,3).map((cand,ci)=>{
            const ownership=dictionarySkillOwnership(cand,battleDictionaryLastScope?.profile||null);
            const sourceMeta=cand.msmConfirmed?' · M 正式':(cand.custom?' · M':(ownership.confident && ownership.category==='common'?` · ${escapeHtml(ownership.label)}`:(cand.ownerJobName?` · ${escapeHtml(dictionaryBaseJobName(cand.ownerJobName))}`:'')));
            const sessionMeta=Number(cand.sessionSupportCount||0)>=2?` · Session×${Number(cand.sessionSupportCount)}`:'';
            return `<span class="battle-dict-candidate ${cand.confidence||'low'}"><b>${escapeHtml(cand.skillName)}</b><span class="battle-dict-meta">${(Number(cand.matchScore||0)*100).toFixed(0)}%${sourceMeta}${sessionMeta}</span>${dictionaryNormalize(cand.skillName)===dictionaryNormalize(displayName)?'<span>✓</span>':`<button type="button" class="battle-dict-name-confirm" data-dict-index="${ci}">採用</button>`}</span>`;
          }).join('')}</span>`
        : '';
      battleTraceRecord('Battle row VM: dictionary candidate / ownership formatting',dictionarySuggestionsStartedAt,{rowIndex:index,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
      const familyUiStartedAt=performance.now();
      const familyResolution=row.dictionaryFamilyResolution;
      const familyPicker=!mOfficialLocked && familyResolution?.variantPending
        ? `<span class="battle-family-resolution"><span class="dict-label">技能家族：</span><b>${escapeHtml(familyResolution.familyName)}</b><span> ✓ · 版本待確認：</span>${(familyResolution.variants||[]).map(v=>`<button type="button" class="battle-family-variant" data-name="${escapeHtml(v.skillName)}">${escapeHtml(v.roman||v.skillName)} <small>${(Number(v.matchScore||0)*100).toFixed(0)}%</small></button>`).join('')}</span>`
        : '';
      battleTraceRecord('Battle row VM: canonical/family UI preparation',familyUiStartedAt,{rowIndex:index,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
      const unresolvedReferenceStartedAt=performance.now();
      const unresolvedRefs=(row.dictionaryReferenceCandidates||[]).filter(c=>Number(c.matchScore||0)>=0.12).slice(0,5);
      const readyForUnresolvedTop=battleTraceSync('Battle row VM: SkillData readiness guard',()=>battleRowNameReadyForSkillData(row),{rowIndex:index,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
      const unresolvedTop=(!mOfficialLocked && !readyForUnresolvedTop && category==='class' && unresolvedRefs.length)
        ? `<span class="battle-unresolved-candidates"><span class="dict-label">低信心參考：</span>${unresolvedRefs.map(c=>`<button type="button" class="battle-unresolved-quick" data-name="${escapeHtml(c.skillName)}">${escapeHtml(c.skillName)} <small>${(Number(c.matchScore||0)*100).toFixed(0)}%</small></button>`).join('')}</span>`
        : '';
      battleTraceRecord('Battle row VM: unresolved reference filtering',unresolvedReferenceStartedAt,{rowIndex:index,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
      const unresolvedScope=battleTraceSync('Battle row VM: dictionary scope lookup',()=>withBattleRowViewModelTraceContext({rowIndex:index,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'},()=>battleDictionaryScope({caller:'renderBattleRows',reason:'unresolved picker scope',phase:'Battle row view-model'})),{rowIndex:index,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
      const unresolvedNames=[]; const unresolvedSeen=new Set();
      const readyForUnresolvedPicker=battleTraceSync('Battle row VM: SkillData readiness guard',()=>battleRowNameReadyForSkillData(row),{rowIndex:index,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
      const unresolvedPickerStartedAt=performance.now();
      if (!mOfficialLocked && !readyForUnresolvedPicker && category==='class') {
        for (const sk of (unresolvedScope.primarySkills||[])) {
          const n=String(sk.skillName||'').trim(),k=dictionaryNormalize(n);
          if (!n || !k || unresolvedSeen.has(k)) continue; unresolvedSeen.add(k); unresolvedNames.push(n);
          if (unresolvedNames.length>=400) break;
        }
      }
      battleTraceRecord('Battle row VM: unresolved dictionary primary-skill scan',unresolvedPickerStartedAt,{rowIndex:index,scannedPrimarySkills:!mOfficialLocked&&!readyForUnresolvedPicker&&category==='class'?(unresolvedScope.primarySkills||[]).length:0,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
      const unresolvedPickerMarkupStartedAt=performance.now();
      const unresolvedPicker=unresolvedNames.length
        ? `<span class="battle-unresolved-picker"><span>文字證據不足，可從 ${escapeHtml(dictionaryBaseJobName(unresolvedScope.profile?.jobName||'目前職業'))} 字典確認：</span><input class="battle-unresolved-input" list="battle-unresolved-list-${index}" placeholder="輸入／選擇正式技能名稱"><datalist id="battle-unresolved-list-${index}">${unresolvedNames.map(n=>`<option value="${escapeHtml(n)}"></option>`).join('')}</datalist><button type="button" class="battle-unresolved-apply">確認名稱</button></span>`
        : '';
      battleTraceRecord('Battle row VM: unresolved dictionary picker evidence text',unresolvedPickerMarkupStartedAt,{rowIndex:index,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION',optionCount:unresolvedNames.length});
      const categoryOptionsStartedAt=performance.now();
      const categoryOptions=Object.entries(BATTLE_SOURCE_CATEGORIES).map(([key,label])=>`<option value="${key}" ${category===key?'selected':''}>${escapeHtml(label)}</option>`).join('');
      battleTraceRecord('Battle row VM: category/status evidence text',categoryOptionsStartedAt,{rowIndex:index,maxDamageDependency:'STATIC_FOR_BATTLE_SESSION'});
      const obsCount=Number(row.nameResolution?.independentImageCount||row.nameResolution?.observationCount||0);
      const observed=obsCount>1?`${obsCount} 張獨立截圖名稱證據`:'';
      const qualityBadge=nameQuality?`<span class="battle-name-confidence ${nameQuality.cls}" title="${escapeHtml(nameQuality.title||'')}">${escapeHtml(nameQuality.text)}</span>`:'';
      const officialLock=mOfficialLocked?'<span class="battle-msm-lock" title="已命中 MapleStory M 實機正式名稱；一般 OCR／PC 候選已隱藏，仍可用鉛筆手動修正">M 正式 🔒</span>':'';
      const officialConflict=row.msmOfficialConflict
        ? `<span class="battle-msm-conflict"><b>⚠ 正式名稱衝突</b><span>字典：${escapeHtml(row.msmOfficialConflict.officialName)} ／ ${escapeHtml(row.msmOfficialConflict.source)}：${escapeHtml(row.msmOfficialConflict.evidenceName)}（${Number(row.msmOfficialConflict.independentImageCount||0)} 張獨立截圖）</span><button type="button" class="battle-msm-use-evidence">採用圖片證據</button></span>`
        : '';
      const cumulativeEstimateText=row.cumulativeEstimated
        ? (row.cumulativeSource==='Share×Total'?' · 由占比×總傷害估算':' · 由 Avg×Hits 補強')
        : '';
      const effectEvidenceStartedAt=performance.now();
      const fx=a.skillEffect||battleTraceSync('Battle row VM: skill-data / effect lookup',()=>battleSkillEffectSnapshot(row,{rowIndex:index}),{rowIndex:index,maxDamageDependency:'DYNAMIC_WITH_MAX_DAMAGE'});
      const effectHtml=fx&&fx.tags?.length
        ? `<span class="battle-effect-line"><b>已知戰鬥效果</b>${fx.tags.map(t=>`<em>${escapeHtml(t)}</em>`).join('')}${fx.defense?.effectiveCap?`<em>預測有效上限 ${escapeHtml(formatBattleDamage(fx.defense.effectiveCap))}</em>`:''}</span>`
        : '';
      battleTraceRecord('Battle row VM: skill-effect evidence text',effectEvidenceStartedAt,{rowIndex:index,maxDamageDependency:'DYNAMIC_WITH_MAX_DAMAGE'});

      const preparationMs=performance.now()-preparationStartedAt;
      battleTraceRecord('Battle row model/view-model preparation',preparationStartedAt,{rowIndex:index,displayName,canonicalSkillName:String(row.battleCanonicalName||row.canonicalSkillName||'')});
      const markupStartedAt=performance.now();
      div.innerHTML=`<input type="radio" name="battleSkillRow" value="${index}" ${battleSelectedIndex===index?'checked':''}>
        <div class="battle-row-main"><span class="battle-name-line"><strong>#${index+1} ${escapeHtml(displayName)}</strong>&nbsp;${mOfficialLocked?officialLock:`<span class="battle-name-confidence ${conf.cls}">${escapeHtml(conf.text)}</span>${qualityBadge}`}<button type="button" class="battle-name-edit" title="確認／修正名稱；確認後會依技能圖示記在此瀏覽器" aria-label="確認或修正技能名稱">✎</button></span>${officialConflict}${suggestion}${ocrSuggestion}${memoryConflict}${dictionarySuggestions}${familyPicker}${unresolvedTop}${unresolvedPicker}<small class="battle-row-primary-metrics">${shareText}累積 ${formatBattleDamage(row.cumulative)}${cumulativeEstimateText}</small><details class="battle-row-details"><summary>數值與證據</summary><span>Min ${formatBattleDamage(row.min)} · Max ${formatBattleDamage(row.max)} · ${avgText}${middleText}</span>${sourceCount>1||observed?`<span>${sourceCount>1?`${sourceCount} 張截圖重疊去重`:''}${sourceCount>1&&observed?' · ':''}${observed}</span>`:''}${effectHtml}</details></div>
        <span class="battle-row-meta">${Number.isFinite(row.hits)?`${Math.round(row.hits).toLocaleString('zh-TW')} 段`:''}</span>
        <span class="battle-row-side"><label class="battle-category-wrap"><span>類型</span><select class="battle-category-select" aria-label="傷害來源分類">${categoryOptions}</select></label>${researchTag}<span class="battle-row-badge ${a.state}">${escapeHtml(a.label)}</span></span>`;
      const markupAndDetachedCommitMs=performance.now()-markupStartedAt;
      battleTraceRecord('Battle row HTML/string + detached innerHTML commit',markupStartedAt,{rowIndex:index,displayName});
      const bindingStartedAt=performance.now();
      // C3-R1: calibration is chosen automatically from the saved no-burst baseline.
      // Row selection is no longer a player-facing calibration control.
      div.querySelector('.battle-name-edit')?.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation(); editBattleRowName(index); });
      div.querySelector('.battle-msm-use-evidence')?.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation(); if (acceptBattleMSMOfficialConflictEvidence(index)) { renderBattleRows(); renderBattleResearchSummary(); renderBattleSessionSummary(); updateBattleDictionaryStatus(); } });
      div.querySelector('.battle-name-confirm')?.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation(); confirmBattleNameSuggestion(index); });
      div.querySelector('.battle-ocr-name-confirm')?.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation(); confirmBattleOcrNameSuggestion(index); });
      div.querySelectorAll('.battle-dict-name-confirm').forEach(btn=>btn.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation(); const ci=Number(btn.dataset.dictIndex||0); if (applyBattleDictionaryCandidate(index,ci,{auto:false})) { renderBattleRows(); renderBattleResearchSummary(); renderBattleSessionSummary(); } }));
      div.querySelectorAll('.battle-family-variant').forEach(btn=>btn.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation(); if (applyBattleDictionaryReferenceName(index,btn.dataset.name||'')) { resolveBattleRowsWithDictionary({render:true}); } }));
      div.querySelector('.battle-memory-use-dictionary')?.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation(); if (applyBattleDictionaryCandidate(index,0,{auto:false})) { renderBattleRows(); renderBattleResearchSummary(); renderBattleSessionSummary(); } });
      div.querySelector('.battle-memory-keep')?.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation(); const mem=row.memoryConflict?.memory; if (!mem?.name) return; row.manualName=mem.name; row.dictionaryName=null; row.category=row.manualCategory||mem.category||row.category||'class'; row.memoryConflict=null; row.nameResolution={...(row.nameResolution||{}),source:'user-memory',level:'high',consistency:'reconfirmed',score:1,anomaly:battleNameAnomaly(mem.name)}; rememberBattleSourceName(row,mem.name,row.category,{origin:'user-reconfirm'}); refreshBattleResearchPriorities(); renderBattleRows(); renderBattleResearchSummary(); renderBattleSessionSummary(); });
      div.querySelector('.battle-memory-forget')?.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation(); forgetBattleNameMemoryForRow(row); row.manualName=null; row.dictionaryName=null; row.memoryConflict=null; row.userMemoryCandidate=null; resolveBattleRowsWithDictionary({render:true}); });
      div.querySelectorAll('.battle-unresolved-quick').forEach(btn=>btn.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation(); if (applyBattleDictionaryReferenceName(index,btn.dataset.name||'')) { resolveBattleRowsWithDictionary({render:true}); } }));
      div.querySelector('.battle-unresolved-apply')?.addEventListener('click',ev=>{ ev.preventDefault(); ev.stopPropagation(); const input=div.querySelector('.battle-unresolved-input'); if (applyBattleDictionaryReferenceName(index,input?.value||'')) { resolveBattleRowsWithDictionary({render:true}); } else if (input) { input.setCustomValidity('請從目前職業技能字典選擇有效名稱'); input.reportValidity(); input.setCustomValidity(''); } });
      div.querySelector('.battle-category-select')?.addEventListener('change',ev=>setBattleRowCategory(index,ev.target.value));
      const bindingAndLookupMs=performance.now()-bindingStartedAt;
      battleTraceRecord('Battle row detached control lookup/query + event listener binding',bindingStartedAt,{rowIndex:index,displayName});
      const domInsertionStartedAt=performance.now();
      els.battleRows.appendChild(div);
      if (row) {
        const edit=document.createElement('div'); edit.className='manual-battle-row-editor';
        const val=k=>row.activeCells?.[k]?.availability==='KNOWN'?row.activeCells[k].value:(Number.isFinite(Number(row[k]))?row[k]:'');
        edit.innerHTML=`<label>名稱 <input data-mb-name value="${escapeHtml(row.displaySkillName||row.name||'')}"></label><label>正式技能 <input data-mb-canonical value="${escapeHtml(row.battleCanonicalName||'')}"></label><button type="button" data-mb-clear>清除身份</button>${['damageShare','min','avg','max','hits','uses'].map(k=>`<label>${({damageShare:"傷害占比 (%)",min:"最低傷害",avg:"平均傷害",max:"最高傷害",hits:"攻擊段數",uses:"施放次數"})[k]}<input data-mb-num="${k}" type="number" value="${val(k)}"></label>`).join('')}<button type="button" data-mb-delete>刪除列</button>`;
        edit.querySelectorAll('[data-mb-num]').forEach(input=>input.addEventListener('input',e=>{updateManualBattleRow(row,e.target.dataset.mbNum,e.target.value);const valid=validManualBattleRow(row);e.target.setCustomValidity(valid?'':'請輸入有效的傷害占比、Min、Avg、Max（Min ≤ Avg ≤ Max，且不可為負）');requestHexaEfficiencyRefresh();rerenderComparisonResultsIfVisible();}));
        edit.querySelector('[data-mb-name]').addEventListener('input',e=>{const prior=row.displaySkillName||row.name||'';row.identityHistory=[...(row.identityHistory||[]),...(prior?[{kind:'BATTLE_RAW_NAME_HISTORY',value:prior,provenance:row.manualName?'MANUAL_CONFIRMED':'BATTLE_OCR'}]:[])];row.name=e.target.value;row.displaySkillName=e.target.value;row.manualName=e.target.value;r5ReviseLiveBattleSession('MANUAL_RAW_NAME_EDIT');});
        edit.querySelector('[data-mb-canonical]').addEventListener('change',e=>{setManualBattleCanonical(row,e.target.value);renderBattleRows();});
        edit.querySelector('[data-mb-clear]').addEventListener('click',()=>{setManualBattleCanonical(row,'');renderBattleRows();});
        edit.querySelector('[data-mb-delete]').addEventListener('click',()=>{battleParsedRows=battleParsedRows.filter(x=>x!==row);battleSessionInfo.rows=battleParsedRows;r5ReviseLiveBattleSession('MANUAL_ROW_DELETED');renderBattleRows();rerenderComparisonResultsIfVisible();});
        div.appendChild(edit);
      }
      const domInsertionMs=performance.now()-domInsertionStartedAt;
      battleTraceRecord('Battle row DOM insertion',domInsertionStartedAt,{rowIndex:index,displayName});
      rowRenderBatch.preparationMs+=preparationMs;
      rowRenderBatch.markupAndDetachedCommitMs+=markupAndDetachedCommitMs;
      rowRenderBatch.bindingAndLookupMs+=bindingAndLookupMs;
      rowRenderBatch.domInsertionMs+=domInsertionMs;
      battleTraceBattleRowRender({rowIndex:index,displayName,canonicalSkillName:String(row.battleCanonicalName||row.canonicalSkillName||''),rowPreparationMs:preparationMs,markupGenerationMs:markupAndDetachedCommitMs,bindingMs:bindingAndLookupMs,domInsertionMs,layoutMs:0,layoutReadCount:0,totalElapsedMs:performance.now()-rowStartedAt});
    });
    if (battlePerformanceTrace) {
      const rows=[...battlePerformanceTrace.battleRowRender].sort((a,b)=>b.totalElapsedMs-a.totalElapsedMs);
      battlePerformanceTrace.battleRowRenderSummary={
        rendererArchitecture:'per-row detached div markup; no full-list HTML string; control queries/listener binding occur before appendChild',
        allRowPreparationMs:rowRenderBatch.preparationMs,
        allRowMarkupAndDetachedCommitMs:rowRenderBatch.markupAndDetachedCommitMs,
        allRowBindingAndLookupMs:rowRenderBatch.bindingAndLookupMs,
        allRowDomInsertionMs:rowRenderBatch.domInsertionMs,
        layoutMs:rowRenderBatch.layoutMs,
        layoutReadCount:rowRenderBatch.layoutReadCount,
        postInsertQueryCount:0,
        postInsertAttributeClassUpdates:0,
        slowestRows:rows.slice(0,10)
      };
    }
    if (refreshHexa) requestHexaEfficiencyRefresh();
    else battleTraceCounter('deferredPostListHexaRefreshes');
    } finally {
      endBattleRenderContext(renderContextHandle);
    }
  }

  function formatBattleDamage(v) {
    if (v===null || v===undefined || v==='') return '—';
    const n=Number(v);
    if (!Number.isFinite(n)) return '—';
    if (Math.abs(n)>=1e9) return `${(n/1e9).toFixed(2)}B`;
    if (Math.abs(n)>=1e6) return `${(n/1e6).toFixed(2)}M`;
    return Math.round(n).toLocaleString('zh-TW');
  }

  function battleStructuredHeaderFastPathMeta(structuredMeta) {
    const meta=mergeBattleMetaEvidence({},structuredMeta);
    const sec=battleTimeToSeconds(meta?.battleTime);
    const total=Number(meta?.totalDamage),dps=Number(meta?.dps);
    const ok=Boolean(
      Number.isFinite(sec)&&sec>0&&
      Number.isFinite(total)&&total>0&&
      Number.isFinite(dps)&&dps>0&&
      meta?.metadataConstraintResolved===true&&
      meta?.metadataAbsoluteScaleAmbiguous!==true
    );
    return {ok,meta};
  }

  function battleHeaderAlignToReference(value,reference,tolerance=0.05) {
    const v=Number(value),ref=Number(reference);
    if(!(Number.isFinite(v)&&v>0&&Number.isFinite(ref)&&ref>0))return {ok:false,value:null,diff:Infinity,shift:0};
    let best={value:v,diff:relativeDiff(v,ref),shift:0};
    for(const shift of [-3,-2,-1,1,2,3]) {
      const candidate=v*Math.pow(1000,shift),diff=relativeDiff(candidate,ref);
      if(diff<best.diff)best={value:candidate,diff,shift};
    }
    return {...best,ok:best.diff<=tolerance};
  }

  // P-OCR4：同一側的第 1 張完整 Header 已提供可信 session anchor 後，後續頁面不必因
  // 結構化 ROI 少一個欄位就立刻重跑整個面板 OCR。
  // P-OCR5：若「時間 + Total」或「時間 + DPS」以更嚴格容差與 reference 明確一致，
  // 允許把第三個衝突欄位視為單一 OCR outlier；這等價於原本允許該欄缺失，但不會放寬 mixed-session guard。
  function battleStructuredHeaderReferenceFastPathMeta(structuredMeta,referenceMeta) {
    const ref={...(referenceMeta||{})};
    const refSec=battleTimeToSeconds(ref.battleTime),refTotal=Number(ref.totalDamage),refDps=Number(ref.dps);
    if(!(Number.isFinite(refSec)&&refSec>0&&Number.isFinite(refTotal)&&refTotal>0&&Number.isFinite(refDps)&&refDps>0))return {ok:false,reason:'reference-incomplete'};
    if(ref.metadataAbsoluteScaleAmbiguous===true)return {ok:false,reason:'reference-scale-ambiguous'};

    const st=structuredMeta||{};
    const stTime=st.battleTimeToken?.text||st.battleTime||'';
    const stSec=battleTimeToSeconds(stTime);
    const stTotal=st.totalDamageToken?.value??st.totalDamage;
    const stDps=st.dpsToken?.value??st.dps;
    const evidence=[];
    let present=0,agree=0,damageAgree=0;
    let timeAgree=false,totalAgree=false,dpsAgree=false;
    let totalAligned=null,dpsAligned=null;

    if(Number.isFinite(stSec)&&stSec>0) {
      present++;
      timeAgree=Math.abs(stSec-refSec)<=1;
      evidence.push({field:'time',ok:timeAgree,value:stSec,reference:refSec});
      if(timeAgree)agree++;
    }
    if(Number.isFinite(Number(stTotal))&&Number(stTotal)>0) {
      present++;
      totalAligned=battleHeaderAlignToReference(stTotal,refTotal,0.04);
      totalAgree=totalAligned.ok;
      evidence.push({field:'totalDamage',ok:totalAgree,value:totalAligned.value,reference:refTotal,diff:totalAligned.diff,shift:totalAligned.shift});
      if(totalAgree){agree++;damageAgree++;}
    }
    if(Number.isFinite(Number(stDps))&&Number(stDps)>0) {
      present++;
      dpsAligned=battleHeaderAlignToReference(stDps,refDps,0.05);
      dpsAgree=dpsAligned.ok;
      evidence.push({field:'dps',ok:dpsAgree,value:dpsAligned.value,reference:refDps,diff:dpsAligned.diff,shift:dpsAligned.shift});
      if(dpsAgree){agree++;damageAgree++;}
    }

    // 一般 reference-assisted：至少兩個獨立訊號一致，且至少一個是傷害量級。
    let outlierField='';
    const conflicts=present-agree;
    let safe=conflicts===0&&agree>=2&&damageAgree>=1;

    // P-OCR5：只允許「時間一致 + 一個傷害欄高度一致」時忽略另一個傷害欄的單一衝突。
    // 這個門檻比一般 fast path 更嚴格：damage diff <= 2%，且 reference 自身 Total/Time 與 DPS 必須互相一致。
    const refDerivedDps=refTotal/refSec;
    const refInternallyConsistent=relativeDiff(refDerivedDps,refDps)<=0.03;
    if(!safe&&present>=3&&timeAgree&&refInternallyConsistent) {
      const tightTotal=Boolean(totalAligned&&totalAligned.diff<=0.02);
      const tightDps=Boolean(dpsAligned&&dpsAligned.diff<=0.02);
      if(tightTotal&&!dpsAgree) { safe=true; outlierField='dps'; }
      else if(tightDps&&!totalAgree) { safe=true; outlierField='totalDamage'; }
    }

    if(!safe) {
      if(Number.isFinite(stSec)&&stSec>0&&!timeAgree)return {ok:false,reason:'time-conflict',evidence};
      if(Number.isFinite(Number(stTotal))&&Number(stTotal)>0&&!totalAgree)return {ok:false,reason:'total-conflict',evidence};
      if(Number.isFinite(Number(stDps))&&Number(stDps)>0&&!dpsAgree)return {ok:false,reason:'dps-conflict',evidence};
      return {ok:false,reason:'insufficient-structured-evidence',evidence};
    }

    const meta={...ref,
      battleTime:String(ref.battleTime||''),
      totalDamage:refTotal,
      dps:refDps,
      structuredMeta:st,
      metadataReferenceAssisted:true,
      metadataReferenceOutlierField:outlierField||null,
      metadataReferenceEvidence:evidence,
      metadataConstraintResolved:true,
      metadataAbsoluteScaleAmbiguous:false
    };
    return {ok:true,meta,reason:outlierField?'reference-assisted-outlier':'reference-assisted',outlierField,evidence};
  }

  // P-OCR9：先收集同一側所有圖片的 structured Header ROI，再嘗試建立 group-level session anchor。
  // P-OCR18：DPS 本質上是 Total / Time 的衍生值。若 3+ 張圖片都直接讀到一致的 Time + Total，
  // 且至少一張 Total 帶明確單位、所有明確單位欄都不需要跨 1000 倍校正、總傷害共識非常緊密，
  // 則不再要求另一個容易誤讀的 DPS 小格做重複確認。
  // 若達不到這組更嚴格的雙欄冗餘門檻，仍維持原本「至少一個 DPS 與 Total/Time 相符」的 guard。
  function battleStructuredHeaderGroupFastPathMeta(runImages) {
    const items=(runImages||[]).map((item,index)=>({index,meta:item?.structuredMeta||null}));
    if(items.length<2)return {ok:false,reason:'group-too-small'};
    const entries=[];
    for(const item of items){
      const st=item.meta||{};
      const sec=battleTimeToSeconds(st.battleTimeToken?.text||st.battleTime||'');
      const totalToken=st.totalDamageToken||null;
      const dpsToken=st.dpsToken||null;
      const total=Number(totalToken?.value??st.totalDamage);
      const dps=Number(dpsToken?.value??st.dps);
      if(!(Number.isFinite(sec)&&sec>0))return {ok:false,reason:`image-${item.index+1}-time-missing`};
      if(!(Number.isFinite(total)&&total>0))return {ok:false,reason:`image-${item.index+1}-total-missing`};
      entries.push({index:item.index,st,sec,total,dps,totalToken,dpsToken});
    }
    const secs=entries.map(x=>x.sec).sort((a,b)=>a-b);
    const sec=secs[Math.floor(secs.length/2)];
    if(entries.some(x=>Math.abs(x.sec-sec)>1))return {ok:false,reason:'group-time-conflict'};

    // 絕對量級 anchor 優先採用有單位的 Total；若沒有，才採用有單位的 DPS×Time。
    const totalAnchors=entries.filter(x=>x.totalToken?.unitKnown).map(x=>x.total);
    const dpsAnchors=entries.filter(x=>x.dpsToken?.unitKnown&&Number.isFinite(x.dps)&&x.dps>0).map(x=>x.dps*sec);
    const anchors=totalAnchors.length?totalAnchors:dpsAnchors;
    if(!anchors.length)return {ok:false,reason:'group-scale-ambiguous'};

    let best=null;
    for(const ref of anchors){
      const aligned=entries.map(x=>battleHeaderAlignToReference(x.total,ref,0.025));
      if(aligned.some(x=>!x.ok))continue;
      const score=aligned.reduce((sum,x)=>sum+x.diff,0);
      if(!best||score<best.score)best={ref,aligned,score};
    }
    if(!best)return {ok:false,reason:'group-total-conflict'};
    const alignedTotals=best.aligned.map(x=>x.value).sort((a,b)=>a-b);
    const total=alignedTotals[Math.floor(alignedTotals.length/2)];
    const derivedDps=total/sec;

    let dpsAgree=0;
    const evidence=[];
    for(let i=0;i<entries.length;i++){
      const e=entries[i],ta=best.aligned[i];
      let dpsEvidence={present:false,ok:false,value:null,diff:Infinity,shift:0};
      if(Number.isFinite(e.dps)&&e.dps>0){
        const da=battleHeaderAlignToReference(e.dps,derivedDps,0.06);
        dpsEvidence={present:true,ok:da.ok,value:da.value,diff:da.diff,shift:da.shift};
        if(da.ok)dpsAgree++;
      }
      evidence.push({imageIndex:e.index,time:{ok:Math.abs(e.sec-sec)<=1,value:e.sec,reference:sec},totalDamage:{ok:ta.ok,value:ta.value,reference:total,diff:ta.diff,shift:ta.shift},dps:dpsEvidence});
    }
    const unitKnownTotalCount=entries.filter(x=>x.totalToken?.unitKnown).length;
    const knownUnitScaleConflict=entries.some((x,i)=>x.totalToken?.unitKnown&&best.aligned[i]?.shift!==0);
    const tightTotalConsensus=entries.length>=3 && unitKnownTotalCount>=1 && !knownUnitScaleConflict && best.aligned.every(x=>x.ok&&x.diff<=0.015);
    const derivedDpsAnchor=(dpsAgree<1&&tightTotalConsensus);
    if(dpsAgree<1&&!derivedDpsAnchor)return {ok:false,reason:'group-dps-unconfirmed',evidence,candidate:{sec,total,derivedDps,evidence,unitKnownTotalCount}};

    const meta={
      battleTime:`${String(Math.floor(sec/60)).padStart(2,'0')}:${String(sec%60).padStart(2,'0')}`,
      totalDamage:total,
      dps:derivedDps,
      metadataConstraintDiff:0,
      metadataConstraintResolved:true,
      metadataAbsoluteScaleAmbiguous:false,
      metadataGroupStructuredAnchor:true,
      metadataGroupDerivedDpsAnchor:derivedDpsAnchor,
      metadataGroupDpsDirectConfirmations:dpsAgree,
      metadataGroupUnitKnownTotalCount:unitKnownTotalCount,
      metadataGroupStructuredEvidence:evidence,
      totalDamageSource:'group structured header consensus',
      dpsSource:derivedDpsAnchor?'group structured Total / Time (redundant Time+Total anchor)':'group structured Total / Time'
    };
    return {ok:true,meta,evidence,reason:derivedDpsAnchor?'group-structured-derived-dps-anchor':'group-structured-anchor'};
  }

  async function recognizeBattleFullHeaderText(w,item,imageIndex,imageCount,reason='reference') {
    battleImage=item?.img||battleImage;
    const panel=item?.panel||null;
    const canvas=makeBattleOCRCanvas(panel);
    if (!canvas) throw new Error('無法建立戰鬥分析 OCR 圖片。');
    await w.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'});
    const ret=await battleTraceRecognize('general',`header OCR full-text (${reason})`,()=>w.recognize(canvas),{imageIndex,imageCount,reason});
    const text=ret.data.text||'';
    const fullMeta=battleTraceSync('header parse',()=>parseBattleSessionMeta(text),{imageIndex,imageCount,reason});
    item.rawText=text;
    item.fullHeaderOCRUsed=true;
    item.fullHeaderOCRReason=reason;
    battleTraceCounter('headerFullTextRuns');
    if (reason!=='reference') battleTraceCounter('headerFullTextFallbacks');
    return fullMeta;
  }

  async function recognizeBattleAnalysis() {
    if (!jobSelectionReady()) { setBattleStatus('請先在頁面上方選擇職業，再開始戰鬥分析。','warn'); return; }
    if (!battleImages.length || battleRecognitionRunning) return;
    const storage=window.GMSMPlayerStorageV01;
    if(!battlePairWorkflowRunning && storage?.whenReady && !storage.isReady?.()){
      setBattleStatus('正在同步角色存檔與六轉資料，完成後會自動開始辨識…','working');
      await storage.whenReady();
      if (!battleImages.length || battleRecognitionRunning) return;
    }
    beginBattlePerformanceTrace(battleImages.length);
    const runSerial=++battleRecognitionRunSerial;
    const datasetRevision=battleDatasetRevision;
    const runImages=[...battleImages];
    setBattleRecognitionBusy(true);
    try {
      activeOCRMode='battle';
      battleTraceStage('Tesseract general worker initialization',0);
      const w=await ensureWorker();
      assertBattleRunCurrent(runSerial,datasetRevision);
      // v0.16.35：先完成所有截圖的 Header metadata，再做多圖共識；確認 Session 後才開始技能列 OCR。
      // P-OCR9 / P-OCR18：Header 改成兩階段。第一階段只做便宜的 structured ROI；若整組圖片可形成
      // 強 Time + Total 共識（或另有 DPS 直接確認），就直接建立 group session anchor，不跑全文 Header OCR。
      // 若 group anchor 不成立，第二階段原封不動回到 P-OCR8 的 per-image fast path / reference fallback。
      // P-OCR60 first localizes all three images and then, only on the strict dual-Sia path,
      // runs the 9 structured Header ROIs as three existing-worker lanes. Other routes and any
      // secondary-worker init failure keep the exact original sequential Header implementation.
      for (let i=0;i<runImages.length;i++) {
        assertBattleRunCurrent(runSerial,datasetRevision);
        const item=runImages[i];
        battlePerformanceTrace.currentContext={imageIndex:i,imageCount:runImages.length,imageName:item.name};
        battleActiveFileIndex=i; battleImage=item.img; item.status='working';
        renderBattleFileList(); drawBattlePreview();
        battleTraceStage('header structured OCR',0.02+0.12*(i/Math.max(1,runImages.length)),{imageIndex:i,imageCount:runImages.length,imageName:item.name});
        const panel=battleTraceSync('panel/table localization',()=>detectBattlePanel(battleImage));
        item.normalization=battleTraceSync('normalization / scaling',()=>battlePanelNormalizationInfo(battleImage,panel));
        item.panel=panel;
        item.detectedBands=panel?battleTraceSync('row-band detection',()=>detectBattleRowBands(battleImage,panel)):[];
      }
      let pocr60Header={used:false,metas:null};
      try { pocr60Header=await battleTraceAwait('header structured OCR',()=>battlePocr60HeaderTripleProduction(w,runImages)); }
      catch (_) { battleTraceCounter('pocr60HeaderTripleSequentialFallbackRuns'); pocr60Header={used:false,metas:null}; }
      for (let i=0;i<runImages.length;i++) {
        assertBattleRunCurrent(runSerial,datasetRevision);
        const item=runImages[i];
        battlePerformanceTrace.currentContext={imageIndex:i,imageCount:runImages.length,imageName:item.name};
        battleActiveFileIndex=i; battleImage=item.img;
        let structuredMeta=pocr60Header.used?pocr60Header.metas?.[i]:null;
        let headerElapsed=Number(structuredMeta?.pocr60ElapsedMs||0);
        if(!pocr60Header.used) {
          const startedAt=performance.now();
          structuredMeta=item.panel?await battleTraceAwait('header structured OCR',()=>recognizeBattleStructuredMeta(w,item.panel)):null;
          headerElapsed=performance.now()-startedAt;
        }
        item.structuredMeta=structuredMeta;
        item.structuralDebug=[`[Header ROI] ${(structuredMeta?.debug||[]).join(' | ')||'無結構化 metadata'}`];
        item.performanceTrace={...(item.performanceTrace||{}),imageIndex:i,imageName:item.name,headerStructuredElapsedMs:headerElapsed,headerElapsedMs:headerElapsed};
        item.status='structured-metadata';
        renderBattleFileList();
      }

      const groupStructuredFast=battleTraceSync('header group structured consensus',()=>battleStructuredHeaderGroupFastPathMeta(runImages));
      if(groupStructuredFast.ok){
        battleTraceCounter('headerGroupStructuredAnchors');
        if(groupStructuredFast.meta?.metadataGroupDerivedDpsAnchor)battleTraceCounter('headerGroupDerivedDpsAnchors');
        for(let i=0;i<runImages.length;i++){
          const item=runImages[i];
          item.rawText='';
          item.fullHeaderOCRUsed=false;
          item.fullHeaderOCRReason='structured-group-anchor';
          battleTraceCounter('headerFullTextSkips');
          item.meta={...groupStructuredFast.meta,structuredMeta:item.structuredMeta,metadataGroupStructuredImageIndex:i};
          if(item.panel)item.meta.mode=detectBattleMode(item.img,item.panel);
          item.status='metadata';
          renderBattleFileList();
        }
      } else {
        for (let i=0;i<runImages.length;i++) {
          assertBattleRunCurrent(runSerial,datasetRevision);
          const item=runImages[i];
          battlePerformanceTrace.currentContext={imageIndex:i,imageCount:runImages.length,imageName:item.name};
          battleActiveFileIndex=i; battleImage=item.img;
          const structuredMeta=item.structuredMeta;
          const fast=battleStructuredHeaderFastPathMeta(structuredMeta);
          const referenceMeta=i>0?runImages[0]?.meta:null;
          const referenceFast=(!fast.ok&&i>0)?battleStructuredHeaderReferenceFastPathMeta(structuredMeta,referenceMeta):{ok:false,reason:'not-needed'};
          let fullMeta={};
          const firstStructuredAnchor=(i===0&&fast.ok);
          const requireFullHeader=(i===0)?!firstStructuredAnchor:(!fast.ok&&!referenceFast.ok);
          let fullElapsed=0;
          if (requireFullHeader) {
            const reason=i===0?'reference':(referenceFast.reason||'structured-incomplete');
            const fullStartedAt=performance.now();
            fullMeta=await recognizeBattleFullHeaderText(w,item,i,runImages.length,reason);
            fullElapsed=performance.now()-fullStartedAt;
            assertBattleRunCurrent(runSerial,datasetRevision);
          } else {
            item.rawText='';
            item.fullHeaderOCRUsed=false;
            item.fullHeaderOCRReason=firstStructuredAnchor?'structured-reference-anchor':(fast.ok?'structured-fast-path':'reference-assisted-fast-path');
            battleTraceCounter('headerFullTextSkips');
            if(firstStructuredAnchor) battleTraceCounter('headerFirstStructuredAnchors');
            if(referenceFast.ok){ battleTraceCounter('headerReferenceAssistedSkips'); if(referenceFast.outlierField)battleTraceCounter('headerReferenceOutlierSkips'); }
          }
          const meta=requireFullHeader?mergeBattleMetaEvidence(fullMeta,structuredMeta):(fast.ok?fast.meta:referenceFast.meta);
          if (item.panel) meta.mode=detectBattleMode(item.img,item.panel);
          item.meta=meta;
          item.performanceTrace={...(item.performanceTrace||{}),headerElapsedMs:Number(item.performanceTrace?.headerStructuredElapsedMs||0)+fullElapsed};
          item.status='metadata';
          renderBattleFileList();
        }
      }

      assertBattleRunCurrent(runSerial,datasetRevision);
      battlePerformanceTrace.currentContext=null;
      battleTraceStage('post processing: header consensus',0.20);
      let metaConsensus=battleTraceSync('header consensus',()=>resolveBattleSessionMetaConsensus(runImages));
      let hardCompatibility=metaConsensus.ok?battleTraceSync('session compatibility',()=>battleHardSessionCompatibility(runImages)):{ok:false,reasons:[]};
      if (!metaConsensus.ok || !hardCompatibility.ok) {
        // Fast path 只在可靠時採用。任何共識／相容性疑慮都讓被略過的頁面回到舊版完整 Header OCR，再重做同一套 guard。
        const skipped=runImages.map((item,index)=>({item,index})).filter(x=>x.item?.fullHeaderOCRUsed===false);
        if (skipped.length) {
          battleTraceStage('header OCR safety fallback',0.20,{fallbackCount:skipped.length});
          for (const {item,index} of skipped) {
            assertBattleRunCurrent(runSerial,datasetRevision);
            battleActiveFileIndex=index; battleImage=item.img;
            const fullMeta=await recognizeBattleFullHeaderText(w,item,index,runImages.length,'consensus-safety-fallback');
            assertBattleRunCurrent(runSerial,datasetRevision);
            item.meta=mergeBattleMetaEvidence(fullMeta,item.structuredMeta);
            if (item.panel) item.meta.mode=detectBattleMode(item.img,item.panel);
          }
          metaConsensus=battleTraceSync('header consensus after full-text fallback',()=>resolveBattleSessionMetaConsensus(runImages));
          hardCompatibility=metaConsensus.ok?battleTraceSync('session compatibility after full-text fallback',()=>battleHardSessionCompatibility(runImages)):{ok:false,reasons:[]};
        }
      }
      if (!metaConsensus.ok) {
        throw new Error(`Battle Session Header 無法形成可靠共識：${metaConsensus.reasons.join('；')}。系統已在技能列 OCR 前停止，避免錯誤 metadata 污染結果。`);
      }
      if (!hardCompatibility.ok) {
        throw new Error(`偵測到圖片可能來自不同 Battle Session：${hardCompatibility.reasons.join('；')}。系統已停止合併，請只上傳同一場戰鬥的截圖。`);
      }

      battlePerformanceTrace.currentContext=null;
      battleTraceStage('row pipeline: global structured OCR',0.20,{imageCount:runImages.length});
      const pocr64GlobalStructured=await battlePocr64PrepareGlobalStructuredRows(w,runImages);
      assertBattleRunCurrent(runSerial,datasetRevision);

      for (let i=0;i<runImages.length;i++) {
        assertBattleRunCurrent(runSerial,datasetRevision);
        const item=runImages[i];
        battlePerformanceTrace.currentContext={imageIndex:i,imageCount:runImages.length,imageName:item.name};
        const imageRowsStartedAt=performance.now();
        battleActiveFileIndex=i; battleImage=item.img; item.status='working';
        renderBattleFileList(); drawBattlePreview();
        battleTraceStage('row pipeline',0.20+0.62*(i/Math.max(1,runImages.length)),{imageIndex:i,imageCount:runImages.length,imageName:item.name});
        const panel=item.panel,bands=item.detectedBands||[],meta=item.meta||{};
        let rows=[], structuralDebug=[...(item.structuralDebug||[])];
        if (panel && bands.length) {
          const rowTotalForReconcile=meta.metadataAbsoluteScaleAmbiguous?null:meta.totalDamage;
          const pocr64Precomputed=Array.isArray(pocr64GlobalStructured?.[i])?pocr64GlobalStructured[i]:null;
          const structured=await battleTraceAwait('per image: row pipeline',()=>recognizeBattleRowsStructurally(w,panel,bands,rowTotalForReconcile,pocr64Precomputed),{imageIndex:i,imageCount:runImages.length,rowCount:bands.length,pocr64Global:!!pocr64Precomputed});
          assertBattleRunCurrent(runSerial,datasetRevision);
          rows=structured.rows; structuralDebug.push(...structured.debug);
        }
        if (!rows.length && !item.rawText && item.fullHeaderOCRUsed===false) {
          // 結構化列 OCR 失敗時，fast-path 頁仍保留舊全文 parser 的安全退路；只在真的需要時才付完整 OCR 成本。
          battleImage=item.img;
          const fullMeta=await recognizeBattleFullHeaderText(w,item,i,runImages.length,'row-parser-fallback');
          assertBattleRunCurrent(runSerial,datasetRevision);
          item.meta=mergeBattleMetaEvidence(fullMeta,item.structuredMeta);
          if (item.panel) item.meta.mode=detectBattleMode(item.img,item.panel);
        }
        if (!rows.length) {
          rows=parseBattleAnalysisText(item.rawText||'');
          structuralDebug.push('[Fallback] 結構化列辨識無結果，改用全文 parser。');
        }
        item.rows=rows; item.structuralDebug=structuralDebug; item.status='done';
        const rowElapsedMs=performance.now()-imageRowsStartedAt;
        item.performanceTrace={...(item.performanceTrace||{}),imageIndex:i,imageName:item.name,rowPipelineElapsedMs:rowElapsedMs,totalElapsedMs:Number(item.performanceTrace?.headerElapsedMs||0)+rowElapsedMs,rowCount:rows.length,bandCount:bands.length};
        renderBattleFileList();
      }
      assertBattleRunCurrent(runSerial,datasetRevision);
      battlePerformanceTrace.currentContext=null;
      battleTraceStage('post processing: absolute-scale consensus',0.84);
      const absoluteScale=battleTraceSync('absolute-scale consensus',()=>resolveBattleSessionAbsoluteScaleFromRows(runImages));
      if(!absoluteScale.ok) {
        throw new Error(`Battle Session 絕對量級無法安全確認：${(absoluteScale.reasons||[]).join('；')}。系統已停止計算覆蓋率，避免把 M/B/T 歧義放大成錯誤結果。`);
      }
      battleTraceSync('numeric-column consensus / metadata finalize',()=>finalizeBattleRowsWithResolvedMetadata(runImages));
      assertBattleRunCurrent(runSerial,datasetRevision);
      battleTraceStage('post processing: cross-image dedupe',0.88);
      battleRowIdSerial=0;
      let merged=battleTraceSync('cross-image dedupe',()=>mergeBattleSessionRows(runImages));
      let pocr26FullFallbackAlready=false;
      const stampMergedSession=()=>{
        merged.sessionId=`ocr_session_${battleDatasetRevision}_${runSerial}`;
        merged.hexaRole='FULL_BURST';
        merged.provenance='BATTLE_OCR';
        merged.absoluteScaleResolution=absoluteScale;
      };
      stampMergedSession();
      if (battleMergedCoverageSuspicious(merged)) {
        const preScope=battleDictionaryScope({caller:'recognizeBattleAnalysis',reason:'P-OCR26 pre-resolver consistency guard',phase:'Battle post-processing'});
        if (battleSelectivePaddleRuntimeEnabled(preScope)) {
          // P-OCR34 row-time PSM6 was deferred, so the pre-resolver full-Paddle
          // safety path must first restore the full PSM6 evidence shape expected
          // by the historical fallback contract.
          battleTraceCounter('namePsm6DeferredRuntimeEnabled');
          battleTraceCounter('namePsm6DeferredFullFallbacks');
          const preFallbackPsm6=battlePsm6DeferredAllSourceTargets(runImages);
          if (battlePerformanceTrace) battlePerformanceTrace.counters.namePsm6DeferredTotalSourceRows=Number(preFallbackPsm6.total||0);
          if (preFallbackPsm6.missing) throw new Error('P-OCR34 pre-resolver safety fallback cannot map every deferred PSM6 source row.');
          const preFallbackTargets=preFallbackPsm6.targets.filter(t=>!t.sourceRow?.nameOnlyDeferredResolved);
          const preFallbackOcr=await recognizeBattleNamesPsm6Deferred(w,preFallbackTargets,preScope);
          assertBattleRunCurrent(runSerial,datasetRevision);
          battleTraceCounter('namePsm6DeferredFallbackSourceOcr',Number(preFallbackOcr.completed||0));
          battleTraceCounter('namePsm6DeferredSourceOcr',Number(preFallbackOcr.completed||0));
          if (!preFallbackOcr.ok) throw new Error('P-OCR34 pre-resolver full-PSM6 safety fallback did not complete.');
          await battleRunFullPaddleSafetyFallback(runImages,preScope,'provisional-session-coverage');
          assertBattleRunCurrent(runSerial,datasetRevision);
          battleRowIdSerial=0;
          merged=battleTraceSync('P-OCR26 pre-resolver full-Paddle fallback remerge',()=>mergeBattleSessionRows(runImages));
          stampMergedSession();
          pocr26FullFallbackAlready=true;
        }
      }
      if (battleMergedCoverageSuspicious(merged)) {
        throw new Error(`解析傷害覆蓋達 ${merged.parsedCoveragePct.toFixed(2)}%，超過單一 Battle Session 合理上限；疑似混入其他場戰鬥或上一輪非同步結果。系統已停止套用 Resolver。`);
      }
      assertBattleRunCurrent(runSerial,datasetRevision);
      const protectedActiveSession=battleSessionHasManualCorrections();
      const previousActiveBattle=protectedActiveSession?{
        session:battleSessionInfo,rows:battleParsedRows,images:battleImages,selected:battleSelectedIndex,
        inferredProfile:battleDictionaryInferredProfile,inferredNamespace:battleDictionaryInferredSharedNamespace,
        calibration:battleCalibration
      }:null;
      battleImages=runImages;
      battleSessionInfo=merged;
      battleParsedRows=merged.rows;
      // Freeze the panel/target context that produced this Battle. Later hypothetical edits (e.g. Max Damage 225M -> 300M)
      // must project the cap from this anchor instead of pretending the historical Battle was already recorded on the new panel.
      stampBattleRecognitionContext(battleSessionInfo);
      battleSessionInfo.capSignal=detectBattleSessionCap(battleParsedRows);
      battleDictionaryInferredSharedNamespace=null;
      battleSelectedIndex=null;
      if (!protectedActiveSession) {
        if (battleCalibrationIsBattleDerived()) setCalibrationValue(null,null);
        if (!els.uncappedMiddle?.value.trim()) battleCalibration=null;
      }

      // 一般模式：Battle Session 完成後立即推定職業並執行字典。
      // 純 OCR 診斷：重新從已保存的 OCR evidence 建立名稱，禁止職業推定、字典、M overlay、名稱記憶與共通名稱庫介入。
      if (battleOcrOnlyMode()) {
        battleDictionaryInferredProfile=null;
        battleDictionaryInferredSharedNamespace=null;
        for (const row of battleParsedRows) {
          row.manualName=null; row.dictionaryName=null; row.dictionaryAccepted=null; row.dictionaryFamilyName=null; row.dictionaryFamilyResolution=null; row.variantPending=false; row.msmOfficialConflict=null; row.memoryConflict=null; row.userMemoryCandidate=null; row.manualCategory=null; row.category='class';
          resolveBattleRowName(row);
          row.dictionaryCandidates=[]; row.dictionaryReferenceCandidates=[]; row.dictionaryExactMatch=false; row.dictionaryAutoReason='ocr-only';
        }
      } else {
        battleTraceStage('post processing: job-scoped dictionary resolver',0.91);
        const selectedJob=String(els.battleDictionaryJob?.value||'');
        // UX5: normal player flow already has an authoritative selected job.
        // Do not spend time running full-job inference unless the hidden debug AUTO mode is explicitly selected.
        battleDictionaryInferredProfile=selectedJob==='__AUTO__'
          ? battleTraceSync('dictionary profile inference',()=>inferBattleDictionaryProfile(battleParsedRows))
          : null;
        const autoScope=battleDictionaryScope({caller:'recognizeBattleAnalysis',reason:'post-OCR job-scoped resolver',phase:'Battle post-processing'});
        if (autoScope.skills.length) {
          battleTraceSync('dictionary resolver',()=>resolveBattleRowsWithDictionary({render:false}));

          // P-OCR27 Stage B/C/D — only the strict dual-Sia workflow arrives here
          // without Paddle evidence. Resolve the provisional Session first, apply
          // the frozen P-OCR25 `uncertain` predicate, then reproduce the *same evidence
          // shape P-OCR25 actually validated*: every raw source image belonging to an
          // uncertain merged row receives Paddle, while non-uncertain merged rows do not.
          // All selected source crops still run in one side-level targeted batch.
          // Mapping/OCR/session failures escalate the whole side to original full Paddle.
          if (battleSelectivePaddleRuntimeEnabled(autoScope) && !pocr26FullFallbackAlready) {
            battleTraceCounter('namePsm6DeferredRuntimeEnabled');
            const provisionalRowCount=battleParsedRows.length;
            const adoptDeferredMerged=(next)=>{
              merged=next;
              stampMergedSession();
              battleSessionInfo=merged;
              battleParsedRows=merged.rows;
              stampBattleRecognitionContext(battleSessionInfo);
              battleSessionInfo.capSignal=detectBattleSessionCap(battleParsedRows);
              battleSelectedIndex=null;
            };

            // Stage 1: the first resolver intentionally sees structured evidence only.
            // Its uncertain rows define the only raw source crops that receive PSM6.
            const noPsm6Scope=battleDictionaryLastScope||autoScope;
            const initialUncertain=[];
            for (let i=0;i<battleParsedRows.length;i++) {
              const feature=battlePaddleSelectiveFeature(battleParsedRows[i],noPsm6Scope);
              if (feature?.uncertain) initialUncertain.push({mergedIndex:i,row:battleParsedRows[i],feature});
            }
            battleTraceCounter('namePsm6DeferredInitialUncertain',initialUncertain.length);

            // P-OCR36 production localization baseline. P-OCR35 proved that the
            // rows outside the initial no-PSM6 uncertain set remain zero-diff after
            // staged PSM6 plus a full-session resolver. Preserve their provisional
            // dictionary state and locally re-resolve only the rows that actually
            // received staged PSM6. Any mapping/localization failure falls back to
            // the original P-OCR34 full staged resolver before acceptance.
            const pocr36InitialKeys=new Set(initialUncertain.map(x=>battleSelectivePaddleSourceMembershipKey(x.row)).filter(Boolean));
            const pocr36ProvisionalRowsByKey=new Map();
            for (const row of battleParsedRows) {
              const key=battleSelectivePaddleSourceMembershipKey(row);
              if (key) pocr36ProvisionalRowsByKey.set(key,row);
            }
            const pocr36ProvisionalScope=noPsm6Scope;
            const pocr36ProvisionalNamespace=battleSelectivePaddleNamespaceIdentity(pocr36ProvisionalScope?.sharedNamespaceInference||battleDictionaryInferredSharedNamespace);

            const allPsm6=battlePsm6DeferredAllSourceTargets(runImages);
            if (battlePerformanceTrace) battlePerformanceTrace.counters.namePsm6DeferredTotalSourceRows=Number(allPsm6.total||0);
            let stagedMappingFailures=Number(allPsm6.missing||0);
            const stagedCoverage=battlePsm6DeferredTargetsForMerged(runImages,initialUncertain);
            stagedMappingFailures+=Number(stagedCoverage.missing||0);
            const stagedTargets=stagedCoverage.targets||[];
            let stagedOcrOk=!stagedMappingFailures && stagedTargets.length===Number(stagedCoverage.expected||0);

            if (stagedOcrOk && stagedTargets.length) {
              const stagedOcr=await recognizeBattleNamesPsm6DeferredEphemeralDual(w,stagedTargets,noPsm6Scope);
              assertBattleRunCurrent(runSerial,datasetRevision);
              stagedOcrOk=Boolean(stagedOcr.ok);
              battleTraceCounter('namePsm6DeferredSourceOcr',Number(stagedOcr.completed||0));
            }
            if (!stagedOcrOk) stagedMappingFailures++;

            let stagedUncertain=[];
            let stagedScope=noPsm6Scope;
            let subsetSafe=false;
            if (!stagedMappingFailures) {
              battleRowIdSerial=0;
              const stagedMerged=battleTraceSync('P-OCR34 staged-PSM6 remerge',()=>mergeBattleSessionRows(runImages));
              if (stagedMerged.rows.length!==provisionalRowCount || battleMergedCoverageSuspicious(stagedMerged)) {
                stagedMappingFailures++;
              } else {
                adoptDeferredMerged(stagedMerged);

                // P-OCR36: project the previously resolved state onto fresh merged
                // rows that did not receive staged PSM6, then re-resolve only the
                // initial uncertain rows using the exact provisional scope/namespace.
                let pocr36MappingFailures=0,pocr36PreservedRows=0,pocr36Localized=null;
                const pocr36FreshByKey=new Map();
                for (const row of battleParsedRows) {
                  const key=battleSelectivePaddleSourceMembershipKey(row);
                  if (!key || pocr36FreshByKey.has(key)) { pocr36MappingFailures++; continue; }
                  pocr36FreshByKey.set(key,row);
                }
                for (const [key,beforeRow] of pocr36ProvisionalRowsByKey.entries()) {
                  const freshRow=pocr36FreshByKey.get(key);
                  if (!freshRow) { pocr36MappingFailures++; continue; }
                  if (!pocr36InitialKeys.has(key)) {
                    battleCopyDictionaryResolutionState(freshRow,beforeRow);
                    pocr36PreservedRows++;
                  }
                }
                const pocr36ExpectedPreserved=Math.max(0,provisionalRowCount-pocr36InitialKeys.size);
                if (pocr36FreshByKey.size!==provisionalRowCount
                    || pocr36InitialKeys.size!==initialUncertain.length
                    || pocr36PreservedRows!==pocr36ExpectedPreserved) pocr36MappingFailures++;

                battleDictionaryLastScope=pocr36ProvisionalScope;
                battleDictionaryInferredSharedNamespace=pocr36ProvisionalScope?.sharedNamespaceInference||null;
                const pocr36CurrentNamespace=battleSelectivePaddleNamespaceIdentity(battleDictionaryInferredSharedNamespace);
                if (pocr36CurrentNamespace!==pocr36ProvisionalNamespace) pocr36MappingFailures++;

                if (!pocr36MappingFailures) {
                  if (pocr36InitialKeys.size) {
                    pocr36Localized=battleTraceSync('P-OCR36 staged localized dictionary re-resolve',()=>resolveBattleRowsWithDictionaryLocalized({targetSourceKeys:pocr36InitialKeys,scope:pocr36ProvisionalScope,render:false}));
                  } else {
                    pocr36Localized={ok:true,targetIndices:[]};
                  }
                  if (!pocr36Localized?.ok || pocr36Localized.targetIndices.length!==pocr36InitialKeys.size) pocr36MappingFailures++;
                }

                // Runtime zero-cost state guard: reinforcement inside the localized
                // resolver still sees the complete Session. Verify that every row we
                // preserved remains equivalent to its pre-staged state. If not, use
                // the full P-OCR34 staged resolver rather than accepting a drift.
                let pocr36StateGuardFailures=0;
                if (!pocr36MappingFailures) {
                  for (const [key,beforeRow] of pocr36ProvisionalRowsByKey.entries()) {
                    if (pocr36InitialKeys.has(key)) continue;
                    const afterRow=pocr36FreshByKey.get(key);
                    if (!afterRow) { pocr36StateGuardFailures++; continue; }
                    if (battlePaddleSelectiveFinalIdentity(beforeRow)!==battlePaddleSelectiveFinalIdentity(afterRow)) { pocr36StateGuardFailures++; continue; }
                    const beforeFeature=battlePaddleSelectiveFeature(beforeRow,pocr36ProvisionalScope);
                    const afterFeature=battlePaddleSelectiveFeature(afterRow,pocr36ProvisionalScope);
                    const beforeAuto=`${beforeFeature?.family?'family':beforeFeature?.decision?.reason||''}|${beforeFeature?.family?'0':beforeFeature?.decision?.accept?'1':'0'}`;
                    const afterAuto=`${afterFeature?.family?'family':afterFeature?.decision?.reason||''}|${afterFeature?.family?'0':afterFeature?.decision?.accept?'1':'0'}`;
                    if (beforeAuto!==afterAuto || Boolean(beforeFeature?.uncertain)!==Boolean(afterFeature?.uncertain)) pocr36StateGuardFailures++;
                  }
                }

                battleTraceCounter('namePsm6StagedLocalizedRuns');
                battleTraceCounter('namePsm6StagedLocalizedPreservedRows',pocr36PreservedRows);
                battleTraceCounter('namePsm6StagedLocalizedMappingFailures',pocr36MappingFailures);
                battleTraceCounter('namePsm6StagedLocalizedStateGuardFailures',pocr36StateGuardFailures);
                if (pocr36CurrentNamespace===pocr36ProvisionalNamespace) battleTraceCounter('namePsm6StagedLocalizedNamespaceReused');
                if (pocr36Localized?.ok) battleTraceCounter('namePsm6StagedLocalizedTargetRows',pocr36Localized.targetIndices.length);

                if (pocr36MappingFailures || pocr36StateGuardFailures) {
                  battleTraceCounter('namePsm6StagedLocalizedFullResolverFallbacks');
                  // Rebuild a clean staged Session before the full fallback so no
                  // partially localized dictionary state can leak into the resolver.
                  battleRowIdSerial=0;
                  const pocr36FallbackMerged=battleTraceSync('P-OCR36 staged localization fallback remerge',()=>mergeBattleSessionRows(runImages));
                  if (pocr36FallbackMerged.rows.length!==provisionalRowCount || battleMergedCoverageSuspicious(pocr36FallbackMerged)) {
                    throw new Error('P-OCR36 staged localization fallback Session consistency guard failed.');
                  }
                  adoptDeferredMerged(pocr36FallbackMerged);
                  battleDictionaryInferredSharedNamespace=null;
                  battleTraceSync('P-OCR36 full-session staged resolver safety fallback',()=>resolveBattleRowsWithDictionary({render:false}));
                  stagedScope=battleDictionaryLastScope||autoScope;
                } else {
                  stagedScope=pocr36ProvisionalScope;
                }

                for (let i=0;i<battleParsedRows.length;i++) {
                  const feature=battlePaddleSelectiveFeature(battleParsedRows[i],stagedScope);
                  if (feature?.uncertain) stagedUncertain.push({mergedIndex:i,row:battleParsedRows[i],feature});
                }
                const initialKeys=initialUncertain.map(x=>battleSelectivePaddleSourceMembershipKey(x.row)).filter(Boolean);
                const stagedKeys=stagedUncertain.map(x=>battleSelectivePaddleSourceMembershipKey(x.row)).filter(Boolean);
                subsetSafe=Boolean(
                  initialKeys.length===initialUncertain.length
                  && stagedKeys.length===stagedUncertain.length
                  && battlePsm6DeferredKeySubset(stagedKeys,initialKeys)
                );
                if (subsetSafe) battleTraceCounter('namePsm6DeferredSubsetSafe');
              }
            }

            // Safety fallback: if deferred mapping/coverage/subset proof fails, add PSM6
            // to every remaining raw source row and reconstruct the exact P-OCR31
            // evidence shape before Selective Paddle. No Paddle work is repeated.
            if (stagedMappingFailures || !subsetSafe) {
              battleTraceCounter('namePsm6DeferredFullFallbacks');
              const completedKeys=new Set(stagedTargets.map(battlePsm6DeferredTargetKey).filter(Boolean));
              const remaining=allPsm6.targets.filter(t=>!completedKeys.has(battlePsm6DeferredTargetKey(t)));
              if (allPsm6.missing) {
                throw new Error('P-OCR34 deferred PSM6 source mapping incomplete; stopped before accepting weakened name evidence.');
              }
              const fallbackOcr=await recognizeBattleNamesPsm6Deferred(w,remaining,noPsm6Scope);
              assertBattleRunCurrent(runSerial,datasetRevision);
              battleTraceCounter('namePsm6DeferredFallbackSourceOcr',Number(fallbackOcr.completed||0));
              battleTraceCounter('namePsm6DeferredSourceOcr',Number(fallbackOcr.completed||0));
              if (!fallbackOcr.ok) throw new Error('P-OCR34 full-PSM6 safety fallback did not cover every remaining source row.');
              battleRowIdSerial=0;
              const fullPsm6Merged=battleTraceSync('P-OCR34 full-PSM6 fallback remerge',()=>mergeBattleSessionRows(runImages));
              if (fullPsm6Merged.rows.length!==provisionalRowCount || battleMergedCoverageSuspicious(fullPsm6Merged)) {
                throw new Error('P-OCR34 full-PSM6 safety fallback Session consistency guard failed.');
              }
              adoptDeferredMerged(fullPsm6Merged);
              battleDictionaryInferredSharedNamespace=null;
              battleTraceSync('P-OCR34 full-PSM6 fallback dictionary re-resolve',()=>resolveBattleRowsWithDictionary({render:false}));
              stagedScope=battleDictionaryLastScope||autoScope;
              stagedUncertain=[];
              for (let i=0;i<battleParsedRows.length;i++) {
                const feature=battlePaddleSelectiveFeature(battleParsedRows[i],stagedScope);
                if (feature?.uncertain) stagedUncertain.push({mergedIndex:i,row:battleParsedRows[i],feature});
              }
            }
            if (battlePerformanceTrace) {
              battlePerformanceTrace.counters.namePsm6DeferredStagedUncertain=stagedUncertain.length;
              battlePerformanceTrace.counters.namePsm6DeferredMappingFailures=stagedMappingFailures;
            }

            // P-OCR27 continues from the staged/full-fallback provisional Session.
            battleTraceCounter('namePaddleSelectiveRuntimeEnabled');
            battleTraceCounter('namePaddleSelectiveProvisionalRows',battleParsedRows.length);
            const uncertain=stagedUncertain;
            battleTraceCounter('namePaddleSelectiveUncertainRows',uncertain.length);
            // P-OCR78-R1 zero-impact audit starts before source mapping so a missing
            // Paddle path is visible instead of silently looking like a speedup.
            battleTraceCounter('pocr78r1AuditRuns');
            battleTraceCounter('pocr78r1UncertainGroups',uncertain.length);

            // P-OCR31 baseline: retain the already-resolved dictionary state for rows
            // that will not receive Paddle, plus the exact provisional scope/namespace.
            const pocr31ProvisionalRowsBySourceKey=new Map();
            for (const row of battleParsedRows) {
              const key=battleSelectivePaddleSourceMembershipKey(row);
              if (key) pocr31ProvisionalRowsBySourceKey.set(key,row);
            }
            // P-OCR82 production candidate: P79/P80/P81 established that, in the
            // strict Sia dual-Battle path, uncertain groups that are already ready before
            // Paddle are resolver-equivalent when their Paddle evidence is omitted. Select
            // only pre-Paddle not-ready groups. This selector uses no post-Paddle answer,
            // skill name, row index, or fixture key. Any selector/key anomaly falls back to
            // the exact legacy P27 all-uncertain target set before OCR begins.
            battleTraceCounter('pocr82SelectorRuns');
            battleTraceCounter('pocr82UncertainGroups',uncertain.length);
            const pocr82PreReady=uncertain.filter(x=>battleRowNameReadyForSkillData(x.row));
            const pocr82PreNotReady=uncertain.filter(x=>!battleRowNameReadyForSkillData(x.row));
            const pocr82ReadyKeys=pocr82PreReady.map(x=>battleSelectivePaddleSourceMembershipKey(x.row));
            const pocr82NotReadyKeys=pocr82PreNotReady.map(x=>battleSelectivePaddleSourceMembershipKey(x.row));
            const pocr82AllKeys=[...pocr82ReadyKeys,...pocr82NotReadyKeys];
            const pocr82KeysSafe=Boolean(
              pocr82AllKeys.length===uncertain.length
              && pocr82AllKeys.every(Boolean)
              && new Set(pocr82AllKeys).size===uncertain.length
            );
            const pocr82CanNarrow=Boolean(pocr82KeysSafe && pocr82PreReady.length>0 && pocr82PreNotReady.length>0);
            const paddleUncertain=pocr82CanNarrow?pocr82PreNotReady:uncertain;
            if (pocr82CanNarrow) battleTraceCounter('pocr82SelectorActive');
            else if (uncertain.length) battleTraceCounter('pocr82SelectorFallbacks');
            battleTraceCounter('pocr82PreReadySkippedGroups',pocr82CanNarrow?pocr82PreReady.length:0);
            battleTraceCounter('pocr82PreNotReadySelectedGroups',paddleUncertain.length);
            battleTraceCounter('pocr82PreReadySkippedSources',pocr82CanNarrow?pocr82PreReady.reduce((n,x)=>n+(Array.isArray(x.row?.sources)?x.row.sources.length:0),0):0);
            const pocr31TargetSourceKeys=new Set(paddleUncertain.map(x=>battleSelectivePaddleSourceMembershipKey(x.row)).filter(Boolean));
            const pocr31ProvisionalScope=battleDictionaryLastScope||stagedScope||autoScope;
            const pocr31ProvisionalNamespace=battleSelectivePaddleNamespaceIdentity(pocr31ProvisionalScope?.sharedNamespaceInference||battleDictionaryInferredSharedNamespace);

            let fallbackReason='';
            const targets=[];
            const targetGroups=[];
            let expectedSourceRows=0;
            for (const entry of paddleUncertain) {
              const coverage=battleSelectivePaddleSourceTargets(runImages,entry.row,entry.mergedIndex);
              expectedSourceRows+=Number(coverage?.expected||0);
              if (!coverage || coverage.missing || coverage.targets.length!==coverage.expected) {
                const miss=Number(coverage?.missing||Math.max(1,Number(coverage?.expected||0)-Number(coverage?.targets?.length||0)));
                fallbackReason=`mapping-failed:merged-${entry.mergedIndex+1}:missing-${miss}`;
                break;
              }
              targetGroups.push({entry,targets:coverage.targets,pocr78r1SourceStart:targets.length});
              targets.push(...coverage.targets);
            }
            if (battlePerformanceTrace) battlePerformanceTrace.counters.namePaddleSelectiveExpectedSourceRows=expectedSourceRows;
            if (fallbackReason) battleTraceCounter('namePaddleSelectiveMappingFailures');
            battleTraceCounter('pocr82PreNotReadySelectedSources',targets.length);
            battleTraceCounter('pocr78r1MappedGroups',targetGroups.length);
            battleTraceCounter('pocr78r1ExpectedSources',expectedSourceRows);
            battleTraceCounter('pocr78r1MappedSources',targets.length);

            // Snapshot pre-Paddle identity only after the normal production mapping
            // has succeeded. Diagnostics never participate in any resolver decision.
            const pocr78r1PreBySourceKey=new Map();
            for (const group of targetGroups) {
              const key=battleSelectivePaddleSourceMembershipKey(group.entry?.row);
              if (!key) { battleTraceCounter('pocr78r1MappingFailures'); continue; }
              pocr78r1PreBySourceKey.set(key,{
                identity:battlePaddleSelectiveFinalIdentity(group.entry.row),
                ready:battleRowNameReadyForSkillData(group.entry.row),
                sourceCount:group.targets.length,
                sourceStart:Number(group.pocr78r1SourceStart||0)
              });
            }

            if (!fallbackReason && targets.length) {
              battleTraceCounter('namePaddleSelectiveTargetedMergedRows',targetGroups.length);
              battleTraceCounter('namePaddleSelectiveTargetedSourceRows',targets.length);
              const targeted=await recognizeBattleNamesPaddleTargeted(targets);
              assertBattleRunCurrent(runSerial,datasetRevision);
              if (!targeted.ok || targeted.packs.length!==targets.length) {
                fallbackReason=targeted.reason||'targeted-paddle-failed';
              } else {
                // A raw crop is allowed to yield no Paddle candidate. Full-Paddle production
                // also tolerates that; safety is decided after the merged Session is rebuilt.
                for (let i=0;i<targets.length;i++) battleApplyPaddlePackToSourceRow(targets[i].sourceRow,targeted.packs[i]);

                battleRowIdSerial=0;
                const targetedMerged=battleTraceSync('P-OCR27 targeted full-source remerge',()=>mergeBattleSessionRows(runImages));
                if (targetedMerged.rows.length!==provisionalRowCount || battleMergedCoverageSuspicious(targetedMerged)) {
                  fallbackReason=`session-consistency:${provisionalRowCount}->${targetedMerged.rows.length}`;
                } else {
                  merged=targetedMerged;
                  merged.sessionId=`ocr_session_${battleDatasetRevision}_${runSerial}`;
                  merged.hexaRole='FULL_BURST';
                  merged.provenance='BATTLE_OCR';
                  merged.absoluteScaleResolution=absoluteScale;
                  battleSessionInfo=merged;
                  battleParsedRows=merged.rows;
                  stampBattleRecognitionContext(battleSessionInfo);
                  battleSessionInfo.capSignal=detectBattleSessionCap(battleParsedRows);
                  battleSelectedIndex=null;

                  // P-OCR31 localized production re-resolve. Preserve non-target rows from
                  // the provisional resolver, reuse the proven-stable namespace/scope, and
                  // only rebuild dictionary candidates/acceptance for targeted merged rows.
                  let pocr31MappingFailures=0,pocr31PreservedRows=0;
                  const currentBySourceKey=new Map();
                  for (const row of battleParsedRows) {
                    const key=battleSelectivePaddleSourceMembershipKey(row);
                    if (key) currentBySourceKey.set(key,row);
                  }
                  for (const [key,provisionalRow] of pocr31ProvisionalRowsBySourceKey.entries()) {
                    const currentRow=currentBySourceKey.get(key);
                    if (!currentRow) { pocr31MappingFailures++; continue; }
                    if (pocr31TargetSourceKeys.has(key)) continue;
                    battleCopyDictionaryResolutionState(currentRow,provisionalRow);
                    pocr31PreservedRows++;
                  }
                  const currentNamespace=battleSelectivePaddleNamespaceIdentity(pocr31ProvisionalScope?.sharedNamespaceInference||battleDictionaryInferredSharedNamespace);
                  let localized={ok:false,targetIndices:[],reason:'mapping'};
                  if (!pocr31MappingFailures && currentNamespace===pocr31ProvisionalNamespace) {
                    localized=battleTraceSync('P-OCR31 targeted localized dictionary re-resolve',()=>resolveBattleRowsWithDictionaryLocalized({targetSourceKeys:pocr31TargetSourceKeys,scope:pocr31ProvisionalScope,render:false}));
                  }
                  battleTraceCounter('namePaddleSelectiveLocalizedReresolveRuns');
                  battleTraceCounter('namePaddleSelectiveLocalizedPreservedRows',pocr31PreservedRows);
                  battleTraceCounter('namePaddleSelectiveLocalizedMappingFailures',pocr31MappingFailures);
                  if (currentNamespace===pocr31ProvisionalNamespace) battleTraceCounter('namePaddleSelectiveLocalizedNamespaceReused');
                  if (localized.ok) {
                    battleTraceCounter('namePaddleSelectiveLocalizedTargetRows',localized.targetIndices.length);
                    battleTraceCounter('namePaddleSelectiveReresolves');
                  } else {
                    // Resolver-only safety fallback: OCR/Paddle evidence is already complete,
                    // so a localized mapping/scope problem does not justify re-running Paddle.
                    battleTraceCounter('namePaddleSelectiveLocalizedFullResolverFallbacks');
                    battleDictionaryInferredSharedNamespace=null;
                    battleTraceSync('P-OCR31 full-session dictionary resolver safety fallback',()=>resolveBattleRowsWithDictionary({render:false}));
                    battleTraceCounter('namePaddleSelectiveReresolves');
                  }

                  // P-OCR82 zero-OCR runtime guard: every group skipped by the
                  // pre-ready selector must still have exactly its provisional identity and
                  // readiness after the targeted remerge/localized resolver. A failure cannot
                  // be accepted as a speed win; escalate to the existing full-Paddle fallback.
                  if (pocr82CanNarrow) {
                    let pocr82GuardFailures=0;
                    for (const entry of pocr82PreReady) {
                      const key=battleSelectivePaddleSourceMembershipKey(entry.row);
                      const before=key?pocr31ProvisionalRowsBySourceKey.get(key):null;
                      const after=key?currentBySourceKey.get(key):null;
                      if (!before || !after) { pocr82GuardFailures++; continue; }
                      if (battlePaddleSelectiveFinalIdentity(before)!==battlePaddleSelectiveFinalIdentity(after)) { pocr82GuardFailures++; continue; }
                      if (battleRowNameReadyForSkillData(before)!==battleRowNameReadyForSkillData(after)) pocr82GuardFailures++;
                    }
                    if (pocr82GuardFailures) {
                      battleTraceCounter('pocr82SkippedGuardFailures',pocr82GuardFailures);
                      fallbackReason=`pocr82-skipped-state-guard:${pocr82GuardFailures}`;
                    }
                  }

                  // P-OCR78-R1 zero-impact contribution audit. Compare the same
                  // merged source-membership groups before Paddle and after the existing
                  // P27 remerge + P31 resolver. No production state is written here.
                  battleTraceCounter('pocr78r1ContributionGroups',targetGroups.length);
                  for (const group of targetGroups) {
                    const key=battleSelectivePaddleSourceMembershipKey(group.entry?.row);
                    const pre=key?pocr78r1PreBySourceKey.get(key):null;
                    const row=key?currentBySourceKey.get(key):null;
                    if (!pre || !row) { battleTraceCounter('pocr78r1MappingFailures'); continue; }
                    const postIdentity=battlePaddleSelectiveFinalIdentity(row);
                    const postReady=battleRowNameReadyForSkillData(row);
                    if (pre.identity===postIdentity) battleTraceCounter('pocr78r1IdentityUnchanged');
                    else battleTraceCounter('pocr78r1IdentityChanged');
                    if (!pre.ready && postReady) battleTraceCounter('pocr78r1NewlyReady');
                    if (!postReady) battleTraceCounter('pocr78r1PostUnresolved');

                    const finalKey=dictionaryNormalize(row?.canonicalSkillName||row?.dictionaryAccepted?.canonicalSkillName||'');
                    const start=Number(pre.sourceStart||0),count=Number(pre.sourceCount||0);
                    let exactSources=0,bestSourceExact=false;
                    for (let j=0;j<count;j++) {
                      const exact=battlePaddleExactScopedSkill(targeted.packs?.[start+j],pocr31ProvisionalScope);
                      if (finalKey && exact?.skillKey===finalKey) {
                        exactSources++;
                        if (j===0) bestSourceExact=true;
                      }
                    }
                    if (exactSources) {
                      battleTraceCounter('pocr78r1GroupsAnyExactSupport');
                      battleTraceCounter('pocr78r1ExactSourceHits',exactSources);
                      if (bestSourceExact) battleTraceCounter('pocr78r1GroupsBestSourceExact');
                      else battleTraceCounter('pocr78r1GroupsOnlyNonBestExact');
                    }
                  }

                  // IMPORTANT: P-OCR25 proved final zero-diff, not "every uncertain row
                  // becomes canonical". Some selected rows may legitimately remain UNKNOWN
                  // even after full Paddle. Once every source of every uncertain merged row
                  // has been covered, unresolved is diagnostic only, not a reason to spend
                  // another 3 full-image Paddle batches.
                  let unresolved=0,mappingFailures=0;
                  for (const group of targetGroups) {
                    const first=group.targets[0];
                    const row=battleSelectivePaddleFindMergedRowBySource(battleParsedRows,first);
                    if (!row) { mappingFailures++; continue; }
                    const accepted=Boolean(row.canonicalSkillName || row.variantPending || row.dictionaryName || row.dictionaryAccepted);
                    if (!accepted) unresolved++;
                  }
                  if (mappingFailures) {
                    battleTraceCounter('namePaddleSelectiveMappingFailures',mappingFailures);
                    fallbackReason=`post-target-mapping:${mappingFailures}`;
                  } else if (unresolved) {
                    battleTraceCounter('namePaddleSelectivePostTargetUnresolved',unresolved);
                  }
                }
              }
            }

            if (fallbackReason) {
              // P-OCR27 full-Paddle fallback was originally validated with PSM6
              // present on every raw source row. Restore any P-OCR34-deferred PSM6
              // crops before entering that fallback so its evidence contract stays exact.
              const psm6Topup=allPsm6.targets.filter(t=>!t.sourceRow?.nameOnlyDeferredResolved);
              if (psm6Topup.length) {
                battleTraceCounter('namePsm6DeferredFullFallbacks');
                const topupOcr=await recognizeBattleNamesPsm6Deferred(w,psm6Topup,pocr31ProvisionalScope||autoScope);
                assertBattleRunCurrent(runSerial,datasetRevision);
                battleTraceCounter('namePsm6DeferredFallbackSourceOcr',Number(topupOcr.completed||0));
                battleTraceCounter('namePsm6DeferredSourceOcr',Number(topupOcr.completed||0));
                if (!topupOcr.ok) throw new Error('P-OCR34 could not restore full PSM6 evidence before full-Paddle safety fallback.');
              }
              await battleRunFullPaddleSafetyFallback(runImages,autoScope,fallbackReason);
              assertBattleRunCurrent(runSerial,datasetRevision);
              battleRowIdSerial=0;
              merged=battleTraceSync('P-OCR26 full-Paddle fallback remerge',()=>mergeBattleSessionRows(runImages));
              merged.sessionId=`ocr_session_${battleDatasetRevision}_${runSerial}`;
              merged.hexaRole='FULL_BURST';
              merged.provenance='BATTLE_OCR';
              merged.absoluteScaleResolution=absoluteScale;
              if (battleMergedCoverageSuspicious(merged)) {
                throw new Error('P-OCR26 完整 Paddle 安全退路後 Session coverage guard 未通過；已停止套用結果。');
              }
              battleSessionInfo=merged;
              battleParsedRows=merged.rows;
              stampBattleRecognitionContext(battleSessionInfo);
              battleSessionInfo.capSignal=detectBattleSessionCap(battleParsedRows);
              battleDictionaryInferredSharedNamespace=null;
              battleSelectedIndex=null;
              battleTraceSync('P-OCR26 full-Paddle fallback dictionary re-resolve',()=>resolveBattleRowsWithDictionary({render:false}));
              battleTraceCounter('namePaddleSelectiveReresolves');
            }
          }
        } else for (const row of battleParsedRows) { row.dictionaryCandidates=[]; row.dictionaryExactMatch=false; }
      }
      // Resolver work above completed only against the candidate.  Restore the
      // protected active session before any consumer/render refresh, then ask
      // for a whole-session decision; no row-level correspondence is attempted.
      if (protectedActiveSession) {
        const candidate={session:merged,images:runImages};
        battleSessionInfo=previousActiveBattle.session; battleParsedRows=previousActiveBattle.rows; battleImages=previousActiveBattle.images; battleSelectedIndex=previousActiveBattle.selected;
        battleDictionaryInferredProfile=previousActiveBattle.inferredProfile; battleDictionaryInferredSharedNamespace=previousActiveBattle.inferredNamespace; battleCalibration=previousActiveBattle.calibration;
        decideOcrBattleSessionReplacement(candidate);
      }
      if (els.battleRawText) {
        els.battleRawText.textContent=runImages.map((item,i)=>{
          const meta=item.meta||{};
          const p=item.panel;
          const norm=item.normalization;
          const normText=norm?`${norm.sourceWidth}×${norm.sourceHeight} → panel ${Math.round(norm.panelWidth)}px → normalize ${norm.referenceWidth}px (${norm.scale.toFixed(2)}×)`:'?';
          const detector=`[結構偵測] panel=${p?`${Math.round(p.x)},${Math.round(p.y)},${Math.round(p.w)} / confidence ${p.confidence}%`:'NOT_FOUND'} · rows=${item.detectedBands?.length||0} · mode=${meta.mode||'UNKNOWN'}\n[每圖標準化] ${normText}`;
          const totalRepair=meta.totalDamageReconciled?` · totalOCR=${formatBattleDamage(meta.totalDamageOCR)} -> ${formatBattleDamage(meta.totalDamage)} (DPS×Time, 1000^${meta.totalDamageScaleShift})`:'';
          const rowScaleRepair=meta.metadataAbsoluteScaleResolvedByRows?` · absScale=row-share/cumulative 1000^${meta.metadataAbsoluteScaleShift}`:(meta.metadataAbsoluteScaleAmbiguous?' · absScale=AMBIGUOUS':'');
          return `========== 圖片 ${i+1}: ${item.name} ==========\n[Session] time=${meta.battleTime||'?'} total=${Number.isFinite(meta.totalDamage)?formatBattleDamage(meta.totalDamage):'?'} DPS=${Number.isFinite(meta.dps)?formatBattleDamage(meta.dps):'?'} mode=${meta.mode||'?'}${totalRepair}${rowScaleRepair}\n${detector}\n\n[主畫面 OCR／僅供 metadata] \n${item.rawText||'(沒有辨識到文字)'}\n\n[結構化技能列 OCR]\n${(item.structuralDebug||[]).join('\n\n')||'(無)'}`;
        }).join('\n\n');
      }
      els.battleDebugPanel?.classList.remove('hidden');
      battleTraceStage('post processing: canonical projection / rendering',0.95);
      battleTraceSync('canonical projection',()=>syncBattleFormalFields());
      r5ReviseLiveBattleSession('OCR_CANONICAL_PROJECTION');
      const headlessBaseline=Boolean(battlePairWorkflowRunning && battlePairBaselineHeadless);
      if (headlessBaseline) {
        // Baseline in the two-sided workflow is Evidence only and is saved a few
        // milliseconds later. Avoid rendering seven player-facing consumers that
        // are immediately destroyed before Full Burst starts. This preserves all
        // parsed rows, dictionary resolution, formal projection, and save semantics.
        battleTraceCounter('baselineHeadlessConsumerSkips',7);
        battleTraceSync('Battle file-list render (baseline headless)',()=>renderBattleFileList());
        setBattleStatus(`✓ 無增傷基準辨識完成：${runImages.length} 張 → ${battleParsedRows.length} 個傷害來源；正在保存基準並準備完整爆發。`,'ok');
      } else {
        const deferPairConsumers=Boolean(battlePairWorkflowRunning);
        battleTraceSync('Battle diagnostics render',()=>renderBattleNameDiagnostics());
        battleTraceSync('Battle row/list DOM render',()=>renderBattleRows({refreshHexa:!deferPairConsumers}));
        battleTraceSync('Battle session summary render',()=>renderBattleSessionSummary());
        battleTraceSync('HEXA skill-data completeness render',()=>renderBattleResearchSummary());
        battleTraceSync('Battle file-list render',()=>renderBattleFileList());
        battleTraceSync('Battle dictionary status render',()=>updateBattleDictionaryStatus());
        if (deferPairConsumers) {
          // runBattlePairWorkflow performs authoritative dual-status, HEXA, and
          // comparison refreshes immediately after recognizeBattleAnalysis returns.
          // Do not pay for duplicate transient consumers here.
          battleTraceCounter('deferredPairComparisonRefreshes',2);
        } else {
          battleTraceSync('baseline/burst pairing refresh',()=>renderDualBattleStatus());
          rerenderComparisonResultsIfVisible();
        }
        if (battleParsedRows.length) {
          const warnings=[...(merged.compatibility.warnings||[])];
          if (!merged.completeness?.canResearch) warnings.push(merged.completeness.reason);
          const warn=warnings.length?` ⚠ ${warnings.join(' ')}`:'';
          const state=warnings.length?'warn':'ok';
          const scaleNote=merged.absoluteScaleResolution?.changed?` · Header 絕對量級已由技能列共識校正 ×${merged.absoluteScaleResolution.factor}`:'';
          const provisionalNote=Number(merged.provisionalRowsExcluded||0)>0?`另保留 ${merged.provisionalRowsExcluded} 個未達 numeric + name 門檻的 provisional band 於 diagnostics，不計入正式列。`:'';
          setBattleStatus(`✓ Battle Session 完成：${runImages.length} 張 → ${battleParsedRows.length} 個不重複傷害來源，去除 ${merged.duplicatesRemoved} 個跨圖重複列。${provisionalNote}${scaleNote}${warn}`,state);
          const dictScope=battleDictionaryScope({caller:'recognizeBattleAnalysis',reason:'completion status scope label',phase:'Battle completion render'});
          const dictNote=battleOcrOnlyMode()?'目前為純 OCR 診斷：名稱只來自 PP-OCRv5／Tesseract，不使用任何名稱字典或記憶。':(dictScope.skills.length?`技能字典已自動套用：${dictScope.label}。`:'技能字典尚未套用：自動職業證據不足，可手動選職業後重新執行。');
          setBattleCalibrationStatus(`掃描完成。右側依實際累積傷害排序；去重與占比以數值為主。${dictNote}`,'neutral');
        } else {
          setBattleStatus('⚠ OCR 完成，但沒有組出完整技能列。建議保留原圖與 OCR 文字回報。','warn');
          setBattleCalibrationStatus('無可用技能列。','warn');
        }
      }
    } catch (err) {
      if (err?.code!=='BATTLE_RUN_STALE') {
        const current=(datasetRevision===battleDatasetRevision)?battleImages[battleActiveFileIndex]:null;
        if (current) { current.status='error'; current.error=String(err?.message||err); }
        renderBattleFileList();
        setBattleStatus(`Battle Session 辨識失敗：${err?.message||err}`,'danger');
      }
    } finally {
      if (runSerial===battleRecognitionRunSerial) {
        await ensureWorker().then(w=>w.setParameters({tessedit_pageseg_mode:'6',tessedit_char_whitelist:'',preserve_interword_spaces:'1'})).catch(()=>{});
        activeOCRMode='ability';
        setBattleRecognitionBusy(false);
        if (battleImages.length) setActiveBattleFile(Math.min(battleActiveFileIndex,battleImages.length-1));
      }
      const trace=finalizeBattlePerformanceTrace();
      if (trace && els.battleRawText) {
        const rowRender=trace.battleRowRenderSummary;
        const rowRenderSummary=rowRender?`\n\nBattle row/list breakdown:\narchitecture: ${rowRender.rendererArchitecture}\nall-row preparation: ${Number(rowRender.allRowPreparationMs||0).toFixed(1)} ms\nall-row markup + detached innerHTML: ${Number(rowRender.allRowMarkupAndDetachedCommitMs||0).toFixed(1)} ms\nall-row detached lookup + listener binding: ${Number(rowRender.allRowBindingAndLookupMs||0).toFixed(1)} ms\nall-row DOM insertion: ${Number(rowRender.allRowDomInsertionMs||0).toFixed(1)} ms\nlayout reads: ${Number(rowRender.layoutReadCount||0)} · ${Number(rowRender.layoutMs||0).toFixed(1)} ms\npost-insert queries: ${Number(rowRender.postInsertQueryCount||0)} · attribute/class updates: ${Number(rowRender.postInsertAttributeClassUpdates||0)}\nslowest rows:\n${(rowRender.slowestRows||[]).map(x=>`#${Number(x.rowIndex)+1} ${x.canonicalSkillName||x.displayName||'—'}: total ${Number(x.totalElapsedMs||0).toFixed(1)} ms · prep ${Number(x.rowPreparationMs||0).toFixed(1)} · markup ${Number(x.markupGenerationMs||0).toFixed(1)} · bind ${Number(x.bindingMs||0).toFixed(1)} · insert ${Number(x.domInsertionMs||0).toFixed(1)} · layout ${Number(x.layoutMs||0).toFixed(1)}`).join('\n')}`:'';
        const summary=`[Performance Trace]\nTOTAL ${trace.totalElapsedMs.toFixed(1)} ms\n\nper image:\n${trace.images.map(x=>{ const decode=trace.decodeTimings.find(d=>Number(d.imageIndex)===Number(x.imageIndex)); return `${x.imageName}: decode ${Number(decode?.elapsedMs||0).toFixed(1)} ms · total ${Number(x.totalElapsedMs||0).toFixed(1)} ms · header ${Number(x.headerElapsedMs||0).toFixed(1)} ms · rows ${Number(x.rowPipelineElapsedMs||0).toFixed(1)} ms · bands ${x.bandCount||0}`; }).join('\n')}\n\nphases:\n${trace.phases.map(x=>`${x.name}: total ${x.elapsedMs.toFixed(1)} ms · calls ${x.callCount||1} · max ${Number(x.maxSingleCallMs??x.elapsedMs).toFixed(1)} ms`).join('\n')}${rowRenderSummary}\n\ncounters:\n${JSON.stringify(trace.counters)}\n\nslowest operations:\n${trace.slowestOperations.map(x=>`${x.name}: ${x.elapsedMs.toFixed(1)} ms`).join('\n')}`;
        els.battleRawText.textContent=`${els.battleRawText.textContent||''}\n\n${summary}`;
      }
    }
  }

  function clearBattleAnalysis({clearCalibration=true}={}) {
    battleDatasetRevision++;
    battleRecognitionRunSerial++;
    const wasRunning=battleRecognitionRunning;
    setBattleRecognitionBusy(false);
    if (wasRunning && worker) { const oldWorker=worker; worker=null; oldWorker.terminate().catch(()=>{}); }
    if (wasRunning && numericWorker) { const oldNumericWorker=numericWorker; numericWorker=null; oldNumericWorker.terminate().catch(()=>{}); }
    if(battleSessionInfo)r5InvalidateActivePair('FULL_BURST_DELETED','ORPHANED');
    battleImage=null; battleImages=[]; battleActiveFileIndex=0; battleParsedRows=[]; battleSelectedIndex=null; battleSessionInfo=null; battleDictionaryInferredProfile=null; battleDictionaryInferredSharedNamespace=null;
    if (els.battleFileInput) els.battleFileInput.value='';
    els.battlePreviewWrap?.classList.add('hidden');
    els.battleDebugPanel?.classList.add('hidden');
    els.battleNameDebugPanel?.classList.add('hidden');
    if (els.battleNameDebugGrid) els.battleNameDebugGrid.innerHTML='';
    if (els.battleRawText) els.battleRawText.textContent='';
    if (els.battleFileList) els.battleFileList.innerHTML='';
    renderBattleRows();
    if (els.battleRecognizeBtn) els.battleRecognizeBtn.disabled=true;
    if (els.battleClearBtn) els.battleClearBtn.disabled=true;
    if (els.battleCopyNeedsBtn) els.battleCopyNeedsBtn.disabled=true;
    if (els.battleResearchSummary) { els.battleResearchSummary.innerHTML=''; els.battleResearchSummary.classList.add('hidden'); }
    if (els.battleSessionSummary) { els.battleSessionSummary.className='battle-session-summary neutral'; els.battleSessionSummary.textContent='等待多張戰鬥分析。'; }
    setBattleStatus('尚未上傳戰鬥分析。可一次選取多張同場截圖。','neutral');
    setBattleCalibrationStatus('等待戰鬥資料。','neutral');
    renderDualBattleStatus();
    requestHexaEfficiencyRefresh();
    if (clearCalibration && battleCalibration?.source!=='manual' && String(battleCalibration?.source||'')!=='battle-baseline-auto') setCalibrationValue(null,null);
    if (clearCalibration && String(battleCalibration?.source||'')==='battle-baseline-auto') publishAutomaticBaselineCalibration(battleNoBurstBaseline,{announce:false});
    if (clearCalibration && battleCalibration?.source==='manual') battleCalibration={source:'manual'};
    renderEfficiencyBaselinePresentation();
    updateBattleDictionaryStatus();
    rerenderComparisonResultsIfVisible();
  }

  function reassessSelectedBattleRow() {
    if (battleSelectedIndex===null || !battleParsedRows[battleSelectedIndex]) return;
    if (battleCalibration?.source==='manual') return;
    applyBattleRowCalibration(battleSelectedIndex);
  }

  function refreshBattleDerivedContext({refreshHexa=true}={}) {
    // v0.15.6：SkillEffect cap 不是靜態 OCR 資料；它依賴目前 MaxDamage、Panel IED、目標防禦率與 HEXA 等級。
    // R6.21 edit84：任何共享 context 變動都只「使 HEXA 失效」。中央 scheduler
    // 會在 HEXA 可見時重算、隱藏時只記 dirty，徹底移除背景同步 Route Planner。
    if(String(battleCalibration?.source||'')==='battle-baseline-auto' || battleNoBurstBaseline?.autoCalibration) revalidateAutomaticBaselineCalibration({announce:false});
    if (battleParsedRows.length) {
      if (battleSelectedIndex!==null && battleParsedRows[battleSelectedIndex] && battleCalibrationIsBattleDerived() && String(battleCalibration?.source||'')!=='battle-baseline-auto') {
        const row=battleParsedRows[battleSelectedIndex];
        const displayName=battleRowDisplayName(row,battleSelectedIndex);
        const assessment=battleAssessmentCached(row,{rowIndex:battleSelectedIndex,reason:'context-revalidation'});
        const evidenceState=String(assessment?.calibrationEvidence?.state||'BLOCKED');
        if(assessment.usable && evidenceState==='VALIDATED_UNCAPPED') {
          setCalibrationValue(assessment.middle,{source:'battle-validated',evidenceState,rowIndex:battleSelectedIndex,skillName:displayName,assessment});
        } else {
          if(els.uncappedMiddle && battleCalibrationIsValidated()) {
            settingCalibrationValue=true; els.uncappedMiddle.value=''; settingCalibrationValue=false;
          }
          battleCalibration={source:['CANDIDATE_UNCAPPED','OBSERVATION_ONLY'].includes(evidenceState)?'battle-candidate':'battle-rejected',evidenceState,rowIndex:battleSelectedIndex,skillName:displayName,assessment};
          updateCapModelStatus(); updateCalcContextStatus(); updateBaselineSummary(); updateAllCompareRowMeta(); invalidateResults();
        }
      }
      const renderContextHandle=beginBattleRenderContext('Battle derived-context refresh');
      try {
        interactiveTraceSync('Battle cap-state recalculation',()=>refreshBattleSessionCapSignal());
        interactiveTraceSync('Battle row/list DOM render',()=>renderBattleRows({refreshHexa:false}));
        interactiveTraceSync('HEXA skill-data completeness render',()=>renderBattleResearchSummary());
        interactiveTraceSync('other post-Battle render',()=>renderBattleSessionSummary());
      } finally {
        endBattleRenderContext(renderContextHandle);
      }
    }
    if (refreshHexa) requestHexaEfficiencyRefresh();
  }

  // WHOLE_BURST_MAX_DAMAGE_V1 is intentionally separate from the legacy single-
  // skill D calibration. It reads the authoritative current FULL_BURST rows and
  // Simulation Context, but never writes either of them.
  function wholeBurstMaxDamageEstimate(change,ctx) {
    if (change?.key!=='maxDamage') return null;
    const calculator=window.GMSMWholeBurstMaxDamageV01;
    if (!calculator?.evaluate) return null;
    const info=battleSessionInfo;
    const before=engine().defenseSnapshot(ctx);
    const currentMax=Number(ctx.values?.maxDamage),delta=Number(change.delta);
    const afterCtx={...ctx,values:{...(ctx.values||{}),maxDamage:Number.isFinite(currentMax)&&Number.isFinite(delta)?currentMax+delta:NaN}};
    const after=engine().defenseSnapshot(afterCtx);
    const rows=(battleParsedRows||[]).map(row=>({
      sourceId:row.sourceId||row.rowId||'', battleCanonicalName:row.battleCanonicalName||row.canonicalSkillName||'',
      damageShare:Number(row.sessionSharePct), min:row.min, avg:row.avg, max:row.max, hits:row.hits
    }));
    const estimate=calculator.evaluate({
      role:info?.hexaRole, rows, coveragePct:info?.parsedCoveragePct,
      effectiveCalculationMaxDamage:ctx.simulation?.effectiveCalculationMaxDamage,
      simulationStatus:ctx.simulation?.status,
      beforeEffectiveCap:before.effectiveCap, afterEffectiveCap:after.effectiveCap,
      observedCap:info?.capSignal?.primary?.value, capMath:engine()
    });
    const pairedBaseline=Boolean(activeNoBurstBaseline(currentBattleFormalJob()?.internal));
    return {...estimate,pairedBaseline};
  }

  function compareSpecsWithConditionalContext(baseCtx,specs) {
    const skillRaw=String(els.skillDamage?.value ?? '').trim();
    const hasSkill=validSkill(skillRaw);
    return specs.map((change,index)=>{
      if(compareChangeNeedsSkillDamage(change.key) && !hasSkill){
        return {index,change,ok:false,status:'PENDING_CONTEXT',error:'比較這個能力時需要先填「技能傷害倍率」。',missing:['skillDamage']};
      }
      // For candidates whose relative gain is mathematically invariant to the
      // skill multiplier, use a positive neutral multiplier only inside the
      // formula adapter. This prevents a fake player-visible default while
      // preserving the exact ratio for those candidates.
      const ctx=hasSkill ? baseCtx : {...baseCtx,skillDamage:100};
      try{return {index,change,...engine().compare(ctx,change)};}
      catch(error){return {index,change,ok:false,status:error.status||'NOT_READY',error:error.message||String(error),missing:error.missing||[]};}
    });
  }

  function renderComparisonResults(results) {
    els.resultCards.innerHTML='';
    const ctx=comparisonContext();
    const hasCapCalibration=Number.isFinite(Number(ctx.uncappedMiddle)) && Number(ctx.uncappedMiddle)>0;
    const wholeBurstByIndex=new Map(results.map(r=>[r.index,wholeBurstMaxDamageEstimate(r.change,ctx)]));
    const isAutomaticWholeBurst=r=>Boolean(wholeBurstByIndex.get(r.index)?.ready);
    const isPending=r=>r.ok && r.change?.key==='maxDamage' && !hasCapCalibration && !isAutomaticWholeBurst(r);
    const score=r=>{
      if (!r.ok || isPending(r)) return -Infinity;
      if (hasCapCalibration && r.cap?.gain) return r.cap.gain.middleGainPct;
      if (Number.isFinite(r.uncappedEffectiveGainPct)) return r.uncappedEffectiveGainPct;
      return Number.isFinite(r.formulaGainPct)?r.formulaGainPct:-Infinity;
    };
    // Whole-Burst MaxDamage is deliberately a different comparison universe; it
    // must not receive an A–D rank until those candidates become whole-burst aware.
    const successful=results.filter(r=>r.ok && !isPending(r) && !isAutomaticWholeBurst(r) && Number.isFinite(score(r))).sort((a,b)=>score(b)-score(a));
    const rankMap=new Map(successful.map((r,i)=>[r.index,i+1]));
    const best=successful[0];
    const modeLabel=hasCapCalibration?'卡頂中間值':'傷害提升';
    els.bestResultBadge.textContent=best ? `目前最高：方案 ${String.fromCharCode(65+best.index)} · ${score(best)>=0?'+':''}${score(best).toFixed(4)}%` : '目前沒有可排名方案';
    const battleName=battleCalibrationIsValidated() ? ` · 已驗證戰鬥基準：${battleCalibration.skillName}` : '';
    {
      const d=targetDefensePctValue(), sim=ctx.simulation;
      const contextLabel=sim?.status==='SIMULATION_OVERRIDE'?'模擬最大傷害':sim?.status==='FORMAL'?'正式角色資料':'角色資料';
      const skillRaw=String(els.skillDamage?.value ?? '').trim();
      const skillText=skillRaw!==''&&Number.isFinite(Number(skillRaw))?` · 目前技能倍率 ${Number(skillRaw)}%`:'';
      const bossName=String(els.targetDefense?.dataset?.bossName||'').trim();
      const defenseText=d===null?' · 未選 BOSS（一般能力仍可比較）':` · ${bossName?`${bossName} · `:''}BOSS無視防禦率 ${d}%`;
      els.resultsSubtitle.textContent=`${contextLabel} · 同一角色基準${defenseText}${skillText}${battleName}`;
    }

    results.forEach(r=>{
      const card=document.createElement('div');
      const letter=String.fromCharCode(65+r.index);
      const pending=isPending(r);
      const wholeBurst=wholeBurstByIndex.get(r.index);
      card.className=`eff-result-card ${r.ok && best && r.index===best.index?'best':''} ${pending?'pending':''} ${r.ok?'':'error'}`;
      if (r.ok && wholeBurst?.ready) {
        const before=Number(wholeBurst.effectiveCalculationMaxDamage),after=before+Number(r.change.delta);
        const lowGain=Number(wholeBurst.lowGainPct),highGain=Number(wholeBurst.highGainPct);
        const exactGain=Number.isFinite(lowGain) && Number.isFinite(highGain) && Math.abs(highGain-lowGain)<1e-12;
        const gain=Number.isFinite(highGain)?`+${highGain.toFixed(4)}%`:'—';
        const rangeText=Number.isFinite(lowGain)&&Number.isFinite(highGain)
          ? `+${lowGain.toFixed(4)}% ～ +${highGain.toFixed(4)}%`
          : '目前資料不足';
        const coverageRaw=Number(wholeBurst.numericSharePct);
        const coverage=Number.isFinite(coverageRaw)
          ? (Math.abs(coverageRaw-100)<=0.05?'100%':`${coverageRaw.toFixed(2)}%`)
          : '—';
        const openShare=Number(wholeBurst.openSharePct)||0;
        const unknownCapShare=Number(wholeBurst.unknownCapSharePct)||0;
        const partialShare=Number(wholeBurst.partialCapSharePct)||0;
        const stableShare=Number(wholeBurst.stableCapSharePct)||0;
        const capPressure=Math.max(0,Math.min(100,partialShare+stableShare));
        const readiness=wholeBurst.status==='READY'?'':'資料尚未完整，未將可用列重算為 100%。';
        const capBasis=wholeBurst.pairedBaseline?'已配對 ✓':'未提供';
        const explain=exactGain
          ? (highGain>0
              ? '依目前完整爆發摘要，這次提高最大傷害可直接得到此效益。'
              : '目前完整爆發沒有可由提高最大傷害釋放的傷害，因此此變更的整場效益為 0。')
          : `目前約 ${capPressure.toFixed(2)}% 的完整爆發傷害出現碰頂跡象。提高最大傷害具有釋放空間，但目前卡頂不代表提高上限後仍會繼續卡頂；戰鬥分析只保留截斷後的 Min／Avg／Max，無法知道原始傷害超過上限多少，因此目前不宣稱唯一的實際提升值。`;
        const baselineNote=wholeBurst.pairedBaseline?'':'目前未提供無增傷基準；完成基準配對可提高卡頂分類可信度。';
        card.className='eff-result-card whole-burst-maxdamage';
        card.innerHTML=`
          <div class="result-rank">傷害上限</div>
          <div class="result-plan">最大傷害</div>
          <div class="result-change">${escapeHtml(formatDeltaText(r.change.key,r.change.delta))}</div>
          <div class="result-before-after"><span>${Math.round(before).toLocaleString('zh-TW')}</span><b>→</b><span>${Math.round(after).toLocaleString('zh-TW')}</span></div>
          <div class="result-gain-label">${exactGain?'整場爆發效益':'最高可釋放效益'}</div>
          <div class="result-gain">${gain}</div>
          <div class="whole-burst-support"><span>完整爆發：${wholeBurst.rowCount} 個傷害來源</span><span>資料覆蓋：${coverage}</span><span>卡頂基準：${capBasis}</span>${readiness?`<small>${readiness}</small>`:''}</div>
          <div class="whole-burst-cap-grid" aria-label="卡頂狀態摘要">
            <div class="whole-burst-cap-stat emphasis"><span>有碰頂跡象</span><strong>${capPressure.toFixed(2)}%</strong></div>
            <div class="whole-burst-cap-stat"><span>穩定卡頂</span><strong>${stableShare.toFixed(2)}%</strong></div>
            <div class="whole-burst-cap-stat"><span>部分碰頂</span><strong>${partialShare.toFixed(2)}%</strong></div>
            <div class="whole-burst-cap-stat"><span>已證明未卡頂</span><strong>${openShare.toFixed(2)}%</strong></div><div class="whole-burst-cap-stat"><span>上限未知</span><strong>${unknownCapShare.toFixed(2)}%</strong></div>
          </div>
          <div class="whole-burst-explainer"><strong>${exactGain?'目前可直接計算':'這個數字怎麼看？'}</strong><span>${escapeHtml(explain)}</span>${baselineNote?`<small>${escapeHtml(baselineNote)}</small>`:''}</div>
          <details class="result-tech"><summary>${exactGain?'查看計算資料':'查看詳細範圍'}</summary><div>${exactGain?`整場爆發效益：${gain}`:`保守數學範圍：${rangeText}`}</div>${exactGain?'':`<div>下界代表不加入額外 Hit 分布假設時可保證的值；上界代表目前 Battle 摘要資料可支持的最大值。</div>`}<div>未解析名稱占比 ${Number(wholeBurst.unresolvedSharePct).toFixed(2)}%；缺少 Hits 但仍納入 ${Number(wholeBurst.missingHitsSharePct).toFixed(2)}%。</div></details>`;
        els.resultCards.appendChild(card);
        return;
      }
      if (!r.ok) {
        card.innerHTML=`<div class="result-plan">方案 ${letter}</div><div class="result-change">${escapeHtml(playerChangeLabel(r.change.key))} · ${escapeHtml(formatDeltaText(r.change.key,r.change.delta))}</div><div class="result-error">${escapeHtml(r.error||'無法計算')}</div>`;
      } else {
        const warnings=(r.warnings||[]).map(w=>`<div class="result-warning">${escapeHtml(String(w).replace(/目標防禦率|首領防禦率/g,'BOSS無視防禦率'))}</div>`).join('');
        let beforeAfter='';
        if (r.change.key==='iedSourcePct' && Number.isFinite(r.beforeDefense?.totalIEDPct) && Number.isFinite(r.afterDefense?.totalIEDPct)) {
          beforeAfter=`<div class="result-before-after"><span>有效 IED ${r.beforeDefense.totalIEDPct.toFixed(3)}%</span><b>→</b><span>${r.afterDefense.totalIEDPct.toFixed(3)}%</span></div>`;
        } else {
          const current=currentChangeValue(r.change.key,ctx);
          const after=Number.isFinite(current)?current+Number(r.delta):NaN;
          beforeAfter=Number.isFinite(current)
            ? `<div class="result-before-after"><span>目前 ${escapeHtml(formatChangeValue(r.change.key,current))}</span><b>→</b><span>變更後 ${escapeHtml(formatChangeValue(r.change.key,after))}</span></div>`
            : '';
        }
        const defenseIndependent=!['iedSourcePct','maxDamage'].includes(r.change?.key);
        const uncappedPrimary=Number.isFinite(r.uncappedEffectiveGainPct)?r.uncappedEffectiveGainPct:(defenseIndependent?r.formulaGainPct:null);
        const primary = pending ? null : (hasCapCalibration && r.cap?.gain ? r.cap.gain.middleGainPct : uncappedPrimary);
        const primaryLabel = pending ? '效益待校準' : (hasCapCalibration && r.cap?.gain ? '卡頂修正中間值效益' : '傷害提升');
        const primaryText = pending ? '—' : (Number.isFinite(primary) ? `${primary>=0?'+':''}${primary.toFixed(4)}%` : '—');
        let capDetail='';
        if (pending) {
          capDetail='<div class="cap-result-detail pending-detail"><span>最大傷害不提高未卡頂傷害。</span><span>上傳可用的戰鬥分析，或在「技術／手動校準」提供可信 D 後，才會加入排名。</span></div>';
        } else if (r.cap?.gain) {
          capDetail=`<div class="cap-result-detail"><span>目前：${escapeHtml(r.cap.beforeStatus.label)} → 方案後：${escapeHtml(r.cap.afterStatus.label)}</span><span>R=0.95～1.05 效益範圍：${signed(r.cap.gain.minGainPct,4)}% ～ ${signed(r.cap.gain.maxGainPct,4)}%</span></div>`;
        } else {
          capDetail='<div class="cap-result-detail muted">卡頂修正：尚未提供可用的戰鬥校準。</div>';
        }
        const defenseDetail=Number.isFinite(r.beforeDefense?.factor) && Number.isFinite(r.afterDefense?.factor)
          ? `<div>防禦倍率 ${r.beforeDefense.factor.toFixed(8)}× → ${r.afterDefense.factor.toFixed(8)}×</div>` : '';
        const rank=rankMap.get(r.index);
        card.innerHTML=`
          <div class="result-rank">${pending?'待校準':`#${rank}`}</div>
          <div class="result-plan">方案 ${letter}</div>
          <div class="result-change">${escapeHtml(playerChangeLabel(r.change.key))} · ${escapeHtml(formatDeltaText(r.change.key,r.delta))}</div>
          ${beforeAfter}
          <div class="result-gain-label">${primaryLabel}</div>
          <div class="result-gain">${primaryText}</div>
          ${capDetail}
          <details class="result-tech"><summary>技術細節</summary><div>公式乘區 ${(r.formulaRatio).toFixed(8)}×（${signed(r.formulaGainPct,4)}%）</div>${Number.isFinite(r.uncappedEffectiveRatio)?`<div>未卡頂有效倍率 ${r.uncappedEffectiveRatio.toFixed(8)}×（${signed(r.uncappedEffectiveGainPct,4)}%）</div>`:''}${defenseDetail}</details>${warnings}`;
      }
      els.resultCards.appendChild(card);
    });
    els.comparisonResults.classList.remove('hidden');
    if (!renderComparisonResults.suppressScroll) els.comparisonResults.scrollIntoView({behavior:'smooth',block:'nearest'});
  }

  // Rebuild a visible comparison from the authoritative current inputs.  This
  // avoids a parallel Battle/Simulation result state while letting candidate E
  // react to FULL_BURST session changes after the first Calculate click.
  function rerenderComparisonResultsIfVisible() {
    if (!els.comparisonResults || els.comparisonResults.classList.contains('hidden')) return false;
    const readiness=calcReadiness(),specs=readCompareSpecs();
    if (!readiness.ready || !specs.length || specs.some(x=>!Number.isFinite(x.delta))) {
      invalidateResults();
      return false;
    }
    const prior=renderComparisonResults.suppressScroll;
    renderComparisonResults.suppressScroll=true;
    try { const ctx=comparisonContext(); renderComparisonResults(compareSpecsWithConditionalContext(ctx,specs)); }
    finally { renderComparisonResults.suppressScroll=prior; }
    return true;
  }

  function calculate() {
    hideError();
    try {
      const ctx=comparisonContext();
      const readiness=calcReadiness();
      if (!readiness.ready) {
        const names=[...readiness.contextMissing,...readiness.missing].map(calcFieldLabel);
            throw new Error(`請先補齊：${names.join('、')}`);
      }
      const specs=readCompareSpecs();
      if (!specs.length) throw new Error('請至少建立一個比較方案。');
      if (specs.some(x=>!Number.isFinite(x.delta))) throw new Error('比較方案有無效的增加值。');
      const results=compareSpecsWithConditionalContext(ctx,specs);
      renderComparisonResults(results);
    } catch (err) {
      showError(`效益計算失敗：${err?.message||err}`);
    }
  }

  function clearCharacterDataForJobChange({keepTrialSettings=false}={}) {
    characterImageRequest++;
    image=null; setAbilitySource(null); recognized={}; activeCharacterCells={}; inferredAttackType=null; detectedPanel=null; currentViewProfile=null;
    if(els.fileInput) els.fileInput.value='';
    // RC2-R1: a manual-entry reset must not leave the old editable DOM values behind.
    // Otherwise reopening manual input before the next OCR run can resurrect stale values.
    if(els.fieldsGrid) els.fieldsGrid.innerHTML='';
    if(els.rawText) els.rawText.textContent='';
    els.imageArea?.classList.add('hidden'); els.progressWrap?.classList.add('hidden'); els.resultSection?.classList.add('hidden'); els.calcSection?.classList.add('hidden');
    if(els.recognizeBtn) els.recognizeBtn.disabled=true;
    hideError();
    if(els.panelStatus){els.panelStatus.className='panel-status neutral';els.panelStatus.textContent='';}
    if(els.viewProfileStatus) els.viewProfileStatus.textContent='畫面設定：等待辨識';
    if(!keepTrialSettings) manualAttackTypeCell=null;
    if(!keepTrialSettings && els.compareRows) els.compareRows.innerHTML='';
    if(els.comparisonResults) els.comparisonResults.classList.add('hidden');
    if(els.calcContextStatus){els.calcContextStatus.className='calc-context-status neutral';els.calcContextStatus.textContent='等待角色能力。';}
    if(els.baselineSummary) els.baselineSummary.textContent='辨識完成後會整理這次公式實際使用的能力。';
    updateRecognitionSummary();
  }

  function clearRecognitionData() {
    // Character reset preserves Battle evidence and the selected BOSS context.
    cancelPendingMaxDamageRefresh();
    clearCharacterDataForJobChange({keepTrialSettings:true});
    if (els.uncappedMiddle) els.uncappedMiddle.value='';
    battleCalibration=null;
    refreshBattleDerivedContext();
    renderDualBattleStatus();
    requestHexaEfficiencyRefresh();
    updateCapModelStatus();
  }

  function resetCharacterForRerecognition() {
    // RC2-R1: this is the authoritative reset path for switching from manual entry
    // back to OCR.  It deliberately preserves job/BOSS/Battle/HEXA source data but
    // clears accepted character truth and every derived calibration that depended on it.
    beginReplacement();
    clearRecognitionData();
    presentReplacement();
    renderQuickEfficiency();
    renderEquipmentComparison();
    renderAdvancedDirect();
    els.clearBtn.disabled=false;
    document.dispatchEvent(new Event('gmsm:character-rerecognition-reset'));
  }
  document.addEventListener('gmsm:character-rerecognition-request',resetCharacterForRerecognition);

  function invalidateBattleDictionaryCandidates() {
    for (const row of battleParsedRows) {
      row.dictionaryCandidates=[]; row.dictionaryExactMatch=false; row.dictionaryAutoReason='';
      row.dictionaryName=null;
      if (row.nameResolution?.source==='skill-dictionary-auto') row.nameResolution={...(row.nameResolution||{}),source:'ocr',level:'low'};
    }
    updateBattleDictionaryStatus();
    if (battleParsedRows.length) renderBattleRows();
  }

  [els.battleDictionaryJob,els.battleDictionaryTier,els.battleDictionaryFamily].filter(Boolean).forEach(el=>el.addEventListener('change',()=>{
    if (el===els.battleDictionaryJob && String(el.value||'')==='__AUTO__' && battleParsedRows.length) battleDictionaryInferredProfile=inferBattleDictionaryProfile(battleParsedRows);
    invalidateBattleDictionaryCandidates();
    if (battleParsedRows.length && battleDictionaryScope({caller:'battle dictionary controls',reason:'job/tier/family change eligibility',phase:'dictionary control change'}).skills.length) resolveBattleRowsWithDictionary({render:true});
    if (els.battleDictionaryProbe?.value.trim()) renderBattleDictionaryProbe();
  }));
  els.battleDictionaryCustom?.addEventListener('input',()=>{
    try { localStorage.setItem(BATTLE_DICTIONARY_CUSTOM_KEY,els.battleDictionaryCustom.value||''); } catch (_) {}
    invalidateBattleDictionaryCandidates();
  });
  els.battleDictionaryResolveBtn?.addEventListener('click',()=>{
    resolveBattleRowsWithDictionary({render:true});
    const scope=battleDictionaryScope({caller:'battleDictionaryResolveBtn',reason:'dictionary resolve status label',phase:'manual dictionary action'});
    setBattleCalibrationStatus(`技能字典已重新比對：${scope.label} · ${scope.skills.length.toLocaleString('zh-TW')} 個合法名稱。高信心結果依設定自動採用，其餘保留候選供確認。`,'neutral');
  });
  els.battleDictionaryClearMemoryBtn?.addEventListener('click',()=>{
    clearBattleNameMemory({includeLegacy:true});
    for (const row of battleParsedRows) { if (row.nameResolution?.source==='user-memory') { row.manualName=null; resolveBattleRowName(row); } }
    if (battleParsedRows.length && battleDictionaryScope({caller:'battleDictionaryClearMemoryBtn',reason:'post-memory-clear resolver eligibility',phase:'memory action'}).skills.length) resolveBattleRowsWithDictionary({render:true});
    setBattleCalibrationStatus('已清除本瀏覽器的技能名稱確認記憶；字典與 OCR 會重新判斷名稱。','neutral');
  });
  els.battleDictionaryProbeBtn?.addEventListener('click',renderBattleDictionaryProbe);
  els.battleDictionaryProbe?.addEventListener('keydown',e=>{ if (e.key==='Enter') { e.preventDefault(); renderBattleDictionaryProbe(); } });

  initializeBattleDictionaryUI();
  initializeJobSelectionUI();

  function reprocessBattleNamesForAssistMode() {
    if (!battleParsedRows.length) { updateBattleDictionaryStatus(); return; }
    battleDictionaryInferredProfile=null; battleDictionaryInferredSharedNamespace=null;
    for (const row of battleParsedRows) {
      row.manualName=null; row.dictionaryName=null; row.dictionaryAccepted=null; row.dictionaryFamilyName=null; row.dictionaryFamilyResolution=null; row.variantPending=false; row.msmOfficialConflict=null; row.memoryConflict=null; row.userMemoryCandidate=null; row.manualCategory=null; row.category='class';
      resolveBattleRowName(row);
      row.dictionaryCandidates=[]; row.dictionaryReferenceCandidates=[]; row.dictionaryExactMatch=false; row.dictionaryAutoReason='';
    }
    if (!battleOcrOnlyMode()) {
      battleDictionaryInferredProfile=String(els.battleDictionaryJob?.value||'')==='__AUTO__'?inferBattleDictionaryProfile(battleParsedRows):null;
      if (battleDictionaryScope({caller:'reprocessBattleNamesForAssistMode',reason:'assist-mode resolver eligibility',phase:'name-assist mode change'}).skills.length) resolveBattleRowsWithDictionary({render:false});
    }
    refreshBattleResearchPriorities(); renderBattleRows(); renderBattleResearchSummary(); renderBattleSessionSummary(); updateBattleDictionaryStatus();
  }

  els.battleNameAssistMode?.addEventListener('change',()=>{
    reprocessBattleNamesForAssistMode();
    if (battleOcrOnlyMode()) setBattleCalibrationStatus('純 OCR 診斷已啟用：技能名稱只採 PP-OCRv5／Tesseract 證據；技能字典、M 正式名稱、名稱記憶、共通名稱庫與職業自動推定均不參與。數值 OCR／Session 去重仍照常。','neutral');
    else setBattleCalibrationStatus('已恢復一般名稱解析：OCR 後會再使用 Scoped Dictionary／M 實機名稱與安全名稱記憶。','neutral');
  });

  // 僅供本機 regression test／除錯，不影響一般 UI。
  els.battleNameEngineMode?.addEventListener('change',()=>{
    if (battleNameEngineMode()==='tesseract') {
      setBattleNameEngineStatus('相容模式：只使用 Tesseract；PP-OCRv5 不會載入。','neutral');
    } else if (paddleNameOCR) {
      setBattleNameEngineStatus('PP-OCRv5 已載入；下次 Battle Session 將使用 Hybrid OCR。','ok');
    } else if (paddleNameOCRUnavailable) {
      paddleNameOCRUnavailable=false;
      setBattleNameEngineStatus('已重新啟用 Hybrid 模式；下次辨識會再次嘗試載入 PP-OCRv5。','neutral');
    } else {
      setBattleNameEngineStatus('Hybrid 模式：開始 Battle Session 時才載入 PP-OCRv5。','neutral');
    }
  });

  window.__GMSMDebug = { r5LiveBattleSessions:()=>r5LiveBattleSessions, r5BattleSessionRef:(session=battleSessionInfo)=>r5LiveBattleSessionRef(session), r5BattleRepositorySnapshot:()=>r5LiveBattleSessions?.exportBundle?.()||null, renderHexaEfficiencyPanel, requestHexaEfficiencyRefresh, hexaWorkspaceVisible, targetDefensePctValue, targetDefenseContextReady, hexaSaviorTimeEstimate, hexaActiveTimeWithinBattle, battleTimeToSeconds, refreshBattleDerivedContext, syncBattleFormalFields, runTrustedDictionaryMemoryConflictRegression, hexaEngine:()=>window.GMSMHexaEfficiencyEngine, hexaRoutePlanner:()=>window.GMSMHexaRoutePlanner, battleNameAssistMode, battleOcrOnlyMode, battleHardSessionCompatibility, battleMergedCoverageSuspicious, parseOCR, parseBattleAnalysisText, parseBattleStructuredRowText, battleRowDisplayName, parseBattleSessionMeta, parseBattleDamageToken, parseBattleTimeToken, reconcileBattleSessionMeta, resolveBattleDamagePair, mergeBattleMetaEvidence, battleMetadataRects, recognizeBattleStructuredMeta, resolveBattleSessionMetaConsensus, mergeBattleSessionRows, battleRowsLikelySame, battleIconSimilarity, detectBattleSessionCap, parseBattleRowLabelText, battleRowShareRect, battleShareSearchRectFromBand, battleShareRectFromBand, enhanceBattleShareRectToCanvasRescue, parseBattleShareOnlyText, battleShareExpectedTolerance, battleShareCandidatePlausible, battleShareSourceQuality, battleShareSourceIsObserved, battleNameQuality, battleNameAnomaly, normalizeBattleNameDisplay, chooseBattleNameCandidate, battlePaddleCandidateWeak, battleScopedExactDictionarySkill, battlePaddleExactScopedSkill, battleDedicatedNameFastPathDecision, battleNameTextLineRect, battleNameAdaptiveRects, clipBattleRectForImage, aggregatePaddleAdaptiveCandidates, paddleResultToBattleCandidates, chooseDedicatedBattleNameCandidate, parseBattleNameOnlyText, paddleResultToBattleName, battleBestNameEvidence, battleBestPaddleNameEvidence, battleSelectivePaddleRuntimeEnabled, battlePaddleSelectiveFeature, battlePsm6ProvisionalShadow, battlePsm6FinalShadow, battlePsm6StagedProvisionalShadow, battlePsm6StagedFinalShadow, battleSelectivePaddleSourceTargets, battleSelectivePaddleSourceTarget, battleCopyDictionaryResolutionState, resolveBattleRowsWithDictionaryLocalized, normalizeBattleNameEvidence, battleNameConsensus, matchGlobalDamageSource, resolveBattleRowName, dictionarySimilarity, dictionaryEvidenceSimilarity, dictionaryLongestCommonSubstringRatio, dictionaryCjkStructureEvidence, dictionarySkillFamilyParts, dictionarySkillFamilyLabel, dictionaryExplicitVariantEvidence, dictionaryBaseJobName, dictionaryProfileFamilyGroup, dictionaryCanonicalProfileByName, dictionaryCanonicalJobIds, dictionaryCanonicalDefinitionForSkill, dictionarySkillOwnership, dictionarySkillScopeLayer, dictionaryCandidateFamilyKey, dictionaryVariantSignature, dictionaryAnnotateFamilyMargins, dictionaryScopedCandidatePool, dictionaryMSMConfirmedFamilyVariantCandidate, dictionaryFamilyResolutionForRow, dictionaryJobFamilyIds, inferBattleValidationProfile, inferBattleDictionaryProfile, inferBattleSharedNamespace, battleDictionaryScope, resolveNameAgainstDictionary, resolveNameAgainstDictionarySmart, resolveNameAgainstDictionaryLoose, reinforceBattleDictionaryCandidates, dictionaryAutoDecision, dictionarySkillFamilyParts, battleRowNameReadyForSkillData, battleResolverSummary, detectMSMOfficialNameConflict, acceptBattleMSMOfficialConflictEvidence, battleMemoryEvidenceAgreement, battleMemoryProfileCompatible, battleMemoryDictionaryConflict, reconcileBattleNameMemory, clearBattleNameMemory, loadBattleNameMemory, rememberBattleSourceName, resolveBattleRowsWithDictionary, battleNameConfidenceLabel, battleNameQualityLabel, loadBattleNameMemory, matchBattleNameMemory, loadGlobalIconMemory, matchGlobalIconMemory, battleAssessment, battleAssessmentCached, battleAssessmentCacheSignature, battleCalibrationEvidenceForRow, battleCalibrationIsValidated, automaticBaselineCalibrationSelection, publishAutomaticBaselineCalibration, battleCalibrationContextSignature, battleTargetConsistencyFromRow, battleBestTargetConsistency, formalBattleCalculationContext, battleSessionCompleteness, inferPrimaryAttackType, detectAbilityPanel, detectBattlePanel, detectBattleRowBands, detectBattleMode, battlePanelNormalizationInfo, parseBattleNumericStripText, makeBattleNumericRawRescueCanvas, recognizeBattleNumericStripRawRescue, recognizeBattleNumericStripEngRescue, battleNumericColumnRectsFromBand, parseBattleNumericCellText, makeBattleNumericColumnCanvas, recognizeBattleNumericColumnsRescue, battleRowMathQuality, reconcileBattleHitMagnitudeUnits, reconcileBattleRowNumbers, refreshBattleSessionCapSignal, statsRectFromPanel, abilityValueRectFromOrdinal, parseFocusedInteger, detectViewProfile, calcRequiredKeys, setViewProfile:(p)=>{currentViewProfile=p;}, setBattleRowsForTest:(rows)=>{battleParsedRows=rows.map(x=>({...x})); battleSelectedIndex=null; renderBattleRows(); return battleParsedRows;}, applyBattleRowCalibration, saveCurrentBattleAsNoBurstBaseline, clearNoBurstBaseline, activeNoBurstBaseline, clearBattleAnalysis, getBattleState:()=>({rows:battleParsedRows,selected:battleSelectedIndex,calibration:battleCalibration,noBurstBaseline:battleNoBurstBaseline,session:battleSessionInfo,images:battleImages.length,recognitionRunning:battleRecognitionRunning,datasetRevision:battleDatasetRevision,runSerial:battleRecognitionRunSerial}), setBattleSessionForTest:(items)=>{ battleImages=items.map((x,i)=>({name:x.name||`test-${i+1}`,rows:(x.rows||[]).map(r=>({...r})),meta:x.meta||{},status:'done'})); const m=mergeBattleSessionRows(battleImages); battleSessionInfo=m; battleParsedRows=m.rows; stampBattleRecognitionContext(battleSessionInfo); renderBattleRows(); renderBattleSessionSummary(); renderBattleResearchSummary(); return m; }, setRecognizedForTest:(values,attackType='magic',profileType='favorites')=>{ recognized=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,{value:Number(v),confidence:99,source:'regression'}])); currentViewProfile={type:profileType,label:profileType==='favorites'?'我的最愛':'攻擊類型',reliable:true,reason:'regression'}; inferredAttackType=attackType; els.attackTypeSelect.value=attackType; renderFields(); els.resultSection.classList.remove('hidden'); els.calcSection.classList.remove('hidden'); return currentValues(); }, analyzeBattleImageStructureForTest:(src)=>new Promise((resolve,reject)=>{ const im=new Image(); im.onload=()=>{ const panel=detectBattlePanel(im); const bands=panel?detectBattleRowBands(im,panel):[]; resolve({panel,bands,mode:panel?detectBattleMode(im,panel):'',iconFingerprints:panel?bands.map(b=>battleIconFingerprint(im,panel,b)):[]}); }; im.onerror=()=>reject(new Error('image load failed')); im.src=src; }), analyzeBattleShareRectsForTest:(src)=>new Promise((resolve,reject)=>{ const im=new Image(); im.onload=()=>{ battleImage=im; const panel=detectBattlePanel(im); const bands=panel?detectBattleRowBands(im,panel):[]; resolve({panel,bands,shareRects:panel?bands.map(b=>battleShareRectFromBand(panel,b)):[]}); }; im.onerror=()=>reject(new Error('image load failed')); im.src=src; }), hexaPlayerRouteIconHtml, efficiencyEngine:window.GMSMEfficiencyEngine };

  Object.assign(window.__GMSMDebug,{createManualBattleSession,addManualBattleRow,updateManualBattleRow,validManualBattleRow,battleSessionHasManualCorrections,keepCurrentBattleAfterOcrCandidate,replaceCurrentBattleWithOcrCandidate});
  Object.assign(window.__GMSMDebug,{hexaSimulationContext,updateHexaSimulationContextUi,setBattlePairFiles,resetBattlePairFiles,runBattlePairWorkflow,getBattlePairState:()=>({baselineFiles:battlePairBaselineFiles.map(f=>f.name||''),burstFiles:battlePairBurstFiles.map(f=>f.name||''),running:battlePairWorkflowRunning,r5PairId:r5ActivePairId,r5PairHexa:r5PairHexaStatus()}),getBattleHexaContextStatus:battleHexaContextStatus,saveBattleHexaLevel,applyCurrentHexaToBattleSession,captureBattleHexaContextSnapshot,battleHexaLevelSignature,battleHexaSnapshotDiff,battlePairFrozenIntegrity,initialPairedBattleHexaBackfillPlan,applyInitialPairedBattleHexaBackfill,r5EnsureFormalPair,r5PairHexaStatus,r5PairFormalCompatibility,r5ConfirmPairHexaSameAsCurrent,r5ConfirmPairHexaExact,r5ConfirmSessionHexaSameAsCurrent,r5ConfirmSessionHexaExact,getR5RestoreQuarantine:()=>r5RestoreQuarantine,getR5MigrationState:()=>r5MigrationState,getR5CurrentStateRevision:()=>r5CurrentStateRevision,r5InvalidateActivePair});
  Object.assign(window.__GMSMDebug,{getHexaRefreshState:()=>({visible:hexaWorkspaceVisible(),dirty:hexaRefreshDirty,scheduled:hexaRefreshScheduled,advancedAuditRequested:hexaAdvancedAuditRequested,serial:hexaRefreshSerial})});
  Object.assign(window.__GMSMDebug,{requestHexaRouteCalculation,getHexaRouteRunState:()=>({status:hexaRouteRunState.status,requestId:hexaRouteRunState.requestId,snapshotKey:hexaRouteRunState.snapshotKey,error:hexaRouteRunState.error?{message:String(hexaRouteRunState.error.message||hexaRouteRunState.error)}:null,startedAt:hexaRouteRunState.startedAt,completedAt:hexaRouteRunState.completedAt,advancedAudit:Boolean(hexaRouteRunState.advancedAudit),result:hexaRouteRunState.result?{version:hexaRouteRunState.result.version||'',mode:hexaRouteRunState.result.mode||'',elapsedMs:Number(hexaRouteRunState.result.elapsedMs||0),steps:Number(hexaRouteRunState.result.fullProgression?.steps?.length||0),segments:Number(hexaRouteRunState.result.fullProgression?.displaySegments?.length||0)}:null}),getHexaRoutePrepared:()=>hexaRoutePreparedRequest?{snapshotKey:hexaRoutePreparedRequest.snapshotKey,readiness:c4Clone(hexaRoutePreparedRequest.readiness)}:null});
  Object.assign(window.__GMSMDebug,{loadCurrentHexaSnapshot:loadHexaLevels,currentHexaLevelForCore,currentHexaLevelsForJob,currentHexaNumericVectorForJob,saveHexaLevel});
  function unifiedShadowOptionalNumber(element) {
    const raw=String(element?.value||'').trim(),value=Number(raw);
    return raw!==''&&Number.isFinite(value)?value:null;
  }

  // P2B developer-only read bridge. It passes copies to the isolated adapter;
  // the returned model is never written into legacy state or calculation inputs.
  function unifiedShadowSnapshot() {
    const model=window.GMSMUnifiedShadowV01;
    if (!model?.buildSnapshot) return null;
    const formalJob=currentBattleFormalJob();
    const characterFormalJob=formalJob.internal ? formalJob : {...formalJob,attackType:manualAttackTypeCell?.value||'UNKNOWN',attackTypeProvenance:manualAttackTypeCell?.provenance||null};
    const attackRecord=formalAttackTypeForCanonicalJob(formalJob.internal).record;
    const levelSnapshot=loadHexaLevels(),eng=hexaEngine();
    const defs=eng?.allCoreDefinitions?.(formalJob.internal)||eng?.linkedCoreDefinitions?.(formalJob.internal)||[];
    const hexaLevels=defs.map(core=>{
      const storageKey=`${formalJob.internal}::${core.coreKey}`;
      const currentLevelCell=currentHexaLevelForCore(formalJob.internal,core,levelSnapshot);
      return {coreKey:core.coreKey,storageKey,currentLevelCell};
    });
    const rows=battleParsedRows.map(row=>({...row,displaySkillName:battleRowDisplayName(row)}));
    const formalRows=formalJob.internal?formalBattleRowsForHexa(formalJob.internal):[];
    return model.buildSnapshot({
      character:{formalJob:{...characterFormalJob,attackRecord},values:currentValues(),recognized,activeCells:activeCharacterCells,hexaLevels},
      context:{scenario:{targetType:formalTargetTypeFromScenario()},targetDefensePct:targetDefensePctValue(),d:unifiedShadowOptionalNumber(els.uncappedMiddle),calibration:battleCalibration?{...battleCalibration}:null,battleTimeSec:Number.isFinite(Number(battleSessionInfo?.battleTimeSec))?Number(battleSessionInfo.battleTimeSec):null,battleTimeRaw:battleSessionInfo?.battleTime||null,skillFields:{skillDamage:unifiedShadowOptionalNumber(els.skillDamage),skillSpecificDamage:unifiedShadowOptionalNumber(els.skillMagicDamage),skillFinalDamage:unifiedShadowOptionalNumber(els.skillFinalDamage),skillIEDPct:unifiedShadowOptionalNumber(els.skillIED)}},
      battle:{session:battleSessionInfo,rows,formalRows,legacyBaseline:battleNoBurstBaseline}
    });
  }

  window.__GMSMDebug.unifiedShadowSnapshot=unifiedShadowSnapshot;

  // P3B is deliberately opt-in and observational.  It does not update DOM,
  // state, storage, or the inputs used by normal calculation/render paths.
  window.__GMSMDebug.unifiedConsumerParity=()=>{
    const bridge=window.GMSMUnifiedConsumerBridgeV01, snapshot=unifiedShadowSnapshot();
    if(!bridge||!snapshot) return {status:'BRIDGE_NOT_ELIGIBLE',eligible:false,reasons:[{code:'BRIDGE_MODULE_OR_SNAPSHOT_UNAVAILABLE'}]};
    const projected=bridge.project(snapshot);
    const formalJob=currentBattleFormalJob(), formalRows=formalBattleRowsForHexa(formalJob.internal);
    const rows=formalRows.map(r=>({sourceId:r.sourceId,job:r.job,battleCanonicalName:r.battleCanonicalName,damageShare:r.damageShare,min:r.min,avg:r.avg,max:r.max,hits:r.hits??null,uses:r.uses??null,sourceBattleCanonicalName:r.sourceBattleCanonicalName||r.battleCanonicalName,activationPath:r.activationPath||''}));
    const report={shared:projected.shared,damageCompare:{...projected.damageCompare},hexaEffect:{...projected.hexaEffect},planner:{...projected.planner},authoritativePath:'LEGACY_UNCHANGED'};
    if(projected.damageCompare.eligible){
      const ctx=comparisonContext(),values={magicAttack:ctx.values.magicAttack,magicAttackPct:ctx.values.magicAttackPct,magicDamagePct:ctx.values.magicDamagePct,finalDamagePct:ctx.values.finalDamagePct,bossAttackPct:ctx.values.bossAttackPct};
      if(Number.isFinite(Number(ctx.values.critDamagePct))) values.critDamagePct=ctx.values.critDamagePct;
      if(projected.damageCompare.defense.eligible){values.iedPct=ctx.values.iedPct;values.maxDamage=ctx.values.maxDamage;}
      const legacy={comparisonContext:{values,attackType:'magic',targetType:'boss',skillDamage:ctx.skillDamage,skillSpecificDamage:ctx.skillSpecificDamage,skillFinalDamage:ctx.skillFinalDamage,skillIEDPct:projected.damageCompare.defense.eligible?ctx.skillIEDPct:null,targetDefensePct:projected.damageCompare.defense.eligible?ctx.targetDefensePct:null,uncappedMiddle:projected.damageCompare.cap.eligible?ctx.uncappedMiddle:null}};
      const inputParity=bridge.parity(legacy,projected.inputs.damageCompare);
      const specs=engine().availableChanges('magic','boss').map(def=>({key:def.key,delta:1}));
      const formulaParity=inputParity.pass?bridge.parity(engine().compareMany(legacy.comparisonContext,specs),engine().compareMany(projected.inputs.damageCompare.comparisonContext,specs)):inputParity;
      report.damageCompare={...report.damageCompare,inputParity,formulaParity,defenseParity:projected.damageCompare.defense.eligible?formulaParity:projected.damageCompare.defense,capParity:projected.damageCompare.cap.eligible?formulaParity:projected.damageCompare.cap};
    }
    if(projected.hexaEffect.eligible){
      const legacy={job:formalJob.internal,levels:{...projected.inputs.hexaEffect.levels},battleRows:rows,panelStats:{finalDamagePct:currentValues().finalDamagePct}},inputParity=bridge.parity(legacy,projected.inputs.hexaEffect),outputParity=inputParity.pass?bridge.parity(hexaEngine()?.evaluateJob(legacy),hexaEngine()?.evaluateJob(projected.inputs.hexaEffect)):inputParity;
      report.hexaEffect={...report.hexaEffect,inputParity,outputParity};
    }
    if(projected.planner.eligible){
      const legacy={job:formalJob.internal,attackType:'MAGIC',targetType:'BOSS',levels:{...projected.inputs.planner.levels},battleRows:rows,panelStats:{magicAttackPct:currentValues().magicAttackPct,bossAttackPct:currentValues().bossAttackPct,finalDamagePct:currentValues().finalDamagePct,iedPct:currentValues().iedPct,maxDamage:currentValues().maxDamage},targetDefensePct:targetDefensePctValue(),battleTimeSec:Number(battleSessionInfo?.battleTimeSec),baselineBattleRows:[]},projectedOpts={...projected.inputs.planner,baselineBattleRows:[]},inputParity=bridge.parity(legacy,projectedOpts),planner=window.GMSMHexaRoutePlanner;
      report.planner={...report.planner,inputParity,bigParity:inputParity.pass?bridge.parity(planner?.analyzeMode(legacy,'big'),planner?.analyzeMode(projectedOpts,'big')):inputParity,smallParity:inputParity.pass?bridge.parity(planner?.analyzeMode(legacy,'small'),planner?.analyzeMode(projectedOpts,'small')):inputParity};
    }
    const runs=[report.damageCompare.formulaParity,report.hexaEffect.outputParity,report.planner.bigParity,report.planner.smallParity].filter(Boolean);
    report.status=runs.some(x=>!x.pass)?'STOP_PARITY':runs.length?'ZERO_DIFF':(report.shared.eligible?'PARTIAL_AVAILABILITY':'BRIDGE_NOT_ELIGIBLE');
    return report;
  };

  // Regression harnesses consume the exact same formal family projection used by HEXA.
  // Exposing the existing function here does not duplicate or alter canonicalization rules.
  window.__GMSMDebug.formalBattleRowsForHexa=formalBattleRowsForHexa;
  window.__GMSMDebug.battleProvisionalRowEligibility=battleProvisionalRowEligibility;
  window.__GMSMDebug.recognizeBattleUsesColumn=recognizeBattleUsesColumn;
  window.__GMSMDebug.getBattlePerformanceTrace=()=>battlePerformanceTrace ? JSON.parse(JSON.stringify(battlePerformanceTrace)) : null;
  window.__GMSMDebug.getBattlePairPerformanceReport=()=>battlePairPerformanceReport ? JSON.parse(JSON.stringify(battlePairPerformanceReport)) : null;
  window.__GMSMDebug.getBattlePairPerformanceText=()=>battlePairPerformanceText(battlePairPerformanceReport);
  window.__GMSMDebug.downloadBattlePairPerformanceReport=()=>{
    const report=window.__GMSMDebug.getBattlePairPerformanceReport();
    if (!report) return false;
    const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
    const a=document.createElement('a'); a.href=url; a.download='battle-pair-performance-report.json'; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),0);
    return true;
  };
  window.__GMSMDebug.downloadBattlePerformanceTrace=()=>{
    const trace=window.__GMSMDebug.getBattlePerformanceTrace();
    if (!trace) return false;
    const url=URL.createObjectURL(new Blob([JSON.stringify(trace,null,2)],{type:'application/json'}));
    const a=document.createElement('a'); a.href=url; a.download='battle-performance-trace.json'; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),0);
    return true;
  };
  window.__GMSMDebug.getInteractivePerformanceTrace=()=>interactivePerformanceTrace ? JSON.parse(JSON.stringify(interactivePerformanceTrace)) : null;
  window.__GMSMDebug.downloadInteractivePerformanceTrace=()=>{
    const trace=window.__GMSMDebug.getInteractivePerformanceTrace();
    if (!trace) return false;
    const url=URL.createObjectURL(new Blob([JSON.stringify(trace,null,2)],{type:'application/json'}));
    const a=document.createElement('a'); a.href=url; a.download='max-damage-interactive-performance-trace.json'; a.click();
    setTimeout(()=>URL.revokeObjectURL(url),0);
    return true;
  };
  window.__GMSMDebug.runMaxDamageFinalValueEqualityRegression=runMaxDamageFinalValueEqualityRegression;
  window.__GMSMDebug.getBattleRenderContextState=()=>({active:Boolean(battleRenderContext),pendingMaxDamageRefresh:Boolean(maxDamagePendingRefresh)});

  els.battleExperimentBtn?.addEventListener('click',()=>{
    els.calcSection?.classList.remove('hidden');
    updateBattleDictionaryStatus();
    const target=els.battleDropZone?.closest('.cap-settings-wrap')||els.battleDropZone;
    target?.scrollIntoView({behavior:'smooth',block:'start'});
    setBattleStatus('Battle Session／技能字典實驗模式：可以不先辨識角色能力，直接上傳戰鬥分析。','neutral');
  });
  // UX2-R1: UI entry only. Reuse the existing renderer and its input bindings.
  document.getElementById('gmsmManualCharacterBtn')?.addEventListener('click',()=>{
    if (!els.fieldsGrid.children.length) renderFields();
    els.resultSection.classList.remove('hidden');
    els.calcSection.classList.remove('hidden');
    document.dispatchEvent(new Event('gmsm:manual-character-open'));
  });
  els.quickStart?.querySelectorAll('[data-quick-start-action]').forEach(button=>button.addEventListener('click',()=>{
    const action=button.dataset.quickStartAction;
    if (action==='character') els.dropZone?.scrollIntoView({behavior:'smooth',block:'center'});
    if (action==='simulation') els.simulationContext?.scrollIntoView({behavior:'smooth',block:'center'});
    if (action==='battle' || action==='hexa') {
      els.battleExperimentBtn?.click();
      if (action==='hexa') els.hexaEfficiencyPanel?.scrollIntoView({behavior:'smooth',block:'start'});
    }
  }));
  bindQuickEfficiencyEditing();
  bindAdvancedDirect();
  initEquipmentComparison();
  renderQuickEfficiency();
  renderAdvancedDirect();
  els.fileInput.addEventListener('change', e => {
    const file=e.target.files[0];
    e.target.value=''; // 取消後仍可再次選取同一張圖片。
    if(file)loadFile(file);
  });
  els.cropMode.addEventListener('change', () => { if (!image) return; drawSource(); prepareOCRCanvas(); updatePanelStatus(); });
  els.recognizeBtn.addEventListener('click', recognize);
  $('clearCharacterImageBtn')?.addEventListener('click', () => {
    if (!image || els.recognizeBtn.disabled || replacementBusy || window.GMSMOcrOperationPresentationV01?.getOwner()) return;
    if (previousCharacter) rollbackReplacement();
    characterImageRequest++;
    image = null;
    detectedPanel = null;
    setAbilitySource(null);
    els.fileInput.value = '';
    els.imageArea.classList.add('hidden');
    els.recognizeBtn.disabled = true;
    els.progressWrap.classList.add('hidden');
    els.panelStatus.className = 'panel-status neutral';
    els.panelStatus.textContent = '';
    for (const canvas of [els.sourceCanvas, els.ocrCanvas]) {
      canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    }
    hideError();
    els.fileInput.dispatchEvent(new Event('input', {bubbles:true}));
    window.GMSMPlayerStorageV01?.flush().catch(() => {});
  });
  els.clearBtn.addEventListener('click',()=>{
    const bridge=window.GMSMPlayerStateBridgeV01;
    bridge.importState(bridge.emptyState());
    window.GMSMPlayerStorageV01?.flush().catch(()=>{});
    els.targetDefense.dispatchEvent(new Event('input',{bubbles:true}));
    document.querySelectorAll('#gearSearchPriority,#battleShareGuide,#skillBattleShareGuide,#manualSkillBonus,#manualSkillBonus details').forEach(el=>el.open=false);
    hideError();
  });
  els.calculateBtn.addEventListener('click', calculate);
  [els.maxDamageSimulationEnabled,els.maxDamageSimulationValue].filter(Boolean).forEach(el=>el.addEventListener(el===els.maxDamageSimulationEnabled?'change':'input',()=>{
    const sim=updateSimulationContextUi();
    updateCalcContextStatus(); updateBaselineSummary(); updateAllCompareRowMeta();
    if (battleParsedRows.length && sim.status!=='SIMULATION_VALUE_REQUIRED' && sim.status!=='SIMULATION_VALUE_INVALID') refreshBattleDerivedContext();
    rerenderComparisonResultsIfVisible();
  }));
  [els.hexaMaxDamageSimulationEnabled,els.hexaMaxDamageSimulationValue].filter(Boolean).forEach(el=>el.addEventListener(el===els.hexaMaxDamageSimulationEnabled?'change':'input',()=>{
    updateHexaSimulationContextUi();
    // HEXA-only what-if: deliberately do not refresh Damage Compare, Battle
    // Evidence, Whole-Burst MaxDamage, or Formal Character.
    requestHexaEfficiencyRefresh();
  }));
  els.addCompareRow.addEventListener('click',()=>{ if(els.compareRows) els.compareRows.dataset.playerDefaults='0'; addCompareRow({delta:10}); });
  if (els.resetCompareRows) els.resetCompareRows.addEventListener('click',()=>{ ensureDefaultCompareRows(true); invalidateResults(); });
  els.targetType.addEventListener('change',()=>{ updateRecognitionSummary(); refreshCompareOptions(); updateCalcContextStatus(); updateAllCompareRowMeta(); refreshBattleDerivedContext({refreshHexa:false}); invalidateResults(); });
  const skillLookupJob=$('skillMultiplierJob');
  skillLookupJob.replaceChildren(new Option('選擇職業',''));
  for(const job of SELECTABLE_BATTLE_JOBS) skillLookupJob.add(new Option(job.name,job.name));
  resetSkillMultiplierChoices();
  for(const id of ['manualSkillDamage','manualSkillFinal']){
    $(id).addEventListener('input',()=>{
      renderQuickEfficiency();
      renderEquipmentComparison();
    });
  }
  skillLookupJob.addEventListener('change',()=>{
    clearManualSkillBonuses();
    resetQuickSkillUncappedShare();
    const selectedPreset=$('skillMultiplierSkill').value && $('skillMultiplierHint').textContent.startsWith('已帶入技能傷害');
    resetSkillMultiplierChoices();
    if(selectedPreset){
      els.skillDamage.value='';
      els.skillDamage.dispatchEvent(new Event('input',{bubbles:true}));
    }
  });
  $('skillMultiplierSkill').addEventListener('change',()=>{
    clearManualSkillBonuses();
    resetQuickSkillUncappedShare();
    updateSkillMultiplierLevels();
    applySkillMultiplierChoice();
  });
  $('skillMultiplierLevel').addEventListener('change',applySkillMultiplierChoice);
  els.skillDamage.addEventListener('input',()=>{
    const choice=selectedSkillMultiplierChoice();
    const level=$('skillMultiplierLevel').value;
    const preset=choice?.multiplier??choice?.levels?.[level];
    if (preset!==undefined && els.skillDamage.value!==String(preset)) {
      clearManualSkillBonuses();
      resetQuickSkillUncappedShare();
      resetSkillMultiplierChoices();
    }
  });
  [els.skillDamage,els.skillMagicDamage,els.skillFinalDamage].filter(Boolean).forEach(el=>el.addEventListener('input',()=>{ updateCalcContextStatus(); updateAllCompareRowMeta(); requestHexaEfficiencyRefresh(); invalidateResults(); }));
  [els.targetDefense,els.skillIED].filter(Boolean).forEach(el=>el.addEventListener('input',()=>{ updateCalcContextStatus(); updateAllCompareRowMeta(); refreshBattleDerivedContext({refreshHexa:false}); renderDualBattleStatus(); invalidateResults(); }));
  if (els.uncappedMiddle) els.uncappedMiddle.addEventListener('input',()=>{
    if (!settingCalibrationValue) {
      battleCalibration = els.uncappedMiddle.value.trim() ? {source:'manual'} : null;
      if (battleCalibration?.source==='manual') setBattleCalibrationStatus('目前使用手動 D；戰鬥分析自動校準暫不覆寫。','neutral');
    }
    updateCalcContextStatus(); updateAllCompareRowMeta(); invalidateResults();
  });
  els.fieldsGrid.addEventListener('input',ev=>{
    const fieldKey=String(ev.target?.dataset?.field||'');
    setManualCharacterCell(fieldKey,ev.target?.value);
    const isMaxDamage=fieldKey==='maxDamage';
    const refresh=()=>{
      updateSimulationContextUi();
      interactiveTraceSync('recognition summary render',()=>updateRecognitionSummary());
      interactiveTraceSync('calculation context render',()=>updateCalcContextStatus());
      interactiveTraceSync('comparison/baseline metadata refresh',()=>updateAllCompareRowMeta());
      interactiveTraceSync('Battle derived-context refresh',()=>refreshBattleDerivedContext());
      interactiveTraceSync('Damage Compare context refresh',()=>rerenderComparisonResultsIfVisible());
    };
    if (isMaxDamage) scheduleMaxDamageRefresh(ev);
    else refresh();
  });
  els.fieldsGrid.addEventListener('change',ev=>{
    if (String(ev.target?.dataset?.field||'')!=='maxDamage') return;
    if (!commitPendingMaxDamageRefresh('change',ev) && interactivePerformanceTrace) {
      interactivePerformanceTrace.eventCounts.change++;
      interactivePerformanceTrace.eventTrail.push({type:'change-without-pending-refresh',atMs:performance.now()-interactivePerformanceTrace.startedAt});
    }
  });
  els.fieldsGrid.addEventListener('focusout',ev=>{
    if (String(ev.target?.dataset?.field||'')==='maxDamage') commitPendingMaxDamageRefresh('blur',ev);
  });
  els.fieldsGrid.addEventListener('keydown',ev=>{
    if (ev.key!=='Enter' || String(ev.target?.dataset?.field||'')!=='maxDamage') return;
    if (commitPendingMaxDamageRefresh('enter',ev)) ev.preventDefault();
  });
  els.attackTypeSelect.addEventListener('change', () => {
    applyManualAttackTypePolicy();
    updateRecognitionSummary();
    const manual=els.attackTypeSelect.value;
    els.attackTypeStatus.textContent=manual?`目前使用：${manual==='magic'?'魔法':'物理'}`:'等待辨識';
    els.attackTypeHint.textContent=manual?'可隨時切換攻擊類型。':'上傳截圖後會自動判斷攻擊類型。';
    highlightActiveAttackGroup();
    ensureDefaultCompareRows(true);
    refreshCompareOptions();
    updateCalcContextStatus();
    updateAllCompareRowMeta();
    requestHexaEfficiencyRefresh();
    invalidateResults();
  });
  ['dragenter','dragover'].forEach(ev=>els.dropZone.addEventListener(ev,e=>{e.preventDefault();els.dropZone.classList.add('drag');}));
  ['dragleave','drop'].forEach(ev=>els.dropZone.addEventListener(ev,e=>{e.preventDefault();els.dropZone.classList.remove('drag');}));
  els.dropZone.addEventListener('drop', e => loadFile(e.dataTransfer.files[0]));
  if (els.battleBaselinePairInput) els.battleBaselinePairInput.addEventListener('change',e=>setBattlePairFiles('baseline',e.target.files));
  if (els.battleBurstPairInput) els.battleBurstPairInput.addEventListener('change',e=>setBattlePairFiles('burst',e.target.files));
  [[els.battleBaselinePairDropZone,'baseline'],[els.battleBurstPairDropZone,'burst']].forEach(([zone,role])=>{
    if(!zone) return;
    ['dragenter','dragover'].forEach(ev=>zone.addEventListener(ev,e=>{e.preventDefault();zone.classList.add('drag');}));
    ['dragleave','drop'].forEach(ev=>zone.addEventListener(ev,e=>{e.preventDefault();zone.classList.remove('drag');}));
    zone.addEventListener('drop',e=>setBattlePairFiles(role,e.dataTransfer.files));
  });
  if (els.battlePairAnalyzeBtn) els.battlePairAnalyzeBtn.addEventListener('click',runBattlePairWorkflow);
  if (els.battlePairResetBtn) els.battlePairResetBtn.addEventListener('click',()=>resetBattlePairFiles(true));
  renderBattlePairUploader();
  if (els.battleFileInput) els.battleFileInput.addEventListener('change',e=>loadBattleFiles(e.target.files));
  if (els.battleRecognizeBtn) els.battleRecognizeBtn.addEventListener('click',recognizeBattleAnalysis);
  if (els.battleClearBtn) els.battleClearBtn.addEventListener('click',()=>clearBattleAnalysis({clearCalibration:true}));
  if (els.battleSaveNoBurstBtn) els.battleSaveNoBurstBtn.addEventListener('click',saveCurrentBattleAsNoBurstBaseline);
  if (els.battleClearNoBurstBtn) els.battleClearNoBurstBtn.addEventListener('click',clearNoBurstBaseline);
  if (els.battleDropZone) {
    ['dragenter','dragover'].forEach(ev=>els.battleDropZone.addEventListener(ev,e=>{e.preventDefault();els.battleDropZone.classList.add('drag');}));
    ['dragleave','drop'].forEach(ev=>els.battleDropZone.addEventListener(ev,e=>{e.preventDefault();els.battleDropZone.classList.remove('drag');}));
    els.battleDropZone.addEventListener('drop',e=>loadBattleFiles(e.dataTransfer.files));
  }
  if (els.battleCopyNeedsBtn) els.battleCopyNeedsBtn.addEventListener('click',async()=>{
    const text=battleNeedsText();
    try { await navigator.clipboard.writeText(text); els.battleCopyNeedsBtn.textContent='✓ 已複製技能清單'; setTimeout(()=>{ if (els.battleCopyNeedsBtn) els.battleCopyNeedsBtn.textContent='複製「需要補資料的技能」清單'; },1400); }
    catch (_) { window.prompt('請複製以下技能清單：',text); }
  });
  updateSimulationContextUi();
  updateHexaSimulationContextUi();
  loadNoBurstBaselineFromStorage();
  renderEfficiencyBaselinePresentation();
  // The initial document markup is only a no-JS placeholder.  Route the true
  // no-image/no-session state through the same renderer that owns the Manual
  // entry control and its click binding.
  renderBattleRows();
  renderDualBattleStatus();
  renderQuickStart();
  // edit57 persistence bridge: state transfer only; no OCR scheduling changes.
  const persistenceClone=value=>JSON.parse(JSON.stringify(value,(key,item)=>['img','file'].includes(key)?undefined:item));
  const persistenceInputKeys=['targetType','skillDamage','skillMagicDamage','skillFinalDamage','targetDefense','skillIED','uncappedMiddle','maxDamageSimulationEnabled','maxDamageSimulationValue','hexaMaxDamageSimulationEnabled','hexaMaxDamageSimulationValue'];
  function hasCharacterDraft() {
    return Object.values(activeCharacterCells).some(cell=>cell?.availability==='KNOWN')
      || Object.keys(recognized).length>0
      || Boolean(els.rawText.textContent.trim());
  }
  // Store raw values so blank, zero and disabled inputs survive a round trip.
  const trialFields=['manualSkillDamage','manualSkillFinal','equipmentStableShareNumber','quickSkillShare','gmsmBossCapSkillIed',
    'gmsmAdvancedIedOld','gmsmAdvancedIedDelta','gmsmAdvancedMaxDamageDelta'];
  function defaultPlayerInputs(){
    return Object.fromEntries(persistenceInputKeys.map(key=>[key,{value:['skillMagicDamage','skillFinalDamage','skillIED'].includes(key)?'0':key==='targetType'?'boss':'',checked:false}]));
  }
  function resetPlayerTrials(){
    // Reset without firing input events or autosaving an intermediate character.
    cancelPendingMaxDamageRefresh();
    for(const [key,initial] of Object.entries(defaultPlayerInputs())){
      const el=els[key];
      if(!el)continue;
      if(el.type==='checkbox')el.checked=false;
      else el.value=initial.value;
      delete el.dataset.bossId;
      delete el.dataset.bossName;
    }
    $('quickBossPotion').checked=false;
    quickEfficiencyCustomDeltas.clear();
    quickDeltaDrafts.clear();
    quickEfficiencyEditingKeys.clear();
    invalidQuickDeltas.clear();
    quickEfficiencyFormulaKey='';
    equipmentGainEstimate=null;
    els.compareRows.replaceChildren();
    els.equipmentARows.replaceChildren();
    els.equipmentBRows.replaceChildren();
    restoreTrialSettings();
  }
  function exportTrialSettings(){
    return {
      ...Object.fromEntries(trialFields.map(id=>[id,$(id).value])),
      whole:$('equipmentStableEnabled').checked,armor:$('iedArmorBreak').checked,
      add:$('gmsmIedAdd').checked,job:skillLookupJob.value,
      skill:$('skillMultiplierSkill').value,level:$('skillMultiplierLevel').value
    };
  }
  function restoreTrialSettings(settings={}){
    const select=(el,value)=>{
      el.value=value??'';
      if(el.selectedIndex<0)el.selectedIndex=0;
    };
    select(skillLookupJob,settings.job);
    resetSkillMultiplierChoices();
    select($('skillMultiplierSkill'),settings.skill);
    updateSkillMultiplierLevels();
    select($('skillMultiplierLevel'),settings.level);
    window.GMSMMenuPickerV01?.refresh?.(skillLookupJob);
    for(const id of ['skillMultiplierSkill','skillMultiplierLevel']) window.GMSMMenuPickerV01?.refresh?.($(id));
    const choice=selectedSkillMultiplierChoice();
    const level=$('skillMultiplierLevel').value;
    const preset=choice?.multiplier??choice?.levels?.[level];
    if(preset!=null&&String(preset)===els.skillDamage.value){
      $('skillMultiplierHint').textContent=skillPresetHint(choice,preset);
    }
    for(const id of trialFields)$(id).value=settings[id]??$(id).defaultValue;
    $('equipmentStableEnabled').checked=settings.whole===true;
    $('iedArmorBreak').checked=settings.armor===true;
    $('equipmentArmor').checked=$('iedArmorBreak').checked;
    syncSkillIed($('gmsmBossCapSkillIed').value);
    $(settings.add===true?'gmsmIedAdd':'gmsmIedReplace').checked=true;
  }
  function exportPlayerState(){
    const inputs={};for(const key of persistenceInputKeys){const el=els[key];if(el)inputs[key]={value:el.value,checked:el.checked,bossId:el.dataset.bossId||'',bossName:el.dataset.bossName||''};}
    const equipment=side=>[...(side==='A'?els.equipmentARows:els.equipmentBRows).querySelectorAll('.gmsm-equipment-row')].map(row=>({key:row.querySelector('select').value,value:row.querySelector('input').value}));
    return {state:persistenceClone({version:1,characterSlotId:r5ActiveSlotId(),jobInternal:String(currentBattleFormalJob()?.internal||els.jobSelect.value||''),job:els.jobSelect.value,attackType:els.attackTypeSelect.value,recognized,activeCharacterCells,manualAttackTypeCell,currentViewProfile,inferredAttackType,detectedPanel,rawText:els.rawText.textContent,characterShown:!els.resultSection.classList.contains('hidden') && hasCharacterDraft(),inputs,equipment:{A:equipment('A'),B:equipment('B')},compare:[...els.compareRows.querySelectorAll('.compare-row')].map(row=>({key:row.querySelector('select').value,delta:row.querySelector('input').value,normalizedCurrentPct:row.dataset.normalizedCurrentPct})),trialSettings:exportTrialSettings(),quickBossPotion:$('quickBossPotion').checked,quickDeltas:[...quickEfficiencyCustomDeltas],hexaLevels:exportHexaLevelsForPersistence(),r5CurrentStateRevision,hasCompared:!els.comparisonResults.classList.contains('hidden'),battle:{rows:battleParsedRows,session:battleSessionInfo,calibration:battleCalibration,baseline:battleNoBurstBaseline,baselineIsCurrent:battleNoBurstBaseline?.sourceRuntimeId===BATTLE_RUNTIME_ID && battleNoBurstBaseline?.sourceDatasetRevision===battleDatasetRevision,images:battleImages,activeIndex:battleActiveFileIndex,rawText:els.battleRawText?.textContent||''},r5:{schemaVersion:1,repositoryBundle:r5LiveBattleSessions?.exportBundle?.()||null,activePairId:r5ActivePairId},r5Migration:r5MigrationState}),media:{ability:abilitySource,battle:battleImages.map(item=>item.file||item.img),baselineFiles:battlePairBaselineFiles,burstFiles:battlePairBurstFiles}};
  }
  function importPlayerState(payload,media={}){
    $('replacementError')?.remove();
    if(previousCharacter)endReplacement();
    if(battleRecognitionRunning || battlePairWorkflowRunning)throw Error('辨識中不能切換存檔。');
    const state=persistenceClone(payload);
    if(state.characterShown===false && media.ability?.img){
      Object.assign(state,{recognized:{},activeCharacterCells:{},currentViewProfile:null,
        inferredAttackType:null,rawText:'',hasCompared:false});
      if(state.battle)state.battle.calibration=null;
    }
    const originalImportState=persistenceClone(state);
    if(state.version!==1 || !Array.isArray(state.battle?.rows))throw Error('角色存檔格式不相容。');
    resetPlayerTrials();
    clearBattleAnalysis({clearCalibration:true});clearCharacterDataForJobChange();
    applySelectedJob(state.job||'',{persist:true,reprocess:false});
    const canonicalImportJob=r5CanonicalJobForState(state);
    r5CurrentStateRevision=Math.max(0,Number(state.r5CurrentStateRevision)||0);
    recognized=state.recognized||{};activeCharacterCells=restoreCharacterCells(state.activeCharacterCells);manualAttackTypeCell=state.manualAttackTypeCell||null;
    currentViewProfile=state.currentViewProfile||null;inferredAttackType=state.inferredAttackType||null;detectedPanel=state.detectedPanel||null;
    els.attackTypeSelect.value=state.attackType||'';
    window.GMSMMenuPickerV01?.refresh(els.attackTypeSelect);
    image=media.ability?.img||null;
    setAbilitySource(image&&media.ability?.blob?{blob:media.ability.blob,id:media.ability.id}:null);
    els.imageArea.classList.toggle('hidden',!image);
    els.rawText.textContent=state.rawText||'';
    // Old profiles can contain controls that the current calculator no longer exposes.
    // Keep the independent HEXA inputs and battle calibration in their own workflows.
    const inputs={...state.inputs,targetType:{value:'boss'},skillMagicDamage:{value:'0'},
      skillFinalDamage:{value:'0'},skillIED:{value:'0'},maxDamageSimulationEnabled:{checked:false},
      maxDamageSimulationValue:{value:''}};
    const defense=inputs.targetDefense?.value;
    const presets=window.GMSMBossIgnoreDefensePresetsV01?.presets||[];
    if(!presets.some(p=>Number(p.ignoreDefensePct)===Number(defense)))inputs.targetDefense={value:''};
    for(const key of persistenceInputKeys){
      const el=els[key],value=inputs[key];
      if(!el||!value)continue;
      el.value=value.value??'';
      if(typeof value.checked==='boolean')el.checked=value.checked;
      for(const field of ['bossId','bossName']){
        if(value[field])el.dataset[field]=value[field];else delete el.dataset[field];
      }
    }
    try{localStorage.setItem(HEXA_LEVEL_STORAGE_KEY,JSON.stringify(state.hexaLevels||{}));localStorage.setItem('gmsm-efficiency-boss-defense',els.targetDefense.value);localStorage.setItem('gmsm-efficiency-boss-preset',els.targetDefense.dataset.bossId||'');}catch(_){}
    $('quickBossPotion').checked=state.quickBossPotion===true;
    if(state.trialSettings)restoreTrialSettings(state.trialSettings);
    for(const [key,value] of state.quickDeltas||[]){
      const message=numericError(value,{integer:integerStat(key)});
      if(message){
        invalidQuickDeltas.set(key,{value:String(value??''),message});
        quickEfficiencyEditingKeys.add(key);
      }else quickEfficiencyCustomDeltas.set(key,Number(value));
    }
    const characterShown=Boolean(state.characterShown!==false && hasCharacterDraft());
    $('gmsm-efficiency-calculator').classList.toggle('gmsm-manual-character',characterShown&&!image);
    if(!characterShown)document.querySelector('.upload-card')?.classList.remove('ux-character-source-hidden');
    renderFields();els.resultSection.classList.toggle('hidden',!characterShown);els.calcSection.classList.toggle('hidden',!characterShown);
    if(image){drawSource();prepareOCRCanvas();updatePanelStatus();els.imageArea.classList.remove('hidden');}
    els.recognizeBtn.disabled=!image;
    for(const spec of state.compare||[]){addCompareRow(spec);const row=els.compareRows.lastElementChild;if(row)row.querySelector('input').value=spec.delta;}
    for(const side of ['A','B']){const host=side==='A'?els.equipmentARows:els.equipmentBRows;host.innerHTML='';for(const spec of state.equipment?.[side]?.length?state.equipment[side]:[{value:''}]){addEquipmentRow(side,spec);host.lastElementChild.querySelector('input').value=spec.value;}}
    battleParsedRows=state.battle.rows;battleSessionInfo=state.battle.session||null;if(battleSessionInfo)battleSessionInfo.rows=battleParsedRows;
    battleRowIdSerial=Math.max(0,...battleParsedRows.map(row=>Number(String(row.rowId||'').replace('row_',''))||0));
    battleCalibration=state.battle.calibration||null;
    if(String(battleCalibration?.source||'')==='battle-auto'){
      battleCalibration={...battleCalibration,source:'battle-legacy-unverified',evidenceState:'LEGACY_UNVERIFIED'};
      if(els.uncappedMiddle) els.uncappedMiddle.value='';
    }
    battleNoBurstBaseline=state.battle.baseline||null;
    if(battleNoBurstBaseline){battleNoBurstBaseline.sourceRuntimeId=state.battle.baselineIsCurrent?BATTLE_RUNTIME_ID:'restored-profile';if(state.battle.baselineIsCurrent)battleNoBurstBaseline.sourceDatasetRevision=battleDatasetRevision;}
    const activeSlot=r5ActiveSlotId(),sourceSlot=String(state.characterSlotId||'');
    r5MigrationState=state.r5Migration||null;
    const explicitOwnerMismatch=Boolean(sourceSlot&&activeSlot&&sourceSlot!==activeSlot);
    r5RestoreQuarantine=null;
    if(explicitOwnerMismatch){
      r5RestoreQuarantine={reason:'SLOT_OWNER_MISMATCH',sourceSlot,activeSlot};r5ActivePairId=null;
      battleParsedRows=[];battleSessionInfo=null;battleNoBurstBaseline=null;battleCalibration=null;
      setBattleStatus('這份備份的戰鬥紀錄屬於另一個角色存檔，已隔離；角色能力可還原，但戰鬥證據不會跨角色使用。','warn');
    } else if(state.r5?.repositoryBundle && r5LiveBattleSessions?.importBundle){
      try {
        r5LiveBattleSessions.importBundle(state.r5.repositoryBundle);
        const bundle=r5LiveBattleSessions.bundle;const sessions=bundle.sessionRepository.serialize().records||[];const pairs=bundle.pairRepository.serialize().records||[];
        const badSession=sessions.flatMap(x=>x.revisions||[]).find(x=>String(x.characterSlotId)!==activeSlot||String(x.jobInternal)!==canonicalImportJob);
        const badPair=pairs.flatMap(x=>x.revisions||[]).find(x=>String(x.characterSlotId)!==activeSlot||String(x.jobInternal)!==canonicalImportJob);
        if(badSession||badPair)throw new Error('R5_REPOSITORY_OWNER_MISMATCH');
        r5ActivePairId=state.r5.activePairId||null;
        const restoredPair=r5ActivePairId?bundle.pairRepository.getCurrent(r5ActivePairId):null;
        const burstRef=battleSessionInfo?.r5SessionRef||restoredPair?.fullBurstSessionRef||null;
        const baselineRef=battleNoBurstBaseline?.r5SessionRef||restoredPair?.baselineSessionRef||null;
        if(battleSessionInfo&&burstRef)r5LiveBattleSessions.bindExisting(battleSessionInfo,burstRef);
        if(battleNoBurstBaseline&&baselineRef)battleNoBurstBaseline.r5SessionRef={sessionId:baselineRef.sessionId,sessionRevision:baselineRef.sessionRevision};
        if(battleSessionInfo)r5ProjectTrustedSessionHexaToLegacy(battleSessionInfo,burstRef,canonicalImportJob);
        if(battleNoBurstBaseline)r5ProjectTrustedSessionHexaToLegacy(battleNoBurstBaseline,baselineRef,canonicalImportJob);
      } catch(error) { console.warn('[R5-ASTRA] repository restore quarantined',error); r5RestoreQuarantine={reason:String(error?.message||error),sourceSlot:sourceSlot||null,activeSlot};r5ActivePairId=null;battleParsedRows=[];battleSessionInfo=null;battleNoBurstBaseline=null;battleCalibration=null; }
    } else if((state.battle?.session||state.battle?.baseline)&&window.GMSMR5LegacyMigrationV1?.migrateLegacyPlayerState&&r5LiveBattleSessions?.importBundle){
      try{
        const migrated=window.GMSMR5LegacyMigrationV1.migrateLegacyPlayerState(originalImportState,{characterSlotId:activeSlot,jobInternal:canonicalImportJob,migratedAt:new Date().toISOString()});
        r5LiveBattleSessions.importBundle(migrated.repositoryBundle);r5ActivePairId=migrated.migratedRefs?.pairId||null;
        r5MigrationState={schema:migrated.migrationSchema,version:migrated.migrationVersion,fingerprint:migrated.migrationFingerprint,legacyBackup:migrated.legacyBackup,warnings:migrated.warnings};
        // Legacy numerics are hints only: remove them from the live formal projection until explicit confirmation.
        if(battleSessionInfo){battleSessionInfo.hexaContextSnapshot=null;const id=migrated.migratedRefs?.fullBurstSessionId;if(id){const rs=r5LiveBattleSessions.bundle.sessionRepository.getCurrent(id);if(rs)r5LiveBattleSessions.bindExisting(battleSessionInfo,{sessionId:rs.sessionId,sessionRevision:rs.sessionRevision});}}
        if(battleNoBurstBaseline){battleNoBurstBaseline.hexaContextSnapshot=null;const id=migrated.migratedRefs?.baselineSessionId;if(id){const rs=r5LiveBattleSessions.bundle.sessionRepository.getCurrent(id);if(rs)battleNoBurstBaseline.r5SessionRef={sessionId:rs.sessionId,sessionRevision:rs.sessionRevision};}}
      }catch(error){console.warn('[R5-ASTRA] legacy migration quarantined',error);r5RestoreQuarantine={reason:'LEGACY_MIGRATION_FAILED',detail:String(error?.message||error),activeSlot};r5ActivePairId=null;}
    } else r5ActivePairId=null;
    const restoredActiveR5=r5RestoreQuarantine?null:r5CaptureLiveBattleSession(battleSessionInfo);
    if(restoredActiveR5) r5ReviseLiveBattleSession('RESTORED_ACTIVE_PROJECTION',battleSessionInfo);
    if(!r5RestoreQuarantine && battleNoBurstBaseline && !battleNoBurstBaseline.r5SessionRef){
      const baselineShadow={...battleNoBurstBaseline,sessionId:`restored_baseline_${Date.now()}`,job:battleNoBurstBaseline.jobInternal||state.job,hexaRole:'BASELINE',provenance:'BATTLE_OCR',rows:(battleNoBurstBaseline.rows||[]).map(row=>({...row}))};
      const capturedBaseline=r5CaptureLiveBattleSession(baselineShadow,{role:window.GMSMR5StateRepositoriesV1?.SESSION_ROLE?.BASELINE});
      if(capturedBaseline) battleNoBurstBaseline.r5SessionRef={sessionId:capturedBaseline.sessionId,sessionRevision:capturedBaseline.sessionRevision};
    }
    saveNoBurstBaselineToStorage();
    battleImages=(state.battle.images||[]).map((item,index)=>({...item,img:media.battle?.[index]?.img,file:media.battle?.[index]?.file})).filter(item=>item.img);
    battlePairBaselineFiles=media.baselineFiles||[];battlePairBurstFiles=media.burstFiles||[];renderBattlePairUploader();
    if(battleImages.length)setActiveBattleFile(state.battle.activeIndex||0);
    if(els.battleRawText)els.battleRawText.textContent=state.battle.rawText||'';
    renderBattleRows();renderBattleSessionSummary();renderBattleResearchSummary();renderDualBattleStatus();
    if(battleCalibration?.source!=='manual') publishAutomaticBaselineCalibration(battleNoBurstBaseline,{announce:false});
    requestHexaEfficiencyRefresh();
    if(els.battleClearBtn)els.battleClearBtn.disabled=!battleImages.length && !battleParsedRows.length;
    if(battleParsedRows.length)setBattleStatus('已還原儲存的戰鬥分析，無需重新辨識。','ok');
    renderQuickEfficiency();renderEquipmentComparison();updateAllCompareRowMeta();renderQuickStart();
    $('equipmentStableEnabled').dispatchEvent(new Event('change'));
    if(state.hasCompared){const previous=renderComparisonResults.suppressScroll;renderComparisonResults.suppressScroll=true;try{calculate();}finally{renderComparisonResults.suppressScroll=previous;}}
  }
  window.GMSMPlayerStateBridgeV01=Object.freeze({panelValue,exportState:exportPlayerState,importState:importPlayerState,clearBattle(){resetBattlePairFiles();clearBattleAnalysis({clearCalibration:true});clearNoBurstBaseline();battleCalibration=null;if(els.uncappedMiddle)els.uncappedMiddle.value='';setBattlePairStatus('已清除戰鬥分析、無增傷基準及已選圖片；角色能力保留。','neutral');},emptyState(){return {version:1,job:'',jobInternal:'',attackType:'',quickBossPotion:false,trialSettings:{},recognized:{},activeCharacterCells:{},manualAttackTypeCell:null,currentViewProfile:null,inferredAttackType:null,detectedPanel:null,rawText:'',characterShown:false,quickDeltas:[],hexaLevels:{},r5CurrentStateRevision:0,compare:[],equipment:{A:[],B:[]},inputs:defaultPlayerInputs(),hasCompared:false,battle:{rows:[],session:null,calibration:null,baseline:null,images:[]},r5:null};}});
  // end edit57 persistence bridge.
  window.addEventListener('beforeunload', () => { if (worker) worker.terminate().catch(()=>{}); if (structuredShadowWorker) structuredShadowWorker.terminate().catch(()=>{}); if (nameWorker) nameWorker.terminate().catch(()=>{}); if (numericWorker) numericWorker.terminate().catch(()=>{}); });
})();

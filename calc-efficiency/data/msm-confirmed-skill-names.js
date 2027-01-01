/*
 * MapleStory M 戰鬥分析「實機正式名稱」覆寫層
 *
 * 規則：只有已從 MapleStory M 遊戲內戰鬥分析畫面直接確認的名稱才放進來。
 * PC WZ 字典仍負責大範圍候選與 skillID/family 關聯；本檔負責 M 實際顯示名稱、職業歸屬與 Variant。
 * 未經遊戲畫面確認的 OCR 猜測／玩家手動輸入，不可直接寫入本檔。
 * 重要：entries 是『實機已觀測名稱子集』，不代表該職業的完整技能清單；截圖未出現不得作為排除證據。
 */
window.GMSMConfirmedBattleSkillNames = {
  version: '1.7',
  updatedAt: '2026-08-20',
  entries: [
    {
      jobName: '卡蒂娜', ownerJobID: '6400', jobID: '40004', skillID: '400041033',
      battleName: 'A.D大砲', canonicalSkillName: '召喚：A.D大砲', familyName: '召喚：A.D大砲',
      aliases: ['A.D大砲'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6400', jobID: '40004', skillID: '400041035',
      battleName: '鏈之藝術：護佑', canonicalSkillName: '鏈之藝術：護佑', familyName: '鏈之藝術：護佑',
      aliases: ['鏈之藝術：護佑'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6412', jobID: '40004', skillID: '400041074',
      battleName: '武器變換最終章', canonicalSkillName: '武器變換終章', familyName: '武器變換終章',
      aliases: ['武器變換最終章', '武器變換終章'], source: 'MapleStory M 戰鬥分析實機截圖；2026-08-19 截圖重新核對正式顯示為「武器變換最終章」'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6412', jobID: '40004', skillID: '400041041',
      battleName: '鏈之藝術：漩渦', canonicalSkillName: '鏈之藝術：漩渦', familyName: '鏈之藝術：漩渦',
      aliases: ['鏈之藝術：漩渦'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6412', jobID: '6412', skillID: '64121003',
      battleName: '召喚：狼牙棒', canonicalSkillName: '召喚：狼牙棒', familyName: '召喚：狼牙棒',
      aliases: ['召喚：狼牙棒'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6412', jobID: '6412', skillID: '64121002',
      battleName: '鏈之藝術：鎖鏈風暴', canonicalSkillName: '鏈之藝術：鎖鏈風暴', familyName: '鏈之藝術：鎖鏈風暴',
      aliases: ['鏈之藝術：鎖鏈風暴'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6411', jobID: '6412', skillID: '64120006',
      battleName: '武器變換III', canonicalSkillName: '武器變換Ⅲ', familyName: '武器變換',
      aliases: ['武器變換III', '武器變換Ⅲ'], variant: 'III', verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6412', jobID: '6412', skillID: '64121001',
      battleName: '鏈之藝術：束縛鎖鏈', canonicalSkillName: '鏈之藝術：束縛鎖鏈', familyName: '鏈之藝術：束縛鎖鏈',
      aliases: ['鏈之藝術：束縛鎖鏈'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6410', jobID: '6410', skillID: '64101002',
      battleName: '召喚：炸裂迴旋', canonicalSkillName: '召喚：炸裂迴旋', familyName: '召喚：炸裂迴旋',
      aliases: ['召喚：炸裂迴旋'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6411', jobID: '6411', skillID: '64111002',
      battleName: '召喚：散彈射擊', canonicalSkillName: '召喚：散彈射擊', familyName: '召喚：散彈射擊',
      aliases: ['召喚：散彈射擊'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6412', jobID: '6412', skillID: '64121053',
      battleName: '職業代理人', canonicalSkillName: '職業代理人', familyName: '職業代理人',
      aliases: ['職業代理人'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6411', jobID: '6412', skillID: '64120000',
      battleName: '鏈之藝術：鞭擊III強化', canonicalSkillName: '鏈之藝術：鞭擊III強化', familyName: '鏈之藝術：鞭擊',
      aliases: ['鏈之藝術：鞭擊III強化', '鏈之藝術：鞭擊Ⅲ強化'], variant: 'III強化', verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6412', jobID: '6412', skillID: '64121021',
      battleName: '召喚：重擊磚頭', canonicalSkillName: '召喚：重擊磚頭', familyName: '召喚：重擊磚頭',
      aliases: ['召喚：重擊磚頭'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6412', jobID: '6412', skillID: '64121052',
      battleName: '鏈之藝術：強化撞擊', canonicalSkillName: '鏈之藝術：強化撞擊', familyName: '鏈之藝術：強化撞擊',
      aliases: ['鏈之藝術：強化撞擊'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '卡蒂娜', ownerJobID: '6411', jobID: '6411', skillID: '64111003',
      battleName: '召喚：紫焱幻刀', canonicalSkillName: '召喚：紫焱幻刀', familyName: '召喚：紫焱幻刀',
      aliases: ['召喚：紫焱幻刀'], source: 'MapleStory M 戰鬥分析實機截圖'
    }
    ,

    {
      jobName: '凱殷', ownerJobID: '6312', jobID: '40003', skillID: '400031061',
      battleName: '[具現] 龍之爆裂', canonicalSkillName: '[具現]龍之爆裂', familyName: '[具現]龍之爆裂',
      aliases: ['[具現] 龍之爆裂', '[具現]龍之爆裂'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張）'
    },
    {
      jobName: '凱殷', ownerJobID: '6312', jobID: '40003', skillID: '400031062',
      battleName: '死亡降臨', canonicalSkillName: '死亡降臨', familyName: '死亡降臨',
      aliases: ['死亡降臨'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張）'
    },
    {
      jobName: '凱殷', ownerJobID: '6310', jobID: '6310', skillID: '63101005',
      battleName: '龍炸裂', canonicalSkillName: '龍炸裂', familyName: '龍炸裂',
      aliases: ['龍炸裂'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張）'
    },
    {
      jobName: '凱殷', ownerJobID: '6310', jobID: '40003', skillID: '400031066',
      battleName: '掌握痛苦', canonicalSkillName: '掌握痛苦', familyName: '掌握痛苦',
      aliases: ['掌握痛苦'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張；同一場存在兩個獨立傷害來源列）'
    },
    {
      jobName: '凱殷', ownerJobID: '6300', jobID: '6300', skillID: '63001000',
      battleName: '衝擊箭', canonicalSkillName: '衝擊箭', familyName: '衝擊箭',
      aliases: ['衝擊箭'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張）'
    },
    {
      jobName: '凱殷', ownerJobID: '6312', jobID: '6312', skillID: '63121006',
      battleName: '[處刑] 毒針', canonicalSkillName: '[處刑]毒針', familyName: '[處刑]毒針',
      aliases: ['[處刑] 毒針', '[處刑]毒針'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張）'
    },
    {
      jobName: '凱殷', ownerJobID: '6312', jobID: '6312', skillID: '63120102',
      battleName: '[具現] 破塵箭', canonicalSkillName: '[具現]破塵箭', familyName: '[具現]破塵箭',
      aliases: ['[具現] 破塵箭', '[具現]破塵箭'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張）'
    },
    {
      jobName: '凱殷', ownerJobID: '6312', jobID: '6312', skillID: '63120140',
      battleName: '[具現/處刑] 暗地狙擊', canonicalSkillName: '[具現/處刑]暗地狙擊', familyName: '[具現/處刑]暗地狙擊',
      aliases: ['[具現/處刑] 暗地狙擊', '[具現/處刑]暗地狙擊'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張）'
    },
    {
      jobName: '凱殷', ownerJobID: '6312', jobID: '6312', skillID: '63121040',
      battleName: '暗地狙擊', canonicalSkillName: '暗地狙擊', familyName: '暗地狙擊',
      aliases: ['暗地狙擊'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張）'
    },
    {
      jobName: '凱殷', ownerJobID: '6311', jobID: '6311', skillID: '63110011',
      battleName: '死亡祝福', canonicalSkillName: '死亡祝福', familyName: '死亡祝福',
      aliases: ['死亡祝福'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張）'
    },
    {
      jobName: '凱殷', ownerJobID: '6312', jobID: '6312', skillID: '63121004',
      battleName: '[處刑] 鎖鏈鐮刀', canonicalSkillName: '[處刑]鎖鏈鐮刀', familyName: '[處刑]鎖鏈鐮刀',
      aliases: ['[處刑] 鎖鏈鐮刀', '[處刑]鎖鏈鐮刀'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張）'
    },
    {
      jobName: '凱殷', ownerJobID: '6311', jobID: '6311', skillID: '63111009',
      battleName: '殘留憤恨', canonicalSkillName: '殘留憤恨', familyName: '殘留憤恨',
      aliases: ['殘留憤恨'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張）'
    },
    {
      jobName: '凱殷', ownerJobID: '6311', jobID: '6311', skillID: '63111007',
      battleName: '[處刑] 衝擊利刃', canonicalSkillName: '[處刑]衝擊利刃', familyName: '[處刑]衝擊利刃',
      aliases: ['[處刑] 衝擊利刃', '[處刑]衝擊利刃'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張；名稱正式確認，底層可能另有強化 SkillID）'
    },
    {
      jobName: '凱殷', ownerJobID: '6310', jobID: '6310', skillID: '63101004',
      battleName: '散射箭', canonicalSkillName: '散射箭', familyName: '散射箭',
      aliases: ['散射箭'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張；名稱正式確認，底層可能另有強化 SkillID）'
    },
    {
      jobName: '凱殷', ownerJobID: '6310', jobID: '6310', skillID: '63100104',
      battleName: '[具現] 散射箭', canonicalSkillName: '[具現]散射箭', familyName: '[具現]散射箭',
      aliases: ['[具現] 散射箭', '[具現]散射箭'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張）'
    },
    {
      jobName: '凱殷', ownerJobID: '6310', jobID: '6310', skillID: '63100100',
      battleName: '[具現] 衝擊箭', canonicalSkillName: '[具現]衝擊箭', familyName: '[具現]衝擊箭',
      aliases: ['[具現] 衝擊箭', '[具現]衝擊箭'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-19，同場 4 張）'
    },
    {
      jobName: '破風使者', ownerJobID: '1312', jobID: '40003', skillID: '400031003',
      battleName: '狂風呼嘯', canonicalSkillName: '狂風呼嘯', familyName: '狂風呼嘯',
      aliases: ['狂風呼嘯'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 2 張）'
    },
    {
      jobName: '破風使者', ownerJobID: '1312', jobID: '40003', skillID: '400031058',
      battleName: '漩渦巨球', canonicalSkillName: '漩渦巨球', familyName: '漩渦巨球',
      aliases: ['漩渦巨球'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 2 張）'
    },
    {
      jobName: '破風使者', ownerJobID: '1312', jobID: '1312', skillID: '13121055',
      battleName: '暴風加護', canonicalSkillName: '暴風加護', familyName: '暴風加護',
      aliases: ['暴風加護'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 2 張）'
    },
    {
      jobName: '破風使者', ownerJobID: '1312', jobID: '40003', skillID: '400031022',
      battleName: '風轉奇想', canonicalSkillName: '風轉奇想', familyName: '風轉奇想',
      aliases: ['風轉奇想'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 2 張）'
    },
    {
      jobName: '破風使者', ownerJobID: '1312', jobID: '40003', skillID: '400031030',
      battleName: '西爾芙之壁', canonicalSkillName: '西爾芙之壁', familyName: '西爾芙之壁',
      aliases: ['西爾芙之壁'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 2 張）'
    },
    {
      jobName: '破風使者', ownerJobID: '1312', jobID: '1312', skillID: '13120003',
      battleName: '風妖精之箭 III', canonicalSkillName: '風妖精之箭Ⅲ', familyName: '風妖精之箭',
      aliases: ['風妖精之箭 III', '風妖精之箭III', '風妖精之箭Ⅲ'], variant: 'III', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 2 張；正式顯示含空格與 III）'
    },
    {
      jobName: '破風使者', ownerJobID: '1312', jobID: '1312', skillID: '13121001',
      battleName: '天空之歌', canonicalSkillName: '天空之歌', familyName: '天空之歌',
      aliases: ['天空之歌'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 2 張）'
    },
    {
      jobName: '破風使者', ownerJobID: '1312', jobID: '1312', skillID: '13121052',
      battleName: '季風', canonicalSkillName: '季風', familyName: '季風',
      aliases: ['季風'], source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 2 張）'
    },

    {
      jobName: '菈菈', ownerJobID: '16212', jobID: '16214', skillID: '162141500',
      battleName: '花花綠綠大草原', canonicalSkillName: '花花綠綠大草原', familyName: '花花綠綠大草原',
      aliases: ['花花綠綠大草原'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '菈菈', ownerJobID: '16212', jobID: '40002', skillID: '400021123',
      battleName: '日江山風', canonicalSkillName: '日江山風', familyName: '日江山風',
      aliases: ['日江山風'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '菈菈', ownerJobID: '16212', jobID: '40002', skillID: '400021122',
      battleName: '大大的舒展', canonicalSkillName: '大大的舒展', familyName: '大大的舒展',
      aliases: ['大大的舒展'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '菈菈', ownerJobID: '16212', jobID: '40002', skillID: '400021130',
      battleName: '蜿蜒的山脊', canonicalSkillName: '蜿蜒的山脊', familyName: '蜿蜒的山脊',
      aliases: ['蜿蜒的山脊'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '菈菈', ownerJobID: '16212', jobID: '40002', skillID: '400021129',
      battleName: '翻騰的精氣', canonicalSkillName: '翻騰的精氣', familyName: '翻騰的精氣',
      aliases: ['翻騰的精氣'], verification: 'observed_in_battle', evidenceCount: 2, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；跨圖重疊觀測）'
    },
    {
      jobName: '菈菈', ownerJobID: '16200', jobID: '16200', skillID: '162001000',
      battleName: '精氣散播', canonicalSkillName: '精氣散播', familyName: '精氣散播',
      aliases: ['精氣散播'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；普通版已觀測，不排除 VI 版本）'
    },
    {
      jobName: '菈菈', ownerJobID: '16210', jobID: '16210', skillID: '162101012',
      battleName: '山之種子', canonicalSkillName: '山之種子', familyName: '山之種子',
      aliases: ['山之種子'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '菈菈', ownerJobID: '16210', jobID: '16210', skillID: '162100008',
      battleName: '釋放：日光井', canonicalSkillName: '釋放：日光井', familyName: '釋放：日光井',
      aliases: ['釋放：日光井', '釋放:日光井'], verification: 'observed_in_battle', evidenceCount: 2, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；普通版已觀測，不排除 VI 版本）'
    },
    {
      jobName: '菈菈', ownerJobID: '16211', jobID: '16211', skillID: '162111005',
      battleName: '喚醒', canonicalSkillName: '喚醒', familyName: '喚醒',
      aliases: ['喚醒'], verification: 'observed_in_battle', evidenceCount: 2, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；普通版已觀測，不排除其他版本）'
    },
    {
      jobName: '菈菈', ownerJobID: '16210', jobID: '16210', skillID: '162100002',
      battleName: '釋放：波瀾之江', canonicalSkillName: '釋放：波瀾之江', familyName: '釋放：波瀾之江',
      aliases: ['釋放：波瀾之江', '釋放:波瀾之江'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；普通版已觀測，不排除 VI 版本）'
    },
    {
      jobName: '菈菈', ownerJobID: '16210', jobID: '16210', skillID: '162100005',
      battleName: '釋放：旋風', canonicalSkillName: '釋放：旋風', familyName: '釋放：旋風',
      aliases: ['釋放：旋風', '釋放:旋風'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；普通版已觀測，不排除 VI 版本）'
    },
    {
      jobName: '菈菈', ownerJobID: '16200', jobID: '16200', skillID: '162000003',
      battleName: '小山靈', canonicalSkillName: '小山靈', familyName: '小山靈',
      aliases: ['小山靈'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },

    {
      jobName: '施亞', ownerJobID: 'MSM_SIA', jobID: 'MSM_SIA', skillID: 'msm:sia:001',
      battleName: '原初星輝', canonicalSkillName: '原初星輝', familyName: '原初星輝',
      aliases: ['原初星輝', '原初星途'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '施亞', ownerJobID: 'MSM_SIA', jobID: 'MSM_SIA', skillID: 'msm:sia:002',
      battleName: '繁星XI - 月狠座', canonicalSkillName: '繁星XI - 月狠座', familyName: '繁星XI - 月狠座',
      aliases: ['繁星XI - 月狠座', '繁星 XI - 月狠座', '繁星XI - 月狼座', '繁星 XI - 月狼座'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖；正式字依使用者確認'
    },
    {
      jobName: '施亞', ownerJobID: 'MSM_SIA', jobID: 'MSM_SIA', skillID: 'msm:sia:003',
      battleName: '繁星重啟平衡', canonicalSkillName: '繁星重啟平衡', familyName: '繁星重啟平衡',
      aliases: ['繁星重啟平衡', '緊星重啟平衡', '緊呈重啟平衡', '緊呈重啟平衡 p'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '施亞', ownerJobID: 'MSM_SIA', jobID: 'MSM_SIA', skillID: 'msm:sia:004',
      battleName: '光線VI', canonicalSkillName: '光線VI', familyName: '光線',
      aliases: ['光線VI', '光線 VI'], variant: 'VI', verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '施亞', ownerJobID: 'MSM_SIA', jobID: 'MSM_SIA', skillID: 'msm:sia:005',
      battleName: '繁星 IX - 冒險之錨座', canonicalSkillName: '繁星 IX - 冒險之錨座', familyName: '繁星 IX - 冒險之錨座',
      aliases: ['繁星 IX - 冒險之錨座', '繁星IX - 冒險之錨座', '繁星 |X - 冒險之錨座'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '施亞', ownerJobID: 'MSM_SIA', jobID: 'MSM_SIA', skillID: 'msm:sia:006',
      battleName: '繁星 I - 兔子座VI', canonicalSkillName: '繁星 I - 兔子座VI', familyName: '繁星 I - 兔子座',
      aliases: ['繁星 I - 兔子座VI', '繁星I - 兔子座VI', '繁呈 - 兔子座VI', '繁呈 - 兔子座VI £'], variant: 'VI', verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '施亞', ownerJobID: 'MSM_SIA', jobID: 'MSM_SIA', skillID: 'msm:sia:007',
      battleName: '繁星 VII - 老鷹座', canonicalSkillName: '繁星 VII - 老鷹座', familyName: '繁星 VII - 老鷹座',
      aliases: ['繁星 VII - 老鷹座', '繁星VII - 老鷹座', '繁星VII - 老應座', 'REVI- 老廣座', '繁星VI-老魔座', '繁星VI - 老魔座'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '施亞', ownerJobID: 'MSM_SIA', jobID: 'MSM_SIA', skillID: 'msm:sia:008',
      battleName: '星光強化 III', canonicalSkillName: '星光強化 III', familyName: '星光強化',
      aliases: ['星光強化 III', '星光強化III', '星光強化 山', '星光強化山'], variant: 'III', verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '施亞', ownerJobID: 'MSM_SIA', jobID: 'MSM_SIA', skillID: 'msm:sia:009',
      battleName: '繁星 V - 角螺座', canonicalSkillName: '繁星 V - 角螺座', familyName: '繁星 V - 角螺座',
      aliases: ['繁星 V - 角螺座', '繁星V - 角螺座', '繁星 V-角螺座', '繁星V-角螺座', '繁星V- BRE'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '施亞', ownerJobID: 'MSM_SIA', jobID: 'MSM_SIA', skillID: 'msm:sia:010',
      battleName: '極點', canonicalSkillName: '極點', familyName: '極點',
      aliases: ['極點', '柏點'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '施亞', ownerJobID: 'MSM_SIA', jobID: 'MSM_SIA', skillID: 'msm:sia:011',
      battleName: '連結', canonicalSkillName: '連結', familyName: '連結',
      aliases: ['連結'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖'
    },
    {
      jobName: '施亞', ownerJobID: 'MSM_SIA', jobID: 'MSM_SIA', skillID: 'msm:sia:012',
      battleName: '提升爆炸', canonicalSkillName: '提升爆炸', familyName: '提升爆炸',
      aliases: ['提升爆炸'], source: 'MapleStory M 戰鬥分析實機截圖'
    }
    ,
    {
      jobName: '琳恩', ownerJobID: '17212', jobID: '17214', skillID: '172141500',
      battleName: '森林守護者', canonicalSkillName: '森林守護者', familyName: '森林守護者',
      aliases: ['森林守護者', '光之守護'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '琳恩', ownerJobID: '17212', jobID: '40002', skillID: '400021134',
      battleName: '無情掠襲', canonicalSkillName: '無情掠襲', familyName: '無情掠襲',
      aliases: ['無情掠襲'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張）'
    },
    {
      jobName: '琳恩', ownerJobID: '17212', jobID: '40002', skillID: '400021137',
      battleName: '蒼空追擊', canonicalSkillName: '蒼空追擊', familyName: '蒼空追擊',
      aliases: ['蒼空追擊'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張）'
    },
    {
      jobName: '琳恩', ownerJobID: '17212', jobID: '17212', skillID: '172121041',
      battleName: '急襲', canonicalSkillName: '急襲', familyName: '急襲',
      aliases: ['急襲', 'm革急可'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張）'
    },
    {
      jobName: '琳恩', ownerJobID: '17212', jobID: '17214', skillID: '172141000',
      battleName: '重創VI', canonicalSkillName: '重創VI', familyName: '重創', variant: 'VI',
      aliases: ['重創VI', '重創 VI'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張）'
    },
    {
      jobName: '琳恩', ownerJobID: '17211', jobID: '17211', skillID: '172111006',
      battleName: '暗襲', canonicalSkillName: '暗襲', familyName: '暗襲',
      aliases: ['暗襲', '暗凈'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張）'
    },
    {
      jobName: '琳恩', ownerJobID: '17212', jobID: '17212', skillID: '172121006',
      battleName: '偷襲', canonicalSkillName: '偷襲', familyName: '偷襲',
      aliases: ['偷襲', '二偷襲 Li'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張）'
    },
    {
      jobName: '琳恩', ownerJobID: '17212', jobID: '17212', skillID: '172121003',
      battleName: '啄', canonicalSkillName: '啄', familyName: '啄',
      aliases: ['啄', '吸', '咏'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張）'
    },
    {
      jobName: '琳恩', ownerJobID: '17211', jobID: '17211', skillID: '172111001',
      battleName: '粉碎大地', canonicalSkillName: '粉碎大地', familyName: '粉碎大地',
      aliases: ['粉碎大地'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張）'
    },
    {
      jobName: '琳恩', ownerJobID: '17212', jobID: '17212', skillID: '172121001',
      battleName: '咆嘯', canonicalSkillName: '咆嘯', familyName: '咆嘯',
      aliases: ['咆嘯', '咆嘯信'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張）'
    },
    {
      jobName: '琳恩', ownerJobID: '17212', jobID: '17212', skillID: '172121004',
      battleName: '龍捲風', canonicalSkillName: '馭風', familyName: '馭風',
      aliases: ['龍捲風', '馭風'], verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20；M 戰鬥顯示「龍捲風」，PC canonical 為「馭風」）'
    }
,
    {
      jobName: '艾伊爾', ownerJobID: 'MSM_AYIR', jobID: 'MSM_AYIR', skillID: 'msm:ayir:001',
      battleName: '超然解放', canonicalSkillName: '超然解放', familyName: '超然解放',
      aliases: ["超然解放", "KW 起然解放", "起然解放"],
      verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '艾伊爾', ownerJobID: 'MSM_AYIR', jobID: 'MSM_AYIR', skillID: 'msm:ayir:002',
      battleName: '碎光悲嘆', canonicalSkillName: '碎光悲嘆', familyName: '碎光悲嘆',
      aliases: ["碎光悲嘆", "字人碎光悲嘆人 L"],
      verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '艾伊爾', ownerJobID: 'MSM_AYIR', jobID: 'MSM_AYIR', skillID: 'msm:ayir:003',
      battleName: '連續解放', canonicalSkillName: '連續解放', familyName: '連續解放',
      aliases: ["連續解放", "連續解放同"],
      verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '艾伊爾', ownerJobID: 'MSM_AYIR', jobID: 'MSM_AYIR', skillID: 'msm:ayir:004',
      battleName: '稜鏡墜擊', canonicalSkillName: '稜鏡墜擊', familyName: '稜鏡墜擊',
      aliases: ["稜鏡墜擊", "r 枝鏡舉擊 ry"],
      verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '艾伊爾', ownerJobID: 'MSM_AYIR', jobID: 'MSM_AYIR', skillID: 'msm:ayir:005',
      battleName: '幻彩反應爐', canonicalSkillName: '幻彩反應爐', familyName: '幻彩反應爐',
      aliases: ["幻彩反應爐"],
      verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '艾伊爾', ownerJobID: 'MSM_AYIR', jobID: 'MSM_AYIR', skillID: 'msm:ayir:006',
      battleName: '光之連結VI', canonicalSkillName: '光之連結VI', familyName: '光之連結',
      aliases: ["光之連結VI", "光之連結 VI"],
      variant: 'VI',
      verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '艾伊爾', ownerJobID: 'MSM_AYIR', jobID: 'MSM_AYIR', skillID: 'msm:ayir:007',
      battleName: '稜鏡穿刺', canonicalSkillName: '稜鏡穿刺', familyName: '稜鏡穿刺',
      aliases: ["稜鏡穿刺", "太稜鏡穿刺 U 說"],
      verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '艾伊爾', ownerJobID: 'MSM_AYIR', jobID: 'MSM_AYIR', skillID: 'msm:ayir:008',
      battleName: '阿爾泰亞解放', canonicalSkillName: '阿爾泰亞解放', familyName: '阿爾泰亞解放',
      aliases: ["阿爾泰亞解放"],
      verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '艾伊爾', ownerJobID: 'MSM_AYIR', jobID: 'MSM_AYIR', skillID: 'msm:ayir:009',
      battleName: '貝洛斯殿堂', canonicalSkillName: '貝洛斯殿堂', familyName: '貝洛斯殿堂',
      aliases: ["貝洛斯殿堂", "廁貝洛斯殿堂讓"],
      verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '艾伊爾', ownerJobID: 'MSM_AYIR', jobID: 'MSM_AYIR', skillID: 'msm:ayir:010',
      battleName: '破碎稜鏡', canonicalSkillName: '破碎稜鏡', familyName: '破碎稜鏡',
      aliases: ["破碎稜鏡"],
      verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    },
    {
      jobName: '艾伊爾', ownerJobID: 'MSM_AYIR', jobID: 'MSM_AYIR', skillID: 'msm:ayir:011',
      battleName: '極性衝突', canonicalSkillName: '極性衝突', familyName: '極性衝突',
      aliases: ["極性衝突", "ja 極性衝突此"],
      verification: 'observed_in_battle', evidenceCount: 1, observedSubset: true, catalogCompleteness: 'unknown', source: 'MapleStory M 戰鬥分析實機截圖（2026-08-20，同場 3 張；僅代表本場已觀測來源）'
    }

  ]
};

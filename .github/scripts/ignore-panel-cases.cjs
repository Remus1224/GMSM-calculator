// Observed in-game panel percentages, not predictions from the calculator.
// Set bonuses are percentages, not piece counts. Unlisted fields are empty.
const small = {手套:2.1, 鞋子:2.4, 活動:5};
const hat = {...small, 帽子:2.8};
const armor = {...hat, 套服:2.4, 護肩:2.4};
const mixed = {...armor, 帽子:1.8, 護肩:2.1};
const pendants = {...hat, 護肩:2.4, 腰帶:3.2, 披風:4, 徽章:2.4, 支配者墜飾:4.5, 苦痛的根源:2.9, 巨大的恐怖:5};
const full = {...pendants, 套服:2.4};
const resonance = {HEXA屬性:5, 群星共振:6, 活動:5};
const lynn = {帽子:1.5, 手套:1.8, 套服:2.4, 鞋子:2.1, 披風:1.8, 支配者墜飾:4.5,
  巨大的恐怖:5, 被詛咒的魔導書:8.2, 活動:5};

// [scenario, fields, Absolab, Arcane, displayed percentage]
module.exports = [
  ['腰帶', {...armor, 腰帶:3.2}, 0,8,'25.16'],
  ['腰帶與 HEXA', {...armor, 腰帶:3.2, HEXA屬性:2.5}, 0,8,'27.19'],
  ['卸腰帶及 HEXA', armor, 0,8,'22.68'],
  ['卸腰帶', {...armor, HEXA屬性:2.5}, 0,8,'24.78'],
  ['神秘一件', hat, 0,4,'15.30'],
  ['神秘一件與 HEXA', {...hat, HEXA屬性:2.5}, 0,4,'17.51'],
  ['卸帽無套裝', {...small, HEXA屬性:2.5}, 0,0,'11.50'],
  ['雙套裝與披風', {...mixed, 披風:4, HEXA屬性:2.5}, 3,8,'29.28'],
  ['雙套裝與 HEXA', {...mixed, HEXA屬性:2.5}, 3,4,'22.92'],
  ['雙套裝無 HEXA', mixed, 3,4,'20.79'],
  ['雙墜飾與巨大', {...full, HEXA屬性:2.5}, 0,12,'42.61'],
  ['雙墜飾卸 HEXA', full, 0,12,'40.93'],
  ['雙墜飾卸套服', {...pendants, HEXA屬性:2.5}, 0,8,'38.43'],
  ['雙墜飾再卸鞋子', {...pendants, 鞋子:'', HEXA屬性:2.5}, 0,8,'36.91'],
  ['施亞魔導書', {...full, 被詛咒的魔導書:9, HEXA屬性:2.5}, 0,12,'47.77'],
  ['群星與 HEXA、活動', resonance, 0,0,'15.45'],
  ['群星與部分裝備', {...resonance, 支配者墜飾:2, 巨大的恐怖:5, 被詛咒的魔導書:5}, 0,0,'25.23'],
  ['琳恩', {...lynn, 苦痛的根源:2.6, HEXA屬性:2.6}, 3,0,'33.99'],
  ['琳恩卸 HEXA', {...lynn, 苦痛的根源:2.6}, 3,0,'32.17'],
  ['琳恩卸苦痛、保留 HEXA', {...lynn, HEXA屬性:2.6}, 3,0,'32.22'],
];

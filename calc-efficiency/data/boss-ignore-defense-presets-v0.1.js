(function(root){
  'use strict';

  // Presentation/data preset migrated from the R6 UI.  The calculator engine
  // continues to consume only targetDefensePct; boss identity is kept as
  // stable presentation context and must not alter formula semantics.
  const presets = [
    { id:'arkan-normal', name:'雅坎（普通）', ignoreDefensePct:30 },
    { id:'lotus', name:'史烏', ignoreDefensePct:40 },
    { id:'damien', name:'戴米安', ignoreDefensePct:40 },
    { id:'lucid', name:'露希妲', ignoreDefensePct:40 },
    { id:'dusk', name:'戴斯克', ignoreDefensePct:40 },
    { id:'arkan-hard', name:'雅坎（困難）', ignoreDefensePct:50 },
    { id:'will-hard', name:'威爾（困難）', ignoreDefensePct:60 },
    { id:'hilla-normal', name:'真希拉（普通）', ignoreDefensePct:60 },
    { id:'asha-normal', name:'阿莎劫（普通）', ignoreDefensePct:60 },
    { id:'hilla-hard', name:'真希拉（困難）', ignoreDefensePct:70 },
    { id:'lucid-chaos', name:'露希妲（混沌）', ignoreDefensePct:70 },
    { id:'asha-hard', name:'阿莎劫（困難）', ignoreDefensePct:70 },
    { id:'dunkel-hard', name:'頓凱爾（困難）', ignoreDefensePct:70 },
    { id:'black-mage', name:'黑魔法師', ignoreDefensePct:80 },
    { id:'seren', name:'賽蓮', ignoreDefensePct:80 }
  ];

  root.GMSMBossIgnoreDefensePresetsV01 = Object.freeze({
    schemaVersion:'0.1',
    terminology:'BOSS無視防禦率',
    verificationStatus:'MIGRATED_FROM_R6_UI',
    presets:Object.freeze(presets.map(x=>Object.freeze({...x})))
  });
})(typeof globalThis!=='undefined'?globalThis:window);

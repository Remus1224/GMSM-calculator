const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const src=fs.readFileSync('calc-liberation/script.js','utf8'),main=fs.readFileSync('script.js','utf8'),html=fs.readFileSync('index.html','utf8');const logic=src.slice(src.indexOf('const LIBERATION_TOTAL_TRACES ='),src.indexOf('function getPersistedCalculatorControls('));assert.equal(crypto.createHash('sha256').update(logic.trim()).digest('hex'),'ff7658cf27527e15d1caa20e2bb8e38bcafad4e6c66df404ea46887bc3236472');assert(!main.includes('function liberationForecast'));assert(!html.includes('id="tab-liberation"'));assert(html.includes('href="calc-liberation/"'));assert(main.includes("'gmsm-calculator-liberation-v1'"));
const nodes={},root={querySelectorAll:()=>Object.values(nodes)};let saved=null;const ctx=vm.createContext({console,document:{addEventListener(){},getElementById(id){return id==='tab-liberation'?root:nodes[id]}},window:{},localStorage:{getItem(){return saved},setItem(k,v){assert.equal(k,'gmsm-calculator-liberation-v1');saved=v;}}});vm.runInContext(src,ctx);const run=code=>vm.runInContext(code,ctx);
assert.equal(run('liberationStages.reduce((sum,s)=>sum+s.traces,0)'),13500);assert.equal(run('GENESIS_STONE_EXCHANGE_COST'),20000);assert.equal(run('GENESIS_ALCHEMY_REQUIREMENTS.length'),30);
assert.equal(run("liberationForecast(0,0,0,0,new Date(2026,11,2),false,false)"),null);assert.equal(run("liberationForecast(13500,0,0,0,new Date(2026,11,2),false,false).completed"),true);
assert.equal(run("liberationForecast(13400,100,0,0,new Date(2026,11,2),false,true).days"),0);assert.equal(run("liberationForecast(13400,100,0,0,new Date(2026,11,2),true,true).days"),1);
assert.equal(run("genesisAlchemyForecast(200,100,0,0,new Date(2026,11,2),true,true).days"),8);assert.equal(run("genesisAlchemyForecast(200,0,200,0,new Date(2026,11,2),true,true).days"),30);
for(const prefix of ['liberation','genesis-alchemy','genesis-stone']){
 nodes[prefix+'-custom-traces']={id:prefix+'-custom-traces',type:'checkbox',checked:false};nodes[prefix+'-black-mage-difficulty']={id:prefix+'-black-mage-difficulty',type:'select-one',value:'hard'};nodes[prefix+'-black-mage-tickets']={id:prefix+'-black-mage-tickets',type:'text',value:'2'};nodes[prefix+'-black-mage-custom-traces']={id:prefix+'-black-mage-custom-traces',type:'text',value:'123'};
 const fn=prefix==='liberation'?'liberationGetBossReward':prefix==='genesis-alchemy'?'genesisAlchemyGetBossReward':'genesisStoneGetBossReward';let result=run(fn+'(liberationBosses[0])');assert.equal(result.baseTraces??result.base,300);assert.equal(result.customTicketTraces??result.tickets,600);nodes[prefix+'-custom-traces'].checked=true;result=run(fn+'(liberationBosses[0])');assert.equal(result.baseTraces??result.base,123);assert.equal(result.customTicketTraces??result.tickets,246);
}
// Verify the existing codec independently from UI normalization (covered in browser).
run("calculatorPersistenceConfig.liberation.afterRestore=()=>{}");saved=JSON.stringify({'id:liberation-black-mage-tickets':{kind:'value',value:'7'},'id:genesis-alchemy-custom-traces':{kind:'checked',value:true}});run("restoreCalculatorTabState('liberation')");assert.equal(nodes['liberation-black-mage-tickets'].value,'7');assert(nodes['genesis-alchemy-custom-traces'].checked);run("saveCalculatorTabState('liberation')");assert.equal(JSON.parse(saved)['id:liberation-black-mage-tickets'].value,'7');
console.log('PASS standalone Genesis: preserved tables/logic, weekly/monthly forecasts, completion, all three reward/custom/ticket models, legacy codec, entry and backup');

// Pass affects fixed liberation rewards and tickets only, without mutating source tables.
nodes['liberation-custom-traces'].checked=false;
nodes['liberation-black-mage-tickets'].value='2';
nodes['liberation-genesis-pass']={id:'liberation-genesis-pass',type:'checkbox',checked:false};
const originalTables=run('JSON.stringify(liberationBosses)');
const standard=run('liberationGetBossReward(liberationBosses[0])');
nodes['liberation-genesis-pass'].checked=true;
const boosted=run('liberationGetBossReward(liberationBosses[0])');assert.equal(boosted.baseTraces,900);assert.equal(boosted.customTicketTraces,1800);
for(const boss of run('liberationBosses')){const id='liberation-'+boss.id+'-difficulty';nodes[id]={id,type:'select-one',value:boss.options[0].value,options:boss.options.map(o=>({value:o.value,textContent:''}))};for(const option of boss.options){nodes[id].value=option.value;assert.equal(run('liberationGetBossReward(liberationBosses.find(b=>b.id==='+JSON.stringify(boss.id)+')).baseTraces'),option.traces*3);}}
run('liberationSyncPassOptions()');assert.equal(nodes['liberation-black-mage-difficulty'].options[0].textContent,'困難 · 900 痕跡');
assert.equal(run('JSON.stringify(liberationBosses)'),originalTables);
assert(run('liberationForecast(0,630,900,0,new Date(2026,11,3),false,false).days')<run('liberationForecast(0,210,300,0,new Date(2026,11,3),false,false).days'));
nodes['liberation-custom-traces'].checked=true;assert.equal(run('liberationGetBossReward(liberationBosses[0]).baseTraces'),123);
nodes['liberation-custom-traces'].checked=false;nodes['liberation-genesis-pass'].checked=false;assert.equal(run('liberationGetBossReward(liberationBosses[0]).baseTraces'),300);
run('liberationSyncPassOptions()');assert.equal(nodes['liberation-black-mage-difficulty'].options[0].textContent,'困難 · 300 痕跡');
nodes['liberation-genesis-pass'].checked=true;run("saveCalculatorTabState('liberation')");assert.equal(JSON.parse(saved)['id:liberation-genesis-pass'].value,true);
run('restoredCalculatorTabs.clear()');nodes['liberation-genesis-pass'].checked=false;run("restoreCalculatorTabState('liberation')");assert(nodes['liberation-genesis-pass'].checked);
console.log('PASS Genesis pass: all difficulties ×3, ticket rewards, labels, forecast, custom independence, toggle rollback, immutable tables and persistence');

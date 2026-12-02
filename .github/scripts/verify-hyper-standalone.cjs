const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('calc-hyper-stat/index.html');
assert.ok(!read('index.html').includes('id="tab-hyper-stat"'));
assert.ok(!read('script.js').includes('function initHyperStatCalculator'));
assert.ok(!read('assets/js/site-pilot.js').includes('decorateHyperStatControls('));
assert.ok(read('script.js').includes("'gmsm-hyper-stat-calculator-v1'"));
for(const m of html.matchAll(/<(?:script|link|img)\b[^>]*(?:src|href)="([^"]+)"/g)){
 if(/^(https?:|#)/.test(m[1]))continue;
 assert.ok(fs.existsSync(path.resolve(root,'calc-hyper-stat',m[1].split('?')[0])),m[1]);
}
const elements=new Map(),storage=new Map(),callbacks=[];
function element(id){
 const e={id,value:'',textContent:'',hidden:false,dataset:{},classList:{toggle(){},add(){},remove(){}},
  setAttribute(k,v){this[k]=v;},querySelector(){return null;},addEventListener(){},focus(){}};
 Object.defineProperty(e,'innerHTML',{set(markup){register(markup);}});
 return e;
}
function register(markup){
 for(const m of markup.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){
  const e=element(m[3]);e.value=/\bvalue="([^"]*)"/.exec(m[2])?.[1]||'';elements.set(m[3],e);
 }
}
register(html);
const key='gmsm-hyper-stat-calculator-v1',reset=element('reset'),tabs=element('tabs');
storage.set(key,JSON.stringify({characterLevel:200,activeProfile:'boss',profiles:{boss:{'final-damage':3},farm:{exp:2}}}));
const ctx=vm.createContext({console,window:{GMSMAnalytics:{viewMain(){}}},decorateHyperPage(){},
 document:{getElementById:id=>elements.get(id)||null,addEventListener:(event,fn)=>callbacks.push(fn),
 querySelector:selector=>selector==='.hyper-profile-tabs'?tabs:selector.includes('hyper-bottom-actions')?reset:null},
 localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)}});
vm.runInContext(read('calc-hyper-stat/script.js'),ctx);callbacks.forEach(fn=>fn());
const run=code=>vm.runInContext(code,ctx),get=id=>elements.get(id);
assert.equal(get('hyper-character-level').value,'200');
assert.equal(get('hyper-level-boss-final-damage').value,'3');
assert.equal(get('hyper-used-points').textContent,'3');
assert.equal(get('hyper-remaining-points').textContent,'57');
assert.equal(get('hyper-total-mesos').textContent,'9,000,000');
run("switchHyperProfile('farm')");
assert.equal(get('hyper-used-points').textContent,'2');
assert.equal(get('hyper-total-mesos').textContent,'4,000,000');
run("switchHyperProfile('boss');toggleHyperSkillMax('boss','final-damage')");
assert.equal(get('hyper-level-boss-final-damage').value,'25');
assert.equal(get('hyper-total-mesos').textContent,'1,449,000,000');
run("setHyperCharacterLevel('141',true)");
assert.equal(get('hyper-remaining-points').textContent,'-24');
assert.equal(get('hyper-budget-status').hidden,false);
run("toggleHyperSkillMax('boss','final-damage')");
assert.equal(get('hyper-used-points').textContent,'0');
run("adjustHyperSkill('boss','final-damage',-1)");
assert.equal(get('hyper-used-points').textContent,'0');
run("setHyperSkillLevel('boss','final-damage','999',true)");
assert.equal(get('hyper-level-boss-final-damage').value,'25');
run('resetHyperProfile()');
assert.equal(get('hyper-used-points').textContent,'0');
run("switchHyperProfile('farm')");
assert.equal(get('hyper-used-points').textContent,'2','Reset must only clear the active profile');
run("setHyperCharacterLevel('999',true)");
assert.equal(get('hyper-character-level').value,'300');
const saved=JSON.parse(storage.get(key));
assert.equal(saved.activeProfile,'farm');
assert.equal(saved.profiles.farm.exp,2);
assert.equal(Object.keys(saved.profiles.boss).length,15);
assert.equal(Object.keys(saved.profiles.farm).length,15);
console.log('PASS hyper standalone: paths, old-save restore, both profiles, costs, point budget, MAX/zero, boundaries, scoped reset and backup key');

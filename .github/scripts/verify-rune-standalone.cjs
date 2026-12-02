const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const html=read('calc-rune/index.html');
assert.ok(!read('index.html').includes('id="tab-rune"'));
assert.ok(!read('script.js').includes('function initRuneCalculator'));
assert.ok(!html.includes('src="../script.js'));
assert.ok(read('script.js').includes("'gmsm-rune-calculator-state-v1'"),'Backup still includes the rune key');
for(const m of html.matchAll(/<(?:script|link|img)\b[^>]*(?:src|href)="([^"]+)"/g)){
 if(/^(https?:|#)/.test(m[1]))continue;
 assert.ok(fs.existsSync(path.resolve(root,'calc-rune',m[1].split('?')[0])),m[1]);
}
const elements=new Map(),storage=new Map(),callbacks=[];
function element(id){
 const e={id,value:'',textContent:'',dataset:{},options:[],children:[],hidden:false,
  classList:{toggle(){},add(){},remove(){}},setAttribute(){}};
 Object.defineProperty(e,'innerHTML',{set(markup){e.children=markup.trim()?[{}]:[];register(markup);}});
 return e;
}
function register(markup){
 for(const m of markup.matchAll(/<([\w-]+)\b([^>]*\bid="([^"]+)"[^>]*)>/g)){
  const e=element(m[3]);elements.set(m[3],e);
  if(m[1]==='input')e.value=/\bvalue="([^"]*)"/.exec(m[2])?.[1]||'';
  if(m[1]==='select'){
   const end=markup.indexOf('</select>',m.index),options=markup.slice(m.index,end);
   e.options=[...options.matchAll(/<option\b[^>]*value="([^"]+)"([^>]*)>/g)].map(o=>({value:o[1],selected:o[2].includes('selected')}));
   e.value=(e.options.find(o=>o.selected)||e.options[0])?.value||'';
  }
 }
}
register(html);
const key='gmsm-rune-calculator-state-v1';
storage.set(key,JSON.stringify({arcane:{vanishing:{currentLevel:2,targetLevel:3,investedProgress:5}},authentic:{esetra:{currentLevel:2,targetLevel:3,investedProgress:3}}}));
const ctx=vm.createContext({document:{getElementById:id=>elements.get(id)||null,addEventListener:(event,fn)=>callbacks.push(fn)},
 localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
 decorateRuneControls(){},window:{GMSMAnalytics:{viewMain(){}}}});
vm.runInContext(read('calc-rune/script.js'),ctx);
callbacks.forEach(fn=>fn());
const run=code=>vm.runInContext(code,ctx),get=id=>elements.get(id);
assert.equal(get('rune-current-vanishing').value,'2');
assert.equal(get('rune-needed-vanishing').dataset.value,'14');
assert.equal(get('rune-mesos-vanishing').dataset.value,'15300000');
assert.equal(get('authentic-needed-esetra').dataset.value,'30');
assert.equal(get('authentic-mesos-esetra').dataset.value,'27000000');
get('rune-current-vanishing').value='20';get('rune-target-vanishing').value='1';
run("handleRuneLevelChange('vanishing')");
assert.equal(get('rune-target-vanishing').value,'20');
assert.equal(get('rune-needed-vanishing').dataset.value,'0');
get('rune-current-vanishing').value='1';get('rune-target-vanishing').value='2';get('rune-progress-vanishing').value='99';
run("updateRuneCard('vanishing')");
assert.equal(get('rune-needed-vanishing').dataset.value,'0');
assert.equal(get('rune-mesos-vanishing').dataset.value,'12600000');
run('resetAllRuneCards();resetAllAuthenticRuneCards()');
assert.equal(get('rune-needed-vanishing').dataset.value,'5622');
assert.equal(get('rune-mesos-vanishing').dataset.value,'2832900000');
assert.equal(get('authentic-needed-esetra').dataset.value,'1030');
run("switchRuneCategory('authentic')");
assert.equal(get('rune-panel-arcane').hidden,true);
assert.equal(get('rune-panel-authentic').hidden,false);
const saved=JSON.parse(storage.get(key));
assert.equal(Object.keys(saved.arcane).length,6);
assert.equal(Object.keys(saved.authentic).length,2);
assert.ok(!saved.authentic.aer,'Unreleased runes are excluded from saves');
console.log('PASS rune standalone assets, old-save restore, boundaries, costs, reset, category switch and backup key');

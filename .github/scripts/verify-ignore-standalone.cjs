const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const cases = require('./ignore-panel-cases.cjs');
const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const source = read('calc-ignore/script.js');
const page = read('calc-ignore/index.html');
const main = read('script.js');
const html = read('index.html');
assert(!html.includes('id="tab-ignore"'));
assert(html.includes('href="calc-ignore/"'));
assert(!main.includes('function calculateIgnore'));
assert(main.includes("'gmsm-calculator-ignore-v1'"));

// Use production IDs so persistence tests also cover the real radio keys.
const fields = new Map();
const radios = [...page.matchAll(/<input id="([^"]+)" type="radio" name="(absolab|arcane)" value="(\d+)"([^>]*)>/g)]
  .map(([,id,name,value,attrs]) => ({id,name,value,type:'radio',checked:attrs.includes('checked')}));
assert.equal(radios.length,8);
for(const radio of radios){
  let checked=radio.checked;
  Object.defineProperty(radio,'checked',{
    get:()=>checked,
    set(v){
      if(v)for(const other of radios)if(other!==radio && other.name===radio.name)other.checked=false;
      checked=v;
    }
  });
}
const result={innerText:''};
const notice={hidden:true};
assert(page.includes('id="ignore-legacy-notice"'));
fields.set('ignore-legacy-notice',notice);
const root={querySelectorAll:()=>[...fields.values()].filter(f=>f.type==='text').concat(radios)};
const storageKey='gmsm-calculator-ignore-v1';
let saved=null;
const ctx=vm.createContext({
  console,
  document:{
    addEventListener(){},
    getElementById:id=>id==='tab-ignore'?root:id==='result-ignore'?result:fields.get(id),
    querySelector:q=>radios.find(n=>q.includes(n.name)&&n.checked),
    getElementsByName:name=>radios.filter(n=>n.name===name)
  },
  localStorage:{
    getItem(key){assert.equal(key,storageKey);return saved;},
    setItem(key,value){assert.equal(key,storageKey);saved=value;}
  }
});
vm.runInContext(source,ctx);
for(const name of vm.runInContext('equipments',ctx)){
  const id='input-'+name;
  fields.set(id,{id,type:'text',value:'',parentElement:{querySelector:()=>null}});
}
const marked = new Set();
for (const field of [...fields.values(), ...radios]) {
  field.classList = {
    add(name){ if(name==='ignore-conflict') marked.add(field); },
    remove(name){ if(name==='ignore-conflict') marked.delete(field); }
  };
}
ctx.document.querySelectorAll = () => [...marked].filter(field=>radios.includes(field));
assert(Number.isNaN(run({帽子:4,套服:4,鞋子:4,腰帶:4,HEXA屬性:4,預留1:-4},0,12)));
assert.match(result.innerText,/找到 5 個 4%/);
assert.deepEqual(marked,new Set(['帽子','套服','鞋子','腰帶','HEXA屬性'].map(key=>fields.get('input-'+key))));
assert(Number.isNaN(run({帽子:4,預留2:-4},0,4)));
assert.equal(marked.size,2);
assert(marked.has(radios.find(r=>r.name==='arcane' && r.checked)));
assert.equal(run({帽子:4,預留2:-4}),0);
assert.equal(marked.size,0);

function run(values,absolab=0,arcane=0){
  ctx.clearIgnore();
  for(const [key,value] of Object.entries(values)){
    const input=fields.get('input-'+key);
    assert(input,'Unknown field: '+key);
    input.value=String(value);
  }
  for(const [name,n] of Object.entries({absolab,arcane})){
    const radio=radios.find(r=>r.name===name && r.value===String(n));
    assert(radio,'Missing set: '+name+' '+n);
    radio.checked=true;
  }
  return ctx.calculateIgnore();
}
assert.equal(ctx.calculateIgnore(),0);
for(const [label,values,a,b,expected] of cases){
  const actual=run(values,a,b);
  assert.equal(actual,Number(expected),label+' / '+result.innerText);
  assert.equal(result.innerText,'總無視防禦：'+expected+'%',label);
}
assert.equal(run({帽子:50,手套:20}),60);
assert.equal(run({},10,12),22);
assert.equal(run({帽子:50,手套:'−20％'}),50);
assert.equal(run({帽子:50,預留1:'−20％'}),37.5);
assert.match(result.innerText,/反推估算/);
assert.equal(run({帽子:50,手套:20,預留1:-20}),50);
assert.equal(run({HEXA屬性:5,群星共振:6,預留1:-5}),6);
for(const invalid of [{手套:'abc'},{帽子:101},{預留1:-100},{帽子:5,手套:5,預留1:-5}]){
  assert(Number.isNaN(run(invalid)),JSON.stringify(invalid));
}

ctx.clearIgnore();
saved=JSON.stringify({
  'id:input-帽子':{kind:'value',value:'50'},
  'id:input-手套':{kind:'value',value:'20'},
  'id:include-手套':{kind:'checked',value:false},
  'id:input-鞋子':{kind:'value',value:'-5'},
  'id:site-choice-absolab-10':{kind:'checked',value:true}
});
ctx.restoreCalculatorTabState('ignore');
assert.equal(notice.hidden,false);
assert.equal(JSON.parse(saved)['id:input-鞋子'].value,'-5');
function reload(){
  ctx.clearIgnore();
  vm.runInContext('restoredCalculatorTabs.clear()',ctx);
  ctx.restoreCalculatorTabState('ignore');
}
reload();
assert.equal(notice.hidden,true);
assert.equal(fields.get('input-帽子').value,'50');
for(const key of ['手套','鞋子'])assert.equal(fields.get('input-'+key).value,'');
assert.equal(ctx.calculateIgnore(),55);
ctx.saveCalculatorTabState('ignore');
assert.equal(JSON.parse(saved)['id:input-帽子'].value,'50');
assert.equal(JSON.parse(saved)['id:site-choice-absolab-10'].value,true);
const cape=fields.get('input-披風'), shoes=fields.get('input-鞋子');
cape.value='1';
ctx.saveCalculatorTabState('ignore',cape);
const backup=saved;
reload();
assert.equal(notice.hidden,true);
assert.equal(shoes.placeholder,'原值 5');
assert.equal(fields.get('input-手套').placeholder,'原值 20');
assert.equal(ctx.calculateIgnore(),55.45);
shoes.value='3';
ctx.saveCalculatorTabState('ignore',shoes);
assert.equal(shoes.placeholder,'');
reload();
assert.equal(shoes.value,'3');
assert.equal(fields.get('input-手套').placeholder,'原值 20');
saved=backup;
reload();
assert.equal(shoes.placeholder,'原值 5');
assert.equal(notice.hidden,true);
ctx.clearIgnore();
ctx.saveCalculatorTabState('ignore');
reload();
assert.equal(shoes.placeholder,'');
assert.equal(fields.get('input-手套').placeholder,'');
assert.equal(ctx.calculateIgnore(),0);
assert.equal(JSON.parse(saved)['id:input-帽子'].value,'');
assert.equal(JSON.parse(saved)['id:site-choice-absolab-0'].value,true);

// Pin the reviewed integer calculation, ordering and presentation after behavioral checks.
const start=source.indexOf('const equipCategories =');
const end=source.indexOf('function getPersistedCalculatorControls(');
assert(start>=0 && end>start);
assert.equal(crypto.createHash('sha256').update(source.slice(start,end).trim()).digest('hex'),
  '5939bf568fed2e771875b53a1fc2d00f46410997918033739e87c884fbc9a0c7',
  'Review ignore calculation changes against measured panel values');
console.log('PASS ignore standalone: '+cases.length+' measured panels, source removal, validation, legacy saves, reset, menu and backup');

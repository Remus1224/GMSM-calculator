const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const code = fs.readFileSync(path.join(root, 'assets/js/site-theme.js'), 'utf8');
function page({ saved = 'dark', blocked = false, ready = false } = {}) {
  const attrs = {}, buttonAttrs = {}, events = {}, docEvents = {}, clicks = [];
  let value = saved, writes = 0, available = ready;
  const button = { setAttribute(k,v) { buttonAttrs[k] = v; }, addEventListener(k,fn) { if(k==='click')clicks.push(fn); } };
  const context = vm.createContext({
    document: { readyState: ready ? 'complete' : 'loading',
      documentElement: { setAttribute(k,v) { attrs[k]=v; }, removeAttribute(k) { delete attrs[k]; }, getAttribute(k) { return attrs[k] ?? null; } },
      getElementById() { return available ? button : null; },
      addEventListener(k,fn) { docEvents[k] = fn; } },
    window: { addEventListener(k,fn) { events[k] = fn; } },
    localStorage: { getItem() { if(blocked)throw Error('Blocked'); return value; },
      setItem(k,v) { if(blocked)throw Error('Blocked'); assert.equal(k,'msm-theme'); value=v; writes++; } },
  });
  vm.runInContext(code,context);
  return { attrs, buttonAttrs, clicks, events, context, button,
    boot() { available=true; docEvents.DOMContentLoaded?.(); },
    saved(v) { value=v; }, value:()=>value, writes:()=>writes };
}
const p=page();
assert.equal(p.attrs['data-theme'],'dark','Restore before the button DOM exists');
p.boot();
assert.equal(p.buttonAttrs['aria-pressed'],'true');
assert.equal(p.buttonAttrs['aria-label'],'切換至日間模式');
p.context.window.GMSMTheme.init();
vm.runInContext(code,p.context);
assert.equal(p.clicks.length,1,'Repeated initialization must not double-bind');
p.clicks[0]();
assert.equal(p.attrs['data-theme'],undefined);
assert.equal(p.value(),'light');
assert.equal(p.buttonAttrs['aria-label'],'切換至夜間模式');
p.clicks[0]();
assert.equal(p.value(),'dark');
const writes=p.writes();
p.saved('light');p.events.storage({key:'msm-theme'});
assert.equal(p.attrs['data-theme'],undefined);
assert.equal(p.writes(),writes,'Storage synchronization must not write back');
p.saved('dark');p.events.storage({key:'unrelated'});
assert.equal(p.attrs['data-theme'],undefined);
p.events.pageshow();
assert.equal(p.attrs['data-theme'],'dark');
p.saved(null);p.events.storage({key:null});
assert.equal(p.attrs['data-theme'],undefined);
for(const saved of [null,'light','unexpected'])assert.equal(page({saved,ready:true}).attrs['data-theme'],undefined);
const blocked=page({blocked:true,ready:true});
assert.doesNotThrow(()=>blocked.clicks[0]());
assert.equal(blocked.attrs['data-theme'],'dark');
const entries=['index.html','tool-1204/index.html','sim-light-sanctum-pray/index.html','hexa-stat/index.html','sim-crystal-treasure-box/index.html','game-info/index.html','calc-rune/index.html','calc-hyper-stat/index.html','calc-ignore/index.html','hexa-lazy/index.html','hexa-reset/index.html','hexa-sim/index.html','hexa-progress/index.html','calc-liberation/index.html','sim-accessory-enhance/index.html','sim-emblem-enhance/index.html','sim-transcend/index.html','sim-craft/index.html','tool-will/index.html','notice/index.html','calc-pet-food/index.html'];
for(const entry of entries){
  const html=fs.readFileSync(path.join(root,entry),'utf8');
  const refs=[...html.matchAll(/<script\b[^>]*src="([^"]*assets\/js\/site-theme\.js[^\"]*)"[^>]*>/g)];
  assert.equal(refs.length,1,entry);
  assert.ok(html.indexOf(refs[0][0])<html.indexOf('</head>'),entry);
  assert.ok(fs.existsSync(path.resolve(root,path.dirname(entry),refs[0][1].split('?')[0])),entry);
  assert.ok(!html.includes('onclick="toggleTheme()"'),entry);
}
console.log('PASS shared theme: twenty-one entries, early restore, one click handler, persistence, cross-tab/BFCache restore and unavailable storage');

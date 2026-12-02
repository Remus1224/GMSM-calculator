const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
let notice;
const doc = {
  createElement() { return { hidden: true, setAttribute() {}, querySelector() { return { addEventListener() {} }; } }; },
  getElementById() { return { appendChild(value) { notice = value; } }; },
};
const context = vm.createContext({ window: {}, document: doc });
vm.runInContext(read('sim-light-sanctum-pray/runtime/event-rates.js'), context);
vm.runInContext(read('sim-light-sanctum-pray/runtime/sanctuary-gameplay-data.js'), context);
const api = context.window.GMSMPrayEvent;
assert.equal(api.enabled, false);
api.toggleNotice();
assert.equal(notice, undefined);
const levels = new Map();
for (const row of context.window.MAPLEM_SANCTUARY_GAMEPLAY.outcomes) {
  if (!levels.has(row.level)) levels.set(row.level, []);
  levels.get(row.level).push(row);
}
const near = (a,b) => assert.ok(Math.abs(a-b) < 1e-7, `${a} != ${b}`);
for (const [level, rows] of levels) {
  const base = { rows, total: rows.reduce((n,r) => n+r.rate,0) };
  const pool = api.eventPool(base);
  near(pool.total, base.total);
  const totals = {};
  let previous = 0;
  rows.forEach((row,i) => {
    const weight = pool.cumulative ? pool.cumulative[i]-previous : row.rate;
    if (pool.cumulative) previous = pool.cumulative[i];
    totals[row.gradeName] ??= { before:0, after:0 };
    totals[row.gradeName].before += row.rate;
    totals[row.gradeName].after += weight;
  });
  const legendary = totals.Legendary?.before || 0;
  const target = Math.min(base.total, legendary*1.3);
  near(totals.Legendary?.after || 0, target);
  for (const [grade,rates] of Object.entries(totals)) {
    if (grade !== 'Legendary') near(rates.after, rates.before*(base.total-target)/(base.total-legendary));
  }
  assert.equal(api.eventPool(base), pool, `Lv.${level}: cache`);
  assert.ok(api.sample(base, () => .5));
}
const base = { rows:[{gradeName:'Epic',rate:80},{gradeName:'Legendary',rate:20}],total:100 };
assert.equal(api.sample(base,()=>.75).gradeName,'Legendary');
assert.equal(api.sample(base,()=>0).gradeName,'Epic');
api.setEnabled(true);
assert.equal(notice.hidden,false);
api.toggleNotice();
assert.equal(notice.hidden,true);
assert.equal(api.enabled,true);
api.setEnabled(false);
api.toggleNotice();
assert.equal(notice.hidden,true);
const listeners = {};
let enabled;
let toggled = 0;
const parent = { postMessage() {} };
vm.runInNewContext(read('sim-light-sanctum-pray/runtime/site-bridge.js'), {
  document:{getElementById(){return null;}},
  window:{parent,GMSMPrayEvent:{setEnabled(v){enabled=v;},toggleNotice(){toggled++;}},addEventListener(name,fn){listeners[name]=fn;}},
  requestAnimationFrame(){},
});
const message = (source,data) => listeners.message({source,data:{channel:'gmsm-light-sanctum-pray',...data}});
message({}, {type:'set-event',enabled:true});
assert.equal(enabled,undefined);
message(parent,{type:'set-event',enabled:true});
assert.equal(enabled,true);
message(parent,{type:'toggle-event-notice'});
assert.equal(toggled,1);
message(parent,{type:'set-event',enabled:false});
assert.equal(enabled,false);
const runtime = read('sim-light-sanctum-pray/runtime/player-presentation.js');
assert.ok(runtime.includes('if(window.GMSMPrayEvent?.enabled)return window.GMSMPrayEvent.sample(pool,'));
assert.ok(runtime.includes('if(gameplayState.locks[slot])continue;'));
console.log(`PASS prayer event: ${levels.size} level pools, 1.3× Legendary rates, normalized other grades, sampling, visibility and bridge source gating`);

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const html = read('hexa-stat/index.html');
const entry = read('index.html').match(/<a href="hexa-stat\/"[^>]+>/)?.[0];
assert.ok(entry, 'Homepage HEXA link is missing');
const onClick = entry.match(/onclick="([^"]+)"/)[1];
for (const protocol of ['file:', 'https:']) {
  const link = { href: 'hexa-stat/' };
  let marked;
  vm.runInNewContext('(function(){' + onClick + '}).call(link)', {
    link, location: { protocol }, markMenuToolBadgeAsRead: id => { marked = id; },
  });
  assert.equal(link.href, protocol === 'file:' ? 'hexa-stat/index.html' : 'hexa-stat/');
  assert.equal(marked, 'hexa-visual');
}
assert.ok(!read('index.html').includes('id="tab-hexa-visual"'));
assert.ok(!read('script.js').includes('function clickVisualEnhance'));
assert.ok(!read('assets/css/tool-layout.css').includes('#tab-hexa-visual'));
assert.ok(!html.includes('<base '));
assert.ok(!html.includes('src="../script.js'));
assert.ok(!html.includes('href="../style.css'));
assert.ok(html.includes('楓之谷M HEXA屬性模擬器'));
for (const match of html.matchAll(/<(?:script|link|img)\b[^>]*(?:src|href)="([^"]+)"/g)) {
  if (/^(https?:|#)/.test(match[1])) continue;
  assert.ok(fs.existsSync(path.resolve(root, 'hexa-stat', match[1].split('?')[0])), match[1]);
}
const elements = new Map();
const make = () => ({ children: [], style: {}, checked: false, hidden: true,
  classList: { add() {}, remove() {}, toggle() {} },
  appendChild(child) { this.children.push(child); },
  setAttribute(key, value) { this[key] = value; }, querySelector() { return null; } });
const get = id => { if (!elements.has(id)) elements.set(id, make()); return elements.get(id); };
const callbacks = [];
const context = vm.createContext({ console, Math: Object.create(Math),
  Audio: class { play() { return Promise.resolve(); } },
  localStorage: { getItem() { return null; }, setItem() {} },
  document: { getElementById: get, createElement: make, querySelector: make,
    addEventListener: (event, cb) => callbacks.push(cb),
    documentElement: { setAttribute() {}, removeAttribute() {} } },
  window: { GMSMAnalytics: { viewMain() {} } },
});
vm.runInContext(read('assets/js/hexa-rules.js') + read('hexa-stat/script.js'), context);
callbacks.forEach(cb => cb());
const run = code => vm.runInContext(code, context);
assert.equal(get('vbar-a').children.length, 10);
assert.equal(get('vprob-a').innerText, '強化機率：35%');
for (let level = 0; level <= 10; level++)
  assert.equal(run(`getVisualHexaProb(${level})`), run(`getHexaProb(${level})`));
run('toggleVisualHexaEventNotice()');
assert.equal(get('v-event-notice').hidden, true);
get('v-event-enabled').checked = true;
run('toggleVisualHexaEvent()');
assert.equal(get('v-event-notice').hidden, false);
for (const [level, rate] of [[4,.2],[5,.24],[6,.24],[7,.18],[8,.12],[9,.06],[10,0]])
  assert.ok(Math.abs(run(`getVisualHexaProb(${level})`) - rate) < 1e-12);
run('vA=5;vB=1;vC=4;vClicks=10;isMuted=true;updateVisualUI()');
assert.equal(get('vprob-a').innerText, '強化機率：24%');
assert.equal(get('vprob-b').innerText, '強化機率：38%');
context.Math.random = () => .22;
run('clickVisualEnhance()');
assert.equal(run('vA'), 6);
run('vA=4;vB=0;vC=0;vClicks=4;totalFragmentsUsed=0');
const rolls = [.1,.22,...Array(16).fill(.99)];
context.Math.random = () => rolls.shift() ?? .99;
run('clickVisualEnhance10x()');
assert.equal(run('vA'), 6);
assert.equal(run('totalFragmentsUsed'), 280);
run('vClicks=19;clickVisualEnhance10x();clickVisualEnhance()');
assert.equal(run('vClicks'), 20);
run('resetVisual();resetFragments();toggleMute()');
assert.equal(run('vA'), 0);
assert.equal(run('totalFragmentsUsed'), 0);
get('v-event-enabled').checked = false;
run('toggleVisualHexaEvent()');
assert.equal(get('v-event-notice').hidden, true);
console.log('PASS standalone boundaries, assets, initialization, event rates, notice gating, rolls, costs, reset and sound');

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '../..');
const sharedCss = [
  'tool-layout', 'tool-layout-responsive', 'forge-ui', 'forge-details', 'forge-responsive', 'forge-badges',
  'site-theme', 'glass', 'site-components', 'calculator-components',
  'hexa-decisions', 'home',
  'simulator-settings', 'standalone-tools', 'sound-toggle', 'tool-shell',
];
const sharedJs = [
  'glass', 'forge-equipment', 'simulator-settings',
  'site-pilot', 'notice-state', 'site-back-to-top', 'site-theme', 'standalone-tools', 'tool-shell', 'site-view-switch', 'site-notify', 'site-image-export', 'site-analytics',
];

for (const file of [
  ...sharedCss.map(name => `assets/css/${name}.css`),
  ...sharedJs.map(name => `assets/js/${name}.js`),
]) {
  assert.ok(fs.statSync(path.join(root, file)).isFile(), `Missing shared module: ${file}`);
}

function attribute(tag, name) {
  return tag.match(new RegExp(`\\b${name}\\s*=\\s*(["'])(.*?)\\1`, 'i'))?.[2];
}

for (const entry of ['index.html', 'tool-1204/index.html', 'sim-light-sanctum-pray/index.html', 'game-info/index.html', 'hexa-stat/index.html', 'calc-rune/index.html', 'calc-hyper-stat/index.html', 'calc-ignore/index.html','hexa-lazy/index.html','hexa-reset/index.html','hexa-sim/index.html','hexa-progress/index.html','calc-liberation/index.html','sim-accessory-enhance/index.html','sim-emblem-enhance/index.html','sim-transcend/index.html','sim-craft/index.html','tool-will/index.html','notice/index.html','calc-pet-food/index.html']) {
  const html = fs.readFileSync(path.join(root, entry), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const sharedReferences = new Set();
  for (const [tag] of html.matchAll(/<(?:script|link|iframe)\b[^>]*>/gi)) {
    const reference = attribute(tag, 'src') ?? attribute(tag, 'href');
    if (!reference || /^(?:[a-z][a-z\d+.-]*:|\/\/|#)/i.test(reference)) continue;
    const pathname = decodeURIComponent(reference.split(/[?#]/, 1)[0]);
    assert.ok(!pathname.split('/').includes('beta'), `${entry} references Beta: ${reference}`);
    const resolved = path.resolve(path.dirname(path.join(root, entry)), pathname);
    const relative = path.relative(root, resolved).split(path.sep).join('/');
    assert.ok(!relative.startsWith('../') && !path.isAbsolute(relative), `Reference outside repository: ${reference}`);
    assert.ok(fs.statSync(resolved).isFile(), `${entry} references missing file: ${reference}`);
    sharedReferences.add(relative);
  }
  for (const file of [
    'assets/css/site-theme.css', 'assets/css/glass.css', 'assets/css/site-components.css',
    ...(entry === 'game-info/index.html' ? [] : ['assets/css/calculator-components.css']), 'assets/css/tool-shell.css',
    'assets/js/glass.js', 'assets/js/tool-shell.js', 'assets/js/site-analytics.js',
  ]) {
    assert.ok(sharedReferences.has(file), `${entry} is missing shared reference: ${file}`);
  }
  if (entry === 'sim-light-sanctum-pray/index.html') {
    const iframe = [...html.matchAll(/<iframe\b[^>]*>/gi)]
      .map(match => match[0]).find(tag => attribute(tag, 'id') === 'simulator-frame');
    // The approved UI synchronization preserves the formal runtime; update this
    // contract explicitly when a future runtime release is approved.
    assert.equal(attribute(iframe ?? '', 'src'), 'runtime/index.html?v=20261201-event1',
      'Formal prayer runtime reference changed');
  }
  console.log(`PASS ${entry}: shared modules and formal references`);
}

// Generate the dedicated URL from the main page so simulator markup stays shared.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '../..');
const output = path.join(root, 'hexa-stat/index.html');
const title = 'HEXA屬性模擬器｜楓之谷M 也許有用的工具';
const description = '楓之谷M HEXA屬性模擬器。';
const url = 'https://remus1224.github.io/GMSM-calculator/hexa-stat/';
let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
html = html.replace('<html ', '<html data-initial-tab="hexa-visual" ')
  .replace('<head>', '<head>\n    <base href="../">\n    <link rel="canonical" href="' + url + '">')
  .replace(/<title>.*?<\/title>/, '<title>' + title + '</title>')
  .replace(/(<meta name="description" content=")[^"]*/, '$1' + description)
  .replace(/(<meta property="og:title" content=")[^"]*/, '$1' + title)
  .replace(/(<meta property="og:description" content=")[^"]*/, '$1' + description)
  .replace(/(<meta property="og:url" content=")[^"]*/, '$1' + url)
  .replace('onclick="switchTab(\'home\')"', 'onclick="location.href=document.baseURI"')
  .replace('id="tab-home" class="tab-content active', 'id="tab-home" class="tab-content')
  .replace('id="tab-hexa-visual" class="tab-content"', 'id="tab-hexa-visual" class="tab-content active"');
if (!/<meta name="description"/.test(html)) {
  html = html.replace('</title>', '</title>\n    <meta name="description" content="' + description + '">');
}
if (process.argv.includes('--check')) {
  assert.equal(fs.readFileSync(output, 'utf8').replace(/\r\n/g, '\n'), html,
    'HEXA entry is stale; run node .github/scripts/build-hexa-entry.cjs');
  console.log('PASS dedicated HEXA entry matches the shared source and metadata');
} else {
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, html);
  console.log('Generated hexa-stat/index.html');
}

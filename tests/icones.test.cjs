const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file));
const manifest = JSON.parse(read('manifest.json'));

test('le manifeste utilise les nouvelles icônes PNG aux dimensions annoncées', () => {
  assert.equal(manifest.id, './');
  assert.equal(manifest.start_url, './');
  assert.equal(manifest.scope, './');
  for (const icon of manifest.icons) {
    assert.match(icon.src, /^icons\/infirmiere-.+-v2\.png$/);
    const png = read(icon.src);
    assert.equal(png.subarray(1, 4).toString(), 'PNG');
    const size = Number(icon.sizes.split('x')[0]);
    assert.equal(png.readUInt32BE(16), size);
    assert.equal(png.readUInt32BE(20), size);
    assert.equal(png[25], 2, 'fond opaque RGB, y compris pour Android maskable');
  }
  assert.ok(manifest.icons.some(icon => icon.purpose === 'maskable'));
});

test('les anciens chemins contiennent aussi le nouveau visuel pour les clients historiques', () => {
  for (const [legacy, current] of [
    ['icon-192.png', 'infirmiere-192-v2.png'],
    ['icon-512.png', 'infirmiere-512-v2.png'],
    ['icon-maskable-512.png', 'infirmiere-maskable-512-v2.png'],
    ['apple-touch-icon.png', 'infirmiere-apple-v2.png']
  ]) assert.deepEqual(read('icons/' + legacy), read('icons/' + current));
});

test('favicon, iPhone, notifications et pré-cache référencent les nouvelles icônes', () => {
  const html = read('index.html').toString();
  const sw = read('sw.js').toString();
  assert.match(html, /rel="icon" href="icons\/infirmiere-192-v2\.png"/);
  assert.match(html, /rel="apple-touch-icon" href="icons\/infirmiere-apple-v2\.png"/);
  for (const file of ['icons/infirmiere-192-v2.png', 'icons/infirmiere-512-v2.png', 'icons/infirmiere-maskable-512-v2.png', 'icons/infirmiere-apple-v2.png']) {
    assert.ok(sw.includes(file), file + ' hors ligne');
  }
  assert.match(sw, /ICON='icons\/infirmiere-192-v2\.png'/);
  assert.doesNotMatch(read('plus/index.html').toString(), /<link rel="icon" href="data:image/);
});

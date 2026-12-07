const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file));
const window = {};
vm.runInNewContext(read('resource-map.js').toString(), {window});

test('les index des cours et images sont présents et indépendants des annonces de version', () => {
  assert.equal(Object.keys(window.__IMGF).length, 1115);
  assert.equal(Object.keys(window.__MATF).length, 28);
  assert.equal(Object.keys(window.__APPF).length, 84);
  assert.ok(!read('resource-map.js').toString().includes('__REL'));
  const html = read('index.html').toString();
  assert.ok(html.indexOf('src="resource-map.js?') < html.indexOf('src="engine.js?'));
  assert.match(html, /src="resource-map\.js\?v=[a-f0-9]+" defer/);
});

test('chaque ressource correspond à un fichier local dont l’empreinte est actuelle', () => {
  for (const table of [window.__IMGF, window.__MATF, window.__APPF]) {
    for (const [id, value] of Object.entries(table)) {
      assert.match(value, /^(img|data|apps)\/[\w.\/-]+\?v=[a-f0-9]{8}$/);
      const [file, query] = value.split('?');
      const hash = crypto.createHash('sha1').update(read(file)).digest('hex').slice(0, 8);
      assert.equal(query, 'v=' + hash, id + ': ' + file);
    }
  }
});

test('les paquets de cours chargent réellement les chapitres, pas uniquement les quiz', () => {
  let chapters = 0;
  for (const mid of ['chir', 'dermato', 'endo', 'gyneco', 'orl', 'pathotrop', 'sonu', 'vih']) {
    let payload;
    const file = window.__MATF[mid].split('?')[0];
    vm.runInNewContext(read(file).toString(), {__MATX: (id, value) => {assert.equal(id, mid); payload = value;}});
    assert.ok(payload, mid);
    assert.ok(payload.res.ch.length > 0, mid + ' : chapitres');
    assert.ok(payload.res.ch.some(ch => JSON.stringify(ch).length > 100), mid + ' : contenu');
    chapters += payload.res.ch.length;
  }
  assert.ok(chapters > 100);
});

test('le cours supplémentaire de santé publique contient du texte HTML', () => {
  let payload;
  const file = window.__MATF['plus-xmvkq66ok'].split('?')[0];
  vm.runInNewContext(read(file).toString(), {__MATX: (id, value) => {assert.equal(id, 'plus-xmvkq66ok'); payload = value;}});
  assert.ok(payload && Object.keys(payload.course).length > 0);
  assert.ok(Object.values(payload.course).some(html => html.length > 500));
});

test('le plan de ressources est préparé dans le cache indispensable', () => {
  const hash = crypto.createHash('sha1').update(read('resource-map.js')).digest('hex').slice(0,8);
  const sw = read('sw.js').toString();
  assert.ok(sw.includes(`'resource-map.js?v=${hash}'`));
  assert.ok(sw.includes(`"resource-map.js?v=${hash}"`));
});

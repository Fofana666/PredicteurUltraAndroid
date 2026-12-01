const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
function xdata(file) {
  const context = {window: {}};
  vm.runInNewContext(read(file), context);
  return context.window.__XDATA;
}
function app(id) {
  const context = {window: {}};
  vm.runInNewContext(read('apps/' + id + '.js'), context);
  return JSON.parse(context.window.__APPSRC[id]);
}

test('les deux nouveaux sujets sont disponibles en données natives et en applis', () => {
  const id = 'xmvkq4zed';
  const nat = xdata('data/x-plusnat-xmvkq4zed.js')['plusnat-' + id];
  const plus = xdata('data/x-plusapp.js').plusapp[id];
  const added = ['zzw-deb2-2026-agboville-med', 'zzx-sj-prepa-med-j10-sf3-q57'];
  for (const suffix of added) {
    const item = plus.find(p => p.id === suffix);
    assert.ok(item, suffix);
    const paquet = app(id + '--' + suffix);
    assert.equal(paquet.id, suffix);
    if (suffix.startsWith('zzw-')) {
      assert.ok(nat.p.includes(suffix), suffix);
      assert.ok(nat.q.some(q => nat.p[q.c] === suffix), suffix);
    }
  }
  assert.equal(nat.ch.length, 120);
  assert.match(nat.q.at(-1).q, /ascite/);
  assert.equal(nat.p[nat.q.at(-1).c], 'zzg-sj-prepa-med-j10-sf3');
  assert.equal(nat.q.length, 6129);
});

test('la perfusion garde la bonne réponse avec les quatre options et l’ancien cache', () => {
  const source = xdata('data/x-xmvkq4zed.js').xmvkq4zed;
  const nat = xdata('data/x-plusnat-xmvkq4zed.js')['plusnat-xmvkq4zed'];
  const q = nat.q[8609 - source.q.length];
  assert.equal(q.o[q.a], '480 mL');
  assert.equal(q.o.length, 4);
  const corr = JSON.parse(read('corrections.json')).a.find(c => c.qid === 'xmvkq4zed.8609');
  assert.equal(q.o[corr.c.a], '480 mL');
  const edits = JSON.parse(read('index.html').match(/<script type="application\/json" id="app-edits">(.*?)<\/script>/s)[1]);
  const fn = read('engine.js').match(/function integree\(c\)\{[^\n]+/)[0];
  const context = {E: edits}; vm.runInNewContext(fn + '\nthis.integree=integree;', context);
  assert.ok(context.integree({...corr, c: {...corr.c, a: 1}}), 'ancien cache ignoré');
  assert.ok(!context.integree({...corr, t: '2026-12-02T00:00:00Z'}), 'nouvelle correction serveur conservée');
});

test('les liens de sujets restent sur le site du propriétaire', () => {
  const links = JSON.parse(read('liens-j.json'));
  assert.equal(links.base, 'https://fofana666.github.io/PredicteurUltraAndroid/');
  assert.doesNotMatch(read('liens-j.json'), /qidevelloper-cpu\.github\.io/);
});

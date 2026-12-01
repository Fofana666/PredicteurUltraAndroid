const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const engine = fs.readFileSync(require('node:path').join(__dirname, '..', 'engine.js'), 'utf8');

test('questions masquées et jamais vues : le filtre protège aussi les listes envoyées par une appli', () => {
  const off = engine.slice(engine.indexOf('/* ======================= QUESTION DÉSACTIVÉE'), engine.indexOf('/* ======================= SUIVI DE L\'ACTIVITÉ'));
  const unseen = engine.slice(engine.indexOf('/* 01/12/2026 : « pas encore vues »'), engine.lastIndexOf("if(document.readyState==='loading')"));
  assert.ok(off.includes('window.riQuestionCachee'));
  assert.ok(unseen.includes('window.riNouvCompter'));
  const elements = [];
  const context = {
    window: {}, S: {qs: {seen: {n: 1}}, sujNew: true}, VIEW: 'sujets', EDITMODE: false,
    QI: {seen: {id: 'seen'}, fresh: {id: 'fresh'}, hidden: {id: 'hidden', off: 1}}, QBM: {},
    BLK: {'sujets.list': {html: () => '<label class="timed"></label>'}},
    document: {createElement: () => ({}), head: {appendChild: el => elements.push(el)}, addEventListener() {}, querySelectorAll: () => []},
    localStorage: {getItem: () => null, setItem() {}}, navigator: {onLine: false}, setTimeout() {},
    applyContent() {}, toast(msg) { context.message = msg; }, Tx: (k, text) => text, T: (k, text) => text,
    sujets: () => [['seen', 'fresh']],
    startFil(mid, ids, label, mode, k, options) { context.launched = {ids: [...ids], options}; },
    startSujet(mid, k) { context.startFil(mid, ['seen', 'fresh'], '', 'suj', k, {min: 2}); }
  };
  context.window = context;
  vm.createContext(context); vm.runInContext(off + '\n' + unseen, context);
  assert.match(context.BLK['sujets.list'].html(), /Seulement les questions pas encore vues/);
  context.startSujet('m', 0);
  assert.deepEqual(context.launched.ids, ['fresh']);
  assert.equal(context.launched.options.min, 1);
  context.startFil('m', ['hidden', 'fresh']);
  assert.deepEqual(context.launched.ids, ['fresh']);
  context.launched = null;
  context.startFil('m', ['hidden']);
  assert.equal(context.launched, null);
  assert.match(context.message, /en cours de correction/);
  context.EDITMODE = true;
  context.startFil('m', ['hidden']);
  assert.deepEqual(context.launched.ids, ['hidden']);
});

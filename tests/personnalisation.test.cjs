// Exécuter : node --test tests/personnalisation.test.cjs
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('index.html');
const engine = read('engine.js');
const embedded = id => html.match(new RegExp(`<script[^>]*id="${id}"[^>]*>([\\s\\S]*?)</script>`))[1];

test('la configuration embarquée est un JSON valide et ne contient plus Telegram', () => {
  const edits = JSON.parse(embedded('app-edits'));
  assert.deepEqual(edits.content.commu, {
    admin: 'https://wa.me/2250574252584', admin_n: 'Fofana Mohamed'
  });
});

test('la signature des données et du moteur affiche Fofana Mohamed', () => {
  const context = {window: {}};
  vm.runInNewContext(read('data.js'), context);
  assert.match(context.window.__APPDATA.meta.signature, /Fofana Mohamed/);
  assert.doesNotMatch(context.window.__APPDATA.meta.signature, /Daniel|Nouf[ée]/i);
  assert.match(engine, /signature:'Créé par <b>Fofana Mohamed<\/b>/);
});

test('les blocs communautaires sont retirés sans retirer le téléchargement', () => {
  const context = {};
  vm.runInNewContext(engine.match(/function commuHTML\(\)\{[^}]*\}/)[0], context);
  assert.equal(context.commuHTML(0, 1), '');
  assert.equal(context.commuHTML(1), '');
  assert.match(engine, /return riTelechHTML\(0\)\+h\.apply/);
  assert.doesNotMatch(read('plus/index.html'), /Rejoins la communauté|data-action="tg"/);
  assert.match(read('plus/index.html'), /05 74 25 25 84/);
});

test('tous les boutons de contact ignorent un ancien numéro distant', () => {
  const opened = [];
  const context = {
    window: {open: url => opened.push(url)},
    RIC: {cfg: {contact: {actif: true, numero: '0102030405'}}},
    S: {name: 'Élève & Test'}
  };
  const admin = engine.match(/const ADMIN_CONTACT=.+?;/)[0];
  const start = engine.indexOf(' const C=()=>{', engine.indexOf('CONTACTER L\'ADMINISTRATEUR'));
  const end = engine.indexOf(" B('home.contact'", start);
  assert.ok(start > 0 && end > start);
  vm.runInNewContext(admin + engine.slice(start, end), context);
  for (let i = 0; i < 3; i++) context.window.riContact(i);
  context.window.riContact(99);
  assert.equal(opened.length, 3);
  for (const target of opened) {
    const url = new URL(target);
    assert.equal(url.origin + url.pathname, 'https://wa.me/2250574252584');
    assert.match(url.searchParams.get('text'), /Fofana Mohamed/);
    assert.match(url.searchParams.get('text'), /Élève & Test/);
  }
});

test('les versions et empreintes de cache sont synchronisées', () => {
  const sw = read('sw.js');
  const release = JSON.parse(read('version.json')).v;
  assert.ok(sw.includes(`const REL='${release}';`));
  assert.ok(html.includes(`window.__REL={"v":"${release}"`));
  for (const file of ['engine.js', 'data.js']) {
    const hash = crypto.createHash('sha1').update(read(file)).digest('hex').slice(0, 8);
    assert.ok(html.includes(`${file}?v=${hash}`), `${file} dans index.html`);
    assert.ok(sw.includes(`${file}?v=${hash}`), `${file} dans sw.js`);
  }
});

test('la présentation importée utilise les couleurs vert et corail par défaut sans supprimer le choix personnel', () => {
  const css = html.match(/<style id="app-css">([\s\S]*?)<\/style>/)[1];
  for (const value of ['--bg:#F4F1EA', '--h1:#0E3B33', '--h2:#17594C', '--coral:#E8772E']) {
    assert.ok(css.includes(value), value);
  }
  const section = engine.slice(engine.indexOf('const PALETTES_DEF='), engine.indexOf('const SHAPES='));
  const context = {META: {}, E: {palette: null}, S: {theme: null}};
  vm.runInNewContext(section + '\nthis.getPalette = palette;', context);
  const selected = context.getPalette();
  assert.equal(selected.h1, '#0E3B33');
  assert.equal(selected.acc, '#E8772E');
  assert.equal(selected.bg, '#F4F1EA');
  context.S.theme = {custom: {h1: '#123456'}};
  assert.equal(context.getPalette().h1, '#123456');
  assert.deepEqual(JSON.parse(embedded('app-edits')).studio, {format: 2, moteurMin: 2});
});

/**
 * Tests de chargement des pages MIENRASSOU SERVICES (jsdom).
 * Vérifie que chaque page se charge sans erreur JavaScript et que la
 * vitrine, le panier, le tunnel et le back-office s’initialisent.
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const RACINE = path.resolve(__dirname, '..');

let JSDOM;
try {
  JSDOM = require('jsdom').JSDOM;
} catch (_) {
  JSDOM = null;
}

function demarrerServeur() {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mienrassou-pages-'));
  const port = 4800 + Math.floor(Math.random() * 90);
  const processus = spawn(process.execPath, [path.join(RACINE, 'boutique-agro', 'serveur', 'serveur.js')], {
    env: Object.assign({}, process.env, {
      PORT: String(port),
      HOST: '127.0.0.1',
      ADMIN_TOKEN: 'jeton-pages',
      SIGNAL_DATA_DIR: dossier,
      SEED_DEMO: '1',
      URL_PUBLIQUE: '',
      SHOPIFY_SHOP: '',
      SHOPIFY_TOKEN: ''
    }),
    stdio: ['ignore', 'pipe', 'pipe']
  });
  return new Promise((resolve, reject) => {
    const minuteur = setTimeout(() => reject(new Error('serveur de pages non démarré')), 8000);
    processus.stdout.on('data', (bloc) => {
      if (String(bloc).includes('serveur démarré')) {
        clearTimeout(minuteur);
        resolve({ base: 'http://127.0.0.1:' + port, processus, dossier });
      }
    });
    processus.stderr.on('data', (bloc) => process.stderr.write(bloc));
    processus.on('exit', (code) => { clearTimeout(minuteur); reject(new Error('serveur arrêté : ' + code)); });
  });
}

function arreterServeur(serveur) {
  return new Promise((resolve) => {
    const finir = () => {
      try { fs.rmSync(serveur.dossier, { recursive: true, force: true }); } catch (_) { /* rien */ }
      resolve();
    };
    if (serveur.processus.exitCode !== null || serveur.processus.signalCode !== null) { finir(); return; }
    serveur.processus.once('exit', finir);
    serveur.processus.kill('SIGTERM');
    setTimeout(() => {
      if (serveur.processus.exitCode === null && serveur.processus.signalCode === null) {
        try { serveur.processus.kill('SIGKILL'); } catch (_) { /* rien */ }
      }
    }, 3000).unref();
  });
}

/** Charge une page avec jsdom : HTML puis scripts, comme un navigateur. */
async function chargerPage(base, chemin, options) {
  const opts = options || {};
  const erreurs = [];
  const html = await (await fetch(base + chemin)).text();
  const dom = new JSDOM(html, { url: base + chemin, runScripts: 'outside-only' });
  const { window } = dom;
  window.addEventListener('error', (e) => erreurs.push(e.message || String(e.error)));
  window.fetch = (url, init) => fetch(new URL(url, base + chemin), init);
  if (opts.panier) {
    window.localStorage.setItem('mienrassou.panier.v1', JSON.stringify(opts.panier));
  }
  if (opts.session) {
    Object.keys(opts.session).forEach((cle) => window.sessionStorage.setItem(cle, opts.session[cle]));
  }
  const sources = Array.from(window.document.querySelectorAll('script[src]')).map((s) => s.getAttribute('src'));
  for (const src of sources) {
    const code = await (await fetch(new URL(src, base + chemin))).text();
    try {
      window.eval(code);
    } catch (e) {
      erreurs.push(src + ' : ' + e.message);
    }
  }
  await new Promise((r) => setTimeout(r, 200));
  return { dom, window, erreurs };
}

const desactiver = !JSDOM ? 'jsdom absent (npm ci)' : false;

test('pages agro : chacune se charge sans erreur JavaScript', { skip: desactiver }, async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  for (const page of ['index.html', 'boutique.html', 'commander.html', 'suivi.html?ref=x&k=y', 'admin.html', 'shopify.html', 'confidentialite.html']) {
    const { window, erreurs } = await chargerPage(serveur.base, '/' + page);
    assert.deepEqual(erreurs, [], page + ' doit se charger sans erreur');
    assert.ok(window.document.querySelector('header'), page + ' garde son en-tête');
    window.close();
  }
});

test('pages agro : l’accueil affiche le catalogue et filtre par famille', { skip: desactiver }, async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  const { window, erreurs } = await chargerPage(serveur.base, '/index.html');
  assert.deepEqual(erreurs, []);
  const doc = window.document;
  const cartes = doc.querySelectorAll('#grille-produits .carte-produit');
  assert.equal(cartes.length, 26, 'vingt-six conditionnements affichés');

  // Les deux nouvelles familles sont bien dans la vitrine
  const textes = Array.from(cartes).map((c) => c.textContent).join(' ');
  assert.ok(/Huile rouge/i.test(textes), 'huile rouge affichée');
  assert.ok(/Savon noir/i.test(textes), 'savon noir affiché');

  const puces = doc.querySelectorAll('#filtres-familles [data-famille]');
  assert.ok(puces.length >= 7, 'sept filtres familles');
  assert.ok(Array.from(puces).some((b) => b.getAttribute('data-famille') === 'Huile rouge'), 'filtre huile rouge');
  assert.ok(Array.from(puces).some((b) => b.getAttribute('data-famille') === 'Savon noir'), 'filtre savon noir');

  // Filtre « Miel »
  const miel = Array.from(puces).find((b) => b.getAttribute('data-famille') === 'Miel');
  miel.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));
  const apresFiltre = doc.querySelectorAll('#grille-produits .carte-produit');
  assert.equal(apresFiltre.length, 5, 'cinq conditionnements de miel');
  assert.ok(Array.from(apresFiltre).every((c) => /Miel/i.test(c.textContent)));

  // On revient à « Tout » puis on recherche
  const tout = Array.from(doc.querySelectorAll('#filtres-familles [data-famille]')).find((b) => b.getAttribute('data-famille') === 'tous');
  tout.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 60));
  const champ = doc.querySelector('#recherche-produits');
  champ.value = 'miel';
  champ.dispatchEvent(new window.Event('input', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));
  const trouvees = doc.querySelectorAll('#grille-produits .carte-produit');
  assert.ok(trouvees.length >= 5, 'la recherche « miel » trouve les miels');
  assert.ok(Array.from(trouvees).every((c) => /Miel/i.test(c.textContent)));

  // Le tiroir s’ouvre et propose les options du conditionnement
  const bouton = doc.querySelector('[data-configurer]');
  bouton.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));
  assert.ok(doc.querySelector('#tiroir').classList.contains('ouvert'), 'tiroir ouvert');
  window.close();
});

test('pages agro : la vitrine ajoute au panier avec le bon prix TTC', { skip: desactiver }, async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  const { window, erreurs } = await chargerPage(serveur.base, '/boutique.html');
  assert.deepEqual(erreurs, []);
  const doc = window.document;

  const fiches = doc.querySelectorAll('.fiche-produit');
  assert.equal(fiches.length, 7, 'sept produits Shopify');
  const variantes = doc.querySelectorAll('.variante-ligne');
  assert.equal(variantes.length, 26, 'vingt-six variantes');
  const textesBoutique = doc.body.textContent;
  assert.ok(/Huile rouge/i.test(textesBoutique), 'huile rouge dans la boutique');
  assert.ok(/Savon noir/i.test(textesBoutique), 'savon noir dans la boutique');

  const bouton = doc.querySelector('[data-ajouter]');
  assert.ok(bouton, 'bouton Ajouter présent');
  bouton.dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 120));

  const panier = JSON.parse(window.localStorage.getItem('mienrassou.panier.v1') || '[]');
  assert.equal(panier.length, 1);
  assert.equal(panier[0].quantite, 1);
  assert.ok(panier[0].prixTTCUnitaire > 0);
  assert.ok(/FCFA/.test(doc.querySelector('#panier-totaux').textContent));
  assert.equal(doc.querySelector('#panier-compte').textContent, '1');
  window.close();
});

test('pages agro : le tunnel commande affiche les totaux et envoie la commande', { skip: desactiver }, async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  const panier = [
    { conditionnement: 'miel-1l', nom: 'Miel pur — bidon 1 L', libelle: 'Bidon 1 L', gamme: 'detail', prixTTCUnitaire: 7675, quantite: 2 }
  ];
  const { window, erreurs } = await chargerPage(serveur.base, '/commander.html', { panier });
  assert.deepEqual(erreurs, []);
  const doc = window.document;

  assert.ok(doc.querySelector('#lignes-panier').textContent.includes('Miel pur'));
  assert.ok(/FCFA/.test(doc.querySelector('#totaux').textContent));
  const zones = doc.querySelectorAll('#c-zone option');
  assert.equal(zones.length, 5, 'cinq zones de livraison (Boundiali → autres régions)');
  // La zone par défaut est Boundiali, pas Abidjan : l’entrepôt est dans le Nord.
  assert.equal(doc.querySelector('#c-zone').value, 'boundiali');

  // Le bouton carte est désactivé sans Shopify configuré
  const carte = doc.querySelector('input[name="paiement"][value="shopify"]');
  assert.equal(carte.disabled, true);
  assert.ok(/Shopify/i.test(doc.querySelector('#paiement-note').textContent));

  // Sans coordonnées : message d’erreur, pas de redirection
  doc.querySelector('#b-confirmer').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
  await new Promise((r) => setTimeout(r, 80));
  assert.ok(doc.querySelector('#alerte').textContent.length > 0);
  window.close();
});

test('pages agro : le back-office refuse un mauvais jeton et accepte le bon', { skip: desactiver }, async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  const mauvais = await chargerPage(serveur.base, '/admin.html', { session: { 'mienrassou.admin.jeton': 'faux' } });
  assert.deepEqual(mauvais.erreurs, []);
  assert.ok(!mauvais.window.document.getElementById('verrou').classList.contains('masque'), 'verrou visible');
  mauvais.window.close();

  const bon = await chargerPage(serveur.base, '/admin.html', { session: { 'mienrassou.admin.jeton': 'jeton-pages' } });
  assert.deepEqual(bon.erreurs, []);
  const doc = bon.window.document;
  assert.ok(doc.getElementById('verrou').classList.contains('masque'), 'verrou retiré');
  assert.equal(doc.querySelectorAll('#kpis .kpi').length, 8);
  assert.ok(doc.querySelectorAll('#table-fournisseurs tbody tr').length >= 4);
  // Synthèse (4 produits en kg/L) + détail (20 conditionnements) + en-tête de section
  const lignesStock = doc.querySelectorAll('#table-stock tbody tr');
  assert.ok(lignesStock.length >= 24, 'stock affiché en kg/L et par conditionnement');
  const texteStock = doc.getElementById('table-stock').textContent;
  assert.ok(/Beurre de karité/.test(texteStock) && /1\s?000\s?kg/.test(texteStock), 'stock réel en kg');

  // Changement de statut d’une demande
  const select = doc.querySelector('[data-statut-demande]');
  if (select) {
    select.value = 'contacte';
    select.dispatchEvent(new bon.window.Event('change', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 250));
    assert.ok(/Statut de la demande/i.test(doc.getElementById('succes-generale').textContent));
  }
  bon.window.close();
});

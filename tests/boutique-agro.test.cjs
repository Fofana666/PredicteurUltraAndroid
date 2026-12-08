/**
 * Tests Savane Nectar — moteur de prix, déclinaisons Shopify, CSV et API.
 * Lancés par `npm test` (node --test).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const RACINE = path.resolve(__dirname, '..');
const Moteur = require(path.join(RACINE, 'boutique-agro', 'moteur.js'));
const Variantes = require(path.join(RACINE, 'boutique-agro', 'variantes.js'));

// ---------------------------------------------------------------------------
// Moteur de prix
// ---------------------------------------------------------------------------

test('moteur agro : un pot de 500 g est facturé à la mesure, pas au pot', () => {
  const ligne = Moteur.calculerLigne({ produit: 'karite-brut-500g', quantite: 2 });
  // 2 pots = 1 kg, facturé au prix du conditionnement 500 g (4 000 F/kg)
  assert.equal(ligne.mesure, 1);
  assert.equal(ligne.detail, '2 × 500 g = 1 kg');
  assert.equal(ligne.totalLigneHT, 4000);
  // Le TTC est arrondi au multiple de 25 F supérieur, comme sur la vitrine.
  assert.equal(Moteur.prixTTC(4000) % 25, 0);
  assert.ok(Moteur.prixTTC(4000) >= 4000 * 1.18);
  assert.equal(Moteur.prixTTC(10000), 11800);
});

test('moteur agro : les paliers de volume baissent le prix à la mesure', () => {
  const petit = Moteur.calculerLigne({ produit: 'mil-sac-50kg', quantite: 1 });
  const gros = Moteur.calculerLigne({ produit: 'mil-sac-50kg', quantite: 10 });
  assert.equal(petit.remisePct, 0);
  assert.ok(gros.remisePct > 0, 'palier attendu dès 10 sacs');
  assert.ok(gros.totalLigneHT / gros.mesure < petit.totalLigneHT / petit.mesure);
});

test('moteur agro : TVA 18 % et acompte de 50 %', () => {
  const calcul = Moteur.calculerDevis({
    lignes: [{ produit: 'miel-1l', quantite: 4 }],
    livraison: 'abidjan'
  });
  assert.equal(calcul.ok, true);
  assert.equal(calcul.totaux.tva, Math.round(calcul.totaux.totalHT * 0.18));
  assert.equal(calcul.totaux.acompteTTC, Math.round(calcul.totaux.totalTTC / 2));
});

test('moteur agro : les minimums de gamme sont signalés', () => {
  const trop = Moteur.calculerDevis({ lignes: [{ produit: 'karite-brut-500g', quantite: 1 }], livraison: 'retrait', gamme: 'gros' });
  assert.equal(trop.ok, false);
  assert.ok(/minimum/i.test(trop.erreurs.join(' ')));
});

test('moteur agro : les options ne s’appliquent qu’à la bonne gamme', () => {
  const detail = Moteur.calculerLigne({ produit: 'karite-brut-500g', quantite: 6, options: ['poids_palette'] });
  assert.ok(detail.erreurs && detail.erreurs.some((m) => /indisponible/i.test(m)));
  const gros = Moteur.calculerLigne({ produit: 'karite-sac-25kg', quantite: 2, options: ['poids_palette'] });
  assert.equal(gros.erreurs, undefined);
  assert.equal(gros.optionsHT, Moteur.OPTIONS.poids_palette.prix);
});

test('moteur agro : une option « par unité » suit la quantité', () => {
  const ligne = Moteur.calculerLigne({ produit: 'soumbara-250g', quantite: 8, options: ['boite_carton'] });
  assert.equal(ligne.optionsHT, 8 * Moteur.OPTIONS.boite_carton.prix);
});

test('moteur agro : les cinq familles sont présentes, en gros et au détail', () => {
  const familles = new Set(Moteur.CATALOGUE.map((p) => p.famille));
  ['Karité', 'Miel', 'Mil', 'Soumbara', 'Coffrets'].forEach((f) => assert.ok(familles.has(f), f));
  Moteur.CATALOGUE.forEach((p) => {
    assert.ok(p.prix > 0, p.id);
    if (p.mode === 'poids' || p.mode === 'volume') assert.ok(p.cond > 0, p.id);
    else assert.ok(typeof p.unit === 'string' && p.unit.length > 0, p.id);
  });
  assert.equal(Moteur.CATALOGUE.length, 20);
  assert.ok(Moteur.CATALOGUE.some((p) => p.gamme === 'gros'));
  assert.ok(Moteur.CATALOGUE.some((p) => p.gamme === 'detail'));
});

// ---------------------------------------------------------------------------
// Déclinaisons Shopify
// ---------------------------------------------------------------------------

test('variantes agro : 5 produits Shopify et 20 déclinaisons uniques', () => {
  assert.equal(Variantes.PRODUITS.length, 5);
  let total = 0;
  const libelles = new Set();
  Variantes.PRODUITS.forEach((parent) => {
    const d = Variantes.decliner(Moteur, parent);
    assert.equal(d.option, 'Conditionnement');
    assert.ok(d.valeurs.length >= 2);
    d.valeurs.forEach((v) => {
      total += 1;
      assert.equal(libelles.has(v.libelle), false, 'doublon : ' + v.libelle);
      libelles.add(v.libelle);
      assert.match(v.sku, /^SN-/);
      assert.ok(v.poidsG > 0 && Number.isInteger(v.poidsG));
      assert.ok(v.prixHT > 0);
      assert.ok(v.prixTTC > v.prixHT);
    });
  });
  assert.equal(total, 20);
});

test('variantes agro : le poids d’expédition dépasse le poids net', () => {
  const d = Variantes.decliner(Moteur, Variantes.produitShopifyDeConditionnement('karite-brut-500g'));
  const v = d.valeurs.find((x) => x.conditionnement === 'karite-brut-500g');
  assert.ok(v.poidsG >= 500, 'l’emballage doit être compté');
});

// ---------------------------------------------------------------------------
// CSV Shopify
// ---------------------------------------------------------------------------

function lireCsv(chemin) {
  const brut = fs.readFileSync(chemin, 'utf8').replace(/^\uFEFF/, '');
  const lignes = [];
  let courante = [];
  let champ = '';
  let entreGuillemets = false;
  for (let i = 0; i < brut.length; i += 1) {
    const c = brut[i];
    if (entreGuillemets) {
      if (c === '"' && brut[i + 1] === '"') { champ += '"'; i += 1; }
      else if (c === '"') entreGuillemets = false;
      else champ += c;
    } else if (c === '"') entreGuillemets = true;
    else if (c === ',') { courante.push(champ); champ = ''; }
    else if (c === '\n') { courante.push(champ); lignes.push(courante); courante = []; champ = ''; }
    else if (c !== '\r') champ += c;
  }
  if (champ.length || courante.length) { courante.push(champ); lignes.push(courante); }
  return lignes;
}

test('CSV agro : 28 colonnes, 20 lignes de variantes, poids en grammes', () => {
  const chemin = path.join(RACINE, 'boutique-agro', 'serveur', 'exports', 'products.csv');
  const lignes = lireCsv(chemin);
  const entete = lignes.shift().map((c) => c.trim());
  assert.equal(entete.length, 28);
  assert.ok(entete.includes('Title') && entete.includes('SKU') && entete.includes('Weight value (grams)'));
  assert.ok(entete.includes('Option1 value') && entete.includes('Weight unit for display'));
  assert.equal(lignes.length, 20);
  const index = (nom) => entete.indexOf(nom);
  const pistes = new Set();
  lignes.forEach((l) => {
    assert.equal(l.length, 28, 'ligne mal découpée : ' + l[0]);
    const poids = Number(l[index('Weight value (grams)')]);
    assert.ok(Number.isInteger(poids) && poids > 0, 'poids invalide : ' + poids);
    assert.equal(l[index('Weight unit for display')], 'g');
    assert.ok(Number(l[index('Price')]) > 0);
    assert.equal(l[index('Option1 name')], 'Conditionnement');
    assert.ok(l[index('Option1 value')].length > 0);
    pistes.add(l[index('SKU')]);
  });
  assert.equal(pistes.size, 20, 'SKU uniques');
});

// ---------------------------------------------------------------------------
// API (serveur lancé sur un port libre, données temporaires)
// ---------------------------------------------------------------------------

function demarrerServeur(env) {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'savane-api-'));
  const port = 4900 + Math.floor(Math.random() * 90);
  const processus = spawn(process.execPath, [path.join(RACINE, 'boutique-agro', 'serveur', 'serveur.js')], {
    env: Object.assign({}, process.env, {
      PORT: String(port),
      HOST: '127.0.0.1',
      ADMIN_TOKEN: 'jeton-test',
      SIGNAL_DATA_DIR: dossier,
      SEED_DEMO: '1',
      SHOPIFY_SHOP: '',
      SHOPIFY_TOKEN: '',
      SHOPIFY_WEBHOOK_SECRET: ''
    }, env || {}),
    stdio: ['ignore', 'pipe', 'pipe']
  });
  return new Promise((resolve, reject) => {
    const minuteur = setTimeout(() => reject(new Error('serveur de test non démarré')), 8000);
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

const json = (r) => r.json();

test('api agro : santé, catalogue et minimums', async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  const sante = await json(await fetch(serveur.base + '/api/health'));
  assert.equal(sante.ok, true);
  assert.equal(sante.tva, 0.18);
  assert.equal(sante.devise, 'XOF');
  assert.ok(sante.horodatage);
  assert.equal(sante.entrepot, 'Boundiali — région de la Bagoué');
  assert.equal(sante.whatsapp, '+2250789212771');

  const catalogue = await json(await fetch(serveur.base + '/api/catalogue'));
  assert.equal(catalogue.produits.length, 20);
  assert.equal(catalogue.minimums.detailHT, 5000);
  assert.equal(catalogue.minimums.grosHT, 85000);
  const karite = catalogue.produits.find((p) => p.id === 'karite-brut-500g');
  assert.equal(karite.prixParUniteMesure, 4000);
  // Un pot de 500 g = 0,5 kg : 2 000 F HT, 2 350 F TTC.
  assert.equal(karite.prixUnitaireHT, 2000);
  assert.equal(karite.prixTTC, 2350);
  assert.equal(karite.unite, 'kg');
  assert.equal(karite.detailUnite, '1 × 500 g = 500 g');
  assert.ok(karite.sku && karite.poidsG >= 500);
  const miel = catalogue.produits.find((p) => p.id === 'miel-1l');
  assert.equal(miel.unite, 'litre');
  assert.equal(miel.prixTTC, Moteur.prixTTC(6500));
});

test('moteur agro : les zones partent de Boundiali et ont leur propre franco', () => {
  const zones = Moteur.ZONES;
  assert.equal(zones[0].id, 'retrait');
  assert.equal(zones[1].id, 'boundiali');
  assert.equal(zones[1].prix, 1000);
  // Le franco augmente avec la distance : plus on est loin, plus il faut commander.
  assert.ok(zones[1].franco < zones[2].franco);
  assert.ok(zones[2].franco < zones[3].franco);
  assert.ok(zones[3].franco < zones[4].franco);
  // La zone de repli (identifiant inconnu) est Boundiali, pas Abidjan.
  assert.equal(Moteur.zoneParId('inconnue').id, 'boundiali');
});

test('moteur agro : le franco est offert par zone, pas globalement', () => {
  // 4 pots de karité 500 g = 2 kg = 8 000 F HT : sous le franco de Boundiali (25 000)
  const pres = Moteur.calculerDevis({ lignes: [{ produit: 'karite-brut-500g', quantite: 4 }], livraison: 'boundiali' });
  assert.equal(pres.ok, true);
  assert.equal(pres.totaux.livraisonHT, 1000);
  assert.equal(pres.francoDePort, false);

  // 13 pots = 6,5 kg = 26 000 F HT : franco offert à Boundiali, pas encore dans le Nord
  const franco = Moteur.calculerDevis({ lignes: [{ produit: 'karite-brut-500g', quantite: 13 }], livraison: 'boundiali' });
  assert.equal(franco.totaux.livraisonHT, 0);
  assert.equal(franco.francoDePort, true);

  const nord = Moteur.calculerDevis({ lignes: [{ produit: 'karite-brut-500g', quantite: 13 }], livraison: 'nord' });
  assert.equal(nord.totaux.livraisonHT, 3000, 'pas encore franco dans le Nord (seuil 40 000)');

  // Le retrait reste gratuit, sans franco à atteindre
  const retrait = Moteur.calculerDevis({ lignes: [{ produit: 'karite-brut-500g', quantite: 4 }], livraison: 'retrait' });
  assert.equal(retrait.totaux.livraisonHT, 0);
  assert.equal(retrait.francoDePort, false);

  // Le gros ne bénéficie jamais du franco : il a son forfait par zone
  const gros = Moteur.calculerDevis({ lignes: [{ produit: 'karite-sac-25kg', quantite: 2 }], livraison: 'nord' });
  assert.equal(gros.ok, true);
  assert.equal(gros.francoDePort, false);
  assert.equal(gros.totaux.livraisonHT, 20000);
});

test('api agro : un devis renvoie numéro, totaux et texte WhatsApp', async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  const reponse = await fetch(serveur.base + '/api/devis', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lignes: [{ produit: 'karite-brut-500g', quantite: 4 }], livraison: 'abidjan' })
  });
  assert.equal(reponse.status, 201);
  const corps = await reponse.json();
  assert.equal(corps.ok, true);
  assert.match(corps.devis.numero, /^DEV-\d{4}-\d{4}$/);
  assert.equal(corps.calcul.totaux.tva, Math.round(corps.calcul.totaux.totalHT * 0.18));
  assert.match(corps.texte, /TOTAL TTC/);
  assert.ok(corps.texte.includes('FCFA'));
});

test('api agro : une commande vitrine crée un suivi protégé par clé', async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  const reponse = await fetch(serveur.base + '/api/commandes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      paiement: 'orange_money',
      livraison: 'abidjan',
      client: { nom: 'Awa Traoré', telephone: '0700000001', email: 'awa@example.ci', ville: 'Cocody' },
      lignes: [{ conditionnement: 'miel-1l', quantite: 4 }],
      consentement: true
    })
  });
  assert.equal(reponse.status, 201);
  const corps = await reponse.json();
  assert.equal(corps.commande.gamme, 'detail');
  assert.equal(corps.commande.statut, 'en_attente_paiement');
  assert.match(corps.commande.numero, /^SN-\d{4}-\d{4}$/);
  assert.match(corps.commande.suiviKey, /^[0-9a-f]{12}$/);
  assert.equal(corps.commande.acompteTTC, Math.round(corps.commande.totalTTC / 2));
  assert.equal(corps.paiementLigne, null);

  const suivi = await fetch(serveur.base + '/api/commandes/' + corps.commande.numero + '?k=' + corps.commande.suiviKey);
  assert.equal(suivi.status, 200);
  assert.equal((await suivi.json()).commande.numero, corps.commande.numero);

  const refuse = await fetch(serveur.base + '/api/commandes/' + corps.commande.numero + '?k=mauvaisecle');
  assert.equal(refuse.status, 404);
});

test('api agro : commande invalide refusée avec un message utile', async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  const sansConsentement = await fetch(serveur.base + '/api/commandes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      livraison: 'abidjan',
      client: { nom: 'X', ville: 'Cocody' },
      lignes: [{ conditionnement: 'karite-brut-500g', quantite: 1 }]
    })
  });
  assert.equal(sansConsentement.status, 422);
  const corps = await sansConsentement.json();
  assert.equal(corps.ok, false);
  assert.ok(corps.erreurs.length >= 2);

  const panierVide = await fetch(serveur.base + '/api/commandes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paiement: 'wave', livraison: 'abidjan', client: { nom: 'Awa', telephone: '0700000001', ville: 'Cocody' }, lignes: [], consentement: true })
  });
  assert.equal(panierVide.status, 422);

  const sousMinimum = await fetch(serveur.base + '/api/commandes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ paiement: 'virement', livraison: 'abidjan', client: { nom: 'Awa', telephone: '0700000001', ville: 'Cocody' }, lignes: [{ conditionnement: 'soumbara-100g', quantite: 1 }], consentement: true })
  });
  assert.equal(sousMinimum.status, 422);
  assert.ok(/minimum/i.test((await sousMinimum.json()).erreurs.join(' ')));
});

test('api agro : une demande B2B renvoie une référence de suivi', async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  const reponse = await fetch(serveur.base + '/api/demandes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      type: 'devis', canal: 'whatsapp', source: 'index',
      nom: 'Restaurant Le Baobab', telephone: '0700000002', ville: 'Plateau',
      besoin: '20 L de miel et 30 kg de karité par mois',
      consentement: true
    })
  });
  assert.equal(reponse.status, 201);
  const corps = await reponse.json();
  assert.match(corps.demande.ref, /^SN-\d{4}-\d{4}$/);
  assert.match(corps.demande.suiviKey, /^[0-9a-f]{12}$/);

  const suivi = await fetch(serveur.base + '/api/demandes/' + corps.demande.ref + '?k=' + corps.demande.suiviKey);
  assert.equal(suivi.status, 200);
  assert.equal((await suivi.json()).demande.ref, corps.demande.ref);
});

test('api agro : le back-office exige le jeton', async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  const sansJeton = await fetch(serveur.base + '/api/admin/apercu');
  assert.equal(sansJeton.status, 401);

  const apercu = await json(await fetch(serveur.base + '/api/admin/apercu', { headers: { 'X-Admin-Token': 'jeton-test' } }));
  assert.equal(apercu.ok, true);
  assert.ok(apercu.finances);
  assert.ok(Array.isArray(apercu.fournisseurs));
  assert.ok(apercu.journal.length > 0, 'le seed de démonstration doit remplir le journal');

  const vente = apercu.ventes[0];
  const maj = await json(await fetch(serveur.base + '/api/admin/ventes', {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'X-Admin-Token': 'jeton-test' },
    body: JSON.stringify({ id: vente.id, statut: 'livree', coutAchatHT: 5000, transportHT: 0 })
  }));
  assert.equal(maj.ok, true);
  assert.equal(maj.vente.statut, 'livree');
  assert.equal(maj.marges.marge, maj.vente.totalHT - 5000);
});

test('api agro : le webhook Shopify rejette une signature invalide, accepte la bonne', async (t) => {
  const secret = 'secret-de-test';
  const serveur = await demarrerServeur({ SHOPIFY_WEBHOOK_SECRET: secret });
  t.after(() => arreterServeur(serveur));

  const charge = JSON.stringify({
    id: 9001, name: '#9001', total_price: '12862.00', email: 'client@example.ci', note: '',
    customer: { first_name: 'Mariam', last_name: 'Koné', phone: '0700000003' },
    shipping_address: { city: 'Yopougon' },
    line_items: [{ title: 'Miel pur 1 L', variant_title: 'Bidon 1 L', sku: 'SN-MIEL-1L', quantity: 1, price: '7675.00' }]
  });
  const signature = crypto.createHmac('sha256', secret).update(charge, 'utf8').digest('base64');

  const mauvais = await fetch(serveur.base + '/api/webhooks/shopify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-shopify-hmac-sha256': 'faux' },
    body: charge
  });
  assert.equal(mauvais.status, 401);

  const bon = await fetch(serveur.base + '/api/webhooks/shopify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-shopify-hmac-sha256': signature },
    body: charge
  });
  assert.equal(bon.status, 200);
  const corps = await bon.json();
  assert.equal(corps.vente, 'SHP-#9001');

  const doublon = await fetch(serveur.base + '/api/webhooks/shopify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-shopify-hmac-sha256': signature },
    body: charge
  });
  assert.equal((await doublon.json()).ignoree, true);
});

test('api agro : les pages sont servies et le dossier serveur est fermé', async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  for (const page of ['', 'index.html', 'boutique.html', 'commander.html', 'suivi.html', 'admin.html', 'shopify.html', 'confidentialite.html']) {
    const reponse = await fetch(serveur.base + '/' + page);
    assert.equal(reponse.status, 200, page || 'accueil');
    assert.match(reponse.headers.get('content-type'), /text\/html/);
  }
  const csv = await fetch(serveur.base + '/serveur/exports/products.csv');
  assert.equal(csv.status, 200);
  assert.match(csv.headers.get('content-type'), /text\/csv/);
  assert.equal((await fetch(serveur.base + '/serveur/serveur.js')).status, 403);
  assert.equal((await fetch(serveur.base + '/serveur/data/state.json')).status, 403);
});

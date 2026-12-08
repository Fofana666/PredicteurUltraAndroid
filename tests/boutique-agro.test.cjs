/**
 * Tests MIENRASSOU SERVICES — moteur de prix, déclinaisons Shopify, CSV et API.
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

test('moteur agro : les sept familles sont présentes, en gros et au détail', () => {
  const familles = new Set(Moteur.CATALOGUE.map((p) => p.famille));
  ['Karité', 'Miel', 'Mil', 'Soumbara', 'Huile rouge', 'Savon noir', 'Coffrets']
    .forEach((f) => assert.ok(familles.has(f), f));
  Moteur.CATALOGUE.forEach((p) => {
    assert.ok(p.prix > 0, p.id);
    if (p.mode === 'poids' || p.mode === 'volume') assert.ok(p.cond > 0, p.id);
    else assert.ok(typeof p.unit === 'string' && p.unit.length > 0, p.id);
  });
  assert.equal(Moteur.CATALOGUE.length, 26);
  assert.ok(Moteur.CATALOGUE.some((p) => p.gamme === 'gros'));
  assert.ok(Moteur.CATALOGUE.some((p) => p.gamme === 'detail'));
});

// ---------------------------------------------------------------------------
// Déclinaisons Shopify
// ---------------------------------------------------------------------------

test('variantes agro : 7 produits Shopify et 26 déclinaisons uniques', () => {
  assert.equal(Variantes.PRODUITS.length, 7);
  let total = 0;
  const skus = new Set();
  Variantes.PRODUITS.forEach((parent) => {
    const d = Variantes.decliner(Moteur, parent);
    assert.equal(d.option, 'Conditionnement');
    assert.ok(d.valeurs.length >= 2);
    // L'unicité du libellé ne vaut que DANS un produit : « 1 L » peut désigner
    // le miel et l'huile rouge, ce sont deux fiches Shopify distinctes.
    const libelles = new Set();
    d.valeurs.forEach((v) => {
      total += 1;
      assert.equal(libelles.has(v.libelle), false, 'doublon dans ' + parent.id + ' : ' + v.libelle);
      libelles.add(v.libelle);
      assert.equal(skus.has(v.sku), false, 'SKU en double : ' + v.sku);
      skus.add(v.sku);
      assert.match(v.sku, /^MS-/);
      assert.ok(v.poidsG > 0 && Number.isInteger(v.poidsG));
      assert.ok(v.prixHT > 0);
      assert.ok(v.prixTTC > v.prixHT);
    });
  });
  assert.equal(total, 26);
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

test('CSV agro : 28 colonnes, 26 lignes de variantes, poids en grammes et stock réel', () => {
  const chemin = path.join(RACINE, 'boutique-agro', 'serveur', 'exports', 'products.csv');
  const lignes = lireCsv(chemin);
  const entete = lignes.shift().map((c) => c.trim());
  assert.equal(entete.length, 28);
  assert.ok(entete.includes('Title') && entete.includes('SKU') && entete.includes('Weight value (grams)'));
  assert.ok(entete.includes('Option1 value') && entete.includes('Weight unit for display'));
  assert.equal(lignes.length, 26);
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
  assert.equal(pistes.size, 26, 'SKU uniques');

  // L'inventaire exporté doit refléter le stock réel, pas une valeur en dur
  const parSku = {};
  lignes.forEach((l) => { parSku[l[index('SKU')]] = Number(l[index('Inventory quantity')]); });
  assert.equal(parSku['MS-HUILE_ROUGE_1L'], 1000);
  assert.equal(parSku['MS-HUILE_ROUGE_25L'], 40);
  assert.equal(parSku['MS-SAVON_NOIR_CARTON_20KG'], 50);
  assert.equal(parSku['MS-MIL_SAC_50KG'], 20);
  Object.keys(parSku).forEach((sku) => {
    assert.ok(Number.isInteger(parSku[sku]) && parSku[sku] > 0, 'inventaire invalide pour ' + sku);
  });
});

// ---------------------------------------------------------------------------
// API (serveur lancé sur un port libre, données temporaires)
// ---------------------------------------------------------------------------

function demarrerServeur(env) {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'mienrassou-api-'));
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
  assert.equal(catalogue.produits.length, 26);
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

test('moteur agro : la logistique part de Boundiali, livrée par nous en local', () => {
  const zones = Moteur.ZONES;
  assert.equal(zones[0].id, 'retrait');
  assert.equal(zones[1].id, 'boundiali');
  assert.equal(zones[1].transporteur, 'MIENRASSOU SERVICES (livraison directe)');
  assert.match(Moteur.LOGISTIQUE.livreurLocal, /MIENRASSOU SERVICES/);
  // Les partenaires réels sont nommés, pas « un transporteur »
  ['UTB', 'STC', 'Nour Transport', 'La Poste CI'].forEach((nom) => {
    assert.ok(Moteur.LOGISTIQUE.partenaires.includes(nom), nom);
  });
  // La zone de repli (identifiant inconnu) est Boundiali, pas Abidjan.
  assert.equal(Moteur.zoneParId('inconnue').id, 'boundiali');
});

test('moteur agro : le transport est facturé au poids réel, jamais offert', () => {
  // 4 pots de karité 500 g = 2 kg de marchandise, 2,48 kg avec l’emballage
  const c = Moteur.calculerDevis({ lignes: [{ produit: 'karite-brut-500g', quantite: 4 }], livraison: 'boundiali' });
  assert.equal(c.ok, true);
  assert.equal(c.transport.poidsKg, 2.5);
  // 500 F de prise en charge + 2,5 kg × 100 F = 750 F, relevé au plancher de 1 000 F
  assert.equal(c.totaux.livraisonHT, 1000, 'plancher de facturation du transport');
  assert.equal(Moteur.calculerTransport('boundiali', 2480).transportHT, 1000);
  assert.equal(c.totaux.livraisonHT, 1000, 'plancher de facturation du transport');
  assert.equal(c.francoDePort, false, 'aucun franco : le client paie le transport');

  // Le retrait reste gratuit
  const retrait = Moteur.calculerDevis({ lignes: [{ produit: 'karite-brut-500g', quantite: 4 }], livraison: 'retrait' });
  assert.equal(retrait.totaux.livraisonHT, 0);

  // Une grosse commande ne « débloque » pas la gratuité : elle paie plus de poids
  const grosse = Moteur.calculerDevis({ lignes: [{ produit: 'karite-brut-500g', quantite: 130 }], livraison: 'boundiali' });
  assert.ok(grosse.totaux.livraisonHT > c.totaux.livraisonHT);
  assert.equal(grosse.francoDePort, false);
});

test('moteur agro : le transport Abidjan suit la valeur de la marchandise', () => {
  // Barème constaté : 3 000 F pour un petit envoi, 15 000 F au-delà de 300 000 F
  assert.equal(Moteur.calculerTransport('abidjan', 5000, 20000).transportHT, 3000);
  assert.equal(Moteur.calculerTransport('abidjan', 5000, 50000).transportHT, 3000);
  assert.equal(Moteur.calculerTransport('abidjan', 5000, 50001).transportHT, 5000);
  assert.equal(Moteur.calculerTransport('abidjan', 5000, 120000).transportHT, 8000);
  assert.equal(Moteur.calculerTransport('abidjan', 5000, 250000).transportHT, 11000);
  assert.equal(Moteur.calculerTransport('abidjan', 5000, 300000).transportHT, 11000);
  // Au-delà de 300 000 F, certaines compagnies prennent jusqu'à 15 % du surplus
  assert.ok(Moteur.calculerTransport('abidjan', 5000, 400000).transportHT > 11000);
  assert.ok(Moteur.calculerTransport('abidjan', 5000, 400000).transportHT <= 30000);
  // Plafond absolu : jamais plus de 60 000 F, même sur une palette entière
  assert.equal(Moteur.calculerTransport('abidjan', 900000, 3000000).transportHT, 60000);
  // La progression est continue, sans saut brutal au franchissement du seuil
  const juste = Moteur.calculerTransport('abidjan', 5000, 300000).transportHT;
  const apres = Moteur.calculerTransport('abidjan', 5000, 320000).transportHT;
  assert.ok(apres - juste <= 10000, 'saut de ' + (apres - juste) + ' F au franchissement du seuil');
  Moteur.ZONES.filter((z) => z.mode === 'valeur').forEach((z) => {
    assert.ok(Moteur.calculerTransport(z.id, 1000, 1000).transportHT >= z.minimum, z.id);
    assert.ok(Moteur.calculerTransport(z.id, 1000, 10 ** 9).transportHT <= 70000, z.id);
  });
});

test('moteur agro : Boundiali et le Nord restent facturés au poids', () => {
  const poids = 10000; // 10 kg
  const b = Moteur.calculerTransport('boundiali', poids).transportHT;
  const n = Moteur.calculerTransport('nord', poids).transportHT;
  assert.ok(b < n, b + ' < ' + n);
  assert.equal(b, 1500);  // 500 + 10 × 100
  assert.equal(n, 2500);  // 1 500 + 10 × 100
  // Le Nord ne dépend pas de la valeur de la marchandise
  assert.equal(Moteur.calculerTransport('nord', poids, 1000).transportHT,
               Moteur.calculerTransport('nord', poids, 900000).transportHT);
});

test('moteur agro : un colis trop lourd est divisé en plusieurs colis', () => {
  const sac = Moteur.calculerTransport('nord', Moteur.poidsDe('mil-sac-50kg'));
  assert.equal(sac.colis, 2, 'un sac de 50,5 kg ne voyage pas en un seul colis');
  assert.equal(sac.transportHT, 2 * 1500 + Math.round(50.5 * 100));
});

test('stock agro : 1 000 kg par produit, convertis en conditionnements', () => {
  const stock = Moteur.STOCK_INITIAL;
  assert.equal(stock.karite, 1000);
  assert.equal(stock.miel, 1000);
  assert.equal(Moteur.unitesDisponibles('karite-brut-500g', stock), 2000);
  assert.equal(Moteur.unitesDisponibles('karite-sac-25kg', stock), 40);
  assert.equal(Moteur.unitesDisponibles('miel-25l', stock), 40);
  assert.equal(Moteur.unitesDisponibles('mil-sac-50kg', stock), 20);
  assert.equal(Moteur.unitesDisponibles('soumbara-100g', stock), 10000);
});

test('stock agro : une vente de karité réduit aussi les coffrets', () => {
  const stock = Object.assign({}, Moteur.STOCK_INITIAL, { karite: 800 });
  assert.equal(Moteur.unitesDisponibles('karite-sac-25kg', stock), 32);
  // Un coffret entreprise contient 1 kg de karité : 800 / 1 = 800
  assert.equal(Moteur.unitesDisponibles('coffret-entreprise', stock), 800);
  // Il manque du mil : 0,6 L disponible pour 0,5 L par coffret → 1 seul
  assert.equal(Moteur.unitesDisponibles('coffret-decouverte', { karite: 0.3, miel: 0.3, mil: 0.6, soumbara: 0.2 }), 1);
  // Plus de karité du tout : aucun coffret vendable
  assert.equal(Moteur.unitesDisponibles('coffret-decouverte', { karite: 0, miel: 5, mil: 5, soumbara: 5 }), 0);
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
  assert.match(corps.commande.numero, /^MS-\d{4}-\d{4}$/);
  assert.match(corps.commande.suiviKey, /^[0-9a-f]{12}$/);
  assert.equal(corps.commande.acompteTTC, Math.round(corps.commande.totalTTC / 2));
  assert.equal(corps.paiementLigne, null);
  // 4 bidons d’1 L = 7,6 kg avec l’emballage : transport au poids vers Abidjan
  assert.equal(corps.commande.poidsKg, 7.6);
  // Le client doit voir ce qu’il paie : marchandise + transport, séparément
  assert.equal(corps.commande.transportHT, Moteur.calculerTransport('abidjan', 7600).transportHT);
  assert.equal(corps.commande.sousTotalHT + corps.commande.transportHT, corps.commande.totalHT);
  assert.ok(corps.commande.transporteur, 'le transporteur est annoncé');
  assert.equal(corps.commande.colis, 1);

  const suivi = await fetch(serveur.base + '/api/commandes/' + corps.commande.numero + '?k=' + corps.commande.suiviKey);
  assert.equal(suivi.status, 200);
  const detail = await suivi.json();
  assert.equal(detail.commande.numero, corps.commande.numero);
  assert.equal(detail.commande.transportHT, corps.commande.transportHT, 'le suivi montre le transport payé');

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
  assert.match(corps.demande.ref, /^MS-\d{4}-\d{4}$/);
  assert.match(corps.demande.suiviKey, /^[0-9a-f]{12}$/);

  const suivi = await fetch(serveur.base + '/api/demandes/' + corps.demande.ref + '?k=' + corps.demande.suiviKey);
  assert.equal(suivi.status, 200);
  assert.equal((await suivi.json()).demande.ref, corps.demande.ref);
});

test('api agro : une commande au-delà du stock est refusée', async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  // Le stock initial est de 20 sacs de 50 kg de mil. On en demande 21.
  const reponse = await fetch(serveur.base + '/api/commandes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      paiement: 'virement', livraison: 'nord',
      client: { nom: 'Grossiste Sahel', telephone: '0789212795', ville: 'Korhogo' },
      lignes: [{ conditionnement: 'mil-sac-50kg', quantite: 21 }],
      consentement: true
    })
  });
  assert.equal(reponse.status, 422);
  const corps = await reponse.json();
  assert.ok(/ne reste que 20 unité/i.test(corps.erreurs.join(' ')), corps.erreurs.join(' '));

  // Le catalogue expose bien le stock réel et la disponibilité
  const catalogue = await (await fetch(serveur.base + '/api/catalogue')).json();
  const sac = catalogue.produits.find((p) => p.id === 'mil-sac-50kg');
  assert.equal(sac.unitesDisponibles, 20);
  assert.equal(sac.disponible, true);
  assert.equal(catalogue.stockBase.mil, 1000);
});

test('api agro : une vente déduit le stock et les coffrets suivent', async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => arreterServeur(serveur));

  const avant = await (await fetch(serveur.base + '/api/catalogue')).json();
  assert.equal(avant.stockBase.karite, 1000);

  // 4 sacs de 25 kg = 100 kg de karité
  const commande = await fetch(serveur.base + '/api/commandes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      paiement: 'virement', livraison: 'retrait',
      client: { nom: 'Salon Éclat', telephone: '0789212794', ville: 'Boundiali' },
      lignes: [{ conditionnement: 'karite-sac-25kg', quantite: 4 }],
      consentement: true
    })
  });
  assert.equal(commande.status, 201);

  const apres = await (await fetch(serveur.base + '/api/catalogue')).json();
  assert.equal(apres.stockBase.karite, 900, '100 kg de karité déduits');
  const sac = apres.produits.find((p) => p.id === 'karite-sac-25kg');
  assert.equal(sac.unitesDisponibles, 36);
  // Un coffret entreprise consomme 1 kg de karité : 900 / 1 = 900
  const coffret = apres.produits.find((p) => p.id === 'coffret-entreprise');
  assert.equal(coffret.unitesDisponibles, 900);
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
    line_items: [{ title: 'Miel pur 1 L', variant_title: 'Bidon 1 L', sku: 'MS-MIEL-1L', quantity: 1, price: '7675.00' }]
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

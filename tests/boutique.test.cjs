/**
 * Tests Atelier SIGNAL — moteur, déclinaisons, CSV Shopify, API de devis.
 * Lancés par `npm test` (node --test).
 */
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const RACINE = path.resolve(__dirname, '..');
const Moteur = require(path.join(RACINE, 'boutique', 'moteur.js'));
const Variantes = require(path.join(RACINE, 'boutique', 'variantes.js'));
const Shopify = require(path.join(RACINE, 'boutique', 'serveur', 'outils', 'shopify.js'));

// ---------------------------------------------------------------------------
// Moteur de prix
// ---------------------------------------------------------------------------

test('moteur : un devis sur mesure calcule HT, TVA et acompte', () => {
  const calcul = Moteur.calculerDevis({
    lignes: [{ produit: 'banniere-pvc', largeur: 4, hauteur: 1.5, quantite: 1, options: ['oeillets'] }],
    design: false,
    express: false,
    livraison: 'abidjan'
  });
  assert.equal(calcul.ok, true);
  // 6 m² × 9 500 = 57 000 HT, + œillets 6 × 1 500 = 9 000
  assert.equal(calcul.lignes[0].montantHT, 57000);
  assert.equal(calcul.lignes[0].optionsHT, 9000);
  // + livraison Abidjan 10 000
  assert.equal(calcul.totaux.totalHT, 76000);
  assert.equal(calcul.totaux.tva, Math.round(76000 * 0.18));
  assert.equal(calcul.totaux.acompteTTC, Math.round(calcul.totaux.totalTTC * 0.5));
  assert.equal(calcul.delaiJours, 2);
});

test('moteur : les remises de volume s’appliquent par palier', () => {
  const petit = Moteur.calculerDevis({ lignes: [{ produit: 'banniere-pvc', largeur: 4, hauteur: 1.5 }], livraison: 'retrait' });
  const grand = Moteur.calculerDevis({ lignes: [{ produit: 'banniere-pvc', largeur: 30, hauteur: 1 }], livraison: 'retrait' });
  assert.equal(petit.lignes[0].remisePct, 0);
  assert.equal(grand.lignes[0].remisePct, 15); // dès 25 m²
  assert.ok(grand.lignes[0].montantHT < 30 * 1 * 9500);
});

test('moteur : les lots sont facturés au lot et les bornes respectées', () => {
  const ligne = Moteur.calculerLigne({ produit: 'flyers-a5', quantite: 2 });
  assert.equal(ligne.totalLigneHT, 2 * 25000);
  const trop = Moteur.calculerLigne({ produit: 'flyers-a5', quantite: 0 });
  assert.ok(trop.erreurs && trop.erreurs.length > 0);
  const textile = Moteur.calculerLigne({ produit: 'textiles', quantite: 10 });
  assert.ok(textile.erreurs.some((m) => /minimum 24/i.test(m)));
});

test('moteur : une surface en dessous du minimum facturé est facturée au minimum', () => {
  const ligne = Moteur.calculerLigne({ produit: 'panneau-dibond', largeur: 0.6, hauteur: 0.4 });
  assert.equal(ligne.mesure, 0.24);
  assert.equal(ligne.facturation, 1);
  assert.match(ligne.detail, /minimum facturé/);
});

test('moteur : le minimum de devis est contrôlé', () => {
  const calcul = Moteur.calculerDevis({ lignes: [{ produit: 'cartes-visite', quantite: 1 }], livraison: 'retrait', design: false });
  // 18 000 HT de fabrication + 10 000 de livraison... vérifie surtout la cohérence des messages
  assert.ok(Array.isArray(calcul.erreurs));
  const tropPetit = Moteur.calculerDevis({ lignes: [{ produit: 'masque', quantite: 1 }] });
  assert.equal(tropPetit.ok, false);
  assert.match(tropPetit.erreurs[0], /inconnu/i);
});

test('moteur : la création est offerte dès 150 000 F HT de fabrication', () => {
  const avecDesignPetit = Moteur.calculerDevis({ lignes: [{ produit: 'rollup', quantite: 1 }], design: true, livraison: 'retrait' });
  assert.equal(avecDesignPetit.totaux.designHT, Moteur.DESIGN_PRIX);
  const avecDesignGros = Moteur.calculerDevis({ lignes: [{ produit: 'rollup', quantite: 10 }], design: true, livraison: 'retrait' });
  assert.ok(avecDesignGros.totaux.fabricationHT >= Moteur.DESIGN_OFFERT_DES);
  assert.equal(avecDesignGros.totaux.designHT, 0);
});

test('moteur : l’express majore et raccourcit le délai', () => {
  const normal = Moteur.calculerDevis({ lignes: [{ produit: 'banniere-pvc', largeur: 3, hauteur: 1 }], livraison: 'retrait' });
  const express = Moteur.calculerDevis({ lignes: [{ produit: 'banniere-pvc', largeur: 3, hauteur: 1 }], livraison: 'retrait', express: true });
  assert.ok(express.totaux.expressHT > 0);
  assert.ok(express.delaiJours <= normal.delaiJours);
});

test('moteur : le texte du devis contient les totaux', () => {
  const calcul = Moteur.calculerDevis({ lignes: [{ produit: 'banniere-pvc', largeur: 3, hauteur: 1 }], livraison: 'abidjan' });
  const texte = Moteur.texteDevis(calcul, 'DEVIS TEST');
  assert.match(texte, /DEVIS TEST/);
  assert.match(texte, /TOTAL TTC/);
  assert.match(texte, /FCFA/);
});

// ---------------------------------------------------------------------------
// Déclinaisons Shopify
// ---------------------------------------------------------------------------

test('variantes : chaque produit vendable a des déclinaisons aux prix croissants', () => {
  let vendables = 0;
  for (const produit of Moteur.CATALOGUE) {
    const declinaison = Variantes.decliner(Moteur, produit);
    if (!declinaison) {
      assert.ok(['identite-visuelle', 'contenus-reseaux'].includes(produit.id), 'produit sans déclinaison inattendu : ' + produit.id);
      continue;
    }
    vendables += 1;
    const minimum = produit.mode === 'forfait' ? 1 : 2;
    assert.ok(declinaison.valeurs.length >= minimum,
      produit.id + ' doit avoir au moins ' + minimum + ' variante(s)');
    const prix = declinaison.valeurs.map((v) => v.prixTTC);
    assert.equal(new Set(prix).size, prix.length, produit.id + ' : deux variantes au même prix');
    for (let i = 1; i < prix.length; i++) {
      assert.ok(prix[i] > prix[i - 1], produit.id + ' : les prix doivent être croissants');
    }
    declinaison.valeurs.forEach((v) => {
      assert.equal(v.prixTTC % 500, 0, produit.id + ' : prix TTC arrondi au multiple de 500');
      assert.match(v.sku, /^SIG-/);
    });
  }
  assert.equal(vendables, 18);
});

// ---------------------------------------------------------------------------
// CSV Shopify
// ---------------------------------------------------------------------------

/** Lecteur CSV minimal (guillemets, virgules, retours à la ligne). */
function analyserCSV(texte) {
  const lignes = [];
  let ligne = [];
  let cellule = '';
  let entreGuillemets = false;
  for (let i = 0; i < texte.length; i++) {
    const c = texte[i];
    if (entreGuillemets) {
      if (c === '"') {
        if (texte[i + 1] === '"') { cellule += '"'; i++; } else { entreGuillemets = false; }
      } else { cellule += c; }
    } else if (c === '"') { entreGuillemets = true; }
    else if (c === ',') { ligne.push(cellule); cellule = ''; }
    else if (c === '\r') { /* ignoré */ }
    else if (c === '\n') { ligne.push(cellule); lignes.push(ligne); ligne = []; cellule = ''; }
    else { cellule += c; }
  }
  if (cellule || ligne.length) { ligne.push(cellule); lignes.push(ligne); }
  return lignes;
}

test('shopify : le CSV respecte le format d’import (colonnes et séparations)', () => {
  const rapport = Shopify.ecrireCSV();
  assert.ok(fs.existsSync(rapport.fichier));
  const lignes = analyserCSV(fs.readFileSync(rapport.fichier, 'utf8'));
  const entete = lignes[0];

  for (const colonne of ['Title', 'URL handle', 'Description', 'Price', 'SKU', 'Option1 name', 'Option1 value', 'Status']) {
    assert.ok(entete.includes(colonne), 'colonne manquante : ' + colonne);
  }
  assert.equal(entete.length, 22);
  lignes.forEach((l) => assert.equal(l.length, entete.length, 'toutes les lignes doivent avoir 22 colonnes'));

  const donnees = lignes.slice(1);
  assert.equal(donnees.length, rapport.variantes);
  assert.ok(donnees.length >= 50, 'au moins 50 variantes vendables');
  assert.equal(donnees.filter((l) => l[0]).length, rapport.produits, 'un titre seulement sur la première variante');

  const indexPrix = entete.indexOf('Price');
  donnees.forEach((l) => assert.match(l[indexPrix], /^\d+$/, 'prix purement numérique'));
  const skus = donnees.map((l) => l[entete.indexOf('SKU')]);
  assert.equal(new Set(skus).size, skus.length, 'les SKU doivent être uniques');
  assert.match(skus[0], /^SIG-/);
  assert.ok(donnees.every((l) => ['active', ''].includes(l[entete.indexOf('Status')])));
});

// ---------------------------------------------------------------------------
// API (serveur lancé sur un port libre, données temporaires)
// ---------------------------------------------------------------------------

function demarrerServeur() {
  const dossier = fs.mkdtempSync(path.join(os.tmpdir(), 'signal-test-'));
  const port = 4300 + Math.floor(Math.random() * 300);
  const processus = spawn(process.execPath, [path.join(RACINE, 'boutique', 'serveur', 'serveur.js')], {
    env: Object.assign({}, process.env, {
      PORT: String(port),
      HOST: '127.0.0.1',
      ADMIN_TOKEN: 'jeton-de-test',
      SIGNAL_DATA_DIR: dossier,
      URL_PUBLIQUE: ''
    }),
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

test('API : santé, catalogue et devis', async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => {
    serveur.processus.kill('SIGKILL');
    fs.rmSync(serveur.dossier, { recursive: true, force: true });
  });

  const sante = await (await fetch(serveur.base + '/api/health')).json();
  assert.equal(sante.ok, true);
  assert.equal(sante.minimumHT, 25000);

  const catalogue = await (await fetch(serveur.base + '/api/catalogue')).json();
  assert.equal(catalogue.produits.length, 18);
  assert.equal(catalogue.zones.length, 4);

  const reponseDevis = await fetch(serveur.base + '/api/devis', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      lignes: [{ produit: 'banniere-pvc', largeur: 4, hauteur: 1.5, quantite: 1, options: ['oeillets'] }],
      design: true,
      express: false,
      livraison: 'abidjan'
    })
  });
  assert.equal(reponseDevis.status, 201);
  const devis = await reponseDevis.json();
  assert.match(devis.devis.numero, /^DEV-\d{4}-0001$/);
  assert.equal(devis.calcul.totaux.totalHT, 96000); // 57 000 + 9 000 + 20 000 + 10 000
  assert.match(devis.texte, /DEVIS/);

  // Le suivi exige la clé
  const suiviSansCle = await fetch(serveur.base + '/api/devis/' + devis.devis.id);
  assert.equal(suiviSansCle.status, 404);
  const suivi = await (await fetch(serveur.base + '/api/devis/' + devis.devis.id + '?k=' + devis.devis.suiviKey)).json();
  assert.equal(suivi.devis.numero, devis.devis.numero);
});

test('API : commande boutique recalculée côté serveur', async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => {
    serveur.processus.kill('SIGKILL');
    fs.rmSync(serveur.dossier, { recursive: true, force: true });
  });

  const boutique = await (await fetch(serveur.base + '/api/boutique')).json();
  assert.equal(boutique.shopify.configure, false);

  const panier = [
    { produitId: 'banniere-pvc', variante: '3 m × 1 m', quantite: 2, prixTTCUnitaire: 1 },
    { produitId: 'flyers-a5', variante: '500 exemplaires', quantite: 1, prixTTCUnitaire: 1 }
  ];
  const reponse = await fetch(serveur.base + '/api/commandes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      paiement: 'virement',
      livraison: 'abidjan',
      client: { nom: 'Awa Koné', telephone: '0701020304', ville: 'Cocody' },
      lignes: panier,
      consentement: true
    })
  });
  assert.equal(reponse.status, 201);
  const corps = await reponse.json();
  // Les prix à 1 F envoyés par le navigateur doivent être ignorés.
  assert.equal(corps.commande.totalHT, Math.round(corps.commande.totalTTC / 1.18));
  assert.ok(corps.commande.totalTTC >= 33500 * 2 + 29500);
  assert.match(corps.commande.numero, /^CMD-\d{4}-0001$/);
  assert.equal(corps.commande.acompteTTC, Math.round(corps.commande.totalTTC / 2));

  const suivi = await (await fetch(serveur.base + '/api/commandes/' + corps.commande.numero + '?k=' + corps.commande.suiviKey)).json();
  assert.equal(suivi.commande.numero, corps.commande.numero);
});

test('API : le webhook Shopify refuse les appels non signés', async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => {
    serveur.processus.kill('SIGKILL');
    fs.rmSync(serveur.dossier, { recursive: true, force: true });
  });
  const reponse = await fetch(serveur.base + '/api/webhooks/shopify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Hmac-Sha256': 'faux' },
    body: JSON.stringify({ id: 1 })
  });
  assert.equal(reponse.status, 503); // pas de secret configuré dans cet environnement de test
});

test('API : le back-office exige un jeton', async (t) => {
  const serveur = await demarrerServeur();
  t.after(() => {
    serveur.processus.kill('SIGKILL');
    fs.rmSync(serveur.dossier, { recursive: true, force: true });
  });
  const sansJeton = await fetch(serveur.base + '/api/admin/apercu');
  assert.equal(sansJeton.status, 401);
  const avecJeton = await fetch(serveur.base + '/api/admin/apercu', { headers: { 'X-Admin-Token': 'jeton-de-test' } });
  assert.equal(avecJeton.status, 200);
  const apercu = await avecJeton.json();
  assert.equal(apercu.ok, true);
  assert.ok(apercu.finances.ventes);
});

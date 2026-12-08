/**
 * MIENRASSOU SERVICES — serveur de démonstration
 * ----------------------------------------
 * Aucune dépendance : Node 18+.
 *
 *   node boutique-agro/serveur/serveur.js
 *   PORT=4180 ADMIN_TOKEN=… node boutique-agro/serveur/serveur.js
 *
 * Sert le site, la vitrine, le back-office et l’API :
 *   /api/health            état + minimums
 *   /api/catalogue         produits, conditionnements, zones, options
 *   /api/devis             calcul + enregistrement d’un devis (détail ou gros)
 *   /api/demandes          demande de rappel / échantillon / devis
 *   /api/boutique          catalogue vendable (variantes Shopify)
 *   /api/commandes         commande vitrine, prix recalculés côté serveur
 *   /api/webhooks/shopify  commandes Shopify (HMAC obligatoire)
 *   /api/admin/*           back-office à jeton
 */
'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const Moteur = require('../moteur.js');
const Variantes = require('../variantes.js');
const Config = require('./config.js');

const RACINE = path.resolve(__dirname, '..');
const DATA_DIR = process.env.SIGNAL_DATA_DIR ? path.resolve(process.env.SIGNAL_DATA_DIR) : path.join(__dirname, 'data');
const ETAT_FICHIER = path.join(DATA_DIR, 'state.json');
const TOKEN_FICHIER = path.join(DATA_DIR, 'admin-token.txt');
const PORT = Number(process.env.PORT || 4180);
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json', '.txt': 'text/plain; charset=utf-8', '.ico': 'image/x-icon',
  '.csv': 'text/csv; charset=utf-8'
};

// ---------------------------------------------------------------------------
// Jeton administrateur
// ---------------------------------------------------------------------------

function chargerTokenAdmin() {
  if (process.env.ADMIN_TOKEN) return process.env.ADMIN_TOKEN;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  try {
    const existant = fs.readFileSync(TOKEN_FICHIER, 'utf8').trim();
    if (existant) return existant;
  } catch (_) { /* premier démarrage */ }
  const token = 'ms_' + crypto.randomBytes(18).toString('hex');
  fs.writeFileSync(TOKEN_FICHIER, token + '\n', { mode: 0o600 });
  return token;
}

const ADMIN_TOKEN = chargerTokenAdmin();

function estAdmin(req) {
  const entete = String(req.headers['x-admin-token'] || '');
  if (!entete) return false;
  const a = Buffer.from(entete);
  const b = Buffer.from(ADMIN_TOKEN);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---------------------------------------------------------------------------
// État
// ---------------------------------------------------------------------------

function etatVide() {
  return {
    version: 1, compteurDevis: 0, devis: [], demandes: [], ventes: [], fournisseurs: [],
    stock: Object.assign({}, Moteur.STOCK_INITIAL),
    journal: []
  };
}

let Etat = etatVide();

function seedDemo() {
  Etat.fournisseurs = [
    { id: 'frn_karite', nom: 'Coopérative Karité du Nord', atelier: 'Korhogo', contact: '07 00 00 00 01', note: 'Beurre brut et raffiné, 120 femmes', delaiJours: 5 },
    { id: 'frn_miel', nom: 'Apiculteurs de la Savane', atelier: 'Katiola', contact: '07 00 00 00 02', note: 'Miel de savane, bidons 25 L', delaiJours: 4 },
    { id: 'frn_mil', nom: 'Groupement Mil & Céréales', atelier: 'Yamoussoukro', contact: '07 00 00 00 03', note: 'Mil en grains, sacs 50 kg', delaiJours: 3 },
    { id: 'frn_soumbara', nom: 'Atelier Soumbara de Bouaké', atelier: 'Bouaké', contact: '07 00 00 00 04', note: 'Soumbara séché, cartons 20 kg', delaiJours: 6 }
  ];
  const exemples = [
    { nom: 'Mariam Traoré', entreprise: 'Boutique Chez Mariam', telephone: '0700000005', ville: 'Yopougon', besoin: '2 cartons de soumbara 20 kg et 10 pots de karité 1 kg pour la revente', canal: 'whatsapp', statut: 'nouveau', ilYA: 3 },
    { nom: 'Hôtel Les Palmiers', entreprise: 'Les Palmiers', telephone: '0700000006', email: 'achats@exemple.ci', ville: 'Cocody', besoin: 'Miel 25 L pour le petit-déjeuner, livraison hebdomadaire', canal: 'site', statut: 'contacte', ilYA: 20 },
    { nom: 'Koffi Yao', entreprise: 'Salon de coiffure Éclat', telephone: '0700000007', ville: 'Adjamé', besoin: '30 kg de beurre de karité brut pour les soins capillaires', canal: 'site', statut: 'nouveau', ilYA: 9 }
  ];
  exemples.forEach((d, i) => {
    Etat.demandes.push(Object.assign({
      id: 'dem_demo_' + i,
      ref: 'MS-2026-DEMO' + (i + 1),
      suiviKey: crypto.randomBytes(4).toString('hex'),
      createdAt: new Date(Date.now() - d.ilYA * 3600 * 1000).toISOString()
    }, d));
  });

  // Deux ventes réelles pour que le tableau de pilotage ne soit pas vide.
  const ventesDemo = [
    {
      numero: 'MS-2026-0001', ilYA: 5, gamme: 'detail', paiement: 'orange_money', statut: 'livree',
      client: { nom: 'Boutique Chez Mariam', entreprise: 'Chez Mariam', telephone: '0700000005', email: '', ville: 'Yopougon' },
      lignes: [
        { conditionnement: 'soumbara-sac-20kg', nom: 'Soumbara naturel — carton 20 kg', variante: 'Carton 20 kg', sku: 'MS-SOUMBARA-20KG', gamme: 'detail', quantite: 1, prixTTCUnitaire: 99125, totalTTC: 99125 }
      ],
      livraisonNom: 'Livraison Korhogo (zone Nord)', totalHT: 84000, livraisonHT: 3000, coutAchatHT: 62000
    },
    {
      numero: 'MS-2026-0002', ilYA: 2, gamme: 'detail', paiement: 'wave', statut: 'payee',
      client: { nom: 'Hôtel Les Palmiers', entreprise: 'Les Palmiers', telephone: '0700000006', email: 'achats@exemple.com', ville: 'Cocody' },
      lignes: [
        { conditionnement: 'miel-5l', nom: 'Miel pur — bidon 5 L', variante: 'Bidon 5 L', sku: 'MS-MIEL-5L', gamme: 'detail', quantite: 2, prixTTCUnitaire: 30680, totalTTC: 61360 }
      ],
      livraisonNom: 'Livraison Boundiali ville', totalHT: 53500, livraisonHT: 1000, coutAchatHT: 30000
    }
  ];
  ventesDemo.forEach((v, i) => {
    const sousTotalHT = v.totalHT - v.livraisonHT;
    const tva = Math.round(v.totalHT * Moteur.TVA_TAUX);
    Etat.ventes.push({
      id: 'vte_demo_' + i,
      numero: v.numero,
      suiviKey: crypto.randomBytes(6).toString('hex'),
      createdAt: new Date(Date.now() - v.ilYA * 86400 * 1000).toISOString(),
      origine: 'site', statut: v.statut, gamme: v.gamme, paiement: v.paiement,
      lignes: v.lignes,
      sousTotalHT, livraisonHT: v.livraisonHT, livraisonNom: v.livraisonNom,
      totalHT: v.totalHT, tva, totalTTC: v.totalHT + tva,
      poidsTotalG: 20000 + i * 5000, delaiJours: 2,
      coutAchatHT: v.coutAchatHT, transportHT: 1500,
      client: v.client, notes: '', shopify: null
    });
    Etat.journal.push({ le: Etat.ventes[i].createdAt, action: 'vente.creee', cible: v.numero, totalTTC: v.totalHT + tva, gamme: v.gamme });
  });
  Etat.devis.push({
    id: 'dev_demo_1',
    numero: 'DEV-' + new Date().getFullYear() + '-0001',
    suiviKey: crypto.randomBytes(6).toString('hex'),
    createdAt: new Date(Date.now() - 26 * 3600 * 1000).toISOString(),
    statut: 'brouillon',
    entree: { lignes: [{ produit: 'karite-sac-25kg', quantite: 2 }], livraison: 'abidjan' },
    resume: {
      gamme: 'gros',
      lignes: [{ produit: 'karite-sac-25kg', designation: 'Beurre de karité brut — sac 25 kg', detail: '2 × 25 kg = 50 kg', montantHT: 122500, remisePct: 0 }],
      totalHT: 134500, tva: 24210, totalTTC: 158710, acompteTTC: 79355,
      delaiJours: 1, livraison: 'Livraison Nord ivoirien', francoDePort: false
    }
  });
  Etat.journal.push({ le: Etat.devis[0].createdAt, action: 'devis.cree', cible: Etat.devis[0].numero, totalTTC: 158710, gamme: 'gros' });
}

function chargerEtat() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  try {
    Etat = Object.assign(etatVide(), JSON.parse(fs.readFileSync(ETAT_FICHIER, 'utf8')));
    ['devis', 'demandes', 'ventes', 'fournisseurs', 'journal'].forEach((cle) => {
      if (!Array.isArray(Etat[cle])) Etat[cle] = [];
    });
    if (!Etat.stock || typeof Etat.stock !== 'object') Etat.stock = {};
    Object.keys(Moteur.STOCK_INITIAL).forEach((cle) => {
      if (Etat.stock[cle] == null) Etat.stock[cle] = Moteur.STOCK_INITIAL[cle];
    });
  } catch (_) {
    Etat = etatVide();
    if (process.env.SEED_DEMO === '1') seedDemo();
  }
}

let minuterie = null;
function sauvegarderEtat() {
  if (minuterie) return;
  minuterie = setTimeout(() => {
    minuterie = null;
    const tmp = ETAT_FICHIER + '.tmp';
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(tmp, JSON.stringify(Etat, null, 2));
      fs.renameSync(tmp, ETAT_FICHIER);
    } catch (e) { console.error('[état]', e.message); }
  }, 120);
}

// ---------------------------------------------------------------------------
// HTTP
// ---------------------------------------------------------------------------

function envoyerJSON(res, statut, donnees, extra) {
  const corps = JSON.stringify(donnees);
  res.writeHead(statut, Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(corps),
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Token',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS'
  }, extra || {}));
  res.end(corps);
}

function erreur(res, statut, message, details) {
  envoyerJSON(res, statut, { ok: false, erreur: message, details: details || undefined });
}

function lireCorps(req, limite) {
  return new Promise((resolve, reject) => {
    let taille = 0;
    const morceaux = [];
    req.on('data', (bloc) => {
      taille += bloc.length;
      if (taille > (limite || 200000)) { reject(new Error('Corps de requête trop volumineux.')); req.destroy(); return; }
      morceaux.push(bloc);
    });
    req.on('end', () => {
      if (!morceaux.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(morceaux).toString('utf8'))); }
      catch (_) { reject(new Error('JSON invalide.')); }
    });
    req.on('error', reject);
  });
}

function nettoyer(valeur, max) {
  return String(valeur == null ? '' : valeur).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, max || 500);
}

function identifiant(prefixe) {
  return prefixe + '_' + Date.now().toString(36) + crypto.randomBytes(3).toString('hex');
}

const tentatives = new Map();
function limiteTentatives(req) {
  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || req.socket.remoteAddress || 'inconnu';
  const maintenant = Date.now();
  const liste = (tentatives.get(ip) || []).filter((t) => maintenant - t < 3600 * 1000);
  if (liste.length >= 40) return false;
  liste.push(maintenant);
  tentatives.set(ip, liste);
  return true;
}

// ---------------------------------------------------------------------------
// Métier
// ---------------------------------------------------------------------------

function calculDevis(donnees) {
  return Moteur.calculerDevis({
    lignes: donnees.lignes,
    livraison: donnees.livraison
  });
}

function resumeDevis(calcul) {
  if (!calcul || !calcul.ok) return null;
  return {
    gamme: calcul.gamme,
    lignes: calcul.lignes.map((l) => ({
      produit: l.produit, designation: l.designation, detail: l.detail,
      montantHT: l.totalLigneHT, remisePct: l.remisePct
    })),
    totalHT: calcul.totaux.totalHT,
    tva: calcul.totaux.tva,
    totalTTC: calcul.totaux.totalTTC,
    acompteTTC: calcul.totaux.acompteTTC,
    delaiJours: calcul.delaiJours,
    livraison: calcul.livraisonNom,
    francoDePort: calcul.francoDePort
  };
}

function margesVente(vente) {
  const ca = Number(vente.totalHT) || 0;
  const cout = Number(vente.coutAchatHT) || 0;
  const transport = Number(vente.transportHT) || 0;
  const marge = ca - cout - transport;
  return { marge, taux: ca ? Math.round((marge / ca) * 1000) / 10 : 0 };
}

/** État du stock par produit, avec seuil d’alerte et délai de réassort. */
function alertesStock() {
  const noms = {
    karite: 'Beurre de karité',
    miel: 'Miel de savane',
    mil: 'Mil & farine',
    soumbara: 'Soumbara',
    'huile rouge': 'Huile rouge',
    'savon noir': 'Savon noir'
  };
  const unites = { miel: 'L' };
  return Object.keys(noms).map((cle) => {
    const quantite = Number(Etat.stock[cle]) || 0;
    const seuil = Moteur.SEUIL_ALERTE_KG;
    let niveau = 'ok';
    if (quantite <= 0) niveau = 'epuise';
    else if (quantite < seuil) niveau = 'bas';
    else if (quantite < seuil * 1.5) niveau = 'vigilance';
    return {
      cle, nom: noms[cle], quantite,
      unite: unites[cle] || 'kg',
      seuil, niveau,
      reapproJours: niveau === 'ok' ? 0 : 2
    };
  });
}

function finances() {
  const ventes = Etat.ventes.filter((v) => v.statut !== 'annulee');
  const livrees = ventes.filter((v) => v.statut === 'livree');
  const somme = (liste, champ) => liste.reduce((s, v) => s + (Number(v[champ]) || 0), 0);
  const ca = somme(livrees, 'totalHT');
  const couts = livrees.reduce((s, v) => s + (Number(v.coutAchatHT) || 0) + (Number(v.transportHT) || 0), 0);
  return {
    caRealiseHT: ca,
    margeRealiseeHT: ca - couts,
    tauxMarge: ca ? Math.round(((ca - couts) / ca) * 1000) / 10 : 0,
    caEnCoursHT: somme(ventes.filter((v) => v.statut !== 'livree'), 'totalHT'),
    commandesLivrees: livrees.length,
    commandesEnCours: ventes.filter((v) => v.statut !== 'livree').length,
    panierMoyenHT: livrees.length ? Math.round(ca / livrees.length) : 0,
    ventesEnLigne: Etat.ventes.filter((v) => v.origine !== 'admin').length,
    grosEnCours: ventes.filter((v) => v.gamme === 'gros' && v.statut !== 'livree').length,
    devisEnAttente: Etat.devis.filter((d) => d.statut === 'brouillon').length,
    demandesNouvelles: Etat.demandes.filter((d) => d.statut === 'nouveau').length,
    demandesGros: Etat.demandes.filter((d) => /gros|carton|sac|bidon|kg/i.test(d.besoin || '')).length,
    stockAlerte: alertesStock().filter((a) => a.niveau !== 'ok'),
    stockBas: alertesStock().filter((a) => a.niveau === 'bas').length
  };
}

// ---------------------------------------------------------------------------
// Shopify
// ---------------------------------------------------------------------------

function signatureShopifyValide(brut, enteteHmac, secret) {
  if (!secret || !enteteHmac) return false;
  const calcule = crypto.createHmac('sha256', secret).update(brut, 'utf8').digest('base64');
  const a = Buffer.from(calcule);
  const b = Buffer.from(String(enteteHmac));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function shopifyGraphql(requete, variables) {
  const { boutique, jeton, version } = Config.shopify;
  const reponse = await fetch('https://' + boutique + '/admin/api/' + version + '/graphql.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': jeton },
    body: JSON.stringify({ query: requete, variables: variables || {} })
  });
  const corps = await reponse.json().catch(() => ({}));
  if (!reponse.ok) throw new Error('Shopify HTTP ' + reponse.status);
  if (corps.errors) {
    const m = Array.isArray(corps.errors) ? corps.errors.map((e) => e.message).join(' ; ') : String(corps.errors);
    throw new Error('Shopify : ' + m);
  }
  return corps.data;
}

async function creerBrouillonShopify(vente) {
  const skus = vente.lignes.map((l) => l.sku).filter(Boolean);
  const carte = {};
  for (let i = 0; i < skus.length; i += 50) {
    const lot = skus.slice(i, i + 50);
    const recherche = lot.map((s) => 'sku:' + s).join(' OR ');
    const d = await shopifyGraphql(
      'query V($q: String!) { productVariants(first: 50, query: $q) { edges { node { id sku } } } }',
      { q: recherche }
    );
    (d.productVariants ? d.productVariants.edges : []).forEach((e) => { if (e.node.sku) carte[e.node.sku] = e.node.id; });
  }
  const manquants = vente.lignes.filter((l) => !carte[l.sku]).map((l) => l.sku);
  if (manquants.length) {
    return { ok: false, message: 'Variantes absentes de Shopify : ' + manquants.join(', ') + '. Lancez la synchronisation du catalogue.' };
  }
  const donnees = await shopifyGraphql(
    'mutation B($input: DraftOrderInput!) { draftOrderCreate(input: $input) { draftOrder { id invoiceUrl name } userErrors { field message } } }',
    {
      input: {
        lineItems: vente.lignes.map((l) => ({ variantId: carte[l.sku], quantity: l.quantite })),
        email: vente.client.email || null,
        note: 'Commande MIENRASSOU SERVICES ' + vente.numero + (vente.notes ? ' — ' + vente.notes : ''),
        tags: ['mienrassou-services', 'site-web']
      }
    }
  );
  const r = donnees.draftOrderCreate;
  if (!r || (r.userErrors && r.userErrors.length)) {
    return { ok: false, message: 'Shopify a refusé le brouillon : ' + (r.userErrors || []).map((e) => e.message).join(' ; ') };
  }
  return { ok: true, id: r.draftOrder.id, nom: r.draftOrder.name, invoiceUrl: r.draftOrder.invoiceUrl };
}

/** Commande passée sur la vitrine : les prix sont toujours recalculés ici. */
async function creerCommandeBoutique(corps) {
  const erreurs = [];
  const lignesEntree = Array.isArray(corps.lignes) ? corps.lignes : [];
  if (!lignesEntree.length) return { ok: false, erreurs: ['Votre panier est vide.'] };
  if (lignesEntree.length > 40) return { ok: false, erreurs: ['Maximum 40 lignes par commande.'] };

  const client = corps.client || {};
  const nom = nettoyer(client.nom, 80);
  const telephone = nettoyer(client.telephone, 30);
  const email = nettoyer(client.email, 120);
  const ville = nettoyer(client.ville, 60);
  if (nom.length < 2) erreurs.push('Indiquez votre nom.');
  if (telephone.length < 8 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) erreurs.push('Indiquez un téléphone ou un e-mail.');
  if (ville.length < 2) erreurs.push('Indiquez votre quartier ou votre ville.');
  if (corps.consentement !== true) erreurs.push('L’accord de traitement des données est requis.');
  if (erreurs.length) return { ok: false, erreurs };

  const lignes = [];
  for (const entree of lignesEntree) {
    const quantite = Math.max(1, Math.min(2000, Math.floor(Number(entree.quantite) || 1)));
    const variante = Variantes.variante(Moteur, entree.conditionnement);
    if (!variante) { erreurs.push('Conditionnement inconnu : ' + String(entree.conditionnement)); continue; }
    const produit = Moteur.produitParId(entree.conditionnement);
    if (!produit) { erreurs.push('Produit inconnu : ' + String(entree.conditionnement)); continue; }
    lignes.push({
      conditionnement: produit.id,
      nom: produit.nom,
      variante: variante.libelle,
      sku: variante.sku,
      gamme: variante.gamme,
      quantite,
      poidsG: variante.poidsG,
      prixHTUnitaire: Math.round(variante.prixHT),
      prixTTCUnitaire: variante.prixTTC,
      totalTTC: variante.prixTTC * quantite,
      totalHT: Math.round(variante.prixHT * quantite),
      delaiJours: produit.delaiJours
    });
  }
  if (erreurs.length) return { ok: false, erreurs };

  // Disponibilité réelle : le stock est tenu en kg / litres à l’entrepôt.
  for (const ligne of lignes) {
    const dispo = Moteur.unitesDisponibles(ligne.conditionnement, Etat.stock);
    if (dispo !== Infinity && ligne.quantite > dispo) {
      erreurs.push(ligne.nom + ' : il ne reste que ' + dispo + ' unité(s) en stock' +
        (dispo === 0 ? ' — réapprovisionnement en cours.' : '. Réduisez la quantité ou contactez-nous.'));
    }
  }
  if (erreurs.length) return { ok: false, erreurs };

  const gamme = lignes.some((l) => l.gamme === 'gros') ? 'gros' : 'detail';
  const zone = Moteur.zoneParId(corps.livraison);
  const sousTotalHT = lignes.reduce((s, l) => s + l.totalHT, 0);
  // Transport : au poids à Boundiali/Nord, selon la valeur marchande ailleurs.
  const poidsExpedition = lignes.reduce((s, l) => s + Moteur.poidsDe(l.conditionnement) * l.quantite, 0);
  const transport = Moteur.calculerTransport(zone.id, poidsExpedition, sousTotalHT);
  const livraisonHT = transport.transportHT;

  const minimum = gamme === 'gros' ? Moteur.MINIMUM_GROS_HT : Moteur.MINIMUM_DETAIL_HT;
  if (sousTotalHT < minimum) {
    return {
      ok: false,
      erreurs: ['Minimum de commande ' + (gamme === 'gros' ? 'en gros' : 'au détail') + ' : ' +
        Moteur.formaterFCFA(minimum) + ' HT hors livraison (actuel : ' + Moteur.formaterFCFA(sousTotalHT) + ').']
    };
  }

  const totalHT = sousTotalHT + livraisonHT;
  const tva = Math.round(totalHT * Moteur.TVA_TAUX);
  const totalTTC = totalHT + tva;
  const poidsTotal = lignes.reduce((s, l) => s + l.poidsG * l.quantite, 0);
  const paiements = ['shopify', 'virement', 'orange_money', 'wave', 'comptant'];
  const paiement = paiements.indexOf(corps.paiement) >= 0 ? corps.paiement : 'virement';

  const vente = {
    id: identifiant('vte'),
    numero: 'MS-' + new Date().getFullYear() + '-' + String(Etat.ventes.length + 1).padStart(4, '0'),
    suiviKey: crypto.randomBytes(6).toString('hex'),
    createdAt: new Date().toISOString(),
    origine: 'site',
    statut: 'en_attente_paiement',
    gamme,
    paiement,
    lignes,
    sousTotalHT,
    livraisonHT,
    livraisonNom: zone.nom,
    transporteur: transport.transporteur,
    colis: transport.colis,
    francoDePort: false,
    totalHT,
    tva,
    totalTTC,
    poidsTotalG: poidsExpedition,
    delaiJours: Math.max.apply(null, lignes.map((l) => l.delaiJours).concat([2])) + zone.delaiSup,
    coutAchatHT: 0,
    transportHT: livraisonHT,
    client: {
      nom,
      entreprise: nettoyer(client.entreprise, 80),
      telephone,
      email,
      ville
    },
    notes: nettoyer(corps.notes, 800),
    shopify: null
  };

  let paiementLigne = null;
  if (paiement === 'shopify') {
    if (!Config.shopify.estConfigure()) {
      return {
        ok: false,
        erreurs: ['Le paiement en ligne n’est pas encore branché. Choisissez virement, Orange Money, Wave ou comptant — ou configurez SHOPIFY_SHOP et SHOPIFY_TOKEN côté serveur.']
      };
    }
    try {
      const brouillon = await creerBrouillonShopify(vente);
      if (!brouillon.ok) return { ok: false, erreurs: [brouillon.message] };
      vente.shopify = { draftOrderId: brouillon.id, nom: brouillon.nom, invoiceUrl: brouillon.invoiceUrl };
      paiementLigne = { moyen: 'shopify', url: brouillon.invoiceUrl, libelle: 'Payer la facture ' + brouillon.nom };
    } catch (e) {
      return { ok: false, erreurs: ['Shopify injoignable : ' + e.message + '. Choisissez un autre moyen de paiement.'] };
    }
  }

  Etat.ventes.push(vente);
  // Déstockage en unité de base (kg / litres), coffrets compris.
  lignes.forEach((l) => {
    if (Moteur.CONTENU_COFFRET[l.conditionnement]) {
      const contenu = Moteur.CONTENU_COFFRET[l.conditionnement];
      Object.keys(contenu).forEach((base) => {
        Etat.stock[base] = Math.max(0, Math.round((Etat.stock[base] - contenu[base] * l.quantite) * 1000) / 1000);
      });
      return;
    }
    const base = Moteur.produitBaseDe(l.conditionnement);
    if (!base || Etat.stock[base] == null) return;
    Etat.stock[base] = Math.max(0, Math.round((Etat.stock[base] - Moteur.quantiteBaseDe(l.conditionnement) * l.quantite) * 1000) / 1000);
  });
  Etat.journal.push({ le: vente.createdAt, action: 'vente.creee', cible: vente.numero, totalTTC, gamme });
  sauvegarderEtat();

  return {
    ok: true,
    marque: Config.MARQUE,
    commande: {
      id: vente.id, numero: vente.numero, suiviKey: vente.suiviKey, statut: vente.statut,
      gamme: vente.gamme, paiement: vente.paiement,
      totalHT: vente.totalHT, tva: vente.tva, totalTTC: vente.totalTTC,
      sousTotalHT: vente.sousTotalHT, transportHT: vente.livraisonHT, colis: vente.colis,
      transporteur: vente.transporteur,
      acompteTTC: Math.round(vente.totalTTC / 2), delaiJours: vente.delaiJours,
      livraisonNom: vente.livraisonNom, poidsKg: Math.round(vente.poidsTotalG / 100) / 10
    },
    paiementLigne
  };
}

async function traiterWebhookShopify(req, res) {
  const secret = Config.shopify.webhookSecret;
  if (!secret) return erreur(res, 503, 'Webhook non configuré : renseignez SHOPIFY_WEBHOOK_SECRET.');
  let brut = '';
  try {
    brut = await new Promise((resolve, reject) => {
      const morceaux = [];
      let taille = 0;
      req.on('data', (b) => {
        taille += b.length;
        if (taille > 2000000) { reject(new Error('Charge trop volumineuse.')); req.destroy(); return; }
        morceaux.push(b);
      });
      req.on('end', () => resolve(Buffer.concat(morceaux).toString('utf8')));
      req.on('error', reject);
    });
  } catch (e) { return erreur(res, 400, e.message); }

  if (!signatureShopifyValide(brut, req.headers['x-shopify-hmac-sha256'], secret)) {
    return erreur(res, 401, 'Signature Shopify invalide.');
  }

  let commande;
  try { commande = JSON.parse(brut); } catch (_) { return erreur(res, 400, 'JSON invalide.'); }

  const deja = Etat.ventes.find((v) => v.origine === 'shopify' && v.shopify && String(v.shopify.orderId) === String(commande.id));
  if (deja) return envoyerJSON(res, 200, { ok: true, ignoree: true });

  const lignes = (commande.line_items || []).map((item) => ({
    nom: item.title,
    variante: item.variant_title || '',
    sku: item.sku || '',
    quantite: Number(item.quantity) || 1,
    prixTTCUnitaire: Math.round(Number(item.price) || 0),
    totalTTC: Math.round((Number(item.price) || 0) * (Number(item.quantity) || 1))
  }));
  const totalTTC = Math.round(Number(commande.total_price) || lignes.reduce((s, l) => s + l.totalTTC, 0));
  const vente = {
    id: identifiant('vte'),
    numero: 'SHP-' + (commande.name || commande.id),
    suiviKey: crypto.randomBytes(6).toString('hex'),
    createdAt: new Date().toISOString(),
    origine: 'shopify', statut: 'payee', gamme: 'detail', paiement: 'shopify',
    lignes,
    sousTotalHT: Math.round(totalTTC / (1 + Moteur.TVA_TAUX)),
    livraisonHT: 0,
    livraisonNom: 'Shopify — ' + ((commande.shipping_address && commande.shipping_address.city) || 'à confirmer'),
    totalHT: Math.round(totalTTC / (1 + Moteur.TVA_TAUX)),
    tva: totalTTC - Math.round(totalTTC / (1 + Moteur.TVA_TAUX)),
    totalTTC,
    poidsTotalG: 0,
    delaiJours: 2,
    coutAchatHT: 0, transportHT: 0,
    client: {
      nom: [commande.customer && commande.customer.first_name, commande.customer && commande.customer.last_name].filter(Boolean).join(' ') || 'Client Shopify',
      entreprise: (commande.customer && commande.customer.default_address && commande.customer.default_address.company) || '',
      telephone: commande.phone || (commande.customer && commande.customer.phone) || '',
      email: commande.email || '',
      ville: (commande.shipping_address && commande.shipping_address.city) || ''
    },
    notes: commande.note || '',
    shopify: { orderId: commande.id, nom: commande.name }
  };
  Etat.ventes.push(vente);
  Etat.journal.push({ le: vente.createdAt, action: 'vente.shopify', cible: vente.numero, totalTTC });
  sauvegarderEtat();
  return envoyerJSON(res, 200, { ok: true, vente: vente.numero });
}

// ---------------------------------------------------------------------------
// Routes
// ---------------------------------------------------------------------------

function produitPublic(p) {
  const ligne = Moteur.calculerLigne({ produit: p.id, quantite: 1 });
  const valide = !ligne.erreurs;
  // Prix d’UNE unité vendue (un pot de 500 g, un bidon d’1 L, un sac…).
  const prixUniteHT = valide ? ligne.totalLigneHT : p.prix;
  return {
    id: p.id, nom: p.nom, produit: p.produit, famille: p.famille, gamme: p.gamme,
    resume: p.resume, image: p.image, mode: p.mode, cond: p.cond || null,
    prixHT: p.prix, prixUnitaireHT: prixUniteHT,
    prixTTC: valide ? Moteur.prixTTC(prixUniteHT) : null,
    prixParUniteMesure: p.prix,
    mesureUnite: valide ? ligne.mesure : null,
    detailUnite: valide ? ligne.detail : null,
    poidsG: Variantes.EMBALLAGE[p.id] || null,
    sku: Variantes.sku(p.id),
    partKg: p.mode === 'poids' || p.mode === 'volume',
    unite: p.mode === 'poids' ? 'kg' : (p.mode === 'volume' ? 'litre' : (p.unit || 'unité')),
    paliers: p.paliers, delaiJours: p.delaiJours, options: Moteur.optionsPourGamme(p),
    exemple: p.exemple, populaire: !!p.populaire,
    stock: p.stock !== false,
    unitesDisponibles: Moteur.unitesDisponibles(p.id, Etat.stock),
    disponible: Moteur.unitesDisponibles(p.id, Etat.stock) > 0
  };
}

async function api(req, res, url) {
  const methode = req.method;
  const chemin = url.pathname;
  if (methode === 'OPTIONS') return envoyerJSON(res, 204, {});

  if (chemin === '/api/health' && methode === 'GET') {
    return envoyerJSON(res, 200, {
      ok: true, service: 'mienrassou-services', version: '1.0.0',
      horodatage: new Date().toISOString(), marque: Config.MARQUE.nom,
      devise: 'XOF', tva: Moteur.TVA_TAUX,
      minimumDetailHT: Moteur.MINIMUM_DETAIL_HT,
      minimumGrosHT: Moteur.MINIMUM_GROS_HT,
      entrepot: Config.MARQUE.entrepot,
      whatsapp: '+' + Config.MARQUE.whatsapp,
      logistique: Moteur.LOGISTIQUE,
      zones: Moteur.ZONES.map((z) => ({
        id: z.id, nom: z.nom, base: z.base, parKg: z.parKg, minimum: z.minimum,
        paquetKg: Math.round(z.paquet / 100) / 10, delaiSup: z.delaiSup, transporteur: z.transporteur
      }))
    });
  }

  if (chemin === '/api/catalogue' && methode === 'GET') {
    return envoyerJSON(res, 200, {
      ok: true, marque: Config.MARQUE, devise: 'XOF', tva: Moteur.TVA_TAUX,
      minimums: { detailHT: Moteur.MINIMUM_DETAIL_HT, grosHT: Moteur.MINIMUM_GROS_HT },
      zones: Moteur.ZONES,
      options: Moteur.OPTIONS,
      produits: Moteur.CATALOGUE.map(produitPublic),
      stockBase: Etat.stock,
      stockAlertes: alertesStock(),
      familles: ['Karité', 'Miel', 'Mil', 'Soumbara', 'Coffrets']
    });
  }

  if (chemin === '/api/devis' && methode === 'POST') {
    if (!limiteTentatives(req)) return erreur(res, 429, 'Trop de demandes. Réessayez dans une heure.');
    let corps;
    try { corps = await lireCorps(req, 100000); } catch (e) { return erreur(res, 400, e.message); }
    const calcul = calculDevis(corps);
    if (!calcul.ok) return envoyerJSON(res, 422, { ok: false, erreurs: calcul.erreurs });
    const numero = ++Etat.compteurDevis;
    const devis = {
      id: identifiant('dev'),
      numero: 'DEV-' + new Date().getFullYear() + '-' + String(numero).padStart(4, '0'),
      suiviKey: crypto.randomBytes(6).toString('hex'),
      createdAt: new Date().toISOString(),
      statut: 'brouillon',
      entree: { lignes: corps.lignes, livraison: corps.livraison },
      resume: resumeDevis(calcul)
    };
    Etat.devis.push(devis);
    sauvegarderEtat();
    return envoyerJSON(res, 201, {
      ok: true,
      devis: { id: devis.id, numero: devis.numero, suiviKey: devis.suiviKey, createdAt: devis.createdAt, statut: devis.statut, resume: devis.resume },
      calcul,
      texte: Moteur.texteDevis(calcul, 'DEVIS ' + devis.numero + ' — ' + Config.MARQUE.nom)
    });
  }

  const mValiderDevis = chemin.match(/^\/api\/devis\/([\w-]+)\/valider$/);
  if (mValiderDevis && methode === 'POST') {
    const devis = Etat.devis.find((d) => d.id === mValiderDevis[1]);
    if (!devis) return erreur(res, 404, 'Devis introuvable.');
    devis.statut = 'valide';
    devis.valideLe = new Date().toISOString();
    sauvegarderEtat();
    return envoyerJSON(res, 200, { ok: true, devis: { id: devis.id, numero: devis.numero, statut: devis.statut } });
  }

  const mSuiviDevis = chemin.match(/^\/api\/devis\/([\w-]+)$/);
  if (mSuiviDevis && methode === 'GET') {
    const k = url.searchParams.get('k') || '';
    const devis = Etat.devis.find((d) => d.id === mSuiviDevis[1] && k && d.suiviKey === k);
    if (!devis) return erreur(res, 404, 'Devis introuvable ou lien incomplet.');
    return envoyerJSON(res, 200, { ok: true, devis: { numero: devis.numero, createdAt: devis.createdAt, statut: devis.statut, resume: devis.resume } });
  }

  if (chemin === '/api/demandes' && methode === 'POST') {
    if (!limiteTentatives(req)) return erreur(res, 429, 'Trop de demandes. Réessayez dans une heure.');
    let corps;
    try { corps = await lireCorps(req, 100000); } catch (e) { return erreur(res, 400, e.message); }
    const types = ['devis', 'rappel', 'echantillon'];
    const nom = nettoyer(corps.nom, 80);
    const telephone = nettoyer(corps.telephone, 30);
    const email = nettoyer(corps.email, 120);
    const problemes = [];
    if (nom.length < 2) problemes.push('Indiquez votre nom ou le nom de votre commerce.');
    if (telephone.length < 8 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) problemes.push('Indiquez un téléphone valide ou un e-mail.');
    if (corps.consentement !== true) problemes.push('Vous devez accepter d’être recontacté.');
    if (problemes.length) return envoyerJSON(res, 422, { ok: false, erreurs: problemes });

    const demande = {
      id: identifiant('dem'),
      ref: 'MS-' + new Date().getFullYear() + '-' + String(Etat.demandes.length + 1).padStart(4, '0'),
      suiviKey: crypto.randomBytes(6).toString('hex'),
      createdAt: new Date().toISOString(),
      type: types.indexOf(corps.type) >= 0 ? corps.type : 'devis',
      statut: 'nouveau',
      nom, telephone, email,
      entreprise: nettoyer(corps.entreprise, 80),
      ville: nettoyer(corps.ville, 60),
      canal: nettoyer(corps.canal || 'site', 20),
      source: nettoyer(corps.source || 'site', 40),
      besoin: nettoyer(corps.besoin, 1200),
      produit: nettoyer(corps.produit, 80),
      volume: nettoyer(corps.volume, 60),
      consentement: true,
      devisId: null,
      montantDevisHT: null
    };
    if (corps.devisId) {
      const devis = Etat.devis.find((d) => d.id === corps.devisId);
      if (devis) {
        demande.devisId = devis.id;
        demande.montantDevisHT = devis.resume ? devis.resume.totalHT : null;
        devis.statut = 'rattache';
        devis.demandeId = demande.id;
      }
    }
    Etat.demandes.push(demande);
    sauvegarderEtat();
    return envoyerJSON(res, 201, {
      ok: true,
      demande: { ref: demande.ref, id: demande.id, suiviKey: demande.suiviKey, statut: demande.statut },
      rappelSous: '24 h ouvrées'
    });
  }

  const mSuiviDemande = chemin.match(/^\/api\/demandes\/([\w-]+)$/);
  if (mSuiviDemande && methode === 'GET') {
    const k = url.searchParams.get('k') || '';
    const demande = Etat.demandes.find((d) => (d.ref === mSuiviDemande[1] || d.id === mSuiviDemande[1]) && k && d.suiviKey === k);
    if (!demande) return erreur(res, 404, 'Demande introuvable ou lien incomplet.');
    return envoyerJSON(res, 200, {
      ok: true,
      demande: { ref: demande.ref, type: demande.type, statut: demande.statut, createdAt: demande.createdAt, besoin: demande.besoin, montantDevisHT: demande.montantDevisHT }
    });
  }

  // --- Vitrine --------------------------------------------------------------
  if (chemin === '/api/boutique' && methode === 'GET') {
    const configure = Config.shopify.estConfigure();
    return envoyerJSON(res, 200, {
      ok: true, devise: 'XOF', tva: Moteur.TVA_TAUX,
      marque: Config.MARQUE,
      minimums: { detailHT: Moteur.MINIMUM_DETAIL_HT, grosHT: Moteur.MINIMUM_GROS_HT },
      logistique: Moteur.LOGISTIQUE,
      zones: Moteur.ZONES.map((z) => ({
        id: z.id, nom: z.nom, base: z.base, parKg: z.parKg, minimum: z.minimum,
        paquetKg: Math.round(z.paquet / 100) / 10, delaiSup: z.delaiSup, transporteur: z.transporteur
      })),
      produits: Variantes.PRODUITS.map((parent) => {
        const d = Variantes.decliner(Moteur, parent);
        return {
          id: parent.id, titre: parent.titre, famille: parent.famille,
          handle: parent.handle, image: parent.image,
          option: d.option,
          variantes: d.valeurs.map((v) => Object.assign({}, v, {
            unitesDisponibles: Moteur.unitesDisponibles(v.conditionnement, Etat.stock),
            disponible: Moteur.unitesDisponibles(v.conditionnement, Etat.stock) > 0
          }))
        };
      }),
      shopify: {
        configure,
        boutique: configure ? Config.shopify.boutique : null,
        synchronisationWebhook: '/api/webhooks/shopify'
      },
      paiement: {
        enLigneDisponible: configure,
        moyens: ['shopify', 'virement', 'orange_money', 'wave', 'comptant']
      }
    });
  }

  if (chemin === '/api/commandes' && methode === 'POST') {
    if (!limiteTentatives(req)) return erreur(res, 429, 'Trop de demandes. Réessayez dans une heure.');
    let corps;
    try { corps = await lireCorps(req, 200000); } catch (e) { return erreur(res, 400, e.message); }
    const resultat = await creerCommandeBoutique(corps);
    if (!resultat.ok) return envoyerJSON(res, 422, { ok: false, erreurs: resultat.erreurs });
    return envoyerJSON(res, 201, resultat);
  }

  const mSuiviCommande = chemin.match(/^\/api\/commandes\/([\w-]+)$/);
  if (mSuiviCommande && methode === 'GET') {
    const k = url.searchParams.get('k') || '';
    const vente = Etat.ventes.find((v) => (v.numero === mSuiviCommande[1] || v.id === mSuiviCommande[1]) && k && v.suiviKey === k);
    if (!vente) return erreur(res, 404, 'Commande introuvable ou lien incomplet.');
    return envoyerJSON(res, 200, {
      ok: true,
      commande: {
        numero: vente.numero, createdAt: vente.createdAt, statut: vente.statut,
        gamme: vente.gamme, paiement: vente.paiement, totalTTC: vente.totalTTC,
        sousTotalHT: vente.sousTotalHT, transportHT: vente.livraisonHT,
        transporteur: vente.transporteur, colis: vente.colis,
        poidsKg: Math.round(vente.poidsTotalG / 100) / 10,
        livraison: vente.livraisonNom, delaiJours: vente.delaiJours,
        lignes: vente.lignes.map((l) => ({ nom: l.nom, variante: l.variante, quantite: l.quantite, prixTTCUnitaire: l.prixTTCUnitaire }))
      }
    });
  }

  if (chemin === '/api/webhooks/shopify' && methode === 'POST') {
    return traiterWebhookShopify(req, res);
  }

  // --- Administration -------------------------------------------------------
  if (chemin.startsWith('/api/admin/')) {
    if (!estAdmin(req)) return erreur(res, 401, 'Jeton administrateur manquant ou invalide.');

    if (chemin === '/api/admin/session' && methode === 'GET') {
      return envoyerJSON(res, 200, { ok: true, marque: Config.MARQUE.nom, shopify: Config.shopify.estConfigure() });
    }

    if (chemin === '/api/admin/apercu' && methode === 'GET') {
      return envoyerJSON(res, 200, {
        ok: true,
        finances: finances(),
        stockAlertes: alertesStock(),
        demandes: Etat.demandes.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 150),
        devis: Etat.devis.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 150),
        ventes: Etat.ventes.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 150),
        fournisseurs: Etat.fournisseurs,
        stock: Etat.stock,
        journal: Etat.journal.slice(-80).reverse()
      });
    }

    if (chemin === '/api/admin/demandes' && methode === 'POST') {
      let corps;
      try { corps = await lireCorps(req, 200000); } catch (e) { return erreur(res, 400, e.message); }
      const demande = Etat.demandes.find((d) => d.id === corps.id);
      if (!demande) return erreur(res, 404, 'Demande introuvable.');
      const statuts = ['nouveau', 'contacte', 'devis_envoye', 'gagne', 'perdu'];
      if (corps.statut && statuts.indexOf(corps.statut) >= 0) demande.statut = corps.statut;
      if (corps.note != null) demande.noteAdmin = nettoyer(corps.note, 800);
      demande.majLe = new Date().toISOString();
      Etat.journal.push({ le: demande.majLe, action: 'demande.maj', cible: demande.ref, statut: demande.statut });
      sauvegarderEtat();
      return envoyerJSON(res, 200, { ok: true, demande });
    }

    if (chemin === '/api/admin/ventes' && methode === 'PATCH') {
      let corps;
      try { corps = await lireCorps(req, 100000); } catch (e) { return erreur(res, 400, e.message); }
      const vente = Etat.ventes.find((v) => v.id === corps.id);
      if (!vente) return erreur(res, 404, 'Vente introuvable.');
      const statuts = ['en_attente_paiement', 'payee', 'en_preparation', 'expediee', 'livree', 'annulee'];
      if (corps.statut && statuts.indexOf(corps.statut) >= 0) vente.statut = corps.statut;
      if (corps.coutAchatHT != null) vente.coutAchatHT = Math.max(0, Math.round(Number(corps.coutAchatHT) || 0));
      if (corps.transportHT != null) vente.transportHT = Math.max(0, Math.round(Number(corps.transportHT) || 0));
      vente.majLe = new Date().toISOString();
      Etat.journal.push({ le: vente.majLe, action: 'vente.maj', cible: vente.numero, statut: vente.statut });
      sauvegarderEtat();
      return envoyerJSON(res, 200, { ok: true, vente, marges: margesVente(vente) });
    }

    if (chemin === '/api/admin/fournisseurs' && methode === 'POST') {
      let corps;
      try { corps = await lireCorps(req, 50000); } catch (e) { return erreur(res, 400, e.message); }
      const nom = nettoyer(corps.nom, 80);
      if (nom.length < 2) return erreur(res, 422, 'Nom du fournisseur requis.');
      const fournisseur = {
        id: identifiant('frn'),
        createdAt: new Date().toISOString(),
        nom,
        atelier: nettoyer(corps.atelier, 60),
        contact: nettoyer(corps.contact, 40),
        note: nettoyer(corps.note, 200),
        delaiJours: Math.max(0, Math.round(Number(corps.delaiJours) || 3))
      };
      Etat.fournisseurs.push(fournisseur);
      sauvegarderEtat();
      return envoyerJSON(res, 201, { ok: true, fournisseur });
    }

    if (chemin === '/api/admin/stock' && methode === 'POST') {
      let corps;
      try { corps = await lireCorps(req, 50000); } catch (e) { return erreur(res, 400, e.message); }
      const produit = Moteur.produitParId(corps.produit);
      if (!produit) return erreur(res, 422, 'Conditionnement inconnu.');
      const quantite = Math.max(0, Math.round(Number(corps.quantite) || 0));
      // On tient le stock en unité de base : l’admin saisit des kg / litres.
      const base = Moteur.produitBaseDe(produit.id);
      if (!base) return erreur(res, 422, 'Ce conditionnement n’est pas suivi en stock.');
      Etat.stock[base] = quantite;
      const majLe = new Date().toISOString();
      Etat.journal.push({ le: majLe, action: 'stock.maj', cible: base, quantite });
      sauvegarderEtat();
      return envoyerJSON(res, 200, { ok: true, stock: { base, quantite, majLe } });
    }

    if (chemin === '/api/admin/prune' && methode === 'POST') {
      const limite = Date.now() - 90 * 24 * 3600 * 1000;
      const avant = Etat.devis.length;
      Etat.devis = Etat.devis.filter((d) => d.statut !== 'brouillon' || new Date(d.createdAt).getTime() > limite);
      sauvegarderEtat();
      return envoyerJSON(res, 200, { ok: true, supprimes: avant - Etat.devis.length });
    }

    return erreur(res, 404, 'Route d’administration inconnue.');
  }

  return erreur(res, 404, 'Route API inconnue.');
}

// ---------------------------------------------------------------------------
// Fichiers statiques
// ---------------------------------------------------------------------------

function servirFichier(req, res, url) {
  let relatif = decodeURIComponent(url.pathname);
  if (relatif === '/' || relatif === '') relatif = '/index.html';
  const cible = path.resolve(RACINE, '.' + relatif);
  if (!cible.startsWith(RACINE + path.sep)) return erreur(res, 403, 'Accès refusé.');
  const relatifSecurise = path.relative(RACINE, cible).replace(/\\/g, '/');
  if (/^(serveur\/)?data\//.test(relatifSecurise) || /^serveur\/(?!exports\/)/.test(relatifSecurise)) {
    return erreur(res, 403, 'Accès refusé.');
  }
  fs.stat(cible, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end('<h1>404</h1><p>Page introuvable. <a href="/">Retour à l’accueil</a></p>');
    }
    const ext = path.extname(cible).toLowerCase();
    const entetes = {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Content-Length': stat.size,
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'X-Frame-Options': 'SAMEORIGIN',
      'Cache-Control': /\.(jpg|jpeg|png|svg|webmanifest)$/.test(ext) ? 'public, max-age=604800' : 'no-cache'
    };
    res.writeHead(200, entetes);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(cible).pipe(res);
  });
}

const serveur = http.createServer((req, res) => {
  let url;
  try { url = new URL(req.url, 'http://localhost'); }
  catch (_) { return erreur(res, 400, 'URL invalide.'); }

  res.setHeader('X-Powered-By', 'MIENRASSOU SERVICES');
  if (url.pathname.startsWith('/api/')) {
    api(req, res, url).catch((e) => {
      console.error('[api]', e);
      if (!res.headersSent) erreur(res, 500, 'Erreur interne du serveur.');
    });
    return;
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return erreur(res, 405, 'Méthode non autorisée.');
  servirFichier(req, res, url);
});

chargerEtat();
serveur.listen(PORT, HOST, () => {
  console.log('');
  console.log('  ' + Config.MARQUE.nom + ' — serveur démarré');
  console.log('  Site public : http://localhost:' + PORT + '/');
  console.log('  Boutique    : http://localhost:' + PORT + '/boutique.html');
  console.log('  Back-office : http://localhost:' + PORT + '/admin.html');
  console.log('  API         : http://localhost:' + PORT + '/api/health');
  console.log('  Jeton admin : ' + (process.env.ADMIN_TOKEN ? '(défini par ADMIN_TOKEN)' : TOKEN_FICHIER));
  if (!process.env.ADMIN_TOKEN) console.log('                ' + ADMIN_TOKEN);
  console.log('  Données     : ' + ETAT_FICHIER);
  console.log('');
});

process.on('SIGINT', () => {
  try { fs.writeFileSync(ETAT_FICHIER, JSON.stringify(Etat, null, 2)); } catch (_) { /* rien */ }
  process.exit(0);
});

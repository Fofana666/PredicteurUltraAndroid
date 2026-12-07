/**
 * Atelier SIGNAL — serveur de démonstration
 * -----------------------------------------
 * Aucune dépendance : Node 18+ uniquement.
 *
 *   node boutique/serveur/serveur.js            → http://0.0.0.0:4173
 *   PORT=8080 ADMIN_TOKEN=mon-secret node …     → réglages par variables d’environnement
 *
 * Ce serveur sert le site public, l’API de devis et le back-office. Les données
 * sont écrites dans boutique/serveur/data/state.json (ignoré par Git).
 * En production : base de données (Postgres/Supabase), HTTPS, sauvegardes.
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
const DATA_DIR = process.env.SIGNAL_DATA_DIR
  ? path.resolve(process.env.SIGNAL_DATA_DIR)
  : path.join(__dirname, 'data');
const ETAT_FICHIER = path.join(DATA_DIR, 'state.json');
const TOKEN_FICHIER = path.join(DATA_DIR, 'admin-token.txt');
const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.txt': 'text/plain; charset=utf-8',
  '.ico': 'image/x-icon'
};

// ---------------------------------------------------------------------------
// Authentification administrateur
// ---------------------------------------------------------------------------

function chargerTokenAdmin() {
  if (process.env.ADMIN_TOKEN) return process.env.ADMIN_TOKEN;
  fs.mkdirSync(DATA_DIR, { recursive: true });
  try {
    const existant = fs.readFileSync(TOKEN_FICHIER, 'utf8').trim();
    if (existant) return existant;
  } catch (_) { /* premier démarrage */ }
  const token = 'sig_' + crypto.randomBytes(18).toString('hex');
  fs.writeFileSync(TOKEN_FICHIER, token + '\n', { mode: 0o600 });
  return token;
}

const ADMIN_TOKEN = chargerTokenAdmin();

function estAdmin(req) {
  const entete = String(req.headers['x-admin-token'] || '');
  if (!entete) return false;
  const a = Buffer.from(entete);
  const b = Buffer.from(ADMIN_TOKEN);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// ---------------------------------------------------------------------------
// État persistant
// ---------------------------------------------------------------------------

function etatVide() {
  return {
    version: 1,
    compteurDevis: 0,
    devis: [],
    demandes: [],
    commandes: [],
    ventes: [],
    fournisseurs: [],
    journal: []
  };
}

let Etat = etatVide();

function chargerEtat() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  try {
    const brut = fs.readFileSync(ETAT_FICHIER, 'utf8');
    const lu = JSON.parse(brut);
    Etat = Object.assign(etatVide(), lu);
    if (!Array.isArray(Etat.ventes)) Etat.ventes = [];
  } catch (_) {
    Etat = etatVide();
    if (process.env.SEED_DEMO === '1') seedDemo();
  }
}

let minuterieSauvegarde = null;
function sauvegarderEtat() {
  if (minuterieSauvegarde) return;
  minuterieSauvegarde = setTimeout(() => {
    minuterieSauvegarde = null;
    const tmp = ETAT_FICHIER + '.tmp';
    try {
      fs.mkdirSync(DATA_DIR, { recursive: true });
      fs.writeFileSync(tmp, JSON.stringify(Etat, null, 2));
      fs.renameSync(tmp, ETAT_FICHIER);
    } catch (e) {
      console.error('[état] écriture impossible :', e.message);
    }
  }, 120);
}

function seedDemo() {
  Etat.fournisseurs = [
    { id: 'frn_1', nom: 'Imprimerie Kouassi', atelier: 'Adjamé', contact: '07 00 00 00 01', note: 'Grand format et offset', delaiJours: 2 },
    { id: 'frn_2', nom: 'Atelier bois & métal Treichville', atelier: 'Treichville', contact: '07 00 00 00 02', note: 'Enseignes, totems, stands', delaiJours: 5 },
    { id: 'frn_3', nom: 'Textile Yop', atelier: 'Yopougon', contact: '07 00 00 00 03', note: 'Sérigraphie et broderie', delaiJours: 4 }
  ];
  const maintenant = Date.now();
  const exemples = [
    { type: 'devis', nom: 'Awa Koné', entreprise: 'Pressing Éclat', telephone: '0700000004', email: 'awa@exemple.ci', ville: 'Cocody', besoin: 'Bâche 3×1 m pour la devanture + 500 flyers de réouverture', canal: 'whatsapp', montantDevis: 118000, statut: 'nouveau', ilYA: 2 },
    { type: 'rappel', nom: 'Yao Serge', entreprise: 'Garage Excellence', telephone: '0700000005', ville: 'Marcory', besoin: 'Covering de 2 véhicules de service', canal: 'site', statut: 'nouveau', ilYA: 8 },
    { type: 'devis', nom: 'Fatou Diarra', entreprise: 'Cabinet Nyéléni', telephone: '0700000006', email: 'f.diarra@exemple.ci', ville: 'Plateau', besoin: 'Identité visuelle + enseigne lumineuse du cabinet', canal: 'site', montantDevis: 320000, statut: 'contacte', ilYA: 26 }
  ];
  exemples.forEach((d, i) => {
    Etat.demandes.push(Object.assign({
      id: 'dem_demo_' + i,
      ref: 'SIG-2026-DEMO' + (i + 1),
      suiviKey: crypto.randomBytes(4).toString('hex'),
      createdAt: new Date(maintenant - d.ilYA * 3600 * 1000).toISOString()
    }, d));
  });
}

// ---------------------------------------------------------------------------
// Utilitaires HTTP
// ---------------------------------------------------------------------------

function envoyerJSON(res, statut, donnees, extraEntetes) {
  const corps = JSON.stringify(donnees);
  res.writeHead(statut, Object.assign({
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Length': Buffer.byteLength(corps),
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, X-Admin-Token',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS'
  }, extraEntetes || {}));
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
      if (taille > (limite || 200000)) {
        reject(new Error('Corps de requête trop volumineux.'));
        req.destroy();
        return;
      }
      morceaux.push(bloc);
    });
    req.on('end', () => {
      if (!morceaux.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(morceaux).toString('utf8')));
      } catch (_) {
        reject(new Error('JSON invalide.'));
      }
    });
    req.on('error', reject);
  });
}

function nettoyerTexte(valeur, max) {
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
// Calculs métier
// ---------------------------------------------------------------------------

function devisCalculable(donnees) {
  return Moteur.calculerDevis({
    lignes: donnees.lignes,
    design: donnees.design,
    express: donnees.express,
    livraison: donnees.livraison
  });
}

function resumeDevis(calcul) {
  if (!calcul || !calcul.ok) return null;
  return {
    lignes: calcul.lignes.map((l) => ({
      produit: l.produit,
      designation: l.designation,
      detail: l.detail,
      montantHT: l.totalLigneHT,
      remisePct: l.remisePct
    })),
    totalHT: calcul.totaux.totalHT,
    tva: calcul.totaux.tva,
    totalTTC: calcul.totaux.totalTTC,
    acompteTTC: calcul.totaux.acompteTTC,
    delaiJours: calcul.delaiJours,
    livraison: calcul.livraisonNom
  };
}

function margesCommande(commande) {
  const vente = Number(commande.prixVenteHT) || 0;
  const cout = Number(commande.coutFabricationHT) || 0;
  const commission = Math.round(cout * (Number(commande.commissionPct) || 0) / 100);
  const transport = Number(commande.transportHT) || 0;
  const marge = vente - cout - commission - transport;
  return { commission, marge, taux: vente ? Math.round((marge / vente) * 1000) / 10 : 0 };
}

function finances() {
  const realisees = Etat.commandes.filter((c) => c.statut === 'livree' && c.paiementSolde);
  const enCours = Etat.commandes.filter((c) => c.statut !== 'annulee' && c.statut !== 'livree');
  const total = (liste, champ) => liste.reduce((s, c) => s + (Number(c[champ]) || 0), 0);
  const coutTotal = (liste) => liste.reduce((s, c) => {
    const m = margesCommande(c);
    return s + (Number(c.coutFabricationHT) || 0) + m.commission + (Number(c.transportHT) || 0);
  }, 0);
  const acomptes = Etat.commandes.reduce((s, c) => s + (c.acompteRecu ? (Number(c.acompteTTC) || 0) : 0), 0);
  const caRealise = total(realisees, 'prixVenteHT');
  const margeRealisee = caRealise - coutTotal(realisees);
  return {
    caRealiseHT: caRealise,
    caEnCoursHT: total(enCours, 'prixVenteHT'),
    margeRealiseeHT: margeRealisee,
    margeEnCoursHT: total(enCours, 'prixVenteHT') - coutTotal(enCours),
    tauxMarge: caRealise ? Math.round((margeRealisee / caRealise) * 1000) / 10 : 0,
    acomptesEncaissesTTC: acomptes,
    commandesLivrees: realisees.length,
    commandesEnCours: enCours.length,
    panierMoyenHT: realisees.length ? Math.round(caRealise / realisees.length) : 0,
    devisEnAttente: Etat.devis.filter((d) => d.statut === 'brouillon').length,
    demandesNouvelles: Etat.demandes.filter((d) => d.statut === 'nouveau').length,
    ventes: {
      nombre: Etat.ventes.length,
      caTTC: Etat.ventes.filter((v) => v.statut !== 'annulee').reduce((s, v) => s + (Number(v.totalTTC) || 0), 0),
      enAttentePaiement: Etat.ventes.filter((v) => v.statut === 'en_attente_paiement').length,
      aExpedier: Etat.ventes.filter((v) => v.statut === 'payee').length,
      devisEnLigne: Etat.ventes.filter((v) => v.origine === 'shopify_devis').length
    }
  };
}

// ---------------------------------------------------------------------------
// Shopify : brouillons de commande et webhook
// ---------------------------------------------------------------------------

function signatureShopifyValide(brut, enteteHmac, secret) {
  if (!secret || !enteteHmac) return false;
  const calcule = crypto.createHmac('sha256', secret).update(brut, 'utf8').digest('base64');
  const a = Buffer.from(calcule);
  const b = Buffer.from(String(enteteHmac));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function apiShopifyAdmin(requete, variables) {
  const { boutique, jeton, version } = Config.shopify;
  const reponse = await fetch('https://' + boutique + '/admin/api/' + version + '/graphql.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': jeton },
    body: JSON.stringify({ query: requete, variables: variables || {} })
  });
  const corps = await reponse.json().catch(() => ({}));
  if (!reponse.ok) throw new Error('Shopify HTTP ' + reponse.status);
  if (corps.errors) {
    const messages = Array.isArray(corps.errors) ? corps.errors.map((e) => e.message).join(' ; ') : String(corps.errors);
    throw new Error('Shopify : ' + messages);
  }
  return corps.data;
}

/** Retrouve les identifiants de variantes Shopify à partir des SKU de l’atelier. */
async function variantesParSku(skus) {
  const carte = {};
  if (!skus.length) return carte;
  for (let i = 0; i < skus.length; i += 50) {
    const lot = skus.slice(i, i + 50);
    const recherche = lot.map((sku) => 'sku:' + sku).join(' OR ');
    const donnees = await apiShopifyAdmin(
      'query Variantes($q: String!) { productVariants(first: 50, query: $q) { edges { node { id sku } } } }',
      { q: recherche }
    );
    (donnees.productVariants ? donnees.productVariants.edges : []).forEach((e) => {
      if (e.node.sku) carte[e.node.sku] = e.node.id;
    });
  }
  return carte;
}

/**
 * Crée un brouillon de commande Shopify et renvoie l’URL de facture à payer.
 * Nécessite les scopes read_products + write_draft_orders.
 */
async function creerBrouillonShopify(vente) {
  const skus = vente.lignes.map((l) => l.sku).filter(Boolean);
  const carte = await variantesParSku(skus);
  const manquants = vente.lignes.filter((l) => !carte[l.sku]).map((l) => l.sku);
  if (manquants.length) {
    return { ok: false, message: 'Variantes absentes de Shopify : ' + manquants.join(', ') + '. Lancez la synchronisation du catalogue.' };
  }
  const donnees = await apiShopifyAdmin(
    'mutation Brouillon($input: DraftOrderInput!) { draftOrderCreate(input: $input) { draftOrder { id invoiceUrl name } userErrors { field message } } }',
    {
      input: {
        lineItems: vente.lignes.map((l) => ({ variantId: carte[l.sku], quantity: l.quantite })),
        email: vente.client.email || null,
        note: 'Commande Atelier SIGNAL ' + vente.numero + (vente.notes ? ' — ' + vente.notes : ''),
        tags: ['atelier-signal', 'site-web']
      }
    }
  );
  const resultat = donnees.draftOrderCreate;
  if (!resultat || (resultat.userErrors && resultat.userErrors.length)) {
    return { ok: false, message: 'Shopify a refusé le brouillon : ' + (resultat.userErrors || []).map((e) => e.message).join(' ; ') };
  }
  return {
    ok: true,
    id: resultat.draftOrder.id,
    nom: resultat.draftOrder.name,
    invoiceUrl: resultat.draftOrder.invoiceUrl
  };
}

/** Enregistre une commande passée sur la vitrine (prix recalculés, jamais ceux du navigateur). */
async function creerCommandeBoutique(corps) {
  const erreurs = [];
  const lignesEntree = Array.isArray(corps.lignes) ? corps.lignes : [];
  if (!lignesEntree.length) return { ok: false, erreurs: ['Votre panier est vide.'] };
  if (lignesEntree.length > 40) return { ok: false, erreurs: ['Maximum 40 lignes par commande.'] };

  const client = corps.client || {};
  const nom = nettoyerTexte(client.nom, 80);
  const telephone = nettoyerTexte(client.telephone, 30);
  const email = nettoyerTexte(client.email, 120);
  const ville = nettoyerTexte(client.ville, 60);
  if (nom.length < 2) erreurs.push('Indiquez votre nom.');
  if (telephone.length < 8 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) erreurs.push('Indiquez un téléphone ou un e-mail.');
  if (ville.length < 2) erreurs.push('Indiquez votre quartier ou votre ville.');
  if (corps.consentement !== true) erreurs.push('L’accord de traitement des données est requis.');
  if (erreurs.length) return { ok: false, erreurs };

  // Prix recalculés côté serveur : le prix du navigateur n’est jamais accepté.
  const lignes = [];
  for (const entree of lignesEntree) {
    const produit = Moteur.produitParId(entree.produitId);
    const quantite = Math.max(1, Math.min(999, Math.floor(Number(entree.quantite) || 1)));
    if (!produit) { erreurs.push('Produit inconnu : ' + String(entree.produitId)); continue; }
    const declinaison = Variantes.decliner(Moteur, produit);
    if (!declinaison) { erreurs.push(produit.nom + ' est disponible uniquement sur devis.'); continue; }
    const variante = declinaison.valeurs.find((v) => v.libelle === entree.variante);
    if (!variante) {
      erreurs.push('Variante introuvable pour ' + produit.nom + ' : ' + String(entree.variante));
      continue;
    }
    const ttc = variante.prixTTC;
    lignes.push({
      produitId: produit.id,
      nom: produit.nom,
      variante: variante.libelle,
      sku: variante.sku,
      quantite,
      prixTTCUnitaire: ttc,
      prixHTUnitaire: Math.round(variante.prixHT),
      totalTTC: ttc * quantite,
      delaiJours: produit.delaiJours,
      image: produit.image
    });
  }
  if (erreurs.length) return { ok: false, erreurs };

  const zone = Moteur.zoneParId(corps.livraison);
  const livraisonHT = zone.prix;
  const livraisonTTC = Math.round(livraisonHT * (1 + Moteur.TVA_TAUX));
  const sousTotalTTC = lignes.reduce((s, l) => s + l.totalTTC, 0);
  const totalTTC = sousTotalTTC + livraisonTTC;
  const totalHT = Math.round(totalTTC / (1 + Moteur.TVA_TAUX));
  const tva = totalTTC - totalHT;

  if (sousTotalTTC / (1 + Moteur.TVA_TAUX) < Moteur.MINIMUM_BOUTIQUE_HT) {
    return {
      ok: false,
      erreurs: ['Minimum de commande boutique : ' + Moteur.formaterFCFA(Moteur.MINIMUM_BOUTIQUE_HT) + ' HT hors livraison. ' +
        'Ajoutez un article, ou utilisez le configurateur pour un devis sur mesure.']
    };
  }

  const paiements = ['shopify', 'virement', 'comptant'];
  const paiement = paiements.indexOf(corps.paiement) >= 0 ? corps.paiement : 'virement';
  const delaiJours = Math.max.apply(null, lignes.map((l) => l.delaiJours).concat([1])) + zone.delaiSup;

  const vente = {
    id: identifiant('vte'),
    numero: 'CMD-' + new Date().getFullYear() + '-' + String(Etat.ventes.length + 1).padStart(4, '0'),
    suiviKey: crypto.randomBytes(6).toString('hex'),
    createdAt: new Date().toISOString(),
    origine: 'site',
    statut: 'en_attente_paiement',
    paiement,
    lignes,
    sousTotalTTC,
    livraisonTTC,
    livraisonNom: zone.nom,
    totalHT,
    tva,
    totalTTC,
    delaiJours,
    client: {
      nom,
      entreprise: nettoyerTexte(client.entreprise, 80),
      telephone,
      email,
      ville
    },
    notes: nettoyerTexte(corps.notes, 800),
    shopify: null
  };

  let paiementLigne = null;
  if (paiement === 'shopify') {
    if (!Config.shopify.estConfigure()) {
      return {
        ok: false,
        erreurs: ['Le paiement en ligne n’est pas encore branché. Choisissez « virement » ou « comptant », ' +
          'ou configurez SHOPIFY_SHOP et SHOPIFY_TOKEN côté serveur.']
      };
    }
    try {
      const brouillon = await creerBrouillonShopify(vente);
      if (brouillon.ok) {
        vente.shopify = { draftOrderId: brouillon.id, nom: brouillon.nom, invoiceUrl: brouillon.invoiceUrl };
        paiementLigne = { moyen: 'shopify', url: brouillon.invoiceUrl, libelle: 'Payer la facture ' + brouillon.nom };
      } else {
        return { ok: false, erreurs: [brouillon.message] };
      }
    } catch (e) {
      return { ok: false, erreurs: ['Shopify injoignable : ' + e.message + '. Choisissez le virement pour continuer.'] };
    }
  }

  Etat.ventes.push(vente);
  Etat.journal.push({ le: vente.createdAt, action: 'vente.creee', cible: vente.numero, totalTTC, origine: 'site' });
  sauvegarderEtat();

  return {
    ok: true,
    atelier: Config.ATELIER,
    commande: {
      id: vente.id,
      numero: vente.numero,
      suiviKey: vente.suiviKey,
      statut: vente.statut,
      paiement: vente.paiement,
      totalHT: vente.totalHT,
      tva: vente.tva,
      totalTTC: vente.totalTTC,
      acompteTTC: Math.round(vente.totalTTC * Moteur.ACOMPTE_TAUX),
      delaiJours: vente.delaiJours,
      livraisonNom: vente.livraisonNom
    },
    paiementLigne: paiementLigne
  };
}

/** Webhook orders/create envoyé par Shopify vers cet atelier. */
async function traiterWebhookShopify(req, res) {
  const secret = Config.shopify.webhookSecret;
  if (!secret) {
    return erreur(res, 503, 'Webhook non configuré : renseignez SHOPIFY_WEBHOOK_SECRET sur le serveur.');
  }
  let brut = '';
  try {
    brut = await new Promise((resolve, reject) => {
      const morceaux = [];
      let taille = 0;
      req.on('data', (bloc) => {
        taille += bloc.length;
        if (taille > 2000000) { reject(new Error('Charge trop volumineuse.')); req.destroy(); return; }
        morceaux.push(bloc);
      });
      req.on('end', () => resolve(Buffer.concat(morceaux).toString('utf8')));
      req.on('error', reject);
    });
  } catch (e) {
    return erreur(res, 400, e.message);
  }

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
    origine: 'shopify',
    statut: 'payee',
    paiement: 'shopify',
    lignes,
    sousTotalTTC: totalTTC,
    livraisonTTC: 0,
    livraisonNom: 'Shopify — ' + ((commande.shipping_address && commande.shipping_address.city) || 'à confirmer'),
    totalHT: Math.round(totalTTC / (1 + Moteur.TVA_TAUX)),
    tva: totalTTC - Math.round(totalTTC / (1 + Moteur.TVA_TAUX)),
    totalTTC,
    delaiJours: 3,
    client: {
      nom: [commande.customer && commande.customer.first_name, commande.customer && commande.customer.last_name].filter(Boolean).join(' ') || 'Client Shopify',
      entreprise: (commande.customer && commande.customer.default_address && commande.customer.default_address.company) || '',
      telephone: commande.phone || (commande.customer && commande.customer.phone) || '',
      email: commande.email || '',
      ville: (commande.shipping_address && commande.shipping_address.city) || ''
    },
    notes: commande.note || '',
    shopify: { orderId: commande.id, nom: commande.name, adminUrl: commande.admin_graphql_api_id || null }
  };
  Etat.ventes.push(vente);
  Etat.journal.push({ le: vente.createdAt, action: 'vente.shopify', cible: vente.numero, totalTTC });
  sauvegarderEtat();
  return envoyerJSON(res, 200, { ok: true, vente: vente.numero });
}

// ---------------------------------------------------------------------------
// Routes API
// ---------------------------------------------------------------------------

async function api(req, res, url) {
  const methode = req.method;
  const chemin = url.pathname;

  if (methode === 'OPTIONS') return envoyerJSON(res, 204, {});

  // --- Public --------------------------------------------------------------
  if (chemin === '/api/health' && methode === 'GET') {
    return envoyerJSON(res, 200, {
      ok: true,
      service: 'atelier-signal',
      version: '1.0.0',
      horodatage: new Date().toISOString(),
      atelier: Config.ATELIER.nom,
      devise: 'XOF',
      tva: Moteur.TVA_TAUX,
      minimumHT: Moteur.MINIMUM_HT
    });
  }

  if (chemin === '/api/catalogue' && methode === 'GET') {
    return envoyerJSON(res, 200, {
      ok: true,
      atelier: Config.ATELIER,
      devise: 'XOF',
      tva: Moteur.TVA_TAUX,
      minimumHT: Moteur.MINIMUM_HT,
      design: { prix: Moteur.DESIGN_PRIX, offreDes: Moteur.DESIGN_OFFERT_DES },
      express: { taux: Moteur.EXPRESS_TAUX },
      zones: Moteur.ZONES,
      options: Moteur.OPTIONS,
      produits: Moteur.CATALOGUE.map((p) => ({
        id: p.id, nom: p.nom, famille: p.famille, resume: p.resume,
        image: p.image, mode: p.mode, prix: p.prix, unite: p.unite,
        minMesure: p.minMesure, lot: p.lot, paliers: p.paliers,
        delaiJours: p.delaiJours, options: p.options, exemple: p.exemple,
        populaire: !!p.populaire
      }))
    });
  }

  if (chemin === '/api/devis' && methode === 'POST') {
    if (!limiteTentatives(req)) return erreur(res, 429, 'Trop de demandes. Réessayez dans une heure.');
    let corps;
    try { corps = await lireCorps(req, 100000); } catch (e) { return erreur(res, 400, e.message); }
    const calcul = devisCalculable(corps);
    if (!calcul.ok) return envoyerJSON(res, 422, { ok: false, erreurs: calcul.erreurs });
    const numero = ++Etat.compteurDevis;
    const devis = {
      id: identifiant('dev'),
      numero: 'DEV-' + new Date().getFullYear() + '-' + String(numero).padStart(4, '0'),
      suiviKey: crypto.randomBytes(6).toString('hex'),
      createdAt: new Date().toISOString(),
      statut: 'brouillon',
      entree: {
        lignes: corps.lignes,
        design: corps.design === true,
        express: corps.express === true,
        livraison: corps.livraison
      },
      resume: resumeDevis(calcul),
      client: corps.client ? {
        nom: nettoyerTexte(corps.client.nom, 80),
        entreprise: nettoyerTexte(corps.client.entreprise, 80),
        telephone: nettoyerTexte(corps.client.telephone, 30),
        email: nettoyerTexte(corps.client.email, 120)
      } : null
    };
    Etat.devis.push(devis);
    sauvegarderEtat();
    return envoyerJSON(res, 201, {
      ok: true,
      devis: {
        id: devis.id, numero: devis.numero, suiviKey: devis.suiviKey,
        createdAt: devis.createdAt, statut: devis.statut, resume: devis.resume
      },
      calcul: calcul,
      texte: Moteur.texteDevis(calcul, 'DEVIS ' + devis.numero + ' — ' + Config.ATELIER.nom)
    });
  }

  const mValider = chemin.match(/^\/api\/devis\/([\w-]+)\/valider$/);
  if (mValider && methode === 'POST') {
    const devis = Etat.devis.find((d) => d.id === mValider[1]);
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
    return envoyerJSON(res, 200, {
      ok: true,
      devis: {
        numero: devis.numero, createdAt: devis.createdAt, statut: devis.statut,
        resume: devis.resume
      }
    });
  }

  // --- Vitrine connectée ---------------------------------------------------
  if (chemin === '/api/boutique' && methode === 'GET') {
    const configure = Config.shopify.estConfigure();
    return envoyerJSON(res, 200, {
      ok: true,
      devise: 'XOF',
      tva: Moteur.TVA_TAUX,
      minimumHT: Moteur.MINIMUM_BOUTIQUE_HT,
      atelier: Config.ATELIER,
      produits: Moteur.CATALOGUE.map((p) => {
        const declinaison = Variantes.decliner(Moteur, p);
        return {
          id: p.id,
          nom: p.nom,
          famille: p.famille,
          resume: p.resume,
          image: p.image,
          mode: p.mode,
          delaiJours: p.delaiJours,
          option: declinaison ? declinaison.option : null,
          variantes: declinaison ? declinaison.valeurs : []
        };
      }),
      shopify: {
        configure: configure,
        boutique: configure ? Config.shopify.boutique : null,
        synchronisationWebhook: '/api/webhooks/shopify'
      },
      paiement: {
        enLigneDisponible: configure,
        moyens: ['shopify', 'virement', 'comptant']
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
        paiement: vente.paiement, totalTTC: vente.totalTTC, livraison: vente.livraisonNom,
        lignes: vente.lignes.map((l) => ({ nom: l.nom, variante: l.variante, quantite: l.quantite, prixTTCUnitaire: l.prixTTCUnitaire }))
      }
    });
  }

  if (chemin === '/api/webhooks/shopify' && methode === 'POST') {
    return traiterWebhookShopify(req, res);
  }

  if (chemin === '/api/demandes' && methode === 'POST') {
    if (!limiteTentatives(req)) return erreur(res, 429, 'Trop de demandes. Réessayez dans une heure.');
    let corps;
    try { corps = await lireCorps(req, 100000); } catch (e) { return erreur(res, 400, e.message); }

    const types = ['devis', 'rappel', 'echantillon'];
    const type = types.indexOf(corps.type) >= 0 ? corps.type : 'devis';
    const nom = nettoyerTexte(corps.nom, 80);
    const telephone = nettoyerTexte(corps.telephone, 30);
    const email = nettoyerTexte(corps.email, 120);
    const problemes = [];
    if (nom.length < 2) problemes.push('Indiquez votre nom.');
    if (telephone.length < 8 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
      problemes.push('Indiquez un téléphone valide ou un e-mail.');
    }
    if (corps.consentement !== true) problemes.push('Vous devez accepter d’être recontacté.');
    if (problemes.length) return envoyerJSON(res, 422, { ok: false, erreurs: problemes });

    const demande = {
      id: identifiant('dem'),
      ref: 'SIG-' + new Date().getFullYear() + '-' + String(Etat.demandes.length + 1).padStart(4, '0'),
      suiviKey: crypto.randomBytes(6).toString('hex'),
      createdAt: new Date().toISOString(),
      type,
      statut: 'nouveau',
      nom,
      entreprise: nettoyerTexte(corps.entreprise, 80),
      telephone,
      email,
      ville: nettoyerTexte(corps.ville, 60),
      canal: nettoyerTexte(corps.canal || 'site', 20),
      source: nettoyerTexte(corps.source || 'site', 40),
      besoin: nettoyerTexte(corps.besoin, 1200),
      support: nettoyerTexte(corps.support, 80),
      budget: nettoyerTexte(corps.budget, 40),
      delai: nettoyerTexte(corps.delai, 40),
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

  const mSuivi = chemin.match(/^\/api\/demandes\/([\w-]+)$/);
  if (mSuivi && methode === 'GET') {
    const k = url.searchParams.get('k') || '';
    const demande = Etat.demandes.find((d) => (d.ref === mSuivi[1] || d.id === mSuivi[1]) && k && d.suiviKey === k);
    if (!demande) return erreur(res, 404, 'Demande introuvable ou lien incomplet.');
    return envoyerJSON(res, 200, {
      ok: true,
      demande: {
        ref: demande.ref, type: demande.type, statut: demande.statut,
        createdAt: demande.createdAt, besoin: demande.besoin,
        montantDevisHT: demande.montantDevisHT
      }
    });
  }

  // --- Administration ------------------------------------------------------
  if (chemin.startsWith('/api/admin/')) {
    if (!estAdmin(req)) return erreur(res, 401, 'Jeton administrateur manquant ou invalide.');

    if (chemin === '/api/admin/session' && methode === 'GET') {
      return envoyerJSON(res, 200, { ok: true, atelier: Config.ATELIER.nom });
    }

    if (chemin === '/api/admin/apercu' && methode === 'GET') {
      return envoyerJSON(res, 200, {
        ok: true,
        finances: finances(),
        demandes: Etat.demandes.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 100),
        devis: Etat.devis.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 100),
        commandes: Etat.commandes.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 100),
        ventes: Etat.ventes.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 100),
        fournisseurs: Etat.fournisseurs,
        journal: Etat.journal.slice(-60).reverse()
      });
    }

    if (chemin === '/api/admin/demandes' && methode === 'POST') {
      let corps;
      try { corps = await lireCorps(req, 200000); } catch (e) { return erreur(res, 400, e.message); }
      const demande = Etat.demandes.find((d) => d.id === corps.id);
      if (!demande) return erreur(res, 404, 'Demande introuvable.');
      const statuts = ['nouveau', 'contacte', 'devis_envoye', 'gagne', 'perdu'];
      if (corps.statut && statuts.indexOf(corps.statut) >= 0) demande.statut = corps.statut;
      if (corps.note != null) demande.noteAdmin = nettoyerTexte(corps.note, 800);
      demande.majLe = new Date().toISOString();
      Etat.journal.push({ le: demande.majLe, action: 'demande.maj', cible: demande.ref, statut: demande.statut });
      sauvegarderEtat();
      return envoyerJSON(res, 200, { ok: true, demande });
    }

    if (chemin === '/api/admin/commandes' && methode === 'POST') {
      let corps;
      try { corps = await lireCorps(req, 200000); } catch (e) { return erreur(res, 400, e.message); }
      const demande = Etat.demandes.find((d) => d.id === corps.demandeId);
      if (!demande) return erreur(res, 404, 'Demande introuvable.');
      const devis = demande.devisId ? Etat.devis.find((d) => d.id === demande.devisId) : null;

      let venteHT = Number(corps.prixVenteHT);
      if (!venteHT && devis) {
        const recalcul = devisCalculable(devis.entree);
        if (recalcul.ok) venteHT = recalcul.totaux.totalHT;
      }
      if (!(venteHT > 0)) return erreur(res, 422, 'Indiquez le prix de vente HT ou rattachez un devis valide.');

      const fournisseur = Etat.fournisseurs.find((f) => f.id === corps.fournisseurId);
      const commande = {
        id: identifiant('cmd'),
        numero: 'CMD-' + new Date().getFullYear() + '-' + String(Etat.commandes.length + 1).padStart(4, '0'),
        createdAt: new Date().toISOString(),
        demandeId: demande.id,
        refDemande: demande.ref,
        client: { nom: demande.nom, entreprise: demande.entreprise, telephone: demande.telephone },
        fournisseurId: fournisseur ? fournisseur.id : null,
        fournisseurNom: fournisseur ? fournisseur.nom : nettoyerTexte(corps.fournisseurNom, 80),
        prixVenteHT: Math.round(venteHT),
        coutFabricationHT: Math.max(0, Math.round(Number(corps.coutFabricationHT) || 0)),
        commissionPct: Math.min(50, Math.max(0, Number(corps.commissionPct) || 0)),
        transportHT: Math.max(0, Math.round(Number(corps.transportHT) || 0)),
        acompteTTC: Math.round(venteHT * (1 + Moteur.TVA_TAUX) * Moteur.ACOMPTE_TAUX),
        statut: 'en_production',
        paiementAcompte: false,
        paiementSolde: false
      };
      demande.statut = 'gagne';
      demande.commandeId = commande.id;
      Etat.commandes.push(commande);
      Etat.journal.push({ le: commande.createdAt, action: 'commande.creee', cible: commande.numero, marge: margesCommande(commande).marge });
      sauvegarderEtat();
      return envoyerJSON(res, 201, { ok: true, commande, marges: margesCommande(commande) });
    }

    const mCommande = chemin.match(/^\/api\/admin\/commandes\/([\w-]+)$/);
    if (mCommande && methode === 'PATCH') {
      let corps;
      try { corps = await lireCorps(req, 100000); } catch (e) { return erreur(res, 400, e.message); }
      const commande = Etat.commandes.find((c) => c.id === mCommande[1]);
      if (!commande) return erreur(res, 404, 'Commande introuvable.');
      const statuts = ['devis', 'en_production', 'pret', 'livree', 'annulee'];
      if (corps.statut && statuts.indexOf(corps.statut) >= 0) commande.statut = corps.statut;
      if (typeof corps.paiementAcompte === 'boolean') commande.paiementAcompte = corps.paiementAcompte;
      if (typeof corps.paiementSolde === 'boolean') commande.paiementSolde = corps.paiementSolde;
      commande.majLe = new Date().toISOString();
      Etat.journal.push({ le: commande.majLe, action: 'commande.maj', cible: commande.numero, statut: commande.statut });
      sauvegarderEtat();
      return envoyerJSON(res, 200, { ok: true, commande, marges: margesCommande(commande) });
    }

    if (chemin === '/api/admin/ventes' && methode === 'PATCH') {
      let corps;
      try { corps = await lireCorps(req, 100000); } catch (e) { return erreur(res, 400, e.message); }
      const vente = Etat.ventes.find((v) => v.id === corps.id);
      if (!vente) return erreur(res, 404, 'Vente introuvable.');
      const statuts = ['en_attente_paiement', 'payee', 'en_production', 'livree', 'annulee'];
      if (corps.statut && statuts.indexOf(corps.statut) >= 0) vente.statut = corps.statut;
      vente.majLe = new Date().toISOString();
      Etat.journal.push({ le: vente.majLe, action: 'vente.maj', cible: vente.numero, statut: vente.statut });
      sauvegarderEtat();
      return envoyerJSON(res, 200, { ok: true, vente });
    }

    if (chemin === '/api/admin/fournisseurs' && methode === 'POST') {
      let corps;
      try { corps = await lireCorps(req, 50000); } catch (e) { return erreur(res, 400, e.message); }
      const nom = nettoyerTexte(corps.nom, 80);
      if (nom.length < 2) return erreur(res, 422, 'Nom du fournisseur requis.');
      const fournisseur = {
        id: identifiant('frn'),
        createdAt: new Date().toISOString(),
        nom,
        atelier: nettoyerTexte(corps.atelier, 60),
        contact: nettoyerTexte(corps.contact, 40),
        note: nettoyerTexte(corps.note, 200),
        delaiJours: Math.max(0, Math.round(Number(corps.delaiJours) || 3))
      };
      Etat.fournisseurs.push(fournisseur);
      sauvegarderEtat();
      return envoyerJSON(res, 201, { ok: true, fournisseur });
    }

    if (chemin === '/api/admin/prune' && methode === 'POST') {
      // Supprime les brouillons de devis de plus de 90 jours (minimisation).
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

  // Interdit la sortie du dossier boutique/ et l’accès aux données serveur.
  const cible = path.resolve(RACINE, '.' + relatif);
  if (!cible.startsWith(RACINE + path.sep)) return erreur(res, 403, 'Accès refusé.');
  const relatifSecurise = path.relative(RACINE, cible).replace(/\\/g, '/');
  if (/^(serveur\/)?data\//.test(relatifSecurise) || /^serveur\/(?!assets\/)/.test(relatifSecurise)) {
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
      'X-Frame-Options': 'SAMEORIGIN'
    };
    if (/\.(jpg|jpeg|png|svg|webmanifest)$/.test(ext)) {
      entetes['Cache-Control'] = 'public, max-age=604800';
    } else {
      entetes['Cache-Control'] = 'no-cache';
    }
    res.writeHead(200, entetes);
    if (req.method === 'HEAD') return res.end();
    fs.createReadStream(cible).pipe(res);
  });
}

// ---------------------------------------------------------------------------
// Serveur
// ---------------------------------------------------------------------------

const serveur = http.createServer((req, res) => {
  let url;
  try {
    url = new URL(req.url, 'http://localhost');
  } catch (_) {
    return erreur(res, 400, 'URL invalide.');
  }

  res.setHeader('X-Powered-By', 'Atelier SIGNAL');

  if (url.pathname.startsWith('/api/')) {
    api(req, res, url).catch((e) => {
      console.error('[api]', e);
      if (!res.headersSent) erreur(res, 500, 'Erreur interne du serveur.');
    });
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return erreur(res, 405, 'Méthode non autorisée.');
  }
  servirFichier(req, res, url);
});

chargerEtat();
serveur.listen(PORT, HOST, () => {
  console.log('');
  console.log('  ATELIER SIGNAL — serveur démarré');
  console.log('  Site public     : http://localhost:' + PORT + '/');
  console.log('  Vitrine Shopify : http://localhost:' + PORT + '/shopify.html');
  console.log('  Boutique        : http://localhost:' + PORT + '/boutique.html');
  console.log('  Back-office     : http://localhost:' + PORT + '/admin.html');
  console.log('  API             : http://localhost:' + PORT + '/api/health');
  console.log('  Jeton admin     : ' + (process.env.ADMIN_TOKEN ? '(défini par ADMIN_TOKEN)' : TOKEN_FICHIER));
  if (!process.env.ADMIN_TOKEN) console.log('                    ' + ADMIN_TOKEN);
  console.log('  Données         : ' + ETAT_FICHIER);
  console.log('');
});

process.on('SIGINT', () => {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(ETAT_FICHIER, JSON.stringify(Etat, null, 2));
  } catch (_) { /* rien */ }
  process.exit(0);
});

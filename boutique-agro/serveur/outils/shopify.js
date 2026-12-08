#!/usr/bin/env node
/**
 * Générateur Shopify — MIENRASSOU SERVICES
 * ----------------------------------
 * Produit un fichier products.csv au format d’import officiel Shopify,
 * avec les colonnes de poids (Weight value (grams), Weight unit for display),
 * indispensables pour une épicerie : le port est calculé sur le poids réel.
 *
 *   URL_PUBLIQUE=https://mienrassou-services.ci node boutique-agro/serveur/outils/shopify.js
 *      → boutique-agro/serveur/exports/products.csv
 *
 *   node …/shopify.js --verifier   (SHOPIFY_SHOP + SHOPIFY_TOKEN requis)
 *   node …/shopify.js --creer      (scopes read_products, write_products)
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const Moteur = require('../../moteur.js');
const Variantes = require('../../variantes.js');
const Config = require('../config.js');

const DOSSIER_EXPORT = path.resolve(__dirname, '..', 'exports');
const FICHIER_CSV = path.join(DOSSIER_EXPORT, 'products.csv');
const VERSION_API = process.env.SHOPIFY_API_VERSION || '2025-10';
const URL_PUBLIQUE = (process.env.URL_PUBLIQUE || Config.URL_PUBLIQUE || '').replace(/\/$/, '');
const VENDEUR = Config.MARQUE.nom;
const DEVISE = 'XOF';

function handle(texte) { return Variantes.handle(texte); }

function descriptionHtml(parent, valeurs) {
  const produits = parent.conditions
    .map((id) => Moteur.produitParId(id))
    .filter(Boolean);

  const base = produits[0] || {};
  const lignes = [];
  lignes.push('<p>' + (base.resume || '') + '</p>');
  lignes.push('<p><strong>Formats disponibles :</strong> ' +
    valeurs.map((v) => v.libelle + ' — ' + Moteur.formaterFCFA(v.prixTTC) + ' TTC').join(' · ') + '</p>');
  lignes.push('<p><strong>Produit du terroir ivoirien.</strong> Traçabilité par lot, analyse de laboratoire en option, ' +
    'étiquetage à votre marque possible pour les professionnels.</p>');
  lignes.push('<p><strong>Livraison :</strong> expédition depuis notre entrepôt de Boundiali (nord de la Côte d’Ivoire). ' +
    'Boundiali livré par nos soins sous 24 h, Nord ivoirien sous 48 h par UTB/STC, ' +
    'Abidjan et sud sous 3 à 4 jours via nos transporteurs partenaires. ' +
    'Frais de transport à la charge du client, calculés au poids réel.</p>');
  lignes.push('<p><strong>Commande en gros :</strong> minimum ' + Moteur.formaterFCFA(Moteur.MINIMUM_GROS_HT) +
    ' HT. Devis instantané : <a href="' + (URL_PUBLIQUE || '') + '/#devis">configurateur MIENRASSOU SERVICES</a>.</p>');
  return lignes.join('\n');
}

function tagsDe(parent) {
  const tags = [parent.famille, 'cote d ivoire', 'abidjan', 'produit du terroir'];
  if (parent.id === 'miel') tags.push('miel pur', 'miel de savane');
  if (parent.id === 'karite') tags.push('beurre de karite', 'cosmetique naturel');
  if (parent.id === 'mil') tags.push('mil', 'cereale');
  if (parent.id === 'soumbara') tags.push('soumbara', 'nere', 'epice');
  if (parent.id === 'coffrets') tags.push('coffret cadeau', 'cadeau entreprise');
  if (parent.conditions.some((id) => (Moteur.produitParId(id) || {}).gamme === 'gros')) tags.push('vente en gros');
  return tags.join(', ').replace(/\s+/g, ' ').trim();
}

function echapperCSV(valeur) {
  const texte = valeur == null ? '' : String(valeur);
  if (/["\n\r,;]/.test(texte)) return '"' + texte.replace(/"/g, '""') + '"';
  return texte;
}

function construireLignes() {
  const colonnes = [
    'Title', 'URL handle', 'Description', 'Vendor', 'Product category', 'Type', 'Tags',
    'Published on online store', 'Status', 'SKU',
    'Option1 name', 'Option1 value',
    'Price', 'Compare-at price', 'Cost per item', 'Charge tax',
    'Inventory tracker', 'Inventory quantity', 'Continue selling when out of stock',
    'Weight value (grams)', 'Weight unit for display', 'Requires shipping',
    'Fulfillment service', 'Image Src', 'Image position',
    'Collection', 'SEO title', 'SEO description'
  ];
  const lignes = [colonnes];
  let nbVariantes = 0;

  Variantes.PRODUITS.forEach((parent) => {
    const declinaison = Variantes.decliner(Moteur, parent);
    const valeurs = declinaison.valeurs;
    const image = parent.image ? (URL_PUBLIQUE || '') + '/' + parent.image.replace(/^\.?\//, '') : '';
    const collection = valeurs.some((v) => v.gamme === 'gros') ? 'Gros & détail' : parent.famille;

    valeurs.forEach((valeur, index) => {
      const prix = valeur.prixTTC;
      // Prix barré : uniquement sur les formats gros (logique de volume), +12 %.
      const compare = valeur.gamme === 'gros' ? Math.round(prix * 1.12 / 25) * 25 : '';
      const cout = Math.round(valeur.prixHT * 0.68);
      const ligne = [
        index === 0 ? parent.titre : '',
        index === 0 ? parent.handle : '',
        index === 0 ? descriptionHtml(parent, valeurs) : '',
        index === 0 ? VENDEUR : '',
        index === 0 ? 'Food, Beverages & Tobacco > Food Items' : '',
        index === 0 ? parent.famille : '',
        index === 0 ? tagsDe(parent) : '',
        index === 0 ? 'true' : '',
        index === 0 ? 'active' : '',
        valeur.sku,
        declinaison.option,
        valeur.libelle,
        String(prix),
        String(compare),
        String(cout),
        index === 0 ? 'false' : '',       // TVA déjà incluse dans le prix affiché
        index === 0 ? 'shopify' : '',
        String(Moteur.unitesDisponibles(valeur.conditionnement, Moteur.STOCK_INITIAL)),
        index === 0 ? 'deny' : '',
        String(valeur.poidsG),
        'g',
        'true',
        index === 0 ? 'manual' : '',
        index === 0 ? image : '',
        index === 0 ? '1' : '',
        index === 0 ? collection : '',
        index === 0 ? parent.titre + ' — MIENRASSOU SERVICES, Boundiali' : '',
        index === 0 ? (Moteur.produitParId(parent.conditions[0]) || {}).resume.slice(0, 155) : ''
      ];
      lignes.push(ligne.map(echapperCSV));
      nbVariantes += 1;
    });
  });

  return { texte: lignes.map((l) => l.join(',')).join('\r\n') + '\r\n', variantes: nbVariantes, produits: Variantes.PRODUITS.length };
}

function ecrireCSV() {
  fs.mkdirSync(DOSSIER_EXPORT, { recursive: true });
  const resultat = construireLignes();
  fs.writeFileSync(FICHIER_CSV, resultat.texte, 'utf8');
  console.log('CSV Shopify écrit : ' + FICHIER_CSV);
  console.log('  ' + resultat.produits + ' produits, ' + resultat.variantes + ' variantes, devise ' + DEVISE);
  if (!URL_PUBLIQUE) {
    console.log('  ⚠ URL_PUBLIQUE absente : les images resteront relatives et Shopify ne les importera pas.');
    console.log('    Relancez avec URL_PUBLIQUE=https://votre-domaine.ci');
  }
  return { fichier: FICHIER_CSV, produits: resultat.produits, variantes: resultat.variantes, csv: resultat.texte };
}

// ---------------------------------------------------------------------------
// API Admin Shopify
// ---------------------------------------------------------------------------

function configurationApi() {
  return {
    boutique: String(process.env.SHOPIFY_SHOP || '').trim().replace(/^https?:\/\//, '').replace(/\/$/, ''),
    jeton: String(process.env.SHOPIFY_TOKEN || '').trim(),
    version: VERSION_API
  };
}

async function graphql(requete, variables) {
  const { boutique, jeton, version } = configurationApi();
  if (!boutique || !jeton) throw new Error('SHOPIFY_SHOP et SHOPIFY_TOKEN sont requis.');
  const reponse = await fetch('https://' + boutique + '/admin/api/' + version + '/graphql.json', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Shopify-Access-Token': jeton },
    body: JSON.stringify({ query: requete, variables: variables || {} })
  });
  const corps = await reponse.json().catch(() => ({}));
  if (!reponse.ok) throw new Error('API Shopify HTTP ' + reponse.status + ' — vérifiez le domaine et le jeton.');
  if (corps.errors) {
    const messages = Array.isArray(corps.errors) ? corps.errors.map((e) => e.message).join(' ; ') : String(corps.errors);
    throw new Error('API Shopify : ' + messages);
  }
  return corps.data;
}

async function verifierBoutique() {
  const donnees = await graphql('query Boutique { shop { name myshopifyDomain currencyCode } }');
  const handles = new Set();
  let curseur = null;
  for (let page = 0; page < 20; page++) {
    const d = await graphql(
      'query Produits($apres: String) { products(first: 250, after: $apres) { pageInfo { hasNextPage endCursor } edges { node { handle } } } }',
      { apres: curseur }
    );
    d.products.edges.forEach((e) => handles.add(e.node.handle));
    if (!d.products.pageInfo.hasNextPage) break;
    curseur = d.products.pageInfo.endCursor;
  }
  const attendus = Variantes.PRODUITS.map((p) => p.handle);
  return {
    boutique: donnees.shop,
    produitsExistants: handles.size,
    presents: attendus.filter((h) => handles.has(h)),
    absents: attendus.filter((h) => !handles.has(h)),
    attendus: attendus.length
  };
}

async function creerProduits() {
  const rapport = await verifierBoutique();
  const resultats = [];
  const aCreer = Variantes.PRODUITS.filter((p) => rapport.absents.indexOf(p.handle) >= 0);
  for (const parent of aCreer) {
    const declinaison = Variantes.decliner(Moteur, parent);
    const mutation = 'mutation Creer($produit: ProductCreateInput!) { productCreate(product: $produit) { product { id handle } userErrors { field message } } }';
    const variables = {
      produit: {
        title: parent.titre,
        handle: parent.handle,
        descriptionHtml: descriptionHtml(parent, declinaison.valeurs),
        vendor: VENDEUR,
        productType: parent.famille,
        status: 'ACTIVE',
        tags: tagsDe(parent).split(',').map((t) => t.trim()),
        productOptions: [{ name: declinaison.option, values: declinaison.valeurs.map((v) => ({ name: v.libelle })) }],
        variants: declinaison.valeurs.map((v) => ({
          optionValues: [{ name: v.libelle, optionName: declinaison.option }],
          price: String(v.prixTTC),
          sku: v.sku,
          inventoryItem: {
            tracked: true,
            measurement: { weight: { value: v.poidsG, unit: 'GRAMS' } }
          }
        }))
      }
    };
    try {
      const d = await graphql(mutation, variables);
      const erreurs = (d.productCreate && d.productCreate.userErrors) || [];
      resultats.push(erreurs.length
        ? { produit: parent.titre, ok: false, erreurs: erreurs.map((e) => e.message) }
        : { produit: parent.titre, ok: true, id: d.productCreate.product.id });
    } catch (e) {
      resultats.push({ produit: parent.titre, ok: false, erreurs: [e.message] });
    }
  }
  return resultats;
}

module.exports = {
  construireLignes,
  ecrireCSV,
  descriptionHtml,
  graphql,
  verifierBoutique,
  creerProduits,
  configurationApi
};

if (require.main === module) {
  const args = process.argv.slice(2);
  (async () => {
    ecrireCSV();
    if (args.includes('--verifier') || args.includes('--creer')) {
      try {
        const rapport = await verifierBoutique();
        console.log('\nBoutique : ' + rapport.boutique.name + ' (' + rapport.boutique.myshopifyDomain + ', ' + rapport.boutique.currencyCode + ')');
        console.log('Produits déjà en ligne : ' + rapport.produitsExistants + ' / attendus ' + rapport.attendus);
        if (rapport.absents.length) console.log('À créer : ' + rapport.absents.join(', '));
        if (args.includes('--creer')) {
          const resultats = await creerProduits();
          resultats.forEach((r) => console.log((r.ok ? '✓ ' : '✗ ') + r.produit + (r.ok ? '' : ' — ' + r.erreurs.join(' ; '))));
        }
      } catch (e) {
        console.error('\n' + e.message);
        console.error('Renseignez SHOPIFY_SHOP et SHOPIFY_TOKEN (read_products, write_products) puis relancez.');
        process.exitCode = 1;
      }
    }
  })();
}

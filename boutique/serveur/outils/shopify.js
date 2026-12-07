#!/usr/bin/env node
/**
 * Générateur Shopify — Atelier SIGNAL
 * -----------------------------------
 * Produit un fichier products.csv au format d’import officiel Shopify
 * (un produit = une ligne par variante), à partir du moteur de prix.
 *
 *   node boutique/serveur/outils/shopify.js
 *      → écrit boutique/serveur/exports/products.csv
 *
 *   node boutique/serveur/outils/shopify.js --verifier
 *      → interroge l’API Admin (variables SHOPIFY_SHOP et SHOPIFY_TOKEN)
 *        et indique quels produits existent déjà
 *
 *   node boutique/serveur/outils/shopify.js --creer
 *      → crée les produits manquants via l’API GraphQL Admin
 *        (nécessite le scope write_products)
 *
 * Variables d’environnement :
 *   SHOPIFY_SHOP=boutique.myshopify.com
 *   SHOPIFY_TOKEN=shpat_…            (jamais commité, jamais envoyé au navigateur)
 *   SHOPIFY_API_VERSION=2025-10      (optionnel)
 *   URL_PUBLIQUE=https://votre-domaine.ci  (pour les URL absolues des images)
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

const VENDEUR = Config.ATELIER.nom;
const DEVISE = 'XOF';

const tvaTtc = Variantes.ttc;
const handle = Variantes.handle;

function variantesDe(produit) {
  return Variantes.decliner(Moteur, produit);
}

// ---------------------------------------------------------------------------
// Génération CSV
// ---------------------------------------------------------------------------

function tagsDe(produit) {
  const brut = [produit.famille, 'abidjan', 'cote-divoire', produit.mode === 'surface' ? 'impression-grand-format' : '']
    .join(',');
  return handle(brut.replace(/,/g, ' ')).split('-').filter(Boolean).length
    ? brut.split(',').map((t) => handle(t).replace(/-/g, ' ').trim()).filter(Boolean).join(', ')
    : 'impression';
}

function descriptionHtml(produit) {
  const lignes = [];
  lignes.push('<p>' + produit.resume + '</p>');
  lignes.push('<p><strong>Prix à partir de :</strong> ' + Moteur.formaterFCFA(
    produit.mode === 'forfait' ? produit.prix : tvaTtc(produit.prix * (produit.mode === 'surface' ? produit.minMesure : 1))
  ) + ' TTC — autres dimensions sur devis.</p>');
  lignes.push('<p><strong>Délai atelier :</strong> ' + produit.delaiJours + ' jour(s) ouvrés après validation de la maquette.<br>' +
    '<strong>Minimum de commande :</strong> ' + Moteur.formaterFCFA(Moteur.MINIMUM_HT) + ' HT hors livraison.<br>' +
    '<strong>Livraison :</strong> Abidjan sous 48 h après production, intérieur du pays sur devis.</p>');
  if ((produit.options || []).length) {
    lignes.push('<p><strong>Options disponibles :</strong> ' +
      produit.options.map((id) => Moteur.OPTIONS[id]).filter(Boolean).map((o) => o.nom).join(' · ') +
      '. À choisir dans le configurateur de devis.</p>');
  }
  lignes.push('<p>Devis instantané et dimensions libres : <a href="' + (URL_PUBLIQUE || '') + '/#devis">configurateur Atelier SIGNAL</a>.</p>');
  return lignes.join('\n');
}

function echapperCSV(valeur) {
  const texte = valeur == null ? '' : String(valeur);
  if (/["\n\r,;]/.test(texte)) return '"' + texte.replace(/"/g, '""') + '"';
  return texte;
}

function construireLignes() {
  const colonnes = [
    'Title', 'URL handle', 'Description', 'Vendor', 'Type', 'Tags',
    'Published on online store', 'Status', 'SKU',
    'Option1 name', 'Option1 value',
    'Price', 'Compare-at price',
    'Image Src', 'Image position',
    'Variant Inventory Qty', 'Variant Inventory Policy',
    'Collection', 'SEO title', 'SEO description',
    'Cost per item', 'Google Shopping / Google Product Category'
  ];
  const lignes = [colonnes];

  Moteur.CATALOGUE.forEach((produit) => {
    const variante = variantesDe(produit);
    if (!variante) return;
    const valeurs = variante.valeurs;
    const image = produit.image ? (URL_PUBLIQUE || '') + '/' + produit.image.replace(/^\.?\//, '') : '';

    valeurs.forEach((valeur, index) => {
      const libelle = valeur.libelle;
      const prixHT = valeur.prixHT;
      const prix = valeur.prixTTC;
      const compare = Math.round(prix * 1.15 / 500) * 500;
      const sku = 'SIG-' + produit.id.toUpperCase().replace(/-/g, '_') + '-' + (index + 1);
      const ligne = [
        index === 0 ? produit.nom : '',
        index === 0 ? handle(produit.nom) : '',
        index === 0 ? descriptionHtml(produit) : '',
        index === 0 ? VENDEUR : '',
        index === 0 ? produit.famille : '',
        index === 0 ? tagsDe(produit) : '',
        index === 0 ? 'true' : '',
        index === 0 ? 'active' : '',
        sku,
        variante.option,
        libelle,
        String(prix),
        String(compare),
        index === 0 ? image : '',
        index === 0 ? '1' : '',
        index === 0 ? '50' : '',
        index === 0 ? 'continue' : '',
        index === 0 ? produit.famille : '',
        index === 0 ? produit.nom + ' — Atelier SIGNAL Abidjan' : '',
        index === 0 ? produit.resume.slice(0, 155) : '',
        index === 0 ? String(Math.round(prixHT * 0.62)) : '',
        index === 0 ? 'Business & Industrial > Signage' : ''
      ];
      lignes.push(ligne.map(echapperCSV));
    });
  });

  return lignes.map((l) => l.join(',')).join('\r\n') + '\r\n';
}

function ecrireCSV() {
  fs.mkdirSync(DOSSIER_EXPORT, { recursive: true });
  const csv = construireLignes();
  fs.writeFileSync(FICHIER_CSV, csv, 'utf8');
  const nbProduits = Moteur.CATALOGUE.filter((p) => Variantes.aDeclinaisons(p.id)).length;
  const nbLignes = csv.trim().split('\r\n').length - 1;
  console.log('CSV Shopify écrit : ' + FICHIER_CSV);
  console.log('  ' + nbProduits + ' produits, ' + nbLignes + ' variantes, devise ' + DEVISE);
  if (!URL_PUBLIQUE) {
    console.log('  ⚠ URL_PUBLIQUE absente : les images seront relatives et Shopify ne les téléchargera pas.');
    console.log('    Relancez avec URL_PUBLIQUE=https://votre-domaine.ci pour obtenir des URL absolues.');
  }
  return { fichier: FICHIER_CSV, produits: nbProduits, variantes: nbLignes, csv };
}

// ---------------------------------------------------------------------------
// API Admin Shopify (GraphQL)
// ---------------------------------------------------------------------------

function configurationApi() {
  const boutique = String(process.env.SHOPIFY_SHOP || '').trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
  const jeton = String(process.env.SHOPIFY_TOKEN || '').trim();
  return { boutique, jeton, version: VERSION_API };
}

async function graphql(requete, variables) {
  const { boutique, jeton, version } = configurationApi();
  if (!boutique || !jeton) {
    throw new Error('SHOPIFY_SHOP et SHOPIFY_TOKEN sont requis.');
  }
  const reponse = await fetch('https://' + boutique + '/admin/api/' + version + '/graphql.json', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Access-Token': jeton
    },
    body: JSON.stringify({ query: requete, variables: variables || {} })
  });
  const corps = await reponse.json().catch(() => ({}));
  if (!reponse.ok) {
    throw new Error('API Shopify HTTP ' + reponse.status + ' — vérifiez le domaine, le jeton et les scopes.');
  }
  if (corps.errors) {
    const messages = Array.isArray(corps.errors) ? corps.errors.map((e) => e.message).join(' ; ') : String(corps.errors);
    throw new Error('API Shopify : ' + messages);
  }
  return corps.data;
}

async function verifierBoutique() {
  const donnees = await graphql('query Boutique { shop { name myshopifyDomain currencyCode primaryDomain { url } } }');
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
  const attendus = Moteur.CATALOGUE.filter((p) => Variantes.aDeclinaisons(p.id)).map((p) => handle(p.nom));
  const presents = attendus.filter((h) => handles.has(h));
  const absents = attendus.filter((h) => !handles.has(h));
  return {
    boutique: donnees.shop,
    produitsExistants: handles.size,
    attendus: attendus.length,
    presents,
    absents
  };
}

async function creerProduits() {
  const rapport = await verifierBoutique();
  const aCreer = Moteur.CATALOGUE.filter((p) => Variantes.aDeclinaisons(p.id) && rapport.absents.indexOf(handle(p.nom)) >= 0);
  const resultats = [];
  for (const produit of aCreer) {
    const variante = variantesDe(produit);
    const valeurs = variante.valeurs;
    const entrees = valeurs.map((valeur, index) => ({
      optionValues: [{ name: valeur.libelle, optionName: variante.option }],
      price: String(valeur.prixTTC),
      sku: 'SIG-' + produit.id.toUpperCase().replace(/-/g, '_') + '-' + (index + 1),
      inventoryItem: { tracked: false, cost: String(Math.round(valeur.prixHT * 0.62)) }
    }));
    const mutation = 'mutation Creer($produit: ProductCreateInput!) { productCreate(product: $produit) { product { id handle title } userErrors { field message } } }';
    const variables = {
      produit: {
        title: produit.nom,
        handle: handle(produit.nom),
        descriptionHtml: descriptionHtml(produit),
        vendor: VENDEUR,
        productType: produit.famille,
        status: 'ACTIVE',
        tags: [produit.famille, 'abidjan', 'cote-divoire'],
        productOptions: [{ name: variante.option, values: valeurs.map((v) => ({ name: v.libelle })) }],
        variants: entrees
      }
    };
    try {
      const d = await graphql(mutation, variables);
      const erreurs = (d.productCreate && d.productCreate.userErrors) || [];
      if (erreurs.length) resultats.push({ produit: produit.nom, ok: false, erreurs: erreurs.map((e) => e.message) });
      else resultats.push({ produit: produit.nom, ok: true, id: d.productCreate.product.id });
    } catch (e) {
      resultats.push({ produit: produit.nom, ok: false, erreurs: [e.message] });
    }
  }
  return resultats;
}

module.exports = {
  construireLignes,
  ecrireCSV,
  handle,
  tvaTtc,
  graphql,
  verifierBoutique,
  creerProduits,
  configurationApi
};

if (require.main === module) {
  const args = process.argv.slice(2);
  (async () => {
    ecrireCSV();
    if (args.indexOf('--verifier') >= 0 || args.indexOf('--creer') >= 0) {
      try {
        const rapport = await verifierBoutique();
        console.log('\nBoutique : ' + rapport.boutique.name + ' (' + rapport.boutique.myshopifyDomain + ', ' + rapport.boutique.currencyCode + ')');
        console.log('Produits déjà en ligne : ' + rapport.produitsExistants + ' / attendus ' + rapport.attendus);
        if (rapport.absents.length) console.log('À importer : ' + rapport.absents.join(', '));
        if (args.indexOf('--creer') >= 0) {
          const resultats = await creerProduits();
          resultats.forEach((r) => console.log((r.ok ? '✓ ' : '✗ ') + r.produit + (r.ok ? '' : ' — ' + r.erreurs.join(' ; '))));
        }
      } catch (e) {
        console.error('\n' + e.message);
        console.error('Renseignez SHOPIFY_SHOP, SHOPIFY_TOKEN (scope read_products' +
          (args.indexOf('--creer') >= 0 ? ', write_products' : '') + ') puis relancez.');
        process.exitCode = 1;
      }
    }
  })();
}

/**
 * Déclinaisons vendables pour Shopify — MIENRASSOU SERVICES
 * ---------------------------------------------------
 * Shopify ne vend pas au kilo : chaque conditionnement (500 g, 1 kg, 5 L…)
 * devient donc une variante d’un produit parent (Karité, Miel, Mil, Soumbara),
 * avec son prix TTC, son SKU et son poids réel pour le calcul du port.
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrique();
  } else {
    racine.VariantesMienrassou = fabrique();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** Regroupement des conditionnements par produit Shopify + ordre d’affichage. */
  var PRODUITS = [
    {
      id: 'karite',
      titre: 'Beurre de karité pur',
      famille: 'Karité',
      handle: 'beurre-de-karite-pur',
      image: 'assets/img/beurre-karite.jpg',
      conditions: ['karite-brut-500g', 'karite-brut-1kg', 'karite-brut-2kg', 'karite-raffine-1kg', 'karite-sac-25kg']
    },
    {
      id: 'miel',
      titre: 'Miel de savane 100 % pur',
      famille: 'Miel',
      handle: 'miel-de-savane-pur',
      image: 'assets/img/miel-savane.jpg',
      conditions: ['miel-250g', 'miel-500g', 'miel-1l', 'miel-5l', 'miel-25l']
    },
    {
      id: 'mil',
      titre: 'Mil de Côte d’Ivoire',
      famille: 'Mil',
      handle: 'mil-de-cote-divoire',
      image: 'assets/img/mil.jpg',
      conditions: ['mil-1kg', 'mil-5kg', 'mil-sac-50kg', 'farine-mil-1kg']
    },
    {
      id: 'soumbara',
      titre: 'Soumbara naturel (néré)',
      famille: 'Soumbara',
      handle: 'soumbara-naturel',
      image: 'assets/img/soumbara.jpg',
      conditions: ['soumbara-100g', 'soumbara-250g', 'soumbara-1kg', 'soumbara-sac-20kg']
    },
    {
      id: 'huile-rouge',
      titre: 'Huile rouge de palme',
      famille: 'Huile rouge',
      handle: 'huile-rouge-de-palme',
      image: 'assets/img/huile-rouge.jpg',
      conditions: ['huile-rouge-1l', 'huile-rouge-5l', 'huile-rouge-25l']
    },
    {
      id: 'savon-noir',
      titre: 'Savon noir traditionnel',
      famille: 'Savon noir',
      handle: 'savon-noir-traditionnel',
      image: 'assets/img/savon-noir.jpg',
      conditions: ['savon-noir-500g', 'savon-noir-1kg', 'savon-noir-carton-20kg']
    },
    {
      id: 'coffrets',
      titre: 'Coffrets cadeaux du terroir',
      famille: 'Coffrets',
      handle: 'coffrets-cadeaux-terroir',
      image: 'assets/img/coffret.jpg',
      conditions: ['coffret-decouverte', 'coffret-entreprise']
    }
  ];

  /** Poids d’expédition en grammes (produit + emballage). */
  var EMBALLAGE = {
    'karite-brut-500g': 620, 'karite-brut-1kg': 1150, 'karite-brut-2kg': 2250,
    'karite-raffine-1kg': 1150, 'karite-sac-25kg': 26500,
    'miel-250g': 480, 'miel-500g': 830, 'miel-1l': 1600, 'miel-5l': 5800, 'miel-25l': 27500,
    'mil-1kg': 1050, 'mil-5kg': 5200, 'mil-sac-50kg': 51000, 'farine-mil-1kg': 1050,
    'soumbara-100g': 160, 'soumbara-250g': 330, 'soumbara-1kg': 1120, 'soumbara-sac-20kg': 20800,
    'coffret-decouverte': 1800, 'coffret-entreprise': 3600,
    'huile-rouge-1l': 1150, 'huile-rouge-5l': 5350, 'huile-rouge-25l': 26100,
    'savon-noir-500g': 540, 'savon-noir-1kg': 1060, 'savon-noir-carton-20kg': 20800
  };

  function sku(conditionnementId) {
    return 'MS-' + String(conditionnementId).toUpperCase().replace(/-/g, '_');
  }

  function handle(texte) {
    return String(texte).toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  function libelleConditionnement(M, id) {
    var p = M.produitParId(id);
    if (!p) return id;
    if (p.mode === 'poids') {
      return p.cond >= 1000 ? (p.cond / 1000) + ' kg' : p.cond + ' g';
    }
    if (p.mode === 'volume') {
      return p.cond >= 1000 ? (p.cond / 1000) + ' L' : p.cond + ' ml';
    }
    if (p.unit === 'coffret') {
      return id.indexOf('entreprise') >= 0 ? 'Coffret entreprise' : 'Coffret découverte';
    }
    return p.unit || 'unité';
  }

  /** Précision ajoutée seulement quand deux conditionnements ont le même poids. */
  var QUALIFICATIF = {
    'karite-brut-500g': 'brut',
    'karite-brut-1kg': 'brut',
    'karite-brut-2kg': 'brut',
    'karite-raffine-1kg': 'raffiné',
    'mil-1kg': 'grains',
    'mil-5kg': 'grains',
    'mil-sac-50kg': 'grains',
    'farine-mil-1kg': 'farine'
  };

  /** Cale le libellé d’un conditionnement avec la gamme (gros/détail). */
  function suffixeGamme(p) {
    return p.gamme === 'gros' ? ' — gros' : '';
  }

  /** Rend chaque libellé unique à l’intérieur d’un produit Shopify. */
  function desambiguiser(valeurs) {
    var comptes = {};
    valeurs.forEach(function (v) {
      comptes[v.libelle] = (comptes[v.libelle] || 0) + 1;
    });
    valeurs.forEach(function (v) {
      if (comptes[v.libelle] > 1) {
        var precision = QUALIFICATIF[v.conditionnement];
        if (precision) {
          v.libelle = v.libelle.replace(/ — gros$/, '') + ' — ' + precision + (v.gamme === 'gros' ? ' (gros)' : '');
        }
      }
    });
    return valeurs;
  }

  /**
   * Déclinaisons calculées d’un produit Shopify.
   * @returns {{ option:string, valeurs:Array, image:string, produit:string }}
   */
  function decliner(M, produitShopify) {
    var valeurs = [];
    for (var i = 0; i < produitShopify.conditions.length; i++) {
      var id = produitShopify.conditions[i];
      var p = M.produitParId(id);
      if (!p) continue;
      var ligne = M.calculerLigne({ produit: id, quantite: 1 });
      if (ligne.erreurs) continue;
      var texte = libelleConditionnement(M, id);
      valeurs.push({
        conditionnement: id,
        libelle: texte + suffixeGamme(p),
        prixHT: ligne.totalLigneHT,
        prixTTC: M.prixTTC(ligne.totalLigneHT),
        sku: sku(id),
        poidsG: EMBALLAGE[id] || 1000,
        gamme: p.gamme,
        delaiJours: p.delaiJours
      });
    }
    return {
      option: 'Conditionnement',
      valeurs: desambiguiser(valeurs),
      image: produitShopify.image,
      produit: produitShopify.titre
    };
  }

  function produitShopifyParId(id) {
    for (var i = 0; i < PRODUITS.length; i++) if (PRODUITS[i].id === id) return PRODUITS[i];
    return null;
  }

  function produitShopifyDeConditionnement(idConditionnement) {
    for (var i = 0; i < PRODUITS.length; i++) {
      if (PRODUITS[i].conditions.indexOf(idConditionnement) >= 0) return PRODUITS[i];
    }
    return null;
  }

  /** Déclinaisons d’un conditionnement recherché par identifiant (vitrine). */
  function variante(M, idConditionnement) {
    var parent = produitShopifyDeConditionnement(idConditionnement);
    if (!parent) return null;
    var d = decliner(M, parent);
    for (var i = 0; i < d.valeurs.length; i++) {
      if (d.valeurs[i].conditionnement === idConditionnement) return d.valeurs[i];
    }
    return null;
  }

  return {
    PRODUITS: PRODUITS,
    EMBALLAGE: EMBALLAGE,
    sku: sku,
    handle: handle,
    libelleConditionnement: libelleConditionnement,
    decliner: decliner,
    produitShopifyParId: produitShopifyParId,
    produitShopifyDeConditionnement: produitShopifyDeConditionnement,
    variante: variante
  };
});

/**
 * Moteur de tarification — MIENRASSOU SERVICES
 * -------------------------------------
 * Karité, miel, mil et soumbara, en gros et au détail.
 * Source de vérité unique utilisée par le site, la vitrine, le serveur, le CSV
 * Shopify et les tests.
 *
 * Les prix ci-dessous s’appuient sur les ordres de grandeur du marché ivoirien
 * (2026) : mil ~500 F/kg (OCPV-CI), amandes de karité bord champ 250–350 F/kg,
 * beurre de karité artisanal 2 000–4 500 F/kg, miel pur 2 500–3 500 F/litre,
 * soumbala ~4 000 F/kg. Ils restent À VALIDER avec les coûts réels de
 * l’entreprise (sac, transport, conditionnement, pertes).
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrique();
  } else {
    racine.MoteurMienrassou = fabrique();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var TVA_TAUX = 0.18;              // TVA Côte d’Ivoire, ajoutée aux prix HT
  var MINIMUM_DETAIL_HT = 5000;     // minimum de commande au détail (HT, hors livraison)
  var MINIMUM_GROS_HT = 85000;      // minimum de commande en gros (HT, hors livraison)
  /**
   * LOGISTIQUE MIENRASSOU SERVICES
   * - Boundiali et alentours : livraison assurée par l’entreprise, au poids.
   * - Nord ivoirien : expédition par car (UTB, STC, Nour), au poids.
   * - Abidjan, sud et autres régions : le tarif du transporteur dépend de la
   *   VALEUR de la marchandise expédiée (3 000 à 15 000 F constatés).
   *   On applique donc un barème par tranches de valeur marchande HT.
   * - Les frais restent TOUJOURS à la charge du client. Aucun franco.
   */
  var LOGISTIQUE = {
    livreurLocal: 'Livraison assurée par MIENRASSOU SERVICES',
    partenaires: ['UTB', 'STC', 'Nour Transport', 'Diarra Transport', 'La Poste CI', 'Ivoire Fret Express'],
    regleFrais: 'Frais de transport à la charge du client, sans franco de port.',
    calcul: 'Boundiali et Nord : au poids réel. Abidjan et régions : selon la valeur de la marchandise.'
  };

  /**
   * Zones de livraison. Deux logiques de facturation :
   *   - au poids     : `base` (prise en charge) + `parKg` × poids, plancher `minimum`
   *   - à la valeur  : `tranches` = [[valeurMarchandiseHTMax, prixTransportHT], …]
   * `paquet` = poids maximum par colis (g) ; au-delà, plusieurs colis.
   * `delaiSup` = jours de route en plus du délai de préparation.
   * Barème Abidjan calé sur le constat terrain : 3 000 F pour un petit envoi,
   * 11 000 F jusqu’à 300 000 F de marchandise. Au-delà, +15 % du surplus
   * (le maximum réel constaté chez les compagnies), plafonné à 60 000 F.
   */
  var ZONES = [
    {
      id: 'retrait',
      nom: 'Retrait à l’entrepôt — Boundiali (gratuit)',
      mode: 'aucun',
      base: 0, parKg: 0, minimum: 0, tranches: null,
      paquet: 30000, delaiSup: 0,
      transporteur: 'Retrait sur place'
    },
    {
      id: 'boundiali',
      nom: 'Boundiali ville et alentours (≤ 25 km) — livré par nous',
      mode: 'poids',
      base: 500, parKg: 100, minimum: 1000, tranches: null,
      paquet: 30000, delaiSup: 0,
      transporteur: 'MIENRASSOU SERVICES (livraison directe)'
    },
    {
      id: 'nord',
      nom: 'Nord ivoirien — Korhogo, Ferkessédougou, Odienné, Séguéla, Katiola, Tengréla…',
      mode: 'poids',
      base: 1500, parKg: 100, minimum: 2500, tranches: null,
      paquet: 30000, delaiSup: 1,
      transporteur: 'UTB · STC · Nour Transport'
    },
    {
      id: 'abidjan',
      nom: 'Abidjan et sud forestier — Yamoussoukro, Bouaké, Abidjan…',
      mode: 'valeur',
      base: 0, parKg: 0, minimum: 3000,
      // Certaines compagnies prennent un pourcentage de la valeur (jusqu’à 15 %).
      // On l’applique au-delà du plafond forfaitaire, avec un maximum dur.
      pourcentage: 0.15,
      plafondAbsolu: 60000,
      tranches: [
        [50000, 3000],
        [100000, 5000],
        [200000, 8000],
        [300000, 11000],
        [400000, 15000]
      ],
      paquet: 25000, delaiSup: 2,
      transporteur: 'UTB · STC · La Poste CI'
    },
    {
      id: 'interieur',
      nom: 'Autres régions — San-Pédro, Man, Bondoukou…',
      mode: 'valeur',
      base: 0, parKg: 0, minimum: 4000,
      pourcentage: 0.15,
      plafondAbsolu: 70000,
      tranches: [
        [50000, 4000],
        [100000, 6500],
        [200000, 10000],
        [300000, 14000],
        [400000, 18000]
      ],
      paquet: 25000, delaiSup: 3,
      transporteur: 'UTB · La Poste CI · Diarra Transport'
    }
  ];

  /** Poids d’expédition d’un colis, emballage compris (g). */
  var EMBALLAGE = {
    'karite-brut-500g': 620, 'karite-brut-1kg': 1150, 'karite-brut-2kg': 2200,
    'karite-raffine-1kg': 1150, 'karite-sac-25kg': 25600,
    'miel-250g': 720, 'miel-500g': 1250, 'miel-1l': 1900, 'miel-5l': 6300, 'miel-25l': 27500,
    'mil-1kg': 1080, 'mil-5kg': 5200, 'mil-sac-50kg': 50500, 'farine-mil-1kg': 1080,
    'soumbara-100g': 220, 'soumbara-250g': 400, 'soumbara-1kg': 1150, 'soumbara-sac-20kg': 20600,
    'coffret-decouverte': 1400, 'coffret-entreprise': 2600,
    'huile-rouge-1l': 1150, 'huile-rouge-5l': 5350, 'huile-rouge-25l': 26100,
    'savon-noir-500g': 540, 'savon-noir-1kg': 1060, 'savon-noir-carton-20kg': 20800
  };

  /**
   * Frais de transport.
   *   zoneId    : identifiant de la zone
   *   poidsG    : poids total du panier en grammes (emballage compris)
   *   valeurHT  : valeur marchandise HT du panier (pour les zones au barème)
   * Un envoi trop lourd pour un seul colis est divisé en plusieurs colis.
   */
  function calculerTransport(zoneId, poidsG, valeurHT) {
    var zone = zoneParId(zoneId);
    var poids = Math.max(0, Math.round(Number(poidsG) || 0));
    var valeur = Math.max(0, Math.round(Number(valeurHT) || 0));
    var kg = Math.round(poids / 100) / 10;

    if (zone.mode === 'aucun') {
      return {
        transportHT: 0, zone: zone, poidsKg: kg, colis: 0,
        detail: 'Retrait gratuit à l’entrepôt', mode: 'aucun', tranche: null
      };
    }

    if (zone.mode === 'valeur') {
      var tranche = null;
      for (var i = 0; i < zone.tranches.length; i++) {
        if (valeur <= zone.tranches[i][0]) { tranche = zone.tranches[i]; break; }
      }
      if (!tranche) tranche = zone.tranches[zone.tranches.length - 1];
      var colisValeur = (zone.paquet && poids > zone.paquet) ? Math.ceil(poids / zone.paquet) : 1;
      var transportValeur = Math.max(zone.minimum, tranche[1]);
      var borne = tranche[0] === Infinity ? 'plus de ' + formaterFCFA(zone.tranches[zone.tranches.length - 2][0])
        : 'jusqu’à ' + formaterFCFA(tranche[0]) + ' de marchandise';

      // Au-delà du forfait, certaines compagnies prennent un pourcentage de la
      // valeur (jusqu’à 15 %). On le facture, mais jamais au-delà du plafond absolu.
      // Au-delà du dernier échelon, le transporteur prend un pourcentage du
      // SURPLUS de valeur (et non de la valeur totale) : la facture reste
      // continue, sans saut brutal dès qu’on dépasse le seuil.
      var dernier = zone.tranches[zone.tranches.length - 1];
      var seuilPourcentage = dernier[0];
      var forfaitAuSeuil = dernier[1];
      var partVariable = 0;
      if (zone.pourcentage && valeur > seuilPourcentage) {
        partVariable = Math.round((valeur - seuilPourcentage) * zone.pourcentage);
        transportValeur = Math.min(zone.plafondAbsolu, forfaitAuSeuil + partVariable);
        borne = 'plus de ' + formaterFCFA(seuilPourcentage) + ' → ' + formaterFCFA(forfaitAuSeuil) +
          ' + ' + Math.round(zone.pourcentage * 100) + ' % au-delà (plafond ' + formaterFCFA(zone.plafondAbsolu) + ')';
      }

      return {
        transportHT: transportValeur,
        zone: zone,
        poidsKg: kg,
        colis: colisValeur,
        detail: 'Marchandise ' + borne + ' → ' + formaterFCFA(transportValeur) + ' de transport',
        transporteur: zone.transporteur,
        mode: 'valeur',
        tranche: tranche[0] === Infinity ? null : tranche[0],
        partVariable: partVariable
      };
    }

    // Mode poids (Boundiali et Nord)
    if (poids <= 0) poids = 1000; // garde-fou : un panier vide ne paie pas 0
    kg = Math.round(poids / 100) / 10;
    var colis = Math.max(1, Math.ceil(poids / zone.paquet));
    var poidsParColis = kg / colis;
    var transportHT = colis * zone.base + Math.round(kg * zone.parKg);
    if (transportHT < zone.minimum) transportHT = zone.minimum;
    var detail = colis > 1
      ? colis + ' colis de ' + (Math.round(poidsParColis * 10) / 10) + ' kg — ' + formaterFCFA(zone.base) + '/colis + ' +
        formaterFCFA(zone.parKg) + '/kg'
      : kg + ' kg — ' + formaterFCFA(zone.base) + ' + ' + formaterFCFA(zone.parKg) + '/kg';
    return {
      transportHT: transportHT,
      zone: zone,
      poidsKg: kg,
      colis: colis,
      detail: detail,
      transporteur: zone.transporteur,
      mode: 'poids',
      tranche: null
    };
  }

  /**
   * STOCK RÉEL À L’ENTREPÔT DE BOUNDIALI
   * Plus de 1 000 kg de chaque produit au démarrage. Le stock maître est tenu
   * en unité de base (kg pour les solides, litre pour le miel), puis converti
   * en nombre de conditionnements vendables. Les coffrets se décomptent sur
   * les produits qu’ils contiennent.
   */
  var STOCK_INITIAL_KG = 1000;

  var STOCK_INITIAL = {
    'karite': STOCK_INITIAL_KG,
    'miel': STOCK_INITIAL_KG,
    'mil': STOCK_INITIAL_KG,
    'soumbara': STOCK_INITIAL_KG,
    'huile rouge': STOCK_INITIAL_KG,
    'savon noir': STOCK_INITIAL_KG
  };

  /** Seuil d’alerte : en dessous, le back-office signale un réassort (2 jours). */
  var SEUIL_ALERTE_KG = 150;

  /** Contenu d’un coffret, en kg / litres de produits de base. */
  var CONTENU_COFFRET = {
    // Le coffret entreprise annonce « deux karités, deux miels, mil et soumbara » :
    // 2 × 500 g de karité, 2 × 500 g de miel, 1 kg de mil, 250 g de soumbara.
    'coffret-decouverte': { karite: 0.25, miel: 0.25, mil: 0.5, soumbara: 0.1 },
    'coffret-entreprise': { karite: 1, miel: 1, mil: 1, soumbara: 0.25 }
  };

  /** Quantité de base (kg ou L) consommée par une unité vendue. */
  function quantiteBaseDe(conditionnement) {
    var p = produitParId(conditionnement);
    if (!p) return 0;
    if (p.mode === 'poids' || p.mode === 'volume') return p.cond / 1000;
    if (CONTENU_COFFRET[conditionnement]) {
      var total = 0;
      var contenu = CONTENU_COFFRET[conditionnement];
      Object.keys(contenu).forEach(function (base) { total += contenu[base]; });
      return total;
    }
    return 1;
  }

  /**
   * Clé de stock d’un conditionnement (karite, miel, mil, soumbara).
   * On ne devine pas depuis le libellé : le karité s’appelle « Beurre de
   * karité » et le mil « Mil » ou « Farine de mil » → correspondance explicite.
   */
  function produitBaseDe(conditionnement) {
    var p = produitParId(conditionnement);
    if (!p) return null;
    var famille = String(p.famille || '').toLowerCase();
    if (famille === 'karité' || famille === 'karite') return 'karite';
    if (famille === 'miel') return 'miel';
    if (famille === 'mil') return 'mil';
    if (famille === 'soumbara') return 'soumbara';
    if (famille === 'huile rouge') return 'huile rouge';
    if (famille === 'savon noir') return 'savon noir';
    if (famille === 'coffrets') return 'coffret';
    return null;
  }

  /**
   * Nombre d’unités encore vendables pour un conditionnement, d’après le stock
   * en unité de base. `stockBase` = { karite: kg, miel: L, mil: kg, … }.
   * Retourne Infinity si le produit n’est pas suivi.
   */
  function unitesDisponibles(conditionnement, stockBase) {
    var p = produitParId(conditionnement);
    if (!p) return 0;
    var base = produitBaseDe(conditionnement);
    if (CONTENU_COFFRET[conditionnement]) {
      // Un coffret n’est disponible que si tous ses composants le sont.
      var minimum = Infinity;
      var contenu = CONTENU_COFFRET[conditionnement];
      Object.keys(contenu).forEach(function (k) {
        var dispo = (stockBase[k] == null ? 0 : stockBase[k]) / contenu[k];
        if (dispo < minimum) minimum = dispo;
      });
      return minimum === Infinity ? 0 : Math.floor(minimum);
    }
    if (stockBase[base] == null) return Infinity; // produit non suivi : pas de blocage
    return Math.floor(stockBase[base] / quantiteBaseDe(conditionnement));
  }

  /** Poids d’expédition emballage compris d’un conditionnement (g). */
  function poidsDe(conditionnement) {
    return EMBALLAGE[conditionnement] || 1000;
  }

  /** Options facturables. `mesure` : unite = par unité de ligne, forfait = fixe. */
  var OPTIONS = {
    analyse: { nom: 'Bulletin d’analyse laboratoire (humidité, pureté)', mesure: 'forfait', prix: 25000 },
    boite_carton: { nom: 'Conditionnement renforcé en carton', mesure: 'unite', prix: 1200 },
    etiquette_marque: { nom: 'Étiquetage à votre marque (design + impression)', mesure: 'forfait', prix: 35000 },
    echantillon: { nom: 'Kit d’échantillons (4 produits, ~500 g)', mesure: 'forfait', prix: 8000 },
    poids_palette: { nom: 'Palettisation + filmage pour transport', mesure: 'forfait', prix: 15000 },
    code_lot: { nom: 'Traçabilité : n° de lot + certificat d’origine', mesure: 'forfait', prix: 10000 }
  };

  /**
   * Catalogue.
   *   mode 'poids'   -> facturé au kg (cond = grammes par unité vendue)
   *   mode 'volume'  -> facturé au litre (cond = millilitres par unité)
   *   mode 'unite'   -> facturé à l’unité
   *   gamme 'detail' | 'gros'
   * `prix` est en FCFA HT par kg / litre / unité.
   */
  var CATALOGUE = [
    // ---------------------------------------------------------- KARITÉ
    {
      id: 'karite-brut-500g',
      nom: 'Beurre de karité brut — 500 g',
      produit: 'Beurre de karité',
      famille: 'Karité',
      gamme: 'detail',
      resume: 'Non raffiné, non parfumé, extrait à froid par les coopératives du Nord. Cire d’une couleur ivoire à jaune pâle, odeur de noisette fumée.',
      image: 'assets/img/beurre-karite.jpg',
      mode: 'poids',
      cond: 500,
      prix: 4000,
      paliers: [],
      delaiJours: 2,
      options: ['boite_carton', 'etiquette_marque', 'code_lot'],
      exemple: 'Pot de 500 g',
      populaire: true,
      stock: true
    },
    {
      id: 'karite-brut-1kg',
      nom: 'Beurre de karité brut — 1 kg',
      produit: 'Beurre de karité',
      famille: 'Karité',
      gamme: 'detail',
      resume: 'Le format des familles et des salons de coiffure. Même beurre non raffiné, pot de 1 kg hermétique.',
      image: 'assets/img/beurre-karite.jpg',
      mode: 'poids',
      cond: 1000,
      prix: 3800,
      paliers: [[3, 4], [5, 8]],
      delaiJours: 2,
      options: ['boite_carton', 'etiquette_marque', 'code_lot'],
      exemple: 'Pot de 1 kg',
      stock: true
    },
    {
      id: 'karite-brut-2kg',
      nom: 'Beurre de karité brut — 2 kg',
      produit: 'Beurre de karité',
      famille: 'Karité',
      gamme: 'detail',
      resume: 'Le format des revendeuses de cosmétiques naturels. Seau de 2 kg, plus économique au kilo.',
      image: 'assets/img/beurre-karite.jpg',
      mode: 'poids',
      cond: 2000,
      prix: 3600,
      paliers: [[4, 5], [8, 10]],
      delaiJours: 2,
      options: ['boite_carton', 'code_lot'],
      exemple: 'Seau de 2 kg',
      stock: true
    },
    {
      id: 'karite-raffine-1kg',
      nom: 'Beurre de karité raffiné — 1 kg',
      produit: 'Beurre de karité',
      famille: 'Karité',
      gamme: 'detail',
      resume: 'Filtré et désodorisé, sans odeur, blanc. Pour les crèmes, savons et formules cosmétiques à parfum.',
      image: 'assets/img/beurre-karite.jpg',
      mode: 'poids',
      cond: 1000,
      prix: 4500,
      paliers: [[4, 5], [10, 10]],
      delaiJours: 3,
      options: ['boite_carton', 'code_lot'],
      exemple: 'Pot de 1 kg',
      stock: true
    },
    {
      id: 'karite-sac-25kg',
      nom: 'Beurre de karité — bidon 25 kg (gros)',
      produit: 'Beurre de karité',
      famille: 'Karité',
      gamme: 'gros',
      resume: 'Bidon alimentaire de 25 kg pour savonniers, laboratoires et fabricants de cosmétiques. Remise gros automatique.',
      image: 'assets/img/gros-export.jpg',
      mode: 'poids',
      cond: 25000,
      prix: 3100,
      paliers: [[3, 5], [6, 8], [12, 12]],
      delaiJours: 7,
      options: ['analyse', 'code_lot', 'poids_palette'],
      exemple: '1 bidon = 25 kg',
      stock: true
    },

    // ---------------------------------------------------------- MIEL
    {
      id: 'miel-250g',
      nom: 'Miel de savane — pot 250 g',
      produit: 'Miel de savane',
      famille: 'Miel',
      gamme: 'detail',
      resume: 'Miel pur de savane ivoirienne, non chauffé, filtré. Cristallisation naturelle possible : c’est la preuve qu’il n’est pas coupé.',
      image: 'assets/img/miel-savane.jpg',
      mode: 'volume',
      cond: 250,
      prix: 7000,     // par litre → 250 ml = 1 750 F
      paliers: [],
      delaiJours: 2,
      options: ['boite_carton', 'etiquette_marque', 'echantillon'],
      exemple: 'Pot de 250 g',
      stock: true
    },
    {
      id: 'miel-500g',
      nom: 'Miel de savane — pot 500 g',
      produit: 'Miel de savane',
      famille: 'Miel',
      gamme: 'detail',
      resume: 'Le format du cadeau et du petit-déjeuner. Cuillère en bois offerte à partir de deux pots.',
      image: 'assets/img/miel-savane.jpg',
      mode: 'volume',
      cond: 500,
      prix: 6800,     // 500 ml = 3 400 F
      paliers: [[2, 3], [6, 8]],
      delaiJours: 2,
      options: ['boite_carton', 'etiquette_marque', 'echantillon'],
      exemple: 'Pot de 500 g',
      populaire: true,
      stock: true
    },
    {
      id: 'miel-1l',
      nom: 'Miel de savane — 1 litre',
      produit: 'Miel de savane',
      famille: 'Miel',
      gamme: 'detail',
      resume: 'Le format familial et la référence des revendeurs. Bouteille en verre, bouchon étanche.',
      image: 'assets/img/miel-savane.jpg',
      mode: 'volume',
      cond: 1000,
      prix: 6500,
      paliers: [[4, 5], [10, 10]],
      delaiJours: 2,
      options: ['boite_carton', 'code_lot', 'analyse'],
      exemple: 'Bouteille de 1 L',
      stock: true
    },
    {
      id: 'miel-5l',
      nom: 'Miel de savane — bidon 5 litres (gros)',
      produit: 'Miel de savane',
      famille: 'Miel',
      gamme: 'gros',
      resume: 'Pour les restaurants, pâtisseries, boutiques et revendeurs. Conditionnement alimentaire, traçabilité par lot.',
      image: 'assets/img/miel-savane.jpg',
      mode: 'volume',
      cond: 5000,
      prix: 5200,
      paliers: [[2, 5], [4, 8], [8, 12]],
      delaiJours: 4,
      options: ['analyse', 'code_lot', 'poids_palette'],
      exemple: 'Bidon de 5 L',
      stock: true
    },
    {
      id: 'miel-25l',
      nom: 'Miel de savane — bidon 25 litres',
      produit: 'Miel de savane',
      famille: 'Miel',
      gamme: 'gros',
      resume: 'Volume industriel pour agroalimentaire, brasseries et export. Analyse de laboratoire disponible en option.',
      image: 'assets/img/gros-export.jpg',
      mode: 'volume',
      cond: 25000,
      prix: 4800,
      paliers: [[4, 5], [8, 10]],
      delaiJours: 7,
      options: ['analyse', 'code_lot', 'poids_palette'],
      exemple: '1 bidon = 25 L',
      stock: true
    },

    // ---------------------------------------------------------- MIL
    {
      id: 'mil-1kg',
      nom: 'Mil en grains — sachet 1 kg',
      produit: 'Mil',
      famille: 'Mil',
      gamme: 'detail',
      resume: 'Petit mil de Côte d’Ivoire, bien trié et séché. Pour le dégué, le tô, les couscous et les galettes.',
      image: 'assets/img/mil.jpg',
      mode: 'poids',
      cond: 1000,
      prix: 550,
      paliers: [[4, 4], [10, 8]],
      delaiJours: 2,
      options: ['boite_carton', 'code_lot'],
      exemple: 'Sachet de 1 kg',
      stock: true
    },
    {
      id: 'mil-5kg',
      nom: 'Mil en grains — sachet 5 kg',
      produit: 'Mil',
      famille: 'Mil',
      gamme: 'detail',
      resume: 'Format famille et petit restaurant. Sachet renforcé, doublé, scellé.',
      image: 'assets/img/mil.jpg',
      mode: 'poids',
      cond: 5000,
      prix: 520,
      paliers: [[4, 4], [10, 8]],
      delaiJours: 2,
      options: ['boite_carton', 'code_lot'],
      exemple: 'Sachet de 5 kg',
      stock: true
    },
    {
      id: 'mil-sac-50kg',
      nom: 'Mil en grains — sac 50 kg (gros)',
      produit: 'Mil',
      famille: 'Mil',
      gamme: 'gros',
      resume: 'Sac de jute de 50 kg pour boutiques, cantines, transformateurs et grossistes de marché.',
      image: 'assets/img/gros-export.jpg',
      mode: 'poids',
      cond: 50000,
      prix: 450,
      paliers: [[2, 3], [4, 5], [10, 8]],
      delaiJours: 4,
      options: ['analyse', 'code_lot', 'poids_palette'],
      exemple: '1 sac = 50 kg',
      stock: true
    },
    {
      id: 'farine-mil-1kg',
      nom: 'Farine de mil — sachet 1 kg',
      produit: 'Mil',
      famille: 'Mil',
      gamme: 'detail',
      resume: 'Mil moulu fin, prêt pour le dégué ou la bouillie. Mouture récente, sans ajout.',
      image: 'assets/img/mil.jpg',
      mode: 'poids',
      cond: 1000,
      prix: 650,
      paliers: [[5, 4], [10, 8]],
      delaiJours: 2,
      options: ['boite_carton', 'code_lot'],
      exemple: 'Sachet de 1 kg',
      stock: true
    },

    // ---------------------------------------------------------- SOUMBARA
    {
      id: 'soumbara-100g',
      nom: 'Soumbara naturel — sachet 100 g',
      produit: 'Soumbara',
      famille: 'Soumbara',
      gamme: 'detail',
      resume: 'Néré fermenté et séché, en boules. L’assaisonnement de base du riz gras, du sauce gombo et du tô. Odeur forte, c’est normal.',
      image: 'assets/img/soumbara.jpg',
      mode: 'poids',
      cond: 100,
      prix: 5500,    // par kg → 100 g = 550 F
      paliers: [],
      delaiJours: 2,
      options: ['boite_carton', 'code_lot'],
      exemple: 'Sachet de 100 g',
      stock: true
    },
    {
      id: 'soumbara-250g',
      nom: 'Soumbara naturel — sachet 250 g',
      produit: 'Soumbara',
      famille: 'Soumbara',
      gamme: 'detail',
      resume: 'Le format cuisine de la semaine. Boules calibrées, bien sèches, conservées à l’abri de l’humidité.',
      image: 'assets/img/soumbara.jpg',
      mode: 'poids',
      cond: 250,
      prix: 5200,    // 250 g = 1 300 F
      paliers: [[4, 4], [10, 8]],
      delaiJours: 2,
      options: ['boite_carton', 'code_lot'],
      exemple: 'Sachet de 250 g',
      populaire: true,
      stock: true
    },
    {
      id: 'soumbara-1kg',
      nom: 'Soumbara naturel — 1 kg',
      produit: 'Soumbara',
      famille: 'Soumbara',
      gamme: 'detail',
      resume: 'Pour les restauratrices et les grandes familles. Sachet double épaisseur, scellé.',
      image: 'assets/img/soumbara.jpg',
      mode: 'poids',
      cond: 1000,
      prix: 4800,
      paliers: [[5, 5], [10, 9]],
      delaiJours: 2,
      options: ['boite_carton', 'code_lot'],
      exemple: 'Sachet de 1 kg',
      stock: true
    },
    {
      id: 'soumbara-sac-20kg',
      nom: 'Soumbara — carton 20 kg (gros)',
      produit: 'Soumbara',
      famille: 'Soumbara',
      gamme: 'gros',
      resume: 'Pour grossistes, boutiques de quartier et export vers la diaspora. Produit séché, conservation longue.',
      image: 'assets/img/gros-export.jpg',
      mode: 'poids',
      cond: 20000,
      prix: 4200,
      paliers: [[3, 4], [6, 7], [12, 10]],
      delaiJours: 7,
      options: ['analyse', 'code_lot', 'poids_palette'],
      exemple: '1 carton = 20 kg',
      stock: true
    },

    // ---------------------------------------------------------- COFFRET
    // ---------------------------------------------------------- HUILE ROUGE
    {
      id: 'huile-rouge-1l',
      nom: 'Huile rouge de palme — bouteille 1 L',
      produit: 'Huile rouge',
      famille: 'Huile rouge',
      gamme: 'detail',
      resume: 'Huile de palme rouge, non raffinée, pressée en Côte d’Ivoire. Goût franc et couleur profonde : la base du sauce graine et des plats de fête.',
      image: 'assets/img/huile-rouge.jpg',
      mode: 'volume',
      cond: 1000,
      prix: 2600,    // par litre
      delaiJours: 2,
      options: ['code_lot'],
      exemple: '1 bouteille de 1 L',
      stock: true
    },
    {
      id: 'huile-rouge-5l',
      nom: 'Huile rouge de palme — bidon 5 L',
      produit: 'Huile rouge',
      famille: 'Huile rouge',
      gamme: 'detail',
      resume: 'Le format familial et revendeur : cinq litres d’huile rouge non raffinée, bidon alimentaire scellé.',
      image: 'assets/img/huile-rouge.jpg',
      mode: 'volume',
      cond: 5000,
      prix: 2400,    // par litre → bidon 5 L = 12 000 F
      paliers: [[10, 5], [25, 10], [50, 15]],
      delaiJours: 2,
      options: ['boite_carton', 'code_lot'],
      exemple: '1 bidon de 5 L',
      stock: true
    },
    {
      id: 'huile-rouge-25l',
      nom: 'Huile rouge de palme — bidon 25 L (gros)',
      produit: 'Huile rouge',
      famille: 'Huile rouge',
      gamme: 'gros',
      resume: 'Bidon de 25 litres pour restaurants, revendeurs et fabricants de savon. Pressée à la commande, livrée scellée.',
      image: 'assets/img/huile-rouge.jpg',
      mode: 'volume',
      cond: 25000,
      prix: 2000,    // par litre → bidon 25 L = 50 000 F
      paliers: [[10, 5], [25, 10], [50, 15]],
      delaiJours: 3,
      options: ['analyse', 'code_lot', 'poids_palette'],
      exemple: '1 bidon de 25 L',
      stock: true
    },

    // ---------------------------------------------------------- SAVON NOIR
    {
      id: 'savon-noir-500g',
      nom: 'Savon noir traditionnel — pain 500 g',
      produit: 'Savon noir',
      famille: 'Savon noir',
      gamme: 'detail',
      resume: 'Savon noir artisanal à base de cendres végétales et d’huile de palme. Nettoie, purifie et adoucit la peau. Le format d’essai.',
      image: 'assets/img/savon-noir.jpg',
      mode: 'poids',
      cond: 500,
      prix: 3800,    // par kg → pain 500 g = 1 900 F
      paliers: [[10, 5], [25, 10]],
      delaiJours: 3,
      options: ['boite_carton', 'code_lot'],
      exemple: '1 pain de 500 g',
      stock: true
    },
    {
      id: 'savon-noir-1kg',
      nom: 'Savon noir traditionnel — pain 1 kg',
      produit: 'Savon noir',
      famille: 'Savon noir',
      gamme: 'detail',
      resume: 'Le pain d’un kilo, format des familles et des salons de soin. Mousse généreuse, parfum de cendre et d’huile de palme.',
      image: 'assets/img/savon-noir.jpg',
      mode: 'poids',
      cond: 1000,
      prix: 3500,    // par kg
      paliers: [[10, 5], [25, 10], [50, 15]],
      delaiJours: 3,
      options: ['boite_carton', 'etiquette_marque', 'code_lot'],
      exemple: '1 pain de 1 kg',
      stock: true
    },
    {
      id: 'savon-noir-carton-20kg',
      nom: 'Savon noir — carton 20 kg (gros)',
      produit: 'Savon noir',
      famille: 'Savon noir',
      gamme: 'gros',
      resume: 'Vingt kilos en pains de 1 kg, pour revendeurs sur les marchés et boutiques de quartier. Étiquetage à votre marque possible.',
      image: 'assets/img/savon-noir.jpg',
      mode: 'poids',
      cond: 20000,
      prix: 3000,    // par kg → carton 20 kg = 60 000 F
      paliers: [[10, 5], [25, 10]],
      delaiJours: 4,
      options: ['analyse', 'code_lot', 'etiquette_marque'],
      exemple: '1 carton de 20 kg',
      stock: true
    },

    {
      id: 'coffret-decouverte',
      nom: 'Coffret découverte — 4 produits',
      produit: 'Coffret',
      famille: 'Coffrets',
      gamme: 'detail',
      resume: 'Karité 250 g, miel 250 g, farine de mil 500 g, soumbara 100 g. Le cadeau d’entreprise qui parle du terroir.',
      image: 'assets/img/coffret.jpg',
      mode: 'unite',
      unit: 'coffret',
      prix: 12000,
      paliers: [[5, 5], [10, 10], [25, 15]],
      delaiJours: 3,
      options: ['etiquette_marque', 'boite_carton'],
      exemple: '1 coffret',
      populaire: true,
      stock: true
    },
    {
      id: 'coffret-entreprise',
      nom: 'Coffret entreprise — 6 produits à votre marque',
      produit: 'Coffret',
      famille: 'Coffrets',
      gamme: 'detail',
      resume: 'Deux karités, deux miels, mil et soumbara, dans un coffret bois avec votre logo. Idéal fin d’année et accueil de partenaires.',
      image: 'assets/img/coffret.jpg',
      mode: 'unite',
      unit: 'coffret',
      prix: 25000,
      paliers: [[10, 5], [25, 10], [50, 15]],
      delaiJours: 10,
      options: ['etiquette_marque', 'boite_carton'],
      exemple: '1 coffret',
      stock: true
    }
  ];

  // ---------------------------------------------------------------------------
  // Utilitaires
  // ---------------------------------------------------------------------------

  var fmtNombre = function (n, decimales) {
    var d = typeof decimales === 'number' ? decimales : 0;
    var s = Number(n).toFixed(d);
    var parties = s.split('.');
    var entiere = parties[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return parties[1] ? entiere + ',' + parties[1] : entiere;
  };

  function formaterFCFA(n) {
    return fmtNombre(Math.round(n)) + ' FCFA';
  }

  function arrondi(n) { return Math.round(n); }

  /** Prix public TTC à partir d’un prix HT, arrondi au multiple de 25 F. */
  function prixTTC(prixHT) {
    return Math.round(prixHT * (1 + TVA_TAUX) / 25) * 25;
  }

  function produitParId(id) {
    for (var i = 0; i < CATALOGUE.length; i++) {
      if (CATALOGUE[i].id === id) return CATALOGUE[i];
    }
    return null;
  }

  function zoneParId(id) {
    for (var i = 0; i < ZONES.length; i++) {
      if (ZONES[i].id === id) return ZONES[i];
    }
    return ZONES[1]; // Boundiali ville par défaut
  }

  function optionsPourGamme(produit) {
    var base = produit.options || [];
    if (produit.gamme === 'gros') {
      return base.concat(['echantillon']).filter(function (id, index, liste) {
        return liste.indexOf(id) === index;
      });
    }
    return base;
  }

  function remisePour(produit, quantite) {
    var remise = 0;
    (produit.paliers || []).forEach(function (palier) {
      if (quantite >= palier[0]) remise = palier[1];
    });
    return remise;
  }

  /**
   * Mesure en unités de base (kg ou litre) pour une ligne.
   * quantite = nombre d’unités vendues (pots, bidons, sacs…).
   */
  function mesureDe(produit, quantite) {
    if (produit.mode === 'poids') return Math.round(produit.cond * quantite) / 1000; // kg
    if (produit.mode === 'volume') return Math.round(produit.cond * quantite) / 1000; // litres
    return quantite;
  }

  /** Formate une masse en g/kg ou un volume en ml/L, sans zéro inutile. */
  function formaterQuantite(valeur, mode) {
    var petit = mode === 'volume' ? 'ml' : 'g';
    var grand = mode === 'volume' ? 'L' : 'kg';
    if (valeur < 1000) return fmtNombre(valeur) + ' ' + petit;
    var nombre = valeur / 1000;
    return fmtNombre(nombre, nombre % 1 === 0 ? 0 : 1) + ' ' + grand;
  }

  function detailQuantite(produit, quantite) {
    if (produit.mode === 'poids' || produit.mode === 'volume') {
      var total = produit.cond * quantite;
      return quantite + ' × ' + formaterQuantite(produit.cond, produit.mode) +
        ' = ' + formaterQuantite(total, produit.mode);
    }
    return quantite + ' ' + (produit.unit || 'unité') + (quantite > 1 ? 's' : '');
  }

  // ---------------------------------------------------------------------------
  // Calcul d’une ligne
  // ---------------------------------------------------------------------------

  function calculerLigne(entree) {
    var erreurs = [];
    entree = entree || {};
    var produit = produitParId(entree.produit);
    if (!produit) return { erreurs: ['Produit inconnu : ' + String(entree.produit)] };

    var quantite = Math.floor(Number(entree.quantite == null || entree.quantite === '' ? 1 : entree.quantite));
    if (!isFinite(quantite)) quantite = 1;
    if (quantite < 1) return { erreurs: [produit.nom + ' : la quantité doit être au moins 1.'] };
    if (quantite > 2000) return { erreurs: [produit.nom + ' : quantité maximale 2000 par ligne. Contactez-nous pour un marché de volume.'] };

    if (produit.stock === false) {
      erreurs.push(produit.nom + ' : stock épuisé, réapprovisionnement en cours.');
    }

    var mesure = mesureDe(produit, quantite);
    var remisePct = remisePour(produit, quantite);
    var montantBrut = arrondi(produit.prix * mesure);
    var montantHT = arrondi(montantBrut * (1 - remisePct / 100));

    var optionsChoisies = [];
    var optionsHT = 0;
    var disponibles = optionsPourGamme(produit);
    (Array.isArray(entree.options) ? entree.options : []).forEach(function (idOption) {
      var option = OPTIONS[idOption];
      if (!option) return;
      if (disponibles.indexOf(idOption) === -1) {
        erreurs.push('Option « ' + option.nom + ' » indisponible pour ' + produit.nom + '.');
        return;
      }
      var base = option.mesure === 'unite' ? quantite : 1;
      var montant = arrondi(option.prix * base);
      optionsHT += montant;
      optionsChoisies.push({
        id: idOption,
        nom: option.nom,
        detail: option.mesure === 'unite' ? quantite + ' unité(s)' : 'forfait',
        montant: montant
      });
    });

    var ligne = {
      produit: produit.id,
      designation: produit.nom,
      produitNom: produit.produit,
      famille: produit.famille,
      gamme: produit.gamme,
      detail: detailQuantite(produit, quantite),
      quantite: quantite,
      mode: produit.mode,
      cond: produit.cond || null,
      mesure: mesure,
      uniteMesure: produit.mode === 'poids' ? 'kg' : (produit.mode === 'volume' ? 'L' : (produit.unit || 'unité')),
      prixUnitaire: produit.prix,
      remisePct: remisePct,
      montantBrut: montantBrut,
      montantHT: montantHT,
      options: optionsChoisies,
      optionsHT: optionsHT,
      totalLigneHT: montantHT + optionsHT,
      delaiJours: produit.delaiJours
    };
    if (erreurs.length) ligne.erreurs = erreurs;
    return ligne;
  }

  // ---------------------------------------------------------------------------
  // Devis / commande
  // ---------------------------------------------------------------------------

  function estGros(lignes) {
    return lignes.some(function (l) {
      var p = produitParId(l.produit);
      return p && p.gamme === 'gros';
    });
  }

  function minimumPour(lignes) {
    return estGros(lignes) ? MINIMUM_GROS_HT : MINIMUM_DETAIL_HT;
  }

  function calculerDevis(entree) {
    entree = entree || {};
    var lignesBrutes = Array.isArray(entree.lignes) ? entree.lignes : [];
    var erreurs = [];

    if (!lignesBrutes.length) return { ok: false, erreurs: ['Ajoutez au moins un produit à votre devis.'] };
    if (lignesBrutes.length > 30) return { ok: false, erreurs: ['Maximum 30 lignes par devis.'] };

    var lignes = [];
    lignesBrutes.forEach(function (brute, index) {
      var ligne = calculerLigne(brute);
      if (ligne.erreurs) {
        ligne.erreurs.forEach(function (m) { erreurs.push('Ligne ' + (index + 1) + ' — ' + m); });
      } else {
        lignes.push(ligne);
      }
    });
    if (erreurs.length) return { ok: false, erreurs: erreurs };

    var fabricationHT = 0, optionsHT = 0, economieHT = 0, delaiJours = 0;
    lignes.forEach(function (l) {
      fabricationHT += l.montantHT;
      optionsHT += l.optionsHT;
      economieHT += l.montantBrut - l.montantHT;
      delaiJours = Math.max(delaiJours, l.delaiJours);
    });

    var gros = estGros(lignesBrutes);
    var zone = zoneParId(entree.livraison);

    // Poids d’expédition emballage compris (les transporteurs facturent le poids réel).
    var poidsG = 0;
    lignesBrutes.forEach(function (brute) {
      var p = produitParId(brute.produit);
      if (!p) return;
      var q = Math.max(1, Math.floor(Number(brute.quantite) || 1));
      poidsG += poidsDe(p.id) * q;
    });
    var sousTotalHT = fabricationHT + optionsHT;
    // Le transport Abidjan / régions dépend de la valeur de la marchandise :
    // on calcule donc le transport APRÈS le sous-total HT.
    var transport = calculerTransport(zone.id, poidsG, sousTotalHT);
    var livraisonHT = transport.transportHT;

    if (gros && sousTotalHT < MINIMUM_GROS_HT) {
      return {
        ok: false,
        erreurs: ['Commande en gros : minimum ' + formaterFCFA(MINIMUM_GROS_HT) + ' HT de marchandises (hors livraison). ' +
          'Ajoutez un carton ou un sac, ou retirez les lignes de gros pour un achat au détail.']
      };
    }
    if (!gros && sousTotalHT < MINIMUM_DETAIL_HT) {
      return {
        ok: false,
        erreurs: ['Commande au détail : minimum ' + formaterFCFA(MINIMUM_DETAIL_HT) + ' HT de marchandises (hors livraison).']
      };
    }

    // Aucun franco de port : le transport est toujours à la charge du client.
    var franco = false;

    var totalHT = sousTotalHT + livraisonHT;
    var tva = arrondi(totalHT * TVA_TAUX);
    var totalTTC = totalHT + tva;

    if (zone.delaiSup) delaiJours += zone.delaiSup;

    return {
      ok: true,
      erreurs: [],
      lignes: lignes,
      gamme: gros ? 'gros' : 'detail',
      livraison: zone.id,
      livraisonNom: zone.nom,
      francoDePort: false,
      transport: {
        poidsKg: transport.poidsKg,
        colis: transport.colis,
        detail: transport.detail,
        transporteur: transport.transporteur || zone.transporteur,
        mode: transport.mode,
        tranche: transport.tranche,
        regle: LOGISTIQUE.regleFrais
      },
      delaiJours: delaiJours,
      minimumHT: minimumPour(lignesBrutes),
      totaux: {
        fabricationHT: arrondi(fabricationHT),
        optionsHT: arrondi(optionsHT),
        livraisonHT: livraisonHT,
        totalHT: arrondi(totalHT),
        tva: tva,
        totalTTC: totalTTC,
        economieHT: arrondi(economieHT),
        acompteTTC: arrondi(totalTTC * 0.5),
        caracteres: 'Prix en francs CFA. TVA ' + Math.round(TVA_TAUX * 100) + ' %. ' +
          'Acompte de 50 % à la commande, solde à la livraison. ' +
          'Transport à la charge du client via ' + transport.transporteur + ' : ' +
          (zone && zone.mode === 'valeur'
            ? 'selon la valeur de la marchandise (' + fmtNombre(livraisonHT) + ' F HT pour ' +
              fmtNombre(sousTotalHT) + ' F de marchandise), ' + transport.poidsKg + ' kg en ' +
              transport.colis + ' colis.'
            : 'au poids réel (' + transport.poidsKg + ' kg, ' + transport.colis + ' colis).') +
          ' Aucun franco de port.'
      }
    };
  }

  function texteDevis(calcul, entete) {
    if (!calcul || !calcul.ok) return '';
    var l = [];
    l.push(entete || 'DEVIS SAVANE NECTAR');
    l.push('');
    calcul.lignes.forEach(function (ligne) {
      l.push('• ' + ligne.designation + ' — ' + ligne.detail);
      ligne.options.forEach(function (o) { l.push('    + ' + o.nom + ' : ' + formaterFCFA(o.montant)); });
      l.push('    Sous-total : ' + formaterFCFA(ligne.totalLigneHT) +
        (ligne.remisePct ? ' (remise ' + ligne.remisePct + ' %)' : ''));
    });
    l.push('• Livraison : ' + calcul.livraisonNom + ' — ' +
      (calcul.totaux.livraisonHT ? formaterFCFA(calcul.totaux.livraisonHT) : 'offerte / retrait'));
    l.push('');
    l.push('Total HT : ' + formaterFCFA(calcul.totaux.totalHT));
    l.push('TVA 18 % : ' + formaterFCFA(calcul.totaux.tva));
    l.push('TOTAL TTC : ' + formaterFCFA(calcul.totaux.totalTTC));
    l.push('Acompte (50 %) : ' + formaterFCFA(calcul.totaux.acompteTTC));
    l.push('Délai estimé : ' + calcul.delaiJours + ' jour(s) ouvré(s)');
    return l.join('\n');
  }

  return {
    TVA_TAUX: TVA_TAUX,
    MINIMUM_DETAIL_HT: MINIMUM_DETAIL_HT,
    MINIMUM_GROS_HT: MINIMUM_GROS_HT,
    ZONES: ZONES,
    LOGISTIQUE: LOGISTIQUE,
    EMBALLAGE: EMBALLAGE,
    poidsDe: poidsDe,
    calculerTransport: calculerTransport,
    STOCK_INITIAL: STOCK_INITIAL,
    SEUIL_ALERTE_KG: SEUIL_ALERTE_KG,
    CONTENU_COFFRET: CONTENU_COFFRET,
    quantiteBaseDe: quantiteBaseDe,
    produitBaseDe: produitBaseDe,
    unitesDisponibles: unitesDisponibles,
    CATALOGUE: CATALOGUE,
    OPTIONS: OPTIONS,
    produitParId: produitParId,
    zoneParId: zoneParId,
    remisePour: remisePour,
    mesureDe: mesureDe,
    detailQuantite: detailQuantite,
    optionsPourGamme: optionsPourGamme,
    calculerLigne: calculerLigne,
    calculerDevis: calculerDevis,
    texteDevis: texteDevis,
    formaterFCFA: formaterFCFA,
    formaterNombre: fmtNombre,
    arrondi: arrondi,
    prixTTC: prixTTC
  };
});

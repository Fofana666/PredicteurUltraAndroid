/**
 * Moteur de tarification — Atelier SIGNAL
 * ---------------------------------------
 * Source de vérité unique pour les prix, utilisée :
 *   - dans le navigateur  -> window.MoteurSignal
 *   - sur le serveur      -> require('./moteur.js')
 *   - dans les tests      -> require('../boutique/moteur.js')
 *
 * Aucune dépendance, aucun accès réseau. Les prix sont exprimés en francs CFA.
 * Les seuils et taux ci-dessous sont des prix de démonstration réalistes pour
 * Abidjan : à ajuster avec vos coûts réels avant toute mise en production.
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrique();
  } else {
    racine.MoteurSignal = fabrique();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var TVA_TAUX = 0.18;               // TVA Côte d’Ivoire
  var MINIMUM_HT = 25000;            // minimum de devis sur mesure (hors transport)
  var MINIMUM_BOUTIQUE_HT = 10000;   // minimum de commande vitrine (formats standard)
  var ACOMPTE_TAUX = 0.5;            // acompte demandé à la commande
  var EXPRESS_TAUX = 0.30;           // majoration production express
  var DESIGN_PRIX = 20000;           // création graphique
  var DESIGN_OFFERT_DES = 150000;    // création offerte au-delà de ce montant HT

  var ZONES = [
    { id: 'retrait', nom: 'Retrait à l’atelier (Marcory, Abidjan)', prix: 0, delaiSup: 0 },
    { id: 'abidjan', nom: 'Livraison Abidjan (Cocody, Plateau, Marcory, Treichville, Adjamé, Yopougon)', prix: 10000, delaiSup: 0 },
    { id: 'peripherie', nom: 'Périphérie d’Abidjan (Bingerville, Anyama, Songon, Grand-Bassam)', prix: 15000, delaiSup: 1 },
    { id: 'interieur', nom: 'Intérieur du pays (Bouaké, Yamoussoukro, San-Pédro…)', prix: 25000, delaiSup: 2 }
  ];

  /**
   * Catalogue. `mode` détermine la façon de facturer :
   *   surface -> largeur × hauteur × quantité (m²)
   *   lot     -> quantité de lots (ex. 500 flyers par lot)
   *   unite   -> quantité d’unités
   *   forfait -> quantité de prestations
   * `paliers` : [seuil de mesure, remise en %]. Le plus haut seuil atteint gagne.
   */
  var CATALOGUE = [
    {
      id: 'banniere-pvc',
      nom: 'Bannière PVC 510 g',
      famille: 'Bâches & vitrines',
      resume: 'Bâche pleine échelle imprimée quadri, résistante au soleil et à la pluie. Idéale pour anniversaires, soldes, chantiers, églises et événements.',
      image: 'assets/img/bache-pvc.jpg',
      mode: 'surface',
      prix: 9500,
      unite: 'm²',
      minMesure: 3,
      paliers: [[10, 8], [25, 15], [50, 22], [100, 28]],
      delaiJours: 2,
      options: ['oeillets', 'ourlet', 'pose_bache'],
      exemple: '3 m × 1 m',
      populaire: true
    },
    {
      id: 'banniere-microperforee',
      nom: 'Bâche microperforée',
      famille: 'Bâches & vitrines',
      resume: 'Pose sur vitrine sans perdre la lumière intérieure. Le support préféré des commerces de rue et des agences immobilières.',
      image: 'assets/img/bache-pvc.jpg',
      mode: 'surface',
      prix: 14000,
      unite: 'm²',
      minMesure: 3,
      paliers: [[10, 6], [25, 12], [50, 18]],
      delaiJours: 3,
      options: ['oeillets', 'pose_bache'],
      exemple: '4 m × 1,5 m'
    },
    {
      id: 'habillage-vitrine',
      nom: 'Habillage de vitrine (one-way vision)',
      famille: 'Bâches & vitrines',
      resume: 'Adhésif microperforé : on voit dehors depuis l’intérieur, votre message est visible depuis la rue.',
      image: 'assets/img/bache-pvc.jpg',
      mode: 'surface',
      prix: 13000,
      unite: 'm²',
      minMesure: 2,
      paliers: [[10, 8], [25, 15], [50, 20]],
      delaiJours: 3,
      options: ['pose_vitrine'],
      exemple: '2 m × 2,5 m'
    },
    {
      id: 'panneau-dibond',
      nom: 'Panneau rigide Dibond',
      famille: 'Panneaux & enseignes',
      resume: 'Aluminium composite 3 mm, découpe précise, aspect haut de gamme. Le standard des halls d’accueil et des plaques professionnelles.',
      image: 'assets/img/panneau-dibond.jpg',
      mode: 'surface',
      prix: 28000,
      unite: 'm²',
      minMesure: 1,
      paliers: [[5, 6], [10, 12], [20, 18]],
      delaiJours: 4,
      options: ['pose_panneau'],
      exemple: '1,2 m × 0,8 m'
    },
    {
      id: 'enseigne-led',
      nom: 'Enseigne lumineuse LED',
      famille: 'Panneaux & enseignes',
      resume: 'Caisson simple face rétroéclairé, alimentation 220 V, éclairage homogène. Visible de loin, jour et nuit.',
      image: 'assets/img/enseigne-led.jpg',
      mode: 'surface',
      prix: 95000,
      unite: 'm²',
      minMesure: 0.5,
      paliers: [[3, 5], [6, 10], [10, 15]],
      delaiJours: 7,
      options: ['pose_enseigne'],
      exemple: '1,5 m × 0,6 m',
      populaire: true
    },
    {
      id: 'totem',
      nom: 'Totem & signalétique intérieure',
      famille: 'Panneaux & enseignes',
      resume: 'Signalétique de bâtiment : totems, plaques de porte, directionnel. Finition mate ou brillante.',
      image: 'assets/img/panneau-dibond.jpg',
      mode: 'surface',
      prix: 45000,
      unite: 'm²',
      minMesure: 0.5,
      paliers: [[4, 6], [8, 12]],
      delaiJours: 5,
      options: ['pose_panneau'],
      exemple: '0,6 m × 2 m'
    },
    {
      id: 'rollup',
      nom: 'Roll-up 85 × 200 cm',
      famille: 'Événementiel & stands',
      resume: 'Support autonome en 2 minutes, structure aluminium et housse de transport. Pour salons, séminaires et accueil.',
      image: 'assets/img/rollup.jpg',
      mode: 'unite',
      prix: 45000,
      unite: 'unité',
      minMesure: 1,
      paliers: [[5, 11], [10, 20], [20, 28]],
      delaiJours: 3,
      options: ['visuel_supplementaire'],
      exemple: 'Format standard',
      populaire: true
    },
    {
      id: 'stand',
      nom: 'Stand modulaire',
      famille: 'Événementiel & stands',
      resume: 'Stand clés en main : structure, habillage imprimé, comptoir et éclairage. Montage et démontage sur le salon inclus.',
      image: 'assets/img/stand.jpg',
      mode: 'surface',
      prix: 60000,
      unite: 'm²',
      minMesure: 6,
      paliers: [[12, 5], [18, 10], [30, 15]],
      delaiJours: 10,
      options: ['mobilier', 'eclairage', 'ecran', 'montage_stand'],
      exemple: '3 m × 3 m'
    },
    {
      id: 'covering',
      nom: 'Covering véhicule',
      famille: 'Événementiel & stands',
      resume: 'Habillage adhésif de véhicule utilitaire ou voiture de société. Pose par notre équipe, garantie 12 mois.',
      image: 'assets/img/covering-vehicule.jpg',
      mode: 'surface',
      prix: 22000,
      unite: 'm²',
      minMesure: 4,
      paliers: [[8, 8], [12, 14], [20, 20]],
      delaiJours: 5,
      options: [],
      exemple: '4 m × 1,8 m'
    },
    {
      id: 'flyers-a5',
      nom: 'Flyers A5 quadri',
      famille: 'Print & objets',
      resume: 'Papier 135 g, quadri recto ou recto-verso, découpe nette. Le support le plus rentable pour une campagne de quartier.',
      image: 'assets/img/print-papeterie.jpg',
      mode: 'lot',
      lot: 500,
      prix: 25000,
      unite: '500 ex.',
      minMesure: 1,
      paliers: [[2000, 10], [5000, 18], [10000, 25], [25000, 32]],
      delaiJours: 2,
      options: [],
      exemple: '500 exemplaires'
    },
    {
      id: 'flyers-a4',
      nom: 'Flyers A4 quadri',
      famille: 'Print & objets',
      resume: 'Grand format pour annonces, menus et programmes d’événements. Papier 135 g.',
      image: 'assets/img/print-papeterie.jpg',
      mode: 'lot',
      lot: 500,
      prix: 40000,
      unite: '500 ex.',
      minMesure: 1,
      paliers: [[2000, 8], [5000, 15], [10000, 22]],
      delaiJours: 2,
      options: []
    },
    {
      id: 'cartes-visite',
      nom: 'Cartes de visite',
      famille: 'Print & objets',
      resume: 'Papier 350 g pelliculé mat ou brillant, format 8,5 × 5,5 cm. La signature de votre entreprise.',
      image: 'assets/img/print-papeterie.jpg',
      mode: 'lot',
      lot: 500,
      prix: 18000,
      unite: '500 ex.',
      minMesure: 1,
      paliers: [[2000, 10], [5000, 16], [10000, 22]],
      delaiJours: 2,
      options: []
    },
    {
      id: 'affiches-a2',
      nom: 'Affiches A2 quadri',
      famille: 'Print & objets',
      resume: 'Papier 170 g, tirage offset. Pour spectacles, concerts, campagnes de sensibilisation.',
      image: 'assets/img/print-papeterie.jpg',
      mode: 'lot',
      lot: 100,
      prix: 35000,
      unite: '100 ex.',
      minMesure: 1,
      paliers: [[500, 10], [1000, 18], [2500, 25]],
      delaiJours: 3,
      options: []
    },
    {
      id: 'textiles',
      nom: 'T-shirts sérigraphiés',
      famille: 'Print & objets',
      resume: 'Coton 180 g, impression en 1 à 3 couleurs. Équipes, événements, campagnes de proximité.',
      image: 'assets/img/print-papeterie.jpg',
      mode: 'unite',
      prix: 5500,
      unite: 'unité',
      minMesure: 24,
      paliers: [[50, 10], [100, 18], [250, 25]],
      delaiJours: 7,
      options: []
    },
    {
      id: 'mugs',
      nom: 'Mugs imprimés',
      famille: 'Print & objets',
      resume: 'Céramique 330 ml, impression durable. Cadeau client et objet de fidélisation.',
      image: 'assets/img/print-papeterie.jpg',
      mode: 'unite',
      prix: 3500,
      unite: 'unité',
      minMesure: 24,
      paliers: [[100, 10], [250, 18]],
      delaiJours: 7,
      options: []
    },
    {
      id: 'stylos',
      nom: 'Stylos personnalisés',
      famille: 'Print & objets',
      resume: 'Stylo bille gravé, encre bleue. Petit budget, forte présence au quotidien.',
      image: 'assets/img/print-papeterie.jpg',
      mode: 'unite',
      prix: 800,
      unite: 'unité',
      minMesure: 100,
      paliers: [[500, 12], [1000, 20], [2500, 28]],
      delaiJours: 5,
      options: []
    },
    {
      id: 'identite-visuelle',
      nom: 'Identité visuelle complète',
      famille: 'Studio & contenu',
      resume: 'Logo, palette, typographies, règles d’usage et déclinaisons prêtes à imprimer. Livré en fichiers source.',
      image: 'assets/img/hero-atelier.jpg',
      mode: 'forfait',
      prix: 150000,
      unite: 'projet',
      minMesure: 1,
      paliers: [],
      delaiJours: 10,
      options: []
    },
    {
      id: 'contenus-reseaux',
      nom: 'Contenus réseaux sociaux — 1 mois',
      famille: 'Studio & contenu',
      resume: '12 visuels + 4 reels courts, calendrier éditorial et légendes. Production alignée sur votre charte.',
      image: 'assets/img/hero-atelier.jpg',
      mode: 'forfait',
      prix: 120000,
      unite: 'mois',
      minMesure: 1,
      paliers: [],
      delaiJours: 5,
      options: []
    }
  ];

  /** Options facturables. `mesure` : m2 = surface de la ligne, unite = unités, forfait = fixe. */
  var OPTIONS = {
    oeillets: { nom: 'Œillets renforcés tous les 50 cm', mesure: 'm2', prix: 1500 },
    ourlet: { nom: 'Ourlet soudé renforcé', mesure: 'm2', prix: 1200 },
    pose_bache: { nom: 'Pose sur site par notre équipe', mesure: 'forfait', prix: 25000 },
    pose_vitrine: { nom: 'Pose de l’adhésif sur vitrine', mesure: 'forfait', prix: 30000 },
    pose_panneau: { nom: 'Pose et fixation murale', mesure: 'forfait', prix: 20000 },
    pose_enseigne: { nom: 'Pose + raccordement électrique', mesure: 'forfait', prix: 45000 },
    montage_stand: { nom: 'Montage / démontage sur le salon', mesure: 'forfait', prix: 120000 },
    mobilier: { nom: 'Mobilier (comptoir + 2 chaises)', mesure: 'forfait', prix: 75000 },
    eclairage: { nom: 'Kit d’éclairage LED', mesure: 'forfait', prix: 60000 },
    ecran: { nom: 'Écran 55″ avec support', mesure: 'forfait', prix: 120000 },
    visuel_supplementaire: { nom: 'Visuel de remplacement supplémentaire', mesure: 'unite', prix: 18000 }
  };

  // ---------------------------------------------------------------------------
  // Utilitaires
  // ---------------------------------------------------------------------------

  function arrondi(n) {
    return Math.round(n);
  }

  function estNombre(n) {
    return typeof n === 'number' && isFinite(n);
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
    return ZONES[1];
  }

  /** Remise de volume : le plus haut seuil atteint s’applique. */
  function remisePour(produit, mesure) {
    var remise = 0;
    var paliers = produit.paliers || [];
    for (var i = 0; i < paliers.length; i++) {
      if (mesure >= paliers[i][0]) remise = paliers[i][1];
    }
    return remise;
  }

  function formaterNombre(n, decimales) {
    var d = typeof decimales === 'number' ? decimales : 0;
    var s = Number(n).toFixed(d);
    var parties = s.split('.');
    var entiere = parties[0].replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return parties[1] ? entiere + ',' + parties[1] : entiere;
  }

  function formaterFCFA(n) {
    return formaterNombre(Math.round(n)) + ' FCFA';
  }

  // ---------------------------------------------------------------------------
  // Calcul d’une ligne
  // ---------------------------------------------------------------------------

  /**
   * @param {object} entree { produit, largeur, hauteur, quantite, options: [id] }
   * @returns {object} ligne calculée ou { erreurs: [] }
   */
  function calculerLigne(entree) {
    var erreurs = [];
    entree = entree || {};
    var produit = produitParId(entree.produit);
    if (!produit) {
      return { erreurs: ['Produit inconnu : ' + String(entree.produit)] };
    }

    var quantite = Math.floor(Number(entree.quantite == null || entree.quantite === '' ? 1 : entree.quantite));
    if (!estNombre(quantite)) quantite = 1;
    if (quantite < 1) {
      return { erreurs: [produit.nom + ' : la quantité doit être au moins 1.'] };
    }
    if (quantite > 1000) {
      erreurs.push(produit.nom + ' : quantité maximale 1000 par ligne.');
      quantite = 1000;
    }

    var mesure = 0;           // mesure servant aux paliers
    var facturation = 0;      // mesure réellement facturée
    var montantBrut = 0;
    var detail = '';

    if (produit.mode === 'surface') {
      var largeur = Number(entree.largeur);
      var hauteur = Number(entree.hauteur);
      if (!estNombre(largeur) || largeur < 0.2 || largeur > 30) {
        erreurs.push(produit.nom + ' : largeur attendue entre 0,2 m et 30 m.');
      }
      if (!estNombre(hauteur) || hauteur < 0.2 || hauteur > 30) {
        erreurs.push(produit.nom + ' : hauteur attendue entre 0,2 m et 30 m.');
      }
      if (erreurs.length) return { erreurs: erreurs };

      var surfaceUnitaire = Math.round(largeur * hauteur * 100) / 100;
      mesure = Math.round(surfaceUnitaire * quantite * 100) / 100;
      facturation = Math.max(mesure, produit.minMesure);
      montantBrut = produit.prix * facturation;
      detail = formaterNombre(largeur, 2) + ' m × ' + formaterNombre(hauteur, 2) + ' m × ' +
        quantite + (quantite > 1 ? ' pièces' : ' pièce') + ' = ' + formaterNombre(mesure, 2) + ' m²';
      if (facturation > mesure) {
        detail += ' (minimum facturé ' + formaterNombre(produit.minMesure, 2) + ' m²)';
      }
    } else if (produit.mode === 'lot') {
      mesure = quantite * produit.lot;      // unités réelles, pour les paliers
      facturation = quantite;               // lots facturés
      montantBrut = produit.prix * facturation;
      detail = quantite + ' lot' + (quantite > 1 ? 's' : '') + ' de ' + produit.lot +
        ' → ' + formaterNombre(mesure) + ' unités';
      if (quantite < produit.minMesure) {
        erreurs.push(produit.nom + ' : minimum ' + produit.minMesure + ' lot(s).');
        return { erreurs: erreurs };
      }
    } else if (produit.mode === 'unite') {
      mesure = quantite;
      facturation = Math.max(quantite, produit.minMesure);
      montantBrut = produit.prix * facturation;
      detail = quantite + ' unité' + (quantite > 1 ? 's' : '');
      if (facturation > quantite) {
        detail += ' (minimum facturé ' + produit.minMesure + ' unités)';
      }
      if (quantite < produit.minMesure) {
        erreurs.push(produit.nom + ' : minimum ' + produit.minMesure + ' unités.');
        return { erreurs: erreurs };
      }
    } else { // forfait
      mesure = quantite;
      facturation = quantite;
      montantBrut = produit.prix * facturation;
      detail = quantite + ' × ' + produit.nom;
    }

    var remisePct = remisePour(produit, mesure);
    var montantHT = arrondi(montantBrut * (1 - remisePct / 100));

    var optionsChoisies = [];
    var optionsHT = 0;
    var demandees = Array.isArray(entree.options) ? entree.options : [];
    demandees.forEach(function (idOption) {
      var option = OPTIONS[idOption];
      if (!option) return;
      if ((produit.options || []).indexOf(idOption) === -1) {
        erreurs.push('Option « ' + option.nom + ' » indisponible pour ' + produit.nom + '.');
        return;
      }
      var base = 0;
      if (option.mesure === 'm2') base = facturation;
      else if (option.mesure === 'unite') base = facturation;
      else base = 1;
      var montant = arrondi(option.prix * base);
      optionsHT += montant;
      optionsChoisies.push({
        id: idOption,
        nom: option.nom,
        detail: option.mesure === 'forfait' ? 'forfait' : formaterNombre(base, option.mesure === 'm2' ? 2 : 0) + (option.mesure === 'm2' ? ' m²' : ' unité(s)'),
        montant: montant
      });
    });

    var ligne = {
      produit: produit.id,
      designation: produit.nom,
      famille: produit.famille,
      detail: detail,
      mode: produit.mode,
      quantite: quantite,
      mesure: mesure,
      facturation: facturation,
      unite: produit.unite,
      prixUnitaire: produit.prix,
      remisePct: remisePct,
      montantBrut: arrondi(montantBrut),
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
  // Calcul du devis complet
  // ---------------------------------------------------------------------------

  /**
   * @param {object} entree
   *   { lignes: [{produit, largeur, hauteur, quantite, options}],
   *     design: bool, express: bool, livraison: id zone, notes: string }
   */
  function calculerDevis(entree) {
    entree = entree || {};
    var lignesBrutes = Array.isArray(entree.lignes) ? entree.lignes : [];
    var erreurs = [];

    if (!lignesBrutes.length) {
      return { ok: false, erreurs: ['Ajoutez au moins un support à votre devis.'] };
    }
    if (lignesBrutes.length > 25) {
      return { ok: false, erreurs: ['Maximum 25 lignes par devis.'] };
    }

    var lignes = [];
    lignesBrutes.forEach(function (brute, index) {
      var ligne = calculerLigne(brute);
      if (ligne.erreurs) {
        ligne.erreurs.forEach(function (message) {
          erreurs.push('Ligne ' + (index + 1) + ' — ' + message);
        });
      } else {
        lignes.push(ligne);
      }
    });

    if (erreurs.length) return { ok: false, erreurs: erreurs };

    var fabricationHT = 0;
    var optionsHT = 0;
    var economieHT = 0;
    var delaiJours = 0;
    var surfaces = 0;

    lignes.forEach(function (ligne) {
      fabricationHT += ligne.montantHT;
      optionsHT += ligne.optionsHT;
      economieHT += ligne.montantBrut - ligne.montantHT;
      delaiJours = Math.max(delaiJours, ligne.delaiJours);
      if (ligne.mode === 'surface') surfaces += ligne.mesure;
    });

    var design = entree.design === true;
    var designHT = 0;
    if (design) {
      designHT = fabricationHT >= DESIGN_OFFERT_DES ? 0 : DESIGN_PRIX;
    }

    var express = entree.express === true;
    var expressHT = express ? arrondi(fabricationHT * EXPRESS_TAUX) : 0;
    if (express) delaiJours = Math.max(1, Math.min(delaiJours, 2));

    var zone = zoneParId(entree.livraison);
    var livraisonHT = zone.prix;

    var baseMinimum = fabricationHT + optionsHT + designHT + expressHT;
    if (baseMinimum < MINIMUM_HT) {
      return {
        ok: false,
        erreurs: [
          'Minimum de commande : ' + formaterFCFA(MINIMUM_HT) + ' HT hors livraison. ' +
          'Ajoutez un support ou augmentez la quantité (actuel : ' + formaterFCFA(baseMinimum) + ' HT).'
        ]
      };
    }

    var totalHT = baseMinimum + livraisonHT;
    var tva = arrondi(totalHT * TVA_TAUX);
    var totalTTC = totalHT + tva;
    var acompteTTC = arrondi(totalTTC * ACOMPTE_TAUX);

    if (zone.delaiSup) delaiJours += zone.delaiSup;

    return {
      ok: true,
      erreurs: [],
      lignes: lignes,
      design: design,
      express: express,
      livraison: zone.id,
      livraisonNom: zone.nom,
      delaiJours: delaiJours,
      totaux: {
        fabricationHT: arrondi(fabricationHT),
        optionsHT: arrondi(optionsHT),
        designHT: designHT,
        expressHT: expressHT,
        livraisonHT: livraisonHT,
        baseMinimumHT: arrondi(baseMinimum),
        totalHT: arrondi(totalHT),
        tva: tva,
        totalTTC: totalTTC,
        acompteTTC: acompteTTC,
        economieHT: arrondi(economieHT),
        caracteres: 'Prix en francs CFA. TVA ' + Math.round(TVA_TAUX * 100) + ' % incluse dans le TTC. ' +
          'Acompte de ' + Math.round(ACOMPTE_TAUX * 100) + ' % à la commande, solde à la livraison.'
      }
    };
  }

  /** Texte prêt à coller dans WhatsApp / e-mail / note Shopify. */
  function texteDevis(calcul, entete) {
    if (!calcul || !calcul.ok) return '';
    var lignes = [];
    lignes.push(entete || 'DEVIS ATELIER SIGNAL');
    lignes.push('');
    calcul.lignes.forEach(function (l) {
      lignes.push('• ' + l.designation + ' — ' + l.detail);
      l.options.forEach(function (o) {
        lignes.push('    + ' + o.nom + ' : ' + formaterFCFA(o.montant));
      });
      lignes.push('    Sous-total : ' + formaterFCFA(l.totalLigneHT) +
        (l.remisePct ? ' (remise ' + l.remisePct + ' %)' : ''));
    });
    if (calcul.totaux.designHT || calcul.design) {
      lignes.push('• Création graphique : ' +
        (calcul.totaux.designHT === 0 ? 'offerte' : formaterFCFA(calcul.totaux.designHT)));
    }
    if (calcul.express) lignes.push('• Production express : ' + formaterFCFA(calcul.totaux.expressHT));
    lignes.push('• Livraison : ' + calcul.livraisonNom + ' — ' +
      (calcul.totaux.livraisonHT ? formaterFCFA(calcul.totaux.livraisonHT) : 'gratuite (retrait)'));
    lignes.push('');
    lignes.push('Total HT : ' + formaterFCFA(calcul.totaux.totalHT));
    lignes.push('TVA 18 % : ' + formaterFCFA(calcul.totaux.tva));
    lignes.push('TOTAL TTC : ' + formaterFCFA(calcul.totaux.totalTTC));
    lignes.push('Acompte (50 %) : ' + formaterFCFA(calcul.totaux.acompteTTC));
    lignes.push('Délai estimé : ' + calcul.delaiJours + ' jour(s) ouvré(s)');
    return lignes.join('\n');
  }

  return {
    TVA_TAUX: TVA_TAUX,
    MINIMUM_HT: MINIMUM_HT,
    MINIMUM_BOUTIQUE_HT: MINIMUM_BOUTIQUE_HT,
    ACOMPTE_TAUX: ACOMPTE_TAUX,
    EXPRESS_TAUX: EXPRESS_TAUX,
    DESIGN_PRIX: DESIGN_PRIX,
    DESIGN_OFFERT_DES: DESIGN_OFFERT_DES,
    ZONES: ZONES,
    CATALOGUE: CATALOGUE,
    OPTIONS: OPTIONS,
    produitParId: produitParId,
    zoneParId: zoneParId,
    remisePour: remisePour,
    calculerLigne: calculerLigne,
    calculerDevis: calculerDevis,
    texteDevis: texteDevis,
    formaterFCFA: formaterFCFA,
    formaterNombre: formaterNombre,
    arrondi: arrondi
  };
});

/**
 * Déclinaisons vendables (Shopify / vitrine)
 * ------------------------------------------
 * Shopify ne facture pas au m² : on expose donc des formats standard à prix
 * ferme, calculés par le même moteur que le devis. Source unique pour :
 *   - le générateur CSV / l’API Shopify (serveur)
 *   - la vitrine connectée (navigateur)
 */
(function (racine, fabrique) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = fabrique();
  } else {
    racine.VariantesSignal = fabrique();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /** Prix public TTC, arrondi au multiple de 500 F (pratique commerciale courante). */
  function ttc(M, montantHT) {
    return Math.round(montantHT * (1 + M.TVA_TAUX) / 500) * 500;
  }

  function prixSurface(M, id, largeur, hauteur) {
    var ligne = M.calculerLigne({ produit: id, largeur: largeur, hauteur: hauteur, quantite: 1 });
    if (ligne.erreurs) throw new Error(ligne.erreurs[0]);
    return ligne.totalLigneHT;
  }

  function prixLots(M, id, lots) {
    var ligne = M.calculerLigne({ produit: id, quantite: lots });
    if (ligne.erreurs) throw new Error(ligne.erreurs[0]);
    return ligne.totalLigneHT;
  }

  function prixUnites(M, id, quantite) {
    var ligne = M.calculerLigne({ produit: id, quantite: quantite });
    if (ligne.erreurs) throw new Error(ligne.erreurs[0]);
    return ligne.totalLigneHT;
  }

  /** Déclinaisons par produit : { option, mesure: () => [[libellé, prixHT]] } */
  var PLAN = {
    'banniere-pvc': { option: 'Dimensions', valeurs: function (M) { return [
      ['3 m × 1 m', prixSurface(M, 'banniere-pvc', 3, 1)],
      ['4 m × 1,5 m', prixSurface(M, 'banniere-pvc', 4, 1.5)],
      ['6 m × 2 m', prixSurface(M, 'banniere-pvc', 6, 2)],
      ['10 m × 3 m', prixSurface(M, 'banniere-pvc', 10, 3)]
    ]; } },
    'banniere-microperforee': { option: 'Dimensions', valeurs: function (M) { return [
      ['3 m × 1 m', prixSurface(M, 'banniere-microperforee', 3, 1)],
      ['4 m × 1,5 m', prixSurface(M, 'banniere-microperforee', 4, 1.5)],
      ['6 m × 2 m', prixSurface(M, 'banniere-microperforee', 6, 2)]
    ]; } },
    'habillage-vitrine': { option: 'Surface', valeurs: function (M) { return [
      ['2 m² (2 × 1 m)', prixSurface(M, 'habillage-vitrine', 2, 1)],
      ['6 m² (3 × 2 m)', prixSurface(M, 'habillage-vitrine', 3, 2)],
      ['10 m² (5 × 2 m)', prixSurface(M, 'habillage-vitrine', 5, 2)]
    ]; } },
    'panneau-dibond': { option: 'Dimensions', valeurs: function (M) { return [
      ['100 × 70 cm', prixSurface(M, 'panneau-dibond', 1, 0.7)],
      ['140 × 100 cm', prixSurface(M, 'panneau-dibond', 1.4, 1)],
      ['200 × 100 cm', prixSurface(M, 'panneau-dibond', 2, 1)]
    ]; } },
    'enseigne-led': { option: 'Dimensions', valeurs: function (M) { return [
      ['100 × 40 cm', prixSurface(M, 'enseigne-led', 1, 0.4)],
      ['150 × 60 cm', prixSurface(M, 'enseigne-led', 1.5, 0.6)],
      ['200 × 80 cm', prixSurface(M, 'enseigne-led', 2, 0.8)],
      ['300 × 100 cm', prixSurface(M, 'enseigne-led', 3, 1)]
    ]; } },
    totem: { option: 'Dimensions', valeurs: function (M) { return [
      ['60 × 200 cm', prixSurface(M, 'totem', 0.6, 2)],
      ['80 × 250 cm', prixSurface(M, 'totem', 0.8, 2.5)]
    ]; } },
    rollup: { option: 'Quantité', valeurs: function (M) { return [
      ['1 roll-up', prixUnites(M, 'rollup', 1)],
      ['5 roll-ups', prixUnites(M, 'rollup', 5)],
      ['10 roll-ups', prixUnites(M, 'rollup', 10)]
    ]; } },
    stand: { option: 'Surface', valeurs: function (M) { return [
      ['9 m² (3 × 3)', prixSurface(M, 'stand', 3, 3)],
      ['12 m² (4 × 3)', prixSurface(M, 'stand', 4, 3)],
      ['18 m² (6 × 3)', prixSurface(M, 'stand', 6, 3)]
    ]; } },
    covering: { option: 'Surface', valeurs: function (M) { return [
      ['4 m² (utilitaire compact)', prixSurface(M, 'covering', 2, 2)],
      ['8 m² (fourgon)', prixSurface(M, 'covering', 4, 2)],
      ['12 m² (grand fourgon)', prixSurface(M, 'covering', 4, 3)]
    ]; } },
    'flyers-a5': { option: 'Tirage', valeurs: function (M) { return [
      ['500 exemplaires', prixLots(M, 'flyers-a5', 1)],
      ['2 000 exemplaires', prixLots(M, 'flyers-a5', 4)],
      ['5 000 exemplaires', prixLots(M, 'flyers-a5', 10)],
      ['10 000 exemplaires', prixLots(M, 'flyers-a5', 20)]
    ]; } },
    'flyers-a4': { option: 'Tirage', valeurs: function (M) { return [
      ['500 exemplaires', prixLots(M, 'flyers-a4', 1)],
      ['2 000 exemplaires', prixLots(M, 'flyers-a4', 4)],
      ['5 000 exemplaires', prixLots(M, 'flyers-a4', 10)]
    ]; } },
    'cartes-visite': { option: 'Tirage', valeurs: function (M) { return [
      ['500 exemplaires', prixLots(M, 'cartes-visite', 1)],
      ['2 000 exemplaires', prixLots(M, 'cartes-visite', 4)],
      ['5 000 exemplaires', prixLots(M, 'cartes-visite', 10)]
    ]; } },
    'affiches-a2': { option: 'Tirage', valeurs: function (M) { return [
      ['100 exemplaires', prixLots(M, 'affiches-a2', 1)],
      ['500 exemplaires', prixLots(M, 'affiches-a2', 5)],
      ['1 000 exemplaires', prixLots(M, 'affiches-a2', 10)]
    ]; } },
    textiles: { option: 'Quantité', valeurs: function (M) { return [
      ['24 pièces', prixUnites(M, 'textiles', 24)],
      ['50 pièces', prixUnites(M, 'textiles', 50)],
      ['100 pièces', prixUnites(M, 'textiles', 100)]
    ]; } },
    mugs: { option: 'Quantité', valeurs: function (M) { return [
      ['24 pièces', prixUnites(M, 'mugs', 24)],
      ['100 pièces', prixUnites(M, 'mugs', 100)]
    ]; } },
    stylos: { option: 'Quantité', valeurs: function (M) { return [
      ['100 pièces', prixUnites(M, 'stylos', 100)],
      ['500 pièces', prixUnites(M, 'stylos', 500)],
      ['1 000 pièces', prixUnites(M, 'stylos', 1000)]
    ]; } },
    'identite-visuelle': { option: 'Formule', valeurs: function (M) { return [
      ['Projet complet', M.produitParId('identite-visuelle').prix]
    ]; } },
    'contenus-reseaux': { option: 'Formule', valeurs: function (M) { return [
      ['1 mois', M.produitParId('contenus-reseaux').prix]
    ]; } }
  };

  function sku(produitId, index) {
    return 'SIG-' + String(produitId).toUpperCase().replace(/-/g, '_') + '-' + (index + 1);
  }

  /** Déclinaisons calculées d’un produit. */
  function decliner(M, produit) {
    var plan = PLAN[produit.id];
    if (!plan) return null;
    var valeurs = plan.valeurs(M);
    return {
      option: plan.option,
      valeurs: valeurs.map(function (paire, index) {
        return {
          libelle: paire[0],
          prixHT: paire[1],
          prixTTC: ttc(M, paire[1]),
          sku: sku(produit.id, index)
        };
      })
    };
  }

  function aDeclinaisons(produitId) {
    return Object.prototype.hasOwnProperty.call(PLAN, produitId);
  }

  function handle(texte) {
    return String(texte).toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }

  return {
    PLAN: PLAN,
    ttc: ttc,
    decliner: decliner,
    aDeclinaisons: aDeclinaisons,
    handle: handle,
    sku: sku
  };
});

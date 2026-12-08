/** MIENRASSOU SERVICES — vitrine connectée (panier par conditionnement). */
(function () {
  'use strict';

  var M = window.MoteurMienrassou;
  var V = window.VariantesMienrassou;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = M.formaterFCFA;
  var CLE = 'mienrassou.panier.v1';
  var etat = { panier: [], famille: 'tous', recherche: '', boutique: null };

  function echapper(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function api(chemin) {
    return fetch(chemin).then(function (r) {
      return r.json().catch(function () { throw new Error('Réponse invalide du serveur.'); });
    });
  }

  function charger() {
    try {
      var brut = localStorage.getItem(CLE);
      etat.panier = brut ? JSON.parse(brut) : [];
      if (!Array.isArray(etat.panier)) etat.panier = [];
    } catch (_) { etat.panier = []; }
  }

  function sauver() {
    try { localStorage.setItem(CLE, JSON.stringify(etat.panier)); } catch (_) { /* privé */ }
    var compte = etat.panier.reduce(function (s, l) { return s + l.quantite; }, 0);
    var badge = $('#panier-compte');
    if (badge) badge.textContent = compte;
  }

  // -------------------------------------------------------------------------
  // Affichage
  // -------------------------------------------------------------------------
  function rendreOnglets() {
    var zone = $('#onglets-famille');
    if (!zone) return;
    var familles = ['tous'];
    V.PRODUITS.forEach(function (p) { if (familles.indexOf(p.famille) === -1) familles.push(p.famille); });
    zone.innerHTML = familles.map(function (f) {
      return '<button type="button" class="puce" data-famille="' + echapper(f) + '" aria-pressed="' + (etat.famille === f) + '">' +
        (f === 'tous' ? 'Tout' : echapper(f)) + '</button>';
    }).join('');
  }

  function rendreGrille() {
    var zone = $('#grille-boutique');
    if (!zone) return;
    var recherche = etat.recherche.toLowerCase();
    var parents = V.PRODUITS.filter(function (p) {
      var bonneFamille = etat.famille === 'tous' || p.famille === etat.famille;
      var texte = (p.titre + ' ' + p.famille).toLowerCase();
      return bonneFamille && (!recherche || texte.indexOf(recherche) >= 0);
    });

    if (!parents.length) {
      zone.innerHTML = '<p class="recherche-vide">Aucun résultat.</p>';
      return;
    }

    zone.innerHTML = parents.map(function (parent) {
      var d = V.decliner(M, parent);
      var lignes = d.valeurs.map(function (v) {
        var produit = M.produitParId(v.conditionnement);
        var resumes = produit ? produit.resume : '';
        return '<div class="variante-ligne">' +
          '<div><strong>' + echapper(v.libelle) + '</strong>' +
            '<em>Réf. ' + echapper(v.sku) + (v.gamme === 'gros' ? ' · format gros' : '') + ' · ' + v.poidsG + ' g</em>' +
            (resumes ? '<em style="color:#7a7466">' + echapper(resumes.slice(0, 92)) + (resumes.length > 92 ? '…' : '') + '</em>' : '') +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:flex-end">' +
            '<strong>' + fmt(v.prixTTC) + '</strong>' +
            '<button type="button" class="btn" data-ajouter="' + v.conditionnement + '">Ajouter</button>' +
          '</div>' +
        '</div>';
      }).join('');

      return '<article class="produit-groupe fiche-produit" id="produit-' + parent.id + '">' +
        '<header class="produit-groupe__entete">' +
          '<img src="' + parent.image + '" alt="' + echapper(parent.titre) + '" loading="lazy" width="1200" height="896">' +
          '<div><span class="carte-produit__famille">' + echapper(parent.famille) + '</span>' +
            '<h3 style="margin:2px 0 0;font-size:19px">' + echapper(parent.titre) + '</h3></div>' +
        '</header>' +
        '<div class="produit-groupe__corps"><div class="variantes-liste mt-2">' + lignes + '</div></div>' +
      '</article>';
    }).join('');
  }

  // -------------------------------------------------------------------------
  // Panier
  // -------------------------------------------------------------------------
  function ajouter(conditionnement) {
    var v = V.variante(M, conditionnement);
    var p = M.produitParId(conditionnement);
    if (!v || !p) return;
    var existante = etat.panier.filter(function (l) { return l.conditionnement === conditionnement; })[0];
    if (existante) existante.quantite += 1;
    else {
      etat.panier.push({
        conditionnement: conditionnement,
        nom: p.nom,
        libelle: v.libelle,
        gamme: v.gamme,
        prixTTCUnitaire: v.prixTTC,
        quantite: 1
      });
    }
    sauver();
    rendrePanier();
    if (window.innerWidth < 1000) $('#panier').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function modifier(index, delta) {
    var ligne = etat.panier[index];
    if (!ligne) return;
    ligne.quantite = Math.max(1, Math.min(2000, ligne.quantite + delta));
    sauver();
    rendrePanier();
  }

  function rendrePanier() {
    var zone = $('#panier-lignes');
    var totaux = $('#panier-totaux');
    if (!zone) return;
    if (!etat.panier.length) {
      zone.innerHTML = '<p class="panier-vide">Votre panier est vide.<br>Choisissez un conditionnement.</p>';
      totaux.innerHTML = '';
      $('#b-passer').setAttribute('aria-disabled', 'true');
      $('#b-passer').style.opacity = '.5';
      $('#b-passer').style.pointerEvents = 'none';
      return;
    }
    $('#b-passer').removeAttribute('aria-disabled');
    $('#b-passer').style.opacity = '';
    $('#b-passer').style.pointerEvents = '';

    zone.innerHTML = etat.panier.map(function (l, index) {
      return '<div class="panier__ligne">' +
        '<div><strong>' + echapper(l.nom) + '</strong></div>' +
        '<div style="text-align:right;font-weight:700">' + fmt(l.prixTTCUnitaire * l.quantite) + '</div>' +
        '<small>' + echapper(l.libelle) + ' · ' + fmt(l.prixTTCUnitaire) + ' l’unité</small>' +
        '<div class="panier__outils">' +
          '<button type="button" data-moins="' + index + '" aria-label="Retirer une unité">−</button>' +
          '<span>' + l.quantite + '</span>' +
          '<button type="button" data-plus="' + index + '" aria-label="Ajouter une unité">+</button>' +
          '<button type="button" data-suppr="' + index + '" aria-label="Supprimer" style="width:auto;padding:0 7px;font-size:11px">retirer</button>' +
        '</div></div>';
    }).join('');

    var sousTotal = etat.panier.reduce(function (s, l) { return s + l.prixTTCUnitaire * l.quantite; }, 0);
    var sousTotalHT = Math.round(sousTotal / (1 + M.TVA_TAUX));
    var gros = etat.panier.some(function (l) { return l.gamme === 'gros'; });
    var minimum = gros ? M.MINIMUM_GROS_HT : M.MINIMUM_DETAIL_HT;
    var manque = Math.max(0, minimum - sousTotalHT);

    totaux.innerHTML = '' +
      '<div class="recap__ligne"><span>Sous-total TTC</span><span>' + fmt(sousTotal) + '</span></div>' +
      '<div class="recap__ligne recap__ligne--total"><span>Total TTC</span><span>' + fmt(sousTotal) + '</span></div>' +
      (manque ? '<p class="recap__info" style="color:#8a4a1a">Encore ' + fmt(manque) + ' HT pour atteindre le minimum ' +
        (gros ? 'de gros' : 'de commande') + '.</p>' : '<p class="recap__info">Transport calculé au poids réel à l’étape suivante, à votre charge. Retrait gratuit à Boundiali.</p>');
  }

  function rendreBandeau() {
    var zone = $('#bandeau-sync');
    if (!zone) return;
    var b = etat.boutique;
    if (!b) { zone.textContent = 'Serveur boutique injoignable : le panier fonctionne mais la commande ne peut pas être envoyée.'; return; }
    if (b.shopify && b.shopify.configure) {
      zone.innerHTML = '<strong>Shopify connecté</strong> — ' + echapper(b.shopify.boutique) + '. Les produits et commandes se synchronisent.';
    } else {
      zone.innerHTML = '<strong>Commande par devis</strong> — les commandes passent par l’API MIENRASSOU SERVICES et vous êtes rappelé sous 24 h. ' +
        'Le paiement par carte s’active en <a href="shopify.html">branchant Shopify</a> (2 variables, aucun code).';
    }
  }

  async function demarrer() {
    $('#annee').textContent = new Date().getFullYear();
    charger();
    sauver();
    rendreOnglets();
    rendreGrille();
    rendrePanier();

    document.addEventListener('click', function (e) {
      var ajout = e.target.closest('[data-ajouter]');
      if (ajout) { ajouter(ajout.getAttribute('data-ajouter')); return; }
      var plus = e.target.closest('[data-plus]');
      if (plus) { modifier(Number(plus.getAttribute('data-plus')), 1); return; }
      var moins = e.target.closest('[data-moins]');
      if (moins) { modifier(Number(moins.getAttribute('data-moins')), -1); return; }
      var suppr = e.target.closest('[data-suppr]');
      if (suppr) {
        etat.panier.splice(Number(suppr.getAttribute('data-suppr')), 1);
        sauver(); rendrePanier(); return;
      }
      var famille = e.target.closest('[data-famille]');
      if (famille) {
        etat.famille = famille.getAttribute('data-famille');
        rendreOnglets(); rendreGrille();
      }
    });

    $('#recherche-boutique').addEventListener('input', function (e) {
      etat.recherche = e.target.value.trim();
      rendreGrille();
    });

    try { etat.boutique = await api('/api/boutique'); } catch (_) { etat.boutique = null; }
    rendreBandeau();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();

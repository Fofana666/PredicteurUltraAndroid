/**
 * Atelier SIGNAL — vitrine connectée (panier + commande).
 * Panier conservé dans localStorage, prix recalculés côté serveur à la commande.
 */
(function () {
  'use strict';

  var M = window.MoteurSignal;
  var V = window.VariantesSignal;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = M.formaterFCFA;

  var CLE_PANIER = 'signal.panier.v1';
  var etat = { panier: [], famille: 'tous', recherche: '', catalogue: null, boutique: null };

  // -------------------------------------------------------------------------
  // Utilitaires
  // -------------------------------------------------------------------------
  function echapper(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function api(chemin, options) {
    return fetch(chemin, Object.assign({ headers: { 'Content-Type': 'application/json' } }, options || {}))
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (corps) {
          if (!r.ok) {
            var e = new Error(corps.erreur || (corps.erreurs && corps.erreurs[0]) || 'Erreur ' + r.status);
            e.details = corps.erreurs || corps.details;
            throw e;
          }
          return corps;
        });
      });
  }

  function identifiantLigne(item) {
    return item.produitId + '::' + item.variante;
  }

  function chargerPanier() {
    try {
      var brut = localStorage.getItem(CLE_PANIER);
      etat.panier = brut ? JSON.parse(brut) : [];
      if (!Array.isArray(etat.panier)) etat.panier = [];
    } catch (_) { etat.panier = []; }
  }

  function sauverPanier() {
    try { localStorage.setItem(CLE_PANIER, JSON.stringify(etat.panier)); } catch (_) { /* navigation privée */ }
    var compte = etat.panier.reduce(function (s, l) { return s + l.quantite; }, 0);
    var badge = $('#panier-compte');
    if (badge) badge.textContent = compte;
  }

  // -------------------------------------------------------------------------
  // Catalogue affiché
  // -------------------------------------------------------------------------
  function familles() {
    var vues = [];
    M.CATALOGUE.forEach(function (p) { if (vues.indexOf(p.famille) === -1) vues.push(p.famille); });
    return vues;
  }

  function rendreOnglets() {
    var zone = $('#onglets-famille');
    if (!zone) return;
    zone.innerHTML = ['tous'].concat(familles()).map(function (f) {
      return '<button type="button" class="puce" data-famille="' + echapper(f) + '" aria-pressed="' +
        (etat.famille === f) + '">' + (f === 'tous' ? 'Tout' : echapper(f)) + '</button>';
    }).join('');
  }

  function rendreGrille() {
    var zone = $('#grille-boutique');
    if (!zone) return;
    var recherche = etat.recherche.toLowerCase();
    var liste = M.CATALOGUE.filter(function (p) {
      var bonneFamille = etat.famille === 'tous' || p.famille === etat.famille;
      var bonTexte = !recherche || (p.nom + ' ' + p.famille + ' ' + p.resume).toLowerCase().indexOf(recherche) >= 0;
      return bonneFamille && bonTexte;
    });

    if (!liste.length) {
      zone.innerHTML = '<p class="recherche-vide">Aucun résultat. Essayez un autre mot.</p>';
      return;
    }

    zone.innerHTML = liste.map(function (p) {
      var defaut = V.decliner(M, p);
      var prixMin = defaut ? Math.min.apply(null, defaut.valeurs.map(function (v) { return v.prixTTC; })) : VariantesPrixFallback(p);
      var variantesHtml = '';
      if (defaut) {
        variantesHtml = '<div class="variantes-liste mt-2">' + defaut.valeurs.map(function (v) {
          return '<div class="variante-ligne">' +
            '<div>' + echapper(v.libelle) + '<em>Réf. ' + echapper(v.sku) + '</em></div>' +
            '<div style="display:flex;align-items:center;gap:10px"><strong>' + fmt(v.prixTTC) + '</strong>' +
            '<button type="button" class="btn" data-ajouter="' + p.id + '" data-variante="' + echapper(v.libelle) + '" data-prix="' + v.prixTTC + '">Ajouter</button></div>' +
            '</div>';
        }).join('') + '</div>';
      } else {
        variantesHtml = '<p class="note-petite mt-2">Sur devis uniquement — <a href="index.html#devis">configurer dans le devis</a>.</p>';
      }

      return '<article class="carte-produit fiche-produit" id="produit-' + p.id + '">' +
        '<div class="carte-produit__media">' +
          (p.populaire ? '<span class="etiquette etiquette--populaire">Populaire</span>' : '') +
          '<img src="' + p.image + '" alt="' + echapper(p.nom) + '" loading="lazy" width="1200" height="896">' +
        '</div>' +
        '<div class="carte-produit__corps">' +
          '<span class="carte-produit__famille">' + echapper(p.famille) + '</span>' +
          '<h3 class="carte-produit__nom">' + echapper(p.nom) + '</h3>' +
          '<p class="carte-produit__resume">' + echapper(p.resume) + '</p>' +
          '<div class="rangee" style="justify-content:space-between;padding-top:10px;border-top:1px dashed var(--bord)">' +
            '<div><span class="prix">' + fmt(prixMin) + '</span><br><span class="badge-mode">' + (defaut ? 'à partir de · TTC' : 'sur devis') + '</span></div>' +
            (defaut ? '<span class="badge-mode">' + echapper(defaut.option) + '</span>' : '') +
          '</div>' +
          variantesHtml +
        '</div>' +
      '</article>';
    }).join('');
  }

  function VariantesPrixFallback(p) {
    var ligne = M.calculerLigne({ produit: p.id, quantite: p.minMesure || 1, largeur: 3, hauteur: 1 });
    return ligne.erreurs ? p.prix : Math.round(ligne.totalLigneHT * (1 + M.TVA_TAUX));
  }

  // -------------------------------------------------------------------------
  // Panier
  // -------------------------------------------------------------------------
  function ajouterAuPanier(produitId, libelleVariante, prixTTC) {
    var cle = produitId + '::' + libelleVariante;
    var existante = etat.panier.filter(function (l) { return identifiantLigne(l) === cle; })[0];
    if (existante) existante.quantite += 1;
    else {
      var produit = M.produitParId(produitId);
      etat.panier.push({
        produitId: produitId,
        nom: produit ? produit.nom : produitId,
        variante: libelleVariante,
        prixTTCUnitaire: prixTTC,
        quantite: 1
      });
    }
    sauverPanier();
    rendrePanier();
    var panier = $('#panier');
    if (panier && window.innerWidth < 1000) panier.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function modifierQuantite(index, delta) {
    var ligne = etat.panier[index];
    if (!ligne) return;
    ligne.quantite = Math.max(1, Math.min(999, ligne.quantite + delta));
    sauverPanier();
    rendrePanier();
  }

  function supprimerLigne(index) {
    etat.panier.splice(index, 1);
    sauverPanier();
    rendrePanier();
  }

  function totauxPanier() {
    var sousTotalTTC = etat.panier.reduce(function (s, l) { return s + l.prixTTCUnitaire * l.quantite; }, 0);
    var zone = M.zoneParId($('#b-zone') ? $('#b-zone').value : 'abidjan');
    var livraisonTTC = Math.round(zone.prix * (1 + M.TVA_TAUX));
    var totalTTC = sousTotalTTC + livraisonTTC;
    var totalHT = Math.round(totalTTC / (1 + M.TVA_TAUX));
    return {
      articles: etat.panier.reduce(function (s, l) { return s + l.quantite; }, 0),
      sousTotalTTC: sousTotalTTC,
      livraisonTTC: livraisonTTC,
      totalTTC: totalTTC,
      tva: totalTTC - totalHT,
      totalHT: totalHT,
      zone: zone
    };
  }

  function rendrePanier() {
    var zone = $('#panier-lignes');
    var totaux = $('#panier-totaux');
    if (!zone || !totaux) return;
    if (!etat.panier.length) {
      zone.innerHTML = '<p class="panier-vide">Votre panier est vide.<br>Choisissez une variante ci-contre.</p>';
      totaux.innerHTML = '';
      var bouton = $('#b-commander');
      if (bouton) bouton.disabled = true;
      return;
    }
    zone.innerHTML = etat.panier.map(function (ligne, index) {
      return '<div class="panier__ligne">' +
        '<div><strong>' + echapper(ligne.nom) + '</strong></div>' +
        '<div style="text-align:right;font-weight:700">' + fmt(ligne.prixTTCUnitaire * ligne.quantite) + '</div>' +
        '<small>' + echapper(ligne.variante) + ' · ' + fmt(ligne.prixTTCUnitaire) + ' l’unité</small>' +
        '<div class="panier__outils">' +
          '<button type="button" data-moins="' + index + '" aria-label="Retirer une unité">−</button>' +
          '<span>' + ligne.quantite + '</span>' +
          '<button type="button" data-plus="' + index + '" aria-label="Ajouter une unité">+</button>' +
          '<button type="button" data-suppr="' + index + '" aria-label="Supprimer la ligne" style="width:auto;padding:0 7px;font-weight:600;font-size:11px">retirer</button>' +
        '</div>' +
      '</div>';
    }).join('');

    var t = totauxPanier();
    totaux.innerHTML = '' +
      '<div class="recap__ligne"><span>Sous-total (' + t.articles + ' article' + (t.articles > 1 ? 's' : '') + ')</span><span>' + fmt(t.sousTotalTTC) + '</span></div>' +
      '<div class="recap__ligne"><span>Livraison — ' + echapper(t.zone.nom) + '</span><span>' + (t.livraisonTTC ? fmt(t.livraisonTTC) : 'Offerte') + '</span></div>' +
      '<div class="recap__ligne"><span>dont TVA 18 %</span><span>' + fmt(t.tva) + '</span></div>' +
      '<div class="recap__ligne recap__ligne--total"><span>Total TTC</span><span>' + fmt(t.totalTTC) + '</span></div>';
    var bouton = $('#b-commander');
    if (bouton) bouton.disabled = false;
  }

  // -------------------------------------------------------------------------
  // Commande
  // -------------------------------------------------------------------------
  async function commander() {
    var erreur = $('#b-erreur');
    var succes = $('#b-succes');
    var bouton = $('#b-commander');
    erreur.textContent = '';
    succes.textContent = '';

    if (!etat.panier.length) { erreur.textContent = 'Votre panier est vide.'; return; }
    var nom = $('#b-nom').value.trim();
    var telephone = $('#b-telephone').value.trim();
    var email = $('#b-email').value.trim();
    var ville = $('#b-ville').value.trim();
    if (nom.length < 2) { erreur.textContent = 'Indiquez votre nom.'; return; }
    if (telephone.length < 8 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { erreur.textContent = 'Indiquez un téléphone ou un e-mail valide.'; return; }
    if (ville.length < 2) { erreur.textContent = 'Indiquez votre quartier ou votre ville.'; return; }
    if (!$('#b-consentement').checked) { erreur.textContent = 'Cochez l’accord pour traiter votre commande.'; return; }

    var moyen = ($$('input[name="paiement"]').filter(function (r) { return r.checked; })[0] || {}).value || 'virement';

    bouton.disabled = true;
    bouton.textContent = 'Enregistrement…';
    try {
      var reponse = await api('/api/commandes', {
        method: 'POST',
        body: JSON.stringify({
          canal: 'site',
          paiement: moyen,
          livraison: $('#b-zone').value,
          client: {
            nom: nom,
            entreprise: $('#b-entreprise').value.trim(),
            telephone: telephone,
            email: email,
            ville: ville
          },
          notes: $('#b-notes').value.trim(),
          lignes: etat.panier.map(function (l) {
            return {
              produitId: l.produitId,
              variante: l.variante,
              quantite: l.quantite,
              prixTTCUnitaire: l.prixTTCUnitaire
            };
          }),
          consentement: true
        })
      });

      var cmd = reponse.commande;
      if (reponse.paiementLigne && reponse.paiementLigne.url) {
        window.location.href = reponse.paiementLigne.url;
        return;
      }
      $('#etape-livraison').classList.add('masque');
      $('#confirmation-commande').classList.remove('masque');
      $('#conf-numero').innerHTML = 'Commande <strong>' + echapper(cmd.numero) + '</strong> — ' + fmt(cmd.totalTTC) +
        '<br>' + (reponse.paiementLigne
          ? 'Paiement en ligne : le bouton de paiement Shopify est fourni par la boutique une fois branchée.'
          : 'Un conseiller vous appelle sous 24 h ouvrées pour confirmer le paiement et la maquette.');
      var lien = '/suivi.html?commande=' + encodeURIComponent(cmd.numero) + '&k=' + encodeURIComponent(cmd.suiviKey);
      $('#conf-lien').innerHTML = '<a href="' + lien + '">Suivre ma commande ↗</a>';
      var texte = 'Bonjour Atelier SIGNAL, je viens de passer la commande ' + cmd.numero +
        ' (' + fmt(cmd.totalTTC) + ' TTC). Je souhaite confirmer les détails.';
      var whatsapp = $('#conf-whatsapp');
      whatsapp.href = 'https://wa.me/' + (reponse.atelier && reponse.atelier.whatsapp ? reponse.atelier.whatsapp : '2250700000000') +
        '?text=' + encodeURIComponent(texte);
      etat.panier = [];
      sauverPanier();
    } catch (e) {
      erreur.innerHTML = echapper(e.message) + (e.details && e.details.length ? '<br>' + e.details.map(echapper).join('<br>') : '');
    }
    bouton.disabled = false;
    bouton.textContent = 'Enregistrer ma commande';
  }

  // -------------------------------------------------------------------------
  // Bandeau de synchronisation
  // -------------------------------------------------------------------------
  function rendreBandeauSync() {
    var zone = $('#bandeau-sync');
    if (!zone) return;
    var b = etat.boutique;
    if (!b) { zone.innerHTML = 'Serveur boutique injoignable : le panier fonctionne, mais la commande ne peut pas être envoyée.'; return; }
    if (b.shopify && b.shopify.configure) {
      zone.innerHTML = '<strong>Shopify connecté</strong> — ' + echapper(b.shopify.boutique) +
        '. Les produits et commandes se synchronisent avec votre admin.';
    } else {
      zone.innerHTML = '<strong>Mode vitrine locale</strong> — les prix et commandes passent par l’API de l’atelier. ' +
        'Pour le paiement en ligne, <a href="shopify.html">branchez votre boutique Shopify</a> (2 variables d’environnement, aucun code).';
    }
  }

  // -------------------------------------------------------------------------
  // Démarrage
  // -------------------------------------------------------------------------
  async function demarrer() {
    var annee = $('#annee');
    if (annee) annee.textContent = new Date().getFullYear();

    chargerPanier();
    sauverPanier();
    rendreOnglets();
    rendreGrille();

    var selectZone = $('#b-zone');
    selectZone.innerHTML = M.ZONES.map(function (z) {
      return '<option value="' + z.id + '">' + echapper(z.nom) + ' — ' + (z.prix ? 'livraison ' + M.formaterFCFA(Math.round(z.prix * (1 + M.TVA_TAUX))) + ' TTC' : 'gratuit') + '</option>';
    }).join('');
    selectZone.value = 'abidjan';
    function majZone() {
      var z = M.zoneParId(selectZone.value);
      $('#b-zone-aide').textContent = z.delaiSup ? 'Délai supplémentaire : ' + z.delaiSup + ' jour(s).' : 'Pas de délai supplémentaire.';
      rendrePanier();
    }
    selectZone.addEventListener('change', majZone);
    majZone();

    rendrePanier();

    document.addEventListener('click', function (e) {
      var ajout = e.target.closest('[data-ajouter]');
      if (ajout) {
        ajouterAuPanier(ajout.getAttribute('data-ajouter'), ajout.getAttribute('data-variante'), Number(ajout.getAttribute('data-prix')));
        return;
      }
      var plus = e.target.closest('[data-plus]');
      if (plus) { modifierQuantite(Number(plus.getAttribute('data-plus')), 1); return; }
      var moins = e.target.closest('[data-moins]');
      if (moins) { modifierQuantite(Number(moins.getAttribute('data-moins')), -1); return; }
      var suppr = e.target.closest('[data-suppr]');
      if (suppr) { supprimerLigne(Number(suppr.getAttribute('data-suppr'))); return; }
      var famille = e.target.closest('[data-famille]');
      if (famille) {
        etat.famille = famille.getAttribute('data-famille');
        rendreOnglets();
        rendreGrille();
        return;
      }
      if (e.target.closest('#b-commander')) { commander(); return; }
      if (e.target.closest('#nouvelle-commande')) {
        location.reload();
        return;
      }
    });

    $('#recherche-boutique').addEventListener('input', function (e) {
      etat.recherche = e.target.value.trim();
      rendreGrille();
    });

    try {
      etat.boutique = await api('/api/boutique');
    } catch (_) {
      etat.boutique = null;
    }
    rendreBandeauSync();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();

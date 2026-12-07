/** Atelier SIGNAL — tunnel de commande (acompte + livraison). */
(function () {
  'use strict';

  var M = window.MoteurSignal;
  var V = window.VariantesSignal;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = M.formaterFCFA;
  var CLE = 'signal.panier.v1';
  var panier = [];
  var boutique = null;

  function echapper(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function charger() {
    try { panier = JSON.parse(localStorage.getItem(CLE) || '[]') || []; } catch (_) { panier = []; }
  }

  function zoneCourante() {
    return M.zoneParId($('#c-zone').value);
  }

  function totaux() {
    var sousTotal = panier.reduce(function (s, l) { return s + l.prixTTCUnitaire * l.quantite; }, 0);
    var livraison = Math.round(zoneCourante().prix * (1 + M.TVA_TAUX));
    var total = sousTotal + livraison;
    return { sousTotal: sousTotal, livraison: livraison, total: total, acompte: Math.round(total / 2) };
  }

  function rendre() {
    var zone = $('#lignes-panier');
    if (!panier.length) {
      zone.innerHTML = '<p class="note-petite">Votre panier est vide. <a href="boutique.html">Retour à la boutique</a></p>' +
        '<p class="note-petite">Vous pouvez aussi <a href="index.html#devis">demander un devis sur mesure</a>.</p>';
      $('#totaux').innerHTML = '';
      $('#b-payer').disabled = true;
      return;
    }
    $('#b-payer').disabled = false;
    zone.innerHTML = panier.map(function (l) {
      return '<div class="recap__ligne"><span>' + echapper(l.nom) + '<br><small>' + echapper(l.variante) + ' × ' + l.quantite + '</small></span><span>' + fmt(l.prixTTCUnitaire * l.quantite) + '</span></div>';
    }).join('');
    var t = totaux();
    $('#totaux').innerHTML = '' +
      '<div class="recap__ligne"><span>Sous-total TTC</span><span>' + fmt(t.sousTotal) + '</span></div>' +
      '<div class="recap__ligne"><span>Livraison — ' + echapper(zoneCourante().nom) + '</span><span>' + (t.livraison ? fmt(t.livraison) : 'Offerte') + '</span></div>' +
      '<div class="recap__ligne recap__ligne--total"><span>Total TTC</span><span>' + fmt(t.total) + '</span></div>' +
      '<div class="recap__ligne" style="font-size:16px"><span>Acompte à payer (50 %)</span><span>' + fmt(t.acompte) + '</span></div>';
  }

  function rendreRecommandations() {
    var zone = $('#recommandations');
    var suggestions = [
      { id: 'cartes-visite', titre: 'Cartes de visite', texte: '500 exemplaires, 350 g pelliculé. Le complément le plus demandé avec une bâche.' },
      { id: 'rollup', titre: 'Roll-up 85 × 200', texte: 'Pour présenter l’offre à l’accueil ou sur un salon, monté en 2 minutes.' },
      { id: 'flyers-a5', titre: '500 flyers A5', texte: 'Le support le moins cher pour transformer un passage en devanture en client.' }
    ];
    zone.innerHTML = suggestions.map(function (s) {
      var produit = M.produitParId(s.id);
      var d = V.decliner(M, produit);
      var variante = d ? d.valeurs[0] : null;
      return '<div class="reco"><strong>' + echapper(s.titre) + '</strong><p>' + echapper(s.texte) + '</p>' +
        (variante ? '<span>' + fmt(variante.prixTTC) + ' TTC</span> ' +
          '<button type="button" class="btn btn--petit btn--fantome" data-reco="' + s.id + '" data-variante="' + echapper(variante.libelle) + '" data-prix="' + variante.prixTTC + '">Ajouter</button>'
          : '<a class="btn btn--petit btn--fantome" href="index.html#devis">Sur devis</a>') +
        '</div>';
    }).join('');
  }

  function ajouterReco(id, variante, prix) {
    var produit = M.produitParId(id);
    var cle = id + '::' + variante;
    var existante = panier.filter(function (l) { return l.produitId + '::' + l.variante === cle; })[0];
    if (existante) existante.quantite += 1;
    else panier.push({ produitId: id, nom: produit.nom, variante: variante, prixTTCUnitaire: prix, quantite: 1 });
    try { localStorage.setItem(CLE, JSON.stringify(panier)); } catch (_) { /* stockage plein */ }
    rendre();
  }

  async function confirmer() {
    var alerte = $('#alerte');
    alerte.textContent = '';
    if (!panier.length) { alerte.textContent = 'Votre panier est vide.'; return; }
    var nom = $('#c-nom').value.trim();
    var tel = $('#c-telephone').value.trim();
    var email = $('#c-email').value.trim();
    var adresse = $('#c-adresse').value.trim();
    if (nom.length < 2) { alerte.textContent = 'Indiquez votre nom.'; return; }
    if (tel.length < 8 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { alerte.textContent = 'Indiquez un téléphone ou un e-mail valide.'; return; }
    if (!$('#c-consentement').checked) { alerte.textContent = 'Acceptez les conditions de vente pour continuer.'; return; }
    var moyen = ($$('input[name="paiement"]').filter(function (r) { return r.checked; })[0] || {}).value || 'virement';
    var bouton = $('#b-payer');
    bouton.disabled = true;
    bouton.textContent = 'Traitement…';
    try {
      var reponse = await fetch('/api/commandes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          canal: 'site',
          paiement: moyen,
          livraison: $('#c-zone').value,
          client: {
            nom: nom,
            entreprise: $('#c-entreprise').value.trim(),
            telephone: tel,
            email: email,
            ville: adresse || $('#c-zone').value
          },
          notes: (adresse ? 'Adresse : ' + adresse + '. ' : '') + $('#c-creneau').value + '. ' + $('#c-notes').value.trim(),
          lignes: panier.map(function (l) {
            return { produitId: l.produitId, variante: l.variante, quantite: l.quantite, prixTTCUnitaire: l.prixTTCUnitaire };
          }),
          consentement: true
        })
      });
      var corps = await reponse.json().catch(function () { return {}; });
      if (!reponse.ok) throw new Error(corps.erreur || (corps.erreurs || []).join(' ; ') || 'Erreur ' + reponse.status);

      var cmd = corps.commande;
      if (corps.paiementLigne && corps.paiementLigne.url) {
        window.location.href = corps.paiementLigne.url;
        return;
      }
      try { localStorage.removeItem(CLE); } catch (_) { /* rien */ }
      window.location.href = '/suivi.html?commande=' + encodeURIComponent(cmd.numero) + '&k=' + encodeURIComponent(cmd.suiviKey) + '&nouvelle=1';
    } catch (e) {
      alerte.textContent = e.message;
      bouton.disabled = false;
      bouton.textContent = 'Confirmer et payer l’acompte';
    }
  }

  async function demarrer() {
    $('#annee').textContent = new Date().getFullYear();
    charger();
    var select = $('#c-zone');
    select.innerHTML = M.ZONES.map(function (z) {
      return '<option value="' + z.id + '">' + echapper(z.nom) + ' — ' + (z.prix ? fmt(Math.round(z.prix * 1.18)) + ' TTC' : 'gratuit') + '</option>';
    }).join('');
    select.value = 'abidjan';
    select.addEventListener('change', rendre);

    try {
      boutique = await (await fetch('/api/boutique')).json();
    } catch (_) { boutique = null; }
    var paiementLigneDispo = Boolean(boutique && boutique.paiement && boutique.paiement.enLigneDisponible);
    var boutonShopify = $('input[name="paiement"][value="shopify"]');
    if (!paiementLigneDispo) {
      boutonShopify.disabled = true;
      $('input[name="paiement"][value="virement"]').checked = true;
      $('#paiement-note').textContent = 'Le paiement en ligne s’active dès que la boutique Shopify est branchée côté serveur. En attendant, le virement ou le comptant fonctionnent.';
    } else {
      $('#paiement-note').textContent = 'Le bouton « payer » ouvre la facture sécurisée Shopify : aucune donnée bancaire ne transite par ce site.';
    }

    document.addEventListener('click', function (e) {
      var reco = e.target.closest('[data-reco]');
      if (reco) {
        ajouterReco(reco.getAttribute('data-reco'), reco.getAttribute('data-variante'), Number(reco.getAttribute('data-prix')));
        return;
      }
      if (e.target.closest('#b-payer')) confirmer();
    });

    rendre();
    rendreRecommandations();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();

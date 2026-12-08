/** MIENRASSOU SERVICES — tunnel de commande. */
(function () {
  'use strict';

  var M = window.MoteurMienrassou;
  var V = window.VariantesMienrassou;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = M.formaterFCFA;
  var CLE = 'mienrassou.panier.v1';
  var panier = [];

  function echapper(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function zone() { return M.zoneParId($('#c-zone').value); }

  function totaux() {
    var sousTotalHT = panier.reduce(function (s, l) {
      var p = M.produitParId(l.conditionnement);
      return s + (p ? p.prix * M.mesureDe(p, l.quantite) : 0);
    }, 0);
    var gros = panier.some(function (l) { return l.gamme === 'gros'; });
    var poidsG = panier.reduce(function (s, l) {
      return s + M.poidsDe(l.conditionnement) * l.quantite;
    }, 0);
    var transport = M.calculerTransport(zone().id, poidsG, sousTotalHT);
    var livraisonHT = transport.transportHT;
    var totalHT = sousTotalHT + livraisonHT;
    var tva = Math.round(totalHT * M.TVA_TAUX);
    return {
      gros: gros,
      sousTotalHT: sousTotalHT,
      livraisonHT: livraisonHT,
      transport: transport,
      poidsKg: transport.poidsKg,
      colis: transport.colis,
      totalHT: totalHT,
      tva: tva,
      totalTTC: totalHT + tva,
      acompte: Math.round((totalHT + tva) / 2),
      minimum: gros ? M.MINIMUM_GROS_HT : M.MINIMUM_DETAIL_HT
    };
  }

  function rendre() {
    var zoneLignes = $('#lignes-panier');
    if (!panier.length) {
      zoneLignes.innerHTML = '<p class="note-petite">Votre panier est vide. <a href="boutique.html">Retour à la boutique</a></p>';
      $('#totaux').innerHTML = '';
      $('#b-confirmer').disabled = true;
      return;
    }
    $('#b-confirmer').disabled = false;
    zoneLignes.innerHTML = panier.map(function (l) {
      return '<div class="recap__ligne"><span>' + echapper(l.nom) + '<br><small>' + echapper(l.libelle) + ' × ' + l.quantite +
        '</small></span><span>' + fmt(l.prixTTCUnitaire * l.quantite) + '</span></div>';
    }).join('');
    var t = totaux();
    $('#totaux').innerHTML = '' +
      '<div class="recap__ligne"><span>Sous-total HT</span><span>' + fmt(t.sousTotalHT) + '</span></div>' +
      '<div class="recap__ligne"><span>Transport (' + t.poidsKg + ' kg' + (t.colis > 1 ? ', ' + t.colis + ' colis' : '') + ')</span><span>' +
        (t.livraisonHT ? fmt(t.livraisonHT) : 'Gratuit') + '</span></div>' +
      '<div class="recap__info">' + echapper(t.transport.transporteur || '') + ' — à la charge du client, payé au transporteur.</div>' +
      (t.transport.mode === 'valeur' ? '<div class="recap__info">Barème selon la valeur de la marchandise.</div>' : '') +
      '<div class="recap__ligne"><span>TVA 18 %</span><span>' + fmt(t.tva) + '</span></div>' +
      '<div class="recap__ligne recap__ligne--total"><span>Total TTC</span><span>' + fmt(t.totalTTC) + '</span></div>' +
      '<div class="recap__ligne"><span>Acompte (50 %)</span><span>' + fmt(t.acompte) + '</span></div>' +
      (t.sousTotalHT < t.minimum ? '<p class="recap__info" style="color:#8a4a1a">Minimum ' + (t.gros ? 'de gros' : 'de commande') + ' : ' + fmt(t.minimum) + ' HT.</p>' : '');
  }

  async function confirmer() {
    var alerte = $('#alerte');
    var succes = $('#succes');
    alerte.textContent = '';
    succes.textContent = '';
    if (!panier.length) { alerte.textContent = 'Votre panier est vide.'; return; }
    var nom = $('#c-nom').value.trim();
    var tel = $('#c-telephone').value.trim();
    var email = $('#c-email').value.trim();
    var adresse = $('#c-adresse').value.trim();
    if (nom.length < 2) { alerte.textContent = 'Indiquez votre nom.'; return; }
    if (tel.length < 8 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { alerte.textContent = 'Indiquez un téléphone ou un e-mail valide.'; return; }
    if (!$('#c-consentement').checked) { alerte.textContent = 'Acceptez les conditions pour continuer.'; return; }
    var moyen = ($$('input[name="paiement"]').filter(function (r) { return r.checked; })[0] || {}).value || 'virement';
    var bouton = $('#b-confirmer');
    bouton.disabled = true;
    bouton.textContent = 'Enregistrement…';
    try {
      var reponse = await fetch('/api/commandes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paiement: moyen,
          livraison: $('#c-zone').value,
          client: {
            nom: nom,
            entreprise: $('#c-entreprise').value.trim(),
            telephone: tel,
            email: email,
            ville: adresse || $('#c-zone').value
          },
          notes: ($('#c-creneau').value + '. ' + $('#c-notes').value.trim()).trim(),
          lignes: panier.map(function (l) { return { conditionnement: l.conditionnement, quantite: l.quantite }; }),
          consentement: true
        })
      });
      var corps = await reponse.json().catch(function () { return {}; });
      if (!reponse.ok) throw new Error(corps.erreur || (corps.erreurs || []).join(' ; ') || 'Erreur ' + reponse.status);

      if (corps.paiementLigne && corps.paiementLigne.url) {
        window.location.href = corps.paiementLigne.url;
        return;
      }
      try { localStorage.removeItem(CLE); } catch (_) { /* rien */ }
      window.location.href = '/suivi.html?commande=' + encodeURIComponent(corps.commande.numero) +
        '&k=' + encodeURIComponent(corps.commande.suiviKey) + '&nouvelle=1';
    } catch (e) {
      alerte.textContent = e.message;
      bouton.disabled = false;
      bouton.textContent = 'Confirmer ma commande';
    }
  }

  async function demarrer() {
    $('#annee').textContent = new Date().getFullYear();
    try { panier = JSON.parse(localStorage.getItem(CLE) || '[]') || []; } catch (_) { panier = []; }

    var select = $('#c-zone');
    select.innerHTML = M.ZONES.map(function (z) {
      var tarif;
      if (z.mode === 'aucun') tarif = ' — gratuit';
      else if (z.mode === 'valeur') tarif = ' — ' + fmt(z.minimum) + ' à ' + fmt(z.tranches[z.tranches.length - 1][1]) + ' selon la marchandise';
      else tarif = ' — ' + fmt(z.base) + ' + ' + fmt(z.parKg) + '/kg';
      return '<option value="' + z.id + '">' + echapper(z.nom) + tarif + '</option>';
    }).join('');
    select.value = 'boundiali';
    select.addEventListener('change', rendre);

    try {
      var etatBoutique = await (await fetch('/api/boutique')).json();
      var dispo = Boolean(etatBoutique && etatBoutique.paiement && etatBoutique.paiement.enLigneDisponible);
      var carte = $('input[name="paiement"][value="shopify"]');
      if (!dispo) {
        carte.disabled = true;
        $('#paiement-note').textContent = 'La carte en ligne s’active dès que la boutique Shopify est branchée côté serveur. Orange Money, Wave, virement et comptant fonctionnent dès maintenant.';
      } else {
        $('#paiement-note').textContent = 'La carte ouvre la facture sécurisée Shopify : aucune donnée bancaire ne passe par ce site.';
      }
    } catch (_) {
      $('#paiement-note').textContent = 'Orange Money, Wave, virement ou comptant : le détail vous est envoyé par WhatsApp.';
    }

    document.addEventListener('click', function (e) {
      if (e.target.closest('#b-confirmer')) confirmer();
    });
    rendre();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();
})();

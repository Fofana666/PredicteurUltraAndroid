/**
 * Back-office Atelier SIGNAL.
 * Le jeton est saisi par l’administrateur et stocké en sessionStorage uniquement.
 */
(function () {
  'use strict';

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var CLE = 'signal.admin.jeton';
  var etat = { apercu: null, shopify: null };

  function fmt(n) {
    return Math.round(Number(n) || 0).toLocaleString('fr-FR').replace(/\u202f/g, ' ') + ' F';
  }
  function echapper(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function dateCourte(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    return d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ' +
      d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  }
  function jeton() { return sessionStorage.getItem(CLE) || ''; }

  async function apiAdmin(chemin, options) {
    var reponse = await fetch(chemin, Object.assign({
      headers: { 'Content-Type': 'application/json', 'X-Admin-Token': jeton() }
    }, options || {}));
    var corps = await reponse.json().catch(function () { return {}; });
    if (reponse.status === 401) { deconnecter('Jeton invalide ou expiré.'); throw new Error(corps.erreur || 'Accès refusé'); }
    if (!reponse.ok) throw new Error(corps.erreur || (corps.erreurs || []).join(' ; ') || 'Erreur ' + reponse.status);
    return corps;
  }

  function message(texte, erreur) {
    var zone = erreur ? $('#erreur-generale') : $('#succes-generale');
    var autre = erreur ? $('#succes-generale') : $('#erreur-generale');
    autre.textContent = '';
    zone.textContent = texte || '';
    if (texte) setTimeout(function () { zone.textContent = ''; }, 5000);
  }

  // -------------------------------------------------------------------------
  // Rendu
  // -------------------------------------------------------------------------
  function rendreKpis() {
    var f = etat.apercu.finances;
    $('#kpis').innerHTML = [
      ['CA réalisé HT', fmt(f.caRealiseHT), f.commandesLivrees + ' commande(s) livrée(s)'],
      ['Marge réalisée HT', fmt(f.margeRealiseeHT), 'taux ' + f.tauxMarge + ' %'],
      ['En cours HT', fmt(f.caEnCoursHT), f.commandesEnCours + ' en production'],
      ['Acomptes encaissés TTC', fmt(f.acomptesEncaissesTTC), 'sur ' + (f.commandesEnCours + f.commandesLivrees) + ' commande(s)'],
      ['Devis en attente', String(f.devisEnAttente), 'brouillons non validés'],
      ['Demandes nouvelles', String(f.demandesNouvelles), 'à rappeler sous 24 h'],
      ['Ventes en ligne', String(f.ventes.nombre), fmt(f.ventes.caTTC) + ' TTC'],
      ['Panier moyen HT', fmt(f.panierMoyenHT), 'affaires livrées']
    ].map(function (k) {
      return '<div class="kpi"><span>' + k[0] + '</span><strong>' + k[1] + '</strong><small>' + k[2] + '</small></div>';
    }).join('');

    $('#kpis-ventes').innerHTML = [
      ['Ventes enregistrées', String(f.ventes.nombre), 'vitrine + Shopify'],
      ['CA en ligne TTC', fmt(f.ventes.caTTC), 'commandes non annulées'],
      ['À encaisser', String(f.ventes.enAttentePaiement), 'virement ou comptant'],
      ['À expédier', String(f.ventes.aExpedier), 'commandes payées']
    ].map(function (k) {
      return '<div class="kpi"><span>' + k[0] + '</span><strong>' + k[1] + '</strong><small>' + k[2] + '</small></div>';
    }).join('');

    var rentab = etat.apercu.commandes.filter(function (c) { return c.statut === 'livree'; });
    if (!rentab.length) {
      $('#rentabilite').innerHTML = '<p class="note-petite">Aucune affaire livrée pour le moment. La marge apparaîtra dès la première livraison.</p>';
    } else {
      $('#rentabilite').innerHTML = '<ul class="journal">' + rentab.map(function (c) {
        var marge = c.prixVenteHT - c.coutFabricationHT - c.transportHT - Math.round(c.coutFabricationHT * (c.commissionPct || 0) / 100);
        return '<li><time>' + echapper(c.numero) + '</time><span>' + echapper(c.client && c.client.nom) + ' — ' + fmt(c.prixVenteHT) + ' vendu, <strong>' + fmt(marge) + ' de marge</strong></span></li>';
      }).join('') + '</ul>';
    }

    $('#journal').innerHTML = (etat.apercu.journal || []).map(function (j) {
      return '<li><time>' + dateCourte(j.le) + '</time><span>' + echapper(j.action) + ' · ' + echapper(j.cible || '') + '</span></li>';
    }).join('') || '<li class="note-petite">Aucun événement.</li>';
  }

  function rendreDemandes() {
    var lignes = etat.apercu.demandes;
    if (!lignes.length) {
      $('#table-demandes').innerHTML = '<tr><td class="note-petite">Aucune demande pour le moment.</td></tr>';
      return;
    }
    $('#table-demandes').innerHTML = '<thead><tr><th>Réf.</th><th>Client</th><th>Besoin</th><th>Canal</th><th>Reçue</th><th>Statut</th></tr></thead><tbody>' +
      lignes.map(function (d) {
        var statuts = ['nouveau', 'contacte', 'devis_envoye', 'gagne', 'perdu'];
        var options = statuts.map(function (s) {
          return '<option value="' + s + '"' + (d.statut === s ? ' selected' : '') + '>' + s.replace('_', ' ') + '</option>';
        }).join('');
        return '<tr>' +
          '<td><strong>' + echapper(d.ref) + '</strong><br><small>' + (d.devisId ? 'devis rattaché' : '') + '</small></td>' +
          '<td>' + echapper(d.nom) + '<br><small>' + echapper(d.entreprise || '') + ' · ' + echapper(d.telephone || d.email || '') + '</small></td>' +
          '<td style="max-width:320px">' + echapper((d.besoin || '').slice(0, 180)) + (d.montantDevisHT ? '<br><strong>' + fmt(d.montantDevisHT) + ' HT</strong>' : '') + '</td>' +
          '<td><span class="badge-mode">' + echapper(d.canal || '') + '</span></td>' +
          '<td>' + dateCourte(d.createdAt) + '</td>' +
          '<td><select data-statut-demande="' + d.id + '">' + options + '</select></td>' +
        '</tr>';
      }).join('') + '</tbody>';
  }

  function rendreDevis() {
    var lignes = etat.apercu.devis;
    if (!lignes.length) {
      $('#table-devis').innerHTML = '<tr><td class="note-petite">Aucun devis calculé.</td></tr>';
      return;
    }
    $('#table-devis').innerHTML = '<thead><tr><th>Numéro</th><th>Lignes</th><th>Total HT</th><th>TTC</th><th>Statut</th><th>Créé</th></tr></thead><tbody>' +
      lignes.map(function (d) {
        var r = d.resume || {};
        return '<tr>' +
          '<td><strong>' + echapper(d.numero) + '</strong></td>' +
          '<td>' + (r.lignes || []).map(function (l) { return echapper(l.designation) + ' <small>(' + echapper(l.detail) + ')</small>'; }).join('<br>') + '</td>' +
          '<td>' + fmt(r.totalHT) + '</td>' +
          '<td>' + fmt(r.totalTTC) + '</td>' +
          '<td><span class="etat-badge etat-badge--' + echapper(d.statut) + '">' + echapper(d.statut) + '</span></td>' +
          '<td>' + dateCourte(d.createdAt) + '</td>' +
        '</tr>';
      }).join('') + '</tbody>';
  }

  function rendreVentes() {
    var lignes = etat.apercu.ventes || [];
    if (!lignes.length) {
      $('#table-ventes').innerHTML = '<tr><td class="note-petite">Aucune vente enregistrée. La vitrine crée les commandes dans /api/commandes.</td></tr>';
      return;
    }
    var statuts = ['en_attente_paiement', 'payee', 'en_production', 'livree', 'annulee'];
    $('#table-ventes').innerHTML = '<thead><tr><th>Numéro</th><th>Client</th><th>Lignes</th><th>Total TTC</th><th>Paiement</th><th>Origine</th><th>Statut</th></tr></thead><tbody>' +
      lignes.map(function (v) {
        var options = statuts.map(function (s) {
          return '<option value="' + s + '"' + (v.statut === s ? ' selected' : '') + '>' + s.replace(/_/g, ' ') + '</option>';
        }).join('');
        return '<tr>' +
          '<td><strong>' + echapper(v.numero) + '</strong><br><small>' + dateCourte(v.createdAt) + '</small></td>' +
          '<td>' + echapper(v.client && v.client.nom) + '<br><small>' + echapper(v.client && (v.client.telephone || v.client.email)) + '</small></td>' +
          '<td>' + (v.lignes || []).map(function (l) { return l.quantite + ' × ' + echapper(l.nom) + ' <small>' + echapper(l.variante) + '</small>'; }).join('<br>') + '</td>' +
          '<td><strong>' + fmt(v.totalTTC) + '</strong></td>' +
          '<td>' + echapper(v.paiement) + (v.shopify && v.shopify.invoiceUrl ? '<br><a href="' + echapper(v.shopify.invoiceUrl) + '" target="_blank" rel="noopener">facture</a>' : '') + '</td>' +
          '<td>' + echapper(v.origine) + '</td>' +
          '<td><select data-statut-vente="' + v.id + '">' + options + '</select></td>' +
        '</tr>';
      }).join('') + '</tbody>';
  }

  function rendreFournisseurs() {
    var liste = etat.apercu.fournisseurs || [];
    var table = '';
    if (!liste.length) table = '<tr><td class="note-petite">Aucun fournisseur enregistré.</td></tr>';
    else {
      table = '<thead><tr><th>Nom</th><th>Atelier</th><th>Contact</th><th>Délai</th></tr></thead><tbody>' +
        liste.map(function (f) {
          return '<tr><td><strong>' + echapper(f.nom) + '</strong><br><small>' + echapper(f.note || '') + '</small></td><td>' +
            echapper(f.atelier || '') + '</td><td>' + echapper(f.contact || '') + '</td><td>' + (f.delaiJours || '—') + ' j</td></tr>';
        }).join('') + '</tbody>';
    }
    $('#table-fournisseurs').innerHTML = table;

    $('#c-fournisseur').innerHTML = '<option value="">—</option>' + liste.map(function (f) {
      return '<option value="' + f.id + '">' + echapper(f.nom) + '</option>';
    }).join('');

    $('#c-demande').innerHTML = '<option value="">—</option>' + (etat.apercu.demandes || []).map(function (d) {
      return '<option value="' + d.id + '">' + echapper(d.ref) + ' — ' + echapper(d.nom) + (d.montantDevisHT ? ' (' + fmt(d.montantDevisHT) + ' HT)' : '') + '</option>';
    }).join('');
  }

  function rendreIntegration() {
    var zone = $('#etat-shopify');
    if (etat.shopify && etat.shopify.shopify) {
      var s = etat.shopify.shopify;
      zone.textContent = s.configure ? 'branché sur ' + s.boutique : 'non branché (vitrine locale active)';
    } else {
      zone.textContent = 'non vérifié';
    }
  }

  function rendreTout() {
    rendreKpis();
    rendreDemandes();
    rendreDevis();
    rendreVentes();
    rendreFournisseurs();
    rendreIntegration();
  }

  async function charger() {
    var apercu = await apiAdmin('/api/admin/apercu');
    etat.apercu = apercu;
    try { etat.shopify = await (await fetch('/api/boutique')).json(); } catch (_) { etat.shopify = null; }
    $('#application').classList.remove('masque');
    $('#verrou').classList.add('masque');
    $('#etat-connexion').textContent = 'Connecté — ' + apercu.atelier;
    rendreTout();
  }

  function deconnecter(raison) {
    sessionStorage.removeItem(CLE);
    $('#application').classList.add('masque');
    $('#verrou').classList.remove('masque');
    $('#etat-connexion').textContent = 'Non connecté';
    if (raison) $('#verrou-erreur').textContent = raison;
  }

  async function connecter() {
    var valeur = $('#jeton').value.trim();
    if (!valeur) { $('#verrou-erreur').textContent = 'Saisissez le jeton administrateur.'; return; }
    sessionStorage.setItem(CLE, valeur);
    try {
      await apiAdmin('/api/admin/session');
      $('#verrou-erreur').textContent = '';
      await charger();
    } catch (e) {
      $('#verrou-erreur').textContent = e.message;
    }
  }

  // -------------------------------------------------------------------------
  // Événements
  // -------------------------------------------------------------------------
  function brancher() {
    $('#b-connexion').addEventListener('click', connecter);
    $('#jeton').addEventListener('keydown', function (e) { if (e.key === 'Enter') connecter(); });
    $('#b-deconnexion').addEventListener('click', function () { deconnecter(); });

    $$('[data-onglet]').forEach(function (bouton) {
      bouton.addEventListener('click', function () {
        $$('[data-onglet]').forEach(function (b) { b.setAttribute('aria-selected', String(b === bouton)); });
        ['pilote', 'demandes', 'devis', 'ventes', 'fournisseurs', 'integration'].forEach(function (vue) {
          $('#vue-' + vue).classList.toggle('masque', vue !== bouton.getAttribute('data-onglet'));
        });
      });
    });

    document.addEventListener('change', async function (e) {
      var demande = e.target.closest('[data-statut-demande]');
      if (demande) {
        try {
          await apiAdmin('/api/admin/demandes', {
            method: 'POST',
            body: JSON.stringify({ id: demande.getAttribute('data-statut-demande'), statut: demande.value })
          });
          message('Statut mis à jour.');
          await charger();
        } catch (err) { message(err.message, true); }
        return;
      }
      var vente = e.target.closest('[data-statut-vente]');
      if (vente) {
        try {
          await apiAdmin('/api/admin/ventes', {
            method: 'PATCH',
            body: JSON.stringify({ id: vente.getAttribute('data-statut-vente'), statut: vente.value })
          });
          message('Vente mise à jour.');
          await charger();
        } catch (err) { message(err.message, true); }
      }
    });

    $('#form-fournisseur').addEventListener('submit', async function (e) {
      e.preventDefault();
      try {
        await apiAdmin('/api/admin/fournisseurs', {
          method: 'POST',
          body: JSON.stringify({
            nom: $('#f-nom').value,
            atelier: $('#f-atelier').value,
            contact: $('#f-contact').value,
            delaiJours: Number($('#f-delai').value),
            note: $('#f-note').value
          })
        });
        e.target.reset();
        message('Fournisseur ajouté.');
        await charger();
      } catch (err) { message(err.message, true); }
    });

    $('#form-commande').addEventListener('submit', async function (e) {
      e.preventDefault();
      try {
        await apiAdmin('/api/admin/commandes', {
          method: 'POST',
          body: JSON.stringify({
            demandeId: $('#c-demande').value,
            fournisseurId: $('#c-fournisseur').value,
            prixVenteHT: Number($('#c-vente').value) || 0,
            coutFabricationHT: Number($('#c-cout').value) || 0,
            commissionPct: Number($('#c-commission').value) || 0,
            transportHT: Number($('#c-transport').value) || 0
          })
        });
        message('Commande de production créée.');
        await charger();
      } catch (err) { message(err.message, true); }
    });

    $('#b-prune').addEventListener('click', async function () {
      try {
        var r = await apiAdmin('/api/admin/prune', { method: 'POST' });
        message(r.supprimes + ' devis brouillon(s) supprimé(s).');
        await charger();
      } catch (err) { message(err.message, true); }
    });
  }

  brancher();
  if (jeton()) charger().catch(function () { /* verrou visible */ });
})();

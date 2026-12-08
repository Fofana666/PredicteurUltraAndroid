/** MIENRASSOU SERVICES — back-office. Jeton stocké en sessionStorage uniquement. */
(function () {
  'use strict';

  var M = window.MoteurMienrassou;
  var V = window.VariantesMienrassou;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var CLE = 'mienrassou.admin.jeton';
  var etat = { apercu: null, boutique: null };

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
      ['CA réalisé HT', fmt(f.caRealiseHT), f.commandesLivrees + ' vente(s) livrée(s)'],
      ['Marge réalisée HT', fmt(f.margeRealiseeHT), 'taux ' + f.tauxMarge + ' %'],
      ['En cours HT', fmt(f.caEnCoursHT), f.commandesEnCours + ' commande(s) ouvertes'],
      ['Panier moyen HT', fmt(f.panierMoyenHT), 'ventes livrées'],
      ['Commandes en gros', String(f.grosEnCours), 'à préparer'],
      ['Demandes nouvelles', String(f.demandesNouvelles), 'à rappeler sous 24 h'],
      ['Devis en attente', String(f.devisEnAttente), 'brouillons'],
      ['Ventes en ligne', String(f.ventesEnLigne), 'vitrine + Shopify']
    ].map(function (k) {
      return '<div class="kpi"><span>' + k[0] + '</span><strong>' + k[1] + '</strong><small>' + k[2] + '</small></div>';
    }).join('');

    $('#kpis-ventes').innerHTML = [
      ['Ventes', String(f.ventesEnLigne), 'commandes enregistrées'],
      ['CA en ligne', fmt(etat.apercu.ventes.filter(function (v) { return v.statut !== 'annulee'; }).reduce(function (s, v) { return s + (v.totalTTC || 0); }, 0)), 'TTC'],
      ['À encaisser', String(etat.apercu.ventes.filter(function (v) { return v.statut === 'en_attente_paiement'; }).length), 'acompte attendu'],
      ['En gros', String(f.grosEnCours), 'commandes professionnelles']
    ].map(function (k) {
      return '<div class="kpi"><span>' + k[0] + '</span><strong>' + k[1] + '</strong><small>' + k[2] + '</small></div>';
    }).join('');

    var livrees = etat.apercu.ventes.filter(function (v) { return v.statut === 'livree'; });
    if (!livrees.length) {
      $('#rentabilite').innerHTML = '<p class="note-petite">Aucune vente encore marquée « livrée ». La marge apparaîtra avec votre premier coût d’achat saisi.</p>';
    } else {
      $('#rentabilite').innerHTML = '<ul class="journal">' + livrees.map(function (v) {
        var marge = (v.totalHT || 0) - (v.coutAchatHT || 0) - (v.transportHT || 0);
        return '<li><time>' + echapper(v.numero) + '</time><span>' + echapper(v.client && v.client.nom) + ' — ' +
          fmt(v.totalHT) + ' vendu, <strong>' + fmt(marge) + ' de marge</strong></span></li>';
      }).join('') + '</ul>';
    }

    $('#journal').innerHTML = (etat.apercu.journal || []).map(function (j) {
      return '<li><time>' + dateCourte(j.le) + '</time><span>' + echapper(j.action) + ' · ' + echapper(j.cible || '') +
        (j.totalTTC ? ' · ' + fmt(j.totalTTC) : '') + '</span></li>';
    }).join('') || '<li class="note-petite">Aucun événement.</li>';
  }

  function rendreDemandes() {
    var lignes = etat.apercu.demandes;
    if (!lignes.length) { $('#table-demandes').innerHTML = '<tr><td class="note-petite">Aucune demande.</td></tr>'; return; }
    $('#table-demandes').innerHTML = '<thead><tr><th>Réf.</th><th>Client</th><th>Besoin</th><th>Volume</th><th>Reçue</th><th>Statut</th></tr></thead><tbody>' +
      lignes.map(function (d) {
        var statuts = ['nouveau', 'contacte', 'devis_envoye', 'gagne', 'perdu'];
        var options = statuts.map(function (s) {
          return '<option value="' + s + '"' + (d.statut === s ? ' selected' : '') + '>' + s.replace('_', ' ') + '</option>';
        }).join('');
        return '<tr>' +
          '<td><strong>' + echapper(d.ref) + '</strong>' + (d.devisId ? '<br><small>devis rattaché</small>' : '') + '</td>' +
          '<td>' + echapper(d.nom) + '<br><small>' + echapper(d.entreprise || '') + ' · ' + echapper(d.telephone || d.email || '') + '</small></td>' +
          '<td style="max-width:340px">' + echapper((d.besoin || '').slice(0, 190)) + (d.montantDevisHT ? '<br><strong>' + fmt(d.montantDevisHT) + ' HT</strong>' : '') + '</td>' +
          '<td>' + echapper(d.volume || '—') + '</td>' +
          '<td>' + dateCourte(d.createdAt) + '</td>' +
          '<td><select data-statut-demande="' + d.id + '">' + options + '</select></td>' +
        '</tr>';
      }).join('') + '</tbody>';
  }

  function rendreDevis() {
    var lignes = etat.apercu.devis;
    if (!lignes.length) { $('#table-devis').innerHTML = '<tr><td class="note-petite">Aucun devis calculé.</td></tr>'; return; }
    $('#table-devis').innerHTML = '<thead><tr><th>Numéro</th><th>Lignes</th><th>Gamme</th><th>Total HT</th><th>TTC</th><th>Statut</th><th>Créé</th></tr></thead><tbody>' +
      lignes.map(function (d) {
        var r = d.resume || {};
        return '<tr>' +
          '<td><strong>' + echapper(d.numero) + '</strong></td>' +
          '<td>' + (r.lignes || []).map(function (l) { return echapper(l.designation) + ' <small>(' + echapper(l.detail) + ')</small>'; }).join('<br>') + '</td>' +
          '<td>' + (r.gamme === 'gros' ? '<span class="gros-badge">gros</span>' : 'détail') + '</td>' +
          '<td>' + fmt(r.totalHT) + '</td>' +
          '<td>' + fmt(r.totalTTC) + '</td>' +
          '<td><span class="etat-badge etat-badge--' + echapper(d.statut) + '">' + echapper(d.statut) + '</span></td>' +
          '<td>' + dateCourte(d.createdAt) + '</td>' +
        '</tr>';
      }).join('') + '</tbody>';
  }

  function rendreVentes() {
    var lignes = etat.apercu.ventes;
    if (!lignes.length) {
      $('#table-ventes').innerHTML = '<tr><td class="note-petite">Aucune vente. Les commandes de la vitrine apparaissent ici.</td></tr>';
      $('#m-vente').innerHTML = '';
      return;
    }
    var statuts = ['en_attente_paiement', 'payee', 'en_preparation', 'expediee', 'livree', 'annulee'];
    $('#table-ventes').innerHTML = '<thead><tr><th>Numéro</th><th>Client</th><th>Lignes</th><th>Total TTC</th><th>Gamme</th><th>Paiement</th><th>Statut</th></tr></thead><tbody>' +
      lignes.map(function (v) {
        var options = statuts.map(function (s) {
          return '<option value="' + s + '"' + (v.statut === s ? ' selected' : '') + '>' + s.replace(/_/g, ' ') + '</option>';
        }).join('');
        return '<tr>' +
          '<td><strong>' + echapper(v.numero) + '</strong><br><small>' + dateCourte(v.createdAt) + '</small></td>' +
          '<td>' + echapper(v.client && v.client.nom) + '<br><small>' + echapper(v.client && (v.client.telephone || v.client.email)) + '</small></td>' +
          '<td>' + (v.lignes || []).slice(0, 4).map(function (l) { return l.quantite + ' × ' + echapper(l.nom); }).join('<br>') +
            ((v.lignes || []).length > 4 ? '<br><small>+' + ((v.lignes || []).length - 4) + '</small>' : '') + '</td>' +
          '<td><strong>' + fmt(v.totalTTC) + '</strong></td>' +
          '<td>' + (v.gamme === 'gros' ? '<span class="gros-badge">gros</span>' : 'détail') + '</td>' +
          '<td>' + echapper(v.paiement) + (v.shopify && v.shopify.invoiceUrl ? '<br><a href="' + echapper(v.shopify.invoiceUrl) + '" target="_blank" rel="noopener">facture</a>' : '') + '</td>' +
          '<td><select data-statut-vente="' + v.id + '">' + options + '</select></td>' +
        '</tr>';
      }).join('') + '</tbody>';

    $('#m-vente').innerHTML = lignes.map(function (v) {
      return '<option value="' + v.id + '">' + echapper(v.numero) + ' — ' + echapper(v.client && v.client.nom) + ' (' + fmt(v.totalTTC) + ' TTC)</option>';
    }).join('');
  }

  function rendreStock() {
    var stock = etat.apercu.stock || {};
    var alertes = etat.apercu.stockAlertes || etat.apercu.finances.stockAlerte || [];

    // Bandeau d'alerte : seuil de 150 kg, réassort en 2 jours
    var bandeau = '';
    var critiques = alertes.filter(function (a) { return a.niveau === 'epuise' || a.niveau === 'bas'; });
    if (critiques.length) {
      bandeau = '<div class="alerte-stock">' +
        critiques.map(function (a) {
          return '<strong>' + echapper(a.nom) + '</strong> : ' + a.quantite + ' ' + a.unite +
            ' restants' + (a.niveau === 'epuise' ? ' — épuisé' : ' (seuil ' + a.seuil + ' ' + a.unite + ')') +
            ' · réassort en ' + a.reapproJours + ' j';
        }).join('<br>') + '</div>';
    }

    var synthese = alertes.map(function (a) {
      var couleur = a.niveau === 'epuise' ? '#a02525' : (a.niveau === 'bas' ? '#8a4a1a' : (a.niveau === 'vigilance' ? '#8a7a1a' : '#2b6b45'));
      var badge = a.niveau === 'epuise' ? 'épuisé' : (a.niveau === 'bas' ? 'à réassortir' : (a.niveau === 'vigilance' ? 'vigilance' : 'ok'));
      return '<tr><td><strong>' + echapper(a.nom) + '</strong></td><td style="color:' + couleur + ';font-weight:700">' +
        a.quantite.toLocaleString('fr-FR') + ' ' + a.unite + '</td><td><small>' + badge + '</small></td></tr>';
    }).join('');

    var detail = M.CATALOGUE.map(function (p) {
      var n = M.unitesDisponibles(p.id, stock);
      var affichage = n === Infinity ? '—' : (n > 100000 ? '99 999+' : n.toLocaleString('fr-FR'));
      var alerte = n !== Infinity && n <= 5 ? ' style="color:#8a4a1a;font-weight:700"' : '';
      return '<tr><td>' + echapper(p.nom) + '</td><td' + alerte + '>' + affichage + ' unités</td><td>' + (n !== Infinity && n === 0 ? 'épuisé' : '') + '</td></tr>';
    }).join('');

    $('#table-stock').innerHTML =
      '<thead><tr><th>Produit (stock maître)</th><th>Quantité</th><th>État</th></tr></thead><tbody>' + synthese + '</tbody>' +
      '<tbody><tr><th colspan="3" style="padding-top:14px">Détail par conditionnement</th></tr></tbody>' +
      '<tbody>' + detail + '</tbody>';

    var zoneBandeau = $('#alerte-stock-zone');
    if (zoneBandeau) zoneBandeau.innerHTML = bandeau;

    $('#s-produit').innerHTML = [
      ['karite-brut-1kg', 'Beurre de karité', 'kg'],
      ['miel-1l', 'Miel de savane', 'L'],
      ['mil-1kg', 'Mil & farine', 'kg'],
      ['soumbara-1kg', 'Soumbara', 'kg'],
      ['huile-rouge-1l', 'Huile rouge', 'L'],
      ['savon-noir-1kg', 'Savon noir', 'kg']
    ].map(function (x) {
      return '<option value="' + x[0] + '">' + echapper(x[1]) + ' — en ' + x[2] + '</option>';
    }).join('');
  }

  function rendreFournisseurs() {
    var liste = etat.apercu.fournisseurs;
    $('#table-fournisseurs').innerHTML = liste.length
      ? '<thead><tr><th>Nom</th><th>Localité</th><th>Contact</th><th>Délai</th></tr></thead><tbody>' +
        liste.map(function (f) {
          return '<tr><td><strong>' + echapper(f.nom) + '</strong><br><small>' + echapper(f.note || '') + '</small></td><td>' +
            echapper(f.atelier || '') + '</td><td>' + echapper(f.contact || '') + '</td><td>' + (f.delaiJours || '—') + ' j</td></tr>';
        }).join('') + '</tbody>'
      : '<tr><td class="note-petite">Aucun fournisseur.</td></tr>';
  }

  function rendreIntegration() {
    var zone = $('#etat-shopify');
    if (etat.boutique && etat.boutique.shopify) {
      zone.textContent = etat.boutique.shopify.configure
        ? 'branché sur ' + etat.boutique.shopify.boutique
        : 'non branché — la boutique prend les commandes par devis';
    } else zone.textContent = 'non vérifié';
  }

  function rendreTout() {
    rendreKpis();
    rendreDemandes();
    rendreDevis();
    rendreVentes();
    rendreStock();
    rendreFournisseurs();
    rendreIntegration();
  }

  async function charger() {
    var apercu = await apiAdmin('/api/admin/apercu');
    etat.apercu = apercu;
    try { etat.boutique = await (await fetch('/api/boutique')).json(); } catch (_) { etat.boutique = null; }
    $('#application').classList.remove('masque');
    $('#verrou').classList.add('masque');
    $('#etat-connexion').textContent = 'Connecté — ' + apercu.marque;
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
    } catch (e) { $('#verrou-erreur').textContent = e.message; }
  }

  function brancher() {
    $('#b-connexion').addEventListener('click', connecter);
    $('#jeton').addEventListener('keydown', function (e) { if (e.key === 'Enter') connecter(); });
    $('#b-deconnexion').addEventListener('click', function () { deconnecter(); });

    $$('[data-onglet]').forEach(function (bouton) {
      bouton.addEventListener('click', function () {
        $$('[data-onglet]').forEach(function (b) { b.setAttribute('aria-selected', String(b === bouton)); });
        ['pilote', 'demandes', 'devis', 'ventes', 'stock', 'fournisseurs', 'integration'].forEach(function (vue) {
          $('#vue-' + vue).classList.toggle('masque', vue !== bouton.getAttribute('data-onglet'));
        });
      });
    });

    document.addEventListener('change', async function (e) {
      var demande = e.target.closest('[data-statut-demande]');
      if (demande) {
        try {
          await apiAdmin('/api/admin/demandes', { method: 'POST', body: JSON.stringify({ id: demande.getAttribute('data-statut-demande'), statut: demande.value }) });
          message('Statut de la demande mis à jour.');
          await charger();
        } catch (err) { message(err.message, true); }
        return;
      }
      var vente = e.target.closest('[data-statut-vente]');
      if (vente) {
        try {
          await apiAdmin('/api/admin/ventes', { method: 'PATCH', body: JSON.stringify({ id: vente.getAttribute('data-statut-vente'), statut: vente.value }) });
          message('Statut de la vente mis à jour.');
          await charger();
        } catch (err) { message(err.message, true); }
      }
      var mVente = e.target.closest('#m-vente');
      if (mVente) {
        var v = (etat.apercu.ventes || []).filter(function (x) { return x.id === mVente.value; })[0];
        if (v) {
          $('#m-cout').value = v.coutAchatHT || 0;
          $('#m-transport').value = v.transportHT || 0;
          $('#m-statut').value = v.statut;
        }
      }
    });

    $('#b-maj-vente').addEventListener('click', async function () {
      try {
        await apiAdmin('/api/admin/ventes', {
          method: 'PATCH',
          body: JSON.stringify({
            id: $('#m-vente').value,
            coutAchatHT: Number($('#m-cout').value) || 0,
            transportHT: Number($('#m-transport').value) || 0,
            statut: $('#m-statut').value
          })
        });
        message('Vente mise à jour, marge recalculée.');
        await charger();
      } catch (err) { message(err.message, true); }
    });

    $('#b-maj-stock').addEventListener('click', async function () {
      try {
        await apiAdmin('/api/admin/stock', {
          method: 'POST',
          body: JSON.stringify({ produit: $('#s-produit').value, quantite: Number($('#s-quantite').value) || 0 })
        });
        message('Stock enregistré.');
        await charger();
      } catch (err) { message(err.message, true); }
    });

    $('#form-fournisseur').addEventListener('submit', async function (e) {
      e.preventDefault();
      try {
        await apiAdmin('/api/admin/fournisseurs', {
          method: 'POST',
          body: JSON.stringify({
            nom: $('#f-nom').value, atelier: $('#f-atelier').value,
            contact: $('#f-contact').value, delaiJours: Number($('#f-delai').value), note: $('#f-note').value
          })
        });
        e.target.reset();
        message('Fournisseur ajouté.');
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

/**
 * MIENRASSOU SERVICES — site public.
 * Dépend de moteur.js (window.MoteurMienrassou) et de l’API /api/*.
 */
(function () {
  'use strict';

  var M = window.MoteurMienrassou;
  var CATALOGUE = M.CATALOGUE;
  var OPTIONS = M.OPTIONS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = M.formaterFCFA;
  var fmtN = M.formaterNombre;

  var etat = { lignes: [], calcul: null, famille: 'tous', recherche: '' };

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

  function familles() {
    var vues = [];
    CATALOGUE.forEach(function (p) { if (vues.indexOf(p.famille) === -1) vues.push(p.famille); });
    return vues;
  }

  // -------------------------------------------------------------------------
  // Catalogue
  // -------------------------------------------------------------------------
  function prixLigne(p) {
    var ligne = M.calculerLigne({ produit: p.id, quantite: 1 });
    return ligne.erreurs ? p.prix : M.prixTTC(ligne.totalLigneHT);
  }

  function rendreFiltres() {
    var zone = $('#filtres-familles');
    if (!zone) return;
    zone.innerHTML = ['tous'].concat(familles()).map(function (f) {
      return '<button type="button" class="puce" data-famille="' + echapper(f) + '" aria-pressed="' + (etat.famille === f) + '">' +
        (f === 'tous' ? 'Tout' : echapper(f)) + '</button>';
    }).join('');
  }

  function rendreProduits() {
    var zone = $('#grille-produits');
    if (!zone) return;
    var recherche = etat.recherche.toLowerCase();
    var liste = CATALOGUE.filter(function (p) {
      var bonneFamille = etat.famille === 'tous' || p.famille === etat.famille;
      var bonTexte = !recherche || (p.nom + ' ' + p.famille + ' ' + p.resume).toLowerCase().indexOf(recherche) >= 0;
      return bonneFamille && bonTexte;
    });
    if (!liste.length) {
      zone.innerHTML = '<p class="note-petite">Aucun produit ne correspond à cette recherche.</p>';
      return;
    }
    zone.innerHTML = liste.map(function (p, i) {
      var unite = p.mode === 'poids' ? 'kg' : (p.mode === 'volume' ? 'L' : (p.unit || 'unité'));
      return '' +
        '<article class="carte-produit">' +
          '<div class="carte-produit__media">' +
            (p.gamme === 'gros' ? '<span class="etiquette etiquette--gros">Gros</span>' : (p.populaire ? '<span class="etiquette etiquette--populaire">Populaire</span>' : '')) +
            '<img src="' + p.image + '" alt="' + echapper(p.nom) + '" loading="' + (i < 4 ? 'eager' : 'lazy') + '" width="1200" height="896">' +
          '</div>' +
          '<div class="carte-produit__corps">' +
            '<span class="carte-produit__famille">' + echapper(p.famille) + ' · ' + (p.gamme === 'gros' ? 'gros' : 'détail') + '</span>' +
            '<h3 class="carte-produit__nom">' + echapper(p.nom) + '</h3>' +
            '<p class="carte-produit__resume">' + echapper(p.resume) + '</p>' +
            '<div class="carte-produit__pied">' +
              '<div><span class="prix">' + fmt(prixLigne(p)) + '</span><br><span class="badge-mode">' + fmtN(p.prix) + ' F / ' + unite + ' HT</span></div>' +
              '<button type="button" class="btn btn--petit" data-configurer="' + p.id + '">Configurer</button>' +
            '</div>' +
          '</div>' +
        '</article>';
    }).join('');
  }

  // -------------------------------------------------------------------------
  // Tiroir
  // -------------------------------------------------------------------------
  var ligneEnCours = null;

  function ouvrirTiroir(produitId) {
    var p = M.produitParId(produitId);
    if (!p) return;
    ligneEnCours = { produit: p.id, quantite: 1, options: [] };

    $('#tiroir-image').src = p.image;
    $('#tiroir-image').alt = p.nom;

    var infoGros = p.gamme === 'gros'
      ? '<p class="gros-badge">Vente en gros — minimum de commande 85 000 F HT</p>'
      : '';

    var paliersHtml = '';
    if ((p.paliers || []).length) {
      paliersHtml = '<table class="palier-table"><thead><tr><th>Quantité</th><th>Remise</th></tr></thead><tbody>' +
        p.paliers.map(function (palier) {
          return '<tr><td>Dès ' + palier[0] + ' unité(s)</td><td>−' + palier[1] + ' %</td></tr>';
        }).join('') + '</tbody></table>';
    }

    var optionDisponibles = M.optionsPourGamme(p);
    var optionsHtml = optionDisponibles.length
      ? '<div class="mt-2"><label>Options</label><div class="choix-options">' + optionDisponibles.map(function (idOption) {
          var o = OPTIONS[idOption];
          return o ? '<label class="option-case"><input type="checkbox" value="' + idOption + '" data-option-tiroir> ' +
            echapper(o.nom) + ' <span style="color:var(--gris)">(' + fmt(o.prix) + ')</span></label>' : '';
        }).join('') + '</div></div>'
      : '';

    $('#tiroir-corps').innerHTML = '' +
      '<span class="carte-produit__famille">' + echapper(p.famille) + '</span>' +
      '<h2 id="tiroir-titre" style="font-size:25px;margin:6px 0 8px">' + echapper(p.nom) + '</h2>' +
      infoGros +
      '<p style="font-size:14px;color:#56534a">' + echapper(p.resume) + '</p>' +
      '<div class="mt-2"><label for="t-quantite">Quantité (unité(s) de ce conditionnement)</label>' +
        '<input id="t-quantite" type="number" step="1" min="1" max="2000" value="1" inputmode="numeric"></div>' +
      optionsHtml + paliersHtml +
      '<div class="recap" id="tiroir-recap"></div>' +
      '<button class="btn btn--miel btn--large" id="tiroir-ajouter" type="button">Ajouter à mon devis</button>' +
      '<p class="aide centre mt-2">Délai estimé : ' + p.delaiJours + ' jour(s) ouvrés après confirmation.</p>';

    $('#voile').hidden = false;
    $('#tiroir').classList.add('ouvert');
    $('#voile').classList.add('ouvert');
    $('#tiroir').setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    function recalcul() {
      ligneEnCours.quantite = Number($('#t-quantite').value);
      ligneEnCours.options = $$('[data-option-tiroir]:checked').map(function (c) { return c.value; });
      var ligne = M.calculerLigne(ligneEnCours);
      var zone = $('#tiroir-recap');
      if (ligne.erreurs) {
        zone.innerHTML = '<div class="alerte">' + ligne.erreurs.map(echapper).join('<br>') + '</div>';
        $('#tiroir-ajouter').disabled = true;
        return;
      }
      $('#tiroir-ajouter').disabled = false;
      zone.innerHTML = '' +
        '<div class="recap__ligne"><span>' + echapper(ligne.detail) + '</span><span>' + fmt(ligne.montantBrut) + '</span></div>' +
        (ligne.remisePct ? '<div class="recap__ligne recap__ligne--economie"><span>Remise volume −' + ligne.remisePct + ' %</span><span>−' + fmt(ligne.montantBrut - ligne.montantHT) + '</span></div>' : '') +
        ligne.options.map(function (o) {
          return '<div class="recap__ligne"><span>+ ' + echapper(o.nom) + '</span><span>' + fmt(o.montant) + '</span></div>';
        }).join('') +
        '<div class="recap__ligne recap__ligne--total"><span>Total HT</span><span>' + fmt(ligne.totalLigneHT) + '</span></div>' +
        '<p class="recap__info">TVA 18 % appliquée au récapitulatif général. Minimum : 5 000 F HT (détail) ou 85 000 F HT (gros).</p>';
    }
    $$('#tiroir-corps input').forEach(function (champ) {
      champ.addEventListener('input', recalcul);
      champ.addEventListener('change', recalcul);
    });
    recalcul();
  }

  function fermerTiroir() {
    $('#tiroir').classList.remove('ouvert');
    $('#voile').classList.remove('ouvert');
    $('#tiroir').setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    setTimeout(function () { $('#voile').hidden = true; }, 200);
  }

  // -------------------------------------------------------------------------
  // Devis
  // -------------------------------------------------------------------------
  function ajouterLigne(ligne) {
    var existante = etat.lignes.filter(function (l) { return l.produit === ligne.produit; })[0];
    if (existante) {
      existante.quantite += ligne.quantite;
      (ligne.options || []).forEach(function (o) {
        if ((existante.options || []).indexOf(o) === -1) existante.options.push(o);
      });
    } else {
      etat.lignes.push(ligne);
    }
    rendreLignes();
    recalculer();
    var cible = $('#devis');
    if (cible) cible.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function rendreLignes() {
    var zone = $('#lignes-devis');
    if (!zone) return;
    if (!etat.lignes.length) {
      zone.innerHTML = '<div class="panneau" style="text-align:center;padding:32px">' +
        '<h3 style="font-size:18px">Votre devis est vide</h3>' +
        '<p class="note-petite" style="margin-bottom:14px">Ajoutez un produit depuis le catalogue, ou démarrez avec un panier type.</p>' +
        '<a class="btn btn--petit btn--fantome" href="#produits">Parcourir les produits</a></div>';
      return;
    }
    zone.innerHTML = etat.lignes.map(function (ligne, index) {
      var p = M.produitParId(ligne.produit);
      if (!p) return '';
      var calculLigne = M.calculerLigne(ligne);
      var optionsHtml = '';
      var disponibles = M.optionsPourGamme(p);
      if (disponibles.length) {
        optionsHtml = '<div class="choix-options">' + disponibles.map(function (idOption) {
          var o = OPTIONS[idOption];
          if (!o) return '';
          var coche = (ligne.options || []).indexOf(idOption) >= 0;
          return '<label class="option-case"><input type="checkbox" data-index="' + index + '" data-option="' + idOption + '"' + (coche ? ' checked' : '') + '> ' + echapper(o.nom) + '</label>';
        }).join('') + '</div>';
      }
      var sousTotal = calculLigne.erreurs
        ? '<span style="color:#862020">' + echapper(calculLigne.erreurs[0]) + '</span>'
        : '<strong>' + fmt(calculLigne.totalLigneHT) + ' HT</strong>' + (calculLigne.remisePct ? ' <small style="color:var(--vert-clair)">−' + calculLigne.remisePct + ' %</small>' : '');

      return '<div class="ligne-devis">' +
        '<div class="ligne-devis__haut">' +
          '<div><span class="ligne-devis__num">LIGNE ' + (index + 1) + ' · ' + (p.gamme === 'gros' ? 'GROS' : 'DÉTAIL') + '</span>' +
            '<h4 style="margin:2px 0 0;font-size:16px">' + echapper(p.nom) + '</h4>' +
            '<span class="badge-mode">' + echapper(calculLigne.detail || '') + '</span></div>' +
          '<div style="text-align:right;display:grid;gap:6px">' + sousTotal +
            '<button type="button" class="btn btn--petit btn--fantome" data-supprimer="' + index + '" style="padding:5px 10px;font-size:12px">Retirer</button></div>' +
        '</div>' +
        '<div class="ligne-devis__grille">' +
          '<div><label for="l' + index + '-quantite">Quantité</label>' +
            '<input id="l' + index + '-quantite" data-index="' + index + '" data-champ="quantite" type="number" step="1" min="1" max="2000" value="' + ligne.quantite + '" inputmode="numeric"></div>' +
        '</div>' +
        optionsHtml +
      '</div>';
    }).join('');
  }

  function recalculer() {
    var recap = $('#recap-devis');
    var alertes = $('#alerte-devis');
    var actions = $('#actions-devis');
    if (!recap) return;
    var entree = {
      lignes: etat.lignes,
      livraison: $('#zone-livraison') ? $('#zone-livraison').value : 'abidjan'
    };
    var calcul = M.calculerDevis(entree);
    etat.calcul = calcul;

    if (!etat.lignes.length) {
      recap.innerHTML = '<p class="note-petite">Ajoutez un produit pour voir votre prix.</p>';
      alertes.textContent = '';
      actions.innerHTML = '<a class="btn btn--large btn--fantome" href="#produits">Choisir un produit</a>';
      return;
    }
    if (!calcul.ok) {
      recap.innerHTML = '';
      alertes.innerHTML = calcul.erreurs.map(echapper).join('<br>');
      actions.innerHTML = '';
      return;
    }
    alertes.textContent = '';
    var t = calcul.totaux;
    recap.innerHTML = '' +
      '<div class="recap__ligne"><span>Marchandises (' + calcul.lignes.length + ' ligne' + (calcul.lignes.length > 1 ? 's' : '') + ', ' + calcul.gamme + ')</span><span>' + fmt(t.fabricationHT) + '</span></div>' +
      (t.optionsHT ? '<div class="recap__ligne"><span>Options</span><span>' + fmt(t.optionsHT) + '</span></div>' : '') +
      (t.economieHT ? '<div class="recap__ligne recap__ligne--economie"><span>Économie volume</span><span>−' + fmt(t.economieHT) + '</span></div>' : '') +
      '<div class="recap__ligne"><span>Livraison — ' + echapper(calcul.livraisonNom) + '</span><span>' + (t.livraisonHT ? fmt(t.livraisonHT) : (calcul.francoDePort ? 'Offerte' : 'Retrait')) + '</span></div>' +
      '<div class="recap__ligne"><span>Total HT</span><span>' + fmt(t.totalHT) + '</span></div>' +
      '<div class="recap__ligne"><span>TVA 18 %</span><span>' + fmt(t.tva) + '</span></div>' +
      '<div class="recap__ligne recap__ligne--total"><span>Total TTC</span><span>' + fmt(t.totalTTC) + '</span></div>' +
      '<div class="recap__ligne"><span>Acompte à la commande (50 %)</span><span>' + fmt(t.acompteTTC) + '</span></div>' +
      '<p class="recap__info">Délai estimé : ' + calcul.delaiJours + ' jour(s) ouvrés. Devis valable 15 jours.</p>';

    actions.innerHTML = '<button class="btn btn--miel btn--large" type="button" id="envoyer-devis" style="flex:1">Recevoir ce devis</button>' +
      '<button class="btn btn--petit btn--fantome" type="button" id="copier-devis">Copier le détail</button>';
  }

  async function envoyerDevis() {
    var alerte = $('#alerte-devis');
    var succes = $('#succes-devis');
    var bouton = $('#envoyer-devis');
    var nom = $('#c-nom').value.trim();
    var telephone = $('#c-telephone').value.trim();
    var email = $('#c-email').value.trim();
    var consentement = $('#c-consentement').checked;
    var erreurs = [];
    if (nom.length < 2) erreurs.push('Indiquez votre nom ou le nom de votre commerce.');
    if (telephone.length < 8 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) erreurs.push('Indiquez un téléphone ou un e-mail valide.');
    if (!consentement) erreurs.push('Cochez l’accord pour être recontacté(e).');
    if (erreurs.length) { alerte.innerHTML = erreurs.map(echapper).join('<br>'); return; }

    var corpsDemande = {
      type: 'devis', canal: 'site', source: 'configurateur',
      nom: nom,
      entreprise: $('#c-entreprise').value.trim(),
      telephone: telephone,
      email: email,
      ville: $('#c-ville').value.trim(),
      besoin: ($('#c-notes').value.trim() || 'Devis calculé en ligne') +
        ($('#c-frequence').value ? ' — rythme : ' + $('#c-frequence').value : ''),
      consentement: true,
      lignes: etat.lignes,
      livraison: $('#zone-livraison').value
    };

    bouton.disabled = true;
    bouton.textContent = 'Enregistrement…';
    try {
      var calcul = await api('/api/devis', { method: 'POST', body: JSON.stringify({ lignes: etat.lignes, livraison: $('#zone-livraison').value }) });
      var demande = await api('/api/demandes', {
        method: 'POST',
        body: JSON.stringify(Object.assign({}, corpsDemande, { devisId: calcul.devis.id, reference: calcul.devis.numero }))
      });
      succes.innerHTML = 'Devis <strong>' + echapper(calcul.devis.numero) + '</strong> enregistré. Demande <strong>' +
        echapper(demande.demande.ref) + '</strong> transmise — rappel sous 24 h ouvrées.';
      alerte.textContent = '';
      bouton.disabled = false;
      bouton.textContent = 'Devis envoyé ✓';
      var lien = $('#lien-suivi');
      if (lien) {
        lien.href = '/suivi.html?ref=' + encodeURIComponent(demande.demande.ref) + '&k=' + encodeURIComponent(demande.demande.suiviKey);
        lien.textContent = 'Suivre la demande ' + demande.demande.ref;
        $('#suivi-demande').classList.remove('masque');
      }
      var url = 'https://wa.me/' + (window.MIENRASSOU_WHATSAPP || '2250789212771') + '?text=' + encodeURIComponent(calcul.texte || '');
      $('#actions-devis').innerHTML =
        '<a class="btn btn--miel btn--large" style="flex:1" target="_blank" rel="noopener" href="' + url + '">Envoyer le détail sur WhatsApp</a>' +
        '<a class="btn btn--petit btn--fantome" href="' + lien.href + '">Suivre</a>';
    } catch (e) {
      alerte.innerHTML = echapper(e.message) + (e.details && e.details.length ? '<br>' + e.details.map(echapper).join('<br>') : '');
      bouton.disabled = false;
      bouton.textContent = 'Recevoir ce devis';
    }
  }

  // -------------------------------------------------------------------------
  // Contact
  // -------------------------------------------------------------------------
  async function envoyerContact(evenement) {
    evenement.preventDefault();
    var alerte = $('#contact-alerte');
    var succes = $('#contact-succes');
    var corps = {
      type: 'rappel', canal: 'site', source: 'formulaire',
      nom: $('#d-nom').value.trim(),
      entreprise: $('#d-entreprise').value.trim(),
      telephone: $('#d-telephone').value.trim(),
      email: $('#d-email').value.trim(),
      ville: $('#d-ville').value.trim(),
      produit: $('#d-produit').value,
      volume: $('#d-volume').value,
      besoin: $('#d-besoin').value.trim() + ($('#d-delai').value ? ' — pour : ' + $('#d-delai').value : ''),
      consentement: $('#d-consentement').checked
    };
    var erreurs = [];
    if (corps.nom.length < 2) erreurs.push('Indiquez votre nom.');
    if (corps.telephone.length < 8 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(corps.email)) erreurs.push('Indiquez un téléphone ou un e-mail valide.');
    if (corps.besoin.length < 10) erreurs.push('Décrivez votre besoin en quelques mots.');
    if (!corps.consentement) erreurs.push('Cochez l’accord pour être recontacté(e).');
    if (erreurs.length) { alerte.innerHTML = erreurs.map(echapper).join('<br>'); succes.textContent = ''; return; }

    var bouton = evenement.target.querySelector('button[type="submit"]');
    bouton.disabled = true;
    bouton.textContent = 'Envoi…';
    try {
      var reponse = await api('/api/demandes', { method: 'POST', body: JSON.stringify(corps) });
      alerte.textContent = '';
      succes.innerHTML = 'Demande <strong>' + echapper(reponse.demande.ref) + '</strong> enregistrée. Rappel sous 24 h ouvrées.';
      var lien = $('#lien-suivi');
      lien.href = '/suivi.html?ref=' + encodeURIComponent(reponse.demande.ref) + '&k=' + encodeURIComponent(reponse.demande.suiviKey);
      lien.textContent = 'Suivre la demande ' + reponse.demande.ref;
      $('#suivi-demande').classList.remove('masque');
      evenement.target.reset();
    } catch (e) {
      alerte.innerHTML = echapper(e.message) + (e.details && e.details.length ? '<br>' + e.details.map(echapper).join('<br>') : '');
    }
    bouton.disabled = false;
    bouton.textContent = 'Envoyer ma demande';
  }

  // -------------------------------------------------------------------------
  // Panier type
  // -------------------------------------------------------------------------
  var PACKS = {
    revente: [
      { produit: 'soumbara-sac-20kg', quantite: 2, options: [] },
      { produit: 'miel-5l', quantite: 1, options: [] },
      { produit: 'karite-brut-2kg', quantite: 2, options: [] }
    ],
    resto: [
      { produit: 'miel-25l', quantite: 1, options: ['analyse'] },
      { produit: 'mil-sac-50kg', quantite: 1, options: [] },
      { produit: 'soumbara-sac-20kg', quantite: 1, options: [] }
    ],
    cosmetique: [
      { produit: 'karite-sac-25kg', quantite: 2, options: ['analyse', 'code_lot'] },
      { produit: 'karite-raffine-1kg', quantite: 10, options: [] }
    ]
  };

  function chargerPack(nom) {
    var pack = PACKS[nom];
    if (!pack) return;
    etat.lignes = pack.map(function (l) { return JSON.parse(JSON.stringify(l)); });
    rendreLignes();
    recalculer();
    $('#devis').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // -------------------------------------------------------------------------
  // Initialisation
  // -------------------------------------------------------------------------
  function remplirZones() {
    var select = $('#zone-livraison');
    if (!select) return;
    select.innerHTML = M.ZONES.map(function (z) {
      var tarif;
      if (z.mode === 'aucun') tarif = ' — gratuit';
      else if (z.mode === 'valeur') tarif = ' — ' + fmt(z.minimum) + ' à ' + fmt(z.tranches[z.tranches.length - 1][1]) + ' selon la marchandise';
      else tarif = ' — ' + fmt(z.base) + ' + ' + fmt(z.parKg) + '/kg';
      return '<option value="' + z.id + '">' + echapper(z.nom) + tarif + '</option>';
    }).join('');
    select.value = 'boundiali';
    var aide = $('#aide-livraison');
    var maj = function () {
      var z = M.zoneParId(select.value);
      var texte = (z.delaiSup ? 'Délai de route : +' + z.delaiSup + ' jour(s). ' : '');
      if (z.mode === 'aucun') texte += 'Retrait gratuit à l’entrepôt de Boundiali.';
      else if (z.mode === 'valeur') {
        texte += 'Transport selon la valeur de la marchandise : ' +
          z.tranches.map(function (t) {
            return '≤ ' + fmtN(t[0]) + ' → ' + fmt(t[1]);
          }).join(' · ');
        if (z.pourcentage) {
          texte += ' · au-delà, ' + fmt(z.tranches[z.tranches.length - 1][1]) + ' + ' +
            Math.round(z.pourcentage * 100) + ' % du surplus (plafond ' + fmt(z.plafondAbsolu) + ')';
        }
        texte += '. Frais à votre charge. Partenaire : ' + z.transporteur + '.';
      } else {
        texte += 'Transport au poids réel : ' + fmt(z.base) + ' de prise en charge + ' + fmt(z.parKg) + '/kg. ' +
          'Frais à votre charge. Partenaire : ' + z.transporteur + '.';
      }
      aide.textContent = texte;
      recalculer();
    };
    select.addEventListener('change', maj);
    maj();
  }

  function brancherEvenements() {
    document.addEventListener('click', function (e) {
      var configurer = e.target.closest('[data-configurer]');
      if (configurer) { ouvrirTiroir(configurer.getAttribute('data-configurer')); return; }
      var supprimer = e.target.closest('[data-supprimer]');
      if (supprimer) {
        etat.lignes.splice(Number(supprimer.getAttribute('data-supprimer')), 1);
        rendreLignes(); recalculer(); return;
      }
      var pack = e.target.closest('[data-pack]');
      if (pack) { e.preventDefault(); chargerPack(pack.getAttribute('data-pack')); return; }
      if (e.target.closest('#envoyer-devis')) { envoyerDevis(); return; }
      if (e.target.closest('#copier-devis')) {
        navigator.clipboard.writeText(M.texteDevis(etat.calcul, 'DEVIS SAVANE NECTAR')).then(function () {
          var b = $('#copier-devis');
          if (b) { b.textContent = 'Copié ✓'; setTimeout(function () { b.textContent = 'Copier le détail'; }, 1800); }
        });
        return;
      }
      if (e.target.closest('#tiroir-fermer') || e.target.closest('.voile')) { fermerTiroir(); return; }
      if (e.target.closest('#tiroir-ajouter')) {
        if (ligneEnCours) ajouterLigne(JSON.parse(JSON.stringify(ligneEnCours)));
        fermerTiroir(); return;
      }
      if (e.target.closest('#ajouter-ligne')) { ouvrirTiroir('miel-500g'); return; }
      var famille = e.target.closest('[data-famille]');
      if (famille) {
        etat.famille = famille.getAttribute('data-famille');
        rendreFiltres(); rendreProduits(); return;
      }
    });

    document.addEventListener('input', function (e) {
      var champ = e.target.closest('[data-champ]');
      if (champ) {
        var index = Number(champ.getAttribute('data-index'));
        etat.lignes[index][champ.getAttribute('data-champ')] = Number(champ.value);
        recalculer();
      }
    });

    document.addEventListener('change', function (e) {
      var option = e.target.closest('[data-option]');
      if (option) {
        var index = Number(option.getAttribute('data-index'));
        var id = option.getAttribute('data-option');
        var liste = etat.lignes[index].options || (etat.lignes[index].options = []);
        if (option.checked && liste.indexOf(id) === -1) liste.push(id);
        if (!option.checked) etat.lignes[index].options = liste.filter(function (x) { return x !== id; });
        rendreLignes(); recalculer(); return;
      }
      var champ = e.target.closest('[data-champ]');
      if (champ) {
        var i = Number(champ.getAttribute('data-index'));
        etat.lignes[i][champ.getAttribute('data-champ')] = Number(champ.value);
        rendreLignes(); recalculer();
      }
    });

    var recherche = $('#recherche-produits');
    if (recherche) {
      recherche.addEventListener('input', function () {
        etat.recherche = recherche.value.trim();
        rendreProduits();
      });
    }
    var formulaire = $('#formulaire-contact');
    if (formulaire) formulaire.addEventListener('submit', envoyerContact);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fermerTiroir(); });
  }

  function demarrer() {
    var annee = $('#annee');
    if (annee) annee.textContent = new Date().getFullYear();
    rendreFiltres();
    rendreProduits();
    remplirZones();
    brancherEvenements();
    rendreLignes();
    recalculer();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();

  window.MienrassouSite = { ajouterLigne: ajouterLigne, chargerPack: chargerPack, etat: etat };
})();

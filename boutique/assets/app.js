/**
 * Atelier SIGNAL — logique du site public.
 * Dépend de moteur.js (window.MoteurSignal) et de l’API /api/*.
 */
(function () {
  'use strict';

  var M = window.MoteurSignal;
  var CATALOGUE = M.CATALOGUE;
  var OPTIONS = M.OPTIONS;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var fmt = M.formaterFCFA;
  var fmtN = M.formaterNombre;

  var etat = {
    famille: 'tous',
    recherche: '',
    lignes: [],
    devis: null,
    calcul: null
  };

  // -------------------------------------------------------------------------
  // Appels API
  // -------------------------------------------------------------------------
  function api(chemin, options) {
    return fetch(chemin, Object.assign({
      headers: { 'Content-Type': 'application/json' }
    }, options || {})).then(function (reponse) {
      return reponse.json().catch(function () { return {}; }).then(function (corps) {
        if (!reponse.ok) {
          var message = corps.erreur || (corps.erreurs && corps.erreurs[0]) || 'Erreur serveur (' + reponse.status + ').';
          var e = new Error(message);
          e.details = corps.erreurs || corps.details;
          e.statut = reponse.status;
          throw e;
        }
        return corps;
      });
    });
  }

  function echapper(texte) {
    return String(texte == null ? '' : texte).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  // -------------------------------------------------------------------------
  // Catalogue
  // -------------------------------------------------------------------------
  function familles() {
    var vues = [];
    CATALOGUE.forEach(function (p) {
      if (vues.indexOf(p.famille) === -1) vues.push(p.famille);
    });
    return vues;
  }

  function rendreFiltres() {
    var zone = $('#filtres-familles');
    if (!zone) return;
    var liste = ['tous'].concat(familles());
    zone.innerHTML = liste.map(function (f) {
      return '<button type="button" class="puce" data-famille="' + echapper(f) + '" aria-pressed="' +
        (etat.famille === f) + '">' + (f === 'tous' ? 'Tout le catalogue' : echapper(f)) + '</button>';
    }).join('');
    zone.addEventListener('click', function (e) {
      var bouton = e.target.closest('[data-famille]');
      if (!bouton) return;
      etat.famille = bouton.getAttribute('data-famille');
      rendreFiltres();
      rendreCatalogue();
    });
  }

  function prixAffiche(p) {
    if (p.mode === 'surface') return '<span class="prix">' + fmtN(p.prix) + ' <small>F / m²</small></span>';
    if (p.mode === 'lot') return '<span class="prix">' + fmtN(p.prix) + ' <small>F / ' + p.lot + ' ex.</small></span>';
    if (p.mode === 'unite') return '<span class="prix">' + fmtN(p.prix) + ' <small>F / unité</small></span>';
    return '<span class="prix">' + fmtN(p.prix) + ' <small>F / forfait</small></span>';
  }

  function modeLibelle(p) {
    if (p.mode === 'surface') return 'Prix au m² · minimum facturé ' + fmtN(p.minMesure, 2) + ' m²';
    if (p.mode === 'lot') return 'Lot de ' + p.lot + ' · minimum ' + p.minMesure + ' lot(s)';
    if (p.mode === 'unite') return 'Minimum ' + p.minMesure + ' unité(s)';
    return 'Forfait';
  }

  function rendreCatalogue() {
    var zone = $('#grille-catalogue');
    if (!zone) return;
    var recherche = etat.recherche.toLowerCase();
    var liste = CATALOGUE.filter(function (p) {
      var bonneFamille = etat.famille === 'tous' || p.famille === etat.famille;
      var bonTexte = !recherche || (p.nom + ' ' + p.famille + ' ' + p.resume).toLowerCase().indexOf(recherche) >= 0;
      return bonneFamille && bonTexte;
    });

    if (!liste.length) {
      zone.innerHTML = '<p class="note-petite">Aucun support ne correspond à cette recherche. Essayez « bâche », « enseigne » ou « flyers ».</p>';
      return;
    }

    zone.innerHTML = liste.map(function (p, i) {
      return '' +
        '<article class="carte-produit">' +
          '<div class="carte-produit__media">' +
            (p.populaire ? '<span class="etiquette etiquette--populaire">Populaire</span>' : '') +
            '<img src="' + p.image + '" alt="' + echapper(p.nom) + '" loading="' + (i < 3 ? 'eager' : 'lazy') + '" width="1200" height="896">' +
          '</div>' +
          '<div class="carte-produit__corps">' +
            '<span class="carte-produit__famille">' + echapper(p.famille) + '</span>' +
            '<h3 class="carte-produit__nom">' + echapper(p.nom) + '</h3>' +
            '<p class="carte-produit__resume">' + echapper(p.resume) + '</p>' +
            '<div class="carte-produit__pied">' +
              '<div>' + prixAffiche(p) + '<br><span class="badge-mode">' + echapper(modeLibelle(p)) + '</span></div>' +
              '<button type="button" class="btn btn--petit" data-configurer="' + p.id + '">Configurer</button>' +
            '</div>' +
          '</div>' +
        '</article>';
    }).join('');
  }

  // -------------------------------------------------------------------------
  // Tiroir de configuration
  // -------------------------------------------------------------------------
  var ligneEnCours = null;

  function ouvrirTiroir(produitId) {
    var p = M.produitParId(produitId);
    if (!p) return;
    ligneEnCours = {
      produit: p.id,
      largeur: p.mode === 'surface' ? 3 : undefined,
      hauteur: p.mode === 'surface' ? 1 : undefined,
      quantite: p.mode === 'lot' ? p.minMesure : (p.mode === 'unite' ? p.minMesure : 1),
      options: []
    };

    $('#tiroir-image').src = p.image;
    $('#tiroir-image').alt = p.nom;

    var champsMesure = '';
    if (p.mode === 'surface') {
      champsMesure = '' +
        '<div class="grille-mini-champs">' +
          '<div><label for="t-largeur">Largeur (m)</label><input id="t-largeur" type="number" step="0.1" min="0.2" max="30" value="3" inputmode="decimal"></div>' +
          '<div><label for="t-hauteur">Hauteur (m)</label><input id="t-hauteur" type="number" step="0.1" min="0.2" max="30" value="1" inputmode="decimal"></div>' +
          '<div><label for="t-quantite">Quantité</label><input id="t-quantite" type="number" step="1" min="1" max="1000" value="1" inputmode="numeric"></div>' +
        '</div>';
    } else if (p.mode === 'lot') {
      champsMesure = '' +
        '<label for="t-quantite">Nombre de lots de ' + p.lot + ' exemplaires</label>' +
        '<input id="t-quantite" type="number" step="1" min="' + p.minMesure + '" max="1000" value="' + p.minMesure + '" inputmode="numeric">' +
        '<p class="aide">Soit ' + fmtN(p.minMesure * p.lot) + ' exemplaires au minimum.</p>';
    } else if (p.mode === 'unite') {
      champsMesure = '' +
        '<label for="t-quantite">Quantité (minimum ' + p.minMesure + ')</label>' +
        '<input id="t-quantite" type="number" step="1" min="' + p.minMesure + '" max="1000" value="' + p.minMesure + '" inputmode="numeric">';
    } else {
      champsMesure = '<p class="aide">Prestation au forfait : la quantité correspond au nombre de projets.</p>' +
        '<label for="t-quantite">Nombre de projets</label><input id="t-quantite" type="number" step="1" min="1" max="1000" value="1">';
    }

    var optionsHtml = '';
    if ((p.options || []).length) {
      optionsHtml = '<div class="mt-2"><label>Options</label><div class="choix-options">' +
        p.options.map(function (idOption) {
          var o = OPTIONS[idOption];
          if (!o) return '';
          var prix = o.mesure === 'm2' ? fmtN(o.prix) + ' F/m²' : (o.mesure === 'unite' ? fmtN(o.prix) + ' F/unité' : fmtN(o.prix) + ' F forfait');
          return '<label class="option-case"><input type="checkbox" value="' + idOption + '" data-option-tiroir> ' + echapper(o.nom) + ' <span style="color:var(--gris)">(' + prix + ')</span></label>';
        }).join('') + '</div></div>';
    }

    var paliersHtml = '';
    if ((p.paliers || []).length) {
      paliersHtml = '<table class="palier-table"><thead><tr><th>Volume</th><th>Remise</th></tr></thead><tbody>' +
        p.paliers.map(function (palier) {
          var seuil = p.mode === 'lot' ? fmtN(palier[0]) + ' exemplaires'
            : (p.mode === 'surface' ? fmtN(palier[0], 2) + ' m²' : fmtN(palier[0]) + ' unités');
          return '<tr><td>Dès ' + seuil + '</td><td>−' + palier[1] + ' %</td></tr>';
        }).join('') + '</tbody></table>';
    }

    $('#tiroir-corps').innerHTML = '' +
      '<p class="carte-produit__famille">' + echapper(p.famille) + '</p>' +
      '<h2 id="tiroir-titre" style="font-size:26px;margin-bottom:8px">' + echapper(p.nom) + '</h2>' +
      '<p style="font-size:14px;color:#56534a">' + echapper(p.resume) + '</p>' +
      '<p style="font-size:13px"><strong>' + prixAffiche(p).replace(/<[^>]+>/g, '') + '</strong> · ' + echapper(modeLibelle(p)) + '</p>' +
      '<div class="mt-2">' + champsMesure + '</div>' +
      optionsHtml +
      paliersHtml +
      '<div class="recap" id="tiroir-recap"></div>' +
      '<button class="btn btn--jaune btn--large" id="tiroir-ajouter" type="button">Ajouter à mon devis</button>' +
      '<p class="aide centre mt-2">Délai atelier : ' + p.delaiJours + ' jour(s) ouvré(s) après validation de la maquette.</p>';

    $('#voile').hidden = false;
    requestAnimationFrame(function () {
      $('#voile').classList.add('ouvert');
      $('#tiroir').classList.add('ouvert');
    });
    $('#tiroir').setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    function recalculTiroir() {
      if (p.mode === 'surface') {
        ligneEnCours.largeur = Number($('#t-largeur').value);
        ligneEnCours.hauteur = Number($('#t-hauteur').value);
      }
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
      var optionsLignes = ligne.options.map(function (o) {
        return '<div class="recap__ligne"><span>+ ' + echapper(o.nom) + '</span><span>' + fmt(o.montant) + '</span></div>';
      }).join('');
      zone.innerHTML = '' +
        '<div class="recap__ligne"><span>' + echapper(ligne.detail) + '</span><span>' + fmt(ligne.montantBrut) + '</span></div>' +
        (ligne.remisePct ? '<div class="recap__ligne recap__ligne--economie"><span>Remise de volume −' + ligne.remisePct + ' %</span><span>−' + fmt(ligne.montantBrut - ligne.montantHT) + '</span></div>' : '') +
        optionsLignes +
        '<div class="recap__ligne recap__ligne--total"><span>Total HT</span><span>' + fmt(ligne.totalLigneHT) + '</span></div>' +
        '<p class="recap__info">TVA de 18 % ajoutée au récapitulatif général. Minimum de commande : 25 000 F HT.</p>';
    }

    $$('#tiroir-corps input').forEach(function (champ) {
      champ.addEventListener('input', recalculTiroir);
      champ.addEventListener('change', recalculTiroir);
    });
    recalculTiroir();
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
    etat.lignes.push(ligne);
    rendreLignes();
    recalculer();
    var cible = $('#devis');
    if (cible) cible.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function rendreLignes() {
    var zone = $('#lignes-devis');
    if (!zone) return;
    if (!etat.lignes.length) {
      zone.innerHTML = '<div class="panneau" style="text-align:center;padding:34px"><h3 style="font-size:18px">Votre devis est vide</h3>' +
        '<p class="note-petite" style="margin-bottom:14px">Ajoutez un support depuis le catalogue, ou démarrez avec un pack.</p>' +
        '<a class="btn btn--petit btn--fantome" href="#catalogue">Parcourir le catalogue</a></div>';
      return;
    }
    zone.innerHTML = etat.lignes.map(function (ligne, index) {
      var p = M.produitParId(ligne.produit);
      if (!p) return '';
      var calculLigne = M.calculerLigne(ligne);
      var champs = '';
      if (p.mode === 'surface') {
        champs = '' +
          '<div><label for="l' + index + '-largeur">Largeur (m)</label><input id="l' + index + '-largeur" data-index="' + index + '" data-champ="largeur" type="number" step="0.1" min="0.2" max="30" value="' + (ligne.largeur || 3) + '" inputmode="decimal"></div>' +
          '<div><label for="l' + index + '-hauteur">Hauteur (m)</label><input id="l' + index + '-hauteur" data-index="' + index + '" data-champ="hauteur" type="number" step="0.1" min="0.2" max="30" value="' + (ligne.hauteur || 1) + '" inputmode="decimal"></div>' +
          '<div><label for="l' + index + '-quantite">Quantité</label><input id="l' + index + '-quantite" data-index="' + index + '" data-champ="quantite" type="number" step="1" min="1" max="1000" value="' + (ligne.quantite || 1) + '" inputmode="numeric"></div>';
      } else if (p.mode === 'lot') {
        champs = '<div><label for="l' + index + '-quantite">Lots de ' + p.lot + ' ex.</label><input id="l' + index + '-quantite" data-index="' + index + '" data-champ="quantite" type="number" step="1" min="' + p.minMesure + '" max="1000" value="' + (ligne.quantite || p.minMesure) + '" inputmode="numeric"></div>';
      } else if (p.mode === 'unite') {
        champs = '<div><label for="l' + index + '-quantite">Quantité (min. ' + p.minMesure + ')</label><input id="l' + index + '-quantite" data-index="' + index + '" data-champ="quantite" type="number" step="1" min="' + p.minMesure + '" max="1000" value="' + (ligne.quantite || p.minMesure) + '" inputmode="numeric"></div>';
      } else {
        champs = '<div><label for="l' + index + '-quantite">Projets</label><input id="l' + index + '-quantite" data-index="' + index + '" data-champ="quantite" type="number" step="1" min="1" max="1000" value="' + (ligne.quantite || 1) + '"></div>';
      }

      var optionsHtml = '';
      if ((p.options || []).length) {
        optionsHtml = '<div class="choix-options">' + p.options.map(function (idOption) {
          var o = OPTIONS[idOption];
          if (!o) return '';
          var coche = (ligne.options || []).indexOf(idOption) >= 0;
          return '<label class="option-case"><input type="checkbox" data-index="' + index + '" data-option="' + idOption + '"' + (coche ? ' checked' : '') + '> ' + echapper(o.nom) + '</label>';
        }).join('') + '</div>';
      }

      var sousTotal = calculLigne.erreurs
        ? '<span style="color:#8a1f1f">' + echapper(calculLigne.erreurs[0]) + '</span>'
        : '<strong>' + fmt(calculLigne.totalLigneHT) + ' HT</strong>' + (calculLigne.remisePct ? ' <small style="color:var(--vert)">−' + calculLigne.remisePct + ' %</small>' : '');

      return '' +
        '<div class="ligne-devis" data-ligne="' + index + '">' +
          '<div class="ligne-devis__haut">' +
            '<div><span class="ligne-devis__num">LIGNE ' + (index + 1) + '</span><h4 style="margin:2px 0 0;font-size:16px">' + echapper(p.nom) + '</h4>' +
              '<span class="badge-mode">' + echapper(calculLigne.detail || '') + '</span></div>' +
            '<div style="text-align:right;display:grid;gap:6px">' + sousTotal +
              '<button type="button" class="btn btn--petit btn--fantome" data-supprimer="' + index + '" style="padding:5px 10px;font-size:12px">Retirer</button></div>' +
          '</div>' +
          '<div class="ligne-devis__grille">' + champs + '</div>' +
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
      design: $('#option-design') && $('#option-design').checked,
      express: $('#option-express') && $('#option-express').checked,
      livraison: $('#zone-livraison') ? $('#zone-livraison').value : 'abidjan'
    };

    var calcul = M.calculerDevis(entree);
    etat.calcul = calcul;

    if (!etat.lignes.length) {
      recap.innerHTML = '<p class="note-petite">Ajoutez un support pour voir votre prix.</p>';
      alertes.textContent = '';
      actions.innerHTML = '<a class="btn btn--large btn--fantome" href="#catalogue">Choisir un support</a>';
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
      '<div class="recap__ligne"><span>Fabrication (' + calcul.lignes.length + ' ligne' + (calcul.lignes.length > 1 ? 's' : '') + ')</span><span>' + fmt(t.fabricationHT) + '</span></div>' +
      (t.optionsHT ? '<div class="recap__ligne"><span>Options & pose</span><span>' + fmt(t.optionsHT) + '</span></div>' : '') +
      (calcul.design ? '<div class="recap__ligne"><span>Création graphique</span><span>' + (t.designHT ? fmt(t.designHT) : 'Offerte') + '</span></div>' : '') +
      (calcul.express ? '<div class="recap__ligne"><span>Production express</span><span>' + fmt(t.expressHT) + '</span></div>' : '') +
      (t.economieHT ? '<div class="recap__ligne recap__ligne--economie"><span>Économie volume</span><span>−' + fmt(t.economieHT) + '</span></div>' : '') +
      '<div class="recap__ligne"><span>Livraison — ' + echapper(calcul.livraisonNom) + '</span><span>' + (t.livraisonHT ? fmt(t.livraisonHT) : 'Offerte') + '</span></div>' +
      '<div class="recap__ligne"><span>Total HT</span><span>' + fmt(t.totalHT) + '</span></div>' +
      '<div class="recap__ligne"><span>TVA 18 %</span><span>' + fmt(t.tva) + '</span></div>' +
      '<div class="recap__ligne recap__ligne--total"><span>Total TTC</span><span>' + fmt(t.totalTTC) + '</span></div>' +
      '<div class="recap__ligne"><span>Acompte à la commande (50 %)</span><span>' + fmt(t.acompteTTC) + '</span></div>' +
      '<p class="recap__info">Délai estimé : ' + calcul.delaiJours + ' jour(s) ouvré(s). Devis valable 15 jours.</p>';

    actions.innerHTML = '<button class="btn btn--jaune btn--large" type="button" id="envoyer-devis" style="flex:1">Recevoir ce devis par WhatsApp</button>' +
      '<button class="btn btn--petit btn--fantome" type="button" id="copier-devis">Copier le détail</button>';
  }

  function construireDemandeDevis() {
    var nom = $('#c-nom').value.trim();
    var telephone = $('#c-telephone').value.trim();
    var email = $('#c-email').value.trim();
    var consentement = $('#c-consentement').checked;
    var erreurs = [];
    if (nom.length < 2) erreurs.push('Indiquez votre nom.');
    if (telephone.length < 8 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) erreurs.push('Indiquez un téléphone ou un e-mail valide.');
    if (!consentement) erreurs.push('Cochez l’accord pour être recontacté(e).');
    return {
      erreurs: erreurs,
      corps: {
        type: 'devis',
        canal: 'site',
        source: 'configurateur',
        nom: nom,
        entreprise: $('#c-entreprise').value.trim(),
        telephone: telephone,
        email: email,
        besoin: $('#c-notes').value.trim() || ('Devis configuré en ligne — ' + etat.lignes.length + ' ligne(s).'),
        consentement: consentement,
        lignes: etat.lignes,
        design: $('#option-design').checked,
        express: $('#option-express').checked,
        livraison: $('#zone-livraison').value
      }
    };
  }

  async function envoyerDevis() {
    var alerte = $('#alerte-devis');
    var succes = $('#succes-devis');
    var bouton = $('#envoyer-devis');
    var recherche = construireDemandeDevis();
    if (recherche.erreurs.length) {
      alerte.innerHTML = recherche.erreurs.map(echapper).join('<br>');
      return;
    }
    alerte.textContent = '';
    bouton.disabled = true;
    bouton.textContent = 'Enregistrement…';
    try {
      var calcul = await api('/api/devis', { method: 'POST', body: JSON.stringify(recherche.corps) });
      var demande = await api('/api/demandes', {
        method: 'POST',
        body: JSON.stringify(Object.assign({}, recherche.corps, {
          devisId: calcul.devis.id,
          reference: calcul.devis.numero
        }))
      });
      etat.devis = { calcul: calcul, demande: demande };
      succes.innerHTML = 'Devis <strong>' + echapper(calcul.devis.numero) + '</strong> enregistré. ' +
        'Votre demande <strong>' + echapper(demande.demande.ref) + '</strong> est transmise à l’atelier — rappel sous 24 h ouvrées.';
      bouton.disabled = false;
      bouton.textContent = 'Devis envoyé ✓';
      var lien = $('#lien-suivi');
      if (lien) {
        lien.href = '/suivi.html?ref=' + encodeURIComponent(demande.demande.ref) + '&k=' + encodeURIComponent(demande.demande.suiviKey);
        lien.textContent = 'Suivre la demande ' + demande.demande.ref;
        $('#suivi-demande').classList.remove('masque');
      }
      var texte = calcul.texte || '';
      var url = 'https://wa.me/' + (window.SIGNAL_WHATSAPP || '2250700000000') + '?text=' + encodeURIComponent(texte);
      var zone = $('#actions-devis');
      if (zone) {
        zone.innerHTML = '<a class="btn btn--jaune btn--large" style="flex:1" target="_blank" rel="noopener" href="' + url + '">Envoyer le détail sur WhatsApp</a>' +
          '<a class="btn btn--petit btn--fantome" href="' + lien.href + '">Suivre ma demande</a>';
      }
    } catch (e) {
      alerte.innerHTML = echapper(e.message) + (e.details && e.details.length ? '<br>' + e.details.map(echapper).join('<br>') : '');
      bouton.disabled = false;
      bouton.textContent = 'Recevoir ce devis par WhatsApp';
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
      type: 'rappel',
      canal: 'site',
      source: 'formulaire',
      nom: $('#d-nom').value.trim(),
      entreprise: $('#d-entreprise').value.trim(),
      telephone: $('#d-telephone').value.trim(),
      email: $('#d-email').value.trim(),
      ville: $('#d-ville').value.trim(),
      support: $('#d-support').value,
      besoin: $('#d-besoin').value.trim(),
      budget: $('#d-budget').value,
      delai: $('#d-delai').value,
      consentement: $('#d-consentement').checked
    };
    var erreurs = [];
    if (corps.nom.length < 2) erreurs.push('Indiquez votre nom.');
    if (corps.telephone.length < 8 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(corps.email)) erreurs.push('Indiquez un téléphone ou un e-mail valide.');
    if (corps.besoin.length < 10) erreurs.push('Décrivez votre besoin en quelques mots.');
    if (!corps.consentement) erreurs.push('Cochez l’accord pour être recontacté(e).');
    if (erreurs.length) {
      alerte.innerHTML = erreurs.map(echapper).join('<br>');
      succes.textContent = '';
      return;
    }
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
  // Packs
  // -------------------------------------------------------------------------
  var PACKS = {
    decouverte: [
      { produit: 'banniere-pvc', largeur: 3, hauteur: 1, quantite: 1, options: ['oeillets'] },
      { produit: 'habillage-vitrine', largeur: 2, hauteur: 1, quantite: 1, options: [] },
      { produit: 'flyers-a5', quantite: 1, options: [] },
      { produit: 'cartes-visite', quantite: 1, options: [] }
    ],
    visibilite: [
      { produit: 'enseigne-led', largeur: 1.5, hauteur: 0.6, quantite: 1, options: ['pose_enseigne'] },
      { produit: 'panneau-dibond', largeur: 1.2, hauteur: 0.8, quantite: 1, options: ['pose_panneau'] },
      { produit: 'covering', largeur: 2.2, hauteur: 1.8, quantite: 1, options: [] },
      { produit: 'identite-visuelle', quantite: 1, options: [] }
    ],
    salon: [
      { produit: 'stand', largeur: 3, hauteur: 3, quantite: 1, options: ['montage_stand', 'eclairage'] },
      { produit: 'rollup', quantite: 2, options: [] },
      { produit: 'flyers-a4', quantite: 1, options: [] },
      { produit: 'textiles', quantite: 50, options: [] }
    ]
  };

  function chargerPack(nom) {
    var pack = PACKS[nom];
    if (!pack) return;
    etat.lignes = pack.map(function (l) { return JSON.parse(JSON.stringify(l)); });
    rendreLignes();
    recalculer();
    document.querySelector('#devis').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // -------------------------------------------------------------------------
  // Initialisation
  // -------------------------------------------------------------------------
  function remplirZones() {
    var select = $('#zone-livraison');
    if (!select) return;
    select.innerHTML = M.ZONES.map(function (z) {
      return '<option value="' + z.id + '">' + echapper(z.nom) + ' — ' + (z.prix ? fmt(z.prix) + ' HT' : 'gratuit') + '</option>';
    }).join('');
    select.value = 'abidjan';
    var aide = $('#aide-livraison');
    var maj = function () {
      var z = M.zoneParId(select.value);
      aide.textContent = z.delaiSup ? 'Délai supplémentaire : ' + z.delaiSup + ' jour(s).' : 'Pas de délai supplémentaire.';
    };
    select.addEventListener('change', maj);
    maj();

    var selectSupport = $('#d-support');
    if (selectSupport) {
      selectSupport.innerHTML = '<option value="">Je ne sais pas encore</option>' + CATALOGUE.map(function (p) {
        return '<option>' + echapper(p.nom) + '</option>';
      }).join('') + '<option>Autre / plusieurs supports</option>';
    }
  }

  function brancherEvenements() {
    document.addEventListener('click', function (e) {
      var configurer = e.target.closest('[data-configurer]');
      if (configurer) {
        ouvrirTiroir(configurer.getAttribute('data-configurer'));
        return;
      }
      var supprimer = e.target.closest('[data-supprimer]');
      if (supprimer) {
        etat.lignes.splice(Number(supprimer.getAttribute('data-supprimer')), 1);
        rendreLignes();
        recalculer();
        return;
      }
      var pack = e.target.closest('[data-pack]');
      if (pack) {
        e.preventDefault();
        chargerPack(pack.getAttribute('data-pack'));
        return;
      }
      if (e.target.closest('#envoyer-devis')) {
        envoyerDevis();
        return;
      }
      if (e.target.closest('#copier-devis')) {
        var texte = M.texteDevis(etat.calcul, 'DEVIS ATELIER SIGNAL');
        navigator.clipboard.writeText(texte).then(function () {
          var b = $('#copier-devis');
          if (b) { b.textContent = 'Copié ✓'; setTimeout(function () { b.textContent = 'Copier le détail'; }, 1800); }
        });
        return;
      }
      if (e.target.closest('#tiroir-fermer') || e.target.closest('.voile')) {
        fermerTiroir();
        return;
      }
      if (e.target.closest('#tiroir-ajouter')) {
        if (ligneEnCours) ajouterLigne(JSON.parse(JSON.stringify(ligneEnCours)));
        fermerTiroir();
        return;
      }
      if (e.target.closest('#ajouter-ligne')) {
        ouvrirTiroir('banniere-pvc');
      }
    });

    document.addEventListener('input', function (e) {
      var champ = e.target.closest('[data-champ]');
      if (champ) {
        var index = Number(champ.getAttribute('data-index'));
        var nom = champ.getAttribute('data-champ');
        etat.lignes[index][nom] = Number(champ.value);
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
        if (!option.checked) liste = etat.lignes[index].options = liste.filter(function (x) { return x !== id; });
        rendreLignes();
        recalculer();
      }
      if (e.target.closest('#option-design') || e.target.closest('#option-express') || e.target.closest('#zone-livraison')) {
        recalculer();
      }
      var champ = e.target.closest('[data-champ]');
      if (champ) {
        var i = Number(champ.getAttribute('data-index'));
        var n = champ.getAttribute('data-champ');
        etat.lignes[i][n] = Number(champ.value);
        rendreLignes();
        recalculer();
      }
    });

    var recherche = $('#recherche-produits');
    if (recherche) {
      recherche.addEventListener('input', function () {
        etat.recherche = recherche.value.trim();
        rendreCatalogue();
      });
    }

    var formulaire = $('#formulaire-contact');
    if (formulaire) formulaire.addEventListener('submit', envoyerContact);

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') fermerTiroir();
    });

    var lienApi = $('#lien-api');
    if (lienApi) {
      lienApi.href = '/api/catalogue';
      lienApi.target = '_blank';
      lienApi.rel = 'noopener';
    }
  }

  function demarrer() {
    var annee = $('#annee');
    if (annee) annee.textContent = new Date().getFullYear();
    rendreFiltres();
    rendreCatalogue();
    remplirZones();
    brancherEvenements();
    rendreLignes();
    recalculer();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', demarrer);
  } else {
    demarrer();
  }

  window.SignalSite = { ajouterLigne: ajouterLigne, chargerPack: chargerPack, etat: etat };
})();

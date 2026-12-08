/**
 * Réglages publics de Savane Nectar (côté navigateur).
 * WhatsApp : +225 07 89 21 27 71 (format international sans +).
 * Entrepôt : Boundiali, région de la Bagoué, nord de la Côte d’Ivoire.
 */
window.SAVANE_WHATSAPP = '2250789212771';
window.SAVANE_TEL_AFFICHE = '+225 07 89 21 27 71';
window.SAVANE_EMAIL = 'bonjour@savane-nectar.ci';

(function () {
  'use strict';
  function appliquer() {
    var liens = document.querySelectorAll('[data-whatsapp]');
    var message = encodeURIComponent(
      'Bonjour Savane Nectar 🌾, je viens de votre site et je voudrais commander du karité, du miel, du mil ou du soumbara.'
    );
    Array.prototype.forEach.call(liens, function (a) {
      a.setAttribute('href', 'https://wa.me/' + window.SAVANE_WHATSAPP + '?text=' + message);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
    var affiches = document.querySelectorAll('[data-tel-affiche]');
    Array.prototype.forEach.call(affiches, function (n) {
      n.textContent = window.SAVANE_TEL_AFFICHE;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', appliquer);
  else appliquer();
})();

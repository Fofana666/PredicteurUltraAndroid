/**
 * Réglages publics de MIENRASSOU SERVICES (côté navigateur).
 * WhatsApp : +225 07 89 21 27 71 (format international sans +).
 * Entrepôt : Boundiali, région de la Bagoué, nord de la Côte d’Ivoire.
 */
window.MIENRASSOU_WHATSAPP = '2250789212771';
window.MIENRASSOU_TEL_AFFICHE = '+225 07 89 21 27 71';
window.MIENRASSOU_EMAIL = 'bonjour@mienrassou-services.ci';

(function () {
  'use strict';
  function appliquer() {
    var liens = document.querySelectorAll('[data-whatsapp]');
    var message = encodeURIComponent(
      'Bonjour MIENRASSOU SERVICES 🌾, je viens de votre site et je voudrais commander du karité, du miel, du mil ou du soumbara.'
    );
    Array.prototype.forEach.call(liens, function (a) {
      a.setAttribute('href', 'https://wa.me/' + window.MIENRASSOU_WHATSAPP + '?text=' + message);
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener');
    });
    var affiches = document.querySelectorAll('[data-tel-affiche]');
    Array.prototype.forEach.call(affiches, function (n) {
      n.textContent = window.MIENRASSOU_TEL_AFFICHE;
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', appliquer);
  else appliquer();
})();

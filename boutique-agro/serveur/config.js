/**
 * Réglages de MIENRASSOU SERVICES.
 * Remplacez les coordonnées d’exemple avant la mise en ligne.
 */
'use strict';

const env = process.env;

function nettoyerBoutique(valeur) {
  return String(valeur || '').trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
}

const shopify = {
  boutique: nettoyerBoutique(env.SHOPIFY_SHOP || ''),
  jeton: String(env.SHOPIFY_TOKEN || '').trim(),
  webhookSecret: String(env.SHOPIFY_WEBHOOK_SECRET || '').trim(),
  version: String(env.SHOPIFY_API_VERSION || '2025-10').trim(),
  estConfigure() {
    return Boolean(this.boutique && this.jeton);
  }
};

module.exports = {
  MARQUE: {
    nom: env.MARQUE_NOM || 'MIENRASSOU SERVICES',
    slogan: 'Karité, miel, mil et soumbara — du producteur à votre table.',
    activite: 'Commerce de produits agricoles — gros et détail',
    ville: 'Boundiali, Côte d’Ivoire',
    entrepot: env.MARQUE_ENTREPOT || 'Boundiali — région de la Bagoué',
    telephone: env.MARQUE_TEL || '+225 07 89 21 27 71',
    whatsapp: env.MARQUE_WHATSAPP || '2250789212771',
    email: env.MARQUE_EMAIL || 'contact@mienrassou-services.ci',
    horaires: 'Lundi – samedi, 7 h – 18 h (heure de Boundiali)'
  },
  // Domaine public réel (liens de suivi, images du CSV Shopify). À remplacer
  // par votre domaine avant la mise en ligne ; vide = chemins relatifs.
  URL_PUBLIQUE: String(env.URL_PUBLIQUE || 'https://mienrassou-services.ci').replace(/\/$/, ''),
  shopify
};

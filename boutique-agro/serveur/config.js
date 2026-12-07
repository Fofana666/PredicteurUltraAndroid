/**
 * Réglages de Savane Nectar.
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
    nom: env.MARQUE_NOM || 'Savane Nectar',
    slogan: 'Karité, miel, mil et soumbara — du producteur à votre table.',
    ville: 'Abidjan, Côte d’Ivoire',
    entrepot: env.MARQUE_ENTREPOT || 'Adjamé — Abidjan',
    telephone: env.MARQUE_TEL || '+225 07 00 00 00 00',
    whatsapp: env.MARQUE_WHATSAPP || '2250700000000',
    email: env.MARQUE_EMAIL || 'bonjour@savane-nectar.ci',
    horaires: 'Lundi – samedi, 7 h 30 – 18 h 30'
  },
  // Domaine public réel (liens de suivi, images du CSV Shopify). À remplacer
  // par votre domaine avant la mise en ligne ; vide = chemins relatifs.
  URL_PUBLIQUE: String(env.URL_PUBLIQUE || 'https://savane-nectar.ci').replace(/\/$/, ''),
  shopify
};

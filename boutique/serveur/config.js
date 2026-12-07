/**
 * Réglages uniques de l’atelier.
 * Modifiez ce fichier (ou les variables d’environnement) avant la mise en ligne.
 * Le numéro de téléphone et l’e-mail ci-dessous sont des exemples : remplacez-les.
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
  ATELIER: {
    nom: env.ATELIER_NOM || 'Atelier SIGNAL',
    slogan: 'Vos supports de communication, fabriqués pour vendre.',
    ville: 'Abidjan, Côte d’Ivoire',
    adresse: env.ATELIER_ADRESSE || 'Marcory — Abidjan',
    telephone: env.ATELIER_TEL || '+225 07 00 00 00 00',
    whatsapp: env.ATELIER_WHATSAPP || '2250700000000',
    email: env.ATELIER_EMAIL || 'bonjour@atelier-signal.ci',
    horaires: 'Lundi – samedi, 8 h – 18 h'
  },
  /** Domaine de production (pour les liens WhatsApp / suivi / images du CSV Shopify). */
  URL_PUBLIQUE: String(env.URL_PUBLIQUE || '').replace(/\/$/, ''),
  shopify
};

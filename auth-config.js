/* Configuration PUBLIQUE : ne jamais ajouter de clé secrète ni de mot de passe SMTP. */
window.RI_AUTH_CONFIG = Object.freeze({
  url: 'https://avrjcjdmvwgakfzlfqhq.supabase.co',
  key: 'sb_publishable__azIacn_wwClOjyp2oprBw_l1V3dEXl',
  sessionKey: 'ri_cloud_session',
  // En ligne, chaque nouveau chargement exige une connexion explicite (session en
  // mémoire, aucun jeton stocké). Hors ligne, une « passe » locale (fin d'accès
  // décidée par le serveur, sans jeton) permet de travailler après une première connexion.
  rememberSession: false,
  requireAccess: true,
  resendSeconds: 60,
  styleVersion: 'ebd16853',
  timeoutMs: 15000
});

# Branchement application ↔ nouveau serveur — étape 10

## État exact

Les lots SQL 001–008 sont installés sur le vrai Supabase et le socle comporte
4 790 corrections. Le propriétaire a demandé la publication immédiate après
vérification. La livraison comprend `verification.html` et le choix d’un sujet
pour créer une composition depuis l’application. L’interface utilise seulement
la clé publique et la session confirmée ; les privilèges sont vérifiés en SQL.
Les comptes Gmail/OTP existants ne sont pas effacés. Le propriétaire doit encore
s’inscrire/confirmer l’adresse réservée pour accéder à ses contrôles.

Les scénarios réels SQL ont réussi puis été annulés : aucun faux paiement,
Premium, code utilisable ou compte administrateur de test n’a été conservé.
Les parcours réels du téléphone, SMTP, photos et fournisseur restent à vérifier.
Les tarifs et coordonnées Mobile Money ont ensuite été confirmés par le propriétaire ;
configuration dans `supabase/configuration/20261130_tarifs-et-mobile-money.sql`.
Contributions, essais avancés et Wave automatique restent à construire.

## Entrée publique corrigée

Le site public est la racine `index.html`, pas `verification.html` (console propriétaire).
La configuration publique `rememberSession: false` exige Gmail + mot de passe à
chaque chargement ; une ancienne session enregistrée n’ouvre plus automatiquement
le compte. Après inscription, le code numérique reste obligatoire. Les jetons
restent en mémoire durant la page courante, avec renouvellement serveur ; aucune
reconnexion n’est nécessaire simplement en changeant d’onglet puis revenant.
Recharger ou naviguer vers une autre page demande une nouvelle connexion.
Aucun compte ni réglage commercial serveur n’est effacé par ce changement.

## Essai et abonnement

Le contenu n'est plus ouvert indéfiniment par la simple inscription. Un compte
confirmé dispose de sept jours depuis sa confirmation, puis doit disposer d'un
abonnement validé. `access-gate.js` et les RPC protégées utilisent la décision
serveur ; les paiements et la page propriétaire restent accessibles. Lire
[les règles et limites](ESSAI-ET-ABONNEMENT.md), notamment les fichiers statiques
publics et les copies téléchargées non révocables.

## Ce qui est branché

- `cloud-client.js` est chargé entre le verrou Gmail et le moteur. Toutes les RPC
  du moteur via `RIC.rpc`, les POST d'événements/signalements, les corrections,
  présences, installations, choix et réponses privées utilisent le jeton de la
  session **validée par RIAuth**, jamais une clé publique seule en repli.
- RIAuth gère seul le renouvellement du jeton : les demandes simultanées partagent
  la même opération. Un 401 métier verrouille l'interface sans rejouer une mutation.
- Les files privées et caches de compte sont identifiés par **projet + UUID**.
  Une réponse arrivée après changement de compte est rejetée. Une file d'A ne
  peut être envoyée comme B, même lors d'un changement pendant une requête.
- Les anciennes files globales non attribuées restent intactes, mais ne sont pas
  envoyées arbitrairement avec le nouveau compte. Les erreurs de schéma, quotas,
  droits ou réseau ne font plus disparaître les signalements en attente.
- La progression principale locale est également séparée par compte. L'ancienne
  clé reste intacte. Depuis « Mon compte », l'élève peut **explicitement** importer
  sa propre ancienne progression sur ce téléphone, avec confirmation et sans
  transfert de paiements/Premium. Ce n'est pas une synchronisation des cours
  entre appareils ni une restauration de données privées de l'ancien serveur.
- Les photos sont déposées dans `signalements/<UUID>/YYYY-MM/<uuid>.jpg`, sans
  upsert, avec jeton obligatoire. Une clé stable est réutilisée après erreur ;
  un conflit exige une vérification de lecture avant réutilisation. Une erreur
  photo ne transforme plus silencieusement le signalement en texte seulement.
- Les paiements restent des déclarations à contrôler manuellement. Les codes
  acceptent le vrai format généré : 32 caractères hexadécimaux, et non l'ancien
  exemple trop court. L'ancien lien marchand Wave par défaut a été retiré.
  Un retour `?wave=ok` n'est pas présenté comme preuve d'un versement.
- Les compositions utilisent `compo_lire`, `compo_demarrer`, `compo_remettre`.
  La liste `qids` du serveur doit correspondre exactement au sujet local. Les
  questions ouvertes ne sont pas compatibles avec ce barème QCM/VF.
- Le démarrage/reprise conserve l'UUID de tentative, les réponses locales et la
  même échéance serveur. L'envoi contient les choix réels, pas `p_bonnes/total`.
  Le bilan distingue l'estimation locale de la note effectivement retournée par
  le serveur. Une copie hors ligne est en attente, jamais garantie acceptée
  après l'échéance. L'interface réserve 2 secondes avant l'échéance pour l'envoi ;
  cela ne garantit pas la remise à temps en cas de réseau lent.

## Limites avant ouverture réelle

1. Installer/revoir 001 → 005 et importer le socle public après 003, en suivant
   `supabase/reconstruction/README.md`. Vérifier le bucket privé réel et ses
   politiques, conserver les hooks Gmail, désigner explicitement l'admin réel.
2. Tester les vrais comptes A/B, rafraîchissement Auth, PostgREST, upload/lecture
   Storage, publication/delta, création et remise d'une composition.
3. Le nouveau tableau de bord propriétaire reste à construire. Les RPC admin
   existent, mais ne deviennent pas une interface d'administration par magie.
4. Contributions, essais/offres avancées et Wave automatique restent à construire
   et configurer. Les anciens appels correspondants ne sont pas des services
   restaurés. Les réglages initiaux des paiements restent fermés.
5. Les essais locaux utilisent PostgreSQL PGlite pour les règles SQL, jsdom et
   des réponses HTTP simulées pour le vrai moteur. Ils ne prouvent pas l'envoi
   SMTP, le fonctionnement du vrai Storage ni la concurrence de production.
6. Les files restent plafonnées ; prévoir rétention, traitement des éléments
   refusés, quotas robustes et suivi en production. Une réponse réseau perdue après
   insertion d'un événement/signalement peut encore conduire à un doublon lors
   du renvoi ; pas de garantie exactly-once pour ces deux collectes.
7. Le verrou Gmail ne rend pas les cours statiques publics confidentiels. La
   notation serveur n'est pas un examen surveillé, les corrigés sont publics.

## Livraisons

Continuer à remettre une archive sur le Drive connecté à chaque étape terminée,
puis donner son lien au propriétaire. L'archive étape 10 contient les fichiers
modifiés de l'application, les données et chapitres JavaScript, les lots serveur,
le socle, les tests inclus et le bilan. Ce n'est **ni un APK, ni une copie complète
du catalogue d’images/applis annexes, ni une sauvegarde Supabase**. Ne pas partager le
fichier publiquement et ne jamais y inclure de secret.

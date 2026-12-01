# Connexion Gmail et code de vérification

## État et limites

Le portail possède un écran d’inscription, de connexion, de vérification de code,
de renvoi de code et de récupération du mot de passe. Les appels utilisent
l’API Auth du projet Supabase déjà configuré dans l’application. Aucun code de
vérification ni mot de passe n’est généré, stocké ou validé par le JavaScript.

**L’envoi réel n’est pas activable depuis ce dépôt seul. Ne pas publier cette
version avant d’avoir réalisé la configuration et les essais réels ci-dessous.**
Sans cela, les utilisateurs pourraient être bloqués devant la connexion. Les
tests automatisés utilisent des réponses Auth simulées, pas une vraie boîte mail.
Le serveur Supabase n’est pas accessible depuis cet environnement d’édition.

GitHub Pages reste un hébergement de fichiers publics : ce verrou impose une
connexion dans l’interface normale, mais ne rend ni le dépôt, ni les banques de
questions téléchargées, ni les fichiers JSON/JS privés. Pour rendre les cours
réellement privés, il faut les retirer des fichiers publics et les distribuer
par un serveur / stockage privé avec autorisations et RLS vérifiées côté serveur.
Les hooks ci-dessous restreignent les comptes et jetons Auth, pas les fichiers Pages.

## Essai réel rapporté par le propriétaire — 30 novembre 2026

Le propriétaire confirme avoir reçu un code dans Gmail, l’avoir saisi dans la
page de test `/unifiee/test-gmail.html`, puis obtenu la validation. Il s’agit
d’une confirmation utilisateur d’un envoi et d’une validation réels, pas d’un
test automatisé du serveur ni d’un audit des réglages. La simple apparition de
l’écran de résultat ne suffit pas, à elle seule, à prouver le parcours : le
propriétaire a explicitement confirmé la réception et la saisie du code.

SMTP Gmail avec mot de passe d’application et modèle d’inscription contenant
`{{ .Token }}` déclarés enregistrés. Aucun secret SMTP ni code OTP collecté.

Le propriétaire confirme également la déconnexion/reconnexion après inscription,
puis le parcours de récupération : réception d’un e-mail, saisie du code,
choix et confirmation d’un nouveau mot de passe. Il confirme ensuite que la
reconnexion avec ce nouveau mot de passe réussit. Le modèle de récupération avec
`{{ .Token }}` a été vu sur capture avant enregistrement ; son utilisation réelle
est rapportée par le propriétaire. Aucun code ni mot de passe recueilli.

Sur capture, le hook Before User Created est marqué activé pour
`auth_hooks.gmail_before_user_created`. Une seconde capture SQL montre quatre
résultats `true` : Gmail accepté, Yahoo refusé, suffixe gmail.com.exemple.com
refusé, anonyme refusé. Après activation, le propriétaire confirme une nouvelle
inscription avec un alias de sa vraie adresse Gmail, la réception du message et
la validation réussie du code. Le parcours positif Auth avec le hook activé est
donc confirmé par l’utilisateur. Le rejet d’une inscription non-Gmail via API
reste à tester : la requête SQL vérifie seulement la fonction, et le formulaire
refuse les adresses non-Gmail avant tout appel.

Le SQL de `auth_hooks.gmail_access_token` a été exécuté avec succès sur capture.
Une capture suivante montrait une mauvaise sélection : le hook Custom Access
Token utilisait `gmail_before_user_created`. Le propriétaire déclare avoir corrigé
la sélection en `gmail_access_token`, puis confirme avoir pu se déconnecter et se
reconnecter dans la page de test. La sélection corrigée n’a pas été revue sur
capture ; la reconnexion positive est une confirmation utilisateur, pas un test
de rejet de comptes non conformes ni un test du renouvellement des jetons.

Restent notamment à vérifier avant la connexion obligatoire : rejet d’un code
faux/expiré, refus Auth des inscriptions non-Gmail et des sessions non conformes,
renouvellement des jetons, limites, politiques RLS et schéma métier du nouveau
projet. Le service SMTP Gmail n’est pas une garantie de capacité de production. La connexion obligatoire reste dans la PR brouillon,
non déployée.

## Nouveau projet fourni par le propriétaire

La version brouillon utilise désormais `https://avrjcjdmvwgakfzlfqhq.supabase.co`
et la clé publique fournie par le propriétaire. L’authentification et les appels
API métier lisent la même configuration `RI_AUTH_CONFIG` pour éviter d’envoyer
les nouveaux jetons au précédent projet. Le propriétaire confirme un parcours OTP
réel réussi dans la page de test ; les tests automatisés restent locaux et simulés.
Le portail public reste sans connexion obligatoire.

Une capture de l’inventaire SQL des tables du schéma `public` affiche zéro ligne.
Le nouveau projet ne contient donc aucune table dans ce schéma au moment du test.
Cela n’inventorie pas les autres schémas ni les fonctions RPC. Le dépôt contient
le script des hooks Auth, mais pas de migration du schéma métier complet. Le
moteur appelle notamment `access_rules`, `app_settings`, `plans`, `announcements`,
`events`, `reports` et de nombreuses RPC (comptes, paiements, compositions,
signalements, corrections). Publier le brouillon tel quel viserait ces API sur
un projet non préparé. Les fichiers locaux des cours/quiz ne sont pas effacés.

Créer un projet neuf ne copie pas les anciennes tables, fonctions RPC, politiques
RLS, droits Premium, comptes ni objets Storage. Avant publication, inventorier et
installer le schéma métier nécessaire, vérifier les politiques et les données à
migrer avec le propriétaire. Le script `gmail-auth-hooks.sql` ne crée que les hooks
Auth, pas ce schéma. Ne pas remplacer les anciennes URL d’illustrations hébergées
par des URL du nouveau projet sans avoir transféré les fichiers correspondants.

## 1. Réglages Supabase (propriétaire du projet)

Dans le projet indiqué dans `auth-config.js` :

1. Authentication → Providers / Sign In : activer Email + mot de passe et
   **Confirm email**. Désactiver Anonymous Sign-ins. Le portail ne propose plus
   d’accès invité ni de bouton Google. Aucun mot de passe Gmail n’est demandé :
   chaque utilisateur choisit un mot de passe propre à l’application.
2. Configurer un SMTP transactionnel avec un expéditeur vérifié. Le service
   d’envoi intégré de Supabase est limité et ne doit pas être supposé utilisable
   pour tous les utilisateurs en production. Conserver les secrets SMTP dans
   Supabase uniquement, jamais dans GitHub, le JavaScript ou une conversation.
3. Authentication → Email Templates → **Confirm signup** : utiliser le modèle
   ci-dessous. **Reset password** doit également contenir `{{ .Token }}`, et non
   seulement un lien. L’interface utilise `/verify` avec `type: signup` ou `recovery`.
4. Configurer la durée de validité des OTP à **600 secondes**, la longueur à
   **6 chiffres** si le réglage est disponible, le délai entre envois à au moins
   **60 secondes** et les limites serveur d’envoi et de tentatives. L’interface
   accepte 6 à 10 chiffres pour compatibilité. Le minuteur visuel seul n’est pas
   une protection serveur. Activer les protections anti-abus disponibles et
   surveiller les quotas ; si CAPTCHA est activé, intégrer le widget et transmettre
   son token aux endpoints Auth avant de publier (non inclus dans cette version).
5. Authentication → URL Configuration : Site URL
   `https://fofana666.github.io/PredicteurUltraAndroid/`. Ne pas autoriser de
   redirection générique vers des domaines inconnus.
6. Exécuter `supabase/gmail-auth-hooks.sql` dans SQL Editor, puis activer les
   fonctions dans Authentication → Hooks :
   - **Before User Created** : `auth_hooks.gmail_before_user_created` ;
   - **Custom Access Token** : `auth_hooks.gmail_access_token`.
   Tester les hooks sur le projet de test avant la production. Ils bloquent les
   nouveaux comptes anonymes/non-Gmail et l’émission de nouveaux jetons pour
   les comptes historiques non conformes. Révoquer administrativement les
   sessions non conformes existantes : un jeton déjà délivré peut rester valide
   jusqu’à son expiration. Ne pas supprimer les anciens comptes sans examiner
   leurs droits Premium : les droits d’un ancien compte invité ne sont pas
   transférés automatiquement vers le nouveau compte Gmail.
7. Vérifier les politiques RLS de chaque table/RPC contenant des données privées.
   Elles doivent contrôler `auth.uid()` et les droits métier. Ne pas remplacer
   les politiques existantes par une politique permissive générale.

### Modèle « Confirm signup »

Objet : `Votre code Révision INFAS`

```html
<h2>Confirmez votre adresse Gmail</h2>
<p>Voici votre code pour Révision INFAS :</p>
<p style="font-size:32px;font-weight:bold;letter-spacing:6px">{{ .Token }}</p>
<p>Ce code est temporaire. Ne le communiquez à personne.</p>
<p>Si vous n’avez pas fait cette demande, ignorez ce message.</p>
<p>Fofana Mohamed · Révision INFAS</p>
```

Pour Reset password, adapter le titre en « Réinitialisez votre mot de passe »,
en conservant `{{ .Token }}`. Configurer SPF/DKIM/DMARC chez l’expéditeur SMTP ;
la livraison dans la boîte principale plutôt que les spams ne peut pas être garantie.

## 2. Essais indispensables avant publication

- Une nouvelle adresse Gmail reçoit un vrai code. Aucun accès avant saisie du code.
- Le bon code ouvre l’application ; un code faux, expiré ou déjà utilisé échoue.
- Yahoo, Outlook, `gmail.com.exemple.com` et une adresse vide sont refusés,
  y compris par un appel direct à l’API d’inscription Supabase.
- Sans Confirm email, l’interface refuse la session immédiate d’inscription.
- Mot de passe incorrect : erreur ; mot de passe oublié : code puis nouveau mot de passe.
- Un compte Gmail existant mais non confirmé peut demander un nouveau code.
- Un compte confirmé peut se reconnecter, renouveler sa session et se déconnecter.
- Une ancienne session invitée/non Gmail n’ouvre plus l’interface.
- Site public : `rememberSession: false`. Chaque nouveau chargement en ligne affiche Gmail +
  mot de passe, même si une ancienne session administrateur était enregistrée.
  Aucun jeton de connexion n’est sauvegardé dans localStorage/sessionStorage.
  La connexion explicite et le renouvellement en mémoire vérifient `/user`.
  En ligne, serveur injoignable ou réponse invalide : accès refusé, pas de faux succès.
- Travail hors ligne : après une première connexion réussie, une « passe » locale
  (`ri_offline_pass_v1`, sans jeton ni mot de passe) permet d’ouvrir l’application
  sans Internet. Hors ligne, les services cloud répondent un échec clair et la
  progression reste sur l’appareil ; le retour d’Internet exige une connexion
  explicite pour resynchroniser. La déconnexion efface la passe.
- Le retour depuis le cache arrière/avant du navigateur redemande la connexion.
- Une connexion dans un autre onglet ne connecte pas cet onglet automatiquement.
- Les pages `/plus/` et `/unifiee/` affichent aussi le verrou.
- Un événement de suppression de session dans un autre onglet verrouille l’interface.
  Chaque page ouverte conserve sa propre session en mémoire tant qu’elle est chargée.
- La progression est séparée par compte sur le téléphone. L’ancienne progression
  locale nécessite un import explicite ; aucun paiement ou Premium n’est importé.

## 3. Développement et publication

```sh
npm ci
npm test
python -m http.server 8000 --bind 0.0.0.0
```

Les clés présentes dans `auth-config.js` sont des clés **publiques** Supabase.
Ne jamais ajouter une clé `service_role`. Le gate est chargé sur les trois pages,
et le moteur attend une identité vérifiée avant de démarrer. Le verrou est remis
à la déconnexion ou à l’expiration. En ligne, le site public ne restaure plus les
anciennes sessions : une connexion explicite est nécessaire à chaque chargement, y
compris après actualisation ou passage vers la page de vérification. Les jetons
restent en mémoire seulement ; changer d’onglet sans recharger ne déconnecte pas.
Hors ligne, la passe locale ouvre l’application après une première connexion (la
décision d’abonnement datée par le serveur reste en cache côté accès). Le cache
PWA ne doit pas contourner la connexion en ligne.
La page historique `test-connexion/` garde son comportement de test indépendant.
Cette exigence nécessite Internet même pour rouvrir l’application installée. Le cache PWA ne doit pas contourner la connexion.

Après validation des essais réels, publier par PR vers `main`, puis vérifier le
déploiement GitHub Pages et l’installation PWA sur un vrai téléphone.

# Nouveau serveur Révision INFAS — reconstruction indépendante

## État au 30 novembre 2026 : lots 001–009 installés sur le nouveau Supabase

Le propriétaire autorise une nouvelle implémentation des services sans contacter
l'auteur d'origine. Ce travail ne restaure ni ses données privées, ni son code SQL,
ni son tableau de bord. Il ne récupère aucun paiement passé ou ancien droit Premium.
Les comptes déjà créés dans le **nouveau** projet et les hooks Gmail existants ne
sont pas effacés par ces scripts.

Les lots 001–009 et le socle de 4 790 corrections sont installés sur le projet
`avrjcjdmvwgakfzlfqhq`. Des contrôles SQL transactionnels sur le vrai serveur ont
validé comptes isolés, refus élève/admin, paiements manuels, code à usage unique,
signalement/réponse, corrections et composition notée au serveur. Les données de
ces contrôles ont été annulées par ROLLBACK. Les parcours HTTP/Storage/SMTP depuis
les téléphones restent à vérifier ; un test SQL ne prouve pas ces parcours.

La page `verification.html` expose les contrôles propriétaire. Le lot 006 réserve
le rôle à l’adresse désignée, uniquement après inscription et confirmation Auth ;
aucun compte, mot de passe ni OTP n’est créé à sa place. Le lot 007 fournit un
état léger des services, sans liste de comptes accessible aux élèves.
Les tarifs et coordonnées ont été confirmés : 90 jours à 5 000 F CFA et
365 jours à 10 000 F CFA. Configuration idempotente dans
`../configuration/20261130_tarifs-et-mobile-money.sql` ; deux comptes Wave
sont affichés au choix, sans double versement. Le contrôle opérateur reste manuel.
Les règles d’accès aux contenus restent inchangées ; aucun droit historique inventé.

## Essai et abonnement — étape 11

Le lot `009_essai-par-installation.sql` limite aussi l’essai au premier compte
utilisateur d’un identifiant d’installation (marqueur aléatoire navigateur, pas une
attestation matérielle). Les abonnements validés et admins sont exemptés.
Le lot `008_essai-sept-jours.sql` remplace l'accès gratuit permanent par un essai
individuel de sept jours depuis confirmation Gmail. Après expiration, l'interface
contenus est bloquée sans Premium validé par l'administrateur. La déclaration de
paiement ne suffit pas. L'administrateur est exempté. Voir
[`docs/ESSAI-ET-ABONNEMENT.md`](../../docs/ESSAI-ET-ABONNEMENT.md).

**Cela ne privatise pas les fichiers statiques publics ni les copies déjà téléchargées.**
Le déplacement des contenus vers un stockage privé est un chantier distinct.

## Livrables

| Lot | Couverture | État |
|---|---|---|
| `001_comptes-et-reglages.sql` | Profils privés, deux appareils maximum, statut, configuration publique, plans et annonces publiques, opérations admin gardées | Installé ; contrôles SQL réels réussis |
| `002_paiements-manuels-et-codes.sql` | Déclaration de paiement, vérification manuelle par admin, consultation de ses paiements, codes Premium hachés à usage unique | Installé ; contrôles SQL réels réussis |
| `003_suivi-signalements-corrections.sql` | Événements, présence, installations, choix déclarés, signalements texte, réponses admin, publication/annulation et delta des corrections | Installé ; moteur branché |
| `004_photos-privees.sql` | Bucket privé, lecture propriétaire/admin, dépôt sous UUID du compte, pas de substitution | Politiques SQL testées sur tables simulées ; vrai Storage à valider |
| `tools/generer-socle-reconstruction.cjs` | Import initial des 4 790 corrections publiques existantes, empreinte SHA-256, refus d'écrasement | Installé : 4 790 corrections |
| `005_compositions-et-resultats.sql` | Création/clôture admin, lecture authentifiée, tentatives, chrono serveur, remise idempotente et notes calculées au serveur, résultats privés paginés | Installé ; démarrage/remise testés en SQL réel |
| Contributeurs et évaluations | Invitations, réponses et circuit de validation | À construire |
| Vérifications propriétaire | Comptes paginés, offres, coordonnées, paiement manuel, codes, signalements, corrections, compositions et résultats | `verification.html` ; parcours téléphone à vérifier |
| Essais/offres avancées, codes partagés | Durées et règles à définir/tester sans abus | À construire |
| Paiement Wave automatique | Edge Functions, vérification du webhook et idempotence | À construire et configurer avec le fournisseur |
| Données historiques | Comptes, transactions, droits, fichiers de l'ancien serveur | Non disponibles, pas inventés |

Les fonctions absentes ne sont pas remplacées par des succès fictifs ou des listes
vides présentées comme une restauration. La publication des services livrés a été
explicitement demandée par le propriétaire. Les fonctions restantes ci-dessus ne
sont pas présentées comme achevées.

## Garanties visées par les lots actuels

- Identité déterminée par `auth.uid()` puis vérifiée dans `auth.users` : Gmail exact,
  adresse confirmée, compte non anonyme. Pas de confiance dans `user_metadata`.
- Les élèves ne peuvent pas modifier directement les profils, droits ou appareils.
  Les RPC de profil n'acceptent aucun paramètre de rôle ou de droit Premium.
- Les administrateurs sont dans `ri_private.admins`, non accessible aux clients.
  Le premier admin doit être désigné explicitement par le propriétaire en SQL.
- `enregistrer_appareil` sérialise l'opération via le verrou du profil. Un appareil
  est un identifiant d'usage, pas une preuve matérielle ni un second facteur.
- Réglages publics : seules les clés `public.access` et `public.paiement` sont
  lisibles publiquement. Ne jamais y mettre de secret SMTP, paiement ou API.
- Les plans inactifs et les annonces ciblées ne sont pas divulgués publiquement.
  La diffusion ciblée doit passer par une future RPC authentifiée ; elle n'est pas
  prise en charge par la simple lecture publique actuelle du moteur.
- Le paiement reste fermé dans les réglages initiaux. Aucun tarif, compte marchand
  ou numéro Mobile Money n'est inventé. Les tests emploient des données fictives.
- Une déclaration prend le prix et les jours depuis l'offre côté serveur, et ne
  débloque aucun accès. Elle attend une vérification réelle par un administrateur.
- La validation manuelle exige la référence vérifiée et le montant exact ; une
  référence opérateur validée ne peut être réutilisée. Un rejeu n'allonge pas le pass.
  **La base ne vérifie pas le versement chez l'opérateur** : l'administrateur doit
  réellement le contrôler avant de valider. Aucun Wave automatique livré ici.
- Un code est généré aléatoirement, stocké sous forme de SHA-256 et visible une
  seule fois pour l'admin qui le crée. Usage unique, expiration, maximum cinq
  tentatives de saisie par compte et heure. Ni code ni mot de passe dans l'audit.
- Les compteurs de quiz sont déclaratifs, jamais des preuves de paiement/réussite.
- Les privilèges `SECURITY DEFINER` ont un `search_path` vide et des contrôles
  explicites ; l'exécution anonyme des RPC sensibles est révoquée.

## Lots 3 et 4 : contrats et limites

- `events` et `reports` acceptent les colonnes envoyées par le moteur, y compris
  `user_id:null`, mais imposent l'UUID du compte confirmé côté serveur. Un UUID
  différent est refusé. Pas d'envoi anonyme sur ce nouveau serveur.
- Limites par compte : événements 100/minute et 1 000/heure, signalements 5/heure
  et 20/jour, présence 12/minute, installations 6/minute, lots de choix 5/minute et
  30/heure (200 choix maximum par lot). Fenêtres fixes, pas un anti-DDoS global.
  Prévoir aussi protections API et rétention/purge avant production.
- Présence/installation sont déclaratives, liées aux deux appareils autorisés.
  Les événements sont horodatés à réception et ne prouvent ni activité humaine,
  ni niveau scolaire. `noter_choix` conserve la première déclaration par question
  et compte ; la clé envoyée par le navigateur n'est jamais une vérité serveur.
- Seul un administrateur peut répondre via `ri_admin_repondre_signalement`.
  `mes_reponses_signalements` filtre sur le compte : connaître un appareil ne
  permet pas de récupérer ses réponses. Pas de suppression/modification directe
  des signalements par l'élève ; prévoir le parcours d'effacement administratif.
- `ri_admin_statistiques` fournit des compteurs administratifs, pas un classement
  certifié. Le nouveau tableau de bord propriétaire reste à construire.
- Les RPC corrections refusent de répondre avant import du socle public. Ne pas
  remplir le serveur avec une liste vide qui effacerait les corrections locales.
  Le générateur lit `corrections.json`, conserve les identifiants et contenus,
  valide les doublons, puis produit une transaction d'import unique :

  ```sh
  node tools/generer-socle-reconstruction.cjs .cache/socle-reconstruction.sql
  ```

  Installer ce SQL **après 003**, dans SQL Editor, avant toute ouverture du moteur.
  Ne pas ajouter ce fichier généré volumineux au dépôt. Le réimport est refusé si
  des corrections existent. `ri_admin_publier_correction` et
  `ri_admin_annuler_correction` journalisent les changements avec curseur monotone ;
  les annulations sont conservées comme tombstones pour les téléphones hors ligne.
- Les nouvelles photos utilisent une **clé d'objet**, jamais une URL publique :
  `<auth.uid()>/YYYY-MM/<uuid>.jpg` dans `signalements`, privé, JPEG, 2 Mio maximum.
  La référence doit exister dans le bucket et appartenir au compte. Lecture limitée
  au propriétaire et à l'admin, pas d'UPDATE/upsert ni de suppression élève.
  Une limite SQL de 50 objets/compte réduit les dépôts orphelins ; ce comptage n'est
  pas une garantie face aux dépôts simultanés. Prévoir nettoyage et quotas robustes.
- 004 refuse toute politique Storage tierce existante, au lieu de laisser une
  politique permissive annuler la protection. Faire une revue avant adaptation.
  MIME, limite d'octets, téléchargement signé, appels HTTP Storage/PostgREST et
  éventuel traitement d'images doivent être vérifiés sur le vrai Supabase : la
  fixture SQL n'exécute ni l'API Storage ni un contrôle des octets JPEG.
- Le moteur utilise désormais un transport authentifié commun, des files liées
  au compte et des clés photo sous UUID. Le branchement est testé localement,
  **pas activé sur Supabase ni publié sur le site public**. Voir
  [`docs/BRANCHEMENT-APPLICATION.md`](../../docs/BRANCHEMENT-APPLICATION.md).


## Lot 5 : compositions, tentatives et résultats

Le protocole `serveur-v1` ne reçoit **pas** un nombre de bonnes réponses à croire
sur parole. Le barème, créé explicitement par l'administrateur, reste privé :

1. `ri_admin_creer_composition(p_titre,p_mid,p_k,p_sujet_titre,p_questions,
   p_chrono_min,p_date_limite,p_mode='gratuit',p_max_essais=1)` crée un lien aléatoire
   de 12 caractères. `p_questions` est une liste ordonnée de `{qid,cle}`, par exemple
   `[{"qid":"question-1","cle":"AC"},{"qid":"question-2","cle":"V"}]`.
   Les réponses multiples sont comparées exactement, ordre indifférent ; 1 point
   par question, 0 pour une réponse manquante/fausse, note arrondie sur 20 à 0,1.
2. `compo_lire(p_code,p_appareil)` donne la fiche et les identifiants de questions,
   jamais les clés ni les copies des autres. La connaissance du code n'évite pas
   l'authentification Gmail. Les codes ne constituent pas une liste d'invités :
   tout compte confirmé non bloqué disposant du lien peut composer.
3. `compo_demarrer(p_code,p_appareil,p_nom)` retourne un UUID de tentative, l'heure
   serveur et l'échéance minimale entre chrono et date limite. Une tentative en
   cours est reprise, pas recréée ni prolongée par un autre appareil. Les départs
   sont limités par compte, de 1 à 100 selon la configuration admin, y compris
   ceux abandonnés/expirés. Le réglage est immuable après création, hors clôture.
4. `compo_remettre(p_tentative,p_reponses)` reçoit un objet `{qid:"choix"}`.
   Les champs inconnus, types incorrects et choix invalides sont refusés ; une
   copie déjà rendue renvoie le même résultat sans être modifiée. La remise est
   refusée après clôture/échéance **serveur**, même si elle attendait hors ligne.
   Aucun simple horodatage de téléphone ne peut prolonger le temps autorisé.
5. `ri_admin_resultats_composition(p_id,p_offset=0,p_limite=100)` renvoie
   `{copies,total,offset,limite}`, 200 copies/page maximum. Les copies personnelles
   restent lisibles par leur propriétaire, celles d'autrui seulement par l'admin.
   `ri_admin_fermer_composition(p_id)` clôture immédiatement la composition.

Les créations/clôtures sont auditées. La création et la remise sont transactionnelles ;
les tentatives et remises sont sérialisées par verrou SQL de la composition. Cela
est testé séquentiellement en PostgreSQL embarqué, **pas sous charge concurrente
sur Supabase**. Limites par compte/minute : lecture 30, démarrage 10, remise 15.

**Calcul serveur n'est pas certification d'examen** : les questions/corrections
sont encore publiques dans l'application, l'identité réelle n'est pas vérifiée et
une aide extérieure reste possible. Aucun score n'accorde un droit Premium. Les
questions locales doivent être comparées à la liste `qids` du serveur au démarrage
pour éviter de noter une autre version du sujet. La sélection/copie du barème dans
le futur tableau de bord reste à construire et à valider pédagogiquement.

**Branchement du moteur réalisé en brouillon** : il n'appelle plus les anciens
`compo_envoyer` / `compo_envoyer_copie` basés sur des compteurs client. Il utilise
la liste `qids`, le démarrage/reprise et la remise des choix réels, puis affiche la
note retournée par le serveur. Le bilan hors ligne ne promet pas une acceptation
après l'échéance. Ce flux est testé sur le vrai moteur dans jsdom, avec réponses
HTTP simulées, pas sur le serveur Supabase réel. Ne pas publier le portail complet
avant installation et validation de bout en bout.


## Archives d'avancement sur Drive

À la demande du propriétaire, chaque prochaine étape terminée doit être accompagnée
d'un lien Drive vers une archive datée du serveur et d'un bilan honnête. Il s'agit
**du chantier serveur et de son branchement**, pas d'un APK ni d'une sauvegarde des données Supabase.
L'archive reste privée dans le Drive connecté ; ne pas ouvrir le partage public.

`python3 tools/exporter-avancement.py` exige un dépôt propre, relance les tests
complets et produit dans `.cache/livraisons/` un ZIP avec une liste explicite de
fichiers : moteur/HTML et données JavaScript de démarrage, lots SQL, hooks,
documentation, tests serveur/Auth/branchement, dépendances, socle public et
son import généré, bilan et manifeste SHA-256. Pas de `.env`, `.git`, secret,
`node_modules`, ancien export privé ou gros catalogue de cours. Envoyer ensuite
ce ZIP avec le connecteur Drive et donner le lien retourné par le service.
L'exporteur ne dépose rien sur Drive et ne déploie aucun SQL lui-même.

Dans l'archive seule, `npm ci && npm test` exécute les tests **serveur/Auth/branchement** inclus ;
le bilan distingue ce sous-ensemble des tests complets exécutés dans le dépôt.

## Avant toute installation réelle

1. Examiner et sauvegarder le nouveau projet, notamment les comptes de test Auth.
2. Garder les deux hooks Gmail activés. Vérifier leurs choix et permissions.
3. Installer les lots dans l'ordre seulement sur le projet attendu et après revue.
   Les scripts sont transactionnels, sans suppression de compte ni réinitialisation
   des lignes existantes. Leur réexécution est testée sur leur propre schéma, pas
   sur un serveur tiers doté de tables homonymes de structure différente.
4. Désigner le premier administrateur par son UUID `auth.users.id` après avoir
   vérifié qu'il s'agit du compte Gmail confirmé du propriétaire. Ne pas attribuer
   le rôle par un formulaire utilisateur ou par `user_metadata`. Exemple à adapter
   **uniquement dans SQL Editor**, jamais avec un UUID inventé :

   ```sql
   insert into ri_private.admins(user_id)
   select id from auth.users
   where id = 'UUID_REEL_VERIFIE_PAR_LE_PROPRIETAIRE'::uuid
     and email_confirmed_at is not null
     and email ~* '^[a-z0-9][a-z0-9._+\-]*@gmail[.]com$'
     and not coalesce(is_anonymous,false)
   on conflict do nothing;
   ```

5. Configurer ses propres offres et coordonnées uniquement lorsque le parcours
   admin de validation est prêt. Les anciens prix et numéros ne sont pas repris.
6. Tester depuis de vrais comptes Supabase : séparation A/B, droits admin, refus
   d'écriture directe, expiration/renouvellement, compte bloqué et transactions.
7. Installer et vérifier les autres lots, l'interface et les headers client avant
   de connecter le moteur complet. Par exemple, les futurs signalements privés
   ne doivent pas continuer à être envoyés avec une simple clé publique.
8. Ajouter limites serveur, gestion de quotas, rétention, sauvegarde et procédure
   d'effacement. Les paiements référencent les profils pour éviter une destruction
   accidentelle de la piste financière ; définir une procédure d'anonymisation
   conforme au besoin avant la production.

## Tests

```sh
npm ci
node --test tests/serveur-reconstruction.test.cjs
npm test
```

Les tests exercent des requêtes SQL réelles avec `SET ROLE anon/authenticated`,
identités distinctes et un admin explicitement attribué dans la fixture. Aucun
appel au serveur d'origine, aucun secret ni envoi d'argent.

Même terminé, ce serveur ne rendra pas privés les cours encore distribués dans
les fichiers publics GitHub Pages. Leur confidentialité demanderait un stockage
privé et un contrôle d'autorisation serveur pour chaque téléchargement.

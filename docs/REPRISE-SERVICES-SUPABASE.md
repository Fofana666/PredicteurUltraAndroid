# Reprise complète des services Supabase

## Périmètre choisi

Le propriétaire a choisi de conserver tous les services en ligne, et non une
version limitée à Gmail et aux cours/quiz locaux. Aucun service ne doit être
silencieusement désactivé pour permettre la publication.

Après identification des sources manquantes, le propriétaire refuse de contacter
l'auteur d'origine et autorise la construction d'un nouveau serveur. Il ne s'agit
donc plus d'une migration des anciennes données, mais d'une reconstruction
indépendante des fonctions, dont le périmètre complet reste à réaliser.

Les lots initiaux sont dans [`supabase/reconstruction`](../supabase/reconstruction/README.md) :
comptes/réglages, paiements manuels/codes, puis collecte/présence/installations,
signalements/réponses/corrections et politiques de photos privées. L'import initial
préserve les 4 790 corrections publiques existantes. Ces lots sont testés localement
en SQL (Storage simulé), pas installés sur Supabase ni branchés au moteur complet.
Le lot 005 ajoute les compositions avec tentatives, chrono et notation au serveur ;
le flux authentifié démarrage/remise est désormais branché dans le brouillon et
testé localement (pas encore sur Supabase réel). Voir BRANCHEMENT-APPLICATION.md. Les
archives d'avancement doivent désormais être livrées sur le Drive du propriétaire. Les services non reconstruits restent explicitement
listés ; aucun succès fictif ne doit masquer leur absence. L'application publique
et ses réglages ne sont pas modifiés par ces scripts dans le dépôt.

## Sources vérifiées

- Dépôt et historique SQL local : seul le script des hooks Gmail est disponible.
- Archive Drive de 94 Mo : aucun chemin SQL, Supabase, backup ou tableau de bord.
- Archive Drive de 34 Mo : images, aucun fichier serveur identifié.
- Recherche Drive par noms `.sql`, `.zip`, `.backup`, `.dump`, `supabase`,
  `Supabase`, `tableau`, `dashboard` : uniquement les deux archives déjà analysées,
  aucune page suivante. Cette recherche par nom ne prouve pas l’absence de tout
  fichier serveur portant un autre nom.
- Liste des dépôts accessible via `gh repo list Fofana666` : un seul dépôt retourné,
  PredicteurUltraAndroid.
- Capture SQL du nouveau projet : zéro table dans le schéma `public`.

## Piste du dépôt d’origine fournie ensuite par le propriétaire

- Application : https://github.com/qidevelloper-cpu/daniel-noufe-revision-infas
  Arbre complet de `main` inspecté (1 340 entrées, non tronqué), sans scripts SQL
  ni dossier Supabase. La seconde branche `studio-personnalisation` a aussi été
  inspectée (1 192 entrées, non tronqué), sans chemin SQL/Supabase identifié.
- Tableau de bord retrouvé parmi les dépôts du même compte :
  https://github.com/qidevelloper-cpu/tableau-de-bord-infas
  Sept fichiers au total sur la branche par défaut. Le README décrit les élèves,
  paiements Mobile Money, Premium, annonces et signalements. Le code pointe vers
  l’ancien projet `fsdcxvszvyjquzdjanpo`, pas vers celui du propriétaire actuel.
  Aucun script SQL n’est présent dans cet arbre. Il cite `supabase-schema.sql`
  et au moins 25 migrations `supabase/.../*.sql` absentes. Les requêtes d’historique
  pour `supabase/` et `supabase-schema.sql` n’ont retourné aucun commit.
- Le README de https://github.com/qidevelloper-cpu/revision-infas-editeur
  cite comme source `qidevelloper-cpu/revision-infas-sources`, branche
  `lot-2b-editeur-central`, commit `360f30c`. La consultation API de ce dépôt source
  renvoie 404 : il n’est pas accessible à la connexion actuelle. Un 404 ne permet
  pas de distinguer un dépôt privé, supprimé ou renommé.
- Arbres par défaut de `revision-infas-test` et `revision-infas-editeur` inspectés
  sans fichier SQL/Supabase identifié par nom. Aucun droit d’accès n’a été élargi,
  aucun compte administrateur demandé, aucune donnée serveur téléchargée.

La piste est désormais précise : demander au propriétaire d’origine une copie
explicitement autorisée de `supabase-schema.sql`, du dossier `supabase/` et des
Edge Functions, ou une sauvegarde appropriée du serveur. Le tableau de bord seul
est un client : il ne contient pas les règles et fonctions du serveur. Vérifier
les droits de réutilisation avant d’importer du code d’un dépôt tiers ; la
consultation d’un dépôt public ne vaut pas licence de redistribution.

## État

Auth testé par le propriétaire : inscription, OTP, connexion, récupération.
Les fonctions SQL et les deux hooks ont été configurés par le propriétaire ;
une reconnexion après correction de la sélection du hook de jeton a réussi.
Cela ne démontre pas la restauration du serveur métier. Aucun schéma métier,
aucune ancienne donnée, aucun fichier Storage et aucune fonction de paiement
n’ont été importés dans le nouveau projet par cet agent.

## Dépendances visibles dans le moteur

### Tables directement référencées

| Table | Usage visible |
|---|---|
| `access_rules` | accès et quotas |
| `app_settings` | configuration publique et paiement |
| `plans` | offres et prix |
| `announcements` | annonces |
| `events` | statistiques envoyées par lots |
| `reports` | signalements |

### RPC repérées statiquement

Liste indicative : les appels construits dynamiquement et les autres clients
doivent être inspectés dans le serveur original. Les lignes sont celles du moteur
au moment de cet inventaire et ne constituent pas des signatures SQL.

| Fonction | Lignes moteur |
|---|---|
| `app_installee` | 3536, 3537 |
| `compo_envoyer` | 3465 |
| `compo_envoyer_copie` | 3465 |
| `compo_lire` | 3419, 3511 |
| `contrib_felicitation_vue` | 4331 |
| `contrib_moi` | 4313 |
| `contrib_public` | 4295 |
| `contrib_repondre` | 4322 |
| `corrections_actives` | 3910 |
| `corrections_depuis` | 3903 |
| `declarer_paiement` | 2807 |
| `enregistrer_appareil` | 2700 |
| `essai_demarrer` | 3980 |
| `essai_possible` | 3978 |
| `je_suis_la` | 2889 |
| `je_suis_la_nom` | 2889 |
| `je_suis_la_tout` | 2885, 2886 |
| `maj_mon_profil` | 2703 |
| `mes_paiements` | 2705, 2871 |
| `mes_reponses_signalements` | 3824 |
| `mes_suggestions` | 4417 |
| `mon_activite` | 2666 |
| `mon_statut` | 2704 |
| `noter_choix` | 3930 |
| `questions_mises_de_cote` | 4350 |
| `utiliser_code` | 2767 |

### Services hors tables

- Storage : bucket `signalements` et illustrations historiques des corrections.
- Edge Function : `wave-checkout` pour le paiement Wave.
- Configuration et secrets du fournisseur de paiement à réinstaller directement
  côté serveur ; ne pas les envoyer en conversation ni les placer dans Git.
- Le tableau de bord administrateur n’est pas fourni dans le dépôt analysé.

## Informations nécessaires pour une vraie migration

1. Confirmer si le propriétaire peut ouvrir l’ancien projet Supabase
   `fsdcxvszvyjquzdjanpo`, ou contacter son administrateur autorisé.
2. Obtenir le schéma SQL (tables, vues, RPC, triggers, grants et RLS) ou une
   sauvegarde et le code du tableau de bord / des Edge Functions.
3. Examiner les données à transférer et leur autorisation : anciens comptes,
   droits Premium, paiements, signalements et statistiques. Ne pas exposer les
   exports personnels dans le dépôt public. Les nouveaux identifiants Auth ne
   doivent pas être rapprochés arbitrairement des anciens droits.
4. Transférer le Storage et vérifier les liens avant de remplacer leurs URL.
5. Tester sur le nouveau projet : comptes isolés, permissions anon/authenticated,
   refus non-Gmail via Auth, rejet OTP invalide/expiré, renouvellement de session,
   droits Premium, absence d’auto-attribution, paiement et validation serveur,
   signalements, corrections, compositions, statistiques et tableau de bord.
6. Publier seulement après validation ; conserver la possibilité de revenir à
   la version publique précédente sans effacer la progression locale.

## Limite à ne pas contourner

Le JavaScript client permet de recenser les appels, mais ne contient ni les
définitions SQL, ni les politiques de sécurité, ni les anciennes données.
Créer des tables approximatives ou des RPC renvoyant un succès fictif ne serait
pas une migration complète et risquerait de perdre des droits ou des paiements.
La clé publique ne donne pas un accès administrateur à ces éléments.

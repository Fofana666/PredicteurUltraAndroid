# Essai individuel de sept jours et abonnement

## Règle livrée — étape 11

- Un compte Gmail confirmé peut recevoir un essai unique de **7 × 24 heures**, comptées à partir de la confirmation de son adresse par Supabase.
- Le lot 009 réserve aussi l’essai à une seule identité sur la même installation. Le premier compte qui utilise l’essai y est associé ; un autre Gmail ne redonne pas de semaine gratuite, même après expiration du premier essai. Un abonnement validé ou un administrateur reste admis.
- La date est conservée dans `ri_private.essais`, inaccessible aux élèves. Une reconnexion, une réinstallation, des métadonnées modifiées ou une nouvelle confirmation du même compte ne redonnent pas sept jours.
- Les comptes déjà confirmés utilisent leur première confirmation connue, pas une nouvelle semaine à chaque visite. Aucun historique antérieur à ce nouveau serveur n'est restauré.
- Pendant l'essai, l'application normale est déverrouillée. La date limite est affichée. Aucun faux paiement ni droit Premium n'est enregistré pour simuler l'essai.
- Après expiration, l'écran d'abonnement remplace les contenus. Les tarifs, numéros de réception, déclaration de paiement, activation d'un code remis par l'administrateur et déconnexion restent disponibles.
- Une déclaration de paiement ne donne **aucun** accès. Seule une validation administrateur avec montant et référence opérateur vérifiés attribue le Premium. Les codes existants, créés par l'administrateur, restent utilisables conformément au fonctionnement déjà livré.
- Les abonnements conservent leurs durées : 90 jours à 5 000 F CFA et 365 jours à 10 000 F CFA. À leur expiration, si l'essai est aussi terminé, le contenu est à nouveau bloqué.
- L'administrateur confirmé est exempté de l'abonnement. Un compte administrativement bloqué reste refusé.

## Contrôles

`008_essai-sept-jours.sql` ajoute les dates privées et enrichit `mon_statut` avec le protocole `essai-7j-v1`, la décision d'accès, la date serveur et les échéances. Les RPC de corrections et lecture/démarrage/remise de compositions contrôlent aussi les droits côté serveur. Les paiements restent accessibles aux comptes confirmés même après expiration.

`access-gate.js` est chargé sur les trois points d'entrée contenus (racine, plus, unifiee). Le HTML masque initialement les contenus. Le moteur attend la décision serveur avant de démarrer. Aucun succès local ni cache de statut ne remplace cette décision en ligne : une erreur de protocole ou une décision serveur refuse l'accès. Seule l'ouverture **hors ligne** (réseau absent) réutilise la dernière décision datée du serveur, conservée dans `ri_access_cache_v1` avec sa date de fin exacte : un essai ou un abonnement expiré reste bloqué hors ligne, et sans décision en cache le verrou demeure. L'administrateur garde au plus 30 jours sans reconnexion. La durée restante est mesurée avec l'horloge monotone du navigateur depuis l'heure du serveur, pas avec sa date réglable. Le contrôle est renouvelé environ chaque minute et au retour dans la page ; la date limite connue verrouille immédiatement l'écran.

La page `verification.html` reste accessible après authentification pour gérer son compte et, pour le propriétaire uniquement, administrer le service. Elle n'expose pas les cours ni les droits d'un autre utilisateur.

## Limites importantes — ne pas présenter ceci comme une protection des fichiers

**Les fichiers statiques du dépôt et de GitHub Pages restent publics.** Cette livraison bloque l'utilisation normale de l'interface et les RPC concernées, mais ne retire ni les cours déjà téléchargés, ni les copies, ni les liens directs aux scripts/PDF/images publics. Une personne technique peut lire les ressources publiques ou modifier son propre navigateur.

Pour protéger les téléchargements futurs, il faut migrer les contenus vers un stockage privé, vérifier l'essai/abonnement avant chaque délivrance et retirer les anciennes copies publiques ; l'historique d'un dépôt public ne devient pas secret. Même ce chantier ne peut pas révoquer des copies déjà obtenues pendant un essai ou un abonnement.

L'essai est limité **par compte et identifiant d’installation**, pas par personne physique. `cloud-client.js` conserve un identifiant aléatoire dans `ri_device_id`, commun aux comptes, et l’envoie dans l’en-tête CORS standard `x-client-info`. Le serveur ne garde qu’une empreinte SHA-256 dans `ri_private.installation_essais`, non exposée au client. La clé primaire arbitre deux premières demandes concurrentes ; les anciens identifiants `ri_devices` sont repris au déploiement. L’expiration et la suppression du compte ne libèrent pas ce marqueur (référence du compte mise à null). Aucun autre Gmail n’est révélé lors d’un refus.

**Limite assumée :** l’identifiant est déclaratif, pas une attestation matérielle. L’effacement des données, un autre navigateur ou la substitution volontaire de l’identifiant permet une nouvelle installation. Plusieurs comptes sur des installations différentes ne sont pas identifiés comme la même personne. Pas d’IMEI, d’empreinte matérielle ni de promesse anti-contournement absolu. Un stockage local indisponible interdit seulement l’essai ; l’abonnement payé reste admis. La concurrence en production, les parcours opérateur et la validation sur téléphone restent à surveiller.

## Déploiement et réexécution

Installer 008 puis 009 sur le serveur après les lots précédents ; publier les nouveaux scripts/HTML avec leur version de cache. Ne pas réexécuter 001 ou 003–005 après 008 sans réappliquer/revoir 008 puis 009 : ils définissent les anciennes versions des mêmes RPC. Ne pas réexécuter 008 seul après 009 : cela remplacerait le contrôle d’installation de `mon_statut`.

Les tests comprennent l'expiration en page ouverte, le refus réseau, les réponses tardives entre comptes, la déclaration sans déblocage, la validation administrateur et la nouvelle expiration. Les essais SQL réels éventuels doivent être transactionnels et annulés, sans conserver de faux paiement ou Premium.

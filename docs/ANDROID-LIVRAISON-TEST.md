# Livraison Android de test — 30 novembre 2026

**Google Play Integrity NON CONFIGURÉ. Cet APK n’est pas attesté.** Le propriétaire a choisi un APK de test sans compte Google Play Console.

- Fichier : `Revision-INFAS-test-0.12.0.apk`, 122 538 octets.
- SHA-256 : `80758441b399594333887673c2d7230390a948731cbe3ff2df3b441fed0119ef`.
- Sources compilées : `6b1c81bbbd8ff4cd0acab915a074fba120e7a5c6`.
- Compilation : https://github.com/Fofana666/PredicteurUltraAndroid/actions/runs/46532189586 — réussie.
- Tests Java, Android lint, assemblage debug et vérification apksigner réussis. Signature APK v1/v2, certificat **Android Debug**, pas une signature de production.
- SHA-256 du certificat : `25b88d55f0586aba0c7e6d550eb983811dbc4bb1eca3928205ba19666e53ac7a`.
- Récupération via 41 fragments publics GitHub Checks, contrôlés par nombre, commit, longueur, SHA-256 et intégrité ZIP. Aucun keystore privé exporté.
- APK envoyé dans le Drive connecté en privé ; liens remis directement au propriétaire, non publiés ici.

## Installation et limites

Android 6 minimum, Internet et Android System WebView à jour. Télécharger l’APK puis autoriser temporairement l’installation depuis cette source si Android le demande ; désactiver cette autorisation après installation. Ne pas désactiver Play Protect. Lire `android/LIRE-AVANT-INSTALLATION.txt` avant d’installer.

L’application affiche le site officiel distant dans une WebView, avec logo infirmière et bandeau de test. Aucun contenu de cours hors ligne n’est embarqué. La connexion Gmail/mot de passe et le code numérique d’inscription restent ceux du site.

Une clé Android Keystore fournit un identifiant d’installation ; ce n’est **ni un IMEI, ni une attestation, ni une preuve de possession vérifiée par le serveur**. Le serveur reçoit encore un identifiant déclaratif. Effacer les données, réinstaller ou réinitialiser peut changer l’identité et permettre de contourner la limitation d’essai. Cette version ne garantit donc pas « un essai par téléphone physique ».

La signature debug est propre à cette compilation : une prochaine version peut nécessiter une désinstallation, avec perte de cette identité. Ne pas diffuser comme version de production.

**Non testé sur téléphone réel** : installation, Gmail/OTP, paiement, photo et navigation complète restent à valider par le propriétaire. Aucun résultat matériel n’est inventé. Le site en production et les migrations 001–009 ne sont pas modifiés par cette livraison.

## Attestation ultérieure

Il faudra configurer Play Console et le projet Cloud, choisir la signature et la distribution définitives, intégrer Play Integrity côté Android, puis vérifier les jetons, la fraîcheur et la liaison de requête côté serveur avant de faire dépendre les essais de ces preuves. Rien de cela n’est annoncé comme actif dans ce test.

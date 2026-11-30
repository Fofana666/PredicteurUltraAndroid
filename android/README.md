# Révision INFAS — Android de test

Le propriétaire a confirmé **ne pas disposer de Google Play Console** et a choisi
un APK de test dont l'attestation reste explicitement désactivée.

## Portée exacte

Cette première application native est un conteneur Android WebView du site officiel,
avec logo infirmière, sélection de photo par le sélecteur système et diagnostic
natif de sécurité. Il ne s'agit ni d'un bundle hors ligne des cours ni d'une
application reconnue par Google Play.

- Package de test : `com.fofana.revisioninfas.test`.
- Version : `0.12.0-test` (code 12) ; Android 6.0/API 23 minimum, compilation/target 35.
- Permissions : Internet seulement. Aucune lecture IMEI, numéro de série ou publicité.
- Une clé EC est créée dans Android Keystore. L'empreinte SHA-256 de la clé publique
  donne le `ri_device_id` injecté uniquement dans le projet HTTPS autorisé.
- Aucun `addJavascriptInterface`, aucune clé privée, signature ou opération privilégiée
  n'est exposé au JavaScript distant. Cet APK ne fournit pas de preuve de possession
  vérifiée côté serveur : l'identifiant reste déclaratif dans les requêtes HTTP.
- Sauvegarde Android désactivée, accès WebView fichier/contenu désactivé, pas de HTTP
  ni de contenu mixte, pas de débogage du contenu WebView, pas de contournement SSL.
- Le serveur actuel gère toujours Gmail, essais par compte/installation et paiements.
  Le passage navigateur → APK constitue une autre installation ; le serveur ne prouve
  pas que ces deux clients correspondent au même appareil physique.

**Play Integrity n'est ni intégré au client ni vérifié au serveur dans cette étape.**
L'écran Sécurité affiche « NON CONFIGURÉ », et non un faux verdict. La présence d'une
clé Keystore, même annoncée matérielle par Android, ne remplace pas une attestation.
Désinstaller l'APK, effacer ses données ou réinitialiser le téléphone peut réinitialiser
l'identité. Un client modifié peut envoyer une autre valeur. Les fichiers publics
et copies téléchargées restent publics/non révocables.

## Construction reproductible

Java 17, Android SDK 35 / build-tools 35.0.0, Gradle 8.11.1 :

```sh
cd android
gradle --no-daemon testDebugUnitTest lintDebug assembleDebug
```

Le workflow `.github/workflows/android-test.yml` construit depuis la branche de travail,
exécute les tests Java et l'analyse Android, vérifie la signature avec `apksigner`,
puis publie l'artifact `Revision-INFAS-APK-test` (APK + empreinte + signature + notice).
Le workspace local ne contient pas le SDK/JDK : ne pas prétendre à une compilation
locale. Une compilation réussie ne prouve pas les parcours sur un vrai téléphone.

L'APK debug est signé avec une clé **de développement** créée par l'environnement
de compilation ; sa stabilité entre constructions n'est pas garantie. Ne pas publier
ce package comme produit de production. Les clés de production ne doivent être ni
commises, ni collectées dans la conversation. Pas d'obfuscation/minification annoncée.

## Vérifications sur téléphone

1. Installer l'APK de test sans désactiver Play Protect ; vérifier le nouveau logo.
2. Ouvrir « Sécurité » : Play Integrity doit être affiché non configuré.
3. Tester Gmail/mot de passe et code numérique, navigation des cours et retour Android.
4. Tester une photo de signalement, l'ouverture d'un PDF et le contact WhatsApp.
5. Déconnecter puis changer de Gmail dans l'APK : même clé d'installation, donc pas
   de second essai gratuit selon les règles du serveur. Tester sans faux paiement réel.
6. Vérifier les limitations après désinstallation/effacement, sans promettre une
   reconnaissance permanente du téléphone ni une protection anti-copie.

## Chantier nécessaire pour Play Integrity

Compte développeur Google Play Console, package/signature de production stables,
projet Google Cloud lié, activation du service et piste de distribution Play adaptée.
Ensuite seulement : intégrer le client Play Integrity, délivrer les challenges serveur,
lier les jetons à la requête et à la session, décoder/vérifier côté serveur les verdicts,
certificats, package, fraîcheur, contexte et anti-rejeu, puis tester sur appareil réel.
Ne jamais accepter un simple booléen `attested` du client ni un échec Google comme
preuve positive. Aucun APK sideloadé ne doit être présenté automatiquement comme
`PLAY_RECOGNIZED`.

Lire `LIRE-AVANT-INSTALLATION.txt` avant distribution.

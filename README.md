# Révision INFAS

Application de révision de Fofana Mohamed, publiée sur GitHub Pages :
https://fofana666.github.io/PredicteurUltraAndroid/

## Nouveau logo

Les icônes Android, iPhone, favicons et notifications utilisent l’illustration
`img/splash-infirmiere.png`. Les nouveaux fichiers `icons/infirmiere-*-v2.png`
évitent de reprendre les anciens noms depuis le cache. Les anciennes adresses
d’icônes contiennent également le nouveau visuel pour les clients historiques.

Régénération (avec Pillow installé) :

```sh
python outil/generer_icones.py
```

## Connexion Gmail et essai individuel — serveur installé

Cette version du code ajoute une inscription avec mot de passe, vérification par
code numérique e-mail, connexion et récupération du mot de passe. Le serveur
Supabase est installé. Un essai de sept jours depuis confirmation Gmail précède
un abonnement validé par l’administrateur ; une déclaration de paiement seule
ne débloque pas l’accès. Après une première connexion réussie, l’application
s’ouvre et fonctionne aussi hors ligne : la dernière décision du serveur (fin
d’essai ou d’abonnement) est conservée sur l’appareil pour borner cet usage ;
aucun mot de passe ni jeton n’est enregistré et la déconnexion efface
l’autorisation. Lire [les règles et limites](docs/ESSAI-ET-ABONNEMENT.md).

Consulter [le guide de configuration](docs/CONNEXION-GMAIL.md), puis installer les
[hooks de restriction Gmail](supabase/gmail-auth-hooks.sql) dans le projet Supabase.
Les secrets SMTP et les clés d’administration ne doivent jamais être ajoutés ici.

GitHub Pages héberge des fichiers publics. Une connexion dans l’interface ne
rend pas privés les cours et fichiers déjà disponibles dans ce dépôt. Une vraie
protection du contenu nécessite un stockage privé et des contrôles serveur.

## Tests

```sh
npm ci
npm test
```

Les tests Auth utilisent un service simulé. Ils ne prouvent pas la réception
d’un code dans une vraie boîte Gmail ; cette validation doit être faite avant
la mise en production de la connexion obligatoire.

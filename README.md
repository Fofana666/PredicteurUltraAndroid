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

## Connexion Gmail — configuration serveur obligatoire avant publication

Cette version du code ajoute une inscription avec mot de passe, vérification par
code e-mail, connexion et récupération du mot de passe. **Ce code est proposé
séparément de la publication du logo ; il ne doit pas être déployé tant que le
serveur n’est pas configuré et testé avec de vrais e-mails.**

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

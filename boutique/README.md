# Atelier SIGNAL — site de communication visuelle, API et pont Shopify

Un site complet pour une entreprise de communication visuelle à Abidjan :
bâches, enseignes lumineuses, panneaux, stands, print et textiles.

Trois briques, une seule source de prix (`moteur.js`) :

| Brique | Fichier | Rôle |
| --- | --- | --- |
| Site public + configurateur de devis | `index.html`, `assets/app.js` | Convertit un visiteur en demande qualifiée avec un prix calculé en direct |
| API HTTP réelle | `serveur/serveur.js` | Devis, demandes, commandes, suivi, back-office, webhook Shopify |
| Pont Shopify | `serveur/outils/shopify.js`, `boutique.html`, `commander.html` | Catalogue CSV au format officiel, brouillons de commande, webhook des ventes |

---

## 1. Démarrer en local

```sh
node boutique/serveur/serveur.js
```

| Page | Adresse |
| --- | --- |
| Site public | http://localhost:4173/ |
| Vitrine connectée | http://localhost:4173/boutique.html |
| Tunnel de commande | http://localhost:4173/commander.html |
| Back-office | http://localhost:4173/admin.html |
| Guide Shopify | http://localhost:4173/shopify.html |
| API (santé) | http://localhost:4173/api/health |

Le jeton du back-office est affiché au démarrage (ou défini par `ADMIN_TOKEN`).
Il n’existe aucun mot de passe par défaut : le serveur en génère un et l’écrit
dans `serveur/data/admin-token.txt` (ignoré par Git).

Réglages : `serveur/.env.example` liste toutes les variables (port, téléphone,
WhatsApp, domaine, boutique Shopify, secret du webhook).

---

## 2. API réellement disponible

Toutes les réponses sont en JSON, avec CORS ouvert (le configurateur peut être
intégré sur n’importe quel site). Aucune clé n’est nécessaire pour les routes
publiques ; les prix sont toujours **recalculés côté serveur**.

### Routes publiques

| Méthode | Route | Description |
| --- | --- | --- |
| GET | `/api/health` | État du service, TVA, minimum de commande |
| GET | `/api/catalogue` | 18 produits, 4 zones, 11 options, paliers de remise |
| POST | `/api/devis` | Calcule et enregistre un devis, renvoie un numéro et une clé de suivi |
| POST | `/api/demandes` | Enregistre une demande (devis, rappel, échantillon) |
| GET | `/api/demandes/:ref?k=…` | Suivi d’une demande avec sa clé |
| GET | `/api/boutique` | Catalogue vendable + état de la connexion Shopify |
| POST | `/api/commandes` | Commande boutique : prix recalculés, minimum vérifié |
| GET | `/api/commandes/:numero?k=…` | Suivi d’une commande |
| POST | `/api/webhooks/shopify` | Réception des commandes Shopify (signature HMAC obligatoire) |

### Exemple de devis

```sh
curl -s -X POST http://localhost:4173/api/devis \
  -H 'Content-Type: application/json' \
  -d '{
    "lignes": [
      { "produit": "banniere-pvc", "largeur": 4, "hauteur": 1.5, "quantite": 1, "options": ["oeillets"] }
    ],
    "design": true,
    "express": false,
    "livraison": "abidjan"
  }'
```

Réponse (extrait) : `devis.numero` = `DEV-2026-0001`, `calcul.totaux.totalHT`,
`calcul.totaux.tva`, `calcul.totaux.totalTTC`, `calcul.totaux.acompteTTC`, un
`texte` prêt à coller dans WhatsApp, et une `suiviKey` pour le lien de suivi.

### Règles de calcul (dans `moteur.js`)

- prix au m² pour les surfaces, au lot pour le print, à l’unité pour les objets ;
- remises de volume automatiques par palier (jusqu’à −28 %) ;
- minimum de devis 25 000 F HT, minimum boutique 10 000 F HT hors livraison ;
- création graphique 20 000 F, offerte dès 150 000 F HT de fabrication ;
- production express +30 % et délai ramené à 2 jours ouvrés ;
- TVA ivoirienne 18 %, acompte de 50 % à la commande ;
- 4 zones de livraison, de la remise à l’atelier (gratuite) à l’intérieur du pays.

> Tous ces chiffres sont des **paramètres commerciaux à valider** avec les coûts
> réels de l’atelier. Ils sont regroupés en haut de `moteur.js`.

---

## 3. Brancher Shopify

### a. Créer la boutique et importer le catalogue

1. Créer la boutique (essai gratuit), devise **XOF**, langue **Français**, thème **Dawn**.
2. Générer le fichier d’import :

   ```sh
   URL_PUBLIQUE=https://votre-domaine.ci node boutique/serveur/outils/shopify.js
   ```

3. Admin Shopify → **Produits → Importer** → `boutique/serveur/exports/products.csv`
   (18 produits, 51 variantes, prix TTC, SKU, descriptions, images).

Le fichier respecte les colonnes officielles (`Title`, `URL handle`, `Option1
name/value`, `Price`, `SKU`, `Status`…), sans compter les guillemets : les
descriptions multilignes sont échappées correctement, ce que les tests vérifient.

### b. Connecter l’API (sans coder)

```sh
export SHOPIFY_SHOP=votre-boutique.myshopify.com
export SHOPIFY_TOKEN=shpat_…          # read_products, write_products, read_orders, write_draft_orders
node boutique/serveur/outils/shopify.js --verifier   # produits manquants ?
node boutique/serveur/outils/shopify.js --creer      # les crée par l’API GraphQL
```

Dès que ces deux variables existent, le tunnel de commande peut créer un
**brouillon de commande Shopify** et rediriger le client vers la facture
sécurisée (`draftOrderCreate`). Aucune donnée bancaire ne passe par ce serveur.

### c. Recevoir les commandes

Admin Shopify → **Paramètres → Notifications → Webhooks** :

- événement `orders/create` ;
- URL `https://votre-domaine.ci/api/webhooks/shopify` ;
- format JSON, secret = `SHOPIFY_WEBHOOK_SECRET`.

Le serveur rejette tout appel dont la signature HMAC SHA-256 ne correspond pas
(401), puis enregistre la commande dans **Ventes & commandes**.

### d. Alternative sans API

Si vous préférez ne pas créer d’app privée : importez le CSV, utilisez la caisse
Shopify, et gardez ce site pour le devis et la relation client. Le back-office
fonctionne quand même pour les demandes et les devis.

---

## 4. Back-office

`/admin.html` — jeton obligatoire, stocké uniquement dans la session du
navigateur.

- **Pilotage** : CA HT, marge réelle, acomptes encaissés, devis en attente,
  demandes nouvelles, journal d’activité.
- **Demandes** : statut (nouveau → contacté → devis envoyé → gagné / perdu).
- **Devis** : montants totaux et détail des lignes.
- **Ventes & commandes** : commandes de la vitrine et de Shopify, création d’une
  commande de production avec coût, commission fournisseur, transport et marge.
- **Fournisseurs** : imprimeurs, ateliers enseigne, sérigraphes.
- **Intégration** : état de la connexion Shopify et commandes de maintenance.

Les routes d’administration exigent l’en-tête `X-Admin-Token`.

---

## 5. Mise en production — ce qu’il faut faire avant d’encaisser

1. **HTTPS** devant le serveur (Caddy, Nginx, ou l’hébergeur) — indispensable
   pour Shopify et le webhook.
2. **Base de données** : le stockage JSON convient à un atelier, pas à dix
   utilisateurs simultanés. Migrer vers PostgreSQL/Supabase (le dépôt contient
   déjà une configuration Supabase pour l’application principale).
3. **Sauvegardes** de `serveur/data/` (ou de la base).
4. **Remplacer les tarifs** par vos coûts réels, et les coordonnées d’exemple
   (`serveur/config.js`) par les vôtres.
5. **Authentification admin forte** : OTP par e-mail ou compte Google Workspace.
6. **Paiement** : vérifier la disponibilité d’un prestataire compatible avec la
   Côte d’Ivoire avant d’annoncer le paiement en ligne.
7. **Politique de confidentialité** relue (voir `confidentialite.html`).
8. **Images** : les 8 visuels générés pour la démonstration
   (`assets/img/`) doivent être remplacés par de vraies photos de vos
   réalisations — c’est ce qui convainc le plus.

---

## 6. Ce site peut-il « apporter assez de clients » ?

Il ne fait pas venir les clients à lui seul : il **transforme** les visiteurs en
demandes chiffrées. Le trafic vient d’ailleurs, dans cet ordre de rentabilité :

1. **WhatsApp Business** + liste de diffusion de commerçants du quartier ;
2. **Fiche Google Business Profile** (photos des réalisations, avis, itinéraire) ;
3. **Prospection directe** : 10 commerces par jour, offre de lancement sur la bâche ;
4. **Partenariats** : agences immobilières, écoles, restaurants, événementiel ;
5. Publicité Meta ciblée quartier, seulement quand la marge est connue.

Le site sert de preuve pendant ces conversations : prix affichés, délais
annoncés, devis instantané, lien de suivi. C’est ce qui fait rappeler.

**Test à faire cette semaine** : envoyer la vitrine à 10 commerces avec −20 % sur
la première bâche. L’indicateur n’est pas le trafic, c’est le nombre de demandes
de devis reçues en 7 jours.

---

## 7. Tests

```sh
npm ci
npm test
```

- `tests/boutique.test.cjs` — moteur (paliers, minima, TVA, express, design
  offert), déclinaisons, format CSV, API (devis, commande recalculée, webhook
  rejeté sans signature, jeton admin).
- `tests/boutique-pages.test.cjs` — chargement réel des 7 pages dans jsdom,
  affichage du catalogue et ajout au panier.

---

## 8. Structure

```
boutique/
  index.html            site public + configurateur
  boutique.html         vitrine connectée (variantes, panier)
  commander.html        tunnel (livraison, acompte, redirection paiement)
  suivi.html            suivi de demande / commande
  admin.html            back-office
  shopify.html          guide de mise en ligne pas à pas
  confidentialite.html  politique de données
  moteur.js             prix : source unique (navigateur + serveur + tests)
  variantes.js          formats vendables / SKU / prix TTC arrondis
  assets/               styles, scripts, 8 visuels générés
  serveur/
    serveur.js          API + fichiers statiques (Node, sans dépendance)
    config.js           coordonnées, zones, état Shopify
    outils/shopify.js   générateur CSV + API GraphQL (--verifier, --creer)
    exports/            products.csv (regénéré, non versionné)
    data/               état local (non versionné)
```

---

## Limites honnêtes

- Ce dépôt ne peut pas créer à votre place votre compte Shopify, votre numéro
  marchand de paiement, ni vos clients.
- Les prix sont une grille de départ crédible pour Abidjan, pas une vérité
  comptable : ajustez-les avant de publier.
- Le back-office à jeton unique convient à une personne ; au-delà, passez à une
  authentification par fournisseur d’identité.
- Les témoignages de la page d’accueil sont des principes de méthode, présentés
  comme tels : remplacez-les par de vrais retours dès la première livraison.

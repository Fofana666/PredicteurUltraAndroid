# MIENRASSOU SERVICES — boutique agro en ligne (karité, miel, mil, soumbara)

Site vitrine + boutique + back-office, **sans dépendance** : un seul serveur Node.js
(bibliothèques standard uniquement), un moteur de prix partagé entre le navigateur,
le serveur et les tests, et un catalogue Shopify exportable en CSV.

- **Détail** : panier par conditionnement, prix TTC, expédition depuis Boundiali (nord de la Côte d’Ivoire).
- **Gros** : minimum 85 000 F HT, paliers de remise, options (analyse, palettisation, étiquetage).
- **Logistique** : livraison locale assurée par l’entreprise, expédition nationale par
  transporteurs partenaires. **Frais de transport à la charge du client**, calculés au
  poids réel — aucun franco de port.
- **Devis B2B instantané** : HT/TVA 18 %/TTC, acompte 50 %, texte WhatsApp prêt à envoyer.
- **API réelles** : catalogue, devis, demandes, commandes, suivi, back-office, webhook Shopify signé.
- **Shopify** : `serveur/exports/products.csv` (7 produits, 26 variantes, poids d’expédition)
  et passerelle GraphQL (`--verifier`, `--creer`) + webhook `orders/create`.

> ⚠️ Démonstration commerciale : les tarifs et les mentions légales sont des exemples.
> Le WhatsApp (+225 07 89 21 27 71) et l’entrepôt (Boundiali, Bagoué) sont réels.
> Vérifiez chaque élément de la section « À personnaliser » avant publication.

---

## 1. Démarrer en une commande

```bash
node boutique-agro/serveur/serveur.js
```

Le serveur affiche son adresse et le jeton administrateur. Ouvrez ensuite :

| Page | URL | Rôle |
|---|---|---|
| Site | `http://localhost:4180/` | présentation, calculateur de devis, contact |
| Boutique | `/boutique.html` | 7 produits, 26 variantes, panier, paiement, stock réel |
| Commande | `/commander.html` | coordonnées, livraison, paiement → commande enregistrée |
| Suivi | `/suivi.html?ref=…&k=…` | suivi d’une demande ou d’une commande (clé privée) |
| Back-office | `/admin.html` | pilotage, demandes, devis, ventes, stock, fournisseurs |

Variables utiles :

```bash
PORT=4180 HOST=0.0.0.0 \
ADMIN_TOKEN=mon-jeton-secret \
SEED_DEMO=1 \
node boutique-agro/serveur/serveur.js
```

`SEED_DEMO=1` remplit le back-office (3 demandes, 2 ventes, 1 devis) pour la démonstration.
Copiez `boutique-agro/serveur/.env.example` pour la liste complète.

## 2. Ce qui est livré

```
boutique-agro/
├── index.html            site principal (héros, produits, devis, gros, méthode, FAQ, contact)
├── boutique.html         vitrine Shopify-style : 7 produits, 26 conditionnements, panier
├── commander.html        tunnel : client, zone de livraison, paiement, consentement
├── suivi.html            suivi par référence + clé (aucune donnée devinable)
├── admin.html            back-office (jeton, KPI, demandes, ventes, stock, fournisseurs)
├── shopify.html          guide de branchement pas à pas
├── confidentialite.html  politique de données (modèle)
├── config.js             réglages publics (WhatsApp, téléphone, e-mail)
├── moteur.js             moteur de prix : mesure kg/L, paliers, TVA, minima, options
├── variantes.js          déclinaisons Shopify (SKU, libellés, poids d’expédition)
├── assets/               styles, scripts, images
└── serveur/
    ├── serveur.js        API + fichiers statiques (zéro dépendance)
    ├── config.js         marque, Shopify, URL publique
    ├── outils/shopify.js export CSV et passerelle GraphQL
    ├── exports/products.csv
    └── .env.example
```

### Règles commerciales (dans `moteur.js`)

| Règle | Valeur |
|---|---|
| TVA | 18 % ajoutée aux prix HT |
| Minimum au détail | 5 000 F HT de marchandises |
| Minimum en gros | 85 000 F HT de marchandises |
| Transport local (Boundiali) | **au poids** : 500 F + 100 F/kg · plancher 1 000 F |
| Transport Nord (UTB, STC, Nour) | **au poids** : 1 500 F + 100 F/kg · plancher 2 500 F |
| Transport Abidjan et sud | **selon la valeur marchande** : 3 000 / 5 000 / 8 000 / 11 000 / 15 000 F, puis **15 % du surplus** au-delà de 300 000 F (plafond 60 000 F) |
| Transport autres régions | **selon la valeur marchande** : 4 000 / 6 500 / 10 000 / 14 000 / 18 000 F, puis **15 % du surplus** au-delà de 300 000 F (plafond 70 000 F) |
| Tranches Abidjan (HT marchandise) | ≤ 50 000 → 3 000 · ≤ 100 000 → 5 000 · ≤ 200 000 → 8 000 · ≤ 300 000 → 11 000 · > 300 000 → 11 000 + 15 % du surplus, max 60 000 |
| Franco de port | **aucun** — seul le retrait à l’entrepôt est gratuit |
| Poids maximum par colis | 30 kg Boundiali/Nord · 25 kg Abidjan/autres (au-delà : colis multiples) |
| Stock initial | **1 000 kg / litres par produit** (karité, miel, mil, soumbara, huile rouge, savon noir) — matière première à conditionner |
| Seuil d’alerte | **150 kg** par produit → réassort en **2 jours** |
| Tenue du stock | Stock tenu en unités de base (kg/L), converti par conditionnement ; coffrets décomptés sur leurs composants. Chaque vente déduit le stock ; au-delà du disponible, la commande est **refusée (422)** |
| Paliers de remise | 0 → 15 % selon le volume, par conditionnement |
| Options | analyse 25 000, carton 1 200/unité, étiquetage 35 000, échantillons 8 000, palette 15 000, traçabilité 10 000 |
| Acompte | 50 % à la confirmation, solde à la livraison |

Les prix sont **facturés à la mesure** : un pot de 500 g = 0,5 kg au prix du pot de 500 g,
un bidon de 25 L se vend au litre. C’est ce qui évite l’erreur classique du « prix au pot
multiplié par le nombre de pots ».

### Le catalogue en un coup d’œil

Prix **HT au kilo ou au litre** (la TVA de 18 % s’ajoute), affichés par conditionnement. Stock maître : 1 000 kg ou 1 000 L par famille, en matière première à conditionner.

| Famille | Conditionnements (prix HT / kg ou L) | Stock de départ |
|---|---|---|
| Beurre de karité | 500 g (4 000) · 1 kg (3 800) · 2 kg (3 600) · raffiné 1 kg (4 500) · **bidon 25 kg (3 100)** | 1 000 kg |
| Miel de savane | pot 250 g (7 000) · pot 500 g (6 800) · 1 L (6 500) · **bidon 5 L (5 200)** · **bidon 25 L (4 800)** | 1 000 L |
| Mil & farine | sachet 1 kg (550) · sachet 5 kg (520) · farine 1 kg (650) · **sac 50 kg (450)** | 1 000 kg |
| Soumbara | sachet 100 g (5 500) · sachet 250 g (5 200) · 1 kg (4 800) · **carton 20 kg (4 200)** | 1 000 kg |
| **Huile rouge** | bouteille 1 L (2 600) · bidon 5 L (2 400) · **bidon 25 L (2 000)** | 1 000 L |
| **Savon noir** | pain 500 g (3 800) · pain 1 kg (3 500) · **carton 20 kg (3 000)** | 1 000 kg |
| Coffrets | Découverte **12 000 F** · Entreprise **25 000 F** (décomptés sur les composants) | — |

Trois repères de marché qui ont fixé ces prix : l’huile rouge se vend 1 000 à 1 900 F le litre selon la ville (Abidjan au plus haut), le savon noir importé 3 000 à 3 600 F le kilo, et le bidon de 25 L d’huile alimentaire part à 18 000 F chez les grossistes ivoiriens.

## 3. API

Toutes les réponses sont en JSON. Les prix envoyés par le navigateur ne sont **jamais**
utilisés : chaque commande est recalculée côté serveur.

| Méthode | Route | Description |
|---|---|---|
| GET | `/api/health` | état, marque, TVA, minimums |
| GET | `/api/catalogue` | 26 conditionnements + zones + options + stock |
| POST | `/api/devis` | calcule un devis, renvoie numéro, totaux, texte WhatsApp |
| GET | `/api/devis/:id?k=…` | relit un devis avec sa clé |
| POST | `/api/demandes` | enregistre une demande B2B (devis, rappel, échantillon) |
| GET | `/api/demandes/:ref?k=…` | suivi d’une demande |
| GET | `/api/boutique` | catalogue Shopify (7 produits / 26 variantes) + état de connexion |
| POST | `/api/commandes` | commande vitrine recalculée, renvoie numéro + clé de suivi |
| GET | `/api/commandes/:num?k=…` | suivi d’une commande |
| POST | `/api/webhooks/shopify` | réception `orders/create` (HMAC SHA-256 obligatoire) |
| GET | `/api/admin/apercu` | KPIs, demandes, ventes, stock, journal (jeton requis) |
| POST | `/api/admin/demandes` | change le statut d’une demande |
| PATCH | `/api/admin/ventes` | statut, coût d’achat, transport → marge |
| POST | `/api/admin/stock` | met à jour une quantité |
| POST | `/api/admin/fournisseurs` | ajoute un fournisseur |
| POST | `/api/admin/prune` | supprime les devis brouillons > 90 jours |

Exemple :

```bash
curl -s -X POST http://localhost:4180/api/devis \
  -H 'Content-Type: application/json' \
  -d '{"lignes":[{"produit":"karite-sac-25kg","quantite":2}],"livraison":"abidjan"}'
```

Sécurité : jeton admin en en-tête `X-Admin-Token`, clés de suivi aléatoires de
12 caractères hexadécimaux, limitation de débit par IP sur les écritures publiques,
comparaison de signature en temps constant, dossier `serveur/` non servi par le site.

## 4. Brancher Shopify

Le guide complet est dans **`shopify.html`**. En résumé :

1. Créer la boutique (plan Basic, XOF, thème Dawn).
2. Importer `serveur/exports/products.csv` — 28 colonnes officielles, 20 lignes.
   Pour des images absolues, régénérez avec l’URL publique :
   ```bash
   URL_PUBLIQUE=https://votre-domaine.ci node boutique-agro/serveur/outils/shopify.js
   ```
3. Créer une app privée avec les scopes `read_products, write_products, read_orders, write_draft_orders`,
   puis :
   ```bash
   SHOPIFY_SHOP=votre-boutique.myshopify.com SHOPIFY_TOKEN=shpat_… \
     node boutique-agro/serveur/outils/shopify.js --verifier
   ```
4. Webhook `orders/create` → `https://votre-domaine.ci/api/webhooks/shopify`
   avec `SHOPIFY_WEBHOOK_SECRET`.

Sans ces variables, la boutique fonctionne quand même : le paiement par carte est
désactivé et les commandes arrivent dans le back-office avec Orange Money, Wave,
virement ou comptant.

## 5. Tests

```bash
npm ci
npm test
```

Les tests MIENRASSOU SERVICES couvrent le moteur (mesure, paliers, TVA, minima, options),
les déclinaisons, le CSV (28 colonnes, 20 lignes, poids en grammes), l’API
(devis, commande, demande, back-office, webhook signé, fichiers interdits) et le
chargement des pages avec jsdom (filtres, panier, tunnel, back-office).

## 6. À personnaliser avant publication

| À remplacer | Où |
|---|---|
| Numéro WhatsApp et téléphone | **déjà réels** (+225 07 89 21 27 71) dans `config.js` et `serveur/config.js` |
| Nom de marque et e-mail | `serveur/config.js` (.env) — entrepôt Boundiali déjà réglé |
| Tarifs et stock réels | `boutique-agro/moteur.js` puis régénérer le CSV |
| Images | `boutique-agro/assets/img/` (mêmes noms de fichiers) |
| Mentions légales et politique de données | `confidentialite.html` (à faire relire) |
| Jeton administrateur | variable `ADMIN_TOKEN` en production |

## 7. Déploiement

- Node.js ≥ 20. Le serveur n’utilise **aucune dépendance** : `node serveur.js` suffit.
- Derrière un reverse proxy HTTPS (Caddy, Nginx, Fly/Render), `HOST=0.0.0.0` et `PORT` fournis par la plateforme.
- Sauvegarder `serveur/data/state.json` (ou le dossier `SIGNAL_DATA_DIR`).
- Déploiement recommandé près des clients : le serveur peut tourner sur n’importe quel
  hébergeur, mais les expéditions partent physiquement de Boundiali.
- Le serveur refuse de servir `serveur/` et `data/` : seuls `serveur/exports/` sont publics.
- `URL_PUBLIQUE` doit pointer vers le domaine réel pour les liens de suivi et le CSV.

## 8. Limites assumées

- Le stock saisi dans le back-office est informatif : il ne bloque pas encore les ventes.
  Branchez-le quand les quantités réelles seront connues.
- Les paiements Orange Money / Wave passent par une demande manuelle ou un lien opérateur ;
  aucune intégration bancaire n’est embarquée.
- Shopify Payments n’est pas disponible en Côte d’Ivoire : le paiement carte dépend
  d’un prestataire compatible (Paystack, Flutterwave…) ou du mode manuel.
- Ce dépôt ne crée pas le compte Shopify ni les comptes marchands à votre place.

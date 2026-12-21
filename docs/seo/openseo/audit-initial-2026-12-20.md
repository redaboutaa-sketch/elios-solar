# Audit SEO / GEO initial — 2026-12-20

Production auditée : commit `e4a73f88f29d` (image du conteneur `heliostores-prod-app`). La branche `main` (`4b480e4`) est
**en retard** sur la production : la production a été déployée depuis `feat/benchmark-marche-europe`.

## Sources et méthode

| Source | Nature | Portée |
|---|---|---|
| OpenSEO v0.1.36, audit `e8380ff1…` | exploration HTML **sans JavaScript**, sans option payante | 78 pages (exclus : `/admin`, `/compte`, `/api/auth`, `/devis/`, `/panier`, `/commande`) |
| Contrôle maison (script Python, sans JS) | statut, titre, description, robots, canonique, Hn, images, JSON-LD | 37 URL du sitemap |
| Contrôles ciblés `curl` | redirections, 404, pages privées, paramètres, anciennes URL | 17 URL |
| Lighthouse 12 en local (Chromium, profil mobile) | **mesure de laboratoire** | `/`, `/pergolas/malaga`, `/configurateur/malaga` |
| Search Console (API, compte de service, lecture seule) | **données réelles** de Google | 28 et 90 jours, fin au 2026-12-17 |
| PageSpeed Insights / CrUX | — | **indisponible** (quota gratuit de l'API épuisé) ; pas de données de terrain des visiteurs, trafic insuffisant |

## Search Console (données mesurées)

| Période | Clics | Impressions | CTR | Position moy. |
|---|---|---|---|---|
| 28 j (2026-11-20 → 2026-12-17) | 5 | 297 | 1,7 % | 37,4 |
| 90 j (2026-09-19 → 2026-12-17) | 7 | 367 | 1,9 % | 37,7 |

- **Indexation** : 37/37 URL du sitemap « Envoyée et indexée » (mesure du 2026-12-14 ; 1/37 le 2026-11-17).
  Sitemap lu le 2026-12-10, 0 erreur.
- **Marque / hors marque (28 j)** : marque 6 requêtes, 2 clics, 31 impressions (« heliolux » 17 impr. position 9,5,
  « helio store », « helios stores ») ; hors marque 52 requêtes, **0 clic**, 180 impressions. Les totaux par requête
  n'atteignent pas le total (requêtes rares anonymisées par Google).
- **Pays (90 j)** : France 276 impr. (position 43,8), Belgique 41 (17,2), autres < 6.
- **Appareils (90 j)** : ordinateur 290 impr. (41,8), mobile 73 (20,1).
- **Pages les plus vues (90 j)** : `/screens` 83 impr. (46,2), `/` 60 (8,3), `/pergolas` 50 (49,5),
  `/moustiquaires/moskifold` 46 (54,6), `/pergolas/sevilla` 27 (20,5), `/screens/helioroof-screen` 21 (42,9).
- **Requêtes hors marque les plus vues (90 j)** : « moustiquaire plissée sur mesure » 34 impr. (57,7), « moustiquaire
  plissée 2 vantaux » 14 (43,7), « screens extérieurs » 11 (67,3), « store screen extérieur » 11 (65,0),
  « fabricant moustiquaire plissée » 9 (65,7), « store screen » 9 (35,8), « store screen sur mesure » 7 (25,9),
  « store banne semi coffre » 5 (28,6).
- **Requêtes hors cible** : « pergola pvc arès / ste hélène / mios / biganos » (Gironde, PVC) : aucun produit PVC,
  aucun service local établi → aucune action.

**Volume trop faible pour une tendance** : aucune extrapolation. Les positions moyennes au-delà de 30 signifient que
les pages sont connues de Google pour ces requêtes, pas qu'elles sont visibles.

## Constats

Priorité : P1 = effet probable sur des demandes qualifiées ; P2 = utile, effort faible ; P3 = mineur ou décision du
propriétaire. « Corrigé » = déployé par cette mission (preuves : [corrections-et-preuves.md](corrections-et-preuves.md)).

| # | Constat | Preuve | URL | Impact probable | Correction | Priorité / état |
|---|---|---|---|---|---|---|
| A1 | Demande réelle sur « moustiquaire plissée sur mesure » mais fiche pauvre (« couleur de toile et dimensions minimales non documentées ») | GSC 90 j : 34 + 14 + 9 + 5 impr., position 44–66, 0 clic | `/moustiquaires/moskifold`, `/moustiquaires/moskifold-2` | la page ne peut pas répondre à l'intention « sur mesure » sans dimensions ni options | obtenir les données fabricant (dimensions min./max., toiles, couleurs), puis brouillon de contenu (plan éditorial n° 4 bis) | **P1**, données manquantes |
| A2 | Requêtes « screen extérieur / store screen » : page catégorie vue mais loin | GSC 90 j : `/screens` 83 impr., 46,2 | `/screens`, `/guides/choisir-son-screen-exterieur` | trafic qualifié potentiel ; concurrence non mesurée | brouillon « screen ou store banne » (plan éditorial n° 2) ; ne pas modifier le texte visible sans validation | **P1**, brouillon |
| A3 | Bing / IndexNow : aucune donnée ni accès ; clé IndexNow absente | `https://heliostores.com/<clé>.txt` 404 ; OpenSEO : « No key file at the root » | site | Bing alimente aussi des assistants d'IA (Copilot, recherche ChatGPT selon les cas) ; découverte plus lente | fichier de clé publié dans `public/` puis envoi des URL modifiées via OpenSEO | **P2, corrigé** |
| A4 | `/rappel` indexable, mince et quasi identique à `/contact` (135 mots chacune), hors sitemap | OpenSEO `thin-content` ; `<meta name="robots" content="index, follow">` | `/rappel` | doublon de faible qualité dans l'index | `robots: noindex, follow` (métadonnée seule, aucun changement visible) | **P2, corrigé** |
| A5 | Élément LCP mobile = texte de la bannière cookies, affiché après hydratation | Lighthouse labo : LCP 3,0–3,2 s, dont 2,2–2,6 s de délai de rendu ; sélecteur `div.fixed … p.text-stone-700` | toutes | LCP de laboratoire au-dessus de 2,5 s ; **aucune donnée de terrain** | proposition : rendre la bannière côté serveur ou la réduire ; touche au consentement et à l'affichage → **validation requise** | P2, proposition |
| A6 | Titres > 60 caractères (suffixe « — HELIOSTORES ») | OpenSEO : 23 URL (dont 9 variantes `/devis?produit=` canoniques vers `/devis`) ; accueil 74 car. | `/`, catégories, 3 fiches | troncature possible ; Google réécrit souvent ; effet non mesuré | aucune réécriture sans signal Search Console (décision B6 du 2026-11-16 maintenue) | P3 |
| A7 | Descriptions > 160 caractères | 163–183 car. | `/moustiquaires`, `/moustiquaires/moskiup`, `/moustiquaires/moskislide`, `/confidentialite` | troncature de l'extrait | à la prochaine synchronisation du catalogue (B13) | P3 |
| A8 | Pages 404 : deux balises robots (`noindex` ajoutée par Next.js + `index, follow` héritée de la mise en page) | HTML de `/page-inexistante`, `/realisations` | 404 | nul : statut HTTP 404 et règle la plus restrictive appliquée par Google | aucune action ; à reprendre avec une évolution de la mise en page | P3 |
| A9 | `http://www` → `https://www` → apex : deux redirections | `curl` | www | marginal | Traefik partagé : non modifié (B14) | P3 |
| A10 | JSON-LD `Organization` : `name` HELIOSTORES (marque), `legalName` THYSENS (entité juridique) | HTML de `/` | `/` | conforme : **confirmé par le propriétaire le 2026-12-21** (THYSENS exploite juridiquement HELIOSTORES ; le retrait du nom des mentions légales le 2026-11-19 n'est pas un changement d'entité). THYSENS figure dans `/cgv` et `/confidentialite`, pas dans `/mentions-legales` ni `/contact` | `legalName` conservé (déjà testé) ; brouillon non appliqué pour nommer l'éditeur dans les mentions légales (`private/legal-2026-12-21/apply.sql`), en attente de validation | P2, décision |

## Contrôles conformes

- Codes HTTP : 37/37 URL du sitemap en 200 ; vraies 404 (`/page-inexistante`, `/pergolas/inexistante`, `/realisations`,
  `/es/pergolas` langue non publiée) ; aucun lien interne cassé sur 78 pages (OpenSEO).
- Redirections : `http` → `https` (301), `www` → apex (301), barre finale → sans (308) ; anciennes URL de modèles
  retirés (`/pergolas/helio-horizon`) : page explicative 200 `noindex, follow` (choix documenté dans
  `src/server/catalog/legacy-slugs.ts`) ; anciens slugs renommés redirigés dans `next.config.ts`.
- Canoniques : auto-référentes sur les 37 URL ; paramètres (`?utm_source=`, `?depart=1`, `?produit=`) canonisés vers
  l'URL propre.
- robots.txt : privé interdit (`/admin`, `/api/`, `/compte`, `/panier`, `/commande`, `/projets/`, `/comparer`),
  `/api/media/` autorisé (images publiques explorables). `X-Robots-Tag: noindex, nofollow` sur l'administration ;
  `noindex` sur panier, compte, configurateurs, CGV, modes de paiement.
- Sitemap : 37 URL publiques indexables uniquement (aucune page privée, configurateur ou paramètre).
- Rendu sans JavaScript : titre, description, canonique, H1 unique et contenu présents dans le HTML serveur pour
  Googlebot, Bingbot et OAI-SearchBot (3/3 essais chacun ; `htmlLimitedBots`, B15). Pour un navigateur ordinaire, la
  description est parfois diffusée en flux après le `<head>` (comportement documenté de Next.js, sans effet pour les
  robots listés).
- Données structurées : `Product` sur 14 fiches ; `AggregateOffer.lowPrice` présent sur 8 fiches tarifées et **égal au
  prix affiché** (« à partir de … € TTC ») sur les 8 : 1 199, 599, 5 499, 7 099, 1 299, 4 699, 699, 2 699 € ; aucune
  offre sur les fiches sur devis (HelioSquare, moustiquaires) ; `BreadcrumbList` sur catégories et guides ;
  `Organization` + `WebSite` sur l'accueil. Aucun avis, note ni disponibilité inventés.
- Images : visuel principal des fiches et de l'accueil en `loading="eager"` + `fetchpriority="high"` ; images servies en
  WebP par `/api/media/` ; textes alternatifs descriptifs ; vignettes décoratives `alt=""`. Les images sans
  `width`/`height` sont en `absolute inset-0` dans un conteneur dimensionné : CLS mesuré 0.
- Accessibilité Lighthouse 100 (3 pages) ; SEO Lighthouse 100 sur l'accueil.
- Préproduction : 401 (authentification) y compris `robots.txt`. OpenSEO : port 3093 injoignable depuis l'extérieur.

## 3D et configurateur

Le configurateur (`/configurateur/*`) est en `noindex, follow` : il n'a pas vocation à être indexé. Lighthouse labo
mobile : performance 83, LCP 3,2 s (même cause que A5), TBT 400 ms, 479 Kio. Le dessin du projet n'est pas un élément
LCP. Aucune donnée de terrain.

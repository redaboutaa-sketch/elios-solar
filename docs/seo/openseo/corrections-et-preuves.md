# Corrections déployées et preuves (2026-12-20)

Production : `0016f21efa56` déployé le 2026-12-20 à 21:59 avec `scripts/deploy-production.sh` (relais sans coupure),
`/api/health` : `{"status":"ok","commit":"0016f21efa56…","lastMigration":"20261119120000_benchmark_niveaux"}`.
PR #15 (base `feat/benchmark-marche-europe`, non fusionnée). Le commit suivant `eda6fb3` déplace seulement la vue de
l'écran d'administration dans un composant testé : aucun changement de comportement, non redéployé.

| Correction | Avant | Après |
|---|---|---|
| Clé IndexNow `public/4eb051b078a74c61865dc157bfb1d809.txt` | 404 ; OpenSEO : « No key file at the root » | 200 `text/plain`, contenu = clé ; OpenSEO `submit_indexnow_urls` : « submitted » (1 URL : `/rappel`) |
| `/rappel` en `noindex, follow` | `<meta name="robots" content="index, follow">` | `<meta name="robots" content="noindex, follow">` ; rendu visuel identique (captures desktop et mobile) |
| Écran `/admin/visibilite` + instantané | — | 307 vers la connexion sans session ; `X-Robots-Tag: noindex, nofollow` ; instantané monté en lecture seule (`touch` refusé : « Read-only file system ») ; rendu vérifié par test unitaire et aperçu local |
| Minuterie `heliostores-seo-visibility` | — | installée, premier passage : « 7 connecteurs, audit=oui, search_console=oui, erreurs=[] » |
| Passage hebdomadaire | base `feat/heliostores` (périmée) ; échec muet le 2026-12-14 | base = commit de l'image en production ; trappe d'erreur avec numéro de ligne. Cause trouvée le 2026-12-21 grâce à cette trappe (« ÉCHEC ligne 85 ») : `$([ "$DRY" = 1 ] && echo -essai)` renvoie 1 hors essai et `set -e` arrête le script avant l'agent (aucune dépense). Corrigé (branche `fix/seo-weekly-run`), ainsi que la base après fusion (branche qui contient le commit de production) et la reprise limitée aux PR `seo/auto-*` |

## Absence de régression

- **Métadonnées** : 37 URL du sitemap recontrôlées sans JavaScript (statut, titre, description, robots, canonique,
  Hn, JSON-LD) : **0 différence** avec la référence d'avant déploiement.
- **Sitemap** : identique octet pour octet (37 URL) ; robots.txt inchangé.
- **Prix** : `AggregateOffer.lowPrice` inchangé sur les 8 fiches tarifées et égal au prix affiché ; contrôle de
  production officiel (`scripts/recette/controle-production.sh --expect-commit 0016f21efa56`, prix recalculés depuis
  la référence PDF privée) : **79 réussis, 0 échec**, 1 non testé (en-tête de la préproduction, identifiant de revue
  non fourni). Le premier passage, lancé 2 minutes après le déploiement, avait 1 échec ponctuel (« médias en erreur »
  sur la fiche HelioSquare, toutes ses images répondaient 200) ; le second passage est vert.
- **Pages privées** : `/admin*` → connexion + `X-Robots-Tag: noindex, nofollow` ; devis existant toujours privé
  (contrôle officiel) ; préproduction 401.
- **Parcours produit → configurateur → demande** : CI `e2e-docker` verte sur la PR ; contrôle officiel en lecture seule
  (« Configurer » rouvre le prix d'appel à l'identique) vert.
- **Design** : 20 captures pleine page (10 pages × desktop/mobile) avant et après. 15 identiques au pixel près, dont
  `/rappel`, `/contact`, `/devis` et les fiches. Écarts sur `/`, `/pergolas`, `/stores-bannes/casablanca` (mobile) :
  zones d'images en chargement paresseux pas encore peintes au moment de la capture ; une capture de contrôle de la
  même version montre le même type d'écart sur `/pergolas`, `/screens/helioscreen` et `/stores-bannes/casablanca`, et
  l'image manquante de l'accueil se charge (200, rendue après défilement). Aucun changement de mise en page.
- **Vérifications** : typecheck, lint (0 erreur), 424 tests unitaires ; CI `verify` et `e2e-docker` vertes sur `0016f21`.

Captures et rapports : dossier de travail de la session et `private/recette/controle-production/20261220_220520/`
(privé, non versionné).

## Retour arrière

- **Application** : `scripts/deploy-production.sh e4a73f88f29d` (image toujours présente ; aucune migration dans cette
  version). Sauvegarde prise avant le déploiement : `backups/production/db_20261220_215903.dump`,
  `media_20261220_215903.tar.gz`, `checksums_20261220_215903.txt`. Le montage en lecture seule disparaît avec
  l'ancienne version (son `compose.production.yml` ne l'a pas) : revenir aussi au fichier de cette version
  (`git checkout e4a73f8 -- docker/compose.production.yml`) avant de relancer le script.
- **Minuteries** : `systemctl disable --now heliostores-seo-visibility.timer` ; pour le passage hebdomadaire,
  réinstaller depuis l'ancienne branche (`bash seo/automation/install.sh all`).
- **OpenSEO** : pile indépendante ; restauration depuis `/root/heliostores-openseo-backups/2026-12-20-installation`
  (voir [acces-sauvegarde-maintenance.md](acces-sauvegarde-maintenance.md)).

# Installation OpenSEO HELIOSTORES (2026-12-20)

## Constat préalable

- Une instance OpenSEO existait déjà sur le VPS (`/opt/open-seo`, projet Compose `openseo-standalone`, port
  127.0.0.1:3091), créée le même jour pour **un autre projet** (seul projet : « Carrosserie de Vendeville »). Elle est
  aussi déclarée comme serveur MCP global `openseo` dans `~/.claude.json`.
- Elle n'a **pas** été utilisée ni modifiée : ses données et accès appartiennent à un autre projet. Attention : dans une
  session Claude Code ouverte dans `/opt/pergola`, les deux serveurs MCP sont visibles ; celui de HELIOSTORES s'appelle
  `heliostores-openseo`.
- Ressources mesurées avant installation : 8 vCPU, 31 Gio de RAM dont 6,4 Gio disponibles (swap de 2 Gio plein),
  78 Go de disque libres. La documentation demande 4 Gio pour Docker ; la pile consomme en pratique ~710 Mio
  (mesure après démarrage : runtime 492 Mio, stockage 195 Mio, passerelle 15 Mio, Nginx 9 Mio).

## Version retenue

| Élément | Valeur |
|---|---|
| Dépôt | `https://github.com/every-app/open-seo`, étiquette `v0.1.36` (commit `90ec204e`, 2026-12-15) |
| Chemin documenté suivi | `docs/SELF_HOSTING_DOCKER.md` (installation standalone Docker, comptes e-mail/mot de passe) |
| Image applicative | `ghcr.io/every-app/open-seo-standalone@sha256:beda3c212c50adf4774a2be4616ca49d54fb2f2526acc99ef422efe49cb65c0c` (étiquette v0.1.36) |
| Stockage | `rustfs/rustfs:1.0.3@sha256:9ca9559533b5…` (figé par l'amont) |
| Frontal | `nginx:1.30-alpine@sha256:caf4e1e032a2…` (figé par l'amont) |

## Pile dédiée

- Répertoire : `/opt/heliostores-openseo` (clone de l'étiquette). Fichiers locaux, hors Git :
  `deploy/standalone/.env` (0600 : identifiants de stockage aléatoires, secret de chiffrement) et
  `deploy/standalone/compose.heliostores.yaml` (surcharge : image figée par digest, sous-réseau `10.248.161.0/28`,
  limites mémoire runtime 1,5 Gio / stockage 512 Mio / passerelle 256 Mio / Nginx 64 Mio).
- Projet Compose `heliostores-openseo` ; volumes `heliostores-openseo_{storage,runtime,config,web-config}` ; aucun
  réseau partagé ; **aucune modification de Traefik ni du DNS**.
- Port : `127.0.0.1:3093` uniquement (vérifié avec `ss -tlnp`). Aucune exposition publique.
- `BETTER_AUTH_URL=http://localhost:3093` : l'application s'ouvre via tunnel SSH (voir
  [acces-sauvegarde-maintenance.md](acces-sauvegarde-maintenance.md)).

## Premier administrateur

Mécanisme vérifié dans le code (`src/server/standalone/admin.ts`, `sign-up.ts`) : le premier compte créé devient
administrateur, puis l'inscription se ferme. Pour qu'aucun visiteur ne puisse le prendre :

1. démarrage de `storage`, `runtime`, `init`, `crawl-gateway` **sans** le frontal `web` ;
2. création du compte par la commande d'administration documentée
   (`docker compose exec -T runtime node /opt/standalone/admin.mjs create-user …`, mot de passe par l'entrée
   standard, généré aléatoirement, jamais affiché) ;
3. démarrage de `web` seulement ensuite.

Contrôle : une inscription d'un tiers sur `/api/auth/sign-up/email` répond **403** ; `/api/health` répond 200.
Identifiants : `/root/heliostores-openseo-secrets/admin.txt` (0600, dossier 0700).

## Claude Code : MCP et skills

| Niveau | État vérifié le 2026-12-20 |
|---|---|
| MCP connecté | **oui** : serveur `heliostores-openseo` (HTTP `http://127.0.0.1:3093/mcp`, en-tête `Authorization` avec une clé API `oseo_…` créée par session authentifiée, liée à l'organisation HELIOSTORES). Déclaré pour le projet `/opt/pergola` dans `~/.claude.json` (copie préalable : `/root/heliostores-openseo-secrets/claude.json.bak`). Clé : `/root/heliostores-openseo-secrets/mcp_api_key` (0600). 106 outils listés. |
| Fournisseurs configurés | **aucun payant** : DataForSEO, OpenRouter, rendu JavaScript (Context), Google OAuth, Google Maps : vides. |
| Requêtes réellement exécutées | `whoami`, `create_project` (HELIOSTORES, marché France/fr), `update_project_context` (présentation factuelle, objectif, consignes d'écriture), `run_site_audit` (78 pages, sans Lighthouse ni rendu), `get_audit_issues`, `submit_indexnow_urls` (création de la clé ; l'envoi a échoué tant que le fichier de clé n'était pas publié). |
| Résultats enregistrés | audit `e8380ff1-fca9-442c-9f71-48fdff6345aa` dans OpenSEO ; contexte du projet ; clé IndexNow. |
| Fonction payante testée | `get_keyword_metrics` → refus « Missing required environment variable: DATAFORSEO_API_KEY » (aucune dépense possible). |

Skills installés (copie de `plugins/openseo/skills` de v0.1.36, dans `/opt/pergola/.claude/skills/`, non versionnés) :
`seo-audit`, `keyword-research`, `competitor-analysis`, `ai-visibility-audit`, `seo-report`. Leurs instructions ont été
lues : elles vérifient les crédits, réutilisent le journal de recherche et demandent une validation avant toute
dépense. Non installés : `link-prospecting`, `local-seo` (pas de service local établi), `competitive-landscape`,
`keyword-clustering`, `ai-prompt-research`, `seo-coach`, `seo-project-setup` (doublons ou dépendants de données payantes).
Le suivi de positions n'a pas de skill dédié : outils MCP `estimate_rank_tracker_cost` puis `create_rank_tracker`,
seulement après accord sur le coût.

Note : la session Claude Code qui a fait l'installation n'avait pas encore chargé le nouveau serveur ; les appels ont
été faits en JSON-RPC direct sur `/mcp` avec la même clé. Une nouvelle session dans `/opt/pergola` le charge.

## Ce qui est bloqué

| Fonction OpenSEO | Bloquant | Coût à confirmer |
|---|---|---|
| Mots-clés, SERP, positions, backlinks, Lighthouse | `DATAFORSEO_API_KEY` | paiement à l'usage chez DataForSEO ; estimer avec les outils `estimate_*` avant tout achat |
| Recherche web IA, suggestions de prompts | `OPENROUTER_API_KEY` | paiement à l'usage |
| Suivi de visibilité IA | fournisseur de réponses (DataForSEO LLM) | `estimate_ai_visibility_cost` avant tout lancement |
| Search Console dans OpenSEO | client OAuth Google (redirection `http://localhost:3093/api/gsc/oauth/callback`) | gratuit ; le compte de service existant n'est **pas** compatible |
| IndexNow (Bing, Yandex…) | fichier de clé publié à la racine du site | gratuit — levé par le déploiement de cette mission |

OpenSEO ne permet pas de plafond de dépense technique côté DataForSEO : seul le solde prépayé du compte DataForSEO
borne la dépense ; les outils `estimate_*` et `maxCostUsd` (visibilité IA) refusent une exécution plus chère que prévu.

# Journal SEO / GEO

Une ligne par changement. État : **proposé** (PR ouverte), **fusionné**, **déployé** (commit en production). Les
changements antérieurs au 2026-11-16 sont décrits dans `docs/seo/` (audits du 2026-10-26 et du 2026-11-13).

| Date | Page / périmètre | Changement | Branche / PR | État |
|---|---|---|---|---|
| 2026-11-16 | 8 fiches tarifées (JSON-LD) | `Offer` sans `price` → `AggregateOffer` avec `lowPrice` = prix d'appel TTC affiché (base fiscale conservée) | PR #3 → `8c082e5` | déployé le 2026-11-16 |
| 2026-11-16 | `/guides/prise-de-mesures` | Conseils de relevé de chaque famille et pose rendus côté serveur (section « Ce qu'il faut mesurer, famille par famille »), avec liens vers les fiches ; logique partagée avec l'outil interactif (`src/domain/measure-advice.ts`) | PR #3 → `8c082e5` | déployé le 2026-11-16 |
| 2026-11-16 | `/guides/adossee-ou-autoportee`, `/guides/autorisation-urbanisme`, `/guides/choisir-toile-et-motorisation` | Liens contextuels vers `/pergolas`, guides et `/devis` ; noms de modèles du tableau des toiles liés aux fiches (indexables) plutôt qu'aux configurateurs `noindex`, lien « Configurer » conservé | PR #3 → `8c082e5` | déployé le 2026-11-16 |
| 2026-11-16 | `seo/` | Mémoire SEO (contexte, carte des requêtes, backlog, panel IA, rapport) et automatisation (`seo/automation/`) | PR #3 → `8c082e5` | déployé le 2026-11-16 |
| 2026-11-16 | serveur | Minuteries installées depuis cette branche : `heliostores-seo-daily.timer` (07:00) et `heliostores-seo-weekly.timer` (lundi 08:30), essais réussis | PR #3 → `8c082e5` | installé, réinstallé depuis `8c082e5` |
| 2026-11-17 | toutes les pages dynamiques (`next.config.ts`) | B15 : `htmlLimitedBots` = liste Next.js par défaut + robots d'IA (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-User, Claude-SearchBot, PerplexityBot, Perplexity-User, MistralAI-User, DuckAssistBot, Amazonbot, meta-externalagent, CCBot) : métadonnées rendues dans le `<head>` pour eux ; sonde « robot d'IA » dans le contrôle quotidien | PR #4 (`8d8d424`) | déployé le 2026-11-17 |
| 2026-11-17 | Search Console (propriétaire) | Sitemap renvoyé (lu par Google le 2026-11-17 à 11:31 UTC, 37 URL, 0 erreur) ; indexation demandée pour `/pergolas`, `/stores-bannes`, `/screens`, `/pergolas/malaga`, `/stores-bannes/casablanca`, `/guides/prise-de-mesures` | — | fait par le propriétaire |
| 2026-11-17 | `seo/automation/` | Mesure Search Console hebdomadaire (`gsc_index_check.py`, lecture seule) avant le passage de l'agent ; historique `/var/lib/heliostores-seo/gsc/` | `feat/heliostores` | installé sur le serveur |
| 2026-12-20 | site (`public/`) | Clé IndexNow publiée à la racine (`/4eb051b078a74c61865dc157bfb1d809.txt`) pour signaler les URL modifiées à Bing et aux autres moteurs IndexNow via OpenSEO | PR #15 → `0016f21` | déployé le 2026-12-20 |
| 2026-12-20 | `/rappel` | `noindex, follow` : page mince quasi identique à `/contact`, hors sitemap (audit OpenSEO `thin-content`) | PR #15 → `0016f21` | déployé le 2026-12-20 |
| 2026-12-20 | administration, serveur | Écran « Visibilité SEO / GEO » (`/admin/visibilite`), instantané quotidien `heliostores-seo-visibility` (Search Console + OpenSEO, gratuit), passage hebdomadaire basé sur le commit en production | PR #15 → `0016f21` | déployé le 2026-12-20 |
| 2026-12-21 | `/` (JSON-LD), `/mentions-legales` | Marque HELIOSTORES / entité THYSENS confirmée par le propriétaire : `name`/`legalName` conservés ; éditeur nommé dans les mentions légales (`private/legal-2026-12-21/`, version précédente `mentions-legales.avant.md`) | — (contenu en base) | appliqué le 2026-12-21 après validation |
| 2026-12-21 | automatisation | Passage hebdomadaire : échec de la ligne 85 sous `set -e` (cause des échecs des 14 et 21/12, avant l'agent, sans dépense) corrigé ; base = branche contenant le commit de production ; reprise limitée à `seo/auto-*` | `fix/seo-weekly-run` | installé sur le serveur, PR à fusionner |

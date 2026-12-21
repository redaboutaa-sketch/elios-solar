# Accès, sauvegarde et maintenance — OpenSEO HELIOSTORES

## Ouvrir OpenSEO (tunnel SSH)

```bash
ssh -N -L 3093:127.0.0.1:3093 root@76.13.44.177
```
puis ouvrir <http://localhost:3093> sur le poste local. Identifiants : `/root/heliostores-openseo-secrets/admin.txt`
(0600) sur le serveur — ne pas les copier dans un ticket ni une capture. Le port n'est lié qu'à 127.0.0.1 ; aucune
route Traefik, aucun DNS.

Ajouter un utilisateur : Team settings → lien d'invitation (à transmettre soi-même), ou
`cd /opt/heliostores-openseo/deploy/standalone && docker compose exec -T runtime node /opt/standalone/admin.mjs create-user <email> '<nom>'`
avec le mot de passe sur l'entrée standard.

## Secrets

| Secret | Emplacement | Droits |
|---|---|---|
| Identifiants stockage, secret de chiffrement Shopify | `/opt/heliostores-openseo/deploy/standalone/.env` | 0600 |
| Secrets générés au premier démarrage | volume `heliostores-openseo_config` | volume Docker |
| Administrateur | `/root/heliostores-openseo-secrets/admin.txt` | 0600, dossier 0700 |
| Clé API MCP | `/root/heliostores-openseo-secrets/mcp_api_key` et `~/.claude.json` (projet `/opt/pergola`) | 0600 |
| Clé IndexNow | `public/4eb051b078a74c61865dc157bfb1d809.txt` | **publique par conception** (protocole IndexNow) |

Clés fournisseurs (DataForSEO, OpenRouter, Google OAuth) : à ajouter dans `.env` uniquement après accord budgétaire,
puis `docker compose up -d --force-recreate init web crawl-gateway`. Elles ne quittent jamais le serveur OpenSEO ;
l'application HELIOSTORES n'en reçoit aucune.

## Commandes courantes

```bash
cd /opt/heliostores-openseo/deploy/standalone      # .env fixe COMPOSE_PROJECT_NAME et COMPOSE_FILE
docker compose ps
docker compose logs --tail 100 init runtime storage crawl-gateway web
curl -fsS http://127.0.0.1:3093/api/health
docker compose stop        # arrêt (les données restent)
docker compose up -d       # redémarrage
```

## Sauvegarde et restauration

```bash
cd /opt/heliostores-openseo/deploy/standalone
umask 077; node ../../scripts/celld/backup.mjs backup /root/heliostores-openseo-backups/$(date +%F)
```
La sauvegarde arrête brièvement la pile, archive les volumes `storage` et `config` avec sommes de contrôle, puis la
redémarre. Sauvegarde initiale faite : `/root/heliostores-openseo-backups/2026-12-20-installation` (18 Mio). Les
sauvegardes contiennent des secrets : dossier 0700. Restauration (pile arrêtée, volumes vides, mêmes identifiants de
stockage) : `node ../../scripts/celld/backup.mjs restore <dossier>` puis `docker compose up -d`.

## Mise à jour

1. Sauvegarde (ci-dessus). 2. `git fetch --tags && git checkout <nouvelle étiquette>` dans `/opt/heliostores-openseo`
et relire `docs/SELF_HOSTING_DOCKER.md` de cette étiquette. 3. Mettre le nouveau digest dans
`compose.heliostores.yaml`. 4. `docker compose pull && docker compose stop web crawl-gateway runtime && docker compose up -d && docker compose logs init`.
**Retour arrière** : les migrations de base ne s'annulent pas en revenant à l'ancienne image ; restaurer la
sauvegarde prise avant la mise à jour, avec l'ancien digest.

## Désinstallation (sans toucher à l'autre instance OpenSEO)

`docker compose down` (garde les données) ; `docker compose down -v` supprime données et secrets de **cette** pile
uniquement (projet `heliostores-openseo`). Retirer ensuite le serveur `heliostores-openseo` de `~/.claude.json`.

## Planification

| Tâche | Fréquence (Europe/Paris) | Bornes | Coût | Désactivation |
|---|---|---|---|---|
| `heliostores-seo-daily` (existant) | 07:00 chaque jour | déterministe, 10 min max | gratuit | `systemctl disable --now heliostores-seo-daily.timer` |
| `heliostores-seo-visibility` (nouveau) | 07:20 chaque jour (± 5 min) | instantané Search Console + OpenSEO, 15 min max, verrou `flock -n /run/heliostores-seo-visibility.lock` ; **le lundi** lance un audit OpenSEO de 150 pages au plus, sans Lighthouse ni rendu, s'il n'y en a pas déjà un en cours | gratuit | `systemctl disable --now heliostores-seo-visibility.timer` |
| `heliostores-seo-weekly` (existant) | lundi 08:30 | agent `claude -p`, plafond 8 USD, 90 min, verrou ; PR en brouillon seulement | déjà autorisé (2026-11-16) | `systemctl disable --now heliostores-seo-weekly.timer` |

Journaux : journald (`journalctl -u heliostores-seo-visibility`), rotation par la configuration journald du système ;
instantané : `/var/lib/heliostores-seo/visibilite/snapshot.json` (0644, sans secret), monté en lecture seule dans
l'application et affiché dans **Administration → Visibilité SEO / GEO**. Fonctions payantes d'OpenSEO (suivi de
positions, visibilité IA, Lighthouse) : **aucune planification** ; OpenSEO ne lance rien de payant sans clé.

Installation des minuteries : `sudo bash seo/automation/install.sh all` depuis la branche déployée (le script refuse
les doublons cron ou d'unités inconnues).

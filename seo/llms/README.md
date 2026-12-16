# llms.txt — heliostores.com

`/llms.txt` présente le site aux agents qui consultent ce format (proposition https://llmstxt.org/) : un titre, une
présentation, puis une sélection commentée de pages publiques. Complément documentaire expérimental : ni facteur de
classement, ni garantie de citation, ni correction d'indexation. Google indique ne pas utiliser ces fichiers pour
ses résultats de recherche, y compris génératifs.

## Fichiers

- `public/llms.txt` : **source unique**, copiée dans l'image (`COPY … /app/public`) et servie par Next comme tout
  fichier statique (`text/plain; charset=UTF-8`, `Cache-Control: public, max-age=0` avec ETag, donc revalidée à
  chaque déploiement). Aucune route, aucune requête en base.
- `tests/unit/llms-txt.test.ts` : format, liens sur le domaine canonique, aucun chemin fermé par `robots.txt`, pas de
  configurateur (noindex), aucun montant ni allégation (`pnpm test`).
- `seo/llms/sources.md` : correspondance affirmation → page publique et date de vérification (interne).

Le fichier porte le domaine de production en dur. La préproduction le sert aussi, derrière sa protection habituelle
et avec `X-Robots-Tag: noindex`.

## Règles de rédaction

- Décrire le site, sans injonction adressée au lecteur ni superlatif.
- Parcours réel : **demande de devis**. Ne jamais écrire vente, commande ou paiement en ligne.
- Aucun montant, délai chiffré, dimension ni stock : renvoyer vers la fiche ou la page.
- Origine de fabrication, garantie, certification, résistance au vent, zones d'intervention, avis, réalisations :
  non publiés sur le site, donc absents ici (`seo/context.md`).
- Identité de l'éditeur : renvoyer vers `/mentions-legales`, sans recopier dénomination ni adresse.
- Noms commerciaux des modèles (HelioSky, MoskiFold…) tels qu'affichés ; les URL gardent les anciens noms.
- Pas de `llms-full.txt`, pas de versions `.md`, pas d'ajout au sitemap, aucune règle robots modifiée.

## Entretien

- Un modèle ajouté, renommé ou retiré, une famille masquée, un guide publié : corriger la ligne concernée de
  `public/llms.txt` et `sources.md` dans une PR dédiée. Le catalogue vit en base : rien n'est régénéré seul.
- Contrôles du serveur, sans LLM, par le runner commun `tfn-seo` (requêtes publiques en lecture, le runner
  `heliostores-seo` n'est pas modifié) : chaque jour, disponibilité, type de contenu et format de `/llms.txt` ; chaque
  semaine, chaque lien répond 200, sans redirection ni noindex. Un échec réseau ne modifie rien : il est signalé.
- Aucune réécriture automatique : une évolution éditoriale ou juridique ambiguë reste à valider.

## Vérification manuelle

```bash
DATABASE_URL=postgres://u:p@127.0.0.1:1/x_test pnpm exec vitest run tests/unit/llms-txt.test.ts
curl -sSI https://heliostores.com/llms.txt               # 200, text/plain; charset=UTF-8, aucun Set-Cookie
curl -sS https://heliostores.com/llms.txt | sha256sum    # à comparer avec : sha256sum public/llms.txt
```

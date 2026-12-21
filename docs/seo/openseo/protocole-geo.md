# Protocole GEO — visibilité dans les moteurs d'IA

État au 2026-12-20 : **non mesuré**. Aucune réponse d'assistant d'IA n'a été collectée par cette mission (aucun
fournisseur configuré, aucun budget autorisé). Rien ci-dessous ne garantit une citation.

## Recommandations officielles vérifiées le 2026-12-20

- Google, [guide d'optimisation pour les fonctions d'IA générative](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide) :
  aucune exigence ni optimisation particulière pour AI Overviews / AI Mode ; la condition est d'être indexé et
  éligible à un extrait. Pas besoin de `llms.txt` ni de balisage spécial. Le trafic AI Overviews / AI Mode est compté
  dans le rapport Performances « Web » de Search Console ([blog Search Central, décembre 2026](https://developers.google.com/search/blog/2026/12/search-generative-ai-insights)).
  Contrôles : `nosnippet`, `data-nosnippet`, `max-snippet` ([contrôles](https://developers.google.com/search/docs/fundamentals/gen-ai-controls)).
- OpenAI, [robots d'exploration](https://developers.openai.com/api/docs/bots) et [FAQ éditeurs](https://help.openai.com/en/articles/12627856) :
  `OAI-SearchBot` décide de l'apparition dans la recherche ChatGPT (distinct de `GPTBot`, entraînement) ; ChatGPT
  ajoute `utm_source=chatgpt.com` aux liens.

Application à HELIOSTORES (vérifiée) : robots.txt n'exclut aucun robot d'IA ; les métadonnées sont dans le `<head>`
pour OAI-SearchBot, ClaudeBot, PerplexityBot… (B15) ; 37/37 pages indexées par Google ; `llms.txt` publié (sans effet
de classement documenté). Le suivi d'acquisition existant enregistre l'origine `utm_source` de chaque demande de
devis : une demande venant de ChatGPT apparaît comme `chatgpt.com` dans **Administration → Suivi par origine**. C'est
la seule mesure gratuite et réelle de l'effet commercial.

## Identité de l'entité (à garder cohérente)

| Élément | Valeur publique | Où |
|---|---|---|
| Marque | HELIOSTORES | partout |
| Contact | contact@heliostores.com, Villeneuve-d'Ascq | pied de page, `/contact`, JSON-LD |
| Entité juridique | THYSENS (JSON-LD `legalName`, `/confidentialite`) ; retirée des mentions légales le 2026-11-19 | **à arbitrer** (constat A10) |
| Produits | noms commerciaux Helio* / Moski* ; jamais les références fournisseur | fiches |
| Livraison | 4 à 7 semaines selon le lieu ; livraison et pose non comprises, chiffrées au devis | fiches, `/livraison-installation` |
| Zones de pose | **non établies** (« zones et conditions établies au devis ») | — |

À ne jamais écrire sans source : avis, notes, réalisations, garanties, performances, certifications, zones de pose,
disponibilité, prix autres que ceux du configurateur.

## Panel de mesure (quand un accès sera autorisé)

Réutiliser le panel figé de `seo/ai-prompts.md` (15 questions, 2026-11-16), complété pour la Belgique par 3 questions
datées (nouvelle version du panel) :
16. « Où acheter un store banne motorisé sur mesure en Belgique avec prix en ligne ? »
17. « Pergola bioclimatique sur mesure livrée en Belgique : quels sites proposent un configurateur ? »
18. « Screen zip extérieur pour baie vitrée : quelles marques en Belgique ? »

Pour chaque réponse, enregistrer : date et heure, moteur, modèle si affiché, pays et langue (FR/fr ou BE/fr), texte
de la question, réponse intégrale, présence de HELIOSTORES en **citation** (lien vers heliostores.com), **mention**
(nom sans lien) ou **absence**, sources citées, erreurs factuelles. Répéter chaque question 3 fois : les réponses
varient d'un essai à l'autre ; ne conclure que sur des écarts répétés.

Moyens possibles, à décider par le propriétaire :
- OpenSEO « AI visibility » (DataForSEO LLM) : `estimate_ai_visibility_cost` d'abord, puis `run_ai_visibility_check`
  avec `maxCostUsd` = estimation approuvée ;
- relevé manuel dans les interfaces grand public (gratuit, lent, non automatisable proprement) ;
- l'agent hebdomadaire existant (Claude, recherche web) : un seul moteur, résultat non généralisable.

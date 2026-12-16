# Sources de `/llms.txt` — heliostores.com

Vérification du **2026-12-15** sur la production (image `elios-solar/app:c05cc912729e`). Les 19 URL retenues
répondent 200 en HTTPS sans redirection, sans authentification ni cookie, avec `index, follow` et une canonique égale
à elle-même. L'exemple https://cables-solaires.com/llms.txt a répondu 403 depuis le serveur : format repris de
https://llmstxt.org/ uniquement.

## Affirmations

| Affirmation du fichier | Source publique |
|---|---|
| Pergolas, stores screens, stores bannes et moustiquaires sur mesure, configurés aux cotes | `/` (titre, accroche) |
| Pas de vente en ligne : chaque projet est établi sur devis, étudié par un conseiller | `/aide` § « Peut-on commander en ligne ? » et § Après la demande |
| Prix affichés = prix d'appel (« À partir de ») ; options et pose chiffrées au devis | `/`, fiches, `/accessoires`, `/livraison-installation` |
| Zones desservies confirmées par un conseiller | `/livraison-installation` |
| Certaines photographies sont des visuels fabricants, pas des réalisations | `/mentions-legales` § Propriété intellectuelle |
| Pergolas bioclimatiques HelioSky et HelioMax, pergola à toiture en toile HelioLux | titres de `/pergolas/malaga`, `/pergolas/marbella`, `/pergolas/sevilla` |
| Store screen extérieur HelioScreen, store de toiture pour véranda HelioRoof | titres de `/screens/helioscreen`, `/screens/helioroof-screen` |
| Stores bannes à coffre, semi-coffre ou sans coffre : HelioSun, HelioShade, HelioPro, HelioSquare | titre de `/stores-bannes` et des quatre fiches |
| Moustiquaires plissées (MoskiFold, MoskiFold 2), enroulable (MoskiUp), coulissante (MoskiSlide), cadre fixe (MoskiFix) | titres des cinq fiches |
| Options par modèle : télécommandes, domotique | `/accessoires` |
| Contenu des guides | `/guides` (résumés de chaque guide) |
| Seuils d'urbanisme « usuels », à vérifier en mairie | `/guides/autorisation-urbanisme`, `/aide` |
| Une configuration peut être jointe à la demande de devis | `/devis` |
| Pose professionnelle étudiée et chiffrée au devis | `/livraison-installation` |

## Volontairement omis

- Tout montant (prix d'appel TTC/HT), délai de livraison chiffré, dimensions : lisibles sur les pages.
- Origine de fabrication, garanties, certifications, résistance au vent, zones d'intervention, avis clients,
  réalisations : **non publiés** sur le site à cette date (recherche sur `/`, `/aide`, `/livraison-installation`,
  une fiche) ; rien n'est affirmé.
- Dénomination et adresse de l'éditeur : retirées des mentions légales à la demande du propriétaire (2026-11-19) ;
  le fichier renvoie vers `/mentions-legales`.
- `/configurateur` : `noindex, follow`, hors sitemap — cité seulement dans la description de `/devis`.
- Fiches produits une à une (14), `/cookies`, trois guides de choix : accessibles depuis les pages de famille et le
  sommaire des guides ; le fichier reste un guide choisi (19 liens).

## Écarts constatés

- Aucun fait contradictoire relevé entre les pages consultées.
- `seo/context.md` (2026-11-16) cite encore la dénomination de l'éditeur d'après les mentions légales d'alors : la
  page publique ne la porte plus.

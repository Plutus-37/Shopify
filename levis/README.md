# PLI — Levi's 501 Blanc (V1, concept)

Site « scrollytelling » pensé pour **ordinateur**. Aucune vidéo : tout est fait avec des images
et des transformations pilotées par le défilement.

## Ouvrir le site
1. Télécharger le dossier `levis/` (sur GitHub : branche `claude/levi-white-jeans-showcase-00nyhj`
   → bouton **Code → Download ZIP**, puis dézipper).
2. Double-cliquer sur `levis/index.html` (connexion internet nécessaire : police Archivo via Google Fonts, d3-geo via jsDelivr).
3. Faire défiler à la molette. Le bouton « Revoir » en fin de page rembobine tout.

## Les 6 scènes
| # | Scène | Ce qui se passe au scroll |
|---|-------|---------------------------|
| 01 | Ouverture | « LEVI'S » + slogan à gauche, logo PLI à droite. La slide tremble, se fissure. |
| 02 | La chute | La slide s'effondre en éclats. Le jean tombe du haut, une main le pince au vol. |
| 03 | L'enfilage | La main remonte le jean, le lâche, il tombe sur la mascotte cow-boy qui apparaît autour. |
| 04 | Sous tous les angles | Le cow-boy court vers la droite, la caméra va plus vite que lui. 4 schémas (face, dos, profil, détail) se dessinent. |
| 05 | Origine | Les 4 schémas se froissent en boule, filent comme une météorite sur l'Amérique. Point rouge à San Francisco, faisceau vers le ciel. |
| 06 | Fin | Titre final + mascotte. |

## Régler le rythme
Tout est dans `js/main.js`, objet `T` (en haut du fichier). Les valeurs sont en « hauteurs d'écran
défilées » : augmenter l'écart entre deux nombres = l'animation dure plus longtemps au scroll.
Les apparitions de texte sont dans `TXT`.

Astuce : dans la console du navigateur (F12), `PLI.go(7.3)` saute directement à un instant précis.

## Fichiers
- `index.html` — structure et textes
- `css/style.css` — mise en page, typo (Archivo, une seule famille)
- `js/main.js` — moteur des scènes
- `js/schematics.js` — schémas techniques du jean (SVG dessinés à la main) + boule froissée
- `img/` — jean détouré, main détourée, mascotte (debout + 2 poses de course générées avec Higgsfield)
- `js/world-mesh.js` — frontières du globe (Natural Earth 1:110m simplifié). d3-geo est chargé depuis jsDelivr

## Mentions
Concept non officiel, non affilié à Levi Strauss & Co. Le nom et la marque Levi's, ainsi que la photo
produit, appartiennent à leurs ayants droit : ne pas publier en ligne sans autorisation.
La mascotte est un personnage original (style bande dessinée franco-belge), pas Lucky Luke.
Police Archivo (Google Fonts) : SIL Open Font License. Carte : Natural Earth (domaine public).

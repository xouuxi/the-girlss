# The Girlss

Le site du magazine scolaire *The Girlss* : H&M et le greenwashing. À l'ouverture, une presse en 3D imprime la page que l'on va lire.

**En ligne : https://thegirls-delta.vercel.app**

Par Axelle Hertig, Aminatou Diallo et Neus Gumbau (projet scolaire TIP). Le site est en anglais, comme le magazine.

## Fonctionnement

- **L'ouverture** : la presse tourne, ralentit, puis la caméra se pose face à la page. Le site prend le relais sans décalage (« Skip » pour passer).
- **La lecture** : un défilement vertical qui reprend les pages du magazine, avec ses photos, ses collages et ses affiches.
- **Au milieu** : deux passages où la caméra recule depuis la page lue, suit la bande de papier dans la machine et se repose sur le chapitre suivant.
- **À la fin** : la dernière page est coupée, pliée et empilée au bout de la presse.
- **Press view** : on reprend la machine à la main, en glissant ou en défilant.

Avec l'option système « réduire les animations », l'ouverture et les passages sont désactivés.

## Sous le capot

### Technologies

| Partie | Technologies |
| --- | --- |
| Presse en 3D | WebGL2 écrit à la main, sans bibliothèque |
| Pages | HTML, CSS et JavaScript, sans framework |
| Fabrication des pages | Scripts Python |
| Hébergement | Vercel (fichiers statiques) |

### Du site au papier

La presse n'imprime pas des images préparées à l'avance. Le script parcourt la page affichée et la redessine dans un `canvas` : aplats, filets, photos, et le texte mot par mot, à l'endroit exact où le navigateur l'a posé. Extrait simplifié de `presse/presse.js` :

```js
for (const mot of texte.matchAll(/\S+/g)) {
  range.setStart(noeud, mot.index);
  range.setEnd(noeud, mot.index + mot[0].length);
  const [r] = range.getClientRects();   // la position réelle du mot à l'écran
  x.fillText(mot[0], r.left, base(r));
}
```

Ce canvas devient la texture de la bande de papier. Le site et le papier montrent donc la même chose.

### La presse

Aucun modèle 3D n'est importé : rouleaux, bâti, engrenages et papier sont construits par du code (`presse/moteur.js`).

- **Caméra** : quelques positions clés, reliées par une courbe. À la dernière, une unité de papier vaut un pixel de la page, ce qui rend le raccord invisible.
- **Flou de mouvement** : la texture est lue plusieurs fois le long de la bande, selon sa vitesse.
- **Profondeur de champ** : une seconde passe floute ce qui est loin du plan de mise au point.
- **Retour au plat** : les lumières et le flou s'effacent quand la caméra arrive face à la page.

### La charte

La même sur le site et sur le papier : **Instrument Serif** pour les titres, **Newsreader** pour lire, **DM Mono** pour les rubriques ; rose, menthe, olive et encre verte, les couleurs du magazine.

## Installation

Il suffit de servir le dossier :

```bash
python -m http.server 5181
```

Le site est alors sur http://localhost:5181/presse/.

Après un changement dans les pages du magazine (`pages.py`) ou dans la une (`presse.py`), reconstruire :

```bash
python presse.py
```

## Structure

```
presse/        la version en ligne
  index.html     générée par presse.py, à ne pas modifier à la main
  presse.js      l'ouverture, les passages, la fin, la Press view
  moteur.js      la machine en WebGL2
  presse.css     la charte et les mises en page
presse.py      construit la page : la une, puis les pages du magazine
pages.py       les mises en page reprises du magazine
signature/     la base dont part presse.py (styles et animations)
img/           les photos
index.html, ecole/, atelier/   les versions précédentes, non mises en ligne
```

`build.py`, `ecole.py`, `atelier.py` et `signature.py` partent du premier site, gardé dans un dossier voisin `../the-girlss` qui ne fait pas partie de ce dépôt.

## Déploiement

```bash
vercel deploy --prod
```

Le site ne se met pas à jour à chaque push : il faut lancer cette commande. `vercel.json` renvoie l'accueil vers `/presse/`, et `.vercelignore` limite l'envoi à `presse/`, `signature/` et `img/`.

## Droits

Projet scolaire, sans usage commercial. Les photos de mode et de campagnes appartiennent à leurs auteurs ; elles illustrent le magazine et ne sont pas réutilisables. Les sources des textes sont citées dans les pages.

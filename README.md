# The Girlss

Le site du magazine scolaire *The Girlss* : H&M et le greenwashing. À l'ouverture, une presse en 3D imprime la page que l'on va lire.

**En ligne : https://thegirls-delta.vercel.app**

Par Axelle Hertig, Aminatou Diallo et Neus Gumbau (projet scolaire TIP). Le site est en anglais, comme le magazine.

## Fonctionnement

- **L'ouverture** : la presse tourne, ralentit, puis la caméra se pose face à la page. Le site prend le relais sans décalage (« Skip » pour passer).
- **La lecture** : un défilement vertical qui reprend les pages du magazine, avec ses photos, ses grands titres et un sommaire en liste avec aperçu au survol.
- **Au milieu** : deux passages où la caméra recule depuis la page lue, suit la bande de papier dans la machine et se repose sur le chapitre suivant.
- **À la fin** : la dernière page est coupée, pliée et empilée au bout de la presse.
- **Press view** : on reprend la machine à la main, en glissant ou en défilant.

Avec l'option système « réduire les animations », l'ouverture et les passages sont désactivés.

## Sous le capot

### Technologies

| Partie | Technologies |
| --- | --- |
| Pages | React, TypeScript, Vite, Tailwind CSS v4 |
| Composants | Radix (fenêtre, curseur, cases, bascule) |
| Animations | Motion |
| État et chargement | Zustand, TanStack Query |
| Presse en 3D | WebGL2 écrit à la main, sans bibliothèque |
| Hébergement | Vercel (fichiers statiques) |

### Du site au papier

La presse n'imprime pas des images préparées à l'avance. Le script parcourt la page affichée et la redessine dans un `canvas` : aplats, filets, photos, et le texte mot par mot, à l'endroit exact où le navigateur l'a posé. Extrait simplifié de `web/src/press/photo.ts` :

```ts
for (const mot of texte.matchAll(/\S+/g)) {
  range.setStart(noeud, mot.index);
  range.setEnd(noeud, mot.index + mot[0].length);
  const [r] = range.getClientRects();   // la position réelle du mot à l'écran
  x.fillText(mot[0], r.left, base(r));
}
```

Ce canvas devient la texture de la bande de papier. Le site et le papier montrent donc la même chose.

### La presse

Aucun modèle 3D n'est importé : rouleaux, bâti, engrenages et papier sont construits par du code (`web/src/press/moteur.js`, gardé en JavaScript avec ses types dans `moteur.d.ts`).

- **Caméra** : quelques positions clés, reliées par une courbe. À la dernière, une unité de papier vaut un pixel de la page, ce qui rend le raccord invisible.
- **Flou de mouvement** : la texture est lue plusieurs fois le long de la bande, selon sa vitesse.
- **Profondeur de champ** : une seconde passe floute ce qui est loin du plan de mise au point.
- **Retour au plat** : les lumières et le flou s'effacent quand la caméra arrive face à la page.

### La charte

La même sur le site et sur le papier : **Instrument Serif** pour les titres, **Newsreader** pour lire, **DM Mono** pour les rubriques ; rose, menthe, olive et encre verte, les couleurs du magazine.

## Installation

Node.js 22 est requis.

```bash
npm install
npm run dev
```

Le site est alors sur http://localhost:5182.

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur local avec rechargement à chaud |
| `npm run build` | Vérifie les types et construit dans `dist/` |
| `npm run preview` | Sert la version construite |

## Structure

```
web/
  index.html
  public/img/     les photos
  src/
    App.tsx       l'ordre des pages
    pages/        le contenu du magazine, chapitre par chapitre
    ui/           les briques : feuille, titres, apparitions
    press/        la presse : moteur WebGL2, photo de la page, ouverture, passages, fin, Press view
    store.ts      l'état partagé (Zustand)
    styles.css    la charte (Tailwind)
```

Les autres dossiers et scripts Python à la racine sont les versions précédentes, qui ne sont plus mises en ligne.

## Déploiement

```bash
vercel deploy --prod
```

Le site ne se met pas à jour à chaque push : il faut lancer cette commande.

## Droits

Projet scolaire, sans usage commercial. Les photos de mode et de campagnes appartiennent à leurs auteurs ; elles illustrent le magazine et ne sont pas réutilisables. Les sources des textes sont citées dans les pages.

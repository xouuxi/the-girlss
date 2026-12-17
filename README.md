# The Girlss

The website of the school magazine *The Girlss*: H&M and greenwashing. On opening, a 3D printing press prints the page you are about to read.

**Live: https://thegirlss.vercel.app**

By Axelle Hertig, Aminatou Diallo and Neus Gumbau (TIP school project).

## How it works

- **The opening**: the press runs, slows down, then the camera settles facing the page. The site takes over without a jump ("Skip" to pass).
- **The reading**: the site reads like an investigation in eight questions, with large titles and a table of contents that previews each picture on hover.
- **In the middle**: twice, the camera pulls back from the page, follows the paper web through the machine and settles on the next chapter.
- **At the end**: the last page is cut, folded and stacked at the delivery end of the press.
- **Press view**: take over the machine by hand, by dragging or scrolling.

With the system setting "reduce motion", the opening and the passages are turned off.

## Under the hood

### Technologies

| Part | Technologies |
| --- | --- |
| Pages | React, TypeScript, Vite, Tailwind CSS v4 |
| Components | Radix (dialog, slider, checkbox, toggle) |
| Animations | Motion |
| State and loading | Zustand, TanStack Query |
| 3D press | Hand-written WebGL2, no library |
| Hosting | Vercel (static files) |

### From the site to the paper

The press does not print pre-made pictures. The script walks through the page on screen and redraws it into a `canvas`: flat colours, rules, photos, and the text word by word, exactly where the browser placed it. Simplified extract from `web/src/press/photo.ts`:

```ts
for (const word of raw.matchAll(/\S+/g)) {
  range.setStart(node, word.index);
  range.setEnd(node, word.index + word[0].length);
  const [r] = range.getClientRects();   // the real position of the word on screen
  x.fillText(word[0], r.left, baseline(r));
}
```

This canvas becomes the texture of the paper web, so the site and the paper show the same thing.

### The press

No 3D model is imported: rollers, frame, gears and paper are all built by code (`web/src/press/engine.js`, kept in JavaScript with its types in `engine.d.ts`).

- **Camera**: a few key positions joined by a curve. At the last one, one unit of paper equals one pixel of the page, which makes the handover invisible.
- **Motion blur**: the texture is sampled several times along the web, according to its speed.
- **Depth of field**: a second pass blurs what is far from the focal plane.
- **Back to flat**: lights and blur fade out as the camera arrives facing the page.

### Design system

The same on the site and on paper: **Instrument Serif** for titles, **Newsreader** for reading, **DM Mono** for labels; pink, mint, olive and green ink, the colours of the magazine.

## Installation

Node.js 22 is required.

```bash
npm install
npm run dev
```

The site is then on http://localhost:5182.

| Command | Purpose |
| --- | --- |
| `npm run dev` | Local server with hot reload |
| `npm run build` | Type-checks and builds into `dist/` |
| `npm run preview` | Serves the built version |

## Structure

```
web/
  index.html
  public/img/     the photos
  src/
    App.tsx       the order of the pages
    pages/        the magazine content, chapter by chapter
    ui/           the building blocks: sheet, titles, reveals, cursor
    press/        the press: WebGL2 engine, page photo, opening, passages, ending, press view
    store.ts      shared state (Zustand)
    styles.css    design tokens (Tailwind)
```

The other folders and Python scripts at the root are earlier versions, which are no longer deployed.

## Deployment

Every push to `main` is deployed to production by Vercel. Other branches get a preview address.

## Rights

School project, not for commercial use. The fashion and campaign photos belong to their authors; they illustrate the magazine and may not be reused. Sources are cited in the pages.

# EDA-Box site

Vite + React + TypeScript site, published to GitHub Pages at
https://subhankar-hub.github.io/eda-box/

```
npm install
npm run dev      # http://localhost:5173/eda-box/
npm test         # component and content-accuracy tests (Vitest)
npm run lint     # oxlint
npm run build    # type-check and build to dist/ (also writes dist/404.html)
```

## Layout

- `src/content/` holds the site text as typed data. The README, `bin/eda` and
  `lib/config.sh` are the source of truth; `src/content/content.test.ts` fails
  when the site drifts from them.
- `src/sections/` has one file per home-page section; `src/pages/` has Home and
  the Cookbook (`/cookbook`).
- `src/components/ui/` holds shared pieces: `CodeBlock`, `CopyButton`, `Icon`,
  `Section`, `RichText`.
- `src/styles/` holds the CSS: `tokens.css` (colors, type, spacing), then base,
  layout, components, home and docs.

## GitHub Pages

- `base: '/eda-box/'` in `vite.config.ts` and `BrowserRouter
  basename={import.meta.env.BASE_URL}` in `src/main.tsx` must stay in sync.
- `dist/404.html` is a copy of `index.html`, so a direct load of
  `/eda-box/cookbook` works.
- Files in `public/` are referenced with `/…` in CSS or `%BASE_URL%` in
  `index.html`; Vite adds the base.

## Screenshots

Checks five widths for horizontal overflow and saves full-page PNGs, using a
locally installed Chrome:

```
npm run build && npx vite preview --port 4180 --strictPort &
node scripts/screenshots.mjs http://localhost:4180/eda-box/ /tmp/eda-shots
```

## Credits

Fonts and the logo decision are recorded in `public/logos/CREDITS.md`.

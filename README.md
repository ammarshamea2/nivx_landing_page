# NIVX website

The site for [nivx.org](https://nivx.org): a statically exported Next.js app in Arabic (default, Syrian dialect) and English.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export to ./out
```

Pushing to `main` builds and deploys to nivx.org (see `.github/workflows/deploy.yml`).

## Where things live

| What | Where |
|---|---|
| All copy, both languages | `messages/ar.json`, `messages/en.json` (same keys in both) |
| WhatsApp number, social links | `lib/site-config.ts` |
| Products, their images and tech tags | `lib/products.ts` |
| Colors, type, buttons, motion | `app/globals.css` |
| Page sections | `components/sections/` |
| Hero demo (NIVX Store) | `components/ui/StoreDemo.tsx` |
| Logo intro animation | `components/ui/Preloader.tsx`, `components/ui/NIVXLogoAnimation.tsx` |

## Before going live

- Set the real WhatsApp number in `lib/site-config.ts` (`whatsappPhone`). The contact form and every WhatsApp button use it.
- Social links set to `#` stay hidden in the footer until they get a real URL.

## Design notes

- Three surfaces: `.on-ink` (black), `.on-paper` (off-white), `.on-red`. A section picks one and everything inside reads its colors from CSS variables.
- Fonts are self-hosted in `public/fonts` (Archivo for Latin, Alexandria for Arabic), so the site makes no third-party font requests.
- Layout uses logical properties (`start`/`end`), so one set of styles serves both right-to-left and left-to-right.

## What nivx.org serves

nivx.org publishes the static site in `site/`. Every push to `main` runs
`node scripts/build-site.mjs`, which writes a full Arabic page and a full English page,
and uploads the result. The Next.js app is kept in the repository but is not deployed.

- Text: `site/content/ar.json` and `site/content/en.json` (the same keys in both)
- Structure: `site/index.template.html`
- WhatsApp number, YouTube channel and social links: `site/config.json`. The number is digits only, with
  the country code. While it is empty the contact form tells visitors it is not active.

`robots.txt`, `sitemap.xml`, `llms.txt` and the structured data are generated from the same text.

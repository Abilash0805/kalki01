# Kalki Foundations website

Standalone React + Vite + TypeScript + Tailwind copy of the Kalki Foundations site
originally built in GoDaddy Airo.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # static site in dist/
```

## Where things live

| What | Where |
| --- | --- |
| All site text (nav, contact details, every page's copy) | `src/content/index.ts` (validated by `src/content/schemas.ts`) |
| Pages | `src/pages/*.tsx` (`/`, `/about`, `/services`, `/projects`, `/why-us`, `/contact`) |
| Header / footer | `src/layouts/parts/` |
| Image slots → files | `src/lib/media.ts`, files in `public/images/` |
| Other candidate images from the Airo media library | `public/media-library/` |
| Original Airo media registry (for reference) | `airo-media.json` |
| Theme colours, fonts | `src/styles/globals.css`, `tailwind.config.js` |

## Contact form

The Airo version posted to GoDaddy's Inbox backend. Here, set `VITE_CONTACT_ENDPOINT`
(see `.env.example`) to any JSON form endpoint, such as Formspree. If it is not set, submitting the
form opens the visitor's email app addressed to the site email.

## Deploying

`dist/` is a static single-page app. Configure your host to serve `index.html`
for unknown paths (SPA fallback), e.g. Netlify `_redirects`: `/* /index.html 200`,
or Vercel/Cloudflare Pages, which handle it automatically for SPAs.

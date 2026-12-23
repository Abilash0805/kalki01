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
| Questions and answers (also given to Google and AI assistants) | `src/content/faqs.ts` |
| Pages | `src/pages/*.tsx` (`/`, `/about`, `/services`, `/projects`, `/why-us`, `/contact`) |
| Header / footer | `src/layouts/parts/` |
| Image slots → files | `src/lib/media.ts`, files in `public/images/` |
| Other candidate images from the Airo media library (not deployed) | `media-library/` |
| Original Airo media registry (for reference) | `airo-media.json` |
| Theme colours, fonts | `src/styles/globals.css`, `tailwind.config.js` |

## Contact form (Formspree)

Enquiries from `/contact` are sent through [Formspree](https://formspree.io), which emails them to you.

1. Sign up at formspree.io and create a form. Set its email to the inbox that should get enquiries
   (e.g. kalkifoundationssales@gmail.com) and confirm that address when Formspree emails you.
2. Copy the form ID, the part after `/f/` in its endpoint (`https://formspree.io/f/xyzabcde` → `xyzabcde`).
3. Put it in `.env` (copy `.env.example`) for local runs, and add `VITE_FORMSPREE_FORM_ID` as an
   environment variable in your host's build settings (Netlify, Vercel, …). It's baked in at build time.
4. In Formspree's form settings, add your live domain under allowed domains.

The email arrives with the subject "Property Enquiry — Kalki Foundations" and the name, email, phone
and message. Replying to it replies to the visitor. Spam: the form keeps its hidden honeypot field, and
Formspree adds its own filtering.

If `VITE_FORMSPREE_FORM_ID` is not set, submitting the form opens the visitor's email app instead.

## Deploying to Vercel

`vercel.json` already sets the Vite build, the `dist` output and long caching for built assets.
The build writes each page as its own file (`dist/about/index.html` and so on), so `/about`, `/contact`
etc. work on reload.

1. vercel.com → **Add New… → Project** → import the `abilash85/Kalki` GitHub repo
   (pick the branch you deploy from as the Production Branch, or merge this branch into `main` first).
2. Leave the detected settings (Framework: Vite). Under **Environment Variables** add
   `VITE_FORMSPREE_FORM_ID` = your Formspree form ID.
3. **Deploy.** Every later push redeploys automatically. After changing an env var, redeploy so it's baked in.
4. **Domain:** Project → Settings → Domains → add your domain and set the DNS records Vercel shows
   at your registrar (GoDaddy, if the domain is there).
5. Add the final domain to the Formspree form's allowed domains.

## Picture credits

The materials, leaves and sky of the 3D site model (`public/images/home3d`) come from
[Poly Haven](https://polyhaven.com), released under CC0: free for commercial use, no attribution needed.

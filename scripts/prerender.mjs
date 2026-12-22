// Runs after `vite build`: writes each page's finished HTML plus robots.txt, sitemap.xml and llms.txt into dist/.
import { readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
import { build } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = path.join(root, 'dist');
const tmp = path.join(root, 'node_modules/.prerender');

await build({ root, logLevel: 'warn', build: { ssr: 'src/entry-server.tsx', outDir: tmp, emptyOutDir: true, copyPublicDir: false } });
const site = await import(pathToFileURL(path.join(tmp, 'entry-server.js')).href);

const template = await readFile(path.join(dist, 'index.html'), 'utf8');
// Without JavaScript nothing plays the entrance animations, so show their content straight away
const noscript = '<noscript><style>[style*="opacity:0"]{opacity:1!important}[style*="transform"]{transform:none!important}[style*="blur"]{filter:none!important}</style></noscript>';

for (const page of [...site.pages, site.notFound]) {
  const { html, head } = await site.render(page.path);
  const out = template
    .replace('<html lang="en">', '<html lang="en-IN">')
    .replace(/<title>.*?<\/title>/s, () => `${head}\n    ${noscript}`)
    .replace('<div id="app"></div>', () => `<div id="app">${html}</div>`);
  if (!out.includes('<h1') || !out.includes(page.title.replace(/&/g, '&amp;'))) throw new Error(`Prerendering ${page.path} went wrong`);
  await writeFile(path.join(dist, page.path === '/' ? 'index.html' : `${page.path.slice(1)}.html`), out);
}
await writeFile(path.join(dist, 'robots.txt'), site.robotsTxt());
await writeFile(path.join(dist, 'sitemap.xml'), site.sitemapXml());
await writeFile(path.join(dist, 'llms.txt'), site.llmsTxt());
await rm(tmp, { recursive: true, force: true });
console.log(`✓ prerendered ${site.pages.length} pages, 404, robots.txt, sitemap.xml and llms.txt`);

// Runs after `vite build`: writes each page's finished HTML plus robots.txt, sitemap.xml and llms.txt into dist/.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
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

// Tell the browser about files it would otherwise discover late: the font and, on wide screens,
// the opening's 3D code (on phones it would compete with the text and photo)
const manifest = JSON.parse(await readFile(path.join(dist, '.vite/manifest.json'), 'utf8'));
await rm(path.join(dist, '.vite'), { recursive: true });
const entry = Object.keys(manifest).find((k) => manifest[k].isEntry);
const font = (manifest[entry].assets ?? []).find((f) => /archivo-latin/.test(f));
if (!font) throw new Error('The main font was not found in the build');
const withImports = (key, seen = new Set()) => {
  if (key === entry || seen.has(key)) return seen;
  seen.add(key);
  (manifest[key].imports ?? []).forEach((k) => withImports(k, seen));
  return seen;
};
const hints = (scene) => [
  `<link rel="preload" href="/${font}" as="font" type="font/woff2" crossorigin />`,
  ...(scene ? [...withImports(`src/components/three/${scene}.ts`)].map((k) => `<link rel="modulepreload" href="/${manifest[k].file}" media="(min-width: 1024px)" fetchpriority="low" />`) : []),
].join('\n    ');

for (const page of [...site.pages, site.notFound]) {
  const { html, head } = await site.render(page.path);
  const out = template
    .replace('<html lang="en">', '<html lang="en-IN">')
    .replace(/<title>.*?<\/title>/s, () => `${head}\n    ${hints(page === site.notFound ? null : page.path === '/' ? 'LogoScene' : 'BlueprintScene')}\n    ${noscript}`)
    .replace('<div id="app"></div>', () => `<div id="app" data-page="${page === site.notFound ? '404' : page.path}">${html}</div>`);
  if (!out.includes('<h1') || !out.includes(page.title.replace(/&/g, '&amp;'))) throw new Error(`Prerendering ${page.path} went wrong`);
  // about/index.html is served at /about. The 404 page must be a plain file for the host to find it.
  const file = path.join(dist, page === site.notFound ? '404.html' : `${page.path.slice(1)}/index.html`);
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, out);
}
await writeFile(path.join(dist, 'robots.txt'), site.robotsTxt());
await writeFile(path.join(dist, 'sitemap.xml'), site.sitemapXml());
await writeFile(path.join(dist, 'llms.txt'), site.llmsTxt());
await rm(tmp, { recursive: true, force: true });
console.log(`✓ prerendered ${site.pages.length} pages, 404, robots.txt, sitemap.xml and llms.txt`);

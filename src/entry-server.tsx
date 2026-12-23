/** Renders pages to HTML at build time (scripts/prerender.mjs), so crawlers that don't run JavaScript can read them. */
import { HelmetProvider, type HelmetServerState } from '@dr.pogodin/react-helmet';
import { renderToString } from 'react-dom/server';
import { createStaticHandler, createStaticRouter, Outlet, StaticRouterProvider } from 'react-router';
import RootLayout from './layouts/RootLayout';
import * as content from './content';
import { schemas } from './content/schemas';
import { routes } from './routes';

// Stops the build if any text is missing or of the wrong kind
schemas.site.parse(content.site);
for (const [name, schema] of Object.entries(schemas.pages)) schema.parse(content.pages[name as keyof typeof content.pages]);

export { llmsTxt, notFound, pages, robotsTxt, sitemapXml } from './lib/seo';

const tree = [{ element: <RootLayout><Outlet /></RootLayout>, children: routes }];

export async function render(path: string) {
  const handler = createStaticHandler(tree);
  const context = await handler.query(new Request(`http://localhost${path}`));
  if (context instanceof Response) throw new Error(`Unexpected redirect at ${path}`);
  const helmet: { helmet?: HelmetServerState } = {};
  const html = renderToString(
    <HelmetProvider context={helmet}>
      <StaticRouterProvider router={createStaticRouter(handler.dataRoutes, context)} context={context} hydrate={false} />
    </HelmetProvider>,
  );
  const h = helmet.helmet;
  if (!h) throw new Error('No head tags were collected');
  return { html, head: [h.title, h.meta, h.link, h.script].map((t) => t.toString()).filter(Boolean).join('\n    ') };
}

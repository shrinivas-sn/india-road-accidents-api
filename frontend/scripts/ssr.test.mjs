import test from 'node:test';
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const FRONTEND = join(dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://india-road-accidents-api.vercel.app';

test('SSR renders every public route and 404 with one H1', async () => {
  const { render } = await import(pathToFileURL(join(FRONTEND, 'dist-ssr', 'entry-server.js')).href);
  const { GUIDES } = await import('../src/content/guidesData.js');
  assert.equal(GUIDES.length, 3);
  for (const route of ['/', '/docs', '/playground', '/guides', '/status', '/about', ...GUIDES.map((g) => `/guides/${g.id}`)]) {
    const html = render(route, SITE);
    assert.equal(html.split('<h1').length - 1, 1, `${route} must have one H1`);
    assert.ok(html.includes('India Road Accidents API'), `${route} missing brand header`);
  }
  assert.ok(render('/nonexistent-route', SITE).includes('Page not found'));
});

test('home shows the 2024 India figures and every state', async () => {
  const { render } = await import(pathToFileURL(join(FRONTEND, 'dist-ssr', 'entry-server.js')).href);
  const html = render('/', SITE);
  for (const figure of ['487,707', '177,175', '471,441', 'Uttar Pradesh']) assert.ok(html.includes(figure), figure);
  const table = html.slice(html.indexOf('<tbody'), html.indexOf('</tbody>'));
  assert.equal(table.split('<tr').length - 1, 37, 'India plus 36 places');
});

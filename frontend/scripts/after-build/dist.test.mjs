import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'dist');

test('built dist contains prerendered routes, 404, GEO files, and OpenAPI spec', () => {
  for (const rel of ['index.html', '404.html', 'docs/index.html', 'playground/index.html', 'guides/index.html',
    'status/index.html', 'about/index.html', 'robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt',
    'openapi.json', 'og-image.png'])
    assert.ok(existsSync(join(DIST, rel)), `Missing dist/${rel}`);
  const openapi = JSON.parse(readFileSync(join(DIST, 'openapi.json'), 'utf8'));
  for (const path of ['/v1/accidents', '/v1/causes', '/v1/road-users']) assert.ok(openapi.paths[path], path);
  const names = openapi.paths['/v1/accidents'].get.parameters.map((p) => p.name);
  assert.deepEqual(names, ['state', 'year']);
  const home = readFileSync(join(DIST, 'index.html'), 'utf8');
  assert.ok(home.includes('177,175'));
  assert.ok(home.includes('Uttar Pradesh'));
});

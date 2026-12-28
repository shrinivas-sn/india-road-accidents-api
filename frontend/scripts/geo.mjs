import { withMoreApis } from './more-apis.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { API_ENDPOINTS } from '../src/content/apiReference.js';
import { ATTRIBUTION, SITE_NAME } from '../src/content/site.js';

const CONTENT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content');
const IDENTITY = JSON.parse(readFileSync(join(CONTENT_DIR, 'identity.json'), 'utf8'));
const MANIFEST = JSON.parse(readFileSync(join(CONTENT_DIR, '..', '..', '..', 'api.json'), 'utf8'));

// The date the served data was saved, so the sitemap never carries an old fixed date.
const DATA_DATE = JSON.parse(readFileSync(join(CONTENT_DIR, '..', '..', '..', 'data', 'meta.json'), 'utf8')).latest_fetched_at.slice(0, 10);

export function buildLlmsTxt(...args) {
  return withMoreApis(baseLlmsTxt(...args));
}

function baseLlmsTxt(siteUrl) {
  const lines = [
    `# ${SITE_NAME}`,
    '',
    `> Keyless JSON REST API for road accidents, deaths and injuries in India, from official Ministry of Road Transport and Highways tables.`,
    '',
    `Base URL: ${siteUrl}`,
    `Attribution: ${ATTRIBUTION}`,
    '',
    '## Endpoints',
    ...API_ENDPOINTS.map((ep) => `- \`${ep.method} ${ep.path}\` — ${ep.summary}`),
    '',
    '## Example requests',
    ...MANIFEST.routes.filter((r) => r.kind === 'api').map((r) => `- ${siteUrl}${r.path}`),
    '',
    '## Machine-Readable Specs',
    `- OpenAPI 3.1: ${siteUrl}/openapi.json`,
    `- Full Agent Reference: ${siteUrl}/llms-full.txt`,
    `- Sitemap: ${siteUrl}/sitemap.xml`,
    '',
    '## About',
    `- About and contact: ${siteUrl}/about`,
    `- Maintainer: ${IDENTITY.person.name} (${IDENTITY.person.url})`,
    `- Source code: ${IDENTITY.project.repo}`,
    '',
  ];
  return lines.join('\n');
}

export function buildLlmsFullTxt(siteUrl) {
  const sections = API_ENDPOINTS.map(
    (ep) =>
      `### ${ep.method} ${ep.path}\n${ep.summary}\nParameters: ${ep.query}\n\n\`\`\`bash\ncurl -s "${siteUrl}${ep.example}"\n\`\`\``,
  );
  return [buildLlmsTxt(siteUrl), '## Detailed Reference', ...sections, ''].join('\n\n');
}

export function buildOpenApiSpec(siteUrl) {
  const paths = {};
  for (const ep of API_ENDPOINTS) {
    const openapiPath = ep.path.replace(/:([a-zA-Z0-9_]+)/g, '{$1}');
    const pathParams = [...ep.path.matchAll(/:([a-zA-Z0-9_]+)/g)].map((m) => ({
      name: m[1],
      in: 'path',
      required: true,
      schema: { type: 'string' },
    }));
    paths[openapiPath] = {
      get: {
        summary: ep.summary,
        ...(pathParams.length || ep.params
          ? {
              parameters: [
                ...pathParams,
                ...(ep.params ?? []).map((name) => ({ name, in: 'query', required: false, schema: { type: 'string' } })),
              ],
            }
          : {}),
        responses: {
          200: {
            description: 'Successful JSON envelope `{ success: true, data, meta }`',
          },
          400: { description: 'Validation error (`INVALID_PARAM`)' },
          404: { description: 'Resource or enum value not found' },
        },
      },
    };
  }
  return {
    openapi: '3.1.0',
    info: {
      title: SITE_NAME,
      version: '1.0.0',
      description: 'Keyless REST API over the Ministry of Road Transport and Highways road accident tables.',
      contact: {
        name: IDENTITY.person.name,
        url: `${siteUrl}/about#contact`,
        email: IDENTITY.contact.primaryEmail,
      },
    },
    servers: [{ url: siteUrl }],
    paths,
  };
}

export function buildSitemapXml(siteUrl, routes) {
  const urls = routes
    .map(
      (r) =>
        `  <url>\n    <loc>${siteUrl}${r === '/' ? '/' : r}</loc>\n    <lastmod>${DATA_DATE}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${r === '/' ? '1.0' : '0.8'}</priority>\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function writeSeoAndGeoFiles(distDir, siteUrl, routes) {
  writeFileSync(join(distDir, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`, 'utf8');
  writeFileSync(join(distDir, 'sitemap.xml'), buildSitemapXml(siteUrl, routes), 'utf8');
  writeFileSync(join(distDir, 'llms.txt'), buildLlmsTxt(siteUrl), 'utf8');
  writeFileSync(join(distDir, 'llms-full.txt'), buildLlmsFullTxt(siteUrl), 'utf8');
  writeFileSync(join(distDir, 'openapi.json'), `${JSON.stringify(buildOpenApiSpec(siteUrl), null, 2)}\n`, 'utf8');
}

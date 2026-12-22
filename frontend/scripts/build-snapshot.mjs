// Writes the small dataset the prerendered pages show, from data/*.json.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT_FILE = join(ROOT, 'frontend', 'src', 'generated', 'snapshot.json');
const load = (name) => JSON.parse(readFileSync(join(ROOT, 'data', `${name}.json`), 'utf8'));
const india2024 = (rows) => rows.filter((r) => r.year === 2024 && (r.state_slug ?? r.area_slug) === 'india');

const snapshot = {
  meta: load('meta'),
  states: load('states').map(({ slug, name }) => ({ slug, name })),
  cities: load('cities').map(({ slug, name }) => ({ slug, name })),
  accidents: load('accidents'),
  causes: india2024(load('causes')),
  timeOfDay: india2024(load('time-of-day')),
  roadUsers: india2024(load('road-users')),
};

mkdirSync(dirname(OUT_FILE), { recursive: true });
writeFileSync(OUT_FILE, `${JSON.stringify(snapshot)}\n`, 'utf8');
console.log(`Wrote ${OUT_FILE} (${snapshot.accidents.length} accident rows).`);

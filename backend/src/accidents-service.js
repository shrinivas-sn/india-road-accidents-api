'use strict';

// Filters the committed data/*.json files. All cleaning happens in ingest/build.js.
const fs = require('node:fs');
const path = require('node:path');

const DATA_DIR = path.resolve(__dirname, '..', '..', 'data');
const SOURCE_NAME = 'Ministry of Road Transport and Highways via data.gov.in';

const NO_2023 =
  'The 2023 breakdown tables on data.gov.in do not contain road accident data, so this API does not serve them. ' +
  'Yearly totals for 2023 are in /v1/accidents.';
const STATE_CAUSES_2022 =
  'State-wise causes are published for 2022 only. National causes cover 2020 to 2024, and city causes 2022 and 2024.';

const NOTE_LADAKH = 'Ladakh figures for 2019 and 2020 are counted inside Jammu and Kashmir, so Ladakh shows null.';
const NOTE_MERGED =
  'The 2019 figure for Dadra and Nagar Haveli and Daman and Diu is the sum of two union territories, so it has no rate.';
const NOTE_ROAD_USERS =
  'The 2022 road-user table covers 5 of 9 categories. killed_not_broken_down counts the deaths outside the rows.';
const MERGED_SLUG = 'dadra-and-nagar-haveli-and-daman-and-diu';

class ApiError extends Error {
  constructor(status, code, message, extra = {}) {
    super(message);
    Object.assign(this, { status, code, extra });
  }
}

const invalid = (message) => new ApiError(400, 'INVALID_PARAM', message);
// Slug, name and alias all match, ignoring case, extra spaces and "-" versus space.
const key = (value) => value.toLowerCase().replace(/[-\s]+/g, ' ').trim();

function lookup(entries) {
  const map = new Map();
  for (const e of entries) for (const name of [e.slug, e.name, ...(e.aliases ?? [])]) map.set(key(name), e.slug);
  return map;
}

function createAccidentsService({ dataDir = DATA_DIR } = {}) {
  const load = (name) => JSON.parse(fs.readFileSync(path.join(dataDir, `${name}.json`), 'utf8'));
  const data = Object.fromEntries(
    ['states', 'cities', 'accidents', 'national', 'causes', 'time-of-day', 'months', 'road-users', 'meta'].map((n) => [
      n,
      load(n),
    ]),
  );
  const { availability } = data.meta;

  const stateKeys = lookup([{ slug: 'india', name: 'India' }, ...data.states]);
  const cityKeys = lookup(data.cities);
  const named = (entries) => lookup(entries.map(([slug, name]) => ({ slug, name })));
  const causeKeys = named(data.causes.map((r) => [r.cause, r.cause_label]));
  const userKeys = named(data['road-users'].map((r) => [r.road_user, r.road_user_label]));

  function param(query, name) {
    const value = query[name];
    if (value === undefined || value === '') return undefined;
    if (typeof value !== 'string') throw invalid(`Give ${name} only once.`);
    return value;
  }

  function choice(query, name, keys, code, { all = false } = {}) {
    const value = param(query, name);
    if (value === undefined) return undefined;
    if (all && key(value) === 'all') return 'all';
    const slug = keys.get(key(value));
    if (slug) return slug;
    const valid = [...new Set(keys.values())];
    throw new ApiError(404, code, `Unknown ${name}. See valid_values.`, {
      valid_values: all ? ['all', ...valid] : valid,
    });
  }

  function integer(query, name, pattern, message) {
    const value = param(query, name);
    if (value === undefined) return undefined;
    if (!pattern.test(value)) throw invalid(message);
    return Number(value);
  }
  const yearParam = (query, name = 'year') => integer(query, name, /^\d{4}$/, `${name} must be a four-digit year.`);

  function checkYear(year, years, message) {
    if (year === undefined || years.includes(year)) return;
    throw new ApiError(404, 'YEAR_NOT_AVAILABLE', message ?? `No data for ${year} here.`, { available_years: years });
  }
  const breakdownMessage = (year) => (year === 2023 ? NO_2023 : undefined);

  const state = (query) => choice(query, 'state', stateKeys, 'UNKNOWN_STATE', { all: true }) ?? 'india';
  const inState = (wanted) => (row) => (wanted === 'all' ? row.state_slug !== 'india' : row.state_slug === wanted);

  // Keeps only the filters that were used, for meta.
  const used = (filters) => Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined));

  function result(rows, filters, years, extra = {}) {
    return { rows, meta: { ...used(filters), available_years: years, notes: [], ...extra } };
  }

  // The plain state and year endpoints: time of day, months and road users.
  function breakdown(name, query, more = {}) {
    const wanted = state(query);
    const year = yearParam(query);
    const years = availability[name];
    checkYear(year, years, breakdownMessage(year));
    const rows = data[name].filter(
      (r) =>
        inState(wanted)(r) &&
        (year === undefined || r.year === year) &&
        Object.entries(more).every(([field, v]) => v === undefined || r[field] === v),
    );
    return { wanted, year, years, rows };
  }

  return {
    meta: data.meta,

    states: () => result(data.states, {}, availability.accidents),

    cities(query) {
      const wanted = choice(query, 'state', stateKeys, 'UNKNOWN_STATE', { all: true });
      const rows = data.cities.filter((c) => !wanted || wanted === 'all' || wanted === 'india' || c.state_slug === wanted);
      return result(rows, { state: wanted }, availability.accidents);
    },

    accidents(query) {
      const wanted = state(query);
      const year = yearParam(query);
      checkYear(year, availability.accidents);
      const rows = data.accidents.filter((r) => inState(wanted)(r) && (year === undefined || r.year === year));
      const notes = [];
      if (rows.some((r) => ['ladakh', 'jammu-and-kashmir'].includes(r.state_slug) && r.year <= 2020))
        notes.push(NOTE_LADAKH);
      if (rows.some((r) => r.state_slug === MERGED_SLUG && r.year === 2019)) notes.push(NOTE_MERGED);
      return result(rows, { state: wanted, year }, availability.accidents, { notes });
    },

    national(query) {
      const from = yearParam(query, 'from');
      const to = yearParam(query, 'to');
      if (from !== undefined && to !== undefined && from > to) throw invalid('from must not be after to.');
      const rows = data.national.filter((r) => (from === undefined || r.year >= from) && (to === undefined || r.year <= to));
      return result(rows, { from, to }, availability.national);
    },

    causes(query) {
      if (param(query, 'state') !== undefined && param(query, 'city') !== undefined)
        throw invalid('Use either state or city, not both.');
      const city = choice(query, 'city', cityKeys, 'UNKNOWN_CITY', { all: true });
      const wanted = city === undefined ? state(query) : undefined;
      const cause = choice(query, 'cause', causeKeys, 'UNKNOWN_CAUSE');
      const year = yearParam(query);
      const area = city !== undefined ? 'city' : wanted === 'india' ? 'india' : 'state';
      const years = availability.causes[area];
      let message;
      if (area !== 'india') message = breakdownMessage(year) ?? (area === 'state' ? STATE_CAUSES_2022 : undefined);
      checkYear(year, years, message);
      const slug = city ?? wanted;
      const rows = data.causes.filter(
        (r) =>
          r.area_type === area &&
          (slug === 'all' || r.area_slug === slug) &&
          (year === undefined || r.year === year) &&
          (cause === undefined || r.cause === cause),
      );
      return result(rows, { state: wanted, city, year, cause }, years);
    },

    timeOfDay(query) {
      const { wanted, year, years, rows } = breakdown('time-of-day', query);
      return result(rows, { state: wanted, year }, years);
    },

    months(query) {
      const month = integer(query, 'month', /^([1-9]|1[0-2])$/, 'month must be a number from 1 to 12.');
      const { wanted, year, years, rows } = breakdown('months', query, { month });
      return result(rows, { state: wanted, year, month }, years);
    },

    roadUsers(query) {
      const road_user = choice(query, 'road_user', userKeys, 'UNKNOWN_ROAD_USER');
      const { wanted, year, years, rows } = breakdown('road-users', query, { road_user });
      const extra = {};
      if (year === undefined || year === 2022) {
        const sum = (list) => list.reduce((s, r) => s + r.killed, 0);
        const places = (r) => r.year === 2022 && inState(wanted)(r);
        // Counted against every category shown for 2022, whatever road_user filter is used.
        extra.complete = false;
        extra.killed_not_broken_down = sum(data.accidents.filter(places)) - sum(data['road-users'].filter(places));
        extra.notes = [NOTE_ROAD_USERS];
      }
      return result(rows, { state: wanted, year, road_user }, years, extra);
    },
  };
}

module.exports = { ApiError, SOURCE_NAME, createAccidentsService };

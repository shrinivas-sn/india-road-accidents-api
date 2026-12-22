// Turns the guarded source tables into data/*.json. No network; the same output every run.
const fs = require("node:fs")
const path = require("node:path")
const tables = require("./tables")
const { guard, loadSource, toNumber } = require("./guard")
const P = require("./places")

const DATA_DIR = path.join(__dirname, "..", "data")
// Written by fetch.js when it replaces the source tables.
const FETCHED_AT = require("./fetched.json").fetched_at
const ATTRIBUTION =
  "Data: Ministry of Road Transport and Highways, Government of India, via data.gov.in, under the Government Open Data License - India."

const CAUSES = [
  ["over-speeding", "Over-speeding", "over_speeding"],
  ["drunken-driving", "Drunken driving (alcohol and drugs)", "drunken_driving"],
  ["wrong-side-driving", "Driving on wrong side or lane indiscipline", "driving_on_wrong_side"],
  ["jumping-red-light", "Jumping red light", "jumping_red_light"],
  ["mobile-phone-use", "Use of mobile phone", "use_of_mobile_phone"],
  ["others", "Others", "others"],
]
const ROAD_USERS = [
  ["pedestrian", "Pedestrians", "pedestrian"],
  ["bicycle", "Bicycles", "bicycles"],
  ["two-wheeler", "Two-wheelers", "two_wheelers"],
  ["auto-rickshaw", "Auto-rickshaws", "auto_rickshaws"],
  ["car-taxi-van-lmv", "Cars, taxis, vans and light motor vehicles", "cars__"],
  ["truck", "Trucks and lorries", "trucks_lorries"],
  ["bus", "Buses", "buses"],
  ["other-non-motorised", "Other non-motorised, including e-rickshaw", "other_non_motor"],
  ["others", "Others", "others"],
]
const SLOTS = [
  ["06-09", "day", "_06_900"], ["09-12", "day", "_09_1200"], ["12-15", "day", "_12_1500"],
  ["15-18", "day", "_15_1800"], ["18-21", "night", "_18_2100"], ["21-24", "night", "_21_2400"],
  ["00-03", "night", "_00_300"], ["03-06", "night", "_03_600"], ["unknown", null, "unknown_time"],
]
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
]

function build() {
  const source = loadSource()
  for (const spec of tables) guard(spec, source[spec.id])
  const specs = (family) => tables.filter((t) => t.family === family)
  const one = (family, year) => specs(family).find((t) => t.years.includes(year))
  const records = (spec) => source[spec.id].records

  // { place name: row } for one state table and year, with cleaning rules 5 and 6 applied.
  function stateRows(spec, year) {
    const out = new Map()
    for (const row of records(spec)) {
      let name = row[spec.place_column]
      if (name === "Total") name = "India"
      else if (name === "Orissa") name = "Odisha"
      else if (name === "Dadra and Nagar Haveli") name = P.MERGED_UT
      else if (name === "Daman and Diu") continue
      out.set(name, row)
    }
    return out
  }
  // The separate Daman and Diu row, needed only where it is not yet inside the merged figure.
  const damanRow = (spec) => records(spec).find((r) => r[spec.place_column] === "Daman and Diu")

  const stateNames = stateRows(one("accidents", 2024), 2024)
  stateNames.delete("India")
  const places = ["India", ...[...stateNames.keys()].sort()]
  const placeFields = (name) => ({ state: name, state_slug: P.slug(name) })

  const states = places.slice(1).map((name) => ({
    slug: P.slug(name),
    name,
    type: P.UNION_TERRITORIES.has(name) ? "ut" : "state",
    aliases: P.STATE_ALIASES[name] ?? [],
  }))
  const cities = Object.entries(P.CITIES_BY_STATE)
    .flatMap(([state, names]) =>
      names.map((name) => ({
        slug: P.slug(name), name, state, state_slug: P.slug(state), aliases: P.CITY_ALIASES[name] ?? [],
      })),
    )
    .sort((a, b) => a.name.localeCompare(b.name, "en"))

  // accidents.json
  const measures = ["accidents", "fatal", "killed", "injured"]
  const accidents = []
  for (let year = 2019; year <= 2024; year++) {
    const found = Object.fromEntries(
      measures.map((family) => {
        const spec = one(family, year)
        const count = spec.columns.find((c) => new RegExp(`(during_+|^_)${year}(___number)?$`).test(c))
        const rate = spec.columns.find((c) => new RegExp(`per_lakh_population___${year}$`).test(c))
        return [family, { spec, count, rate, rows: stateRows(spec, year) }]
      }),
    )
    for (const name of places) {
      const row = { ...placeFields(name), year }
      const addDaman = name === P.MERGED_UT && year === 2019
      for (const family of measures) {
        const { spec, count, rows } = found[family]
        let value = toNumber(rows.get(name)[count])
        if (addDaman) value += toNumber(damanRow(spec)[count])
        row[family === "fatal" ? "fatal_accidents" : family] = value
      }
      for (const family of ["accidents", "killed", "injured"]) {
        const { rate, rows } = found[family]
        row[`${family}_per_lakh`] = addDaman ? null : toNumber(rows.get(name)[rate])
      }
      accidents.push(row)
    }
  }

  // national.json
  const history = specs("national-history")[0]
  const national = records(history)
    .filter((r) => /^\d{4}$/.test(r.years))
    .map((r) => {
      const v = (column) => toNumber(r[column])
      const row = {
        year: Number(r.years),
        accidents: v("total_number_of_road_accidents__in_numbers_"),
        killed: v("total_number_of_persons_killed__in_numbers_"),
        injured: v("total_number_of_persons_injured__in_numbers_"),
        population_thousands: v("population_of_india__in_thousands_"),
        registered_vehicles_thousands: v("total_number_of_registered_motor_vehicles__in_thousands_"),
        road_length_km: v("road_length__in_kms_"),
      }
      for (const [key, word] of [["accidents", "accidents"], ["killed", "persons_killed"], ["injured", "persons_injured"]]) {
        row[`${key}_per_lakh`] = v(`number_of_${word}_per_lakh_population`)
        row[`${key}_per_10k_vehicles`] = v(`number_of_${word}_per_ten_thousand_vehicles`)
        row[`${key}_per_10k_km`] = v(`number_of_${word}_per_ten_thousand_kms_of_roads`)
      }
      return row
    })

  // causes.json
  const causeValues = (spec, row, prefix) => {
    const get = (ending) => {
      const column = spec.columns.find((c) => c.startsWith(prefix) && new RegExp(`___${ending}(___number)?$`).test(c))
      return toNumber(row[column])
    }
    return {
      accidents: get("number_of_accidents"),
      killed: get("persons_killed"),
      grievously_injured: get("persons_injured___grievously_injured"),
      minor_injured: get("persons_injured___minor_injury"),
      injured: get("persons_injured___total_injured"),
    }
  }
  const causes = []
  const addCause = (area_type, area, year, [cause, cause_label], values) =>
    causes.push({ area_type, area, area_slug: P.slug(area), year, cause, cause_label, ...values })

  const nationalSpec = specs("national-causes")[0]
  const stateSpec = specs("state-causes")[0]
  const stateCauseRows = stateRows(stateSpec, 2022)
  for (const year of nationalSpec.years) {
    // The six causes are the first six rows, in the order of CAUSES; the guard pins the row count.
    CAUSES.forEach((cause, i) => {
      const row = records(nationalSpec)[i]
      const injured =
        year === 2022
          ? causeValues(stateSpec, stateCauseRows.get("India"), cause[2])
          : { grievously_injured: null, minor_injured: null, injured: null }
      addCause("india", "India", year, cause, {
        accidents: toNumber(row[`_${year}___accidents`]),
        killed: toNumber(row[`_${year}___fatalities`]),
        grievously_injured: injured.grievously_injured,
        minor_injured: injured.minor_injured,
        injured: injured.injured,
      })
    })
  }
  for (const name of places.slice(1))
    for (const cause of CAUSES)
      addCause("state", name, 2022, cause, causeValues(stateSpec, stateCauseRows.get(name), cause[2]))
  for (const spec of specs("city-causes")) {
    const rows = new Map(
      records(spec)
        .filter((r) => r[spec.place_column] !== "Total")
        .map((r) => [P.CITY_SPELLINGS[r[spec.place_column]] ?? r[spec.place_column], r]),
    )
    for (const city of cities) {
      if (!rows.has(city.name)) throw new Error(`${spec.id}: no row for city ${city.name}`)
      for (const cause of CAUSES)
        addCause("city", city.name, spec.years[0], cause, causeValues(spec, rows.get(city.name), cause[2]))
    }
  }

  // time-of-day.json, months.json, road-users.json
  const timeOfDay = []
  const months = []
  const roadUsers = []
  for (const year of [2022, 2024]) {
    const slotSpec = one("time-of-day", year)
    const slotRows = stateRows(slotSpec, year)
    const monthSpec = one("months", year)
    const monthRows = stateRows(monthSpec, year)
    const userSpec = one("road-users", year)
    const userRows = stateRows(userSpec, year)
    for (const name of places) {
      for (const [slot, part, prefix] of SLOTS) {
        const column = slotSpec.columns.find((c) => c.startsWith(prefix))
        timeOfDay.push({ ...placeFields(name), year, slot, part, accidents: toNumber(slotRows.get(name)[column]) })
      }
      MONTHS.forEach((month_name, i) => {
        const v = (field) => toNumber(monthRows.get(name)[`${month_name.toLowerCase()}___${field}`])
        months.push({
          ...placeFields(name), year, month: i + 1, month_name,
          accidents: v("total_accidents"),
          fatal_accidents: v("fatal_accidents"),
          killed: v("persons_killed"),
          grievously_injured: v("persons_injured___grievously_injured"),
          minor_injured: v("persons_injured___minor_injury"),
          injured: v("persons_injured___total_injured"),
        })
      })
      for (const [road_user, road_user_label, prefix] of ROAD_USERS) {
        const column = (sex) => userSpec.columns.find((c) => c.startsWith(prefix) && c.endsWith(`___${sex}`))
        if (!column("total")) continue
        const v = (sex) => toNumber(userRows.get(name)[column(sex)])
        roadUsers.push({
          ...placeFields(name), year, road_user, road_user_label,
          male: v("male"), female: v("female"), killed: v("total"),
        })
      }
    }
  }

  const data = {
    states, cities, accidents, national, causes,
    "time-of-day": timeOfDay, months, "road-users": roadUsers,
  }
  data.meta = {
    attribution: ATTRIBUTION,
    source_url: "https://www.data.gov.in/ministrydepartment/Ministry%20of%20Road%20Transport%20and%20Highways",
    license: "Government Open Data License - India (GODL), https://www.data.gov.in/Godl",
    latest_fetched_at: FETCHED_AT,
    counts: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, v.length])),
    availability: {
      accidents: [2019, 2020, 2021, 2022, 2023, 2024],
      national: national.map((r) => r.year),
      causes: { india: nationalSpec.years, state: [2022], city: [2022, 2024] },
      "time-of-day": [2022, 2024],
      months: [2022, 2024],
      "road-users": [2022, 2024],
    },
    sources: tables.map((t) => ({ id: t.id, title: source[t.id].title, updated: source[t.id].updated })),
  }
  return data
}

// One row per line keeps diffs readable.
const toJson = (value) =>
  Array.isArray(value)
    ? `[\n${value.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`
    : `${JSON.stringify(value, null, 2)}\n`

if (require.main === module) {
  const data = build()
  fs.mkdirSync(DATA_DIR, { recursive: true })
  for (const [name, value] of Object.entries(data))
    fs.writeFileSync(path.join(DATA_DIR, `${name}.json`), toJson(value))
  for (const [name, count] of Object.entries(data.meta.counts)) console.log(`${name}: ${count}`)
}

module.exports = { build }

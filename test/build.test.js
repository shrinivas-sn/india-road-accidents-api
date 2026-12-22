const test = require("node:test")
const assert = require("node:assert/strict")
const { build } = require("../ingest/build")

const d = build()
const year = (state, y) => d.accidents.find((r) => r.state_slug === state && r.year === y)
const pick = (rows, want) => rows.find((r) => Object.entries(want).every(([k, v]) => r[k] === v))
const sum = (rows, key) => rows.reduce((s, r) => s + (r[key] ?? 0), 0)
const has = (row, want) => assert.deepEqual(Object.fromEntries(Object.keys(want).map((k) => [k, row[k]])), want)

test("row counts", () => {
  const counts = Object.fromEntries(Object.entries(d).filter(([, v]) => Array.isArray(v)).map(([k, v]) => [k, v.length]))
  assert.deepEqual(counts, {
    states: 36, cities: 50, accidents: 222, national: 33, causes: 846,
    "time-of-day": 666, months: 888, "road-users": 518,
  })
})

test("published truths T1-T5", () => {
  has(year("india", 2022), { accidents: 461312, killed: 168491, injured: 443366 })
  has(year("india", 2024), { accidents: 487707, killed: 177175 })
  has(year("tamil-nadu", 2023), { accidents: 67213 })
  has(year("uttar-pradesh", 2023), { killed: 23652 })
  has(year("uttar-pradesh", 2024), { killed: 24118 })
  has(year("tamil-nadu", 2024), { accidents: 67526, killed: 18449 })
})

test("yearly totals M1-M6", () => {
  has(year("india", 2023), { accidents: 480583, fatal_accidents: 160509, killed: 172890, injured: 462825,
    accidents_per_lakh: 34.6, killed_per_lakh: 12.5, injured_per_lakh: 33.3 })
  has(year("india", 2019), { accidents: 456959, killed: 158984 })
  has(year("india", 2020), { accidents: 372181, killed: 138383 })
  has(year("karnataka", 2023), { accidents: 43440, fatal_accidents: 11603, killed: 12321, injured: 52547,
    accidents_per_lakh: 64.2, killed_per_lakh: 18.2, injured_per_lakh: 77.6 })
  has(year("lakshadweep", 2024), { accidents: 0, fatal_accidents: 0, killed: 0, injured: 0 })
  const merged = "dadra-and-nagar-haveli-and-daman-and-diu"
  has(year(merged, 2019), { accidents: 137, killed: 77, injured: 179, fatal_accidents: 71,
    accidents_per_lakh: null, killed_per_lakh: null, injured_per_lakh: null })
  has(year(merged, 2020), { accidents: 100, killed: 64, injured: 119, fatal_accidents: 61 })
  has(year(merged, 2024), { accidents: 152, killed: 95, injured: 136, fatal_accidents: 88 })
  has(year("ladakh", 2019), { accidents: null, killed: null })
  has(year("ladakh", 2020), { accidents: null, killed: null })
  has(year("ladakh", 2021), { accidents: 236, killed: 56 })
})

test("breakdowns M7-M14", () => {
  has(pick(d.months, { state_slug: "karnataka", year: 2024, month: 8 }), { accidents: 3321, fatal_accidents: 840,
    killed: 885, grievously_injured: 2278, minor_injured: 1783, injured: 4061 })
  const slots = d["time-of-day"].filter((r) => r.state_slug === "karnataka" && r.year === 2024)
  has(pick(slots, { slot: "18-21" }), { accidents: 9285, part: "night" })
  has(pick(slots, { slot: "unknown" }), { accidents: 0, part: null })
  assert.equal(sum(slots, "accidents"), 43062)
  has(pick(d.causes, { area_slug: "karnataka", year: 2022, cause: "over-speeding" }),
    { accidents: 35550, killed: 10723, injured: 42135 })
  has(pick(d.causes, { area_type: "city", area_slug: "bengaluru", year: 2024, cause: "over-speeding" }),
    { accidents: 4290, killed: 776 })
  has(pick(d.causes, { area_type: "city", area_slug: "bengaluru", year: 2024, cause: "drunken-driving" }),
    { accidents: 129, killed: 45 })
  has(pick(d.causes, { area_type: "india", year: 2023, cause: "mobile-phone-use" }), { accidents: 7122, killed: 2884 })
  has(pick(d["road-users"], { state_slug: "karnataka", year: 2024, road_user: "two-wheeler" }),
    { male: 5163, female: 537, killed: 5700 })
  has(pick(d["road-users"], { state_slug: "odisha", year: 2022, road_user: "pedestrian" }), { killed: 800 })
  has(pick(d["road-users"], { state_slug: "odisha", year: 2024, road_user: "pedestrian" }), { killed: 735 })
  has(pick(d.national, { year: 1970 }), { accidents: 114100, killed: 14500, injured: 70100 })
})

test("months, slots and causes add up to the yearly accidents; road users to the deaths", () => {
  for (const place of [...d.states.map((s) => s.slug), "india"])
    for (const y of [2022, 2024]) {
      const total = year(place, y)
      const rows = (name) => d[name].filter((r) => r.state_slug === place && r.year === y)
      assert.equal(sum(rows("months"), "accidents"), total.accidents, `months ${place} ${y}`)
      assert.equal(sum(rows("time-of-day"), "accidents"), total.accidents, `slots ${place} ${y}`)
      if (y === 2022) assert.equal(sum(d.causes.filter((r) => r.area_slug === place && r.area_type !== "city" && r.year === y), "accidents"), total.accidents, `causes ${place}`)
      if (y === 2024) assert.equal(sum(rows("road-users"), "killed"), total.killed, `road users ${place}`)
    }
})

test("no source spellings or Total rows are published", () => {
  const names = JSON.stringify(d, (key, value) => (key === "aliases" || key === "sources" ? undefined : value))
  for (const bad of ['"Total"', '"Orissa"', '"Daman and Diu"', '"Dadra and Nagar Haveli"', "Vizaq", "Khozikode"])
    assert.ok(!names.includes(bad), bad)
})

const test = require("node:test")
const assert = require("node:assert/strict")
const { createApp } = require("../src/app")

let server, base
test.before(async () => {
  const { app } = createApp({ rateLimit: false, quiet: true })
  server = app.listen(0)
  await new Promise((done) => server.once("listening", done))
  base = `http://127.0.0.1:${server.address().port}`
})
test.after(() => server.close())

const get = async (path, headers) => {
  const res = await fetch(base + path, { headers: { accept: "application/json", ...headers } })
  return { status: res.status, headers: res.headers, body: await res.json() }
}
const ok = async (path) => {
  const r = await get(path)
  assert.equal(r.status, 200, `${path}: ${JSON.stringify(r.body)}`)
  assert.equal(r.body.success, true)
  return r.body
}
const fails = async (path, status, code) => {
  const r = await get(path)
  assert.equal(r.status, status, path)
  assert.equal(r.body.success, false)
  assert.equal(r.body.error.code, code, path)
  return r.body.error
}
const pick = (rows, want) => rows.find((r) => Object.entries(want).every(([k, v]) => r[k] === v))

test("envelope and meta", async () => {
  const b = await ok("/v1/accidents?state=karnataka&year=2023")
  assert.equal(b.meta.count, 1)
  assert.equal(b.meta.state, "karnataka")
  assert.equal(b.meta.year, 2023)
  assert.deepEqual(b.meta.available_years, [2019, 2020, 2021, 2022, 2023, 2024])
  for (const key of ["attribution", "source", "source_url", "license", "latest_fetched_at"]) assert.ok(b.meta[key], key)
  assert.deepEqual(b.meta.notes, [])
  assert.equal(b.data[0].killed, 12321)
})

test("published truths T1-T5", async () => {
  assert.equal((await ok("/v1/accidents?year=2022")).data[0].killed, 168491)
  assert.equal((await ok("/v1/accidents?year=2024")).data[0].accidents, 487707)
  assert.equal((await ok("/v1/accidents?state=tamil-nadu&year=2023")).data[0].accidents, 67213)
  assert.equal((await ok("/v1/accidents?state=Uttar%20Pradesh&year=2023")).data[0].killed, 23652)
  assert.equal((await ok("/v1/accidents?state=uttar-pradesh&year=2024")).data[0].killed, 24118)
})

test("breakdown truths M3-M13", async () => {
  assert.equal((await ok("/v1/accidents?state=lakshadweep&year=2024")).data[0].killed, 0)
  assert.equal((await ok("/v1/accidents?state=ladakh&year=2021")).data[0].killed, 56)
  assert.equal((await ok("/v1/months?state=karnataka&year=2024&month=8")).data[0].killed, 885)
  assert.equal(pick((await ok("/v1/time-of-day?state=karnataka&year=2024")).data, { slot: "18-21" }).accidents, 9285)
  assert.equal((await ok("/v1/causes?state=karnataka&cause=over-speeding")).data[0].killed, 10723)
  assert.equal((await ok("/v1/causes?city=bangalore&year=2024&cause=over-speeding")).data[0].killed, 776)
  assert.equal((await ok("/v1/causes?year=2023&cause=mobile-phone-use")).data[0].killed, 2884)
  assert.equal((await ok("/v1/road-users?state=karnataka&year=2024&road_user=two-wheeler")).data[0].killed, 5700)
  assert.equal((await ok("/v1/road-users?state=orissa&year=2022&road_user=pedestrian")).data[0].killed, 800)
})

test("lists, all and aliases", async () => {
  assert.equal((await ok("/v1/states")).data.length, 36)
  assert.equal((await ok("/v1/cities")).data.length, 50)
  assert.equal((await ok("/v1/cities?state=karnataka")).data.length, 1)
  assert.equal((await ok("/v1/accidents?state=all&year=2024")).data.length, 36)
  assert.equal((await ok("/v1/causes?city=all&year=2024")).data.length, 300)
  assert.equal((await ok("/v1/accidents?state=J%26K&year=2024")).meta.state, "jammu-and-kashmir")
  assert.equal((await ok("/v1/accidents?state=%20TAMIL%20%20nadu%20")).meta.state, "tamil-nadu")
  assert.equal((await ok("/v1/causes?state=delhi")).data[0].area_type, "state")
  assert.equal((await ok("/v1/causes?city=delhi&year=2024")).data[0].area_type, "city")
  assert.equal((await ok("/v1/national?from=1970&to=1990")).data.length, 3)
  assert.equal((await ok("/v1/meta")).data.counts.accidents, 222)
})

test("errors", async () => {
  assert.ok((await fails("/v1/accidents?state=mars", 404, "UNKNOWN_STATE")).valid_values.includes("karnataka"))
  await fails("/v1/causes?city=mars", 404, "UNKNOWN_CITY")
  await fails("/v1/causes?cause=rain", 404, "UNKNOWN_CAUSE")
  await fails("/v1/road-users?road_user=boat", 404, "UNKNOWN_ROAD_USER")
  await fails("/v1/accidents?year=24", 400, "INVALID_PARAM")
  await fails("/v1/months?month=13", 400, "INVALID_PARAM")
  await fails("/v1/national?from=2020&to=2000", 400, "INVALID_PARAM")
  await fails("/v1/accidents?year=2023&year=2024", 400, "INVALID_PARAM")
  assert.equal((await fails("/v1/causes?state=delhi&city=delhi", 400, "INVALID_PARAM")).message, "Use either state or city, not both.")
  const e = await fails("/v1/months?year=2023", 404, "YEAR_NOT_AVAILABLE")
  assert.match(e.message, /do not contain road accident data/)
  assert.deepEqual(e.available_years, [2022, 2024])
  assert.match((await fails("/v1/causes?city=pune&year=2023", 404, "YEAR_NOT_AVAILABLE")).message, /do not contain road accident data/)
  assert.match((await fails("/v1/causes?state=goa&year=2024", 404, "YEAR_NOT_AVAILABLE")).message, /2022 only/)
  await fails("/v1/accidents?year=2018", 404, "YEAR_NOT_AVAILABLE")
  await fails("/v1/nothing", 404, "NOT_FOUND")
})

test("notes", async () => {
  assert.match((await ok("/v1/accidents?state=ladakh")).meta.notes.join(" "), /Jammu and Kashmir/)
  assert.match((await ok("/v1/accidents?state=daman%20and%20diu&year=2019")).meta.notes.join(" "), /no rate/)
  const users = await ok("/v1/road-users?year=2022")
  assert.equal(users.meta.complete, false)
  assert.equal(users.meta.killed_not_broken_down, 28297)
  assert.equal((await ok("/v1/road-users?year=2022&road_user=bicycle")).meta.killed_not_broken_down, 28297)
  assert.equal((await ok("/v1/road-users?year=2024")).meta.complete, undefined)
})

test("CORS, health and root", async () => {
  const r = await get("/v1/states", { origin: "https://example.org" })
  assert.equal(r.headers.get("access-control-allow-origin"), "*")
  const health = await get("/health")
  assert.equal(health.status, 200)
  assert.equal(health.headers.get("cache-control"), "no-store")
  assert.equal((await get("/")).status, 200)
})

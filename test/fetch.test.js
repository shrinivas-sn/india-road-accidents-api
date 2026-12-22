const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const os = require("node:os")
const path = require("node:path")
const tables = require("../ingest/tables")
const { loadSource } = require("../ingest/guard")
const { fetchTable, run } = require("../ingest/fetch")

const source = loadSource()
const KEY = "secret-key-123"
const reply = (status, body) => ({ ok: status === 200, status, json: async () => body })
const idOf = (url) => new URL(url).pathname.split("/").pop()

// Serves the saved tables, `size` rows a page.
const server = (size, change = (t) => t) => async (url) => {
  const t = change(structuredClone(source[idOf(url)]))
  const offset = Number(new URL(url).searchParams.get("offset"))
  return reply(200, { title: t.title, updated_date: t.updated, total: t.total, field: t.field, records: t.records.slice(offset, offset + size) })
}
const opts = (more) => ({ key: KEY, wait: async () => {}, log: () => {}, ...more })
const emptyDir = () => fs.mkdtempSync(path.join(os.tmpdir(), "rat-"))

test("pages are joined", async () => {
  const spec = tables[0]
  const t = await fetchTable(spec.id, opts({ fetch: server(10) }))
  assert.deepEqual(t.records, source[spec.id].records)
})

test("429 then 200 succeeds", async () => {
  let calls = 0
  const flaky = async (url) => (calls++ === 0 ? reply(429, {}) : server(1000)(url))
  const t = await fetchTable(tables[0].id, opts({ fetch: flaky }))
  assert.equal(t.records.length, tables[0].rows)
})

test("a guard failure writes nothing", async () => {
  const dir = emptyDir()
  const last = tables.at(-2).id
  const broken = server(1000, (t) => (t.records.length === tables.at(-2).rows && idOf(`https://x/${last}`) === last ? { ...t, records: t.records.slice(1) } : t))
  assert.equal(await run(opts({ fetch: broken, dir })), 1)
  assert.deepEqual(fs.readdirSync(dir), [])
})

test("check: same data is 0, key order does not count, a change is 3", async () => {
  const dir = path.join(__dirname, "..", "ingest", "source")
  const reordered = server(1000, (t) => ({ ...t, records: t.records.map((r) => Object.fromEntries(Object.entries(r).reverse())) }))
  assert.equal(await run(opts({ fetch: reordered, dir, check: true })), 0)
  const changed = server(1000, (t) => {
    if (t.field.some((f) => f.id === "categories")) t.records[0]._2024___accidents += 1
    return t
  })
  const lines = []
  assert.equal(await run(opts({ fetch: changed, dir, check: true, log: (m) => lines.push(m) })), 3)
  assert.match(lines.join("\n"), /27e9ad91/)
})

test("unreachable is 4 in check mode and the key is never printed", async () => {
  const lines = []
  const down = async (url) => {
    throw new Error(`failed to fetch ${url}`)
  }
  assert.equal(await run(opts({ fetch: down, check: true, log: (m) => lines.push(m) })), 4)
  assert.ok(lines.length && !lines.join("\n").includes(KEY))
})

test("no key is 2", async () => {
  assert.equal(await run(opts({ key: "", fetch: server(1000) })), 2)
})

test("check: a rejected key, withdrawn table or bad body fails; 5xx is only unreachable", async () => {
  const check = (status, body) => run(opts({ fetch: async () => reply(status, body), check: true }))
  for (const status of [401, 403, 404]) assert.equal(await check(status, {}), 1, `HTTP ${status}`)
  assert.equal(await check(200, { message: "Key not authorised" }), 1)
  for (const status of [429, 503]) assert.equal(await check(status, {}), 4, `HTTP ${status}`)
})

test("a refetch records its date", async () => {
  const dir = emptyDir()
  const stamp = path.join(emptyDir(), "fetched.json")
  assert.equal(await run(opts({ fetch: server(1000), dir, stamp, now: () => new Date("2027-01-05T10:00:00Z") })), 0)
  assert.deepEqual(JSON.parse(fs.readFileSync(stamp, "utf8")), { fetched_at: "2027-01-05T00:00:00.000Z" })
})

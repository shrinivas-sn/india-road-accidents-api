// Refetches the pinned tables from data.gov.in.
//   node ingest/fetch.js          writes ingest/source/ only when every table passes the guard
//   node ingest/fetch.js --check  writes nothing; 0 same, 3 changed, 4 source unreachable, 1 anything else
// Needs DATA_GOV_API_KEY. The key is never printed.
const fs = require("node:fs")
const path = require("node:path")
const { isDeepStrictEqual } = require("node:util")
const tables = require("./tables")
const { guard, SOURCE_DIR } = require("./guard")

const STAMP = path.join(__dirname, "fetched.json")
const API = "https://api.data.gov.in/resource/"
const pause = (ms) => new Promise((done) => setTimeout(done, ms))

async function fetchPage(url, { fetch, wait }) {
  for (let attempt = 0; ; attempt++) {
    // Only an outage is worth a quiet retry next month; a bad key or a removed table must fail.
    let transient = true
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60_000) })
      transient = res.status === 429 || res.status >= 500
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      transient = false
      const body = await res.json()
      if (!Array.isArray(body.records)) throw new Error(`no records: ${body.message || body.error || "unknown reply"}`)
      return body
    } catch (error) {
      error.transient = transient
      if (attempt === 3) throw error
      await wait(30_000)
    }
  }
}

async function fetchTable(id, { key, fetch = globalThis.fetch, wait = pause }) {
  const records = []
  for (;;) {
    const url = `${API}${id}?api-key=${encodeURIComponent(key)}&format=json&limit=1000&offset=${records.length}`
    const page = await fetchPage(url, { fetch, wait })
    records.push(...page.records)
    if (records.length >= Number(page.total) || !page.records.length)
      return { id, title: page.title, updated: page.updated_date, total: Number(page.total), field: page.field, records }
  }
}

async function run({ key, check = false, dir = SOURCE_DIR, stamp = STAMP, now = () => new Date(), fetch, wait, log = console.log }) {
  if (!key) {
    log("DATA_GOV_API_KEY is not set.")
    return 2
  }
  // An error message may quote the URL, which carries the key.
  const safe = (error) => String(error.message).split(key).join("***")
  const fetched = []
  for (const spec of tables) {
    try {
      fetched.push([spec, await fetchTable(spec.id, { key, fetch, wait })])
    } catch (error) {
      log(`Fetch failed for ${spec.id}: ${safe(error)}`)
      return check && error.transient ? 4 : 1
    }
  }
  if (check) {
    const changed = fetched.filter(([spec, table]) => {
      const saved = JSON.parse(fs.readFileSync(path.join(dir, `${spec.id}.json`), "utf8"))
      return !isDeepStrictEqual(table.records, saved.records)
    })
    for (const [spec] of changed) log(`Changed: ${spec.id}`)
    if (!changed.length) log("No change in any table.")
    return changed.length ? 3 : 0
  }
  try {
    for (const [spec, table] of fetched) guard(spec, table)
  } catch (error) {
    log(`Nothing written. ${safe(error)}`)
    return 1
  }
  for (const [spec, table] of fetched) fs.writeFileSync(path.join(dir, `${spec.id}.json`), JSON.stringify(table))
  fs.writeFileSync(stamp, `${JSON.stringify({ fetched_at: `${now().toISOString().slice(0, 10)}T00:00:00.000Z` })}\n`)
  log(`Wrote ${fetched.length} tables.`)
  return 0
}

if (require.main === module)
  run({ key: process.env.DATA_GOV_API_KEY, check: process.argv.includes("--check") }).then((code) => {
    process.exitCode = code
  })

module.exports = { fetchTable, run }

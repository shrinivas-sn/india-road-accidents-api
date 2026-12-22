// Refetches the pinned tables from data.gov.in.
//   node ingest/fetch.js          writes ingest/source/ only when every table passes the guard
//   node ingest/fetch.js --check  writes nothing; 0 same, 3 changed, 4 source unreachable
// Needs DATA_GOV_API_KEY. The key is never printed.
const fs = require("node:fs")
const path = require("node:path")
const { isDeepStrictEqual } = require("node:util")
const tables = require("./tables")
const { guard, SOURCE_DIR } = require("./guard")

const API = "https://api.data.gov.in/resource/"
const pause = (ms) => new Promise((done) => setTimeout(done, ms))

async function fetchPage(url, { fetch, wait }) {
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(60_000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return await res.json()
    } catch (error) {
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

async function run({ key, check = false, dir = SOURCE_DIR, fetch, wait, log = console.log }) {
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
      log(`Source unreachable for ${spec.id}: ${safe(error)}`)
      return check ? 4 : 1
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
  log(`Wrote ${fetched.length} tables.`)
  return 0
}

if (require.main === module)
  run({ key: process.env.DATA_GOV_API_KEY, check: process.argv.includes("--check") }).then((code) => {
    process.exitCode = code
  })

module.exports = { fetchTable, run }

// Rejects a source table whose shape or sums differ from what ingest/tables.js pins.
// 55 data.gov.in tables carry road titles over prison data, so titles are never trusted.
const fs = require("node:fs")
const path = require("node:path")
const tables = require("./tables")

const SOURCE_DIR = path.join(__dirname, "source")

// Cleaning rule 1: NA and empty are null, never 0. Other text is an error.
function toNumber(value) {
  if (value === "NA" || value === "") return null
  const n = typeof value === "number" ? value : /^\d+(\.\d+)?$/.test(value) ? Number(value) : NaN
  return Number.isFinite(n) ? n : NaN
}

function guard(spec, table) {
  const fail = (reason) => {
    throw new Error(`${spec.id}: ${reason}`)
  }
  const ids = new Set(table.field.map((f) => f.id))
  for (const column of [spec.label_column, ...spec.columns])
    if (!ids.has(column)) fail(`missing column ${column}`)
  if (table.records.length !== spec.rows) fail(`${table.records.length} rows, expected ${spec.rows}`)

  // The growth-rate row of the history table holds percentages, not counts.
  const records = table.records.filter((r) => !String(r[spec.label_column]).startsWith("CAGR"))
  for (const row of records)
    for (const column of spec.columns)
      if (Number.isNaN(toNumber(row[column])))
        fail(`${row[spec.label_column]} ${column} is not a number: ${row[column]}`)

  if (!spec.totals) return
  const total = records.find((r) => r[spec.label_column] === "Total")
  if (!total) fail("no Total row")
  const places = records.filter((r) => r !== total)
  for (const [column, expected] of Object.entries(spec.totals)) {
    const given = toNumber(total[column])
    if (given !== expected) fail(`Total row ${column} is ${total[column]}, expected ${expected}`)
    if (expected === null) continue
    const sum = places.reduce((s, r) => s + (toNumber(r[column]) ?? 0), 0)
    if (sum !== expected) fail(`rows of ${column} add up to ${sum}, not ${expected}`)
  }
}

// { id: table } for every pinned table.
function loadSource(dir = SOURCE_DIR) {
  return Object.fromEntries(
    tables.map((t) => [t.id, JSON.parse(fs.readFileSync(path.join(dir, `${t.id}.json`), "utf8"))]),
  )
}

module.exports = { guard, loadSource, toNumber, SOURCE_DIR }

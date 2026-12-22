const test = require("node:test")
const assert = require("node:assert/strict")
const tables = require("../ingest/tables")
const { guard, loadSource } = require("../ingest/guard")

const source = loadSource()
const spec = (prefix) => tables.find((t) => t.id.startsWith(prefix))
const copy = (prefix) => structuredClone(source[spec(prefix).id])
const totalRow = (table) => table.records.find((r) => Object.values(r).includes("Total"))
const killed = "state___ut___wise_total_number_of_persons_killed_in_road_accidents_during___2023"

test("all 19 saved tables pass", () => {
  assert.equal(tables.length, 19)
  for (const t of tables) guard(t, source[t.id])
})

test("a renamed required column fails", () => {
  const table = copy("c3af8cc2")
  table.field.find((f) => f.id === killed).id = "renamed"
  assert.throws(() => guard(spec("c3af8cc2"), table), /c3af8cc2.*missing column/)
})

test("one state value changed by 1 fails", () => {
  const table = copy("c3af8cc2")
  table.records[0][killed] += 1
  assert.throws(() => guard(spec("c3af8cc2"), table), /c3af8cc2.*add up/)
})

test("NA in a count column of the Total row fails", () => {
  const table = copy("c3af8cc2")
  totalRow(table)[killed] = "NA"
  assert.throws(() => guard(spec("c3af8cc2"), table), /c3af8cc2.*Total row/)
})

test("text in a number column fails", () => {
  const table = copy("c3af8cc2")
  table.records[0][killed] = "about 100"
  assert.throws(() => guard(spec("c3af8cc2"), table), /c3af8cc2.*not a number/)
})

test("a road title over prison columns fails", () => {
  const table = copy("d3615e1a")
  table.field = [{ id: "sl__no_" }, { id: "state_ut" }, { id: "capital_punishment" }]
  assert.throws(() => guard(spec("d3615e1a"), table), /d3615e1a.*missing column/)
})

test("a wrong row count fails", () => {
  const table = copy("27e9ad91")
  table.records.splice(0, 1)
  assert.throws(() => guard(spec("27e9ad91"), table), /27e9ad91.*rows/)
})

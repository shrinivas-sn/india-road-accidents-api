// Every API URL the portal or manifest prints must answer as printed.
const test = require("node:test")
const assert = require("node:assert/strict")
const fs = require("node:fs")
const path = require("node:path")
const { createApp } = require("../src/app")

const root = path.join(__dirname, "..", "..")
const read = (file) => fs.readFileSync(path.join(root, file), "utf8")

test("URLs in guides, docs and api.json answer", async () => {
  const text = read("frontend/src/content/guidesData.js") + read("frontend/src/content/apiReference.js") + read("api.json")
  const urls = new Set(text.match(/(\/v1\/[a-z-]+\?[^"'`\s]+|\/v1\/[a-z-]+(?=["'`])|\/health(?=["'`]))/g))
  assert.ok(urls.size >= 10, `${urls.size} URLs found`)
  const server = createApp({ rateLimit: false, quiet: true }).app.listen(0)
  await new Promise((done) => server.once("listening", done))
  try {
    for (const url of urls) {
      const res = await fetch(`http://127.0.0.1:${server.address().port}${url}`)
      // The one documented error example.
      assert.equal(res.status, url === "/v1/months?year=2023" ? 404 : 200, url)
    }
  } finally {
    server.close()
  }
})

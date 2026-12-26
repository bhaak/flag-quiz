const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const countries = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "countries.json"), "utf8"));

test("index.html is built without leftover placeholders", () => {
  assert.ok(!html.includes("{{"));
  assert.ok(html.includes("<!DOCTYPE html>"));
  assert.ok(html.includes("const COUNTRIES = "));
});

test("index.html embeds the full country dataset", () => {
  const match = html.match(/const COUNTRIES = (\[.*\]);/);
  assert.ok(match, "embedded dataset found");
  const embedded = JSON.parse(match[1]);
  assert.equal(embedded.length, 197);
  assert.deepEqual(embedded, countries);
});

test("next button sits above the country list", () => {
  assert.ok(html.indexOf('id="next-button"') < html.indexOf('id="country-list"'));
});

test("index.html embeds styles, logic and app code", () => {
  const style = fs.readFileSync(path.join(ROOT, "src", "style.css"), "utf8").trim();
  const logic = fs.readFileSync(path.join(ROOT, "src", "logic.js"), "utf8").trim();
  const app = fs.readFileSync(path.join(ROOT, "src", "app.js"), "utf8").trim();
  assert.ok(html.includes(style));
  assert.ok(html.includes(logic));
  assert.ok(html.includes(app));
});

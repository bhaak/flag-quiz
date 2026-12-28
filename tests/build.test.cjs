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

test("start screen shows the app version next to the title", () => {
  assert.ok(html.includes('<span class="version">v1.0</span>'));
  assert.ok(html.indexOf('class="title-row"') < html.indexOf('class="version"'));
});

test("start button sits above the scoreboard", () => {
  assert.ok(html.indexOf('id="start-button"') < html.indexOf('id="scoreboard"'));
});

test("PWA manifest, icons, service worker and meta tags are present", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, "manifest.webmanifest"), "utf8"));
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.start_url, "./");
  const sizes = manifest.icons.map((icon) => icon.sizes);
  assert.ok(sizes.includes("192x192"));
  assert.ok(sizes.includes("512x512"));
  for (const icon of manifest.icons) {
    assert.ok(fs.existsSync(path.join(ROOT, icon.src)), icon.src);
  }
  const png = fs.readFileSync(path.join(ROOT, "icons/icon-192.png"));
  assert.deepEqual([...png.subarray(0, 4)], [0x89, 0x50, 0x4e, 0x47]);
  assert.ok(fs.existsSync(path.join(ROOT, "sw.js")));
  const sw = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");
  assert.ok(sw.includes("flaggen-quiz-v2"));
  assert.ok(sw.includes('startsWith(CACHE_PREFIX)'));
  assert.ok(sw.includes("cache: \"no-store\""));
  assert.ok(sw.includes("index.html"));
  assert.ok(!sw.includes("addAll"));
  assert.ok(html.includes('rel="manifest" href="manifest.webmanifest"'));
  assert.ok(html.includes("apple-touch-icon"));
  assert.ok(html.includes("serviceWorker.register"));
});

test("index.html embeds styles, logic and app code", () => {
  const style = fs.readFileSync(path.join(ROOT, "src", "style.css"), "utf8").trim();
  const logic = fs.readFileSync(path.join(ROOT, "src", "logic.js"), "utf8").trim();
  const app = fs.readFileSync(path.join(ROOT, "src", "app.js"), "utf8").trim();
  assert.ok(html.includes(style));
  assert.ok(html.includes(logic));
  assert.ok(html.includes(app));
});

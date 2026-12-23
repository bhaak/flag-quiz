const test = require("node:test");
const assert = require("node:assert/strict");
const countries = require("../data/countries.json");

const CONTINENTS = ["Europe", "Asia", "Africa", "North America", "South America", "Oceania"];

test("dataset has 197 countries with unique ISO codes", () => {
  assert.equal(countries.length, 197);
  assert.equal(new Set(countries.map((c) => c.iso)).size, 197);
});

test("every country has bilingual names, aliases, continent and SVG", () => {
  for (const country of countries) {
    assert.ok(country.name.de && country.name.en, `${country.iso} names`);
    assert.ok(Array.isArray(country.aliases.de) && Array.isArray(country.aliases.en), `${country.iso} aliases`);
    assert.ok(CONTINENTS.includes(country.continent), `${country.iso} continent`);
    assert.match(country.svg, /<svg[\s>]/, `${country.iso} svg`);
    assert.match(country.sourceUrl, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/, `${country.iso} source`);
    assert.ok(country.license, `${country.iso} license`);
  }
});

test("only Oman requires attribution", () => {
  const requiring = countries.filter((c) => c.attributionRequired).map((c) => c.iso);
  assert.deepEqual(requiring, ["OM"]);
  assert.equal(countries.find((c) => c.iso === "OM").license, "OGL-om 1.0");
});

test("curated names replace raw Wikidata labels", () => {
  const byIso = Object.fromEntries(countries.map((c) => [c.iso, c]));
  assert.equal(byIso.DK.name.de, "Dänemark");
  assert.equal(byIso.NL.name.en, "Netherlands");
  assert.equal(byIso.NR.name.de, "Nauru");
  assert.equal(byIso.CN.name.en, "China");
  assert.equal(byIso.BS.name.en, "Bahamas");
});

const test = require("node:test");
const assert = require("node:assert/strict");
const Logic = require("../src/logic.js");

const COUNTRIES = [
  {
    iso: "DE",
    name: { de: "Deutschland", en: "Germany" },
    aliases: { de: ["Bundesrepublik Deutschland"], en: ["Federal Republic of Germany"] },
    continent: "Europe",
  },
  {
    iso: "US",
    name: { de: "Vereinigte Staaten", en: "United States" },
    aliases: { de: ["USA"], en: ["USA", "US", "United States of America"] },
    continent: "North America",
  },
  {
    iso: "CI",
    name: { de: "Elfenbeinküste", en: "Ivory Coast" },
    aliases: { de: ["Côte d'Ivoire"], en: ["Côte d'Ivoire"] },
    continent: "Africa",
  },
  {
    iso: "AT",
    name: { de: "Österreich", en: "Austria" },
    aliases: { de: [], en: [] },
    continent: "Europe",
  },
  {
    iso: "TR",
    name: { de: "Türkei", en: "Turkey" },
    aliases: { de: [], en: [] },
    continent: "Asia",
  },
  {
    iso: "GB",
    name: { de: "Vereinigtes Königreich", en: "United Kingdom" },
    aliases: { de: ["Großbritannien", "UK"], en: ["UK", "Great Britain"] },
    continent: "Europe",
  },
];

const fixedRng = (value) => () => value;

test("normalize ignores case, accents, umlauts and punctuation", () => {
  assert.equal(Logic.normalize("Côte d'Ivoire"), "cote d ivoire");
  assert.equal(Logic.normalize("Türkei"), "turkei");
  assert.equal(Logic.normalize("Großbritannien"), "grossbritannien");
  assert.equal(Logic.normalize("São Tomé und Príncipe"), "sao tome und principe");
});

test("filterCountries finds names in both languages and aliases", () => {
  const isos = (query, lang = "de") =>
    Logic.filterCountries(COUNTRIES, query, lang).map((country) => country.iso);

  assert.deepEqual(isos("germany"), ["DE"]);
  assert.deepEqual(isos("Deutschland", "en"), ["DE"]);
  assert.deepEqual(isos("elfenbeinkuste"), ["CI"]);
  assert.deepEqual(isos("cote d ivoire"), ["CI"]);
  assert.deepEqual(isos("USA"), ["US"]);
  assert.deepEqual(isos("turkei"), ["TR"]);
  assert.deepEqual(isos("Türkei", "en"), ["TR"]);
  assert.deepEqual(isos("grossbritannien"), ["GB"]);
  assert.deepEqual(isos("brit"), ["GB"]);
  assert.deepEqual(isos(""), ["DE", "CI", "AT", "TR", "US", "GB"]);
  assert.deepEqual(isos("Atlantis"), []);
});

test("filterCountries sorts by the active language", () => {
  const de = Logic.filterCountries(COUNTRIES, "", "de").map((c) => c.name.de);
  const en = Logic.filterCountries(COUNTRIES, "", "en").map((c) => c.name.en);
  assert.deepEqual(de, ["Deutschland", "Elfenbeinküste", "Österreich", "Türkei", "Vereinigte Staaten", "Vereinigtes Königreich"]);
  assert.deepEqual(en, ["Austria", "Germany", "Ivory Coast", "Turkey", "United Kingdom", "United States"]);
});

test("groupByContinent keeps continent order and drops empty groups", () => {
  const groups = Logic.groupByContinent(COUNTRIES);
  assert.deepEqual(groups.map((group) => group.continent), ["Europe", "Asia", "Africa", "North America"]);
  assert.deepEqual(groups[0].countries.map((c) => c.iso), ["DE", "AT", "GB"]);
});

test("colorFamily classifies flag colors into families", () => {
  assert.equal(Logic.colorFamily("#000000"), "black");
  assert.equal(Logic.colorFamily("#ffffff"), "white");
  assert.equal(Logic.colorFamily("#808080"), "gray");
  assert.equal(Logic.colorFamily("#ce1126"), "red");
  assert.equal(Logic.colorFamily("#ff8200"), "orange");
  assert.equal(Logic.colorFamily("#8f4620"), "brown");
  assert.equal(Logic.colorFamily("#fcd116"), "yellow");
  assert.equal(Logic.colorFamily("#00843d"), "green");
  assert.equal(Logic.colorFamily("#00b5e2"), "turquoise");
  assert.equal(Logic.colorFamily("#74acdf"), "turquoise");
  assert.equal(Logic.colorFamily("#003893"), "blue");
  assert.equal(Logic.colorFamily("#9063cd"), "purple");
  assert.equal(Logic.colorFamily("#f15770"), "red");
});

test("filterByRegions keeps only countries from selected continents", () => {
  assert.deepEqual(
    Logic.filterByRegions(COUNTRIES, ["Europe"]).map((country) => country.iso),
    ["DE", "AT", "GB"],
  );
  assert.deepEqual(
    Logic.filterByRegions(COUNTRIES, ["Europe", "Asia"]).map((country) => country.iso),
    ["DE", "AT", "TR", "GB"],
  );
  assert.equal(Logic.filterByRegions(COUNTRIES, []).length, COUNTRIES.length);
});

test("highscoreKey is canonical and separates region selections and modes", () => {
  assert.equal(Logic.highscoreKey("flag", Logic.CONTINENT_ORDER), "flag:all");
  assert.equal(Logic.highscoreKey("flag", []), "flag:all");
  assert.equal(Logic.highscoreKey("flag", ["Asia", "Europe"]), "flag:Europe,Asia");
  assert.equal(Logic.highscoreKey("flag", ["Europe"]), "flag:Europe");
  assert.equal(Logic.highscoreKey("pie", ["Europe"]), "pie:Europe");
  assert.equal(Logic.highscoreKey("squares", ["Europe"]), "squares:Europe");
});

test("multiplier rises every three correct answers", () => {
  assert.equal(Logic.multiplierFor(0), 1);
  assert.equal(Logic.multiplierFor(2), 1);
  assert.equal(Logic.multiplierFor(3), 2);
  assert.equal(Logic.multiplierFor(5), 2);
  assert.equal(Logic.multiplierFor(6), 3);
});

const LARGE_POOL = COUNTRIES.concat(COUNTRIES.map((country) => ({
  ...country,
  iso: country.iso + "2",
})));

test("answer scores 10 points times multiplier and resets streak on a miss", () => {
  const game = Logic.createGame(LARGE_POOL, fixedRng(0.5));
  assert.equal(game.lives, 3);

  const points = [];
  for (let i = 0; i < 7; i++) {
    const result = Logic.answer(game, game.current.iso);
    assert.equal(result.correct, true);
    points.push(result.points);
    assert.equal(Logic.advance(game), true);
  }
  assert.deepEqual(points, [10, 10, 10, 20, 20, 20, 30]);
  assert.equal(game.score, 120);
  assert.equal(game.streak, 7);
  assert.equal(game.bestStreak, 7);

  const wrongIso = LARGE_POOL.find((c) => c.iso !== game.current.iso).iso;
  const wrong = Logic.answer(game, wrongIso);
  assert.equal(wrong.correct, false);
  assert.equal(wrong.points, 0);
  assert.equal(wrong.correctIso, game.current.iso);
  assert.equal(game.lives, 2);
  assert.equal(game.streak, 0);
  assert.equal(game.bestStreak, 7);
  assert.equal(Logic.multiplierFor(game.streak), 1);
});

test("a second answer for the same round is rejected", () => {
  const game = Logic.createGame(COUNTRIES, fixedRng(0.5));
  assert.ok(Logic.answer(game, game.current.iso));
  assert.equal(Logic.answer(game, game.current.iso), null);
});

test("game ends after three wrong answers", () => {
  const game = Logic.createGame(COUNTRIES, fixedRng(0.5));
  for (let i = 0; i < 2; i++) {
    const wrongIso = COUNTRIES.find((c) => c.iso !== game.current.iso).iso;
    Logic.answer(game, wrongIso);
    assert.equal(Logic.isGameOver(game), false);
    assert.equal(Logic.advance(game), true);
  }
  const wrongIso = COUNTRIES.find((c) => c.iso !== game.current.iso).iso;
  Logic.answer(game, wrongIso);
  assert.equal(game.lives, 0);
  assert.equal(Logic.isGameOver(game), true);
  assert.equal(Logic.advance(game), false);
});

test("advance requires an answer first", () => {
  const game = Logic.createGame(COUNTRIES, fixedRng(0.5));
  assert.equal(Logic.advance(game), false);
});

test("played countries leave the pool until the game is complete", () => {
  const pool = COUNTRIES.slice(0, 3);
  const game = Logic.createGame(pool, fixedRng(0.5));
  const first = game.current.iso;
  Logic.answer(game, first);
  assert.equal(Logic.advance(game), true);
  assert.equal(game.played.has(first), true);
  assert.equal(Logic.isComplete(game), false);
  const second = game.current.iso;
  Logic.answer(game, second);
  assert.equal(Logic.advance(game), true);
  assert.equal(game.played.has(second), true);
  assert.equal(Logic.isComplete(game), true);
  Logic.answer(game, game.current.iso);
  assert.equal(Logic.advance(game), false);
});

test("trophyFor maps remaining lives to gold, silver and bronze", () => {
  assert.equal(Logic.trophyFor(3), "gold");
  assert.equal(Logic.trophyFor(2), "silver");
  assert.equal(Logic.trophyFor(1), "bronze");
});

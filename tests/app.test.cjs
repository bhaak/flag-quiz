const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const Logic = require("../src/logic.js");

const ROOT = path.resolve(__dirname, "..");
const countries = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "countries.json"), "utf8"));

class FakeTextNode {
  constructor(text) {
    this.textContent = String(text);
  }
}

class FakeElement {
  constructor(tag) {
    this.tagName = tag.toUpperCase();
    this.children = [];
    this.parent = null;
    this.attributes = {};
    this.dataset = {};
    this.listeners = {};
    this._className = "";
    this.textContent = "";
    this.hidden = false;
    this.disabled = false;
    this.checked = false;
    this.value = "";
    this.open = false;
    this.src = "";
    this.alt = "";
    this.innerHTML = "";
    this.classList = {
      add: (...names) => {
        const set = new Set(this._className.split(" ").filter(Boolean));
        names.forEach((name) => set.add(name));
        this._className = [...set].join(" ");
      },
      remove: (...names) => {
        const set = new Set(this._className.split(" ").filter(Boolean));
        names.forEach((name) => set.delete(name));
        this._className = [...set].join(" ");
      },
      contains: (name) => this._className.split(" ").includes(name),
    };
  }

  get className() {
    return this._className;
  }

  set className(value) {
    this._className = String(value);
  }

  append(...nodes) {
    for (const node of nodes) {
      if (typeof node === "string") {
        this.children.push(new FakeTextNode(node));
      } else {
        node.parent = this;
        this.children.push(node);
      }
    }
  }

  replaceChildren(...nodes) {
    this.children = [];
    this.innerHTML = "";
    this.append(...nodes);
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
    if (name === "open") this.open = true;
  }

  getAttribute(name) {
    return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
  }

  removeAttribute(name) {
    delete this.attributes[name];
  }

  addEventListener(type, handler) {
    (this.listeners[type] = this.listeners[type] || []).push(handler);
  }

  dispatch(type, event = {}) {
    event.target = event.target || this;
    let node = this;
    while (node) {
      for (const handler of node.listeners[type] || []) handler(event);
      node = node.parent;
    }
  }

  focus() {
    this.focused = true;
  }

  matches(selector) {
    if (selector === "button") return this.tagName === "BUTTON";
    if (selector === "button[data-lang]") return this.tagName === "BUTTON" && this.dataset.lang !== undefined;
    if (selector === "button[data-theme]") return this.tagName === "BUTTON" && this.dataset.theme !== undefined;
    if (selector === "button[data-continent]") return this.tagName === "BUTTON" && this.dataset.continent !== undefined;
    if (selector === "button[data-mode]") return this.tagName === "BUTTON" && this.dataset.mode !== undefined;
    if (selector === "button[data-gallery-continent]") return this.tagName === "BUTTON" && this.dataset.galleryContinent !== undefined;
    if (selector === "button[data-color-family]") return this.tagName === "BUTTON" && this.dataset.colorFamily !== undefined;
    if (selector === "button.country") return this.tagName === "BUTTON" && this.classList.contains("country");
    return false;
  }

  closest(selector) {
    let node = this;
    while (node) {
      if (node.matches && node.matches(selector)) return node;
      node = node.parent;
    }
    return null;
  }

  querySelectorAll(selector) {
    const result = [];
    const visit = (node) => {
      for (const child of node.children) {
        if (child.tagName && child.matches(selector)) result.push(child);
        if (child.children) visit(child);
      }
    };
    visit(this);
    return result;
  }

  showModal() {
    this.open = true;
  }

  close() {
    this.open = false;
  }
}

function createHarness(initialStorage = {}, search = "", random = null) {
  const all = [];
  const byId = new Map();
  const storage = new Map(Object.entries(initialStorage));
  const timers = new Map();
  let timerId = 0;
  let blobUrlId = 0;
  let lastBlob = null;

  const document = {
    title: "",
    documentElement: { lang: "de", dataset: {} },
    createElement(tag) {
      const element = new FakeElement(tag);
      all.push(element);
      return element;
    },
    createTextNode(text) {
      return new FakeTextNode(text);
    },
    getElementById(id) {
      return byId.get(id) || null;
    },
    querySelectorAll(selector) {
      if (selector === ".screen") return all.filter((element) => element.classList.contains("screen"));
      if (selector === "[data-i18n]") return all.filter((element) => element.dataset.i18n !== undefined);
      return [];
    },
  };

  function el(tag, id, options = {}) {
    const element = new FakeElement(tag);
    element.id = id;
    if (options.className) element.className = options.className;
    if (options.hidden) element.hidden = true;
    if (options.i18n) element.dataset.i18n = options.i18n;
    if (options.lang) element.dataset.lang = options.lang;
    if (options.theme) element.dataset.theme = options.theme;
    if (options.continent) element.dataset.continent = options.continent;
    if (options.mode) element.dataset.mode = options.mode;
    if (options.galleryContinent) element.dataset.galleryContinent = options.galleryContinent;
    if (options.colorFamily) element.dataset.colorFamily = options.colorFamily;
    all.push(element);
    if (id) byId.set(id, element);
    return element;
  }

  const brand = el("button", "brand");
  el("button", "settings-button");
  el("dialog", "settings-dialog");
  el("button", "settings-close");
  const langSwitch = el("div", "lang-switch");
  langSwitch.append(el("button", "", { lang: "de" }), el("button", "", { lang: "en" }));
  const themeSwitch = el("div", "theme-switch");
  themeSwitch.append(
    el("button", "", { theme: "light", i18n: "themeLight" }),
    el("button", "", { theme: "dark", i18n: "themeDark" }),
  );
  const regionSwitch = el("div", "region-options");
  for (const continent of ["Europe", "Asia", "Africa", "North America", "South America", "Oceania"]) {
    regionSwitch.append(el("button", "", { continent }));
  }
  const modeSwitch = el("div", "mode-switch");
  modeSwitch.append(
    el("button", "", { mode: "flag", i18n: "modeFlags" }),
    el("button", "", { mode: "pie", i18n: "modePie" }),
    el("button", "", { mode: "squares", i18n: "modeSquares" }),
  );

  el("section", "screen-start", { className: "screen" });
  el("section", "screen-game", { className: "screen", hidden: true });
  el("section", "screen-gallery", { className: "screen", hidden: true });
  el("section", "screen-over", { className: "screen", hidden: true });
  el("section", "screen-victory", { className: "screen", hidden: true });
  el("canvas", "fireworks");
  el("div", "victory-trophy", { className: "trophy gold" });
  el("p", "victory-trophy-label");
  el("p", "victory-new-highscore", { hidden: true, i18n: "newHighscore" });
  el("strong", "victory-score");
  el("strong", "victory-streak");
  el("strong", "victory-highscore");
  el("button", "victory-again", { i18n: "playAgain" });
  el("button", "victory-home", { i18n: "home" });
  const galleryFilter = el("div", "gallery-filter");
  galleryFilter.append(el("button", "", { galleryContinent: "all" }));
  for (const continent of ["Europe", "Asia", "Africa", "North America", "South America", "Oceania"]) {
    galleryFilter.append(el("button", "", { galleryContinent: continent }));
  }
  el("div", "gallery-color-filter");
  el("input", "gallery-color-only");
  el("div", "gallery-grid");
  el("h1", "start-title", { i18n: "title" });
  el("input", "player-name");
  el("div", "scoreboard", { hidden: true });
  el("ol", "score-list");
  el("button", "start-button", { i18n: "start" });
  el("button", "credits-button", { i18n: "credits" });
  el("span", "lives");
  el("strong", "score");
  el("strong", "streak");
  el("strong", "multiplier");
  el("div", "flag-frame");
  el("img", "flag");
  const colorView = el("div", "color-view", { hidden: true });
  el("div", "feedback");
  el("input", "search");
  el("div", "country-list");
  el("button", "next-button", { hidden: true });
  el("p", "new-highscore", { hidden: true, i18n: "newHighscore" });
  el("strong", "over-score");
  el("strong", "over-streak");
  el("strong", "over-highscore");
  el("button", "again-button", { i18n: "playAgain" });
  el("button", "home-button", { i18n: "home" });
  el("dialog", "credits-dialog");
  el("dialog", "abort-dialog");
  el("button", "abort-cancel");
  el("button", "abort-confirm");
  el("button", "credits-close");
  el("p", "credits-intro");
  el("p", "oman-credit");
  el("summary", "sources-summary");
  el("ul", "credits-list");

  const context = {
    console,
    document,
    location: { search, hash: "" },
    navigator: { language: "de-CH" },
    localStorage: {
      getItem: (key) => (storage.has(key) ? storage.get(key) : null),
      setItem: (key, value) => storage.set(key, String(value)),
    },
    matchMedia: () => ({ matches: false }),
    Blob: class Blob {
      constructor(parts, options = {}) {
        this.parts = parts;
        this.type = options.type;
      }
    },
    URL: {
      createObjectURL(blob) {
        lastBlob = blob;
        blobUrlId += 1;
        return "blob:" + blobUrlId;
      },
      revokeObjectURL() {},
    },
    setTimeout(fn, ms) {
      timerId += 1;
      timers.set(timerId, { fn, ms, cleared: false });
      return timerId;
    },
    clearTimeout(id) {
      if (timers.has(id)) timers.get(id).cleared = true;
    },
  };
  context.window = context;
  if (random !== null) {
    const math = Object.create(Math);
    math.random = () => random;
    context.Math = math;
  }
  vm.createContext(context);

  const run = (file) => vm.runInContext(fs.readFileSync(path.join(ROOT, file), "utf8"), context, { filename: file });
  run("src/logic.js");
  vm.runInContext("const COUNTRIES = " + JSON.stringify(countries) + ";", context, { filename: "data" });
  run("src/app.js");

  const $ = (id) => byId.get(id);
  const click = (element) => element.dispatch("click", { target: element });
  const runPendingTimers = () => {
    for (const [id, timer] of timers) {
      if (!timer.cleared) {
        timer.cleared = true;
        timer.fn();
      }
      timers.delete(id);
    }
  };
  const stripRoot = (svg) => svg.replace(/<svg\b[^>]*>/i, "");
  const currentCountry = () => {
    assert.ok(lastBlob, "a flag blob was rendered");
    const country = countries.find((c) => stripRoot(c.svg) === stripRoot(lastBlob.parts[0]));
    assert.ok(country, "rendered flag belongs to a country");
    return country;
  };
  const listButtons = () => $("country-list").children.filter((child) => child.classList && child.classList.contains("country"));

  return {
    $, click, runPendingTimers, currentCountry, listButtons, context, storage,
    brand, langSwitch, themeSwitch, regionSwitch, modeSwitch, colorView,
  };
}

function enterName(h, name = "Anna") {
  h.$("player-name").value = name;
  h.$("player-name").dispatch("input", { target: h.$("player-name") });
}

function startGame(h, name = "Anna") {
  enterName(h, name);
  h.click(h.$("start-button"));
}

test("app starts on start screen with system defaults", () => {
  const h = createHarness();
  assert.equal(h.$("screen-start").hidden, false);
  assert.equal(h.$("screen-game").hidden, true);
  assert.equal(h.$("screen-gallery").hidden, true);
  assert.equal(h.$("screen-over").hidden, true);
  assert.equal(h.$("screen-victory").hidden, true);
  assert.equal(h.context.document.documentElement.dataset.theme, "light");
  assert.equal(h.context.document.documentElement.lang, "de");
  assert.equal(h.$("start-button").textContent, "Spiel starten");
  assert.equal(h.$("player-name").value, "Spieler 1");
  assert.equal(h.$("start-button").disabled, false);
  assert.equal(h.$("brand").disabled, true);
  assert.equal(h.$("scoreboard").hidden, true);
  assert.equal(h.regionSwitch.children.length, 6);
  assert.equal(
    h.regionSwitch.children.every((button) => button.getAttribute("aria-pressed") === "true"),
    true,
  );
  assert.equal(h.modeSwitch.children.length, 3);
  assert.equal(h.modeSwitch.children[0].getAttribute("aria-pressed"), "true");
});

test("language and theme toggles update UI and persist", () => {
  const h = createHarness();
  const darkButton = h.themeSwitch.children[1];
  const enButton = h.langSwitch.children[1];

  h.click(darkButton);
  assert.equal(h.context.document.documentElement.dataset.theme, "dark");
  assert.equal(darkButton.getAttribute("aria-pressed"), "true");
  assert.equal(h.themeSwitch.children[0].getAttribute("aria-pressed"), "false");

  h.click(enButton);
  assert.equal(h.context.document.documentElement.lang, "en");
  assert.equal(h.$("start-button").textContent, "Start game");
  assert.equal(h.$("brand").textContent, "Flag Quiz");
  assert.equal(enButton.getAttribute("aria-pressed"), "true");

  const saved = JSON.parse(h.storage.get("flaggen-quiz"));
  assert.equal(saved.lang, "en");
  assert.equal(saved.theme, "dark");
});

test("default player name follows language and custom names persist", () => {
  const h = createHarness();
  assert.equal(h.$("player-name").value, "Spieler 1");
  assert.equal(h.$("start-button").disabled, false);
  h.click(h.langSwitch.children[1]);
  assert.equal(h.$("player-name").value, "Player 1");
  assert.equal(JSON.parse(h.storage.get("flaggen-quiz")).player, "Player 1");
  enterName(h, "Anna");
  assert.equal(h.$("start-button").disabled, false);
  assert.equal(JSON.parse(h.storage.get("flaggen-quiz")).player, "Anna");
  h.click(h.langSwitch.children[0]);
  assert.equal(h.$("player-name").value, "Anna");
  enterName(h, "");
  assert.equal(h.$("start-button").disabled, true);
});

test("settings dialog contains language and theme switches", () => {
  const h = createHarness();
  assert.equal(h.$("settings-button").getAttribute("aria-label"), "Einstellungen");
  h.click(h.$("settings-button"));
  assert.equal(h.$("settings-dialog").open, true);
  h.click(h.themeSwitch.children[1]);
  assert.equal(h.context.document.documentElement.dataset.theme, "dark");
  h.click(h.langSwitch.children[1]);
  assert.equal(h.context.document.documentElement.lang, "en");
  assert.equal(h.$("settings-button").getAttribute("aria-label"), "Settings");
  h.click(h.$("settings-close"));
  assert.equal(h.$("settings-dialog").open, false);
});

test("full round flow: search, correct answer, wrong answer, game over", () => {
  const h = createHarness();
  startGame(h);

  assert.equal(h.$("screen-game").hidden, false);
  assert.equal(h.$("brand").textContent, "Spieler: Anna");
  assert.equal(h.$("lives").children.length, 3);
  assert.equal(h.$("lives").children.every((heart) => !heart.classList.contains("lost")), true);
  assert.equal(h.listButtons().length, 197);

  h.$("search").value = "germany";
  h.$("search").dispatch("input", { target: h.$("search") });
  assert.equal(h.listButtons().length, 1);
  assert.equal(h.listButtons()[0].textContent, "Deutschland");
  h.$("search").value = "";
  h.$("search").dispatch("input", { target: h.$("search") });
  assert.equal(h.listButtons().length, 197);

  // Correct answer.
  const first = h.currentCountry();
  assert.equal(h.$("flag").alt, "Zu erratende Flagge");
  assert.equal(h.$("flag").width, 1000);
  assert.ok(h.$("flag").height > 0);
  const correctButton = h.listButtons().find((button) => button.dataset.iso === first.iso);
  h.click(correctButton);
  assert.equal(h.$("score").textContent, 10);
  assert.equal(h.$("streak").textContent, 1);
  assert.equal(h.$("feedback").className, "feedback correct");
  assert.equal(h.listButtons().every((button) => button.disabled), true);
  assert.equal(
    h.listButtons().find((button) => button.dataset.iso === first.iso).classList.contains("correct"),
    true,
  );
  assert.equal(h.$("next-button").hidden, false);
  h.click(h.$("next-button"));
  assert.equal(h.$("feedback").textContent, "");
  assert.equal(h.listButtons().every((button) => !button.disabled), true);

  // Three wrong answers end the game.
  for (let i = 0; i < 3; i++) {
    const current = h.currentCountry();
    const wrongButton = h.listButtons().find((button) => button.dataset.iso !== current.iso);
    h.click(wrongButton);
    assert.equal(h.$("feedback").className, "feedback wrong");
    assert.equal(h.$("next-button").hidden, false);
    const afterWrong = h.listButtons();
    assert.equal(
      afterWrong.find((button) => button.dataset.iso === wrongButton.dataset.iso).classList.contains("wrong"),
      true,
    );
    assert.equal(
      afterWrong.find((button) => button.dataset.iso === current.iso).classList.contains("correct"),
      true,
    );
    h.click(h.$("next-button"));
  }

  assert.equal(h.$("screen-over").hidden, false);
  assert.equal(h.$("over-score").textContent, 10);
  assert.equal(h.$("over-highscore").textContent, 10);
  assert.equal(h.$("over-streak").textContent, 1);
  assert.equal(h.$("new-highscore").hidden, false);
  const saved = JSON.parse(h.storage.get("flaggen-quiz"));
  assert.deepEqual(saved.scores["flag:all"], [{ name: "Anna", score: 10 }]);

  h.click(h.$("again-button"));
  assert.equal(h.$("screen-game").hidden, false);
  assert.equal(h.$("score").textContent, 0);
  assert.equal(h.$("lives").children.length, 3);

  h.click(h.$("home-button"));
  assert.equal(h.$("brand").textContent, "Flaggen-Quiz");
});

test("aborting via player name asks for confirmation and discards the round", () => {
  const h = createHarness();
  startGame(h);
  assert.equal(h.$("brand").textContent, "Spieler: Anna");
  assert.equal(h.$("brand").disabled, false);
  assert.equal(h.$("brand").classList.contains("abortable"), true);
  const current = h.currentCountry();
  h.click(h.listButtons().find((button) => button.dataset.iso === current.iso));

  h.click(h.$("brand"));
  assert.equal(h.$("abort-dialog").open, true);
  assert.equal(h.$("screen-game").hidden, false);
  h.click(h.$("abort-cancel"));
  assert.equal(h.$("abort-dialog").open, false);
  assert.equal(h.$("screen-game").hidden, false);

  h.click(h.$("brand"));
  h.click(h.$("abort-confirm"));
  assert.equal(h.$("abort-dialog").open, false);
  assert.equal(h.$("screen-start").hidden, false);
  assert.equal(h.$("screen-game").hidden, true);
  assert.equal(h.$("brand").textContent, "Flaggen-Quiz");
  assert.equal(h.$("brand").disabled, true);
  const saved = JSON.parse(h.storage.get("flaggen-quiz"));
  assert.equal(saved.scores["flag:all"], undefined);
});

test("keyboard arrow keys and Enter select a country from the list", () => {
  const h = createHarness();
  startGame(h);
  h.$("search").dispatch("keydown", { key: "ArrowDown", preventDefault() {} });
  assert.equal(h.listButtons()[0].classList.contains("active"), true);
  h.$("search").dispatch("keydown", { key: "ArrowDown", preventDefault() {} });
  assert.equal(h.listButtons()[1].classList.contains("active"), true);
  h.$("search").dispatch("keydown", { key: "Enter", preventDefault() {} });
  assert.equal(h.$("next-button").hidden, false);
});

test("played countries are removed from the list and search", () => {
  const h = createHarness();
  startGame(h);
  const first = h.currentCountry();
  h.click(h.listButtons().find((button) => button.dataset.iso === first.iso));
  h.click(h.$("next-button"));
  assert.equal(h.listButtons().length, 196);
  assert.equal(h.listButtons().some((button) => button.dataset.iso === first.iso), false);

  h.$("search").value = first.name.de;
  h.$("search").dispatch("input", { target: h.$("search") });
  assert.equal(h.listButtons().some((button) => button.dataset.iso === first.iso), false);
});

test("search and language switch work during the game", () => {
  const h = createHarness();
  startGame(h);
  const current = h.currentCountry();

  h.click(h.langSwitch.children[1]);
  assert.equal(h.$("flag").alt, "Flag to guess");
  assert.equal(h.$("brand").textContent, "Player: Anna");
  assert.equal(h.listButtons().length, 197);
  const englishName = h.listButtons().find((button) => button.dataset.iso === current.iso).textContent;
  assert.equal(englishName, current.name.en);

  h.$("search").value = "elfenbeinkuste";
  h.$("search").dispatch("input", { target: h.$("search") });
  // In English mode the German name still matches via the shared search index.
  assert.equal(h.listButtons().length, 1);
  assert.equal(h.listButtons()[0].dataset.iso, "CI");

  h.$("search").value = "zzzz";
  h.$("search").dispatch("input", { target: h.$("search") });
  assert.equal(h.listButtons().length, 0);
  assert.equal(h.$("country-list").children[0].textContent, "No country found.");
});

test("region selection limits game pool and highscore is stored per selection", () => {
  const h = createHarness();
  const europe = countries.filter((country) => country.continent === "Europe");
  const europeButton = h.regionSwitch.children.find((button) => button.dataset.continent === "Europe");

  for (const button of h.regionSwitch.children) {
    if (button !== europeButton) h.click(button);
  }
  assert.equal(europeButton.getAttribute("aria-pressed"), "true");
  assert.equal(
    h.regionSwitch.children.filter((button) => button.getAttribute("aria-pressed") === "true").length,
    1,
  );

  // The last remaining region cannot be deselected.
  h.click(europeButton);
  assert.equal(europeButton.getAttribute("aria-pressed"), "true");
  assert.deepEqual(JSON.parse(h.storage.get("flaggen-quiz")).regions, ["Europe"]);

  startGame(h);
  assert.equal(h.listButtons().length, europe.length);
  assert.equal(
    h.listButtons().every((button) => europe.some((country) => country.iso === button.dataset.iso)),
    true,
  );

  const current = h.currentCountry();
  h.click(h.listButtons().find((button) => button.dataset.iso === current.iso));
  h.click(h.$("next-button"));
  assert.equal(h.$("score").textContent, 10);

  for (let i = 0; i < 3; i++) {
    const target = h.currentCountry();
    const wrongButton = h.listButtons().find((button) => button.dataset.iso !== target.iso);
    h.click(wrongButton);
    h.click(h.$("next-button"));
  }

  assert.equal(h.$("screen-over").hidden, false);
  assert.equal(h.$("over-highscore").textContent, 10);
  const saved = JSON.parse(h.storage.get("flaggen-quiz"));
  assert.equal(saved.scores["flag:Europe"].length, 1);
  assert.equal(saved.scores["flag:Europe"][0].score, 10);
  assert.equal(saved.scores["flag:all"], undefined);

  h.click(h.$("home-button"));
  assert.equal(h.$("scoreboard").hidden, false);
  assert.equal(h.$("score-list").children.length, 1);
  assert.equal(h.$("score-list").children[0].children[1].textContent, "Anna");
  assert.equal(h.$("score-list").children[0].children[2].textContent, "10");

  for (const button of h.regionSwitch.children) {
    if (button.getAttribute("aria-pressed") === "false") h.click(button);
  }
  assert.equal(h.$("scoreboard").hidden, true);
  startGame(h);
  assert.equal(h.listButtons().length, 197);
});

test("mode switch offers flag, pie and squares and persists the choice", () => {
  const h = createHarness();
  const pieButton = h.modeSwitch.children[1];
  const squaresButton = h.modeSwitch.children[2];
  h.click(pieButton);
  assert.equal(pieButton.getAttribute("aria-pressed"), "true");
  assert.equal(JSON.parse(h.storage.get("flaggen-quiz")).mode, "pie");
  h.click(squaresButton);
  assert.equal(squaresButton.getAttribute("aria-pressed"), "true");
  assert.equal(JSON.parse(h.storage.get("flaggen-quiz")).mode, "squares");
});

test("color mode renders a pie chart instead of the flag", () => {
  const h = createHarness();
  h.click(h.modeSwitch.children[1]);
  startGame(h);
  assert.equal(h.$("flag").hidden, true);
  assert.equal(h.colorView.hidden, false);
  assert.match(h.colorView.innerHTML, /<svg/);
  assert.match(h.colorView.innerHTML, /<path|<circle/);
  assert.ok(!h.colorView.innerHTML.includes("debug-values"));
  assert.equal(h.colorView.getAttribute("aria-label"), "Farben der Flagge");
  assert.equal(h.listButtons().length, 197);

  h.click(h.langSwitch.children[1]);
  assert.equal(h.colorView.getAttribute("aria-label"), "Flag colors");
});

test("square grid keeps colors together and splits boundaries vertically", () => {
  const h = createHarness({}, "", 0);
  h.click(h.modeSwitch.children[2]);
  startGame(h);
  const html = h.colorView.innerHTML;
  const rects = (html.match(/<rect [^>]*\/>/g) || []).filter((rect) => !rect.includes("stroke="));
  assert.equal(rects.filter((rect) => rect.includes('width="10" height="10"')).length, 97);
  assert.equal(rects.every((rect) => rect.includes('height="10"')), true);
  assert.ok(rects.includes('<rect x="40" y="30" width="9" height="10" fill="#d50032"/>'));
  assert.ok(rects.includes('<rect x="49" y="30" width="1" height="10" fill="#10069f"/>'));
  assert.ok(rects.includes('<rect x="80" y="60" width="6" height="10" fill="#10069f"/>'));
  assert.ok(rects.includes('<rect x="86" y="60" width="4" height="10" fill="#fedd00"/>'));
  assert.ok(rects.includes('<rect x="60" y="90" width="8" height="10" fill="#fedd00"/>'));
  assert.ok(rects.includes('<rect x="68" y="90" width="2" height="10" fill="#c6aa76"/>'));
  assert.ok(rects.includes('<rect x="70" y="90" width="10" height="10" fill="#c6aa76"/>'));
  assert.ok(rects.includes('<rect x="80" y="90" width="10" height="10" fill="#c6aa76"/>'));
  assert.ok(rects.includes('<rect x="90" y="90" width="10" height="10" fill="#c6aa76"/>'));
});

test("color mode reveals the flag on the right after an answer", () => {
  const h = createHarness();
  h.click(h.modeSwitch.children[1]);
  startGame(h);
  assert.equal(h.$("flag").hidden, true);
  assert.equal(h.$("flag-frame").classList.contains("color-reveal"), false);

  h.click(h.listButtons()[0]);
  assert.equal(h.$("flag").hidden, false);
  assert.equal(h.$("flag-frame").classList.contains("color-reveal"), true);
  assert.equal(h.$("next-button").hidden, false);

  h.click(h.$("next-button"));
  assert.equal(h.$("flag").hidden, true);
  assert.equal(h.$("flag-frame").classList.contains("color-reveal"), false);
});

test("squares mode renders a 10x10 square grid with finer sub-colors", () => {
  const h = createHarness();
  h.click(h.modeSwitch.children[2]);
  startGame(h);
  assert.match(h.colorView.innerHTML, /class="color-squares"/);
  assert.match(h.colorView.innerHTML, /M10 0V100M0 10H100/);
  assert.ok((h.colorView.innerHTML.match(/<rect /g) || []).length >= 100);
  assert.ok(!h.colorView.innerHTML.includes("<span"));
});

test("stored settings restore language, theme, mode, regions, player and scores", () => {
  const h = createHarness({
    "flaggen-quiz": JSON.stringify({
      lang: "en",
      theme: "dark",
      mode: "squares",
      regions: ["Europe", "Asia"],
      player: "Anna",
      scores: {
        "squares:Europe,Asia": [
          { name: "Anna", score: 50 },
          { name: "Anna", score: 30 },
          { name: "Ben", score: 40 },
        ],
      },
    }),
  });
  assert.equal(h.context.document.documentElement.lang, "en");
  assert.equal(h.context.document.documentElement.dataset.theme, "dark");
  assert.equal(h.modeSwitch.children[2].getAttribute("aria-pressed"), "true");
  const pressed = h.regionSwitch.children
    .filter((button) => button.getAttribute("aria-pressed") === "true")
    .map((button) => button.dataset.continent);
  assert.deepEqual(pressed, ["Europe", "Asia"]);
  assert.equal(h.$("player-name").value, "Anna");
  assert.equal(h.$("start-button").disabled, false);
  assert.equal(h.$("scoreboard").hidden, false);
  assert.equal(h.$("score-list").children.length, 2);
  assert.equal(h.$("score-list").children[0].children[1].textContent, "Anna");
  assert.equal(h.$("score-list").children[0].children[2].textContent, "50");
  assert.equal(h.$("score-list").children[1].children[1].textContent, "Ben");
  assert.equal(h.$("score-list").children[1].children[2].textContent, "40");
});

test("crafted localStorage score keys do not crash startup", () => {
  const h = createHarness({
    "flaggen-quiz": '{"scores":{"__proto__":[{"name":"x","score":1}]},"highscores":{"constructor":5}}',
  });
  assert.equal(h.$("screen-start").hidden, false);
  assert.equal(h.$("player-name").value, "Spieler 1");
});

test("completing all countries in selected regions shows victory screen", () => {
  const h = createHarness();
  const oceania = countries.filter((country) => country.continent === "Oceania");
  const oceaniaButton = h.regionSwitch.children.find((button) =>
    button.dataset.continent === "Oceania");
  for (const button of h.regionSwitch.children) {
    if (button !== oceaniaButton) h.click(button);
  }
  startGame(h);
  assert.equal(h.listButtons().length, oceania.length);
  for (let i = 0; i < oceania.length; i++) {
    const current = h.currentCountry();
    h.click(h.listButtons().find((button) => button.dataset.iso === current.iso));
    h.click(h.$("next-button"));
  }
  assert.equal(h.$("screen-victory").hidden, false);
  assert.equal(h.$("screen-game").hidden, true);
  assert.equal(h.$("victory-trophy").className, "trophy gold");
  assert.equal(h.$("victory-trophy-label").textContent, "Goldpokal");
  assert.equal(h.$("victory-new-highscore").hidden, false);
  const saved = JSON.parse(h.storage.get("flaggen-quiz"));
  const score = saved.scores["flag:Oceania"][0].score;
  assert.ok(score > 0);
  assert.equal(h.$("victory-score").textContent, score);
  assert.equal(h.$("victory-highscore").textContent, score);

  h.click(h.$("victory-home"));
  assert.equal(h.$("screen-start").hidden, false);
  assert.equal(h.$("screen-victory").hidden, true);
});

test("legacy color mode and style migrate to pie or squares", () => {
  const h = createHarness({
    "flaggen-quiz": JSON.stringify({
      lang: "de",
      theme: "light",
      mode: "color",
      colorStyle: "squares",
      regions: ["Europe"],
      player: "Anna",
      scores: { "color:Europe": [{ name: "Anna", score: 30 }] },
    }),
  });
  assert.equal(h.modeSwitch.children[2].getAttribute("aria-pressed"), "true");
  assert.equal(h.$("score-list").children.length, 1);
  assert.equal(h.$("score-list").children[0].children[1].textContent, "Anna");
  assert.equal(h.$("score-list").children[0].children[2].textContent, "30");
});

test("debug mode shows flag, pie and squares without saving scores", () => {
  const h = createHarness({}, "?debug=1");
  startGame(h);
  assert.equal(h.$("flag").hidden, false);
  assert.equal(h.colorView.hidden, false);
  assert.match(h.colorView.innerHTML, /<svg/);
  assert.match(h.colorView.innerHTML, /color-squares/);
  assert.match(h.colorView.innerHTML, /debug-values/);
  assert.ok((h.colorView.innerHTML.match(/class="debug-value"/g) || []).length >= 2);
  assert.match(h.colorView.innerHTML, /\d+[,.]\d %/);
  assert.equal(h.$("flag-frame").classList.contains("debug"), true);

  const current = h.currentCountry();
  h.click(h.listButtons().find((button) => button.dataset.iso === current.iso));
  h.click(h.$("next-button"));
  assert.equal(h.$("score").textContent, 10);

  for (let i = 0; i < 3; i++) {
    const target = h.currentCountry();
    const wrongButton = h.listButtons().find((button) => button.dataset.iso !== target.iso);
    h.click(wrongButton);
    h.click(h.$("next-button"));
  }

  assert.equal(h.$("screen-over").hidden, false);
  assert.equal(h.$("over-highscore").textContent, 0);
  assert.equal(h.$("new-highscore").hidden, true);
  const saved = JSON.parse(h.storage.get("flaggen-quiz"));
  assert.equal(saved.scores["flag:all"], undefined);
});

test("gallery debug mode renders all flags with charts and percentages", () => {
  const h = createHarness({}, "?debug=all");
  assert.equal(h.$("screen-gallery").hidden, false);
  assert.equal(h.$("screen-start").hidden, true);
  const cards = h.$("gallery-grid").children;
  assert.equal(cards.length, 197);
  const first = cards[0];
  assert.equal(first.className, "gallery-card");
  assert.match(first.children[0].textContent, /·/);
  const charts = first.children[2];
  assert.match(charts.innerHTML, /<svg/);
  assert.match(charts.innerHTML, /class="color-squares"/);
  assert.match(charts.innerHTML, /class="debug-values"/);
  assert.match(charts.innerHTML, /\d+[,.]\d %/);

  const europeCount = countries.filter((country) => country.continent === "Europe").length;
  const europeButton = h.$("gallery-filter").children.find((button) =>
    button.dataset.galleryContinent === "Europe");
  h.click(europeButton);
  assert.equal(h.$("gallery-grid").children.length, europeCount);
  assert.equal(europeButton.getAttribute("aria-pressed"), "true");
  const allButton = h.$("gallery-filter").children.find((button) =>
    button.dataset.galleryContinent === "all");
  h.click(allButton);
  assert.equal(h.$("gallery-grid").children.length, 197);

  h.click(h.langSwitch.children[1]);
  assert.equal(h.$("screen-gallery").hidden, false);
  assert.equal(h.$("gallery-grid").children.length, 197);
  assert.equal(allButton.textContent, "All");

  const chip = (family) => h.$("gallery-color-filter").children.find((button) =>
    button.dataset.colorFamily === family);
  const familiesOf = (country) => new Set(country.colors.map((color) => Logic.colorFamily(color.hex)));
  const redCount = countries.filter((country) => familiesOf(country).has("red")).length;
  const redOrBlueCount = countries.filter((country) => {
    const families = familiesOf(country);
    return families.has("red") || families.has("blue");
  }).length;
  const onlyRedOrBlueCount = countries.filter((country) => {
    const families = familiesOf(country);
    return families.size === 2 && families.has("red") && families.has("blue");
  }).length;

  assert.equal(h.$("gallery-color-filter").children.length, 11);
  assert.equal(h.$("gallery-color-only").disabled, true);
  h.click(chip("red"));
  assert.equal(h.$("gallery-grid").children.length, redCount);
  assert.equal(h.$("gallery-color-only").disabled, false);
  h.click(chip("blue"));
  assert.equal(h.$("gallery-grid").children.length, redOrBlueCount);
  h.$("gallery-color-only").checked = true;
  h.$("gallery-color-only").dispatch("change", { target: h.$("gallery-color-only") });
  assert.equal(h.$("gallery-grid").children.length, onlyRedOrBlueCount);
});

test("gallery color-only filter requires all selected colors and no others", () => {
  const h = createHarness({}, "?debug=all");
  const chip = (family) => h.$("gallery-color-filter").children.find((button) =>
    button.dataset.colorFamily === family);
  for (const family of ["black", "red", "yellow"]) h.click(chip(family));
  h.$("gallery-color-only").checked = true;
  h.$("gallery-color-only").dispatch("change", { target: h.$("gallery-color-only") });
  const titles = h.$("gallery-grid").children.map((card) => card.children[0].textContent);
  assert.ok(titles.some((title) => title.startsWith("DE ·")));
  assert.ok(!titles.some((title) => title.startsWith("AL ·")));
});

test("legacy highscore migrates to a score entry for all regions", () => {
  const h = createHarness({
    "flaggen-quiz": JSON.stringify({ lang: "de", theme: "light", highscore: 42 }),
  });
  assert.equal(h.$("scoreboard").hidden, false);
  assert.equal(h.$("score-list").children.length, 1);
  assert.equal(h.$("score-list").children[0].children[1].textContent, "Spieler");
  assert.equal(h.$("score-list").children[0].children[2].textContent, "42");
});

test("leaderboard keeps the best score per player sorted by score", () => {
  const h = createHarness();
  startGame(h, "Anna");
  const first = h.currentCountry();
  h.click(h.listButtons().find((button) => button.dataset.iso === first.iso));
  h.click(h.$("next-button"));
  for (let i = 0; i < 3; i++) {
    const target = h.currentCountry();
    h.click(h.listButtons().find((button) => button.dataset.iso !== target.iso));
    h.click(h.$("next-button"));
  }
  h.click(h.$("home-button"));

  startGame(h, "Ben");
  for (let i = 0; i < 3; i++) {
    const target = h.currentCountry();
    h.click(h.listButtons().find((button) => button.dataset.iso !== target.iso));
    h.click(h.$("next-button"));
  }
  h.click(h.$("home-button"));

  startGame(h, "Anna");
  for (let i = 0; i < 3; i++) {
    const target = h.currentCountry();
    h.click(h.listButtons().find((button) => button.dataset.iso !== target.iso));
    h.click(h.$("next-button"));
  }
  h.click(h.$("home-button"));

  const entries = h.$("score-list").children;
  assert.equal(entries.length, 2);
  assert.equal(entries[0].children.length, 3);
  assert.equal(entries[0].children[1].textContent, "Anna");
  assert.equal(entries[0].children[2].textContent, "10");
  assert.equal(entries[1].children[1].textContent, "Ben");
  assert.equal(entries[1].children[2].textContent, "0");
  const saved = JSON.parse(h.storage.get("flaggen-quiz"));
  assert.deepEqual(saved.scores["flag:all"], [
    { name: "Anna", score: 10 },
    { name: "Ben", score: 0 },
  ]);
});

test("credits dialog lists all sources and highlights Oman", () => {
  const h = createHarness();
  h.click(h.$("credits-button"));
  assert.equal(h.$("credits-dialog").open, true);
  assert.equal(h.$("credits-list").children.length, 197);
  const attributed = h.$("credits-list").children.filter((item) => item.classList.contains("attribution"));
  assert.equal(attributed.length, 1);
  assert.equal(attributed[0].children[0].textContent, "Oman");
  assert.ok(h.$("oman-credit").children.length >= 4);
  h.click(h.$("credits-close"));
  assert.equal(h.$("credits-dialog").open, false);
});

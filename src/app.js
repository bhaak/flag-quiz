"use strict";

(() => {
  const STORAGE_KEY = "flaggen-quiz";

  const STRINGS = {
    de: {
      title: "Flaggen-Quiz",
      tagline: "Erkennst du die Flagge? Wähle das passende Land aus der Liste.",
      start: "Spiel starten",
      credits: "Credits",
      highscore: "Highscore",
      lives: "Leben",
      score: "Punkte",
      streak: "Serie",
      multiplier: "Multiplikator",
      searchPlaceholder: "Land suchen…",
      searchLabel: "Land suchen",
      next: "Weiter",
      showResults: "Ergebnis anzeigen",
      correct: "Richtig! +{points}",
      wrong: "Falsch! Richtig ist: {name}",
      gameOver: "Spiel vorbei",
      newHighscore: "Neuer Highscore!",
      bestStreak: "Beste Serie",
      playAgain: "Nochmal spielen",
      home: "Zur Startseite",
      creditsIntro: "Die Flaggen stammen von Wikimedia Commons. 196 von 197 Flaggen sind gemeinfrei (Public Domain).",
      omanPrefix: "Die Flagge des Oman steht unter der ",
      omanLicense: "Open Government Licence – Oman 1.0",
      omanMiddle: " und wurde von ",
      omanSource: "Wikimedia Commons",
      omanSuffix: " übernommen.",
      sources: "Alle Quellen anzeigen ({count})",
      close: "Schließen",
      languageLabel: "Sprache",
      themeLabel: "Design",
      themeLight: "Hell",
      themeDark: "Dunkel",
      noResults: "Kein Land gefunden.",
      regionsLabel: "Regionen",
      flagAlt: "Zu erratende Flagge",
      livesLabel: "Verbleibende Leben: {count}",
      continents: {
        Europe: "Europa",
        Asia: "Asien",
        Africa: "Afrika",
        "North America": "Nordamerika",
        "South America": "Südamerika",
        Oceania: "Ozeanien",
      },
    },
    en: {
      title: "Flag Quiz",
      tagline: "Do you recognize the flag? Pick the matching country from the list.",
      start: "Start game",
      credits: "Credits",
      highscore: "High score",
      lives: "Lives",
      score: "Score",
      streak: "Streak",
      multiplier: "Multiplier",
      searchPlaceholder: "Search country…",
      searchLabel: "Search country",
      next: "Next",
      showResults: "Show results",
      correct: "Correct! +{points}",
      wrong: "Wrong! The correct answer is: {name}",
      gameOver: "Game over",
      newHighscore: "New high score!",
      bestStreak: "Best streak",
      playAgain: "Play again",
      home: "Back to home",
      creditsIntro: "The flags are from Wikimedia Commons. 196 of 197 flags are public domain.",
      omanPrefix: "The flag of Oman is licensed under the ",
      omanLicense: "Open Government Licence – Oman 1.0",
      omanMiddle: " and was taken from ",
      omanSource: "Wikimedia Commons",
      omanSuffix: ".",
      sources: "Show all sources ({count})",
      close: "Close",
      languageLabel: "Language",
      themeLabel: "Theme",
      themeLight: "Light",
      themeDark: "Dark",
      noResults: "No country found.",
      regionsLabel: "Regions",
      flagAlt: "Flag to guess",
      livesLabel: "Lives remaining: {count}",
      continents: {
        Europe: "Europe",
        Asia: "Asia",
        Africa: "Africa",
        "North America": "North America",
        "South America": "South America",
        Oceania: "Oceania",
      },
    },
  };

  const $ = (id) => document.getElementById(id);

  const brand = $("brand");
  const langSwitch = $("lang-switch");
  const themeSwitch = $("theme-switch");
  const regionSwitch = $("region-options");
  const startHighscore = $("start-highscore");
  const startHighscoreValue = $("start-highscore-value");
  const startButton = $("start-button");
  const creditsButton = $("credits-button");
  const livesEl = $("lives");
  const scoreEl = $("score");
  const streakEl = $("streak");
  const multiplierEl = $("multiplier");
  const flagImg = $("flag");
  const feedbackEl = $("feedback");
  const search = $("search");
  const countryList = $("country-list");
  const nextButton = $("next-button");
  const newHighscoreEl = $("new-highscore");
  const overScore = $("over-score");
  const overStreak = $("over-streak");
  const overHighscore = $("over-highscore");
  const againButton = $("again-button");
  const homeButton = $("home-button");
  const creditsDialog = $("credits-dialog");
  const creditsClose = $("credits-close");
  const creditsIntro = $("credits-intro");
  const omanCredit = $("oman-credit");
  const sourcesSummary = $("sources-summary");
  const creditsList = $("credits-list");

  let settings = loadSettings();
  let game = null;
  let query = "";
  let timer = null;
  let flagUrl = null;
  let currentScreen = "start";
  let gameHighscoreKey = "";

  function loadSettings() {
    let stored = {};
    try {
      stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}") || {};
    } catch (error) {
      stored = {};
    }
    const prefersDark = typeof matchMedia === "function"
      && matchMedia("(prefers-color-scheme: dark)").matches;
    const browserLang = (navigator.language || "en").toLowerCase().startsWith("de") ? "de" : "en";
    const allRegions = Logic.CONTINENT_ORDER.slice();
    let regions = Array.isArray(stored.regions)
      ? allRegions.filter((continent) => stored.regions.includes(continent))
      : allRegions;
    if (!regions.length) regions = allRegions;
    const highscores = {};
    if (stored.highscores && typeof stored.highscores === "object") {
      for (const [key, value] of Object.entries(stored.highscores)) {
        if (Number.isFinite(value) && value > 0) highscores[key] = Math.floor(value);
      }
    }
    if (Number.isFinite(stored.highscore) && stored.highscore > 0) {
      const legacyKey = Logic.highscoreKey("flag", allRegions);
      highscores[legacyKey] = Math.max(highscores[legacyKey] || 0, Math.floor(stored.highscore));
    }
    return {
      lang: stored.lang === "de" || stored.lang === "en" ? stored.lang : browserLang,
      theme: stored.theme === "light" || stored.theme === "dark"
        ? stored.theme
        : (prefersDark ? "dark" : "light"),
      regions,
      highscores,
    };
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (error) {
      // Storage can be unavailable, the game still works without persistence.
    }
  }

  function t(key, vars) {
    let value = STRINGS[settings.lang][key];
    if (value === undefined) value = STRINGS.en[key] !== undefined ? STRINGS.en[key] : key;
    if (vars) {
      for (const [name, replacement] of Object.entries(vars)) {
        value = value.replace("{" + name + "}", String(replacement));
      }
    }
    return value;
  }

  function applyTheme() {
    document.documentElement.dataset.theme = settings.theme;
    for (const button of themeSwitch.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.dataset.theme === settings.theme));
    }
  }

  function currentHighscore() {
    return settings.highscores[Logic.highscoreKey("flag", settings.regions)] || 0;
  }

  function renderRegionOptions() {
    regionSwitch.setAttribute("aria-label", t("regionsLabel"));
    for (const button of regionSwitch.querySelectorAll("button[data-continent]")) {
      const continent = button.dataset.continent;
      button.textContent = STRINGS[settings.lang].continents[continent];
      button.setAttribute("aria-pressed", String(settings.regions.includes(continent)));
    }
  }

  function applyLanguage() {
    document.documentElement.lang = settings.lang;
    document.title = t("title");
    brand.textContent = t("title");
    for (const element of document.querySelectorAll("[data-i18n]")) {
      element.textContent = t(element.dataset.i18n);
    }
    langSwitch.setAttribute("aria-label", t("languageLabel"));
    themeSwitch.setAttribute("aria-label", t("themeLabel"));
    renderRegionOptions();
    for (const button of langSwitch.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.dataset.lang === settings.lang));
    }
    search.setAttribute("placeholder", t("searchPlaceholder"));
    search.setAttribute("aria-label", t("searchLabel"));
    creditsClose.setAttribute("aria-label", t("close"));

    if (game) {
      flagImg.alt = t("flagAlt");
      if (currentScreen === "game") {
        renderHud();
        renderFeedback();
        renderList();
      }
      if (game.answered) {
        nextButton.textContent = !game.answered.correct && Logic.isGameOver(game)
          ? t("showResults")
          : t("next");
      }
    }
    if (creditsDialog.open) renderCredits();
  }

  function showScreen(name) {
    currentScreen = name;
    for (const section of document.querySelectorAll(".screen")) {
      section.hidden = section.id !== "screen-" + name;
    }
    if (name === "start") renderStart();
  }

  function renderStart() {
    const highscore = currentHighscore();
    const hasHighscore = highscore > 0;
    startHighscore.hidden = !hasHighscore;
    startHighscoreValue.textContent = highscore;
  }

  function flagAspectRatio(svg) {
    const viewBox = svg.match(/viewBox=["']\s*([-\d.eE]+)[,\s]+([-\d.eE]+)[,\s]+([-\d.eE]+)[,\s]+([-\d.eE]+)/);
    if (viewBox) {
      const width = Number(viewBox[3]);
      const height = Number(viewBox[4]);
      if (width > 0 && height > 0) return width / height;
    }
    const widthMatch = svg.match(/<svg\b[^>]*\bwidth=["']([\d.eE+-]+)(?:px)?["']/i);
    const heightMatch = svg.match(/<svg\b[^>]*\bheight=["']([\d.eE+-]+)(?:px)?["']/i);
    if (widthMatch && heightMatch) {
      const width = Number(widthMatch[1]);
      const height = Number(heightMatch[1]);
      if (width > 0 && height > 0) return width / height;
    }
    return 1.5;
  }

  function sizedSvg(svg, ratio) {
    if (!/viewBox=/i.test(svg)) return svg;
    const height = Math.round(1000 / ratio);
    return svg.replace(/<svg\b([^>]*)>/i, (match, attrs) => {
      const cleaned = attrs.replace(/\s(?:width|height)\s*=\s*["'][^"']*["']/gi, "");
      return `<svg${cleaned} width="1000" height="${height}">`;
    });
  }

  function showFlag(country) {
    if (flagUrl) URL.revokeObjectURL(flagUrl);
    const ratio = flagAspectRatio(country.svg);
    flagImg.width = 1000;
    flagImg.height = Math.round(1000 / ratio);
    flagUrl = URL.createObjectURL(new Blob([sizedSvg(country.svg, ratio)], { type: "image/svg+xml" }));
    flagImg.src = flagUrl;
  }

  function clearFlag() {
    if (flagUrl) {
      URL.revokeObjectURL(flagUrl);
      flagUrl = null;
    }
    flagImg.removeAttribute("src");
  }

  function renderHud() {
    scoreEl.textContent = game.score;
    streakEl.textContent = game.streak;
    multiplierEl.textContent = "×" + Logic.multiplierFor(game.streak);
    livesEl.replaceChildren();
    for (let i = 0; i < Logic.MAX_LIVES; i++) {
      const heart = document.createElement("span");
      heart.className = i < game.lives ? "heart" : "heart lost";
      heart.textContent = "♥";
      heart.setAttribute("aria-hidden", "true");
      livesEl.append(heart);
    }
    livesEl.setAttribute("aria-label", t("livesLabel", { count: game.lives }));
  }

  function renderFeedback() {
    if (!game || !game.answered) {
      feedbackEl.textContent = "";
      feedbackEl.className = "feedback";
      return;
    }
    if (game.answered.correct) {
      feedbackEl.textContent = t("correct", { points: game.answered.points });
      feedbackEl.className = "feedback correct";
    } else {
      feedbackEl.textContent = t("wrong", { name: game.current.name[settings.lang] });
      feedbackEl.className = "feedback wrong";
    }
  }

  function renderList() {
    if (!game) return;
    const countries = Logic.filterCountries(game.pool, query, settings.lang);
    const groups = Logic.groupByContinent(countries);
    countryList.replaceChildren();
    if (!groups.length) {
      const empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = t("noResults");
      countryList.append(empty);
      return;
    }
    const answered = game.answered;
    for (const group of groups) {
      const header = document.createElement("h2");
      header.className = "continent";
      header.textContent = STRINGS[settings.lang].continents[group.continent];
      countryList.append(header);
      for (const country of group.countries) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "country";
        button.textContent = country.name[settings.lang];
        button.dataset.iso = country.iso;
        if (answered) {
          button.disabled = true;
          if (country.iso === answered.correctIso) {
            button.classList.add("correct");
          } else if (country.iso === answered.iso) {
            button.classList.add("wrong");
          }
        }
        countryList.append(button);
      }
    }
  }

  function renderRound() {
    query = "";
    search.value = "";
    search.disabled = false;
    nextButton.hidden = true;
    nextButton.textContent = t("next");
    flagImg.alt = t("flagAlt");
    showFlag(game.current);
    renderHud();
    renderFeedback();
    renderList();
    if (typeof matchMedia === "function" && matchMedia("(pointer: fine)").matches) {
      search.focus({ preventScroll: true });
    }
  }

  function startGame() {
    clearTimeout(timer);
    const pool = Logic.filterByRegions(COUNTRIES, settings.regions);
    game = Logic.createGame(pool);
    gameHighscoreKey = Logic.highscoreKey("flag", settings.regions);
    showScreen("game");
    renderRound();
  }

  function chooseCountry(iso) {
    if (!game || game.answered) return;
    const result = Logic.answer(game, iso);
    if (!result) return;
    query = "";
    search.value = "";
    search.disabled = true;
    renderHud();
    renderFeedback();
    renderList();
    if (result.correct) {
      timer = setTimeout(advanceRound, 750);
    } else {
      nextButton.textContent = Logic.isGameOver(game) ? t("showResults") : t("next");
      nextButton.hidden = false;
      nextButton.focus();
    }
  }

  function advanceRound() {
    clearTimeout(timer);
    if (!game) return;
    if (Logic.isGameOver(game)) {
      finishGame();
      return;
    }
    Logic.advance(game);
    renderRound();
  }

  function finishGame() {
    const previous = settings.highscores[gameHighscoreKey] || 0;
    const isNewHighscore = game.score > previous;
    if (isNewHighscore) {
      settings.highscores[gameHighscoreKey] = game.score;
      saveSettings();
    }
    overScore.textContent = game.score;
    overStreak.textContent = game.bestStreak;
    overHighscore.textContent = settings.highscores[gameHighscoreKey] || 0;
    newHighscoreEl.hidden = !isNewHighscore;
    clearFlag();
    showScreen("over");
  }

  function renderCredits() {
    creditsIntro.textContent = t("creditsIntro");
    sourcesSummary.textContent = t("sources", { count: COUNTRIES.length });
    omanCredit.replaceChildren();
    const oman = COUNTRIES.find((country) => country.attributionRequired);
    if (oman) {
      omanCredit.append(document.createTextNode(t("omanPrefix")));
      const license = document.createElement("strong");
      license.textContent = t("omanLicense");
      omanCredit.append(license);
      omanCredit.append(document.createTextNode(t("omanMiddle")));
      const link = document.createElement("a");
      link.href = oman.sourceUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = t("omanSource");
      omanCredit.append(link);
      omanCredit.append(document.createTextNode(t("omanSuffix")));
    }
    creditsList.replaceChildren();
    const sorted = COUNTRIES.slice().sort((a, b) =>
      a.name[settings.lang].localeCompare(b.name[settings.lang], settings.lang)
    );
    for (const country of sorted) {
      const item = document.createElement("li");
      const link = document.createElement("a");
      link.href = country.sourceUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = country.name[settings.lang];
      item.append(link);
      item.append(document.createTextNode(" · " + country.license));
      if (country.attributionRequired) item.classList.add("attribution");
      creditsList.append(item);
    }
  }

  function openCredits() {
    renderCredits();
    if (typeof creditsDialog.showModal === "function") {
      if (!creditsDialog.open) creditsDialog.showModal();
    } else {
      creditsDialog.setAttribute("open", "");
    }
  }

  langSwitch.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-lang]");
    if (!button) return;
    settings.lang = button.dataset.lang;
    saveSettings();
    applyLanguage();
  });

  themeSwitch.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-theme]");
    if (!button) return;
    settings.theme = button.dataset.theme;
    saveSettings();
    applyTheme();
  });

  regionSwitch.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-continent]");
    if (!button) return;
    const continent = button.dataset.continent;
    const selected = settings.regions.includes(continent);
    if (selected && settings.regions.length === 1) return;
    settings.regions = selected
      ? settings.regions.filter((item) => item !== continent)
      : Logic.CONTINENT_ORDER.filter((item) => item === continent || settings.regions.includes(item));
    saveSettings();
    renderRegionOptions();
    renderStart();
  });

  startButton.addEventListener("click", startGame);
  againButton.addEventListener("click", startGame);
  homeButton.addEventListener("click", () => showScreen("start"));
  creditsButton.addEventListener("click", openCredits);
  creditsClose.addEventListener("click", () => creditsDialog.close());
  creditsDialog.addEventListener("click", (event) => {
    if (event.target === creditsDialog) creditsDialog.close();
  });
  nextButton.addEventListener("click", advanceRound);
  search.addEventListener("input", () => {
    query = search.value;
    renderList();
  });
  countryList.addEventListener("click", (event) => {
    const button = event.target.closest("button.country");
    if (button && !button.disabled) chooseCountry(button.dataset.iso);
  });

  applyTheme();
  applyLanguage();
  showScreen("start");
})();

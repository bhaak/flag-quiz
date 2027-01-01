"use strict";

(() => {
  const STORAGE_KEY = "flaggen-quiz";
  const COLOR_FAMILIES = [
    "black", "white", "gray", "red", "orange", "brown",
    "yellow", "green", "turquoise", "blue", "purple",
  ];
  const DEBUG = typeof location !== "undefined"
    && /(?:^|[?&#])debug(?:=(?:1|true|on))?(?:&|$)/.test(location.search + location.hash);
  const GALLERY = typeof location !== "undefined"
    && /(?:^|[?&#])(?:debug=all|gallery=1)(?:&|$)/.test(location.search + location.hash);

  const STRINGS = {
    de: {
      title: "Flaggen-Quiz",
      tagline: "Erkennst du die Flagge? Wähle das passende Land aus der Liste.",
      start: "Spiel starten",
      abortGame: "Spiel abbrechen",
      abortTitle: "Spiel abbrechen?",
      abortConfirm: "Wirklich abbrechen und zum Start-Bildschirm zurückkehren? Der aktuelle Fortschritt wird nicht gespeichert.",
      abortKeepPlaying: "Weiterspielen",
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
      victoryTitle: "Alle Flaggen geschafft!",
      trophyGold: "Goldpokal",
      trophySilver: "Silberpokal",
      trophyBronze: "Bronzepokal",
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
      settingsLabel: "Einstellungen",
      themeLight: "Hell",
      themeDark: "Dunkel",
      noResults: "Kein Land gefunden.",
      regionsLabel: "Regionen",
      playerNameLabel: "Spielername",
      playerNamePlaceholder: "Name eingeben…",
      playingAs: "Spieler: {name}",
      scoresLabel: "Bestenliste",
      modeLabel: "Modus",
      modeFlags: "Flaggen",
      modePie: "Kuchen",
      modeSquares: "Quadrate",
      colorAlt: "Farben der Flagge",
      galleryTitle: "Alle Flaggen (Debug)",
      galleryHint: "Flagge, Kuchen, Quadrate und Prozentwerte aller 197 Länder.",
      galleryFilterLabel: "Kontinent",
      galleryColorLabel: "Farben",
      allContinents: "Alle",
      onlySelectedColors: "Nur ausgewählte Farben",
      colorFamilies: {
        black: "Schwarz",
        white: "Weiß",
        gray: "Grau",
        red: "Rot",
        orange: "Orange",
        brown: "Braun",
        yellow: "Gelb",
        green: "Grün",
        turquoise: "Türkis/Hellblau",
        blue: "Blau",
        purple: "Violett",
      },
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
      abortGame: "Abort game",
      abortTitle: "Abort game?",
      abortConfirm: "Really abort and return to the start screen? Current progress will not be saved.",
      abortKeepPlaying: "Keep playing",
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
      victoryTitle: "All flags completed!",
      trophyGold: "Gold trophy",
      trophySilver: "Silver trophy",
      trophyBronze: "Bronze trophy",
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
      settingsLabel: "Settings",
      themeLight: "Light",
      themeDark: "Dark",
      noResults: "No country found.",
      regionsLabel: "Regions",
      playerNameLabel: "Player name",
      playerNamePlaceholder: "Enter name…",
      playingAs: "Player: {name}",
      scoresLabel: "High scores",
      modeLabel: "Mode",
      modeFlags: "Flags",
      modePie: "Pie",
      modeSquares: "Squares",
      colorAlt: "Flag colors",
      galleryTitle: "All flags (debug)",
      galleryHint: "Flag, pie, squares and percentages for all 197 countries.",
      galleryFilterLabel: "Continent",
      galleryColorLabel: "Colors",
      allContinents: "All",
      onlySelectedColors: "Only selected colors",
      colorFamilies: {
        black: "Black",
        white: "White",
        gray: "Gray",
        red: "Red",
        orange: "Orange",
        brown: "Brown",
        yellow: "Yellow",
        green: "Green",
        turquoise: "Turquoise/Light blue",
        blue: "Blue",
        purple: "Purple",
      },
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
  const settingsButton = $("settings-button");
  const settingsDialog = $("settings-dialog");
  const settingsClose = $("settings-close");
  const langSwitch = $("lang-switch");
  const themeSwitch = $("theme-switch");
  const regionSwitch = $("region-options");
  const modeSwitch = $("mode-switch");
  const colorView = $("color-view");
  const flagFrame = $("flag-frame");
  const playerNameInput = $("player-name");
  const scoreboard = $("scoreboard");
  const scoreList = $("score-list");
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
  const galleryGrid = $("gallery-grid");
  const galleryFilter = $("gallery-filter");
  const galleryColorFilter = $("gallery-color-filter");
  const galleryColorOnly = $("gallery-color-only");
  const nextButton = $("next-button");
  const newHighscoreEl = $("new-highscore");
  const overScore = $("over-score");
  const overStreak = $("over-streak");
  const overHighscore = $("over-highscore");
  const victoryTrophy = $("victory-trophy");
  const victoryTrophyLabel = $("victory-trophy-label");
  const victoryNewHighscore = $("victory-new-highscore");
  const victoryScore = $("victory-score");
  const victoryStreak = $("victory-streak");
  const victoryHighscore = $("victory-highscore");
  const victoryAgain = $("victory-again");
  const victoryHome = $("victory-home");
  const fireworksCanvas = $("fireworks");
  const againButton = $("again-button");
  const homeButton = $("home-button");
  const creditsDialog = $("credits-dialog");
  const abortDialog = $("abort-dialog");
  const abortCancel = $("abort-cancel");
  const abortConfirm = $("abort-confirm");
  const creditsClose = $("credits-close");
  const creditsIntro = $("credits-intro");
  const omanCredit = $("oman-credit");
  const sourcesSummary = $("sources-summary");
  const creditsList = $("credits-list");

  let settings = loadSettings();
  let game = null;
  let query = "";
  let flagUrl = null;
  let currentScreen = "start";
  let gameHighscoreKey = "";
  let gameMode = "flag";
  let activeIndex = -1;
  let galleryUrls = [];
  let galleryContinent = "all";
  const selectedColorFamilies = new Set();
  let galleryColorOnlyChecked = false;
  let victoryTrophyType = "gold";
  let fireworksFrame = null;
  let fireworksParticles = [];
  let fireworksResizeHandler = null;
  const FIREWORK_COLORS = ["#ff5a5f", "#ffd166", "#06d6a0", "#4cc9f0", "#c77dff", "#ffffff"];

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
    const legacyColorMode = stored.mode === "color"
      ? (stored.colorStyle === "squares" ? "squares" : "pie")
      : null;
    let mode = "flag";
    if (stored.mode === "flag" || stored.mode === "pie" || stored.mode === "squares") {
      mode = stored.mode;
    } else if (legacyColorMode) {
      mode = legacyColorMode;
    }
    const migrateKey = (key) => legacyColorMode && key.startsWith("color:")
      ? legacyColorMode + ":" + key.slice("color:".length)
      : key;
    const legacyName = browserLang === "de" ? "Spieler" : "Player";
    const scoreMaps = new Map();
    const addScore = (key, name, score) => {
      const trimmed = String(name).trim();
      if (!trimmed || !Number.isFinite(score) || score < 0) return;
      if (!scoreMaps.has(key)) scoreMaps.set(key, new Map());
      const map = scoreMaps.get(key);
      const value = Math.floor(score);
      const existing = map.get(trimmed);
      if (existing === undefined || value > existing) map.set(trimmed, value);
    };
    if (stored.scores && typeof stored.scores === "object") {
      for (const [key, entries] of Object.entries(stored.scores)) {
        if (!Array.isArray(entries)) continue;
        for (const entry of entries) {
          if (entry && typeof entry.name === "string") addScore(migrateKey(key), entry.name, entry.score);
        }
      }
    }
    if (stored.highscores && typeof stored.highscores === "object") {
      for (const [key, value] of Object.entries(stored.highscores)) {
        addScore(migrateKey(key), legacyName, value);
      }
    }
    if (Number.isFinite(stored.highscore) && stored.highscore > 0) {
      addScore(Logic.highscoreKey("flag", allRegions), legacyName, stored.highscore);
    }
    const scores = Object.create(null);
    for (const [key, map] of scoreMaps) {
      scores[key] = [...map.entries()].map(([name, score]) => ({ name, score }));
    }
    const lang = stored.lang === "de" || stored.lang === "en" ? stored.lang : browserLang;
    const defaultPlayer = lang === "de" ? "Spieler 1" : "Player 1";
    const storedPlayer = typeof stored.player === "string" ? stored.player.trim() : "";
    const player = storedPlayer || defaultPlayer;
    return {
      lang,
      theme: stored.theme === "light" || stored.theme === "dark"
        ? stored.theme
        : (prefersDark ? "dark" : "light"),
      mode,
      regions,
      player,
      scores,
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

  function currentScores() {
    const key = Logic.highscoreKey(settings.mode, settings.regions);
    return (settings.scores[key] || []).slice().sort((a, b) =>
      b.score - a.score || a.name.localeCompare(b.name, settings.lang)
    );
  }

  function renderScoreboard() {
    const entries = currentScores();
    scoreboard.hidden = entries.length === 0;
    scoreList.replaceChildren();
    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const item = document.createElement("li");
      item.className = "score-entry";
      const rank = document.createElement("span");
      rank.className = "score-rank";
      rank.textContent = String(i + 1);
      const name = document.createElement("span");
      name.className = "score-name";
      name.textContent = entry.name;
      const score = document.createElement("span");
      score.className = "score-value";
      score.textContent = String(entry.score);
      item.append(rank, name, score);
      scoreList.append(item);
    }
  }

  function applyModeSettings() {
    modeSwitch.setAttribute("aria-label", t("modeLabel"));
    for (const button of modeSwitch.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.dataset.mode === settings.mode));
    }
  }

  function renderRegionOptions() {
    regionSwitch.setAttribute("aria-label", t("regionsLabel"));
    for (const button of regionSwitch.querySelectorAll("button[data-continent]")) {
      const continent = button.dataset.continent;
      button.textContent = STRINGS[settings.lang].continents[continent];
      button.setAttribute("aria-pressed", String(settings.regions.includes(continent)));
    }
  }

  function renderBrand() {
    const playing = currentScreen === "game";
    brand.textContent = playing
      ? t("playingAs", { name: settings.player })
      : t("title");
    brand.disabled = !playing;
    brand.setAttribute("title", playing ? t("abortGame") : "");
    if (playing) brand.classList.add("abortable");
    else brand.classList.remove("abortable");
  }

  function applyLanguage() {
    document.documentElement.lang = settings.lang;
    document.title = t("title");
    const defaultPlayer = settings.lang === "de" ? "Spieler 1" : "Player 1";
    if (!settings.player || settings.player === "Spieler 1" || settings.player === "Player 1") {
      if (settings.player !== defaultPlayer) {
        settings.player = defaultPlayer;
        saveSettings();
      }
    }
    renderBrand();
    for (const element of document.querySelectorAll("[data-i18n]")) {
      element.textContent = t(element.dataset.i18n);
    }
    langSwitch.setAttribute("aria-label", t("languageLabel"));
    themeSwitch.setAttribute("aria-label", t("themeLabel"));
    settingsButton.setAttribute("aria-label", t("settingsLabel"));
    settingsClose.setAttribute("aria-label", t("close"));
    renderRegionOptions();
    applyModeSettings();
    for (const button of langSwitch.querySelectorAll("button")) {
      button.setAttribute("aria-pressed", String(button.dataset.lang === settings.lang));
    }
    search.setAttribute("placeholder", t("searchPlaceholder"));
    search.setAttribute("aria-label", t("searchLabel"));
    playerNameInput.setAttribute("placeholder", t("playerNamePlaceholder"));
    creditsClose.setAttribute("aria-label", t("close"));

    if (game) {
      flagImg.alt = t("flagAlt");
      colorView.setAttribute("aria-label", t("colorAlt"));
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
    if (currentScreen === "start") renderStart();
    if (currentScreen === "gallery") renderGallery();
    if (currentScreen === "victory") applyVictoryTrophy();
  }

  function applyVictoryTrophy() {
    const key = victoryTrophyType === "gold"
      ? "trophyGold"
      : victoryTrophyType === "silver" ? "trophySilver" : "trophyBronze";
    victoryTrophy.className = `trophy ${victoryTrophyType}`;
    victoryTrophy.setAttribute("aria-label", t(key));
    victoryTrophyLabel.textContent = t(key);
  }

  function renderGalleryFilter() {
    galleryFilter.setAttribute("aria-label", t("galleryFilterLabel"));
    for (const button of galleryFilter.querySelectorAll("button[data-gallery-continent]")) {
      const continent = button.dataset.galleryContinent;
      button.textContent = continent === "all"
        ? t("allContinents")
        : STRINGS[settings.lang].continents[continent];
      button.setAttribute("aria-pressed", String(continent === galleryContinent));
    }
    galleryColorFilter.setAttribute("aria-label", t("galleryColorLabel"));
    galleryColorFilter.replaceChildren();
    for (const family of COLOR_FAMILIES) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "color-chip";
      button.dataset.colorFamily = family;
      button.setAttribute("aria-pressed", String(selectedColorFamilies.has(family)));
      const swatch = document.createElement("span");
      swatch.className = `color-swatch color-${family}`;
      swatch.setAttribute("aria-hidden", "true");
      const label = document.createElement("span");
      label.textContent = STRINGS[settings.lang].colorFamilies[family];
      button.append(swatch, label);
      galleryColorFilter.append(button);
    }
    galleryColorOnly.disabled = selectedColorFamilies.size === 0;
    galleryColorOnly.checked = galleryColorOnlyChecked;
  }

  function colorFamiliesFor(country) {
    const families = new Set();
    for (const color of country.colors || []) {
      families.add(Logic.colorFamily(color.hex));
    }
    return families;
  }

  function renderGallery() {
    for (const url of galleryUrls) URL.revokeObjectURL(url);
    galleryUrls = [];
    galleryGrid.replaceChildren();
    renderGalleryFilter();
    let filtered = galleryContinent === "all"
      ? COUNTRIES
      : COUNTRIES.filter((country) => country.continent === galleryContinent);
    if (selectedColorFamilies.size > 0) {
      filtered = filtered.filter((country) => {
        const families = colorFamiliesFor(country);
        if (galleryColorOnlyChecked) {
          return families.size === selectedColorFamilies.size
            && [...selectedColorFamilies].every((family) => families.has(family));
        }
        return [...families].some((family) => selectedColorFamilies.has(family));
      });
    }
    const sorted = filtered.slice().sort((a, b) =>
      a.name[settings.lang].localeCompare(b.name[settings.lang], settings.lang)
    );
    for (const country of sorted) {
      const card = document.createElement("article");
      card.className = "gallery-card";
      const title = document.createElement("h2");
      title.className = "gallery-name";
      title.textContent = `${country.iso} · ${country.name[settings.lang]}`;
      const flag = document.createElement("img");
      flag.className = "gallery-flag";
      flag.alt = t("flagAlt");
      const ratio = flagAspectRatio(country.svg);
      flag.width = 1000;
      flag.height = Math.round(1000 / ratio);
      const url = URL.createObjectURL(new Blob([sizedSvg(country.svg, ratio)], { type: "image/svg+xml" }));
      galleryUrls.push(url);
      flag.src = url;
      const charts = document.createElement("div");
      charts.className = "gallery-charts";
      const colors = Array.isArray(country.colors) ? country.colors : [];
      charts.innerHTML = pieChart(colors) + squareGrid(colors) + debugValues(colors);
      card.append(title, flag, charts);
      galleryGrid.append(card);
    }
  }

  function stopFireworks() {
    if (fireworksFrame !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(fireworksFrame);
    }
    fireworksFrame = null;
    fireworksParticles = [];
    if (fireworksResizeHandler) {
      window.removeEventListener("resize", fireworksResizeHandler);
      fireworksResizeHandler = null;
    }
    if (fireworksCanvas && typeof fireworksCanvas.getContext === "function") {
      const ctx = fireworksCanvas.getContext("2d");
      if (ctx) ctx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
    }
  }

  function startFireworks() {
    stopFireworks();
    if (typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!fireworksCanvas || typeof fireworksCanvas.getContext !== "function") return;
    const ctx = fireworksCanvas.getContext("2d");
    if (!ctx || typeof requestAnimationFrame !== "function") return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      fireworksCanvas.width = Math.floor(width * dpr);
      fireworksCanvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    fireworksResizeHandler = resize;
    window.addEventListener("resize", resize);
    let lastTime = 0;
    let nextBurst = 0;
    const spawnBurst = () => {
      const x = width * (0.12 + Math.random() * 0.76);
      const y = height * (0.1 + Math.random() * 0.45);
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      const count = 42 + Math.floor(Math.random() * 24);
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 4.2;
        fireworksParticles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          life: 1,
          decay: 0.009 + Math.random() * 0.012,
          radius: 1.2 + Math.random() * 1.8,
        });
      }
    };
    const frame = (now) => {
      if (currentScreen !== "victory") return;
      if (!lastTime) lastTime = now;
      const dt = Math.min((now - lastTime) / 16.67, 3);
      lastTime = now;
      ctx.clearRect(0, 0, width, height);
      if (now >= nextBurst) {
        spawnBurst();
        nextBurst = now + 320 + Math.random() * 480;
      }
      for (let i = fireworksParticles.length - 1; i >= 0; i--) {
        const particle = fireworksParticles[i];
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += 0.055 * dt;
        particle.vx *= 0.985;
        particle.vy *= 0.985;
        particle.life -= particle.decay * dt;
        if (particle.life <= 0) {
          fireworksParticles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, particle.life);
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      fireworksFrame = requestAnimationFrame(frame);
    };
    fireworksFrame = requestAnimationFrame(frame);
  }

  function showScreen(name) {
    currentScreen = name;
    for (const section of document.querySelectorAll(".screen")) {
      section.hidden = section.id !== "screen-" + name;
    }
    renderBrand();
    if (name === "start") renderStart();
    if (name === "gallery") renderGallery();
    if (name === "victory") startFireworks();
    else stopFireworks();
  }

  function renderStart() {
    if (playerNameInput.value !== settings.player) {
      playerNameInput.value = settings.player;
    }
    startButton.disabled = !settings.player.trim();
    renderScoreboard();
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

  function pieChart(colors) {
    const radius = 46;
    const center = 50;
    const outline = `<circle cx="50" cy="50" r="${radius}" fill="none" stroke="currentColor" stroke-width="1"/>`;
    if (colors.length === 1) {
      return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="${radius}" fill="${colors[0].hex}"/>${outline}</svg>`;
    }
    let angle = -Math.PI / 2;
    let paths = "";
    for (const color of colors) {
      const sweep = color.share * Math.PI * 2;
      const end = angle + sweep;
      const x1 = center + radius * Math.cos(angle);
      const y1 = center + radius * Math.sin(angle);
      const x2 = center + radius * Math.cos(end);
      const y2 = center + radius * Math.sin(end);
      const large = sweep > Math.PI ? 1 : 0;
      paths += `<path d="M${center} ${center} L${x1.toFixed(3)} ${y1.toFixed(3)} A${radius} ${radius} 0 ${large} 1 ${x2.toFixed(3)} ${y2.toFixed(3)} Z" fill="${color.hex}"/>`;
      angle = end;
    }
    return `<svg viewBox="0 0 100 100" aria-hidden="true">${paths}${outline}</svg>`;
  }

  function squareGrid(colors) {
    const totalUnits = 1000;
    const raw = colors.map((color) => color.share * totalUnits);
    const units = raw.map((value) => Math.floor(value));
    const remaining = totalUnits - units.reduce((sum, value) => sum + value, 0);
    const order = raw
      .map((value, index) => [value - Math.floor(value), index])
      .sort((a, b) => b[0] - a[0] || a[1] - b[1]);
    for (let i = 0; i < remaining; i++) {
      units[order[i % order.length][1]] += 1;
    }

    const stream = [];
    for (let i = 0; i < colors.length; i++) {
      for (let j = 0; j < units[i]; j++) {
        stream.push(colors[i].hex);
      }
    }

    const rects = [];
    for (let slot = 0; slot < 100; slot++) {
      const mx = slot % 10;
      const my = Math.floor(slot / 10);
      const start = slot * 10;
      let x = 0;
      while (x < 10) {
        const hex = stream[start + x];
        let length = 1;
        while (x + length < 10 && stream[start + x + length] === hex) length += 1;
        rects.push(`<rect x="${mx * 10 + x}" y="${my * 10}" width="${length}" height="10" fill="${hex}"/>`);
        x += length;
      }
    }
    let lines = "";
    for (let i = 10; i < 100; i += 10) {
      lines += `M${i} 0V100M0 ${i}H100`;
    }
    return `<svg class="color-squares" viewBox="0 0 100 100" aria-hidden="true">${rects.join("")}<path d="${lines}" fill="none" stroke="currentColor" stroke-width="0.5"/><rect x="0.25" y="0.25" width="99.5" height="99.5" fill="none" stroke="currentColor" stroke-width="0.5"/></svg>`;
  }

  function debugValues(colors) {
    const items = colors.map((color) => {
      const value = (color.share * 100).toFixed(1);
      const percent = settings.lang === "de" ? value.replace(".", ",") : value;
      return `<span class="debug-value"><span class="debug-swatch" style="background-color:${color.hex}"></span>${percent} %</span>`;
    }).join("");
    return `<div class="debug-values">${items}</div>`;
  }

  function renderColorView(country) {
    colorView.setAttribute("aria-label", t("colorAlt"));
    const colors = Array.isArray(country.colors) ? country.colors : [];
    if (DEBUG) {
      colorView.classList.add("debug");
      colorView.innerHTML = pieChart(colors) + squareGrid(colors) + debugValues(colors);
      return;
    }
    colorView.classList.remove("debug");
    colorView.innerHTML = gameMode === "squares"
      ? squareGrid(colors)
      : pieChart(colors);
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
    const available = game.pool.filter((country) => !game.played.has(country.iso));
    const countries = Logic.filterCountries(available, query, settings.lang);
    const groups = Logic.groupByContinent(countries);
    countryList.replaceChildren();
    activeIndex = -1;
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

  function renderColorReveal() {
    if (DEBUG || gameMode === "flag") return;
    if (game && game.answered) {
      flagFrame.classList.add("color-reveal");
      flagImg.hidden = false;
      flagImg.alt = t("flagAlt");
      showFlag(game.current);
    } else {
      flagFrame.classList.remove("color-reveal");
      flagImg.hidden = true;
      clearFlag();
    }
  }

  function renderRound() {
    query = "";
    search.value = "";
    search.disabled = false;
    nextButton.hidden = true;
    nextButton.textContent = t("next");
    flagImg.alt = t("flagAlt");
    if (DEBUG) {
      flagFrame.classList.add("debug");
      flagFrame.classList.remove("color-reveal");
      flagImg.hidden = false;
      showFlag(game.current);
      colorView.hidden = false;
      renderColorView(game.current);
    } else if (gameMode !== "flag") {
      flagFrame.classList.remove("debug");
      colorView.hidden = false;
      renderColorView(game.current);
      renderColorReveal();
    } else {
      flagFrame.classList.remove("debug");
      flagFrame.classList.remove("color-reveal");
      colorView.hidden = true;
      colorView.replaceChildren();
      flagImg.hidden = false;
      showFlag(game.current);
    }
    renderHud();
    renderFeedback();
    renderList();
    if (typeof matchMedia === "function" && matchMedia("(pointer: fine)").matches) {
      search.focus({ preventScroll: true });
    }
  }

  function startGame() {
    const player = settings.player.trim();
    if (!player) return;
    settings.player = player;
    saveSettings();
    const pool = Logic.filterByRegions(COUNTRIES, settings.regions);
    game = Logic.createGame(pool);
    gameMode = settings.mode;
    gameHighscoreKey = Logic.highscoreKey(gameMode, settings.regions);
    showScreen("game");
    renderRound();
  }

  function openAbortDialog() {
    if (currentScreen !== "game") return;
    if (typeof abortDialog.showModal === "function") {
      if (!abortDialog.open) abortDialog.showModal();
    } else {
      abortDialog.setAttribute("open", "");
    }
  }

  function abortGame() {
    if (currentScreen !== "game") return;
    game = null;
    query = "";
    search.value = "";
    search.disabled = false;
    nextButton.hidden = true;
    activeIndex = -1;
    clearFlag();
    colorView.replaceChildren();
    colorView.hidden = true;
    flagFrame.classList.remove("debug");
    flagFrame.classList.remove("color-reveal");
    showScreen("start");
  }

  function chooseCountry(iso) {
    if (!game || game.answered) return;
    const result = Logic.answer(game, iso);
    if (!result) return;
    query = "";
    search.value = "";
    search.disabled = true;
    renderColorReveal();
    renderHud();
    renderFeedback();
    renderList();
    nextButton.textContent = Logic.isGameOver(game) ? t("showResults") : t("next");
    nextButton.hidden = false;
    nextButton.focus();
  }

  function advanceRound() {
    if (!game) return;
    if (Logic.isGameOver(game)) {
      finishGame();
      return;
    }
    if (Logic.isComplete(game)) {
      finishVictory();
      return;
    }
    Logic.advance(game);
    renderRound();
  }

  function recordRound() {
    const entries = settings.scores[gameHighscoreKey] || [];
    const previous = entries.reduce((max, entry) => Math.max(max, entry.score), 0);
    const isNewHighscore = !DEBUG && game.score > previous;
    if (!DEBUG) {
      if (!settings.scores[gameHighscoreKey]) settings.scores[gameHighscoreKey] = [];
      const player = settings.player.trim() || (settings.lang === "de" ? "Spieler" : "Player");
      const existing = settings.scores[gameHighscoreKey].find((entry) => entry.name === player);
      if (existing) {
        if (game.score > existing.score) existing.score = game.score;
      } else {
        settings.scores[gameHighscoreKey].push({ name: player, score: game.score });
      }
      saveSettings();
    }
    return {
      isNewHighscore,
      highscore: DEBUG ? previous : Math.max(previous, game.score),
    };
  }

  function finishGame() {
    const result = recordRound();
    overScore.textContent = game.score;
    overStreak.textContent = game.bestStreak;
    overHighscore.textContent = result.highscore;
    newHighscoreEl.hidden = !result.isNewHighscore;
    clearFlag();
    colorView.replaceChildren();
    colorView.hidden = true;
    flagFrame.classList.remove("debug");
    flagFrame.classList.remove("color-reveal");
    showScreen("over");
  }

  function finishVictory() {
    const result = recordRound();
    victoryTrophyType = Logic.trophyFor(game.lives);
    applyVictoryTrophy();
    victoryScore.textContent = game.score;
    victoryStreak.textContent = game.bestStreak;
    victoryHighscore.textContent = result.highscore;
    victoryNewHighscore.hidden = !result.isNewHighscore;
    clearFlag();
    colorView.replaceChildren();
    colorView.hidden = true;
    flagFrame.classList.remove("debug");
    flagFrame.classList.remove("color-reveal");
    showScreen("victory");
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

  modeSwitch.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-mode]");
    if (!button) return;
    settings.mode = button.dataset.mode;
    saveSettings();
    applyModeSettings();
    renderStart();
  });

  galleryFilter.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-gallery-continent]");
    if (!button) return;
    galleryContinent = button.dataset.galleryContinent;
    renderGallery();
  });

  galleryColorFilter.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-color-family]");
    if (!button) return;
    const family = button.dataset.colorFamily;
    if (selectedColorFamilies.has(family)) selectedColorFamilies.delete(family);
    else selectedColorFamilies.add(family);
    renderGallery();
  });

  galleryColorOnly.addEventListener("change", () => {
    galleryColorOnlyChecked = galleryColorOnly.checked;
    renderGallery();
  });

  playerNameInput.addEventListener("input", () => {
    settings.player = playerNameInput.value.trim();
    saveSettings();
    startButton.disabled = !settings.player;
  });

  function openSettings() {
    if (typeof settingsDialog.showModal === "function") {
      if (!settingsDialog.open) settingsDialog.showModal();
    } else {
      settingsDialog.setAttribute("open", "");
    }
  }

  brand.addEventListener("click", openAbortDialog);
  settingsButton.addEventListener("click", openSettings);
  settingsClose.addEventListener("click", () => settingsDialog.close());
  settingsDialog.addEventListener("click", (event) => {
    if (event.target === settingsDialog) settingsDialog.close();
  });
  abortCancel.addEventListener("click", () => abortDialog.close());
  abortConfirm.addEventListener("click", () => {
    abortDialog.close();
    abortGame();
  });
  abortDialog.addEventListener("click", (event) => {
    if (event.target === abortDialog) abortDialog.close();
  });
  startButton.addEventListener("click", startGame);
  againButton.addEventListener("click", startGame);
  victoryAgain.addEventListener("click", startGame);
  homeButton.addEventListener("click", () => showScreen("start"));
  victoryHome.addEventListener("click", () => showScreen("start"));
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
  search.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp" && event.key !== "Enter") return;
    const buttons = Array.from(countryList.querySelectorAll("button.country"))
      .filter((button) => !button.disabled);
    if (!buttons.length) return;
    if (event.key === "Enter") {
      if (activeIndex < 0) {
        if (!Logic.normalize(query)) return;
        activeIndex = 0;
      }
      event.preventDefault();
      const target = buttons[Math.min(activeIndex, buttons.length - 1)];
      if (target) chooseCountry(target.dataset.iso);
      return;
    }
    event.preventDefault();
    if (activeIndex < 0) activeIndex = event.key === "ArrowDown" ? 0 : buttons.length - 1;
    else activeIndex = (activeIndex + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
    for (let i = 0; i < buttons.length; i++) {
      if (i === activeIndex) buttons[i].classList.add("active");
      else buttons[i].classList.remove("active");
    }
    if (typeof buttons[activeIndex].scrollIntoView === "function") {
      buttons[activeIndex].scrollIntoView({ block: "nearest" });
    }
  });
  countryList.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const button = event.target.closest("button.country");
    if (!button) return;
    const buttons = Array.from(countryList.querySelectorAll("button.country"))
      .filter((item) => !item.disabled);
    const index = buttons.indexOf(button);
    if (index < 0) return;
    event.preventDefault();
    const next = (index + (event.key === "ArrowDown" ? 1 : -1) + buttons.length) % buttons.length;
    activeIndex = next;
    buttons[next].focus();
  });
  countryList.addEventListener("click", (event) => {
    const button = event.target.closest("button.country");
    if (button && !button.disabled) chooseCountry(button.dataset.iso);
  });

  applyTheme();
  applyLanguage();
  if (GALLERY) showScreen("gallery");
  else showScreen("start");
})();

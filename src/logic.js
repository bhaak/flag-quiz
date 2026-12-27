"use strict";

const Logic = (() => {
  const CONTINENT_ORDER = [
    "Europe", "Asia", "Africa", "North America", "South America", "Oceania",
  ];
  const MAX_LIVES = 3;

  function normalize(text) {
    return String(text)
      .toLowerCase()
      .replace(/ß/g, "ss")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function searchText(country) {
    const parts = [
      country.name.de,
      country.name.en,
      ...country.aliases.de,
      ...country.aliases.en,
    ];
    return normalize(parts.join(" "));
  }

  function filterCountries(countries, query, lang) {
    const tokens = normalize(query).split(" ").filter(Boolean);
    return countries
      .filter((country) => {
        if (!tokens.length) return true;
        const haystack = searchText(country);
        return tokens.every((token) => haystack.includes(token));
      })
      .sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
  }

  function groupByContinent(countries) {
    return CONTINENT_ORDER.map((continent) => ({
      continent,
      countries: countries.filter((country) => country.continent === continent),
    })).filter((group) => group.countries.length > 0);
  }

  function colorFamily(hex) {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;
    let hue = 0;
    if (delta !== 0) {
      if (max === r) hue = ((g - b) / delta) % 6;
      else if (max === g) hue = (b - r) / delta + 2;
      else hue = (r - g) / delta + 4;
      hue *= 60;
      if (hue < 0) hue += 360;
    }
    const saturation = max === 0 ? 0 : delta / max;
    const value = max;
    if (value < 0.15 && saturation < 0.35) return "black";
    if (saturation < 0.12) {
      if (value >= 0.85) return "white";
      if (value < 0.25) return "black";
      return "gray";
    }
    if (hue >= 10 && hue <= 55 && (value < 0.62 || (saturation < 0.55 && value < 0.82))) {
      return "brown";
    }
    if (hue < 15 || hue >= 330) return "red";
    if (hue < 40) return "orange";
    if (hue < 68) return "yellow";
    if (hue < 165) return "green";
    if (hue < 195) return "turquoise";
    if (hue < 255) {
      if ((hue < 205 && value >= 0.75) || (saturation < 0.8 && value >= 0.7)) {
        return "turquoise";
      }
      return "blue";
    }
    if (hue < 300) return "purple";
    return "red";
  }

  function filterByRegions(countries, regions) {
    if (!Array.isArray(regions) || !regions.length) return countries.slice();
    const selected = new Set(regions);
    return countries.filter((country) => selected.has(country.continent));
  }

  function highscoreKey(mode, regions) {
    const valid = CONTINENT_ORDER.filter((continent) =>
      Array.isArray(regions) && regions.includes(continent)
    );
    const suffix = valid.length === 0 || valid.length === CONTINENT_ORDER.length
      ? "all"
      : valid.join(",");
    return mode + ":" + suffix;
  }

  function shuffle(items, rng = Math.random) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function multiplierFor(streak) {
    return 1 + Math.floor(streak / 3);
  }

  function createGame(countries, rng = Math.random) {
    if (!countries.length) throw new Error("no countries");
    const game = {
      pool: countries,
      rng,
      queue: shuffle(countries, rng),
      current: null,
      score: 0,
      streak: 0,
      bestStreak: 0,
      lives: MAX_LIVES,
      answered: null,
      played: new Set(),
    };
    game.current = game.queue.pop();
    return game;
  }

  function answer(game, iso) {
    if (game.answered || game.lives <= 0) return null;
    const correct = iso === game.current.iso;
    let points = 0;
    if (correct) {
      points = 10 * multiplierFor(game.streak);
      game.score += points;
      game.streak += 1;
      game.bestStreak = Math.max(game.bestStreak, game.streak);
    } else {
      game.lives -= 1;
      game.streak = 0;
    }
    game.answered = {
      iso,
      correct,
      points,
      correctIso: game.current.iso,
    };
    return game.answered;
  }

  function isGameOver(game) {
    return game.lives <= 0;
  }

  function advance(game) {
    if (!game.answered || isGameOver(game)) return false;
    const previous = game.current;
    game.answered = null;
    game.played.add(previous.iso);
    if (!game.queue.length) {
      game.queue = shuffle(game.pool, game.rng);
      if (game.queue.length > 1 && game.queue[game.queue.length - 1].iso === previous.iso) {
        const i = Math.floor(game.rng() * (game.queue.length - 1));
        const last = game.queue.length - 1;
        [game.queue[i], game.queue[last]] = [game.queue[last], game.queue[i]];
      }
      game.played.clear();
    }
    game.current = game.queue.pop();
    return true;
  }

  return {
    CONTINENT_ORDER,
    MAX_LIVES,
    normalize,
    filterCountries,
    groupByContinent,
    colorFamily,
    filterByRegions,
    highscoreKey,
    shuffle,
    multiplierFor,
    createGame,
    answer,
    advance,
    isGameOver,
  };
})();

if (typeof module !== "undefined" && module.exports) {
  module.exports = Logic;
}

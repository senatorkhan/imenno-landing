// ИИ: Codex помог подготовить тесты подбора. Запись №4 в README.
// Run with "node tests/quiz.cjs". No browser or external package is needed.
const assert = require("node:assert/strict");
global.window = {};
require("../src/imenno-quiz-data.js");
const { scenarios, rank } = window.imennoQuizDemo;

const examples = {
  "on-the-move": "sleeve", "dim-light": "light", "at-table": "stand",
  coffee: "voucher", "home-brew": "drip", cafes: "voucher", "sweet-tooth": "chocolate",
};
let checked = 0;
for (const [key, scenario] of Object.entries(scenarios)) {
  for (const { id: clue } of scenario.clues) {
    for (const occasion of ["birthday", "attention"]) {
      for (const budget of [1500, 3000]) {
        for (let mask = 0; mask < 2 ** scenario.gifts.length; mask++) {
          const excluded = scenario.gifts.filter((_, i) => mask & (1 << i)).map(gift => gift.id);
          const answers = { clue, occasion, budget, excluded };
          const matches = rank(key, answers);
          if (!mask) assert.ok(matches.length, JSON.stringify(answers));
          if (!mask && budget === 3000 && occasion === "birthday") {
            assert.equal(matches[0].id, examples[clue]);
          }
          if (clue === "dim-light") {
            assert.deepEqual(matches.map(g => g.id), excluded.includes("light") ? [] : ["light"]);
          }
          for (const [i, gift] of matches.entries()) {
            assert.ok(gift.price <= budget && !excluded.includes(gift.id));
            assert.ok(gift.fit[clue].score > 0 && gift.fit[clue].text && gift.occasions[occasion].text);
            const skipped = matches.slice(0, i + 1).map(g => g.id);
            assert.deepEqual(rank(key, { ...answers, excluded: [...excluded, ...skipped] }), matches.slice(i + 1));
          }
          checked++;
        }
      }
    }
  }
}
assert.equal(checked, 224);
console.log(checked + " quiz combinations passed");

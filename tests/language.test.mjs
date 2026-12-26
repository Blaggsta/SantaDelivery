import test from "node:test";
import assert from "node:assert/strict";
import { LANGUAGES, inLanguage } from "../js/language.js";
import { TOYS } from "../js/toys.js";
import { Game } from "../js/game.js";

// Every entry's path and type, except the toys, which only translations have.
const shape = (o, at = "") => Object.entries(o)
  .filter(([k]) => at || !["toys", "era"].includes(k))
  .flatMap(([k, v]) => (typeof v === "object" ? shape(v, `${at}${k}.`) : [`${at}${k}: ${typeof v}`])).sort();
const plain = (s) => s.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");

for (const [code, { words }] of Object.entries(LANGUAGES)) {
  test(`${code}: has all the wording`, () => {
    assert.deepEqual(shape(words), shape(LANGUAGES.en.words));
  });

  test(`${code}: 60 toys, with their own names and clues that don't give the name away`, () => {
    const { toys } = inLanguage(code);
    assert.deepEqual(toys.map((t) => t.id), TOYS.map((t) => t.id));
    if (words.toys) assert.deepEqual(Object.keys(words.toys).sort(), TOYS.map((t) => t.id).sort());
    for (const key of ["name", "easy", "hard"]) assert.equal(new Set(toys.map((t) => t[key])).size, 60, key);
    for (const t of toys) {
      assert.ok(t.name && t.era && t.easy && t.hard, t.id);
      for (const clue of [t.easy, t.hard]) {
        assert.ok(!plain(clue).includes(plain(t.name)), `${t.name} gives itself away`);
        if (code === "en") continue; // the English clues are settled
        // Compares the start of each word, because Greek endings change.
        for (const word of plain(t.name).split(/[\s-]+/).filter((w) => w.length > 4)) {
          assert.ok(!plain(clue).includes(word.slice(0, 5)), `${t.name}: "${clue}"`);
        }
      }
    }
  });

  test(`${code}: a level can be won`, () => {
    const g = new Game(20, inLanguage(code).toys);
    while (g.status === "playing") {
      g.timeLeft = 99;
      g.update(0.05);
      const item = g.items.find((i) => !i.gone && i.toy === g.order.toy);
      if (item) g.zap(item.id);
    }
    assert.equal(g.status, "won");
  });
}

test("an unknown language falls back to English", () => {
  for (const code of ["xx", undefined, "toString"]) assert.equal(inLanguage(code).lang, "en");
});

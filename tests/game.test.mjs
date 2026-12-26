import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "../js/game.js";
import { TOYS } from "../js/toys.js";
import { hasArt, artUrl } from "../js/art.js";
import { newRule, levelSettings, MAX_TOYS_BETWEEN, WRONG_TOY_SECONDS, NAME_REVEAL_SECONDS } from "../js/levels.js";
import { newProgress, withReset, withWin } from "../js/progress.js";

// Repeatable random numbers, so a failure can be run again.
function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const make = (level, seed = 1, onEvent) => new Game(level, TOYS, { random: seeded(seed), onEvent });
const find = (g, wanted) => g.items.find((i) => !i.gone && (i.toy === g.order.toy) === wanted);
function waitFor(g, wanted) {
  while (!find(g, wanted)) { g.timeLeft = 99; g.update(0.05); }
  return find(g, wanted);
}

test("60 toys, each with its own id, name, clues and drawing", () => {
  assert.equal(TOYS.length, 60);
  for (const key of ["id", "name", "easy", "hard"]) assert.equal(new Set(TOYS.map((t) => t[key])).size, 60, key);
  for (const t of TOYS) {
    assert.ok(hasArt(t.id), t.id);
    assert.ok(!/undefined|NaN/.test(artUrl(t.id)), t.id);
    for (const clue of [t.easy, t.hard]) assert.ok(!clue.toLowerCase().includes(t.name.toLowerCase()), `${t.name} gives itself away`);
  }
});

test("the right toy goes to Santa, once", () => {
  const g = make(1), item = waitFor(g, true);
  assert.equal(g.zap(item.id), "right");
  assert.equal(g.sent, 1);
  assert.equal(g.zap(item.id), "");
  assert.equal(g.sent, 1);
});

test("a wrong toy costs time, stays on the belt, and a double tap only costs once", () => {
  const g = make(1), item = waitFor(g, false), before = g.timeLeft;
  assert.equal(g.zap(item.id), "wrong");
  assert.equal(g.zap(item.id), "");
  assert.equal(before - g.timeLeft, WRONG_TOY_SECONDS);
  assert.ok(g.items.includes(item) && !item.gone);
});

test("the level is lost when time runs out, even through a wrong toy", () => {
  const events = [], g = make(1, 1, (n) => events.push(n));
  g.timeLeft = 1;
  g.zap(find(g, false).id);
  assert.equal(g.status, "lost");
  assert.equal(g.timeLeft, 0);
  assert.deepEqual(events, ["wrong", "lose"]);
});

test("finishing every order wins", () => {
  const events = [], g = make(8, 3, (n) => events.push(n));
  while (g.status === "playing") g.zap(waitFor(g, true).id);
  assert.equal(g.status, "won");
  assert.equal(events.filter((n) => n === "right").length, g.total);
  assert.equal(events.filter((n) => n === "order").length, g.orders.length - 1);
  assert.equal(events.at(-1), "win");
});

test("a wanted toy comes at least every 5, and others don't repeat too soon", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const g = make(30, seed), seen = new Map();
    while (seen.size < 300) { g.timeLeft = 99; g.update(0.05); for (const i of g.items) seen.set(i.id, i.toy); }
    let gap = 0;
    const list = [...seen.values()];
    list.forEach((toy, n) => {
      gap = toy === g.order.toy ? 0 : gap + 1;
      assert.ok(gap < MAX_TOYS_BETWEEN);
      if (gap) assert.ok(!list.slice(Math.max(0, n - 8), n).includes(toy), toy.id);
    });
    assert.equal(new Set(list).size, 60);
  }
});

test("on clue levels, the wanted toy is never in view twice", () => {
  for (let seed = 1; seed <= 20; seed++) {
    const g = make(30, seed);
    for (let n = 0; n < 2000; n++) {
      g.timeLeft = 99;
      g.update(0.05);
      const inView = g.items.filter((i) => i.toy === g.order.toy && i.x > 0.1 && i.x < 0.9);
      assert.ok(inView.length <= 1);
    }
  }
});

test("clues hide the name for a while, then show it", () => {
  const g = make(20);
  assert.equal(g.request.name, "");
  assert.equal(g.request.clue, g.order.toy.easy);
  g.clock += NAME_REVEAL_SECONDS;
  assert.equal(g.request.name, g.order.toy.name);
  assert.equal(make(3).request.picture, make(3).order.toy.id);
  assert.equal(make(15).request.picture, "");
});

test("each new way of asking is explained once, with a real toy", () => {
  const explained = [];
  for (let n = 1; n <= 60; n++) {
    const rule = newRule(n);
    if (!rule) continue;
    explained.push(n);
    assert.equal(rule.ask, levelSettings(n).ask);
    assert.ok(TOYS.some((t) => t.id === rule.example));
  }
  const changes = [];
  for (let n = 1; n <= 60; n++) if (n === 1 || levelSettings(n).ask !== levelSettings(n - 1).ask) changes.push(n);
  assert.deepEqual(explained, changes);
});

test("the belt slows down clearly when Santa asks in a new way", () => {
  for (let n = 2; n <= 40; n++) {
    const a = levelSettings(n - 1), b = levelSettings(n);
    if (a.ask !== b.ask) assert.ok(b.cross >= a.cross + 1.5, `level ${n}`);
  }
});

test("levels get faster within each stage, and stay the same after 40", () => {
  for (let n = 2; n <= 40; n++) {
    const a = levelSettings(n - 1), b = levelSettings(n);
    if (a.ask === b.ask) assert.ok(b.cross <= a.cross, `level ${n}`);
  }
  assert.equal(levelSettings(41).cross, levelSettings(400).cross);
});

test("an ordinary player can win every level from 1 to 40", () => {
  const REACT = 1.1, READ = { picture: 1.5, name: 2, easy: 6, hard: NAME_REVEAL_SECONDS + 1 };
  const report = [];
  for (let level = 1; level <= 40; level++) {
    let wins = 0, stars = 0;
    for (let seed = 1; seed <= 100; seed++) {
      const random = seeded(seed * 77), g = make(level, seed), seenAt = new Map();
      while (g.status === "playing") {
        g.update(0.05);
        for (const i of g.items) if (i.x > 0.05 && !seenAt.has(i.id)) seenAt.set(i.id, g.clock);
        if (g.clock - g.orderStart < READ[g.settings.ask]) continue;
        const target = g.items.find((i) => !i.gone && i.toy === g.order.toy && g.clock - seenAt.get(i.id) > REACT);
        if (!target) continue;
        // One tap in ten goes to the wrong toy.
        const wrong = random() < 0.1 && find(g, false);
        g.zap(wrong ? wrong.id : target.id);
      }
      if (g.status === "won") { wins++; stars += g.stars; }
    }
    report.push(`${level}: ${wins}% ${(stars / wins).toFixed(1)}*`);
    assert.ok(wins >= 85, `level ${level} was won only ${wins} times in 100`);
  }
  if (process.env.REPORT) console.log(report.join("  "));
});

test("progress keeps the best stars and never goes backwards", () => {
  let p = withWin(newProgress(), 1, 3);
  p = withWin(p, 2, 1);
  p = withWin(p, 1, 1);
  assert.deepEqual(p, { id: "progress", highest: 3, stars: { 1: 3, 2: 1 }, sound: true, lang: "en" });
});

test("resetting goes back to level 1 with no stars, and keeps the settings", () => {
  const p = { ...withWin(newProgress(), 1, 3), sound: false, lang: "el" };
  assert.deepEqual(withReset(p), { id: "progress", highest: 1, stars: {}, sound: false, lang: "el" });
  assert.equal(p.highest, 2);
});

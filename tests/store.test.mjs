import test from "node:test";
import assert from "node:assert/strict";
import { migrate, RECORD_VERSION } from "../js/store.js";

test("a current record keeps all its data", () => {
  const rec = { id: "a", v: RECORD_VERSION, score: 5 };
  assert.deepEqual(migrate(rec), rec);
});

test("progress saved by version 1.0 keeps its levels and stars, in English", () => {
  const old = { id: "progress", highest: 9, stars: { 1: 3, 8: 2 }, sound: false, v: 1 };
  assert.deepEqual(migrate(old), { ...old, lang: "en", v: 2 });
});

test("migrate leaves the original record alone", () => {
  const rec = Object.freeze({ id: "a", v: 1 });
  assert.notEqual(migrate(rec), rec);
});

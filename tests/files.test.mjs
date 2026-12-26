// Catches mistakes that would stop the app installing or working offline.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");
// Listing the folders keeps exact upper and lower case, which GitHub Pages needs.
const files = readdirSync(root, { recursive: true }).map((f) => f.replaceAll("\\", "/"));
const shell = [...read("sw.js").match(/const SHELL = \[([\s\S]*?)\];/)[1].matchAll(/"([^"]+)"/g)]
  .map((m) => m[1]);

test("every file in SHELL exists, with the exact same name", () => {
  for (const path of shell.filter((p) => p !== "./")) assert.ok(files.includes(path), path);
});

test("every css, js and icon file is in SHELL", () => {
  for (const path of files.filter((f) => /^(css|js|icons)\/.*\.\w+$/.test(f) && !f.includes(".DS_Store"))) {
    assert.ok(shell.includes(path), `${path} is missing from SHELL in sw.js`);
  }
});

test("the offline copy and the home screen have the same version", () => {
  const shown = read("js/version.js").match(/VERSION = "([\d.]+)"/)[1];
  const stored = read("sw.js").match(/CACHE = PREFIX \+ "([\d.]+)"/)[1];
  assert.equal(stored, shown);
});

test("every manifest icon exists", () => {
  for (const icon of JSON.parse(read("manifest.webmanifest")).icons) {
    assert.ok(files.includes(icon.src), icon.src);
  }
});

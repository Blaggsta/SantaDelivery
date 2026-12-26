// Starts the app and runs the screens.
import { loadAll, save } from "./store.js";
import { artUrl } from "./art.js";
import { Game } from "./game.js";
import { Scene } from "./draw.js";
import { sound } from "./sound.js";
import { LANGUAGES, inLanguage } from "./language.js";
import { BANDS, WRONG_TOY_SECONDS, newRule, starsFor } from "./levels.js";
import { newProgress, withReset, withWin } from "./progress.js";
import { VERSION } from "./version.js";

// Offline support. Only on the live site, so local testing never shows old files.
if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

const $ = (id) => document.getElementById(id);
const scene = new Scene($("scene"));

/** What's happening now. Exported so it can be looked at while testing. */
export const app = { scene, game: null, running: false, level: 1, progress: newProgress(), testing: false };

// ---- Language ----

let { words, toys } = inLanguage("en");

/** Change the wording everywhere. Only used when no level is being played. */
function setLanguage(code) {
  const chosen = inLanguage(code);
  ({ words, toys } = chosen);
  document.documentElement.lang = chosen.lang;
  document.title = words.title;
  $("pause").setAttribute("aria-label", words.pause);
  $("scene").setAttribute("aria-label", words.scene);
}

// ---- Saving ----

async function saveProgress() {
  try { await save(app.progress); } catch (err) { console.warn("Could not save", err); }
}

// ---- Screens: a card over the game ----

/** Show a card. Each button is [label, action, "main" for the big one]. */
function showCard(html, buttons) {
  const card = $("card");
  card.innerHTML = html;
  const row = document.createElement("div");
  row.className = "buttons";
  for (const [label, action, style = ""] of buttons) {
    const b = document.createElement("button");
    b.textContent = label;
    b.className = style;
    b.onclick = () => { sound.unlock(); action(); };
    row.append(b);
  }
  card.append(row);
  $("overlay").hidden = false;
  card.scrollTop = 0;
  (card.querySelector("button.main") ?? card.querySelector("button")).focus({ preventScroll: true });
}

const starText = (n) =>
  `<span class="stars" role="img" aria-label="${words.stars(n)}">${"★".repeat(n)}<i>${"★".repeat(3 - n)}</i></span>`;

function showHome() {
  app.testing = false;
  app.running = false;
  app.game = null;
  showHud(false);
  const { highest } = app.progress;
  showCard(
    `<h1>${words.title}</h1>
     <p>${words.intro}</p>`,
    [
      [highest > 1 ? words.playLevel(highest) : words.play, () => prepare(highest), "main"],
      ...(highest > 1 ? [[words.chooseLevel, showLevels]] : []),
      [sound.on ? words.soundOn : words.soundOff, () => { toggleSound(); showHome(); }],
      ...(highest > 1 ? [[words.reset, confirmReset]] : []),
    ],
  );
  $("card").append(languageButtons());
  $("card").insertAdjacentHTML("beforeend", `<p class="version">v${VERSION}</p>`);
}

/** One button for each language, with the one in use filled in. */
function languageButtons() {
  const row = document.createElement("div");
  row.className = "languages";
  row.setAttribute("role", "group");
  row.setAttribute("aria-label", words.language);
  for (const [code, { name }] of Object.entries(LANGUAGES)) {
    const b = document.createElement("button");
    b.textContent = name;
    b.lang = code;
    b.setAttribute("aria-pressed", document.documentElement.lang === code);
    b.onclick = () => {
      setLanguage(code);
      app.progress = { ...app.progress, lang: code };
      saveProgress();
      showHome();
    };
    row.append(b);
  }
  return row;
}

/** Ask first, because it can't be undone. The big button is the safe one. */
function confirmReset() {
  showCard(`<h2>${words.resetTitle}</h2><p>${words.resetText(app.progress.highest)}</p>`, [
    [words.resetNo, showHome, "main"],
    [words.resetYes, () => {
      app.progress = withReset(app.progress);
      saveProgress();
      showHome();
    }],
  ]);
}

function showLevels() {
  const { highest, stars } = app.progress;
  showCard(`<h2>${words.chooseLevel}</h2><div class="levels"></div>`, [[words.back, showHome]]);
  const grid = $("card").querySelector(".levels");
  for (let n = 1; n <= highest; n++) {
    const b = document.createElement("button");
    b.innerHTML = `<b>${n}</b>${starText(stars[n] ?? 0)}`;
    b.setAttribute("aria-label", `${words.level(n)}, ${words.stars(stars[n] ?? 0)}`);
    b.onclick = () => { sound.unlock(); prepare(n); };
    grid.append(b);
  }
  grid.lastElementChild.scrollIntoView({ block: "nearest" });
}

/** Explains a new way of asking, with an example: what Santa says, then the toy to zap. */
function ruleHtml({ ask, example }) {
  const { title, text } = words.rules[ask];
  const toy = toys.find((t) => t.id === example);
  const picture = `<img src="${artUrl(toy.id)}" alt="${toy.name}">`;
  const says = { picture: picture + toy.name, name: toy.name, easy: toy.easy, hard: toy.hard }[ask];
  return `<div class="rule"><h3>${title}</h3><p>${text(WRONG_TOY_SECONDS)}</p>
    <div class="example">
      <div><small>${words.santaSays}</small><div class="says">${says}</div></div>
      <b aria-hidden="true">➜</b>
      <div><small>${words.youZap}</small>${picture}</div>
    </div></div>`;
}

/** Set up a level and wait for the player to be ready. */
function prepare(level) {
  app.level = level;
  app.game = new Game(level, toys, { onEvent });
  app.running = false;
  showHud(true);
  const { orders, total, timeLimit } = app.game, rule = newRule(level);
  showCard(
    `<h2>${words.level(level)}</h2>${rule ? ruleHtml(rule) : ""}
     <p>${words.levelSummary(orders.length, total, timeLimit)}</p>`,
    [[words.start, start, "main"], [words.home, showHome]],
  );
}

function start() {
  $("overlay").hidden = true;
  app.running = true;
}

function pause() {
  if (!app.running) return;
  app.running = false;
  showCard(`<h2>${words.paused}</h2>`, [
    [words.carryOn, start, "main"],
    [words.restart, () => prepare(app.level)],
    [sound.on ? words.soundOn : words.soundOff, () => { toggleSound(); app.running = true; pause(); }],
    [words.home, showHome],
  ]);
}

function toggleSound() {
  sound.on = !sound.on;
  app.progress = { ...app.progress, sound: sound.on };
  saveProgress();
}

// ---- Testing: a button to jump to the next group of levels ----

// Only on this Mac, never on the live site. Wins after a jump aren't saved,
// until you go back to Home, so testing doesn't change real progress.
if (["localhost", "127.0.0.1"].includes(location.hostname)) {
  const button = $("test-skip");
  let next = 1; // which of BANDS the button goes to
  const label = () => {
    const { from, to, ask } = BANDS[next];
    button.textContent = `Test: levels ${from}-${to} (${ask}) ▶`;
  };
  button.onclick = () => {
    sound.unlock();
    app.testing = true;
    prepare(BANDS[next].from);
    next = (next + 1) % BANDS.length;
    label();
  };
  label();
  button.hidden = false;
}

// ---- What happens in the game ----

function onEvent(name, detail) {
  sound.play(name);
  if (name === "right" || name === "wrong") scene.shoot(detail, name === "right");
  if (name === "wrong") flash($("clock"));
  if (name === "right" || name === "order") flash($("bubble"));
  if (name === "win") finish(detail);
  if (name === "lose") finish(0);
}

function finish(stars) {
  const { game, level } = app;
  if (stars && !app.testing) {
    app.progress = withWin(app.progress, level, stars);
    saveProgress();
  }
  // Let the last toy land in the sack first.
  setTimeout(() => {
    if (app.game !== game) return;
    app.running = false;
    if (stars) {
      showCard(
        `<h2>${words.won(level)}</h2>${starText(stars)}
         <p>${words.wonText(game.total, Math.floor(game.timeLeft))}</p>`,
        [[words.nextLevel, () => prepare(level + 1), "main"], [words.playAgain, () => prepare(level)], [words.home, showHome]],
      );
    } else {
      const { toy } = game.order;
      showCard(
        `<h2>${words.lost}</h2><p>${words.lostText(game.sent, game.total)}</p>
         <img src="${artUrl(toy.id)}" alt="" width="110" height="110"><p><b>${toy.name}</b> (${toy.era})</p>`,
        [[words.tryAgain, () => prepare(level), "main"], [words.home, showHome]],
      );
    }
  }, 1100);
}

function flash(el) {
  el.classList.remove("flash");
  void el.offsetWidth; // restarts the animation
  el.classList.add("flash");
}

// ---- Level, clock and Santa's bubble ----

function showHud(on) {
  $("hud").hidden = $("bubble").hidden = !on;
}

const shown = {}; // what's on the page now, so we only change what's different
function set(key, value, apply) {
  if (shown[key] !== value) { shown[key] = value; apply(value); }
}

function updateHud(game) {
  const seconds = Math.ceil(game.timeLeft);
  set("level", words.level(app.level), (v) => { $("level").textContent = v; });
  set("orders", words.order(game.orderIndex + 1, game.orders.length), (v) => { $("orders").textContent = v; });
  set("seconds", seconds, (v) => {
    $("seconds").textContent = v;
    $("clock").classList.toggle("low", v <= 10);
    if (app.running && v <= 5 && v > 0) sound.play("tick");
  });
  $("bar").style.transform = `scaleX(${game.timeLeft / game.timeLimit})`;
  set("barStars", starsFor(game.timeLeft / game.timeLimit), (v) => { $("bar").dataset.stars = v; });

  // Hidden until Start, so nobody can study the first clue with the clock stopped.
  const q = app.running || game.clock > 0 ? game.request : { left: "?", picture: "", clue: "", name: words.ready };
  set("request", JSON.stringify(q), () => {
    $("want-count").textContent = q.left === "?" ? "" : q.left ? `×${q.left}` : "✓";
    $("want-picture").hidden = !q.picture;
    if (q.picture) $("want-picture").src = artUrl(q.picture);
    $("bubble").classList.toggle("words", !q.picture && !q.clue); // big text when it's only a name
    $("want-clue").textContent = q.clue;
    $("want-name").textContent = q.name;
  });
}

// ---- Input ----

$("scene").addEventListener("pointerdown", (ev) => {
  if (!app.running || (ev.pointerType === "mouse" && ev.button !== 0)) return;
  ev.preventDefault();
  sound.unlock();
  const item = scene.toyAt(ev.clientX, ev.clientY, app.game.items);
  if (item) app.game.zap(item.id);
});
$("pause").onclick = pause;
addEventListener("keydown", (ev) => { if (ev.key === "Escape" || ev.key === "p") pause(); });
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
new ResizeObserver(() => scene.resize()).observe($("scene"));

// ---- Go ----

let last = 0;
function frame(time) {
  const dt = Math.min(0.1, (time - last) / 1000);
  last = time;
  if (app.running) app.game.update(dt);
  if (app.game) updateHud(app.game);
  scene.draw(app.game, dt);
  requestAnimationFrame(frame);
}

try {
  const saved = (await loadAll()).find((r) => r.id === "progress");
  if (saved) app.progress = { ...newProgress(), ...saved };
} catch (err) { console.warn("Could not load progress", err); }
sound.on = app.progress.sound;
setLanguage(app.progress.lang);
$("card").textContent = words.loading;
await scene.load(["santa", "sleigh", "elf", ...toys.map((t) => t.id)]);
showHome();
requestAnimationFrame(frame);

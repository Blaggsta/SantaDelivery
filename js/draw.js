// Draws the workshop, belt, Elf and effects. It only shows the game, and never changes it.
//
// Sizes are in "units". The screen is always at least 400 x 520 units, whatever the device.
import { artUrl } from "./art.js";

const TOY = 104;        // size of a toy
const HALF_BELT = 200;  // the belt is 400 units long
const TRAVEL = 256;     // toys start and finish this far from the middle, out of sight
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

const TAU = Math.PI * 2;
const ease = (t) => t * t * (3 - 2 * t);

export class Scene {
  constructor(canvas) {
    this.canvas = canvas;
    this.g = canvas.getContext("2d");
    this.pictures = new Map();
    this.effects = []; // { age, life, draw(progress) }
    this.now = 0;
    this.aim = -Math.PI / 2;
    this.santaHop = 0;
    this.resize();
  }

  /** Get drawings ready before play, so toys never appear as gaps. */
  async load(ids) {
    await Promise.all(ids.map(async (id) => {
      const img = new Image();
      img.src = artUrl(id);
      await img.decode();
      const c = document.createElement("canvas");
      c.width = c.height = 324;
      c.getContext("2d").drawImage(img, 0, 0, 324, 324);
      this.pictures.set(id, c);
    }));
  }

  resize() {
    const box = this.canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr = Math.min(devicePixelRatio || 1, 3);
    this.canvas.width = Math.round(box.width * dpr);
    this.canvas.height = Math.round(box.height * dpr);
    this.scale = Math.min(box.width / 400, box.height / 520, 1.6);
    this.dpr = dpr;
    this.w = box.width / this.scale;
    this.h = box.height / this.scale;
    this.cx = this.w / 2;
    this.beltY = Math.max(290, this.h * 0.47); // where the bottoms of the toys sit
    // Lets the CSS place Santa's bubble in the same units.
    this.canvas.parentElement.style.setProperty("--u", `${this.scale}px`);
    this.backdrop = null;
  }

  toyPlace(item) {
    return { x: this.cx - TRAVEL + item.x * TRAVEL * 2, y: this.beltY - TOY / 2 + 4 };
  }

  /** The toy at a tap (in screen pixels), or undefined. Allows for near misses. */
  toyAt(clientX, clientY, items) {
    const box = this.canvas.getBoundingClientRect();
    const x = (clientX - box.left) / this.scale, y = (clientY - box.top) / this.scale;
    if (Math.abs(x - this.cx) > HALF_BELT) return undefined;
    let best, bestDistance = Infinity;
    for (const item of items) {
      if (item.gone) continue;
      const at = this.toyPlace(item), dx = Math.abs(x - at.x), dy = Math.abs(y - at.y);
      if (dx <= TOY * 0.64 && dy <= TOY * 0.8 && dx < bestDistance) { best = item; bestDistance = dx; }
    }
    return best;
  }

  effect(life, draw) { this.effects.push({ age: 0, life, draw }); }

  get elf() { return { x: this.cx, y: this.h - 66 }; }
  get sack() { return { x: this.cx + 137, y: 72 }; }

  shoot(item, right) {
    const { g } = this, target = this.toyPlace(item), pivot = { x: this.elf.x, y: this.elf.y - 74 };
    this.aim = Math.atan2(target.y - pivot.y, target.x - pivot.x);
    const from = { x: pivot.x + Math.cos(this.aim) * 50, y: pivot.y + Math.sin(this.aim) * 50 };
    this.effect(0.22, (t) => {
      g.globalAlpha = 1 - t;
      g.lineCap = "round";
      for (const [colour, width] of [[right ? "#4ff0e0" : "#ff7a7a", 16], ["#fff", 6]]) {
        g.strokeStyle = colour;
        g.lineWidth = width * (1 - t * 0.6);
        g.beginPath(); g.moveTo(from.x, from.y); g.lineTo(target.x, target.y); g.stroke();
      }
    });
    if (!right) {
      this.effect(0.9, (t) => this.words("-3s", target.x, target.y - 62 - t * 26, 1 - t * t, "#c81e32"));
      return;
    }
    // The toy shrinks into light, then drops into the sack.
    const id = item.toy.id, sack = this.sack;
    this.effect(0.28, (t) => {
      g.globalAlpha = 1 - t * 0.6;
      this.picture(id, target.x, target.y, TOY * (1 - t), reduceMotion.matches ? 0 : t * 4);
      this.ring(target.x, target.y, 20 + t * 45, 1 - t);
    });
    this.effect(0.75, (t) => {
      if (t < 0.35) return;
      const k = (t - 0.35) / 0.65;
      this.picture(id, sack.x, sack.y - 62 + ease(k) * 56, 50 * Math.min(1, k * 4) * (1 - k * 0.4), 0);
      this.ring(sack.x, sack.y - 60, 30 * k, 1 - k);
    });
    if (!reduceMotion.matches) {
      this.sparkle(target.x, target.y);
      this.santaHop = 1;
    }
  }

  sparkle(x, y) {
    const { g } = this;
    const bits = Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * TAU + Math.random() * 0.4, d: 35 + Math.random() * 45, c: ["#f9c846", "#fff", "#4ff0e0", "#f79ac0"][i % 4] }));
    this.effect(0.6, (t) => {
      g.globalAlpha = 1 - t;
      for (const b of bits) {
        const d = b.d * Math.sqrt(t), s = 5 * (1 - t) + 1;
        g.fillStyle = b.c;
        g.beginPath(); g.arc(x + Math.cos(b.a) * d, y + Math.sin(b.a) * d + t * t * 20, s, 0, TAU); g.fill();
      }
    });
  }

  ring(x, y, radius, alpha) {
    const { g } = this;
    g.globalAlpha = Math.max(0, alpha);
    g.strokeStyle = "#4ff0e0"; g.lineWidth = 5;
    g.beginPath(); g.arc(x, y, Math.max(0, radius), 0, TAU); g.stroke();
  }

  words(text, x, y, alpha, colour) {
    const { g } = this;
    g.globalAlpha = Math.max(0, alpha);
    g.font = "800 28px system-ui, sans-serif"; g.textAlign = "center"; g.lineJoin = "round";
    g.strokeStyle = "#fff"; g.lineWidth = 7; g.strokeText(text, x, y);
    g.fillStyle = colour; g.fillText(text, x, y);
  }

  picture(id, x, y, size, turn = 0) {
    const pic = this.pictures.get(id);
    if (!pic || size <= 0) return;
    this.g.save();
    this.g.translate(x, y);
    if (turn) this.g.rotate(turn);
    this.g.drawImage(pic, -size / 2, -size / 2, size, size);
    this.g.restore();
  }

  box(x, y, w, h, radius, fill, line = 3) {
    const { g } = this;
    g.beginPath(); g.roundRect(x, y, w, h, radius);
    g.fillStyle = fill; g.fill();
    if (line) { g.strokeStyle = "#3a2a3a"; g.lineWidth = line; g.stroke(); }
  }

  /** The parts that never move, drawn once and reused. */
  makeBackdrop() {
    const c = document.createElement("canvas");
    c.width = this.canvas.width; c.height = this.canvas.height;
    const screen = this.g, g = this.g = c.getContext("2d");
    g.scale(this.scale * this.dpr, this.scale * this.dpr);
    const { w, h, cx, beltY } = this, skyEnd = 172;
    // Night sky and snow, where Santa waits
    const sky = g.createLinearGradient(0, 0, 0, skyEnd);
    sky.addColorStop(0, "#1f2f5c"); sky.addColorStop(1, "#4a68a8");
    g.fillStyle = sky; g.fillRect(0, 0, w, skyEnd);
    g.fillStyle = "#ffffffcc";
    for (let i = 0; i < 46; i++) { g.beginPath(); g.arc((i * 97.3) % w, (i * 53.7) % 135, 1 + (i % 3) * 0.6, 0, TAU); g.fill(); }
    g.fillStyle = "#eef5ff";
    g.beginPath(); g.moveTo(0, 140); g.quadraticCurveTo(w * 0.3, 112, w * 0.6, 134); g.quadraticCurveTo(w * 0.8, 146, w, 128); g.lineTo(w, skyEnd); g.lineTo(0, skyEnd); g.fill();
    // Workshop wall and floor
    g.fillStyle = "#f3d9b1"; g.fillRect(0, skyEnd, w, h);
    g.fillStyle = "#e9c997";
    for (let x = cx % 50 - 50; x < w; x += 50) g.fillRect(x, skyEnd, 3, h);
    g.fillStyle = "#b5533f"; g.fillRect(0, skyEnd - 4, w, 12);
    g.fillStyle = "#c98f5c"; g.fillRect(0, beltY + 84, w, h);
    g.fillStyle = "#b67d4b";
    for (let y = beltY + 84; y < h; y += 34) g.fillRect(0, y, w, 3);
    // Belt legs
    for (const x of [-140, 0, 140]) this.box(cx + x - 9, beltY + 30, 18, 72, 3, "#7d8795");
    this.g = screen;
    return c;
  }

  draw(game, dt) {
    if (!this.scale) this.resize();
    if (!this.scale) return;
    this.now += dt;
    this.backdrop ??= this.makeBackdrop();
    const { g, cx, beltY } = this;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1;
    g.drawImage(this.backdrop, 0, 0);
    g.setTransform(this.scale * this.dpr, 0, 0, this.scale * this.dpr, 0, 0);

    // Santa and his sleigh
    this.santaHop = Math.max(0, this.santaHop - dt * 2.2);
    this.picture("santa", cx - 150, 100 - Math.abs(Math.sin(this.santaHop * Math.PI * 2)) * 12, 96);
    this.picture("sleigh", this.sack.x, 96, 118 + (this.santaHop > 0 ? this.santaHop * 6 : 0));

    // Belt, whose stripes move at the same speed as the toys
    const left = cx - HALF_BELT;
    this.box(left - 6, beltY - 6, HALF_BELT * 2 + 12, 38, 19, "#4c4657");
    g.save();
    g.beginPath(); g.rect(left, 0, HALF_BELT * 2, this.h); g.clip();
    const moved = game ? (game.clock / game.settings.cross) * TRAVEL * 2 : 0;
    g.strokeStyle = "#6d6579"; g.lineWidth = 5;
    for (let x = left - 40 + (moved % 40); x < cx + HALF_BELT; x += 40) {
      g.beginPath(); g.moveTo(x + 8, beltY - 3); g.lineTo(x, beltY + 29); g.stroke();
    }
    for (const item of game?.items ?? []) {
      if (item.gone) continue;
      const at = this.toyPlace(item), since = game.clock - item.wrongAt;
      const wobble = since < 0.5 && !reduceMotion.matches ? Math.sin(since * 38) * 0.22 * (1 - since * 2) : 0;
      g.fillStyle = "#00000030";
      g.beginPath(); g.ellipse(at.x, beltY + 4, 38, 6, 0, 0, TAU); g.fill();
      this.picture(item.toy.id, at.x, at.y, TOY, wobble);
    }
    g.restore();

    // Hatches at each end
    for (const side of [-1, 1]) {
      const x = cx + side * (HALF_BELT - 2) - 11;
      this.box(x, beltY - 118, 22, 158, 6, side < 0 ? "#35a463" : "#dc3545");
      g.fillStyle = "#fffaf0";
      for (let y = beltY - 104; y < beltY + 24; y += 26) g.fillRect(x + 3, y, 16, 9);
    }

    this.drawElf();
    this.effects = this.effects.filter((f) => (f.age += dt) < f.life);
    for (const f of this.effects) { g.save(); f.draw(f.age / f.life); g.restore(); }
  }

  drawElf() {
    const { g, elf } = this;
    this.picture("elf", elf.x, elf.y, 140);
    g.save();
    g.translate(elf.x, elf.y - 74);
    // The gun rests above the Elf's head, so it always has a clear shot.
    this.box(-7, 0, 14, 20, 4, "#7d8795");
    g.rotate(this.aim);
    this.box(-20, -13, 44, 26, 10, "#9563cf");
    this.box(22, -8, 20, 16, 3, "#b8c4d0");
    this.box(40, -12, 8, 24, 4, "#f9c846");
    const glow = 0.6 + 0.4 * Math.sin(this.now * 4);
    g.fillStyle = "#4ff0e0"; g.globalAlpha = reduceMotion.matches ? 1 : glow;
    g.beginPath(); g.arc(0, 0, 7, 0, TAU); g.fill();
    g.restore();
  }
}

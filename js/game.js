// The rules of the game. Nothing here touches the screen, so it can be tested.
import {
  levelSettings, timeAllowed, starsFor,
  WRONG_TOY_SECONDS, NAME_REVEAL_SECONDS, TOY_SPACING, MAX_TOYS_BETWEEN,
} from "./levels.js";

const RECENT = 8; // a toy won't come back within this many, even when the pool is reshuffled

export class Game {
  /**
   * toys: the list from toys.js. onEvent(name, detail) hears "right", "wrong",
   * "order", "win" and "lose".
   */
  constructor(level, toys, { random = Math.random, onEvent = () => {} } = {}) {
    this.settings = levelSettings(level);
    this.toys = toys;
    this.random = random;
    this.onEvent = onEvent;
    this.pool = [];
    this.recent = [];
    this.items = []; // on the belt: { id, toy, x, wrongAt, gone }, where x goes from 0 to 1.
    // A zapped toy stays in the list as `gone`, which keeps its gap on the belt.
    this.nextId = 1;
    this.clock = 0;
    this.status = "playing";

    const [min, max] = this.settings.qty;
    this.orders = this.shuffle(toys).slice(0, this.settings.orders)
      .map((toy) => ({ toy, qty: min + Math.floor(random() * (max - min + 1)), done: 0 }));
    this.total = this.orders.reduce((n, o) => n + o.qty, 0);
    this.sent = 0;
    this.timeLimit = timeAllowed(this.settings, this.total);
    this.timeLeft = this.timeLimit;
    this.startOrder(0);

    // Begin with a few toys already on their way.
    for (const x of [TOY_SPACING * 2, TOY_SPACING, 0]) this.addToy(x);
  }

  get order() { return this.orders[this.orderIndex]; }

  /** What Santa's bubble should show now. */
  get request() {
    const { toy, qty, done } = this.order;
    const ask = this.settings.ask;
    const clue = ask === "easy" ? toy.easy : ask === "hard" ? toy.hard : "";
    const showName = !clue || this.clock - this.orderStart >= NAME_REVEAL_SECONDS;
    return { left: qty - done, picture: ask === "picture" ? toy.id : "", clue, name: showName ? toy.name : "" };
  }

  update(dt) {
    if (this.status !== "playing") return;
    this.clock += dt;
    this.timeLeft -= dt;
    if (this.checkTime()) return;
    for (const item of this.items) item.x += dt / this.settings.cross;
    this.items = this.items.filter((item) => item.x < 1);
    const last = this.items.at(-1);
    if (!last || last.x >= TOY_SPACING) this.addToy(last ? last.x - TOY_SPACING : 0);
  }

  /** Fire at a toy on the belt. Returns "right", "wrong", or "" if nothing happened. */
  zap(id) {
    const item = this.items.find((i) => i.id === id && !i.gone);
    if (this.status !== "playing" || !item) return "";
    if (item.toy !== this.order.toy) {
      if (this.clock - item.wrongAt < 0.6) return ""; // don't punish a double tap twice
      item.wrongAt = this.clock;
      this.timeLeft -= WRONG_TOY_SECONDS;
      this.onEvent("wrong", item);
      this.checkTime();
      return "wrong";
    }
    item.gone = true;
    this.order.done++;
    this.sent++;
    this.onEvent("right", item);
    if (this.order.done === this.order.qty) {
      if (this.orderIndex === this.orders.length - 1) {
        this.status = "won";
        this.stars = starsFor(this.timeLeft / this.timeLimit);
        this.onEvent("win", this.stars);
      } else {
        this.startOrder(this.orderIndex + 1);
        this.onEvent("order", this.order);
      }
    }
    return "right";
  }

  startOrder(index) {
    this.orderIndex = index;
    this.orderStart = this.clock;
    this.untilWanted = this.pickGap();
  }

  /** How many toys until the next wanted one: 1 means it's next. */
  pickGap(min = 1) { return min + Math.floor(this.random() * (MAX_TOYS_BETWEEN + 1 - min)); }

  addToy(x) {
    this.untilWanted--;
    const wanted = this.untilWanted <= 0;
    const toy = wanted ? this.order.toy : this.takeFromPool();
    if (wanted) this.untilWanted = this.pickGap(this.settings.minGap);
    this.recent = [toy, ...this.recent].slice(0, RECENT);
    this.items.push({ id: this.nextId++, toy, x, wrongAt: -Infinity });
  }

  /** The next toy from a shuffled pool, leaving out what Santa wants now. */
  takeFromPool() {
    const ok = (toy) => toy !== this.order.toy && !this.recent.includes(toy);
    let i = this.pool.findIndex(ok);
    if (i < 0) {
      this.pool = this.shuffle(this.toys);
      i = this.pool.findIndex(ok);
    }
    return this.pool.splice(i, 1)[0];
  }

  checkTime() {
    if (this.timeLeft > 0) return false;
    this.timeLeft = 0;
    this.status = "lost";
    this.onEvent("lose");
    return true;
  }

  shuffle(list) {
    const a = [...list];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}

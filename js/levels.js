// How hard each level is. All the numbers to tune are in this file.

export const WRONG_TOY_SECONDS = 3;   // taken off the clock for zapping the wrong toy
export const NAME_REVEAL_SECONDS = 8; // on clue levels, the name appears after this long
export const TOY_SPACING = 0.27;      // gap between toys, as a share of the belt
export const MAX_TOYS_BETWEEN = 5;    // a wanted toy is at least every 5th toy

// ask: how Santa asks. cross: seconds for a toy to cross the belt, first level to last.
// Each new way of asking starts clearly slower than the level before it, then builds up again.
export const BANDS = [
  { from: 1, to: 5, ask: "picture", orders: [2, 3], qty: [1, 2], cross: [9, 6.5] },
  { from: 6, to: 12, ask: "picture", orders: [3, 4], qty: [1, 3], cross: [6.5, 5] },
  { from: 13, to: 17, ask: "name", orders: [4, 4], qty: [1, 3], cross: [8, 4.5] },
  { from: 18, to: 24, ask: "easy", orders: [4, 4], qty: [1, 3], cross: [8, 4] },
  { from: 25, to: 40, ask: "hard", orders: [4, 5], qty: [1, 4], cross: [7.5, 3] },
];

// Extra time in each order for reading and working out what Santa wants.
const THINKING_SECONDS = { picture: 3, name: 4, easy: 7, hard: 9 };

const between = ([a, b], t) => a + (b - a) * t;

export function levelSettings(level) {
  const band = BANDS.find((b) => level <= b.to) ?? BANDS.at(-1);
  const clues = band.ask === "easy" || band.ask === "hard";
  const t = Math.min(1, (level - band.from) / (band.to - band.from));
  return {
    level,
    ask: band.ask,
    orders: Math.round(between(band.orders, t)),
    qty: band.qty,
    cross: between(band.cross, t),
    // How generous the clock is, in toys passing by per wanted toy.
    slack: Math.max(3.9, 5 - level * 0.04) + (clues ? 0.8 : 0),
    // Two of the same toy in view would give the answer to a clue away, so space them out.
    minGap: clues ? 4 : 1,
  };
}

/** Seconds allowed for a level that needs `toys` toys in total. */
export function timeAllowed(s, toys) {
  return Math.round(toys * s.slack * s.cross * TOY_SPACING + s.orders * THINKING_SECONDS[s.ask] + 5);
}

/** 1 to 3 stars, from the share of time left. */
export function starsFor(share) {
  return share >= 0.4 ? 3 : share >= 0.2 ? 2 : 1;
}

// The toy used as an example when each way of asking is explained. The wording is in words-en.js and so on.
const EXAMPLES = { picture: "teddy", name: "yoyo", easy: "duck", hard: "teddy" };

/** The explanation to show before this level, or null if nothing has changed. */
export function newRule(level) {
  const i = BANDS.findIndex((b) => b.from === level);
  if (i < 0 || BANDS[i - 1]?.ask === BANDS[i].ask) return null;
  return { ask: BANDS[i].ask, example: EXAMPLES[BANDS[i].ask] };
}

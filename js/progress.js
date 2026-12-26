// What we remember about the player. One record, saved with store.js.
export const newProgress = () => ({ id: "progress", highest: 1, stars: {}, sound: true, lang: "en" });

/** Back to level 1 with no stars. Keeps the settings: sound and language. */
export const withReset = (progress) => ({ ...progress, highest: 1, stars: {} });

/** Progress after winning a level. Keeps the best stars. */
export function withWin(progress, level, stars) {
  return {
    ...progress,
    highest: Math.max(progress.highest, level + 1),
    stars: { ...progress.stars, [level]: Math.max(progress.stars[level] ?? 0, stars) },
  };
}

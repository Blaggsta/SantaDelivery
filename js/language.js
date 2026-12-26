// The languages the game can be played in.
// To add one: a words file like words-el.js, a line here, and the file's name in sw.js.
import { TOYS } from "./toys.js";
import en from "./words-en.js";
import el from "./words-el.js";

// `name` is what the language calls itself, so people can find their own.
export const LANGUAGES = {
  en: { name: "English", words: en },
  el: { name: "Ελληνικά", words: el },
};

/** The wording and the toys in a language, or in English if we don't have it. */
export function inLanguage(code) {
  const lang = Object.hasOwn(LANGUAGES, code) ? code : "en";
  const { words } = LANGUAGES[lang];
  const toys = !words.toys ? TOYS : TOYS.map((toy) => {
    const [name, easy, hard] = words.toys[toy.id];
    return { id: toy.id, name, era: words.era(toy.era), easy, hard };
  });
  return { lang, words, toys };
}

# Notes

## Status

Live at https://blaggsta.github.io/SantaDelivery/ since 24 December 2026.
Version 1.0 was pushed on 24 December 2026 but never tagged.

Version 1.1 (Greek, and resetting progress) was released on 25 December 2026, tagged `v1.1`. Tested on the Mac, but not yet confirmed on a phone.

Version 1.2 (26 December 2026) has no changes to the game. The Git history was restarted to remove a private email address, so earlier commits and tags are gone. Commits here use the GitHub noreply address, set in this project's local Git settings: set it again after a fresh clone.

## Next

- [ ] Ask a Greek speaker to read the Greek, especially the clues in `js/words-el.js`
- [ ] Test on real phones: installing, sounds, tapping fast toys, and airplane mode

## Done on 25 December 2026

- English or Greek, chosen on the home screen and remembered: menus, explanations, toy names and clues
- "Reset progress" on the home screen, which asks first

## Done on 24 December 2026

- Project set up from the template, then the first playable version: belt, teleport gun, orders, stars, sounds, saved progress
- 60 toys with our own drawings, and clues for each
- Test button for jumping between brackets (Mac only)
- Explanation cards when Santa's way of asking changes, and no present picture on name levels
- Talking bear redrawn in blue with a "Hi" sign, and a sprout added to the Sprout Kids doll
- Belt speed builds up in each bracket and drops back for each new way of asking
- Toy names reviewed, and an unofficial-game note added to the README
- Version number on the home screen

## Decisions

- **Tap to zap.** No aiming skill needed, so young children can play.
- **Mistakes:** a wrong toy costs 3 seconds. Out of time means retrying the level. Progress is never lost.
- **How Santa asks:** picture and name (levels 1-12), name only (13-17), easy clues (18-24), harder clues (25 on). On clue levels the name appears after 8 seconds. Difficulty stops rising at level 40.
- **Each change in how Santa asks is explained** with an example on the start card. Name levels show no picture at all: a present there looked like something to find.
- **Speed builds up, then drops back.** When Santa starts asking in a new way (levels 13, 18 and 25) the belt slows by 3 to 3.5 seconds, then builds up again to a slightly faster finish.
- **Always fair:** a wanted toy is at least every 5th toy on the belt.
- **Our own drawings and mostly everyday names**, because the app is public. No logos or copied characters. Hula Hoop and Frisbee are real brand names, and Linkin Logs is close to one (Lincoln Logs): chosen knowingly, and easy to rename in `js/toys.js` if anyone objects.
- **Similar toys must look clearly different**, in colour as well as details. The talking bear is blue with a "Hi" sign because it was mistaken for the teddy bear.
- **One version number**, on the home screen and in the offline copy's name, new for every push. It never goes back to an old number, because somebody who missed an update could keep a stale offline copy.
- **The game starts in English** until somebody chooses Greek. Existing players stay in English.
- **Reset** clears levels and stars but keeps the sound and language settings. The button only appears once there's progress to clear.
- **Greek toy names are everyday ones**, and some clues are reworded where the English one relied on an English name (the teddy bear) or would give the Greek name away.
- **Short id** `santadelivery`, used for the database and offline cache. Don't change it after release.

## How it fits together

- `js/game.js` has the rules and knows nothing about the screen. `js/draw.js` only shows them.
- To add a toy: a line in `js/toys.js`, its Greek in `js/words-el.js`, and a drawing with the same id in `js/art.js`. The tests check they match, and expect 60 toys.
- `REPORT=1 npm test` prints how often a simulated ordinary player wins each level.

- Wording is in `js/words-en.js` and `js/words-el.js`, and `js/language.js` picks between them. To add a language, follow the note at the top of `js/language.js`.
- The dashed "Test" button jumps to the next group of levels. It only appears on localhost, and wins after a jump aren't saved until you go back to Home.

## Toy decades

Eras are roughly when a toy became a popular present. Checked online: sock monkey (1930s), rubber duck (1940s), pogo stick (1920), space hopper (1960s) and fidget spinner (2017). The rest are from general knowledge, so check any that look wrong.

## Ideas for later

- Richer textures, music, mystery presents, extra belts, power-ups, two players

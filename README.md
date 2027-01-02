# Cambridge word king (劍橋字彙王)

A turn-based 2D sword fight for Cambridge Flyers, KET and PET words, in the art style of the GEPT hero tower.

- `index.html`: the page and its CSS. `game.js`: pages, questions, progress (localStorage `cambridge-sword`). `duel.js`: the fight, the moves, the bosses. `fx.js`: effects, the three swords, the sword in the stone. `chrissy.js`: Chrissy, a mage with long hair (her spells are in `duel.js`). `rules.js`: all numbers of the fight; `node tools/sim.js` shows how often a player wins. `words.js`: the teacher's lists.
- `art.js` (knight, monsters, kings, backgrounds, sounds) is made from the GEPT site by `tools/extract.py`; do not edit it by hand.
- One turn: answer a word, get courage points, choose a move, then the boss attacks. Three bosses in a stage; the third is the king of the words (Chrissy in Flyers and KET, Rex in PET).
- The last stage of a level opens when all its units are passed. Winning it gives the sword of the level (water, fire, wind) and its skill for every later fight. There is no other way to get it.
- `/?all` opens everything and shows the teacher's try-out panel (own record).
- Flyers is open; KET and PET show "not ready" until `soon` is removed in `rules.js`. KET words are in; `WORDS.pet` in `words.js` is empty. After a change raise `?v=` in `index.html`.

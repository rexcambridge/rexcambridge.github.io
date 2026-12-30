# Cambridge Room

A 3D paper-craft detective game for Cambridge KET, PET and FCE vocabulary. Live so far: KET Units 1 and 2.

- `index.html` is the only page. `home.js` shows the detective's agency, its shop and the cases, or opens a case with `?unit=N`. A case opens when the one before it is finished (kept in the browser's localStorage). `/?all` opens every case and gives 999 points, for teachers (own record).
- Points: 30 for a closed case, 10 for each star, 2 for each ghost. The shop's things are `ITEMS` in `home.js`, their pictures are in `img/agency/`; `Fox.dress` puts scarf, coat and torch on the fox at home and in the 3D rooms.
- `unitN.js`: words, texts, answers, Chinese (`ZHC`) and panel texts (`CASE.ui`). `roomN.js`: the 3D room. `texturesN.js`: its paper cut-outs.
- `play.js` (the game) and `room.js` (walking, light, ghosts) are the same for every unit.
- Step types: `choose` (a = right option), `trail` ([right word, 3 wrong words]; the sentence is the word's example), `fill` (`{opts,a}` to tap, `{ans,root}` to type).
- After a change, raise `?v=` in `index.html` and `V_` in `home.js`.

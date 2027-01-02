/* Numbers of the fight: change the difficulty here, then run `node tools/sim.js` */
const RULES = {
  hp: 38, rest: 10,                // the swordsman's health; health he gets back after each boss
  gain: 2, combo: 3, comboGain: 1, // courage points for a right answer; one more for every 3rd in a row
  max: 12,                         // most courage points he can hold
  heavyEvery: 3, heavy: 2,         // every 3rd turn of a boss hits twice as hard
  counter: 5,                      // what the shield throws back
  moves: {
    attack:{ cost:2, dmg:10 },
    guard: { cost:1 },
    heal:  { cost:3, hp:14 },
    ult:   { cost:6, dmg:42 },
    skill: { cost:4, dmg:30 }      // only with a special sword
  },
  burn:{ dmg:5, turns:3 }, splash:{ hp:8 }
};
const LEVELS = [   // soon: the page says that the level is not ready yet
  { id:'flyers', name:'Flyers', sub:'劍橋兒童英檢', sword:'water', atk:1,    hp:1,    king:'chrissy' },
  { id:'ket', soon:true, name:'KET',    sub:'A2 Key',       sword:'fire',  atk:1.08, hp:1.1, king:'chrissy' },
  { id:'pet', soon:true, name:'PET',    sub:'B1 Preliminary', sword:'wind', atk:1.15, hp:1.2, king:'rex' }
];
const FINAL_WORDS = 30;
// three bosses for a stage: k = how far in the level (0 to 1), final = the last stage
function bossStats(lv, words, k, final){
  const rounds = final ? 22 : Math.max(11, Math.min(18, words)), total = rounds*7.2*lv.hp*(1 + .12*k);
  const atk = (final ? 4.4 : 3.2 + .6*k)*lv.atk;
  return [.26,.32,.42].map((q,i) => ({ hp:Math.round(total*q), atk:Math.round(atk*[.85,1,1.2][i]) }));
}
if(typeof module !== 'undefined') module.exports = { RULES, LEVELS, bossStats };

/* The fight: the knight and a boss take turns. Right answers give courage points, points pay for moves. */
const KNIGHT = { tunic:'#2f4f8a', cape:'#1f3566', helm:'#d3dade', band:'#c9932e', plume:'#eef1f3', blade:'#f4f8fa' };
const HX = Math.round(W*.2), BX = Math.round(W*.79), HS = 2.1, CY = GROUND - 42;
const SPEED = +(new URLSearchParams(location.search).get('speed') || 1);
Object.assign(SFX, {
  aura(){ noise(.28, { vol:.3, filter:'highpass', freq:1800, slide:3200 }); tone(880, .22, { type:'sawtooth', vol:.05, slide:-620 }); tone(220, .2, { type:'triangle', vol:.2, slide:-120 }); },
  cut(){ noise(.1, { vol:.26, filter:'highpass', freq:4200 }); tone(1500, .07, { type:'triangle', vol:.09, slide:-900 }); },
  guard(){ [523,784,1175].forEach((f,i) => tone(f, .3, { type:'triangle', vol:.1, delay:i*.06 })); noise(.2, { vol:.08, filter:'highpass', freq:5000 }); },
  clang(){ [1320,1980,2640].forEach(f => tone(f, .4, { type:'triangle', vol:.09 })); noise(.09, { vol:.34, freq:3200, q:2 }); tone(140, .2, { vol:.4, slide:-60 }); },
  heal(){ [523,659,784,1047,1319].forEach((f,i) => tone(f, .42, { vol:.1, delay:i*.08, attack:.03 })); },
  water(){ noise(1.1, { vol:.34, filter:'lowpass', freq:500, slide:1700, attack:.25 }); tone(180, .9, { vol:.12, slide:240, attack:.2 }); },
  fire(){ noise(1.2, { vol:.4, filter:'lowpass', freq:900, slide:-500, attack:.05 }); noise(.9, { vol:.12, freq:2400, q:.5 }); tone(70, .9, { vol:.5, slide:-30 }); },
  wind(){ noise(1.3, { vol:.34, freq:500, q:2.5, slide:1500, attack:.3 }); noise(1, { vol:.14, freq:2200, q:3, slide:-1200, attack:.2, delay:.25 }); },
  spell(){ [1568,1319,1760,2093].forEach((f,i) => tone(f, .22, { type:'triangle', vol:.1, delay:i*.05, slide:180 })); noise(.35, { vol:.1, filter:'highpass', freq:3800 }); },
  point(){ tone(988, .08, { type:'triangle', vol:.13 }); tone(1319, .2, { type:'triangle', vol:.13, delay:.07 }); },
  wrong(){ tone(220, .2, { type:'triangle', vol:.13, slide:-60 }); tone(165, .28, { type:'triangle', vol:.13, delay:.14, slide:-40 }); }
});

let D = null;
/* ---------- one clock for everything; fx() resolves when its time is over ---------- */
function fx(o){ return new Promise(res => D.fx.push(Object.assign({ t:0, back:false, on:[] }, o, { on:(o.on || []).slice(), res }))); }
const sleep = s => fx({ dur:s });
function num(x, y, text, col, size = 30, sub){ D.nums.push({ x, y, text, col, size, sub, t:0, dur:1.15 }); }
function shake(a){ D.shake = Math.max(D.shake, a); }

function stopDuel(){ bossMusic(false); if(D){ D.dead = true; cancelAnimationFrame(D.raf); D = null; } }
function startDuel(cv, cfg){
  stopDuel(); P.length = 0;
  cv.width = W*DPR; cv.height = H*DPR;
  D = { cv, g:cv.getContext('2d'), cfg, theme:cfg.theme, time:0, fx:[], nums:[], shake:0, flash:0, flashCol:'255,250,235', dark:0, darkTo:0, zoom:0, zoomTo:0,
    hp:RULES.hp, max:RULES.hp, shownHp:RULES.hp, pts:0, run:0, guard:0, sword:cfg.sword, pal:PAL[cfg.sword || 'gold'], banner:null,
    hero:Object.assign({ x:HX, y:0, s:HS, slash:-1, dash:0, hurt:0, fall:0, walking:false, sword:cfg.sword }, KNIGHT), boss:null, no:0 };
  let last = 0, slow = 0, n = 0; const me = D; D.px = DPR;
  const loop = ts => { if(me.dead) return; const dt = Math.min(.05, last ? (ts - last)/1000 : 0)*SPEED; if(last && ts - last < 400){ slow += ts - last; if(++n === 40){ if(slow/n > 30 && me.px > 1){ me.px = Math.max(1, me.px - .5); cv.width = W*me.px; cv.height = H*me.px; } slow = n = 0; } } last = ts; step(dt); draw(); me.raf = requestAnimationFrame(loop); };
  me.raf = requestAnimationFrame(loop);
  return me;
}
const BOSS_LOOK = [ { name:'墨角魔王', color:'#4a2f45', horn:0 }, { name:'深海魔王', color:'#274a63', horn:0 }, { name:'紅牙魔王', color:'#74302f', horn:0 }, { name:'森林魔王', color:'#2f5a44', horn:0 } ];
async function newBoss(i){
  const c = D.cfg, st = c.bosses[i], king = i === 2; D.no = i + 1;
  const L = king ? null : BOSS_LOOK[(c.look + i) % BOSS_LOOK.length];
  const b = D.boss = { kind:'boss', hp:st.hp, max:st.hp, maxHp:1, shownHp:st.hp, atk:st.atk, turn:0, burn:0, stun:0, t:0, dt:0, flash:0, atkAnim:0, ultSw:-1, state:'walk', moving:true, x:W + 70, y:0,
    scale: king ? 3.9 : i ? 2.75 : 2.5, color:king ? '#444' : L.color, horn:0, king,
    name: king ? (c.king === 'chrissy' ? '單字王者 Chrissy 老師' : '單字王者 廖柏州老師') : L.name };
  if(king){ b.rex = true; b.pal = c.king === 'chrissy' ? CHRISSY : null; }
  D.banner = { text: king ? b.name : `第 ${i+1} 隻　${b.name}`, t:0, dur:1.7, big:king };
  sfx('boss'); ui.hud();
  await fx({ dur:1.3, draw:(g,q) => { b.x = lerp(W + 70, BX, outC(q*1.1)); b.moving = q < .75; if(king && q > .1) light(g, () => { glow(g, b.x, CY, 110*Math.sin(q*3.14), (b.pal ? '#ff9ad4' : '#7fdcff'), .5); }); }, back:true });
  b.x = BX; b.moving = false;
}
const heavyNext = b => (b.turn + 1) % RULES.heavyEvery === 0;

/* ---------- a hit on the boss ---------- */
function hitBoss(n, o = {}){
  const b = D.boss; if(!b) return; b.hp = Math.max(0, b.hp - n); b.flash = .15; b.push = o.push || 9;
  num(b.x + rnd(-10,10), (o.y || CY - 34), String(n), o.col || '#ffffff', o.size || 32, o.sub); ui.hud();
}
function impact(x, y, p, k = 1){
  burst(x, y, Math.round(26*k), p, 330*k); dust(x, Math.round(5*k));
  fx({ dur:.45, draw:(g,q) => light(g, () => { glow(g, x, y, 74*k*(1 - q*.3), p.c, (1-q)); glow(g, x, y, 34*k*(1-q), '#ffffff', 1); ring(g, x, y, 20 + 80*k*outC(q), 5*(1-q) + .5, p.l, 1-q, 1);
    for(let i=0;i<9;i++){ const a = i*.698 + .3, r0 = 16*k + 70*k*outC(q); g.globalAlpha = 1-q; g.strokeStyle = p.l; g.lineWidth = 2.4*(1-q) + .3; g.beginPath(); g.moveTo(x + Math.cos(a)*r0*.5, y + Math.sin(a)*r0*.5); g.lineTo(x + Math.cos(a)*r0, y + Math.sin(a)*r0); g.stroke(); } }) });
  fx({ dur:.5, back:true, draw:(g,q) => light(g, () => ring(g, x, GROUND + 8, 120*k*outC(q), 4*(1-q) + .5, p.c, 1-q)) });
}
function gather(x, y, p, dur){ return fx({ dur, draw:(g,q,t) => light(g, () => { glow(g, x, y, 20 + 34*q, p.c, .7*q); glow(g, x, y, 8 + 12*q, '#ffffff', q);
  for(let i=0;i<10;i++){ const k = (t*2.1 + i/10) % 1, a = i*.628 + t*3, r = 62*(1-k); g.globalAlpha = k*.9; g.strokeStyle = p.l; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x + Math.cos(a)*r, y + Math.sin(a)*r*.8); g.lineTo(x + Math.cos(a)*(r + 13), y + Math.sin(a)*(r + 13)*.8); g.stroke(); } }) }); }
function swing(){ D.hero.slash = 0; D.hero.dash = .3; }

/* ---------- the five moves ---------- */
const MOVES = {
  attack:{ name:'月牙劍氣', tag:'攻擊', async run(){
    const p = D.pal, h = D.hero, sx = h.x + 34, k = D.alt = !D.alt; h.charge = true; gather(h.x + 26, GROUND - 72, p, .34); await sleep(.34);
    h.charge = false; swing(); sfx('aura');
    fx({ dur:.42, draw:(g,q) => light(g, () => ribbon(g, h.x + 12, GROUND - 24, 72, k ? 26 : 50, -2.9 + q*1.1, -1.6 + outC(q*1.6)*3.1, 17*(1-q), p, 1 - q*q, k ? -.1 : .25)) });
    fx({ dur:.3, back:true, draw:(g,q) => light(g, () => ribbon(g, h.x, GROUND + 6, 90, 20, 2.6, 2.6 - outC(q)*4.6, 10*(1-q), p, 1-q)) });
    await sleep(.1);
    await fx({ dur:.27, draw:(g,q,t) => light(g, () => { const x = lerp(sx, BX - 12, Math.pow(q, 1.25)), r = 34 + 12*q;
      for(let i=3;i>0;i--) moon(g, x - i*17*q - 10, CY, r*.94, 13, (k ? .25 : -.2), p, .16*(4-i)); glow(g, x, CY, 62, p.c, .55); moon(g, x - 10, CY, r, 17, (k ? .25 : -.2), p, 1);
      for(let i=0;i<7;i++){ const y = CY - 34 + i*11; g.globalAlpha = .5; g.strokeStyle = p.c; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - 24 - (i*37%40), y); g.lineTo(x - 74*q - (i*53%50) - 24, y); g.stroke(); } }) });
    sfx('hit'); sfx('cut'); shake(.35); D.flash = .25; impact(BX, CY, p, 1); hitBoss(RULES.moves.attack.dmg, { size:36 });
    fx({ dur:.4, draw:(g,q) => light(g, () => { cutLine(g, BX, CY, 190, k ? -.5 : .5, 10, p, q); ribbon(g, BX, CY + 8, 84, 30, -2.6 + q, .4 + outC(q)*2.6, 12*(1-q), p, 1-q, -.2); }) });
    await sleep(.75);
  } },
  guard:{ name:'劍氣護盾', tag:'防禦', async run(){
    const h = D.hero, p = D.pal; h.charge = true; sfx('guard'); D.guard = .01;
    fx({ dur:.8, draw:(g,q) => { D.guard = Math.max(D.guard, outC(q)); light(g, () => { ring(g, h.x, GROUND + 8, 78*outC(q), 5*(1-q) + 1, p.l, 1-q); glow(g, h.x, CY, 90*Math.sin(q*3.1), p.c, .6); }); } });
    for(let i=0;i<22;i++) puff({ x:h.x + rnd(-50,50), y:GROUND + 6, vy:rnd(-150,-50), kind:'dot', r:rnd(1,2.4), life:rnd(.5,.9), col:i%2 ? p.l : p.c });
    await sleep(.85); h.charge = false; D.guard = 1;
  } },
  heal:{ name:'勇氣之光', tag:'回血', async run(){
    const h = D.hero, p = PAL.heal, n = Math.min(RULES.moves.heal.hp, D.max - D.hp); h.charge = true; sfx('heal');
    const done = fx({ dur:1.25, draw:(g,q,t) => { if(Math.random() < .5) puff({ x:h.x + rnd(-36,36), y:GROUND + rnd(-10,8), vy:rnd(-95,-45), kind:Math.random() < .5 ? 'plus' : 'dot', r:rnd(2,4), life:rnd(.6,1.1), col:[p.l,p.c,'#fff2a0'][Math.floor(rnd(0,3))], sway:30 });
      const a = Math.sin(q*3.14); light(g, () => { pillar(g, h.x, 32*a, a*.55, p); glow(g, h.x, CY, 84*a, p.c, .7); for(let i=0;i<3;i++) ribbon(g, h.x, GROUND - 4 - ((t*70 + i*36) % 108), 48, 14, t*6 + i*2, t*6 + i*2 + 3.6, 8, p, a); }); },
      on:[[.45, () => { D.hp += n; num(h.x, GROUND - 104, '+' + n, '#c8ff9a', 32); ui.hud(); }]] });
    fx({ dur:1.25, back:true, draw:(g,q,t) => light(g, () => { const a = Math.sin(q*3.14); ring(g, h.x, GROUND + 8, 62, 2.5, p.c, a, .24); ring(g, h.x, GROUND + 8, 48, 1.4, p.l, a, .24); for(let i=0;i<8;i++){ const an = t*1.4 + i*.785; glow(g, h.x + Math.cos(an)*55, GROUND + 8 + Math.sin(an)*13, 7, p.l, a); } }) });
    await done; h.charge = false;
  } },
  ult:{ name:'星河天斬', tag:'大招', async run(){
    const p = D.pal, h = D.hero, dmg = RULES.moves.ult.dmg; D.darkTo = .78; sfx('ultCharge'); h.charge = true; D.banner = { text:'星河天斬', t:0, dur:1.1, big:true, slash:true };
    fx({ dur:1, back:true, draw:(g,q,t) => light(g, () => { for(let i=0;i<4;i++) ring(g, h.x, GROUND + 8, 100*((t*1.3 + i/4) % 1), 2.5, p.c, .8*(1 - ((t*1.3 + i/4) % 1)), .26); pillar(g, h.x, 20*q, .65*q, p); }) });
    gather(h.x + 24, GROUND - 92, p, .95);
    for(let i=0;i<30;i++) puff({ x:h.x + rnd(-60,60), y:GROUND + rnd(0,10), vy:rnd(-210,-70), kind:'dot', r:rnd(1,2.6), life:rnd(.6,1.1), col:i%2 ? p.l : p.c });
    await sleep(.95);
    // the knight flickers and the boss is cut from every side
    D.zoomTo = 1; h.charge = false;
    const cuts = [-.5,.55,-1.15,.1,1.05,-.15,.8]; let sum = 0;
    for(let i=0;i<cuts.length;i++){ swing(); sfx('cut'); const a = cuts[i], ox = rnd(-12,12), oy = rnd(-14,10), n = 3; sum += n;
      fx({ dur:.5, draw:(g,q) => light(g, () => { cutLine(g, BX + ox, CY + oy, 300, a, 13, p, q); }) });
      fx({ dur:.24, draw:(g,q) => light(g, () => { const x = lerp(h.x + 40, BX, q); moon(g, x, CY + oy, 30, 13, a*.5, p, 1 - q*.4); }) });
      burst(BX + ox, CY + oy, 9, p, 300); shake(.2); hitBoss(n, { size:20, y:CY - 20 + rnd(-26,18), push:5 }); await sleep(.12); }
    await sleep(.16);
    // the blade of light comes down from the sky
    h.charge = true; fx({ dur:.3, draw:(g,q) => { h.y = -44*outC(q); light(g, () => glow(g, h.x, CY + h.y, 90, p.c, q)); } }); sfx('ultLaunch'); await sleep(.34);
    h.charge = false; swing();
    await fx({ dur:.2, draw:(g,q) => light(g, () => { const y = lerp(-230, 0, inC(q)); g.save(); g.translate(0, y); pillar(g, BX, 24, 1, p, -60, GROUND + 6); g.restore(); glow(g, BX, GROUND - 20 + y, 90, p.c, 1); }) });
    sfx('ultImpact'); shake(1); D.flash = 1; hitBoss(dmg - sum, { size:54, sub:`總傷害 ${dmg}`, push:22 }); impact(BX, GROUND - 24, p, 1.8); burst(BX, GROUND - 10, 50, p, 480); dust(BX, 16, 260);
    for(let i=0;i<16;i++) puff({ x:BX + rnd(-30,30), y:GROUND, vx:rnd(-170,170), vy:rnd(-330,-120), g:620, kind:'bit', r:rnd(2,5), life:rnd(.6,1.1), col:'#4a4038' });
    fx({ dur:1.05, draw:(g,q) => light(g, () => { const a = 1 - inC(q); pillar(g, BX, 62*(1 - q*.75), a, p); ribbon(g, BX, GROUND - 6, 60 + 130*outC(q), 16 + 34*outC(q), .4, 5.8, 16*(1-q), p, a); }) });
    fx({ dur:1.3, back:true, draw:(g,q) => { g.globalAlpha = 1-q; g.strokeStyle = '#120d10'; g.lineWidth = 3; g.beginPath(); [[-1,70],[1,64],[-.5,40],[.5,46]].forEach(([d,l],i) => { g.moveTo(BX, GROUND + 8); g.lineTo(BX + d*l*.5, GROUND + 10 + i*3); g.lineTo(BX + d*l, GROUND + 6 + i*5); }); g.stroke(); g.globalAlpha = 1; } });
    await sleep(.45); D.zoomTo = 0; D.darkTo = 0; fx({ dur:.25, draw:(g,q) => { h.y = -44*(1 - inC(q)); } }); await sleep(.28); h.y = 0; dust(h.x, 6); await sleep(.5);
  } },
  skill:{ get name(){ return SWORDS[D ? D.sword : 'water'].skill; }, tag:'劍技', async run(){
    const k = D.sword, p = PAL[k], h = D.hero, dmg = RULES.moves.skill.dmg; D.darkTo = .62; h.charge = true; sfx('ultCharge'); D.banner = { text:SWORDS[k].skill, t:0, dur:1, big:true, slash:true };
    fx({ dur:.75, draw:(g,q) => light(g, () => { glow(g, h.x, CY, 110*q, p.c, .6*q); ribbon(g, h.x, GROUND - 10, 62, 18, q*9, q*9 + 4, 10, p, q); ribbon(g, h.x, GROUND - 44, 52, 15, 2 - q*9, 6 - q*9, 8, p, q); }) }); gather(h.x + 26, GROUND - 78, p, .72);
    await sleep(.75); h.charge = false; swing(); sfx(k); shake(.3);
    await ELEMENT[k](p, h, dmg);
    D.darkTo = 0; await sleep(.35);
  } }
};
const each = (n, gap, fn) => (async () => { for(let i=0;i<n;i++){ if(!D) return; fn(i); await sleep(gap); } })();
const ELEMENT = {
  async water(p, h, dmg){
    // a wave runs along the ground ...
    await fx({ dur:.55, draw:(g,q,t) => { const x = lerp(h.x + 20, BX + 10, q), hh = 30 + 62*outC(q);
      light(g, () => { [[1,p.d,.6],[.8,p.c,.7],[.5,p.l,.75]].forEach(([k,c,a]) => { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.moveTo(x - 130*k, GROUND + 10); g.bezierCurveTo(x - 70*k, GROUND, x - 40*k, GROUND - hh*k, x + 4*k, GROUND - hh*k); g.bezierCurveTo(x + 42*k, GROUND - hh*k, x + 46*k, GROUND - hh*.5*k, x + 26*k, GROUND - hh*.42*k); g.bezierCurveTo(x + 24*k, GROUND - hh*.7*k, x - 6*k, GROUND - hh*.6*k, x + 12*k, GROUND + 10); g.closePath(); g.fill(); }); glow(g, x, GROUND - hh*.6, 80, p.c, .5); });
      for(let i=0;i<3;i++) puff({ x:x + rnd(-10,40), y:GROUND - hh*rnd(.5,1), vx:rnd(-60,120), vy:rnd(-150,-20), g:520, kind:'drop', r:rnd(1.2,3), life:.8, col:i%2 ? p.l : p.c }); } });
    sfx('water');
    // ... and climbs around the boss like a dragon
    const dragon = front => (g, q, t) => light(g, () => { const al = Math.min(1, q*6)*Math.min(1, (1-q)*4), N = 54, head = Math.min(1, q*1.7), body = [];
      for(let i=0;i<=N;i++){ const s = head - (N-i)/N*.86; if(s < 0) continue; const an = s*19 + 2.4, r = 40 + 30*s; body.push([BX + Math.cos(an)*r, GROUND + 4 - s*150 + Math.sin(an)*10, Math.sin(an) > 0, (i/N)]); }
      if(!front){ const gr = g.createLinearGradient(0, GROUND - 160, 0, GROUND + 10); gr.addColorStop(0, p.c + '00'); gr.addColorStop(1, p.c); g.globalAlpha = .34*al; g.fillStyle = gr; g.beginPath(); g.moveTo(BX - 34, GROUND + 8); g.quadraticCurveTo(BX - 40, GROUND - 80, BX - 62, GROUND - 160); g.lineTo(BX + 62, GROUND - 160); g.quadraticCurveTo(BX + 40, GROUND - 80, BX + 34, GROUND + 8); g.fill(); }
      [[27,p.d,.5],[18,p.c,.75],[6,'#ffffff',.9]].forEach(([w,c,a]) => { g.strokeStyle = c; g.globalAlpha = al*a*(front ? 1 : .55); for(let i=1;i<body.length;i++) if(body[i][2] === front){ g.lineWidth = w*(.25 + .75*body[i][3]); g.beginPath(); g.moveTo(body[i-1][0], body[i-1][1]); g.lineTo(body[i][0], body[i][1]); g.stroke(); } });
      const e = body[body.length-1], d = body[body.length-3]; if(e && d && e[2] === front){ g.save(); g.translate(e[0], e[1]); const an = Math.atan2(e[1]-d[1], e[0]-d[0]); g.rotate(an); g.scale(1.5, Math.cos(an) < 0 ? -1.5 : 1.5); g.globalAlpha = al; glow(g, 6, 0, 34, p.c, .8*al); g.globalAlpha = al; g.fillStyle = p.c;
        g.beginPath(); g.moveTo(-10,-8); g.lineTo(-24,-19); g.lineTo(-3,-12); g.quadraticCurveTo(10,-12,15,-5); g.lineTo(25,-4); g.lineTo(24,0); g.lineTo(11,2); g.lineTo(22,6); g.lineTo(17,10); g.quadraticCurveTo(2,12,-10,8); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.globalAlpha = al*.9; g.beginPath(); g.moveTo(-8,-4); g.quadraticCurveTo(6,-9,14,-3); g.lineTo(3,2); g.closePath(); g.fill(); g.restore(); } });
    fx({ dur:1.15, back:true, draw:dragon(false) }); const d = fx({ dur:1.15, draw:dragon(true) });
    each(20, .05, () => { for(let i=0;i<3;i++) puff({ x:BX + rnd(-46,46), y:GROUND - rnd(0,120), vx:rnd(-90,90), vy:rnd(-230,-40), g:480, kind:'drop', r:rnd(1.2,3.2), life:.9, col:[p.l,p.c][i%2] }); });
    await each(4, .2, i => { hitBoss(4, { size:22, col:p.l, y:CY - 20 + rnd(-24,20), push:6 }); shake(.2); sfx('cut'); }); await d;
    sfx('kill'); D.flash = .7; D.flashCol = '200,240,255'; shake(.7); hitBoss(dmg - 16, { size:46, col:p.l, sub:`總傷害 ${dmg}`, push:16 }); impact(BX, CY, p, 1.5);
    for(let i=0;i<50;i++) puff({ x:BX + rnd(-20,20), y:CY + rnd(-20,30), vx:rnd(-280,280), vy:rnd(-360,-60), g:680, kind:'drop', r:rnd(1.4,4), life:1.1, col:[p.l,p.c,p.d][i%3] });
    const n = Math.min(RULES.splash.hp, D.max - D.hp); if(n > 0){ D.hp += n; num(h.x, GROUND - 104, '+' + n, '#bfefff', 26); ui.hud(); }
    await sleep(.75);
  },
  async fire(p, h, dmg){
    for(const r of [-.55,.55]){ sfx('aura'); fx({ dur:.34, draw:(g,q,t) => { const x = lerp(h.x + 30, BX - 8, q); light(g, () => { glow(g, x, CY, 90, p.d, .8); moon(g, x - 10, CY, 40, 20, r, p, 1); for(let i=0;i<5;i++) flame(g, x - 20 - i*13, CY + 24 - i*3, 9, 30 - i*3, t + i, p, .7*(1 - i/6)); }); puff({ x:x - 20, y:CY + rnd(-34,34), vx:rnd(-60,20), vy:rnd(-90,-10), kind:'ember', r:rnd(1.5,4), life:.6, col:[p.l,p.c,p.d][Math.floor(rnd(0,3))] }); } }); await sleep(.16); swing(); }
    await sleep(.2); hitBoss(6, { size:24, col:p.l, push:8 }); burst(BX, CY, 20, p, 340); shake(.3);
    fx({ dur:.45, draw:(g,q) => light(g, () => { cutLine(g, BX, CY, 230, -.75, 15, p, q); cutLine(g, BX, CY, 230, .75, 15, p, q - .08); }) }); await sleep(.28);
    // the ground glows, then a pillar of fire goes up
    fx({ dur:.3, back:true, draw:(g,q,t) => light(g, () => { ring(g, BX, GROUND + 8, 70, 4, p.c, q, .24); ring(g, BX, GROUND + 8, 50, 2, p.l, q, .24); glow(g, BX, GROUND + 6, 80*q, p.d, 1); }) }); await sleep(.28); sfx('fire');
    const tower = back => (g,q,t) => light(g, () => { const a = Math.min(1, q*8)*Math.min(1, (1-q)*3); pillar(g, BX, back ? 44 : 20, a*(back ? .9 : .4), p); for(let i=0;i<7;i++){ const x = BX + (i-3)*17, hh = (back ? 190 : 104)*(1 - Math.abs(i-3)*.19)*outC(q*5)*(.85 + .15*Math.sin(t*16 + i*2)); flame(g, x, GROUND + (back ? 2 : 11), back ? 20 : 13, hh, t + i*.7, p, a*(back ? .85 : .7)); } glow(g, BX, CY, 130, p.d, a*.6); });
    fx({ dur:1.1, back:true, draw:tower(true) }); const d = fx({ dur:1.1, draw:tower(false) });
    each(20, .05, () => { for(let i=0;i<3;i++) puff({ x:BX + rnd(-54,54), y:GROUND - rnd(0,60), vx:rnd(-50,50), vy:rnd(-300,-90), kind:'ember', r:rnd(1.5,5), life:rnd(.5,1), col:[p.l,p.c,p.d][i%3], sway:40 }); });
    D.flash = .7; D.flashCol = '255,220,150'; shake(.9); await each(3, .17, () => { hitBoss(4, { size:22, col:p.l, y:CY - 20 + rnd(-24,20), push:6 }); shake(.45); });
    hitBoss(dmg - 18, { size:46, col:p.l, sub:`總傷害 ${dmg}`, push:16 }); impact(BX, CY, p, 1.5); D.boss.burn = RULES.burn.turns; await d; await sleep(.35);
  },
  async wind(p, h, dmg){
    const leaf = (x, y, v = 1) => puff({ x, y, vx:rnd(-190,190)*v, vy:rnd(-150,30)*v, kind:'leaf', r:rnd(2,4), life:rnd(.5,1.1), col:['#8fe0a8','#d8f59a','#eafff0'][Math.floor(rnd(0,3))], drag:.95, sway:60 });
    const storm = (x, a, t, front, g, k) => light(g, () => { const wob = y => Math.sin(t*5 + y*.03)*6*(1 - y/GROUND), edge = q => (13 + Math.pow(q,1.3)*64)*k;
      if(!front){ g.globalAlpha = .4*a; const gr = g.createLinearGradient(x - 70, 0, x + 70, 0); gr.addColorStop(0, p.d); gr.addColorStop(.4, p.c); gr.addColorStop(1, p.d); g.fillStyle = gr; g.beginPath(); for(let i=0;i<=10;i++){ const q = i/10, y = GROUND + 8 - q*178*k; g.lineTo(x - edge(q) + wob(y), y); } for(let i=10;i>=0;i--){ const q = i/10, y = GROUND + 8 - q*178*k; g.lineTo(x + edge(q) + wob(y), y); } g.closePath(); g.fill(); }
      for(let i=0;i<11;i++){ const q = i/10, y = GROUND + 6 - q*172*k, r = edge(q)*1.06, s = t*(15 - i*.5) + i*2.1, lo = (front ? 0 : Math.PI) + .1 + (Math.sin(s) + 1)*.35; ribbon(g, x + wob(y), y, r, r*.24, lo, lo + 2.1 + Math.cos(s*.7)*.3, 12 + q*17, p, a*(front ? .8 : .45), Math.sin(i*1.7)*.07); }
      glow(g, x, CY - 20, 110*k, p.d, a*.5); });
    let sx = h.x + 40; sfx('wind');
    fx({ dur:.6, back:true, draw:(g,q,t) => storm(lerp(sx, BX, q*q), Math.min(1,q*4), t, false, g, .55 + .45*q) });
    await fx({ dur:.6, draw:(g,q,t) => { const x = lerp(sx, BX, q*q); storm(x, Math.min(1,q*4), t, true, g, .55 + .45*q); leaf(x, GROUND - rnd(0,120)); } });
    fx({ dur:1.25, back:true, draw:(g,q,t) => storm(BX, Math.min(1,(1-q)*4), t, false, g, 1) });
    const d = fx({ dur:1.25, draw:(g,q,t) => { D.boss.y = -24*Math.sin(Math.min(1,q*1.1)*3.14); storm(BX, Math.min(1,(1-q)*4), t, true, g, 1); leaf(BX + rnd(-50,50), GROUND - rnd(0,150)); } });
    await each(6, .15, i => { sfx('cut'); const a = [-.4,.6,-1,.2,.95,-.1][i]; fx({ dur:.4, draw:(g,q) => light(g, () => cutLine(g, BX, CY - 12 + rnd(-1,1), 210, a, 9, p, q)) }); hitBoss(3, { size:22, col:p.l, y:CY - 28 + rnd(-24,20), push:0 }); shake(.2); burst(BX, CY - 10, 5, p, 280); });
    await d; D.boss.y = 0; sfx('ultLaunch'); D.flash = .6; D.flashCol = '225,255,240'; shake(.7); hitBoss(dmg - 18, { size:46, col:p.l, sub:`總傷害 ${dmg}`, push:16 }); impact(BX, CY, p, 1.5); for(let i=0;i<24;i++) leaf(BX, CY, 1.8);
    D.boss.stun = 1; await sleep(.7);
  }
};

/* ---------- the boss ---------- */
/* Chrissy's magic. Small: three star bolts with a tail. Heavy: a magic circle opens above the knight and starlight falls. */
async function mageSpell(b, h, p, heavy, land){
  const star = (g, x, y, r, rot) => { glow(g, x, y, r*3.4, p.c, .9); g.globalAlpha = 1; g.fillStyle = p.c; star5(g, x, y, r*1.25, rot); g.fill(); g.fillStyle = '#ffffff'; star5(g, x, y, r*.75, rot); g.fill(); };
  if(!heavy){
    b.atkAnim = .6; await sleep(.24); const s = b.tip ? b.tip.slice() : [b.x - 40, CY - 40]; sfx('spell');
    fx({ dur:.35, draw:(g,q,t) => light(g, () => { magicCircle(g, s[0] - 6, s[1], 34*outC(q*2), 1, t*3, p, 1 - q); glow(g, s[0], s[1], 60*(1-q), p.c, 1); }) });
    const bolt = i => fx({ dur:.42, draw:(g,q) => light(g, () => { const at = v => { const k = v*v*(1.6 - .6*v); return [lerp(s[0], h.x + 10, k), lerp(s[1], CY + 4, k) + Math.sin(v*3.14)*[-58,6,46][i]]; };
      for(let j=9;j>0;j--){ const [x, y] = at(Math.max(0, q - j*.03)); glow(g, x, y, 15 - j, j % 2 ? p.c : '#ffd88a', .55*(1 - j/10)); } const [x, y] = at(q); star(g, x, y, 10, q*14); if(Math.random() < .5) puff({ x, y, vx:rnd(-30,60), vy:rnd(-30,30), kind:'dot', r:rnd(1,2.2), life:.45, col:p.l }); }) });
    bolt(0); await sleep(.07); bolt(1); await sleep(.07); await bolt(2); return land();
  }
  b.cast = true; const y0 = 74; sfx('ultCharge');
  fx({ dur:1.2, draw:(g,q,t) => light(g, () => { const a = Math.min(1, q*6)*Math.min(1, (1-q)*5); magicCircle(g, h.x + 6, y0, 74*outC(q*3), .34, t*2, p, a); magicCircle(g, h.x + 6, y0 - 20, 46*outC(q*3 - .4), .34, -t*2.4, p, a*.8); glow(g, h.x + 6, y0, 80, p.c, .5*a); }) });
  await sleep(.5); b.cast = false; b.atkAnim = .4; sfx('ultLaunch');
  for(let i=0;i<7;i++){ const x = h.x + 6 + [-34,22,-10,38,-24,10,0][i]; fx({ dur:.24, draw:(g,q) => light(g, () => { const y = lerp(y0, GROUND - 6, q*q); g.globalAlpha = .7; const gr = g.createLinearGradient(0, y - 74, 0, y); gr.addColorStop(0, p.c + '00'); gr.addColorStop(1, p.l); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x, y - 74*q); g.lineTo(x + 5, y); g.fill(); star(g, x, y, i === 6 ? 15 : 9, q*6 + i); }) }).then(() => { if(D){ burst(x, GROUND - 4, 7, p, 220); } }); if(i < 6) await sleep(.055); }
  await sleep(.2); fx({ dur:.5, back:true, draw:(g,q) => light(g, () => pillar(g, h.x + 6, 46*(1 - q*.7), 1 - q, p)) }); return land();
}

async function bossTurn(){
  const b = D.boss;
  if(b.burn > 0){ b.burn--; sfx('fire'); hitBoss(RULES.burn.dmg, { size:26, col:PAL.fire.l, sub:'著火' }); burst(BX, CY, 14, PAL.fire, 220); await sleep(.65); if(b.hp <= 0) return; }
  if(b.stun > 0){ num(BX, CY - 44, '暈了，不能動', '#dfffea', 20); await sleep(1); b.stun = 0; return; }
  const heavy = heavyNext(b), dmg = heavy ? b.atk*RULES.heavy : b.atk, h = D.hero, p = b.king ? (b.pal ? PAL.dark : PAL.rex) : PAL.dark; b.turn++;
  const land = () => { if(D.guard > 0){ sfx('clang'); shake(.35); D.flash = .3; burst(HX + 44, CY, 34, D.pal, 330); num(HX + 20, CY - 50, '擋住了！', '#fff6c8', 24);
      fx({ dur:.5, draw:(g,q) => light(g, () => { moon(g, HX + 4, CY, 58 + 34*q, 15, 0, D.pal, 1-q); ring(g, HX, CY, 56 + 60*outC(q), 4*(1-q), D.pal.l, 1-q, 1); }) }); D.guard = 0; return true; }
    D.hp = Math.max(0, D.hp - dmg); h.hurt = .5; sfx('wall'); shake(heavy ? .8 : .4); D.flash = heavy ? .5 : .15; D.flashCol = '255,120,120'; burst(h.x, CY, heavy ? 34 : 16, p, 280); dust(h.x, 6); num(h.x, CY - 42, '-' + dmg, '#ff8f86', heavy ? 42 : 32); ui.hud(); return false; };
  let blocked = false;
  if(heavy){ D.darkTo = .55; D.banner = { text:'重擊！', t:0, dur:.9 }; sfx('boss'); gather(b.x - 20, CY - 16, p, .7); fx({ dur:.7, back:true, draw:(g,q,t) => light(g, () => { for(let i=0;i<3;i++) ring(g, b.x, GROUND + 8, 90*(1 - (t*1.6 + i/3) % 1), 3, p.c, (t*1.6 + i/3) % 1, .26); }) }); await sleep(.7); }
  if(b.pal){ blocked = await mageSpell(b, h, p, heavy, land);
  }else if(b.king){ // the king throws sword aura
    b.atkAnim = .6; await sleep(.27); sfx(heavy ? 'ultLaunch' : 'aura'); const R = heavy ? 62 : 38;
    await fx({ dur:heavy ? .34 : .3, draw:(g,q) => light(g, () => { const x = lerp(b.x - 44, h.x + 14, q); for(let i=3;i>0;i--) moon(g, x + i*19*q, CY, R*.94, 15, 0, p, .15*(4-i), -1); glow(g, x, CY, R*1.7, p.c, .6); moon(g, x, CY, R, heavy ? 28 : 18, 0, p, 1, -1); }) });
    blocked = land();
  }else if(heavy){ // a wave of dark fire along the ground
    b.atkAnim = .6; await sleep(.25); sfx('boulder'); shake(.4);
    await fx({ dur:.42, draw:(g,q,t) => { const x = lerp(b.x - 30, h.x + 6, q); light(g, () => { for(let i=0;i<6;i++) flame(g, x + i*17, GROUND + 10, 14, (84 - i*12)*(.8 + .2*Math.sin(t*30 + i)), t + i, p, 1 - i/7); glow(g, x, GROUND - 20, 80, p.c, .7); }); if(Math.random() < .6) dust(x, 1); } });
    blocked = land();
  }else{ // jumps at the knight with the club
    await fx({ dur:.34, draw:(g,q) => { b.x = lerp(BX, HX + 62, q*q); b.y = -36*Math.sin(q*3.14); } }); b.y = 0; b.atkAnim = .6; await sleep(.2); blocked = land(); fx({ dur:.3, draw:(g,q) => light(g, () => cutLine(g, HX + 14, CY, 100, .9, 8, p, q)) }); await sleep(.22);
    await fx({ dur:.4, draw:(g,q) => { b.x = lerp(HX + 62, BX, outC(q)); b.y = -20*Math.sin(q*3.14); } }); b.x = BX; b.y = 0;
  }
  D.darkTo = 0;
  if(blocked){ hitBoss(RULES.counter, { size:26, sub:'彈回去' }); impact(BX, CY, D.pal, .7); }
  await sleep(heavy ? .75 : .45);
}
async function bossFalls(){
  const b = D.boss; await sleep(.25); sfx('ultImpact'); D.flash = .8; D.flashCol = '255,250,235'; shake(.8); b.state = 'die'; b.dt = 0;
  const p = b.king ? PAL.gold : PAL.dark; burst(BX, CY, 60, p, 420); impact(BX, CY, p, 1.7); dust(BX, 14, 180); D.nums.length = 0;
  for(let i=0;i<20;i++) puff({ x:BX + rnd(-20,20), y:CY + rnd(-30,30), vx:rnd(-220,220), vy:rnd(-320,-80), g:600, kind:'bit', r:rnd(2,5), life:rnd(.6,1.2), col:['#f2c45a', b.color, '#efe9dc'][i%3] });
  D.banner = { text: b.king ? '打倒單字王者！' : '打倒魔王！', t:0, dur:1.4 }; D.guard = 0; D.darkTo = 0; await sleep(1.5);
}

/* ---------- each picture ---------- */
function step(dt){
  D.time += dt; stepP(dt);
  for(const f of D.fx.slice()){ f.t += dt; while(f.on.length && f.t >= f.on[0][0]) f.on.shift()[1](); }
  const h = D.hero; if(h.slash >= 0){ h.slash += dt; if(h.slash > .32) h.slash = -1; } if(h.dash > 0) h.dash -= dt; if(h.hurt > 0) h.hurt -= dt;
  const b = D.boss; if(b){ b.t += dt; if(b.flash > 0) b.flash -= dt; if(b.atkAnim > 0) b.atkAnim -= dt; if(b.push) b.push = Math.max(0, b.push - dt*70); if(b.state === 'die'){ b.dt += dt; if(b.dt > .6) b.state = 'gone'; } b.shownHp += (b.hp - b.shownHp)*Math.min(1, dt*6); }
  D.shownHp += (D.hp - D.shownHp)*Math.min(1, dt*6);
  D.dark += (D.darkTo - D.dark)*Math.min(1, dt*9); D.zoom += (D.zoomTo - D.zoom)*Math.min(1, dt*7); if(D.shake > 0) D.shake = Math.max(0, D.shake - dt*2); if(D.flash > 0) D.flash = Math.max(0, D.flash - dt*3.2);
  D.nums.forEach(n => n.t += dt); D.nums = D.nums.filter(n => n.t < n.dur); if(D.banner){ D.banner.t += dt; if(D.banner.t > D.banner.dur) D.banner = null; }
}
function hpBar(g, x, y, w, v, shown, max, name, right, foe){
  g.textAlign = right ? 'right' : 'left'; g.textBaseline = 'alphabetic'; g.font = `900 ${NARROW ? 13.5 : 15}px "Noto Serif TC","Songti TC",serif`; g.lineWidth = 3.5; g.strokeStyle = '#12181b'; g.fillStyle = '#fff'; const tx = right ? x + w : x; g.strokeText(name, tx, y - 5); g.fillText(name, tx, y - 5);
  g.fillStyle = '#12181bdd'; g.beginPath(); g.roundRect(x - 2, y - 2, w + 4, 15, 7); g.fill();
  const bw = q => Math.max(0, w*q/max); g.save(); g.beginPath(); g.roundRect(x, y, w, 11, 5.5); g.clip(); g.fillStyle = '#3a4448'; g.fillRect(x, y, w, 11); g.fillStyle = '#fff3d0'; g.fillRect(right ? x + w - bw(shown) : x, y, bw(shown), 11);
  const gr = g.createLinearGradient(0,y,0,y+11); foe ? (gr.addColorStop(0,'#f08a72'), gr.addColorStop(1,'#b8362c')) : (gr.addColorStop(0,'#a6dd7c'), gr.addColorStop(1,'#4d9448')); g.fillStyle = gr; g.fillRect(right ? x + w - bw(v) : x, y, bw(v), 11); g.restore();
  g.font = '800 10.5px Alegreya,Georgia,serif'; g.textAlign = 'center'; g.lineWidth = 2.5; g.strokeText(`${v} / ${max}`, x + w/2, y + 9.4); g.fillStyle = '#fff'; g.fillText(`${v} / ${max}`, x + w/2, y + 9.4);
}
function draw(){
  const g = D.g, T = THEMES[D.theme], h = D.hero, b = D.boss; g.setTransform(D.px,0,0,D.px,0,0); g.save();
  const z = 1 + D.zoom*.1; if(D.zoom > .01){ g.translate(BX*.9, CY); g.scale(z, z); g.translate(-BX*.9, -CY); }
  if(D.shake > 0) g.translate((Math.random()-.5)*16*D.shake, (Math.random()-.5)*10*D.shake);
  g.drawImage(makeBg(D.theme), 0, 0, W, H); drawFlag(g, T, D.time);
  if(D.dark > .01){ g.fillStyle = `rgba(8,8,22,${D.dark})`; g.fillRect(-30,-30,W+60,H+60); }
  const run = back => { for(const f of D.fx.slice()) if(f.draw && !!f.back === back){ g.save(); f.draw(g, Math.min(1, f.t/f.dur), f.t); g.restore(); } };
  run(true);
  if(b && b.state !== 'gone'){ const e = Object.assign({}, b, { x:b.x + (b.push || 0), stun:b.stun }); g.save(); g.translate(0, b.y || 0); drawEnemy(g, e, T, false); g.restore();
    if(b.burn > 0) light(g, () => { for(let i=0;i<5;i++) flame(g, b.x + (i-2)*13, GROUND + 9 - (i%2)*6, 7, 30 + Math.sin(D.time*9 + i)*7, D.time + i, PAL.fire, .8); }); }
  if(D.guard > 0 && h.fall <= 0) drawGuard(g, false);
  drawHero(g, T, h, D.time);
  if(D.guard > 0 && h.fall <= 0) drawGuard(g, true);
  run(false); drawP(g); g.restore();
  for(const n of D.nums){ const q = n.t/n.dur, s = n.size*(q < .12 ? lerp(1.9, 1, q/.12) : 1), y = n.y - 16*outC(q); g.globalAlpha = q > .7 ? (1-q)/.3 : 1; g.font = `italic 800 ${s}px Alegreya,"Noto Serif TC",Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const x = Math.max(44, Math.min(W - 52, n.x)); g.lineWidth = s*.2; g.strokeStyle = '#1a1420'; g.strokeText(n.text, x, y); g.fillStyle = n.col; g.fillText(n.text, x, y);
    if(n.sub){ g.font = '900 14px "Noto Serif TC","Songti TC",serif'; g.lineWidth = 4; g.strokeText(n.sub, x, y + s*.5 + 9); g.fillStyle = '#ffe08a'; g.fillText(n.sub, x, y + s*.5 + 9); } g.globalAlpha = 1; }
  if(D.flash > 0){ g.fillStyle = `rgba(${D.flashCol},${Math.min(.85, D.flash*.85)})`; g.fillRect(0,0,W,H); if(D.flash < .05) D.flashCol = '255,250,235'; }
  // health
  const bw = W*.41; hpBar(g, 10, 24, bw, D.hp, D.shownHp, D.max, '小劍士', false, false);
  if(b){ hpBar(g, W - 10 - bw, 24, bw, b.hp, b.shownHp, b.max, b.king ? (b.pal ? 'Chrissy 老師' : '廖柏州老師') : b.name, true, true);
    for(let i=0;i<3;i++){ const x = W - 16 - (2-i)*15, y = 48; g.fillStyle = i < D.no - 1 ? '#5b656a' : i === D.no - 1 ? '#e0523e' : '#f2d8a0'; g.strokeStyle = '#12181b'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x-5,y+4); g.lineTo(x-6,y-3); g.lineTo(x-2.6,y-.5); g.lineTo(x,y-5); g.lineTo(x+2.6,y-.5); g.lineTo(x+6,y-3); g.lineTo(x+5,y+4); g.closePath(); g.fill(); g.stroke(); } }
  if(D.banner){ const B = D.banner, q = B.t/B.dur, a = Math.min(1, q*9)*Math.min(1, (1-q)*6), s = B.big ? (NARROW ? 27 : 34) : 21, y = B.big ? 92 : 84; g.globalAlpha = a; g.font = `900 ${s}px "Noto Serif TC","Songti TC","PMingLiU",serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; const x = W/2 + (B.slash ? (1 - outC(q*6))*-90 : 0);
    const gr = g.createLinearGradient(0,0,W,0); gr.addColorStop(0,'rgba(12,14,24,0)'); gr.addColorStop(.25,'rgba(12,14,24,.82)'); gr.addColorStop(.75,'rgba(12,14,24,.82)'); gr.addColorStop(1,'rgba(12,14,24,0)'); g.fillStyle = gr; g.fillRect(0, y - s*.95, W, s*1.9); if(B.big){ g.fillStyle = D.pal.c; g.fillRect(W*.14, y - s*.95, W*.72, 1.5); g.fillRect(W*.14, y + s*.95 - 1.5, W*.72, 1.5); }
    g.fillStyle = '#fff6dc'; g.fillText(B.text, x, y + 1); g.globalAlpha = 1; }
  for(const f of D.fx.slice()) if(f.t >= f.dur){ D.fx.splice(D.fx.indexOf(f), 1); f.res(); }
}
function drawGuard(g, front){
  const h = D.hero, p = D.pal, t = D.time, a = Math.min(1, D.guard);
  light(g, () => { if(front){ glow(g, h.x, CY, 74, p.c, .22*a); g.globalAlpha = .55*a; g.strokeStyle = p.l; g.lineWidth = 1.6; g.beginPath(); g.ellipse(h.x, CY + 2, 60*a, 64*a, 0, 0, 6.3); g.stroke(); moon(g, h.x, CY + 2, 62*a, 9, 0, p, .5*a + .12*Math.sin(t*5)); } });
  for(let i=0;i<6;i++){ const an = t*1.5 + i*1.0472, z = Math.sin(an); if((z > 0) !== front) continue; const x = h.x + Math.cos(an)*58*a, y = CY + 6 + z*12, hh = 36*a;
    light(g, () => { glow(g, x, y, 20, p.c, .5*a); g.globalAlpha = a*.95; g.fillStyle = p.l; g.beginPath(); g.moveTo(x, y + hh*.62); g.lineTo(x - 3.4, y - hh*.3); g.lineTo(x + 3.4, y - hh*.3); g.closePath(); g.fill(); g.fillStyle = p.c; g.fillRect(x - 6.5, y - hh*.38, 13, 2.6); g.fillRect(x - 1.3, y - hh*.66, 2.6, hh*.3); }); }
  g.globalAlpha = 1;
}

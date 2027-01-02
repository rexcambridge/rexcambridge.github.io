/* Effects: sword aura, the three elements, the three special swords, Chrissy's look, the sword in the stone.
   Everything is drawn in code. Colours that glow are added to the picture ("lighter"), so they look like light. */
const PAL = {
  gold: { l:'#fffbe0', c:'#ffd84f', d:'#e8871a' },
  water:{ l:'#eafaff', c:'#4cc4ff', d:'#1668dc' },
  fire: { l:'#fff3b8', c:'#ff8b26', d:'#dc2510' },
  wind: { l:'#f0fff6', c:'#62f0b0', d:'#129a7c' },
  heal: { l:'#fbffe6', c:'#a8f070', d:'#3fa84e' },
  dark: { l:'#ffe2f2', c:'#d4449c', d:'#5a1a86' },
  rex:  { l:'#ffffff', c:'#7fdcff', d:'#2a6ae0' }
};
const SWORDS = {
  water:{ name:'石中劍',   el:'水', skill:'滄浪龍捲', note:'還會補一點血', line:'拔出石中劍，正式開啟勇者旅程。' },
  fire: { name:'大師之劍', el:'火', skill:'烈焰天柱', note:'魔王連續著火 3 回合', line:'拔出大師之劍，烈火與你同行。' },
  wind: { name:'王者之劍', el:'風', skill:'疾風千刃', note:'魔王停一回合', line:'拔出王者之劍，你就是真正的單字王者。' }
};
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v, lerp = (a,b,q) => a + (b-a)*q, outC = q => 1 - Math.pow(1 - clamp01(q), 3), inC = q => Math.pow(clamp01(q), 3);

/* soft light, painted once for each colour */
const glowCv = {};
function glow(g, x, y, r, col, a = 1){
  if(r <= 0 || a <= 0) return;
  let c = glowCv[col];
  if(!c){ c = glowCv[col] = document.createElement('canvas'); c.width = c.height = 96; const q = c.getContext('2d'), gr = q.createRadialGradient(48,48,0,48,48,48);
    gr.addColorStop(0, col); gr.addColorStop(.28, col + 'aa'); gr.addColorStop(.6, col + '33'); gr.addColorStop(1, col + '00'); q.fillStyle = gr; q.fillRect(0,0,96,96); }
  g.globalAlpha = Math.min(1, a); g.drawImage(c, x - r, y - r, r*2, r*2); g.globalAlpha = 1;
}
function rays(g, x, y, n, r, w, rot, col, a){ const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, col); gr.addColorStop(1, col + '00'); g.fillStyle = gr; g.globalAlpha = a; for(let i=0;i<n;i++){ const an = i/n*6.283 + rot; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(an - w)*r, y + Math.sin(an - w)*r); g.lineTo(x + Math.cos(an + w)*r, y + Math.sin(an + w)*r); g.fill(); } g.globalAlpha = 1; }
const light = (g, fn) => { g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; fn(); g.restore(); };

/* a moon of light, its back to the right (dir 1) or to the left (dir -1) */
function moon(g, x, y, r, w, rot, p, a, dir = 1){
  g.save(); g.translate(x, y); g.scale(dir, 1); g.rotate(rot);
  const shape = (R, ww, sp) => { g.beginPath(); for(let i=0;i<=22;i++){ const t = -sp + 2*sp*i/22; g.lineTo(Math.cos(t)*R, Math.sin(t)*R); }
    for(let i=22;i>=0;i--){ const q = i/22, t = -sp + 2*sp*q, rr = R - ww*Math.pow(Math.sin(Math.PI*q), .8); g.lineTo(Math.cos(t)*rr, Math.sin(t)*rr); } g.closePath(); g.fill(); };
  g.globalAlpha = a*.3; g.fillStyle = p.d; shape(r*1.13, w*1.9, 1.42);
  g.globalAlpha = a*.75; g.fillStyle = p.c; shape(r*1.03, w*1.15, 1.36);
  g.globalAlpha = a; g.fillStyle = '#ffffff'; shape(r, w*.55, 1.25);
  g.restore();
}
/* a ribbon of light along an ellipse from angle a0 to a1: thin at the tail, wide near the head */
function ribbon(g, x, y, rx, ry, a0, a1, w, p, a, tilt = 0){
  g.save(); g.translate(x, y); g.rotate(tilt);
  const n = 30, run = (k, col, al) => { g.globalAlpha = a*al; g.fillStyle = col; g.beginPath(); const inn = [];
    for(let i=0;i<=n;i++){ const q = i/n, t = lerp(a0, a1, q), ww = w*k*Math.pow(q, 1.3)*Math.min(1, (1-q)*9), c = Math.cos(t), s = Math.sin(t), ky = Math.max(.35, Math.abs(ry/rx));
      g.lineTo(c*(rx + ww*.5), s*(ry + ww*.5*ky)); inn.push([c*(rx - ww*.5), s*(ry - ww*.5*ky)]); }
    for(let i=n;i>=0;i--) g.lineTo(inn[i][0], inn[i][1]); g.closePath(); g.fill(); };
  run(2.1, p.d, .35); run(1.2, p.c, .8); run(.5, '#ffffff', 1); g.restore();
}
/* one straight cut: shoots out, then gets thin */
function cutLine(g, x, y, len, ang, w, p, q){
  if(q <= 0 || q >= 1) return;
  const L = len*outC(q*3), ww = w*(1 - inC(q)), off = len*.12*q;
  g.save(); g.translate(x, y); g.rotate(ang);
  [[2.6, p.d, .35], [1.3, p.c, .85], [.55, '#ffffff', 1]].forEach(([k, c, al]) => { g.globalAlpha = al*(1 - q*q); g.fillStyle = c; g.beginPath(); g.moveTo(-L/2 + off, 0); g.quadraticCurveTo(0, -ww*k, L/2 + off, 0); g.quadraticCurveTo(0, ww*k, -L/2 + off, 0); g.fill(); });
  g.restore();
}
function ring(g, x, y, r, w, col, a, flat = .32){ if(a <= 0 || r <= 0) return; g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.ellipse(x, y, r, r*flat, 0, 0, 6.3); g.stroke(); g.globalAlpha = 1; }
/* a pillar of light */
function pillar(g, x, w, a, p, top = -20, base = GROUND + 8){
  if(a <= 0 || w <= 0) return;
  [[2.4, p.d, .3], [1.3, p.c, .6], [.5, '#ffffff', .95]].forEach(([k, c, al]) => { const ww = w*k, gr = g.createLinearGradient(x - ww, 0, x + ww, 0);
    gr.addColorStop(0, c + '00'); gr.addColorStop(.35, c); gr.addColorStop(.65, c); gr.addColorStop(1, c + '00'); g.globalAlpha = a*al; g.fillStyle = gr; g.fillRect(x - ww, top, ww*2, base - top); });
  g.globalAlpha = 1;
}
/* one tongue of fire */
function flame(g, x, y, w, h, t, p, a){
  const s = Math.sin(t*9 + x*.3)*w*.35, s2 = Math.sin(t*13 + x)*w*.2;
  [[1, p.d, .75], [.68, p.c, .9], [.36, p.l, 1]].forEach(([k, c, al]) => { g.globalAlpha = a*al; g.fillStyle = c; g.beginPath(); g.moveTo(x - w*k, y); g.bezierCurveTo(x - w*1.1*k, y - h*.45*k, x - w*.25*k + s2, y - h*.5*k, x + s, y - h*k);
    g.bezierCurveTo(x + w*.35*k + s2, y - h*.55*k, x + w*1.15*k, y - h*.4*k, x + w*k, y); g.closePath(); g.fill(); });
  g.globalAlpha = 1;
}

/* ---------- sparks and drops ---------- */
const P = [];
const rnd = (a,b) => a + Math.random()*(b-a);
function puff(o){ if(P.length < 320) P.push(Object.assign({ vx:0, vy:0, g:0, life:.6, r:2, drag:1, kind:'dot', col:'#fff' }, o, { max:o.life || .6 })); }
function burst(x, y, n, p, v = 260, o = {}){ for(let i=0;i<n;i++){ const a = Math.random()*6.283, s = v*rnd(.25,1); puff(Object.assign({ x, y, vx:Math.cos(a)*s, vy:Math.sin(a)*s*.75 - 30, kind:'streak', r:rnd(1.2,2.8), life:rnd(.25,.6), drag:.9, col:[p.l,p.c,p.c,p.d][i%4] }, o)); } }
function dust(x, n, v = 90){ for(let i=0;i<n;i++) puff({ x:x + rnd(-14,14), y:GROUND + rnd(0,8), vx:rnd(-v,v), vy:rnd(-40,-8), kind:'dust', r:rnd(5,12), life:rnd(.4,.8), drag:.92, col:'#d9cdb4' }); }
function stepP(dt){
  for(const p of P){ p.life -= dt; const d = Math.pow(p.drag, dt*60); p.vx *= d; p.vy = p.vy*d + p.g*dt; p.x += p.vx*dt; p.y += p.vy*dt; if(p.kind === 'drop' && p.y > GROUND + 12) p.life = 0; if(p.sway) p.x += Math.sin(p.life*9 + p.r*7)*p.sway*dt; }
  for(let i=P.length-1;i>=0;i--) if(P[i].life <= 0) P.splice(i,1);
}
function drawP(g){
  for(const p of P){ const q = p.life/p.max, a = Math.min(1, q*1.8);
    if(p.kind === 'dust'){ g.globalAlpha = a*.3; g.fillStyle = p.col; circle(g, p.x, p.y, p.r*(1.9 - q)); g.fill(); }
    else if(p.kind === 'leaf'){ g.save(); g.globalAlpha = a; g.translate(p.x, p.y); g.rotate(p.life*9 + p.r); g.fillStyle = p.col; g.beginPath(); g.ellipse(0,0,p.r*1.8,p.r*.7*Math.abs(Math.cos(p.life*7)) + .3,0,0,6.3); g.fill(); g.restore(); }
    else if(p.kind === 'bit'){ g.save(); g.globalAlpha = a; g.translate(p.x, p.y); g.rotate(p.life*8 + p.r); g.fillStyle = p.col; g.fillRect(-p.r, -p.r*.6, p.r*2, p.r*1.2); g.restore(); }
  }
  light(g, () => { for(const p of P){ const q = p.life/p.max, a = Math.min(1, q*1.8);
    if(p.kind === 'streak'){ g.globalAlpha = a; g.strokeStyle = p.col; g.lineWidth = p.r*q + .4; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx*.055, p.y - p.vy*.055); g.stroke(); }
    else if(p.kind === 'dot') glow(g, p.x, p.y, p.r*3.2*(.5 + q*.5), p.col, a);
    else if(p.kind === 'ember') glow(g, p.x, p.y, p.r*3.4*q, p.col, a);
    else if(p.kind === 'drop'){ g.globalAlpha = a; g.fillStyle = p.col; circle(g, p.x, p.y, p.r); g.fill(); g.fillStyle = '#fff'; circle(g, p.x - p.r*.3, p.y - p.r*.3, p.r*.4); g.fill(); }
    else if(p.kind === 'plus'){ g.globalAlpha = a; g.fillStyle = p.col; const r = p.r*1.6; g.fillRect(p.x - r, p.y - r*.33, r*2, r*.66); g.fillRect(p.x - r*.33, p.y - r, r*.66, r*2); } } });
  g.globalAlpha = 1;
}

/* ---------- the three swords: the hand is at 0,0 and the blade points to the right ---------- */
function drawSword(g, kind, t, still){
  const ink = '#1c2428', p = PAL[kind]; g.lineJoin = 'round'; g.lineCap = 'round';
  const line = w => { g.strokeStyle = ink; g.lineWidth = w; g.stroke(); };
  if(!still) light(g, () => { glow(g, 24, 0, 22, p.c, .5 + Math.sin(t*5)*.12); glow(g, 36, 0, 10, p.l, .6); });
  // grip
  let gr = g.createLinearGradient(0,-2,0,2); gr.addColorStop(0, { water:'#3f6aa8', fire:'#8a3226', wind:'#2f7a62' }[kind]); gr.addColorStop(1, { water:'#1c2f5c', fire:'#431410', wind:'#123c30' }[kind]);
  g.fillStyle = gr; g.beginPath(); g.roundRect(-5,-1.5,11,3,1); g.fill(); line(.8);
  g.strokeStyle = '#f0cd72'; g.lineWidth = .55; for(let x=-3.5;x<5;x+=2){ g.beginPath(); g.moveTo(x,-1.4); g.lineTo(x+1,1.4); g.stroke(); }
  const gold = g.createLinearGradient(0,-8,0,8); gold.addColorStop(0,'#fff0b4'); gold.addColorStop(.45,'#e6b143'); gold.addColorStop(1,'#96601a');
  g.fillStyle = gold; circle(g,-6.4,0,2); g.fill(); line(.8); g.fillStyle = p.c; circle(g,-6.4,0,.9); g.fill();
  // blade
  const bl = g.createLinearGradient(0,-3.6,0,3.6);
  const path = { water(){ g.moveTo(8,-3.1); g.lineTo(33,-2.5); g.lineTo(39.5,0); g.lineTo(33,2.5); g.lineTo(8,3.1); },
    fire(){ g.moveTo(8,-3.4); g.bezierCurveTo(13,-5,16,-1.9,21,-3.5); g.bezierCurveTo(26,-4.8,29,-1.8,33,-2.9); g.quadraticCurveTo(37,-3,41,0); g.quadraticCurveTo(37,3,33,2.1); g.bezierCurveTo(29,4.8,26,1.8,21,3.3); g.bezierCurveTo(16,5,13,1.9,8,3.4); },
    wind(){ g.moveTo(8,-2.2); g.quadraticCurveTo(24,-4.8,42,-2.4); g.quadraticCurveTo(34,1.8,24,2.2); g.lineTo(8,2.5); } }[kind];
  if(kind === 'water'){ bl.addColorStop(0,'#ffffff'); bl.addColorStop(.48,'#bcd6e8'); bl.addColorStop(.52,'#7d9dbb'); bl.addColorStop(1,'#dcebf5'); }
  else if(kind === 'fire'){ bl.addColorStop(0,'#fff0c0'); bl.addColorStop(.3,'#ffa63c'); bl.addColorStop(.55,'#c43a1a'); bl.addColorStop(1,'#ffc766'); }
  else { bl.addColorStop(0,'#ffffff'); bl.addColorStop(.5,'#b9eed6'); bl.addColorStop(1,'#5cc39c'); }
  g.beginPath(); path(); g.closePath(); g.fillStyle = bl; g.fill(); line(1);
  g.save(); g.beginPath(); path(); g.clip();
  if(kind === 'water'){ g.strokeStyle = '#2f86cf'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(9,0); g.lineTo(30,0); g.stroke(); g.strokeStyle = '#d8f6ff'; g.lineWidth = .45; g.beginPath(); for(let x=10;x<30;x+=.8) g.lineTo(x, Math.sin(x*1.5)*.55); g.stroke(); }
  if(kind === 'fire'){ g.strokeStyle = '#fff2b0'; g.lineWidth = .8; g.beginPath(); g.moveTo(9,0); g.bezierCurveTo(16,-1.6,24,1.6,36,0); g.stroke(); }
  if(kind === 'wind'){ g.strokeStyle = '#1f9a74'; g.lineWidth = .6; [0,7,14].forEach(d => { g.beginPath(); g.moveTo(10+d,1); g.quadraticCurveTo(14+d,-2.4,18+d,-.8); g.stroke(); }); }
  g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(9, kind === 'fire' ? -2.6 : -2.1, 22, .6); g.restore();
  // guard
  g.fillStyle = gold; g.beginPath();
  if(kind === 'water'){ g.moveTo(5.4,-1.6); g.quadraticCurveTo(5,-6,8.6,-8.6); g.quadraticCurveTo(11.2,-8.8,10.6,-6.6); g.quadraticCurveTo(8.6,-5.6,9.2,-1.8); g.lineTo(9.2,1.8); g.quadraticCurveTo(8.6,5.6,10.6,6.6); g.quadraticCurveTo(11.2,8.8,8.6,8.6); g.quadraticCurveTo(5,6,5.4,1.6); }
  if(kind === 'fire'){ g.moveTo(5,-1.8); g.quadraticCurveTo(3.4,-6,7.4,-9.4); g.quadraticCurveTo(7.4,-7,9.6,-6.4); g.quadraticCurveTo(12.4,-6.6,13,-8); g.quadraticCurveTo(13.4,-3.4,9.6,-2); g.lineTo(9.6,2); g.quadraticCurveTo(13.4,3.4,13,8); g.quadraticCurveTo(12.4,6.6,9.6,6.4); g.quadraticCurveTo(7.4,7,7.4,9.4); g.quadraticCurveTo(3.4,6,5,1.8); }
  if(kind === 'wind'){ g.moveTo(5.4,-1.6); g.lineTo(2.2,-8.6); g.lineTo(6.2,-6.2); g.lineTo(6.4,-9.8); g.lineTo(9.4,-5.4); g.lineTo(9.4,1.8); g.lineTo(8.4,7.6); g.lineTo(5.4,4.4); }
  g.closePath(); g.fill(); line(.9);
  g.fillStyle = p.d; circle(g,7.3,0,1.7); g.fill(); line(.6); g.fillStyle = '#fff'; circle(g,6.8,-.5,.55); g.fill();
}

/* ---------- Chrissy, king of the words: the same skeleton as the GEPT king, with colours and hair of their own ---------- */
function chrissyLook(g, t, part){
  const sw = Math.sin(t*2.6)*1.2, hg = g.createLinearGradient(-6,-16,12,14); hg.addColorStop(0, RX.hair1); hg.addColorStop(.5, RX.hair); hg.addColorStop(1, RX.hair2);
  g.fillStyle = hg; g.strokeStyle = RX.ink;
  if(part === 0){ g.lineWidth = 1.4; g.beginPath(); g.moveTo(-8,-9); g.bezierCurveTo(-6,-16.5,8,-17,12,-8); g.bezierCurveTo(15,-2,12,4,16 + sw*.6,9); g.quadraticCurveTo(18 + sw,12.5,15.4 + sw,15.6);
    g.quadraticCurveTo(13.4,13.6,12.4,15); g.quadraticCurveTo(12 + sw*.6,18,8.6 + sw*.6,19); g.quadraticCurveTo(8,15.6,5.6,15.6); g.quadraticCurveTo(3.4,15,2.6,10); g.lineTo(1,-2); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = RX.hair2; g.lineWidth = .9; [[5,-11,9,4,11.5 + sw*.5,13],[1,-10,5,4,7.6 + sw*.4,14.5]].forEach(a => { g.beginPath(); g.moveTo(a[0],a[1]); g.quadraticCurveTo(a[2],a[3],a[4],a[5]); g.stroke(); }); return; }
  g.lineWidth = 1.3; g.beginPath(); g.moveTo(5.6,-9); g.bezierCurveTo(4,-16,-8,-16.6,-10.6,-8.4); g.quadraticCurveTo(-12.4,-4.4,-11.6,-1.4); g.quadraticCurveTo(-9.6,-5.4,-4.6,-6.8); g.quadraticCurveTo(-1,-7.6,.6,-9.4); g.quadraticCurveTo(1.4,-3,4.4,1.4); g.quadraticCurveTo(3.4,7,5.4,11.4 + sw*.3); g.quadraticCurveTo(9,6,8.2,-1); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,214,170,.55)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-7,-11.4); g.quadraticCurveTo(-2,-15,3.6,-12.4); g.stroke();
  // a small gold crown
  const au = g.createLinearGradient(0,-22,0,-13); au.addColorStop(0,'#fff0b0'); au.addColorStop(1,'#d99a2b'); g.fillStyle = au; g.strokeStyle = RX.ink; g.lineWidth = 1.2;
  g.save(); g.translate(.5,-13.4); g.rotate(-.08); g.beginPath(); g.moveTo(-7,1); g.lineTo(-8,-5); g.lineTo(-4,-2.4); g.lineTo(-.4,-8); g.lineTo(3.4,-2.6); g.lineTo(7.4,-5.4); g.lineTo(6.6,1); g.quadraticCurveTo(0,-1,-7,1); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e0559c'; circle(g,-.3,-2.6,1.3); g.fill(); g.restore();
}
const CHRISSY = { look:chrissyLook, hair:'#5a3522', hair1:'#9a6238', hair2:'#2f1a12', nv:'#3a2a62', nv2:'#211640', th:'#54407e', thd:'#3a2a5c', th2:'#1a1030',
  red:'#1f9d98', red2:'#0e5558', sc0:'#48c9bf', sc1:'#1a8480', cape:'#7b2f8e', cape2:'#3a1250', gem:'#ff7ac0',
  blade:['#fff0fa','#f0b4dc','#7a4a96','#c49ad8','#ffe6f6'], glow:'#ff7ac8', rune:'255,170,225', beam:'#ff9ad4', wave:'#ff9ad4', spark:'#ffb4e0', aura:'rgba(255,190,120,.34)', auraC:'255,150,215', mote:['#fff1b8','#ffc4ea'] };

/* ---------- the sword in the stone: q.t time since the start, q.pull 0 to 1 (drawn up), q.walk 0 to 1 ---------- */
let gladeCv = {};
function glade(w, h, kind){
  const key = kind + w; if(gladeCv[key]) return gladeCv[key];
  const c = document.createElement('canvas'); c.width = w*DPR; c.height = h*DPR; const g = c.getContext('2d'); g.scale(DPR, DPR);
  const r = rngFrom('glade' + kind), C = { water:['#0f2f3a','#2f6f6a','#bfe3b0','#1a3a34','#2c5a44'], fire:['#33161c','#8a3f2a','#ffcf8a','#3a1e1c','#5a3626'], wind:['#16304a','#3f7f92','#e4f4c8','#1c3a3c','#3a6a52'] }[kind];
  let s = g.createLinearGradient(0,0,0,h*.75); s.addColorStop(0,C[0]); s.addColorStop(.6,C[1]); s.addColorStop(1,C[2]); g.fillStyle = s; g.fillRect(0,0,w,h);
  const base = h*.72;
  // trees: far ones pale, near ones dark
  for(let l=0;l<3;l++){ const n = [13,8,2][l], col = [C[1],C[3],'#0d1a1a'][l]; g.globalAlpha = [.55,.85,1][l];
    for(let i=0;i<n;i++){ const x = l === 2 ? (i ? w*.985 : w*.015) : (i + .2 + r()*.6)/n*w; if(l === 1 && Math.abs(x - w*.56) < w*.15) continue; const tw = [7,13,40][l]*(.7 + r()*.6), b = base + [0,8,h*.3][l], top = -10;
      g.fillStyle = col; g.beginPath(); g.moveTo(x - tw*.5, top); g.quadraticCurveTo(x - tw*.35, b*.6, x - tw*.95, b); g.lineTo(x + tw*.95, b); g.quadraticCurveTo(x + tw*.35, b*.6, x + tw*.5, top); g.fill();
      g.strokeStyle = col; g.lineCap = 'round'; for(let k=0;k<3;k++){ const y = h*(.08 + r()*.3), d = r() < .5 ? -1 : 1, L = tw*(2 + r()*2.5); g.lineWidth = tw*.28; g.beginPath(); g.moveTo(x, y + 14); g.quadraticCurveTo(x + d*L*.5, y + 6, x + d*L, y - 12); g.stroke(); } } }
  g.globalAlpha = 1;
  // leaves hang in from above
  for(let l=0;l<2;l++) for(let i=0;i<150;i++){ const x = r()*w, e = Math.abs(x/w - .56)*2, y = r()*r()*h*(.1 + .34*e); g.fillStyle = l ? '#10211f' : C[3]; g.globalAlpha = l ? .9 : .75; ell(g, x, y - 6, 9 + r()*13, 5 + r()*7); g.fill(); }
  g.globalAlpha = 1;
  // broken arch of an old castle
  const ax = w*.86, ay = base - h*.03; g.fillStyle = C[3]; g.globalAlpha = .9; g.beginPath(); g.moveTo(ax - 42, ay); g.lineTo(ax - 42, ay - 70); g.arc(ax, ay - 70, 42, Math.PI, Math.PI*1.82); g.lineTo(ax + 20, ay - 84); g.arc(ax, ay - 70, 24, Math.PI*1.78, Math.PI, true); g.lineTo(ax - 24, ay); g.fill(); g.globalAlpha = 1;
  // ground
  s = g.createLinearGradient(0,base - 10,0,h); s.addColorStop(0,C[4]); s.addColorStop(1,'#0f1f1b'); g.fillStyle = s; g.beginPath(); g.moveTo(0,base); for(let x=0;x<=w;x+=14) g.lineTo(x, base + Math.sin(x*.05)*3 - 6*Math.exp(-Math.pow((x - w*.56)/120,2))); g.lineTo(w,h); g.lineTo(0,h); g.fill();
  for(let i=0;i<230;i++){ const x = r()*w, y = base + 6 + r()*(h - base), L = 4 + r()*7; g.strokeStyle = r() < .4 ? 'rgba(210,235,150,.28)' : 'rgba(5,18,14,.45)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x + 1, y - L*.6, x + (r()-.5)*7, y - L); g.stroke(); }
  // stone steps and the rock
  const cx = w*.56, by = base + 26;
  [[106,12,20],[84,10,9],[62,10,-1]].forEach(([rx, ry, y], i) => { const col = ['#59665f','#6c7a70','#808e80'][i]; g.fillStyle = '#26302d'; ell(g, cx, by + y + 7, rx, ry); g.fill(); g.fillStyle = col; ell(g, cx, by + y, rx, ry); g.fill(); g.strokeStyle = '#1a2422'; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, by + y - 1, rx - 3, ry - 2, 0, Math.PI*1.1, Math.PI*1.9); g.stroke(); });
  const rock = () => { g.beginPath(); g.moveTo(cx - 52, by); g.lineTo(cx - 45, by - 24); g.lineTo(cx - 27, by - 43); g.lineTo(cx - 6, by - 50); g.lineTo(cx + 20, by - 47); g.lineTo(cx + 39, by - 29); g.lineTo(cx + 51, by - 2); g.quadraticCurveTo(cx, by + 9, cx - 52, by); g.closePath(); };
  rock(); s = g.createLinearGradient(cx - 40, by - 50, cx + 40, by); s.addColorStop(0,'#a4afa2'); s.addColorStop(.5,'#717e76'); s.addColorStop(1,'#3a4643'); g.fillStyle = s; g.fill(); g.strokeStyle = '#1a2422'; g.lineWidth = 2; g.stroke();
  g.save(); rock(); g.clip(); g.fillStyle = 'rgba(255,255,255,.16)'; g.beginPath(); g.moveTo(cx-45,by-24); g.lineTo(cx-27,by-43); g.lineTo(cx-6,by-50); g.lineTo(cx-12,by-28); g.lineTo(cx-32,by-12); g.fill(); g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.moveTo(cx+20,by-47); g.lineTo(cx+39,by-29); g.lineTo(cx+52,by+4); g.lineTo(cx+18,by+6); g.lineTo(cx+10,by-24); g.fill();
  for(let i=0;i<60;i++){ const a = r(), x = cx - 50 + a*98, y = by - 42*Math.sin(a*Math.PI) + r()*r()*26 - 2; g.fillStyle = ['#5f8f4a','#79a850','#4a7340'][i%3]; ell(g, x, y, 3 + r()*4, 2 + r()*2); g.fill(); } g.restore();
  // flowers
  const fc = { water:'#7fb4ff', fire:'#ff9a5a', wind:'#eafff0' }[kind];
  for(let i=0;i<34;i++){ const left = r() < .5, x = left ? r()*w*.3 : w*(.76 + r()*.24), y = h*(.86 + r()*.13); g.fillStyle = '#1d3a2a'; ell(g, x, y + 3, 7, 4); g.fill(); g.fillStyle = fc; for(let k=0;k<5;k++){ const a = k*1.257 + i; circle(g, x + Math.cos(a)*2.6, y + Math.sin(a)*2.2, 1.9); g.fill(); } g.fillStyle = '#ffeaa0'; circle(g, x, y, 1.2); g.fill(); }
  return gladeCv[key] = c;
}
function drawStone(g, w, h, kind, q){
  const p = PAL[kind], cx = w*.56, by = h*.72 + 26, t = q.t, up = q.pull;
  g.drawImage(glade(w, h, kind), 0, 0, w, h);
  light(g, () => { // beams of sun
    for(let i=0;i<6;i++){ const x = cx - 60 + i*24 + Math.sin(t*.4 + i)*8, a = (.1 + .05*Math.sin(t*.8 + i*1.7))*(1 + up*.9); const gr = g.createLinearGradient(0,0,0,by); gr.addColorStop(0,'rgba(255,244,190,1)'); gr.addColorStop(1,'rgba(255,230,150,0)'); g.globalAlpha = a; g.fillStyle = gr; g.beginPath(); g.moveTo(x + 30,-10); g.lineTo(x + 46,-10); g.lineTo(x + 14 + (i-3)*13, by); g.lineTo(x - 18 + (i-3)*13, by); g.fill(); }
    glow(g, cx, by - 66, 95, '#ffe9a0', .45 + .1*Math.sin(t*2));
    for(let i=0;i<2;i++) ring(g, cx, by + 9 + i*11, 86 + i*22, 1.6, p.c, .45 + .3*Math.sin(t*2 - i*1.4), .12);
  });
  // the sword, point down in the rock
  const lift = outC(up)*56, k = 2.35;
  if(up < .86){ g.save(); g.beginPath(); g.rect(0,0,w, up < .98 ? by - 41 : h); g.clip(); g.translate(cx, by - 41 - 27*k - lift); g.rotate(Math.PI/2 + Math.sin(t*40)*.012*(up > 0 && up < .6 ? 1 : 0)); g.scale(k, k);
  light(g, () => glow(g, 16, 0, 30, p.c, .35 + up*.5)); drawSword(g, kind, t); g.restore(); }
  g.fillStyle = '#5f8f4a'; if(up < .98) for(let i=-3;i<4;i++){ ell(g, cx + i*4, by - 41 + Math.abs(i)*.8, 3.4, 2.4); g.fill(); }
  // the knight walks up from the left
  const hx = lerp(-30, cx - 104, outC(q.walk)); g.save(); g.translate(0, by + 12 - GROUND - 6);
  drawHero(g, THEMES.forest, { x:hx, s:1.9, slash:-1, charge:up > .86, sword:up > .86 ? kind : null, walking:q.walk < .9 && q.walk > 0, tunic:'#2f4f8a', cape:'#1f3566', helm:'#d3dade', band:'#c9932e', plume:'#eef1f3', blade:'#f4f8fa' }, t); g.restore();
  light(g, () => { for(let i=0;i<26;i++){ const s = (t*.07*(1 + i%3) + i*.137) % 1, x = (i*.3819 % 1)*w + Math.sin(t + i)*9; glow(g, x, h*(.98 - s*.95), 3 + i%3*1.6, i%2 ? '#fff0b0' : p.c, Math.sin(s*Math.PI)*.85); }
    if(up > .86){ const x = hx + 32, y = by - 78, k = clamp01((up - .86)*8); glow(g, x, y, 110, p.c, .75*k); glow(g, x, y, 40, '#ffffff', .5*k); rays(g, x, y, 12, 230, .08, t*.35, p.l, .5*k); }
    if(up > 0 && up < 1){ const a = Math.sin(Math.min(1, up)*Math.PI), y = by - 60 - lift; pillar(g, cx, 26*a, a*.85, p, -10, by - 36);
      for(let i=0;i<4;i++) ribbon(g, cx, y + 42 - i*26, 46 + i*10, 13, t*5 + i*1.5, t*5 + i*1.5 + 3.4, 9, p, clamp01(up*2)*clamp01((1-up)*7)*.85);
      rays(g, cx, y, 14, 270, .07, t*.25, p.l, .55*clamp01(up*1.5)*clamp01((1-up)*7)); } });
}

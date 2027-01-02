/* Chrissy, king of the words in Flyers and KET: a mage with long hair, a pointed hat, a staff and a floating word book.
   Faces left, feet at y = 0, about 100 units high. drawEnemy() in art.js calls drawRex(); a boss with the CHRISSY palette comes here instead. */
const CHRISSY = { mage:true, ink:'#1c1426', hair:'#5a3320', hair1:'#a0653a', hair2:'#2c170f', skin:'#fbdcc2', skin2:'#e5ab90',
  r0:'#7a55b8', r1:'#4b2f86', r2:'#241348', p0:'#f6efff', p1:'#c9b4e6', au:'#f4cc66', au2:'#b0742a', lin:'#c0408f', lin2:'#6a1a5c', gem:'#ff8ad0' };
const M_IDLE = { lean:0, gx:-23, gy:-33, sa:-1.62, bx:10, by:-27, lift:0 }, M_KEYS = [ [0, M_IDLE], [.34, { lean:-.1, gx:-27, gy:-47, sa:-1.72, bx:15, by:-40, lift:6 }], [.48, { lean:.16, gx:-29, gy:-38, sa:-2.3, bx:16, by:-36, lift:3 }], [.72, { lean:.13, gx:-28, gy:-37, sa:-2.22, bx:15, by:-35, lift:2 }], [1, M_IDLE] ];
function magePose(t, sw, hurt){
  let P = Object.assign({}, M_IDLE);
  if(sw >= 0){ let i = 0; while(i < M_KEYS.length - 2 && sw > M_KEYS[i+1][0]) i++; const [a, A] = M_KEYS[i], [b, B] = M_KEYS[i+1], q = rxEase(clamp01((sw - a)/(b - a))); for(const k in P) P[k] = lerp(A[k], B[k], q); }
  P.lift += Math.sin(t*2)*1; P.gy += Math.sin(t*2 + .5)*.8; P.by += Math.sin(t*2 + 1)*.8; if(hurt > 0) P.lean -= hurt*1.4; return P;
}
/* a lock of hair: a tapered ribbon through points that swing more the further down they are */
function lock(g, pts, w0, w1, t, amp, c0, c1, ink){
  const q = pts.map(([x, y], i) => [x + Math.sin(t*2.2 - i*.8)*amp*i/(pts.length-1), y]), n = q.length, L = [], R = [];
  q.forEach((p, i) => { const a = q[Math.max(0,i-1)], b = q[Math.min(n-1,i+1)], d = Math.hypot(b[0]-a[0], b[1]-a[1]) || 1, f = i/(n-1), w = lerp(w0, w1, f)*(i === n-1 ? .12 : 1)/2; L.push([p[0] - (b[1]-a[1])/d*w, p[1] + (b[0]-a[0])/d*w]); R.unshift([p[0] + (b[1]-a[1])/d*w, p[1] - (b[0]-a[0])/d*w]); });
  const run = A => { for(let i=1;i<A.length-1;i++) g.quadraticCurveTo(A[i][0], A[i][1], (A[i][0]+A[i+1][0])/2, (A[i][1]+A[i+1][1])/2); g.lineTo(...A[A.length-1]); };
  const gr = g.createLinearGradient(q[0][0], q[0][1], q[n-1][0], q[n-1][1]); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  g.beginPath(); g.moveTo(...L[0]); run(L); g.lineTo(...R[0]); run(R); g.closePath(); g.fillStyle = gr; g.fill(); if(ink){ g.strokeStyle = ink; g.stroke(); }
}
function star5(g, x, y, r, rot, k = .45){ g.beginPath(); for(let i=0;i<10;i++){ const a = rot - 1.571 + i*.6283, q = i % 2 ? r*k : r; g.lineTo(x + Math.cos(a)*q, y + Math.sin(a)*q); } g.closePath(); }
/* a magic circle with letters; ky flattens it (1 = seen from the front) */
function magicCircle(g, x, y, r, ky, t, p, a){
  if(r <= 1 || a <= 0) return; g.save(); g.translate(x, y); g.scale(1, ky); g.globalAlpha = Math.min(1, a); g.strokeStyle = p.c; g.lineWidth = 2.4; circle(g,0,0,r); g.stroke(); g.strokeStyle = p.l; g.lineWidth = 1.1; circle(g,0,0,r*.93); g.stroke(); circle(g,0,0,r*.68); g.stroke();
  g.strokeStyle = p.c; g.lineWidth = 1.5; for(let k=0;k<2;k++){ g.beginPath(); for(let i=0;i<3;i++){ const an = t*.8 + k*1.047 + i*2.094; g.lineTo(Math.cos(an)*r*.68, Math.sin(an)*r*.68); } g.closePath(); g.stroke(); }
  g.fillStyle = p.l; g.font = `800 ${r*.23}px Alegreya,Georgia,serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
  for(let i=0;i<12;i++){ g.save(); g.rotate(-t*.6 + i*.5236); g.fillText('CAMBRIDGEABC'[i], 0, -r*.8); g.restore(); } g.restore(); g.globalAlpha = 1;
}
function mageStaff(g, x, y, a, glowK, t){
  const C = CHRISSY; g.save(); g.translate(x, y); g.rotate(a); g.strokeStyle = C.ink; g.lineWidth = 1.3;
  const wd = g.createLinearGradient(0,-2,0,2); wd.addColorStop(0,'#a87445'); wd.addColorStop(1,'#4d2c18'); g.fillStyle = wd; g.beginPath(); g.roundRect(-31,-1.8,68,3.6,1.8); g.fill(); g.stroke();
  const au = g.createLinearGradient(36,-9,48,9); au.addColorStop(0,'#fff0b4'); au.addColorStop(.5,C.au); au.addColorStop(1,C.au2); g.fillStyle = au;
  [[-32,4],[30,5]].forEach(([q, w]) => { g.beginPath(); g.roundRect(q,-2.7,w,5.4,1.4); g.fill(); g.stroke(); });
  // a gold crescent holds the star stone
  g.beginPath(); g.moveTo(35,0); g.bezierCurveTo(35,-13,49,-15,57,-8); g.bezierCurveTo(48,-10,41,-7,41,0); g.bezierCurveTo(41,7,48,10,57,8); g.bezierCurveTo(49,15,35,13,35,0); g.closePath(); g.fill(); g.stroke();
  light(g, () => { glow(g, 50, 0, 17 + 13*glowK + Math.sin(t*4), '#ff7ac8', .6 + .4*glowK); });
  const gm = g.createRadialGradient(48.5,-2,.5,50,0,7); gm.addColorStop(0,'#ffffff'); gm.addColorStop(.4,'#ffc0e8'); gm.addColorStop(1,'#d8439e'); g.fillStyle = gm; g.lineWidth = 1.1; star5(g, 50, 0, 6.6, 1.571 - .2 + Math.sin(t)*.15, .55); g.fill(); g.stroke();
  g.restore();
}
function mageBook(g, x, y, t, k){
  const C = CHRISSY; g.save(); g.translate(x, y); g.rotate(.12 + Math.sin(t*1.6)*.06); g.lineWidth = 1.2; g.strokeStyle = C.ink; light(g, () => glow(g, 0, -3, 24, '#ffd27a', .4 + .4*k));
  g.fillStyle = C.lin; g.beginPath(); g.moveTo(0,4.4); g.lineTo(-12.4,1); g.lineTo(-12.4,-8); g.lineTo(0,-4.6); g.lineTo(12.4,-8); g.lineTo(12.4,1); g.closePath(); g.fill(); g.stroke();
  for(const s of [-1,1]){ g.fillStyle = s < 0 ? '#fff8e6' : '#f1e3c4'; g.beginPath(); g.moveTo(0,2.6); g.quadraticCurveTo(s*5,-2.4,s*11,-.6); g.lineTo(s*11,-9.4); g.quadraticCurveTo(s*5,-11.4,0,-6.2); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = '#b89b6c'; g.lineWidth = .7; for(let i=0;i<3;i++){ g.beginPath(); g.moveTo(s*2.2,-3.8 + i*2); g.quadraticCurveTo(s*5.4,-7.4 + i*2.2,s*9.3,-6.8 + i*2.2); g.stroke(); } g.strokeStyle = C.ink; g.lineWidth = 1.2; }
  g.font = '800 7px Alegreya,Georgia,serif'; g.textAlign = 'center'; g.fillStyle = '#ffe9a8'; for(let i=0;i<3;i++){ const q = (t*.4 + i/3) % 1; g.globalAlpha = Math.sin(q*3.14); g.fillText('ABC'[i], (i-1)*7 + Math.sin(t*2 + i)*2, -11 - q*17); } g.globalAlpha = 1;
  g.restore();
}
function mageHat(g, t){
  const C = CHRISSY, s = Math.sin(t*2)*.9; g.save(); g.translate(1,-10.4); g.rotate(.1); g.strokeStyle = C.ink; g.lineWidth = 1.3;
  const c = g.createLinearGradient(-9,-10,11,-8); c.addColorStop(0,C.r0); c.addColorStop(.5,C.r1); c.addColorStop(1,C.r2);
  // the cone, bent backwards, with two folds
  g.fillStyle = c; g.beginPath(); g.moveTo(-10,0); g.bezierCurveTo(-8,-9,-5.6,-16,-1,-21); g.bezierCurveTo(3,-25.6,10,-27,17 + s,-22 + s); g.quadraticCurveTo(12,-21.6,9.4,-18.6); g.bezierCurveTo(9.6,-12,10.6,-6,11.4,0); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(20,8,44,.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(9.4,-18.6); g.quadraticCurveTo(4.6,-17.4,2,-19.6); g.moveTo(9.9,-13); g.quadraticCurveTo(6,-11.4,3.6,-13); g.stroke();
  g.strokeStyle = 'rgba(226,204,255,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-7,-5.6); g.quadraticCurveTo(-4.6,-13.6,.6,-19.4); g.stroke();
  g.fillStyle = C.au; g.strokeStyle = C.ink; g.lineWidth = .9; star5(g, 17.6 + s,-20 + s, 3.1, .3 + s*.1); g.fill(); g.stroke();
  // the brim
  g.lineWidth = 1.3; const b = g.createLinearGradient(0,-4,0,5); b.addColorStop(0,C.r0); b.addColorStop(1,C.r2); g.fillStyle = b; g.beginPath(); g.moveTo(-21,3); g.bezierCurveTo(-15,-3.6,-8,-4.4,1,-4.2); g.bezierCurveTo(10,-4.4,17,-4,22.6,-.6); g.bezierCurveTo(17,3.8,8,3.2,0,3.4); g.bezierCurveTo(-8,3.4,-15,5.6,-21,3); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = C.au; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-19,3); g.bezierCurveTo(-13,4.2,-8,2,0,2); g.bezierCurveTo(8,2,15,2.4,20.6,-.4); g.stroke();
  // a crown sits around the hat: the king of the words
  const au = g.createLinearGradient(0,-10,0,-1); au.addColorStop(0,'#fff2ba'); au.addColorStop(1,'#d9982c'); g.fillStyle = au; g.strokeStyle = C.ink; g.lineWidth = 1.1;
  g.beginPath(); g.moveTo(-10.4,-1.4); g.lineTo(-11.4,-7.4); g.lineTo(-7,-5.4); g.lineTo(-4,-10.6); g.lineTo(-.6,-5.6); g.lineTo(3.4,-10.2); g.lineTo(6.6,-5.4); g.lineTo(11.6,-7.4); g.lineTo(11.6,-1.6); g.quadraticCurveTo(0,1.2,-10.4,-1.4); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = C.gem; circle(g,-4,-3.6,1.5); g.fill(); g.lineWidth = .7; g.stroke(); g.fillStyle = '#7fe0ff'; circle(g,3.3,-3.5,1.1); g.fill(); g.stroke();
  g.restore();
}
function mageHead(g, t, cast){
  const C = CHRISSY, blink = (t % 3.7) > 3.58 && !cast; g.strokeStyle = C.ink; g.lineWidth = 1.2;
  // face
  const f = g.createLinearGradient(-10,0,7,0); f.addColorStop(0,C.skin); f.addColorStop(.6,C.skin); f.addColorStop(1,C.skin2); g.fillStyle = f;
  g.beginPath(); g.moveTo(-9.4,-10); g.quadraticCurveTo(-11.4,-3,-10.6,1.6); g.quadraticCurveTo(-10.2,6.4,-5.6,9.4); g.quadraticCurveTo(-3.6,10.4,-1.6,9.2); g.quadraticCurveTo(4.4,6.4,6,0); g.lineTo(6,-10); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(190,110,110,.2)'; g.beginPath(); g.moveTo(-10.6,-5); g.quadraticCurveTo(-3,-2.4,6,-4.6); g.lineTo(6,-9); g.lineTo(-10,-9); g.closePath(); g.fill();   // shade of the hat
  g.fillStyle = 'rgba(255,110,130,.34)'; ell(g,-8.2,4.6,1.9,1.1); g.fill(); ell(g,1,4.6,2.4,1.2); g.fill();
  // eyes: big, violet, with lashes
  for(const [x, w, s] of [[-7.5,1.75,-1],[-.3,2.3,1]]){
    if(blink){ g.strokeStyle = C.ink; g.lineWidth = 1.3; g.beginPath(); g.moveTo(x - w,1.4); g.quadraticCurveTo(x,2.8,x + w,1.3); g.stroke(); continue; }
    g.fillStyle = '#fff'; ell(g, x, .9, w, 3.1); g.fill(); const ir = g.createLinearGradient(0,-2,0,4); ir.addColorStop(0,'#3a1c5c'); ir.addColorStop(1,cast ? '#ff8ad8' : '#a86be0'); g.fillStyle = ir; ell(g, x - .25, 1.05, w*.8, 2.7); g.fill(); g.fillStyle = '#1a0c2a'; ell(g, x - .3, 1, w*.36, 1.3); g.fill();
    g.fillStyle = '#fff'; circle(g, x - .7, -.3, .78); g.fill(); circle(g, x + .5, 2.3, .42); g.fill();
    g.strokeStyle = C.ink; g.lineWidth = 1.15; g.beginPath(); g.moveTo(x - s*(w + .1),-.5); g.quadraticCurveTo(x - s*.1,-3.3,x + s*(w + .2),-.2); g.lineTo(x + s*(w + 1.1),-.6); g.stroke(); }
  g.strokeStyle = C.skin2; g.lineWidth = .9; g.beginPath(); g.moveTo(-5.2,3.4); g.lineTo(-5.6,4.2); g.stroke();
  g.strokeStyle = '#8c2f45'; g.lineWidth = 1.1; g.beginPath(); if(cast){ g.moveTo(-6.6,6); g.quadraticCurveTo(-4.6,6.6,-2.4,5.8); g.quadraticCurveTo(-4,9,-6.6,6); g.fillStyle = '#b8405a'; g.fill(); } else { g.moveTo(-6.6,6.1); g.quadraticCurveTo(-4.4,7.9,-2,5.9); } g.stroke();
  // fringe, parted, and the long lock in front of the ear
  const hg = g.createLinearGradient(-10,-10,8,2); hg.addColorStop(0,C.hair1); hg.addColorStop(1,C.hair); g.fillStyle = hg; g.strokeStyle = C.ink; g.lineWidth = 1.1;
  g.beginPath(); g.moveTo(-10.4,-11); g.quadraticCurveTo(-13,-4,-11.6,2.4); g.quadraticCurveTo(-11,-1.6,-9,-3.6); g.quadraticCurveTo(-6.4,-3.4,-5.4,-6.4); g.quadraticCurveTo(-4.4,-3,-1.6,-2.9); g.quadraticCurveTo(-1.8,-4,-1.2,-5); g.quadraticCurveTo(.8,-2.6,3.4,-2.4); g.quadraticCurveTo(4.8,-.6,5,2.4); g.lineTo(9,0); g.lineTo(8,-11); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = 'rgba(255,222,180,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-9.6,-6.4); g.quadraticCurveTo(-8.2,-6,-6.8,-7); g.moveTo(-3.6,-6.4); g.quadraticCurveTo(1,-4.8,6,-5); g.stroke();
}
function drawMage(g, e){
  const C = CHRISSY, t = e.t, S = .66*e.scale/2.2, sw = e.atkAnim > 0 ? Math.min(1, (.6 - e.atkAnim)/.6) : e.cast ? .3 : -1, hurt = Math.max(0, e.flash || 0), P = magePose(t, sw, hurt), cast = sw >= 0 ? (sw < .34 ? sw/.34 : sw < .6 ? 1 : (1 - sw)/.4) : 0, wind = .8 + cast*2.2;
  e.tip = [e.x + S*(P.gx + Math.cos(P.sa)*50), GROUND + 7 + S*(P.gy - P.lift + Math.sin(P.sa)*50)];
  g.save(); g.translate(e.x, GROUND + 7); g.scale(S, S); g.lineJoin = 'round'; g.lineCap = 'round';
  g.fillStyle = 'rgba(0,0,0,.3)'; ell(g, 2, 0, 23 - P.lift*.5, 4); g.fill();
  light(g, () => { glow(g, 2, -46, 60, '#a860e8', .3 + cast*.3); magicCircle(g, 2, 0, 34, .22, t, PAL.dark, .28 + cast*.72);
    for(let i=0;i<8;i++){ const q = (t*.45 + i/8) % 1; glow(g, 2 + Math.sin(i*2.3 + t*1.2)*30, -4 - q*92, 3.4, i % 2 ? '#ffd88a' : '#ff9ad8', Math.sin(q*3.14)*.9); } });
  g.translate(0, -P.lift); if(hurt > 0) g.filter = `brightness(${1 + hurt*8})`;
  const ink = C.ink, lx = P.lean*-46, hx = -1 + lx, hy = -60;   // the head moves with the lean
  // long hair behind the body, down to the knees
  g.lineWidth = 1.3; [[[8,-64],[18,-52],[20,-38],[24,-25],[31,-15]],[[5,-64],[14,-50],[14,-34],[17,-20],[22,-9]],[[1,-64],[8,-48],[7,-32],[10,-18],[12,-8]]].forEach((a, i) => lock(g, a.map(([x, y], j) => [x + lx*(1 - j*.2), y]), 14, 9, t + i*.5, 1.6*wind, i ? C.hair : C.hair2, C.hair2, ink));
  g.strokeStyle = 'rgba(190,128,80,.5)'; g.lineWidth = 1; [[13,16,17],[9,9,12]].forEach(([a, b, c], i) => { g.beginPath(); g.moveTo(a + lx*.8,-54); g.bezierCurveTo(b + 3,-42,b,-30,c + Math.sin(t*2.2 - 2 + i*.5)*wind*.8 + 2,-18); g.stroke(); });
  mageBook(g, 31 + Math.sin(t*1.3)*1.5, -52 + Math.sin(t*1.9)*2.5, t, cast);
  // back arm with its sleeve, the hand open towards the book
  const sleeve = (sx, sy, x, y, w, dark) => { const a = Math.atan2(y - sy, x - sx), nx = -Math.sin(a), ny = Math.cos(a), gr = g.createLinearGradient(sx, sy, x, y); gr.addColorStop(0, dark ? C.r1 : C.r0); gr.addColorStop(1, dark ? C.r2 : C.r1); const s = ny < 0 ? -1 : 1, drop = Math.sin(t*2.4)*.8;
    g.strokeStyle = ink; g.lineWidth = 1.3; g.fillStyle = C.lin2; ell(g, x, y + w*.35, w*.5, w*.85); g.fill(); g.stroke(); g.fillStyle = C.skin; circle(g, x + Math.cos(a)*2.6, y + Math.sin(a)*2.6, 2.9); g.fill(); g.stroke();
    g.fillStyle = gr; g.beginPath(); g.moveTo(sx - nx*s*4, sy - ny*s*4); g.lineTo(x - nx*s*3.4, y - ny*s*3.4); g.quadraticCurveTo(x - Math.cos(a)*1 + 1, y + w*.5, x + 2, y + w*1.35 + drop); g.quadraticCurveTo(lerp(sx,x,.5) + 2, lerp(sy,y,.5) + w*.75, sx + nx*s*4.6, sy + ny*s*4.6); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = C.au; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x - nx*s*2.4 - Math.cos(a)*1.6, y - ny*s*2.4 - Math.sin(a)*1.6); g.quadraticCurveTo(x - 1.2, y + w*.5, x + .8, y + w*1.16 + drop); g.stroke(); };
  sleeve(6 + lx*.7, -42, P.bx + 9, P.by, 7, true);
  // shoes and the robe
  g.strokeStyle = ink; g.lineWidth = 1.2; g.fillStyle = C.lin2; for(const x of [-9,3]){ g.beginPath(); g.moveTo(x - 6.5,0); g.quadraticCurveTo(x - 7,-3.6,x - 2,-4); g.lineTo(x + 3,-4); g.lineTo(x + 3,0); g.closePath(); g.fill(); g.stroke(); }
  const sway = i => Math.sin(t*2.2 - i)*(.5 + wind*.5), rb = g.createLinearGradient(-18,0,20,0); rb.addColorStop(0,C.r0); rb.addColorStop(.45,C.r1); rb.addColorStop(1,C.r2); g.fillStyle = rb; g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(-6 + lx*.8,-45); g.quadraticCurveTo(-9 + lx*.5,-34,-7,-28); g.bezierCurveTo(-11,-18,-17,-9,-20 + sway(0),-2.6); g.quadraticCurveTo(-13,-.2,-7,-2.4); g.quadraticCurveTo(0,.6,8,-2); g.quadraticCurveTo(15,-.2,23 + sway(1.2)*1.6,-4.4); g.bezierCurveTo(16,-12,10,-20,8,-28); g.quadraticCurveTo(11 + lx*.4,-36,9 + lx*.8,-45); g.closePath(); g.fill(); g.stroke();
  // light front panel with a gold edge
  const pn = g.createLinearGradient(0,-30,0,0); pn.addColorStop(0,C.p0); pn.addColorStop(1,C.p1); g.fillStyle = pn; g.beginPath(); g.moveTo(-6,-28); g.quadraticCurveTo(-10,-14,-13 + sway(.3)*.8,-1.9); g.quadraticCurveTo(-8,-1.6,-4,-1.6 ); g.quadraticCurveTo(-1,-14,0,-28); g.closePath(); g.fill(); g.strokeStyle = C.au; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = '#9a6fd0'; star5(g,-5.4,-18,2.3,0); g.fill(); star5(g,-7,-9,2.8,.3); g.fill();
  g.strokeStyle = C.au; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-3.6,-3.6); g.quadraticCurveTo(2,-1.6,8,-4); g.quadraticCurveTo(14,-2.4,20 + sway(1.2)*1.5,-5.8); g.moveTo(-18 + sway(0),-4.2); g.quadraticCurveTo(-16,-3.2,-13.4,-3.4); g.stroke();
  g.strokeStyle = 'rgba(18,6,40,.5)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(3,-26); g.quadraticCurveTo(5,-15,8,-6); g.moveTo(6,-25); g.quadraticCurveTo(10,-15,15,-7); g.stroke();
  // bodice, belt
  g.fillStyle = C.p0; g.strokeStyle = ink; g.lineWidth = 1; g.beginPath(); g.moveTo(-6 + lx*.8,-45); g.lineTo(3 + lx*.8,-45); g.lineTo(-3 + lx*.4,-35); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = C.au; g.lineWidth = 1.1; g.beginPath(); g.moveTo(-7.8,-30.6); g.quadraticCurveTo(0,-28.4,8.6,-30.6); g.lineTo(8.4,-26.8); g.quadraticCurveTo(0,-24.6,-7.6,-26.8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = C.gem; circle(g,-3.4,-27.8,2.3); g.fill(); g.stroke();
  // short cape on the shoulders
  const cp = g.createLinearGradient(-12,-48,13,-36); cp.addColorStop(0,C.lin); cp.addColorStop(1,C.lin2); g.fillStyle = cp; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-5 + lx,-48.6); g.quadraticCurveTo(-12 + lx*.8,-45,-12.6 + lx*.7,-38); g.quadraticCurveTo(-8 + lx*.6,-36.4,-4.4 + lx*.7,-41.6); g.quadraticCurveTo(3 + lx*.6,-35,13 + lx*.7,-37.6); g.quadraticCurveTo(13 + lx*.8,-45,6 + lx,-48.6); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = C.au; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-11.6 + lx*.7,-39.2); g.quadraticCurveTo(-8 + lx*.6,-38,-4.4 + lx*.7,-43); g.quadraticCurveTo(3 + lx*.6,-36.6,12 + lx*.7,-39); g.stroke();
  g.fillStyle = C.au; g.strokeStyle = ink; g.lineWidth = .9; star5(g,-4.4 + lx*.8,-42.4,3,.1); g.fill(); g.stroke();
  // head, one long lock in front of the shoulder, hat
  g.save(); g.translate(hx, hy); g.rotate(-P.lean*.5); g.scale(1.36, 1.36); mageHead(g, t, Math.min(1, cast)); g.restore();
  g.lineWidth = 1.2; lock(g, [[8 + lx,-62],[9.6 + lx,-50],[7 + lx*.8,-39],[8.4 + lx*.5,-28],[6,-17]], 9, 7, t + .8, 1.1*wind, C.hair1, C.hair, ink); g.strokeStyle = 'rgba(255,222,180,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(8.4 + lx,-56); g.quadraticCurveTo(8.6 + lx,-46,6.6 + lx*.8,-38); g.stroke();
  g.lineWidth = 1.1; lock(g, [[-14.4 + lx,-63],[-15.4 + lx,-54],[-13.4 + lx,-46],[-14 + lx*.8,-38]], 4.6, 3.4, t + .2, .7*wind, C.hair1, C.hair, ink);
  g.save(); g.translate(hx, hy); g.rotate(-P.lean*.5); g.scale(1.36, 1.36); mageHat(g, t); g.restore();
  // staff and the front arm
  mageStaff(g, P.gx, P.gy, P.sa, cast, t); sleeve(-7 + lx*.8, -42, P.gx + 2.4, P.gy, 8, false);
  g.restore();
}
{ const king = drawRex; drawRex = (g, e, T) => e.pal && e.pal.mage ? drawMage(g, e) : king(g, e, T); }

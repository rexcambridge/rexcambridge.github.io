/* Pages and rules of play: levels, units, questions, what is kept on this device */
const $app = document.getElementById('app'), $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const shuffle = a => { a = a.slice(); for(let i=a.length-1;i>0;i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]]; } return a; };
const ALL = new URLSearchParams(location.search).has('all'), TRIAL = window.TRIAL || ALL, KEY = 'cambridge-sword' + (TRIAL ? '-teacher' : '');
const S = Object.assign({ done:{}, swords:[], equip:null, mute:false, level:'flyers', open:TRIAL }, (() => { try{ return JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){ return {}; } })());
function save(){ try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} }
const levelOf = id => LEVELS.find(l => l.id === id), key = (l, n) => l + '-' + n, units = l => levelOf(l).soon ? [] : WORDS[l];
const stars = (l, n) => S.done[key(l, n)] || 0;
const isOpen = (l, n) => S.open || (n === 'last' ? units(l).every(u => stars(l, u.n)) : n === 1 || stars(l, n - 1) > 0);
const starRow = n => `<span class="stars" aria-label="${n} 顆星">${[1,2,3].map(i => IC.star(i <= n)).join('')}</span>`;


/* ---------- questions: English word and Chinese meaning, one tap ---------- */
const content = z => z.replace(/[a-z]+\.|[（(].*?[）)]|[的地得了著是有在使…；;、，,\s／/]/g, '');
// words that mean almost the same but share no Chinese character: never in one question
const NEAR = ['amazing wonderful excellent lovely', 'strange unusual', 'chat conversation', 'happen appear', 'group team', 'pleased excited', 'job business'].map(s => s.split(' '));
function clash(a, b){ if(a.w.toLowerCase() === b.w.toLowerCase() || NEAR.some(n => n.includes(a.w) && n.includes(b.w))) return true; const A = content(a.zh); return [...content(b.zh)].some(c => A.includes(c)); }
function makeQ(x, unitWords, levelWords, flip){
  const pos = (x.pos || '').split('/')[0], out = [], pools = [unitWords.filter(y => (y.pos || '').split('/')[0] === pos), levelWords.filter(y => (y.pos || '').split('/')[0] === pos), levelWords];
  for(const pool of pools) for(const y of shuffle(pool)){ if(out.length === 3) break; if(clash(x, y) || out.some(o => clash(o, y))) continue; out.push(y); }
  return { x, flip, opts:shuffle([x, ...out]) };
}

/* ---------- home ---------- */
function paint(cv, w, h, fn, live){
  cv.width = w*DPR; cv.height = h*DPR; const g = cv.getContext('2d'), t0 = performance.now();
  const f = now => { if(!cv.isConnected && live !== 1) return; g.setTransform(DPR,0,0,DPR,0,0); fn(g, (now - t0)/1000); if(live && cv.isConnected) requestAnimationFrame(f); };
  f(t0); if(live) requestAnimationFrame(f);
}
function swordIcon(id, kind, have){ const cv = $(id); paint(cv, 150, 60, (g, t) => { if(have) light(g, () => glow(g, 78, 30, 70, PAL[kind].c, .45 + .12*Math.sin(t*2))); g.save(); g.translate(34, 31); g.rotate(-.08); g.scale(2.35, 2.35); drawSword(g, kind, t, true); g.restore();
    if(!have){ g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#39464d'; g.fillRect(0,0,150,60); g.globalCompositeOperation = 'source-over'; } }, have); }
function page(title, back){
  $app.innerHTML = `<div class="topbar"><button class="tbtn" id="back">${IC.back}${back ? '回去' : '首頁'}</button><b>${title}</b><button class="tbtn" id="mute" aria-label="聲音開關">${S.mute ? IC.soundOff : IC.soundOn}</button></div><main id="main"></main>`;
  $('mute').onclick = () => { S.mute = !S.mute; save(); $('mute').innerHTML = S.mute ? IC.soundOff : IC.soundOn; };
  return $('main');
}
function home(){
  stopDuel(); const L = levelOf(S.level), us = units(L.id), sw = SWORDS[L.sword], n = us.filter(u => stars(L.id, u.n)).length, have = S.swords.includes(L.sword);
  $app.innerHTML = `<header class="brand"><div><span class="en">Cambridge English Words</span><h1>劍橋字彙王</h1><p>答對單字，用劍氣打倒魔王</p></div></header>
    <div class="field"><canvas id="cv" style="aspect-ratio:${W}/210" aria-label="小劍士和單字王者 Chrissy 老師"></canvas></div>
    <nav class="tabs">${LEVELS.map(l => `<button data-l="${l.id}" class="${l.id === L.id ? 'on' : ''}"><b class="latin">${l.name}</b></button>`).join('')}</nav>
    <section class="prize ${have ? 'have' : ''}"><canvas id="prize" aria-hidden="true"></canvas><div><b>${sw.name}<i class="el ${L.sword}">${sw.el}</i></b><p>${have ? `已經拿到了。劍技「${sw.skill}」：${sw.note}。` : `打完 ${L.name} 最後一關，就能拔出這把劍。`}</p></div></section>
    ${S.swords.length ? `<section class="arm"><span>帶哪一把劍</span>${[['','普通的劍'], ...S.swords.map(s => [s, SWORDS[s].name])].map(([k, t]) => `<button data-s="${k}" class="${(S.equip || '') === k ? 'on' : ''}">${t}</button>`).join('')}</section>` : ''}
    ${TRIAL ? `<section class="trial"><p><b>老師試看</b>（正式版沒有這一區）</p><div class="row">${Object.keys(SWORDS).map(k => `<button class="btn ${k}" data-show="${k}">${SWORDS[k].name}<br>劍技</button>`).join('')}</div><div class="row">${Object.keys(SWORDS).map(k => `<button class="btn alt" data-stone="${k}">拔出<br>${SWORDS[k].name}</button>`).join('')}</div><button class="btn quiet full" id="tOpen">${S.open ? '關卡現在全部打開，改成一關一關開' : '關卡現在一關一關開，改成全部打開'}</button></section>` : ''}
    ${us.length ? `<div class="bar"><i style="width:${100*n/us.length}%"></i></div><p class="lead">${L.name}：過了 ${n} 關，全部 ${us.length} 關，再加最後一關</p>
    <div class="map">${us.map(u => { const o = isOpen(L.id, u.n), s = stars(L.id, u.n); return `<button class="unit ${o ? '' : 'lock'} ${s ? 'done' : ''}" data-u="${u.n}" ${o ? '' : 'disabled'}><span class="no latin">${u.n}</span><span class="t"><b class="latin">${esc(u.en)}</b><small>${esc(u.zh)}</small></span>${o ? starRow(s) : IC.lock}</button>`; }).join('')}
      <button class="unit last ${isOpen(L.id,'last') ? '' : 'lock'}" data-u="last" ${isOpen(L.id,'last') ? '' : 'disabled'}><span class="no">${IC.sword}</span><span class="t"><b>最後一關</b><small>打贏就能拔出${sw.name}</small></span>${isOpen(L.id,'last') ? starRow(stars(L.id,'last')) : IC.lock}</button></div>`
    : `<div class="sheet empty"><h3>${L.name} 還在準備</h3><p>先從 Flyers 開始練劍吧！</p></div>`}`;
  const king = { kind:'boss', rex:true, pal:L.king === 'chrissy' ? CHRISSY : null, scale:3.5, hp:1, maxHp:1, state:'walk', moving:false, t:0, stun:0, flash:0, atkAnim:0 };
  paint($('cv'), W, 210, (g, t) => { g.translate(0, -66); g.drawImage(makeBg('forest'), 0, 0, W, H); king.t = t; king.x = W*.74; drawEnemy(g, king, THEMES.forest, false); const c = t % 4, p = PAL[S.equip || 'gold'];
    drawHero(g, THEMES.forest, Object.assign({ x:W*.25, s:1.9, slash:c > 1 && c < 1.32 ? c - 1 : -1, sword:S.equip, charge:c > .5 && c < 1 }, KNIGHT), t);
    if(c > 1.05 && c < 1.5) light(g, () => { const q = (c - 1.05)/.45; glow(g, lerp(W*.33, W*.66, q), CY, 50, p.c, .6*(1-q*q)); moon(g, lerp(W*.33, W*.66, q), CY, 36, 16, -.1, p, 1 - q*q*q); }); }, 1);
  swordIcon('prize', L.sword, have);
  document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { S.level = b.dataset.l; save(); home(); });
  document.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { S.equip = b.dataset.s || null; save(); home(); });
  document.querySelectorAll('[data-u]').forEach(b => b.onclick = () => unitPage(L.id, b.dataset.u === 'last' ? 'last' : +b.dataset.u));
  if(TRIAL){ $('tOpen').onclick = () => { S.open = !S.open; save(); home(); }; document.querySelectorAll('[data-show]').forEach(b => b.onclick = () => showcase(b.dataset.show)); document.querySelectorAll('[data-stone]').forEach(b => b.onclick = () => stonePage(b.dataset.stone, home)); }
}

/* ---------- a unit: look at the words, then fight ---------- */
function wordRow(x, extra = ''){ return `<div class="word"><div><span class="en">${esc(x.w)}</span> <span class="ipa">[${esc(x.ipa || '')}]</span>${extra}<div class="zh">${esc(x.zh)}</div><div class="ex">${esc(x.ex)}</div><div class="exz">${esc(x.exZh)}</div></div><button class="say" data-say="${esc(x.w)}" aria-label="聽 ${esc(x.w)}">${IC.speaker}</button></div>`; }
function bindSay(){ document.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say)); }
function unitPage(l, n){
  const last = n === 'last', L = levelOf(l), u = last ? null : units(l).find(v => v.n === n); window.scrollTo(0,0);
  const m = page(last ? `${L.name} 最後一關` : `${L.name}　Unit ${n}`);
  m.innerHTML = `<div class="sheet intro"><h2 class="${last ? '' : 'latin'}">${last ? '單字王者在等你' : esc(u.en)}</h2><p>${last ? `這一關從 ${L.name} 全部的單字裡出題。打贏的人，可以拔出${SWORDS[L.sword].name}。` : `${esc(u.zh)}，${u.words.length} 個字。一關有三個魔王。`}</p>
    <ol class="how"><li>答對單字，拿勇氣點。</li><li>用勇氣點放招式。</li><li>換魔王攻擊，再輪到你。</li></ol><button class="btn gold full" id="go">${IC.sword}開始對決</button></div>
    ${last ? '' : `<div class="sheet"><h3>先看看這些字</h3>${u.words.map(x => wordRow(x)).join('')}</div>`}`;
  $('back').onclick = home; $('go').onclick = () => { audio(); fight(l, n); }; bindSay();
}

/* ---------- the fight page ---------- */
const ui = { hud(){ const el = $('pts'); if(!el || !D) return; el.innerHTML = `<span>勇氣點</span><span class="gems">${Array.from({ length:RULES.max }, (_, i) => `<i class="${i < D.pts ? 'on' : ''}"></i>`).join('')}</span><b>${D.pts}</b>`;
  const w = $('warn'), b = D.boss; if(w) w.textContent = D.mine && b && b.hp > 0 && !b.stun && heavyNext(b) ? '小心，魔王下一招是重擊！' : ''; } };
const MICON = {
  attack:'<path d="M9 4c9 3 13 9 12 18-3-7-8-11-16-12 3-1 4-3 4-6z"/>',
  guard:'<path d="M13 3l9 3v7c0 5-4 8-9 10-5-2-9-5-9-10V6z"/>',
  heal:'<path d="M10 4h6v6h6v6h-6v6h-6v-6H4v-6h6z"/>',
  ult:'<path d="M13 2l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"/>',
  skill:'<path d="M13 2c5 6 8 9 8 14a8 8 0 01-16 0c0-5 3-8 8-14z"/>' };
const THEME_ROW = ['forest','ocean','tw1','autumn','tw2','space','tw3'];
function config(l, n, sword){
  const L = levelOf(l), us = units(l), last = n === 'last', i = last ? us.length : us.findIndex(u => u.n === n), words = last ? shuffle(us.flatMap(u => u.words)).slice(0, FINAL_WORDS) : us[i].words;
  return { l, n, last, words, look:i, king:L.king, sword, theme:last ? 'twTop' : THEME_ROW[i % THEME_ROW.length], bosses:bossStats(L, words.length, i/us.length, last) };
}
async function fight(l, n){
  const L = levelOf(l), c = config(l, n, S.equip), lvWords = units(l).flatMap(u => u.words); window.scrollTo(0,0);
  const m = page(c.last ? `${L.name} 最後一關` : `${L.name}　Unit ${n}`, true);
  m.innerHTML = `<div class="field"><canvas id="cv" style="aspect-ratio:${W}/${H}" aria-label="小劍士和魔王對決"></canvas></div><div class="pts" id="pts"></div><p class="warn" id="warn" role="status"></p><div class="qp" id="q"></div>`;
  m.className = 'fight'; $('back').onclick = () => unitPage(l, n);
  const me = startDuel($('cv'), c), alive = () => D === me; ui.hud(); bossMusic(true);
  const wrong = new Map(); let queue = shuffle(c.words), asked = 0, right = 0, flip = false; const seen = new Set();
  const panel = h => { const q = $('q'); if(q) q.innerHTML = h; };
  let now = null;   // the word of this turn stays on the page while the two fight
  const wait = text => { if(D === me){ D.mine = false; ui.hud(); } panel(`<div class="wait"><b>${text}</b>${now ? `<div class="again"><span class="latin">${esc(now.w)}</span><span>${esc(now.zh)}</span><p class="latin">${esc(now.ex)}</p><p>${esc(now.exZh)}</p></div>` : ''}</div>`); };
  wait('魔王來了');
  for(let bi = 0; bi < 3; bi++){
    await newBoss(bi); if(!alive()) return;
    while(true){
      // 1. a question
      if(!queue.length) queue = shuffle(c.words); const x = queue.shift(); flip = seen.has(x.w) ? !flip : Math.random() < .5; seen.add(x.w);
      D.mine = true; ui.hud(); const q = makeQ(x, c.words, lvWords, flip), ok = await askQ(q); if(!alive()) return; asked++;
      let gain = 0;
      if(ok){ right++; D.run++; gain = RULES.gain + (D.run % RULES.combo === 0 ? RULES.comboGain : 0); D.pts = Math.min(RULES.max, D.pts + gain); sfx('point'); if(gain > RULES.gain) sfx('combo'); num(HX, CY - 52, '+' + gain, '#ffe08a', 26, gain > RULES.gain ? `連對 ${D.run} 題` : ''); }
      else { D.run = 0; wrong.set(x.w, x); sfx('wrong'); queue.splice(Math.min(3, queue.length), 0, x); }
      now = x; speak(x.w); ui.hud();
      // 2. a move
      const mv = await askMove(x, ok, gain); if(!alive()) return;
      if(mv){ D.pts -= RULES.moves[mv].cost; ui.hud(); wait(MOVES[mv].name); await MOVES[mv].run(); if(!alive()) return; }
      if(D.boss.hp > 0){ ui.hud(); wait('換魔王攻擊'); await bossTurn(); if(!alive()) return; ui.hud(); }
      if(D.boss.hp <= 0){ wait('打倒了'); await bossFalls(); if(!alive()) return; break; }
      if(D.hp <= 0){ D.hero.fall = .01; bossMusic(false); sfx('lose'); wait('小劍士倒下了'); await fx({ dur:1.4, draw:(g,p) => { D.hero.fall = Math.min(1, p*3); } }); if(!alive()) return; return result(l, n, false, asked, right, wrong); }
    }
    if(bi < 2){ const h = Math.min(RULES.rest, D.max - D.hp); if(h > 0){ D.hp += h; num(HX, CY - 46, '+' + h, '#c8ff9a', 26); sfx('heal'); ui.hud(); } wait(bi ? '單字王者來了' : '下一隻魔王來了'); await sleep(.5); if(!alive()) return; }
  }
  bossMusic(false); sfx('win'); const acc = right/asked, st = acc >= .9 ? 3 : acc >= .7 ? 2 : 1; S.done[key(l, n)] = Math.max(stars(l, n), st);
  const fresh = c.last && !S.swords.includes(L.sword); if(c.last){ if(fresh) S.swords.push(L.sword); S.equip = L.sword; } save();
  await sleep(.4); if(!alive()) return;
  const end = () => result(l, n, st, asked, right, wrong); c.last ? stonePage(L.sword, end) : end();
}
function askQ(q){ return new Promise(res => { const x = q.x, zh = q.flip;
  $('q').innerHTML = `<div class="qlabel">${zh ? '哪一個英文是這個意思？' : '這個字是什麼意思？'}</div><p class="prompt ${zh ? 'zh' : 'w'}">${esc(zh ? x.zh : x.w)}${zh ? '' : `<button class="say" data-say="${esc(x.w)}" aria-label="聽發音">${IC.speaker}</button>`}</p>
    <div class="opts">${q.opts.map((o, i) => `<button class="opt ${zh ? 'latin' : ''}" data-i="${i}">${esc(zh ? o.w : o.zh)}</button>`).join('')}</div>`; bindSay();
  document.querySelectorAll('.opt').forEach(b => b.onclick = () => { const ok = q.opts[+b.dataset.i] === x; document.querySelectorAll('.opt').forEach((o, i) => { o.disabled = true; if(q.opts[i] === x) o.classList.add('ok'); }); if(!ok) b.classList.add('no'); setTimeout(() => res(ok), (ok ? 450 : 900)/SPEED); }); }); }
const MDESC = { attack:() => '一道劍氣', guard:() => '擋一次，還會彈回去', heal:() => `補 ${RULES.moves.heal.hp} 點血`, ult:() => '最強的一招', skill:() => SWORDS[D.sword].note };
function askMove(x, ok, gain){ return new Promise(res => { const ks = ['attack','guard','heal','ult'].concat(D.sword ? ['skill'] : []), can = ks.some(k => RULES.moves[k].cost <= D.pts);
  $('q').innerHTML = `<div class="fb ${ok ? 'good' : 'bad'}"><b>${ok ? '答對了' : '記一下'}</b><span class="latin">${esc(x.w)}</span><span>${esc(x.zh)}</span></div>
    ${can ? `<div class="qlabel">選一招</div><div class="moves ${D.sword ? 'five' : ''}">${ks.map(k => { const M = RULES.moves[k], off = M.cost > D.pts || (k === 'heal' && D.hp >= D.max); return `<button class="mv ${k} ${k === 'skill' ? D.sword : ''}" data-m="${k}" ${off ? 'disabled' : ''}><svg viewBox="0 0 26 26" fill="currentColor" aria-hidden="true">${MICON[k]}</svg><span><small>${MOVES[k].tag}</small><b>${MOVES[k].name}</b><em>${MDESC[k]()}</em></span><i>${M.cost}</i></button>`; }).join('')}</div><button class="skip" id="skip">先不出招，把勇氣點存起來</button>`
      : `<p class="note">勇氣點不夠，這回合不能出招。下一題加油！</p><button class="btn gold full" id="skip">繼續</button>`}`;
  const go = k => { document.querySelectorAll('#q button').forEach(b => b.disabled = true); res(k); };
  document.querySelectorAll('[data-m]').forEach(b => b.onclick = () => go(b.dataset.m)); $('skip').onclick = () => go(null); }); }

function result(l, n, st, asked, right, wrong){
  stopDuel(); window.scrollTo(0,0); const L = levelOf(l), us = units(l), next = n === 'last' ? null : us.find(u => u.n === n + 1) ? n + 1 : 'last', ws = [...wrong.values()];
  const m = page(n === 'last' ? `${L.name} 最後一關` : `${L.name}　Unit ${n}`); $('back').onclick = home;
  m.innerHTML = `<div class="sheet res"><h2>${st ? '過關了！' : '差一點點'}</h2>${st ? starRow(st) : '<p>小劍士累了。魔王快重擊的時候，記得用劍氣護盾。</p>'}<p class="score">答對 <b>${right}</b> 題，一共 <b>${asked}</b> 題</p>
    <div class="row">${st && next ? `<button class="btn gold" id="next">下一關</button>` : ''}<button class="btn ${st ? 'alt' : 'gold'}" id="again">再打一次</button><button class="btn alt" id="map">看全部關卡</button></div></div>
    ${ws.length ? `<div class="sheet"><h3>這次答錯的字</h3>${ws.map(x => wordRow(x)).join('')}</div>` : ''}`;
  if($('next')) $('next').onclick = () => unitPage(l, next); $('again').onclick = () => fight(l, n); $('map').onclick = home; bindSay();
}

/* ---------- the sword in the stone ---------- */
function stonePage(kind, done){
  stopDuel(); window.scrollTo(0,0); const s = SWORDS[kind], h = NARROW ? 430 : 400; const q = { t:0, pull:0, walk:0, go:false };
  $app.innerHTML = `<div class="field stone"><canvas id="cv" style="aspect-ratio:${W}/${h}" aria-label="森林裡的石頭上插著${s.name}"></canvas></div><div class="tale" id="tale"><p>森林深處，${s.name}在石頭上發光……</p><button class="btn gold full" id="pull">把劍拔出來</button></div>`;
  let last = 0, shown = false;
  paint($('cv'), W, h, (g, t) => { const dt = Math.min(.05, t - last); last = t; q.t = t; q.walk = Math.min(1, q.walk + dt*.5); if(q.go) q.pull = Math.min(1, q.pull + dt*.42*SPEED); drawStone(g, W, h, kind, q);
    if(q.go && q.pull > .9 && !shown){ shown = true; sfx('win'); $('tale').innerHTML = `<p class="big">恭喜成功挑戰關卡，<br>${s.line}</p><p>得到<b>${s.name}</b><i class="el ${kind}">${s.el}</i>　新劍技「${s.skill}」：${s.note}。</p><button class="btn gold full" id="ok">帶著劍出發</button>`; $('ok').onclick = done; } }, 1);
  $('pull').onclick = () => { if(q.go) return; audio(); q.go = true; sfx('ultCharge'); setTimeout(() => sfx(kind), 900/SPEED); $('pull').disabled = true; };
}

/* ---------- for the teacher: see what each sword does ---------- */
async function showcase(kind){
  window.scrollTo(0,0); const m = page(`${SWORDS[kind].name}的招式`); $('back').onclick = home;
  m.innerHTML = `<div class="field"><canvas id="cv" style="aspect-ratio:${W}/${H}"></canvas></div><div class="qp" id="q"></div>`; m.className = 'fight';
  const c = Object.assign(config('flyers', 1, kind), { bosses:[9999,9999,9999].map(hp => ({ hp, atk:3 })), theme:'twTop' }), me = startDuel($('cv'), c); await newBoss(2); if(D !== me) return; D.pts = 99; D.hp = D.shownHp = 20;
  while(D === me){ const mv = await askMove({ w:'sword', zh:'劍，點招式來看特效' }, true, 0); if(D !== me) return; D.hp = Math.min(D.hp, 20); await MOVES[mv || 'attack'].run(); if(D !== me) return; D.boss.stun = 0; D.boss.burn = Math.min(D.boss.burn, 1); D.boss.hp = 9999; D.pts = 99; if(mv === 'guard'){ await bossTurn(); if(D !== me) return; D.boss.hp = 9999; } }
}
canSpeak && (speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); });
home();

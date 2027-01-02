/* Drawing and sound from the GEPT hero tower (made by tools/extract.py; change it there, not here) */
const XMAS = false;
const canSpeak = 'speechSynthesis' in window;
/* 發音：只挑自然的人聲。蘋果裝置內建很多特效聲音（Bad News、Superstar、Zarvox…），聽起來像吶喊或唱歌，全部排除。 */
const NOVELTY = /albert|bad ?news|bahh|bells|boing|bubbles|cellos|good ?news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|fred|junior|ralph|kathy|princess|deranged|hysterical|grandma|grandpa|eddy|flo|reed|rocko|sandy|shelley|bruce|agnes|vicki|victoria/i;
const PREFERRED = [/samantha/i, /\bava\b/i, /allison/i, /susan/i, /google us english/i, /microsoft (aria|jenny|ana|michelle|guy|christopher|eric).*natural/i,
                   /microsoft (aria|jenny|zira|david|mark)/i, /\balex\b/i, /google uk english female/i, /karen|daniel|moira|tessa|serena/i];
let voice = null;
function englishVoices(){
  if(!canSpeak) return [];
  return speechSynthesis.getVoices().filter(v => /^en[-_]/i.test(v.lang) && !NOVELTY.test(v.name));
}
function pickVoice(){
  const vs = englishVoices();
  if(S.voice){ const v = vs.find(x => x.name === S.voice); if(v) return v; }
  for(const re of PREFERRED){ const v = vs.find(x => re.test(x.name) && /en[-_]US/i.test(x.lang)) || vs.find(x => re.test(x.name)); if(v) return v; }
  return vs.find(x => /en[-_]US/i.test(x.lang) && x.localService) || vs.find(x => /en[-_]US/i.test(x.lang)) || vs[0] || null;
}
function speak(text){
  if(!canSpeak) return;
  try{
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    if(!voice) voice = pickVoice();
    if(voice){ u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-US';
    u.rate = 0.88; u.pitch = 1; u.volume = 1;
    speechSynthesis.speak(u);
  }catch(e){}
}

let AC = null, MASTER = null, NOISE = null;
function audio(){
  if(S.mute) return null;
  try{
    if(!AC){
      const C = window.AudioContext || window.webkitAudioContext; if(!C) return null;
      AC = new C(); MASTER = AC.createGain(); MASTER.gain.value = .45; MASTER.connect(AC.destination);
      NOISE = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
      const d = NOISE.getChannelData(0); for(let i=0;i<d.length;i++) d[i] = Math.random()*2 - 1;
    }
    if(AC.state === 'suspended') AC.resume();
    return AC;
  }catch(e){ return null; }
}
function env(gn, t, vol, dur, attack){
  gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + attack);
  gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function tone(freq, dur, o = {}){
  const t = AC.currentTime + (o.delay || 0), osc = AC.createOscillator(), gn = AC.createGain();
  osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(freq, t);
  if(o.slide) osc.frequency.linearRampToValueAtTime(Math.max(20, freq + o.slide), t + dur);
  env(gn, t, o.vol || .3, dur, o.attack || .005);
  osc.connect(gn); gn.connect(MASTER); osc.start(t); osc.stop(t + dur + .05);
}
function noise(dur, o = {}){
  const t = AC.currentTime + (o.delay || 0), src = AC.createBufferSource(), f = AC.createBiquadFilter(), gn = AC.createGain();
  src.buffer = NOISE; f.type = o.filter || 'bandpass'; f.frequency.setValueAtTime(o.freq || 1000, t); f.Q.value = o.q || 1;
  if(o.slide) f.frequency.linearRampToValueAtTime(Math.max(40, (o.freq || 1000) + o.slide), t + dur);
  env(gn, t, o.vol || .3, dur, o.attack || .004);
  src.connect(f); f.connect(gn); gn.connect(MASTER); src.start(t, Math.random()*.5); src.stop(t + dur + .05);
}
const SFX = {
  shoot(){ tone(330, .13, { type:'triangle', vol:.16, slide:-210 }); noise(.05, { vol:.12, filter:'highpass', freq:3000 }); },
  hit(){ noise(.13, { vol:.32, filter:'lowpass', freq:700 }); tone(150, .13, { vol:.28, slide:-90 }); },
  kill(){ SFX.hit(); tone(520, .09, { type:'triangle', vol:.08, delay:.06 }); tone(780, .12, { type:'triangle', vol:.08, delay:.12 }); },
  miss(){ noise(.22, { vol:.1, freq:1400, q:.8, slide:-900 }); tone(95, .07, { vol:.16, delay:.2 }); noise(.05, { vol:.12, filter:'lowpass', freq:500, delay:.2 }); },
  shield(){ [0,.045,.1].forEach((d,i) => noise(.08, { vol:.32, freq:1700 - i*350, q:4, delay:d })); tone(210, .16, { type:'square', vol:.05, slide:-130 }); },
  newEnemy(){ tone(660, .1, { type:'triangle', vol:.13 }); tone(880, .16, { type:'triangle', vol:.13, delay:.11 }); },
  boss(){
    tone(98, 1.1, { type:'sawtooth', vol:.09, attack:.12 }); tone(147, 1.1, { type:'sawtooth', vol:.06, attack:.12 });
    [0,.38,.76].forEach(d => { tone(62, .28, { vol:.42, slide:-30, delay:d }); noise(.09, { vol:.14, filter:'lowpass', freq:220, delay:d }); });
  },
  boulder(){ noise(.75, { vol:.1, freq:500, q:.6, slide:-350 }); tone(55, .45, { vol:.5, slide:-25, delay:.82 }); noise(.35, { vol:.3, filter:'lowpass', freq:320, delay:.82 }); },
  combo(){ tone(784, .09, { type:'triangle', vol:.12 }); tone(1047, .14, { type:'triangle', vol:.12, delay:.08 }); },
  wall(){ tone(72, .32, { vol:.5, slide:-32 }); noise(.22, { vol:.28, filter:'lowpass', freq:260 }); },
  win(){ [523,659,784,1047].forEach((f,i) => tone(f, i === 3 ? .5 : .22, { type:'triangle', vol:.15, delay:i*.12 })); },
  lose(){ [392,330,262,196].forEach((f,i) => tone(f, .34, { type:'triangle', vol:.13, delay:i*.18 })); },
};
// 大招專用音效
Object.assign(SFX, {
  charge(level){                                   // 每蓄一格：一格比一格高的叮聲＋閃光聲
    const base = [523, 659, 784][Math.max(0, Math.min(2, level-1))];
    tone(base, .18, { type:'triangle', vol:.16 }); tone(base*1.5, .22, { type:'triangle', vol:.1, delay:.07 });
    tone(base*4, .25, { vol:.05, delay:.12 }); noise(.3, { vol:.05, filter:'highpass', freq:5000, delay:.05 });
  },
  ultCharge(){                                     // 集氣：能量往上衝
    noise(.75, { vol:.16, freq:300, q:2.5, slide:3200, attack:.3 });
    tone(110, .75, { type:'sawtooth', vol:.07, slide:330, attack:.3 });
    tone(220, .75, { type:'sawtooth', vol:.05, slide:660, attack:.3 });
    tone(440, .7, { vol:.06, slide:880, attack:.3 });
    [0,.08,.16,.24,.32,.4,.48].forEach((d,i) => tone(1568 + i*120, .08, { vol:.035, delay:.25 + d }));
  },
  ultLaunch(){                                     // 發射：低沉轟聲＋破風
    tone(90, .45, { vol:.55, slide:-50 }); tone(45, .5, { vol:.4, slide:-20 });
    noise(.45, { vol:.24, filter:'highpass', freq:2600, slide:-2000 });
    noise(.3, { vol:.18, freq:900, q:.7, slide:2000 });
  },
  ultImpact(){                                     // 命中：爆炸＋鈸聲＋勝利號角
    tone(60, 1, { vol:.7, slide:-34 }); tone(120, .5, { type:'square', vol:.08, slide:-80 });
    noise(.7, { vol:.5, filter:'lowpass', freq:500, slide:-300 });
    noise(1.6, { vol:.14, filter:'highpass', freq:4000, attack:.01 });
    [[262,330,392],[330,392,523]].forEach((ch,k) => ch.forEach(f => tone(f, k ? .9 : .3, { type:'sawtooth', vol:.05, delay:.35 + k*.28, attack:.02 })));
    tone(1047, .9, { type:'triangle', vol:.12, delay:.63 });
  },
});
function sfx(name, ...args){ try{ if(audio()) SFX[name](...args); }catch(e){} }

/* ---------- 魔王戰音樂：自己作曲、用 Web Audio 即時合成（不用音檔、沒有版權問題）。魔王在場上時才播 ---------- */
// 緊張刺激版：D 小調、每分鐘 168 拍，8 小節一輪：Dm Dm E♭ Dm ｜ B♭ A B♭ A。
// 十六分音符低音不停推進、3+3+2 重音的弦樂短奏、四拍大鼓、低沉銅管旋律，後半段加高音半音顫音和上升音效，最後一小節鼓聲過門
const BGM = { on:false, timer:null, step:0, next:0, bus:null };
const BGM_STEP = 60/168/4;   // 十六分音符
const BGM_ROOT = [38,38,39,38,34,33,34,33];   // 每小節低音（MIDI）
const BGM_CH = [[62,65,69],[62,65,69],[63,67,70],[62,65,69],[58,62,65],[57,61,64],[58,62,65],[57,61,64]];   // 每小節的和弦
const BGM_MEL = [   // 銅管旋律 [小節內第幾格, 音高, 長度]
  [[0,62,6],[6,65,6],[12,64,4]],
  [[0,62,12],[12,61,4]],
  [[0,63,8],[8,67,8]],
  [[0,65,6],[6,64,6],[12,62,4]],
  [[0,70,8],[8,69,8]],
  [[0,69,6],[6,73,6],[12,76,4]],
  [[0,74,6],[6,70,6],[12,65,4]],
  [[0,69,8],[8,73,4],[12,76,4]] ];
const midi = n => 440*Math.pow(2, (n - 69)/12);
function bgOsc(t, f, dur, type, vol, o = {}){
  const osc = AC.createOscillator(), gn = AC.createGain(); osc.type = type; osc.frequency.setValueAtTime(f, t);
  if(o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f + o.slide), t + dur);
  gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(vol, t + (o.attack || .006)); gn.gain.setValueAtTime(vol, t + dur*.6); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let out = gn; if(o.lp){ const f2 = AC.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; f2.Q.value = o.q || 4; gn.connect(f2); out = f2; }
  osc.connect(gn); out.connect(BGM.bus); osc.start(t); osc.stop(t + dur + .05);
}
function bgNoise(t, dur, type, freq, vol, o = {}){
  const src = AC.createBufferSource(), f = AC.createBiquadFilter(), gn = AC.createGain();
  src.buffer = NOISE; f.type = type; f.frequency.setValueAtTime(freq, t); if(o.slide) f.frequency.exponentialRampToValueAtTime(freq + o.slide, t + dur);
  if(o.attack){ gn.gain.setValueAtTime(0.0001, t); gn.gain.exponentialRampToValueAtTime(vol, t + o.attack); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur + .02); }
  else { gn.gain.setValueAtTime(vol, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur); }
  src.connect(f); f.connect(gn); gn.connect(BGM.bus); src.start(t, Math.random()*.5); src.stop(t + dur + .05);
}
function bgmStep(i, t){
  const bar = Math.floor(i/16) % 8, s = i % 16, ch = BGM_CH[bar], root = BGM_ROOT[bar], acc = s === 0 || s === 3 || s === 6 || s === 8 || s === 11 || s === 14;
  // 鼓：每拍大鼓、2 4 拍小鼓、十六分音符腳踏鈸；最後一小節後半段是由高到低的鼓聲過門
  if(s % 4 === 0) bgOsc(t, 120, .18, 'sine', .6, { slide:-85 });
  if(s === 4 || s === 12) { bgNoise(t, .16, 'bandpass', 1700, .3); bgOsc(t, 190, .08, 'triangle', .12, { slide:-60 }); }
  bgNoise(t, .03, 'highpass', 8000, acc ? .06 : .03);
  if(bar === 7 && s >= 8) bgOsc(t, [220,200,180,165,150,135,120,105][s-8], .16, 'sine', .32, { slide:-60 });
  // 低音：十六分音符不停推進，3+3+2 重音，重音處加八度
  bgOsc(t, midi(root), BGM_STEP*.85, 'sawtooth', acc ? .17 : .1, { lp: acc ? 650 : 420 });
  if(s === 6 || s === 14) bgOsc(t, midi(root + 12), BGM_STEP*.85, 'sawtooth', .08, { lp:700 });
  // 弦樂短奏：同樣 3+3+2 重音
  if(s === 0 || s === 3 || s === 6 || s === 8 || s === 11 || s === 14) ch.forEach(n => bgOsc(t, midi(n), BGM_STEP*.7, 'sawtooth', .025, { lp:1800, q:1 }));
  // 低沉銅管旋律（低八度疊一層更厚）
  BGM_MEL[bar].forEach(([at, n, len]) => { if(at === s){ const d = BGM_STEP*len*.97; bgOsc(t, midi(n - 12), d, 'sawtooth', .07, { lp:1100, q:1, attack:.06 }); bgOsc(t, midi(n - 24), d, 'sawtooth', .05, { lp:600, q:1, attack:.06 }); } });
  // 後半段：高音半音顫音（A、B♭ 來回）製造壓迫感
  if(bar >= 4) bgOsc(t, midi(s % 2 ? 82 : 81), BGM_STEP*.9, 'triangle', .022);
  // 最後一小節：上升的嘶嘶聲，接回第一小節
  if(bar === 7 && s === 0) bgNoise(t, BGM_STEP*16, 'bandpass', 400, .12, { slide:5600, attack:BGM_STEP*15 });
}
function bgmTick(){
  if(!AC || !BGM.on) return;
  while(BGM.next < AC.currentTime + .15){ bgmStep(BGM.step, BGM.next); BGM.step++; BGM.next += BGM_STEP; }
}
function bossMusic(want){
  if(want && (S.mute || !audio())) want = false;
  if(want === BGM.on) return;
  BGM.on = want;
  if(want){
    if(!BGM.bus){ BGM.bus = AC.createGain(); BGM.bus.connect(MASTER); }
    BGM.bus.gain.cancelScheduledValues(AC.currentTime); BGM.bus.gain.setValueAtTime(.0001, AC.currentTime); BGM.bus.gain.linearRampToValueAtTime(.45, AC.currentTime + .6);
    BGM.step = 0; BGM.next = AC.currentTime + .05; bgmTick(); BGM.timer = setInterval(bgmTick, 40);
  }else{
    clearInterval(BGM.timer); BGM.timer = null;
    if(AC && BGM.bus){ const g = BGM.bus.gain, t = AC.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(.0001, t + .5);
      const old = BGM.bus; BGM.bus = null; setTimeout(() => { try{ old.disconnect(); }catch(e){} }, 800); }
  }
}

const IC = {
  star:on => `<svg viewBox="0 0 24 24"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" fill="${on?'#c9932e':'none'}" stroke="${on?'#9c6f1c':'#9aa3a0'}" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
  shield:on => `<svg viewBox="0 0 24 24"><path d="M12 2.5l8 3v6.2c0 4.8-3.4 8.2-8 9.8-4.6-1.6-8-5-8-9.8V5.5z" fill="${on?'#e9ece4':'none'}" stroke="${on?'#e9ece4':'#6b7a7a'}" stroke-width="1.8" stroke-linejoin="round"/>${on?'<path d="M12 6v12M7.5 10.5h9" stroke="#2f4a5e" stroke-width="1.8"/>':''}</svg>`,
  gem:on => `<svg viewBox="0 0 24 24"><path d="M12 3l7 9-7 9-7-9z" fill="${on?'#c9932e':'none'}" stroke="${on?'#c9932e':'#6b7a7a'}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  soundOn:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.5 4.5 0 010 6M18 6.5a8 8 0 010 11"/></svg>`,
  soundOff:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>`,
  speaker:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4.5 4.5 0 010 6M18 6.5a8 8 0 010 11"/></svg>`,
  pause:`<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>`,
  play:`<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15l12-7.5z"/></svg>`,
  back:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>`,
  lock:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 018 0v3"/></svg>`,
  book:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/></svg>`,
  heart:on => `<svg viewBox="0 0 24 24"><path d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0112 7.6a4.3 4.3 0 017.5 2.7c0 5.6-7.5 10.2-7.5 10.2z" fill="${on?'#d9534a':'none'}" stroke="${on?'#d9534a':'#6b7a7a'}" stroke-width="1.8" stroke-linejoin="round"/></svg>`,
  sword:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4H20v5.5L10 19.5 4.5 14z"/><path d="M7 16.5l-3 3M5.5 13l5.5 5.5"/></svg>`,
};

const NARROW = (window.innerWidth || 720) < 560, W = NARROW ? 430 : 640, H = 300, GROUND = 238;
const DPR = Math.min(2, window.devicePixelRatio || 1);
const THEMES = {
  forest:{ sky:['#9dbfc4','#e4d8b9'], glow:'rgba(255,236,200,.55)', far:'#8eab9a', mid:'#6a8c6c', near:'#4e6d50',
           ground:'#5b7a4f', groundD:'#4a6741', path:'#b7a079', pathD:'#8f7a56', stone:'#9aa09f', stoneL:'#aab0ae', stoneD:'#626a6b',
           gate:'#4a3a2f', win:'#2b3134', banner:'#c9932e', ink:'#1c2428', tunic:'#3f6a5a', hood:'#2f4f44',
           enemy:['#5a4a6e','#6e4c4a','#4a5a70'], eye:'#1c2428' },
  ocean: { sky:['#9cc1d3','#ecdfc3'], glow:'rgba(255,240,210,.55)', far:'#93a3a1', sea:'#5c8fa2', seaL:'#a7c9d1', mid:'#7d8a80', near:'#6e7d62',
           ground:'#7a8a63', groundD:'#667554', path:'#cbb88f', pathD:'#a08e66', stone:'#a3a49b', stoneL:'#b3b4ab', stoneD:'#6e7068',
           gate:'#4a3a2f', win:'#2b3134', banner:'#a8463a', ink:'#1c2428', tunic:'#3d5a72', hood:'#2c4356',
           enemy:['#4f3f5c','#3e5560','#62493a'], eye:'#1c2428' },
  autumn:{ sky:['#d9a77e','#f1d9b2'], glow:'rgba(255,214,160,.6)', far:'#a48c84', mid:'#8a5f45', near:'#5f4a40',
           ground:'#6e6a45', groundD:'#5b583a', path:'#c2a77c', pathD:'#987e58', stone:'#9c9a94', stoneL:'#acaaa3', stoneD:'#68665f',
           gate:'#4a3a2f', win:'#2b3134', banner:'#a8463a', ink:'#1c2428', tunic:'#6a4a3a', hood:'#4a3328',
           enemy:['#4b3f5c','#3f4f5e','#5e3f3f'], eye:'#1c2428' },
  space: { sky:['#18213f','#4b4c78'], glow:'rgba(190,180,255,.22)', far:'#34406a', mid:'#2a3559', near:'#212b48',
           ground:'#283350', groundD:'#1f2842', path:'#57566f', pathD:'#3f3e55', stone:'#6d7388', stoneL:'#7b8197', stoneD:'#454a5e',
           gate:'#2a2230', win:'#f2c45a', banner:'#c9932e', ink:'#10141e', tunic:'#4a4f7a', hood:'#33375a',
           enemy:['#7b5a92','#5d6aa0','#8a5a6e'], eye:'#f2c45a', night:true },
};

function rngFrom(str){
  let h = 2166136261;
  for(const c of str){ h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h += 0x6D2B79F5; let t = h; t = Math.imul(t ^ t>>>15, t|1); t ^= t + Math.imul(t ^ t>>>7, t|61); return ((t ^ t>>>14)>>>0) / 4294967296; };
}
function circle(g,x,y,r){ g.beginPath(); g.arc(x,y,r,0,Math.PI*2); }
function ell(g,x,y,rx,ry){ g.beginPath(); g.ellipse(x,y,rx,ry,0,0,Math.PI*2); }
function ridge(g,r,base,amp,f,x0=0,x1=W){
  const p1 = r()*6, p2 = r()*6;
  g.beginPath(); g.moveTo(x0,H);
  for(let x=x0; x<=x1+6; x+=6) g.lineTo(x, base + Math.sin(x*f+p1)*amp + Math.sin(x*f*2.7+p2)*amp*.35);
  g.lineTo(x1,H); g.closePath(); g.fill();
}
function pine(g,x,y,h,col,shade){
  g.fillStyle = col;
  for(let k=0;k<3;k++){
    const yy = y - k*h*.28, ww = h*(.42 - k*.1);
    g.beginPath(); g.moveTo(x, yy - h*.5); g.lineTo(x+ww, yy); g.lineTo(x-ww, yy); g.closePath(); g.fill();
    if(shade){ g.fillStyle = shade; g.beginPath(); g.moveTo(x, yy - h*.5); g.lineTo(x+ww, yy); g.lineTo(x, yy); g.closePath(); g.fill(); g.fillStyle = col; }
  }
}
function cloud(g,x,y,s){
  g.fillStyle = 'rgba(255,255,255,.5)';
  [[0,0,26,9],[18,-6,18,10],[-16,-3,16,8],[34,2,16,6]].forEach(([dx,dy,rx,ry]) => { ell(g,x+dx*s,y+dy*s,rx*s,ry*s); g.fill(); });
}
function bricks(g,x,y,w,h,r,T){
  g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip();
  g.lineWidth = 1;
  for(let row=0, yy=y; yy<y+h; row++, yy+=12){
    let xx = x - (row%2 ? 12 : 2);
    while(xx < x+w){
      const bw = 18 + r()*12, v = r();
      if(v < .22){ g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(xx,yy,bw,12); }
      else if(v < .36){ g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(xx,yy,bw,12); }
      g.strokeStyle = T.stoneD; g.globalAlpha = .55; g.strokeRect(xx+.5,yy+.5,bw,12); g.globalAlpha = 1;
      xx += bw;
    }
  }
  g.restore();
}
const TW = (o) => Object.assign({ interior:true, ink:'#1c2428', tunic:'#3f6a5a', hood:'#2f4f44', eye:'#1c2428', gate:'#4a3a2f', win:'#2b3134',
  stone:'#7d8486', stoneL:'#8d9496', stoneD:'#2e3437', floor:'#6b4a2b', floorD:'#4a3320', enemy:['#5a4a6e','#6e4c4a','#4a5a70'] }, o);
Object.assign(THEMES, {
  tw1: TW({ wall:['#4b5053','#62676a'], sky:['#e9b98a','#f4dcb6'], path:'#7c2f2a', pathD:'#561e1a', banner:'#c9932e', glow:'rgba(255,190,90,' }),
  tw2: TW({ wall:['#3a4552','#4f5a68'], sky:['#1b2545','#4b4c78'], path:'#2f4a6e', pathD:'#1f3350', banner:'#a8463a', glow:'rgba(255,200,120,', night:true, tunic:'#3d5a72', hood:'#2c4356' }),
  tw3: TW({ wall:['#433a50','#574c65'], sky:['#2a1f45','#6a4c78'], path:'#4f3a6e', pathD:'#35264d', banner:'#c9932e', glow:'rgba(220,180,255,', night:true, tunic:'#4a4f7a', hood:'#33375a', enemy:['#7b5a92','#5d6aa0','#8a5a6e'] }),
  tw4: TW({ wall:['#4a3a36','#604b45'], sky:['#3a1a1a','#8a3a2a'], path:'#6e2f2a', pathD:'#4a1d1a', banner:'#c9932e', glow:'rgba(255,170,90,', night:true, tunic:'#6a4a3a', hood:'#4a3328' }),
  twTop: TW({ wall:['#2e2630','#463840'], sky:['#140f1e','#4a2a3a'], path:'#5a1f2a', pathD:'#3a1219', banner:'#a8463a', glow:'rgba(255,150,110,', night:true, storm:true, eye:'#f2c45a', enemy:['#4b3f5c','#3f4f5e','#5e3f3f'] }),
});
const TORCHES = () => [W*.3, W*.62];
function drawInterior(g, T, r){
  // 牆
  let gr = g.createLinearGradient(0,0,0,GROUND); gr.addColorStop(0,T.wall[0]); gr.addColorStop(1,T.wall[1]);
  g.fillStyle = gr; g.fillRect(0,0,W,H);
  bricks(g,0,16,W,GROUND-30,r,{ stoneD:'rgba(10,14,18,.9)' });
  // 天花板橫梁
  g.fillStyle = '#2b2119'; g.fillRect(0,0,W,16); g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(0,13,W,2);
  for(let x=40; x<W; x+=150){ g.fillStyle = '#231a13'; g.fillRect(x,0,12,22); }
  // 拱窗
  [W*.46, W*.79].forEach(x => {
    const y = 64, w2 = 26;
    g.save(); g.beginPath(); g.moveTo(x-w2,y+76); g.lineTo(x-w2,y); g.arc(x,y,w2,Math.PI,0); g.lineTo(x+w2,y+76); g.closePath();
    const sk = g.createLinearGradient(0,y-w2,0,y+76); sk.addColorStop(0,T.sky[0]); sk.addColorStop(1,T.sky[1]); g.fillStyle = sk; g.fill(); g.clip();
    if(T.night){ for(let i=0;i<16;i++){ g.fillStyle = `rgba(255,246,220,${.4+r()*.6})`; g.fillRect(x-w2+r()*w2*2, y-w2+r()*90, 1.3,1.3); } }
    else { g.fillStyle = 'rgba(255,255,255,.55)'; ell(g,x-6,y+18,14,4); g.fill(); ell(g,x+10,y+40,10,3); g.fill(); }
    if(T.storm){ g.strokeStyle = 'rgba(255,240,200,.85)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x+6,y-20); g.lineTo(x-2,y+10); g.lineTo(x+6,y+12); g.lineTo(x-6,y+50); g.stroke(); }
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(x-w2,y+68,w2*2,8);
    g.restore();
    g.strokeStyle = T.ink; g.lineWidth = 3; g.beginPath(); g.moveTo(x-w2,y+76); g.lineTo(x-w2,y); g.arc(x,y,w2,Math.PI,0); g.lineTo(x+w2,y+76); g.stroke();
    g.lineWidth = 2; g.beginPath(); g.moveTo(x,y-w2); g.lineTo(x,y+76); g.moveTo(x-w2,y+28); g.lineTo(x+w2,y+28); g.stroke();
    g.fillStyle = '#6d7375'; g.fillRect(x-w2-5,y+76,w2*2+10,6); g.strokeRect(x-w2-5,y+76,w2*2+10,6);
  });
  // 掛旗
  [W*.62 - 46, W*.3 + 46].forEach((x,i) => {
    const y = 26, w2 = 15, h = 62;
    g.fillStyle = '#3b2d22'; g.fillRect(x-w2-3,y-3,w2*2+6,4);
    g.fillStyle = T.banner; g.beginPath(); g.moveTo(x-w2,y); g.lineTo(x+w2,y); g.lineTo(x+w2,y+h); g.lineTo(x,y+h-10); g.lineTo(x-w2,y+h); g.closePath(); g.fill();
    g.strokeStyle = T.ink; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(x+w2-5,y,5,h-3);
    g.fillStyle = '#f3ecd8'; g.beginPath(); g.moveTo(x,y+14); g.lineTo(x+7,y+24); g.lineTo(x,y+34); g.lineTo(x-7,y+24); g.closePath(); g.fill(); g.stroke();
  });
  // 火把（火焰在 drawFlag 裡逐格畫，會晃動）
  TORCHES().forEach(x => {
    const gl = g.createRadialGradient(x,92,4,x,92,120); gl.addColorStop(0,T.glow+'.42)'); gl.addColorStop(1,T.glow+'0)');
    g.fillStyle = gl; g.fillRect(x-130,0,260,GROUND);
    g.fillStyle = '#3b2d22'; g.fillRect(x-3,100,6,24); g.strokeStyle = T.ink; g.lineWidth = 1.5; g.strokeRect(x-3,100,6,24);
    g.fillStyle = '#5a4636'; g.fillRect(x-8,95,16,6); g.strokeRect(x-8,95,16,6);
  });
  // 木地板
  g.fillStyle = T.floor; g.fillRect(0,GROUND-14,W,H);
  g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0,GROUND-14,W,3);
  g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1;
  for(let y=GROUND-2; y<H; y+=13){ g.beginPath(); g.moveTo(0,y); g.lineTo(W,y); g.stroke(); }
  for(let i=0;i<60;i++){ const y = GROUND-2 + Math.floor(r()*5)*13, x = r()*W; g.beginPath(); g.moveTo(x,y); g.lineTo(x,y+13); g.stroke(); }
  // 地毯（怪物走的路）
  g.fillStyle = T.path; g.fillRect(0,GROUND-6,W,24);
  g.fillStyle = T.banner; g.globalAlpha = .7; g.fillRect(0,GROUND-4,W,2); g.fillRect(0,GROUND+14,W,2); g.globalAlpha = 1;
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0,GROUND+16,W,2);
  drawLanding(g,T,r);
}
function drawLanding(g,T,r){
  const top = 117, base = GROUND + 8;
  // 後方石柱
  g.fillStyle = T.stoneL; g.fillRect(14,16,52,base-16); bricks(g,14,16,52,base-16,r,T);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(14,16,9,base-16);
  g.strokeStyle = T.ink; g.lineWidth = 2; g.strokeRect(14,16,52,base-16);
}
// 火把火焰（每格重畫，會晃動）
function drawTorchFlames(g,T,t){
  TORCHES().forEach((x,i) => {
    const f = Math.sin(t*9 + i*2)*1.6 + Math.sin(t*14 + i)*1.1, h = 24 + f;
    g.fillStyle = '#f2a33a'; g.beginPath(); g.moveTo(x+f*.4,95-h); g.quadraticCurveTo(x+11,85,x+6,95); g.lineTo(x-6,95); g.quadraticCurveTo(x-11,85,x+f*.4,95-h); g.fill();
    g.fillStyle = '#ffe08a'; g.beginPath(); g.moveTo(x+f*.3,95-h*.6); g.quadraticCurveTo(x+5,88,x+3,95); g.lineTo(x-3,95); g.quadraticCurveTo(x-5,88,x+f*.3,95-h*.6); g.fill();
  });
}

const bgCache = {};
function makeBg(theme){
  if(bgCache[theme]) return bgCache[theme];
  const c = document.createElement('canvas'); c.width = W*DPR; c.height = H*DPR;
  const g = c.getContext('2d'); g.scale(DPR,DPR);
  const T = THEMES[theme], r = rngFrom('bg-'+theme);
  if(T.interior){ drawInterior(g,T,r); if(XMAS) drawXmasDecor(g,T,r); for(let i=0;i<2600;i++){ g.fillStyle = r()<.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.04)'; g.fillRect(r()*W, r()*H, 1.3, 1.3); }
    const vg = g.createRadialGradient(W/2,H/2,H*.4,W/2,H/2,W*.62); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.32)'); g.fillStyle = vg; g.fillRect(0,0,W,H);
    bgCache[theme] = c; return c; }
  let gr = g.createLinearGradient(0,0,0,GROUND); gr.addColorStop(0,T.sky[0]); gr.addColorStop(1,T.sky[1]);
  g.fillStyle = gr; g.fillRect(0,0,W,H);
  const gl = g.createRadialGradient(W*.75,170,10,W*.75,170,280); gl.addColorStop(0,T.glow); gl.addColorStop(1,'rgba(255,255,255,0)');
  g.fillStyle = gl; g.fillRect(0,0,W,H);
  if(T.night){
    for(let i=0;i<120;i++){ const s = r()<.1 ? 2 : 1.1; g.fillStyle = `rgba(255,246,220,${.25+r()*.75})`; g.fillRect(r()*W, r()*175, s, s); }
    const MX = W*.78; g.fillStyle = '#efe6cc'; circle(g,MX,62,19); g.fill();
    g.fillStyle = 'rgba(0,0,0,.08)'; circle(g,MX-7,58,5); g.fill(); circle(g,MX+6,69,3.5); g.fill(); circle(g,MX+2,52,2.5); g.fill();
    const mg = g.createRadialGradient(MX,62,18,MX,62,70); mg.addColorStop(0,'rgba(239,230,204,.25)'); mg.addColorStop(1,'rgba(239,230,204,0)');
    g.fillStyle = mg; g.fillRect(MX-80,0,160,140);
  }else{
    for(let i=0;i<4;i++) cloud(g, 230 + i*(W-260)/4 + r()*50, 32 + r()*60, .7 + r()*.6);
  }
  if(theme === 'ocean'){
    g.fillStyle = T.far; ridge(g,r,152,9,.012,380,W);
    g.fillStyle = T.sea; g.fillRect(0,166,W,H-166);
    g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0,166,W,2);
    g.strokeStyle = T.seaL; g.lineWidth = 1.4; g.globalAlpha = .7;
    for(let i=0;i<50;i++){ const x = r()*W, y = 174 + r()*44, w = 8 + r()*18; g.beginPath(); g.moveTo(x,y); g.quadraticCurveTo(x+w/2,y-3,x+w,y); g.stroke(); }
    g.globalAlpha = 1;
    // 帆船
    g.fillStyle = '#3b4a52'; g.beginPath(); g.moveTo(452,182); g.lineTo(486,182); g.lineTo(480,188); g.lineTo(458,188); g.closePath(); g.fill();
    g.fillStyle = '#efe7d3'; g.beginPath(); g.moveTo(468,180); g.lineTo(468,156); g.lineTo(482,180); g.closePath(); g.fill();
    g.fillStyle = T.near; ridge(g,r,216,5,.02);
  }else{
    g.fillStyle = T.far; ridge(g,r,148,18,.008);
    g.fillStyle = T.mid; ridge(g,r,184,11,.014);
    if(theme === 'forest' || theme === 'autumn'){ for(let i=0;i<40;i++) pine(g, 170 + r()*560, 186 + r()*14, 18 + r()*18, T.mid, 'rgba(0,0,0,.12)'); }
    else { for(let i=0;i<26;i++) pine(g, 180 + r()*540, 192 + r()*8, 14 + r()*14, T.near, 'rgba(0,0,0,.18)'); }
    g.fillStyle = T.near; ridge(g,r,212,6,.02);
  }
  // 地面與小路
  g.fillStyle = T.ground; g.fillRect(0,GROUND-14,W,H);
  g.fillStyle = T.groundD; g.fillRect(0,GROUND+24,W,H);
  g.beginPath(); g.moveTo(0,GROUND-6);
  for(let x=0;x<=W;x+=12) g.lineTo(x, GROUND-6 + Math.sin(x*.03)*1.5);
  for(let x=W;x>=0;x-=12) g.lineTo(x, GROUND+18 + Math.sin(x*.025+1)*2);
  g.closePath(); g.fillStyle = T.path; g.fill();
  g.strokeStyle = T.pathD; g.lineWidth = 1.5; g.globalAlpha = .6; g.stroke(); g.globalAlpha = 1;
  for(let i=0;i<70;i++){ g.fillStyle = r()<.5 ? T.pathD : 'rgba(255,255,255,.18)'; ell(g, r()*W, GROUND-2 + r()*17, 1.5+r()*2.5, 1+r()*1.2); g.fill(); }
  g.strokeStyle = T.groundD; g.lineWidth = 1.2;
  for(let i=0;i<120;i++){ const x = r()*W, y = GROUND + 22 + r()*(H-GROUND-22), h = 3 + r()*5; g.beginPath(); g.moveTo(x-2,y-h); g.lineTo(x,y); g.lineTo(x+2,y-h*.8); g.stroke(); }
  if(theme === 'forest'){ for(let i=0;i<26;i++){ g.fillStyle = r()<.5 ? '#e8d27a' : '#efe9dc'; circle(g, r()*W, GROUND+28 + r()*40, 1.6); g.fill(); } }

  // 紙張顆粒與暗角
  for(let i=0;i<3200;i++){ g.fillStyle = r()<.5 ? 'rgba(0,0,0,.05)' : 'rgba(255,255,255,.05)'; g.fillRect(r()*W, r()*H, 1.3, 1.3); }
  const vg = g.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,W*.62); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.22)');
  g.fillStyle = vg; g.fillRect(0,0,W,H);
  bgCache[theme] = c;
  return c;
}

function drawFlag(g,T,t){
  if(T.interior) drawTorchFlames(g,T,t);
  return;
  g.strokeStyle = T.ink; g.lineWidth = 2.5; g.beginPath(); g.moveTo(59,57); g.lineTo(59,10); g.stroke();
  g.fillStyle = T.ink; circle(g,59,9,2.6); g.fill();
  const n = 10, L = 38, top = [], bot = [];
  for(let i=0;i<=n;i++){ const k = i/n, w = Math.sin(t*3.2 - i*.7)*2.6*k; top.push([60+k*L, 13+w]); bot.push([60+k*L, 35+w]); }
  g.beginPath(); top.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); for(let i=n;i>=0;i--) g.lineTo(bot[i][0], bot[i][1]); g.closePath();
  g.fillStyle = T.banner; g.fill(); g.strokeStyle = T.ink; g.lineWidth = 1.5; g.stroke();
  g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); for(let i=0;i<=n;i++){ g[i?'lineTo':'moveTo'](bot[i][0], bot[i][1]-3); } for(let i=n;i>=0;i--) g.lineTo(bot[i][0],bot[i][1]); g.closePath(); g.fill();
  // 旗上的書本紋章
  const cx = top[5][0], cy = (top[5][1]+bot[5][1])/2;
  g.fillStyle = '#f3ecd8'; g.strokeStyle = T.ink; g.lineWidth = 1;
  g.beginPath(); g.moveTo(cx,cy-4); g.lineTo(cx-8,cy-6); g.lineTo(cx-8,cy+4); g.lineTo(cx,cy+6); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(cx,cy-4); g.lineTo(cx+8,cy-6); g.lineTo(cx+8,cy+4); g.lineTo(cx,cy+6); g.closePath(); g.fill(); g.stroke();
}
const RX = { ink:'#1c1822', s0:'#f4f7fb', s1:'#b9c3cf', s2:'#66717f', d0:'#c9d0da', d1:'#8590a0', d2:'#4b5462',
  au:'#f0c25a', au2:'#a86f1c', nv:'#2b3558', nv2:'#1a2140', red:'#d8262f', red2:'#8c1119', cape:'#c0202b', cape2:'#6c0d16',
  skin:'#f8d6b8', skin2:'#dfa585', hair:'#8a4a22', hair1:'#b86c34', hair2:'#4d2810', bl0:'#ffffff', bl1:'#a8ecff', bl2:'#3bb8f0',
  th:'#3d4a78', thd:'#283152', th2:'#10142a', sc0:'#ef4a4f', sc1:'#b51d26', gem:'#3fd0ff', grip:['#7a4a2a','#4a2a16','#2a170c'], wrap:'#c9932e',
  blade:['#e6f9ff','#9fdcf4','#4a6386','#8fb4cf','#d6f0ff'], bladeHi:'rgba(255,255,255,.95)', glow:'#5fd2ff', rune:'140,230,255', beam:'#7fdcff', wave:'#8fe2ff', spark:'#9fe6ff', spark2:'#fff6c8',
  aura:'rgba(255,214,110,.32)', auraC:'160,230,255', aura2:'rgba(111,208,255,0)', mote:['#fff1b8','#bff0ff'] };
// 中高級塔的黑色造型：黑鎧甲、黑披風、黑色巨劍，紅色的光（其他塔用上面的銀色造型）
RX.look = null;
const RX_SILVER = Object.assign({}, RX);
const RX_BLACK = { ink:'#050307', s0:'#6a6673', s1:'#2a2731', s2:'#0e0c12', d0:'#3a3742', d1:'#1c1a21', d2:'#0a080c',
  au:'#e2293b', au2:'#7d101d', nv:'#17141c', nv2:'#0e0c12', red:'#8f1420', red2:'#3d070e', cape:'#1b171f', cape2:'#4d0a15',
  th:'#34303c', thd:'#1f1c25', th2:'#08070a', sc0:'#b81c2a', sc1:'#6a0e18', gem:'#ff4a4a', grip:['#3a3540','#1c1920','#0a090c'], wrap:'#a3182a',
  blade:['#7a1422','#1d1921','#0f0d12','#211d27','#3a0f18'], bladeHi:'rgba(255,120,110,.9)', glow:'#ff2a3c', rune:'255,70,70', beam:'#ff3b46', wave:'#ff3040', spark:'#ff6a5a', spark2:'#ffd0a8',
  aura:'rgba(225,25,45,.55)', auraC:'255,60,70', aura2:'rgba(160,0,20,0)', mote:['#ff5a5a','#2a0a10'] };
const rxEase = q => q*q*(3 - 2*q), rxOut = q => 1 - (1 - q)*(1 - q);
const rxMix = (a, b, q) => a + (b - a)*q;
// 動作關鍵格：dx 身體位移、hx/hy 腰、lean 上身前傾、ff/bf 前後腳、gx/gy 握劍的位置、sa 劍的角度、hd 頭的角度
const RX_H = 92;   // 站著時從腳底到頭髮尖的高度（畫圖單位）
const RX_IDLE = { dx:0, hx:0, hy:-25, lean:.1, ff:-8, bf:7, fl:0, bl:0, gx:-14, gy:-30, sa:3.72, hd:0 };
const RX_KEYS = [
  [0,   RX_IDLE, rxEase],
  [.34, { dx:3,  hx:2,  hy:-26, lean:-.15, ff:-8, bf:9, fl:0, bl:0, gx:-3,  gy:-60, sa:5.65, hd:-.12 }, rxEase],
  [.5,  { dx:-6, hx:-3, hy:-21, lean:.42,  ff:-16, bf:11, fl:0, bl:0, gx:-23, gy:-26,  sa:2.82, hd:.12 }, rxOut],
  [.72, { dx:-5, hx:-3, hy:-22, lean:.36,  ff:-16, bf:11, fl:0, bl:0, gx:-22, gy:-27,  sa:2.86, hd:.1 }, rxEase],
  [1,   RX_IDLE, rxEase] ];
function rexPose(t, walk, sw, hurt, wp){
  let P;
  if(sw >= 0){ let i = 0; while(i < RX_KEYS.length - 2 && sw > RX_KEYS[i+1][0]) i++;
    const [t0, A] = RX_KEYS[i], [t1, B, ez] = RX_KEYS[i+1], q = ez(Math.min(1, Math.max(0, (sw - t0)/(t1 - t0))));
    P = {}; for(const k in A) P[k] = rxMix(A[k], B[k], q);
    if(i === 1) P.fl = Math.sin(Math.PI*Math.min(1, (sw - .34)/.16))*6;      // 衝出去時前腳抬起來再踩下
    if(i === 1){ const q2 = (sw - .34)/.16; P.gx -= Math.sin(Math.PI*q2)*8; P.gy -= Math.sin(Math.PI*q2)*4; }   // 劍走弧線
  } else P = Object.assign({}, RX_IDLE);
  const br = Math.sin(t*2.4);
  P.hy += br*.6; P.gy += Math.sin(t*2.4 + .6)*.8; P.sa += br*.035; P.lean += br*.015;
  // 走路：步伐跟著實際移動的距離走，腳踩在地上不會滑；往前跨的那隻腳抬起來，兩腳交錯時身體最高
  if(walk && sw < 0){ const p = wp || 0, sn = Math.sin(p), cs = Math.cos(p);
    P.ff = -2 + sn*7.5; P.fl = Math.max(0, -cs)*5.5; P.bf = 2 - sn*7.5; P.bl = Math.max(0, cs)*5.5;
    P.hy += -Math.cos(2*p)*1.1 + .4; P.hx += sn*.4; P.gy += -Math.cos(2*p - .5)*.9; P.gx += sn*1.2; P.sa += sn*.05; P.lean = .08 + Math.cos(2*p)*.02; P.hd = Math.sin(2*p)*.04; }
  if(hurt > 0){ const h = hurt/.15; P.dx += 4*h; P.lean -= .2*h; P.hd -= .2*h; }
  return P;
}
function rxIK(ax, ay, bx, by, l1, l2, s){
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
  if(d > l1 + l2 - .01){ const k = (l1 + l2 - .01)/d; bx = ax + dx*k; by = ay + dy*k; dx *= k; dy *= k; d = l1 + l2 - .01; }
  const base = Math.atan2(dy, dx), off = Math.acos(Math.max(-1, Math.min(1, (l1*l1 + d*d - l2*l2)/(2*l1*d)))), a = base + s*off;
  return [ax + Math.cos(a)*l1, ay + Math.sin(a)*l1, bx, by];
}
// 圓柱狀的手腳：一段兩頭圓的管子，亮面在上方
function rxCap(g, ax, ay, bx, by, r1, r2, c0, c1, c2){
  const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, an = Math.atan2(dy, dx);
  let nx = -dy/L, ny = dx/L; if(ny > 0 || (ny === 0 && nx > 0)){ nx = -nx; ny = -ny; }
  const gr = g.createLinearGradient(ax + nx*r1, ay + ny*r1, ax - nx*r1, ay - ny*r1);
  gr.addColorStop(0, c0); gr.addColorStop(.5, c1); gr.addColorStop(1, c2);
  g.beginPath(); g.arc(bx, by, r2, an - Math.PI/2, an + Math.PI/2); g.arc(ax, ay, r1, an + Math.PI/2, an + Math.PI*1.5); g.closePath();
  g.fillStyle = gr; g.fill(); g.stroke();
}
function rxPoly(g, pts, fill){ g.beginPath(); g.moveTo(pts[0], pts[1]); for(let i=2;i<pts.length;i+=2) g.lineTo(pts[i], pts[i+1]); g.closePath(); if(fill){ g.fillStyle = fill; g.fill(); } g.stroke(); }
// 飄動的布（披風、圍巾）：從 (x,y) 出發，一節一節往後飄，越後面晃越大
function rxCloth(g, x, y, ang, segs, len, w0, w1, t, amp, spd, tatter, c0, c1){
  const L = [], R = []; let px = x, py = y, a = ang;
  for(let i=0;i<=segs;i++){ const f = i/segs, w = rxMix(w0, w1, f), wv = Math.sin(t*spd - i*.8)*amp*f;
    if(i){ a = ang + wv + Math.sin(t*spd*.6 - i*.5)*amp*.4*f; px += Math.cos(a)*len; py += Math.sin(a)*len; }
    const nx = -Math.sin(a), ny = Math.cos(a), ww = w*(1 + Math.sin(t*spd*.8 - i*1.1)*.08*f);
    L.push([px + nx*ww/2, py + ny*ww/2]); R.push([px - nx*ww/2, py - ny*ww/2]); }
  const gr = g.createLinearGradient(x, y, px, py); gr.addColorStop(0, c0); gr.addColorStop(1, c1);
  g.beginPath(); g.moveTo(L[0][0], L[0][1]); L.forEach(p => g.lineTo(p[0], p[1]));
  const e1 = L[segs], e2 = R[segs];
  if(tatter){ for(let j=1;j<=tatter*2;j++){ const f = j/(tatter*2 + 1), deep = j % 2 ? 1 : 0;
      const ex = rxMix(e1[0], e2[0], f), ey = rxMix(e1[1], e2[1], f);
      g.lineTo(ex + Math.cos(a)*(deep ? -7 : 3 + Math.sin(t*6 + j)*2), ey + Math.sin(a)*(deep ? -7 : 3 + Math.sin(t*6 + j)*2)); } }
  for(let i=segs;i>=0;i--) g.lineTo(R[i][0], R[i][1]);
  g.closePath(); g.fillStyle = gr; g.fill(); g.stroke();
  return { L, R };
}
// 超大巨劍：寬刃、背上有缺口、中間一道發光的符文線，比廖老師的身體還長
const RX_SWORD = 96;
function rxSword(g, x, y, a, glow, T){
  const c = Math.cos(a), s = Math.sin(a), nx = -s, ny = c, P = (d, w) => [x + c*d + nx*w, y + s*d + ny*w], L = RX_SWORD;
  g.lineWidth = 1.6;
  const edge = [[6, 8], [62, 11], [L - 16, 11.5], [L, -2], [L - 6, -9], [44, -9.5], [40, -5], [36, -9.5], [6, -8]];
  g.save(); g.shadowColor = RX.glow; g.shadowBlur = 10 + glow*22;
  const gr = g.createLinearGradient(...P(40, 11), ...P(40, -10));
  [0, .18, .5, .8, 1].forEach((q, i) => gr.addColorStop(q, RX.blade[i]));
  g.beginPath(); edge.forEach(([d, w], i) => g[i ? 'lineTo' : 'moveTo'](...P(d, w))); g.closePath();
  g.fillStyle = gr; g.fill(); g.strokeStyle = RX.ink; g.stroke(); g.restore();
  // 刃口的亮邊
  g.strokeStyle = RX.bladeHi; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...P(8, 6.6)); g.lineTo(...P(62, 9.6)); g.lineTo(...P(L - 16, 10)); g.lineTo(...P(L - 2.5, -1.5)); g.stroke();
  // 中間發光的符文線
  g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = RX.glow; g.shadowBlur = 6 + glow*14;
  g.strokeStyle = `rgba(${RX.rune},${.75 + glow*.25})`; g.lineWidth = 2.2; g.beginPath(); g.moveTo(...P(10, 0)); g.lineTo(...P(L - 22, 1)); g.stroke();
  g.lineWidth = 1.2; [18, 34, 52, 68].forEach(d => { g.beginPath(); g.moveTo(...P(d, -3.5)); g.lineTo(...P(d + 3, 0)); g.lineTo(...P(d, 3.5)); g.stroke(); });
  g.restore();
  g.strokeStyle = RX.ink; g.lineWidth = 1.4;
  // 長握把（雙手）、大護手、劍柄尾
  rxCap(g, ...P(-15, 0), ...P(4, 0), 2.2, 2.2, ...RX.grip);
  g.strokeStyle = RX.wrap; g.lineWidth = .8; for(let d=-12; d<3; d+=3.5){ g.beginPath(); g.moveTo(...P(d, -2)); g.lineTo(...P(d + 2, 2)); g.stroke(); }
  g.strokeStyle = RX.ink; g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(...P(3, 14)); g.quadraticCurveTo(...P(9, 7), ...P(7, 0)); g.quadraticCurveTo(...P(9, -7), ...P(3, -14));
  g.lineTo(...P(1, -10)); g.quadraticCurveTo(...P(4, 0), ...P(1, 10)); g.closePath(); g.fillStyle = RX.au; g.fill(); g.stroke();
  g.fillStyle = RX.gem; circle(g, ...P(5, 0), 2.4); g.fill(); g.stroke();
  g.fillStyle = RX.au; circle(g, ...P(-17, 0), 3); g.fill(); g.stroke();
}
function rxLeg(g, hx, hy, fx, fy, dark){
  const [kx, ky] = rxIK(hx, hy, fx, fy - 4, 11.5, 11, 1), C = dark ? [RX.d0, RX.d1, RX.d2] : [RX.s0, RX.s1, RX.s2];
  g.lineWidth = 1.5;
  rxCap(g, hx, hy, kx, ky, 6, 4.8, dark ? RX.thd : RX.th, dark ? RX.nv2 : RX.nv, RX.th2);      // 大腿（深藍）
  rxCap(g, kx, ky, fx, fy - 4, 4.6, 3.6, ...C);                                                          // 小腿護甲
  // 靴子（尖頭鐵靴，面向左）
  rxPoly(g, [fx + 4, fy, fx - 9, fy, fx - 7.5, fy - 3.5, fx - 2.5, fy - 6.5, fx + 3.5, fy - 7], C[1]);
  g.strokeStyle = RX.au2; g.lineWidth = 1; g.beginPath(); g.moveTo(fx - 7.5, fy - 3.5); g.lineTo(fx + 3.8, fy - 3.5); g.stroke(); g.strokeStyle = RX.ink;
  // 膝蓋護甲（金邊）
  g.lineWidth = 1.3; g.save(); g.translate(kx, ky); g.rotate(Math.atan2(fy - ky, fx - kx) - Math.PI/2); g.scale(.6, .6);
  g.beginPath(); g.moveTo(-6, -2); g.quadraticCurveTo(-3, -8, 4, -4); g.lineTo(5, 3); g.quadraticCurveTo(-1, 7, -6, 3); g.closePath();
  g.fillStyle = C[0]; g.fill(); g.stroke(); g.fillStyle = RX.au; rxPoly(g, [-2, -1, 1, -6, 3, 0], RX.au);
  g.restore();
}
function rxArm(g, sx, sy, hx, hy, dark, front){
  const [ex, ey] = rxIK(sx, sy, hx, hy, 10.5, 10, -1), C = dark ? [RX.d0, RX.d1, RX.d2] : [RX.s0, RX.s1, RX.s2];
  g.lineWidth = 1.4;
  rxCap(g, sx, sy, ex, ey, 4.8, 4, dark ? RX.thd : RX.th, dark ? RX.nv2 : RX.nv, RX.th2);
  rxCap(g, ex, ey, hx, hy, 4.4, 3.8, ...C);                                     // 護臂
  g.fillStyle = RX.au; circle(g, ex, ey, 2.6); g.fill(); g.stroke();            // 手肘
  if(front){                                                                    // 前面那隻手的大肩甲：圓頂加兩片護片
    g.save(); g.translate(sx, sy); g.rotate(Math.atan2(ey - sy, ex - sx) - Math.PI/2); g.scale(.72, .72); g.lineWidth = 1.5;
    const pg = g.createLinearGradient(-8, -6, 8, 8); pg.addColorStop(0, RX.s0); pg.addColorStop(.6, RX.s1); pg.addColorStop(1, RX.s2);
    [[9, 9.5], [6, 8.5]].forEach(([y, w]) => { g.beginPath(); g.moveTo(-w, y - 4); g.quadraticCurveTo(0, y - 1, w, y - 4); g.lineTo(w - 1, y); g.quadraticCurveTo(0, y + 3, -w + 1, y); g.closePath();
      g.fillStyle = RX.s1; g.fill(); g.stroke(); g.strokeStyle = RX.au; g.beginPath(); g.moveTo(-w + 1.5, y - .6); g.quadraticCurveTo(0, y + 2, w - 1.5, y - .6); g.stroke(); g.strokeStyle = RX.ink; });
    g.beginPath(); g.moveTo(-9, 3); g.quadraticCurveTo(-9.5, -7, 0, -8); g.quadraticCurveTo(9.5, -7, 9, 3); g.quadraticCurveTo(0, 6, -9, 3); g.closePath();
    g.fillStyle = pg; g.fill(); g.stroke();
    g.strokeStyle = RX.au; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-7.5, 2.3); g.quadraticCurveTo(0, 4.8, 7.5, 2.3); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-3, -3.5, 3, 1.4, -.4, 0, Math.PI*2); g.fill();
    g.restore(); g.strokeStyle = RX.ink;
  }
  g.lineWidth = 1.3; g.fillStyle = C[0]; circle(g, hx, hy, 3.2); g.fill(); g.stroke();      // 鐵手套
  g.strokeStyle = C[2]; g.beginPath(); g.moveTo(hx - 2.5, hy - 1); g.lineTo(hx + 2.5, hy + 1); g.stroke(); g.strokeStyle = RX.ink;
}
function rxTorso(g){
  g.lineWidth = 1.5;
  // 後面的腰甲
  rxPoly(g, [5, -2, 11, 7, 5, 9, 1, 0], RX.d1);
  // 深藍內襯
  g.beginPath(); g.moveTo(-8, 1); g.lineTo(8, 1); g.lineTo(9, -12); g.lineTo(-9, -12); g.closePath(); g.fillStyle = RX.nv; g.fill(); g.stroke();
  // 胸甲
  const gr = g.createLinearGradient(-13, -30, 11, -10); gr.addColorStop(0, RX.s0); gr.addColorStop(.5, RX.s1); gr.addColorStop(1, RX.s2);
  g.beginPath(); g.moveTo(-6, -36); g.quadraticCurveTo(-13, -34, -13.5, -24); g.quadraticCurveTo(-13, -14, -8, -9);
  g.lineTo(8, -9); g.quadraticCurveTo(11, -20, 9.5, -31); g.quadraticCurveTo(6, -37, -6, -36); g.closePath(); g.fillStyle = gr; g.fill(); g.stroke();
  g.strokeStyle = RX.au; g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(-12, -24); g.quadraticCurveTo(-11, -14, -7, -10.5); g.lineTo(7, -10.5); g.stroke();
  g.beginPath(); g.moveTo(-6, -33); g.quadraticCurveTo(-1, -26, 2, -16); g.stroke();
  g.fillStyle = RX.au; g.strokeStyle = RX.ink; g.lineWidth = 1;                                         // 胸口金色徽章
  g.beginPath(); g.moveTo(-5, -24); g.lineTo(-1, -26); g.lineTo(1, -21); g.lineTo(-3, -17); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = RX.gem; circle(g, -2, -22, 1.3); g.fill();
  g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-8.5, -27, 2, 5, -.4, 0, Math.PI*2); g.fill();
  // 腹部的護甲片
  g.lineWidth = 1.3; [[-9, -8.5], [-8.5, -5]].forEach(([x, y]) => rxPoly(g, [x, y, -x + 1, y, -x + 1.5, y + 3.5, x - .5, y + 3.5], RX.s1));
  // 金色腰帶
  rxPoly(g, [-9.5, -2, 9.5, -2, 9.5, 1.5, -9.5, 1.5], RX.au);
  rxPoly(g, [-4, -2.8, .5, -2.8, .5, 2.3, -4, 2.3], RX.au2);
  // 前面的腰甲
  g.lineWidth = 1.4;
  g.beginPath(); g.moveTo(-10, 1); g.lineTo(-12.5, 9); g.quadraticCurveTo(-7.5, 11, -2.5, 9); g.lineTo(-1, 1); g.closePath(); g.fillStyle = RX.s1; g.fill(); g.stroke();
  g.strokeStyle = RX.au; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-11.5, 7.5); g.quadraticCurveTo(-7.5, 9.2, -3.5, 7.5); g.stroke(); g.strokeStyle = RX.ink;
}
function rxHead(g, t, mood){
  g.lineWidth = 1.4;
  if(RX.look) RX.look(g, t, 0); else {
  // 後面的頭髮：幾大束往上、往後翹的刺刺頭，會微微晃
  const tips = [[-12.5, -13], [-8, -21], [0, -24.5], [8, -22], [14.5, -15], [17, -6], [13.5, 3]], sway = Math.sin(t*3)*.8;
  const vals = [[-8.5, -10], [-3.5, -13], [3.5, -13], [9, -10], [11, -5], [11, 1]];
  g.beginPath(); g.moveTo(-9, -6);
  tips.forEach(([x, y], i) => { const f = 1 + i*.12, tx = x + sway*f*.6 + i*.2, ty = y + Math.cos(t*3 + i)*.4;
    const [px, py] = i ? vals[i-1] : [-9, -6]; g.quadraticCurveTo(px + (tx - px)*.4 - 2, py + (ty - py)*.6, tx, ty);
    if(i < vals.length){ const [vx, vy] = vals[i]; g.quadraticCurveTo(tx + (vx - tx)*.3 + 1.5, ty + (vy - ty)*.5, vx, vy); } });
  g.quadraticCurveTo(10, 7, 6, 8); g.lineTo(2, 3); g.closePath();
  const hg = g.createLinearGradient(-6, -22, 12, 6); hg.addColorStop(0, RX.hair1); hg.addColorStop(.45, RX.hair); hg.addColorStop(1, RX.hair2);
  g.fillStyle = hg; g.fill(); g.stroke();
  g.strokeStyle = RX.hair2; g.lineWidth = .9;
  [[2, -8, 6, -18], [6, -6, 12, -12], [-2, -9, -4, -18], [7, -2, 13, -3]].forEach(([a1, b1, a2, b2]) => { g.beginPath(); g.moveTo(a1, b1); g.quadraticCurveTo((a1 + a2)/2 + 1, (b1 + b2)/2, a2, b2); g.stroke(); });
  g.strokeStyle = RX.ink; g.lineWidth = 1.4;
  }
  g.strokeStyle = RX.ink; g.lineWidth = 1.4;
  // 臉（四分之三側臉，下巴尖、往左）
  g.beginPath(); g.moveTo(-7, -7.5); g.quadraticCurveTo(-11, -4, -10.8, .5); g.quadraticCurveTo(-11.2, 2.4, -10.4, 3.6);
  g.quadraticCurveTo(-10, 7.5, -6.8, 10); g.quadraticCurveTo(-2, 10.6, 2.5, 6.5); g.lineTo(5, -2); g.quadraticCurveTo(1, -9, -7, -7.5); g.closePath();
  const sg = g.createLinearGradient(-10, 0, 6, 0); sg.addColorStop(0, RX.skin); sg.addColorStop(.55, RX.skin); sg.addColorStop(1, RX.skin2);
  g.fillStyle = sg; g.fill(); g.stroke();
  g.fillStyle = 'rgba(230,120,100,.25)'; ell(g, -6, 4.2, 2.2, 1.1); g.fill();
  // 耳朵
  g.fillStyle = RX.skin; g.beginPath(); g.ellipse(3.6, 1.8, 1.9, 2.7, .2, 0, Math.PI*2); g.fill(); g.stroke();
  g.strokeStyle = RX.skin2; g.beginPath(); g.arc(3.8, 1.9, 1, -1.2, 1.4); g.stroke(); g.strokeStyle = RX.ink;
  // 眼睛：白眼、琥珀色瞳孔、反光（銳利的眼神）
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-9.6, -.2); g.quadraticCurveTo(-6.5, -3.6, -3, -2); g.quadraticCurveTo(-5.5, 2.2, -9.6, -.2); g.fill();
  const ir = g.createRadialGradient(-7, -.6, .2, -7, -.6, 2.3); ir.addColorStop(0, '#f8cf63'); ir.addColorStop(1, '#7a3d0c');
  g.save(); g.beginPath(); g.moveTo(-9.6, -.2); g.quadraticCurveTo(-6.5, -3.6, -3, -2); g.quadraticCurveTo(-5.5, 2.2, -9.6, -.2); g.clip();
  g.fillStyle = ir; circle(g, -7, -.5, 2.2); g.fill(); g.fillStyle = RX.ink; circle(g, -7.2, -.4, 1); g.fill(); g.restore();
  g.fillStyle = '#fff'; circle(g, -6.4, -1.3, .65); g.fill();
  g.lineWidth = 1.8; g.beginPath(); g.moveTo(-10.2, .1); g.quadraticCurveTo(-6.6, -4.1, -2.6, -2.1); g.stroke();       // 上眼線
  g.lineWidth = 2.3; g.strokeStyle = RX.hair2; g.beginPath(); g.moveTo(-10.6, -3.6); g.lineTo(-2.6, -5.2); g.lineTo(-1.2, -6.2); g.stroke();   // 粗眉毛
  g.lineWidth = 1; g.strokeStyle = RX.skin2; g.beginPath(); g.moveTo(-11, 2.2); g.lineTo(-10.2, 3.6); g.stroke();      // 鼻子
  g.strokeStyle = RX.ink; g.lineWidth = 1.1; g.beginPath();                                                             // 嘴：自信的笑
  if(mood > .5){ g.moveTo(-9, 6.4); g.quadraticCurveTo(-6.8, 8.6, -4.4, 6); g.lineTo(-9, 6.4); g.fillStyle = '#fff'; g.fill(); }
  else { g.moveTo(-8.8, 6.9); g.quadraticCurveTo(-6.6, 7.6, -4.4, 5.8); }
  g.stroke();
  if(RX.look){ RX.look(g, t, 1); g.strokeStyle = RX.ink; return; }
  // 前面的瀏海：往前翹，不蓋到眼睛
  g.lineWidth = 1.3;
  const bang = [-14, -6.5 + Math.sin(t*3)*.4, -9.5, -6.8, -11.2, -4.2, -6.8, -6.6, -5.6, -4.6, -3.4, -7, 0, -5.2, 1, -8, 4, -4, 5, -9];
  g.beginPath(); g.moveTo(5, -12); g.lineTo(-8, -12.5); g.lineTo(-9.5, -10.5); for(let i=0;i<bang.length;i+=2) g.lineTo(bang[i], bang[i+1]); g.closePath();
  const fg = g.createLinearGradient(-12, -10, 2, -2); fg.addColorStop(0, RX.hair1); fg.addColorStop(1, RX.hair); g.fillStyle = fg; g.fill();
  g.beginPath(); g.moveTo(-9.5, -10.5); for(let i=0;i<bang.length;i+=2) g.lineTo(bang[i], bang[i+1]); g.stroke();
  g.strokeStyle = 'rgba(255,220,170,.5)'; g.lineWidth = 1.4;                                                            // 頭髮反光
  [[-6, -13, -3, -18], [1, -14, 4, -20]].forEach(([a1, b1, a2, b2]) => { g.beginPath(); g.moveTo(a1, b1); g.quadraticCurveTo(a1 - 1, (b1 + b2)/2, a2, b2); g.stroke(); });
  g.strokeStyle = RX.ink;  if(XMAS){ g.save(); g.translate(1, -12.5); g.rotate(-.12); santaHat(g, 11.5, RX.ink, 1.4); g.restore(); g.strokeStyle = RX.ink; }   // 聖誕週：單字王者也戴聖誕帽
}
function drawRex(g, e, T){
  Object.assign(RX, RX_SILVER, e.pal || {});
  const k = e.scale/2.2, t = e.t, S = 66*k/RX_H;            // Q 版大頭，整個人約 66px 高，跟魔王（含角）一樣
  const walk = e.state === 'walk' && e.moving !== false && !(e.stun > 0), sw = e.ultSw >= 0 ? e.ultSw : e.atkAnim > 0 ? Math.min(1, (.6 - e.atkAnim)/.6) : -1;   // ultSw：放大招時舉劍、劈下的進度
  const hurt = Math.max(0, e.flash || 0), P = rexPose(t, walk, sw, hurt, -e.x/(S*7.5));
  const wind = sw >= .34 && sw < .8 ? 1 : walk ? .6 : .25;
  const charge = sw >= 0 && sw < .34 ? sw/.34 : sw >= .34 && sw < .5 ? 1 : 0;
  g.save(); g.translate(e.x, GROUND + 7); g.scale(S, S);
  g.lineJoin = 'round'; g.lineCap = 'round';
  // 影子
  g.fillStyle = 'rgba(0,0,0,.3)'; ell(g, P.dx + P.hx, 0, 22, 4); g.fill();
  // 身後的光環
  const ax = P.dx + P.hx - 2, ay = -44, gr = g.createRadialGradient(ax, ay, 4, ax, ay, 52);
  gr.addColorStop(0, charge ? `rgba(${RX.auraC},${.35 + charge*.35})` : RX.aura); gr.addColorStop(1, RX.aura2);
  g.globalAlpha = .8 + Math.sin(t*4)*.2; g.fillStyle = gr; circle(g, ax, ay, 52); g.fill(); g.globalAlpha = 1;
  // 往上飄的光點
  for(let i=0;i<8;i++){ const q = (t*.55 + i/8) % 1; g.globalAlpha = Math.sin(q*Math.PI)*.85; g.fillStyle = RX.mote[i % 2];
    circle(g, ax + Math.sin(i*2.3 + t*1.3)*24, -4 - q*92, 1.3 + (i % 3)*.6); g.fill(); }
  g.globalAlpha = 1;
  // 衝刺殘影
  if(sw >= .38 && sw < .62){ const a = 1 - (sw - .38)/.24;
    [[.06, .22]].forEach(([d, al]) => { g.save(); g.globalAlpha = al*a; rexBody(g, rexPose(t, false, Math.max(0, sw - d), 0), t, wind, 0, true); g.restore(); }); }
  rexBody(g, P, t, wind, charge, false, hurt);
  // 劍光：把前幾格的劍尖連起來，畫成一道弧形光帶
  if(sw >= .36 && sw < .7){ const fade = sw < .5 ? 1 : 1 - (sw - .5)/.2, pts = [];
    for(let i=0;i<10;i++){ const s2 = Math.max(.38, sw - i*.014), Q = rexPose(t, false, s2, 0), c = Math.cos(Q.sa), s = Math.sin(Q.sa);
      pts.push([Q.dx + Q.gx + c*82, Q.gy + s*82, Q.dx + Q.gx + c*30, Q.gy + s*30]); }
    g.save(); g.globalCompositeOperation = 'lighter';
    for(let i=0;i<pts.length - 1;i++){ const [a1, b1, c1, d1] = pts[i], [a2, b2, c2, d2] = pts[i+1];
      g.globalAlpha = fade*(1 - i/pts.length)*.85; g.fillStyle = i < 2 ? '#ffffff' : RX.beam;
      g.beginPath(); g.moveTo(a1, b1); g.lineTo(a2, b2); g.lineTo(c2, d2); g.lineTo(c1, d1); g.closePath(); g.fill(); }
    g.restore(); g.globalAlpha = 1; }
  // 劍氣：劈下後一道新月形藍光往前飛
  if(sw >= .46 && sw < .95){ const q = (sw - .46)/.49, a = 1 - q, cx = P.dx + P.gx - 50 - q*110, cy = -30, r = 28 + q*12;
    g.save(); g.globalCompositeOperation = 'lighter'; g.shadowColor = RX.glow; g.shadowBlur = 16;
    g.globalAlpha = a; g.fillStyle = RX.wave;
    g.beginPath(); g.ellipse(cx, cy, r*.55, r, 0, Math.PI*.5, Math.PI*1.5); g.ellipse(cx + 7, cy, r*.3, r*.86, 0, Math.PI*1.5, Math.PI*.5, true); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, cy, r*.4, r*.8, 0, Math.PI*.55, Math.PI*1.45); g.ellipse(cx + 5, cy, r*.24, r*.66, 0, Math.PI*1.45, Math.PI*.55, true); g.closePath(); g.fill();
    g.restore(); g.globalAlpha = 1; }
  // 劈到地面：火花、塵土、地面裂痕
  if(sw >= .48 && sw < .9){ const q = (sw - .48)/.42, a = 1 - q, ix = P.dx + P.gx + Math.cos(P.sa)*70, iy = -2;
    g.save(); g.globalCompositeOperation = 'lighter';
    for(let i=0;i<9;i++){ const an = -Math.PI*(.12 + i*.095), d = 8 + q*(26 + (i % 3)*8); g.globalAlpha = a; g.fillStyle = i % 2 ? RX.spark2 : RX.spark;
      circle(g, ix + Math.cos(an)*d, iy + Math.sin(an)*d*.9 + q*q*10, 2.2*a + .6); g.fill(); }
    g.restore();
    for(let i=0;i<5;i++){ g.globalAlpha = a*.45; g.fillStyle = '#cbbd9e'; circle(g, ix + (i - 2)*9*(.6 + q), -3 - q*6 - (i % 2)*3, 4 + q*7); g.fill(); }
    g.globalAlpha = a; g.strokeStyle = RX.ink; g.lineWidth = 1.4; g.beginPath(); g.moveTo(ix - 14, 1); g.lineTo(ix - 6, -1); g.lineTo(ix, 1.5); g.lineTo(ix + 7, -.5); g.lineTo(ix + 15, 1); g.stroke();
    g.globalAlpha = 1; }
  // 蓄力：光點往劍身聚集，劍尖閃一下
  if(charge && sw < .4){ const tipx = P.dx + P.gx + Math.cos(P.sa)*82, tipy = P.gy + Math.sin(P.sa)*82;
    g.save(); g.globalCompositeOperation = 'lighter';
    for(let i=0;i<8;i++){ const an = i*.785 + t*2, d = 26*(1 - ((t*1.6 + i/8) % 1)); g.globalAlpha = .9*charge; g.fillStyle = i % 2 ? '#ffffff' : RX.spark;
      circle(g, P.dx + P.gx + Math.cos(P.sa)*48 + Math.cos(an)*d, P.gy + Math.sin(P.sa)*48 + Math.sin(an)*d, 1.6); g.fill(); }
    g.globalAlpha = charge; g.fillStyle = '#fff'; g.shadowColor = RX.glow; g.shadowBlur = 18; const r = 3 + charge*5;
    g.translate(tipx, tipy); g.rotate(t*3);
    g.beginPath(); for(let j=0;j<8;j++){ const rr = j % 2 ? r*.22 : r; g.lineTo(Math.cos(j*Math.PI/4)*rr, Math.sin(j*Math.PI/4)*rr); } g.closePath(); g.fill();
    g.restore(); g.globalAlpha = 1; }
  g.restore();
}
function rexBody(g, P, t, wind, charge, ghost, hurt){
  g.save(); g.translate(P.dx, 0);
    if(hurt > 0) g.filter = `brightness(${1 + hurt/.15*1.2})`;
  g.strokeStyle = RX.ink;
  const hx = P.hx, hy = P.hy, ls = Math.sin(-P.lean), lc = Math.cos(-P.lean);
  const W = (x, y) => [hx + x*lc - y*ls, hy + x*ls + y*lc];                 // 上身的座標（跟著前傾轉）
  const [nx, ny] = W(-1, -22), hd = -P.lean*.4 - P.hd;
  const [hcx, hcy] = [nx + Math.sin(hd)*15 - 1, ny - Math.cos(hd)*13];
  const back = W(5, -20), front = W(-4, -19), gx = P.gx, gy = P.gy, c = Math.cos(P.sa), s = Math.sin(P.sa);
  // 披風（最後面）：從肩膀往後飄，下襬破破的
  g.lineWidth = 1.5;
  rxCloth(g, back[0] + 1, back[1], 1.05 - wind*.55, 7, 4.6, 10, 21, t, .1 + wind*.12, 5 + wind*4, 3, RX.cape, RX.cape2);
  // 圍巾的兩條尾巴
  g.lineWidth = 1.3;
  rxCloth(g, nx + 4, ny + 2, .2 - wind*.5, 6, 4, 5.5, 3.2, t + 1, .18 + wind*.1, 7 + wind*5, 1, RX.red, RX.red2);
  rxCloth(g, nx + 3, ny + 4, .45 - wind*.45, 5, 3.6, 4.6, 2.8, t + 2.3, .2 + wind*.1, 7.5 + wind*5, 1, RX.sc1, RX.red2);
  // 後面的手、後面的腳（顏色暗一點）
  rxArm(g, back[0], back[1], gx - c*5, gy - s*5, true, false);
  rxLeg(g, hx + 3, hy, P.bf, -P.bl, true);
  rxLeg(g, hx - 3, hy, P.ff, -P.fl, false);
  // 身體
  g.save(); g.translate(hx, hy); g.rotate(-P.lean); g.scale(.9, .62); rxTorso(g); g.restore();
  const swordUp = s < -.55;
  if(swordUp) { g.save(); g.translate(gx, gy); g.scale(.85, .85); rxSword(g, 0, 0, P.sa, charge, null); g.restore(); }
  // 脖子、圍巾、頭
  g.lineWidth = 1.3; rxCap(g, nx, ny + 2, hcx + 1, hcy + 6, 3.6, 3.6, RX.skin, RX.skin, RX.skin2);
  g.save(); g.translate(nx, ny); g.rotate(-P.lean*.6);
  g.beginPath(); g.ellipse(0, -1.5, 9, 5.5, -.15, 0, Math.PI*2); g.fillStyle = RX.red; g.fill(); g.stroke();
  g.strokeStyle = RX.red2; g.lineWidth = 1; g.beginPath(); g.moveTo(-6, -2); g.quadraticCurveTo(0, 1.5, 6, -2.5); g.stroke(); g.strokeStyle = RX.ink;
  g.restore();
  // 圍巾蓋住下巴的那一圈
  g.save(); g.translate(nx - 1, ny - 3); g.rotate(-P.lean*.6);
  g.beginPath(); g.moveTo(-9.5, 1.5); g.quadraticCurveTo(-3, -4.5, 8, -2.5); g.quadraticCurveTo(10, 3, 5, 5); g.quadraticCurveTo(-3, 6.5, -9.5, 1.5); g.closePath();
  const rg = g.createLinearGradient(0, -3, 0, 5); rg.addColorStop(0, RX.sc0); rg.addColorStop(1, RX.red2); g.fillStyle = rg; g.lineWidth = 1.3; g.fill(); g.stroke();
  g.restore();
  g.save(); g.translate(hcx, hcy); g.rotate(hd); g.scale(1.3, 1.3); rxHead(g, t, charge > .2 ? 1 : 0); g.restore();
  // 劍、前面的手
  if(!swordUp) { g.save(); g.translate(gx, gy); g.scale(.85, .85); rxSword(g, 0, 0, P.sa, charge, null); g.restore(); }
  rxArm(g, front[0], front[1], gx + c*1, gy + s*1, false, true);
  g.restore();
}
function demonAura(g, e, w, h){
  const t = e.t, gr = g.createRadialGradient(0, -h*.5, 4, 0, -h*.5, h*1.15);
  gr.addColorStop(0, 'rgba(230,25,45,.75)'); gr.addColorStop(.6, 'rgba(120,0,25,.35)'); gr.addColorStop(1, 'rgba(60,0,20,0)');
  g.fillStyle = gr; circle(g, 0, -h*.5, h*1.15); g.fill();
  for(let i=0;i<9;i++){ const x = (i - 4)*w*.36, ht = h*(.55 + .22*Math.sin(t*7 + i*1.9) + (i % 2)*.18), b = -h*(.85 - Math.abs(i - 4)*.13);   // 背後的黑紅火焰
    g.fillStyle = i % 2 ? '#c4162a' : '#2a0710'; g.beginPath(); g.moveTo(x - w*.28, b + h*.3); g.quadraticCurveTo(x - w*.2, b - ht*.4, x + Math.sin(t*5 + i)*3, b - ht); g.quadraticCurveTo(x + w*.24, b - ht*.35, x + w*.28, b + h*.3); g.closePath(); g.fill(); }
  g.save(); g.font = '900 13px "Alegreya", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff2a3c'; g.shadowBlur = 8; g.fillStyle = '#ffb0a0';
  'WORDS'.split('').forEach((c, i) => { const a = t*1.1 + i*Math.PI*.4; g.fillText(c, Math.cos(a)*w*2.1, -h*.62 + Math.sin(a)*h*.55); });   // 繞著身體轉的字母
  g.restore();
}
function demonHorns(g, w, h){
  g.lineWidth = 1.6; g.strokeStyle = '#050307';
  [-1, 1].forEach(sd => { const gr = g.createLinearGradient(0, -h*.85, 0, -h*1.55); gr.addColorStop(0, '#1a1218'); gr.addColorStop(1, '#ff3a3a'); g.fillStyle = gr;
    g.beginPath(); g.moveTo(sd*w*.42, -h*.93); g.bezierCurveTo(sd*w*1.1, -h*1.02, sd*w*1.75, -h*1.12, sd*w*1.3, -h*1.5); g.bezierCurveTo(sd*w*2.15, -h*1.2, sd*w*1.95, -h*.8, sd*w*.86, -h*.68); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,90,80,.55)'; g.lineWidth = 1; [[1.0,.79,1.02,.97],[1.35,.83,1.28,1.03],[1.62,.97,1.42,1.12]].forEach(([a,b,c,d]) => { g.beginPath(); g.moveTo(sd*w*a, -h*b); g.lineTo(sd*w*c, -h*d); g.stroke(); }); g.strokeStyle = '#050307'; g.lineWidth = 1.6; });
}
function drawEnemy(g,e,T,target){
  if(e.state === 'gone') return;
  const s = e.scale, kind = e.kind || 'grunt';
  let alpha = 1, rot = 0, dy = 0;
  if(e.state === 'die'){ const p = Math.min(1, e.dt/.55); alpha = 1-p; rot = p*1.1; dy = -Math.sin(p*Math.PI)*12; }
  if(e.state === 'attack' && e.dt > .7){ alpha = Math.max(0, 1-(e.dt-.7)/.25); }
  g.save(); g.globalAlpha = alpha;
  g.fillStyle = 'rgba(0,0,0,.25)'; ell(g, e.x, GROUND+8, 14*s, 3.5); g.fill();
  if(target){
    g.strokeStyle = '#e0aa3e'; g.lineWidth = 2.5; ell(g, e.x, GROUND+8, 19*s, 5); g.stroke();
    const by = GROUND - 34*s - 14 + Math.sin(e.t*5)*2.5;
    g.fillStyle = '#e0aa3e'; g.strokeStyle = T.ink; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(e.x-6,by-6); g.lineTo(e.x+6,by-6); g.lineTo(e.x,by+2); g.closePath(); g.fill(); g.stroke();
  }
  if(e.rex){ g.translate(e.x, GROUND+dy); g.rotate(rot); g.translate(-e.x, -GROUND); drawRex(g, e, T); g.restore(); }
  else {
  g.translate(e.x, GROUND+6+dy); g.rotate(rot);
  const moving = e.state === 'walk' && e.stun <= 0 && e.moving !== false;
  const wk = moving ? e.t*(kind === 'runner' ? 14 : kind === 'boss' ? 6 : 9) : 0;
  g.fillStyle = T.ink;
  const fs = Math.max(1, s*.9);
  ell(g, (-5 + Math.sin(wk)*3)*fs, 0, 4.6*fs, 2.6*fs); g.fill();
  ell(g, ( 5 - Math.sin(wk)*3)*fs, 0, 4.6*fs, 2.6*fs); g.fill();
  g.translate(0, -Math.abs(Math.sin(wk))*2 - 1);
  if(kind === 'runner' && moving) g.rotate(-.13);
  const h = 30*s, w = 13*s;
  const bodyPath = () => { g.beginPath(); g.moveTo(0,-h); g.bezierCurveTo(w*1.25,-h, w*1.3,-3, w*.8,-2); g.quadraticCurveTo(0,1,-w*.8,-2); g.bezierCurveTo(-w*1.3,-3,-w*1.25,-h,0,-h); g.closePath(); };
  if(e.demon) demonAura(g, e, w, h);
  // 魔王的披風（在身體後面）
  if(kind === 'boss'){
    const fl = Math.sin(e.t*3)*3;
    g.beginPath(); g.moveTo(-w*.55,-h*.78); g.quadraticCurveTo(w*1.2,-h*.85, w*1.75+fl,-h*.05); g.lineTo(w*1.2+fl*.6,-1); g.quadraticCurveTo(w*.6,-h*.2, w*.1,-h*.55); g.closePath();
    g.fillStyle = e.demon ? '#1a0a10' : '#7a2b2b'; g.fill(); g.strokeStyle = e.demon ? '#c01a2c' : T.ink; g.lineWidth = 2; g.stroke();
  }
  // 疾行鬼的圍巾（往後飄）
  if(kind === 'runner'){
    const f1 = Math.sin(e.t*13)*3, f2 = Math.sin(e.t*13+1.3)*4;
    g.beginPath(); g.moveTo(w*.35,-h*.6); g.quadraticCurveTo(w*1.5,-h*.72+f1, w*2.5,-h*.55+f2); g.lineTo(w*2.35,-h*.4+f2);
    g.quadraticCurveTo(w*1.4,-h*.48+f1, w*.4,-h*.45); g.closePath();
    g.fillStyle = '#c9932e'; g.fill(); g.strokeStyle = T.ink; g.lineWidth = 1.5; g.stroke();
  }
  // 武器：棍棒（盾甲兵拿著盾時不拿棍棒；疾行鬼空手）
  const hasShield = kind === 'shield' && e.hp >= 2;
  if(!hasShield && kind !== 'runner'){
    g.save(); g.translate(-w*.95, -h*.42);
    const swing = e.atkAnim > 0 ? -1.3 + Math.sin((.6 - e.atkAnim)/.6*Math.PI)*1.6 : e.state === 'attack' ? -1.3 + Math.sin(Math.min(e.dt,.6)/.6*Math.PI)*1.6 : -.45 + Math.sin(wk)*.15;
    g.rotate(swing); const cs = Math.max(1, s*.85); g.scale(cs, cs);
    g.fillStyle = '#7a5634'; g.strokeStyle = T.ink; g.lineWidth = 1.5;
    g.fillRect(-1.6,-15,3.4,15); g.strokeRect(-1.6,-15,3.4,15);
    ell(g,0,-17,4.2,5.6); g.fill(); g.stroke();
    if(kind === 'boss'){ g.fillStyle = '#c9cfd2'; [[-3,-19],[3,-15],[-2,-13]].forEach(([x,y]) => { g.beginPath(); g.moveTo(x,y); g.lineTo(x-3*Math.sign(x||1),y-1.5); g.lineTo(x,y+2); g.closePath(); g.fill(); g.stroke(); }); }
    g.restore();
  }
  // 身體
  bodyPath(); g.fillStyle = e.color; g.fill();
  g.strokeStyle = T.ink; g.lineWidth = 2; g.stroke();
  g.save(); bodyPath(); g.clip(); g.fillStyle = 'rgba(0,0,0,.16)'; ell(g, w*.9, -h*.4, w*.6, h*.75); g.fill(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.14)'; ell(g, -1, -h*.28, w*.55, h*.2); g.fill();
  if(kind === 'runner'){ g.fillStyle = '#c9932e'; g.strokeStyle = T.ink; g.lineWidth = 1.3; g.beginPath(); g.ellipse(0,-h*.5,w*.78,h*.08,0,0,Math.PI*2); g.fill(); g.stroke(); }
  // 頭頂：盾甲兵戴頭盔，其他長角
  g.strokeStyle = T.ink;
  if(e.demon) demonHorns(g, w, h);
  if(XMAS){ g.save(); g.translate(0, -h*.84); if(e.demon) g.translate(0, -h*.1); santaHat(g, w*(e.demon ? .5 : .95), T.ink, 1.8); g.restore(); }
  else if(e.demon){}
  else if(kind === 'shield'){
    g.beginPath(); g.arc(0,-h*.8, w*.92, Math.PI*1.04, Math.PI*1.96); g.closePath();
    g.fillStyle = '#8b959a'; g.fill(); g.lineWidth = 1.8; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.arc(0,-h*.8, w*.7, Math.PI*1.2, Math.PI*1.45); g.lineTo(0,-h*.8); g.closePath(); g.fill();
    g.fillStyle = '#6d777c'; g.fillRect(-w*.95,-h*.84,w*1.9,h*.07); g.strokeRect(-w*.95,-h*.84,w*1.9,h*.07);
    g.fillStyle = '#8b959a'; g.beginPath(); g.moveTo(-2,-h*.8-w*.9); g.lineTo(0,-h*.8-w*.9-6); g.lineTo(2,-h*.8-w*.9); g.closePath(); g.fill(); g.stroke();
  }else{
    g.fillStyle = '#e8dfc9'; g.lineWidth = 1.5;
    const horn = side => { g.beginPath(); g.moveTo(side*w*.32,-h*.9); g.quadraticCurveTo(side*w*.95,-h*1.05, side*w*.78,-h*1.32); g.quadraticCurveTo(side*w*.55,-h*1.08, side*w*.08,-h*.98); g.closePath(); g.fill(); g.stroke(); };
    if(e.horn === 0){ horn(-1); horn(1); }
    else if(e.horn === 1){ g.beginPath(); g.moveTo(-w*.25,-h*.97); g.quadraticCurveTo(-w*.1,-h*1.35, w*.18,-h*1.38); g.quadraticCurveTo(w*.05,-h*1.1, w*.25,-h*.97); g.closePath(); g.fill(); g.stroke(); }
    else { g.fillStyle = e.color; [-1,1].forEach(sd => { ell(g, sd*w*.7, -h*.92, w*.32, h*.2); g.fill(); g.stroke(); }); }
    if(kind === 'boss'){
      g.beginPath(); g.moveTo(-w*.42,-h*.96); g.lineTo(-w*.48,-h*1.16); g.lineTo(-w*.22,-h*1.05); g.lineTo(0,-h*1.22); g.lineTo(w*.22,-h*1.05); g.lineTo(w*.48,-h*1.16); g.lineTo(w*.42,-h*.96); g.closePath();
      g.fillStyle = '#d9a640'; g.fill(); g.lineWidth = 1.6; g.stroke();
      g.fillStyle = '#a8463a'; circle(g,0,-h*1.03,1.8); g.fill();
    }
  }
  // 眼睛（看向左邊的城堡）
  const ey = -h*.62, ex = -w*.3, er = kind === 'boss' ? 1.35 : 1;
  const stunned = e.stun > 0;
  [[ex-4*er,3.3*er],[ex+4*er,3.6*er]].forEach(([cx,rr]) => {
    g.fillStyle = e.demon ? '#ff3a3a' : kind === 'boss' ? '#f2d8a0' : '#f4efe2'; ell(g,cx,ey,rr,rr*1.12); g.fill(); g.strokeStyle = T.ink; g.lineWidth = 1.2; g.stroke();
    if(stunned){ g.strokeStyle = T.ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx-1.8,ey-1.8); g.lineTo(cx+1.8,ey+1.8); g.moveTo(cx+1.8,ey-1.8); g.lineTo(cx-1.8,ey+1.8); g.stroke(); }
    else { g.fillStyle = e.demon ? '#fff2c8' : kind === 'boss' ? '#a8463a' : T.eye; circle(g,cx-1.1*er,ey+.3,1.7*er); g.fill(); }
  });
  g.strokeStyle = e.demon ? '#ff5a4a' : T.ink; g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(ex-7*er,ey-5.5*er); g.lineTo(ex-1.5*er,ey-3.5*er); g.moveTo(ex+1.5*er,ey-3.5*er); g.lineTo(ex+7.5*er,ey-5.8*er); g.stroke();
  g.lineWidth = 1.3; g.beginPath(); g.moveTo(ex-4*er,-h*.33); g.lineTo(ex-2*er,-h*.37); g.lineTo(ex,-h*.33); g.lineTo(ex+2*er,-h*.37); g.lineTo(ex+4*er,-h*.33); g.stroke();
  // 盾牌（在最前面）
  if(hasShield){
    const sx = -w*1.02, sy = -h*.4, sr = w*.82;
    g.fillStyle = '#8a5a34'; circle(g,sx,sy,sr); g.fill();
    g.save(); circle(g,sx,sy,sr); g.clip(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1;
    for(let k=-2;k<=2;k++){ g.beginPath(); g.moveTo(sx+k*sr*.4, sy-sr); g.lineTo(sx+k*sr*.4, sy+sr); g.stroke(); } g.restore();
    g.strokeStyle = '#5d676c'; g.lineWidth = 3; circle(g,sx,sy,sr-1.5); g.stroke();
    g.strokeStyle = T.ink; g.lineWidth = 1.3; circle(g,sx,sy,sr); g.stroke();
    g.fillStyle = '#c9b48a'; circle(g,sx,sy,sr*.24); g.fill(); g.stroke();
  }
  if(e.flash > 0){ g.globalAlpha = alpha * Math.min(1, e.flash/.12) * .7; g.fillStyle = '#fff'; bodyPath(); g.fill(); }
  g.restore();
  }
  // 還要答對幾次（多血量的敵人頭上顯示）
  const isBoss = kind === 'boss' && e.words;
  if((e.maxHp > 1 || isBoss) && e.state === 'walk'){
    const py = GROUND - 34*s - (target ? 30 : 16), n = isBoss ? e.words.length : e.maxHp;
    if(n > 6){                                      // 字很多（塔頂魔王）：改用蓄力條＋數字
      const bw = 64, p = isBoss ? e.charge/n : 1 - e.hp/n;
      g.fillStyle = 'rgba(28,36,40,.8)'; g.beginPath(); g.roundRect(e.x - bw/2 - 2, py - 6, bw + 4, 12, 5); g.fill();
      g.fillStyle = '#e0aa3e'; g.beginPath(); g.roundRect(e.x - bw/2, py - 4, Math.max(.01, bw*p), 8, 4); g.fill();
      g.font = '900 11px "Noto Serif TC", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.strokeStyle = T.ink; g.lineWidth = 2.5;
      const tx = `${isBoss ? e.charge : n - e.hp}／${n}`; g.strokeText(tx, e.x, py - 13); g.fillText(tx, e.x, py - 13);
    }else for(let k=0;k<n;k++){
      const px = e.x + (k - (n-1)/2)*(isBoss ? 18 : 11), d = isBoss ? 1.5 : 1;
      g.fillStyle = isBoss ? (k < e.charge ? '#e0aa3e' : 'rgba(255,255,255,.55)') : (k < e.hp ? '#a8463a' : 'rgba(255,255,255,.55)'); g.strokeStyle = T.ink; g.lineWidth = 1.3;
      g.beginPath(); g.moveTo(px,py-5*d); g.lineTo(px+4.5*d,py); g.lineTo(px,py+5*d); g.lineTo(px-4.5*d,py); g.closePath(); g.fill(); g.stroke();
    }
  }
  if(e.stun > 0){
    g.fillStyle = '#e0aa3e';
    for(let k=0;k<3;k++){ const a = e.t*6 + k*2.1; circle(g, e.x + Math.cos(a)*10*s, GROUND - 32*s - 4 + Math.sin(a)*3, 2); g.fill(); }
  }
}
function drawHero(g,T,h,t){
  let x = h.x, y = GROUND + 6 + (h.y || 0);
  if(h.dash > 0) x += Math.sin((1 - h.dash/.3)*Math.PI) * 18;
  if(h.hurt > 0) x -= Math.sin((1 - h.hurt/.5)*Math.PI) * 10;
  const s = h.s || 1.3, INK = T.ink, LW = 2/s;
  const TU = h.tunic || T.tunic, CP = h.cape || T.hood, PL = h.plume || T.banner;
  const walk = h.walking, wk = walk ? t*10 : 0, sl = h.slash, hurt = h.hurt > 0, fierce = sl >= 0 || h.charge;
  const fl = Math.sin(t*3.4)*1.5 + (walk ? Math.sin(wk)*2 : 0);
  g.save();
  g.fillStyle = 'rgba(0,0,0,.25)'; ell(g, x, GROUND + 8 + (h.y || 0), 14*s, 3.5); g.fill();
  if(h.glow && !(h.fall > 0)){                                    // 高級英雄：身後的光環
    const gr = g.createRadialGradient(x, y - 20*s, 2, x, y - 20*s, 36*s);
    gr.addColorStop(0, h.glow); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.globalAlpha = .55 + Math.sin(t*4)*.15; g.fillStyle = gr; circle(g, x, y - 20*s, 36*s); g.fill(); g.globalAlpha = 1;
  }
  g.translate(x, y);
  if(h.fall > 0) g.rotate(-h.fall*1.3);
  g.scale(s, s);
  g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = LW;
  // 腳（跟怪物一樣的兩個墨色橢圓）
  g.fillStyle = INK;
  ell(g, -4.5 + Math.sin(wk)*3, 0, 4.4, 2.5); g.fill();
  ell(g,  4.5 - Math.sin(wk)*3, 0, 4.4, 2.5); g.fill();
  g.translate(0, -Math.abs(Math.sin(wk))*2 - 1 + (walk ? 0 : Math.sin(t*2.4)*.4));
  const H = 30, Wd = 12.5;
  const body = () => { g.beginPath(); g.moveTo(0,-H); g.bezierCurveTo(Wd*1.25,-H, Wd*1.3,-3, Wd*.8,-2); g.quadraticCurveTo(0,1,-Wd*.8,-2); g.bezierCurveTo(-Wd*1.3,-3,-Wd*1.25,-H,0,-H); g.closePath(); };
  // 披風（在身體後面）
  g.beginPath(); g.moveTo(Wd*.4,-H*.8); g.quadraticCurveTo(-Wd*1.2,-H*.85, -Wd*1.7-fl,-H*.05); g.lineTo(-Wd*1.15-fl*.6,-1); g.quadraticCurveTo(-Wd*.6,-H*.2, -Wd*.1,-H*.55); g.closePath();
  g.fillStyle = CP; g.fill(); g.stroke();
  // 背上的小圓盾（勇者、劍士）
  if(!h.weapon || h.weapon === 'sword'){
    const sx = -Wd*.98, sy = -H*.42, sr = Wd*.62;
    g.fillStyle = '#8a5a34'; circle(g,sx,sy,sr); g.fill();
    g.save(); circle(g,sx,sy,sr); g.clip(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1/s;
    for(let k=-2;k<=2;k++){ g.beginPath(); g.moveTo(sx+k*sr*.42, sy-sr); g.lineTo(sx+k*sr*.42, sy+sr); g.stroke(); } g.restore();
    g.strokeStyle = '#5d676c'; g.lineWidth = 2.6/s; circle(g,sx,sy,sr-1.3); g.stroke();
    g.strokeStyle = INK; g.lineWidth = LW*.7; circle(g,sx,sy,sr); g.stroke(); g.lineWidth = LW;
  }
  // 身體：上半是暖米色，下半是上衣
  body(); g.fillStyle = '#efdcbc'; g.fill();
  g.save(); body(); g.clip();
  g.fillStyle = TU; g.fillRect(-Wd*2, -H*.5, Wd*4, H);
  g.fillStyle = '#6b4a2b'; g.fillRect(-Wd*2, -H*.5, Wd*4, 2.6);
  g.fillStyle = PL; g.fillRect(Wd*.05, -H*.5 - .3, 3.2, 3.2);
  g.fillStyle = 'rgba(0,0,0,.14)'; ell(g, -Wd*.9, -H*.4, Wd*.6, H*.75); g.fill();
  g.restore();
  body(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.18)'; ell(g, 1, -H*.68, Wd*.5, H*.12); g.fill();
  // 頭頂：頭盔（勇者有羽飾）或兜帽（弓手）；聖誕週改戴聖誕帽
  if(XMAS){
    g.save(); g.translate(0, -H*.8); g.scale(-1, 1); santaHat(g, Wd*1.02, INK, LW); g.restore();
    if(h.wings){ const fw = Math.sin(t*5)*.08;
      [[-1,1],[1,.75]].forEach(([side,k]) => { g.save(); g.translate(side*Wd*.95, -H*.88); g.scale(side*k, k); g.rotate(-.25 + fw);
        g.fillStyle = h.wings; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(6,-14, 16,-17); g.quadraticCurveTo(13,-10, 15,-8); g.quadraticCurveTo(10,-5, 12,-2); g.quadraticCurveTo(6,0, 0,3); g.closePath(); g.fill(); g.stroke(); g.restore(); }); }
  }else if(h.hood){
    g.beginPath(); g.moveTo(-Wd*1.02,-H*.6); g.quadraticCurveTo(-Wd*1.1,-H*1.02, 0,-H*1.02); g.quadraticCurveTo(Wd*.9,-H*1.02, Wd*1.02,-H*.78);
    g.quadraticCurveTo(Wd*.5,-H*.86, Wd*.1,-H*.84); g.quadraticCurveTo(-Wd*.55,-H*.8,-Wd*.7,-H*.5); g.closePath();
    g.fillStyle = CP; g.fill(); g.stroke();
    g.beginPath(); g.moveTo(-Wd*.6,-H*.98); g.quadraticCurveTo(-Wd*1.3,-H*1.12,-Wd*1.55-fl*.5,-H*.96); g.quadraticCurveTo(-Wd*1.1,-H*.92,-Wd*.9,-H*.86); g.closePath(); g.fill(); g.stroke();
  }else{
    g.beginPath(); g.arc(0,-H*.8, Wd*.94, Math.PI*1.04, Math.PI*1.96); g.closePath();
    g.fillStyle = h.helm || '#9aa4a9'; g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(0,-H*.8, Wd*.72, Math.PI*1.22, Math.PI*1.45); g.lineTo(0,-H*.8); g.closePath(); g.fill();
    g.fillStyle = h.band || '#727d82'; g.fillRect(-Wd*.98,-H*.84,Wd*1.96,H*.075); g.strokeRect(-Wd*.98,-H*.84,Wd*1.96,H*.075);
    if(h.wings){                                                   // 高級英雄：頭盔兩側的小翅膀
      const fw = Math.sin(t*5)*.08;
      [[-1,1],[1,.75]].forEach(([side,k]) => { g.save(); g.translate(side*Wd*.78, -H*.86); g.scale(side*k, k); g.rotate(-.25 + fw);
        g.fillStyle = h.wings; g.beginPath(); g.moveTo(0,0); g.quadraticCurveTo(6,-14, 16,-17); g.quadraticCurveTo(13,-10, 15,-8); g.quadraticCurveTo(10,-5, 12,-2); g.quadraticCurveTo(6,0, 0,3); g.closePath(); g.fill(); g.stroke(); g.restore(); });
    }
    if(h.tower){                                                   // 盾衛：頭盔上的紅色冠
      g.fillStyle = PL; g.beginPath(); g.moveTo(-Wd*.5,-H*.8-Wd*.82); g.quadraticCurveTo(0,-H*.8-Wd*1.35, Wd*.5,-H*.8-Wd*.82); g.closePath(); g.fill(); g.stroke();
    }else if(!h.wings){                                            // 羽飾往後飄
      g.fillStyle = PL; g.beginPath(); g.moveTo(Wd*.05,-H*.8-Wd*.9); g.quadraticCurveTo(-Wd*.5,-H*1.32, -Wd*1.35-fl*.6,-H*1.1);
      g.quadraticCurveTo(-Wd*.8,-H*1.08, -Wd*1.05-fl*.5,-H*.94); g.quadraticCurveTo(-Wd*.45,-H*1, -Wd*.15,-H*.8-Wd*.75); g.closePath(); g.fill(); g.stroke();
    }
  }
  // 眼睛（看向右邊）、眉毛、嘴巴
  const ey = -H*.58, ex = Wd*.32;
  [[ex-4,3.2],[ex+4,3.5]].forEach(([cx,rr]) => {
    g.fillStyle = '#f4efe2'; ell(g,cx,ey,rr,rr*1.12); g.fill(); g.lineWidth = 1.2/s; g.stroke();
    if(hurt){ g.lineWidth = 1.2/s; g.beginPath(); g.moveTo(cx-1.6,ey-1.6); g.lineTo(cx+1.6,ey+1.6); g.moveTo(cx+1.6,ey-1.6); g.lineTo(cx-1.6,ey+1.6); g.stroke(); }
    else { g.fillStyle = INK; circle(g,cx+1.1,ey+.3,1.7); g.fill(); g.fillStyle = '#fff'; circle(g,cx+1.6,ey-.4,.5); g.fill(); }
  });
  g.lineWidth = 1.5/s; g.beginPath();
  if(fierce){ g.moveTo(ex-7,ey-5.8); g.lineTo(ex-1.5,ey-3.8); g.moveTo(ex+1.5,ey-3.8); g.lineTo(ex+7.5,ey-5.4); }
  else { g.moveTo(ex-6.5,ey-5); g.quadraticCurveTo(ex-4,ey-6.2,ex-1.5,ey-5); g.moveTo(ex+1.5,ey-5.2); g.quadraticCurveTo(ex+4.5,ey-6.4,ex+7,ey-5.2); }
  g.stroke();
  g.fillStyle = 'rgba(224,128,110,.45)'; ell(g, ex+7.4, ey+3.6, 2, 1.1); g.fill();
  g.lineWidth = 1.3/s;
  if(fierce || hurt){ g.fillStyle = '#7a2b2b'; g.beginPath(); g.ellipse(ex+1.5,-H*.36,1.8,1.4,0,0,Math.PI*2); g.fill(); g.stroke(); }
  else { g.beginPath(); g.moveTo(ex-.6,-H*.37); g.quadraticCurveTo(ex+1.6,-H*.32,ex+3.6,-H*.38); g.stroke(); }
  g.lineWidth = LW;
  // 武器（前手）
  let a = -.5 + Math.sin(t*2.4)*.05;
  if(walk) a = -.4 + Math.sin(wk)*.12;
  if(sl >= 0){
    if(sl < .07) a = -.5 + (sl/.07)*(-2.2 + .5);
    else if(sl < .17) a = -2.2 + ((sl-.07)/.1)*3.1;
    else a = .9 - ((sl-.17)/.15)*1.4;
  }
  if(h.charge) a = -1.25 + Math.sin(t*26)*.04;
  g.save(); g.translate(Wd*.95, -H*.42);
  if(sl >= .07 && sl < .24 && (!h.weapon || h.weapon === 'sword')){
    const a1 = Math.min(a, .9);
    g.fillStyle = 'rgba(255,248,225,.6)'; g.beginPath(); g.arc(0,0,28,-2.2,a1); g.arc(0,0,17,a1,-2.2,true); g.closePath(); g.fill();
  }
  if(h.weapon === 'bow'){
    g.rotate(-.12);
    const pull = sl >= 0 && sl < .2 ? Math.sin(sl/.2*Math.PI)*5 : 0;
    g.strokeStyle = h.bowCol || '#7a5634'; if(h.bladeGlow){ g.shadowColor = h.bladeGlow; g.shadowBlur = 10; } g.lineWidth = 3/s; g.beginPath(); g.arc(-2,0,12,-1.2,1.2); g.stroke(); g.shadowBlur = 0;
    g.strokeStyle = INK; g.lineWidth = 1/s; g.beginPath(); g.arc(-2,0,13.4,-1.2,1.2); g.stroke();
    const bx = -2 + Math.cos(1.2)*12, by = Math.sin(1.2)*12;
    g.strokeStyle = '#efe7d3'; g.lineWidth = .8/s; g.beginPath(); g.moveTo(bx,-by); g.lineTo(-1 - pull,0); g.lineTo(bx,by); g.stroke();
    if(sl < .2){ g.strokeStyle = h.bladeGlow || '#5b4026'; g.lineWidth = 1.4/s; g.beginPath(); g.moveTo(-1 - pull,0); g.lineTo(14,0); g.stroke(); g.fillStyle = INK; g.beginPath(); g.moveTo(16.5,0); g.lineTo(13,-2); g.lineTo(13,2); g.closePath(); g.fill(); }
    g.fillStyle = '#efdcbc'; g.strokeStyle = INK; g.lineWidth = LW*.7; circle(g,-1,0,2.6); g.fill(); g.stroke();
  }else if(h.weapon === 'spear'){
    g.rotate(a + .35);
    g.fillStyle = '#7a5634'; g.fillRect(-10,-1.3,40,2.6); g.lineWidth = 1.2/s; g.strokeRect(-10,-1.3,40,2.6);
    if(h.bladeGlow){ g.shadowColor = h.bladeGlow; g.shadowBlur = 12; } g.fillStyle = h.blade || '#d6dcdf'; g.beginPath(); g.moveTo(29,-3.4); g.lineTo(38,0); g.lineTo(29,3.4); g.closePath(); g.fill(); g.shadowBlur = 0; g.stroke();
    g.fillStyle = '#efdcbc'; g.lineWidth = LW*.7; circle(g,0,0,2.6); g.fill(); g.stroke();
  }else{
    g.rotate(a);
    if(h.sword) drawSword(g, h.sword, t); else {
    g.fillStyle = '#7a5634'; g.fillRect(-1,-1.6,6,3.2); g.lineWidth = 1.2/s; g.strokeRect(-1,-1.6,6,3.2);
    g.fillStyle = '#c9932e'; g.beginPath(); g.roundRect(5,-4.4,2.6,8.8,1.2); g.fill(); g.stroke();
    if(h.charge || h.bladeGlow){ g.shadowColor = h.bladeGlow || '#f2c45a'; g.shadowBlur = 14; }
    g.fillStyle = h.charge ? '#fff3c4' : h.blade || '#dde3e6'; g.beginPath(); g.moveTo(7.6,-2.2); g.lineTo(24,-2.2); g.lineTo(28.5,0); g.lineTo(24,2.2); g.lineTo(7.6,2.2); g.closePath(); g.fill(); g.shadowBlur = 0; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(9,-1.4,13,1); }
    g.strokeStyle = INK;
    g.fillStyle = '#efdcbc'; g.lineWidth = LW*.7; circle(g,1,0,2.6); g.fill(); g.stroke();
  }
  g.restore();
  // 盾衛：前面的大木盾（跟盾甲兵的盾同一種畫法）
  if(h.tower){
    const sx = Wd*1.05, sy = -H*.4, sr = Wd*.85;
    g.fillStyle = h.shieldCol || '#4f6f86'; circle(g,sx,sy,sr); g.fill();
    g.strokeStyle = h.trim || '#c9932e'; g.lineWidth = 2.4/s; circle(g,sx,sy,sr-1.4); g.stroke();
    g.strokeStyle = INK; g.lineWidth = LW*.75; circle(g,sx,sy,sr); g.stroke();
    g.fillStyle = '#c9932e'; g.beginPath(); g.moveTo(sx,sy-4); g.lineTo(sx+3,sy); g.lineTo(sx,sy+4); g.lineTo(sx-3,sy); g.closePath(); g.fill(); g.stroke();
  }
  // 受傷：跟怪物一樣整個閃白
  if(hurt){ g.globalAlpha = Math.min(1, h.hurt/.2)*.55; g.fillStyle = '#fff'; body(); g.fill(); g.globalAlpha = 1; }
  g.restore();
}


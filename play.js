/* The game: read what a word means and tap the right word. Its door opens and the knight has the energy to run on, over and under things, to the next door.
   That is the only kind of question. The words are in unit1.js, unit2.js ... The street itself is in run.js. */
{
const $=q=>document.querySelector(q), panel=$('#panel'), c=CASE;
// Chinese: always written into the page, hidden by the class "en" on the body
const zh=t=>`<p class="zh" lang="zh-Hant-TW">${t}</p>`, Z=t=>`<span class="zh" lang="zh-Hant-TW">${t}</span>`, B=(e,t)=>`${e} <span class="zi" lang="zh-Hant-TW">${t}</span>`;
const word=w=>c.list.find(x=>x.w===w), ALL=c.list.length, NEW=!UNITS.some(u=>Progress.stars(u.n));
// view: intro, ask (a question), run, end
let S={view:'intro',en:Progress.en(),miss:0,out:0,coins:0,done:0,queue:[],no:[],msg:''}, leave=false, busy=false;
const bad=()=>S.miss+2*S.out, score=()=>bad()<=3?3:bad()<=7?2:1, stars=()=>`<p class="stars" role="img" aria-label="${score()} of 3 stars">${'★'.repeat(score())}<span>${'★'.repeat(3-score())}</span></p>`;
const KIND={};for(const k of['a','v'])c[k].split(' ').forEach(w=>KIND[w]=k);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
// three words of the same kind, none too close to the right one
const three=w=>{const k=KIND[w]||'n',all=shuffle(c.list.map(x=>x.w).filter(x=>x!==w&&!c.close.some(g=>g.includes(w)&&g.includes(x)))),same=all.filter(x=>(KIND[x]||'n')===k);return shuffle([w,...[...same,...all.filter(x=>!same.includes(x))].slice(0,2)])};
function ready(){S.queue=shuffle(c.list.map(w=>w.w));S.w=S.queue.shift();S.opts=three(S.w);Run.first(S.opts);draw()}
function ask(){Object.assign(S,{view:'ask',no:[],msg:''});draw()}
function answer(o){const i=S.opts.indexOf(o);busy=true;
  if(o!==S.w){S.miss++;S.no.push(o);S.msg=`<b>Not “${o}”. Try again!</b>`+Z(`${o} 是「${word(o).zh}」，再選一次！`);draw();return Run.door(i,false,()=>{busy=false;draw()})}
  S.done++;S.yes=o;S.msg='';draw();
  Run.door(i,true,()=>{busy=false;const w=S.w;S.view='run';S.yes=null;S.say=`<b>${w}</b>${Z(word(w).zh)}`;
    S.w=S.queue.shift();S.opts=S.w&&three(S.w);
    if(S.w)Run.next(S.done===1&&NEW?84:78,S.opts,{lesson:S.done===1&&NEW,level:S.done,stop:ask});
    else Run.next(74,null,{level:-1,stop:finish});
    draw();clearTimeout(S.t);S.t=setTimeout(()=>{S.say='';draw()},2600)})}
function finish(){S.paid=Progress.finish(UNIT,score(),S.coins);S.view='end';Run.cheer();draw()}
// the first time he bumps into something the boss is right behind him; the second time he is caught
window.onHit=n=>{document.body.classList.toggle('near',n===1);clearTimeout(S.t);$('#teach').hidden=true;
  if(n===1){S.say=`<b>He’s right behind you!</b>${Z('快被抓到了！再撞一次就出局！')}`;draw();S.t=setTimeout(()=>{S.say='';draw()},2600)}
  else{S.out++;S.say='';busy=true;setTimeout(()=>{busy=false;S.view='out';draw()},900)}};
window.onCoin=()=>{S.coins++;const e=$('#coins');e.lastChild.textContent=S.coins;e.classList.remove('pop');void e.offsetWidth;e.classList.add('pop')};
window.onEnergy=k=>$('#energy i').style.width=k*100+'%';
const TEACH={up:['Swipe up to jump!','往上滑，跳過去！','M32 52C31 38 33 24 32 10M18 25C23 21 28 15 32 10C36 15 41 20 46 24'],down:['Swipe down to slide!','往下滑，從下面滑過去！','M32 10C33 24 31 38 32 54M18 39C23 43 28 49 32 54C36 49 41 44 46 40'],side:['Swipe left or right!','往左或往右滑，換一條路！','M8 32C24 31 40 33 56 32M20 20C16 25 12 28 8 32C12 36 16 40 20 44M44 20C48 25 52 28 56 32C52 36 48 40 44 44']};
window.onTeach=a=>{const e=$('#teach');e.hidden=!a;if(a){const t=TEACH[a];e.innerHTML=`<svg class="${a}" viewBox="0 0 64 64" aria-hidden="true"><path d="${t[2]}"/></svg><p>${t[0]}${Z(t[1])}</p>`}};

/* ---------- the panel ---------- */
const list=ws=>`<div class="words">${ws.map(w=>`<p><b>${w.w}</b> [${w.ipa}] ${B('',w.zh)}<br>${w.ex}${Z(w.exZh)}</p>`).join('')}</div>`;
function html(){
  if(leave)return `<h2>Stop running?</h2><p>You will have to start again.</p>${zh('要離開嗎？下次要從頭開始喔！')}<div class="opts"><button class="go" data-stay>${B('Stay','留下來')}</button><button data-home>${B('Leave','離開')}</button></div>`;
  if(S.view==='intro')return `<p class="level">${c.level||''}</p><h2>${c.title}</h2><p>${c.intro[0]}</p>${zh(c.intro[1])}<ol class="how"><li>Tap the right word. Its door opens!${Z('點對單字，門就會打開！')}</li><li>Swipe to jump, slide and change lanes.${Z('用手指滑：往上跳、往下滑行、往左右換路。')}</li><li>The boss is after you! Bump into things twice and you’re out.${Z('魔王在後面追！撞到兩次就出局。')}</li></ol><div class="opts"><button class="go" data-start>${B('Start','開始')}</button><button data-lang>${S.en?'顯示中文說明':'English only'}</button></div>`;
  if(S.view==='ask'){const w=word(S.w);return `<p class="def">${w.def}</p>${zh(w.defZh)}${S.msg?`<p class="said">${S.msg}</p>`:''}<div class="opts doors">${S.opts.map((o,i)=>`<button class="d${i}${S.yes===o?' yes':''}" data-door="${o}" ${S.no.includes(o)?'disabled':''}>${o}</button>`).join('')}</div>`}
  if(S.view==='out')return `<h2>Caught! You’re out!${Z('被抓到了，出局！')}</h2><p>You have ${S.done} of ${ALL} words. Try again from here!</p>${zh(`已經答對 ${S.done} 個單字了，從這裡再試一次吧！`)}<div class="opts"><button class="go" data-retry>${B('Try again','再試一次')}</button><button data-home>${B('Leave','離開')}</button></div>`;
  if(S.view==='end')return `<h2>${c.end[0]}${Z(c.end[1])}</h2>${stars()}<p class="paid"><i class="coin" aria-hidden="true">★</i>+${S.paid} points${Z(`拿到 ${S.paid} 點！回偵探社的道具店買東西吧。`)}</p><div class="opts"><button class="go" data-home>${B('Back to your agency','回到偵探社')}</button><button data-again>${B('Run again','再跑一次')}</button></div><h2 style="margin-top:20px">Your words${Z('這一關的單字')}</h2>${list(c.list)}`;
  return ''}
let shown='';
function draw(){document.body.classList.toggle('en',!!S.en);document.body.classList.toggle('moving',S.view==='run');const k=S.view+leave,t=html();panel.hidden=!t;panel.className=leave?'':S.view;if(t!==shown){panel.innerHTML=t;shown=t}
  $('h1').textContent=c.title;const play=S.view==='ask'||S.view==='run';$('#count').hidden=$('#coins').hidden=!play;$('#energy').hidden=S.view!=='run';$('#count').textContent=`${S.done}/${ALL}`;$('#coins').lastChild.textContent=S.coins;
  $('#say').hidden=!(S.view==='run'&&S.say&&!leave);$('#say').innerHTML=S.say||'';cover()}
function cover(){const h=$('header').getBoundingClientRect().bottom;document.body.style.setProperty('--top',h+8+'px');window.Run?.cover(panel.hidden||S.view==='run'?-innerHeight*(innerWidth<innerHeight?.14:.05):Math.min(panel.offsetHeight+10,innerHeight*.6),S.view==='run'?0:h)}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||busy)return;const d=b.dataset;
  if('door' in d)answer(d.door);
  else if('start' in d){Run.turn();ask()}
  else if('lang' in d){S.en=!S.en;Progress.lang(S.en);draw()}
  else if(b.id==='board'||'home' in d){if(S.view==='end'||S.view==='intro'||S.view==='out'||leave)return location.href='./';leave=true;Run.pause(true);draw()}
  else if('retry' in d){S.view='run';draw();Run.again()}
  else if('stay' in d){leave=false;Run.pause(false);draw()}
  else if('again' in d)location.reload()});
addEventListener('resize',cover);window.onRunReady=ready;
}

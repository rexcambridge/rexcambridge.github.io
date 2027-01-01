/* The game: word ghosts hide in a dark room. Tap a ghost, read what its word means, tap the right word. Catch them all.
   That is the only kind of question. The words are in unit1.js, unit2.js ... The room itself is in room.js. */
{
const $=q=>document.querySelector(q), panel=$('#panel'), c=CASE;
// Chinese: always written into the page, hidden by the class "en" on the body
const zh=t=>`<p class="zh" lang="zh-Hant-TW">${t}</p>`, Z=t=>`<span class="zh" lang="zh-Hant-TW">${t}</span>`, B=(e,t)=>`${e} <span class="zi" lang="zh-Hant-TW">${t}</span>`;
const word=w=>c.list.find(x=>x.w===w), mean=w=>`${w} 是「${word(w).zh}」`, ALL=c.list.length;
// view: intro, room, ghost (a question), end. g: the words of the three ghosts that are out now
let S={view:'intro',en:Progress.en(),miss:0,caught:[],queue:[],g:[null,null,null],msg:''}, album=false, leave=false, busy=false;
const score=()=>S.miss<=3?3:S.miss<=7?2:1, stars=()=>`<p class="stars" role="img" aria-label="${score()} of 3 stars">${'★'.repeat(score())}<span>${'★'.repeat(3-score())}</span></p>`;

/* ---------- ghosts and questions ---------- */
const KIND={}; for(const k of['a','v'])c[k].split(' ').forEach(w=>KIND[w]=k);
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const refill=()=>S.g.forEach((w,i)=>{if(!w&&S.queue.length){S.g[i]=S.queue.shift();Room.ghost(i)}});
function start(){S.queue=shuffle(c.list.map(w=>w.w));refill();room()}
function room(msg=''){Object.assign(S,{view:'room',msg});draw()}
function meet(i){const w=S.g[i],k=KIND[w]||'n',all=shuffle(c.list.map(x=>x.w).filter(x=>x!==w&&!c.close.some(g=>g.includes(w)&&g.includes(x)))),same=all.filter(x=>(KIND[x]||'n')===k);
  Object.assign(S,{view:'ghost',gi:i,msg:'',opts:shuffle([w,...[...same,...all.filter(x=>!same.includes(x))].slice(0,3)])});draw()}
function answer(o){const i=S.gi,w=S.g[i];busy=true;S.g[i]=null;
  if(o===w){S.caught.push(w);room(`<b>You caught “${w}”!</b>`+Z(`抓到了！${mean(w)}。`));
    Room.suck(i,()=>{busy=false;$('#jar').classList.remove('pop');void $('#jar').offsetWidth;$('#jar').classList.add('pop');refill();S.caught.length===ALL?finish():draw()})}
  else{S.miss++;S.queue.splice(Math.min(3,S.queue.length),0,w);room(`<b>Not “${o}”. It was “${w}”.</b> The ghost will come back!`+Z(`${mean(o)}，答案是 ${w}「${word(w).zh}」。小鬼溜走了，等一下還會回來喔！`));
    Room.flee(i,()=>{busy=false;S.g[i]=S.queue.shift();draw()})}}
function finish(){S.paid=Progress.finish(UNIT,score(),ALL);S.view='out';S.msg='<b>You caught them all!</b>'+Z('全部抓到了！');draw();Room.lights();Room.look('exit');Room.openExit(()=>{S.view='end';draw()})}

/* ---------- the red sign shows the nearest ghost ---------- */
const roam=()=>S.view==='room'&&!album&&!leave, stage=()=>roam()||S.view==='ghost'&&!album&&!leave, wide=()=>innerWidth>=820;
window.canWalk=()=>roam()&&!busy;
window.onRoomTap=n=>{if(n.startsWith('ghost')&&canWalk()&&S.g[+n[5]])meet(+n[5])};
const target=()=>{const i=Room.ghostAny();return i<0?null:'ghost'+i};
function point(){
  const p=$('#point'),way=$('#way'),t=window.Room&&canWalk()&&target();if(!t){p.hidden=way.hidden=true;return}
  const {x,y}=Room.at(t),W=innerWidth-(wide()?444:0),top=wide()?70:panel.getBoundingClientRect().bottom,left=x<30,seen=!left&&x<W-30;
  p.hidden=!seen;way.hidden=seen;
  p.style.transform=`translate(${Math.max(40,Math.min(W-40,x))}px,${Math.max(top+58,y-46)}px)`;p.firstChild.textContent=S.en?'Tap!':'點我';
  if(!seen){way.className=left?'':'r';way.style.top=(top+(innerHeight-60-top)*.5)+'px';way.style.right=left?'':(wide()?'458px':'10px');way.lastElementChild.textContent=S.en?(left?'Go left':'Go right'):(left?'往左走':'往右走')}}
window.onRoomFrame=()=>point();

/* ---------- the panel ---------- */
const LANG=()=>`<button data-lang>${S.en?'顯示中文說明':'English only'}</button>`;
const list=ws=>`<div class="words">${ws.map(w=>`<p><b>${w.w}</b> [${w.ipa}] ${B('',w.zh)}<br>${w.ex}${Z(w.exZh)}</p>`).join('')}</div>`;
function html(){
  if(leave)return `<h2>Leave this room?</h2><p>You will have to start it again.</p>${zh('要離開嗎？下次要從頭開始喔！')}<div class="opts"><button class="go" data-stay>${B('Stay','留下來')}</button><button data-home>${B('Leave','離開')}</button></div>`;
  if(album)return `<h2>Ghost jar</h2><p class="next">${S.caught.length} of ${ALL} words</p>${zh('抓到的單字都會收在這裡。')}${list(c.list.filter(w=>S.caught.includes(w.w)))}<div class="opts stick"><button class="go" data-jar>${B('Close','關閉')}</button></div>`;
  if(S.view==='intro')return `<h2>${c.title}</h2><p>${c.intro[0]}</p>${zh(c.intro[1])}<ol class="how"><li>Tap a ghost.${Z('點一下小鬼。')}</li><li>Read what its word means.${Z('看看牠的單字是什麼意思。')}</li><li>Tap the right word to catch it!${Z('點對單字，就能抓到牠！')}</li></ol><div class="opts stick"><button class="go" data-start>${B('Start','開始')}</button>${LANG()}</div>`;
  if(S.view==='ghost'){const w=word(S.g[S.gi]);return `<p class="def">${w.def}</p>${zh(w.defZh)}<div class="opts four">${S.opts.map(o=>`<button data-boo="${o}">${o}</button>`).join('')}</div>`}
  if(S.view==='end')return `<h2>Well done!</h2>${stars()}<p class="paid"><i class="coin" aria-hidden="true">★</i>+${S.paid} points${Z(`拿到 ${S.paid} 點！回偵探社的道具店買東西吧。`)}</p><div class="opts"><button class="go" data-home>${B('Back to your agency','回到偵探社')}</button><button data-again>${B('Play again','再玩一次')}</button></div><h2 style="margin-top:20px">Your words${Z('這一關的單字')}</h2>${list(c.list)}`;
  return S.msg?`<p class="said">${S.msg}</p>`:`<p class="next">Tap a ghost!</p>${zh('點一隻小鬼吧！')}`}
let shown='';
function draw(){
  document.body.classList.toggle('en',!!S.en);panel.classList.toggle('tall',S.view==='intro'||S.view==='end');
  const k=S.view+album+leave+S.gi, top=k===shown?panel.scrollTop:0; shown=k; panel.innerHTML=html(); panel.scrollTop=top;
  $('h1').textContent=c.title; $('#count').hidden=S.view==='intro'||S.view==='end'; $('#count').textContent=`${S.caught.length}/${ALL}`;
  $('#pads').hidden=!roam(); $('#jar b').textContent=S.caught.length; $('#jar').setAttribute('aria-label',`Ghost jar: ${S.caught.length} words`); $('#jar').style.setProperty('--full',S.caught.length/ALL);
  cover(); point()}
function cover(){const m=stage(),h=$('header').getBoundingClientRect().bottom;document.body.classList.toggle('roam',m);document.body.style.setProperty('--top',h+8+'px');
  if(!canWalk())window.Room?.stop();
  // the height of a message and of a question differ: the picture stays where it is
  if(wide())window.Room?.cover(444,0,h);else window.Room?.cover(0,m?20:panel.offsetHeight+10,m?h+200:h)}

document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||busy)return;const d=b.dataset;
  if('boo' in d)answer(d.boo);
  else if('start' in d)start();
  else if(b.id==='jar'||'jar' in d){album=!album;draw()}
  else if(b.id==='way'){const n=target();n&&Room.goTo(n)}
  else if('lang' in d){S.en=!S.en;Progress.lang(S.en);draw()}
  else if(b.id==='board'||'home' in d){if(S.view==='end'||S.view==='intro'||leave)return location.href='./';leave=true;album=false;draw()}
  else if('stay' in d){leave=false;draw()}
  else if('again' in d)location.reload()});
addEventListener('resize',cover);
window.onRoomReady=draw;
}

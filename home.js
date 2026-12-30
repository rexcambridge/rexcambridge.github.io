/* The case board (home page) and what the player has finished.
   The address decides what opens: "/" is the board, "/?unit=2" is a case.  "?all" on the board opens every case (for teachers).
   To add a unit: write unitN.js, roomN.js and texturesN.js, make img/caseN.webp, and give it a line here. */
const UNITS=[
  {n:1,title:'The Birthday Present',name:'People and Relationships',zh:'人物與人際關係',files:['unit1.js','room1.js']},
  {n:2,title:'The Lucky Star',name:'Feelings and Emotions',zh:'情緒與感受',files:['textures2.js','unit2.js','room2.js']},
  {n:3}]; // no title yet: "coming soon"
const V_='?v=7';
const Progress=(()=>{
  // kept on this device only; when the browser doesn't allow it, for as long as the page is open
  const K='cambridge-room',mem={};let d={stars:{},en:false};try{d={...d,...JSON.parse(localStorage.getItem(K)||'{}')}}catch(e){}
  const keep=()=>{try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}};
  const params=new URLSearchParams(location.search);let all=params.has('all');try{if(all)sessionStorage.setItem(K,'all');all=all||sessionStorage.getItem(K)==='all'}catch(e){}
  return {stars:n=>d.stars[n]||0,save(n,s){d.stars[n]=Math.max(s,d.stars[n]||0);keep()},en:()=>!!d.en,lang(en){d.en=!!en;keep()},open:n=>all||n===1||!!d.stars[n-1],unit:+params.get('unit')||0}})();
const UNIT=UNITS.some(u=>u.n===Progress.unit&&u.title)&&Progress.open(Progress.unit)?Progress.unit:0;
if(UNIT){
  // one after the other, in this order
  const u=UNITS.find(u=>u.n===UNIT);
  for(const f of['three.min.js','textures.js','fox.js','ghosts.js',...u.files,'play.js','room.js']){const s=document.createElement('script');s.src=f+(/^(three|textures\.|fox|ghosts)/.test(f)?'':V_);s.async=false;document.body.append(s)}
}else{
  const home=document.querySelector('#home');document.body.classList.add('board');home.hidden=false;
  const Z=t=>`<span class="zh" lang="zh-Hant-TW">${t}</span>`,stars=n=>`<span class="stars" role="img" aria-label="${n} of 3 stars">${'★'.repeat(n)}<span>${'★'.repeat(3-n)}</span></span>`;
  const next=UNITS.find(u=>u.title&&!Progress.stars(u.n)&&Progress.open(u.n));
  const pin='<i class="pin"></i>';
  const card=u=>{
    if(!u.title)return `<li><div class="case soon">${pin}<div class="pic"><b>?</b></div><h2>Case ${u.n}</h2><p>Coming soon${Z('新案子準備中')}</p></div></li>`;
    const pic=`<div class="pic"><img src="img/case${u.n}.webp" alt="" width="640" height="440">`;
    if(!Progress.open(u.n))return `<li><div class="case shut">${pin}${pic}<img class="lock" src="img/lock.webp" alt=""></div><h2>Case ${u.n}</h2><p>Finish Case ${u.n-1} to open this one.${Z(`先破解第 ${u.n-1} 個案子，才能打開這一關。`)}</p></div></li>`;
    const won=Progress.stars(u.n);
    return `<li><a class="case ${u===next?'now':''}" href="?unit=${u.n}">${pin}${pic}</div><h2>${u.title}</h2><p>Case ${u.n}: ${u.name}${Z(u.zh)}</p>${won?stars(won):`<span class="play">${u===next&&u.n>1?'New case!':'Start'}</span>`}</a></li>`};
  const draw=()=>{const en=Progress.en();document.body.classList.toggle('en',en);
    home.innerHTML=`<div class="top"><img class="fox" src="img/fox.webp" alt="" width="230" height="314"><div class="sign"><h1>Cambridge Room</h1><p>Find the clues, get out of the room and catch the liar!${Z('找線索、逃出房間，再抓出說謊的人！破完一個案子，下一個才會打開。')}</p><button data-en>${en?'顯示中文說明':'English only'}</button></div></div><div class="wall"><svg class="yarn" aria-hidden="true"><path class="sh"/><path/></svg><ol>${UNITS.map(card).join('')}</ol></div>`;
    home.querySelector('[data-en]').onclick=()=>{Progress.lang(!Progress.en());draw()};string()};
  // red yarn from pin to pin
  const string=()=>{const w=home.querySelector('.wall').getBoundingClientRect(),p=[...home.querySelectorAll('.pin')].map(i=>{const b=i.getBoundingClientRect();return[b.left+b.width/2-w.left,b.top+b.height/2-w.top]});
    const d=p.slice(1).map((b,i)=>{const a=p[i];return `M${a}Q${(a[0]+b[0])/2},${(a[1]+b[1])/2+34} ${b}`}).join('');home.querySelectorAll('.yarn path').forEach(e=>e.setAttribute('d',d))};
  draw();addEventListener('resize',string);home.querySelectorAll('.pic img').forEach(i=>i.complete||(i.onload=string));document.fonts?.ready.then(string);
  addEventListener('pageshow',e=>e.persisted&&location.reload())}

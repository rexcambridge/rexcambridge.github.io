/* The home page: the detective's agency, its shop and the cases. Also what the player has finished, and the points.
   The address decides what opens: "/" is the agency, "/?unit=2" is a case.  "?all" there opens every case and gives 999 points (for teachers).
   To add a unit: write unitN.js, roomN.js and texturesN.js, make img/caseN.webp, and give it a line here. */
const UNITS=[
  {n:1,title:'The Birthday Present',name:'People and Relationships',zh:'人物與人際關係',files:['unit1.js','room1.js']},
  {n:2,title:'The Lucky Star',name:'Feelings and Emotions',zh:'情緒與感受',files:['textures2.js','unit2.js','room2.js']},
  {n:3}]; // no title yet: "coming soon"
const V_='?v=8';
/* ---------- what the player has: kept on this device only ---------- */
const Progress=(()=>{
  const params=new URLSearchParams(location.search);let all=params.has('all');try{if(all)sessionStorage.setItem('cambridge-room','all');all=all||sessionStorage.getItem('cambridge-room')==='all'}catch(e){}
  // "?all" has its own record with a lot of points, so a teacher who looks round doesn't change a child's record
  const K=all?'cambridge-room-teacher':'cambridge-room';let old=null;try{old=JSON.parse(localStorage.getItem(K)||'null')}catch(e){}
  const d={stars:{},en:false,own:[],wear:[],name:'',...old};
  d.points??=all?999:Object.values(d.stars).reduce((n,s)=>n+30+10*s,0);
  const keep=()=>{try{localStorage.setItem(K,JSON.stringify(d))}catch(e){}};
  return {stars:n=>d.stars[n]||0,en:()=>!!d.en,lang(en){d.en=!!en;keep()},open:n=>all||n===1||!!d.stars[n-1],unit:+params.get('unit')||0,
    // a case is closed: 30 points, 10 for each star and 2 for each ghost in the jar. Playing a case again gives points too
    finish(n,s,ghosts){const p=30+10*s+2*ghosts;d.stars[n]=Math.max(s,d.stars[n]||0);d.points+=p;keep();return p},
    points:()=>d.points,has:i=>d.own.includes(i),wears:i=>d.wear.includes(i),name:()=>d.name,call(n){d.name=n.trim().slice(0,14);keep()},
    buy(it){if(d.points<it.price||d.own.includes(it.id))return false;d.points-=it.price;d.own.push(it.id);if(it.fox)this.wear(it,true);keep();return true},
    wear(it,on){d.wear=d.wear.filter(i=>i!==it.id&&!(on&&it.coat&&ITEMS.find(x=>x.id===i)?.coat));if(on)d.wear.push(it.id);keep()}}})();
/* ---------- the shop. at: [left, top, width] in the picture of the office (1200 x 800), in the order they are drawn ---------- */
const ITEMS=[
  {id:'map',en:'World map',zh:'世界地圖',price:60,at:[588,196,264]},
  {id:'shelf',en:'Bookcase',zh:'書櫃',price:90,at:[362,196,190]},
  {id:'lamp',en:'Desk lamp',zh:'檯燈',price:40,at:[790,350,96]},
  {id:'globe',en:'Globe',zh:'地球儀',price:50,at:[566,360,92]},
  {id:'chair',en:'Armchair',zh:'單人沙發',price:80,at:[70,400,240]},
  {id:'plant',en:'Plant',zh:'盆栽',price:30,at:[1034,440,166]},
  {id:'rug',en:'Fingerprint rug',zh:'指紋地毯',price:50,at:[330,650,560]},
  {id:'cat',en:'Office cat',zh:'偵探社的貓',price:120,at:[700,650,130]},
  // for the fox. scarf and torch are drawn on his picture (760 x 1036); a coat is his own coat in another colour
  {id:'scarf',en:'Red scarf',zh:'紅圍巾',price:40,fox:1},
  {id:'coatB',en:'Blue coat',zh:'藍色風衣',price:80,fox:1,coat:[72,130,184]},
  {id:'coatG',en:'Green coat',zh:'綠色風衣',price:80,fox:1,coat:[86,150,102]},
  {id:'torch2',en:'Big torch',zh:'超亮手電筒',price:100,fox:1,note:['It lights up more of the room.','照得更亮、更遠。']}];
const Fox={
  pic:src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src}),
  // puts what he wears on a picture of him; back: seen from behind
  async dress(img,back=false){
    const on=ITEMS.filter(i=>i.fox&&Progress.wears(i.id));if(!on.length)return img;
    const c=document.createElement('canvas');c.width=img.width;c.height=img.height;const x=c.getContext('2d',{willReadFrequently:true}),k=img.width/760;x.drawImage(img,0,0);
    const coat=on.find(i=>i.coat)?.coat;
    if(coat){const p=x.getImageData(0,0,c.width,c.height),d=p.data;
      for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2];if(!d[i+3]||r<=g||g<=b)continue;const s=(r-b)/r,hue=60*(g-b)/(r-b);
        if(s>.2&&s<.63&&hue>29&&hue<51){const l=g/158;d[i]=coat[0]*l;d[i+1]=coat[1]*l;d[i+2]=coat[2]*l}}
      x.putImageData(p,0,0)}
    const put=async(n,a,b,w)=>{const o=await this.pic(`img/agency/${n}.webp`);x.drawImage(o,a*k,b*k,w*k,w*k*o.height/o.width)};
    if(Progress.wears('scarf'))await put(back?'scarfB':'scarf',240,420,280);
    if(Progress.wears('torch2')&&!back)await put('torch2',-4,536,200);
    return c}};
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
  const B=(e,t)=>`${e} <span class="zi" lang="zh-Hant-TW">${t}</span>`,coin='<i class="coin" aria-hidden="true">★</i>';
  const esc=t=>t.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),agency=()=>esc(Progress.name()||'Fox')+' Detective Agency';
  let shop=false,naming=false,msg='';
  const pic=(n,[x,y,w],cls='')=>`<img class="${cls}" src="img/agency/${n}.webp" alt="" style="left:${x/12}%;top:${y/8}%;width:${w/12}%">`;
  const office=()=>`<div class="office">${pic('office',[0,0,1200])}<b class="plate">${agency()}</b>${ITEMS.filter(i=>i.at&&(i.id==='map'||i.id==='shelf'||i.id==='rug')&&Progress.has(i.id)).map(i=>pic(i.id,i.at)).join('')}${pic('desk',[540,380,350])}${ITEMS.filter(i=>i.at&&!['map','shelf','rug'].includes(i.id)&&Progress.has(i.id)&&i.id!=='cat').map(i=>pic(i.id,i.at)).join('')}<canvas id="me" width="760" height="1036" style="left:27.5%;top:46.5%;width:24.2%"></canvas>${Progress.has('cat')?pic('cat',ITEMS.find(i=>i.id==='cat').at):''}</div>`;
  const thing=i=>{const own=Progress.has(i.id),less=i.price-Progress.points(),on=Progress.wears(i.id);
    return `<li><div class="show"><img src="img/agency/${i.id}.webp" alt=""></div><b>${i.en}</b>${Z(i.zh)}${i.note?`<small>${i.note[0]}${Z(i.note[1])}</small>`:''}${own?(i.fox?`<button data-wear="${i.id}" class="${on?'on':''}">${on?B('Take off','脫掉'):B('Put on','穿上')}</button>`:`<span class="mine">${B('In your agency','已經買了')}</span>`):less>0?`<button disabled>${coin}${i.price}</button><small>${less} more points${Z(`還差 ${less} 點`)}</small>`:`<button class="go" data-buy="${i.id}">${B("Buy","買")}${coin}${i.price}</button>`}</li>`};
  const store=()=>`<div class="shade"><section class="shop" role="dialog" aria-label="Shop"><header><h2>Shop${Z('道具店')}</h2><span class="purse">${coin}${Progress.points()}</span><button data-shop>${B('Close','關閉')}</button></header>${msg?`<p class="got">${msg}</p>`:''}<p>Close a case and catch ghosts to get points. You can play a case again for more.${Z('破案和抓單字小鬼都能拿點數。同一個案子再玩一次，也會有點數喔！')}</p><h3>For the detective${Z('給狐狸偵探的裝備，出任務時會穿著')}</h3><ul>${ITEMS.filter(i=>i.fox).map(thing).join('')}</ul><h3>For the agency${Z('布置偵探社')}</h3><ul>${ITEMS.filter(i=>!i.fox).map(thing).join('')}</ul></section></div>`;
  const me=async()=>{const c=await Fox.dress(await Fox.pic('img/agency/fox.webp')),x=home.querySelector('#me').getContext('2d');x.clearRect(0,0,760,1036);x.drawImage(c,0,0,760,1036)};
  const draw=()=>{const en=Progress.en(),y=home.scrollTop,sy=home.querySelector('.shop')?.scrollTop||0;document.body.classList.toggle('en',en);
    home.innerHTML=`<div class="bar"><h1>Cambridge Room</h1><span class="purse" role="img" aria-label="${Progress.points()} points">${coin}${Progress.points()}</span><button class="go" data-shop>${B('Shop','道具店')}</button></div>${office()}
<div class="sign">${naming?`<form data-form><label for="nm">What’s your agency’s name?${Z('幫你的偵探社取個名字吧！')}</label><input id="nm" maxlength="14" autocomplete="off" placeholder="Fox" value="${esc(Progress.name())}"> <button class="go">${B('OK','好了')}</button></form>`:`<h2>${agency()} <button data-name aria-label="Change the name">${B('Change name','改名字')}</button></h2>`}<p>Go out on a case: find the clues, get out of the room and catch the liar! You get points for your agency.${Z('出任務囉！找線索、逃出房間，再抓出說謊的人。破案能拿點數，用來布置自己的偵探社。')}</p><button data-en>${en?'顯示中文說明':'English only'}</button></div>
<h2 class="go-out">Cases${Z('出任務')}</h2><div class="wall"><svg class="yarn" aria-hidden="true"><path class="sh"/><path/></svg><ol>${UNITS.map(card).join('')}</ol></div>${shop?store():''}`;
    home.scrollTop=y;const s=home.querySelector('.shop');if(s)s.scrollTop=sy;me();string();if(naming)home.querySelector('#nm').focus()};
  home.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){if(e.target.classList.contains('shade')){shop=false;draw()}return}const d=b.dataset;
    if('en' in d){Progress.lang(!Progress.en());draw()}
    else if('shop' in d){shop=!shop;msg='';draw();home.querySelector(shop?'.shop [data-shop]':'.bar [data-shop]').focus()}
    else if('name' in d){naming=true;draw()}
    else if(d.buy){const i=ITEMS.find(i=>i.id===d.buy);if(Progress.buy(i)){msg=`You bought: ${i.en}!${Z(i.fox?`買到${i.zh}了！狐狸偵探已經穿戴好了。`:`買到${i.zh}了！關掉道具店，看看你的偵探社吧。`)}`;draw();home.querySelector('.shop').scrollTop=0}}
    else if(d.wear){const i=ITEMS.find(i=>i.id===d.wear);Progress.wear(i,!Progress.wears(i.id));msg='';draw()}});
  home.addEventListener('submit',e=>{e.preventDefault();Progress.call(home.querySelector('#nm').value);naming=false;draw()});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&shop){shop=false;draw()}});
  // red yarn from pin to pin
  const string=()=>{const w=home.querySelector('.wall').getBoundingClientRect(),p=[...home.querySelectorAll('.pin')].map(i=>{const b=i.getBoundingClientRect();return[b.left+b.width/2-w.left,b.top+b.height/2-w.top]});
    const d=p.slice(1).map((b,i)=>{const a=p[i];return `M${a}Q${(a[0]+b[0])/2},${(a[1]+b[1])/2+34} ${b}`}).join('');home.querySelectorAll('.yarn path').forEach(e=>e.setAttribute('d',d))};
  draw();addEventListener('resize',string);home.querySelectorAll('.pic img').forEach(i=>i.complete||(i.onload=string));document.fonts?.ready.then(string);
  addEventListener('pageshow',e=>e.persisted&&location.reload())}

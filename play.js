/* The game: which thing in the 3D room opens which task of the case, and everything in the paper panel.
   The words, stories and answers are in cases.js. The room itself is in room.js. */
{
const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)], panel=$('#panel');
const c=CASES[0];
// Chinese: always written into the page, hidden by the class "en" on the body
const zh=t=>`<p class="zh" lang="zh-Hant-TW">${t}</p>`, Z=t=>`<span class="zh" lang="zh-Hant-TW">${t}</span>`, B=(e,t)=>`${e} <span class="zi" lang="zh-Hant-TW">${t}</span>`;
const word=w=>c.list.find(x=>x.w===w), mean=w=>`${w} 是「${word(w).zh}」`;
// which thing opens which step of the case
const AT={kitchen:0,rug:1,photos:2,cupboard:3,gift:4};
c.steps[2].head='What the three friends say';
c.steps[2].task='Read the notes behind the photos. Choose the right word for each space.';
c.steps[3].task='You find a book of messages. Choose the missing word in each message.';
c.steps[1].clue+=' The footprints go to the coats.';
c.intro=c.intro.replace('behind you.','behind you, and the lights go out.');
// S: everything about this game. view: intro, room, step, door, accuse, report, end
let S={view:'intro',miss:0,done:[],small:0,gold:0,cup:0,box:0,out:0}, notes=false, how=false, album=false, busy=false;
const left=()=>c.steps.filter((s,i)=>!S.done[i]).length, step=()=>c.steps[S.step];
const score=()=>S.miss<=3?3:S.miss<=7?2:1, stars=()=>`<p class="stars" role="img" aria-label="${score()} of 3 stars">${'★'.repeat(score())}<span>${'★'.repeat(3-score())}</span></p>`;
const clock=()=>{const t=Math.floor(((S.t1||Date.now())-S.t0)/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const photo=i=>`<img src="${TEX['photo'+i]}" alt="${c.suspects[i].n}">`;
const mix=(n,s)=>[...Array(n).keys()].sort((a,b)=>((a*7+s*5+3)%11)-((b*7+s*5+3)%11));

/* ---------- word ghosts: every word of the unit is a ghost ---------- */
const NEED=10; // so many ghosts give enough light for the lock
const KIND={aged:'a',alone:'a',brave:'a',careful:'a',fair:'a',kind:'a',lazy:'a',married:'a',polite:'a',shy:'a',single:'a',belong:'v',celebrate:'v',invite:'v',congratulations:'v'};
// words whose meanings are too close to stand side by side
const CLOSE=[['kind','polite','fair'],['alone','single'],['partner','member','penfriend']];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function hauntStart(){S.caught=[];S.queue=shuffle(c.list.map(w=>w.w));S.g=[null,null,null];S.seen={};refill()}
function refill(){S.g.forEach((w,i)=>{if(!w&&S.queue.length){S.g[i]=S.queue.shift();Room.ghost(i)}})}
function meet(i){const w=S.g[i],k=KIND[w]||'n',bad=x=>x!==w&&!CLOSE.some(g=>g.includes(w)&&g.includes(x)),all=shuffle(c.list.map(x=>x.w).filter(bad)),same=all.filter(x=>(KIND[x]||'n')===k);
  view('ghost',{gi:i,opts:shuffle([w,...[...same,...all.filter(x=>!same.includes(x))].slice(0,3)])})}
function answer(o){const i=S.gi,w=S.g[i],d=c.list.find(x=>x.w===w);busy=true;
  if(o===w){S.caught.push(w);S.g[i]=null;room(`You caught “${w}”!`+Z(`抓到了！${mean(w)}。`));Room.suck(i,()=>{busy=false;$('#jar').classList.remove('pop');void $('#jar').offsetWidth;$('#jar').classList.add('pop');refill();draw()})}
  else{S.seen[w]=1;S.queue.splice(Math.min(3,S.queue.length),0,w);S.g[i]=null;room(`Hee hee! Not “${o}”. The ghost got away. It will come back!`+Z(`${mean(o)}，不對喔！小鬼溜走了，等一下還會回來。`));Room.flee(i,()=>{busy=false;S.g[i]=S.queue.shift();draw()})}}

/* ---------- what to do next: always on the panel, with an arrow in the room ---------- */
// [done?, thing, English, Chinese]
const TODO=[
  [()=>S.done[0],'kitchen','Walk to the orange door and read the sign.','走到橘色的門前面，看看門上的告示。'],
  [()=>S.done[1],'rug','Walk to the rug and look at the footprints.','走到地毯那邊，看看上面的腳印。'],
  [()=>S.small,'small','Walk to the coats and look for the small key.','走到外套那邊，找找看小鑰匙。'],
  [()=>S.done[2],'photos','Walk to the photos of the three friends.','走到三個朋友的照片前面看一看。'],
  [()=>S.done[3],'cupboard','Open the cupboard with the small key.','走到櫃子前面，用小鑰匙打開它。'],
  [()=>S.gold,'gold','Take the gold key from the cupboard.','把櫃子裡的金鑰匙拿走。'],
  [()=>S.done[4],'gift','Open the blue box with the gold key.','走到藍色盒子前面，用金鑰匙打開它。'],
  [()=>S.caught.length>=NEED,'ghost',()=>`Catch ${NEED-S.caught.length} more word ghost${NEED-S.caught.length>1?'s':''} to light the door lock.`,()=>`再抓 ${NEED-S.caught.length} 隻單字小鬼，瓶子就夠亮，可以照亮門鎖了。`],
  [()=>S.out,'exit','You have all the clues! Go to the green door and use the code.','線索都找齊了！走到綠色的門前面輸入密碼。']];
const now=()=>TODO.findIndex(t=>!t[0]()), say=t=>typeof t==='function'?t():t, target=()=>{const t=TODO[now()];return t&&(t[1]==='ghost'?(Room.ghostAny()<0?null:'ghost'+Room.ghostAny()):t[1])};
const ZH=['讀一讀門上的告示，哪一句是對的？','句子裡少了哪個單字？選對了，腳印就會往前走一步。','先點空格，再點下面的單字。全部填好後按 Check。','句子裡少了哪個單字？','紅色字母是單字的第一個字母。把整個單字打出來，再按 Check。'];
const HOW=()=>`<ol><li>Walk with the round stick, or tap where you want to go. (Computer: arrow keys.)${zh('推左下角的搖桿走路，也可以直接點想去的地方。用電腦玩就按方向鍵。')}</li><li>Go to the red sign and tap the round button. Find the clues and get out!${zh('走到寫著「這裡」的紅色標示，再按右下角的圓形按鈕。找齊線索就能逃出去！')}</li><li>Catch word ghosts on the way. Pick the right word to put them in your jar.${zh('路上會遇到單字小鬼，選對單字就能把牠們收進瓶子。')}</li></ol>`;
const LANG=()=>`<button data-lang>${S.en?'顯示中文說明':'English only'}</button>`;
const roam=()=>S.view==='room'&&!notes&&!how&&!album;
const stage=()=>roam()||S.view==='ghost'&&!notes&&!how&&!album;
window.canWalk=()=>roam()&&!busy&&!S.out;
// things he has finished with: he walks past them
window.passBy=n=>n==='rug'&&!!S.done[1]||n==='small'&&!!S.small;
// what the round button does: his next task first, then a ghost, then anything else
const isGoal=n=>!!n&&(n===target()||target()==='gold'&&n==='cupboard');
const here=()=>{const n=Room.near(),g=Room.ghostNear();return isGoal(n)?n:g>=0?'ghost'+g:n};
const wide=()=>innerWidth>=820;
function point(){
  const p=$('#point'),way=$('#way'),on=window.Room&&canWalk(),t=on&&target();
  $('#pads').hidden=!(roam()&&!S.out); if(!t){p.hidden=way.hidden=true;return}
  const n=here(), k=$('#act'), boo=n?.startsWith('ghost'); k.disabled=!n; k.classList.toggle('on',boo||isGoal(n)); k.lastElementChild.textContent=boo?(S.en?'Catch!':'抓！'):S.en?'Look':'查看';
  const {x,y}=Room.at(t),W=innerWidth-(wide()?444:0),top=wide()?70:panel.getBoundingClientRect().bottom,left=x<30,seen=!left&&x<W-30;
  p.hidden=!seen;way.hidden=seen;
  p.style.transform=`translate(${Math.max(40,Math.min(W-40,x))}px,${Math.max(top+58,y)}px)`;p.firstChild.textContent=S.en?'Here':'這裡';
  if(!seen){way.className=left?'':'r';way.style.top=(top+(innerHeight-150-top)*.5)+'px';way.style.right=left?'':(wide()?'458px':'10px');way.lastElementChild.textContent=S.en?(left?'Go left':'Go right'):(left?'往左走':'往右走')}}
window.onRoomFrame=()=>point();

/* the stick */
{const pad=$('#stick'),knob=pad.firstElementChild;let id=null;
const set=e=>{const b=pad.getBoundingClientRect(),R=b.width/2;let x=(e.clientX-b.left-R)/(R*.72),y=(e.clientY-b.top-R)/(R*.72);const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}knob.style.transform=`translate(${x*R*.55}px,${y*R*.55}px)`;l<.18||!canWalk()?Room.steer(0,0):Room.steer(x,y)};
const end=e=>{if(e.pointerId!==id)return;id=null;knob.style.transform='';Room.steer(0,0)};
pad.addEventListener('pointerdown',e=>{e.preventDefault();id=e.pointerId;pad.setPointerCapture(id);set(e)});
pad.addEventListener('pointermove',e=>{if(e.pointerId===id)set(e)});
for(const n of['pointerup','pointercancel','lostpointercapture'])pad.addEventListener(n,end)}
const lookHere=()=>{const n=canWalk()&&here();if(n)Room.goTo(n,()=>onRoomTap(n))};
addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&canWalk()&&!e.target.closest('button,input')){e.preventDefault();lookHere()}});

/* ---------- the panel ---------- */
const gloss=t=>t.replace(/\[([^|\]]+)\|([^\]]+)\]/g,'$1');
function gap(i){
  const g=step().gaps[i], ok=S.ok[i], v=S.val[i];
  if(g.ans)return `<span class="nw"><span class="root">${g.root||''}</span> <input id="g${i}" data-i="${i}" value="${(v||'').replace(/"/g,'&quot;')}" ${ok?'disabled class="ok"':''} aria-label="Space ${i+1}" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false"></span>`;
  return `<button class="gap ${ok?'ok':S.act===i?'act':''}" id="g${i}" data-gap="${i}" ${ok?'disabled':''}>${v==null?'Space '+(i+1):g.opts[v]}</button>`}
const text=t=>gloss(t).replace(/\{(\d+)\}/g,(m,i)=>gap(+i));
const fb=()=>`<p class="fb ${S.good?'good':''}">${S.msg||''}</p>`;
const BACK=`<button data-room>${B('Back to the room','回到房間')}</button>`, CLOSE_=`${B('Close','關閉')}`;
function html(){
  if(album)return `<h2>Ghost jar</h2><p class="task">${S.caught.length} of ${c.list.length} words</p>${zh('抓到的單字都會收在這裡。')}<div class="words">${c.list.filter(w=>S.caught.includes(w.w)).map(w=>`<p><b>${w.w}</b> [${w.ipa}]<br>${w.def}${Z(w.zh)}</p>`).join('')||`<p>The jar is empty. Catch some ghosts!</p>${zh('瓶子還是空的，快去抓小鬼吧！')}`}</div><button class="go" data-jar>${CLOSE_}</button>`;
  if(S.view==='ghost'){const w=c.list.find(x=>x.w===S.g[S.gi]);return `<p class="next">What’s this ghost’s word?${Z('看英文解釋，猜猜這隻小鬼是哪個單字。')}</p><p class="def">${w.def}</p>${zh(ZHC.def[w.w]).replace('"zh"','"zh sm"')}${S.seen[w.w]?`<p>“${w.ex.replace(new RegExp('\\b'+w.w+'\\b','i'),'<b class="blank">?</b>')}”</p>`:''}<div class="opts two">${S.opts.map(o=>`<button data-boo="${o}">${o}</button>`).join('')}</div>`}
  if(how)return `<h2>How to play</h2>${HOW()}<div class="opts"><button class="go" data-how>${CLOSE_}</button>${LANG()}</div>`;
  if(notes)return `<h2>Evidence</h2>${S.done.some(Boolean)?`<ul>${c.steps.map((s,i)=>S.done[i]?`<li>${s.clue}${Z(ZHC.clue[i])}</li>`:'').join('')}</ul>`:`<p>No clues yet. Look at the things in the room.</p>${zh('還沒有線索，去房間裡找找看吧！')}`}<button class="go" data-book>${CLOSE_}</button>`;
  if(S.view==='intro')return `<h2>${c.title}</h2><p>${c.intro}</p>${zh(ZHC.intro)}<h2>How to play</h2>${HOW()}<div class="opts stick"><button class="go" data-start>Go into the room</button>${LANG()}</div>`;
  if(S.view==='room'){const i=now(),t=TODO[i];return (S.msg?`<p>${S.msg}</p>`:'')+(S.close||!t?(S.out?'':BACK):`<p class="next"><span class="count">${i+1}/${TODO.length}</span> ${say(t[2])}</p>${zh(say(t[3]))}`)}
  if(S.view==='step'){
    const st=step(), dz=j=>S.found?zh(ZHC.docs[S.step][j]):''; let b=''; // the Chinese of a text comes after its task is done
    if(st.type==='trail'){
      const it=st.items[S.k], w=it&&c.list.find(x=>x.w===it[0]);
      if(S.good&&!S.found)b+=fb(); // the answer just given, above the next sentence
      b+=`<div class="feet" role="img" aria-label="${S.k} of ${st.items.length}">${st.items.map((x,i)=>`<i class="${i<S.k?'on':''}"></i>`).join('')}</div>`;
      if(w)b+=`<div class="doc"><p>“${w.ex.replace(new RegExp('\\b'+w.w+'\\b','i'),'<b class="blank">?</b>')}”</p></div><div class="opts">${mix(4,S.k).map(i=>`<button data-tr="${i}">${it[i]}</button>`).join('')}</div>`}
    else b+=st.docs.map((d,j)=>d.who!=null?`<div class="doc who">${photo(d.who)}<div><p>${text(d.t)}</p>${dz(j)}</div></div>`:`<div class="doc ${d.sign?'sign':''}"><p>${text(d.t)}</p>${dz(j)}</div>`).join('');
    if(st.type==='choose')b+=`<div class="opts col">${st.opts.map((o,i)=>`<button data-opt="${i}" ${S.found?'disabled':''} class="${S.found&&i===st.a?'sel':''}">${o}${S.found?Z(ZHC.opts[i]):''}</button>`).join('')}</div>`;
    if(S.found&&(st.items||st.gaps))b+=`<div class="words">${(st.items?st.items.map(x=>x[0]):st.gaps.map(g=>g.ans?g.ans[0]:g.opts[g.a])).map(w=>`<p><b>${w}</b> [${word(w).ipa}] ${B('',word(w).zh)}</p>`).join('')}</div>`;
    if(st.gaps&&!S.found&&S.act!=null&&!st.gaps[S.act].ans)b+=`<p><b>Space ${S.act+1}:</b> tap a word.</p><div class="opts">${st.gaps[S.act].opts.map((o,i)=>`<button data-put="${i}">${o}</button>`).join('')}</div>`;
    return `<h2>${st.head}${Z(ZHC.head[S.step])}</h2><p class="task">${st.task}</p>${S.found||S.k?'':zh(ZH[S.step])}${b}${st.type==='trail'&&S.good&&!S.found?'':fb()}<div class="opts">${S.found?BACK.replace('data-room','class="go" data-room'):(st.gaps?`<button class="go" data-check>${B('Check','對答案')}</button>`+(S.tries>=3?`<button data-show>${B('Show me the answers','看答案')}</button>`:''):'')+BACK}</div>`}
  if(S.view==='door')return `<h2>The door</h2><p class="task">Answer the three questions. The answers make the code.</p>${zh(left()?'三題的答案照順序排好，就是密碼。先找齊線索再回來吧！':'三題的答案照順序排好，就是三位數密碼。忘記的話，可以按 Evidence 看線索。')}<ol>${c.door.q.map((q,i)=>`<li>${q}${Z(ZHC.door[i])}</li>`).join('')}</ol>${!left()&&S.caught.length<NEED?`<p>The lock is dark. Catch ${NEED-S.caught.length} more ghosts to light it.</p>${zh('門鎖太暗了，看不清楚。再多抓幾隻單字小鬼吧！')}`:left()?`<p>You need ${left()} more ${left()===1?'clue':'clues'} before you can try the code.</p>${zh(`再找 ${left()} 條線索，就可以輸入密碼了。`)}`:`<div class="pad"><p class="lcd" aria-label="Code">${[0,1,2].map(i=>`<span>${S.pin[i]??'–'}</span>`).join('')}</p><div>${[1,2,3,4,5,6,7,8,9].map(n=>`<button data-pin="${n}">${n}</button>`).join('')}<button class="wide" data-pin="x">${B('Clear','清除')}</button></div></div>`}${fb()}${BACK}`;
  if(S.view==='accuse'){
    if(S.sure)return `<h2>Leo isn’t telling the truth.</h2><p class="task">Which fact proves it?</p>${zh('哪一條線索可以證明 Leo 在說謊？')}<div class="opts col">${c.proof.opts.map((o,i)=>`<button data-proof="${i}">${o}${Z(ZHC.proof[i])}</button>`).join('')}</div>${fb()}`;
    return `<h2>You escaped in ${clock()}!</h2><p class="task">Who isn’t telling the truth? You can look at the evidence again.</p>${zh('三個人裡面，有一個人在說謊！可以按 Evidence 再看一次線索。點那個人的照片，再按下面的按鈕。')}<div class="sus">${c.suspects.map((s,i)=>`<button data-sus="${i}" class="${S.sus===i?'sel':''}">${photo(i)}</button>`).join('')}</div>${fb()}<button class="go" data-accuse ${S.sus==null?'disabled':''}>${B('This is the liar','就是這個人！')}</button>`}
  if(S.view==='report'){const w=c.words[S.w];return `<h2>Write your report</h2><p class="task">Word ${S.w+1} of ${c.words.length}. Which word means this?</p>${zh('看英文解釋，選出正確的單字。')}<div class="doc"><p>${w[1]}${Z(ZHC.def[w[0]]).replace('"zh"','"zh sm"')}</p></div><div class="opts">${mix(c.words.length,S.w).map(i=>`<button data-word="${i}">${c.words[i][0]}</button>`).join('')}</div>${fb()}`}
  return `<h2>Case closed</h2>${stars()}<div class="doc who">${photo(c.guilty)}<div><p>${c.end}</p>${zh(ZHC.end)}</div></div><div class="opts"><button class="go" data-again>${B('Play again','再玩一次')}</button>${LANG()}</div><h2 style="margin-top:20px">Words from this case</h2><div class="words">${c.list.map(w=>`<p><b>${w.w}</b> [${w.ipa}]${S.caught?.includes(w.w)?' <span class="got">caught</span>':''}<br>${w.def}${Z(w.zh)}</p>`).join('')}</div>`}
let shown='';
function draw(){
  document.body.classList.toggle('en',!!S.en);panel.classList.toggle('tall',S.view==='intro');
  const k=S.view+S.step+notes+how+album+S.gi+S.w+S.sure, top=k===shown?panel.scrollTop:0; shown=k;
  panel.innerHTML=html(); panel.scrollTop=top;
  $('#bag').innerHTML=(S.small?`<img src="${TEX.key1}" alt="small key">`:'')+(S.gold?`<img src="${TEX.key2}" alt="gold key">`:'');
  $('h1').textContent=S.view==='intro'?'Cambridge Room':c.title; // the game's name, then the case's
  $('#clock').hidden=!S.t0; if(S.t0)$('#clock').textContent=clock();
  $('#book').hidden=!S.t0||S.view==='end'; $('#book').textContent=`Evidence ${S.done.filter(Boolean).length}/${c.steps.length}`;
  $('#jar').hidden=!S.t0||!roam()||!!S.out; $('#jar b').textContent=S.caught?.length||0; $('#jar').setAttribute('aria-label',`Ghost jar: ${S.caught?.length||0} words`); $('#jar').style.setProperty('--full',Math.min(1,(S.caught?.length||0)/c.list.length));
  $('#help').hidden=S.view==='intro'||S.view==='end';
  cover(); point(); hot?.snapshot?.(()=>S)}
function cover(){const m=stage(),h=$('header').getBoundingClientRect().bottom;document.body.classList.toggle('roam',m);document.body.style.setProperty('--top',h+8+'px');
  if(!canWalk())window.Room?.stop();
  if(wide())window.Room?.cover(444,m?90:0,h);else window.Room?.cover(0,m?120:panel.offsetHeight+10,m?panel.getBoundingClientRect().bottom:h)}

/* ---------- play ---------- */
const norm=s=>(s||'').toLowerCase().replace(/[‘’`´]/g,"'").replace(/[.,!?"“”]/g,'').replace(/\s+/g,' ').trim();
const open1=()=>{const i=(step().gaps||[]).findIndex((g,k)=>!S.ok[k]&&S.val[k]==null&&!g.ans);return i<0?null:i};
const room=(msg='',close=false)=>{Object.assign(S,{view:'room',msg,close});if(!close)Room.out();draw()};
function view(v,extra={}){Object.assign(S,{view:v,msg:'',good:false,found:false,val:[],ok:[],k:0,tries:0,pin:'',sus:null,sure:false,w:0,act:null},extra);
  if(v==='step'){if(S.done[S.step]){S.found=true;S.k=step().items?.length;step().gaps?.forEach((g,i)=>{S.val[i]=g.ans?g.ans[0]:g.a;S.ok[i]=true})}else S.act=open1()}
  draw()}
function found(){S.done[S.step]=true;S.found=S.good=true;S.msg='New clue: '+step().clue+Z('新線索：'+ZHC.clue[S.step]);if(S.step===3&&!S.gold)S.msg+=' And something in the cupboard is shining!'+Z('櫃子裡還有東西在發亮！');draw();panel.scrollTop=1e5}
function miss(m){S.miss++;S.good=false;S.msg=m;draw();$('.fb')?.scrollIntoView({block:'nearest'})}
function check(){
  const g=step().gaps, e=g.findIndex((x,i)=>!S.ok[i]&&(S.val[i]==null||S.val[i]===''));
  if(e>=0){S.good=false;S.msg=`Space ${e+1} is still empty.`+Z(`第 ${e+1} 格還沒填喔！`);if(!g[e].ans)S.act=e;draw();$('#g'+e)?.focus();return}
  const bad=[];g.forEach((x,i)=>{if(S.ok[i])return;(x.ans?x.ans.some(a=>norm(a)===norm(S.val[i])):S.val[i]===x.a)?S.ok[i]=true:bad.push(i)});
  if(!bad.length)return found();
  S.tries++;bad.forEach(i=>{if(!g[i].ans)S.val[i]=null});S.act=g[bad[0]].ans?null:bad[0];
  miss(`Space ${bad[0]+1}: ${g[bad[0]].hint}`+Z(`第 ${bad[0]+1} 格：${ZHC.hint[S.step][bad[0]]}`));bad.forEach(i=>$('#g'+i)?.classList.add('bad'))}
function pin(k){S.msg='';S.pin=k==='x'?'':S.pin+k;if(S.pin.length<3)return draw();
  if(S.pin===c.door.code){S.t1=Date.now();S.out=1;S.pin='';view('room',{msg:'The door opens!'+Z('門開了！'),close:true});Room.lights();return Room.openExit(()=>view('accuse'))}
  S.pin='';miss('The door doesn’t open. '+c.door.hint+Z('門打不開。'+ZHC.doorHint))}
window.onRoomTap=n=>{
  if(n.startsWith('ghost')){const i=+n[5];return !busy&&S.view==='room'&&S.g[i]&&meet(i)}
  if(busy||!['room','step','door'].includes(S.view)||S.out)return; notes=how=album=false;
  const wait=(f,then)=>{busy=true;f(()=>{busy=false;then()})}, go=i=>view('step',{step:i});
  if(n==='fox'){Room.wobble('fox');return room('“Good detectives look at everything from every side,” says Inspector Fox.'+Z('狐狸探長說：「厲害的偵探會從各個角度仔細看。」'))}
  if(n==='small'&&S.small){return room('There are only coats here now.'+Z('這裡只剩外套了。'))}
  if(n==='gold'&&(!S.cup||S.gold))n='cupboard';
  if(n==='cake')return room('A birthday cake with five candles. Please don’t eat the evidence!'+Z('插著五根蠟燭的生日蛋糕。這是證物，不可以偷吃喔！'));
  if(n==='small'){room('Let’s look in the coats …'+Z('找找看外套裡有什麼……'));return wait(Room.takeSmall,()=>{S.small=1;room('You found a small key!'+Z('你找到小鑰匙了！'))})}
  if(n==='gold'){room('Something is shining!'+Z('有東西在發亮！'),true);Room.look('cupboard');return wait(Room.takeGold,()=>{S.gold=1;room('You found a gold key!'+Z('你找到金鑰匙了！'))})}
  if(n==='cupboard'){
    if(!S.small)return room('The cupboard is locked. You need a small key.'+Z('櫃子鎖住了，要先找到小鑰匙。'));
    if(S.done[3]&&!S.gold)return onRoomTap('gold');
    Room.look(n);if(!S.cup){room('The small key works!'+Z('用小鑰匙打開了！'),true);return wait(Room.openCupboard,()=>{S.cup=1;go(3)})}
    return go(3)}
  if(n==='gift'){
    if(!S.gold)return room('It’s the blue box! But it’s locked. You need a gold key.'+Z('是藍色盒子！可是鎖住了，要先找到金鑰匙。'));
    Room.look(n);if(!S.box){room('The gold key works!'+Z('用金鑰匙打開了！'),true);return wait(Room.openGift,()=>{S.box=1;go(4)})}
    return go(4)}
  Room.look(n);if(n==='exit')return view('door');
  go(AT[n])};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||busy)return;const d=b.dataset;
  if(b.id==='book'||'book' in d){notes=!notes;how=album=false;draw()}
  else if(b.id==='jar'||'jar' in d){album=!album;notes=how=false;draw()}
  else if('boo' in d)answer(d.boo);
  else if(b.id==='help'||'how' in d){how=!how;notes=album=false;draw()}
  else if(b.id==='act')lookHere();
  else if(b.id==='way'){const n=target();n&&Room.goTo(n)}
  else if('lang' in d){S.en=!S.en;draw()}
  else if('start' in d){S.t0=Date.now();hauntStart();room()}
  else if('room' in d)room();
  else if('gap' in d){S.act=+d.gap;draw()}
  else if('put' in d){S.val[S.act]=+d.put;S.msg='';S.act=open1()??S.act;draw()}
  else if('check' in d)check();
  else if('show' in d){step().gaps.forEach((g,i)=>{S.val[i]=g.ans?g.ans[0]:g.a;S.ok[i]=true});found()}
  else if('opt' in d)+d.opt===step().a?found():miss(step().hint+Z(ZHC.hint[S.step]));
  else if('tr' in d){if(+d.tr){const w=step().items[S.k][0],o=step().items[S.k][+d.tr];miss('Not that one. The word means: '+word(w).def+'.'+Z(`${mean(o)}，不對喔！這一格要填「${word(w).zh}」的英文。`))}else{const w=step().items[S.k][0];S.k++;S.good=true;S.msg=`Yes! “${w}”`+Z(`答對了！${mean(w)}。`)+Z(ZHC.ex[w]);S.k===step().items.length?found():draw()}}
  else if('pin' in d)pin(d.pin);
  else if('sus' in d){S.sus=+d.sus;S.msg='';draw()}
  else if('accuse' in d){if(S.sus===c.guilty){S.sure=true;S.msg='';draw()}else miss(c.alibi[S.sus]+Z(ZHC.alibi[S.sus]))}
  else if('proof' in d)+d.proof===c.proof.a?view('report'):miss(c.proof.hint+Z(ZHC.proofHint));
  else if('word' in d){if(+d.word!==S.w)miss('Not that one. Try again.'+Z(`${mean(c.words[+d.word][0])}，不對喔！再試一次。`));else if(++S.w===c.words.length)view('end');else{const w=c.words[S.w-1][0];S.good=true;S.msg=`Yes! “${w}”`+Z(`答對了！${mean(w)}。`);draw()}}
  else if('again' in d){hot?.snapshot?.(()=>({}));location.reload()}});
document.addEventListener('input',e=>{if(e.target.dataset.i)S.val[e.target.dataset.i]=e.target.value});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset?.i){const n=$$('#panel input:not(:disabled)'),k=n.indexOf(e.target);if(n[k+1]&&!n[k+1].value)n[k+1].focus();else check()}});
addEventListener('resize',cover);
setInterval(()=>{if(S.t0&&!S.t1)$('#clock').textContent=clock()},1000);
const hot=window.claude?.hot;
window.onRoomReady=()=>{
  const go=d=>{if(d?.view&&Array.isArray(d.done)&&(!d.t0||d.caught)){S=d;if(S.view==='ghost')S.view='room';S.g?.forEach((w,i)=>w&&Room.ghost(i));S.small&&Room.takeSmall();S.gold&&Room.takeGold();S.cup&&Room.openCupboard();S.box&&Room.openGift();S.out&&(Room.lights(),Room.look('exit'),Room.openExit());if(S.out&&S.view==='room')S.view='accuse'}draw()};
  hot?.ready?hot.ready(go):go(hot?.data)};
}

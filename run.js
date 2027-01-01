/* The street: the little knight runs by himself, the player changes lane, jumps and slides. A gate with three doors stops him; play.js asks the question there.
   s is how far along the street a thing stands; D is how far he has run. The solid models are in models.js, the sky and the floor in art.js. */
{
const canvas=document.querySelector('#c'), calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
// an SVG is painted on a canvas first: every browser can use that as a texture
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>{const c=document.createElement('canvas');c.width=i.width;c.height=i.height;c.getContext('2d').drawImage(i,0,0,i.width,i.height);ok(c)};i.onerror=no;i.src=src});
const FAR=88, clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2, pick=a=>a[Math.floor(Math.random()*a.length)];
async function start(){
const IMG={};await Promise.all(Object.entries(TEX).map(async([k,v])=>IMG[k]=await load(v)));
const MAGNET=Progress.wears('torch2');
const gl=new THREE.WebGLRenderer({canvas,antialias:true});gl.setPixelRatio(Math.min(devicePixelRatio||1,2));gl.shadowMap.enabled=true;gl.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(50,1,.3,260);scene.background=new THREE.Color('#5c5378');scene.fog=new THREE.Fog('#5c5378',40,FAR);
const aniso=Math.min(8,gl.capabilities.getMaxAnisotropy()), tex={}, mats={};
const T=(n,img=IMG[n])=>{if(!tex[n]){const t=new THREE.Texture(img);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;t.needsUpdate=true;tex[n]=t}return tex[n]};
const mat=(k,o)=>mats[k]||(mats[k]=new THREE.MeshLambertMaterial(o()));
const printed=n=>mat('p'+n,()=>({map:T(n)}));
const at=(o,x,y,z)=>{o.position.set(x,y,z);return o}, plane=(w,h)=>new THREE.PlaneGeometry(w,h);
const MO=buildModels(), LANE=MO.LANE;

/* ---------- light and what is far away ---------- */
scene.add(new THREE.HemisphereLight('#dfe4ff','#8a6a62',1.75));
const warm=new THREE.PointLight('#ffb35c',14,16,1.5);scene.add(warm);const edge=new THREE.DirectionalLight('#8fa4ff',1.1);edge.position.set(7,6,-12);scene.add(edge);
const sun=new THREE.DirectionalLight('#ffe6c4',2.5);sun.position.set(-9,17,10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-13,right:13,top:22,bottom:-16,near:1,far:60});sun.shadow.bias=-.001;sun.shadow.normalBias=.05;sun.shadow.radius=3;sun.target.position.set(0,0,-7);scene.add(sun,sun.target);
const back=(n,w,h,y,z)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:T(n),fog:false,alphaTest:n==='hills'?.5:0}));m.position.set(0,y,z);scene.add(m);return m};
const far=[back('sky',290,156,34,-150)];{const m=at(MO.far(),0,0,-128);m.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=false;o.material=o.material.clone();o.material.fog=false}});scene.add(m);far.push(m)}

/* ---------- the street ---------- */
const ground=(n,w,size,x,y)=>{const t=T(n);t.wrapS=t.wrapT=THREE.RepeatWrapping;const g=new THREE.PlaneGeometry(w,150);for(let i=0;i<4;i++)g.attributes.uv.setXY(i,g.attributes.uv.getX(i),g.attributes.uv.getY(i)*150/size);const m=new THREE.Mesh(g,printed(n));m.rotation.x=-Math.PI/2;m.position.set(x,y,-60);m.receiveShadow=true;scene.add(m);return t};
const roll=[[ground('road',7.2,5,0,0),5],[ground('pave',3,3,-5.1,.2),3]];{const m=scene.children[scene.children.length-1].clone();m.position.x=5.1;scene.add(m)}
for(const s of[-1,1]){const c=new THREE.Mesh(new THREE.BoxGeometry(.24,.3,150),new THREE.MeshLambertMaterial({color:'#7c8794'}));c.receiveShadow=true;scene.add(at(c,s*3.7,.1,-60));const g=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,150,8).rotateX(Math.PI/2),new THREE.MeshStandardMaterial({color:'#e9b94c',roughness:.4}));scene.add(at(g,s*3.03,.04,-60))}
const world=new THREE.Group();scene.add(world);
const put=(o,x,y,s)=>{o.position.set(x,y,-s);world.add(o);return o};
// castle walls, statues and torches: when one is behind the camera it goes to the far end
const HW=6.3, loop=[], N=Math.ceil((FAR+30)/HW/4)*4;
for(const sd of[-1,1])for(let i=0;i<N;i++){const g=MO.walls[(i+(sd<0?0:2))%4]();g.rotation.y=-sd*Math.PI/2;put(g,sd*7.1,.2,i*HW-14);loop.push([g,N*HW])}
const M=12;for(const sd of[-1,1])for(let i=0;i<M;i++){const t=(i+(sd>0?1:0))%2,o=(t?MO.statue:MO.lamp)();if(t){o.scale.setScalar(.92);o.rotation.y=-sd*.45}put(o,sd*(t?5.35:4.55),.2,i*11-8+(sd>0?4:0));loop.push([o,M*11])}

/* ---------- the knight ---------- */
const fox=new THREE.Group(), pup=new THREE.Group();fox.add(pup);scene.add(fox);
const limb=(m,x,y,z)=>{const g=at(m(),x,y,z);pup.add(g);return g}, K=MO.knight;pup.add(K.body());const smile=K.smile(), shock=K.shock();pup.add(smile,shock);
const legL=limb(K.foot,-.4,0,0), legR=limb(K.foot,.4,0,0), handL=limb(K.hand,-1.08,.95,-.1), handR=limb(K.sword,1.1,.95,-.15), tail=limb(K.plume,0,2.42,.05);
const me={lane:0,x:0,y:0,vy:0,slide:0,ph:0,hit:0,safe:0,bump:0,cheer:0};

/* ---------- the boss runs after him. near: 0 far behind, 1 right behind him, 2 he has got him ---------- */
const bossy=new THREE.Group(), BO=MO.boss;scene.add(bossy);bossy.add(BO.body());const bl=(m,x,y,z)=>{const g=at(m(),x,y,z);bossy.add(g);return g};
const bL=bl(BO.foot,-.5,0,0), bR=bl(BO.foot,.5,0,0), bH=bl(BO.hand,-1.32,1.1,-.2), bC=bl(BO.club,1.34,1.3,-.1), bo={near:0,z:14,x:0,side:1};
function chase(t,dt,r){const on=mode==='run', got=bo.near===2, k=Math.min(1,dt*(got?9:bo.near?4:2));
  // he keeps to the side with more room, so that the road stays in sight
  if(on)bo.side=me.lane>0?-1:me.lane<0?1:bo.side;
  const z=got?.15:!on?r+7:bo.near?2.5:r*.54, x=got?me.x+(me.lane>0?-2.1:2.1):on?me.x*(bo.near?1:.8)+bo.side*(bo.near?2.15:1.7):bo.x;
  bo.z+=(z-bo.z)*k;bo.x+=(x-bo.x)*k;bossy.visible=bo.z<r-(on||got?2.4:5);if(!bossy.visible)return;
  const s=Math.sin(t/95), m=calm||paused?0:1;bossy.position.set(bo.x,got?0:Math.abs(s)*.2*m,bo.z);bossy.scale.setScalar(got?1.12:.9);bossy.rotation.set(got?0:-.14,got?Math.PI+(me.lane>0?-.35:.35):0,s*.07*m);
  bL.position.set(-.5,Math.max(0,s)*.4*m,Math.cos(t/95)*.5*m);bR.position.set(.5,Math.max(0,-s)*.4*m,-Math.cos(t/95)*.5*m);bH.position.z=-.2-Math.cos(t/95)*.4*m;bC.rotation.x=(got?-.3:-.5)+Math.sin(t/(bo.near?120:220))*.45*m}

/* ---------- what stands on the road ---------- */
let things=[], gate=null, bits=[];
const KIND={crate:()=>Math.random()<.5?pick(MO.mons)():MO.crate(),barrier:MO.barrier,post:MO.pillar,coin:MO.coin};
const thing=(kind,lane,s,y=0)=>{const o=KIND[kind]();put(o,lane*LANE,y,s);things.push({kind,lane,s,y,o,on:true})};
// a picture made of letters
function label(t,w,h,px=104){const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const x=c.getContext('2d');x.fillStyle='#eef1e9';x.fillRect(0,0,c.width,c.height);x.fillStyle='#171c22';x.textAlign='center';x.textBaseline='middle';do x.font=`800 ${px}px Alegreya,Georgia,serif`;while(x.measureText(t).width>470&&(px-=3)>20);x.fillText(t,256,c.height/2+4);const tx=new THREE.CanvasTexture(c);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=aniso;return new THREE.Mesh(plane(w,h),new THREE.MeshBasicMaterial({map:tx}))}
function makeGate(s,words){const g=new THREE.Group(),doors=[];g.add(MO.gate());
  words.forEach((w,i)=>{const d=new THREE.Group();d.position.set((i-1.5)*LANE+.17,0,0);d.add(MO.doors[i]());
    const b=new THREE.Mesh(new THREE.BoxGeometry(MO.DW+.02,.78,.12),new THREE.MeshStandardMaterial({color:'#6b452a',roughness:.7}));b.castShadow=true;d.add(at(b,MO.DW/2,3.42,.17));d.add(at(label(w,MO.DW-.08,.64),MO.DW/2,3.42,.24));g.add(d);doors.push(d)});
  put(g,0,0,s);return{s,g,doors,words}}
const drop=o=>{world.remove(o)}; // the models share their meshes, only the letters are new

/* one stretch of road after a right answer: the rows of things on it */
function rows(from,len,level){const n=level<0?0:level<4?2:3, gap=(len-24)/Math.max(1,n);
  for(let r=0;r<n;r++){const s=from+18+gap*r+gap*.3, k=Math.random(), free=pick([-1,0,1]);
    if(k<.3){for(const l of[-1,0,1])thing('crate',l,s);for(let i=-1;i<=1;i++)thing('coin',free,s+i*2.1,2.5-Math.abs(i)*.5)}
    else if(k<.55){for(const l of[-1,0,1])thing('barrier',l,s);for(let i=0;i<2;i++)thing('coin',free,s+3+i*1.9,.9)}
    else{for(const l of[-1,0,1])if(l!==free)thing(pick(['post','crate','barrier','post']),l,s);for(let i=0;i<3;i++)thing('coin',free,s-2+i*2,.9)}}}
// the first stretch teaches: each row waits until the child does the right thing
function lesson(from){me.lane=0;for(const l of[-1,0,1]){thing('crate',l,from+24);thing('barrier',l,from+45)}thing('post',0,from+66);for(let i=-1;i<=1;i++)thing('coin',0,from+24+i*2.1,2.5-Math.abs(i)*.5);for(const l of[-1,1])for(let i=0;i<2;i++)thing('coin',l,from+66+i*2,.9);
  teach=[{s:from+24,act:'up'},{s:from+45,act:'down'},{s:from+66,act:'side'}]}
let teach=[];

/* ---------- the run ---------- */
const TOP=15.5;let paused=false, D=0, v=0, from=0, goal=0, mode='wait', slowed=null, onStop=null;
const can=()=>mode==='run'&&!paused&&me.hit<.5;
const acts={left(){side(-1)},right(){side(1)},
  up(){if(!can()||slowed&&slowed.act!=='up')return;if(me.y<.05){me.vy=11.2;me.slide=0;told('up')}},
  down(){if(!can()||slowed&&slowed.act!=='down')return;if(me.y>.05)me.vy=-16;me.slide=.78;told('down')}};
const side=d=>{if(!can()||slowed&&slowed.act!=='side')return;const l=clamp(me.lane+d,-1,1);if(l!==me.lane){me.lane=l;told('side')}};
const told=a=>{if(slowed&&slowed.act===a){teach.shift();slowed=null;window.onTeach?.(null)}};
function hitTest(){for(const t of things){if(!t.on)continue;const dz=t.s-D;if(t.kind==='coin'){
      if(MAGNET&&dz<5&&dz>-.5&&Math.abs(t.lane-me.lane)<=1){t.o.position.x+=(me.x-t.o.position.x)*.2;t.o.position.y+=(me.y+1.1-t.o.position.y)*.2}
      if(Math.abs(dz)<.75&&Math.abs(t.o.position.x-me.x)<1&&Math.abs(t.o.position.y-me.y-(me.slide?.6:1.1))<1.35){t.on=false;bits.push({o:t.o,t:0,coin:true});window.onCoin?.()}continue}
    if(dz>.75||dz<-.5||Math.abs(t.lane*LANE-me.x)>1.15)continue;
    if(t.kind==='crate'&&me.y>.95||t.kind==='barrier'&&me.slide>0)continue;
    if(me.safe>0)continue;t.on=false;me.hit=.9;me.safe=1.5;v*=.3;bits.push({o:t.o,t:0,dir:Math.random()<.5?-1:1});bo.near++;if(bo.near===2){mode='caught';v=0;me.slide=0;facing=true;slowed=null}window.onHit?.(bo.near);if(bo.near===2)return}}
function step(dt){
  if(paused)return;if(mode==='run'){const left=goal-D;let k=1;
    const n=teach[0];if(n&&n.act==='side'&&me.lane){if(n.s-D<9)teach.shift()}else if(n&&n.s-D<(n.act==='side'?9:6.2)){if(!slowed){slowed=n;window.onTeach?.(n.act)}k=0}
    me.hit=Math.max(0,me.hit-dt);me.safe=Math.max(0,me.safe-dt);v+=((TOP)-v)*Math.min(1,dt*(me.hit?1.4:3));v=Math.min(v,Math.sqrt(2*16*Math.max(0,left))+.25);
    const go=Math.min(left,v*dt*k);D+=go;if(k)me.ph+=dt*(6+v*.62);
    if(k){hitTest();window.onEnergy?.(clamp((goal-D)/(goal-from),0,1))}
    if(!k){dt=0}
    if(mode==='run'&&goal-D<.02){mode='wait';v=0;me.slide=0;onStop?.()}}
  me.x+=(me.lane*LANE-me.x)*Math.min(1,dt*13);
  if(me.y>0||me.vy){me.y+=me.vy*dt;me.vy-=29*dt;if(me.y<=0){me.y=0;me.vy=0}}
  me.slide=Math.max(0,me.slide-dt)}
function pose(t,dt){const run=mode==='run'?Math.min(1,v/6):0,s=Math.sin(me.ph),sl=me.slide>0;
  fox.position.set(me.x,me.y+(me.y?0:Math.abs(Math.cos(me.ph))*.14*run),-me.bump);
  const k=Math.min(1,dt*16),q=Math.min(1,dt*9),sq=sl?.56:1;
  pup.rotation.x+=((sl?.3:run?-.1:0)-pup.rotation.x)*k;pup.rotation.z+=((me.x-me.lane*LANE)*.11+s*.06*run+(me.hit>.3?Math.sin(t/35)*.16:0)-pup.rotation.z)*k;
  const face=facing?Math.PI+(calm?0:Math.sin(t/900)*.22):(me.x-me.lane*LANE)*.28;pup.rotation.y+=(face-pup.rotation.y)*q;
  const br=run||calm?0:Math.sin(t/420)*.014;pup.scale.y+=(sq+br-pup.scale.y)*k;pup.scale.x=pup.scale.z=1+(1-pup.scale.y)*.3;
  const air=me.y>0;legL.position.set(-.4,Math.max(0,s)*.42*run+(air?.1:0),air?-.35:Math.cos(me.ph)*.5*run);legR.position.set(.4,Math.max(0,-s)*.42*run,air?.35:-Math.cos(me.ph)*.5*run);smile.visible=mode!=='caught';shock.visible=!smile.visible;if(mode==='caught'&&!calm)pup.rotation.z=Math.sin(t/45)*.05;legL.rotation.x=Math.cos(me.ph)*.4*run;legR.rotation.x=-legL.rotation.x;
  handL.position.set(-1.08,.95+(air?.45:0),-.1-Math.cos(me.ph)*.42*run);handR.position.set(1.1,.95+(air?.35:0),-.15+Math.cos(me.ph)*.42*run);handR.rotation.set(-.35-run*.5,0,-.3);
  tail.rotation.x=run?Math.sin(t/75)*.12-.1:calm?0:Math.sin(t/480)*.06;tail.rotation.y=Math.sin(t/(run?110:700))*.12;warm.position.set(me.x-2.5,3.4,2.6);
  if(me.cheer&&!me.y&&!me.vy){me.vy=8;me.cheer--}}

/* ---------- camera ---------- */
let facing=true, pad=[0,0], padNow=[0,0], tx=1, ty=1, first=true;const eye=new THREE.Vector3();
function lens(){const w=innerWidth,h=innerHeight,[b,t]=padNow,f=Math.tan(cam.fov*Math.PI/360);ty=f*Math.max(.25,1-(t+b)/h);tx=f*w/h;cam.aspect=w/h;cam.setViewOffset(w,h,0,(b-t)/2,w,h);cam.updateProjectionMatrix()}
const size=()=>{gl.setSize(innerWidth,innerHeight,false);lens()};
function film(dt){const k=first||calm?1:1-Math.exp(-dt*5),ask=mode!=='run';
  if(Math.abs(pad[0]-padNow[0])+Math.abs(pad[1]-padNow[1])>.5){padNow=padNow.map((p,i)=>p+(pad[i]-p)*k);lens()}
  // at a gate all three doors must fit; on the run the three lanes near him
  const r=ask&&gate?Math.max(4.1/tx,3.1/ty)-7+1.5:Math.max(8.2,2.95/tx)+(bo.near?1.1:0);
  const to=ask&&gate?[mode==='caught'?me.x+(me.lane>0?-.9:.9):0,mode==='caught'?2.9:3.4,Math.max(r,7.6)]:[me.x*.72,4.5+r*.06+(bo.near?.9:0),r];
  eye.x+=(to[0]-eye.x)*(first?1:Math.min(1,dt*9));eye.y+=(to[1]-eye.y)*k;eye.z+=(to[2]-eye.z)*k;
  cam.position.copy(eye);cam.rotation.set(0,0,0);tilt+=((ask&&gate?-.1:bo.near?-.27:-.22)-tilt)*k;cam.rotation.x=tilt;first=false;far.forEach(m=>m.position.x=eye.x*.9)}
let tilt=-.2;

/* ---------- draw ---------- */
let last=performance.now(), slow=0;const tw=[];
const move=(ms,fn,then)=>tw.push({t0:performance.now(),ms:calm?1:ms,fn,then});
function frame(t){requestAnimationFrame(frame);const ms=t-last;last=t;if(document.hidden)return;
  slow=ms>40&&ms<900?slow+1:Math.max(0,slow-2);if(slow>20){slow=-30;if(gl.getPixelRatio()>1){gl.setPixelRatio(Math.max(1,gl.getPixelRatio()-.5));size()}else sun.castShadow=false}
  // small steps, so that on a slow phone he can't run through a thing
  let dt=Math.min(.12,ms/1000);for(let q=dt;q>0;q-=.02)step(Math.min(.02,q));
  for(let i=tw.length-1;i>=0;i--){const w=tw[i],k=clamp((t-w.t0)/w.ms,0,1);w.fn(k);if(k===1){tw.splice(i,1);w.then&&w.then()}}
  world.position.z=D;roll.forEach(([x,n])=>x.offset.y=(D/n)%1);
  for(const[o,len]of loop)while(-o.position.z-D<-17)o.position.z-=len;
  things=things.filter(h=>{if(h.kind==='coin'&&h.on)h.o.rotation.y=t/330+h.s*.3;if(h.s-D<-14){drop(h.o);return false}return h.on||true});
  bits=bits.filter(b=>{b.t+=dt;if(b.coin){b.o.position.y+=dt*7;b.o.position.z-=dt*9;b.o.scale.setScalar(Math.max(.01,1-b.t*2.6))}else{b.o.position.x+=b.dir*dt*7;b.o.position.y+=dt*(7-b.t*20);b.o.position.z-=dt*10;b.o.rotation.z-=b.dir*dt*7}if(b.t>(b.coin?.38:1.1)){b.o.visible=false;return false}return true});
  olds.forEach(g=>{if(D-g.s>eye.z-6.5)g.g.visible=false}); // the camera must not fly through the stones
  olds=olds.filter(g=>g.s-D>-14||(drop(g.g),false));
  pose(t,dt);chase(t,dt,eye.z||10);film(dt);gl.render(scene,cam)}
let olds=[];

/* ---------- what play.js can ask for ---------- */
window.Run={acts,cam,scene,
  // the first gate: he already stands before it
  first(words){gate=makeGate(D+7,words)},
  next(len,words,o={}){ // the door is open: run on to the next gate
    from=D;const old=gate;if(old)olds.push(old);
    if(o.lesson)lesson(D+4);else rows(D+6,len,o.level);
    if(words){gate=makeGate(D+len+7,words);goal=D+len}
    else{for(let i=0;i<24;i++)thing('coin',[0,0,1,1,0,0,-1,-1][Math.floor(i/3)%8],D+16+i*2,.9);gate=makeGate(D+len+12,[]);goal=D+len}
    mode='run';v=7;onStop=o.stop},
  // he runs to a door: it opens, or he bumps into it
  door(i,ok,then){const d=gate.doors[i];me.lane=i-1;
    if(ok)move(520,t=>{d.rotation.y=1.75*ease(t)},then);
    else move(760,t=>{me.bump=t<.45?ease(t/.45)*5.6:5.6*(1-ease((t-.45)/.55));const q=t<.45?0:1-t;d.position.z=-Math.sin(q*30)*.12*q},()=>{me.bump=0;d.position.z=0;then&&then()})},
  cheer(){me.cheer=4;facing=true}, turn(){facing=false},
  // caught: stand up and run on from here, with a little free road
  again(){bo.near=0;bo.z=8;facing=false;me.hit=0;me.safe=2.5;for(const t of things)if(t.kind!=='coin'&&t.s-D<15){t.on=false;t.o.visible=false}mode='run';v=5}, info:()=>({tri:gl.info.render.triangles,calls:gl.info.render.calls,geo:gl.info.memory.geometries}), state:()=>({mode,D,goal,v,lane:me.lane,y:me.y,slide:me.slide,slowed,near:bo.near,hit:me.hit,things:things.filter(t=>t.on).map(t=>[t.kind,t.lane,t.s-D])}),
  pause(on){paused=on}, cover(b,t){pad=[b,t]}};
/* ---------- fingers and keys: a swipe counts as soon as it is long enough ---------- */
let p0=null;
addEventListener('pointerdown',e=>{if(e.target===canvas)p0=[e.clientX,e.clientY]});
addEventListener('pointermove',e=>{if(!p0)return;const x=e.clientX-p0[0],y=e.clientY-p0[1];if(Math.max(Math.abs(x),Math.abs(y))<26)return;p0=null;acts[Math.abs(x)>Math.abs(y)?(x<0?'left':'right'):(y<0?'up':'down')]()});
addEventListener('pointerup',()=>p0=null);addEventListener('pointercancel',()=>p0=null);
addEventListener('keydown',e=>{const a={ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right',ArrowUp:'up',w:'up',' ':'up',ArrowDown:'down',s:'down'}[e.key];if(a&&mode==='run'){e.preventDefault();if(!e.repeat)acts[a]()}});
addEventListener('resize',size);size();await document.fonts?.load('800 40px Alegreya').catch(()=>{});window.onRunReady?.();window.ready3=1;requestAnimationFrame(frame)}
start().catch(e=>{document.querySelector('#panel').textContent='The game can’t open on this device. Please try another browser.';console.error(e)});
}

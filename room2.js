/* Unit 2: the dressing room behind the school stage. Built like room1.js; the paper cut-outs are in textures2.js. */
function buildRoom({T,WX,WZ,H,V,clamp,ease,paper,printed,cut,shade,at,box,sprite,flat,yarn,wall,way,add,tap,move}){
const WIN=[-2.7,2.5,2.2,2.7], DOOR=[-10.6,.001,1.5,3.95], WOOD='#5d3a26', TEAL='#3f7f7c', DARK='#2b5f60', GOLD='#e6b352', CREAM='#f8f0de', RED='#c94f43', PLUM='#5a2f47';
add(at(wall(22.32,[WIN,DOOR]),0,0,-WZ-.16)); way(DOOR[0],TEAL,'#6fa5a0');
const mesh=(g,c)=>shade(new THREE.Mesh(g,typeof c==='string'?paper(c):c));
const cyl=(p,a,b,h,x,y,z,c,n=18)=>{const m=mesh(new THREE.CylinderGeometry(a,b,h,n),c);m.position.set(x,y,z);p.add(m);return m};
const ball=(p,r,x,y,z,c)=>{const m=mesh(new THREE.IcosahedronGeometry(r,1),c);m.position.set(x,y,z);p.add(m);return m};
const lit=new THREE.MeshBasicMaterial({color:'#ffe9b0'});

/* ---------- the window: the town at night ---------- */
const wx=WIN[0]+1.1, view=add(at(new THREE.Group(),wx,WIN[1]+1.35,0));
view.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.4,3.6),new THREE.MeshBasicMaterial({map:T('night')})),0,.15,-4.3)); view.add(at(sprite('roofs',3,2.5),0,-.75,-4.05));
for(const [w,h,x,y] of [[2.6,.2,0,1.42],[2.8,.22,0,-1.42],[.2,2.85,-1.17,0],[.2,2.85,1.17,0],[.09,2.7,0,0],[2.2,.09,0,.25]])view.add(at(box(w,h,w<.1||h<.1?.1:.3,CREAM),x,y,-WZ+(w<.1||h<.1?-.08:.06)));
const rod=cyl(add(new THREE.Group()),.06,.06,3.9,wx,5.6,-3.08,WOOD,8); rod.rotation.z=Math.PI/2; for(const x of[-1.97,1.97])ball(view.parent,.13,wx+x,5.6,-3.08,GOLD);
add(at(sprite('curL',1.2,5,.06,.16),wx-1.4,3.05,-2.98)); add(at(sprite('curR',1.12,5,.06,.16),wx+1.4,3.05,-2.98));

/* ---------- the costumes: the small key falls out when he looks through them ---------- */
const rail=tap(add(at(new THREE.Group(),-6.1,0,-2.75)),'small'), bar=cyl(rail,.06,.06,4.5,0,3.95,0,GOLD,8); bar.rotation.z=Math.PI/2;
for(const x of[-2.2,2.2]){cyl(rail,.07,.07,3.9,x,2,0,WOOD,8);rail.add(at(box(.2,.14,1,WOOD),x,.1,0));ball(rail,.13,x,4.02,0,GOLD)}
const coats=[['dress',-1.42,1.62,2.95],['cape',.02,1.62,2.95],['jester',1.42,1.7,2.4]].map(([n,x,w,h])=>{const g=at(new THREE.Group(),x,3.98,.1);g.add(at(sprite(n,w,h,.07,.1),0,-h/2+.08,0));rail.add(g);return g});
cyl(rail,.48,.48,.5,1.4,.27,.25,printed('boxside'));cyl(rail,.52,.52,.14,1.4,.58,.25,RED);cyl(rail,.36,.36,.36,1.34,.83,.25,GOLD);cyl(rail,.4,.4,.11,1.34,1.05,.25,PLUM);
const small=tap(new THREE.Group(),'small'); rail.add(at(small,.1,2.6,.5)); small.visible=false; {const k=sprite('key1',.95,.46,.05);k.rotation.z=-Math.PI/2;small.add(k)}
add(at(sprite('masks',1.75,1.36),-6.1,5.05,-WZ+.14)); add(at(sprite('bill',.8,1.04,.02),-8.45,3.35,-WZ+.08)).rotation.z=.05;

/* ---------- the dressing table: a mirror with lamps, and three photos ---------- */
const mt=tap(add(at(new THREE.Group(),2.8,0,-WZ)),'photos');
mt.add(at(box(4.9,.16,1.15,'#b57e4f'),0,1.38,.62)); mt.add(at(box(4.6,.42,1,'#8c5a37'),0,1.1,.58));
for(const x of[-2.1,2.1])mt.add(at(box(.24,1,.9,WOOD),x,.5,.58));
for(const x of[-1.5,0,1.5]){mt.add(at(box(1.3,.3,.06,'#b57e4f'),x,1.1,1.1));ball(mt,.07,x,1.1,1.17,GOLD)}
mt.add(at(box(4.7,2.5,.12,[paper(GOLD),paper(GOLD),paper(GOLD),paper(GOLD),printed('mirror'),paper(GOLD)]),0,2.98,.12));
for(let i=0;i<8;i++)for(const y of[4.14]){const x=-2.1+i*.6;const b=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),lit);b.position.set(x,y,.26);if(y>3)mt.add(b)}
for(const x of[-2.2,2.2])for(const y of[2.25,2.75,3.25,3.75]){const b=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),lit);b.position.set(x,y,.26);mt.add(b)}
[0,1,2].forEach(i=>{const p=at(sprite(`photo${i}`,1.28,1.38,.03),-1.36+i*1.36,2.95+(i%2)*.1,.24);p.rotation.z=[.05,-.03,.04][i];mt.add(p)});
// on the table: brushes, powder, and the empty cushion of the star
cyl(mt,.15,.13,.34,-1.95,1.63,.75,TEAL,12);[['#c94f43',-.06,.12],['#e6b352',.03,-.1],['#f8f0de',.08,.2]].forEach(([c,x,r])=>{const b=cyl(mt,.025,.025,.6,-1.95+x,1.95,.75,c,6);b.rotation.z=-r;ball(mt,.07,-1.95+x+Math.sin(r)*.33,2.25,.75,CREAM)});
cyl(mt,.24,.24,.14,1.9,1.53,.8,'#dfa196');cyl(mt,.25,.25,.05,1.9,1.62,.8,CREAM);
{const c=mesh(new THREE.SphereGeometry(.42,16,10),PLUM);c.scale.set(1,.34,.72);c.position.set(0,1.58,.8);mt.add(c);for(const x of[-.38,.38])ball(mt,.06,x,1.58,.95,GOLD)}

/* ---------- the wardrobe ---------- */
const cb=tap(add(at(new THREE.Group(),7,0,-2.8)),'cupboard');
for(const [w,h,d,x,y,z,c] of [[2.9,.2,1.35,0,.14,0,WOOD],[2.66,3.15,.08,0,1.8,-.5,DARK],[.1,3.15,1.06,-1.3,1.8,0,TEAL],[.1,3.15,1.06,1.3,1.8,0,TEAL],[2.5,.08,1,0,1.25,0,'#b57e4f'],[2.66,.1,1.06,0,3.36,0,TEAL],[3.04,.18,1.4,0,3.5,0,GOLD]])cb.add(at(box(w,h,d,c),x,y,z));
for(const x of[-1.25,1.25])ball(cb,.14,x,.08,.55,GOLD);
const dl=new THREE.Group(), dr=new THREE.Group(), doorMat=n=>[paper(DARK),paper(DARK),paper(DARK),paper(DARK),printed(n),paper(DARK)]; cb.add(dl,dr);
dl.position.set(-1.26,0,.55); dl.add(at(box(1.24,2.96,.08,doorMat('wdL')),.62,1.78,0)); dr.position.set(1.26,0,.55); dr.add(at(box(1.24,2.96,.08,doorMat('wdR')),-.62,1.78,0));
[[RED,.9],[CREAM,1],[GOLD,.84],[PLUM,.95]].forEach(([c,w],i)=>cb.add(at(box(w,.17,.7,c),-.65,.36+i*.18,.05)));
for(const x of[.45,.85]){cb.add(at(box(.24,.16,.6,RED),x,.33,.12));cb.add(at(box(.24,.22,.26,RED),x,.44,-.1))}
const gold=tap(at(sprite('key2',1.2,.58,.06),.05,2.25,.25),'gold'); cb.add(gold);
// on top: a crown and a hat box
{const k=flat([[-.42,0],[.42,0],[.5,.62],[.24,.32],[0,.72],[-.24,.32],[-.5,.62]],GOLD,.1);cb.add(at(k,-.6,3.59,.1));for(const [x,y] of[[-.5,.64],[0,.74],[.5,.64]])ball(cb,.07,-.6+x,3.59+y,.15,RED)}
cyl(cb,.5,.5,.6,.7,3.89,0,printed('boxside'));cyl(cb,.54,.54,.15,.7,4.24,0,RED);

/* ---------- the film poster ---------- */
const sg=tap(add(at(new THREE.Group(),9.95,3.25,-WZ)),'sign'); sg.add(at(sprite('poster',1.75,2.45,.08),0,0,.12));

/* ---------- the rug, the music box and the dragon ---------- */
const rug=tap(add(at(new THREE.Group(),.8,.035,.8)),'rug'); const rs=sprite('rug',5.6,3.85,.04); rs.rotation.x=-Math.PI/2; rug.add(rs);
const mb=tap(add(at(new THREE.Group(),wx,0,-2.1)),'gift');
cyl(mb,.86,.86,.12,0,1.06,0,'#b57e4f',22);cyl(mb,.9,.9,.05,0,1,0,GOLD,22);cyl(mb,.11,.15,1,0,.5,0,WOOD,10);cyl(mb,.5,.56,.1,0,.05,0,WOOD,14);
const sides=printed('mbside'); mb.add(at(box(1.2,.66,.84,[sides,sides,paper('#3f1f33'),paper(RED),sides,sides]),0,1.46,0));
for(const x of[-.54,.54])for(const z of[-.36,.36])ball(mb,.08,x,1.14,z,GOLD);
const lid=at(new THREE.Group(),0,1.79,-.42); mb.add(lid); lid.add(at(box(1.28,.16,.92,[paper(RED),paper(RED),printed('mblid'),paper(PLUM),paper(RED),paper(RED)]),0,.08,.44)); ball(lid,.07,0,.06,.92,GOLD);
const inside=at(new THREE.Group(),0,1.2,0); mb.add(inside); inside.visible=false; inside.add(at(sprite('dancer',.62,1.31,.03),-.3,0,.05)); {const l=at(sprite('card',.74,.55,.03),.3,-.1,.1);l.rotation.z=-.1;inside.add(l)}
const dr2=tap(add(at(new THREE.Group(),-7,0,1.4)),'extra'); dr2.add(at(sprite('dragon',2,2.62,.08),0,1.31,0));

/* ---------- from the ceiling: the moon, clouds and stars of the stage, and a string of lamps ---------- */
for(const [n,x,y,w,h] of [['moon',4.9,5.05,1.35,1.35],['cloud',6.2,5.3,1.5,.87],['cloud',-9.1,5.35,1.35,.78],['pstar',-3.75,5.15,.72,.7],['pstar',1.05,5.25,.62,.6],['pstar',8.6,5.2,.72,.7],['pstar',2.6,5.0,.5,.48]]){add(at(sprite(n,w,h,.05),x,y,-2.1));add(at(box(.02,H-y-h/2+.05,.02,CREAM),x,(H+y+h/2)/2,-2.12))}

return {VIEWS:{sign:[[9.95,3.25,-WZ],[-.08,.03,1],2.1,2.7],rug:[[.8,0,.8],[0,1.15,1],3.4,2],photos:[[2.8,2.95,-WZ],[0,.03,1],4.7,2.7],cupboard:[[7,1.9,-2.3],[-.05,.16,1],3.1,3.4],gift:[[wx,1.95,-2.1],[.05,.36,1],2.1,2.5],exit:[[-9.85,2.2,-WZ],[.12,.05,1],2.6,4.1],small:[[-6.1,2.6,-WZ],[0,.05,1],4.4,3.4]},
SPOT:{sign:[9.8,-1.7],cupboard:[7,-1.0],gift:[-1.5,-.65],photos:[2.8,-1.6],rug:[.8,1.8],small:[-6.1,-1.5],exit:[-9.8,-1.7],extra:[-5.5,1.5]},
SOLID:[[wx,-2.1,1.15],[-7,1.4,.95]],
HIDE:[[-8.6,1.4,-2.8],[-3.3,1.4,-2.7],[-4.9,1.2,1.7],[.2,1.5,-2.7],[-1.6,3.7,-2.7],[5.6,1.4,-2.7],[3.6,1.5,1.4],[7.6,1.3,1.2],[10.3,1.4,-.4],[-10.1,1.4,-.2],[-3.4,3.6,-2.7]],
things:{sign:sg,rug,photos:mt,cupboard:cb,gift:mb,small:rail,gold,extra:dr2},
does:{
  // he looks through the costumes, and the key falls out
  takeSmall:then=>move(1700,t=>{coats.forEach((c,i)=>c.rotation.z=Math.sin(t*26+i)*.12*Math.max(0,1-t*1.7));const k=clamp((t-.45)/.55,0,1);small.visible=k>0;small.position.set(.1+.4*k,2.6-1.7*k*k+Math.sin(k*Math.PI)*.8,.5+1.1*k);small.rotation.y=k*Math.PI*2},()=>{coats.forEach(c=>c.rotation.z=0);small.visible=false;then&&then()}),
  takeGold:then=>move(800,t=>{gold.position.z=.25+t*1.4;gold.rotation.y=t*Math.PI*2},()=>{gold.visible=false;then&&then()}),
  openCupboard:then=>move(1100,t=>{dl.rotation.y=-1.95*ease(t);dr.rotation.y=1.95*ease(t)},then),
  // the little dancer comes up and turns, with the letter
  openGift:then=>{inside.visible=true;move(1700,t=>{lid.rotation.x=-1.75*ease(Math.min(1,t*1.6));inside.position.y=1.2+1.15*ease(Math.max(0,t*1.6-.6));inside.children[0].rotation.y=t*Math.PI*4},then)}}}}

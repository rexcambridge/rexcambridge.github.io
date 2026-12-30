/* Unit 1: Grace's living room. room.js gives the paper tools (box, sprite, flat ...) and puts the detective and the ghosts in.
   What a room gives back: things (what can be tapped), VIEWS (close-ups), SPOT (where he stands), SOLID (he walks round it),
   HIDE (where ghosts come out) and does (what moves). */
function buildRoom({T,WX,WZ,H,V,clamp,ease,paper,printed,cut,shade,at,box,sprite,flat,yarn,wall,way,add,tap,move}){
const WIN=[-3.65,2.35,2.1,2.95], DOOR=[9.15,.001,1.5,3.95];
add(at(wall(22.32,[WIN,DOOR]),0,0,-WZ-.16)); way(DOOR[0]);

/* ---------- back wall ---------- */
const view=add(at(new THREE.Group(),WIN[0]+1.05,WIN[1]+1.45,0));
view.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3.3,3.5),new THREE.MeshBasicMaterial({map:T('sky')})),0,0,-4.25));
view.add(at(sprite('hills',2.7,3.5),0,-.1,-4.08)); view.add(at(sprite('tree',1.05,2.3),-.55,-.25,-3.9));
for(const [w,h,x,y] of [[2.5,.2,0,1.55],[2.7,.22,0,-1.55],[.2,3.1,-1.12,0],[.2,3.1,1.12,0],[.09,2.95,0,0],[2.1,.09,0,.1]])view.add(at(box(w,h,w<.1||h<.1?.1:.3,'#d9b27c'),x,y,-WZ+(w<.1||h<.1?-.08:.06)));
view.add(at(box(2.9,.12,.6,'#e6c795'),0,-1.62,-WZ+.26));
const pot=at(new THREE.Group(),.62,-.97,-WZ+.32); view.add(pot); pot.add(sprite('plant',.98,1.18,.04)); pot.add(at(sprite('plant',.98,1.18,.04),0,0,0,Math.PI/2));
const rod=add(new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,3.7,8),paper('#5d3a26'))); shade(rod); rod.rotation.z=Math.PI/2; rod.position.set(-2.6,5.72,-3.08);
for(const x of[-4.5,-.75])add(at(shade(new THREE.Mesh(new THREE.IcosahedronGeometry(.13,1),paper('#e6b352'))),x,5.72,-3.08));
const cl=add(at(sprite('curL',1.35,5.2,.06,.16),-3.68,3.1,-2.98)), cr=add(at(sprite('curR',1.25,5.2,.06,.16),-1.5,3.1,-2.98));
// pictures
add(at(sprite('pic1',1.1,1.28),-6.95,5.0,-WZ+.12)); add(at(sprite('pic2',1.15,.96),-5.5,5.25,-WZ+.12)); add(at(sprite('clock',.85,.85),4.35+.05,5.2,-WZ+.12));

/* ---------- cupboard ---------- */
const cb=tap(add(at(new THREE.Group(),-6.3,0,-2.85)),'cupboard'), W='#8c5a37', L='#b57e4f';
for(const [w,h,d,x,y,z,c] of [[2.7,.18,1.3,0,.12,0,'#5d3a26'],[2.46,2.75,.08,0,1.55,-.5,'#5d3a26'],[.1,2.75,1.06,-1.2,1.55,0,W],[.1,2.75,1.06,1.2,1.55,0,W],[2.3,.08,1,0,1.5,0,L],[2.46,.1,1.06,0,2.9,0,W],[2.84,.16,1.36,0,3.03,0,L]])cb.add(at(box(w,h,d,c),x,y,z));
const dl=cb.add(new THREE.Group())&&new THREE.Group(), dr=new THREE.Group(); cb.add(dl,dr);
const doorMat=n=>[paper(L),paper(L),paper(L),paper(L),printed(n),paper(W)];
dl.position.set(-1.16,0,.55); dl.add(at(box(1.14,2.6,.08,doorMat('cdL')),.57,1.55,0));
dr.position.set(1.16,0,.55); dr.add(at(box(1.14,2.6,.08,doorMat('cdR')),-.57,1.55,0));
// inside: jars, plates and the gold key
[['#c94f43',-.8],['#5d9bb5',-.42],['#f8f0de',-.05]].forEach(([c,x])=>{const j=shade(new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.5,10),paper(c)));j.position.set(x,.5,.1);cb.add(j);const l=shade(new THREE.Mesh(new THREE.CylinderGeometry(.18,.18,.08,10),paper('#e6b352')));l.position.set(x,.79,.1);cb.add(l)});
for(let i=0;i<4;i++){const p=shade(new THREE.Mesh(new THREE.CylinderGeometry(.3-.02*i,.24,.05,14),paper(i%2?'#f8f0de':'#8a6d95')));p.position.set(.62,.26+.06*i,.05);cb.add(p)}
const gold=tap(cb.add(at(sprite('key2',1.15,.56,.06),.1,1.95,.25))&&cb.children[cb.children.length-1],'gold');
// on top: books
let bx=-1.2; [['#c94f43',.72,.2],['#3b7590',.86,.17],['#e6b352',.66,.24],['#f8f0de',.8,.18],['#567650',.9,.2],['#8a6d95',.76,.17]].forEach(([c,h,w],i)=>{const b=box(w,h,.62,c);b.position.set(bx+w/2,3.11+h/2,0);if(i===5){b.rotation.z=.2;b.position.x+=.1}cb.add(b);for(const y of[.14,-.14])cb.add(at(box(w+.012,.035,.63,c==='#e6b352'?'#c94f43':'#e6b352'),b.position.x,b.position.y+y*2.1*(i===5?0:1),0));bx+=w+.015});

/* ---------- the coats: the small key falls out when he looks through them ---------- */
const hooks=tap(add(at(new THREE.Group(),6.5,0,-WZ+.02)),'small');
hooks.add(at(box(4.1,.42,.1,'#8c5a37'),0,3.97,.05));
const pin=(x)=>{const m=shade(new THREE.Mesh(new THREE.CylinderGeometry(.05,.07,.3,8),paper('#e6b352')));m.rotation.x=Math.PI/2;hooks.add(at(m,x,3.97,.22));m.rotation.x=Math.PI/2};
const coats=[];
function coat(x,c,dark,len){pin(x);const g=at(new THREE.Group(),x,3.91,.14);hooks.add(g);coats.push(g);
  for(const k of[-1,1]){const a=flat([[-.15,0],[.15,0],[.19,-1.35],[0,-1.44,-.19,-1.35]],dark);a.position.set(k*.4,-.2,0);a.rotation.z=k*.13;g.add(a);const q=flat([[-.2,0],[.2,0],[.2,-.14],[-.2,-.14]],'#f8f0de',.09);q.position.set(k*.575,-1.4,-.005);q.rotation.z=k*.13;g.add(q)}
  g.add(at(flat([[-.2,0],[.2,0],[.48,-.06,.5,-.34],[.6,-len],[0,-len-.1,-.6,-len],[-.5,-.34],[-.48,-.06,-.2,0]],c),0,0,.08));
  g.add(at(flat([[-.02,-len+.02],[.02,-len+.02],[.02,-.3],[-.02,-.3]],dark,.02),0,0,.14));
  for(const k of[-1,1]){g.add(at(flat([[0,-.5],[k*.3,-.12],[k*.2,.05],[k*.05,.02]],dark,.04),0,0,.15));g.add(at(flat([[k*.18,-len*.62],[k*.44,-len*.62],[k*.44,-len*.62-.08],[k*.18,-len*.62-.08]],dark,.03),0,0,.14))}
  for(let i=0;i<3;i++){const b=shade(new THREE.Mesh(new THREE.CylinderGeometry(.055,.055,.04,12),paper('#f8f0de')));b.rotation.x=Math.PI/2;b.position.set(.1,-.68-i*.34,.17);g.add(b)}}
coat(-1.4,'#c94f43','#9c3830',1.95);coat(-.02,'#e6b352','#bd8a34',2.1);pin(.85);coat(1.6,'#5d9bb5','#3b7590',1.75);
hooks.add(at(box(4.1,.14,.8,'#b57e4f'),0,1.15,.45));for(const x of[-1.85,1.85])hooks.add(at(box(.14,1.1,.7,'#8c5a37'),x,.55,.45));
for(const [x,c] of[[-1.2,'#c94f43'],[-.8,'#c94f43'],[.7,'#567650'],[1.1,'#567650']]){hooks.add(at(box(.28,.62,.3,c),x,.32,.34));hooks.add(at(box(.28,.24,.56,c),x,.13,.47))}
// the small key hangs on an empty hook
const small=tap(new THREE.Group(),'small'); hooks.add(at(small,.85,3.2,.5)); small.visible=false; {const k=sprite('key1',.95,.46,.05);k.rotation.z=-Math.PI/2;small.add(k)}

/* ---------- side walls ---------- */
const kd=tap(at(new THREE.Group(),-9.4,0,-WZ,0),'sign'); add(kd);
kd.add(at(box(1.74,4.3,.1,[paper('#b3673f'),paper('#b3673f'),paper('#b3673f'),paper('#b3673f'),printed('kdoor'),paper('#b3673f')]),0,2.15,.06));
for(const [w,h,x,y] of [[.24,4.55,-.98,2.27],[.24,4.55,.98,2.27],[2.2,.24,0,4.42]])kd.add(at(box(w,h,.24,'#f8f0de'),x,y,.08));
const bd=tap(at(new THREE.Group(),1.9,3.55,-WZ,0),'photos'); add(bd);
bd.add(at(box(4.6,2.25,.1,[paper('#5d3a26'),paper('#5d3a26'),paper('#5d3a26'),paper('#5d3a26'),printed('cork'),paper('#5d3a26')]),0,0,.06));
[0,1,2].forEach(i=>{const p=at(sprite(`photo${i}`,1.32,1.43,.03),-1.42+i*1.42,-.03+(i%2)*.08,.17);p.rotation.z=[.05,-.04,.03][i];bd.add(p)});
yarn([-1.4,.64,.25],[0,.72,.25],bd);yarn([0,.72,.25],[1.42,.64,.25],bd);

/* ---------- on the floor ---------- */
const rug=tap(add(at(new THREE.Group(),1.6,.035,.7)),'rug'); const rs=sprite('rug',5.4,3.7,.04); rs.rotation.x=-Math.PI/2; rug.add(rs);
const gift=tap(add(at(new THREE.Group(),-2.6,0,-2.0,-.3)),'gift');
gift.add(at(box(1.35,1.15,1.35,[...Array(6)].map((x,i)=>i===2||i===3?paper('#26343f'):printed('gift'))),0,.58,0));
const lidG=new THREE.Group(); lidG.position.set(0,1.15,-.72); gift.add(lidG);
lidG.add(at(box(1.48,.26,1.48,[...Array(6)].map((x,i)=>i===2?printed('lid'):paper('#5d9bb5'))),0,.13,.72));
for(const r of[0,Math.PI/2])lidG.add(at(box(.25,.265,1.492,'#f8f0de'),0,.13,.72,r));
for(const r of[0,Math.PI/2])lidG.add(at(sprite('bow',1.25,.7,.04),0,.6,.72,r));
const letter=gift.add(at(sprite('card',1.05,.78,.03),0,.55,0))&&gift.children[gift.children.length-1]; letter.visible=false;
// party table
const tb=tap(add(at(new THREE.Group(),-4.7,0,1.9)),'extra'), cyl=(a,b,h,y,c,n=20,x=0,z=0)=>{const m=shade(new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,n),paper(c)));m.position.set(x,y,z);tb.add(m);return m};
cyl(.95,.95,.1,1.35,'#f8f0de');cyl(.98,1.06,.34,1.2,'#c94f43',16);cyl(.12,.12,1.2,.65,'#5d3a26',10);cyl(.5,.6,.1,.06,'#5d3a26',14);
cyl(.62,.62,.05,1.44,'#e6b352');cyl(.5,.5,.34,1.63,'#efc4a0',18);cyl(.52,.52,.08,1.82,'#f8f0de',18);cyl(.33,.33,.28,1.99,'#c94f43',16);cyl(.35,.35,.07,2.14,'#f8f0de',16);
for(let i=0;i<5;i++){const a=i*1.257;cyl(.025,.025,.26,2.3,['#5d9bb5','#e6b352'][i%2],6,.2*Math.cos(a),.2*Math.sin(a));const f=shade(new THREE.Mesh(new THREE.ConeGeometry(.045,.12,5),paper('#e6b352')));f.position.set(.2*Math.cos(a),2.49,.2*Math.sin(a));tb.add(f)}
for(let i=0;i<9;i++){const a=i*.698,b=shade(new THREE.Mesh(new THREE.IcosahedronGeometry(.07,0),paper('#c94f43')));b.position.set(.43*Math.cos(a),1.9,.43*Math.sin(a));tb.add(b)}
const balloons=add(at(new THREE.Group(),-4.7,0,-2.95));
[['#e6b352',-.1,4.25,0],['#c94f43',.42,4.75,.3],['#8a6d95',.1,3.75,.75]].forEach(([c,x,y,z])=>{const b=shade(new THREE.Mesh(new THREE.SphereGeometry(.43,12,9),new THREE.MeshStandardMaterial({color:c,map:T('paper'),roughness:1,flatShading:true})));b.scale.y=1.18;b.position.set(x,y,z);balloons.add(b);const k=shade(new THREE.Mesh(new THREE.ConeGeometry(.08,.13,6),paper(c)));k.position.set(x,y-.54,z);balloons.add(k);yarn([x,y-.6,z],[.35,.1,.5],balloons,'#f8f0de',-.1)});
for(const x of[-5.4,4.6])add(at(sprite('bunting',9.9,1.5,.02,.0),x,5.55,-2.4));


return {VIEWS:{sign:[[-9.4,2.85,-WZ],[.12,.04,1],2.2,2.6],rug:[[1.6,0,.7],[0,1.15,1],3.4,2],photos:[[1.9,3.5,-WZ],[0,0,1],4.6,2.4],cupboard:[[-6.3,1.65,-2.3],[.06,.2,1],2.9,3],gift:[[-2.6,1.35,-2],[-.05,.5,1],2.1,2.6],exit:[[9.9,2.2,-WZ],[-.12,.05,1],2.6,4.1],small:[[6.7,2.7,-WZ],[0,.05,1],4.2,3.2]},
SPOT:{sign:[-9.3,-1.75],cupboard:[-6.2,-1.0],gift:[-2.5,-.45],photos:[1.9,-1.75],rug:[1.6,1.7],small:[6.5,-1.75],exit:[9.8,-1.75],extra:[-3.1,1.9]},
SOLID:[[-2.6,-2,1.15],[-4.7,1.9,1.25]],
HIDE:[[-8.05,1.3,-2.8],[-5.4,4.2,-3.05],[-3.7,1.9,1.1],[-.95,1.3,-2.7],[-2.6,3.4,-2.75],[3.9,1.3,-2.8],[7.7,1.6,-2.3],[10.3,1.4,-.6],[-10.1,1.4,.3],[4.9,1.2,1.7],[.5,1.2,-2.6]],
things:{sign:kd,rug,photos:bd,cupboard:cb,gift,small:hooks,gold,extra:tb},
does:{
  // he looks through the coats, and the key falls out
  takeSmall:then=>move(1700,t=>{coats.forEach((c,i)=>c.rotation.z=Math.sin(t*26+i)*.13*Math.max(0,1-t*1.7));const k=clamp((t-.45)/.55,0,1);small.visible=k>0;small.position.set(.85-.5*k,3.2-2.2*k*k+Math.sin(k*Math.PI)*.8,.5+1.1*k);small.rotation.y=k*Math.PI*2},()=>{coats.forEach(c=>c.rotation.z=0);small.visible=false;then&&then()}),
  takeGold:then=>move(800,t=>{gold.position.z=.25+t*1.4;gold.rotation.y=t*Math.PI*2},()=>{gold.visible=false;then&&then()}),
  openCupboard:then=>move(1100,t=>{dl.rotation.y=-1.95*ease(t);dr.rotation.y=1.95*ease(t)},then),
  openGift:then=>{letter.visible=true;move(1300,t=>{lidG.rotation.x=-1.9*ease(Math.min(1,t*1.5));letter.position.y=.55+1.35*ease(Math.max(0,t*1.6-.6));letter.rotation.x=-.12},then)},
}}}

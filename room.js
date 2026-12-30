{
const canvas=document.querySelector('#c');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const load=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
// The room is a long paper stage: 22 wide, 7 deep, 6.2 high, open at the front. The back wall is at z = -3.5.
const WX=11, WZ=3.5, H=6.2;

async function start(){
const IMG={}; await Promise.all(Object.entries(TEX).map(async([k,v])=>IMG[k]=await load(v)));
const gl=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
gl.setPixelRatio(Math.min(devicePixelRatio||1,2)); gl.shadowMap.enabled=true; gl.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(), cam=new THREE.PerspectiveCamera(38,1,.3,90);
const tex={}, aniso=Math.min(8,gl.capabilities.getMaxAnisotropy());
const T=(n,img=IMG[n])=>{if(!tex[n]){const t=new THREE.Texture(img);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=aniso;t.needsUpdate=true;tex[n]=t}return tex[n]};
T('paper').wrapS=T('paper').wrapT=THREE.RepeatWrapping; for(const n of['wall','floor'])T(n).wrapS=THREE.MirroredRepeatWrapping;
/* ---------- materials and paper pieces ---------- */
const mats={};
const paper=c=>mats[c]||(mats[c]=new THREE.MeshStandardMaterial({color:c,map:T('paper'),roughness:1}));
const printed=n=>mats['p'+n]||(mats['p'+n]=new THREE.MeshStandardMaterial({map:T(n),roughness:1}));
const cut=n=>mats['c'+n]||(mats['c'+n]=new THREE.MeshStandardMaterial({map:T(n),roughness:1,alphaTest:.5,side:THREE.DoubleSide}));
// the same outline in plain card: used behind a cut-out, so its edge shows the thickness of the paper
function card(n){const k='card-'+n;if(!tex[k]){const i=IMG[n],c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#efe4cb';x.fillRect(0,0,c.width,c.height);T(k,c)}
  return mats[k]||(mats[k]=new THREE.MeshStandardMaterial({map:tex[k],roughness:1,alphaTest:.5,side:THREE.DoubleSide}))}
const shade=m=>{m.castShadow=m.receiveShadow=true;return m};
const at=(o,x,y,z,ry=0)=>{o.position.set(x,y,z);o.rotation.y=ry;return o};
const box=(w,h,d,m)=>shade(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),Array.isArray(m)?m:typeof m==='string'?paper(m):m));
function sprite(n,w,h,thick=.07,bend=0){
  const g=new THREE.Group(), geo=new THREE.PlaneGeometry(w,h,bend?16:1,1);
  if(bend){const p=geo.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,-bend*(p.getX(i)/w*2)**2);geo.computeVertexNormals()}
  g.add(shade(new THREE.Mesh(geo,cut(n))));
  for(let k=1;k<=4;k++){const m=new THREE.Mesh(geo,card(n));m.position.z=-thick*k/4;m.receiveShadow=true;g.add(m)}
  return g}
const room=new THREE.Group(); scene.add(room);
const add=(o,p=room)=>{p.add(o);return o};
const acts=[]; // tappable things
const tap=(o,name)=>{o.userData.act=name;acts.push(o);return o};

/* ---------- light: the lamps are off, he has a torch ---------- */
const sky=new THREE.HemisphereLight('#8fa6d8','#4a3f58',.95); scene.add(sky);
const sun=new THREE.DirectionalLight('#a9bdf0',.55); sun.position.set(-5,9,10); scene.add(sun);
const torch=new THREE.SpotLight('#ffe6b0',42,16,.5,.55,1.1); torch.castShadow=true; torch.shadow.mapSize.set(1024,1024); torch.shadow.bias=-.002; torch.shadow.normalBias=.03; torch.shadow.radius=4; torch.shadow.camera.near=.4; scene.add(torch,torch.target);
const lamp=new THREE.PointLight('#ffd9a0',16,8,1.3); scene.add(lamp); // a little light around him
const doorLight=new THREE.PointLight('#ffdf8e',0,9,1.4); doorLight.position.set(9.9,2.4,-3.9); scene.add(doorLight);

/* ---------- the box ---------- */
const CARD='#c79a63';
const desk=new THREE.Mesh(new THREE.PlaneGeometry(90,90),new THREE.ShadowMaterial({opacity:.24,color:'#4a2c10'})); desk.rotation.x=-Math.PI/2; desk.position.y=-.36; desk.receiveShadow=true; scene.add(desk);
add(at(box(22.5,.34,7.5,CARD),0,-.18,0));
const fg=new THREE.PlaneGeometry(22,7);for(let i=0;i<4;i++)fg.attributes.uv.setX(i,fg.attributes.uv.getX(i)*2.2);
const fl=add(shade(new THREE.Mesh(fg,printed('floor')))); fl.rotation.x=-Math.PI/2; fl.castShadow=false;
function wall(w,holes=[],off=0){
  const s=new THREE.Shape([[-w/2,0],[w/2,0],[w/2,H],[-w/2,H]].map(p=>new THREE.Vector2(...p)));
  holes.forEach(([x,y,a,b])=>s.holes.push(new THREE.Path([[x,y],[x,y+b],[x+a,y+b],[x+a,y]].map(p=>new THREE.Vector2(...p)))));
  const g=new THREE.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false}), uv=g.attributes.uv, p=g.attributes.position;
  for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getX(i)+w/2+off)/12,p.getY(i)/6.34);
  return shade(new THREE.Mesh(g,[printed('wall'),paper(CARD)]))}
const WIN=[-3.65,2.35,2.1,2.95], DOOR=[9.15,0,1.5,3.95];
add(at(wall(22.32,[WIN,[DOOR[0],.001,DOOR[2],DOOR[3]]]),0,0,-WZ-.16));
const side=s=>{const g=add(new THREE.Group());g.position.set(s*WX,0,0);const m=wall(7,[],0);m.castShadow=false;m.rotation.y=-s*Math.PI/2;m.position.x=s*.16;g.add(m);return g};
const left=side(-1), right=side(1);

for(const [w,d,x,z] of [[22,.16,0,-WZ+.08],[.16,7,-WX+.08,0],[.16,7,WX-.08,0]])add(at(box(w,.22,d,'#f8f0de'),x,H-.11,z));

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
// exit
const dx=DOOR[0], fr='#5d3a26';
for(const [w,h,x,y] of [[.2,4.15,dx-.08,2.05],[.2,4.15,dx+1.58,2.05],[1.86,.2,dx+.75,4.05]])add(at(box(w,h,.34,fr),x,y,-WZ+.04));
const glow=add(at(new THREE.Mesh(new THREE.PlaneGeometry(2.6,4.6),new THREE.MeshBasicMaterial({color:'#ffe9a8'})),dx+.75,2.1,-WZ-1.2)); glow.visible=false;
const hall=add(at(new THREE.Mesh(new THREE.PlaneGeometry(1.7,4.1),new THREE.MeshBasicMaterial({color:'#2a2018'})),dx+.75,2,-WZ-.3));
const exit=tap(add(at(new THREE.Group(),dx+.03,0,-WZ+.02)),'exit');
exit.add(at(box(1.44,3.9,.1,[paper('#557a72'),paper('#557a72'),paper('#557a72'),paper('#557a72'),printed('xdoor'),paper('#7a9f94')]),.72,1.96,0));
add(at(sprite('exit',1.35,.6),dx+.75,4.62,-WZ+.16));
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
const flat=(pts,c,d=.06)=>{const s=new THREE.Shape();s.moveTo(...pts[0]);pts.slice(1).forEach(p=>p.length===2?s.lineTo(...p):s.quadraticCurveTo(...p));return shade(new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),paper(c)))};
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
const kd=tap(at(new THREE.Group(),-9.4,0,-WZ,0),'kitchen'); add(kd);
kd.add(at(box(1.74,4.3,.1,[paper('#b3673f'),paper('#b3673f'),paper('#b3673f'),paper('#b3673f'),printed('kdoor'),paper('#b3673f')]),0,2.15,.06));
for(const [w,h,x,y] of [[.24,4.55,-.98,2.27],[.24,4.55,.98,2.27],[2.2,.24,0,4.42]])kd.add(at(box(w,h,.24,'#f8f0de'),x,y,.08));
const bd=tap(at(new THREE.Group(),1.9,3.55,-WZ,0),'photos'); add(bd);
bd.add(at(box(4.6,2.25,.1,[paper('#5d3a26'),paper('#5d3a26'),paper('#5d3a26'),paper('#5d3a26'),printed('cork'),paper('#5d3a26')]),0,0,.06));
[0,1,2].forEach(i=>{const p=at(sprite(`photo${i}`,1.32,1.43,.03),-1.42+i*1.42,-.03+(i%2)*.08,.17);p.rotation.z=[.05,-.04,.03][i];bd.add(p)});
const yarn=(a,b,p,c='#c23f35',sag=.18)=>{const m=[(a[0]+b[0])/2,(a[1]+b[1])/2-sag,(a[2]+b[2])/2];p.add(shade(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a,m,b].map(v=>new THREE.Vector3(...v))),14,.018,5),paper(c))))};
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
/* the detective: a paper puppet. dir: where he looks; the torch points there */
const fox=tap(add(at(new THREE.Group(),0,0,1.6)),'fox'), puppet=new THREE.Group(); fox.add(puppet);
const FW=2.3, FH=3.14, part=(n,x,y,z)=>{const g=new THREE.Group(),m=sprite(n,FW,FH,.05);g.position.set(x,y,z);m.position.set(-x,FH/2-.07-y,0);g.add(m);puppet.add(g);return g};
const tail=part('f_tail',.3,1.05,-.1), legL=part('f_legL',-.16,.72,-.03), legR=part('f_legR',.16,.72,-.05), fbody=part('f_body',0,0,.06), fback=part('f_back',0,0,.06); fback.visible=false;
const me={x:0,z:1.6,dx:-1,dz:0,flip:1,walk:0,ph:0};
// party table
const tb=tap(add(at(new THREE.Group(),-4.7,0,1.9)),'cake'), cyl=(a,b,h,y,c,n=20,x=0,z=0)=>{const m=shade(new THREE.Mesh(new THREE.CylinderGeometry(a,b,h,n),paper(c)));m.position.set(x,y,z);tb.add(m);return m};
cyl(.95,.95,.1,1.35,'#f8f0de');cyl(.98,1.06,.34,1.2,'#c94f43',16);cyl(.12,.12,1.2,.65,'#5d3a26',10);cyl(.5,.6,.1,.06,'#5d3a26',14);
cyl(.62,.62,.05,1.44,'#e6b352');cyl(.5,.5,.34,1.63,'#efc4a0',18);cyl(.52,.52,.08,1.82,'#f8f0de',18);cyl(.33,.33,.28,1.99,'#c94f43',16);cyl(.35,.35,.07,2.14,'#f8f0de',16);
for(let i=0;i<5;i++){const a=i*1.257;cyl(.025,.025,.26,2.3,['#5d9bb5','#e6b352'][i%2],6,.2*Math.cos(a),.2*Math.sin(a));const f=shade(new THREE.Mesh(new THREE.ConeGeometry(.045,.12,5),paper('#e6b352')));f.position.set(.2*Math.cos(a),2.49,.2*Math.sin(a));tb.add(f)}
for(let i=0;i<9;i++){const a=i*.698,b=shade(new THREE.Mesh(new THREE.IcosahedronGeometry(.07,0),paper('#c94f43')));b.position.set(.43*Math.cos(a),1.9,.43*Math.sin(a));tb.add(b)}
const balloons=add(at(new THREE.Group(),-4.7,0,-2.95));
[['#e6b352',-.1,4.25,0],['#c94f43',.42,4.75,.3],['#8a6d95',.1,3.75,.75]].forEach(([c,x,y,z])=>{const b=shade(new THREE.Mesh(new THREE.SphereGeometry(.43,12,9),new THREE.MeshStandardMaterial({color:c,map:T('paper'),roughness:1,flatShading:true})));b.scale.y=1.18;b.position.set(x,y,z);balloons.add(b);const k=shade(new THREE.Mesh(new THREE.ConeGeometry(.08,.13,6),paper(c)));k.position.set(x,y-.54,z);balloons.add(k);yarn([x,y-.6,z],[.35,.1,.5],balloons,'#f8f0de',-.1)});
for(const x of[-5.4,4.6])add(at(sprite('bunting',9.9,1.5,.02,.0),x,5.55,-2.4));

/* ---------- camera: from the front, it goes along with him ---------- */
const V=(x,y,z)=>new THREE.Vector3(x,y,z), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const go={p:V(0,5,14),yaw:0,pitch:-.17}, now={p:V(0,6,18),yaw:0,pitch:-.17};
let focus=null, dirty=true, pad=[0,0,0], tx=1, ty=1; // tx, ty: how much one step forward shows of the free part of the screen
function size(){const w=innerWidth,h=innerHeight,[r,b,t]=pad;gl.setSize(w,h,false);cam.aspect=w/h;
  const f=Math.tan(cam.fov*Math.PI/360);ty=f*Math.max(.2,1-(t+b)/h);tx=f*cam.aspect*(w-r)/w;
  cam.setViewOffset(w,h,r/2,(b-t)/2,w,h);cam.updateProjectionMatrix();focus?look(focus):follow();dirty=true}
// what to look at: the middle, the way back to the camera, and the width and height that must fit
const VIEWS={kitchen:[[-9.4,2.85,-WZ],[.12,.04,1],2.2,2.6],rug:[[1.6,0,.7],[0,1.15,1],3.4,2],photos:[[1.9,3.5,-WZ],[0,0,1],4.6,2.4],cupboard:[[-6.3,1.65,-2.3],[.06,.2,1],2.9,3],gift:[[-2.6,1.35,-2],[-.05,.5,1],2.1,2.6],exit:[[9.9,2.2,-WZ],[-.12,.05,1],2.6,4.1],small:[[6.7,2.7,-WZ],[0,.05,1],4.2,3.2]};
const look=n=>{focus=n;const [t,d,w,h]=VIEWS[n],to=V(...t),dir=V(...d).normalize();go.p.copy(to).addScaledVector(dir,Math.max(w/2/tx,h/2/ty)+.3);
  const v=to.sub(go.p);go.yaw=Math.atan2(v.x,-v.z);go.pitch=Math.atan2(v.y,Math.hypot(v.x,v.z));fox.visible=crowd.visible=false;dirty=true};
const follow=()=>{const r=Math.max(3.5/tx,3.45/ty),half=Math.max(0,WX+.3-r*tx);go.p.set(clamp(me.x,-half,half),2.75+r*Math.sin(.17),r*Math.cos(.17)-.6);go.yaw=0;go.pitch=-.17};
const out=()=>{focus=null;fox.visible=crowd.visible=true;follow();dirty=true};

/* ---------- walking ---------- */
// where he stands to look at a thing
const SPOT={kitchen:[-9.3,-1.75],cupboard:[-6.2,-1.0],gift:[-2.5,-.45],photos:[1.9,-1.75],rug:[1.6,1.7],small:[6.5,-1.75],exit:[9.8,-1.75],cake:[-3.1,1.9]};
const SOLID=[[-2.6,-2,1.15],[-4.7,1.9,1.25]], stick={x:0,z:0}; let path=null;
const walkTo=(x,z,then)=>{path={x:clamp(x,-10.2,10.2),z:clamp(z,-1.8,2.8),then,best:1e9,t:0};dirty=true};
const spotOf=n=>n==='gold'?SPOT.cupboard:SPOT[n];
function step(dt){
  let dx=stick.x,dz=stick.z;
  if(dx||dz)path=null;
  else if(path){const a=path.x-me.x,b=path.z-me.z,d=Math.hypot(a,b);path.t+=dt;if(d<path.best-.03){path.best=d;path.t=0}
    if(d<.12||path.t>.7){const p=path;path=null;me.walk=0;p.then&&p.then();return}
    const k=Math.min(1,d*3+.25);dx=a/d*k;dz=b/d*k}
  const m=Math.hypot(dx,dz);me.walk=m;if(!m)return;
  const sp=5.2*dt;me.x+=dx*sp;me.z+=dz*sp;me.ph+=m*dt*11;
  const l=Math.hypot(dx,dz);me.dx=dx/l;me.dz=dz/l;if(Math.abs(me.dx)>.25)me.flip=me.dx<0?1:-1;
  for(const [x,z,r] of SOLID){const a=me.x-x,b=me.z-z,d=Math.hypot(a,b);if(d<r){const s=(a*dz-b*dx)>0?-1:1;me.x=x+a/d*r+b/d*s*sp*.8;me.z=z+b/d*r-a/d*s*sp*.8}}
  me.x=clamp(me.x,-10.2,10.2);me.z=clamp(me.z,-1.8,2.8)}
function pose(a){
  const w=Math.min(1,me.walk),s=Math.sin(me.ph),up=me.dz<-.55;
  fox.position.set(me.x,Math.abs(Math.cos(me.ph))*.1*w,me.z);puppet.scale.x+=(me.flip-puppet.scale.x)*Math.min(1,a*1.6);
  legL.rotation.z=s*.42*w;legR.rotation.z=-s*.42*w;puppet.rotation.z=s*.035*w;tail.rotation.z=s*.12*w;fbody.visible=tail.visible=!up;fback.visible=up;
  const hx=me.x-me.flip*.85*(up?.3:1),t=torch.target.position;torch.position.set(hx,1.5,me.z+(up?-.4:.35));
  // in a close-up the torch shines on the thing itself
  if(focus){const [c,d]=VIEWS[focus];torch.position.copy(V(...d)).normalize().multiplyScalar(4.6).add(V(...c));torch.position.y+=.6;t.set(...c);torch.angle=.62;torch.intensity=20;torch.target.updateMatrixWorld();lamp.position.set(c[0],3.6,c[2]+4);return false}
  torch.angle=.5;torch.intensity=42;
  t.lerp(V(me.x+me.dx*4,up?2.6:1.5-Math.abs(me.dz)*.9,me.z+me.dz*4),Math.min(1,a*1.3));torch.target.updateMatrixWorld();lamp.position.set(me.x,3.6,me.z+2.4);
  return Math.abs(me.flip-puppet.scale.x)>.02||t.distanceTo(V(me.x+me.dx*4,up?2.6:1.5-Math.abs(me.dz)*.9,me.z+me.dz*4))>.05}

/* ---------- word ghosts: three at a time, small and shy until he comes near ---------- */
const HIDE=[[-8.05,1.3,-2.8],[-5.4,4.2,-3.05],[-3.7,1.9,1.1],[-.95,1.3,-2.7],[-2.6,3.4,-2.75],[3.9,1.3,-2.8],[7.7,1.6,-2.3],[10.3,1.4,-.6],[-10.1,1.4,.3],[4.9,1.2,1.7],[.5,1.2,-2.6]];
const glowing=n=>{const m=cut(n);m.emissive.set('#ffffff');m.emissiveMap=m.map;m.emissiveIntensity=n[1]==='0'?.12:.25;if(n[1]==='0')m.color.set('#d9d2c2');return n};
const crowd=add(new THREE.Group());
const ghosts=[0,1,2].map(i=>{const g=tap(add(new THREE.Group(),crowd),'ghost'+i),a=sprite(glowing(`g${i}a`),1.5,1.75,.05),b=sprite(glowing(`g${i}b`),1.5,1.75,.05);g.add(a,b);b.visible=g.visible=false;return Object.assign(g,{a,b,spot:-1,size:0,home:V(0,0,0),moving:false})});
const ghostStand=g=>[g.home.x+(me.x<g.home.x?-1.7:1.7)*(Math.abs(g.home.x)>9?Math.sign((me.x-g.home.x)*(me.x<g.home.x?-1:1)):1),g.home.z+.9];
const ghostFar=g=>g.visible&&!g.moving?Math.hypot(g.home.x-me.x,g.home.z-me.z):99;
const nearest=()=>ghosts.reduce((m,g)=>ghostFar(g)<ghostFar(m)?g:m);
const freeSpot=()=>{const o=HIDE.map((h,i)=>i).filter(i=>!ghosts.some(g=>g.spot===i)&&Math.hypot(HIDE[i][0]-me.x,HIDE[i][2]-me.z)>3.2);return o[Math.floor(Math.random()*o.length)]};
function haunt(t,dt){let any=false;ghosts.forEach((g,i)=>{if(!g.visible)return;any=true;if(g.moving)return;const near=ghostFar(g)<3.1,to=near?1:.62;
  g.size+=(to-g.size)*(calm?1:Math.min(1,dt*7));g.a.visible=!near;g.b.visible=near;g.scale.setScalar(Math.max(.01,g.size));
  const k=calm?0:t/1000+i*2;g.position.set(g.home.x+Math.sin(k*1.1)*.12+(near&&!calm?Math.sin(t/32)*.03:0),g.home.y+Math.sin(k*2)*.12,g.home.z);g.rotation.z=Math.sin(k*1.5)*.07});return any}

/* ---------- what the game can do with the room (used by play.js) ---------- */
const tw=[], ease=t=>t<.5?2*t*t:1-(2-2*t)**2/2;
const move=(ms,fn,then)=>{if(calm)ms=1;tw.push({t0:performance.now(),ms,fn,then});dirty=true};
const things={kitchen:kd,rug,photos:bd,cupboard:cb,gift,exit,small:hooks,gold,fox,cake:tb,ghost0:ghosts[0],ghost1:ghosts[1],ghost2:ghosts[2]};
const R3={
  look, out,
  wobble(n){const o=things[n],r=o.rotation.z;move(700,t=>o.rotation.z=r+Math.sin(t*Math.PI*5)*.05*(1-t),()=>o.rotation.z=r)},
  // he looks through the coats, and the key falls out
  takeSmall:then=>move(1700,t=>{coats.forEach((c,i)=>c.rotation.z=Math.sin(t*26+i)*.13*Math.max(0,1-t*1.7));const k=clamp((t-.45)/.55,0,1);small.visible=k>0;small.position.set(.85-.5*k,3.2-2.2*k*k+Math.sin(k*Math.PI)*.8,.5+1.1*k);small.rotation.y=k*Math.PI*2},()=>{coats.forEach(c=>c.rotation.z=0);small.visible=false;then&&then()}),
  steer(x,z){stick.x=x;stick.z=z;dirty=true},
  stop(){stick.x=stick.z=0;path=null;me.walk=0;dirty=true},
  // walk to a thing, turn to it, then do something
  goTo(n,then){if(n==='fox')return then&&then();const [x,z]=n.startsWith('ghost')?ghostStand(things[n]):spotOf(n);walkTo(x,z,()=>{const o=V(0,0,0);new THREE.Box3().setFromObject(things[n]).getCenter(o);const a=o.x-me.x,b=o.z-me.z,d=Math.hypot(a,b)||1;if(n!=='rug'){me.dx=a/d;me.dz=b/d;if(Math.abs(me.dx)>.25)me.flip=me.dx<0?1:-1;dirty=true}then&&then()})},
  near(){let b=null,m=1.7;for(const n in SPOT){const d=Math.hypot(SPOT[n][0]-me.x,SPOT[n][1]-me.z);if(d<m){m=d;b=n}}return b},
  me:()=>[me.x,me.z],
  // a ghost comes out at a free place; flee: it flies to another one; suck: into the jar
  ghost(i){const g=ghosts[i];g.spot=freeSpot();g.home.set(...HIDE[g.spot]);g.size=.01;g.moving=false;g.visible=true;dirty=true},
  flee(i,then){const g=ghosts[i],a=g.position.clone();g.spot=freeSpot();g.home.set(...HIDE[g.spot]);g.moving=true;g.a.visible=true;g.b.visible=false;
    move(1300,t=>{const k=ease(t);g.position.lerpVectors(a,g.home,k);g.position.y+=Math.sin(k*Math.PI)*1.6;g.position.z+=Math.sin(k*Math.PI)*1.5;g.rotation.z=Math.sin(t*18)*.25;g.scale.setScalar(1-.38*k)},()=>{g.moving=false;g.size=.62;then&&then()})},
  suck(i,then){const g=ghosts[i],a=g.position.clone();g.moving=true;move(900,t=>{const k=t*t;g.position.lerpVectors(a,torch.position,k);g.rotation.z=k*9;g.scale.set(1-.95*k,1-.9*k,1)},()=>{g.visible=g.moving=false;g.spot=-1;then&&then()})},
  ghostNear(){const g=nearest();return ghostFar(g)<3.1?ghosts.indexOf(g):-1},
  ghostAny(){const g=nearest();return ghostFar(g)<99?ghosts.indexOf(g):-1},
  lights(){sky.color.set('#fff6e4');sky.groundColor.set('#c09a72');sky.intensity=2.1;sun.color.set('#fff0d2');sun.intensity=1.6;lamp.intensity=4;dirty=true},
  takeGold:then=>move(800,t=>{gold.position.z=.25+t*1.4;gold.rotation.y=t*Math.PI*2},()=>{gold.visible=false;then&&then()}),
  openCupboard:then=>move(1100,t=>{dl.rotation.y=-1.95*ease(t);dr.rotation.y=1.95*ease(t)},then),
  openGift:then=>{letter.visible=true;move(1300,t=>{lidG.rotation.x=-1.9*ease(Math.min(1,t*1.5));letter.position.y=.55+1.35*ease(Math.max(0,t*1.6-.6));letter.rotation.x=-.12},then)},
  openExit:then=>{glow.visible=true;hall.visible=false;move(1500,t=>{exit.rotation.y=-1.75*ease(t);doorLight.intensity=26*t},then)},
  // where a thing is on the screen
  at(n){const c=new THREE.Box3().setFromObject(things[n]).getCenter(V(0,0,0)).project(cam);return{x:(c.x+1)/2*innerWidth,y:(1-c.y)/2*innerHeight}},
  // the panel covers part of the screen: keep the picture in the free part
  cover(w,h,t=0){if(w!==pad[0]||h!==pad[1]||t!==pad[2]){pad=[w,h,t];size()}}
};
/* ---------- touch ---------- */
const pts=new Map(); let moved=0; const ray=new THREE.Raycaster();
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===1)moved=0});
canvas.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(p)moved=Math.max(moved,Math.hypot(e.clientX-p[0],e.clientY-p[1]))});
const up=e=>{if(!pts.delete(e.pointerId)||e.type!=='pointerup'||moved>14||!window.canWalk?.())return;
  ray.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam);
  for(const h of ray.intersectObjects(scene.children,true)){
    // look through the empty parts of a cut-out
    const m=h.object.material;if(m.alphaTest&&h.uv){const i=m.map.image,c=up.c||(up.c=document.createElement('canvas').getContext('2d',{willReadFrequently:true}));c.canvas.width=c.canvas.height=1;c.drawImage(i,-h.uv.x*i.width,-(1-h.uv.y)*i.height);if(c.getImageData(0,0,1,1).data[3]<100)continue}
    let o=h.object,ok=true;for(let q=o;q;q=q.parent)ok=ok&&q.visible;if(!ok)continue;
    while(o&&!o.userData.act)o=o.parent;const n=o?.userData.act;if(n&&!window.passBy?.(n))return R3.goTo(n,()=>window.onRoomTap?.(n));const q=h.point;return walkTo(q.x,q.z<-3?-1.8:q.z)}};
canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
const keys={}, steerKeys=e=>{if(/INPUT/.test(e.target.tagName)||!/^(arrow|[wasd]$)/i.test(e.key))return;const x=(keys.arrowright||keys.d||0)-(keys.arrowleft||keys.a||0),z=(keys.arrowdown||keys.s||0)-(keys.arrowup||keys.w||0),l=Math.hypot(x,z)||1;if(window.canWalk?.()){e.preventDefault();R3.steer(x/l,z/l)}else R3.stop()};
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0;steerKeys(e)});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;R3.stop()});
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1;steerKeys(e)});

/* ---------- draw only when something changes ---------- */
let last=performance.now(), slow=0, drawn=0;
function frame(t){
  requestAnimationFrame(frame);const ms=t-last,dt=Math.min(.1,ms/1000);last=t;
  // nothing but ghosts moving: about 20 pictures a second are enough
  const spooky=!calm&&!focus&&ghosts.some(g=>g.visible);if(!dirty&&!(spooky&&t-drawn>48)){slow=0;return}
  const gt=(t-drawn)/1000;drawn=t;
  // on a slow phone: fewer pixels first, then no shadows
  slow=ms>45&&ms<900?slow+1:Math.max(0,slow-2);if(slow>14){slow=-20;if(gl.getPixelRatio()>1){gl.setPixelRatio(1);size()}else torch.castShadow=false}
  let busy=tw.length>0;const walking=()=>path||stick.x||stick.z;
  if(walking()){step(dt);if(!focus)follow();busy=true}else if(me.walk){me.walk=0;busy=true}
  for(let i=tw.length-1;i>=0;i--){const w=tw[i],k=Math.min(1,Math.max(0,(t-w.t0)/w.ms));w.fn(k);if(k===1){tw.splice(i,1);w.then&&w.then()}}
  const a=calm?1:1-Math.exp(-dt*6);
  for(const k of['yaw','pitch']){const d=go[k]-now[k];now[k]+=d*a;if(Math.abs(d)>.0015)busy=true}
  if(now.p.distanceTo(go.p)>.003)busy=true;now.p.lerp(go.p,calm?1:1-Math.exp(-dt*3.6));
  cam.position.copy(now.p);cam.lookAt(now.p.x+Math.sin(now.yaw)*Math.cos(now.pitch),now.p.y+Math.sin(now.pitch),now.p.z-Math.cos(now.yaw)*Math.cos(now.pitch));cam.updateMatrixWorld();
  if(pose(a))busy=true;haunt(t,Math.min(.1,gt));
  gl.render(scene,cam);window.onRoomFrame?.();dirty=busy||tw.length>0||!!path}
addEventListener('resize',size);size();if(calm)now.p.copy(go.p);requestAnimationFrame(frame);
window.Room=Object.assign(R3,{scene,cam});window.onRoomReady?.();
}
start().catch(e=>{document.querySelector('#panel').textContent='The 3D room can’t open on this device. Please try another browser.';console.error(e)});
}

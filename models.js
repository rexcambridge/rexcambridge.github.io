/* Solid models of the run, in the style of the GEPT tower: round little figures with dark lines, a stone castle by torchlight.
   A model is put together from simple shapes and then melted into one mesh, so a phone has little to draw. */
function buildModels(){
const INK='#14181d', V3=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=11;const rnd=(a=1,b=0)=>{seed=(seed*16807)%2147483647;return b+(a-b)*seed/2147483647}, one=a=>a[Math.floor(rnd(a.length))];
const solid=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.04}), lit=new THREE.MeshBasicMaterial({vertexColors:true}), line=new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide});
const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(255,190,90,.75)');g.addColorStop(.4,'rgba(240,150,60,.3)');g.addColorStop(1,'rgba(240,150,60,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,blending:THREE.AdditiveBlending,depthWrite:false})})();
/* ---------- shapes ---------- */
const ball=(a,b=a,c=a,n=a<.13?8:a<.3?12:18)=>new THREE.SphereGeometry(1,n,Math.round(n*.65)).scale(a,b,c), cyl=(a,b,h,n=14)=>new THREE.CylinderGeometry(a,b,h,n), cube=(w,h,d)=>new THREE.BoxGeometry(w,h,d), ring=(r,t,n=22)=>new THREE.TorusGeometry(r,t,7,n);
const spin=(pts,n=28,from=0,len=Math.PI*2)=>new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p=>new THREE.Vector2(...p))).getPoints(pts.length*3),n,from,len);
// a cut shape with real thickness and soft edges
const shape=pts=>{const s=new THREE.Shape();s.moveTo(...pts[0]);pts.slice(1).forEach(p=>p.length===2?s.lineTo(...p):s.quadraticCurveTo(...p));return s};
const thick=(s,d,r=.03)=>{const g=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:r>0,bevelSize:r,bevelThickness:r,bevelOffset:-r,bevelSegments:1,curveSegments:7});g.translate(0,0,r-d/2);return g};
const rbox=(w,h,d,r=.05)=>thick(shape([[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]]),d,r);
const gem=(r,d=.08)=>thick(shape([[0,-r*1.35],[r,0],[0,r*1.35],[-r,0]]),d,.02);
const arch=(w,h)=>{const r=w/2,s=new THREE.Shape();s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI);s.lineTo(-r,0);return s};
// a bent tube that gets thinner: horns, feathers, flames
const horn=(pts,rad,n=9,m=8)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>V3(...p))),g=new THREE.TubeGeometry(c,n,1,m),p=g.attributes.position,q=V3();for(let i=0;i<=n;i++){const o=c.getPointAt(i/n),f=i/n*(rad.length-1),k=Math.min(rad.length-2,Math.floor(f)),r=rad[k]+(rad[k+1]-rad[k])*(f-k);for(let j=0;j<=m;j++){const a=i*(m+1)+j;q.fromBufferAttribute(p,a).sub(o).multiplyScalar(r).add(o);p.setXYZ(a,q.x,q.y,q.z)}}g.computeVertexNormals();return g};
const banner=(w,h,d=.07)=>thick(shape([[-w/2,0],[w/2,0],[w/2,-h],[0,-h+w*.34],[-w/2,-h]]),d,.02);
/* ---------- from shapes to one mesh ---------- */
function model(build,w=.035,cast=true){
  const sets={solid:[[],[],[]],lit:[[],[],[]],line:[[],[],[]],halo:[[],[],[],[]]}, m=new THREE.Matrix4(), e=new THREE.Euler(), q=new THREE.Quaternion(), c=new THREE.Color();
  const add=(g,col,[x=0,y=0,z=0]=[],o={})=>{const{r=[0,0,0],s=1,glow=false,edge=true}=o;g=g.index?g.toNonIndexed():g;e.set(...r);m.compose(V3(x,y,z),q.setFromEuler(e),typeof s==='number'?V3(s,s,s):V3(...s));g.applyMatrix4(m);
    const P=g.attributes.position.array,N=g.attributes.normal.array,S=sets[glow?'lit':'solid'];c.set(col);for(let i=0;i<P.length;i++){S[0].push(P[i]);S[1].push(N[i])}for(let i=0;i<P.length/3;i++)S[2].push(c.r,c.g,c.b);
    if(w&&edge){const h={},K=i=>Math.round(P[i]*400)+','+Math.round(P[i+1]*400)+','+Math.round(P[i+2]*400),t=edge===true?w:edge;for(let i=0;i<P.length;i+=3){const a=h[K(i)]||(h[K(i)]=[0,0,0]);a[0]+=N[i];a[1]+=N[i+1];a[2]+=N[i+2]}
      for(let i=0;i<P.length;i+=3){const a=h[K(i)],l=Math.hypot(...a)||1;sets.line[0].push(P[i]+a[0]/l*t,P[i+1]+a[1]/l*t,P[i+2]+a[2]/l*t)}}};
  const shine=(x,y,z,r)=>{for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){sets.halo[0].push(x+a*r,y+b*r,z);sets.halo[1].push((a+1)/2,(b+1)/2)}};
  build(add,shine);const out=[], geo=(a,b,k)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(a,3));if(b)g.setAttribute(k||'normal',new THREE.Float32BufferAttribute(b,k?2:3));return g};
  for(const k of['solid','lit']){const S=sets[k];if(S[0].length){const g=geo(S[0],S[1]);g.setAttribute('color',new THREE.Float32BufferAttribute(S[2],3));out.push([g,k==='lit'?lit:solid,k==='solid'])}}
  if(sets.line[0].length)out.push([geo(sets.line[0]),line,false]);if(sets.halo[0].length)out.push([geo(sets.halo[0],sets.halo[1],'uv'),halo,false]);
  return()=>{const g=new THREE.Group();for(const[a,b,sh]of out){const o=new THREE.Mesh(a,b);o.castShadow=sh&&cast;o.receiveShadow=sh;g.add(o)}return g}}
const flame=(add,x,y,z,k=1)=>{add(horn([[0,-.2,0],[-.03,.1,0],[.05,.42,0],[-.03,.78,0]],[.1,.27,.17,.01]),'#f08a2c',[x,y,z],{s:k,glow:true});add(horn([[0,-.16,.1],[0,.08,.16],[.02,.34,.1]],[.08,.17,.01]),'#ffe07a',[x,y,z+.1*k],{s:k,glow:true,edge:false})};

/* ---------- the little knight: he looks to -z, feet on y = 0 ---------- */
const wears=i=>Progress.wears(i), TU=wears('coatB')?'#4674a8':wears('coatG')?'#74a648':'#3f8064', SKIN='#f3dcb4', METAL='#a9b4bf';
const knight={
  body:model(add=>{
    add(spin([[0,.14],[.62,.16],[.94,.42],[1.0,.78],[.96,1.08]]),TU);add(spin([[.97,1.06],[1.0,1.1],[1.0,1.2],[.95,1.24]]),'#6b4426');add(spin([[.95,1.2],[.9,1.42],[.84,1.68]]),SKIN);
    add(spin([[.93,1.62],[.9,1.86],[.72,2.2],[.38,2.44],[0,2.5]]),METAL);add(cyl(.985,.985,.2,32),'#8a96a2',[0,1.66,0]);for(let i=0;i<8;i++){const a=i*Math.PI/4+.39;add(ball(.045),'#dfe5ea',[Math.sin(a)*.985,1.66,Math.cos(a)*.985],{edge:false})}
    // face
    for(const s of[-1,1]){add(ball(.25,.28,.12),'#ffffff',[s*.27,1.4,-.83],{r:[0,s*.28,0]});add(ball(.1,.12,.05),INK,[s*.22,1.38,-.96],{edge:false});add(ball(.035,.04,.03),'#ffffff',[s*.22+.03,1.43,-1.005],{edge:false})}
    add(rbox(.17,.15,.13,.03),'#e0a83a',[0,1.18,-1.0]);
    // a short cape, and the round shield he carries on it
    add(spin([[1.0,1.16],[1.14,.8],[1.32,.3]],14,-.95,1.9),TU,[0,0,0]);add(spin([[1.3,.3],[1.12,.8],[.98,1.16]],14,-.95,1.9),'#2f5f4a',[0,0,0],{edge:false});
    const sh=[0,.92,1.2],R=[Math.PI/2-.12,0,0];add(cyl(.6,.6,.14,32),'#9a663a',sh,{r:R});add(ring(.6,.085,32),'#8e99a5',[sh[0],sh[1],sh[2]+.03],{r:[-.12,0,0]});for(const x of[-.22,.22])add(rbox(.035,.98,.05,.01),'#5d3a20',[x,.93,1.285],{r:[-.12,0,0],edge:false});add(ball(.2,.2,.13),METAL,[0,.93,1.29]);
    if(wears('scarf')){add(ring(.93,.14,32),'#cf4d45',[0,1.27,0],{r:[Math.PI/2,0,0]});add(horn([[.5,1.25,.85],[.75,1.1,1.25],[.8,.95,1.7]],[.13,.18,.1]),'#cf4d45')}}),
  smile:model(add=>add(new THREE.TorusGeometry(.17,.026,6,14,Math.PI),INK,[0,1.0,-.985],{r:[.06,0,Math.PI],edge:false})),
  shock:model(add=>add(ball(.12,.14,.05),INK,[0,.92,-.99],{edge:false})),
  foot:model(add=>add(ball(.3,.2,.4),'#2b3038',[0,.19,-.06])),
  hand:model(add=>add(ball(.19),SKIN)),
  sword:model(add=>{add(ball(.19),SKIN);add(cyl(.055,.055,.5,10),'#6b452a',[0,.05,0]);add(ball(.08),'#e0a83a',[0,-.22,0]);add(rbox(.5,.1,.14,.03),'#e0a83a',[0,.3,0]);add(thick(shape([[-.11,0],[.11,0],[.11,.86],[0,1.08],[-.11,.86]]),.07,.025),'#e6ecf0',[0,.34,0]);add(rbox(.03,.74,.085,.005),'#b3bec8',[0,.74,0],{edge:false})}),
  plume:model(add=>{add(horn([[0,0,0],[0,.34,.06],[.08,.5,.45],[.2,.3,.95],[.34,-.06,1.25]],[.1,.25,.33,.24,.02],20,12),'#e9a92f');add(horn([[0,.1,.05],[-.1,.42,.34],[-.2,.22,.78]],[.08,.2,.02],12),'#f5c452')})};
/* ---------- who and what is in the way: they look to +z ---------- */
const monster=(f,d,b,two)=>model(add=>{add(spin([[0,.12],[.5,.13],[.76,.34],[.78,.66],[.62,1.1],[.3,1.36],[0,1.42]]),f);add(ball(.42,.38,.2),b,[0,.5,.63],{edge:false});
  for(const s of[-1,1]){add(ball(.2,.22,.12),'#ffffff',[s*.24,.98,.56],{r:[-.25,s*.3,0]});add(ball(.075,.09,.05),INK,[s*.2,.96,.69],{edge:false});add(rbox(.36,.085,.1,.03),INK,[s*.25,1.2,.56],{r:[-.3,0,s*.42],edge:false});add(ball(.24,.15,.3),'#22272e',[s*.34,.14,.12]);
    if(two)add(horn([[s*.34,1.2,0],[s*.52,1.46,0],[s*.46,1.78,0]],[.13,.1,.01]),'#f4ead0')}
  if(!two)add(horn([[0,1.34,0],[.03,1.6,0],[.16,1.86,0]],[.16,.11,.01]),'#f4ead0');
  for(let i=0;i<4;i++)add(rbox(.13,.035,.04,.01),INK,[-.15+i*.1,.67,.79],{r:[-.05,0,i%2?.7:-.7],edge:false});
  add(ball(.15),f,[-.8,.66,.2]);add(cyl(.055,.06,.6,10),'#6b452a',[-.9,.9,.24],{r:[0,0,.28]});add(ball(.19,.27,.19),'#9a663a',[-1.0,1.28,.24],{r:[0,0,.28]})});
const mons=[monster('#a85555','','#cf8d88'),monster('#5277b5','','#8fb0dd'),monster('#7f5bac','','#b193d4',true)];
/* ---------- the boss who runs after him: he looks to -z, so we mostly see his back ---------- */
const boss={
  body:model(add=>{add(spin([[0,.14],[.8,.16],[1.16,.5],[1.18,1.05],[.98,1.75],[.55,2.2],[0,2.32]]),'#6d489b');
    for(const s of[-1,1]){add(horn([[s*.62,1.95,0],[s*1.02,2.2,.05],[s*1.12,2.62,0],[s*.92,2.95,-.12]],[.2,.19,.12,.01]),'#f4ead0');add(ball(.27,.3,.14),'#ffffff',[s*.34,1.52,-.93],{r:[.25,s*.3,0]});add(ball(.1,.12,.06),'#b8302a',[s*.28,1.5,-1.08],{edge:false});add(rbox(.5,.12,.12,.03),INK,[s*.36,1.83,-.9],{r:[.3,0,s*.42],edge:false})}
    add(thick(shape([[-.42,.12],[.42,.12],[.3,-.16],[-.3,-.16]]),.1,.02),INK,[0,1.0,-1.13],{edge:false});for(const x of[-.24,0,.24])add(new THREE.ConeGeometry(.08,.17,4),'#ffffff',[x,1.05,-1.19],{r:[Math.PI,0,0],edge:false});
    add(cyl(.5,.46,.26,20),'#e9b94c',[0,2.3,0]);for(let i=0;i<6;i++){const a=i*Math.PI/3;add(new THREE.ConeGeometry(.15,.38,4),'#e9b94c',[Math.sin(a)*.42,2.58,Math.cos(a)*.42]);add(ball(.07),'#cf4d45',[Math.sin(a)*.5,2.3,Math.cos(a)*.5],{edge:false})}
    add(spin([[1.06,1.62],[1.3,1.1],[1.55,.28]],16,-1.15,2.3),'#a52f35');add(spin([[1.52,.28],[1.28,1.1],[1.04,1.62]],16,-1.15,2.3),'#7c2228',[0,0,0],{edge:false});add(ring(1.03,.13,28),'#e9b94c',[0,1.64,0],{r:[Math.PI/2,0,0]});add(gem(.3,.1),'#e9b94c',[0,1.0,1.38],{r:[-.24,0,0]})},.045),
  foot:model(add=>add(ball(.36,.24,.48),'#2a2233',[0,.22,-.06]),.045),hand:model(add=>add(ball(.27),'#7f5bac'),.045),
  club:model(add=>{add(ball(.27),'#7f5bac');add(cyl(.1,.09,1.1,12),'#6b452a',[0,.45,0]);add(ball(.34,.5,.34),'#9a663a',[0,1.25,0]);for(let i=0;i<7;i++){const a=i*2.4;add(new THREE.ConeGeometry(.08,.24,5),'#dfe5ea',[Math.sin(a)*.34,1+i*.085,Math.cos(a)*.34],{r:[Math.PI/2*Math.cos(a),0,-Math.PI/2*Math.sin(a)],edge:.02})}},.045)};
const crate=model(add=>{add(cube(1.72,1.42,1.2),'#a8713f',[0,.78,0],{edge:false});for(const z of[.6,-.6]){for(const y of[.14,1.42])add(rbox(1.9,.24,.16,.04),'#7d4f2b',[0,y,z]);for(const x of[-.83,.83])add(rbox(.24,1.4,.16,.04),'#7d4f2b',[x,.78,z])}add(rbox(.2,1.72,.12,.03),'#8f5d33',[0,.78,.63],{r:[0,0,.87]});
  for(const x of[-.83,.83])for(const y of[.14,1.42])add(rbox(.22,.22,1.24,.04),'#7d4f2b',[x,y,0]);for(const z of[-.4,0,.4])add(rbox(1.5,.07,.36,.02),'#b98049',[0,1.5,z]);for(const x of[-.83,.83])for(const y of[.14,1.42])add(ball(.06),'#39424e',[x,y,.69],{edge:false})});
const barrier=model(add=>{for(const s of[-1,1]){add(cyl(.11,.13,2.75,14),'#7d4f2b',[s*.94,1.37,0]);add(cyl(.24,.3,.16,16),'#59636f',[s*.94,.08,0]);add(ball(.17),'#e9b94c',[s*.94,2.84,0])}add(cyl(.13,.13,2.1,14),'#9a663a',[0,2.56,0],{r:[0,0,Math.PI/2]});
  add(thick(shape([[-.8,0],[.8,0],[.8,-.72],[.535,-.94],[.27,-.72],[0,-.94],[-.27,-.72],[-.535,-.94],[-.8,-.72]]),.1,.03),'#cf4d45',[0,2.5,.1]);add(gem(.15),'#f4ead0',[0,2.14,.18]);for(const s of[-1,1])add(gem(.1),'#e9b94c',[s*.48,2.14,.18])});
const pillar=model(add=>{add(rbox(1.56,.34,1.2,.05),'#8a95a1',[0,.17,0]);add(rbox(1.32,.2,1.04,.05),'#76818d',[0,.42,0]);for(let i=0;i<4;i++)add(cyl(.52,.52,.5,22),['#77828f','#818c99'][i%2],[0,.76+i*.51,0]);add(rbox(1.32,.2,1.04,.05),'#76818d',[0,2.68,0]);add(rbox(1.56,.3,1.2,.05),'#8a95a1',[0,2.92,0]);add(cyl(.05,.05,.9,10),'#6b452a',[0,2.42,.62],{r:[0,0,Math.PI/2]});add(banner(.72,1.3),'#dca233',[0,2.4,.62]);add(gem(.15),'#f4ead0',[0,1.85,.68])});
const coin=model(add=>{add(cyl(.38,.38,.11,26),'#f0bd45',[0,0,0],{r:[Math.PI/2,0,0]});add(ring(.37,.06,26),'#d6962a');for(const s of[-1,1])add(gem(.14,.05),'#fff4cf',[0,0,s*.07],{edge:.015})});
/* ---------- along the way ---------- */
const statue=model(add=>{add(rbox(1.7,.3,1.4,.05),'#8a95a1',[0,.15,0]);add(rbox(1.44,.5,1.16,.05),'#727d8a',[0,.54,0]);add(spin([[0,.8],[.55,.82],[.78,1.06],[.8,1.5],[.7,2.05],[.42,2.42],[0,2.52]]),'#b4bec8');add(spin([[.77,1.74],[.8,1.76],[.77,2.0],[.72,2.02]]),'#39424e');for(const s of[-1,1])add(ball(.09,.07,.05),'#ffd27a',[s*.22,1.88,.72],{glow:true,edge:false});
  add(rbox(.07,.9,.06,.02),'#8e99a5',[0,1.3,.82],{r:[-.05,0,0]});add(horn([[0,2.45,0],[0,2.9,-.08],[.02,3.1,-.45],[0,2.8,-.8]],[.08,.2,.2,.02]),'#cf4d45');add(ball(.17),'#8e99a5',[-.84,1.36,.3]);add(cyl(.05,.05,2.7,10),'#6b452a',[-.92,1.75,.36]);add(new THREE.ConeGeometry(.15,.45,4),'#e6ecf0',[-.92,3.3,.36]);
  add(thick(shape([[-.36,.4],[.36,.4],[.36,-.05],[.34,-.34,0,-.52],[-.34,-.34,-.36,-.05]]),.14,.04),'#4d78b3',[.62,1.3,.62],{r:[0,.5,0]});add(gem(.13),'#f4ead0',[.66,1.3,.7],{r:[0,.5,0]})});
const lamp=model((add,shine)=>{add(cyl(.42,.55,.18,18),'#59636f',[0,.09,0]);add(cyl(.09,.12,2.3,12),'#414b58',[0,1.3,0]);add(cyl(.16,.16,.12,14),'#dca233',[0,1.5,0]);add(cyl(.44,.2,.38,18),'#59636f',[0,2.6,0]);add(ring(.44,.06,20),'#7e8994',[0,2.79,0],{r:[Math.PI/2,0,0]});flame(add,0,3.0,0,1.05);shine(0,3.1,.35,1.5)});
/* ---------- the castle walls: real stones, 6.3 wide, 7.6 high. The front is at z = .5 ---------- */
const ST=['#67727f','#727d8a','#5f6a77','#7c8794','#596470'];
const stones=(add,x0,x1,y0,y1,z,bh=.5,skip=()=>false)=>{for(let r=0,y=y0;y<y1-.05;r++,y+=bh){let x=x0;while(x<x1-.05){let b=Math.min(rnd(1.2,.72),x1-x);if(x1-x-b<.4)b=x1-x;if(!skip(x+b/2,y+bh/2)){const d=.14+rnd(.13);add(cube(b-.055,bh-.055,d),one(ST),[x+b/2,y+bh/2,z+d/2-.04],{edge:false})}x+=b}}};
const torch=(add,shine,x,y)=>{add(rbox(.24,.5,.12,.03),'#414b58',[x,y-.55,.72]);add(cyl(.07,.06,.95,10),'#7d4f2b',[x,y-.3,1.0],{r:[.3,0,0]});add(cyl(.2,.13,.26,14),'#414b58',[x,y+.16,1.13]);flame(add,x,y+.42,1.13,.95);shine(x,y+.4,.86,2.3)};
const windowed=(add,shine,x,y,w,h,on)=>{const f=arch(w+.44,h+.22);f.holes.push(new THREE.Path(arch(w,h).getPoints(10).reverse()));add(thick(f,.34,.05),'#8a95a1',[x,y,.68]);add(new THREE.ShapeGeometry(arch(w,h),10),on?'#f6c66c':'#34386e',[x,y,.62],{glow:true,edge:false});
  add(rbox(.09,h,.1,.02),'#39424e',[x,y+h/2,.7],{edge:false});for(const k of[.33,.66])add(rbox(w,.09,.1,.02),'#39424e',[x,y+h*k,.7],{edge:false});add(rbox(w+.7,.24,.56,.05),'#98a3ae',[x,y-.06,.78]);if(on)shine(x,y+h*.5,.95,1.7)};
const flag=(add,x,y,w,h,c)=>{add(cyl(.06,.06,w+.34,10),'#7d4f2b',[x,y,.92],{r:[0,0,Math.PI/2]});for(const s of[-1,1])add(ball(.1),'#e9b94c',[x+s*(w/2+.2),y,.92]);add(banner(w,h),c,[x,y-.02,.92]);add(gem(w*.2),'#f4ead0',[x,y-h*.42,.98])};
const wall=(deco,skip)=>model((add,shine)=>{add(cube(6.3,7.6,.8),'#2a323d',[0,3.8,.1],{edge:false});stones(add,-3.15,3.15,0,7.5,.5,.5,skip);add(rbox(6.3,.3,1.2,.05),'#8a95a1',[0,7.62,.2]);for(const x of[-2.36,-.79,.79,2.36]){add(rbox(.98,.95,.85,.06),x<0===(Math.abs(x)>1)?'#727d8a':'#67727f',[x,8.22,.2]);add(rbox(1.12,.16,1,.04),'#8a95a1',[x,8.75,.2])}add(rbox(6.3,.5,.3,.05),'#59636f',[0,.25,.66]);deco(add,shine)},.03,false);
const walls=[
  wall((a,s)=>{windowed(a,s,0,2.6,1.5,3.1,1);flag(a,-2.05,6.3,.98,2.2,'#cf4d45');flag(a,2.05,6.3,.98,2.2,'#cf4d45')},(x,y)=>Math.abs(x)<.7&&y>2.7&&y<5.3),
  wall((a,s)=>{torch(a,s,-1.9,4);torch(a,s,1.9,4);flag(a,0,6.4,1.15,2.8,'#dca233')}),
  wall((a,s)=>{windowed(a,s,-1.7,2.8,1.35,2.8,0);windowed(a,s,1.7,2.8,1.35,2.8,1);torch(a,s,0,4.1)},(x,y)=>Math.abs(Math.abs(x)-1.7)<.6&&y>2.9&&y<5.2),
  wall((a,s)=>{torch(a,s,-2.2,4.1);const f=arch(2.6,4.5);f.holes.push(new THREE.Path(arch(2.0,4.15).getPoints(10).reverse()));a(thick(f,.44,.06),'#8a95a1',[-.1,0,.72]);a(thick(arch(2.0,4.15),.2,.02),'#9a663a',[-.1,0,.6]);for(const x of[-.5,0,.5])a(rbox(.05,4.05-Math.abs(x)*.5,.05,.01),'#5d3a20',[x-.1,2,.71],{edge:false});for(const y of[1,2.7])a(rbox(1.96,.22,.1,.03),'#39424e',[-.1,y,.72]);a(ring(.16,.045,16),'#e9b94c',[.5,1.9,.8]);flag(a,2.25,6.1,.98,2.3,'#4d78b3')},(x,y)=>Math.abs(x+.1)<.9&&y<3.9)];
/* ---------- the gate with three doors ---------- */
const LANE=2.15;
const gate=model(add=>{for(const s of[-1,1]){add(cyl(.62,.72,5.6,20),'#67727f',[s*(1.5*LANE+.62),2.8,0]);for(let i=0;i<3;i++)add(cyl(.68+.02*i,.68+.02*i,.14,20),'#8a95a1',[s*(1.5*LANE+.62),4.9-i*2,0]);add(new THREE.ConeGeometry(.95,1.7,20),'#b8433b',[s*(1.5*LANE+.62),6.45,0]);add(ball(.13),'#e9b94c',[s*(1.5*LANE+.62),7.35,0])}
  for(const x of[-.5,.5])for(let i=0;i<7;i++)add(rbox(.34,.58,.72,.05),ST[i%4],[x*LANE,.3+i*.59,0]);let x=-1.5*LANE;for(let i=0;i<7;i++){const w=3*LANE/7;add(rbox(w-.02,.9,.9,.05),ST[i%4],[x+w/2,4.55,0]);x+=w}add(rbox(3*LANE+.1,.2,1.05,.05),'#98a3ae',[0,5.08,0]);for(let i=0;i<5;i++)add(rbox(.66,.5,.7,.05),ST[(i+1)%4],[(i-2)*1.36,5.42,0]);['#cf4d45','#e9b94c','#5b88c4'].forEach((c,i)=>add(gem(.24,.16),c,[(i-1)*LANE,4.58,.5]))});
// a door hangs on its left side
const DW=LANE-.34, door=(f,d)=>model(add=>{const n=4,w=DW/n;for(let i=0;i<n;i++)add(rbox(w-.01,4.0,.2,.035),i%2?f:d,[w*(i+.5),2.02,0]);for(const y of[.6,2.72]){add(rbox(DW,.24,.3,.04),'#414b58',[DW/2,y,0]);for(const x of[.2,.68,1.13,1.6])add(ball(.055),'#aab4bf',[x,y,.16],{edge:false})}add(gem(.3,.14),'#f4ead0',[DW/2,1.66,.13]);add(ball(.12),'#e9b94c',[DW-.24,1.5,.2])});
const doors=[door('#cf4f46','#bd443c'),door('#e0ab3e','#cf9a30'),door('#5583c0','#4873ad')];
/* ---------- far away ---------- */
const far=model(add=>{let i=0;for(const[x,r,h,roof]of[[-70,7,20,0],[-52,5,31,1],[-37,9,17,0],[-22,5,27,1],[-9,4,20,1],[6,7,24,0],[17,4.5,38,1],[30,5,26,1],[44,9,18,0],[58,5,32,1],[74,6,22,1]]){const c=['#4a5078','#545a84','#434971'][i++%3];add(cyl(r,r*1.06,h,16),c,[x,h/2-4,-(i%3)*6]);if(roof)add(new THREE.ConeGeometry(r*1.35,r*2.3,16),'#8d4355',[x,h-4+r*1.15,-(i%3)*6]);else for(let k=0;k<8;k++){const a=k*Math.PI/4;add(cube(r*.5,2,r*.5),c,[x+Math.cos(a)*r*.9,h-3,-(i%3)*6+Math.sin(a)*r*.9])}for(const y of[.55,.75])add(rbox(r*.28,2.4,.3,.05),'#ffc977',[x+(i%2?1:-1),h*y-4,-(i%3)*6+r+.05],{glow:true,edge:false})}},.28);
return{knight,boss,mons,crate,barrier,pillar,coin,statue,lamp,walls,gate,doors,far,DW,LANE}}

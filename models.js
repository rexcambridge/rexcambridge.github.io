/* Solid models: the shapes, the materials, the knight, the boss and what is in the way. The cities are in cities.js.
   A model is put together from simple shapes and then melted into one mesh for each material, so a phone has little to draw. */
function buildModels(){
const INK='#14181d', V3=(x,y,z)=>new THREE.Vector3(x,y,z);
let seed=11;const rnd=(a=1,b=0)=>{seed=(seed*16807)%2147483647;return b+(a-b)*seed/2147483647}, one=a=>a[Math.floor(rnd(a.length))];
/* ---------- materials. The colour of each piece is in its corners; the small pictures add the grain of plaster, brick, tiles and windows ---------- */
const tile=(n,draw,rep)=>{const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');draw(x,n);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;t.rep=rep;return t};
const grain=(x,n,base,amt,dots=9000)=>{x.fillStyle=base;x.fillRect(0,0,n,n);for(let i=0;i<dots;i++){x.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd(amt)})`;const s=rnd(3,.6);x.fillRect(rnd(n),rnd(n),s,s)}};
const plaster=tile(256,(x,n)=>{grain(x,n,'#f1f1f1',.07);for(let i=0;i<26;i++){const a=rnd(n),b=rnd(n),q=rnd(60,20),g=x.createRadialGradient(a,b,2,a,b,q);g.addColorStop(0,'rgba(120,110,100,.09)');g.addColorStop(1,'rgba(120,110,100,0)');x.fillStyle=g;x.fillRect(0,0,n,n)}},.25);
const bricks=tile(512,(x,n)=>{x.fillStyle='#b9b0a6';x.fillRect(0,0,n,n);const h=n/16,w=n/6;for(let r=0;r<16;r++)for(let i=-1;i<7;i++){const g=Math.round(rnd(250,196));x.fillStyle=`rgb(${g},${g-4},${g-8})`;x.fillRect(i*w+(r%2)*w/2+2,r*h+2,w-4,h-4);x.fillStyle='rgba(255,255,255,.13)';x.fillRect(i*w+(r%2)*w/2+2,r*h+2,w-4,3);x.fillStyle='rgba(0,0,0,.12)';x.fillRect(i*w+(r%2)*w/2+2,r*h+h-5,w-4,3)}},.46);
const tiles=tile(256,(x,n)=>{x.fillStyle='#c9c9c4';x.fillRect(0,0,n,n);for(let i=0;i<8;i++)for(let j=0;j<16;j++){const g=Math.round(rnd(255,226));x.fillStyle=`rgb(${g},${g},${g})`;x.fillRect(i*32+1,j*16+1,30,14)}},.62);
const grid=tile(128,(x,n)=>{x.fillStyle='#fff';x.fillRect(0,0,n,n);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=rnd()<.16?'#ffe2a6':`rgba(52,70,92,${rnd(.75,.5)})`;x.fillRect(i*32+7,j*32+6,18,20)}},.2);
// a twig with leaves. The see-through part has the colour of a leaf too, so that no dark edge shows far away
const leaves=(()=>{const n=128,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');for(let i=0;i<30;i++){const a=i*2.4,q=5+i*1.55,g=Math.round(rnd(255,190));x.save();x.translate(n/2+Math.cos(a)*q,n/2+Math.sin(a)*q);x.rotate(a+rnd(.8,-.8));x.fillStyle=`rgb(${g},${g},${g})`;x.beginPath();x.ellipse(0,0,15,7.5,0,0,7);x.fill();x.strokeStyle='rgba(90,90,90,.3)';x.lineWidth=1.2;x.beginPath();x.moveTo(-13,0);x.lineTo(13,0);x.stroke();x.restore()}
  const d=x.getImageData(0,0,n,n).data;for(let i=0;i<d.length;i+=4)if(d[i+3]<128){d[i]=d[i+1]=d[i+2]=205}const t=new THREE.DataTexture(new Uint8Array(d),n,n);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t})();
// all shop signs share one big picture
const AT=document.createElement('canvas');AT.width=2048;AT.height=3072;const ax=AT.getContext('2d');ax.fillStyle='#fff';ax.fillRect(0,0,2048,3072);const atlas=new THREE.CanvasTexture(AT);atlas.colorSpace=THREE.SRGBColorSpace;atlas.anisotropy=8;let aX=0,aY=0,aH=0;
const CJK='"Noto Sans TC","Noto Sans JP","PingFang TC","Hiragino Sans","Microsoft JhengHei",sans-serif';
const drawn={};
function words(...a){const k=JSON.stringify(a);return drawn[k]||(drawn[k]=write(...a))}
function write(t,w,h,bg,fg,{font='800 {}px Alegreya,Georgia,'+CJK,down=false,rim=fg}={}){const k=Math.min(110,900/Math.max(w,h)),W=Math.ceil(w*k),H=Math.ceil(h*k);if(aX+W>2046){aX=0;aY+=aH+4;aH=0}const X=aX+2,Y=aY+2;if(Y+H>3072)console.error('No room for the sign '+t);aX+=W+6;aH=Math.max(aH,H+4);
  ax.save();ax.translate(X,Y);ax.fillStyle=bg;ax.fillRect(0,0,W,H);if(rim){ax.strokeStyle=rim;ax.lineWidth=Math.max(2,Math.min(W,H)*.035);ax.strokeRect(Math.min(W,H)*.06,Math.min(W,H)*.06,W-Math.min(W,H)*.12,H-Math.min(W,H)*.12)}ax.fillStyle=fg;ax.textAlign='center';ax.textBaseline='middle';
  if(down){const n=[...t],q=Math.min(W*.72,H*.9/n.length);ax.font=font.replace('{}',q);n.forEach((c,i)=>ax.fillText(c,W/2,H/2+(i-(n.length-1)/2)*q*1.04+q*.05))}else{let q=H*.68;do ax.font=font.replace('{}',q);while(ax.measureText(t).width>W*.86&&(q-=2)>8);ax.fillText(t,W/2,H*.54)}ax.restore();atlas.needsUpdate=true;
  return[X/2048,1-(Y+H)/3072,(X+W)/2048,1-Y/3072]}
const std=o=>new THREE.MeshStandardMaterial({vertexColors:true,...o});
const MAT={matte:std({map:plaster,roughness:.86}),brick:std({map:bricks,roughness:.92}),tile:std({map:tiles,roughness:.45}),leaf:std({map:leaves,roughness:.85,alphaTest:.38,side:THREE.DoubleSide}),grid:std({map:grid,roughness:.6}),gloss:std({roughness:.3,metalness:.05}),metal:std({roughness:.27,metalness:.75}),glass:std({roughness:.06,metalness:.55,envMapIntensity:1.5}),sign:std({map:atlas,roughness:.55,emissive:'#ffffff',emissiveMap:atlas,emissiveIntensity:.22}),glow:new THREE.MeshBasicMaterial({vertexColors:true})}, line=new THREE.MeshBasicMaterial({color:INK,side:THREE.BackSide});
// the figures: smooth like a vinyl toy, with a little light round the edge so that they stand out from the street
MAT.toy=std({roughness:.42});MAT.toy.onBeforeCompile=p=>{p.fragmentShader=p.fragmentShader.replace('#include <opaque_fragment>','outgoingLight+=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.)*(vColor*.5+.12)*.8;\n#include <opaque_fragment>')};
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
// base: the material of what does not ask for another; ao: [height, how dark] of the soft shade near the ground; haze: [colour, how much] for things far away
// LINES: the dark line round the knight, the monsters and the boss, as in the GEPT game. 0: no line, .016: a line. Add ?lines=1 or 0 to the address to compare
const LINES=/lines=1/.test(location.search)?.016:/lines=0/.test(location.search)?0:0;
function model(build,{base='toy',cast=true,ao=[.7,.72],haze}={}){
  const w=base==='toy'?LINES:0, sets={}, ln=[], ha=[[],[]], m=new THREE.Matrix4(), e=new THREE.Euler(), q=new THREE.Quaternion(), c=new THREE.Color(), hz=haze&&new THREE.Color(haze[0]);
  const add=(g,col,[x=0,y=0,z=0]=[],o={})=>{const{r=[0,0,0],s=1,glow=false,edge=true,uv}=o,k=glow?'glow':o.m||base;g=g.index?g.toNonIndexed():g;e.set(...r);m.compose(V3(x,y,z),q.setFromEuler(e),typeof s==='number'?V3(s,s,s):V3(...s));g.applyMatrix4(m);
    const P=g.attributes.position.array,N=g.attributes.normal.array,U=g.attributes.uv?.array,S=sets[k]||(sets[k]=[[],[],[],[]]),rep=MAT[k].map?.rep;c.set(col);if(hz)c.lerp(hz,haze[1]);
    for(let i=0,j=0;i<P.length;i+=3,j+=2){S[0].push(P[i],P[i+1],P[i+2]);S[1].push(N[i],N[i+1],N[i+2]);const y=Math.max(0,Math.min(1,P[i+1]/ao[0])),f=k==='glow'||k==='sign'||haze?1:(ao[1]+(1-ao[1])*y*(2-y))*(N[i+1]<-.35?.7:1);S[2].push(c.r*f,c.g*f,c.b*f);
      if(uv)S[3].push(uv[0]+(uv[2]-uv[0])*U[j],uv[1]+(uv[3]-uv[1])*U[j+1]);else if(rep){const a=Math.abs(N[i]),b=Math.abs(N[i+1]),d=Math.abs(N[i+2]);b>a&&b>d?S[3].push(P[i]*rep,P[i+2]*rep):a>d?S[3].push(P[i+2]*rep,P[i+1]*rep):S[3].push(P[i]*rep,P[i+1]*rep)}}
    if(w&&edge){const h={},K=i=>Math.round(P[i]*400)+','+Math.round(P[i+1]*400)+','+Math.round(P[i+2]*400),t=edge===true?w:edge;for(let i=0;i<P.length;i+=3){const a=h[K(i)]||(h[K(i)]=[0,0,0]);a[0]+=N[i];a[1]+=N[i+1];a[2]+=N[i+2]}
      for(let i=0;i<P.length;i+=3){const a=h[K(i)],l=Math.hypot(...a)||1;ln.push(P[i]+a[0]/l*t,P[i+1]+a[1]/l*t,P[i+2]+a[2]/l*t)}}};
  const shine=(x,y,z,r)=>{for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){ha[0].push(x+a*r,y+b*r,z);ha[1].push((a+1)/2,(b+1)/2)}};
  build(add,shine);const out=[], F=(a,n)=>new THREE.Float32BufferAttribute(a,n), geo=a=>{const g=new THREE.BufferGeometry();g.setAttribute('position',F(a,3));return g};
  for(const k in sets){const S=sets[k],g=geo(S[0]);g.setAttribute('normal',F(S[1],3));g.setAttribute('color',F(S[2],3));if(S[3].length)g.setAttribute('uv',F(S[3],2));out.push([g,MAT[k],k!=='glow'])}
  if(ln.length)out.push([geo(ln),line,false]);if(ha[0].length){const g=geo(ha[0]);g.setAttribute('uv',F(ha[1],2));out.push([g,halo,false])}
  return()=>{const g=new THREE.Group();for(const[a,b,sh]of out){const o=new THREE.Mesh(a,b);o.castShadow=sh&&cast;o.receiveShadow=sh;g.add(o)}return g}}
/* ---------- the little knight: he looks to -z, feet on y = 0 ---------- */
const wears=i=>Progress.wears(i), TU=wears('coatB')?'#4674a8':wears('coatG')?'#74a648':'#3f8064', SKIN='#f3dcb4', METAL='#a9b4bf';
const knight={
  body:model(add=>{
    add(spin([[0,.14],[.62,.16],[.94,.42],[1.0,.78],[.96,1.08]]),TU);add(spin([[.97,1.06],[1.0,1.1],[1.0,1.2],[.95,1.24]]),'#6b4426');add(spin([[.95,1.2],[.9,1.42],[.84,1.68]]),SKIN);
    add(spin([[.93,1.62],[.9,1.86],[.72,2.2],[.38,2.44],[0,2.5]]),METAL,[0,0,0],{m:'metal'});add(cyl(.985,.985,.2,32),'#8a96a2',[0,1.66,0],{m:'metal'});for(let i=0;i<8;i++){const a=i*Math.PI/4+.39;add(ball(.045),'#dfe5ea',[Math.sin(a)*.985,1.66,Math.cos(a)*.985],{edge:false})}
    // face
    for(const s of[-1,1]){add(ball(.25,.28,.12),'#ffffff',[s*.27,1.4,-.83],{r:[0,s*.28,0]});add(ball(.1,.12,.05),INK,[s*.22,1.38,-.96],{edge:false});add(ball(.035,.04,.03),'#ffffff',[s*.22+.03,1.43,-1.005],{edge:false})}
    add(rbox(.17,.15,.13,.03),'#e0a83a',[0,1.18,-1.0]);
    // a short cape, and the round shield he carries on it
    add(spin([[1.0,1.16],[1.14,.8],[1.32,.3]],14,-.95,1.9),TU,[0,0,0],{edge:.034});add(spin([[1.3,.3],[1.12,.8],[.98,1.16]],14,-.95,1.9),'#2f5f4a',[0,0,0],{edge:false});
    add(spin([[1.315,.27],[1.35,.3],[1.315,.36]],20,-.95,1.9),'#e0b04a',[0,0,0],{m:'metal'});add(horn([[0,1.75,-.95],[0,2.22,-.7],[0,2.53,0],[0,2.22,.7],[0,1.75,.95]],[.05,.07,.08,.07,.05],16,8),'#c9d2d8',[0,0,0],{m:'metal'});
    const sh=[0,.92,1.2],R=[Math.PI/2-.12,0,0];add(cyl(.6,.6,.14,32),'#9a663a',sh,{r:R});add(ring(.6,.085,32),'#8e99a5',[sh[0],sh[1],sh[2]+.03],{r:[-.12,0,0],m:'metal'});for(const x of[-.22,.22])add(rbox(.035,.98,.05,.01),'#5d3a20',[x,.93,1.285],{r:[-.12,0,0],edge:false});add(ball(.2,.2,.13),METAL,[0,.93,1.29],{m:'metal'});
    if(wears('scarf')){add(ring(.93,.14,32),'#cf4d45',[0,1.27,0],{r:[Math.PI/2,0,0]});add(horn([[.5,1.25,.85],[.75,1.1,1.25],[.8,.95,1.7]],[.13,.18,.1]),'#cf4d45')}}),
  smile:model(add=>add(new THREE.TorusGeometry(.17,.026,6,14,Math.PI),INK,[0,1.0,-.985],{r:[.06,0,Math.PI],edge:false})),
  shock:model(add=>add(ball(.12,.14,.05),INK,[0,.92,-.99],{edge:false})),
  foot:model(add=>add(ball(.3,.2,.4),'#2b3038',[0,.19,-.06])),
  hand:model(add=>add(ball(.19),SKIN)),
  sword:model(add=>{add(ball(.19),SKIN);add(cyl(.055,.055,.5,10),'#6b452a',[0,.05,0]);add(ball(.08),'#e0a83a',[0,-.22,0]);add(rbox(.5,.1,.14,.03),'#e0a83a',[0,.3,0]);add(thick(shape([[-.11,0],[.11,0],[.11,.86],[0,1.08],[-.11,.86]]),.07,.025),'#eef3f6',[0,.34,0],{m:'metal'});add(rbox(.03,.74,.085,.005),'#b3bec8',[0,.74,0],{edge:false})}),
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
    add(cyl(.5,.46,.26,20),'#f0bd45',[0,2.3,0],{m:'metal'});for(let i=0;i<6;i++){const a=i*Math.PI/3;add(new THREE.ConeGeometry(.15,.38,4),'#f0bd45',[Math.sin(a)*.42,2.58,Math.cos(a)*.42],{m:'metal'});add(ball(.07),'#cf4d45',[Math.sin(a)*.5,2.3,Math.cos(a)*.5],{edge:false})}
    add(spin([[1.06,1.62],[1.3,1.1],[1.55,.28]],16,-1.15,2.3),'#a52f35',[0,0,0],{edge:.05});add(spin([[1.52,.28],[1.28,1.1],[1.04,1.62]],16,-1.15,2.3),'#7c2228',[0,0,0],{edge:false});add(ring(1.03,.13,28),'#e9b94c',[0,1.64,0],{r:[Math.PI/2,0,0]});add(gem(.3,.1),'#e9b94c',[0,1.0,1.38],{r:[-.24,0,0]})}),
  foot:model(add=>add(ball(.36,.24,.48),'#2a2233',[0,.22,-.06])),hand:model(add=>add(ball(.27),'#7f5bac')),
  club:model(add=>{add(ball(.27),'#7f5bac');add(cyl(.1,.09,1.1,12),'#6b452a',[0,.45,0]);add(ball(.34,.5,.34),'#9a663a',[0,1.25,0]);for(let i=0;i<7;i++){const a=i*2.4;add(new THREE.ConeGeometry(.08,.24,5),'#dfe5ea',[Math.sin(a)*.34,1+i*.085,Math.cos(a)*.34],{r:[Math.PI/2*Math.cos(a),0,-Math.PI/2*Math.sin(a)],edge:.02})}})};
const crate=model(add=>{const M={m:'matte'},a='#c08a52',b='#96653a';add(cube(1.72,1.42,1.2),a,[0,.78,0],M);for(const z of[.6,-.6]){for(const y of[.14,1.42])add(rbox(1.9,.24,.16,.03),b,[0,y,z],M);for(const x of[-.83,.83])add(rbox(.24,1.4,.16,.03),b,[x,.78,z],M)}for(const x of[-.28,.28])add(cube(.02,1.3,.02),'#6b452a',[x,.78,.605],M);add(rbox(.2,1.72,.1,.02),b,[0,.78,.63],{r:[0,0,.87],...M});
  for(const x of[-.83,.83])for(const y of[.14,1.42])add(rbox(.22,.22,1.24,.03),b,[x,y,0],M);for(const z of[-.4,0,.4])add(rbox(1.5,.07,.36,.02),'#cf9b62',[0,1.5,z],M);for(const x of[-.83,.83])for(const y of[.14,1.42])add(ball(.055),'#39424e',[x,y,.69],{m:'metal'})},{base:'matte'});
// a street banner to slide under
const barrier=c=>model(add=>{for(const s of[-1,1]){for(let i=0;i<7;i++)add(cyl(.1,.1,.4,12),i%2?'#f6f1e6':'#d8433a',[s*.94,.3+i*.4,0]);add(cyl(.26,.32,.16,16),'#3b444e',[s*.94,.08,0]);add(ball(.17),'#f0bd45',[s*.94,2.94,0],{m:'metal'})}add(cyl(.09,.09,2.0,12),'#3b444e',[0,2.62,0],{r:[0,0,Math.PI/2]});
  add(thick(shape([[-.82,0],[.82,0],[.82,-.74],[.55,-.96],[.27,-.74],[0,-.96],[-.27,-.74],[-.55,-.96],[-.82,-.74]]),.08,.025),c,[0,2.56,.1],{m:'matte'});add(star(.26),'#fff6df',[0,2.14,.16]);for(const s of[-1,1])add(star(.15),'#f6cd62',[s*.5,2.16,.16])},{base:'matte'});
function star(r){const p=[];for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?r*.45:r;p.push([Math.sin(a)*q,Math.cos(a)*q])}return thick(shape(p),.05,.01)}
const coin=model(add=>{add(cyl(.38,.38,.11,28),'#f5c04a',[0,0,0],{r:[Math.PI/2,0,0],m:'metal'});add(ring(.37,.06,28),'#e5a32e',[0,0,0],{m:'metal'});for(const s of[-1,1])add(star(.2),'#fff2c4',[0,0,s*.06])});
/* ---------- a bus stands in the way: change lanes ---------- */
const bus=({a,b,top,txt,two=false,glass='#2c4356'})=>model(add=>{const G={m:'gloss'},H=two?3.35:2.95;add(rbox(1.84,H-.45,3,.12),a,[0,.42+(H-.45)/2,-1.2],G);add(rbox(1.86,.34,3.02,.06),b,[0,.72,-1.2],G);add(rbox(1.7,.12,2.8,.05),top||a,[0,H+.02,-1.2],G);
  const Y=two?[1.5,2.5]:[1.72];for(const y of Y){const h=two?.72:1.0;add(rbox(1.56,h,.06,.02),glass,[0,y,.3],{m:'glass'});for(const s of[-1,1])for(let i=0;i<3;i++)add(cube(.05,h*.86,.78),glass,[s*.915,y,-.22-i*.95],{m:'glass'})}
  add(rbox(.05,Y.length>1?.72:1.0,.08,.01),b,[0,Y[0],.33],G);if(two)add(rbox(1.84,.1,.06,.02),'#f4ead0',[0,2.0,.31],G);const u=words(txt,1.3,.3,'#1d232b','#ffd257',{rim:null});add(new THREE.PlaneGeometry(1.3,.3),'#ffffff',[0,two?3.06:2.5,.325],{m:'sign',uv:u});
  for(const s of[-1,1]){add(ball(.13,.13,.07),'#fff6cf',[s*.66,.8,.33],{glow:true});add(ring(.15,.03,16),'#c9d2d8',[s*.66,.8,.33],{m:'metal'});for(const z of[-.25,-2.15])add(cyl(.36,.36,.24,20),'#23272d',[s*.84,.36,z],{r:[0,0,Math.PI/2]}),add(cyl(.17,.17,.26,14),'#c9d2d8',[s*.84,.36,z],{r:[0,0,Math.PI/2],m:'metal'});add(rbox(.1,.34,.14,.03),'#23272d',[s*1.05,1.75,.34],G)}
  add(rbox(1.7,.2,.14,.05),'#333a42',[0,.42,.34],G);add(rbox(.5,.15,.03,.01),'#f6f1e6',[0,.58,.36],G)},{base:'matte'});
/* ---------- the gate with three doors. The name of the city comes on top ---------- */
const LANE=2.15, NAVY='#25324d', GOLD='#f0bd45', gate=model(add=>{const G={m:'gloss'},M={m:'metal'};for(const s of[-1,1]){const x=s*(1.5*LANE+.42);add(rbox(.9,.7,1.1,.08),'#e9dfca',[x,.35,0],{m:'matte'});add(cyl(.34,.38,4.5,24),'#f3ebd9',[x,2.9,0],{m:'matte'});for(const y of[.78,4.0])add(ring(.38,.06,24),GOLD,[x,y,0],{r:[Math.PI/2,0,0],...M});add(rbox(1,.3,1.15,.06),'#e9dfca',[x,5.15,0],{m:'matte'});add(ball(.36),GOLD,[x,5.62,0],M)}
  for(const x of[-.5,.5]){add(rbox(.3,4.15,.5,.05),NAVY,[x*LANE,2.08,0],G);add(cube(.06,4.1,.02),GOLD,[x*LANE,2.08,.255],M)}add(rbox(3*LANE+.2,.95,.72,.08),NAVY,[0,4.62,0],G);for(const y of[4.19,5.05])add(rbox(3*LANE+.24,.09,.8,.03),GOLD,[0,y,0],M);for(let i=0;i<15;i++)add(ball(.07),'#ffe9ae',[(i-7)*.44,5.17,.34],{glow:true})},{base:'matte'});
const DW=LANE-.34, door=(f,d)=>model(add=>{const G={m:'gloss'},M={m:'metal'};add(rbox(DW,4.02,.16,.04),f,[DW/2,2.03,0],G);for(const[y,h]of[[.85,1.05],[2.15,1.1]]){add(rbox(DW-.36,h,.06,.02),d,[DW/2,y,.085],G);add(rbox(DW-.56,h-.2,.08,.03),f,[DW/2,y,.1],G)}add(star(.3),'#fff2d0',[DW/2,2.15,.17],M);add(ball(.1),GOLD,[DW-.15,1.5,.17],M);add(rbox(.06,.34,.05,.02),GOLD,[DW-.15,1.5,.1],M)},{base:'matte'});
const doors=[door('#cf4238','#a83028'),door('#eeb23a','#c98f22'),door('#3f74bb','#2c5792')];
const kit={model,V3,rnd,one,ball,cyl,cube,ring,spin,shape,thick,rbox,arch,horn,star,words,MAT,INK,bus,barrier,tile,grain};
return{MAT,knight,boss,mons,crate,coin,gate,doors,DW,LANE,city:buildCities(kit)}}

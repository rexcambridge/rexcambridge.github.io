/* All pictures of the run, drawn here as SVG in the style of the GEPT tower: thick dark lines, flat colours, round little figures, a stone castle by torchlight. */
const TEX=(()=>{
const K='#171c22', out={};let seed=7;const rnd=(a=1,b=0)=>{seed=(seed*16807)%2147483647;return b+(a-b)*seed/2147483647}, one=a=>a[Math.floor(rnd(a.length))];
const pic=(n,w,h,body,px=1)=>out[n]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w*px}" height="${h*px}" viewBox="0 0 ${w} ${h}"><g stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`);
const P=(d,f,s=5,o='')=>`<path d="${d}" fill="${f}" ${s?`stroke="${K}" stroke-width="${s}"`:''} ${o}/>`, L=(d,c=K,s=4,o='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${s}" ${o}/>`, C=(x,y,rx,ry,f,s=5,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${s?`stroke="${K}" stroke-width="${s}"`:''} ${o}/>`, R=(x,y,w,h,f,s=5,r=0,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s?`stroke="${K}" stroke-width="${s}"`:''} ${o}/>`;
const clip=(id,d,inner)=>`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
// a shape with its own dark side on the right and a light edge on the left
let uid=0;const solid=(d,f,dark,s=6,x=26,y=10)=>{const i='s'+uid++;return P(d,dark,0)+clip(i,d,`<path d="${d}" fill="${f}" transform="translate(${-x} ${-y})"/>`)+P(d,'none',s)};
const gem=(x,y,r,f='#f4ead0',s=4)=>P(`M${x} ${y-r*1.3}L${x+r} ${y}L${x} ${y+r*1.3}L${x-r} ${y}Z`,f,s);

/* ---------- the little knight of the GEPT tower. Each part is 240 x 290 ---------- */
const wears=i=>Progress.wears(i), TU=wears('coatB')?['#456f9f','#34557d']:wears('coatG')?['#6d9a45','#507433']:['#437a62','#315c4a'], SK=['#f3e2c2','#d3bf98'], ME=['#a3adb8','#7e8994'], scarfC=['#cf4d45','#a13630'];
const fpic=(n,b)=>pic(n,240,290,b,1.6);
const egg='M120 50C178 50 200 112 204 178C208 236 178 262 120 262C62 262 32 236 36 178C40 112 62 50 120 50Z';
const body=()=>{const i='b'+uid++;return P(egg,SK[1],0)+clip(i,egg,`<path d="${egg}" fill="${SK[0]}" transform="translate(-30 0)"/>`+R(0,168,240,100,TU[1],0)+`<path d="M0 168H240V300H0Z" fill="${TU[0]}" transform="translate(-58 0)"/>`+R(0,158,240,22,'#6b4426',0)+L('M0 158H240M0 180H240',K,4))+P(egg,'none',7)};
const helm=()=>solid('M50 118C48 66 78 30 120 30C162 30 192 66 190 118Z',...ME,7,26,4)+P('M84 50C72 66 66 84 65 104L90 104C90 82 94 62 104 42Z','#c3cbd3',0)+solid('M42 108H198V130H42Z',...ME,7,20,0);
fpic('f_legL',C(84,262,33,21,K,0)+C(76,255,10,5,'#39424e',0));fpic('f_legR',C(156,262,33,21,K,0)+C(148,255,10,5,'#39424e',0));
// the feather flies behind him
fpic('f_tail',solid('M108 40C118 16 150 0 184 10C204 16 216 30 222 50C210 46 204 48 198 54C206 64 206 76 200 90C188 72 166 58 142 58C126 56 112 50 108 40Z','#dca233','#b27d1f',7,4,8));
const scarf=wears('scarf')?solid('M36 150C80 168 160 168 204 150L206 176C160 194 80 194 34 176Z',...scarfC,6,10,4):'';
const shield=C(120,196,56,56,'#7e8994',7)+C(120,196,43,43,'#8a5a34',5)+L('M106 156V236M134 156V236','#5d3a20',5)+C(120,196,15,15,'#a3adb8',6)+`<path d="M78 180C84 162 98 150 114 148" fill="none" stroke="#c3cbd3" stroke-width="6"/>`;
const sword=`<g transform="translate(196 212) rotate(24)">${P('M-9 -16V-112L0 -132L9 -112V-16Z','#dfe5ea',6)}${L('M0 -24V-108','#aab4bf',4)}${R(-25,-22,50,13,'#dca233',6,4)}${R(-7,-10,14,28,'#6b452a',5,4)}</g>`;
fpic('f_back',`<g transform="translate(14 0)">${solid('M40 170C26 200 14 228 8 250L60 258L80 190Z',...TU,6,6,0)}</g>`+body()+scarf+`<g transform="rotate(-42 120 190)">${P('M111 96H129V120H111Z','#6b452a',5)}${R(92,118,56,13,'#dca233',6,4)}</g>`+shield+C(34,196,14,14,SK[0],6)+C(206,196,14,14,SK[0],6)+helm());
const eye=(x,l)=>C(x,150,25,27,'#fff',6)+C(x+l,153,10,12,K,0)+C(x+l-4,148,4,5,'#fff',0);
fpic('f_front',body()+scarf+eye(92,7)+eye(148,-7)+R(110,164,20,18,'#dca233',5,2)+L('M100 200C108 211 132 211 140 200',K,6)+sword+C(198,212,16,16,SK[0],6)+C(40,206,15,15,SK[0],6)+helm());

/* ---------- the castle ---------- */
const ST=['#5b6675','#64707f','#525d6c','#6b7684','#4c5665'];
const stones=(w,h,bh=38,cols=ST,line='#252d38',lw=4)=>{let s=R(0,0,w,h,cols[2],0);for(let r=0;r*bh<h;r++){let x=-rnd(50);while(x<w){const b=rnd(92,52);s+=`<rect x="${x}" y="${r*bh}" width="${b}" height="${bh}" fill="${one(cols)}" stroke="${line}" stroke-width="${lw}"/>`;if(rnd()<.35)s+=L(`M${x+9} ${r*bh+8}h${b*.35}`,'#8a95a244',4);x+=b}}return s};
const glow=(x,y,r,i,a=.62)=>`<radialGradient id="g${i}"><stop offset="0" stop-color="#ffc765" stop-opacity="${a}"/><stop offset=".5" stop-color="#e79a46" stop-opacity="${a*.45}"/><stop offset="1" stop-color="#e79a46" stop-opacity="0"/></radialGradient><circle cx="${x}" cy="${y}" r="${r}" fill="url(#g${i})"/>`;
const flame=(x,y,k=1)=>`<g transform="translate(${x} ${y}) scale(${k})">${P('M0 -62C10 -40 28 -28 24 -4C22 14 10 20 0 20C-10 20 -22 14 -24 -4C-26 -20 -10 -32 0 -62Z','#ee8a2f',5)}${P('M1 -34C8 -20 15 -12 12 2C10 12 5 14 0 14C-6 14 -11 10 -12 2C-12 -8 -4 -16 1 -34Z','#ffd968',0)}</g>`;
const torch=(x,y,i)=>glow(x,y,250,i)+R(x-9,y+26,18,82,'#6b452a',5)+R(x-22,y+14,44,20,'#39414d',5,3)+flame(x,y);
const arch=(x,y,w,h)=>`M${x} ${y+h}V${y+w/2}C${x} ${y-w*.16} ${x+w} ${y-w*.16} ${x+w} ${y+w/2}V${y+h}Z`;
const win=(x,y,w,h,lit)=>{const d=arch(x,y,w,h),i='w'+uid++;return P(arch(x-14,y-14,w+28,h+14),'#3c4552',6)+clip(i,d,R(x,y-20,w,h+30,lit?'#f0b65c':'#3a3a72',0)+(lit?C(x+w*.45,y+h*.5,w*.5,h*.5,'#fbd88a',0):Array.from({length:12},()=>C(x+rnd(w),y+rnd(h),2.4,2.4,'#dfe2ff',0)).join('')))+P(d,'none',6)+L(`M${x+w/2} ${y}V${y+h}M${x} ${y+h*.52}H${x+w}`,K,6)+R(x-26,y+h,w+52,20,'#78838f',6,3)};
const flag=(x,y,w,h,f,d)=>solid(`M${x} ${y}H${x+w}V${y+h}L${x+w/2} ${y+h-w*.34}L${x} ${y+h}Z`,f,d,6,12,0)+gem(x+w/2,y+h*.42,w*.2)+R(x-10,y-8,w+20,14,'#6b452a',5,4);
const edge=h=>R(0,h-64,630,64,'#414b58',0)+L(`M0 ${h-64}H630`,K,6)+L(`M0 ${h-30}H630M90 ${h-62}V${h-30}M250 ${h-62}V${h-30}M410 ${h-62}V${h-30}M560 ${h-62}V${h-30}M170 ${h-28}V${h}M330 ${h-28}V${h}M490 ${h-28}V${h}`,'#262e39',5);
const W=(n,b)=>pic(n,630,760,stones(630,760)+b+edge(760));
W('w0',glow(315,330,260,1,.3)+win(232,190,166,300,1)+flag(70,120,104,210,'#cf4d45','#a13630')+flag(456,120,104,210,'#cf4d45','#a13630'));
W('w1',torch(150,330,2)+torch(480,330,3)+flag(256,110,118,270,'#d6a23a','#a87722'));
W('w2',win(90,200,150,280,0)+win(390,200,150,280,1)+torch(315,340,4));
W('w3',torch(110,320,5)+P(arch(210,250,230,450),'#39424e',7)+P(arch(232,276,186,424),'#8a5a34',6)+L('M278 260V700M325 250V700M372 260V700','#5d3a20',5)+R(232,400,186,22,'#39414d',5)+R(232,580,186,22,'#39414d',5)+C(392,510,10,10,'#e9bf4e',5)+flag(486,130,100,220,'#4d6fa8','#365181'));
pic('stone',512,512,stones(512,512,42),1);
{let s='';for(let r=0;r<8;r++){let x=-rnd(90);while(x<720){const b=rnd(230,120);s+=`<rect x="${x}" y="${r*62.5}" width="${b}" height="62.5" fill="${one(['#8f5f36','#9a683d','#85562f'])}" stroke="#3b2514" stroke-width="4"/>`;x+=b}}
 s+=R(38,-10,644,520,'#a53a36',0)+L('M38 0V500M682 0V500',K,6)+L('M56 0V500M664 0V500','#dfae45',8);for(const x of[252,468])s+=L(`M${x} 0V500`,'#7d2826',6)+L(`M${x} 20V90M${x} 145V215M${x} 270V340M${x} 395V465`,'#dfae45',5);
 for(const x of[144,360,576])for(const y of[125,375])s+=gem(x,y,15,'#b94843',0);pic('road',720,500,s,1.3)}
{let s='';for(let i=0;i<3;i++)for(let j=0;j<3;j++)s+=`<rect x="${i*100}" y="${j*100}" width="100" height="100" fill="${one(['#6d7785','#77818e','#646e7c'])}" stroke="#2a323d" stroke-width="5"/>`+L(`M${i*100+14} ${j*100+14}h40`,'#939da899',4);pic('pave',300,300,s,1)}
{let s='<linearGradient id="n" x2="0" y2="1"><stop offset="0" stop-color="#232a54"/><stop offset=".48" stop-color="#4b4a80"/><stop offset=".66" stop-color="#8a6688"/><stop offset=".8" stop-color="#c98a78"/></linearGradient><rect width="1600" height="860" fill="url(#n)"/>';for(let i=0;i<150;i++){const r=rnd(3,1);s+=C(rnd(1600),rnd(440),r,r,'#e8e6ff',0,`opacity="${rnd(1,.4)}"`)}
 s+=C(960,270,74,74,'#f8e6b0',0)+C(960,270,104,104,'#f8e6b0',0,'opacity=".16"')+C(940,250,13,13,'#e6cf92',0)+C(984,292,18,18,'#e6cf92',0);
 for(const[x,y,k]of[[380,380,1],[1240,330,1.2],[700,420,.8]])s+=P(`M${x-90*k} ${y}C${x-80*k} ${y-26*k} ${x-46*k} ${y-28*k} ${x-34*k} ${y-18*k}C${x-20*k} ${y-46*k} ${x+30*k} ${y-44*k} ${x+38*k} ${y-16*k}C${x+66*k} ${y-26*k} ${x+92*k} ${y-14*k} ${x+92*k} ${y}Z`,'#6a5f92',0);pic('sky',1600,860,s)}
{const tower=(x,w,h,c,cone)=>{let s=R(x,300-h,w,h+10,c,5);if(cone)s+=P(`M${x-12} ${302-h}L${x+w/2} ${300-h-w*1.25}L${x+w+12} ${302-h}Z`,cone,5);else for(let i=0;i<3;i++)s+=R(x-6+i*(w+12-w*.28)/2,300-h-18,w*.28,20,c,5);return s+P(arch(x+w/2-8,300-h+26,16,28),'#f5c067',4)};
 let s='';for(const[x,w,h,c,k]of[[30,64,92,'#3d4362'],[150,50,140,'#454b6c','#7f3f52'],[250,110,84,'#3a405f'],[400,56,168,'#474d70','#7f3f52'],[456,190,112,'#3f4566'],[640,66,196,'#4b5175','#8d4355'],[706,150,100,'#3f4566'],[850,50,150,'#454b6c','#7f3f52'],[960,90,84,'#3a405f'],[1090,56,126,'#454b6c']])s+=tower(x,w,h,c,k);
 pic('hills',1200,310,s+P('M-10 320V262C160 236 330 276 520 252C740 230 930 274 1210 244V320Z','#2f3a46',5))}

/* ---------- along the way, and in the way ---------- */
pic('lamp',130,420,glow(65,66,64,9,.8)+R(56,120,18,262,'#39414d',6)+P('M20 104H110L92 138H38Z','#4d5765',6)+flame(65,90,1.02)+P('M18 404L46 376H84L112 404Z','#4d5765',6)+R(48,220,34,16,'#d6a23a',5,4),1.3);
pic('tree',240,400,P('M26 392V330H214V392Z','#78838f',6)+R(12,312,216,26,'#8a95a1',6,3)+solid('M120 92C178 92 200 150 200 206C200 276 166 314 120 314C74 314 40 276 40 206C40 150 62 92 120 92Z','#aab4bf','#7c8794',6)+P('M44 168H196V204C170 214 70 214 44 204Z','#2b333e',5)+C(92,188,13,10,'#f5c067',0)+C(148,188,13,10,'#f5c067',0)+L('M120 96V166M120 210V306',K,5)+P('M120 96C108 70 112 34 142 18C140 42 158 52 148 76C142 90 130 96 120 96Z','#cf4d45',6)+solid('M150 220H218V262C218 290 200 304 184 312C168 304 150 290 150 262Z','#4d6fa8','#365181',6,12,4)+gem(184,262,15)+L('M28 120V322','#6b452a',12)+P('M28 74L44 112L28 128L12 112Z','#dfe5ea',5),1.2);
pic('crate',200,166,R(8,8,184,152,'#8a5a34',7,5)+[18,60,102].map(y=>R(22,y+4,156,38,'#b17a45',5)).join('')+P('M26 138L152 22L176 28L50 146Z','#8a5a34',5)+[[20,20],[180,20],[20,148],[180,148]].map(([x,y])=>C(x,y,5,5,'#39414d',0)).join(''),1.5);
[['#8a4a4a','#6b3538','#a86b68'],['#4a6492','#374b70','#6f88b2'],['#6f4f94','#543a73','#9478b6']].forEach(([f,d,b],i)=>pic('mon'+i,220,190,`<g transform="translate(34 92) rotate(-16)">${R(-6,0,12,66,'#6b452a',5,4)}${C(0,-12,18,26,'#8a5a34',6)}</g>`+(i===2?P('M82 56C66 44 60 24 64 6C78 18 96 28 106 44Z','#f4ead0',6)+P('M150 56C166 44 172 24 168 6C154 18 136 28 126 44Z','#f4ead0',6):P('M100 50C106 32 112 16 128 4C130 22 134 38 132 52Z','#f4ead0',6))+C(92,178,22,10,K,0)+C(142,178,22,10,K,0)+solid('M117 42C160 42 180 90 182 136C184 168 158 178 117 178C76 178 50 168 52 136C54 90 74 42 117 42Z',f,d,7,-22,0)+C(117,144,34,26,b,0)+C(94,94,20,22,'#fff',5)+C(140,94,20,22,'#fff',5)+C(99,98,8,9,K,0)+C(135,98,8,9,K,0)+L('M70 66L106 80M164 66L128 80',K,8)+L('M94 136L104 128L112 136L121 128L130 136L140 128',K,6),1.5));
pic('barrier',220,240,R(14,30,22,200,'#6b452a',6)+R(184,30,22,200,'#6b452a',6)+R(4,222,42,14,'#4d5765',5,3)+R(174,222,42,14,'#4d5765',5,3)+R(2,18,216,26,'#8a5a34',6,5)+solid('M28 44H192V112L164 94L137 112L110 94L83 112L56 94L28 112Z','#cf4d45','#a13630',6,16,0)+gem(110,70,14)+gem(62,70,10,'#e9bf4e')+gem(158,70,10,'#e9bf4e')+C(14,18,10,10,'#e9bf4e',5)+C(206,18,10,10,'#e9bf4e',5),1.5);
pic('post',170,310,R(14,276,142,30,'#78838f',6,3)+R(30,44,110,234,'#64707f',6)+L('M30 92H140M30 140H140M30 188H140M30 234H140M84 46V92M60 92V140M108 92V140M84 140V188M60 188V234M108 188V234','#2a323d',5)+R(14,14,142,34,'#8a95a1',6,3)+flag(54,62,62,130,'#d6a23a','#a87722'),1.5);
pic('coin',120,120,C(60,60,52,52,'#d6962a',7)+C(60,60,39,39,'#f3c64e',4)+gem(60,60,18,'#fff4cf',4)+L('M28 44C32 34 40 28 48 25','#fff4cf',6),1.3);
const door=(n,f,d)=>pic(n,200,340,R(0,0,200,340,d,0)+[0,50,100,150].map(x=>R(x+2,0,46,340,f,4)).join('')+R(0,92,200,24,'#39414d',5)+R(0,272,200,24,'#39414d',5)+[24,76,124,176].map(x=>C(x,104,5,5,'#9aa5b1',0)+C(x,284,5,5,'#9aa5b1',0)).join('')+gem(100,196,34,'#f4ead0',6)+C(172,204,12,12,'#e9bf4e',5)+R(0,0,200,340,'none',8),1.3);
door('dr','#c24a42','#8d2f2a');door('dg','#d6a23a','#a87722');door('dt','#4d78b3','#365181');
{let s=stones(900,126,42);for(let i=0;i<3;i++)s+=gem(150+i*300,62,26,['#cf4d45','#e9bf4e','#5b88c4'][i],6);pic('gtop',900,126,s+R(0,0,900,126,'none',8))}
return out})();

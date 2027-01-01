/* The flat things of the run, drawn as SVG: the sky, the carpet and the paving stones. Everything else is a solid model: models.js */
const TEX=(()=>{
const K='#171c22', out={};let seed=7;const rnd=(a=1,b=0)=>{seed=(seed*16807)%2147483647;return b+(a-b)*seed/2147483647}, one=a=>a[Math.floor(rnd(a.length))];
const pic=(n,w,h,body,px=1)=>out[n]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w*px}" height="${h*px}" viewBox="0 0 ${w} ${h}"><g stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`);
const P=(d,f,s=5,o='')=>`<path d="${d}" fill="${f}" ${s?`stroke="${K}" stroke-width="${s}"`:''} ${o}/>`, L=(d,c=K,s=4,o='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${s}" ${o}/>`, C=(x,y,rx,ry,f,s=5,o='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${s?`stroke="${K}" stroke-width="${s}"`:''} ${o}/>`, R=(x,y,w,h,f,s=5,r=0,o='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${s?`stroke="${K}" stroke-width="${s}"`:''} ${o}/>`;
const clip=(id,d,inner)=>`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
const gem=(x,y,r,f='#f4ead0',s=4)=>P(`M${x} ${y-r*1.3}L${x+r} ${y}L${x} ${y+r*1.3}L${x-r} ${y}Z`,f,s);

{let s='';for(let r=0;r<8;r++){let x=-rnd(90);while(x<720){const b=rnd(230,120);s+=`<rect x="${x}" y="${r*62.5}" width="${b}" height="62.5" fill="${one(['#8f5f36','#9a683d','#85562f'])}" stroke="#3b2514" stroke-width="4"/>`;x+=b}}
 s+=R(38,-10,644,520,'#a53a36',0)+L('M38 0V500M682 0V500',K,6)+L('M56 0V500M664 0V500','#dfae45',8);for(const x of[252,468])s+=L(`M${x} 0V500`,'#7d2826',6)+L(`M${x} 20V90M${x} 145V215M${x} 270V340M${x} 395V465`,'#dfae45',5);
 for(const x of[144,360,576])for(const y of[125,375])s+=gem(x,y,15,'#b94843',0);pic('road',720,500,s,1.3)}
{let s='';for(let i=0;i<3;i++)for(let j=0;j<3;j++)s+=`<rect x="${i*100}" y="${j*100}" width="100" height="100" fill="${one(['#6d7785','#77818e','#646e7c'])}" stroke="#2a323d" stroke-width="5"/>`+L(`M${i*100+14} ${j*100+14}h40`,'#939da899',4);pic('pave',300,300,s,1)}
{let s='<linearGradient id="n" x2="0" y2="1"><stop offset="0" stop-color="#232a54"/><stop offset=".48" stop-color="#4b4a80"/><stop offset=".66" stop-color="#8a6688"/><stop offset=".8" stop-color="#c98a78"/></linearGradient><rect width="1600" height="860" fill="url(#n)"/>';for(let i=0;i<150;i++){const r=rnd(3,1);s+=C(rnd(1600),rnd(440),r,r,'#e8e6ff',0,`opacity="${rnd(1,.4)}"`)}
 s+=C(960,270,74,74,'#f8e6b0',0)+C(960,270,104,104,'#f8e6b0',0,'opacity=".16"')+C(940,250,13,13,'#e6cf92',0)+C(984,292,18,18,'#e6cf92',0);
 for(const[x,y,k]of[[380,380,1],[1240,330,1.2],[700,420,.8]])s+=P(`M${x-90*k} ${y}C${x-80*k} ${y-26*k} ${x-46*k} ${y-28*k} ${x-34*k} ${y-18*k}C${x-20*k} ${y-46*k} ${x+30*k} ${y-44*k} ${x+38*k} ${y-16*k}C${x+66*k} ${y-26*k} ${x+92*k} ${y-14*k} ${x+92*k} ${y}Z`,'#6a5f92',0);pic('sky',1600,860,s)}
return out})();

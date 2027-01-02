// How often a player wins: node tools/sim.js
const { RULES:R, LEVELS, bossStats } = require('../rules.js');
function fight(st, acc, style, skill){
  let hp=R.hp, pts=0, run=0, q=0;
  for(const b of st){ let bh=b.hp, turn=0, burn=0;
    for(;;){ q++; if(Math.random()<acc){ run++; pts=Math.min(R.max,pts+R.gain+(run%R.combo===0?R.comboGain:0)); } else run=0;
      const heavy=(turn+1)%R.heavyEvery===0, M=R.moves; let guard=false, stun=false, mv='';
      if(style==='smart'){
        const hit=heavy?b.atk*R.heavy:b.atk;
        if(pts>=6&&bh>10) mv='ult'; else if(skill&&pts>=4&&bh>10) mv='skill';
        else if(hp<=hit+1&&pts>=1) mv=pts>=3&&hp+14>hit&&!heavy?'heal':'guard'; else if(heavy&&pts>=1) mv='guard'; else if(hp<14&&pts>=3) mv='heal'; else if(pts>=2) mv='attack'; }
      else if(style==='attack') mv=pts>=6?'ult':pts>=2?'attack':'';
      else { const c=Object.keys(M).filter(m=>M[m].cost<=pts&&(m!=='skill'||skill)); mv=c[Math.floor(Math.random()*c.length)]||''; }
      if(mv) pts-=M[mv].cost;
      if(mv==='attack'||mv==='ult'||mv==='skill') bh-=M[mv].dmg; if(mv==='heal') hp=Math.min(R.hp,hp+M.heal.hp); if(mv==='guard') guard=true;
      if(mv==='skill'){ if(skill==='water') hp=Math.min(R.hp,hp+R.splash.hp); if(skill==='fire') burn=R.burn.turns; if(skill==='wind') stun=true; }
      if(bh<=0) break;
      if(burn){ burn--; bh-=R.burn.dmg; if(bh<=0) break; }
      if(!stun){ turn++; if(guard) bh-=R.counter; else hp-=heavy?b.atk*R.heavy:b.atk; if(hp<=0) return [0,q]; if(bh<=0) break; }
    } hp=Math.min(R.hp,hp+R.rest); }
  return [1,q];
}
for(const [li,sk] of [[0],[1],[1,'water'],[2,'fire']]) for(const [name,w,k,f] of [['7 words',7,0],['14 words',14,.5],['22 words',22,1],['last stage',30,1,true]]){
  const st=bossStats(LEVELS[li],w,k,f); let row=LEVELS[li].id+(sk?'+'+sk:'')+' '+name+' '+st.map(b=>b.hp+'/'+b.atk).join(' ');
  for(const s of ['smart','attack','random']) for(const a of [.6,.7,.8,.9]){ let n=0,qs=0; for(let i=0;i<1500;i++){ const r=fight(st,a,s,sk); n+=r[0]; qs+=r[1]; } row+=(a===.6?' | '+s:'')+' '+Math.round(n/15)+'%'+(a===.8?'('+Math.round(qs/1500)+'q)':''); }
  console.log(row); }

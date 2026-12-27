"use strict";
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angle=(p,q)=>Math.atan2(q.y-p.y,q.x-p.x);
const shift=(p,a,d)=>({x:p.x+d*Math.cos(a),y:p.y+d*Math.sin(a)});
const depth=(a,b)=>a.y-b.y||Number(a.player)-Number(b.player);
const beasts=[
 {name:"九尾狐",color:"#ffafbb",skill:"追魂",add:"幻尾",main:"三缕灵火追击敌人",sub:"命中再分出两缕狐火",info:"保持距离，散射三枚妖弹。贴近后抢先斩杀。",hp:73,speed:116,r:19,size:67,cd:1.6},
 {name:"毕方",color:"#ff8d51",skill:"焚天",add:"余烬",main:"在敌群脚下引爆烈焰",sub:"命中点留下灼烧火阵",info:"只足火鸟，预判落脚点降火。离开朱红圆阵。",hp:82,speed:106,r:20,size:68,cd:1.85},
 {name:"夔",color:"#86daff",skill:"惊雷",add:"连霆",main:"天雷连落三次，短暂定身",sub:"电光弹射至邻敌，独敌受雷",info:"独足苍兽，近身蓄力震地。圆环合拢前闪出。",hp:131,speed:83,r:25,size:78,cd:1.87},
 {name:"蛊雕",color:"#d0afff",skill:"裂空",add:"风缚",main:"放出五道穿透风刃",sub:"命中卷起旋风，牵引群敌",info:"角鹰伺机侧袭，沿红线俯冲。横向闪避。",hp:75,speed:136,r:18,size:64,cd:1.38},
 {name:"旋龟",color:"#88ebbf",skill:"镇岳",add:"玄甲",main:"环身震击，凝成十二点护盾",sub:"命中凝盾六点，至多二十四",info:"鸟首蛇尾，护持附近妖兽。金线相连时，先破旋龟。",hp:152,speed:65,r:25,size:78,cd:2.3},
 {name:"狰",color:"#ffd176",skill:"逐影",add:"撕裂",main:"锁敌连斩五次，追击残血",sub:"叠加三次持续裂伤",info:"五尾独角，绕侧后跃扑。侧移躲开扑击。",hp:84,speed:146,r:19,size:68,cd:1.7},
 {name:"应龙",color:"#ffdb85",skill:"龙劫",add:"",main:"终劫之主",sub:"",info:"破半血后进入狂暴。留意吐息、落雷和龙爪。",hp:4800,speed:88,r:52,size:218,cd:0}
];
const realms=["凡人","炼气","筑基","金丹","元婴","化神"];
const waves=["初入青崖","林间伏影","风雷并起","群妖夜行","万灵归墟","应龙天劫"];
const perks=[
 ["剑","破军","剑招伤害提高 42%","sword",.42],
 ["魂","养魄","主副妖术伤害提高 40%","magic",.40],
 ["迅","疾风","出剑速度提高 28%","haste",.28],
 ["气","归元","妖术施放频率提高 32%","flow",.32],
 ["血","饮露","每次斩妖回复 5 点气血","leech",5],
 ["体","金身","气血上限增加 40，立即补足","body",40],
 ["星","星落","剑气变为三道，穿透群妖","fan",1],
 ["虚","踏虚","闪避冷却缩短 25%，落地震击","rush",1],
 ["怒","剑心","绝招蓄力加快 65%","rage",.65],
 ["斩","断岳","剑围扩大 25%，第三击回旋","reach",.25],
 ["锋","会心","暴击率增加 18 个百分点","crit",.18],
 ["御","护道","所受伤害降低 20%","armor",.2],
 ["灵","双生","每次妖术可额外触发一次副魂","echo",1]
];
function makeEdges(map){
 const poly=map.collision.walkRegions[0].polygon;
 return poly.map(([x,y],i)=>{
  const [X,Y]=poly[(i+1)%poly.length],l=Math.hypot(Y-y,X-x);
  return {x,y,nx:(y-Y)/l,ny:(X-x)/l};
 });
}
function margin(e,u){return (u.x-e.x)*e.nx+(u.y-e.y)*e.ny-u.r*Math.hypot(e.nx,e.ny*.78)}
function inside(edges,u,tol=0){return edges.every(e=>margin(e,u)>=-tol)}
function bound(edges,u){
 for(const e of edges){
  const d=margin(e,u);
  if(d<0){u.x-=d*e.nx;u.y-=d*e.ny}
 }
}
function onRay(p,o,a,len,w){
 const x=p.x-o.x,y=p.y-o.y,u=Math.cos(a),v=Math.sin(a);
 return Math.hypot(x-u*clamp(x*u+y*v,0,len),y-v*clamp(x*u+y*v,0,len))<=w;
}
class Game {
 constructor(map,seed){
  this.seed=seed;this.state=seed;this.edges=makeEdges(map);
  this.spawns=map.spawns;
  this.p={player:true,id:0,x:map.spawns[0].x,y:map.spawns[0].y,r:map.collision.actorRadius,face:1,hp:120,max:120,shield:0,charge:0,inv:0,flash:0,
   swing:0,cool:0,chain:0,cd:0,dash:0,dashCd:0,astra:0,move:0,walk:0,parries:0,guard:0,parryCd:0,main:-1,sub:-1,known:[],build:[],buff:Object.fromEntries(perks.map(k=>[k[3],0]))};
  this.time=0;this.stage=-1;this.mode="play";this.frame=0;this.serial=1;this.kills=0;this.streak=0;this.streakLeft=0;this.best=0;this.secondary=0;this.reflected=0;
  this.foes=[];this.shots=[];this.zones=[];this.fx=[];this.queue=[];this.log=[];this.later=[];this.notes=[];this.sounds=[];this.shake=0;this.stop=0;
  this.order=this.shuffle([0,1,2,3,4,5]);
  this.next();
 }
 rand(){this.state=(Math.imul(this.state,1664525)+1013904223)>>>0;return this.state/4294967296}
 shuffle(arr){for(let i=arr.length-1;i>0;i--){const j=Math.floor(this.rand()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
 tech(main,sub){return (sub<0?"":beasts[sub].add+"·")+(main<0?"凡铁剑":beasts[main].skill)}
 technique(){return this.tech(this.p.main,this.p.sub)}
 effect(kind,o,life,color,r=0,a=0,extra={}){
  this.fx.push({kind,x:o.x,y:o.y,life,full:life,color,r,a,...extra});
 }
 sound(name){if(!this.sounds.includes(name))this.sounds.push(name)}
 note(msg,life=2){this.notes.push({msg,life});if(this.notes.length>4)this.notes.shift()}
 learn(t){
  const p=this.p;
  if(t<0||t>5||p.known.includes(t))return;
  p.known.push(t);
  if(p.main<0){p.main=t;p.cd=.15}
  else if(p.sub<0)p.sub=t;
  this.note("炼化「"+beasts[t].name+"」"+(p.known.length<=2?"  ·  "+this.technique():"  ·  已入魂匣"));
  this.sound("learn");this.effect("ring",p,.52,beasts[t].color,90);
 }
 equip(t,slot){
  const p=this.p;
  if(!p.known.includes(t)||!['main','sub'].includes(slot))return false;
  if(slot==="sub"&&p.main===t&&p.sub<0)return false;
  const other=slot==='main'?'sub':'main';
  if(p[other]===t)p[other]=p[slot];
  p[slot]=t;return true;
 }
 swap(){
  if(this.p.sub<0)return false;
  this.equip(this.p.sub,'main');this.sound('learn');this.note("换魂  ·  "+this.technique(),1.2);return true
 }
 next(){
  this.stage++;this.mode='play';this.elapsed=0;this.clearDelay=.75;
  this.shots=[];this.zones=[];this.later=[];this.fx=[];this.notes=[];this.stageKills=0;
  const p=this.p,s=this.stage;
  Object.assign(p,{x:640,y:379,face:1,dash:0,dashCd:0,guard:0,parryCd:0,inv:.5,flash:0,cd:.68,swing:0,cool:0,astra:0,chain:0,move:0});
  p.hp=Math.min(p.max,p.hp+(s===5?32:17));
  this.count=[7,13,18,24,29,1][s];this.queue=[];
  const n=[3,5,6,6,6,6][s];
  const pool=this.shuffle(this.order.slice(0,n));
  if(s===1)pool.sort((a,b)=>Number(p.known.includes(a))-Number(p.known.includes(b)));
  for(let i=0;i<this.count;i++){
   const t=s===5?6:i<n?pool[i]:pool[Math.floor(this.rand()*n)];
   this.queue.push({t,elite:s>=2&&s<5&&i%8===5});
  }
  this.spawnCD=0;this.pack=Math.min(this.count,4+Math.floor(s*1.45));
  this.effect("ring",p,.7,"#a5ffe7",88);this.sound("start");
 }
 choose(k){
  if(this.mode!=="choose"||!this.options.includes(k))return false;
  const [,,,key,inc]=perks[k],p=this.p;
  p.build.push(k);p.buff[key]+=inc;if(key==="body"){p.max+=40;p.hp=p.max}
  this.next();return true
 }
 enemy(t,x,y,elite=false){
  const b=beasts[t],boss=t===6,m=elite?1.24:1;
  const hp=Math.ceil(b.hp*(boss?1:1.08+this.stage*.245)*(elite?2.2:1));
  const e={t,x,y,id:this.serial++,r:b.r*m,size:b.size*m,hp,max:hp,boss,elite,face:x>this.p.x?-1:1,
   speed:b.speed*(1+this.stage*.034),cool:.52+this.rand()*.7,wind:0,stun:0,flash:0,dash:0,vx:0,vy:0,phase:this.rand()*TAU,walk:0,
   side:this.rand()>.5?1:-1,cycle:0,spawn:0,guard:null,rage:false};
  bound(this.edges,e);return e
 }
 spawn(){
  const {t,elite}=this.queue.shift();
  let spot=this.spawns[5],best=-Infinity;
  if(t!==6){
   for(let i=0;i<35;i++){
    const a=(this.rand()*TAU),v={x:640+545*Math.cos(a),y:372+227*Math.sin(a),r:34};bound(this.edges,v);
    const gap=Math.min(400,...this.foes.map(f=>dist(f,v)));
    const score=Math.min(dist(v,this.p),350)+gap*.8+this.rand()*90;
    if(score>best){best=score;spot=v}
   }
  }
  const e=this.enemy(t,spot.x,spot.y,elite);
  e.spawn=t===6?.98:.48;
  this.foes.push(e);this.effect('spawn',e,e.spawn,beasts[t].color,e.r+17);
 }
 near(o,skip=null,range=1e6){
  let res=null;
  for(const e of this.foes)if(e.hp>0&&!e.spawn&&e!==skip){
   const d=dist(o,e)-e.r;
   if(d<range){range=d;res=e}
  }
  return res
 }
 after(time,action){this.later.push({time,action})}
 addCharge(n){this.p.charge=Math.min(100,this.p.charge+n*(1+this.p.buff.rage))}
 hit(e,base,color,source="sword",push=0){
  if(e.hp<=0||e.spawn)return;
  const p=this.p,b=p.buff,crit=this.rand()<.09+b.crit;
  const guard=e.guard&&e.guard.hp>0;
  const amount=Math.round(base*(crit?1.85:1)*(source==='sword'?1+b.sword:1+b.magic)*(1+.068*this.stage)*(guard?.7:1));
  e.hp-=amount;e.flash=.085;
  if(push&&!e.boss){const a=angle(p,e);e.vx+=Math.cos(a)*push;e.vy+=Math.sin(a)*push}
  this.effect("spark",e,.19,color,crit?14:8,angle(p,e));
  this.effect("num",e,.48,crit?"#ffdc65":color,crit?26:19,0,{text:(crit?"暴 ":"")+amount,dx:(Math.random()-.5)*34,h:e.size*.61});
  if(source!=='ult')this.addCharge(source==='sword'?3.5:1);
  this.streakLeft=1.5;this.streak++;this.best=Math.max(this.best,this.streak);
  if(crit)this.sound('crit');else this.sound('hit');
  if(e.hp<=0){
   this.kills++;this.stageKills++;
   this.effect("death",e,.31,beasts[e.t].color,e.size,0,{t:e.t,face:e.face});
   this.effect('shards',e,.43,beasts[e.t].color,18);
   this.addCharge(6);p.hp=Math.min(p.max,p.hp+b.leech);
   this.learn(e.t);this.sound('kill');
   this.shake=Math.max(this.shake,e.boss?9:3);
   this.stop=Math.max(this.stop,e.boss?.09:.032);
  }
 }
 parry(o){
  const p=this.p;
  p.guard=0;p.inv=.59;p.parryCd=.36;p.parries++;p.swing=0;p.cool=.04;
  this.addCharge(27);this.stop=.092;this.shake=7;this.sound('parry');
  this.effect('counter',p,.52,'#ffe18a',178);
  this.effect('shards',p,.36,'#ffe681',28);
  if(o.hostile){
   o.reflected=true;this.reflected++;
   const target=o.owner&&o.owner.hp>0?o.owner:this.near(p);
   const a=target?angle(p,target):o.a+Math.PI;
   this.shot(p,a,690,123,"#ffe47e",{sword:true,blade:true,r:20,pierce:true,life:1.38});
  }
  const focus=o.id?o:this.near(p);
  const a=focus?angle(p,focus):angle(p,o);
  p.face=Math.cos(a)>0?1:-1;
  this.effect("sweep",p,.28,"#ffdf83",178,a,{wide:Math.PI,reverse:false});
  for(const e of this.foes)if(!e.spawn&&e.hp>0&&(dist(e,p)<178+e.r||e===o)){
   e.stun=e.boss?.34:.95;e.wind=0;e.dash=0;
   this.hit(e,99,"#ffe69c","sword",492)
  }
  if(!o.hostile&&focus&&dist(p,focus)>=178+focus.r){
   this.shot(p,a,720,99,"#fff39c",{sword:true,blade:true,r:22,pierce:true,life:1.5})
  }
 }
 hurt(n,o){
  const p=this.p;
  if(p.hp<=0||p.dash>0)return;
  if(p.guard>.24){this.parry(o);return}
  if(p.inv>0)return;
  if(p.guard>0){n*=.35;this.sound('block');this.effect('ring',p,.32,'#c6e5ee',57)}
  const value=Math.max(1,Math.round(n*(1-p.buff.armor)));
  const def=Math.min(p.shield,value);p.shield-=def;p.hp=Math.max(0,p.hp-value+def);
  p.inv=.52;p.flash=.22;this.shake=6;this.addCharge(6);
  this.effect('num',p,.65,"#ff817a",26,0,{text:def===value?"格挡":"−"+(value-def),dx:0,h:75});
  this.effect('spark',p,.26,"#ff694c",14,angle(o,p));this.sound("hurt");
  if(this.practice)p.hp=p.max;else if(p.hp<=0)this.mode='lost';
 }
 shot(o,a,speed,amount,color,opt={}){
  this.shots.push({x:o.x,y:o.y,a,speed,amount,color,life:2.6,age:0,r:8,seen:[],...opt});
 }
 zone(o,r,delay,type,amount,color,opt={}){
  this.zones.push({x:o.x,y:o.y,r,life:delay,full:delay,type,amount,color,...opt})
 }

 strike(e,dmg,cast,push=0){
  if(!e||e.hp<=0||e.spawn)return;
  this.hit(e,dmg,cast.color,"magic",push);
  if(cast.left<=0||cast.sub<0)return;
  this.secondary++;cast.left--;
  const s=cast.sub,c=beasts[s].color,p=this.p;
  this.effect("ring",e,.22,c,43);
  if(s===0){
   for(const dir of [-1,1]){
    const v=this.near(e,e,460)||this.near(e);
    if(v)this.shot(e,angle(e,v)+dir*.68,430,18,c,{home:true,target:v,r:8,life:1.4});
    else this.effect("spark",e,.24,c,9,dir)
   }
  }else if(s===1)this.zone(e,91,2,"burn",12,c,{tick:0});
  else if(s===2){
   let prev=e;const used=new Set([e]);
   for(let i=0;i<3;i++){
    let v=this.foes.filter(x=>x.hp>0&&!x.spawn&&!used.has(x)&&dist(x,prev)<330).sort((a,b)=>dist(a,prev)-dist(b,prev))[0];
    if(!v&&i===0&&e.hp>0)v=e;
    if(!v)break;
    this.bolt(prev,v,c);this.hit(v,25,c,"magic");used.add(v);prev=v
   }
  }else if(s===3)this.zone(e,143,1.2,"pull",9,c,{tick:0});
  else if(s===4){
   p.shield=Math.min(24,p.shield+6);this.effect("ring",p,.42,c,47)
  }else for(let i=1;i<=3;i++)this.after(.17*i,()=>{
   const v=e.hp>0?e:this.near(e,null,180);
   if(v){this.effect('cut',v,.16,c,55,i*1.9);this.hit(v,17,c,'magic')}
  });
 }
 bolt(v,t,color){
  const high=v===t||!v;
  this.effect("bolt",t,.24,color,0,0,{from:high?{x:t.x-28,y:t.y-285}:{x:v.x,y:v.y}});
 }
 cast(){
  const p=this.p,s=p.main,target=this.near(p);
  if(s<0||!target)return;
  const c=beasts[s].color,cast={sub:p.sub,color:c,left:1+p.buff.echo};
  const a=angle(p,target);
  if(s===4&&dist(target,p)>185+target.r)return;
  p.cd=beasts[s].cd/(1+p.buff.flow);this.sound("soul");
  this.effect("ring",p,.26,c,45);
  if(s===0){
   for(let j=-1;j<=1;j++)this.shot(p,a+j*.82,465,26,c,{home:true,target,cast,r:11});
  }else if(s===1){
   const v={x:target.x,y:target.y};
   this.zone(v,123,.28,"flame",80,c,{cast});
  }else if(s===2){
   for(let j=0;j<3;j++)this.after(.165*j,()=>{
    const v=this.near(p);if(!v)return;this.bolt(v,v,c);this.sound("thunder");
    for(const e of this.foes)if(dist(e,v)<68+e.r&&!e.spawn&&e.hp>0){
     if(!e.boss&&!e.wind&&!e.dash)e.stun=.27;this.strike(e,31,cast)
    }
   })
  }else if(s===3){
   for(let j=-2;j<=2;j++)this.shot(p,a+j*.255,605,29,c,{cast,pierce:true,blade:true,r:17,life:1.25})
  }else if(s===4){
   p.shield=Math.min(24,p.shield+12);
   this.effect("nova",p,.38,c,202);this.sound("thunder");
   for(const e of this.foes)if(dist(p,e)<202+e.r)this.strike(e,86,cast,225)
  }else{
   for(let i=0;i<5;i++)this.after(.104*i,()=>{
    const v=this.near(p);if(v){this.effect("cut",v,.19,c,69,i*1.9);this.strike(v,19,cast)}
   })
  }
 }
 slash(a){
  const p=this.p,b=p.buff;
  p.chain=(p.chain%3)+1;p.cool=.315/(1+b.haste);
  const last=p.chain===3,full=last&&(b.reach>0);
  const r=(last?128:105)*(1+b.reach),wide=full?Math.PI:last?1.96:1.54;
  p.swing=.245/(1+b.haste*.6);p.swingFull=p.swing;p.slashAngle=a;
  p.face=Math.cos(a)>0?1:-1;
  const c=last?"#ffe398":"#bcfff4";
  this.sound(last?"heavy":"slash");
  this.effect("sweep",p,.19,c,r,a,{wide,reverse:p.chain===2});
  let connected=false;
  for(const e of this.foes)if(!e.spawn&&e.hp>0&&dist(e,p)<=r+e.r&&
   (dist(p,e)<38||Math.cos(angle(p,e)-a)>=Math.cos(wide))){
    this.hit(e,last?36:24,c,"sword",last?232:62);connected=true
  }
  if(last){
   for(let j=-b.fan;j<=b.fan;j++)this.shot(p,a+j*.26,690,26,c,{blade:true,pierce:true,sword:true,r:19,life:.8});
   if(connected){this.stop=.045;this.shake=4}
  }else if(connected)this.stop=.014
 }
 ultimate(){
  const p=this.p;
  p.charge=0;p.inv=1.28;p.astra=1.17;this.shake=7;
  this.effect("nova",p,.7,"#ffe194",480);this.sound("ult");
  this.shots=this.shots.filter(b=>!b.hostile);
  this.note("绝式  ·  万剑归宗",1.4);
  for(let i=0;i<10;i++)this.after(i*.105,()=>{
   const targets=this.foes.filter(e=>!e.spawn&&e.hp>0);
   for(const e of targets){
    this.effect("rain",e,.22,i%2?"#fff1af":"#b6fff1",90,i);
    this.hit(e,27,"#fff0ab","ult",24)
   }
   if(i%2===0)this.sound("heavy")
  })
 }
 player(dt,k){
  const p=this.p;
  for(const key of ['cool','cd','flash','swing','inv','dashCd','astra','guard','parryCd'])p[key]=Math.max(0,p[key]-dt);
  const d=Math.hypot(k.x||0,k.y||0),a=d?Math.atan2(k.y,k.x):0;
  if(k.parry&&p.dash<=0&&p.parryCd<=0){
   p.guard=.46;p.parryCd=1.12;p.swing=0;this.sound("guard");this.effect("ring",p,.22,"#fff6b7",45);
  }
  if(k.ult&&p.charge>=100&&this.near(p))this.ultimate();
  if(k.dash&&p.dashCd<=0){
   p.guard=0;p.dir=d?a:k.aim==null?(p.face>0?0:Math.PI):k.aim;
   p.face=Math.cos(p.dir)>0?1:-1;
   p.dash=.154;p.dashCd=1.42*Math.pow(.75,p.buff.rush);p.inv=Math.max(p.inv,.32);
   p.swing=0;p.through=new Set();this.sound("dash")
  }
  if(p.dash>0){
   this.effect("ghost",p,.175,"#65edd8",0,0,{face:p.face});
   p.dash-=dt;Object.assign(p,shift(p,p.dir,dt*1030));bound(this.edges,p);
   for(const e of this.foes)if(!p.through.has(e)&&!e.spawn&&dist(e,p)<e.r+31){
    this.hit(e,34,"#d2fff3","sword",95);p.through.add(e)
   }
   if(p.dash<=0&&p.buff.rush){
    for(const e of this.foes)if(dist(e,p)<118+e.r)this.hit(e,45,"#c0fff1","sword",176);
    this.effect("nova",p,.28,"#95fce8",118)
   }
  }else{
   p.move=d;
   if(d){
    p.walk+=dt*11;Object.assign(p,shift(p,a,dt*262*Math.min(1,d)));
    if(!p.swing&&Math.abs(k.x)>.05)p.face=k.x>0?1:-1;bound(this.edges,p);
   }
   const v=this.near(p);
   if(!this.practice&&!p.guard&&p.cool<=0&&(k.swing||v&&dist(p,v)<=v.r+101*(1+p.buff.reach))){
    this.slash(k.aim!=null?k.aim:v?angle(p,v):p.face>0?0:Math.PI)
   }
   if(p.cd<=0&&p.main>=0)this.cast()
  }
 }
 wind(e,move,delay,a,len,w){
  e.move=move;e.wind=delay;e.windFull=delay;e.dir=a;e.len=len;e.w=w;
  e.origin={x:e.x,y:e.y};e.face=Math.cos(a)>0?1:-1;
  e.vx=e.vy=0
 }
 launch(e){
  const o=e.origin,p=this.p,a=e.dir;
  const damage=Math.round((e.elite?1.36:1)*(1+this.stage*.11)*10);
  if(e.move==="shots"){
   for(let i=-1;i<=1;i++)this.shot(o,a+i*.24,236+this.stage*9,damage,"#ff7162",{hostile:true,owner:e,r:9,life:3.25});
  }else if(e.move==="slam"){
   this.effect("nova",o,.32,"#ff8565",e.len);
   if(dist(o,p)<=e.len+p.r*.55)this.hurt(e.boss?24:damage+4,e);
   this.sound("thunder");this.shake=3
  }else if(e.move==="beam"){
   this.effect("beam",o,.38,"#ff9055",e.len,a,{w:e.w});
   if(onRay(p,o,a,e.len,e.w+p.r*.6))this.hurt(24,e);
   this.shake=6;this.sound('thunder');
  }else if(e.move==="rush"){
   e.dash=.245;e.hitDash=false;
  }
  e.cool=(e.boss?(e.rage?.57:.85):e.t===0?2.28:e.t===4?1.92:e.t===2?1.85:1.58)*(.9+this.rand()*.21);
 }
 bossAI(e,dt,d,a){
  if(e.hp<=e.max/2&&!e.rage){
   e.rage=true;this.note("应龙震怒  ·  天劫将至");this.shake=6;this.sound('thunder')
  }
  if(e.cool<=0){
   const move=e.cycle++%4,s=e.rage?.78:1;
   if(move===0){
    this.wind(e,"beam",.94*s,a,1200,42);
   }else if(move===1){
    for(let i=0;i<(e.rage?7:5);i++)this.after(i*.29,()=>{
     if(e.hp>0)this.zone(this.p,68,.86*s,"danger",18,"#ff7054")
    });
    e.cool=1.8*s;
   }else if(move===2){
    this.wind(e,"rush",.85*s,a,Math.min(d+135,510),47)
   }else{
    this.wind(e,"slam",1*s,a,195,0);
    const n=e.rage?18:12;
    for(let i=0;i<n;i++)this.shot(e,TAU*i/n+.26,190,15,"#ff894e",{hostile:true,owner:e,life:4.8,r:10})
   }
  }else if(d>164)Object.assign(e,shift(e,a,e.speed*dt*(e.rage?1.32:1)));
 }
 ai(e,dt){
  const p=this.p;
  e.flash=Math.max(0,e.flash-dt);
  if(e.spawn>0){e.spawn=Math.max(0,e.spawn-dt);return}
  e.cool-=dt;
  if(e.dash>0){
   const prev={x:e.x,y:e.y};
   e.dash=Math.max(0,e.dash-dt);Object.assign(e,shift(e.origin,e.dir,e.len*(1-e.dash/.245)));
   bound(this.edges,e);
   this.effect("trail",prev,.19,beasts[e.t].color,e.r);
   if(!e.hitDash&&dist(e,p)<e.w+p.r*.65){e.hitDash=true;this.hurt(e.boss?22:(e.elite?18:10)+this.stage,e)}
   return
  }
  if(e.stun>0){e.stun-=dt;return}
  if(e.wind>0){
   e.wind=Math.max(0,e.wind-dt);
   if(!e.wind)this.launch(e);return
  }
  const d=dist(p,e),a=angle(e,p);
  if(Math.abs(p.x-e.x)>3)e.face=p.x>e.x?1:-1;
  if(this.practice)return;
  if(e.boss){this.bossAI(e,dt,d,a);bound(this.edges,e);return}
  const t=e.t;
  let dir=a,speed=e.speed;
  if(t===0||t===1){
   dir=d<194?a+Math.PI:d<315?a+e.side*1.57:a+.25*e.side;
   if(d<315)speed*=.56;
   if(e.cool<=0&&d<525){
    if(t===0)this.wind(e,'shots',.57,a,106,0);
    else{
     this.zone(p,69,1,"danger",12+this.stage,"#ff715d");e.cool=2.65;
     if(e.elite)this.zone(shift(p,a+1.57,94),69,1.15,"danger",14,"#ff715d")
    }
   }
  }else if(t===3||t===5){
   dir=a+e.side*(d>172?.46:.83);
   if(e.cool<=0&&d<(t===3?380:219))this.wind(e,'rush',t===3?.66:.54,a,Math.min(t===3?420:264,d+74),e.r+5)
  }else{
   dir=a+.19*e.side;
   if(d<67)speed=0;
   if(e.cool<=0&&d<(t===2?116:98))this.wind(e,'slam',t===2?.75:.84,a,t===2?134:109,0)
  }
  if(e.wind<=0){
   e.walk+=dt*speed*.078;
   Object.assign(e,shift(e,dir,speed*dt));
   e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=Math.exp(-dt*10);e.vy*=Math.exp(-dt*10);
   bound(this.edges,e)
  }
 }

 separate(){
  const p=this.p,actors=[...this.foes,p].filter(e=>!e.spawn&&!e.dash&&e.hp>0);
  const weight=u=>u.player?.25:u.wind>0?0:u.boss?.14:1;
  for(let pass=0;pass<4;pass++){
   for(let i=0;i<actors.length;i++){
    const e=actors[i];
    for(let j=i+1;j<actors.length;j++){
     const q=actors[j];
     const gap=e.r+q.r+(q.player?4:12);
     const dx=e.x-q.x,dy=(e.y-q.y)/.83,d=Math.hypot(dx,dy);
     if(d>=gap)continue;
     const m=weight(e),n=weight(q);
     if(!m&&!n)continue;
     const k=(gap-d)/(m+n),x=d?dx/d:1,y=d?dy/d*.83:0;
     e.x+=k*x*m;e.y+=k*y*m;q.x-=k*x*n;q.y-=k*y*n;
    }
   }
   for(const e of actors)bound(this.edges,e);
  }
 }
 fields(dt){
  const p=this.p;
  for(const shot of this.shots){
   shot.life-=dt;shot.age+=dt;
   if(shot.home){
    if(shot.target.hp<=0)shot.target=this.near(shot)||shot.target;
    const dir=angle(shot,shot.target)-shot.a;
    shot.a+=clamp(Math.atan2(Math.sin(dir),Math.cos(dir)),-dt*10,dt*10);
   }
   Object.assign(shot,shift(shot,shot.a,shot.speed*dt));
   if(shot.hostile){
    if(dist(shot,p)<p.r*.82+shot.r){this.hurt(shot.amount,shot);shot.life=0}
   }else for(const e of this.foes)if(!e.spawn&&e.hp>0&&!shot.seen.includes(e.id)&&dist(e,shot)<e.r+shot.r){
    shot.seen.push(e.id);
    if(shot.cast)this.strike(e,shot.amount,shot.cast);
    else this.hit(e,shot.amount,shot.color,shot.sword?"sword":"magic");
    if(!shot.pierce){shot.life=0;break}
   }
  }
  this.shots=this.shots.filter(x=>x.life>0&&x.x>-50&&x.x<1330&&x.y>-45&&x.y<775);
  for(const z of this.zones){
   z.life-=dt;
   if(z.type==="burn"||z.type==="pull"){
    z.tick-=dt;
    for(const e of this.foes)if(!e.spawn&&e.hp>0&&dist(z,e)<z.r+e.r){
     if(z.type==="pull"&&!e.boss&&!e.wind&&!e.dash){
      Object.assign(e,shift(e,angle(e,z),Math.min(dist(e,z),dt*235)));bound(this.edges,e)
     }
     if(z.tick<=0)this.hit(e,z.amount,z.color,"magic")
    }
    if(z.tick<=0)z.tick=.34;
   }else if(z.life<=0){
    this.effect("nova",z,.35,z.color,z.r);this.sound("thunder");
    if(z.type==="danger"){
     if(dist(z,p)<z.r+p.r*.55)this.hurt(z.amount,z)
    }else for(const e of this.foes)if(dist(e,z)<z.r+e.r)this.strike(e,z.amount,z.cast,120)
   }
  }
  this.zones=this.zones.filter(z=>z.life>0);
 }
 step(dt,k){
  if(this.mode!=="play")return;
  if(this.stop>0){this.stop-=dt;if(k.parry||k.dash||k.ult)this.pending={parry:k.parry||this.pending?.parry,dash:k.dash||this.pending?.dash,ult:k.ult||this.pending?.ult};return}
  if(this.pending){k={...k,parry:k.parry||this.pending.parry,dash:k.dash||this.pending.dash,ult:k.ult||this.pending.ult};this.pending=null}
  this.time+=dt;this.elapsed+=dt;this.frame++;
  this.shake=Math.max(0,this.shake-dt*30);
  this.streakLeft-=dt;if(this.streakLeft<0)this.streak=0;
  for(const lst of [this.fx,this.notes])for(const x of lst)x.life-=dt;
  this.fx=this.fx.filter(x=>x.life>0);this.notes=this.notes.filter(x=>x.life>0);
  this.spawnCD-=dt;
  if(this.queue.length&&this.spawnCD<=0&&this.foes.length<this.pack){
   this.spawn();this.spawnCD=this.elapsed<1?.16:.72-this.stage*.094;
  }
  for(const e of this.foes)e.guard=(e.t===4||e.boss)?null:this.foes.find(t=>t.t===4&&!t.spawn&&t.hp>0&&dist(t,e)<165);
  if(this.practice){
   k={parry:k.parry};this.training-=dt;
   if(this.training<=0){
    const n=this.stance++%3,foe=this.enemy([2,0,6][n],n===0?739:951,379);
    foe.hp=foe.max=99999;this.foes=[foe];this.training=2.65;
    this.shots=[];this.wind(foe,["slam","shots","beam"][n],n===1?.57:1.13,Math.PI,n===0?139:900,n===2?42:0);
   }
  }
  this.player(dt,k);
  const events=this.later;this.later=[];
  for(const ev of events){ev.time-=dt;if(ev.time<=0)ev.action();else this.later.push(ev)}
  for(const e of this.foes)if(e.hp>0)this.ai(e,dt);
  this.fields(dt);this.foes=this.foes.filter(e=>e.hp>0);this.separate();
  if(!this.practice&&!this.queue.length&&!this.foes.length&&this.mode==='play'){
   this.shots=[];this.zones=[];this.later=[];
   this.clearDelay-=dt;
   if(this.clearDelay<=0){
    this.mode=this.stage===5?"win":"choose";this.sound("victory");
    this.options=this.shuffle(perks.map((_,i)=>i).filter(i=>!this.p.build.includes(i))).slice(0,3);
   }
  }
 }
}
if(typeof module!=="undefined")module.exports={Game,beasts,perks,inside,depth};


"use strict";
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angle=(p,q)=>Math.atan2(q.y-p.y,q.x-p.x);
const shift=(p,a,d)=>({x:p.x+d*Math.cos(a),y:p.y+d*Math.sin(a)});
const depth=(a,b)=>a.y-b.y||a.id-b.id;
const beasts=[
 {name:"九尾狐",color:"#ffafbb",skill:"追魂",add:"幻尾",main:"三缕灵火追击敌人",sub:"命中再分出两缕狐火",info:"保持距离，散射三枚妖弹。贴近后抢先斩杀。",hp:73,speed:116,r:19,size:67,cd:1.6},
 {name:"毕方",color:"#ff8d51",skill:"焚天",add:"余烬",main:"在敌群脚下引爆烈焰",sub:"命中点留下灼烧火阵",info:"只足火鸟，预判落脚点降火。离开朱红圆阵。",hp:82,speed:106,r:20,size:68,cd:1.85},
 {name:"夔",color:"#86daff",skill:"惊雷",add:"连霆",main:"天雷连落三次，短暂定身",sub:"电光弹射至邻敌，独敌受雷",info:"独足苍兽，踏地引雷。半血后雷环向外扩散，穿过间隙靠近。",hp:131,speed:83,r:25,size:78,cd:1.87},
 {name:"蛊雕",color:"#d0afff",skill:"裂空",add:"风缚",main:"放出五道穿透风刃",sub:"命中卷起旋风，牵引群敌",info:"角鹰伺机侧袭，沿红线俯冲。横向闪避。",hp:75,speed:136,r:18,size:64,cd:1.38},
 {name:"旋龟",color:"#88ebbf",skill:"镇岳",add:"玄甲",main:"环身震击，凝成十二点护盾",sub:"命中凝盾六点，至多二十四",info:"鸟首蛇尾，护持附近妖兽。金线相连时，先破旋龟。",hp:152,speed:65,r:25,size:78,cd:2.3},
 {name:"狰",color:"#ffd176",skill:"逐影",add:"撕裂",main:"锁敌连斩五次，追击残血",sub:"叠加三次持续裂伤",info:"五尾独角，绕侧后跃扑。侧移躲开扑击。",hp:84,speed:146,r:19,size:68,cd:1.7},
 {name:"应龙",color:"#ffdb85",info:"吐息锁定直线，雷雨追踪脚步。半血化为金翼真身，三道吐息之间可避险。",hp:9200,speed:93,r:52,size:220,boss:true},
 {name:"鹿蜀",color:"#abf8ae",skill:"长歌",add:"回春",main:"歌声震荡目标周围的群妖",sub:"命中回复两点气血",info:"赤尾如火，以长鸣震地。绕到身后也要避开音波。",hp:107,speed:113,r:22,size:79,cd:1.76},
 {name:"文鳐鱼",color:"#98e9ff",skill:"飞潮",add:"叠浪",main:"两束潮刃先后穿透敌阵",sub:"命中激起一圈伤敌水浪",info:"游走在外围，先后射出两束水箭。沿同一方向走位。",hp:72,speed:141,r:17,size:70,cd:1.6},
 {name:"天狗",color:"#a5baff",skill:"吞月",add:"追猎",main:"撕咬目标，半血以下伤害翻倍",sub:"追击气血最低的异兽",info:"从侧翼扑击，落点再震地。冲刺后切勿折返。",hp:105,speed:162,r:22,size:77,cd:1.63},
 {name:"駮",color:"#ded1ff",skill:"破阵",add:"贯角",main:"独角灵光贯穿直线上的敌人",sub:"向命中方向追加穿透剑气",info:"独角聚光，沿直线贯穿战场。预警出现后横移。",hp:123,speed:102,r:23,size:81,cd:1.92},
 {name:"穷奇",color:"#ffb450",info:"展翼扑杀，落地后近身撕咬。半血后折返再扑，留一次闪避。",hp:2600,speed:157,r:43,size:159,boss:true},
 {name:"夫诸",color:"#8ddfff",info:"四角引水，涌泉逐次逼近。半血后双列涌泉夹击，穿行于空隙。",hp:3980,speed:119,r:39,size:165,boss:true}
];
const souls=beasts.flatMap((b,i)=>b.skill?[i]:[]);
const realms=["凡人","炼气","筑基","金丹","元婴","化神","渡劫"];
const stages=[
 {name:"第一章 · 雨竹林",map:"grove",pool:[0,5,7],count:20,pack:5},
 {name:"第一章 · 穷奇",map:"grove",pool:[11],count:1,pack:1},
 {name:"第二章 · 照月水榭",map:"pier",pool:[4,8,3],count:30,pack:5},
 {name:"第二章 · 夫诸",map:"pier",pool:[12],count:1,pack:1},
 {name:"第三章 · 惊雷云巅",map:"peak",pool:[1,9,10],count:42,pack:7},
 {name:"第三章 · 夔",map:"peak",pool:[2],count:1,pack:1},
 {name:"终劫 · 青崖台",map:"ground",pool:[6],count:1,pack:1}
];
const STEP=1/60,PARRY=.22,DASH=.245;
const longShot=s=>s.arrow&&!s.sun&&s.age*s.speed>=235;
const schools=[
 {name:"剑修",style:"近战 · 连斩",color:"#89e7e1",hp:120,speed:262,range:105,tempo:.35,attack:"出剑",normal:"三连斩，末剑放出穿透剑气。",ult:"万剑归宗",short:"万剑",detail:"剑雨追击全场敌人，清除妖弹。",ending:"凡铁引天雷，一剑破龙门。"},
 {name:"符师",style:"中距 · 叠符",color:"#ddacff",hp:106,speed:249,range:355,tempo:.63,attack:"飞符",normal:"连中三符，引爆周围敌群。",ult:"太清雷狱",short:"雷狱",detail:"在目标脚下布阵，连降六道雷霆。",ending:"一符开云海，雷落万山静。"},
 {name:"弓修",style:"远程 · 贯穿",color:"#99edaa",hp:96,speed:274,range:515,tempo:.55,attack:"射箭",normal:"箭矢穿敌，远射增伤 55%。",ult:"落日穿云",short:"落日",detail:"射出一支巨箭，重创直线上的敌人。",ending:"弦鸣惊宿鸟，箭去破重云。"},
 {name:"禅武",style:"近战 · 反震",color:"#ffbd6c",hp:158,speed:255,range:84,tempo:.34,attack:"出拳",normal:"贴身连拳，第三拳震击四周。",ult:"不动明王",short:"明王",detail:"震退群敌，四秒内减伤并反震。",ending:"金身立青崖，一掌定风雷。"}
];
const recovery=stage=>stage===6?30:22;
const perks=[
 ["武","破军","普攻伤害提高 35%","sword",.35],
 ["魂","养魄","主副妖术伤害提高 40%","magic",.40],
 ["迅","疾风","普攻速度提高 22%","haste",.22],
 ["气","归元","妖术施放频率提高 20%","flow",.2],
 ["血","饮露","每次斩妖回复 2 点气血","leech",2],
 ["体","金身","气血上限增加 40，立即补足","body",40],
 ["星","星落","每第三击追加两道穿透星芒","fan",1],
 ["虚","踏虚","闪避冷却缩短 25%，落地震击","rush",1],
 ["怒","凝神","绝技蓄力加快 40%","rage",.4],
 ["斩","断岳","普攻范围扩大 25%，第三击增伤","reach",.25],
 ["锋","会心","暴击率增加 18 个百分点","crit",.18],
 ["御","护道","所受伤害降低 20%","armor",.2],
 ["灵","双生","每次妖术可额外触发一次副魂","echo",1]
];
function makeEdges(poly){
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
// Distance to first contact with a circular hit area along a finite segment.
function contact(p,o,a,len,r){
 const dx=p.x-o.x,dy=p.y-o.y,u=Math.cos(a),v=Math.sin(a);
 const along=dx*u+dy*v,delta=r*r-(dx*v-dy*u)**2;
 if(delta<0)return Infinity;
 const h=Math.sqrt(delta);
 return along+h<0||along-h>len?Infinity:Math.max(0,along-h)
}
function threat(e,p){
 if(e.hostile)return onRay(p,e,e.a,e.speed*Math.min(PARRY,e.life),p.r*.82+e.r);
 if(e.type==="danger")return e.life<=PARRY&&dist(p,e)<=e.r;
 if(e.dash||e.wind&&e.move==="rush"){
  const left=e.dash?e.len*e.dash/DASH:e.len;
  const d=contact(p,e,e.dir,left,e.w);
  // Rush movement starts on the next fixed step after wind-up.
  const wait=Math.ceil(e.wind/STEP)*STEP;
  return !e.hitDash&&wait+(e.len>0?d*DASH/e.len:d)<=PARRY
 }
 if(!e.wind||e.wind>PARRY)return false;
 if(e.move==="slam")return dist(e.origin,p)<=e.len;
 if(e.move==="shots")return e.rays.some(a=>onRay(p,e.origin,a,e.projectileSpeed*(PARRY-e.wind),p.r*.82+e.projectileRadius));
 return e.move==="beam"&&e.rays.some(a=>onRay(p,e.origin,a,e.len,e.w))
}
class Game {
 constructor(arenas,seed,school=0){
  const role=schools[school];
  this.seed=seed;this.state=seed;this.arenas=arenas;
  this.p={player:true,id:0,school,face:1,hp:role.hp,max:role.hp,shield:0,charge:0,inv:0,flash:0,
   swing:0,cool:0,chain:0,cd:0,dash:0,dashCd:0,astra:0,move:0,walk:0,parries:0,guard:0,parryCd:0,main:-1,sub:-1,known:[],build:[],buff:Object.fromEntries(perks.map(k=>[k[3],0]))};
  this.time=0;this.stage=-1;this.mode="play";this.frame=0;this.serial=1;this.kills=0;this.streak=0;this.streakLeft=0;this.best=0;this.secondary=0;this.reflected=0;
  this.foes=[];this.shots=[];this.zones=[];this.fx=[];this.queue=[];this.log=[];this.later=[];this.notes=[];this.sounds=[];this.shake=0;this.stop=0;
  this.next();
 }
 rand(){this.state=(Math.imul(this.state,1664525)+1013904223)>>>0;return this.state/4294967296}
 shuffle(arr){for(let i=arr.length-1;i>0;i--){const j=Math.floor(this.rand()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
 tech(main,sub){return (sub<0?"":beasts[sub].add+"·")+(main<0?schools[this.p.school].name:beasts[main].skill)}
 technique(){return this.tech(this.p.main,this.p.sub)}
 effect(kind,o,life,color,r=0,a=0,extra={}){
  this.fx.push({kind,x:o.x,y:o.y,life,full:life,color,r,a,...extra});
 }
 sound(name){if(!this.sounds.includes(name))this.sounds.push(name)}
 note(msg,life=2){this.notes.push({msg,life});if(this.notes.length>4)this.notes.shift()}
 learn(t){
  const p=this.p;
  if(!souls.includes(t)||p.known.includes(t))return;
  p.known.push(t);
  if(p.main<0){p.main=t;p.cd=p.cdFull=1.5}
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
  const stage=stages[s];
  this.map=stage.map;
  const {collision,spawns}=this.arenas[this.map];
  this.edges=makeEdges(collision.walkRegions[0].polygon);
  this.spawns=spawns;
  Object.assign(p,{x:spawns[0].x,y:spawns[0].y,r:collision.actorRadius,face:1,dash:0,dashCd:0,guard:0,parryCd:0,inv:.5,flash:0,cd:1.55,vow:0,swing:0,cool:0,astra:0,chain:0,move:0});
  p.cdFull=p.cd;
  p.hp=Math.min(p.max,p.hp+recovery(s));
  this.count=stage.count;this.pack=stage.pack;this.queue=[];
  const pool=this.shuffle([...stage.pool]);
  for(let i=0;i<this.count;i++){
   const t=i<pool.length?pool[i]:pool[Math.floor(this.rand()*pool.length)];
   this.queue.push({t,elite:this.count>1&&s>=2&&i%8===5});
  }
  this.spawnCD=0;
  this.effect("ring",p,.7,"#a5ffe7",88);this.sound("start");
 }
 choose(k){
  if(this.mode!=="choose"||!this.options.includes(k))return false;
  const [,,,key,inc]=perks[k],p=this.p;
  p.build.push(k);p.buff[key]+=inc;if(key==="body"){p.max+=40;p.hp=p.max}
  this.next();return true
 }
 enemy(t,x,y,elite=false){
  const b=beasts[t],boss=!!b.boss||t===2&&this.stage===5,m=elite?1.24:1;
  const hp=boss?(t===2?5800:b.hp):Math.ceil(b.hp*(1.62+this.stage*.47)*(elite?2.2:1));
  const e={t,x,y,id:this.serial++,r:boss&&t===2?47:b.r*m,size:boss&&t===2?174:b.size*m,hp,max:hp,boss,elite,face:x>this.p.x?-1:1,
   speed:b.speed*(1+this.stage*.034),cool:.52+this.rand()*.7,wind:0,stun:0,flash:0,dash:0,vx:0,vy:0,phase:this.rand()*TAU,walk:0,
   seals:0,side:this.rand()>.5?1:-1,cycle:0,spawn:0,guard:null,rage:false};
  bound(this.edges,e);return e
 }
 spawn(){
  const {t,elite}=this.queue.shift();
  let spot=this.spawns[5],best=-Infinity;
  const escort=this.map==="pier"&&this.foes.find(f=>t===4?f.t!==4&&!f.guard:f.t===4);
  if(this.count>1){
   for(let i=0;i<35;i++){
    const a=this.rand()*TAU;
    const v=escort&&i<14?{...shift(escort,a,105),r:34}:{x:640+545*Math.cos(a),y:372+227*Math.sin(a),r:34};
    bound(this.edges,v);
    const gap=Math.min(400,...this.foes.map(f=>dist(f,v)));
    const paired=escort&&dist(escort,v)<155&&gap>65&&dist(v,this.p)>235;
    const score=Math.min(dist(v,this.p),350)+gap*.8+this.rand()*90+(paired?340:0);
    if(score>best){best=score;spot=v}
   }
  }
  const e=this.enemy(t,spot.x,spot.y,elite);
  e.spawn=e.boss?.98:.48;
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
 addCharge(n){
  const p=this.p;
  if(!p.astra)p.charge=Math.min(100,p.charge+n*(1+p.buff.rage))
 }
 hit(e,base,color,source="sword",push=0){
  if(e.hp<=0||e.spawn||e.transform>0)return;
  const p=this.p,b=p.buff,crit=this.rand()<.09+b.crit;
  const guard=e.guard&&e.guard.hp>0;
  const amount=Math.round(base*(crit?1.85:1)*(source==='sword'?1+b.sword:1+b.magic)*(1+.068*this.stage)*(guard?.78:1));
  e.hp-=amount;e.flash=.085;
  if(e.boss&&!e.rage&&e.hp<=e.max/2){
   e.hp=e.max/2;e.rage=true;e.wind=e.dash=e.cool=e.cycle=0;
   e.transform=e.stun=.72;e.pose=0;e.orbs=0;
   // A projectile or zone can trigger the phase change mid-iteration.
   for(const s of this.shots)if(s.hostile)s.life=0;
   for(const z of this.zones)if(z.type==="danger")z.life=0;
   if(e.t===6)e.size=248;
   this.effect("ring",e,.72,beasts[e.t].color,195);
   this.sound("thunder");this.shake=6;
   this.note(beasts[e.t].name+" · "+({11:"折翼回扑",12:"双潮并起",2:"雷震八方",6:"金翼真身"})[e.t],1.6)
  }
  if(push&&!e.boss){const a=angle(p,e);e.vx+=Math.cos(a)*push;e.vy+=Math.sin(a)*push}
  this.effect("spark",e,.19,color,crit?10:6,angle(p,e));
  this.effect("num",e,.48,crit?"#ffdc65":color,crit?26:19,0,{text:(crit?"暴 ":"")+amount,dx:(Math.random()-.5)*34,h:e.size*.61});
  if(source!=='ult')this.addCharge(source==='sword'?1.45:.36);
  this.streakLeft=1.5;this.streak++;this.best=Math.max(this.best,this.streak);
  if(crit)this.sound('crit');else this.sound('hit');
  if(e.hp<=0){
   this.kills++;this.stageKills++;
   this.effect("death",e,.31,beasts[e.t].color,e.size,0,{t:e.t,face:e.face,rage:e.rage,boss:e.boss});
   this.effect('shards',e,.38,beasts[e.t].color,15,angle(p,e));
   this.addCharge(1.7);p.hp=Math.min(p.max,p.hp+b.leech);
   this.learn(e.t);this.sound('kill');
   this.shake=Math.max(this.shake,e.boss?9:3);
   this.stop=Math.max(this.stop,e.boss?.09:.032);
  }
 }
 parry(o){
  const p=this.p;
  p.guard=0;p.inv=.59;p.parryCd=.36;p.parries++;p.swing=0;p.cool=.04;
  this.addCharge(18);this.stop=.092;this.shake=7;this.sound('parry');

  if(o.hostile){
   o.reflected=true;this.reflected++;
   const target=o.owner&&o.owner.hp>0?o.owner:this.near(p);
   const a=target?angle(p,target):o.a+Math.PI;
   this.shot(p,a,690,123,"#ffe47e",{sword:true,blade:true,r:20,pierce:true,life:1.38});
  }
  const focus=o.id?o:o.owner||this.near(p);
  const a=o.hostile?o.a+Math.PI:focus?angle(p,focus):angle(p,o);
  this.effect("counter",shift(p,a,29),.33,"#ffdc79",112,a);
  p.face=Math.cos(a)>0?1:-1;
  this.effect(p.school===3?"palm":"sweep",p,.24,"#ffdf83",166,a,{wide:1.75,reverse:false});
  for(const e of this.foes)if(!e.spawn&&e.hp>0&&(dist(e,p)<178+e.r||e===o)){
   e.stun=Math.max(e.stun,e.boss?.34:.95);e.wind=0;e.dash=0;
   this.hit(e,99,"#ffe69c","sword",492)
  }
  if(!o.hostile&&focus&&dist(p,focus)>=178+focus.r){
   this.shot(p,a,720,99,"#fff39c",{sword:true,blade:true,r:22,pierce:true,life:1.5})
  }
 }
 hurt(n,o){
  const p=this.p;
  if(p.hp<=0||p.dash>0)return;
  if(p.guard>.46-PARRY+1e-9){this.parry(o);return}
  if(p.inv>0)return;
  if(p.guard>0){n*=.35;this.sound('block');this.effect('ring',p,.32,'#c6e5ee',57)}
  if(p.vow>0){
   n*=.3;
   const v=o.id?o:o.owner||this.near(p);
   if(v&&v.hp>0){this.effect("palm",v,.22,"#ffcc68",72,angle(p,v));this.hit(v,150,"#ffcc68","ult",210)}
  }
  const value=Math.max(1,Math.round(n*(1-p.buff.armor)));
  const def=Math.min(p.shield,value);p.shield-=def;p.hp=Math.max(0,p.hp-value+def);
  p.inv=.64;p.flash=.22;this.shake=6;this.addCharge(2.5);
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
  if(!e||e.hp<=0||e.spawn||e.transform>0)return;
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
  }else if(s===7)p.hp=Math.min(p.max,p.hp+2);
  else if(s===8){
   this.effect("ring",e,.31,c,92);
   for(const v of this.foes)if(dist(v,e)<92+v.r)this.hit(v,29,c,"magic")
  }else if(s===9){
   const v=this.foes.filter(q=>q.hp>0&&!q.spawn).sort((a,b)=>a.hp-b.hp)[0];
   if(v){this.effect("cut",v,.22,c,63,-.7);this.hit(v,46,c,"magic")}
  }else if(s===10)this.shot(p,angle(p,e),685,38,c,{pierce:true,blade:true,r:23});
  else for(let i=1;i<=3;i++)this.after(.17*i,()=>{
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
  if(s<0||!target||target.transform>0)return;
  const c=beasts[s].color,cast={sub:p.sub,color:c,left:1+p.buff.echo};
  const a=angle(p,target);
  if(s===4&&dist(target,p)>185+target.r)return;
  p.cd=p.cdFull=beasts[s].cd*2.25/(1+p.buff.flow);this.sound("soul");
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
  }else if(s===7){
   this.effect("ring",target,.4,c,162);
   for(const e of this.foes)if(dist(target,e)<162+e.r)this.strike(e,68,cast,75)
  }else if(s===8){
   for(const delay of [0,.19])this.after(delay,()=>{
    const v=this.near(p);if(v)this.shot(p,angle(p,v),564,52,c,{cast,pierce:true,blade:true,r:21})
   })
  }else if(s===9){
   this.effect("cut",target,.25,c,111,a);
   this.strike(target,target.hp<=target.max/2?154:77,cast)
  }else if(s===10){
   this.effect("beam",p,.24,c,820,a,{w:27});
   for(const e of this.foes)if(onRay(e,p,a,820,27+e.r))this.strike(e,101,cast)
  }else{
   for(let i=0;i<5;i++)this.after(.104*i,()=>{
    const v=this.near(p);if(v){this.effect("cut",v,.19,c,69,i*1.9);this.strike(v,19,cast)}
   })
  }
 }
 attack(a,target){
  const p=this.p,b=p.buff,role=schools[p.school];
  p.chain=(p.chain%3)+1;p.cool=role.tempo/(1+b.haste);
  const last=p.chain===3,bonus=last?1+b.reach:1;
  const r=role.range*(1+b.reach);
  p.swing=.245/(1+b.haste*.6);p.swingFull=p.swing;p.slashAngle=a;
  p.face=Math.cos(a)>0?1:-1;
  const c=last?"#ffe398":role.color;
  if(last&&b.fan)for(const dir of [-1,1]){
   this.shot(p,a+dir*.26,690,26,c,{blade:true,pierce:true,sword:true,r:19,life:.8})
  }
  if(p.school===1){
   this.sound("paper");
   this.shot(p,a,569,44*bonus,c,{charm:true,home:!!target,target,sword:true,r:13,life:(r+72)/569})
  }else if(p.school===2){
   this.sound("bow");
   this.shot(p,a,885,61*bonus,c,{arrow:true,pierce:true,sword:true,r:14,life:(r+116)/885})
  }else{
   const fist=p.school===3,wide=last&&(fist||b.reach)?Math.PI:last?1.96:fist?1.33:1.54;
   const reach=last?r*(fist?1.6:1.22):r;
   this.sound(fist?"punch":last?"heavy":"slash");
   if(fist)this.effect(last?"impact":"palm",p,.18,c,reach,a);
   else this.effect("sweep",p,.19,c,reach,a,{wide,reverse:p.chain===2});
   let connected=false;
   for(const e of this.foes)if(!e.spawn&&e.hp>0&&dist(e,p)<=reach+e.r&&
    (dist(p,e)<38||Math.cos(angle(p,e)-a)>=Math.cos(wide))){
     const power=fist?(last?78:41):(last?52:35);
     this.hit(e,power*bonus,c,"sword",last?182:46);connected=true
   }
   if(last&&!fist)this.shot(p,a,690,35*bonus,c,{blade:true,pierce:true,sword:true,r:19,life:.8});
   if(connected){
    this.stop=Math.max(this.stop,last?.045:.014);
    if(last)this.shake=4
   }
  }
 }
 ultimate(aim){
  const p=this.p,role=schools[p.school],target=this.near(p);
  const a=aim==null?angle(p,target):aim,c=role.color;
  p.charge=0;p.inv=Math.max(p.inv,.48);p.astra=1.1;this.shake=6;
  this.sound("ult");this.note("绝式  ·  "+role.ult,1.4);
  if(p.school===0){
   this.effect("nova",p,.7,"#ffe194",480);
   this.shots=this.shots.filter(b=>!b.hostile);
   for(let i=0;i<9;i++)this.after(i*.112,()=>{
    for(const e of this.foes)if(!e.spawn&&e.hp>0){
     this.effect("rain",e,.22,i%2?"#fff1af":"#b6fff1",90,i);
     this.hit(e,48,"#fff0ab","ult",24)
    }
    if(i%2===0)this.sound("heavy")
   })
  }else if(p.school===1){
   this.zone(target,226,2.76,"thunder",109,c,{tick:0,pulses:6})
  }else if(p.school===2){
   p.face=Math.cos(a)>0?1:-1;
   p.swing=p.swingFull=.33;this.sound("bow");
   this.shot(p,a,1460,810,"#ffdf82",{sun:true,arrow:true,r:83,pierce:true,life:1.06});
   this.effect("sun",p,.47,"#ffe27b",1420,a)
  }else{
   p.vow=4;
   this.effect("impact",p,.39,c,263);this.sound("thunder");
   for(const e of this.foes)if(dist(p,e)<=263+e.r)this.hit(e,374,c,"ult",420)
  }
 }
 player(dt,k){
  const p=this.p;
  for(const key of ['cool','cd','flash','swing','inv','dashCd','astra','vow','guard','parryCd'])p[key]=Math.max(0,p[key]-dt);
  const d=Math.hypot(k.x||0,k.y||0),a=d?Math.atan2(k.y,k.x):0;
  if(k.parry&&p.dash<=0&&p.parryCd<=0){
   p.guard=.46;p.parryCd=1.12;p.swing=0;this.sound("guard");this.effect("ring",p,.22,"#fff6b7",45);
  }
  if(k.ult&&p.charge>=100&&this.near(p)&&!this.foes.some(e=>e.transform>0))this.ultimate(k.aim);
  if(k.dash&&p.dashCd<=0){
   p.guard=0;p.dir=d?a:k.aim==null?(p.face>0?0:Math.PI):k.aim;
   p.face=Math.cos(p.dir)>0?1:-1;
   p.dash=.154;p.dashCd=1.42*Math.pow(.75,p.buff.rush);p.inv=Math.max(p.inv,.32);
   p.swing=0;p.through=new Set();this.sound("dash")
  }
  if(p.dash>0){
   this.effect("ghost",p,.175,"#65edd8",0,0,{face:p.face,school:p.school});
   p.move=0;p.dash=Math.max(0,p.dash-dt);Object.assign(p,shift(p,p.dir,dt*1030));bound(this.edges,p);
   for(const e of this.foes)if(!p.through.has(e)&&!e.spawn&&dist(e,p)<e.r+31){
    this.hit(e,34,"#d2fff3","sword",95);p.through.add(e)
   }
   if(p.dash<=0&&p.buff.rush){
    for(const e of this.foes)if(dist(e,p)<118+e.r)this.hit(e,45,"#c0fff1","sword",176);
    this.effect("nova",p,.28,"#95fce8",118)
   }
  }else{
   p.move=d;p.moveAngle=a;
   if(d){
    p.walk+=dt*11;Object.assign(p,shift(p,a,dt*schools[p.school].speed*Math.min(1,d)));
    if(!p.swing&&Math.abs(k.x)>.05)p.face=k.x>0?1:-1;bound(this.edges,p);
   }
   const v=this.near(p);
   if(!this.practice&&!p.guard&&p.cool<=0&&(k.swing||v&&dist(p,v)<=v.r+schools[p.school].range*(1+p.buff.reach))){
    this.attack(k.aim!=null?k.aim:v?angle(p,v):p.face>0?0:Math.PI,k.aim==null?v:null)
   }
   if(p.cd<=0&&p.main>=0)this.cast()
  }
 }
 wind(e,move,delay,a,len,w){
  e.move=move;e.wind=delay;e.windFull=delay;e.dir=a;e.len=len;e.w=w;
  e.origin={x:e.x,y:e.y};e.face=Math.cos(a)>0?1:-1;
  e.vx=e.vy=0;e.hitDash=false;
  e.rays=[a];e.orbs=0;
  if(move==="shots"){
   e.projectileSpeed=e.t===8?343:236+this.stage*9;
   e.projectileRadius=e.t===8?11:9;
   if(e.t!==8)e.rays=[a-.24,a,a+.24]
  }
  if(e.t===6&&move==="beam"&&e.rage)e.rays=[a-.57,a,a+.57];
  if(move==="rush"){
   for(const edge of this.edges){
    const speed=-(Math.cos(a)*edge.nx+Math.sin(a)*edge.ny);
    if(speed>0)e.len=Math.min(e.len,Math.max(0,margin(edge,e))/speed)
   }
  }
 }
 launch(e){
  const o=e.origin,p=this.p,a=e.dir;
  const damage=Math.round((e.elite?1.36:1)*(1+this.stage*.11)*10);
  e.pose=.24;
  if(e.move==="shots"){
   const fire=dir=>this.shot(o,dir,e.projectileSpeed,damage,"#ff7162",{hostile:true,owner:e,r:e.projectileRadius,life:3.25});
   e.rays.forEach(fire);
   if(e.t===8)this.after(.31,()=>{if(e.hp>0&&!e.stun)fire(a)})
  }else if(e.move==="slam"){
   this.effect("impact",o,.32,"#ff8565",e.len);
   if(dist(o,p)<=e.len)this.hurt(e.boss?20:damage+4,e);
   if(e.orbs&&!e.stun){
    for(let j=0;j<e.orbs;j++)this.shot(o,TAU*j/e.orbs+.26,e.rage?238:202,18,"#ff894e",{hostile:true,owner:e,life:4.8,r:10})
   }
   if(e.boss&&e.t===2&&!e.stun){
    const n=e.rage?12:8;
    for(let j=0;j<n;j++)this.zone(shift(o,j*TAU/n,218),54,.62,"danger",18,"#ff6957");
    if(e.rage)for(let j=0;j<16;j++)this.zone(shift(o,(j+.5)*TAU/16,348),58,.99,"danger",18,"#ff6957")
   }
   this.sound("thunder");this.shake=3
  }else if(e.move==="beam"){
   const before=p.parries;
   if(e.rays.some(dir=>onRay(p,o,dir,e.len,e.w)))this.hurt(e.boss?24:damage,e);
   for(const dir of e.rays){
    const blocked=before!==p.parries&&onRay(p,o,dir,e.len,e.w);
    const length=blocked?Math.max(0,dist(o,p)-24):e.len;
    this.effect("beam",o,.29,"#ff9055",length,dir,{w:e.w})
   }
   this.shake=6;this.sound('thunder');
  }else if(e.move==="rush"){
   e.dash=DASH;e.hitDash=false;
  }
  e.cool=(e.boss?(e.rage?.57:.85):e.t===0?2.28:e.t===4?1.92:e.t===2?1.85:1.58)*(.9+this.rand()*.21);
 }
 bossAI(e,dt,d,a){
  const p=this.p,r=e.rage;
  if(e.cool>0){
   const dir=e.t===12&&d<260?a+e.side*1.7:a;
   if(d>106||e.t===12){
    e.walk+=dt*6;Object.assign(e,shift(e,dir,e.speed*dt*(r?1.23:1)))
   }
   return
  }
  const i=e.cycle++;
  if(e.t===11){
   if(i%(r?3:2)===(r?2:1))this.wind(e,"slam",.63,a,163,0);
   else this.wind(e,"rush",r?.51:.7,a,Math.min(d+112,510),48)
  }else if(e.t===12){
   if(i%2){
    this.wind(e,"shots",.54,a,0,0)
   }else{
    e.pose=.34;
    for(let j=-2;j<=2;j++)for(const row of r?[-1,1]:[0]){
     const v=shift(shift(p,a+Math.PI/2,j*112),a,row*63);
     this.zone(v,72,.89+Math.abs(j)*.17,"danger",17,"#ff7054",{water:true})
    }
    e.cool=1.62
   }
  }else if(e.t===2){
   if(i%2===0)this.wind(e,"slam",r?.72:.94,a,156,0);
   else{
    for(let j=0;j<(r?5:3);j++)this.after(j*.32,()=>{
     if(e.hp>0&&e.rage===r)this.zone(p,78,.8,"danger",19,"#ff7255",{bolt:true})
    });
    e.cool=r?1.76:1.4
   }
  }else{
   const move=i%(r?5:4);
   if(move===0||move===4)this.wind(e,"beam",r?.71:.94,a,1320,r?35:42);
   else if(move===1){
    for(let j=0;j<(r?7:5);j++)this.after(j*.29,()=>{
     if(e.hp>0&&e.rage===r){
      const point=r&&p.move&&j%2===1?shift(p,p.moveAngle,63):p;
      this.zone(point,r?79:68,r?.65:.86,"danger",r?21:18,"#ff7054",{bolt:true})
     }
    });
    e.cool=1.8
   }else if(move===2)this.wind(e,"rush",r?.61:.85,a,Math.min(d+135,510),47);
   else{
    this.wind(e,"slam",r?.76:1,a,195,0);
    e.orbs=r?18:12;
   }
  }
 }
 ai(e,dt){
  const p=this.p;
  e.flash=Math.max(0,e.flash-dt);
  if(e.pose>0)e.pose-=dt;
  if(e.transform>0)e.transform=Math.max(0,e.transform-dt);
  if(e.spawn>0){e.spawn=Math.max(0,e.spawn-dt);return}
  e.cool-=dt;
  if(e.dash>0){
   const prev={x:e.x,y:e.y};
   e.dash=Math.max(0,e.dash-dt);Object.assign(e,shift(e.origin,e.dir,e.len*(1-e.dash/DASH)));
   bound(this.edges,e);
   this.effect("trail",prev,.19,beasts[e.t].color,e.r);
   if(!e.dash&&e.t===9)this.zone(e,86,.52,"danger",15,"#ff6651");
   if(!e.hitDash&&onRay(p,prev,e.dir,dist(prev,e),e.w)){e.hitDash=true;this.hurt(e.boss?22:(e.elite?18:10)+this.stage,e)}
   return
  }
  if(e.stun>0){e.stun=Math.max(0,e.stun-dt);return}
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
  if(t===0||t===1||t===8||t===10){
   dir=d<211?a+Math.PI:d<315?a+e.side*1.57:a+.25*e.side;
   if(d>=211&&d<315)speed*=.62;
   if(e.cool<=0&&d<525){
    if(t===10)this.wind(e,"beam",.86,a,565,26);
    else if(t!==1)this.wind(e,'shots',.6,a,106,0);
    else{
     e.pose=.42;this.zone(p,69,1,"danger",12+this.stage,"#ff715d");e.cool=2.65;
     if(e.elite)this.zone(shift(p,a+1.57,94),69,1.15,"danger",14,"#ff715d")
    }
   }
  }else if(t===3||t===5||t===9){
   const side=this.foes.filter(q=>q.id<e.id&&[3,5,9].includes(q.t)).length%2?1:-1;
   dir=a+side*(d>172?.49:.84);
   if(e.cool<=0&&d<(t===3?380:234))this.wind(e,'rush',t===3?.66:.54,a,Math.min(t===3?420:294,d+74),e.r+6)
  }else{
   if(t===4){
    const ally=this.foes.filter(q=>q.t!==4&&q.hp>0&&!q.spawn).sort((u,v)=>dist(e,u)-dist(e,v))[0];
    if(ally){
     const target=shift(ally,angle(ally,p),77);
     dir=angle(e,target);
     if(dist(e,target)<14)speed=0
    }else if(d<67)speed=0
   }else{
    dir=a+.28*e.side;
    if(d<67)speed=0
   }
   if(e.cool<=0&&d<(t===4?98:124))this.wind(e,'slam',t===4?.84:.75,a,t===4?109:142,0)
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
   if(this.mode==='lost')return;
   if(shot.life<=0)continue;
   shot.life-=dt;shot.age+=dt;
   if(shot.home){
    if(shot.target.hp<=0)shot.target=this.near(shot)||shot.target;
    const dir=angle(shot,shot.target)-shot.a;
    shot.a+=clamp(Math.atan2(Math.sin(dir),Math.cos(dir)),-dt*10,dt*10);
   }
   Object.assign(shot,shift(shot,shot.a,shot.speed*dt));
   if(shot.hostile){
    if(dist(shot,p)<=p.r*.82+shot.r){this.hurt(shot.amount,shot);shot.life=0}
   }else for(const e of this.foes)if(!e.spawn&&e.hp>0&&!shot.seen.includes(e.id)&&dist(e,shot)<e.r+shot.r){
    shot.seen.push(e.id);
    if(shot.cast)this.strike(e,shot.amount,shot.cast);
    else if(shot.sun)this.hit(e,shot.amount,shot.color,"ult",280);
    else{
     const bonus=longShot(shot)?1.55:1;
     if(shot.charm&&!e.transform&&++e.seals===3){
      e.seals=0;
      this.effect("impact",e,.28,"#dfa8ff",132);this.sound('thunder');
      for(const v of this.foes)if(dist(v,e)<132+v.r)this.hit(v,111,shot.color,"sword",71)
     }
     this.hit(e,shot.amount*bonus,shot.color,shot.sword?"sword":"magic")
    }
    if(!shot.pierce){shot.life=0;break}
   }
  }
  for(const z of this.zones){
   if(this.mode==='lost')return;
   if(z.life<=0)continue;
   z.life-=dt;
   if(z.type==="thunder"){
    z.tick-=dt;
    if(z.pulses>0&&z.tick<=0){
     z.tick+=.46;z.pulses--;this.sound("thunder");
     this.effect("impact",z,.3,z.color,z.r);
     for(const e of this.foes)if(!e.spawn&&e.hp>0&&dist(z,e)<z.r+e.r){
      if(!e.wind&&!e.dash&&!e.boss)e.stun=.35;
      this.bolt(e,e,z.color);this.hit(e,z.amount,z.color,"ult")
     }
    }
   }else if(z.type==="burn"||z.type==="pull"){
    z.tick-=dt;
    for(const e of this.foes)if(!e.spawn&&e.hp>0&&dist(z,e)<z.r+e.r){
     if(z.type==="pull"&&!e.boss&&!e.wind&&!e.dash){
      Object.assign(e,shift(e,angle(e,z),Math.min(dist(e,z),dt*235)));bound(this.edges,e)
     }
     if(z.tick<=0)this.hit(e,z.amount,z.color,"magic")
    }
    if(z.tick<=0)z.tick=.34;
   }else if(z.life<=0){
    this.effect(z.type==="danger"?"impact":"nova",z,.35,z.water?"#a3e8ff":z.color,z.r);this.sound("thunder");
    if(z.type==="danger"){
     if(z.bolt)this.bolt(z,z,"#90dfff");
     if(z.water)this.effect("ring",z,.43,"#93eaff",z.r);
     if(dist(z,p)<=z.r)this.hurt(z.amount,z)
    }else for(const e of this.foes)if(dist(e,z)<z.r+e.r)this.strike(e,z.amount,z.cast,120)
   }
  }
  this.shots=this.shots.filter(x=>x.life>0&&x.x>-50&&x.x<1330&&x.y>-45&&x.y<775);
  this.zones=this.zones.filter(z=>z.life>0);
 }
 step(dt,k){
  if(this.mode!=="play")return;
  if(this.stop>0){
   this.stop-=dt;
   if(k.parry||k.dash||k.ult){
    const pending=this.pending||(this.pending={});
    if(k.parry)pending.parry=true;
    if(k.dash)pending.dash=true;
    if(k.ult){pending.ult=true;pending.aim=k.aim}
   }
   return
  }
  if(this.pending){k={...k,...this.pending};this.pending=null}
  this.time+=dt;this.elapsed+=dt;this.frame++;
  this.shake=Math.max(0,this.shake-dt*30);
  this.streakLeft-=dt;if(this.streakLeft<0)this.streak=0;
  for(const lst of [this.fx,this.notes])for(const x of lst)x.life-=dt;
  this.fx=this.fx.filter(x=>x.life>0);this.notes=this.notes.filter(x=>x.life>0);
  this.spawnCD-=dt;
  if(this.queue.length&&this.spawnCD<=0&&this.foes.length<this.pack){
   this.spawn();this.spawnCD=this.elapsed<1?.16:.72-this.stage*.077;
  }
  for(const e of this.foes)e.guard=(e.t===4||e.boss)?null:this.foes.find(t=>t.t===4&&!t.spawn&&t.stun<=0&&t.hp>0&&dist(t,e)<165);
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
    this.mode=this.stage===stages.length-1?"win":"choose";this.sound("victory");
    this.options=this.shuffle(perks.map((_,i)=>i).filter(i=>!this.p.build.includes(i))).slice(0,3);
   }
  }
 }
}
if(typeof module!=="undefined")module.exports={Game,beasts,perks,inside,depth,stages,souls,threat,schools};


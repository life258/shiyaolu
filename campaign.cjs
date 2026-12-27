const assert=require('node:assert/strict');
const {Game,beasts,stages,inside,threat}=require('./battle.js');
const map=require('./arenas.cjs');
assert.equal(stages.length,7);
const g=new Game(map,42),p=g.p;
const rosters=[[0,5,7],[11],[4,8,3],[12],[1,9,10],[2],[6]];
for(const [i,types] of rosters.entries()){
 if(i)g.next();
 assert.deepEqual(new Set(g.queue.map(e=>e.t)),new Set(types));
 assert(inside(g.edges,p));
 while(g.queue.length)g.spawn();
 for(const e of g.foes){
  assert(inside(g.edges,e,.01));
  assert.equal(e.boss,types.length===1);
  if(!e.boss)continue;
  e.spawn=0;
  g.hit(e,e.max*3,'#fff');
  assert.equal(e.hp,e.max/2);
  assert(e.rage);
  assert(e.stun>0);
  assert.equal(g.kills,i>>1);
  g.hit(e,e.max,'#fff');assert.equal(e.hp,e.max/2);
  for(let j=0;j<100;j++)g.step(1/60,{});
  assert(e.wind||e.cycle);
  g.hit(e,e.max,'#fff');assert(e.hp<=0);
 }
 g.foes=[];
}
assert.equal(p.known.length,1);
assert.equal(beasts[p.main].name,'夔');
const t=new Game(map,178);
t.queue=[];t.p.inv=0;
const e=t.enemy(5,460,379);
t.foes=[e];
t.wind(e,'rush',.15,0,250,20);
assert.equal(threat(e,t.p),false);
e.wind=.04;
assert.equal(threat(e,t.p),true);
t.p.y+=21;assert.equal(threat(e,t.p),false);
for(let i=0;i<25;i++)t.step(1/60,{});
assert.equal(t.p.hp,120);
t.wind(e,'rush',.25,0,1300,20);
assert(e.len<1300);
const turtle=t.enemy(4,450,379),fish=t.enemy(8,550,379);
t.foes=[turtle,fish];
t.step(1/60,{});
assert.equal(fish.guard,turtle);
assert(turtle.x>450);
assert(fish.x<550);
console.log("三章阵容、边界、首领转阶段、突进预警和护卫通过");
const dragon=new Game(map,16);
while(dragon.stage!==6)dragon.next();
dragon.spawn();
const boss=dragon.foes[0];
boss.rage=true;boss.spawn=0;boss.cool=0;
dragon.step(1/60,{});
assert.equal(boss.move,"beam");
assert.equal(boss.rays.length,3);
const point=(angle,d)=>({x:boss.x+Math.cos(angle)*d,y:boss.y+Math.sin(angle)*d});
boss.wind=.1;
assert(threat(boss,point(boss.rays[0],350)));
assert(!threat(boss,point((boss.rays[0]+boss.rays[1])/2,350)));
dragon.launch(boss);
assert.equal(dragon.fx.filter(f=>f.kind==="beam").length,3);
console.log("应龙金翼吐息三条预警和安全间隙通过");
// Finishing the first phase must also cancel hazards later in the same tick.
for(const kind of ["shot","zone"]){
 const run=new Game(map,303);
 run.queue=[];run.p.inv=0;
 const boss=run.enemy(6,866,379);boss.hp=boss.max/2+1;
 run.foes=[boss];
 if(kind==="shot"){
  run.shot(boss,0,200,100,"green",{arrow:true});
  run.shot(run.p,0,200,20,"red",{hostile:true,owner:boss});
 }else{
  run.zone(boss,75,1,"thunder",100,"green",{tick:0,pulses:1});
  run.zone(run.p,64,.01,"danger",20,"red")
 }
 run.step(1/60,{});
 assert(boss.rage);
 assert.equal(run.p.hp,run.p.max,kind);
 assert(!run.shots.some(s=>s.hostile));assert(!run.zones.some(z=>z.type==="danger"))
}

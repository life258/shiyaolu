const assert=require('node:assert/strict');
const MAP=require('./arenas.cjs');
const {Game,souls,inside,depth,schools,threat}=require('./battle.js');
const g=new Game(MAP,76);
assert.equal(g.p.main,-1);
assert.equal(g.p.sub,-1);
assert.equal(g.p.known.length,0);
assert.equal(g.equip(0,'main'),false);
assert.equal(g.equip(9,'sub'),false);
assert.equal(g.equip(2,'x'),false);
assert.deepEqual([{y:235},{y:167},{y:250}].sort(depth).map(a=>a.y),[167,235,250]);
const pairs=new Set();
for(const main of souls)for(const sub of souls)if(main!==sub){
 const sim=new Game(MAP,211);
 sim.learn(main);sim.learn(sub);
 assert.equal(sim.p.main,main);assert.equal(sim.p.sub,sub);
 sim.swap();assert.equal(sim.p.main,sub);assert.equal(sim.p.sub,main);
 sim.equip(main,'main');assert.equal(sim.p.sub,sub);
 sim.foes=[sim.enemy(4,725,379,true),sim.enemy(5,778,376,true)];
 sim.foes.forEach(e=>e.hp=e.max=4000);
 sim.queue=[];sim.cast();
 for(let i=0;i<100;i++)sim.step(1/60,{});
 assert(sim.secondary>0,main+'+'+sub+' did not proc');
 pairs.add(sim.technique());
}
assert.equal(pairs.size,90);
function play(seed,active,school=0,parry=false){
 const sim=new Game(MAP,seed,school);
 let min=1e5,coverage=0,beats=0,casts=0,ults=0;
 for(let i=0;i<60*480 && sim.mode==='play';i++){
  const p=sim.p,e=sim.near(p);
  const a=e?Math.atan2(e.y-p.y,e.x-p.x):0;
  const d=e?Math.hypot(e.x-p.x,e.y-p.y):0;
  const angle=a+(d>[101,235,330,82][school]?0.35:1.62);
  if(parry)beats=[...sim.foes,...sim.shots,...sim.zones].some(o=>threat(o,p))?beats+1:0;
  const keys=active?{x:Math.cos(angle),y:Math.sin(angle),swing:true,dash:i%105===0,ult:true,parry:beats===7}:{};
  sim.step(1/60,keys);
  if(sim.sounds.includes("soul"))casts++;
  if(sim.sounds.includes("ult"))ults++;
  sim.sounds.length=0;
  if(i%12===0){
   for(const t of [p,...sim.foes]){
     assert(Number.isFinite(t.x+t.y+t.hp));assert(inside(sim.edges,t,0.2),'out of bounds '+JSON.stringify(t));
   }
   for(const u of sim.foes)for(const v of sim.foes)if(u!==v && !u.dash && !v.dash){
    min=Math.min(min,Math.hypot(u.x-v.x,u.y-v.y)/(u.r+v.r));
    coverage++;
   }
  }
  if(sim.mode==='choose'){assert.equal(new Set(sim.options).size,3);sim.choose(sim.options[0]);}
 }
 assert(sim.mode==='win'||sim.mode==='lost','simulation never ended');
 return {seed,school:schools[school].name,result:sim.mode,stage:sim.stage+1,seconds:sim.time,kills:sim.kills,
  hp:sim.p.hp,known:sim.p.known.join(","),min:min.toFixed(2),coverage,casts,ults,parries:sim.p.parries};
}
console.log('90 soul pairs verified');
const data=Array.from({length:24},(_,i)=>play(i+50,true));
const rate=k=>(60*data.reduce((n,r)=>n+r[k],0)/data.reduce((n,r)=>n+r.seconds,0)).toFixed(2);
const wins=data.filter(a=>a.result==='win').length;
console.log({runs:data.length,wins,soulsPerMinute:rate('casts'),ultsPerMinute:rate('ults')});
assert(wins>=6&&wins<20);
assert(rate("casts")<20&&rate("ults")<6);
assert(new Set(data.map(a=>a.known)).size>=12);
for(const seed of [75,122])assert.equal(play(seed,false).result,'lost');
const cleared=schools.map((_,id)=>play(50,true,id,true));
for(const r of cleared){
 assert.equal(r.result,"win",r.school);
 assert.equal(r.kills,96);assert.equal(r.known.split(",").length,10);
 assert(r.ults>0&&r.casts>0&&r.parries>0)
}
console.table(cleared.map(r=>({...r,seconds:Math.round(r.seconds)})));


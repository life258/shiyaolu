const assert=require('node:assert/strict');
const fs=require('node:fs');
const MAP=JSON.parse(fs.readFileSync(__dirname+'/ground/arena.json','utf8').replace(/^\uFEFF/,''));
const {Game,beasts,perks,inside,depth}=require('./battle.js');
const g=new Game(MAP,76);
assert.equal(g.p.main,-1);
assert.equal(g.p.sub,-1);
assert.equal(g.p.known.length,0);
assert.equal(g.equip(0,'main'),false);
assert.equal(g.equip(9,'sub'),false);
assert.equal(g.equip(2,'x'),false);
assert.deepEqual([{y:235},{y:167},{y:250}].sort(depth).map(a=>a.y),[167,235,250]);
const pairs=new Set();
for(let main=0;main<6;main++)for(let sub=0;sub<6;sub++)if(main!==sub){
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
assert.equal(pairs.size,30);
function play(seed,active){
 const sim=new Game(MAP,seed);let min=1e5,coverage=0;
 for(let i=0;i<60*480 && sim.mode==='play';i++){
  const p=sim.p,e=sim.near(p);
  const a=e?Math.atan2(e.y-p.y,e.x-p.x):0;
  const d=e?Math.hypot(e.x-p.x,e.y-p.y):0;
  const angle=a+(d>101?0.35:1.62);
  const keys=active?{x:Math.cos(angle),y:Math.sin(angle),swing:true,dash:i%105===0,ult:true}:{};
  sim.step(1/60,keys);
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
 return [seed,sim.mode,sim.stage+1,Math.round(sim.time),sim.kills,sim.p.hp.toFixed(),sim.p.known.join(''),sim.technique(),min.toFixed(2),coverage];
}
console.log('30 soul pairs verified');
const data=Array.from({length:24},(_,i)=>play(i+50,true));
console.table(data);console.table([play(75,false),play(122,false)]);
assert(data.filter(a=>a[1]==='win').length>=6);
assert(new Set(data.map(a=>a[6])).size>=12);


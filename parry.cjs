const assert=require("node:assert/strict");
const map=require('./arenas.cjs');
const {Game,threat}=require('./battle.js');
function fight(type,delay){
 const g=new Game(map,42);g.queue=[];const e=g.enemy(type,722,379);e.cool=4;e.hp=e.max=500;g.foes.push(e);
 const p=g.p;p.inv=0;p.cool=4;
 if(type===0)g.shot({x:p.x+54,y:p.y},Math.PI,300,20,"red",{hostile:true,r:8});
 else g.wind(e,type===6?"beam":type===5?"rush":"slam",delay,Math.PI,150,type===5?22:42);
 g.step(.01,{parry:true});
 for(let i=0;i<72;i++)g.step(.01,{});
 return {hp:p.hp,enemy:e.hp,parries:p.parries,energy:p.charge,canGuard:p.parryCd<=0,reflected:g.reflected}
}
for(const type of [0,2,5,6]){
 const r=fight(type,.08);console.log(type,r);
 assert.equal(r.hp,120);assert.equal(r.parries,1);assert(r.enemy<500);assert(r.energy>=20);
 if(type===0)assert.equal(r.reflected,1);
}
assert.equal(fight(6,.22).parries,1);
assert.equal(fight(6,.23).parries,0);
const early=fight(6,.36),miss=fight(6,.59);
assert.equal(early.parries,0);assert(early.hp<120&&early.hp>miss.hp);
assert.equal(miss.hp,96);assert(!miss.canGuard);
console.log({early,miss});
// A charging enemy starts moving on the tick after its wind-up expires.
const sim=new Game(map,104);sim.queue=[];sim.p.inv=0;sim.p.cool=5;
const rush=sim.enemy(5,sim.p.x-289,sim.p.y-4);
sim.foes=[rush];
sim.wind(rush,"rush",.1/60,0,300,24);
assert(!threat(rush,sim.p));
sim.step(1/60,{});
assert(threat(rush,sim.p));
for(let j=0;j<16;j++)sim.step(1/60,{parry:j===0});
assert.equal(sim.p.parries,1);
assert.equal(sim.p.hp,sim.p.max);


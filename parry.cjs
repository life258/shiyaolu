const assert=require("node:assert/strict"),fs=require('node:fs');
const map=JSON.parse(fs.readFileSync(__dirname+'/ground/arena.json','utf8').trim());
const {Game}=require('./battle.js');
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
const early=fight(6,.36),miss=fight(6,.59);
assert.equal(early.parries,0);assert(early.hp<120&&early.hp>miss.hp);
assert.equal(miss.hp,96);assert(!miss.canGuard);
console.log({early,miss});


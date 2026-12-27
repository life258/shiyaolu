const assert=require('node:assert/strict');
const maps=require('./arenas.cjs');
const {Game,schools,beasts}=require('./battle.js');
assert.equal(schools.length,4);
assert.equal(new Set(schools.map(s=>s.ult)).size,4);
function fight(id,x=730){
 const g=new Game(maps,76,id);
 g.queue=[];
 const e=g.enemy(7,x,379);e.stun=40;e.max=e.hp=5000;
 g.foes=[e];return [g,e]
}
function run(g,n){
 for(let i=0;i<n;i++)g.step(1/60,{});
}
for(let id=0;id<4;id++){
 const [g,e]=fight(id);
 assert.equal(g.p.hp,schools[id].hp);
 assert.equal(g.p.school,id);
 g.p.cool=.15;g.step(1/60,{ult:true});assert(!g.sounds.includes("ult"));
 g.p.charge=100;g.step(1/60,{ult:true});
 assert(g.sounds.includes("ult"));assert.equal(g.p.charge,0);
 assert.equal(g.notes.at(-1).msg,"绝式  ·  "+schools[id].ult);
 assert.equal(g.fx.some(f=>f.kind==="rain"),id===0);
 if(id===1)assert(g.zones.some(z=>z.type==="thunder"));
 if(id===2)assert(g.shots.some(s=>s.sun));
 if(id===3){
  assert(g.p.vow>0);g.p.inv=0;g.hurt(20,e);
  assert(g.p.hp>=g.p.max-8);
 }
 run(g,75);assert(e.hp<5000);
 assert(g.p.charge<30);
 g.learn(0);g.learn(5);g.cast();
 assert(g.p.cd>=3);
 assert.equal(g.p.cd,g.p.cdFull);
 assert.equal(g.p.cd,beasts[0].cd*2.25);
 const before=g.p.cd;
 g.swap();run(g,5);
 assert(g.p.cd>0&&g.p.cd<before);
 assert.equal(g.p.cdFull,before);
}
const [dash]=fight(0,970);
dash.step(1/60,{x:1,y:0,dash:true});run(dash,16);
assert.equal(dash.p.dash,0,"闪避结束后应恢复行走和角色碰撞");
const [t,v]=fight(1,835);
run(t,25);assert.equal(v.seals,1);
run(t,40);assert.equal(v.seals,2);
run(t,40);assert.equal(v.seals,0);assert(v.hp<4850);
const [a,u]=fight(2,1000);
const q=a.enemy(4,805,379);q.stun=5;q.hp=q.max=5000;a.foes.push(q);
run(a,31);assert(q.hp<5000);assert(u.hp<q.hp);
const [m,f]=fight(3);
run(m,55);assert(f.hp<4850);
const [s,j]=fight(0,890);
run(s,25);assert.equal(j.hp,5000);
const [pending]=fight(2,910);
pending.stop=.05;pending.p.charge=100;
pending.step(1/60,{ult:true,aim:.41});
run(pending,5);
assert.equal(pending.p.charge,0);
assert(pending.shots.some(s=>s.sun&&s.a===.41));
console.log("四职业普攻、绝技、蓄力和妖术间隔通过");

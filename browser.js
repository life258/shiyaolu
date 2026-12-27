const $=s=>document.getElementById(s);
const art={},music=new Audio(DATA.music);
music.loop=true;music.volume=.43;
let g=null,view="load",musicOn=true,sfxOn=true,ac=null,noise=null,prior='',selected="main",best=0,full=0;
const touch=matchMedia('(pointer:coarse)');
const storeKey='shiyaolu.record.v1';
let saveOK=true;
try{
 const raw=localStorage.getItem(storeKey);
 if(raw!==null){const r=JSON.parse(raw);best=r.best;full=r.full}
}catch(e){console.warn("本地纪录不可读取",e);saveOK=false}
function save(){
 if(g.practice)return;
 best=Math.max(best,g.kills);
 if(g.mode==="win")full++;
 if(saveOK)try{localStorage.setItem(storeKey,JSON.stringify({best,full}))}catch(e){console.warn("本地纪录不可写入",e);saveOK=false}
}
function unlock(){
 if(!ac){
  ac=new AudioContext();noise=ac.createBuffer(1,ac.sampleRate*.6,ac.sampleRate);
  const arr=noise.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1
 }
 if(ac.state==='suspended')ac.resume()
}
function tone(f,f2,len,gain,type='sine',start=0){
 const t=ac.currentTime+start,o=ac.createOscillator(),v=ac.createGain();
 o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f2,t+len);
 v.gain.setValueAtTime(.0001,t);v.gain.exponentialRampToValueAtTime(gain,t+.009);
 v.gain.exponentialRampToValueAtTime(.0001,t+len);
 o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+len+.01)
}
function noiseHit(start,end,sec,gain){
 const t=ac.currentTime,s=ac.createBufferSource(),q=ac.createBiquadFilter(),v=ac.createGain();
 s.buffer=noise;q.type="bandpass";q.Q.value=.9;
 q.frequency.setValueAtTime(start,t);q.frequency.exponentialRampToValueAtTime(end,t+sec);
 v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(gain,t+.012);v.gain.exponentialRampToValueAtTime(.0001,t+sec);
 s.connect(q);q.connect(v);v.connect(ac.destination);s.start(t);s.stop(t+sec)
}
function snd(key){
 if(!ac||!sfxOn)return;
 switch(key){
  case "ui":tone(641,930,.095,.043);break;
  case "start":noiseHit(2312,75,.48,.28);tone(166,48,.54,.16);break;
  case "learn":tone(770,1488,.23,.054);tone(1360,1480,.32,.04,'sine',.064);break;
  case "soul":tone(463,1406,.17,.038);noiseHit(2200,330,.24,.065);break;
  case "hit":tone(225,59,.081,.14,"triangle");noiseHit(1080,70,.106,.18);break;
  case "crit":tone(393,99,.16,.125,"triangle");noiseHit(4720,122,.16,.25);break;
  case "kill":tone(345,47,.23,.1);break;
  case "slash":noiseHit(4430,211,.18,.19);break;
  case "heavy":noiseHit(2744,94,.23,.29);tone(152,39,.18,.094);break;
  case "guard":tone(1080,1344,.12,.06);break;
  case "parry":case "block":
   noiseHit(7780,980,.26,.34);tone(1580,1501,.42,.073);tone(2494,2450,.55,.038);tone(833,809,.39,.071);if(key==="parry")tone(193,39,.41,.23);break;
  case "dash":noiseHit(1520,112,.27,.13);break;
  case "hurt":tone(175,41,.27,.11,"sawtooth");noiseHit(629,111,.17,.28);break;
  case "thunder":noiseHit(460,80,.42,.32);tone(81,41,.35,.15);break;
  case "ult":tone(453,1227,.72,.075);noiseHit(4705,234,.49,.32);break;
  case "victory":tone(745,876,.8,.068);tone(1376,1314,1.1,.04,'sine',.075)
 }
}
function soundState(){
 $('music').innerText=musicOn?"乐开":"乐关";$('sound').innerText=sfxOn?"音开":"音关";
 for(const [id,state,title] of [['music',musicOn,'配乐'],['sound',sfxOn,'音效']]){
  $(id).classList.toggle('off',!state);$(id).setAttribute('aria-label',title+(state?'已开启':'已关闭'));$(id).title=title
 }
 if(g&&musicOn&&view!=='pause'&&view!=='lost'&&!document.hidden){
  music.volume=view==='play'?.45:.21;
  if(music.paused)music.play().catch(e=>{if(e.name!=="AbortError")console.warn("配乐未能播放",e)})
 }else music.pause()
}
function format(t){return String(Math.floor(t/60)).padStart(2,'0')+":"+String(Math.floor(t%60)).padStart(2,'0')}
const portrait=(t)=>'<img alt="'+beasts[t].name+'" src="'+DATA['m'+t]+'">';
const btn=(id,text,cls='soft',more='')=>'<button data-act="'+id+'" class="'+cls+'" '+more+'>'+text+'</button>';
const closeBtn=()=>btn("back","返回","back");
const num=["一","二","三","四","五","六"];
const keys=new Set(),pointers=new Map();
let hold=false,aim=null,joystick=null,edge={},lastStamp='',lastNote='';
function reset(){
 keys.clear();hold=false;aim=null;joystick=null;pointers.clear();edge={};
 $('stick').style.display='none';document.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))
}
function show(id,html='',cls=''){
 reset();view=id;
 const popup=id!=='play'&&id!=='home';
 $('load').hidden=true;$('hud').hidden=!g;$('tools').hidden=popup;$('start').hidden=!!g;
 $('pause').hidden=!g;$('screen').hidden=!popup;
 $('screen').innerHTML=popup?'<section role="dialog" aria-modal="true" class="panel '+cls+'">'+html+'</section>':'';
 for(const el of [$('hud'),$('start')])el.inert=popup;
 $('wide').hidden=!document.fullscreenEnabled||!!g;
 if(id==='play'&&g){lastStamp=lastNote='';updateHUD(false)}
 if(!g)$("record").textContent=best?("最高斩妖 "+best+"   ·   渡劫 "+full+" 次"):"";
 soundState()
}
function home(){
 g=null;music.currentTime=0;show("home")
}
function start(practice=false){
 g=new Game(MAP,Math.floor(Math.random()*4294967296));
 if(practice){
  g.practice=true;g.queue=[];g.stance=0;g.training=.4;g.p.inv=0;
 }
 $('soulstrip').hidden=$('dash').hidden=$('swing').hidden=$('ult').hidden=practice;
 $('pause').textContent=practice?'退出':'暂停';
 music.currentTime=0;show('play')
}
function guide(){
 const tips=[
  ["走位","WASD / 方向键","左侧触屏拖动也可移动。接近妖兽时自动挥剑，避开地上的红色预警。"],
  ["出剑","按住 J / 左键","J 自动锁敌，左键朝指针连斩。第三剑放出穿透剑气，远处也能命中。"],
  ["振刀","F / 右键","攻击命中前 0.22 秒内振刀，免伤、反斩并弹回妖弹。提前按只能短暂减伤。"],
  ["闪避","空格 / Shift","向移动方向突进，短暂无敌并伤及沿途妖兽。没有移动时朝面向闪避。"],
  ["炼魂","C 魂匣 / Q 换位","斩杀即得妖魂。主魂自动施法，副魂附加效果。前两只不同妖兽自动入槽。"],
  ["万剑归宗","E 施展","攻击和振刀积蓄剑意，满蓄时唤出剑雨，清除妖弹。按 Esc 可暂停。"]
 ];
 show('help',closeBtn()+'<h2>修行指引</h2><p class="desc">凡人持剑入山，历五重试炼，再迎应龙天劫。</p><div class="tips">'+tips.map(([a,b,c])=>'<div class="tip"><span>'+a+'</span><b>'+b+'</b><p>'+c+'</p></div>').join('')+'</div><div class="row">'+(g?btn("resume","返回战斗","action"):btn("training","练习振刀")+btn("start","踏入山海","action"))+'</div>')
}
function book(idx=0){
 const e=beasts[idx];
 show("book",closeBtn()+'<div class="eyebrow">山 海 异 闻</div><h2>异兽图鉴</h2><div class="bookGrid"><div class="list">'+beasts.map((b,i)=>btn("entry",portrait(i)+b.name,i===idx?"on":"","data-index="+i)).join("")+'</div><div class="entry"><div>'+portrait(idx)+'</div><div><h3 style="color:'+e.color+'">'+e.name+'</h3><p>'+e.info+'</p>'+(idx===6?'<p><b>应龙天劫</b><br>化神之后，战胜应龙即渡劫成功。</p>':'<p><b>主魂 · '+e.skill+'</b><br>'+e.main+'</p><p><b>副魂 · '+e.add+'</b><br>'+e.sub+'</p>')+'</div></div></div><p class="desc small">取材自《山海经》，妖术与战斗习性为游戏演绎。</p>',"book")
}
function techniquePanel(hasButton=false){
 const p=g.p,m=beasts[p.main],s=beasts[p.sub];
 return '<div class="tech">'+(m?portrait(p.main):'')+(s?portrait(p.sub):'')+'<div><b>'+g.technique()+'</b>'+(m?m.main:'斩杀妖兽，即可获取主魂')+(s?'，'+s.sub:'')+'</div>'+(hasButton?btn("soul","重配妖魂"):"")+'</div>'
}
function soul(){
 const p=g.p;
 if(view!=='soul'){prior=view;selected="main"}
 const slot=(id,n)=>btn("slot",n+'　'+(p[id]===-1?'空位':beasts[p[id]].name),'tab '+(selected===id?'on':''),'data-slot='+id);
 const list=beasts.slice(0,6).map((b,i)=>{
  const known=p.known.includes(i),here=p[selected]===i;
  const name=(p.main===i?" · 主":p.sub===i?" · 副":"");
  return btn("equip",portrait(i)+'<div><strong style="color:'+b.color+'">'+b.name+name+'</strong><p>'+(known?b[selected]:'尚未斩杀')+'</p></div>',"soulcard "+(here?"on":""),"data-index="+i+(known?"":" disabled"))
 });
 show("soul",'<h2>妖魂匣</h2><p class="desc">先选主副魂位，再点已炼化的异兽。选中另一槽的妖魂会交换两者。</p><div class="row">'+slot('main','主魂')+btn('swap','主副互换','soft',p.sub<0?'disabled':'')+slot('sub','副魂')+'</div><div class="collection">'+list.join('')+'</div>'+techniquePanel()+'<div class="row">'+btn('back',prior==="choose"?"返回悟道":prior==="pause"?"返回暂停":"继续战斗","action")+'</div>',"souls")
}
function summary(){
 return '<div class="summary">'+[["斩妖",g.kills],["振刀",g.p.parries],["最高连击",g.best],["用时",format(g.time)]].map(([a,b])=>'<span><strong>'+b+'</strong>'+a+'</span>').join('')+'</div>'
}
function chips(){return '<div class="chips">'+g.p.build.map(i=>'<span>'+perks[i][1]+'</span>').join('')+'</div>'}
function pause(){
 if(g.practice){home();return}
 show('pause','<div class="eyebrow">第'+num[g.stage]+'重 · '+waves[g.stage]+'</div><h2>暂歇</h2>'+summary()+techniquePanel(true)+chips()+'<div class="row">'+btn('help','修行指引')+btn('leave','结束本局')+btn("resume","继续战斗","action")+'</div>',"small")
}
function reward(){
 const p=g.p;
 show('choose','<div class="eyebrow">第'+num[g.stage]+'重告破　·　'+realms[g.stage]+'入'+realms[g.stage+1]+'</div><h2>破境悟道</h2><p class="desc">择一门心法带入下一重　·　回复 '+Math.min(p.max-p.hp,g.stage===4?32:17)+' 点气血</p><div class="cards">'+g.options.map((index,n)=>{
  const [seal,title,explain]=perks[index];
  return btn("pick",'<span class="seal">'+seal+'</span><h3>'+title+'</h3><p>'+explain+'</p><small>〔 '+(n+1)+' 〕 习得</small>',"card","data-index="+index)
 }).join('')+'</div>'+techniquePanel(true)+'<p class="desc small">下一重　'+waves[g.stage+1]+'　·　选定心法后继续</p>')
}
function finish(){
 const won=g.mode==="win";save();
 show(g.mode,'<div class="eyebrow">'+(won?"六重尽破　·　青崖留名":"止步第"+num[g.stage]+"重　·　"+waves[g.stage])+'</div><h2>'+(won?'渡劫成仙':'身陨道消')+'</h2>'+summary()+'<p class="desc">'+realms[g.stage]+'　/　'+g.technique()+'</p>'+chips()+'<p class="desc small">'+(won?'凡铁引天雷，一剑破龙门。':'金色「振」字出现时，按振刀格挡并反击。')+'</p><div class="row">'+btn("home","返回山门")+btn("start","再入山海","action")+'</div>',"small")
}
function back(){
 if(view==="soul"){if(prior==="choose")reward();else if(prior==="pause")pause();else show("play")}
 else if(view==='help'&&g||view==='confirm')pause();
 else if(view==='pause')show('play');
 else if(view==='play')pause();
 else if(view!=="choose")home()
}
function command(act,b){
 unlock();snd('ui');
 switch(act){
  case "start":start();break;case "training":start(true);break;
  case "help":guide();break;case "home":home();break;case "back":back();break;
  case "book":book();break;case 'entry':book(Number(b.dataset.index));break;
  case "pause":pause();break;case "resume":show('play');break;
  case "leave":show("confirm",'<h2>离开青崖台？</h2><p class="desc">本局的妖魂和心法将会散去。</p><div class="row">'+btn("home","离开")+btn("back","留下","action")+'</div>',"small");break;
  case "soul":soul();break;case "slot":selected=b.dataset.slot;soul();break;
  case "swap":g.swap();if(view==='soul')soul();break;
  case "equip":if(g.equip(Number(b.dataset.index),selected)){if(selected==="main")selected="sub";snd("learn")}soul();break;
  case "pick":if(g.choose(Number(b.dataset.index)))show('play');break;
  case "full":if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen();break;
  case "music":musicOn=!musicOn;soundState();break;case "sound":sfxOn=!sfxOn;soundState();break
 }
}

function updateHUD(ready){
 const p=g.p,s=g.stage;
 const hp=Math.ceil(p.hp)+' / '+p.max+(p.shield?"  +"+p.shield:"");
 const setText=(id,t)=>{if($(id).textContent!==t)$(id).textContent=t};
 setText("realm",g.practice?"试剑":realms[s]);
 setText("hpText",hp);
 $('hp').style.transform='scaleX('+p.hp/p.max+')';
 $('meter').style.transform='scaleX('+p.charge/100+')';
 setText("stageTitle",g.practice?"振刀练习":"第"+num[s]+"重 · "+waves[s]);
 const boss=g.foes.find(e=>e.boss);
 $('bossBar').hidden=g.practice||!boss;
 if(boss)$('bossBar').firstElementChild.style.transform='scaleX('+boss.hp/boss.max+')';
 setText("count",g.practice?'成功 '+p.parries+' 次　·　反弹 '+g.reflected+' 次':boss?(boss.rage?'狂怒 · ':'')+'应龙  '+Math.ceil(boss.hp)+' / '+boss.max:'斩妖  '+g.stageKills+' / '+g.count);
 setText("kills",g.practice?'':"振刀 "+p.parries+"　斩妖 "+g.kills);
 setText("clock",format(g.time));
 $("combo").hidden=g.streak<5||g.practice;
 if(g.streak>=5)setText("combo",g.streak+" 连击");
 const notice=g.notes.slice(-2).map(x=>x.msg).join("|");
 if(notice!==lastNote||!notice&&$("notices").childElementCount){
  $("notices").innerHTML=g.notes.slice(-2).map(x=>'<span>'+x.msg+'</span>').join('');lastNote=notice
 }
 const name=g.technique();
 if(lastStamp!==name){
  lastStamp=name;
  $("soulbar").innerHTML=[p.main,p.sub].map((t,n)=>t<0?'<div class="empty">'+(n?"副":"主")+'</div>':portrait(t)).join('')+'<span>'+name+'<small>魂匣  C　'+p.known.length+' / 6</small></span>';
  $("swap").disabled=p.sub<0
 }else{
  const sm=$("soulbar").querySelector('small');
  if(sm&&sm.textContent!=='魂匣  C　'+p.known.length+' / 6')sm.textContent='魂匣  C　'+p.known.length+' / 6'
 }
 const specs=[['dash',p.dashCd,1.42*(p.buff.rush?.75:1),"空格"],['parry',p.parryCd,1.12,"F / 右键"],['ult',100-p.charge,100,"E 施展"]];
 for(const [id,left,max,key] of specs){
  const btn=$(id),full=id==="ult";
  btn.querySelector("i").style.transform="scaleY("+left/max+")";
  btn.querySelector("small").textContent=left>.005?(full?Math.floor(p.charge)+"%":left.toFixed(1)+"s"):key;
  btn.classList.toggle('lit',full?left===0:id==='parry'&&ready&&left<=0)
 }
 let tip="";
 if(g.practice)tip="金色「振」字出现时按 F / 右键 / 振刀";
 else if(s===0&&g.elapsed<6)tip=touch.matches?"左侧拖动走位　·　按住出剑":"WASD 移动　·　按住 J 自动瞄准连斩";
 else if(s===0&&g.elapsed<12)tip="预警转金　·　振刀反击";
 else if(s===1&&g.elapsed<5)tip="点魂匣重配妖魂　·　Q 主副互换";
 else if(p.charge===100)tip="剑意已满　·　万剑归宗";
 setText("hint",tip)
}
function point(e){
 const b=cv.getBoundingClientRect();
 if(innerHeight>innerWidth)return {x:(e.clientY-b.top)/b.height*1280,y:(b.right-e.clientX)/b.width*720};
 return {x:(e.clientX-b.left)/b.width*1280,y:(e.clientY-b.top)/b.height*720}
}
function analog(e){
 const pt=point(e),dx=pt.x-joystick.x,dy=pt.y-joystick.y,d=Math.max(42,Math.hypot(dx,dy));
 joystick.u=dx/d;joystick.v=dy/d;
 $('stick').firstElementChild.style.transform='translate('+joystick.u*72+'%,'+joystick.v*72+'%)'
}
function skill(s){
 if(s!=="swing")edge[s]=true;else edge.swing=true
}
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('fullscreenchange',()=>{$("wide").innerText=document.fullscreenElement?"缩屏":"全屏"});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.dataset.act)command(b.dataset.act,b);
 if(b.dataset.skill&&e.detail===0)skill(b.dataset.skill);
});
document.addEventListener('pointerdown',e=>{
 if(view!=='play')return;
 const b=e.target.closest("button");
 if(e.button===2){skill('parry');e.preventDefault();return}
 if(e.button!==0)return;
 if(b&&!b.dataset.skill)return;
 unlock();e.preventDefault();
 const pt=point(e);
 if(b?.dataset.skill){
  const s=b.dataset.skill;skill(s);pointers.set(e.pointerId,s);b.classList.add('held');b.setPointerCapture(e.pointerId)
 }else if(e.target===cv&&e.pointerType!=="mouse"&&pt.x<720&&!joystick){
  joystick={id:e.pointerId,...pt,u:0,v:0};
  const pad=$('stick');pad.style.display='block';pad.style.left=pt.x/12.8-5.75+'%';pad.style.top=pt.y/7.2-10.22+'%';analog(e);cv.setPointerCapture(e.pointerId)
 }else if(e.target===cv){
  hold=true;aim=pt;skill('swing');cv.setPointerCapture(e.pointerId)
 }
});
document.addEventListener("pointermove",e=>{
 if(joystick?.id===e.pointerId)analog(e);
 else if(hold&&!pointers.has(e.pointerId))aim=point(e)
});
function up(e){
 if(joystick?.id===e.pointerId){joystick=null;$("stick").style.display="none"}
 else if(pointers.has(e.pointerId)){$(pointers.get(e.pointerId)).classList.remove("held");pointers.delete(e.pointerId)}
 else if(e.button===0||e.type==="pointercancel"){hold=false;aim=null}
}
document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
document.addEventListener("keydown",e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return;
 const k=e.code;
 if(view==='load')return;
 if(k==='Escape'&&!e.repeat){e.preventDefault();back();return}
 if(view==='home'&&k==='Enter'&&document.activeElement.tagName!=='BUTTON'&&!e.repeat){command('start');return}
 if(view==='choose'&&/^Digit[123]$/.test(k)&&!e.repeat){if(g.choose(g.options[Number(k.slice(-1))-1]))show('play');return}
 if(view==='soul'&&k==='KeyC'&&!e.repeat){back();return}
 if(view==='pause'&&k==='KeyP'&&!e.repeat){show('play');return}
 if(view!=='play')return;
 if(k==="Space"||k.startsWith("Arrow"))e.preventDefault();
 keys.add(k);if(e.repeat)return;
 if(k==="KeyP"){pause();return}
 if(k==="KeyC"&&!g.practice){soul();return}
 if(k==="KeyQ"&&!g.practice){g.swap();return}
 const s={KeyF:"parry",KeyE:"ult",KeyJ:"swing",Space:"dash",ShiftLeft:"dash",ShiftRight:"dash"}[k];
 if(s){skill(s);$(s).classList.add('held')}
});
document.addEventListener('keyup',e=>{
 keys.delete(e.code);
 const s={KeyF:'parry',KeyE:'ult',KeyJ:'swing',Space:'dash',ShiftLeft:'dash',ShiftRight:'dash'}[e.code];
 if(s)$(s).classList.remove("held")
});
function unfocus(){
 reset();if(view==='play'&&!g.practice)pause()
}
window.addEventListener("blur",unfocus);
document.addEventListener('visibilitychange',()=>{if(document.hidden)unfocus();soundState()});
function input(){
 const has=(a,b)=>+(keys.has(a)||keys.has(b));
 const x=joystick?joystick.u:has('KeyD','ArrowRight')-has('KeyA','ArrowLeft'),y=joystick?joystick.v:has('KeyS','ArrowDown')-has('KeyW','ArrowUp');
 const k={x,y,...edge,swing:hold||keys.has('KeyJ')||edge.swing||[...pointers.values()].includes('swing'),aim:hold&&aim?Math.atan2(aim.y-g.p.y+21,aim.x-g.p.x):null};
 edge={};return k
}
let last=0,balance=0,lastView="";
function loop(now){
 const dt=Math.min(.083,Math.max(0,(now-last)/1000));last=now;
 if(!g){
  if(view!==lastView||!reduced.matches){
   ctx.imageSmoothingEnabled=true;ctx.drawImage(art.title,0,0,1280,720);
   leaves(now/1000,true);
  }
 }else if(view==='play'){
  balance+=dt;
  while(balance>=1/60&&g.mode==='play'){
   g.step(1/60,input());balance-=1/60
  }
  for(const s of g.sounds)snd(s);
  g.sounds.length=0;
  const can=drawBattle(g);updateHUD(can);
  if(g.mode==='choose')reward();
  if(g.mode==='lost'||g.mode==='win')finish()
 }
 lastView=view;requestAnimationFrame(loop)
}
Promise.all(Object.entries(DATA).filter(([k])=>k!=='music').map(([k,url])=>{
 const pic=new Image();art[k]=pic;pic.src=url;return pic.decode()
})).then(()=>{prepare();$('face').src=DATA.p0;home();requestAnimationFrame(loop)}).catch(e=>{$("load").innerText="素材加载失败，请重新打开游戏";console.error(e)});


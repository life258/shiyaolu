const cv=document.getElementById('world'),ctx=cv.getContext("2d",{alpha:false});
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const PI=Math.PI;
const frames=[];
function bitmap(key,w,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const k=c.getContext('2d');k.imageSmoothingQuality="high";k.drawImage(art[key],0,0,w,h);
 return c
}
function prepare(){
 for(let j=0;j<7;j++){
  const b=beasts[j];
  const img=bitmap('m'+j,j===6?164:Math.round(b.size*.7));
  const white=document.createElement("canvas");white.width=white.height=img.width;
  const k=white.getContext("2d");k.drawImage(img,0,0);k.globalCompositeOperation='source-in';k.fillStyle='#fff6d3';k.fillRect(0,0,img.width,img.height);
  frames.push({img,white});
 }
 for(let j=0;j<7;j++)frames.push({img:bitmap("p"+j,j===0?61:74)});
}
function ellipse(x,y,rx,ry,col,fill=true,lw=1){
 ctx.beginPath();ctx.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),0,0,TAU);
 if(fill){ctx.fillStyle=col;ctx.fill()}else{ctx.strokeStyle=col;ctx.lineWidth=lw;ctx.stroke()}
}
function path(points,c,w=0){
 ctx.beginPath();for(const pt of points)ctx.lineTo(...pt);
 if(w){ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}else{ctx.closePath();ctx.fillStyle=c;ctx.fill()}
}
function halo(x,y,r,c,alpha=.36){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,c+"00");
 ctx.save();ctx.globalAlpha*=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r);ctx.restore()
}
function label(str,x,y,size,c,font='sans-serif',align='center'){
 ctx.font="bold "+size+"px "+font;ctx.textAlign=align;ctx.textBaseline="middle";
 ctx.lineWidth=4;ctx.strokeStyle='#09121cd4';ctx.lineJoin="round";ctx.strokeText(str,x,y);
 ctx.fillStyle=c;ctx.fillText(str,x,y)
}
function blade(x,y,a,size,c){
 ctx.save();ctx.translate(x,y);ctx.rotate(a);
 path([[-size*.95,0],[-size*.16,-size*.12],[size*.6,0],[-size*.16,size*.12]],c);
 path([[-size*.8,0],[-size*.14,-size*.05],[size*.58,0]],"#fffef1");
 ctx.restore()
}
function leaves(t,menu=false){
 if(reduced.matches)return;
 ctx.save();
 for(let i=1;i<(menu?57:28);i++){
  const k=(i*947)%19,dx=(i*273+1410-(t*(14+k*1.7)+Math.sin(i+t)*15)%1410)%1410-45,y=(i*79+t*(14+k))%820-46;
  if(i%4===0){
   ctx.save();ctx.translate(dx,y);ctx.rotate(t*.65+i);ctx.scale(1,.32+Math.abs(Math.cos(i+t*.95))*.74);
   ctx.scale(menu?1:.78,menu?1:.78);
   path([[-8,1],[-4,-2],[-6,-5],[-1,-4],[1,-9],[3,-4],[8,-4],[6,0],[9,2],[3,3],[0,6]],i%3?'#ac3925dd':'#f55b2baa');
   ctx.restore()
  }else{
   ctx.fillStyle=i%3?'#ffe8a696':'#82ffe89d';ctx.fillRect(Math.floor(dx),Math.floor(y),2+i%2,2+i%2)
  }
 }
 ctx.restore()
}
function drawHero(o,idx,face){
 const sizes=[91,111,111,111,111,111,111],xs=[.59,.55,.55,.55,.54,.45,.51];
 const n=sizes[idx];
 ctx.save();ctx.translate(Math.round(o.x),Math.round(o.y));ctx.scale(face,1);
 ctx.drawImage(frames[7+idx].img,Math.round(-n*xs[idx]),-Math.round(n*.95),n,n);
 ctx.restore()
}
function drawMonster(e,alpha=1){
 const f=frames[e.t],air=e.t===3||e.t===1||e.boss;
 const rise=(air?9:0)+(reduced.matches?0:Math.abs(Math.sin(e.walk))*(air?6:4));
 const n=Math.round(e.size);
 ctx.save();ctx.translate(Math.round(e.x),Math.round(e.y-rise));ctx.scale(-e.face,1);ctx.globalAlpha*=alpha;
 const x=-Math.round(n*(e.boss?.44:e.t===5?.44:.5)),y=-Math.round(n*(e.boss?.787:.94));
 ctx.drawImage(f.img,x,y,n,n);
 if(e.flash>0){ctx.globalAlpha*=.72;ctx.drawImage(f.white,x,y,n,n)}
 ctx.restore()
}
function character(u,g){
 if(u.player){
  const p=u;
  const idx=p.dash?5:p.guard?4:p.swing?(p.swing/p.swingFull>.81?4:p.swing/p.swingFull>.33?5:6):p.move?[1,2,3,2][Math.floor(p.walk)%4]:0;
  ctx.save();
  if(p.inv>.02&&!p.dash&&!reduced.matches)ctx.globalAlpha=.84+.16*Math.cos(g.time*26);
  drawHero(p,idx,p.face);ctx.restore();
  if(p.shield||p.guard){
   const c=p.guard?(p.guard>.24?"#ffe692":"#b0d0db"):"#8efadb";
   ellipse(p.x,p.y-37,45,47,c+"25");
   ellipse(p.x,p.y-37,45,47,c,false,p.guard?3:1.5);
   if(p.guard>.24)blade(p.x+28*p.face,p.y-43,-PI/2,74,c);
  }
  if(p.astra>0)for(let j=0;j<9;j++){
   const a=j*TAU/9+g.time*3;
   blade(p.x+Math.cos(a)*85,p.y-48+Math.sin(a)*37,a-.5,65,"#ffdd84")
  }
  path([[p.x-8,p.y-96],[p.x,p.y-88],[p.x+8,p.y-96]],'#99ffe6');
  path([[p.x-8,p.y-96],[p.x,p.y-88],[p.x+8,p.y-96]],'#06242e',1);
  return
 }
 drawMonster(u,u.spawn?clamp(1-u.spawn*1.7,.09,.7):1);
 if(!u.boss&&!u.spawn){
  const y=Math.round(u.y-u.size*.9-((u.t===1||u.t===3)?19:6)),w=u.elite?68:46,x=Math.round(u.x-w/2);
  ctx.fillStyle="#100f14";ctx.fillRect(x-1,y-1,w+2,6);
  ctx.fillStyle=u.elite?"#ffce72":"#ff6961";ctx.fillRect(x,y,Math.ceil(w*u.hp/u.max),4);
  if(u.elite)label("异化 · "+beasts[u.t].name,u.x,y-13,15,"#ffdb87","KaiTi,serif")
 }
}
function danger(e,p){
 const o=e.origin,k=1-e.wind/e.windFull,a=e.dir;
 const safe=e.wind<=.22&&e.move!=="shots",color=safe?"#ffdb78":"#ff614e";
 if(e.move==="slam")indicator(o,e.len,k,color);
 if(e.move==="beam"||e.move==="rush"){
  ctx.save();ctx.translate(o.x,o.y);ctx.rotate(a);
  ctx.lineCap="round";path([[0,0],[e.len,0]],color+"45",e.w*2);
  ctx.setLineDash([12,6]);path([[0,-e.w],[e.len,-e.w]],color,2);path([[0,e.w],[e.len,e.w]],color,2);ctx.setLineDash([]);
  path([[0,0],[e.len*k,0]],color,3);ctx.restore();
  if(e.move==="beam")ellipse(o.x,o.y-40,11,11,color)
 }
 if(e.move==="shots"){
  for(let i=-1;i<2;i++){
   const q=shift(o,a+i*.24,112);path([[o.x,o.y-16],[q.x,q.y-16]],color+"cd",2.5);
  }
 }
}
function indicator(o,r,k,c){
 ellipse(o.x,o.y,r,r,c+"32");ellipse(o.x,o.y,r,r,c,false,2);
 ellipse(o.x,o.y,r*k,r*k,c+"43");ellipse(o.x,o.y,r*k,r*k,c,false,2.5)
}
function magicCircle(z,time){
 const p=z.life/z.full,c=z.color;
 if(z.type==="danger"){indicator(z,z.r,1-p,z.life<.22?"#ffdd7b":z.color);return}
 ctx.save();ctx.translate(z.x,z.y);ctx.rotate(time*1.6);
 ellipse(0,0,z.r,z.r,c+"21");ellipse(0,0,z.r,z.r,c+'99',false,2);
 for(let i=0;i<12;i++){
  ctx.rotate(PI/6);
  if(z.type==="burn")blade(z.r*.78,0,-time*1.6-PI*.5-i*PI/6,23,c);
  else{
   ctx.beginPath();ctx.arc(0,0,z.r*(.83+.09*Math.sin(time*8)),.1,.46);
   ctx.strokeStyle=c;ctx.lineWidth=3;ctx.stroke()
  }
 }
 ctx.restore()
}
function slashFX(f,k){
 ctx.save();ctx.scale(1,.84);ctx.rotate(f.a);
 const s=f.reverse?-1:1,w=f.wide,r=f.r;
 ctx.scale(1,s);
 const head=-w+2*w*Math.min(1,k*1.7+.29);
 const trail=-w+2*w*Math.max(0,(k-.18)*1.18);
 const arc=(lo,hi,thick,col)=>{
  const pts=[];
  for(let i=0;i<=25;i++){
   const t=i/25,a=trail+(head-trail)*t;
   pts.push([Math.cos(a)*(r+hi),Math.sin(a)*(r+hi)])
  }
  for(let i=25;i>=0;i--){
   const t=i/25,a=trail+(head-trail)*t,h=r+lo-thick*Math.sin(t*PI);
   pts.push([Math.cos(a)*h,Math.sin(a)*h])
  }
  path(pts,col)
 };
 arc(0,2,46,f.color+'48');arc(0,2,15,f.color);arc(1,2,5,"#ffffef");arc(-22,-22,3,"#ffffffb0");
 ctx.restore()
}
function fx(f){
 const k=1-f.life/f.full,c=f.color,r=f.r;
 if(f.kind==='ghost'){ctx.save();ctx.globalAlpha=(1-k)*.36;drawHero(f,5,f.face);ctx.restore();return}
 if(f.kind==='death'){drawMonster({...f,walk:0,size:r},(1-k)*.64);return}
 ctx.save();ctx.translate(f.x,f.y);ctx.globalAlpha=Math.min(1,(1-k)*2.1);
 switch(f.kind){
  case 'sweep':ctx.translate(0,-21);slashFX(f,k);break;
  case 'trail':ellipse(0,-15,r,r*.7,c+"50");break;
  case 'num':label(f.text,f.dx,-f.h-12-42*k,f.r,c);break;
  case 'ring':case 'spawn':
   ellipse(0,0,r*(.45+.55*k),r*(.28+.33*k),c,false,2);
   for(let i=0;i<8;i++){ctx.fillStyle=c;ctx.fillRect(Math.sin(i*PI/4)*r*.65,-k*44+Math.cos(i*PI/4)*15,3,5)}
   break;
  case 'counter':
   halo(0,-28,160,c,.65);ellipse(0,-28,r*Math.sqrt(k),r*.65*Math.sqrt(k),c,false,4);
   for(let j=0;j<8;j++)blade(Math.cos(j*PI/4)*(64+k*124),-24+Math.sin(j*PI/4)*(42+k*103),j*PI/4,65,c);
   label("振  刀",0,-117-24*k,42,"#ffe094","KaiTi,serif");break;
  case 'spark':case 'shards':
   ctx.translate(0,-24);
   for(let j=0;j<r;j++){
    const a=f.a+(j*2.4),d=(15+((j*127)%47))*Math.sqrt(k)*(r>16?1.75:1);
    blade(d*Math.cos(a),d*Math.sin(a),a,13+((j*27)%18),j%3?c:'#fffacf')
   }break;
  case 'bolt':{
   const dx=f.from.x-f.x,dy=f.from.y-f.y;
   const pts=Array.from({length:12},(_,i)=>[dx*i/11+Math.sin(i*128)*12,dy*i/11-22+Math.sin(i*122)*6]);
   path(pts,c+"5c",14);path(pts,c,6);path(pts,"#fff",2);break
  }
  case 'nova':
   ellipse(0,0,r,r,c+"23");ellipse(0,0,r*Math.pow(k,.42),r*Math.pow(k,.42),c,false,5*(1-k)+1);
   for(let j=0;j<16;j++){
    const a=j*TAU/16;blade(r*k*Math.cos(a),r*k*Math.sin(a),a,r*.44,c)
   }break;
  case 'cut':blade(0,-25,f.a,r*1.6,c);break;
  case 'rain':blade(23*(1-k),-24-128*(1-k),1.84,140,c);break;
  case 'beam':
   ctx.rotate(f.a);ctx.lineCap='round';
   path([[0,0],[r,0]],c+'99',f.w*2);path([[0,0],[r,0]],c,f.w*1.2);path([[0,0],[r,0]],"#fff3ae",f.w*.65);break
 }
 ctx.restore()
}
function drawBattle(g){
 const p=g.p,t=g.time;
 ctx.imageSmoothingEnabled=false;
 ctx.save();
 if(!reduced.matches&&g.shake>0)ctx.translate(Math.round(Math.sin(76*t)*g.shake),Math.round(Math.cos(99*t)*g.shake*.68));
 ctx.drawImage(art.map,0,0,1280,720);ctx.fillStyle="#00101c24";ctx.fillRect(0,0,1280,720);
 if(p.astra) {ctx.fillStyle='#020e2670';ctx.fillRect(0,0,1280,720)}
 for(const z of g.zones)magicCircle(z,t);
 let ready=false;
 for(const e of g.foes){
  if(e.wind){
   danger(e,p);
   if(e.wind<=.22&&((e.move==='slam'&&dist(p,e.origin)<e.len+9)||(e.move==='beam'&&onRay(p,e.origin,e.dir,e.len,e.w+9))||(e.move==='rush'&&onRay(p,e.origin,e.dir,e.len,e.w+9)&&dist(p,e)<e.len*.48)))ready=true
  }
  if(e.dash&&dist(e,p)<e.w+110)ready=true;
  if(e.guard&&e.guard.hp>0){
   path([[e.x,e.y-18],[e.guard.x,e.guard.y-18]],"#ffe39199",2);
   ellipse(e.x,e.y,e.r*1.14,e.r*.63,"#ffe39bad",false,2)
  }
 }
 if(g.zones.some(z=>z.type==='danger'&&z.life<=.22&&dist(p,z)<z.r+10))ready=true;
 const actors=[p,...g.foes].sort(depth);
 for(const o of actors){
  const w=o.r*(o.player?1.58:1.27);
  ellipse(o.x,o.y,w,w*.38,'#00131b76');
  if(o.player)ellipse(o.x,o.y,w+3,w*.45,"#83ffdc",false,2)
 }
 for(const f of g.fx)if(['ghost','death','spawn','trail'].includes(f.kind))fx(f);
 for(const e of actors)character(e,g);
 for(const s of g.shots){
  const close=s.hostile&&dist(s,p)<s.speed*.21+s.r+13&&onRay(p,s,s.a,100,s.r+16);
  if(close)ready=true;
  const y=s.y-20,c=close?"#ffe389":s.color;
  if(s.blade){blade(s.x,y,s.a,62,c);continue}
  const v=shift(s,s.a,-s.r*3.9);
  path([[s.x,y],[v.x,v.y-20]],c+"88",s.r);
  halo(s.x,y,32,c,.7);ellipse(s.x,y,s.r+2,s.r+2,s.hostile?"#621d1d":"#113840");ellipse(s.x,y,s.r,s.r,c);ellipse(s.x,y,s.r*.48,s.r*.48,"#fff7dc");
  if(s.hostile)ellipse(s.x,s.y,8,3,'#421b1b80')
 }
 for(const f of g.fx)if(!['ghost','death','trail','num','spawn'].includes(f.kind))fx(f);
 for(const f of g.fx)if(f.kind==='num')fx(f);
 if(ready&&!p.parryCd&&!p.dash){
  label("振",p.x,p.y-117,31,"#ffe180","KaiTi,serif");
  ellipse(p.x,p.y-117,21,21,'#ffe380',false,2)
 }
 if(p.flash){ctx.save();ctx.globalAlpha=p.flash*1.95;ctx.strokeStyle='#ff442b';ctx.lineWidth=26;ctx.strokeRect(0,0,1280,720);ctx.restore()}
 leaves(t);ctx.restore();
 return ready
}


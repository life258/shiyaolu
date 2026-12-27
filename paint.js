const cv=document.getElementById('world'),ctx=cv.getContext("2d",{alpha:false});
const reduced=matchMedia("(prefers-reduced-motion: reduce)");
const PI=Math.PI;
const frames={};
function bitmap(key,w,h=w){
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const k=c.getContext('2d');k.imageSmoothingQuality="high";k.drawImage(art[key],0,0,w,h);
 return c
}
function prepare(){
 function creature(key,n){
  const img=bitmap(key,n);
  const white=document.createElement("canvas");white.width=white.height=img.width;
  const k=white.getContext("2d");k.drawImage(img,0,0);k.globalCompositeOperation='source-in';k.fillStyle='#fff6d3';k.fillRect(0,0,img.width,img.height);
  frames[key]={img,white};
 }
 beasts.forEach((b,j)=>{
  const n=j===2?126:Math.round(b.size*.78);
  creature("m"+j,n);
  if(j<6)creature("a"+j,n)
 });
 creature("dragon",184);
 for(let id=1;id<=3;id++)for(const pose of ["idle","runA","runB","strike"]){
  frames[pose+id]=bitmap(pose+id,81)
 }
 for(let j=0;j<7;j++)frames["p"+j]=bitmap("p"+j,j===0?61:74);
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
function weather(map,t){
 if(reduced.matches)return;
 ctx.save();
 if(map==="grove"){
  for(let i=0;i<124;i++){
   const k=i%5,x=(1410+i*337-(t*(28+k*2))%1410)%1410-33,y=(i*131+t*(407+26*k))%760-18;
   path([[x,y],[x-1,y+9+k*2]],i%3?"#a0e8ff3b":"#cceaff61",1.25)
  }
  for(let i=0;i<21;i++){
   const v=(t*1.64+i*.371)%1,x=200+(i*407)%871,y=224+(i*129)%338;
   ctx.globalAlpha=(1-v)*.59;
   ellipse(x,y,3+v*15,1+v*4,"#b4fff3",false,1.1)
  }
  ctx.globalAlpha=1;
  for(let i=0;i<13;i++){
   const x=(1420+i*131-(t*71)%1420)%1420-53,y=(i*94+t*49)%800-35;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.cos(t*1.7+i)*.91-.37);
   path([[-13,1],[2,-3],[12,0],[1,2]],i%2?"#e2db59bb":"#9ed34cd6");ctx.restore()
  }
 }else if(map==="pier"){
  for(const [x,y] of [[121,111],[73,160],[1192,621],[92,617],[1250,246],[643,588],[413,588],[878,588]]){
   halo(x,y,57,"#ff8524",.29+Math.sin(t*2.5+x)*.065)
  }
  for(let i=0;i<40;i++){
   const x=(i*219+t*(23+i%6))%1340-35+16*Math.sin(t+i),y=(i*147+t*(30+i%12))%800-24;
   ctx.save();ctx.translate(x,y);ctx.rotate(t*1.4+i);ctx.scale(1,.34+Math.abs(Math.sin(t+i))*.68);
   path([[-6,0],[-4,-3],[0,-4],[6,1],[1,3],[-4,3]],i%3?"#ff9caeeb":"#fff2dbd6");ctx.restore()
  }
  for(let i=0;i<32;i++){
   const v=t*2.1+i*1.13,x=251+(i*191)%749,y=638+i*37%74;
   ctx.globalAlpha=.28+.28*Math.sin(v);
   ctx.fillStyle=i%3?"#ffc77b":"#f49ac6";ctx.fillRect(Math.floor(x+6*Math.sin(v)),y,6+i%11,2)
  }
 }else if(map==="peak"){
  for(const x of [449,640,837]){
   const y=x===640?78:119;
   halo(x,y,64,"#5eeaff",.4+.12*Math.cos(t*4+x));
   for(let i=0;i<7;i++){
    const s=(i*.391+t*.78)%1;
    ctx.globalAlpha=1-s;ctx.fillStyle="#c3ffff";
    ctx.fillRect(x+Math.floor(Math.sin(t*5+i)*12-s*27),Math.floor(y-s*61),3,4)
   }
   ctx.globalAlpha=1
  }
  for(let i=0;i<27;i++){
   const x=1450-((t*(151+i*5)+i*173)%1580),y=(i*183+t*13)%820-15;
   path([[x,y],[x-23-i%8,y+2]],"#d9f2ff51",1.5)
  }
  const glow=Math.pow(Math.max(0,Math.cos(t*.98)),18);
  if(glow>.01)halo(635,42,410,"#abdbff",glow*.45)
 }else leaves(t);
 ctx.restore()
}
function drawHero(o,idx,face){
 const id=o.school;
 let img,n,x;
 if(id===0){
  n=idx===0?91:111;x=[.59,.55,.55,.55,.54,.45,.51][idx];
  img=frames["p"+idx]
 }else{
  const pose=o.dash>0||o.kind==="ghost"?"runA":o.swing>0||o.guard>0?"strike":o.move?Math.floor(o.walk)%2?"runA":"runB":"idle";
  const [size,root]={
   idle:[[94,.59],[96,.55],[97,.55]],
   runA:[[106,.56],[107,.55],[114,.56]],
   runB:[[90,.57],[92,.53],[94,.54]],
   strike:[[92,.5],[103,.41],[108,.42]]
  }[pose][id-1];
  n=size;x=root;img=frames[pose+id]
 }
 ctx.save();ctx.translate(Math.round(o.x),Math.round(o.y));ctx.scale(face,1);
 ctx.drawImage(img,Math.round(-n*x),-Math.round(n*.953),n,n);
 ctx.restore()
}
function airborne(t){return t===1||t===3||t===6||t===8}
function drawMonster(e,alpha=1){
 const dragon=e.t===6&&e.rage;
 const attacking=e.wind>0||e.dash>0||e.pose>0;
 const f=frames[dragon?"dragon":(e.t<6&&attacking?"a":"m")+e.t];
 const air=airborne(e.t),n=Math.round(e.size);
 const rise=(air?9:0)+(reduced.matches||e.wind?0:Math.abs(Math.sin(e.walk))*(air?6:3));
 const x=-Math.round(n*(e.t===6?.44:e.t===5?.45:.5));
 const y=-Math.round(n*(e.t===6?(dragon?.997:.797):.953));
 ctx.save();ctx.translate(Math.round(e.x),Math.round(e.y-rise));ctx.scale(-e.face,1);ctx.globalAlpha*=alpha;
 if(e.transform>0&&!reduced.matches)halo(0,-n*.41,n*.75,"#ffc973",e.transform);
 ctx.drawImage(f.img,x,y,n,n);
 if(e.flash>0||e.transform>0){
  ctx.globalAlpha*=e.flash>0?.7:e.transform*.72;ctx.drawImage(f.white,x,y,n,n)
 }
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
   if(p.school===0&&p.guard>.24)blade(p.x+28*p.face,p.y-43,-PI/2,74,c);
  }
  if(p.vow>0){
   ctx.save();ctx.translate(p.x,p.y-41);
   const c="#ffcd74",r=56;
   halo(0,0,72,c,.37);
   ellipse(0,0,r,r,"#ffbf5770",false,3);
   ctx.beginPath();ctx.arc(0,0,r,-PI/2,-PI/2+TAU*p.vow/4);
   ctx.strokeStyle="#fff1bc";ctx.lineWidth=4;ctx.stroke();
   for(let j=0;j<12;j++){
    const a=j*PI/6+(reduced.matches?0:g.time);
    ellipse(Math.cos(a)*65,Math.sin(a)*65,4,4,c)
   }
   ctx.restore()
  }
  if(p.school===0&&p.astra>0)for(let j=0;j<9;j++){
   const a=j*TAU/9+g.time*3;
   blade(p.x+Math.cos(a)*85,p.y-48+Math.sin(a)*37,a-.5,65,"#ffdd84")
  }
  path([[p.x-8,p.y-96],[p.x,p.y-88],[p.x+8,p.y-96]],'#99ffe6');
  path([[p.x-8,p.y-96],[p.x,p.y-88],[p.x+8,p.y-96]],'#06242e',1);
  return
 }
 if(u.seals){
  for(let j=0;j<u.seals;j++)charm(u.x-u.r-10,u.y-25-17*j,-.25,14)
 }
 drawMonster(u,u.spawn?clamp(1-u.spawn/(u.boss?.98:.48),.12,1):1);
 if(!u.boss&&!u.spawn){
  const y=Math.round(u.y-u.size*.9-(airborne(u.t)?23:10)),w=u.elite?68:46,x=Math.round(u.x-w/2);
  ctx.fillStyle="#100f14";ctx.fillRect(x-1,y-1,w+2,6);
  ctx.fillStyle=u.elite?"#ffce72":"#ff6961";ctx.fillRect(x,y,Math.ceil(w*u.hp/u.max),4);
  if(u.elite)label("异化 · "+beasts[u.t].name,u.x,y-13,15,"#ffdb87","KaiTi,serif")
 }
}
function danger(e,hot){
 const o=e.dash?e:e.origin,k=e.dash?1:1-e.wind/e.windFull;
 const c=hot?"#ffdf76":"#ff6450";
 if(e.move==="slam"){
  indicator(o,e.len,k,c);
  for(let j=0;j<e.orbs;j++){
   const q=shift(o,TAU*j/e.orbs+.26,e.len);
   ellipse(q.x,q.y,7,7,"#741616");ellipse(q.x,q.y,5,5,c)
  }
 }
 if(e.move==="beam"||e.move==="rush")for(const dir of e.rays){
  const len=e.dash?e.len*e.dash/DASH:e.len;
  ctx.save();ctx.translate(o.x,o.y);ctx.rotate(dir);
  ctx.lineCap="round";path([[0,0],[len,0]],c+"49",e.w*2);
  ctx.beginPath();ctx.roundRect(-e.w,-e.w,len+2*e.w,2*e.w,e.w);
  ctx.strokeStyle=c;ctx.lineWidth=hot?3:2;ctx.stroke();
  path([[0,0],[len*k,0]],c,3);
  for(let x=48;x<len-12;x+=62)path([[x-7,-6],[x,0],[x-7,6]],c,2);
  ctx.restore()
 }
 if(e.move==="shots"){
  for(const dir of e.rays){
   const q=shift(o,dir,115);
   path([[o.x,o.y-20],[q.x,q.y-20]],c+"d9",2.5)
  }
 }
}
// Closing marks belong to the attacker. The two gold arcs belong to the player.
function tell(e,hot){
 const c=hot?"#ffdf77":"#ff7458",k=e.wind/e.windFull;
 const y=Math.max(98,e.y-e.size*(e.t===6&&!e.rage?.8:.95)-(airborne(e.t)?35:22)-(e.elite?20:0));
 ctx.save();ctx.translate(Math.round(e.x),Math.round(y));
 const gap=5+Math.round(k*10);
 for(const sign of [-1,1]){
  ctx.save();ctx.scale(sign,1);
  path([[gap+9,-8],[gap-1,0],[gap+9,8]],"#331714",6);
  path([[gap+9,-8],[gap-1,0],[gap+9,8]],c,3);ctx.restore()
 }
 path([[0,-11],[4,-1],[0,10],[-4,-1]],"#381910");
 path([[0,-9],[2,-1],[0,8],[-2,-1]],hot?"#fff8da":c);ctx.restore()
}
function parryCue(p){
 ctx.save();ctx.translate(p.x,p.y-39);
 for(const sign of [-1,1]){
  ctx.save();ctx.scale(sign,1);
  const arc=[[26,-38],[39,-31],[49,-15],[53,0],[49,16],[39,31],[26,38]];
  path(arc,"#382015",8);path(arc,"#ffbc42",5);path(arc,"#fffad2",2.5);
  path([[58,-9],[66,0],[58,9]],"#432613",6);path([[58,-9],[66,0],[58,9]],"#ffe576",3);
  ctx.restore()
 }
 ctx.restore()
}
function indicator(o,r,k,c){
 ellipse(o.x,o.y,r,r,c+"32");ellipse(o.x,o.y,r,r,c,false,2);
 ellipse(o.x,o.y,r*k,r*k,c+"43");ellipse(o.x,o.y,r*k,r*k,c,false,2.5)
}
function charm(x,y,a,h){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.rotate(a);ctx.scale(h/24,h/24);
 ctx.fillStyle="#290f30";ctx.fillRect(-8,-14,16,28);
 ctx.fillStyle="#ffdf73";ctx.fillRect(-6,-12,12,24);
 path([[-3,-8],[3,-8],[-3,0],[2,0],[-2,8]],"#b02e24",2.5);
 ctx.restore()
}
function arrow(s,y){
 const n=s.sun?2.9:1,c=s.sun||longShot(s)?"#ffd066":"#90ffb6";
 ctx.save();ctx.translate(s.x,y);ctx.rotate(s.a);ctx.scale(n,n);
 if(s.sun)halo(0,0,38,c,.75);
 else if(longShot(s))halo(0,0,25,c,.55);
 path([[-61,0],[-6,-5],[13,0],[-6,5]],c+"55");
 path([[-39,0],[6,0]],"#35231e",4);
 path([[-39,0],[6,0]],"#fff7cd",2);
 path([[-34,-5],[-27,0],[-34,5],[-40,5],[-34,0],[-40,-5]],c);
 path([[14,0],[-3,-7],[0,0],[-3,7]],c);path([[12,0],[-1,-2],[0,2]],"#fffeeb");
 ctx.restore()
}
function magicCircle(z,time,hot){
 const p=z.life/z.full,c=z.color;
 if(z.type==="danger"){indicator(z,z.r,1-p,hot?"#ffdd7b":z.color);return}
 ctx.save();ctx.translate(z.x,z.y);
 if(z.type==="thunder"){
  const spin=reduced.matches?0:time*.48;
  ellipse(0,0,z.r,z.r,"#7c51ba3c");
  ellipse(0,0,z.r,z.r,z.color,false,3);
  ellipse(0,0,z.r-19,z.r-19,"#ffeeada3",false,2);
  ctx.rotate(spin);
  for(let i=0;i<8;i++){
   ctx.rotate(PI/4);
   path([[z.r*.54,-z.r*.54],[z.r*.77,0],[z.r*.54,z.r*.54]],"#e6adffb9",2);
   charm(z.r-10,0,PI/2,30)
  }
  ctx.restore();return
 }
 ctx.rotate(time*1.6);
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
  case 'counter':{
   ctx.translate(0,-28);ctx.rotate(f.a);
   const h=reduced.matches?.42:Math.sqrt(k);
   halo(0,0,78,c,.62*(1-k));
   ctx.save();ctx.rotate(-1.07);
   const len=54+74*h;
   path([[-len,0],[-8,-7],[len,0],[5,6]],"#f8a339");
   path([[-len*.93,0],[-6,-4],[len*.97,0],[8,3]],"#fffce0");ctx.restore();
   if(!reduced.matches)for(let j=0;j<13;j++){
    const a=(j%2?.72:-1.22)+Math.sin(j*37)*.44,d=(27+(j*37)%94)*h;
    const x=d*Math.cos(a),y=d*Math.sin(a)+26*k*k;
    path([[x,y],[x-11*Math.cos(a),y-11*Math.sin(a)]],j%3?c:"#fffce2",j%2?2:4)
   }
   break
  }
  case 'spark':case 'shards':
   if(reduced.matches)break;
   ctx.translate(0,-24);
   for(let j=0;j<r;j++){
    const a=f.a+Math.sin(j*13.3)*1.24,d=(12+((j*127)%47))*Math.sqrt(k)*(r>12?1.32:1);
    const x=d*Math.cos(a),y=d*Math.sin(a)+k*k*23;
    ctx.fillStyle=j%3?c:"#fff7e2";ctx.fillRect(Math.round(x),Math.round(y),3+j%3,2+j%2)
   }break;
  case 'impact':
   ellipse(0,0,r,r,c+"29");
   ellipse(0,0,r*(.74+.26*k),r*(.74+.26*k),c,false,6-4*k);
   ellipse(0,0,r*(.57+.38*k),r*(.57+.38*k),"#fff2d1",false,2);break;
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
  case 'palm':{
   ctx.translate(0,-35);ctx.rotate(f.a);
   const x=22+r*(.28+.56*k);
   path([[10,-9],[x,-17],[x+10,0],[x,17],[10,9]],c+"55");
   for(let i=0;i<3;i++){
    const v=x-i*14;
    path([[v-16,-25],[v,-11],[v+4,0],[v,11],[v-16,25]],i?c:"#fff2b3",5-i)
   }
   break
  }
  case 'sun':{
   ctx.translate(0,-25);ctx.rotate(f.a);
   const len=Math.min(r,k*r*1.17);
   for(const side of [-1,1]){
    path([[0,0],[len*.23,side*41],[len,0]],c+"66");
    path([[0,side*18],[len,0]],"#fff2c2",5*(1-k))
   }
   break
  }
  case 'rain':blade(23*(1-k),-24-128*(1-k),1.84,140,c);break;
  case 'beam':{
   const width=f.w*(1-.8*k);
   ctx.rotate(f.a);ctx.lineCap="round";
   path([[0,0],[r,0]],c+"63",width*2);
   for(const side of [-1,1]){
    const rim=Array.from({length:17},(_,j)=>[r*j/16,side*width*(.66+.17*Math.sin(71*j+k*13))]);
    path(rim,c,Math.max(2,width*.26));
    path(rim,"#fff4d6",1.6)
   }
   path([[0,0],[r,0]],"#fff1cd",width*.36);break
  }
 }
 ctx.restore()
}
const floorFX=new Set(["ghost","death","spawn","trail","impact","beam","nova"]);
function drawBattle(g){
 const p=g.p,t=g.time;
 ctx.imageSmoothingEnabled=false;
 ctx.save();
 if(!reduced.matches&&g.shake>0)ctx.translate(Math.round(Math.sin(76*t)*g.shake),Math.round(Math.cos(99*t)*g.shake*.68));
 ctx.drawImage(art[g.map],0,0,1280,720);ctx.fillStyle="#00101c24";ctx.fillRect(0,0,1280,720);
 weather(g.map,t);
 if(p.astra&&p.school===0) {ctx.fillStyle='#020e2670';ctx.fillRect(0,0,1280,720)}
 const available=p.parryCd<=0&&p.dash<=0;
 let ready=false;
 for(const z of g.zones){
  const hot=available&&threat(z,p);
  magicCircle(z,t,hot);if(hot)ready=true
 }
 for(const e of g.foes){
  if(e.wind||e.dash){
   const hot=available&&threat(e,p);
   danger(e,hot);
   if(hot)ready=true
  }
  if(e.guard&&e.guard.hp>0){
   path([[e.x,e.y-18],[e.guard.x,e.guard.y-18]],"#ffe39199",2);
   ellipse(e.x,e.y,e.r*1.14,e.r*.63,"#ffe39bad",false,2)
  }
 }
 const actors=[p,...g.foes].sort(depth);
 for(const o of actors){
  const w=o.r*(o.player?1.58:1.27);
  ellipse(o.x,o.y,w,w*.38,'#00131b76');
  if(o.player)ellipse(o.x,o.y,w+3,w*.45,"#83ffdc",false,2)
 }
 for(const f of g.fx)if(floorFX.has(f.kind))fx(f);
 for(const e of actors){
  const overlaps=!e.player&&e.y>=p.y&&e.y-p.y<e.size*.86&&Math.abs(e.x-p.x)<e.size*.42+19;
  if(overlaps){ctx.save();ctx.globalAlpha=.52}
  character(e,g);
  if(overlaps)ctx.restore()
 }
 for(const e of g.foes)if(e.wind)tell(e,available&&threat(e,p));
 for(const s of g.shots){
  const close=available&&s.hostile&&threat(s,p);
  if(close)ready=true;
  const y=s.y-20,c=close?"#ffe389":s.color;
  if(s.charm){charm(s.x,y-10,s.a+.58,25);continue}
  if(s.arrow){arrow(s,y-12);continue}
  if(s.blade){blade(s.x,y,s.a,62,c);continue}
  const v=shift(s,s.a,-s.r*3.9);
  path([[s.x,y],[v.x,v.y-20]],c+"88",s.r);
  halo(s.x,y,32,c,.7);ellipse(s.x,y,s.r+2,s.r+2,s.hostile?"#621d1d":"#113840");ellipse(s.x,y,s.r,s.r,c);ellipse(s.x,y,s.r*.48,s.r*.48,"#fff7dc");
  if(s.hostile)ellipse(s.x,s.y,8,3,'#421b1b80')
 }
 for(const f of g.fx)if(!floorFX.has(f.kind)&&f.kind!=='num')fx(f);
 for(const f of g.fx)if(f.kind==='num')fx(f);
 if(ready)parryCue(p);
 if(p.flash){ctx.save();ctx.globalAlpha=p.flash*1.95;ctx.strokeStyle='#ff442b';ctx.lineWidth=26;ctx.strokeRect(0,0,1280,720);ctx.restore()}
 ctx.restore();
 return ready
}


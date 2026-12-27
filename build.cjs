const fs=require('fs');
const path=require('path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replace(/^\uFEFF/,'');
const embed=(file,type='image/png')=>'data:'+type+';base64,'+fs.readFileSync(path.join(__dirname,file)).toString('base64');
const data={title:embed('title/background.png'),p0:embed('idle/clean.png'),m6:embed('boss/clean.png'),music:embed('music.mp3','audio/mpeg')};
const arenas=require('./arenas.cjs');
for(const name of Object.keys(arenas))data[name]=embed(name+'/background.png');
data.dragon=embed('boss/ascended.png');
for(let id=1;id<=3;id++)for(const pose of ["idle","runA","runB","strike"]){
 data[pose+id]=embed("heroes/"+pose+id+".png");
}
for(let i=1;i<=6;i++){
 data['m'+(6+i)]=embed('extra/sheet-'+i+'.png');data['a'+(i-1)]=embed('attack/sheet-'+i+'.png');
 data['m'+(i-1)]=embed('cast/sheet-'+i+'.png');data['p'+i]=embed('run/sheet-'+i+'.png');
}
const result=read('index.tpl').replace('/*CSS*/',()=>read('style.css')).replace('/*ASSETS*/',()=>'const ARENAS='+JSON.stringify(arenas)+';\nconst DATA='+JSON.stringify(data)+';').replace('/*ENGINE*/',()=>read('battle.js')).replace('/*PAINT*/',()=>read('paint.js')).replace('/*BROWSER*/',()=>read('browser.js'));
const dest=process.argv[2]||'噬妖录.html';
fs.writeFileSync(dest,result);
console.log(dest,fs.statSync(dest).size);


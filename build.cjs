const fs=require('fs');
const path=require('path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8').replace(/^\uFEFF/,'');
const embed=(file,type='image/png')=>'data:'+type+';base64,'+fs.readFileSync(path.join(__dirname,file)).toString('base64');
const data={title:embed('title/background.png'),map:embed('ground/background.png'),p0:embed('idle/clean.png'),m6:embed('boss/clean.png'),music:embed('music.mp3','audio/mpeg')};
for(let i=1;i<=6;i++){
 data['m'+(i-1)]=embed('cast/sheet-'+i+'.png');data['p'+i]=embed('run/sheet-'+i+'.png');
}
const map=JSON.parse(read("ground/arena.json"));
const result=read('index.tpl').replace('/*CSS*/',()=>read('style.css')).replace('/*ASSETS*/',()=>'const MAP='+JSON.stringify(map)+';\nconst DATA='+JSON.stringify(data)+';').replace('/*ENGINE*/',()=>read('battle.js')).replace('/*PAINT*/',()=>read('paint.js')).replace('/*BROWSER*/',()=>read('browser.js'));
const dest=process.argv[2]||'噬妖录.html';
fs.writeFileSync(dest,result);
console.log(dest,fs.statSync(dest).size);


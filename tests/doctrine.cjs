const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),url=require('url');
(async()=>{
const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']});
try{
const p=await b.newPage({viewport:{width:1366,height:768}}),errs=[];
p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});
await p.goto(url.pathToFileURL(path.resolve('Jugar.html')).href);
await p.click('#start');
await p.evaluate(()=>{
 cam={x:600,y:400,z:4};clampCam();tactical=false;
 for(let [id,x] of [[3,520],[1,500],[15,657],[16,686]]){
 let u=battle.units[id];u.x=x;u.y=400;battle.slots(u,true)}
 select([battle.units[1],battle.units[3]]);
});
await p.waitForTimeout(300);
async function right(i,flag){
 let pos=await p.evaluate(([i,flag])=>{let u=battle.units[i],pt=screen(flag?{x:u.x,y:u.y-26}:u.squad[7]),rect=cv.getBoundingClientRect();return [pt.x+rect.left,pt.y+rect.top]},[i,flag]);
 await p.mouse.click(...pos,{button:'right'});
 console.log(i,flag,await p.evaluate(()=>selected.map(u=>u.focus)));
 assert.deepEqual(await p.evaluate(()=>selected.map(u=>u.focus)),[i])
}
await p.evaluate(()=>{let v=battle.units[15];for(let f of v.squad.slice(0,v.total-retreatLimit(v)))battle.wound(v,f,200,0,0);select([battle.units[3]]);updateUI()});
await p.keyboard.press('m');assert(await p.evaluate(()=>selected[0].mode===1));
await p.click('#weaponMode');assert(await p.evaluate(()=>selected[0].mode===2));
await p.keyboard.press('m');assert(await p.evaluate(()=>selected[0].mode===0));
await right(15,true);
assert(await p.evaluate(()=>battle.units[15].flee));
await p.evaluate(()=>{deploy=false;paused=true;battle.step()});
await p.click('#saveGame');await p.click('#restart');await p.click('#exit');await p.click('#loadGame');
assert(await p.evaluate(()=>battle.units[3].focus===15&&battle.units[15].flee));
let score=await p.evaluate(()=>{
 let log=[],result=[],old=tone;tone=(bus,hz,time,vol,wait,type)=>{log.push({hz,type,vol})};
 paused=false;nextScan=Infinity;
 for(let level of [0,.9]){
  log=[];intensity=level;beat=0;
  for(let i=0;i<256;i++){beatAt=0;music()}
  result.push([log.length,[...new Set(log.map(x=>x.type))],log.every(x=>isFinite(x.hz)&&x.vol>=0)])
 }
 paused=true;tone=old;return result
});
console.log(score);assert(score[1][0]>score[0][0]&&score[1][1].includes('choir')&&score[0][1].includes('reed')&&score.every(x=>x[2]));
assert.deepEqual(errs,[]);console.log('PASS M, button, pursuit, save/load, 32 bars')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
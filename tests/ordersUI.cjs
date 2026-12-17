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
 assert.deepEqual(await p.evaluate(()=>selected.map(u=>u.focus)),[i,i])
}
await right(15,false);await right(16,true);
await p.click('#stop');assert(await p.evaluate(()=>selected.every(u=>u.focus==null)));
await right(15,true);
await p.evaluate(()=>{deploy=false;paused=true;battle.step()});
await p.click('#saveGame');await p.click('#restart');await p.click('#exit');await p.click('#loadGame');
assert(await p.evaluate(()=>battle.units[1].focus===15&&battle.units[3].focus===15));
assert.deepEqual(errs,[]);console.log('PASS bodies, banners, two companies, stop, change and save/load')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
const {chromium}=require('playwright'),path=require('path'),url=require('url'),assert=require('assert');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']});try{
const p=await b.newPage({viewport:{width:1366,height:768}}),errs=[];
p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});p.setDefaultTimeout(30000);await p.goto(url.pathToFileURL(path.resolve('Jugar.html')).href);await p.waitForTimeout(300);
async function shot(s){await p.screenshot({path:path.join(process.env.TEMP,'vado46'+s+'.png')})}
console.log(await b.version());await shot('home');
for(const [width,height] of [[1280,720],[1920,1080],[1366,768]]){
 await p.setViewportSize({width,height});await p.click('#labOpen');await p.fill('#seed','7031');await p.selectOption('#house1','0');await shot('form');await p.click('#launch');
 assert(await p.evaluate(()=>paused&&battle.units.every(u=>u.squad.length===30)));
 await p.click('#nextStep');assert(await p.evaluate(()=>battle.tick===1));await p.keyboard.press('.');assert(await p.evaluate(()=>battle.tick===2));
 await p.click('#reverse');assert(await p.evaluate(()=>battle.tick===0));
 await p.selectOption('#density','1');await p.click('#repeatLab');
 await p.evaluate(()=>{while(battle.tick<144)battle.step();cam.z=6.8;clampCam()});await p.waitForTimeout(230);await p.evaluate(()=>{let f=battle.units[0].squad.find(f=>f.life>0);pointer=screen(f)});await p.waitForTimeout(240);assert((await p.textContent('#unitRead')).includes('Salud'));await shot('lab');await p.keyboard.press('b');await p.waitForTimeout(150);await shot('terrain');assert(await p.evaluate(()=>mapDetail));await p.keyboard.press('b');
 await p.click('#labBar summary');await p.check('#layer0');await p.check('#layer1');await shot('contacts');await p.uncheck('#layer0');await p.uncheck('#layer1');await p.click('#labBar summary');
 let [file]=await Promise.all([p.waitForEvent('download'),p.click('#exportLab')]);assert(file.suggestedFilename().endsWith('.json'));
 await p.click('#labEdit');await p.click('#cancelLab');
 await p.evaluate(()=>{while(battle.over===null)battle.step();win()});await p.click('#leaveLab');
 console.log('Laboratory PASS',width,height)
}await p.click('#drill');await p.keyboard.press('Space');
await p.evaluate(()=>{paused=true;while(battle.tick<32)battle.step()});await p.waitForTimeout(200);await shot('arrows');
await p.keyboard.press('c');assert(await p.evaluate(()=>cam.z===4.15));await p.click('[data-id="0"]');await p.click('#auto');await p.click('#aim');let z=await p.evaluate(()=>screen({x:600,y:394}));await p.mouse.click(z.x,z.y+64);assert(await p.evaluate(()=>battle.units[0].aim!==null&&battle.units[0].auto===false));
await p.evaluate(()=>{while(battle.tick<94)battle.step();cam.z=6.8});await p.waitForTimeout(250);await shot('contact');
await p.evaluate(()=>{while(battle.over===null)battle.step();win()});await p.click('#again');await p.click('#restart');await p.click('#exit');console.log('Bridge / aiming / restart PASS');
await p.click('[data-f="2"]');await p.click('#custom');await p.click('#accept');await p.click('#start');await p.waitForTimeout(300);await shot('play');await p.evaluate(()=>{cam={x:90,y:400,z:4.5};clampCam()});await p.waitForTimeout(200);await shot('camp');await p.evaluate(()=>{cam={x:600,y:400,z:1};clampCam()})
await p.click('[data-id="0"]');let v=await p.evaluate(()=>screen(sites[0]));await p.mouse.click(v.x,v.y+64,{button:'right'});await p.keyboard.press('Space');await p.waitForTimeout(900);
console.log(await p.evaluate(()=>[battle.t,selected.length,battle.units[0].goal,paused]));assert(await p.evaluate(()=>battle.t>0&&!!battle.units[0].goal));await p.keyboard.press('Space');await p.keyboard.press('f');await p.waitForTimeout(200);await shot('zoom');
await p.click('#saveGame');const saved=await p.evaluate(()=>battle.tick);await p.click('#restart');await p.click('#exit');await p.click('#loadGame');assert(await p.evaluate(t=>battle.tick===t&&paused,saved));console.log('Save/load PASS');
await p.click('#help');await p.click('#back');await p.click('#restart');await p.click('#exit');
await p.setViewportSize({width:1280,height:720});await p.click('#start');await p.evaluate(()=>{while(battle.over===null)battle.step(true);win()});await p.click('#again');assert(await p.evaluate(()=>battle.t===0&&battle.over===null));await p.setViewportSize({width:1920,height:1080});await p.keyboard.press('Space');
console.log('Frame timing',await p.evaluate(async()=>{let ts=[];await new Promise(res=>{function sample(t){ts.push(t);if(t-ts[0]>=3000)res();else requestAnimationFrame(sample)}requestAnimationFrame(sample)});let a=ts.slice(1).map((t,i)=>t-ts[i]).sort((x,y)=>x-y);return {fps:Math.round(1000*a.length/(ts.at(-1)-ts[0])),p95:a[Math.floor(a.length*.95)],n:a.length}}));assert.deepEqual(errs,[]);console.log('PASS')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
const {chromium}=require('playwright'),path=require('path'),url=require('url'),assert=require('assert');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']});try{
const p=await b.newPage({viewport:{width:1366,height:768}}),errs=[];
p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});p.setDefaultTimeout(30000);await p.goto(url.pathToFileURL(path.resolve('Jugar.html')).href);await p.waitForTimeout(300);
async function shot(s){await p.screenshot({path:path.join(process.env.TEMP,'vado48'+s+'.png')})}
console.log(await b.version());await shot('home');

await p.click('#start');
assert.equal(await p.locator('#deck button').count(),14);
for(const i of [2,3,7,9]){
 await p.click('#deck [data-id="'+i+'"]');await p.keyboard.press('g');await p.waitForTimeout(250);
 assert(await p.evaluate(i=>{const u=selected[0],f=u.squad[u.officer];return u.id===i&&f.captain&&dist(cam,f)<.1&&pickTroop(f)===u},i));
 await shot('cap'+i)
}
await p.evaluate(()=>{const u=selected[0];battle.wound(u,u.squad[u.officer],200,0,0);updateUI()});
await p.click('#saveGame');await p.reload();await p.click('#loadGame');await p.click('#deck [data-id="9"]');
assert(await p.evaluate(()=>selected[0].squad[selected[0].officer].life<=0));
await p.reload();await p.click('#labOpen');await p.selectOption('#class0','3');await p.fill('#n0','60');await p.fill('#n1','60');await p.click('#launch');
await p.keyboard.press('g');await p.waitForTimeout(300);assert(await p.evaluate(()=>battle.units.every(u=>u.count===60&&u.squad[u.officer].captain)));assert.deepEqual(errs,[]);console.log('PASS')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
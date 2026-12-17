const {chromium}=require('playwright'),path=require('path'),url=require('url'),assert=require('node:assert/strict');
(async()=>{let b=await chromium.launch({channel:'chrome',headless:true});try{
let p=await b.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url.pathToFileURL(path.resolve('Jugar.html')).href);
await p.click('#labOpen');await p.click('#launch');
let samples=await p.evaluate(()=>{
 let result=[];for(let n of [0,4,16,40,60]){
  let a=battle.units.flatMap(u=>u.squad);a.forEach((f,i)=>f.duel=i<n?1:0);let k=battleCount(battle);result.push([k,scoreLevel(k)])
 }battle.units.flatMap(u=>u.squad).forEach(f=>f.duel=0);return result
});
console.log(samples);assert.deepEqual(samples.map(x=>x[0]),[0,4,16,40,60]);assert(samples.every((x,i)=>!i||x[1]>samples[i-1][1]));
await p.evaluate(()=>{let cfg=battle.lab;cfg.teams.forEach(t=>{t.k=3;t.n=40});launchLab(cfg);while(battle.tick<18)battle.step()});
let full=await p.evaluate(()=>[battleCount(battle),battle.shots.length]);assert.deepEqual(full,[80,80]);console.log('Live volleys',full);
await p.evaluate(()=>{let cfg=battle.lab;cfg.teams.forEach(t=>{t.k=1;t.n=30});launchLab(cfg)});
await p.click('#mixer summary');await p.click('#pause');
await p.evaluate(()=>{while(battle.tick<134)battle.step();window.ana=ac.createAnalyser();mix.limit.connect(ana);window.peak=()=>{let x=new Float32Array(ana.fftSize);ana.getFloatTimeDomainData(x);return Math.max(...x.map(Math.abs))}});
await p.waitForTimeout(1400);
let info=await p.evaluate(()=>({i:intensity,n:combatants,peak:peak(),voices:voiceCount,state:ac.state}));console.log(info);assert(info.peak>0&&info.peak<1&&info.i>0);
await p.evaluate(()=>{for(let id of ['musicGain','fxGain']){$(id).value=0;$(id).dispatchEvent(new Event('input'))}});
await p.waitForTimeout(900);assert(await p.evaluate(()=>peak()<.001));
await p.click('#audio');await p.waitForTimeout(160);assert(await p.evaluate(()=>!noise&&mix.master.gain.value<.001));
assert.deepEqual(errors,[]);console.log('PASS music, active units, output and mute')
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
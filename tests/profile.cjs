const {chromium}=require('playwright'),path=require('path'),url=require('url');
(async()=>{let browser=await chromium.launch({channel:'chrome',headless:true});try{
 let p=await browser.newPage({viewport:{width:1366,height:768}});
 await p.goto(url.pathToFileURL(path.resolve('Jugar.html')).href);
 console.log(browser.version(),process.version,'1366x768',require('os').cpus()[0].model);
 p.on('console',x=>console.log(x.text()));
 await p.evaluate(async mode=>{
   noise=false;
   for(let n of [500,1000,2000])for(let zoom of [1,6.8])for(let rate of [1,4]){
    if(mode==="default"&&(n!==500||zoom!==1||rate!==1))continue;
    launchLab({teams:[0,1].map(house=>({house,k:1,n:30,energy:100})),seconds:2000,offset:72,form:2,density:1,seed:7031});
    let temp=battle.units;
    battle.units=Array.from({length:Math.ceil(n/25)},(_,i)=>{
     let s=i%2;return {...temp[s],id:i,x:600+(s?1:-1)*(70+(Math.floor(i/2)%5)*91),y:51+Math.floor(i/10)*94,size:25,orderIds:null,path:[],goal:null,manual:true}
    });
    battle.initCombat();selected=[];cam.z=zoom;clampCam();speed=rate;
    let costs=[],original=battle.step; battle.step=function(){let begin=performance.now();original.call(this);costs.push(performance.now()-begin)};
    for(let u of battle.units)battle.order(u,{x:600,y:400});
    paused=false;
    const raf=()=>new Promise(r=>requestAnimationFrame(r));
    const pct=(a,q)=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length*q)];
    let start=performance.now();while(performance.now()-start<(mode==='sample'?1500:10000))await raf();
    for(let rep=0;rep<3;rep++){
     costs=[];let frames=[],s=battle.tick,t=await raf(),prev=t;
     while(prev-t<(mode==='sample'?5000:60000)){let now=await raf();frames.push(now-prev);prev=now}
     console.log(JSON.stringify({n,zoom,rate,rep,ms:prev-t,stepP95:pct(costs,.95),frameP50:pct(frames,.5),frameP95:pct(frames,.95),heap:performance.memory?.usedJSHeapSize,steps:battle.tick-s,delayMs:(prev-t)*rate-(battle.tick-s)*50}))
    }
   }
 },process.argv.includes('--full')?'full':process.argv.includes('--sample')?'sample':'default')
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
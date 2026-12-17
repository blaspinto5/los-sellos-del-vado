const {chromium}=require('playwright'),path=require('path'),url=require('url'),assert=require('assert');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-networking']});try{
const p=await b.newPage({viewport:{width:1366,height:768}}),errs=[];
p.on('pageerror',e=>{errs.push(e.message);console.log(e.message)});p.setDefaultTimeout(30000);await p.goto(url.pathToFileURL(path.resolve('Jugar.html')).href);await p.waitForTimeout(300);
async function shot(s){await p.screenshot({path:path.join(process.env.TEMP,'vado48'+s+'.png')})}
await p.click('#start');
const data=await p.evaluate(()=>{
 const measures=[];let peak=0,contact=0;for(let i=0;i<900;i++){
  let start=performance.now();battle.step(true);let elapsed=performance.now()-start;
  let engaged=battle.units.reduce((n,u)=>n+(u.eng?u.count:0),0);
  if(engaged)contact++;peak=Math.max(peak,engaged);
  if(i>=60)measures.push(elapsed)
 }
 measures.sort((a,b)=>a-b);
 return {seconds:battle.t,peak,contact,median:measures[420],p95:measures[798],max:measures.at(-1),over50:measures.filter(t=>t>50).length}
});
console.log(data);assert(data.contact>0);assert.deepEqual(errs,[])
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
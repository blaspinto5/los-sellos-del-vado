const {Battle,army,dist,river,fort}=require(process.argv.includes('--old')?'../../Vado_0.4.6/src/sim':'../src/sim');
const assert=require('node:assert/strict'),{execFile}=require('node:child_process');
if(!process.argv.includes('--case')){
 const rows=[];let next=0;
 function run(){
  if(next>=6)return;
  execFile(process.execPath,[__filename,...process.argv.slice(2),'--case',String(next++)],(err,out)=>{
   if(err)throw err;let row=JSON.parse(out);rows.push(row);console.log(out.trim());run();
   if(rows.length===6){
    let totals={};for(let k of ['march','slow','legacy','bodies','stalled','lag','long','invalid','episodes'])totals[k]=rows.reduce((a,b)=>a+b[k],0);
    console.log(JSON.stringify({...totals,max:Math.max(...rows.map(x=>x.max)),slowPerMin:60*totals.slow/totals.march,stalledPerMin:60*totals.stalled/totals.bodies,lagPct:100*totals.lag/totals.bodies}))
   }
  })
 }
 for(let i=0;i<3;i++)run()
}else{
 let id=+process.argv.at(-1),b=new Battle(id%2,1-id%2,army,1,id>>1,!process.argv.includes('--matched')),last=[],prev=[],streak=[],len=[],worst=[],c={id,march:0,slow:0,legacy:0,bodies:0,stalled:0,lag:0,long:0,max:0,episodes:0,invalid:0,areas:{}};
 while(b.over===null&&b.t<=360){
  b.step(true);if(b.tick%20)continue;
  for(let u of b.units){
   let old=last[u.id],move=u.path.length&&!u.eng&&u.count>0;
   if(!b.valid(u))c.invalid++;
   if(old&&move&&dist(old,u)<1)c.legacy++;
   if(old?.move&&move){
    c.march++;if(dist(old,u)<1)c.slow++;
   }
   last[u.id]={x:u.x,y:u.y,move};
   for(let f of u.squad)if(f.life>0){
    let p=prev[f.uid],gap=Math.hypot(f.x-f.sx,f.y-f.sy),dt=0;
    if(p?.move&&move){
     c.bodies++;if(gap>12)c.lag++;
     if(gap>12&&p.gap>12&&dist(p,f)<1){
      dt=p.dt+1;c.stalled++;if(dt===1)c.episodes++;if(dt===3)c.long++;c.max=Math.max(c.max,dt);
      let area=Math.abs(f.x-river(f.y))<75?'river':dist(f,fort[u.s])<100?'camp':'field';c.areas[area]=(c.areas[area]||0)+1;
      if(dt===4&&worst.length<4)worst.push([b.t,u.id,f.j,...[f.x,f.y,f.sx,f.sy].map(Math.round)])
     }
    }
    prev[f.uid]={x:f.x,y:f.y,gap,move,dt}
   }
  }
 }
 assert.notEqual(b.over,null);assert.equal(c.invalid,0);console.log(JSON.stringify({...c,win:b.over,time:b.t,worst}))
}
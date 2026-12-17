const {Battle,readyCount,retreatLimit,fort,dist,riverFree}=require('../src/sim'),assert=require('node:assert/strict');
for(let side of [0,1])for(let k of [1,3,7,9]){
 const b=new Battle(),u=b.units.find(t=>t.k===k&&t.s===side);
 b.units=[u];u.id=0;b.ai=()=>{};u.x=side?515:685;u.y=400;b.slots(u,true);
 b.take(b.v[1],u);b.order(u,{x:600,y:400});b.order(u,{x:400,y:150},true);
 for(let f of u.squad.slice(0,u.total-retreatLimit(u)))b.wound(u,f,200,0,0);
 assert(u.flee&&!u.q.length&&u.carry<0);let n=u.count;
 b.order(u,{x:600,y:400});assert(u.goal.retreat);
 for(let j=0;j<2400&&u.flee;j++){
 b.step();
 assert(u.squad.filter(f=>f.life>0).every(f=>riverFree(f.x,f.y,f.len,b)))
 }
 console.log(side,k,n,u.count,b.t,u.flee,Math.round(dist(u,fort[side])));
 assert(!u.flee&&u.count>=readyCount(u)&&dist(u,fort[side])<63&&u.h>=48)
}
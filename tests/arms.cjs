const {Battle,dist,swordOut}=require('../src/sim'),assert=require('node:assert/strict');
function setup(k,x,n=24){
 const b=new Battle();b.setupLab({teams:[k,1].map((k,house)=>({house,k,n,energy:100})),seed:7031,seconds:60,offset:x,form:2,density:0});
 for(let u of b.units){b.stop(u);u.manual=true}
 return [b,...b.units]
}
for(let k of [3,4]){
 let [b,u,v]=setup(k,64,28);b.attackUnit(u,v);
 for(let j=0;j<24;j++)b.wound(v,v.squad[j],101,0,0);
 assert(v.flee&&b.targetOf(u)===v&&b.firePoint(u));assert(b.attackUnit(u,v));
 b.slots(v,true);
 for(let f of v.squad)if(f.life>0)f.life=1;
 let f=v.squad[24];
 b.shots=[{owner:u.id,s:u.s,from:0,x0:f.x-60,y0:f.y,x:f.x-3,y:f.y,z:1,tx:f.x,ty:f.y,age:.95,duration:1,arc:1,power:12}];
 b.flight(.05);assert.equal(v.count,3);assert.equal(b.tally[0].hit,1);
 for(let q of v.squad)b.wound(v,q,100,0,0);
 b.track(u);assert(!v.count&&!v.path.length&&u.focus==null&&!b.attackUnit(u,v));
 [b,u,v]=setup(k,15);let start=u.x;b.attackUnit(u,v);for(let i=0;i<36;i++)b.step();assert(b.tally[0].fired===24&&u.x===start);
 [b,u,v]=setup(k,38);b.setMode(u,1);b.attackUnit(u,v);for(let i=0;i<195;i++)b.step();
 console.log('sword',k,b.tally[0].strikes,b.tally[0].fired);assert(b.tally[0].strikes>0&&!b.tally[0].fired&&swordOut(u));
 [b,u,v]=setup(k,15);b.setMode(u,2);start=u.x;b.attackUnit(u,v);for(let i=0;i<90;i++)b.step();assert(u.x<start&&b.tally[0].fired);
 [b,u,v]=setup(k,9);b.attackUnit(u,v);for(let i=0;i<70;i++)b.step();
 assert(b.tally[0].strikes>0&&u.eng&&!u.wind);
 v.x=700;b.slots(v,true);for(let i=0;i<55;i++)b.step();
 assert(!swordOut(u)&&b.tally[0].fired);console.log('PASS retreat and modes',k)
}
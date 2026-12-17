const {Battle,dist}=require('../src/sim'),assert=require('node:assert/strict');
function duel(k,offset=72){
 const b=new Battle();b.setupLab({teams:[k,1].map((k,house)=>({house,k,n:28,energy:100})),seed:7031,seconds:60,offset,form:2,density:0});
 for(let u of b.units){b.stop(u);u.manual=true}
 return [b,...b.units]
}
for(let k of [3,4]){
 let [b,u,v]=duel(k,122);assert(b.attackUnit(u,v));
 for(let j=0;j<620;j++)b.step();
 console.log('approach',k,dist(u,v),b.tally[0].fired);
 assert(b.canAim(u,v)&&b.tally[0].fired>=56);
 b.order(u,{x:530,y:400});assert.equal(u.focus,null);
 [b,u,v]=duel(k,58);u.idle=3;assert(b.attackUnit(u,v));b.step();assert(u.wind);
 v.x+=12;b.slots(v,true);while(!b.shots.length&&b.tick<24)b.step();
 assert.equal(b.shots.length,28);
 assert(b.shots.every(p=>dist({x:p.tx,y:p.ty},v)<=(k===3?18:13)));
 let frozen=b.shots.map(p=>[p.tx,p.ty]);v.x-=40;b.slots(v,true);b.step();assert.deepEqual(frozen,b.shots.map(p=>[p.tx,p.ty]));
 v.flee=true;b.step();assert.equal(u.focus,v.id);v.count=0;b.track(u);assert.equal(u.focus,null);
 [b,u,v]=duel(k,15);assert(b.attackUnit(u,v));for(let i=0;i<120;i++)b.step();
 assert(b.tally[0].fired>=28);
}
let [b,u,v]=duel(1);b.attackUnit(u,v);for(let i=0;i<300;i++)b.step();
assert(b.tally[0].strikes>0);console.log('melee',b.tally[0].strikes);
[b,u,v]=duel(3);let ally={...v,s:0,id:2,squad:v.squad.map(f=>({...f}))};b.units.push(ally);
assert(!b.firePoint(u)&&u.fireWait==='Aliados cerca');assert(b.attackUnit(u,v));assert.equal(b.firePoint(u),v);
b.lab=null;v.x=1150;b.track(u);assert.equal(u.focus,null);assert(!b.attackUnit(u,v));
console.log('PASS too close, recapture range, line of sight, ally, physical flight, retarget and cancel')
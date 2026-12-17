const {Battle}=require('../src/sim'),assert=require('node:assert/strict');
const b=new Battle();b.setupDrill();
let a;
while(!a&&b.tick<150){b.step();a=b.units[1].squad.find(f=>f.attack)}
assert(a);
const clone=()=>Object.assign(new Battle(),JSON.parse(JSON.stringify(b)));
const interrupted=clone(),ac=a.attack,foe=interrupted.units[ac.id].squad[ac.j];
foe.x+=80;interrupted.tick=ac.at;interrupted.clash();assert(interrupted.tally[0].misses>0);
console.log('PASS: target out of reach');
const resumed=clone();
let gap=false,broken=false,guard=false,stun=false;
while(b.over===null){
 b.step();resumed.step();
 for(let u of b.units){
  if(u.broken)broken=true;
  for(let f of u.squad){
   if(f.gap>b.tick&&f.life<=0)gap=true;
   if(f.guard>b.tick)guard=true;
   if(f.stun>b.tick)stun=true;
  }
 }
}
assert.deepEqual(b.tally,resumed.tally);assert.deepEqual(JSON.parse(JSON.stringify(b.units)),JSON.parse(JSON.stringify(resumed.units)));
assert(gap&&broken&&guard&&stun);
console.log('PASS: recovery from mid-swing snapshot, gaps, breaks, blocks and recoil',b.tally);
const m=new Battle();m.setupDrill();
const u=m.units[1],ally=m.units[2];u.eng=true;u.contact=[5];u.shock=11;m.clash();
assert.equal(ally.h,98.5);assert(u.broken>0);assert.equal(u.h,97);
console.log('PASS: adjacent morale');
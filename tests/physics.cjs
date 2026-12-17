'use strict';
const {Battle,dist}=require('../src/sim'),assert=require('node:assert/strict');
function testField(){
 let b=new Battle();b.setupDrill();
 for(let u of b.units){b.stop(u);u.auto=false}
 return b
}
function fly(b,n=80){for(let i=0;i<n;i++)b.flight(.05)}
function totals(b){
 for(let s of [0,1]){
  const r=b.tally[s];
  assert.equal(r.fired,r.ground+r.water+r.friendly+r.hit+b.shots.filter(p=>p.s===s).length)
 }
}
let b=testField(),u=b.units[0],target=b.units[5];
b.volley(u,target);let aim=b.shots.map(p=>[p.tx,p.ty]);
fly(b,4);assert(b.shots.every(p=>p.z>3&&!('target' in p)));
target.y=290;target.x=810;b.slots(target,true);
assert.deepEqual(aim,b.shots.map(p=>[p.tx,p.ty]));
fly(b);totals(b);let hits=b.tally[0].hit;
console.log('Moved target',b.tally[0]);assert.equal(hits,0);
b=testField();b.volley(b.units[0],b.units[5]);fly(b);totals(b);assert(b.tally[0].hit>hits);console.log('Standing target',b.tally[0]);
b=testField();b.volley(b.units[0],b.units[1]);fly(b);totals(b);assert(b.tally[0].friendly>0);
console.log('Friendly collisions',b.tally[0].friendly);
b=testField();b.volley(b.units[0],{x:600,y:300});fly(b);totals(b);assert(b.tally[0].water>0);console.log('Water',b.tally[0].water);
b=testField();b.volley(b.units[0],{x:389,y:299});fly(b);totals(b);assert.equal(b.tally[0].ground,b.units[0].total);
b=testField();b.volley(b.units[0],b.units[5]);fly(b,4);let clone=Object.assign(new Battle(),JSON.parse(JSON.stringify(b)));fly(b);fly(clone);assert.deepEqual(b.tally,clone.tally);
b=testField();u=b.units[0];u.auto=true;b.order(u,{x:349,y:300});for(let n=0;n<50;n++)b.step();assert.equal(b.tally[0].fired,0);
b=new Battle();b.setupDrill();let min=1000,clashes=0;
for(let i=0;i<1200;i++){
 b.step();totals(b);assert(b.units.every(u=>u.count===u.squad.filter(f=>f.life>0).length));if(b.units.some(z=>z.eng))clashes++;
 for(let u of b.units)for(let v of b.units)if(u.count&&v.count&&u.s!==v.s)min=Math.min(min,dist(u,v));
}
assert(clashes>20);assert(min>12);assert(b.tally.every(z=>z.loss>0));assert.equal(b.shots.length+b.tally.reduce((n,r)=>n+r.hit+r.friendly+r.ground+r.water,0),b.tally.reduce((n,r)=>n+r.fired,0));
console.log('Bridge',JSON.stringify({min,clashes,tally:b.tally}));
for(let move of [false,true]){
 let b=new Battle();b.ai=()=>{};
 for(let u of b.units){u.auto=false;u.x=60+u.id*45;u.y=700;b.slots(u,true)}
 let a=b.units[3],t=b.units[19];a.x=180;a.y=300;t.x=340;t.y=300;b.slots(a,true);b.slots(t,true);
 b.volley(a,t);if(move)b.order(t,{x:340,y:440});
 for(let j=0;j<44;j++)b.step();
 totals(b);console.log('Walking',move,t.y,b.tally[0]);assert.equal(b.tally[0].fired,b.units[0].total);assert(b.tally[0].hit>=0);assert.equal(b.tally[0].ground+b.tally[0].hit,b.units[0].total);if(move)assert(b.tally[0].hit<still);else var still=b.tally[0].hit
}
console.log('PASS');
const {Battle,dist}=require('../src/sim'),assert=require('node:assert/strict');
function field(n){
 let b=new Battle();b.setupLab({teams:[0,1].map(house=>({house,k:1,n,energy:100})),seed:7031,seconds:60,offset:72,form:0,density:1});
 for(let u of b.units){b.stop(u);u.manual=true}
 return b
}
let b=field(8),[u,v]=b.units;
u.x=270;v.x=330;u.y=v.y=290;
b.slots(u,true);b.slots(v,true);
let end=u.squad.at(-1),first=u.squad[0],other=v.squad[0];other.x=first.x+4;other.y=first.y;
let before={x:end.x,y:end.y},old=first.x;b.separateRanks();
assert(first.x<old);assert.equal(dist(end,before),0);console.log('local correction PASS');
b=field(1);[u,v]=b.units;u.x=560;v.x=640;b.slots(u,true);b.slots(v,true);
b.order(u,{x:673,y:400});b.order(v,{x:527,y:400});let min=1000;
for(let i=0;i<160;i++){b.step();min=Math.min(min,v.squad[0].x-u.squad[0].x)}
console.log('head-on minimum signed separation',min);assert(min>0);
b=field(30);[u,v]=b.units;u.x=320;u.y=310;b.slots(u,true);u.angle=Math.PI/2;
for(let i=0;i<8;i++)b.step();
let clone=Object.assign(new Battle(),JSON.parse(JSON.stringify(b)));
for(let i=0;i<130;i++){clone.step();b.step()}
assert.deepEqual(b.units.map(z=>z.squad.map(f=>[f.uid,f.style,f.x,f.y,f.heading])),clone.units.map(z=>z.squad.map(f=>[f.uid,f.style,f.x,f.y,f.heading])));
assert(u.squad.every(f=>f.travel<.001));console.log('identity, posture, rest and mid-turn reload PASS')
const {Battle,fort}=require('../src/sim'),assert=require('node:assert/strict');
const lab=(k,n)=>{let b=new Battle();b.setupLab({teams:[0,1].map(house=>({house,k,n,energy:100})),seed:7031,seconds:120,offset:72,form:2,density:0});return b};
for(let k of [3,4])for(let n of [1,7,20,24,40]){
 let b=lab(k,n),u=b.units[0];if(n>1)b.wound(u,u.squad[0],110,0,0);
 b.volley(u,b.units[1]);assert.equal(b.shots.length,u.count);assert.deepEqual(b.shots.map(s=>s.from),u.squad.filter(f=>f.life>0).map(f=>f.uid));
}
console.log('PASS one projectile per living shooter');
for(let n=1;n<=60;n++){
 let b=lab(1,n),u=b.units[0];u.h=0;b.clash();assert(!u.flee);
 let limit=Math.floor(n*.15);
 for(let j=0;j<n-limit;j++){assert(!u.flee);u.h=100;b.wound(u,u.squad[j],120,0,0)}
 assert(u.flee&&u.count===limit);assert.equal(u.squad.filter(f=>f.life>0).length,limit);
 for(let i=0;i<200;i++){u.h=100;b.tick++;b.move(u,.05)}
 assert(u.flee);
 b.stop(u);Object.assign(u,fort[0]);u.idle=0;
 for(let i=0;i<700;i++){b.tick++;b.move(u,.05);if(!u.flee)assert(u.count>=Math.ceil(.35*n))}
 assert.equal(u.flee,n<7)
}
console.log('PASS 1..60 threshold, no early rally, reinforcement, elimination');
let c=new Battle();c.setupDrill();let a=c.units[1],ally=c.units[2];
for(let i=0;i<2;i++){a.eng=true;a.broken=0;a.contact=[5];a.shock=12;c.clash();c.tick++}
assert.equal(ally.h,98.5);console.log('PASS one-hop cooldown');
for(let y of [400,541])for(let k of [1,7,9]){
 const game=lab(k,40);game.built=true;
 for(let z of game.units){
  z.y=y;z.x=y===400?600:570;game.slots(z,true);
  for(let f of z.squad){for(let sign of [-1,1]){
   f.y=y+sign*21;game.bound(f);assert(Math.abs(f.y-y)+f.len<=22)
  }}
 }
}
console.log('PASS deck, footbridge, infantry, cavalry and wagon');
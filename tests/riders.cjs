const {Battle,riverFree,dist}=require('../src/sim'),assert=require('node:assert/strict');
for(let k of [5,6,7])for(let n of [1,6,18])for(let field of [0,1]){
 let b=new Battle();b.setupLab({teams:[0,1].map(house=>({house,k,n,energy:100})),seed:7031,seconds:60,offset:48,form:2,density:0});
 let [a,v]=b.units;
 for(let u of b.units){b.stop(u);if(field){u.y=400;u.x=u.s?408:312}b.slots(u,true)}
 b.attackUnit(a,v);b.attackUnit(v,a);
 let start=0,active=0,still=0,maxStill=0,turns=0,sides=0;
 for(let j=0;j<490;j++){
 b.step();for(let u of b.units)for(let f of u.squad)if(f.life>0)assert(riverFree(f.x,f.y,f.len,b));
 if(a.eng||v.eng){
  start||=j;let moving=false;
  for(let u of b.units)for(let f of u.squad)if(f.life>0&&f.duel){
    if(f.travel>.07)moving=true;if(Math.abs(Math.sin(f.heading-u.face))>.23)turns++;if(Math.abs(f.y-f.sy)>.9)sides++
  }
  if(moving){active++;still=0}else maxStill=Math.max(maxStill,++still)
 }else still=0
 }
 const hits=b.tally[0].strikes+b.tally[1].strikes;
 console.log([k,n,field,start,hits,active,maxStill,turns,sides].join(' '));
 if(process.argv[2]==='check'){assert(hits>0);assert(active>5);assert(turns>0);assert(maxStill<30)}
}
const {Battle}=require('../src/sim'),assert=require('node:assert/strict');
for(let k of [3,4]){
 let hits=0,loss=0;
 for(let seed=1;seed<=12;seed++){
 let b=new Battle();b.setupLab({teams:[k,1].map((k,house)=>({house,k,n:28,energy:100})),seed,seconds:60,offset:42,form:2,density:0});
 let [u,v]=b.units;
 for(let j=0;j<24;j++)b.wound(v,v.squad[j],110,0,0);
 assert(v.flee&&b.attackUnit(u,v));let x=v.x;
 for(let t=0;t<90;t++)b.step();
 assert(v.x>x&&b.tally[0].fired>=28);hits+=b.tally[0].hit;loss+=4-v.count
 }
 console.log(k,hits,loss);assert(hits>0)
}
const {Battle}=require('../src/sim'),assert=require('node:assert/strict');
for(let k=0;k<10;k++)for(let n of [1,60]){
 let b=new Battle();b.setupLab({teams:[0,1].map(house=>({house,k,n,energy:100})),seed:7031,seconds:60,offset:72,form:2,density:1});
 for(let i=0;i<1200;i++){
 b.step();for(let u of b.units)for(let f of u.squad)if(f.life>0){
 assert(Number.isFinite(f.x+f.y));assert(b.valid(f),JSON.stringify([k,n,i,f.x,f.y]))
 }
 }
 assert(b.over!==null)
}
console.log('PASS lab all 10 classes at 1 and 60')

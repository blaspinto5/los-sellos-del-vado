const {Battle}=require('../src/sim'),assert=require('node:assert/strict');
function recovery(h){
 let b=new Battle();b.setupLab({teams:[0,1].map(house=>({house,k:1,n:30,energy:100})),seed:7031,seconds:60,offset:72,form:2,density:0});
 let [a,v]=b.units,f=a.squad[0],q=v.squad[0];a.eng=true;a.contact=[1];a.h=h;
 f.x=599;f.y=400;q.x=604;q.y=400;f.attack={id:1,j:0,at:0};b.clash();assert(!a.flee);return f.ready
}
let normal=recovery(100);assert.equal(recovery(40),normal);assert.equal(recovery(20),normal+2);assert.equal(recovery(0),normal+4);
console.log('PASS recovery 100, 40, 20, 0. No early retreat');
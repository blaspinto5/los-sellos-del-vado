const {Battle}=require('../src/sim'),assert=require('node:assert/strict'),crypto=require('crypto');
function trial(seed){
 let b=new Battle();b.setupLab({teams:[0,1].map(house=>({house,k:1,n:30,energy:100})),seed,seconds:120,offset:72,form:2,density:0});
 assert(b.units.every(u=>u.squad.length===30));let start=0,last=0;while(b.over===null){b.step();if(b.units[0].eng){start||=b.tick;last=b.tick}if(start&&(b.units.some(u=>u.flee)||b.tick-last>=60))break}
 assert(start);assert(b.tally.some(x=>x.strikes));return [seed,(last-start)/20,crypto.createHash('sha256').update(JSON.stringify([b.trace,b.units])).digest('hex').slice(0,14)]
}
let first=trial(7031);assert.deepEqual(first,trial(7031));assert.deepEqual(first,trial(7031));
let runs=Array.from({length:20},(_,i)=>trial(i+7031));console.log(JSON.stringify(runs));console.log('Median',runs.map(x=>x[1]).sort((a,b)=>a-b).slice(9,11));console.log('PASS deterministic')
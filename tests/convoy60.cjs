const {Battle,dist}=require('../src/sim'),assert=require('node:assert/strict');
let b=new Battle();b.setupLab({teams:[0,1].map(house=>({house,k:1,n:60,energy:100})),seed:7031,seconds:60,offset:72,form:2,density:0});
let [a,r]=b.units;r.s=0;
let p={...a,id:2,orderIds:null,x:476,y:400,path:[],q:[],goal:null};
b.units.push(p);b.initCombat();
for(let u of b.units){u.manual=true;b.stop(u)}
b.take(b.v[1],p);b.order(p,{x:711,y:400});b.order(a,{x:785,y:400});b.order(r,{x:412,y:400});
let arrival=[],slow=[0,0,0],slowMax=[0,0,0],origin=b.units.map(u=>u.x);
for(let i=1;i<=1200;i++){
 b.step();
 for(let u of b.units){
  let j=u.id;assert(u.squad.every(f=>b.valid(f)));if(!u.path.length)arrival[j]??=i/20;
  if(Math.abs(u.x-origin[j])<5.25&&u.path.length)slowMax[j]=Math.max(slowMax[j],++slow[j]/20);
  else {slow[j]=0;origin[j]=u.x}
 }
}
console.log({arrival,slowMax,carry:p.carry});assert(arrival.filter(Boolean).length===3);assert(p.carry===1);assert(Math.max(...slowMax)<=5);console.log('PASS')
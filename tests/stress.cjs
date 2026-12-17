const {Battle}=require('../src/sim'),assert=require('node:assert/strict');
for(const n of [500,1000,2000]){
 const b=new Battle(),base=b.units[1];b.units=Array.from({length:n/25},(_,i)=>({...base,k:1,id:i,s:i%2,x:600+(i%2?1:-1)*(70+(Math.floor(i/2)%5)*91),y:51+Math.floor(i/10)*94,size:25,orderIds:null,path:[],goal:null,q:[]}));
 b.initCombat();b.ai=()=>{};for(let u of b.units)b.order(u,{x:600,y:400});
 const a=[];for(let i=0;i<500;i++){let t=performance.now();b.step();if(i>=200)a.push(performance.now()-t)}
 a.sort((a,b)=>a-b);assert(b._bins.next.length>n);
 console.log({n,stepP50:a[150],stepP95:a[285],heapMB:Math.round(process.memoryUsage().heapUsed/1e6)})
}
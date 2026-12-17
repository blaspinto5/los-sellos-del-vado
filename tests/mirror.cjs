// Laboratorio simétrico. Repetición de pares reflejados en el eje del puente.
const {Battle}=require('../src/sim'),assert=require('node:assert/strict');
let wins=[0,0,0],pairs=0,same=0,summary=[];
for(let seed=7031;seed<=7036;seed++)for(let form=0;form<3;form++)for(let seconds of [60,120]){
 let results=[];
 for(let flip=0;flip<2;flip++){
 let b=new Battle();b.setupLab({teams:[flip,1-flip].map(house=>({house,k:1,n:30,energy:100})),seed,seconds,offset:72,form,density:0});
 if(flip){
   b.units.reverse();b.units.forEach((u,i)=>{u.id=i;u.orderIds=null});
   b.initCombat();b.seed=seed
 }
 let touched=false;while(b.over===null){b.step();if(b.units[0].eng)touched=true}
 assert(touched);results.push(b.over);wins[b.over+1]++
 }
 pairs++;if(results[0]===results[1]&&results[0]!==-1)same++;summary.push([seed,form,seconds,...results])
}
console.log(JSON.stringify(summary));console.log({pairs,same,draw:wins[0],west:wins[1],east:wins[2]})
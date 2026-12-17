const {Battle,army,Types,sites,fort,side,dist}=require('../src/sim'),assert=require('assert/strict');
function fresh(){let b=new Battle();b.ai=()=>{};return b}
function advance(b,n){for(let i=0;i<Math.round(n*20);i++)b.step()}
let b=fresh(),u=b.units[0];assert.equal(army.reduce((a,i)=>a+Types[i][2],0),1360);
b.order(u,sites[0]);advance(b,26);assert.equal(u.carry,0);advance(b,42);assert.equal(b.score[0],1);
b=fresh();u=b.units[6];b.order(u,sites[1]);b.order(u,{x:910,y:375},true);advance(b,40);assert(side(u)===1);
b=fresh();u=b.units[8];b.order(u,{x:518,y:541});advance(b,54);assert(b.built);
b=fresh();u=b.units[1];Object.assign(u,{x:588,y:640});advance(b,60);assert(b.closed&&b.valid(u));advance(b,50);assert(!b.closed);
b=fresh();u=b.units[0];Object.assign(u,sites[0],{x:404});Object.assign(b.units[14],sites[0],{x:436});b.slots(u,true);b.slots(b.units[14],true);advance(b,4);assert.equal(b.v[0].cap,0);assert(u.h<75);
b.take(b.v[0],u);u.h=20;b.clash();assert(!u.flee);for(let f of u.squad.slice(0,u.total-Math.floor(u.total*.15)))b.wound(u,f,200,0,0);assert(u.flee&&b.v[0].token==='lost');assert.equal(u.carry,-1);
b=fresh();b.take(b.v[1],b.units[0]);b.take(b.v[2],b.units[1]);for(let i of [0,1])Object.assign(b.units[i],fort[0]);advance(b,3);assert.equal(b.over,0);
b=fresh();advance(b,361);assert.equal(b.over,-1);
console.log('PASS: coste, recogida y entrega, cola y cruce, pasarela, crecida, disputa, caída, victoria y empate');
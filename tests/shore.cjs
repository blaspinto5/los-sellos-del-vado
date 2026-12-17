const {Battle,river,waterHalf,riverFree,ground,terrain,road,occupied,trail,blocks,fort,Types}=require('../src/sim'),assert=require('node:assert/strict');
let b=new Battle(),checks=0,edges=0;
function verify(f){
 if(!riverFree(f.x,f.y,f.len,b))throw Error('penetration '+JSON.stringify([f.x,f.y,f.len]));
 for(let j=0;j<32;j++){
  let x=f.x+f.len*Math.cos(j*Math.PI/16),y=f.y+f.len*Math.sin(j*Math.PI/16);
  assert(riverFree(x,y,0,b),JSON.stringify({x,y,f}));checks++
 }
}
for(let [closed,built] of [[false,false],[true,false],[true,true],[false,true]]){
 b.closed=closed;b.built=built;
 for(let y=-72;y<=872;y+=.5)for(let sign of [-1,1]){
  let x=river(y)+waterHalf*sign,open=b.passes().some(k=>Math.abs(y-k)<=22);
  assert.equal(riverFree(x-.1*sign,y,0,b),open);
  if(![400,541].some(k=>Math.abs(y-k)<=27))assert(riverFree(x+.1*sign,y,0,b));
  for(let len of [2.5,5.3,5.5]){
   let f={px:x+sign*(len+4),py:y,x:x-sign*.8,y,len,r:2.24,ax:1,ay:0};
   b.bound(f);verify(f);edges++
  }
 }
 for(let y of [160,400,541,640])assert.equal(b.valid({x:river(y),y}),b.passes().includes(y))
}
console.log('PASS banks',edges,checks);
b=new Battle();assert.equal(Types[3][1],28);assert.equal(b.units[3].range,195);
assert(b.units.every(u=>u.squad.every(f=>b.valid(f))));
for(let o of terrain)assert(!b.valid(o));
for(let h of fort){
 assert(b.valid(h));assert(road(h));
 for(let sign of [-1,1]){
 let a={x:h.x+sign*108,y:439},path=trail(a,h,b,9);assert(path.length);
 for(let p of path){for(let i=0;i<=100;i++)assert(!occupied(a.x+(p.x-a.x)*i/100,a.y+(p.y-a.y)*i/100,3));a=p}
 assert(Math.hypot(a.x-h.x,a.y-h.y)<4)
 }}
console.log('PASS gates and terrain',terrain.length)
let units=0,wrong=0;
for(let i=0;i<800;i++){b.step(true);for(let u of b.units)for(let f of u.squad)if(f.life>0){
 if(!b.valid(f)){if(!wrong)console.log('first invalid',i,u.id,f.x,f.y);wrong++}
 units++;
}}
console.log({units,wrong});assert.equal(wrong,0)
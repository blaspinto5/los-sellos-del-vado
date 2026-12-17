const {Battle,dist,Types,army,retreatLimit}=require('../src/sim'),assert=require('node:assert/strict');
function lab(k,j){
 let b=new Battle();b.setupLab({teams:[k,j].map((k,house)=>({house,k,n:1,energy:100})),seed:7031,seconds:60,offset:72,form:2,density:0});return b
}
const b=new Battle();
assert.equal(b.units.length,28);assert.equal(Types.length,10);
assert.equal(b.units.reduce((n,u)=>n+u.count,0),1368);
for(let u of b.units){
 const f=u.squad[u.officer];assert.equal(u.squad.filter(q=>q.captain).length,1);
 assert(f.captain&&!f.box&&f.life===180&&f.row===0);
 assert.equal(u.total,u.k===9?12:u.rider?24:60);
 if(u.total===60){
  assert.equal(retreatLimit(u),9);
  for(const [form,cols] of [15,5,10].entries()){u.form=form;b.slots(u,true);assert.equal(u.cols,cols)}
 }
 if(u.range){b.shots=[];b.volley(u,{x:u.x+(u.s?-110:110),y:u.y});assert.equal(b.shots.length,60);assert(b.shots.some(q=>q.from===f.uid))}
 b.wound(u,f,110,0,0);assert.equal(f.life,70);
 b.wound(u,f,71,0,0);assert.equal(u.count,u.total-1);
 if(u.range){b.shots=[];b.volley(u,{x:u.x+(u.s?-110:110),y:u.y});assert.equal(b.shots.length,59);assert(!b.shots.some(q=>q.from===f.uid))}
}
const clone=Object.assign(new Battle(),JSON.parse(JSON.stringify(b)));
assert(clone.units.every(u=>u.squad[u.officer].life<=0&&u.officerLost===0));
console.log('28 captains, 1368 bodies, volleys before/after, formation and persistence PASS')
for(const mirror of [false,true]){
 const b=lab(2,2),u=b.units[0];u.manual=true;b.stop(u);
 const at=(x,y)=>mirror?{x:1200-x,y:800-y}:{x,y};
 Object.assign(u,at(214,361));b.slots(u,true);
 const f=u.squad[0];Object.assign(f,at(147.75,361));let route=false;
 for(let t=0;t<240;t++){
  b.step();route||=!!f.nav?.path.length;
  assert(Math.hypot(f.px-f.x,f.py-f.y)<4)
 }
 console.log({mirror,route,gap:dist(f,u),x:f.x,y:f.y});
 assert(route&&dist(f,u)<3)
}
console.log('PASS')

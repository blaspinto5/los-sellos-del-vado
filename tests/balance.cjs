const {Battle,army,Types,sites,fort,side,dist}=require('../src/sim'),assert=require('assert/strict');
let n=0,stuck=0,win=[0,0,0];
for(let style of [0,1,2])for(let mode of [1,2])for(let a=0;a<4;a++)for(let b=0;b<4;b++)if(a!==b){
 let sim=new Battle(a,b,army,mode,style),bad=0,imp=0,last=[];
 while(sim.over===null&&sim.t<=sim.limit+60){sim.step(true);
 if(sim.tick%20===0){
 for(let v of sim.v){
 assert.equal(sim.units.filter(x=>x.carry===v.i).length,v.token==='carried'?1:0)
 }
 for(let u of sim.units){
 assert(Number.isFinite(u.x)&&Number.isFinite(u.y));
 if(!sim.valid(u))imp++;
 if(u.path.length&&last[u.id]&&dist(u,last[u.id])<1&&!u.eng)bad++;
 last[u.id]={x:u.x,y:u.y};
 }
 }}
 assert.notEqual(sim.over,null);n++;stuck+=bad;win[sim.over+1]++;
 assert.equal(imp,0);console.log([style,mode,a,b,sim.over,sim.t.toFixed(1),sim.score.join('-'),bad,imp].join(' '))}
console.log({n,stuck,win})
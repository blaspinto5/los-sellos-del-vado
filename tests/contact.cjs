const {Battle,dist}=require(process.argv[2]||'../src/sim'),assert=require('node:assert/strict');
const lab=(n=30)=>{let b=new Battle();b.setupLab({teams:[0,1].map(house=>({house,k:1,n,energy:100})),seed:7031,seconds:60,offset:72,form:2,density:0});return b}
let b=lab(),bad=0,pen=[],max=0,blocked=[],arrival=[],slow=[],anchors=[],jumps=0;
for(let [i,u] of b.units.entries()){u.s=0;u.manual=true;u.flee=false;b.order(u,{x:i?455:745,y:400});anchors[i]=u.x;slow[i]=0}
for(let t=0;t<1200;t++){
 b.step();
 let all=[];
 for(let u of b.units){
   let i=u.id;if(Math.abs(anchors[i]-u.x)>4.48||!u.path.length){
    if(slow[i]>=40)blocked.push(slow[i]/20);slow[i]=0;anchors[i]=u.x
   }else slow[i]++;
   if(!u.path.length&&!arrival[i])arrival[i]=(t+1)/20;
   for(let f of u.squad){
    if(!b.valid(f))bad++;
    if(!Number.isFinite(f.x+f.y))throw Error('invalid pose');
    if(Math.hypot(f.x-f.px,f.y-f.py)>4.48)jumps++;
    for(let q of all){
     if(Math.abs(q.x-f.x)>7||Math.abs(q.y-f.y)>7)continue;
     let dx=f.x-q.x,dy=f.y-q.y,r=Math.hypot(dx,dy);
     let edge=4.48+.26*(Math.abs(dx*(q.ax??1)+dy*(q.ay??0))+Math.abs(dx*(f.ax??1)+dy*(f.ay??0)))/(r||1);
     if(t>100&&r<edge){let p=(edge-r)/4.48;pen.push(p);max=Math.max(max,p)}
    }all.push(f)
   }
 }
}
pen.sort((a,b)=>a-b);let p95=pen[Math.floor(pen.length*.95)]||0;
console.log({bad,jumps,arrival,blocked,slow,p95,max});
if(process.argv[2])process.exit();
assert.equal(bad,0);assert.equal(jumps,0);assert(p95<.08);assert(arrival[0]&&arrival[1]);assert(Math.max(0,...blocked)<=5);
b=lab();b.units.length=1;let u=b.units[0];u.manual=true;b.stop(u);u.x=340;u.y=300;b.slots(u,true);
for(let density=0;density<3;density++){
 u.density=density;u.angle=Math.PI/2;
 for(let j=0;j<100;j++)b.step();
 let gaps=[];for(let f of u.squad)if(f.col)gaps.push(dist(f,u.squad[f.j-1])/4.48-1);
 let ok=gaps.filter(g=>g>=[.005,.06,.34][density]&&g<=[.035,.09,.38][density]).length/gaps.length;
 console.log('spacing',density,ok);assert(ok>=.9)
}
let ids=u.squad.map(f=>f.uid);b.wound(u,u.squad[2],200,1,0);for(let i=0;i<60;i++)b.step();assert.equal(u.count,29);assert.deepEqual(ids,u.squad.map(f=>f.uid));assert.equal(u.orderIds[2],8);
for(const n of [1023,1024,1025,2000]){
 let k=lab();let a=k.units[0];k.units=Array.from({length:Math.ceil(n/30)},(_,i)=>({...a,id:i,x:60+i%10*100,y:100+Math.floor(i/10)*90,size:Math.min(30,n-i*30),orderIds:null}));
 k.initCombat();k.bodies();assert.equal(k._bins.items.length-1,n);assert(k._bins.next.length>n);
}
console.log('PASS')
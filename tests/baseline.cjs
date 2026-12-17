const {Battle}=require('../src/sim');
for(const mode of ['libre','aliado','zona','contacto','marcha']){
 let b=new Battle();b.setupLab({teams:[3,1].map((k,house)=>({house,k,n:28,energy:100})),seed:7031,seconds:60,offset:72,form:2,density:0});
 let [u,v]=b.units;u.idle=2;
 if(mode==='aliado')b.units.push({...v,s:0,id:2,x:v.x+22,y:v.y+10,squad:[]});
 if(mode==='zona'){u.aim={x:v.x,y:v.y};u.auto=false}
 if(mode==='contacto')u.eng=true;
 if(mode==='marcha')b.order(u,{x:550,y:400});
 for(let i=0;i<300;i++){b.tick++;b.ranged(.05)}
 console.log(mode,b.tally[0].fired)
}
let b=new Battle,u=b.units[1];b.order(u,{x:u.x+40,y:u.y});b.move(u,.05);b.slots(u);console.log('velocidades de inicio',new Set(u.squad.map(f=>f.vx.toFixed(4))).size,'de',u.count)
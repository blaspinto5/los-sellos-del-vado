'use strict';
// Reglas puras. Posiciones y rutas en unidades de mundo. Un paso = 50 ms.
const Sides=[
 ['Corona de Albor','#ba3241','#ffe6aa','☀','Juramento','Recupera +2 de cohesión por segundo al defender una villa.'],
 ['Liga de Nácar','#007f80','#fff1b4','❖','Caravanas','Los portadores conservan el 90 % de velocidad en caminos.'],
 ['Principado del Iris','#7043a8','#ffd35c','◆','Relevo','Al entrar en disputa junto a un aliado recupera 8 de cohesión cada 45 s.'],
 ['Casas del Íbice','#2158b2','#fff5da','♜','Senderos','La infantería pierde menos velocidad en los huertos.']
];
const retreatLimit=u=>Math.floor(u.total*15/100);
const readyCount=u=>Math.ceil(u.total*.35);
// Perfiles de arma secundaria y doctrina. Las órdenes usan IDs, nunca referencias circulares.
const doctrines=['Mixto','Espadas','Distancia'];
const kits={3:{min:20,blade:8.4,power:.84,speed:114,spread:18},4:{min:20,blade:8.8,power:.90,speed:140,spread:13}};
const minShot=u=>u.mode===2?36:kits[u.k]?.min??36;
const swordOut=u=>!!u.range&&!u.flee&&(u.eng||u.mode===1||u.closing);
const Types=[
 ['Milicia',60,60,25,4,'Captura en 6 s. Cohesión inicial 75.','M'],
 ['Guardia',60,110,20,8,'+2 de fuerza tras 3 s quieta.','G'],
 ['Lanceros',60,90,23,6,'+2 de fuerza en los pasos del río.','L'],
 ['Arqueros',60,100,26,4,'Descargas en arco. Alcance 195. Requiere detenerse.','A'],
 ['Ballesteros',60,120,21,5,'Descargas concentradas. Alcance 151 y recarga lenta.','B'],
 ['Exploradores',24,80,48,3,'Visión ampliada. No reclaman villas.','E'],
 ['Jinetes de posta',24,105,42,5,'Recogen sellos sueltos en 1 s.','J'],
 ['Caballería',24,160,34,10,'Gran fuerza. Marcha rápida agota un 50 % más.','C'],
 ['Ingenieros',60,85,24,3,'Ordena ir al martillo para abrir la pasarela en 12 s.','I'],
 ['Carro',12,90,18,1,'Recuperación +2 en radio 50. No lleva sellos.','R']
];
const army=[0,1,2,3,4,5,6,7,8,9,0,1,2,3],fort=[{x:90,y:400},{x:1110,y:400}],sites=[{x:420,y:150,name:'El Molino'},{x:600,y:400,name:'El Peaje'},{x:780,y:650,name:'La Sal'}],works=[{x:518,y:541},{x:678,y:541}];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clip=(x,a,b)=>Math.max(a,Math.min(x,b)),river=y=>{let a=Math.floor(y),f=y-a;return curve(a)*(1-f)+curve(a+1)*f},side=p=>p.x<river(p.y)?0:1;
const waterHalf=36,bankTable=Float64Array.from({length:1024},(_,i)=>600+24*Math.sin((i-112)*Math.PI/400)+11*Math.sin((i-112)*Math.PI/100));
function curve(y){return bankTable[clip(y+112,0,1023)]}
const grove=p=>[[335,270],[865,530],[350,630],[850,170]].some(([x,y])=>Math.abs(p.x-x)<66&&Math.abs(p.y-y)<64);
const gates=[160,400,640,541],bank=(s,y)=>({x:river(y)+(s?62:-62),y}),pass=p=>Math.abs(p.x-river(p.y))<54;
const deckHalf=22,railLength=55;
// Coordenadas del mundo conservan el origen del valle. Malla común para dibujo y navegación.
const bounds={x:-120,y:-80,w:1440,h:960},terrain=[],streets=[],solids=Array.from({length:96*66},()=>[]), tracks=new Uint8Array(360*240);
function bucket(x,y){return ((y+96)>>4)*96+((x+136)>>4)}
function road(p){return !!tracks[((p.y+80)>>2)*360+((p.x+120)>>2)]}
function street(points){
 streets.push(points);
 for(let j=1;j<points.length;j++){
  let [a,b]=points[j-1],[x,y]=points[j],n=Math.ceil(Math.hypot(x-a,y-b)/2);
  for(let i=0;i<=n;i++){
   let px=a+(x-a)*i/n,py=b+(y-b)*i/n;
   for(let r=Math.floor((py+80)/4)-2;r<=Math.floor((py+80)/4)+2;r++)for(let k=Math.floor((px+120)/4)-2;k<=Math.floor((px+120)/4)+2;k++)
    if((r*4-78-py)**2+(k*4-118-px)**2<64)tracks[r*360+k]=1
  }
 }
}
function obstacle(kind,x,y,w,h=w,round=false){
 const o={kind,x,y,w,h,round,id:terrain.length};terrain.push(o);
 for(let i=Math.floor((x-w-11+136)/16);i<=Math.floor((x+w+11+136)/16);i++)
 for(let j=Math.floor((y-h-11+96)/16);j<=Math.floor((y+h+11+96)/16);j++)solids[j*96+i]?.push(o)
}
function blocks(x,y,o,r){
 let a=Math.abs(x-o.x),b=Math.abs(y-o.y);
 if(o.round)return a*a+b*b<(o.w+r)**2;
 return a<o.w+r&&b<o.h+r
}
function occupied(x,y,r=0){
 let list=solids[bucket(x,y)];if(!list)return true;
 for(let i=0;i<list.length;i++)if(blocks(x,y,list[i],r))return true;return false
}
function makeTerrain(){
 let seed=941;const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(const s of [0,1]){
  let h=fort[s],sign=s?-1:1;
  for(const y of [160,400,640]){
   let end=bank(s,y),pts=[[h.x,400],[h.x+sign*91,400]];
   for(let i=1;i<=38;i++){let t=i/38;pts.push([h.x+sign*91+(end.x-h.x-sign*91)*t,400+(y-400)*t+Math.sin(t*Math.PI*4)*4])}
   pts.push([river(y),y]);street(pts)
  }
  street([[h.x,400],[h.x-sign*160,400]]);
  street([[h.x,400],[h.x,70],[h.x+sign*250,40]]);
  street([[h.x,400],[h.x,730],[h.x+sign*250,760]]);
  for(let i of [-1,1])for(let j of [-1,1]){
   obstacle('wall',h.x+64*i,400+j*44,4,20);
   obstacle('wall',h.x+44*i,400+j*64,20,4);
   obstacle('tower',h.x+64*i,400+j*64,7,7);
   obstacle('house',h.x+35*i,400+j*35,10,8)
  }
  for(let [x,y] of [[-66,64],[21,-10],[176,4],[365,-25],[491,48],[-48,756],[286,829],[470,783]])obstacle('ridge',s?1200-x:x,s?800-y:y,30,30,true)
 }
 for(const v of [sites[0],sites[2]]){
  let sign=v.x<600?1:-1;
  street([[v.x,v.y],[v.x+sign*66,v.y+sign*12],[river(v.y<400?160:640),v.y<400?160:640]]);
  street([[v.x,v.y],[v.x,v.y+sign*98]]);
  for(let [dx,dy] of [[-38,-30],[0,-40],[37,-30],[-35,31],[36,33]])obstacle('house',v.x+dx*sign,v.y+dy*sign,9,7.5)
 }
 for(let i of [-1,1])for(let j of [-1,1])obstacle('house',600+103*i,400+85*j,8,7);
 for(const [a,b] of [[330,218],[410,305],[346,590],[432,714],[219,115],[94,220],[-33,520],[31,618],[226,766],[466,504],[330,485],[486,83],[119,828],[-53,147],[20,296],[341,51]]){
  for(let i=0;i<40;i++){
   let x=a+(roll()-.5)*106,y=b+(roll()-.5)*86,w=3.4+roll()*3.2;
   if(y>350&&y<450||x>158&&x<276&&y>150&&y<650||x>278&&x<380&&y>254&&y<341)continue;
   if(x>500||Math.hypot(x-518,y-541)<40||Math.hypot(x-522,y-400)<100)continue;
   if(occupied(x,y,w+4)||occupied(1200-x,800-y,w+4))continue;
   if([[0,0],[12,0],[-12,0],[0,12],[0,-12]].some(([dx,dy])=>road({x:x+dx,y:y+dy})||road({x:1200-x+dx,y:800-y+dy})))continue;
   obstacle('tree',x,y,w,w,true);obstacle('tree',1200-x,800-y,w,w,true)
  }
 }
}
makeTerrain();
function crossing(y,b){
 if(Math.abs(y-400)<=deckHalf)return 400;
 if(Math.abs(y-160)<=deckHalf)return 160;
 if(!b.closed&&Math.abs(y-640)<=deckHalf)return 640;
 if(b.built&&Math.abs(y-541)<=deckHalf)return 541;
 return -1
}
// Dos polígonos de orilla. Al inflarlos, se reserva también la pendiente local.
function shore(y,r){
 if(!r)return waterHalf;
 let slope=Math.abs(river(y+1)-river(y-1))*.5;
 return waterHalf+r*Math.sqrt(1+slope*slope)+.012*r*r+.025
}
function riverFree(x,y,r,b){
 if(x<480||x>720)return true;
 let gate=crossing(y,b);
 if(gate!==-1&&Math.abs(y-gate)<=deckHalf-r)return true;
 if(Math.abs(x-river(y))<shore(y,r))return false;
 for(let k of [400,541])if((k===400||b.built)&&Math.abs(x-river(k))<=railLength+r&&Math.abs(Math.abs(y-k)-(deckHalf+2))<=2+r)return false;
 return true
}
function ground(x,y,r,b){
 if(x<-120+r||x>1320-r||y<-80+r||y>880-r||occupied(x,y,r))return false;
 return riverFree(x,y,r,b)
}
function riverside(f,b){
 let r=f.len;
 if(riverFree(f.x,f.y,r,b))return;
 let edge=river(f.y),dir=(f.px??f.x)<river(f.py??f.y)?-1:1;
 let gate=crossing(f.y,b);
 for(let k of [160,400,541,640]){
  if((k===640&&b.closed)||(k===541&&!b.built))continue;
  const dy=f.y-k,h=deckHalf-r-.04;
  if(Math.abs(dy)>deckHalf+r+4)continue;
  const onDeck=gate===k||Math.abs((f.py??f.y)-k)<=deckHalf;
  // No atravesar el pretil al entrar desde el exterior.
  if(onDeck&&Math.abs(dy)<deckHalf+r+1){
   f.y=k+clip(dy,-h,h);return
  }
  if((k===400||k===541)&&Math.abs(f.x-river(k))<=railLength+r){
   f.y=k+Math.sign(dy)*(deckHalf+4+r+.05);edge=river(f.y)
  }
 }
 f.x=dir<0?Math.min(f.x,edge-shore(f.y,r)-.01):Math.max(f.x,edge+shore(f.y,r)+.01)
}
function project(f){
 // Apoyo de la cápsula orientada sobre cada normal y radio del tronco o caja.
 const list=solids[bucket(f.x,f.y)];if(!list?.length)return;
 for(let sweep=0;sweep<3;sweep++){
  let changed=false;
  for(let o of list){
   if(!blocks(f.x,f.y,o,f.len+.3))continue;
   let dx=f.x-o.x,dy=f.y-o.y,ex=f.r+(f.len-f.r)*Math.abs(f.ax),ey=f.r+(f.len-f.r)*Math.abs(f.ay);
   if(o.round){
    let t=clip(-dx*f.ax-dy*f.ay,f.r-f.len,f.len-f.r),x=dx+t*f.ax,y=dy+t*f.ay,h=Math.hypot(x,y),diff=o.w+f.r-h;
    if(diff<=0)continue;
    if(h<.001){x=1;y=0;h=1}
    f.x+=x/h*(diff+.001);f.y+=y/h*(diff+.001)
   }else{
    let x=o.w+ex-Math.abs(dx),y=o.h+ey-Math.abs(dy);if(x<=0||y<=0)continue;
    if(x<y)f.x+=Math.sign(dx||1)*(x+.001);else f.y+=Math.sign(dy||1)*(y+.001)
   }
   changed=true
  }
  if(!changed)break
 }
}
function clearLine(a,b,r,sim){
 let n=Math.ceil(dist(a,b)/3);
 for(let i=1;i<=n;i++)if(!ground(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n,r,sim))return false;
 return true
}
// A* con costes de marcha y validación de esquinas, sólo al recibir una orden.
function trail(start,goal,sim,pad=8){
 if(clearLine(start,goal,pad,sim))return [goal];
 const stride=181,N=stride*121,idx=p=>Math.round((p.y+80)/8)*stride+Math.round((p.x+120)/8),
 at=i=>({x:(i%stride)*8-120,y:Math.floor(i/stride)*8-80});
 let usable=i=>{if(i<0||i>=N)return false;let p=at(i);return ground(p.x,p.y,pad,sim)};
 function nearest(p){
  let a=idx(p);if(usable(a))return a;
  for(let n=1;n<=12;n++)for(let dx=-n;dx<=n;dx++)for(let dy=-n;dy<=n;dy++){
   if(Math.max(Math.abs(dx),Math.abs(dy))!==n)continue;
   let q=a+dy*stride+dx;if(usable(q)&&dist(at(q),p)<(n+1)*11)return q
  }
  return -1
 }
 let begin=nearest(start),end=nearest(goal);if(begin<0||end<0)return [];
 let heap=[],cost=new Float32Array(N).fill(Infinity),prev=new Int32Array(N).fill(-1),done=new Uint8Array(N),target=at(end);
 function push(i,v){let j=heap.length;while(j&&heap[(j-1)>>1].v>v){heap[j]=heap[(j-1)>>1];j=(j-1)>>1}heap[j]={i,v}}
 function pop(){let first=heap[0],last=heap.pop();if(heap.length){let j=0;while(2*j+1<heap.length){let k=2*j+1;if(k+1<heap.length&&heap[k+1].v<heap[k].v)k++;if(heap[k].v>=last.v)break;heap[j]=heap[k];j=k}heap[j]=last}return first.i}
 cost[begin]=0;push(begin,0);
 while(heap.length){
  let i=pop();if(done[i])continue;done[i]=1;
  if(i===end){
   let pts=[];for(let z=end;z!==-1;z=prev[z])pts.push(at(z));pts.reverse();
   if(ground(goal.x,goal.y,3,sim)&&clearLine(target,goal,3,sim))pts.push(goal);
   let route=[],a=start;
   for(let j=0;j<pts.length;){
    let k=j;while(k+1<pts.length&&clearLine(a,pts[k+1],Math.min(6,pad),sim))k++;
    a=pts[k];route.push(a);j=k+1
   }
   return route
  }
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
   let j=i+dx+dy*stride;if(done[j]||!usable(j)||dx&&dy&&(!usable(i+dx)||!usable(i+dy*stride)))continue;
   let p=at(j),c=cost[i]+(dx&&dy?11.314:8)*(road(p)?.86:1);
   if(c<cost[j]){prev[j]=i;cost[j]=c;push(j,c+dist(p,target)*.86)}
  }
 }
 return []
}
function spawn(k,s,j,id){return {id,k,s,x:s?954+Math.floor(j/7)*56:246-Math.floor(j/7)*56,y:s?610-j%7*70:190+j%7*70,h:k===0?75:k===6?85:100,en:100,angle:s?Math.PI:0,form:2,run:false,path:[],q:[],goal:null,flee:false,eng:false,idle:0,free:0,cd:0,walk:0,carry:-1,build:0,locked:false}}
// Navegación por figura. El índice de percepción se reconstruye al inicio del paso.
// No serializar vecinos, solo decisiones persistentes del caminante.
function navFrame(b){
 let a=b._traffic;
 if(!a){a={cells:Array.from({length:96*66},()=>[]),pool:[],used:[]};Object.defineProperty(b,'_traffic',{value:a})}
 for(let c of a.used)c.length=0;
 a.used.length=0;a.searches=0;let i=0;
 for(let u of b.units)for(let f of u.squad)if(f.life>0){
  let p=a.pool[i]??={};i++;
  p.x=f.x;p.y=f.y;p.vx=f.vx;p.vy=f.vy;p.f=f;p.u=u;
  let c=a.cells[bucket(p.x,p.y)];if(!c.length)a.used.push(c);c.push(p)
 }
}
function rankWidth(u,n){
 if(n<=1)return 1;
 if(u.total<48)return Math.min(n,u.form===0?8:u.form===1?3:Math.ceil(Math.sqrt(n)));
 // Frente estable hasta perder una fila completa. El paso estrecho sigue limitando el ancho.
 return Math.min(n,u.form===0?15:u.form===1?5:n>40?10:Math.ceil(Math.sqrt(n)))
}
function priority(u){return u.flee?5:u.carry>=0?4:u.rider?2:1}
// Elegir un nodo alcanzable al despegar de un muro. El radio de búsqueda
// de ruta puede ser mayor que la distancia al muro tras la proyección física.
function recoverRoute(b,f,goal){
 const pad=Math.ceil(f.len)+.5;
 let origin=f,best=Infinity;
 if(!ground(f.x,f.y,pad,b)){
  for(let d of [4,8,12]){for(let j=0;j<12;j++){
   const p={x:f.x+d*Math.cos(j*Math.PI/6),y:f.y+d*Math.sin(j*Math.PI/6)};
   if(!ground(p.x,p.y,pad,b)||!clearLine(f,p,f.r-.08,b))continue;
   let cost=dist(p,goal)+d*.5;if(cost<best){best=cost;origin=p}
  }if(origin!==f)break}
 }
 let path=trail(origin,goal,b,pad);
 if(origin!==f)path.unshift(origin);
 return path.map(p=>({x:p.x,y:p.y}))
}
const bearings=[0,.49,-.49,.96,-.96,1.48,-1.48,2.04,-2.04].map(a=>[Math.cos(a),Math.sin(a)]);
function navigate(b,u,f,dx,dy){
 const gap2=dx*dx+dy*dy,nav=b._traffic,t=b.tick;
 if(!nav||f.stun>t||f.duel||u.eng&&gap2<225||gap2<9){
  f.nav=null;f.detour=null;return null
 }
 const gate=(b.closed?1:0)+(b.built?2:0);
 let n=f.nav;
 if(!n||n.gate!==gate||n.order!==u.navOrder){
  n=f.nav={gate,order:u.navOrder,mode:'fila',at:0,x:f.x,y:f.y,stuck:0,path:[],bias:0,until:0};
  f.detour=null
 }
 if(n.at>t)return f.detour;
 const gap=Math.sqrt(gap2),goal={x:f.sx,y:f.sy},r=f.len;
 if(!n.at)n.at=t+1+(f.uid%4);else n.at=t+(gap>10?4:6);
 if(gap>7&&Math.hypot(f.x-n.x,f.y-n.y)<.85)n.stuck++;else n.stuck=0;
 n.x=f.x;n.y=f.y;
 let tip=goal;
 // Un puesto ocupado por roca o agua es temporal. Buscar sustituto hacia el centro.
 if(!ground(goal.x,goal.y,r,b)){
  for(let k=1;k<=6;k++){
   let p={x:goal.x+(u.x-goal.x)*k/6,y:goal.y+(u.y-goal.y)*k/6};
   if(ground(p.x,p.y,r,b)){tip=p;break}
  }
 }
 let path=n.path,blocked=gap>6&&!clearLine(f,tip,r-.08,b);
 if(!blocked){path.length=0}
 else{
  while(path.length&&dist(f,path[0])<2.35)path.shift();
  if(path.length&&dist(path.at(-1),tip)>23&&t>=n.until)path.length=0;
  if(n.stuck>=4&&t>=n.until){path.length=0;n.stuck=0}
  if(!path.length&&t>=(n.retry||0)&&nav.searches<5){
   nav.searches++;n.path=path=recoverRoute(b,f,tip);
   n.until=t+18;n.retry=t+10;
  }
  while(path.length>1&&clearLine(f,path[1],r-.04,b))path.shift();
  if(path.length)tip=path[0]
 }
 let len=dist(f,tip),nx=(tip.x-f.x)/(len||1),ny=(tip.y-f.y)/(len||1);
 n.mode=blocked?'rodeo':tip===goal?'fila':'ajuste';
 let next=tip===goal?null:{x:tip.x,y:tip.y};
 // Predecir el paso de otras compañías sin esquivar a un enemigo al que se ordenó atacar.
 if(len>3&&!u.eng){
  const id=bucket(f.x,f.y),peers=[];let threat=false;
  for(let y=id-96;y<=id+96;y+=96)for(let i=y-1;i<=y+1;i++)for(let q of nav.cells[i]||[]){
   if(q.u.s!==u.s||q.f===f||q.u===u&&gap<11)continue;
   let x=q.x-f.x,z=q.y-f.y;if(x*x+z*z>196)continue;
   peers.push(q);
   let ahead=x*nx+z*ny;
   if(q.u!==u&&ahead>0&&ahead<11&&Math.abs(x*ny-z*nx)<f.r+q.f.r+1.1)threat=true
  }
  if(threat&&(n.stuck>=1||gap>6&&gap<12&&peers.some(q=>q.vx*nx+q.vy*ny<-.24))){
   let best=-Infinity,choice=0,hand=n.bias||1;
   const speed=Math.min(u.rider?1.82:1.34,len*.25),reach=Math.min(8,len);
   for(let j=0;j<bearings.length;j++){
    let [c,s]=bearings[j];s*=hand;
    let x=nx*c-ny*s,z=ny*c+nx*s;
    let p={x:f.x+x*reach,y:f.y+z*reach};
    if(!clearLine(f,p,r-.04,b))continue;
    let score=c*5+(s*hand>0?.32:0)+.35*(x*f.vx+z*f.vy);
    for(let q of peers){
     let vx=q.vx-x*speed,vy=q.vy-z*speed,rx=q.x-f.x,ry=q.y-f.y;
     let eta=clip(-(rx*vx+ry*vy)/(vx*vx+vy*vy+.01),.6,6);
     let sep=Math.hypot(rx+eta*vx,ry+eta*vy);
     let penalty=Math.max(0,f.r+q.f.r+.65-sep);
     score-=penalty*(q.u===u?.47:priority(q.u)>=priority(u)?1.8:.85)*(1-eta*.048)
    }
    if(score>best){best=score;choice=j;next=j?p:next}
   }
   if(choice){
    n.bias=Math.sign(bearings[choice][1]*hand);n.mode='ceder';
    if(best< -3&&!n.stuck){next={x:f.x,y:f.y};n.at=t+3}
   }
  }else if(!threat)n.bias=0
 }
 f.detour=next;return next
}
class Battle{
 constructor(a=0,b=1,list=army,pace=1,style=0){
 this.f=[a,b];this.style=style;this.pace=pace;this.limit=pace===1?300:900;this.flood=pace===1?60:90;this.reopen=this.flood+(pace===1?50:120);this.warning=this.flood-(pace===1?20:60);this.t=0;this.tick=0;this.score=[0,0];this.over=null;this.why='';this.closed=false;this.built=false;this.tie=[0,0];this.log=[];this.units=[];this.v=sites.map((v,i)=>({...v,i,owner:-1,cap:0,team:-1,token:'here',carrier:-1,drop:null,pick:0,who:-1}));for(let s of [0,1]) (s?army:list).forEach((k,j)=>this.units.push(spawn(k,s,j,this.units.length)));
 this.initCombat()
 }
 event(text){this.log.push({text,t:this.t});if(this.log.length>12)this.log.shift()}
 passes(){return gates.filter(y=>(y!==640||!this.closed)&&(y!==541||this.built))}
 valid(p){return ground(p.x,p.y,0,this)}
 visible(p,s){return !!this.lab|| p.s===s||p.carry>=0||this.units.some(u=>u.count&&u.s===s&&dist(u,p)<(u.k===5?260:u.k===3?205:175))}
 targetOf(u,id=u.focus){
  const v=this.units[id];
  return v&&v.s!==u.s&&(!v.flee||u.range&&u.mode!==1)&&v.count&&this.visible(v,u.s)?v:null
 }
 setMode(u,mode){
  if(!u.range||u.flee||!doctrines[mode])return;
  u.mode=mode;u.closing=false;u.nextTrack=0;u.mark=null;u.wind=0;u.fireWait=null;
  if(mode===1)u.aim=null;
  if(this.lab)this.trace.orders.push([this.tick,u.id,'mode',mode]);
  if(u.focus!=null)this.track(u)
 }
 attackUnit(u,v){
  if(!v||u.flee||u.carry>=0||this.targetOf(u,v.id)!==v)return false;
  this.stop(u);u.manual=true;u.focus=v.id;u.depart=this.tick;u.auto=true;u.nextTrack=0;
  if(this.lab)this.trace.orders.push([this.tick,u.id,'attack',v.id]);
  this.track(u);return true
 }
 track(u){
  let v=this.targetOf(u);
  if(!v||u.flee||u.carry>=0){this.stop(u);return}
  let d=dist(u,v);
  u.closing=!!u.range&&!v.flee&&(u.mode===1||u.mode===0&&d<(u.closing?27:minShot(u)));
  if(u.eng||!u.closing&&this.canAim(u,v)||v.flee&&d<minShot(u)){
   if(u.eng||v.flee&&d<minShot(u)){u.wind=0;u.mark=null}
   u.path=[];u.goal=null;return
  }
  if(this.tick<u.nextTrack)return;
  u.nextTrack=this.tick+9;
  let goal={x:v.x,y:v.y};
  if(u.range&&u.mode===2&&d<36){
   let a=Math.atan2(u.y-v.y,u.x-v.x),found=false;
   for(let turn of [0,.55,-.55,1,-1]){
    let p={x:v.x+Math.cos(a+turn)*56,y:v.y+Math.sin(a+turn)*56};
    if(ground(p.x,p.y,6,this)&&clearLine(u,p,4,this)){goal=p;found=true;break}
   }
   if(!found){u.path=[];u.goal=null;return}
  }
  if(!u.goal||dist(goal,u.goal)>6||!u.path.length){
   u.goal=goal;this.route(u);
  }
 }
 order(u,p,queue=false){
 if(u.flee&&!p.retreat)return;
 if(u.focus!=null){this.stop(u)}
 u.focus=null;u.closing=false;u.fireId=null;u.fireWait=null;u.depart=this.tick;
 if(this.lab)this.trace.orders.push([this.tick,u.id,'move',{...p},queue]);
 if(queue&&u.goal){if(u.q.length<10)u.q.push({...p});return}
 if(!queue){u.q=[];u.navOrder=(u.navOrder||0)+1}u.aim=null;u.wind=0;u.mark=null;
 u.goal={...p};this.route(u)
 }
 route(u){
 let p=u.goal;if(!p)return;
 let target={...p,x:clip(p.x,-110,1310),y:clip(p.y,-70,870)};
 u.path=trail(u,target,this,u.rider?11:9);
 if(!u.path.length)u.path=trail(u,target,this,4);
 if(!u.path.length)u.goal=null;
 }
 stop(u){u.navOrder=(u.navOrder||0)+1;u.focus=null;u.fireWait=null;u.fireId=null;u.aim=null;u.mark=null;u.wind=0;u.path=[];u.q=[];u.goal=null;u.run=false}
 move(u,dt){
 if(!u.count)return;
 if(u.flee&&!u.path.length&&dist(u,fort[u.s])>=63&&this.tick%20===0)this.order(u,{...fort[u.s],retreat:true});
 let p=u.path[0],v=Types[u.k][3]*(this.pace===1?.56:.32),old={x:u.x,y:u.y};
 if(u.lag < -9&&!u.flee)v*=.18;
 if(u.en<15)u.run=false;
 if(u.carry>=0)v*=this.f[u.s]===1&&road(u)?.9:.75;
 if(road(u))v*=1.12;else if(grove(u))v*=this.f[u.s]===3&&u.k<5&&u.carry<0?.86:.72;
 if(u.form===1)v*=1.16;
 if(u.flee)v*=1.55;else if(u.eng&&p){
 let foe=this.units[u.contact[0]];
 if(foe&&(foe.x-u.x)*(p.x-u.x)+(foe.y-u.y)*(p.y-u.y)>0)v=0;else v*=.76
 }
 if(u.run&&u.carry<0&&p&&!u.flee){v*=1.35;u.en=Math.max(0,u.en-dt*(u.k===7?9:6))}
 if(p){
 let len=dist(u,p),step=Math.min(len,v*dt);if(len>.01){
 // Si se pierde el contacto durante un relevo, el estandarte espera al frente rezagado.
 if(!u.flee&&(u.lag < -1||u.narrow&&u.count>=6))for(const z of this.units){
  if(z.s===u.s||z.flee||z.count<5&&u.lag>=-1||Math.abs(z.x-u.x)>17||Math.abs(z.y-u.y)>17)continue;
  if((z.x-u.x)*(p.x-u.x)+(z.y-u.y)*(p.y-u.y)>0)step=Math.min(step,Math.max(0,dist(u,z)-13))
 }
 u.angle=Math.atan2(p.y-u.y,p.x-u.x);u.x+=Math.cos(u.angle)*step;u.y+=Math.sin(u.angle)*step;
 if(!this.valid(u)){Object.assign(u,old);this.route(u);return}
 u.walk+=step}
 if(len<=step+.1||len<1.5&&u.path.length>1){u.path.shift();if(!u.path.length){if(u.goal?.angle!=null)u.angle=u.goal.angle;u.goal=null;if(u.q.length)this.order(u,u.q.shift(),true)}}
 }
 u.idle=p?0:u.idle+dt;u.free=u.eng?0:u.free+dt;u.cd=Math.max(0,u.cd-dt);
 if(!p&&!u.eng)u.en=Math.min(100,u.en+dt*(5+(this.units.some(z=>z.s===u.s&&z.count&&z.k===9&&dist(u,z)<50)?2:0)));
 if(u.free>4&&this.tick-u.lastHit>100&&(!p||u.flee)){
  const home=dist(u,fort[u.s])<63;
  if(home||!this.units.some(z=>z.s!==u.s&&!z.flee&&dist(u,z)<85)){
   const rally=home||this.units.some(z=>z!==u&&z.s===u.s&&!z.flee&&z.h>=50&&dist(u,z)<68);
   const ceiling=home?100:Math.max(52,100-(1-u.count/u.total)*61);
   if(u.h<ceiling){u.h=Math.min(ceiling,u.h+dt*((home?7:rally?3.6:1.9)+(this.f[u.s]===0&&u.idle>=4&&this.v.some(v=>dist(u,v)<40)?2:0)));u.reason=home?'Campamento':rally?'Apoyo aliado':'Reagrupando'}
  }
 }
 if(u.flee&&dist(u,fort[u.s])<63&&!p&&u.count>=readyCount(u)&&u.h>=48&&this.tick>=u.panicUntil){u.flee=false;u.reason='Reagrupada';this.stop(u);this.spark(u.x,u.y,'rally',u.s)}
 if(this.tick%40===0&&u.idle>=2&&dist(u,fort[u.s])<63&&u.free>=5){
 let f=(u.flee&&u.squad.find(f=>!f.captain&&f.life<=0))||u.squad.find(f=>f.life>0&&f.life<f.maxLife);if(f){if(f.life<=0){u.count++;f.gap=0;f.uid+=65536;f.stun=0;f.attack=null;f.guard=0;f.vx=f.vy=0;f.detour=null;f.nav=null;f.x=f.px=u.x;f.y=f.py=u.y;f.style=(Math.imul(f.uid+103,2654435761)>>>0)}f.life=f.maxLife;}
 }
 if(u.k===8&&!this.built){u.build=!u.eng&&!p&&works.some(w=>dist(u,w)<31)?u.build+dt:0;if(u.build>=12){this.built=true;this.event('Pasarela abierta para ambos ejércitos')}}
 }
 // Física del juego en unidades de mapa y segundos. El estado de cada figura se serializa.
 initCombat(){
  this.seed=7031;this.shots=[];this.effects=[];this.tally=[0,1].map(()=>({fired:0,hit:0,friendly:0,ground:0,water:0,loss:0,strikes:0,blocks:0,misses:0,breaks:0}));
  for(let u of this.units){
   const rider=u.k>=5&&u.k<=7;
   Object.assign(u,{face:u.angle,rider,mass:[1,1.65,1.2,.92,1,.96,1.25,1.8,1,1.6][u.k],
    radius:rider?18:u.k===9?14:17,range:u.k===3?195:u.k===4?151:0,
    mode:0,closing:false,reload:0,wind:0,mark:null,hold:false,auto:true,contact:[],recoil:0,total:u.size||Types[u.k][1],count:u.size||Types[u.k][1],lastVolley:-9,lastHit:-1000,panicUntil:0,reason:"En orden",lossBurst:0,shock:0,broken:0,
    squad:Array.from({length:u.size||Types[u.k][1]},(_,j)=>({x:u.x,y:u.y,px:u.x,py:u.y,vx:0,vy:0,life:100,maxLife:100,captain:false,blink:0,duel:0,ready:0,stun:0,guard:0,attack:null,gap:0,j}))});
   // El mando ocupa un puesto real del primer rango. El carro queda reservado al vehículo.
   const width=rankWidth(u,u.total);
   u.officer=u.k===9&&u.total===1?-1:Math.max(u.k===9?1:0,Math.floor((width-1)/2));
   const officer=u.squad[u.officer];
   if(officer){officer.captain=true;officer.life=officer.maxLife=180}
   this.slots(u,true)
  }
 }
 random(){this.seed=(Math.imul(this.seed,1664525)+1013904223)>>>0;return this.seed/4294967296}
 // Puestos y orientación. El ancla es una orden, nunca un cuerpo sólido.
 slots(u,snap=false){
  const narrow=Math.abs(u.x-river(u.y))<82&&gates.some(y=>Math.abs(y-u.y)<28);
  const density=u.density??1,spacing=[1.015,1.075,1.36][density],gap=(u.rider?5.3:4.48)*spacing,
    pitch=(u.rider?10.6:u.k===9?9:5.0)*spacing,
    occupied=u.count+(u.count<u.total?u.squad.filter(f=>f.life<=0&&f.gap>this.tick).length:0),
    desired=rankWidth(u,occupied),
    cols=Math.max(1,Math.min(occupied,desired,narrow?Math.floor((u.lane?18:37)/gap):40)),
    rows=Math.ceil(occupied/cols),co=Math.cos(u.face),si=Math.sin(u.face);
  u.cols=cols;u.narrow=narrow;let rank=0;
  if(!u.orderIds)u.orderIds=u.squad.map(f=>f.j);
  // El relevo ocupa el hueco desde atrás, sin desplazar toda la fila lateralmente.
  if(u.vacancies&&u.vacancies<=this.tick){
   u.vacancies=0;
   for(let j=0;j<u.orderIds.length;j++){
    let z=u.squad[u.orderIds[j]];if(z.life>0)continue;
    if(z.gap>this.tick){u.vacancies=u.vacancies?Math.min(u.vacancies,z.gap):z.gap;continue}
    let k=j+cols;
    while(k<u.total&&u.squad[u.orderIds[k]].life<=0)k+=cols;
    if(k>=u.total){k=u.total-1;while(k>j&&u.squad[u.orderIds[k]].life<=0)k--}
    if(k>j)[u.orderIds[j],u.orderIds[k]]=[u.orderIds[k],u.orderIds[j]]
   }
  }
  for(const j of u.orderIds){
   const f=u.squad[j];
   if(f.life<=0){if(f.gap>this.tick)rank++;continue}
   if(f.uid===undefined){
    f.uid=u.id*64+j;f.style=(Math.imul(f.uid+103,2654435761)>>>0);f.stride=(f.style%101)/16;
    f.box=u.k===9&&j===0;f.r=f.box?3.6:u.rider?2.65:2.24;
    f.len=f.box?5.5:u.rider?5.3:2.5;f.shield=u.k===1||u.k===2;f.heading=u.face
   }
   let row=Math.floor(rank/cols),w=Math.min(cols,occupied-row*cols),l=(rank%cols-(w-1)/2)*gap,
       along=((rows-1)/2-row)*pitch;
   f.row=row;f.col=rank%cols;rank++;
   f.sx=u.x+co*along-si*l;f.sy=u.y+si*along+(u.lane||0)+co*l;
   f.px=f.x;f.py=f.y;
   if(snap){f.nav=null;f.detour=null;f.x=f.px=f.sx;f.y=f.py=f.sy;f.vx=f.vy=0;f.heading=u.face}
   else{
    // Variaciones estables por identidad. La compañía marca el rumbo, cada cuerpo ajusta su paso.
    let trait=(f.style>>>8)%101/100,beat=Math.sin(f.stride+(f.style%37)),reaction=(f.style>>>16)%6;
    let start=this.tick-(u.depart??-10);
    let pull=(f.stun>this.tick?.045:u.broken?.132:.28)*(.81+trait*.38);
    if(!u.flee&&start<reaction&&start>=0)pull*=.13;
    if(u.path.length&&!u.narrow&&!f.box){
     let offset=((f.style%17)-8)*.044;
     f.sx+=co*offset-si*beat*.16;f.sy+=si*offset+co*beat*.16
    }
    let dx=f.sx-f.x,dy=f.sy-f.y;
    let guide=navigate(this,u,f,dx,dy);
    if(guide){dx=guide.x-f.x;dy=guide.y-f.y}
    let rival,ride;
    if(u.eng&&!f.detour&&!f.box&&f.stun<=this.tick){
     let best=u.rider?16*16:13*13;
     for(let id of u.contact){
      let v=this.units[id];if(!v||v.flee)continue;
      for(let q of v.squad)if(q.life>0){
       const d=(q.x-f.x)**2+(q.y-f.y)**2;
       if(d<best){best=d;rival=q}
      }
     }
     if(u.rider&&rival&&best>1&&dx*dx+dy*dy<196&&clearLine(f,rival,0,this)){
      ride=this.rideDuel(u,f,rival,dx,dy);dx=ride.dx;dy=ride.dy
     }else if(rival&&best>1&&dx*dx+dy*dy<81&&clearLine(f,rival,0,this)){
      let d=Math.sqrt(best),step=clip(d-f.len-rival.len-(u.k===2?3:.7),-1.5,2.3);
      dx=dx*.43+(rival.x-f.x)*step/d;dy=dy*.43+(rival.y-f.y)*step/d;
     }
    }
    // Recuperar distancia en terreno libre sin acelerar al entrar en combate.
    const catchUp=!u.eng&&!guide&&u.path.length&&f.stun<=this.tick?1+.32*clip((dx*dx+dy*dy-64)/160,0,1):1;
    let vx=dx*pull,vy=dy*pull,lim=catchUp*(u.rider?2.24:1.72)*(.94+.12*trait+.035*beat),m=vx*vx+vy*vy;
    if(m>lim*lim){let a=lim/Math.sqrt(m);vx*=a;vy*=a}
    let accel=.35+.26*trait;
    f.vx+=clip(vx-f.vx,-accel,accel);f.vy+=clip(vy-f.vy,-accel,accel);
    f.x+=f.vx;f.y+=f.vy;
    if(u.rider){f.ridePhase=ride?.phase;if(!ride)f.rein=null}
    let angle=ride?.yaw??f.attack?.angle??(rival?Math.atan2(rival.y-f.y,rival.x-f.x):m>.3&&!u.eng?Math.atan2(dy,dx):u.face),turn=angle-f.heading;
    if(Math.abs(turn)>.0001)f.heading+=clip(Math.atan2(Math.sin(turn),Math.cos(turn)),-.14-.1*trait,.14+.1*trait)
   }
   f.ax=Math.cos(f.heading);f.ay=Math.sin(f.heading);
   if(f.blink)f.blink--;if(f.duel)f.duel--;
   if(snap){this.bound(f);f.px=f.x;f.py=f.y}
  }
 }
 // Jinete: elegir el hombro libre, aproximarse, descargar y abrir espacio.
 rideDuel(u,f,q,homeX,homeY){
  let d=Math.max(.01,dist(f,q)),nx=(q.x-f.x)/d,ny=(q.y-f.y)/d;
  let flank=u.narrow?1.9:3.7;
  if(!f.rein||f.rein.uid!==q.uid||this.tick>=f.rein.until){
   let side=(f.style&1)?1:-1,score=-Infinity;
   for(let sign of [side,-side]){
    const x=f.x-ny*flank*sign,y=f.y+nx*flank*sign;
    if(!ground(x,y,f.len,this))continue;
    let value=-.09*((x-f.sx)**2+(y-f.sy)**2);
    for(let z of u.squad)if(z!==f&&z.life>0){
     let r=(x-z.x)**2+(y-z.y)**2;
     if(r<43)value-=(43-r)*.34
    }
    if(value>score){score=value;side=sign}
   }
   f.rein={uid:q.uid,side:score===-Infinity?0:side,at:this.tick,until:this.tick+19+f.style%11}
  }
  const side=f.rein.side,elapsed=this.tick-f.rein.at;
  const recovering=this.tick-(f.swingAt??-100)<7;
  let phase=f.attack?'strike':recovering?'recover':elapsed<9?'turn':'press';
  let offset=phase==='turn'?1.62:phase==='strike'?.42:phase==='recover'?-1.08:.72;
  let tilt=phase==='strike'?.26:phase==='recover'?.7:.52;
  let push=clip(d-(q.len+f.len-1.45),-.8,2.35);
  if(recovering)push=-1.38;
  const tether=homeX*homeX+homeY*homeY>70?.36:.105;
  let lateral=side*offset*(u.narrow?.65:1);
  return {dx:nx*push-ny*lateral+homeX*tether,dy:ny*push+nx*lateral+homeY*tether,
    yaw:Math.atan2(ny,nx)+side*tilt,phase}
 }
 bound(f){
  const radius=f.len;
  f.x=clip(f.x,-120+radius,1320-radius);f.y=clip(f.y,-80+radius,880-radius);
  if(solids[bucket(f.x,f.y)]?.length)project(f);
  if(f.x>480&&f.x<720)riverside(f,this)
 }
 bodies(){
  const us=this.units;navFrame(this);
  for(let u of us){
   let face=u.wind&&u.mark?Math.atan2(u.mark.y-u.y,u.mark.x-u.x):u.angle;
   if(u.eng&&!u.flee){
    const other=us[u.contact[0]];
    if(other)face=Math.atan2(other.y-u.y,other.x-u.x)
   }
   if(face!==u.face)u.face+=clip(Math.atan2(Math.sin(face-u.face),Math.cos(face-u.face)),-.125,.125);

   let lane=0;
   if(Math.abs(u.y-400)<25||Math.abs(u.x-600)<110){
    for(const v of us){
     if(!v.count||u===v||v.s!==u.s||Math.abs(u.x-v.x)>82||Math.abs(u.y-v.y)>31)continue;
     if(u.flee!==v.flee||Math.cos(u.angle-v.angle)<-.6){
      let higher=(u.flee?3:u.carry>=0?2:1)-(v.flee?3:v.carry>=0?2:1)||u.id-v.id;
      lane=(higher>0?1:-1)*9.8;break
     }
    }
   }
   u.lane=lane;this.slots(u);u.contact.length=0;
  }
  this.separateRanks();
  for(const u of us){
   u.eng=!!u.contact.length;
   if(u.eng&&u.wind){u.wind=0;u.mark=null}
   let dx=0,dy=0;
   for(const f of u.squad)if(f.life>0){
    dx+=clip(f.x-f.sx,-22,22);dy+=clip(f.y-f.sy,-22,22);
    let a=f.x-f.px,b=f.y-f.py;f.travel=Math.sqrt(a*a+b*b);
    if(f.travel>.025)f.stride+=f.travel*(.74+(f.style%19)*.006)
   }
   u.lag=(dx*Math.cos(u.angle)+dy*Math.sin(u.angle))/Math.max(1,u.count);
   if(u.path.length&&!u.eng&&u.lag < -8)u.wait=(u.wait||0)+1;else u.wait=0
  }
 }
 separateRanks(){
  let n=1;for(let u of this.units)n+=u.total;
  if(!this._bins||this._bins.next.length<n)Object.defineProperty(this,'_bins',{configurable:true,value:{heads:new Int32Array(96*66),next:new Int32Array(n+32),items:[],owners:[]}});
  const {heads,next,items,owners}=this._bins;
  let count=0;
  for(const u of this.units)for(const f of u.squad)if(f.life>0){items[++count]=f;owners[count]=u;this.bound(f)}
  // Celdas de 16, envolvente de búsqueda de 3×3. Longitud máxima 11,6.
  for(let sweep=0;sweep<4;sweep++){
   heads.fill(0);let worst=0;
   for(let i=1;i<=count;i++){
    const p=items[i],a=owners[i],cell=bucket(p.x,p.y);
    for(let y=cell-96;y<=cell+96;y+=96)for(let x=y-1;x<=y+1;x++){
     for(let j=heads[x];j;j=next[j]){
      const q=items[j],b=owners[j],dx=q.x-p.x,dy=q.y-p.y,ds=dx*dx+dy*dy;
      if(ds>160)continue;
      let enemy=a.s!==b.s&&!a.flee&&!b.flee;
      if(!sweep&&enemy&&ds<(p.len+q.len+1.65)**2&&(!solids[bucket(p.x,p.y)].length||clearLine(p,q,0,this))){
       if(!a.contact.includes(b.id)){a.contact.push(b.id);b.contact.push(a.id)}
       p.duel=q.duel=3
      }
      if(ds>(p.len+q.len+.65)**2)continue;
      // Puntos más próximos de los ejes longitudinales, con topes en ambos extremos.
      const A=p.len-p.r,B=q.len-q.r,d=p.ax*q.ax+p.ay*q.ay,h=dx*p.ax+dy*p.ay,k=dx*q.ax+dy*q.ay;
      let t=clip((h-d*k)/Math.max(1e-6,1-d*d),-A,A),v=clip(d*t-k,-B,B);
      t=clip(h+d*v,-A,A);
      let nx=dx+q.ax*v-p.ax*t,ny=dy+q.ay*v-p.ay*t;
      let r2=nx*nx+ny*ny,gap=p.r+q.r;
      if(r2>=gap*gap&&!enemy&&!p.box&&!q.box)continue;
      let r=Math.sqrt(r2);
      if(r<.0001){nx=dx;ny=dy;r=Math.sqrt(ds);if(!r){nx=1;ny=0;r=1}}
      nx/=r;ny/=r;
      if(p.box||q.box){
       const support=(f,x,y)=>f.box?f.len*Math.abs(x*f.ax+y*f.ay)+f.r*Math.abs(x*f.ay-y*f.ax):f.r+(f.len-f.r)*Math.abs(x*f.ax+y*f.ay);
       r=Math.sqrt(ds)||.01;nx=dx/r;ny=dy/r;gap=support(p,nx,ny)+support(q,nx,ny)
      }
      if(enemy){
       if(p.shield&&h>0&&Math.abs(dx*p.ay-dy*p.ax)<2.5)gap+=.24;
       if(q.shield&&k<0&&Math.abs(dx*q.ay-dy*q.ax)<2.5)gap+=.24
      }
      if(r>=gap)continue;
      const delta=gap-r;worst=Math.max(worst,delta);
      let ma=a.mass*(a.flee?2:a.carry>=0?1.6:1),mb=b.mass*(b.flee?2:b.carry>=0?1.6:1);
      const shift=Math.min(delta,2.25)/(ma+mb);
      p.x-=nx*shift*mb;p.y-=ny*shift*mb;q.x+=nx*shift*ma;q.y+=ny*shift*ma;
      this.bound(p);this.bound(q)
     }
    }
    next[i]=heads[cell];heads[cell]=i
   }
   if(worst<.12)break
  }
 }
 spark(x,y,kind,s){
  this.effects.push({x,y,kind,s,at:this.tick});
  if(this.effects.length>170)this.effects.shift()
 }
 strain(u,value,cause){
  if(u.flee)return;
  u.h=clip(u.h-value,0,100);
  if(this.tick>= (u.reasonUntil||0)||value>=1){
   u.reason=cause;u.reasonUntil=this.tick+(value>=1?46:8)
  }
 }
 wound(u,f,amount,nx,ny){
  if(f.life<=0)return;
  u.lastHit=this.tick;f.blink=5;f.vx+=nx*1.7;f.vy+=ny*1.7;f.life-=amount;
  if(f.life<=0){
   if(f.captain){u.officerLost=this.tick}
   f.gap=this.tick+18;u.vacancies||=f.gap;f.attack=null;u.count--;u.lossBurst=Math.min(4,u.lossBurst+1);this.strain(u,(48/u.total)*(1+u.lossBurst*.16),u.lossBurst>=2?'Bajas seguidas':'Baja cercana');u.shock+=2.5;this.tally[u.s].loss++;this.spark(f.x,f.y,'fall',u.s);if(!u.count&&u.flee){
    this.stop(u);u.reason='Sin supervivientes';this.event('Eliminada · '+Types[u.k][0])
   }else if(u.count<=retreatLimit(u))this.retreat(u)
  }
 }
 retreat(u){
  if(u.flee||u.count>retreatLimit(u))return;
  u.reason=u.count?'Quedan '+u.count+'/'+u.total:'Sin supervivientes';
  for(const f of u.squad){f.attack=null;f.duel=null}
  u.contact=[];
  if(u.carry>=0){let v=this.v[u.carry];v.token='lost';v.drop={x:u.x,y:u.y};v.carrier=-1;u.carry=-1;this.event('Sello caído · '+v.name)}
  u.flee=true;u.panicUntil=this.tick+140;this.spark(u.x,u.y,'rout',u.s);this.event((u.count?'Retirada · ':'Eliminada · ')+Types[u.k][0]+' · '+u.reason);u.broken=0;u.shock=0;u.eng=false;u.run=false;u.free=0;u.wind=0;u.mark=null;u.aim=null;
  if(u.count)this.order(u,{...fort[u.s],retreat:true});else this.stop(u)
 }
 clash(){
  // Preparación y resolución separadas para no favorecer al primer bando.
  const hits=[],t=this.tick;
  for(const u of this.units){
   if(u.count<=retreatLimit(u)&&!u.flee)this.retreat(u);
   if(u.broken)u.broken--;
   u.shock=Math.max(0,u.shock-.085);u.lossBurst=Math.max(0,u.lossBurst-.012);
   if(u.eng&&!u.flee&&t%20===0){
    if(u.en<25)this.strain(u,.6,'Agotamiento');
    if(u.contact.length>=2)this.strain(u,.85,'En inferioridad')
   }
   if(!u.eng||u.flee){
    if(u.inFight)for(const f of u.squad)f.attack=null;
    u.inFight=false;continue
   }
   u.inFight=true;
   const es=u.contact.map(i=>this.units[i]).filter(v=>!v.flee);
   if(!es.length)continue;
   if(this.f[u.s]===2&&u.cd===0&&this.units.some(z=>z!==u&&z.s===u.s&&!z.flee&&dist(z,u)<61)){u.h=Math.min(100,u.h+8);u.cd=45}
   u.en=Math.max(0,u.en-.105);
   const strength=(Types[u.k][4]+((u.k===1&&u.idle>=3||u.k===2&&pass(u))?2:0))*
    (.65+.0035*u.en)*(u.form===1?.88:u.form===2&&u.idle>=2?1.08:1)*Math.sqrt(u.count/u.total);
   const reach=u.range?kits[u.k].blade:u.k===2?12:u.rider?12.4:9.6;
   for(const f of u.squad){
    if(f.life<=0||f.stun>t)continue;
    if(f.attack){
     const a=f.attack,v=this.units[a.id],q=v.squad[a.j];
     if(t<a.at)continue;
     f.attack=null;f.ready=t+(f.captain?6+t%4:10+(f.j*7+t)%8)+(u.broken?9:0)+Math.ceil(Math.max(0,40-u.h)/10);
     if(q.life<=0||v.flee||!es.includes(v)||dist(f,q)>reach+1||!clearLine(f,q,0,this)){
      this.tally[u.s].misses++;continue
     }
     const angle=Math.atan2(q.y-f.y,q.x-f.x);
     const block=q.shield&&!v.broken&&q.stun<=t&&Math.cos(angle-v.face)<-.25&&this.random()<(q.captain?.46:v.k===1?.40:v.form===2?.21:.12);
     hits.push({u,v,f,q,angle,block,damage:(10+strength*2.15)*(f.captain?1.3:1)*(u.broken?.68:1)*(kits[u.k]?.power??1)});
     continue
    }
    if(f.ready>t||(t+f.j*3+u.id)%(f.captain?2:5)!==0)continue;
    let best=reach*reach;
    for(const v of es)for(const q of v.squad){
     if(q.life<=0||v.flee)continue;
     const dx=q.x-f.x,dy=q.y-f.y,d=dx*dx+dy*dy;
     if(d<reach*reach&&d*(v.id===u.focus?.2:1)<best&&(!solids[bucket(f.x,f.y)].length||clearLine(f,q,0,this))){
      best=d*(v.id===u.focus?.2:1);f.attack={id:v.id,j:q.j,start:t,at:t+(f.captain?3:5+f.j%3),angle:Math.atan2(dy,dx)}
     }
    }
   }
  }
  for(const {u,v,f,q,angle,block,damage} of hits){
   if(q.life<=0)continue;
   const x=(q.x+f.x)/2,y=(q.y+f.y)/2;
   if(block){f.swingAt=t;q.guard=t+6;this.tally[v.s].blocks++;this.spark(x,y,'block',v.s);continue}
   f.swingAt=t;this.tally[u.s].strikes++;this.wound(v,q,damage,Math.cos(angle),Math.sin(angle));
   q.stun=t+5;q.attack=null;q.ready=Math.max(q.ready,t+7);
   this.strain(v,damage*.010,"Combate");v.shock+=1.05;this.spark(x,y,'clash',u.s)
  }
  for(const u of this.units){
   if(u.flee)continue;
   if(!u.broken&&u.eng&&u.shock>=10){
    u.broken=54;u.shock=0;this.tally[u.s].breaks++;
    const close=this.units.filter(z=>z!==u&&z.s===u.s&&!z.flee&&dist(z,u)<66);
    this.strain(u,close.length?3:6,close.length?'Brecha con apoyo':'Brecha sin apoyo');
    for(const z of close)if(!z.echoUntil||z.echoUntil<=t){this.strain(z,1.5,'Ruptura aliada');z.echoUntil=t+140}
    this.spark(u.x,u.y,'break',u.s);
    this.event('Fila rota · '+Types[u.k][0]+' · '+Sides[this.f[u.s]][0])
   }

  }
 }
 canAim(u,p){let r=dist(u,p);return u.range&&u.mode!==1&&r<=u.range&&r>=minShot(u)&&p.x>=-120&&p.y>=-80&&p.x<=1320&&p.y<=880}
 volley(u,p){
  const kit=kits[u.k];
  // Anticipar el desplazamiento de la retaguardia solo al soltar. Cada flecha conserva tx y ty.
  if(p.flee&&p.count){
   let x=0,y=0,vx=0,vy=0;
   for(let f of p.squad)if(f.life>0){x+=f.x;y+=f.y;vx+=f.x-f.px;vy+=f.y-f.py}
   let n=p.count,t=Math.min(33,20*dist(u,p)/kit.speed);
   let lead={x:(x+vx*t)/n,y:(y+vy*t)/n};
   if(this.canAim(u,lead))p=lead;
   else if(this.canAim(u,{x:x/n,y:y/n}))p={x:x/n,y:y/n}
  }
  const bow=u.k===3,live=u.squad.filter(f=>f.life>0),n=live.length;
  for(let i=0;i<n;i++){
   let f=live[i],a=this.random()*Math.PI*2,r=Math.sqrt(this.random())*Math.min(kit.spread,dist(u,p)*.32);
   let x=p.x+Math.cos(a)*r,y=p.y+Math.sin(a)*r,len=Math.hypot(x-f.x,y-f.y);
   f.firedAt=this.tick;this.shots.push({s:u.s,owner:u.id,from:f.uid,x0:f.x,y0:f.y,x:f.x,y:f.y,z:3,tx:x,ty:y,age:0,
    duration:Math.max(.48,len/kit.speed),arc:bow?27:17,power:bow?12:16});
   this.tally[u.s].fired++
  }
  u.lastSize=n;u.reload=bow?3.4:4.65;u.lastVolley=this.t;u.en=Math.max(0,u.en-4);u.mark=null
 }
 flight(dt){
  let pending=[];
  for(let p of this.shots){
   let ax=p.x,ay=p.y,az=p.z;
   p.age=Math.min(p.duration,p.age+dt);let q=p.age/p.duration;
   p.x=p.x0+(p.tx-p.x0)*q;p.y=p.y0+(p.ty-p.y0)*q;p.z=3*(1-q)+4*p.arc*q*(1-q);
   let victim=null,body=null,first=2;
   // Barrido relativo entre el segmento descendente y el desplazamiento de la figura.
   if(q>.5&&p.z<=7){
    for(let u of this.units)if(u.count&&(u.flee||Math.abs(u.x-p.x)<56&&Math.abs(u.y-p.y)<56)){
     for(let f of u.squad)if(f.life>0){
      let height=u.rider?7:5;if(p.z>height)continue;
      let x=ax-f.px,y=ay-f.py,vx=p.x-f.x-x,vy=p.y-f.y-y;
      let start=az>height?(az-height)/(az-p.z):0;
      let l=vx*vx+vy*vy,r=u.rider?3.75:3.12;
      let h=clip(-(x*vx+y*vy)/(l||1),start,1);
      if((x+vx*h)**2+(y+vy*h)**2>r*r)continue;
      let dot=x*vx+y*vy,disc=dot*dot-l*(x*x+y*y-r*r);
      let at=l?Math.max(start,(-dot-Math.sqrt(Math.max(0,disc)))/l):start;
      if(at<first){first=at;victim=u;body=f}
     }
    }
   }
   let cover;
   if(Math.min(az,p.z)<14){
    for(let j=1;j<=4;j++){
     let t=j/4;if(t>first)break;
     let x=ax+(p.x-ax)*t,y=ay+(p.y-ay)*t,h=az+(p.z-az)*t;
     let obstruction=solids[bucket(x,y)]?.find(o=>h<({tree:9,house:10,wall:8,tower:13,ridge:14}[o.kind])&&blocks(x,y,o,0));
     if(obstruction||h<3&&[400,541].some(gy=>(gy===400||this.built)&&Math.abs(x-river(gy))<55&&Math.abs(Math.abs(y-gy)-24)<2)){cover={x,y};break}
    }
   }
   if(cover){this.tally[p.s].ground++;this.spark(cover.x,cover.y,'ground',p.s)}
   else if(victim){
    const a=Math.atan2(p.y-ay,p.x-ax),friend=p.s===victim.s;
    this.wound(victim,body,p.power,Math.cos(a),Math.sin(a));this.strain(victim,p.power*.016,"Bajo fuego");
    this.tally[p.s][friend?'friendly':'hit']++;this.spark(ax+(p.x-ax)*first,ay+(p.y-ay)*first,friend?'friend':'impact',victim.s);

   }else if(q>=1){
    let kind=Math.abs(p.x-river(p.y))<waterHalf&&crossing(p.y,this)<0?'water':'ground';this.tally[p.s][kind]++;this.spark(p.x,p.y,kind,p.s)
   }else pending.push(p)
  }
  this.shots=pending
 }
 // Elegir un sector con menor exposición aliada. No modifica flechas en vuelo.
 sector(u,v){
  const r=u.k===3?18:13,near=[];
  for(const z of this.units)if(z!==u&&z.s===u.s&&z.count&&dist(z,v)<85)
   for(const f of z.squad)if(f.life>0&&dist(f,v)<55)near.push(f);
  if(!near.length)return v;
  let best=null,score=0;
  for(let p of [v,...v.squad]){
   if(p.life<=0||!this.canAim(u,p)||dist(v,p)>26)continue;
   let safe=r+5;
   for(let f of near){safe=Math.min(safe,dist(p,f)-f.r);if(safe<r*.73)break}
   if(safe>=r*.73&&safe>score){best=p;score=safe;if(safe>=r+2)break}
  }
  return best
 }
 firePoint(u){
  u.fireWait=null;
  if(u.aim)return this.canAim(u,u.aim)?u.aim:null;
  if(u.focus!=null){let v=this.targetOf(u);return v&&this.canAim(u,v)?v:null}
  if(!u.auto)return null;
  let visible=this.units.filter(v=>v.s!==u.s&&v.count&&this.visible(v,u.s));
  let candidates=visible.filter(v=>this.canAim(u,v)).sort((a,b)=>Number(!!a.flee)-Number(!!b.flee)||dist(u,a)-dist(u,b));
  for(let v of candidates){let p=this.sector(u,v);if(p){u.fireId=v.id;return p}}
  u.fireWait=candidates.length?'Aliados cerca':visible.some(v=>dist(u,v)<minShot(u))?'Muy cerca':visible.length?'Fuera de alcance':'Sin blancos';
  return null
 }
 ranged(dt){
  this.effects=this.effects.filter(z=>this.tick-z.at<24);
  for(let u of this.units)if(u.range){
   u.reload=Math.max(0,u.reload-dt);
   if(u.flee||swordOut(u)||u.carry>=0||u.path.length){u.wind=0;u.mark=null;continue}
   if(u.wind>0){
    if(--u.wind===0){
     let p=this.firePoint(u);
     if(p)this.volley(u,p);else u.mark=null;
    }
    continue
   }
   if(u.reload>0||u.idle<.4)continue;
   let mark=this.firePoint(u);
   if(mark){u.mark={x:mark.x,y:mark.y};u.wind=u.k===3?9:14}
  }
  this.flight(dt)
 }
 setupLab(cfg){
  this.lab=JSON.parse(JSON.stringify(cfg));this.drill=true;this.units=[];this.limit=cfg.seconds;this.warning=this.flood=1e6;
  this.trace={config:this.lab,orders:[],events:[],seconds:[],steps:0};
  this.f=cfg.teams.map(t=>t.house);
  for(let i=0;i<2;i++){
   const t=this.lab.teams[i];
   const u=spawn(t.k,i,0,i);
   Object.assign(u,{x:600+(i?1:-1)*cfg.offset,y:400,size:t.n,en:t.energy,h:100,form:cfg.form,density:cfg.density});
   this.units.push(u)
  }
  this.initCombat();this.seed=cfg.seed>>>0;
  for(const u of this.units)if(!u.range||!this.canAim(u,this.units[1-u.s]))this.order(u,{x:600,y:400})
 }
 labAI(){
  for(const u of this.units){
   let other=this.units[1-u.s];
   if(u.range&&u.path.length&&this.canAim(u,other)&&!u.flee&&!u.manual)this.stop(u);
   if(!u.manual&&!u.eng&&!u.flee&&!other.flee&&!u.path.length&&(!u.range||!this.canAim(u,other)))this.order(u,{x:other.x,y:other.y})
  }
 }
 measure(){
  let log=this.trace;log.steps=this.tick;
  for(const e of this.effects)if(e.at===this.tick)log.events.push([e.at,e.kind,e.s,+e.x.toFixed(2),+e.y.toFixed(2)]);
  if(this.tick%20===0)log.seconds.push({step:this.tick,teams:this.units.map(u=>({x:u.x,y:u.y,count:u.count,morale:u.h,reason:u.reason,contact:u.eng,waiting:u.wait||0,...this.tally[u.s]}))})
 }
 setupDrill(){
  this.drill=true;this.units=[];this.flood=10000;this.warning=9999;this.limit=60;
  for(let s of [0,1])for(let [j,k] of [3,1,2,4].entries()){
   let u=spawn(k,s,j,this.units.length),sign=s?1:-1;
   u.x=600+sign*[115,45,88,108][j];u.y=[343,400,400,457][j];
   this.units.push(u);
  }
  this.initCombat();
  for(let u of this.units)if(!u.range)this.order(u,{x:u.s?555:645,y:400});
 }
 ai(s){
 const squad=this.units.filter(u=>u.s===s),active=this.v.filter(v=>v.token!=='safe');
 if(!active.length)return;
 const rivals=this.units.filter(v=>v.s!==s&&!v.flee&&this.visible(v,s));
 squad.forEach((u,j)=>{
 if(u.flee||u.focus!=null)return;
 let v=active[s?active.length-1-(j%active.length):j%active.length];
 if(this.style===1&&j%2===0)v=active.find(z=>z.i===1)||v;
 if(this.style===2&&j%3!==1)v=active.find(z=>z.token==='carried'&&this.units[z.carrier].s!==s)||active.find(z=>z.i===(s?2:0))||v;
 let p=v.token==='here'?v:v.token==='lost'?v.drop:this.units[v.carrier];
 if(u.range&&u.carry<0&&!u.eng&&rivals.some(r=>this.canAim(u,r))){if(u.path.length)this.stop(u);return}
 let near=rivals.filter(r=>dist(u,r)<78).sort((a,b)=>dist(a,u)-dist(b,u))[0];
 if(u.carry>=0)p=fort[s];
 else if(near&&near.carry>=0)p=near;
 else if(near&&dist(u,p)>52&&u.k!==9)p=near;
 if(u.k===9)p=squad.find(z=>z.carry>=0)||squad[1];if(this.t>=this.limit&&u.carry<0)p=sites[1];
 if(!p)return;
 let radius=p.s!=null&&p.s===u.s?36:((j%2)*12+13);
 let goal=u.carry>=0?{...fort[s]}:{x:p.x+Math.cos(j*2.4)*radius*(s?-1:1),y:p.y+Math.sin(j*2.4)*radius*(s?-1:1)};
 if(dist(u,goal)>17&&(!u.goal||dist(goal,u.goal)>22))this.order(u,goal);
 u.run=u.en>55&&dist(u,p)>180&&u.carry<0
 })
 }
 objectives(dt){
 for(let v of this.v){
 let pos=v.token==='lost'?v.drop:v;
 let near=this.units.filter(u=>!u.flee&&dist(u,pos)<(v.token==='lost'?30:39)),s=near[0]?.s;
 if(v.token==='carried'){
 let u=this.units[v.carrier];u.del=dist(u,fort[u.s])<52?(u.del||0)+dt:0;
 if(u.del>=2){v.token='safe';v.by=u.s;v.carrier=-1;u.carry=-1;u.del=0;this.score[u.s]++;this.event((u.s?'Rival':'Tu ejército')+' entrega el sello de '+v.name);if(this.score[u.s]>=2)this.end(u.s,'Dos sellos entregados')}
 }
 if(v.token==='lost'){
 let u=near.find(u=>u.k!==9&&u.carry<0);if(!u||near.some(z=>z.s!==s)){v.pick=0;continue}
 if(u.id!==v.who){v.who=u.id;v.pick=0}
 v.pick+=dt/(u.k===6?1:3);if(v.pick>=1)this.take(v,u);continue
 }
 let eligible=near.filter(u=>u.k!==9&&u.k!==5&&u.carry<0);
 if(!near.some(z=>z.s===v.team&&z.k!==9&&z.k!==5)){v.cap=0;v.team=-1}
 if(!eligible.length||near.some(u=>u.s!==s))continue;
 if(v.owner===s&&v.token!=='here')continue;
 v.team=s;v.cap+=dt/(eligible.some(u=>u.k===0)?6:8);
 if(v.cap>=1){v.owner=s;v.cap=0;if(v.token==='here')this.take(v,eligible[0])}
 }
 }
 take(v,u){v.token='carried';v.carrier=u.id;v.pick=v.cap=0;u.carry=v.i;u.del=0;u.run=false;this.order(u,fort[u.s]);this.event((u.s?'Rival':'Tu compañía')+' recoge un sello y vuelve al campamento')}
 end(s,msg){if(this.over===null){this.over=s;this.why=msg}}
 step(bot=false){
 if(this.over!==null)return;
 let dt=.05;this.tick++;this.t=this.tick*dt;
 if(this.tick===this.warning*20)this.event('El vado sur se cierra pronto');
 if(this.closed!==(this.t>=this.flood&&this.t<this.reopen)){
 this.closed=!this.closed;this.event(this.closed?'Crecida · vado sur cerrado':'El vado sur vuelve a abrir');
 for(let u of this.units){if(this.closed&&Math.abs(u.y-640)<60){
  if(!this.valid(u))Object.assign(u,bank(side(u),640));
  for(let f of u.squad)if(f.life>0&&!riverFree(f.x,f.y,f.len,this)){this.bound(f);f.px=f.x;f.py=f.y;f.detour=null}
 }
 if(u.goal)this.route(u)}
 for(let v of this.v)if(v.token==='lost'&&!this.valid(v.drop))v.drop=bank(side(v.drop),v.drop.y)
 }
 if(this.tick%5===1){
  if(this.lab){this.labAI()}else if(this.drill){
   for(let u of this.units)if(u.s===1&&!u.range&&!u.flee&&!u.eng&&!u.path.length){let target=this.units.filter(z=>z.s===0&&!z.flee).sort((a,b)=>dist(u,a)-dist(u,b))[0];if(target)this.order(u,{x:target.x,y:target.y})}
  }else{this.ai(1);if(bot)this.ai(0)}
 }
 for(let u of this.units)if(u.focus!=null)this.track(u);
 for(let u of this.units)this.move(u,dt);
 this.bodies();this.ranged(dt);
 this.clash();
 if(this.drill){
  if(this.lab)this.measure();
  if(this.t>=(this.lab?this.limit:60)){let margin=this.tally[1].loss-this.tally[0].loss;this.end(margin===0?-1:margin>0?0:1,'Fin de la práctica · balance de bajas')}
  return
 }
 this.objectives(dt);
 if(this.t>=this.limit){
 let diff=this.score[0]-this.score[1]||this.v.reduce((a,v)=>a+(v.owner===0?1:v.owner===1?-1:0),0);
 if(diff)this.end(diff>0?0:1,'Ventaja al caer el sol');
 else {let o=this.v[1].owner;for(let k of [0,1])this.tie[k]=o===k&&!this.units.some(z=>z.s!==k&&!z.flee&&dist(z,sites[1])<39)&&this.units.some(z=>z.s===k&&!z.flee&&dist(z,sites[1])<39)?this.tie[k]+dt:0;
 if(Math.max(...this.tie)>=10)this.end(this.tie[0]>this.tie[1]?0:1,'Dominio del puente');else if(this.t>=this.limit+60)this.end(-1,'Tiempo agotado')}
 }
 }
}
if(typeof module!=='undefined')module.exports={kits,doctrines,minShot,swordOut,retreatLimit,readyCount,Battle,army,Types,fort,sites,side,dist,terrain,occupied,road,ground,trail,river,gates,waterHalf,riverFree,shore,crossing,streets,clearLine,blocks,deckHalf};

const fog=make(1440,960),fc=fog.getContext('2d');fc.translate(120,80);
function figure(d,k,F,t){
 let [_,col,l]=F;
 el(d,1,1,6,3.4,'#33261566');
 if(k===9){box(d,-6,-4,12,8,'#824f28');box(d,-5,-3,10,6,'#ffe5ab');for(let x of [-4,2])for(let y of [-5,3])box(d,x,y,3,2,'#412c23');box(d,-1,-3,2,6,col);return}
 if(k>=5&&k<=7){
 el(d,-2,0,6.8,3.4,k===7?'#553723':'#ad6540');el(d,5.6,0,3.3,2.1,'#603e2c');box(d,-6,-3,3,6,col);box(d,4,-2,1,4,l)
 }
 let leg=Math.sin(t)*1.1;box(d,-2+leg,-3.3,3,2,'#3f3021');box(d,-2-leg,1.3,3,2,'#3f3021');
 el(d,-.7,0,3.8,3.4,'#352c27');el(d,-.65,0,3.3,3,col);
 if(k===1||k===2){box(d,1,-4,2.7,7.5,l);box(d,2,-3,1,5,col)}
 if(k===2||k===6)path(d,[[-2,2],[8,2]],'#4f341b',.9);
 if(k===3||k===4){d.strokeStyle='#edd89a';d.lineWidth=.8;d.beginPath();d.arc(1,0,4,-1.6,1.6);d.stroke()}
 el(d,0,0,2.2,2.1,'#413831');el(d,0,-.4,1.9,1.7,k===0||k===8?'#e0b168':'#e1e0ce');el(d,.5,-1,.9,.66,'#fff5c6');
 if(k===7||k===4)box(d,-3,-1,3,1.5,col)
}

function crest(d,u,x,y,s){
 let f=battle.f[u.s],F=Sides[f],p=selected.includes(u),w=13*s;
 d.save();d.translate(x,y);d.scale(s,s);
 const shapes=[[[-14,-12],[14,-12],[13,7],[0,16],[-13,7]],[[-15,-11],[10,-11],[16,0],[10,12],[-15,12],[-11,0]],[[0,-16],[16,0],[0,16],[-16,0]],[[-16,-12],[16,-12],[11,8],[0,15],[-11,8]]];
 path(d,shapes[f],F[2]);path(d,shapes[f],p?'#fff18a':'#292826',p?3:2,true);d.scale(.88,.88);path(d,shapes[f],F[1]);
 tx(d,Types[u.k][6],0,0,'bold 15px Georgia','#fff6d6');d.restore()
}
function ring(x,y,r,col,w=2,p=1){c.beginPath();c.arc(x,y,r,-Math.PI/2,TAU*p-Math.PI/2);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function plaque(s,x,y,col='#ffe9b3',z=12){
 let k=clip(1/scale,.56,1.8);c.save();c.translate(x,y);c.scale(k,k);let f='bold '+z+'px Segoe UI';c.font=f;let w=c.measureText(s).width+16;
 c.fillStyle='#13272aef';c.beginPath();c.roundRect(-w/2,-11,w,22,5);c.fill();tx(c,s,0,-.5,f,col);c.restore()
}
// Dibujar las figuras en sus posiciones físicas y separar la capa de insignias.
function soldier(c,u,f,F,phase){
 const k=u.k,col=F[1],trim=F[2],ink='#231e20',metal=k===0||k===8?'#aa7140':'#8096a1',
 skin=f.j%2?'#c18254':'#edba83',step=f.travel>.025&&(!u.eng||u.rider)?Math.sin(phase):0,hand=f.duel?.85*Math.sin(phase):0;
 const shape=(pts,color)=>path(c,pts,color),stroke=(pts,color,w)=>path(c,pts,color,w);
 if(f.box){figure(c,9,F,phase);return}
 if(u.rider){
  let hide=f.j%2?'#925131':'#624334';
  for(let end of [-1,1])for(let side of [-1,1]){
   let foot=end*3.6+step*side*end*1.02;
   stroke([[end*2.6,side*1.08],[foot,side*2.08],[foot+.5,side*2.32]],ink,.6);
   el(c,foot+.46,side*2.3,.44,.31,'#2f211e')
  }
  shape([[-5,-1.2],[-3.5,-2.18],[.5,-1.93],[3,-1.25],[4.9,-1.1],[5.8,-.65],[5.8,.64],[3.4,1.1],[1,1.95],[-3.5,2.18],[-5,1.2]],hide);
  stroke([[-4.3,0],[-5.75,step*.5],[-6.8,.56*step]],'#322621',.65);
  stroke([[.55,-.86],[3.8,-1.02],[4.9,0],[3.8,1.02],[.55,.86]],trim,.14);
  stroke([[1.2,-.12],[3.1,-.4],[4.3,-.1]],'#261f1b',.78);
  stroke([[3.6,-.95],[3.25,-1.62],[4.4,-.84]],ink,.35);
  stroke([[3.6,.95],[3.25,1.62],[4.4,.84]],ink,.35);
  box(c,4.92,-.82,.24,1.64,trim);box(c,-2.52,-1.94,2.8,3.88,col)
  if(f.captain){
   let hem=step*.52;
   shape([[1,-1.7],[-6,-2.7+hem],[-4.6,hem],[-6,2.7+hem],[1,1.7]],'#ffe198');
   shape([[1,-1.45],[-5.35,-2.33+hem],[-4,hem],[-5.35,2.33+hem],[1,1.45]],col);
   stroke([[-4,hem],[0,0]],'#ffdc74',.42)
  }
 }
 for(let side of [-1,1]){
  let stride=side*step*.85;
  stroke([[-.64,side*.64],[-1.4+stride,side*1.06],[-1.91+stride,side*1.15]],'#382722',.69);
  stroke([[-1.93+stride,side*1.14],[-1.26+stride,side*1.15]],'#171b1f',.53)
 }
 shape([[-.53,-1.25],[-2.7,-1.46+step*.19],[-2.28,-.24],[-2.94,1.19+step*.23],[-.5,1.35]],'#3b2526');
 shape([[-.48,-1.14],[-2.43,-1.26+step*.19],[-2.03,-.12],[-2.67,1.04+step*.23],[-.41,1.16]],col);
 stroke([[-2.05,-1.14],[-1.91,-.08],[-2.24,1.01]],trim,.18);
 shape([[-1.45,-.96],[.38,-1.62],[1.04,-.78],[1.04,.78],[.38,1.62],[-1.45,.96]],ink);
 shape([[-1.28,-.8],[.34,-1.41],[.84,-.59],[.84,.59],[.34,1.41],[-1.28,.8]],col);
 box(c,-1.21,-.97,.32,1.94,'#593720');box(c,-1.19,-.2,.28,.4,trim);
 for(let side of [-1,1]){
  const hx=side>0?1.21+hand:1.32,hy=side*1.41;
  let pts=[[.04,side*1.04],[-.29-side*step*.25,side*1.89],[hx,hy]];
  stroke(pts,ink,.89);stroke(pts,col,.62);
  el(c,.02,side*1.45,.69,.54,ink);el(c,.07,side*1.41,.57,.41,metal);el(c,.24,side*1.33,.31,.19,'#e8e7cf');
  el(c,hx,hy,.34,.33,skin)
 }
 // Equipo visible a distancia de inspección.
 if(u.range){
  stroke([[-1.94,-1.28],[-1.55,.82]],'#3a2418',.79);
  stroke([[-1.94,-1.28],[-1.55,.82]],'#93572f',.51);
  for(let j=-1;j<=1;j++)stroke([[-1.9+j*.18,-1.18],[-2.13+j*.32,-1.94]],'#f3d6a3',.12)
 }
 if(f.shield){
  let x=1.18+step*.19;
  shape([[x-.95,-1.84],[x+.68,-2.41],[x+1.28,-1.38],[x+.95,-.42],[x-.62,-.84]],ink);
  shape([[x-.67,-1.72],[x+.59,-2.17],[x+1.04,-1.35],[x+.78,-.67],[x-.5,-.97]],trim);
  shape([[x-.4,-1.62],[x+.52,-1.93],[x+.82,-1.34],[x+.63,-.91],[x-.3,-1.12]],col);
  stroke([[x-.24,-1.7],[x+.59,-1.14],[x+.51,-1.77]],trim,.14);el(c,x+.31,-1.36,.22,.22,trim)
 }
 if(k===8){
  stroke([[.4,1.5],[3.1,1.23]],'#533521',.33);
  shape([[2.58,.48],[3.25,.38],[3.49,1.94],[2.75,1.84]],ink);
  box(c,2.78,.55,.42,1.1,'#b9c6c9')
 }else if(k===2||k===6){
  stroke([[-2.6,1.57],[5.7+hand,1.24]],'#51341e',.24);
  if(f.captain)shape([[4.96+hand,1.28],[3.51+hand,1.99],[4.07+hand,1.14]],'#ffca47');
  shape([[5.1+hand,.91],[6.56+hand,1.18],[5.1+hand,1.48]],'#e0e5e3')
 }else if(u.range&&!swordOut(u)){
  let x=1.64;
  stroke([[x-.44,-1.84],[x+.56,-.82],[x+.72,0],[x+.56,.82],[x-.44,1.84]],'#3b2819',.27);
  stroke([[x-.44,-1.84],[u.wind?.12:x-.65,0],[x-.44,1.84]],'#f5e4b7',.12);
  if(k===4)stroke([[.77,0],[3.36,0]],'#553622',.34)
 }else{
  stroke([[.87+hand,1.46],[3.98+hand,1.13]],'#252629',.41);
  stroke([[1.61+hand,1.36],[3.94+hand,1.08]],'#fcf9df',.21);
  stroke([[1.57+hand,.94],[1.69+hand,1.82]],trim,.22)
 }
 // Yelmo facetado con cara, visera y nasal.
 shape([[-.87,-.64],[-.24,-1.06],[.72,-.87],[1.32,-.48],[1.33,.58],[.46,1],[-.72,.76]],ink);
 box(c,.64,-.55,.73,1.1,skin);
 shape([[-.74,-.56],[-.13,-.9],[.73,-.73],[1.01,-.41],[.82,.61],[.31,.81],[-.64,.54]],u.range?col:metal);
 stroke([[-.5,-.49],[.12,-.69],[.76,-.5]],'#e7e6d5',.24);
 stroke([[.97,-.6],[1.04,.58]],ink,.23);
 stroke([[-.58,0],[1.36,0]],k===1?trim:'#e1d9bd',.19);
 if(f.captain){
  // Espada enfundada, manto bordado y cimera transversal.
  stroke([[-2.91,1.64],[.42,1.14]],'#301a11',.47);
  stroke([[-2.91,1.64],[.42,1.14]],'#ffcc57',.19);
  stroke([[-.24,.81],[-.08,1.7]],'#ffdf77',.24);
  shape([[-.82,-1.17],[-3.79,-1.81+step*.3],[-3.35,0],[-3.92,1.54+step*.21],[-.72,1.03]],'#ffcf50');
  shape([[-1,-.91],[-3.47,-1.46+step*.3],[-2.96,0],[-3.49,1.23+step*.21],[-.93,.81]],col);
  stroke([[-2.9,-1.2],[-2.43,0],[-2.98,1.02]],'#fff0b5',.18);
  el(c,0,0,1.07,.96,'#58361d');el(c,.1,-.04,.97,.85,'#e59a21');
  el(c,.4,-.25,.49,.39,'#ffed96');
  stroke([[.9,-.69],[1.27,.01],[.85,.68]],'#ffe4a1',.24);
  for(let i=-4;i<=4;i++){
   let x=-1.62+.048*i*i,y=i*.5;
   stroke([[-.18,i*.19],[x,y]],'#572515',.54);stroke([[-.18,i*.19],[x,y]],i%2?'#e87b21':'#ffce4c',.34);
   el(c,x,y,.2,.2,'#fff4b2')
  }
 }
}
// Atlas generado al primer uso. Evita reconstruir el detalle de cada uniforme por cuadro.
function mirrorTint(u){return !!battle.lab&&u.s===1&&battle.f[0]===battle.f[1]}
function teamInk(u){
 let f=Sides[battle.f[u.s]];
 return mirrorTint(u)?[f[0],battle.f[0]===3?'#c84627':'#2261aa','#bcfaff',f[3]]:f
}
const uniforms=new Map(),matchReduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function paintSoldier(u,f,F,phase){
 let step=f.duel||f.travel>.025&&(!u.eng||u.rider)?Math.round(phase*1.27324)&7:0;
 let type=u.k===9&&f.j!==0?0:u.k;
 let id=((((mirrorTint(u)?battle.f[u.s]+4:battle.f[u.s])*16+type)*8+step)*2+(f.j&1))*16+(f.duel?1:0)+(u.eng?2:0)+(u.wind?4:0)+(u.path.length?8:0);
 if(swordOut(u))id+=100000;
  if(f.captain)id+=200000;
 let frame=uniforms.get(id);
 if(!frame){
  frame=make(112,80);let d=frame.getContext('2d');d.translate(56,40);d.scale(7,7);
  soldier(d,u,{...f,travel:step?1:0,blink:0},F,step*Math.PI/4);
  uniforms.set(id,frame)
 }
 c.drawImage(frame,-7.5,-5.35,15,10.7);
 if(f.blink>0)el(c,0,0,2.25,2.25,'rgba(255,209,116,'+f.blink/7+')')
}
function drawUnit(u,t){
 const F=teamInk(u),big=selected.includes(u);
 if(tactical)return;
 if(big||u===hover){
  // Ajustar las esquinas a las filas sin cambiar la geometría física.
  const spacing=[1.015,1.075,1.36][u.density??1];
  const depth=(u.rider?10.6:u.k===9?9:5)*spacing*Math.ceil(u.count/u.cols)/2+2;
  const span=(u.rider?5.3:4.48)*spacing*u.cols/2+2;
  c.save();c.translate(u.x,u.y+(u.lane||0));c.rotate(u.face);
  box(c,-depth,-span,depth*2,span*2,'#ffed7315');
  for(const dx of [-1,1])for(const dy of [-1,1]){
   const edge=[[dx*(depth-5),dy*span],[dx*depth,dy*span],[dx*depth,dy*(span-5)]];
   path(c,edge,'#473113ad',3/scale);path(c,edge,'#fff1a0',1.6/scale)
  }
  path(c,[[depth+1.5,-2.2],[depth+4,0],[depth+1.5,2.2]],'#fff1a0');
  c.restore()
 }
 let a=paused?1:clip(acc/.05,0,1);
 for(let f of u.squad)if(f.life>0){
  let x=f.px+(f.x-f.px)*a,y=f.py+(f.y-f.py)*a;
  if(scale>2.25)el(c,x+1.04,y+1.42,u.rider?4.97:2.61,1.7,'#39241636',f.heading);
  el(c,x+.51,y+.72,u.rider?4.2:2.15,1.32,'#24181351',f.heading);
  c.save();c.translate(x,y);const now=battle.tick-1+a,atk=f.attack;
  const reduce=battle.lab?.reduce||matchReduced,breath=reduce?0:Math.sin(battle.t*2.7+(f.style%37))*.034;
  c.rotate(f.heading+(!reduce&&!atk&&f.travel>.03?.052*Math.sin(f.stride):breath));
  let size=.99+(f.style%9)*.006;
  c.scale(size+breath*.4,size);
  if(u.rider&&atk){
   const p=clip((now-atk.start)/(atk.at-atk.start),0,1),side=f.rein?.side||1;
   c.save();c.rotate(atk.angle-f.heading+side*.88*(1-p));
   path(c,[[.5,1],[3,1],[5.8+p*1.85,.04]],'#231914',.72);
   path(c,[[2.6,1],[5.8+p*1.85,.04]],'#ffedc2',.39);c.restore()
  }
  if(atk&&!u.rider&&scale>1.35){
   const p=clip((now-atk.start)/(atk.at-atk.start),0,1);
   c.translate(-.65*Math.sin(p*Math.PI)+1.5*p**4,0);
   c.rotate(.45*Math.sin(p*Math.PI)-.32*p**3);
   c.strokeStyle='#fff6b6';c.lineWidth=.54;c.beginPath();c.arc(0,0,3.85,-.96,-.96+1.92*p);c.stroke()
  }else if(f.stun>now&&!u.rider)c.rotate(.28*(f.stun-now)/5);
  if(f.guard>now){c.strokeStyle='#a0f3ff';c.lineWidth=.94;c.beginPath();c.arc(0,0,3.23,-1.3,1.3);c.stroke()}
  if(u.flee)c.globalAlpha=.72;
  if(scale<.65){box(c,-2,-1.5,3.6,3,f.blink?'#ffffba':F[1]);box(c,.02,-1.24,1.38,2.48,F[2])}
  else {
   paintSoldier(u,f,F,reduce?0:f.duel?battle.t*9+f.style%17:f.stride);
   if(scale>2&&!f.box&&!f.captain){
    const trim=['#fff0b8','#b0bcc5','#dd9146','#f8e8d7'][(f.style>>>11)%4];
    if(f.style&4)box(c,-1.92,-.88,.23,1.76,trim);
    if(f.style&16)path(c,[[-.36,-.31],[-1.66,-.35],[-.8,.24]],trim);
    if(f.style&128)box(c,-.49,-.34,.2,.68,'#ede9bf')
   }
  }
  c.restore()
 }
}
function weapon(d,k,x,y,size){
 d.save();d.translate(x,y);d.scale(size,size);
 el(d,0,0,9.8,9.8,'#d8b979');el(d,0,0,8.9,8.9,'#102629');d.lineCap='round';d.lineJoin='round';
 const gold='#ffc86e',ivory='#f8f3db',wood='#d39352',line=(points,color=ivory,width=1.45)=>path(d,points,color,width);
 if(k===3||k===4){
  d.rotate(.73);line([[-6,2],[-4,-1],[0,-2.4],[4,-1],[6,2]],gold,1.45);line([[-6,2],[0,k===3?4.4:2],[6,2]],ivory,.66);
  line([[0,5.6],[0,-5.4]],ivory,k===4?2:1.15);path(d,[[0,-7],[-2,-3],[2,-3]],ivory);if(k===4)line([[-1.8,5],[1.8,5]],wood,1.75)
 }else if(k===9){
  line([[-6,-3],[-3,1],[5,1],[6,-3],[-6,-3]],gold);for(let a of [-3,4])el(d,a,4,1.5,1.5,ivory)
 }else if(k===8||k===0){
  d.rotate(.72);line([[0,-4],[0,6]],wood,1.9);if(k===8){box(d,-5,-5,10,3.6,ivory)}else path(d,[[-1,-4],[5,-6],[6,-1],[1,-2],[-3,-2],[-3,-4]],ivory)
 }else if(k===2||k===6){
  d.rotate(.72);line([[0,6.8],[0,-3]],wood,1.7);path(d,[[0,-8],[2.4,-2],[0,-3],[-2.4,-2]],ivory);if(k===6)path(d,[[0,-2],[-5,-1],[0,1.6]],gold)
 }else{
  d.rotate(.72);line([[0,6],[0,2]],wood,1.8);line([[-3,2],[3,2]],gold,1.6);
  if(k===5)line([[0,1],[1,-4],[3,-6]],ivory,1.9);else path(d,[[-1.4,1],[-1.3,-5],[0,-7],[1.3,-5],[1.4,1]],ivory);
  if(k===7)line([[-5,0],[4,-2]],gold,1.45)
 }
 d.restore()
}
function topography(b,shown){
 if(!mapDetail||menu)return;
 c.save();let thin=Math.max(.27,1.35/scale);
 for(let ps of streets)path(c,ps,'#ffce4fc0',thin);
 for(let o of terrain){
  if(Math.abs(o.x-cam.x)>width/scale/2+34||Math.abs(o.y-cam.y)>height/scale/2+34)continue;
  c.beginPath();if(o.round)c.arc(o.x,o.y,o.w,0,TAU);else c.rect(o.x-o.w,o.y-o.h,o.w*2,o.h*2);
  c.strokeStyle='#ff734e';c.lineWidth=thin;c.stroke()
 }
 for(let dir of [-1,1]){
  c.beginPath();let active=false;
  for(let y=-80;y<=880;y++){
   let x=river(y)+waterHalf*dir;
   if(crossing(y,b)!==-1){active=false;continue}
   if(active)c.lineTo(x,y);else c.moveTo(x,y);active=true
  }
  c.strokeStyle='#5ff8ff';c.lineWidth=thin*1.8;c.stroke()
 }
 for(let y of b.passes()){
  c.strokeStyle='#a3ff81';c.lineWidth=thin;c.strokeRect(river(y)-55,y-deckHalf,110,deckHalf*2);
  if(y===400||y===541)for(let dir of [-1,1]){
   c.strokeStyle='#ff734e';c.strokeRect(river(y)-55,y+dir*24-2,110,4)
  }
 }
 if(scale>1.15)for(let u of shown)for(let f of u.squad)if(f.life>0){
  c.save();c.translate(f.x,f.y);c.rotate(f.heading);c.strokeStyle='#eeffb2';c.lineWidth=.24;c.beginPath();c.roundRect(-f.len,-f.r,2*f.len,2*f.r,f.box?0:f.r);c.stroke();c.restore()
 }
 c.restore()
}
function insignia(u){
 const s=clip(1/scale,.32,1.55),x=u.x,y=u.y-(tactical?0:26);
 const officer=u.squad[u.officer];
 if(!tactical&&officer?.life>0&&scale>1.4){
  const a=paused?1:clip(acc/.05,0,1),ox=officer.px+(officer.x-officer.px)*a,oy=officer.py+(officer.y-officer.py)*a;
  const marked=selected.includes(u)||hover===u;
  c.save();c.translate(ox,oy);c.scale(1/scale,1/scale);
  if(marked&&scale>2.5){
   const dx=Math.cos(u.face),dy=Math.sin(u.face),reach=(u.rider?9:7)*scale+14;
   const x=dx*reach,y=dy*reach;
   ring(0,0,scale*2.45,'#462307',3);ring(0,0,scale*2.45,'#ffe581',1.6);
   path(c,[[dx*scale*2.45,dy*scale*2.45],[x,y]],'#ffe38b',1.45);
   c.translate(x,y);
   const badge=[[-12,-12],[12,-12],[12,6],[0,13],[-12,6]];
   path(c,badge,'#202c30');path(c,badge,'#ffe089',1.6,true);
   path(c,[[-8,-6],[-4,-2],[0,-9],[4,-2],[8,-6],[6,2],[-6,2]],'#ffca4c');
   box(c,-8,4,16,2,'#652916');box(c,-8,4,16*officer.life/officer.maxLife,2,'#bbf297')
  }else{
   const h=Math.max(6,scale*2.1);
   const badge=[[-5,-h-6],[0,-h-3],[5,-h-6],[5,-h-2],[0,-h+1],[-5,-h-2]];
   path(c,badge,'#ffdc63');path(c,badge,'#4b2c13',1.3,true)
  }
  c.restore()
 }
 if(!tactical&&scale>1.45){
  c.save();c.translate(x,y);c.scale(s,s);
  let F=teamInk(u);path(c,[[-25,-13],[25,-13],[25,9],[0,13],[-25,9]],'#d3ae67');path(c,[[-24,-12],[24,-12],[24,8],[0,12],[-24,8]],'#142128');box(c,-23,-12,5,19,F[1]);
  tx(c,Types[u.k][6]+' '+u.count,1,-3,'bold 11px Segoe UI',u.flee?'#ffab8c':F[2]);
  box(c,-23,6,46,3,'#241910');box(c,-23,6,.46*Math.max(0,u.h),3,u.h<36?'#ff8564':'#b0ed83');
  if(u.broken){
   box(c,-38,-31,76,17,'#862d21');tx(c,'FILA ROTA',0,-23,'bold 11px Segoe UI','#fff3bf')
  }else if(u.eng)box(c,-23,10,46*Math.min(1,u.shock/10),3,'#ff974a');
  if(u.range&&!u.eng)box(c,-23,9,46*(1-u.reload/(u.k===3?3.4:4.65)),2,'#61dfea');
  weapon(c,swordOut(u)?1:u.k,34,-2,1.08);c.restore()
 }else{
  crest(c,u,x,y,s*.8);weapon(c,swordOut(u)?1:u.k,x+19/scale,y,1/scale);
  if(u.eng||u.h<95){box(c,x-13,y+11*s,26,3,'#271a13');box(c,x-13,y+11*s,.26*Math.max(0,u.h),2,u.h<36?'#ff785a':'#97f880')}
 }
 if(u.carry>=0)tx(c,'♛',x,y-20*s,'bold '+23*s+'px Georgia','#ffe732');
 if(u.flee)tx(c,'↙',x+14,y-5*s,'bold '+21*s+'px Arial','#ffffff');
 if(u.build>0&&!battle.built)ring(x,u.y,28,'#fff',3,u.build/12)
}
function trails(b){
 if(tactical)return;
 for(let p of b.shots){
  if(p.s!==0&&!b.visible(p,0))continue;
  let q=clip((p.age-(paused?0:1-acc/.05)*.05)/p.duration,0,1);
  let x=p.x0+(p.tx-p.x0)*q,y=p.y0+(p.ty-p.y0)*q,z=3*(1-q)+4*p.arc*q*(1-q);
  let dx=p.tx-p.x0,dy=p.ty-p.y0+3-4*p.arc*(1-2*q),r=5.1/Math.max(1,Math.hypot(dx,dy));
  path(c,[[x-dx*r,y-z-dy*r],[x,y-z]],'#101010',Math.max(.20,.88/scale))
 }
 for(let z of b.effects){
  if(z.s&&!b.visible(z,0))continue;
  let q=(b.tick-z.at+acc/.05)/24;
  c.save();c.globalAlpha=Math.max(0,1-q);
  if(z.kind==='block'||z.kind==='clash'){
   const p=clip(q*3,0,1);c.globalAlpha=1-p;
   if(z.kind==='block')ring(z.x,z.y,1.2+p*3.4,'#8deaff',.78);
   else for(let j=0;j<5;j++){let a=j*1.257+z.at,r=.6+3.8*p;path(c,[[z.x+Math.cos(a)*r,z.y+Math.sin(a)*r],[z.x+Math.cos(a)*(r+1.9),z.y+Math.sin(a)*(r+1.9)]],'#fff5a0',.76)}
  }
  else if(z.kind==='water')ring(z.x,z.y,1+q*8,'#c7ffff',.9);
  else if(z.kind==='ground'){el(c,z.x,z.y,1+q*3,1+q,'#88613886');path(c,[[z.x,z.y],[z.x-1.6,z.y-2.8]],'#111',.22)}
  else if(z.kind==='fall'){el(c,z.x,z.y,3.4,2,'#3b2c2488');ring(z.x,z.y,2,'#d8b676',.65)}
  else if(q<.26){
   c.globalAlpha=1-q*2.35;
   for(let j=0;j<4;j++){let a=j*1.57+z.x,r=1+q*12;path(c,[[z.x+Math.cos(a)*r,z.y+Math.sin(a)*r],[z.x+Math.cos(a)*(r+1.9),z.y+Math.sin(a)*(r+1.9)]],z.kind==='friend'?'#ff693e':'#ffe779',.92)}
  }c.restore()
 }
}
function draw(t){
 let b=battle;c.setTransform(cv.width/width,0,0,cv.height/height,0,0);c.fillStyle='#17292a';c.fillRect(0,0,width,height);c.save();
 c.translate(width/2,height/2);c.scale(scale,scale);c.translate(-cam.x,-cam.y);
 c.beginPath();c.rect(-120,-80,1440,960);c.clip();c.drawImage(land,-120,-80,1440,960);channel(t,b);
 if(!menu&&!deploy&&!b.lab){
 fc.clearRect(-120,-80,1440,960);box(fc,-120,-80,1440,960,'#1121375f');fc.globalCompositeOperation='destination-out';
 for(let u of b.units)if(!u.s&&u.count)el(fc,u.x,u.y,u.k===5?260:u.k===3?205:175,u.k===5?260:u.k===3?205:175,'black');
 fc.globalCompositeOperation='source-over';c.drawImage(fog,-120,-80)
 }
 for(let u of selected)if(u.goal){
 let ps=[u,...u.path,...u.q].map(z=>[z.x,z.y]);c.setLineDash([8,6]);c.lineDashOffset=-t*14;path(c,ps,'#16252bc4',4);path(c,ps,'#ffee93',2);c.setLineDash([]);ring(u.goal.x,u.goal.y,7,'#fff399')
 }
 for(let [i,h] of fort.entries()){
 let F=Sides[b.f[i]];ring(h.x,h.y,53,F[1],4);ring(h.x,h.y,49,F[2],2);el(c,h.x,h.y,20,20,F[1]);tx(c,F[3],h.x,h.y,'25px Georgia',F[2]);plaque(i?'RIVAL':'TU CAMPAMENTO',h.x,h.y+67)
 }
 for(let v of b.v){
 if(b.drill)continue;
 let col=v.owner<0?'#ffe392':Sides[b.f[v.owner]][1];
 ring(v.x,v.y,39,'#553b24',4);ring(v.x,v.y,39,col,2);if(v.cap>0)ring(v.x,v.y,45,Sides[b.f[v.team]][1],6,v.cap);
 let p=v.token==='here'?v:v.token==='lost'?v.drop:null;
 if(p&&!b.units.some(z=>dist(z,p)<27&&(z.s===0||b.visible(z,0)))){let k=2*Math.sin(t*3+v.i);el(c,p.x,p.y+k,15,15,'#663c1b');ring(p.x,p.y+k,13,'#ffce53',2);tx(c,'✦',p.x,p.y+k,'22px Georgia','#ffe273');if(v.token==='lost')ring(p.x,p.y,22,'#ffd443',3,v.pick||1)}
 plaque((p?'✦  ':'')+v.name.toUpperCase(),v.x,v.y-52)
 }
 if(!b.built&&!b.drill){for(let p of works){el(c,p.x,p.y,14,14,'#433d30');tx(c,'⚒',p.x,p.y,'19px Segoe UI Symbol','#ffe19b')}}
 if(b.closed)plaque('CERRADO',river(640),640,'#ff9979');
 let shown=b.units.filter(u=>u.count&&(menu||b.visible(u,0)));
 for(let u of selected)if(u.range&&!swordOut(u)&&!tactical){
  c.setLineDash([6,5]);ring(u.x,u.y,u.range,'#fff9b6c4',1.5/scale);ring(u.x,u.y,minShot(u),'#ffa572b0',1.3/scale);c.setLineDash([]);
  let p=aiming?world(pointer):u.mark||u.aim;
  if(p){let col=b.canAim(u,p)?'#fff579':'#f66742';ring(p.x,p.y,u.k===3?18:13,col,1.8/scale);path(c,[[p.x-5,p.y],[p.x+5,p.y]],col,1.5);path(c,[[p.x,p.y-5],[p.x,p.y+5]],col,1.5)}
 }
 for(let u of shown){
  if(Math.abs(u.x-cam.x)>width/(2*scale)+65||Math.abs(u.y-cam.y)>height/(2*scale)+65)continue;
  drawUnit(u,t)
 }
 parapets(b);topography(b,shown);trails(b);analysisLayer(b);
 const targets=new Set();
 for(let u of selected){
  let v=b.targetOf(u);if(!v)continue;targets.add(v);
  c.setLineDash([5/scale,6/scale]);path(c,[[u.x,u.y],[v.x,v.y]],'#ff744cda',1.6/scale);c.setLineDash([])
 }
 for(let v of targets){
  let radius=Math.max(16,19/scale);
  ring(v.x,v.y,radius,'#4c1719',4/scale);ring(v.x,v.y,radius,'#ff7545',2/scale);
  for(let i=0;i<4;i++){
   let a=i*TAU/4,x=Math.cos(a),y=Math.sin(a);
   path(c,[[v.x+x*(radius-5/scale),v.y+y*(radius-5/scale)],[v.x+x*(radius+5/scale),v.y+y*(radius+5/scale)]],'#ffdb90',2/scale)
  }
 }
 if(navView)for(let u of selected)for(let f of u.squad)if(f.life>0&&f.nav){
  const color=({fila:'#82efff',rodeo:'#ffd863',ceder:'#ff98c5',ajuste:'#adff86'})[f.nav.mode];
  const target=f.detour||{x:f.sx,y:f.sy};
  path(c,[[f.x,f.y],[target.x,target.y],...f.nav.path.slice(1).map(p=>[p.x,p.y])],color,1.25/scale);
  el(c,f.x,f.y,2/scale,2/scale,color)
 }
 for(let u of shown)insignia(u);
 if(drag&&drag.button===2)path(c,[[drag.at.x,drag.at.y],[world(pointer).x,world(pointer).y]],'#fffdd4',3);
 fx=fx.filter(f=>performance.now()-f.t<600);for(let f of fx)ring(f.p.x,f.p.y,8+(performance.now()-f.t)*.045,'#fff2a1',2);
 c.restore();
 let margin=(width-1440*scale)/2;
 if(margin>=155&&!menu){
 for(let i=0;i<2;i++){
 let x=i?width-margin:0,mid=x+margin/2,pale='#fff0c7',amber='#eac07a',light='#b3c7b8';
 c.save();c.beginPath();c.rect(x,0,margin,height);c.clip();
 let grad=c.createLinearGradient(0,0,0,height);grad.addColorStop(0,'#203c3b');grad.addColorStop(1,'#0f2024');box(c,x,0,margin,height,grad);
 box(c,i?x:x+margin-2,0,2,height,'#918156');
 const text=(s,y,z=13,col=pale)=>tx(c,s,mid,y,z>=18?z+'px Georgia':z+'px Segoe UI',col);
 const rule=y=>box(c,x+20,y,margin-40,1,'#a9a57e55');
 text(i?'ÓRDENES':'LOS SELLOS',37,12,amber);rule(60);
 if(!i){
 b.v.forEach((v,j)=>{let y=99+j*83;let who=v.token==='safe'?v.by:v.token==='carried'?b.units[v.carrier].s:-1;
 text('✦  '+v.name,y,18);
 text(v.token==='safe'?(who?'Entregado · rival':'Entregado · tuyo'):v.token==='carried'?(who?'En ruta · rival':'En ruta · tuyo'):v.token==='lost'?'En el suelo':v.cap>0?'Captura '+Math.floor(v.cap*100)+' %':'Disponible',y+24,13,who<0?amber:who?'#ff977d':'#94e8bc');rule(y+49)});
 text('VADO SUR',344,12,amber);text(b.closed?'Cerrado':'Abierto',375,19);text(b.closed?'Reabre '+clock(b.reopen):b.t<b.flood?'Cierra '+clock(b.flood):'Crecida superada',402,13,light);
 if(height>474)text(b.built?'Pasarela abierta':'⚒  Paso por construir',460,13,amber)
 }else{
 let u=selected[0];text(!u?'Compañías':selected.length===1?Types[u.k][0]:selected.length+' elegidas',96,18);
 text(u?'Moral  '+Math.round(u.h)+'  ·  Energía  '+Math.round(u.en):'Elige con clic izquierdo',126,12,light);
 rule(155);
 [['Clic derecho','Ir al destino'],['Mayús + clic','Añadir a la cola'],['Espacio','Pausa táctica'],['Rueda  /  WASD','Zoom y cámara'],['Tab  /  F','Táctica y centrar']].forEach(([k,v],j)=>{text(k,186+j*62,13,amber);text(v,207+j*62,13,light)})
 }
 c.restore()
 }}
 if(drag&&drag.button===0){box(c,drag.x,drag.y,pointer.x-drag.x,pointer.y-drag.y,'#96e5be44');c.strokeStyle='#ffffcd';c.strokeRect(drag.x,drag.y,pointer.x-drag.x,pointer.y-drag.y)}
 if(!menu){
 mini.drawImage(land,0,0,324,216);for(let v of b.v)el(mini,(v.x+120)*.225,(v.y+80)*.225,7,7,'#ffe762');
 for(let u of b.units)if(u.count&&b.visible(u,0)){el(mini,(u.x+120)*.225,(u.y+80)*.225,5,5,'#222');el(mini,(u.x+120)*.225,(u.y+80)*.225,4,4,u.carry>=0?'#fff':Sides[b.f[u.s]][1])}
 mini.strokeStyle='white';mini.lineWidth=3;mini.strokeRect((cam.x+120-width/scale/2)*.225,(cam.y+80-height/scale/2)*.225,width*.225/scale,height*.225/scale)
 }
}
let lastUI=0;
function frame(ms){
 let dt=Math.min(.12,(ms-prev)/1000);prev=ms;
 if($('veil').hidden&&!menu){
 cam.x+=((keys.d||0)-(keys.a||0))*dt*580/scale;cam.y+=((keys.s||0)-(keys.w||0))*dt*580/scale;clampCam();
 if(!paused&&battle.over===null){
 music();acc+=dt*speed;
 while(acc>=.05&&battle.over===null){
 let last=battle.log.at(-1);battle.step();acc-=.05;
 battleSounds(battle);
 if(last!==battle.log.at(-1)){notify(battle.log.at(-1).text);sound(587,.4);sound(880,.32,.026,.11)}
 }
 if(battle.over!==null)win()
 }
 }
 if(ms-lastUI>125){lastUI=ms;updateUI();$('announce').textContent=ms<until?notice:''}
 draw(ms/1000);requestAnimationFrame(frame)
}
lobby();requestAnimationFrame(frame);

function badgeIcon(d,k,F){
 const fg=F[2];d.save();d.scale(.8,.8);
 path(d,[[-9,-9],[9,-9],[8,3],[0,10],[-8,3]],F[1]);path(d,[[-9,-9],[9,-9],[8,3],[0,10],[-8,3]],fg,.6,true);
 tx(d,['✤','✚','Ⅲ','➳','✧','◉','♘','♞','⚒','⚙'][k],0,-1,'bold 13px Segoe UI Symbol',fg);
 d.restore()
}
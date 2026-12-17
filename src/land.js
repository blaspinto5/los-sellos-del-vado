// Pintura del terreno en capas. El suelo permanece en caché.
const TAU=Math.PI*2, cv=document.getElementById('world'),c=cv.getContext('2d');
const make=(w,h)=>{let b=document.createElement('canvas');b.width=w;b.height=h;return b};
let seed=28371;
const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const land=make(2880,1920),g=land.getContext('2d');g.scale(2,2);g.translate(120,80);
function el(d,x,y,w,h,color,r=0){d.fillStyle=color;d.beginPath();d.ellipse(x,y,w,h,r,0,TAU);d.fill()}
function path(d,ps,col,w,closed=false){d.beginPath();ps.forEach(([x,y],i)=>i?d.lineTo(x,y):d.moveTo(x,y));if(closed)d.closePath();if(w){d.strokeStyle=col;d.lineWidth=w;d.stroke()}else{d.fillStyle=col;d.fill()}}
function box(d,x,y,w,h,col){d.fillStyle=col;d.fillRect(x,y,w,h)}
function tx(d,s,x,y,f,col,align='center'){d.font=f;d.textAlign=align;d.textBaseline='middle';d.fillStyle=col;d.fillText(s,x,y)}
function hill(x,y,s){
 g.save();g.translate(x,y);g.scale(s,s);
 path(g,[[-60,33],[-22,-13],[-13,-10],[0,-33],[15,-5],[21,-10],[63,45],[18,32],[-10,36]],'#77584977');
 path(g,[[-60,33],[-22,-13],[-13,-10],[0,-33],[15,-5],[21,-10],[39,22],[15,28],[-3,19],[-14,32]],'#98795c');
 path(g,[[-60,33],[-22,-13],[-15,-9],[0,-33],[-7,6],[-25,16],[-15,-1],[-41,22]],'#ddb578');
 path(g,[[0,-33],[12,-6],[2,-14],[-7,-9]],'#ffe4ad');
 path(g,[[0,-33],[12,-6],[21,13],[5,-2],[2,10],[-7,6]],'#644a43');g.restore()
}
// Luz del noroeste. Todas las capas estáticas se calculan al crear el mapa.
function shade(d,x,y,w,h,colors){
 const grad=d.createLinearGradient(x,y,x+w,y+h);
 colors.forEach((v,i)=>grad.addColorStop(i/(colors.length-1),v));return grad
}
function relief(){
 for(let sign of [-1,1]){
  const strip=(a,b,y,z,color)=>{
   let p=[];for(let j=y;j<=z;j++)p.push([river(j)+sign*a,j]);
   for(let j=z;j>=y;j--)p.push([river(j)+sign*b,j]);
   path(g,p,color)
  };
  for(let j=0;j<10;j++)strip(36+j,37+j,-80,880,sign===1?['#704533','#865334','#985e36','#ab7042','#be864b','#d79958','#e5b769','#efcb81','#ffdc92','#ffebac'][j]:['#573627','#66422e','#64412c','#67422d','#855232','#936139','#a97849','#af8048','#c69659','#ffe9a1'][j]);
  for(let y=-80;y<877;y+=3+Math.floor(rnd()*6)){
   let a=36+rnd()*5;
   path(g,[[river(y)+sign*a,y],[river(y+2)+sign*(a+2),y+2],[river(y+3)+sign*45,y+3]],rnd()<.5?'#59301c63':'#ffeba750',.95)
  }
  for(let j=0;j<11;j++)strip(35-j,36-j,-80,880,'rgba(6,37,49,'+((sign<0?.5:.16)*(1-j/11))+')')
 }
}
function feature(o){
 const {x,y,w,h,kind}=o;
 g.save();g.translate(x,y);
 const depth=kind==='tower'?10:kind==='wall'?5:kind==='house'?7:w*.65;
 for(let i=10;i>0;i--){
  let z=depth*i/10;
  if(o.kind==='tree'||o.kind==='ridge')el(g,z*.85,z,w,w,'#34221411');
  else box(g,-w+z*.85,-h+z,2*w,2*h,'#30192313')
 }
 if(kind==='tree'){
  el(g,w*.45,w*.55,w,.72*w,'#3725194a',.38);
  el(g,0,0,w,w,'#233f2c');
  for(let i=0;i<9;i++){let a=i*2.399,r=w*.5;
   el(g,r*Math.cos(a),r*Math.sin(a),w*.49,w*.49,['#375e39','#426734','#557637','#6a893e'][i%4])}
  el(g,-w*.25,-w*.32,w*.5,w*.44,'#88a345');
  el(g,-w*.3,-w*.44,w*.28,w*.18,'#b6bb59');
  let light=g.createRadialGradient(-w*.37,-w*.39,0,-w*.22,-w*.23,w*1.33);
  ['#fff7a472','#bdde3714','#0e432b77','#0c2520dc'].forEach((v,i)=>light.addColorStop(i/3,v));
  el(g,0,0,w,w,light);
  for(let j=0;j<21;j++){let a=j*2.4,r=w*Math.sqrt(j/24);el(g,Math.cos(a)*r,Math.sin(a)*r,w*.105,w*.065,j%3?'#d3ea7055':'#1438206b',-.65)}
 }else if(kind==='ridge'){
  el(g,4,7,w,w*.9,'#473d2d55');el(g,0,0,w,w,'#725742');
  el(g,0,-1,w*.91,w*.9,'#ab855c');el(g,0,-2,w*.78,w*.76,'#d9ae6f');
  path(g,[[-24,12],[-8,-11],[1,-23],[22,11],[7,7],[0,10]],'#785849');
  path(g,[[-24,12],[1,-23],[-4,3],[-12,1]],'#ffe4ac');path(g,[[-11,-6],[1,-23],[11,-7],[1,-10]],'#fff2cb')
 }else if(kind==='house'){
  box(g,-w+3,-h+5,2*w,2*h,'#49292362');box(g,-w,-h,2*w,h*2,'#743f29');
  box(g,-w+.5,0,w*2-1,h-.5,'#fdcf8f');box(g,-w*.52,3,3,h-3,'#563622');box(g,2,3,2,2,'#664431');
  box(g,-w,-h,w*2,h+3,'#a64229');box(g,-w,-h,w*2,h*.67,'#e2763d');
  for(let i=-w+1;i<w;i+=2.2)box(g,i,-h,.3,h+2,'#71291f70');
  box(g,-w,-h*.37,2*w,1.3,'#ffac60');box(g,-w,2,w*2,h-2,shade(g,0,2,0,h-2,['#471b10b0','#ad684222','#6c321441']));
  path(g,[[w,-h],[w,3],[w*.51,-h*.37]],'#773725');
  path(g,[[-w,-h],[-w,3],[-w*.51,-h*.37]],'#ffb458');
  box(g,w*.48,-h+1,2.4,4,'#ffe6b1');box(g,w*.48+.4,-h+1.3,1.6,1.7,'#56301f')
 }else{
  box(g,-w+4,-h+6,w*2,h*2,'#38261d75');box(g,-w,-h,w*2,h*2,'#403b36');
  box(g,-w+.35,-h+.35,w*2-.7,h*2-1.9,'#a18b73');
  box(g,-w+.6,-h+.6,w*2-1.2,1.18,'#ffe5b0');
  for(let a=-w+.4;a<w-1;a+=4)for(let b=-h+.3;b<h-1;b+=4)
   if(a<-w+1||b<-h+1||a>w-5||b>h-5){box(g,a,b,2.7,2.7,'#574938');box(g,a,b,2.6,1.8,'#e5cea2')}
  box(g,-w,-h,w*2,h*2,shade(g,-w,-h,w*2,h*2,['#ffdb8938','#92472a00','#32213988']));
  box(g,-w,h-2,w*2,2,'#453126');for(let i=0;i<2*w-2;i+=3.3)box(g,-w+i,h-2,2.8,1.25,'#856445');
  if(kind==='tower'){box(g,-4,-4,8,8,'#624635');box(g,-3,-3,6,6,'#b05b38');path(g,[[-3,-3],[3,-3],[0,1]],'#ffb658')}
 }
 g.restore()
}
function banks(d,w,col){
 let pts=[];for(let y=-80;y<=880;y++)pts.push([river(y)-w,y]);
 for(let y=880;y>=-80;y--)pts.push([river(y)+w,y]);
 path(d,pts,col)
}
// Detalle estático con semilla independiente del combate y del resto del mapa.
function meadow(){
 let seed=813;
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 for(let i=0;i<12700;i++){
  const x=roll()*1440-120,y=roll()*960-80;
  if(Math.abs(x-river(y))<45||fort.some(p=>Math.abs(p.x-x)<64&&Math.abs(p.y-y)<64))continue;
  if(road({x,y})||i%6===0){
   const w=.3+roll()*.8;
   el(g,x+.23,y+.3,w,.38,'#53371c52');el(g,x,y,w,.36,'#ffebba99');continue
  }
  let h=.6+roll()*1.3;
  el(g,x+.25,y+.14,h,.39,'#51412030');
  for(let j=-1;j<=1;j++){
   let tip=x+j*.75+.26;
   path(g,[[x+.22*j,y],[tip,y-h*(j?.7:1)]],j===1?'#feea8a99':i%3?'#52612987':'#77552378',.27)
  }
  if(i%29===0)el(g,x+.2,y-h,.4,.32,i%2?'#fff1b7':'#bd5734')
 }
}
function paint(){
 g.lineJoin=g.lineCap='round';let sky=g.createLinearGradient(0,-80,300,880);sky.addColorStop(0,'#b9955b');sky.addColorStop(.44,'#d2ba73');sky.addColorStop(1,'#a09048');g.fillStyle=sky;g.fillRect(-120,-80,1440,960);
 for(let j=0;j<3800;j++)el(g,rnd()*1440-120,rnd()*960-80,8+rnd()*91,5+rnd()*40,['#71844013','#ffc26e20','#fff58c13','#705e2910'][j%4],-.4)
 for(let i=0;i<19500;i++)el(g,rnd()*1440-120,rnd()*960-80,.3+rnd()*2,.3+rnd()*.9,i%3?'#68512626':'#ffee9e80')
 for(let v of sites)if(v.y!==400)el(g,v.x,v.y,43,40,'#c99856');
 for(let h of fort){box(g,h.x-64,h.y-64,128,128,'#b78d5b');box(g,h.x-57,h.y-57,114,114,'#d0a96e')}
 for(let [w,col] of [[50,'#798047'],[46,'#95a95a'],[42,'#90714b'],[39,'#f2c17a']])banks(g,w,col)
 for(let [col,w] of [['#644a2e75',19],['#b07b42',16],['#deb571',14],['#f7da99',10],['#e9b966',3]])for(let ps of streets)path(g,ps,col,w)
 for(let ps of streets)for(let i=1;i<ps.length;i++){
  let [x,y]=ps[i-1],[a,b]=ps[i],len=Math.hypot(a-x,b-y)||1;
  g.save();g.translate(x,y);g.rotate(Math.atan2(b-y,a-x));
  for(let j of [-3,3]){box(g,0,j,len,.7,'#97643259');box(g,0,j+.7,len,.5,'#fff4c7a1')}
  for(let j=0;j<len;j+=2)el(g,j,rnd()*14-7,.35+rnd(),.38,'#77492d36')
  g.restore()
 }
 for(let [w,col] of [[waterHalf,'#a1efe1'],[34,'#46b6b3'],[30,'#268da3'],[19,'#197994'],[9,'#176887']])banks(g,w,col)
 meadow();relief();for(let o of terrain)feature(o)
}
paint();
function channel(t,b){
 for(let j=0;j<140;j++){let y=(j*37.431+t*(8+j%23))%960-80,x=(j*73%47)-23;path(c,[[river(y)+x,y],[river(y+7)+x,y+7]],'#cefff594',.65+j%3*.21)}
 for(let y of b.passes()){
 let x=river(y);
 if(y===400||y===541){
 const w=deckHalf;
 // Estructura inferior y sombra sobre el río.
 box(c,x-railLength+2,y-w+5,110,2*w+4,'#102e3588');
 box(c,x-55,y-w,110,w*2,'#67412c');
 for(let i=0;i<25;i++){
  let a=x-55+i*4.4;
  box(c,a,y-w,4.19,w*2,['#bb8250','#d29b61','#cf9257','#dca86c','#be8853'][i%5]);
  box(c,a,y-w,.34,w*2,'#ffe1a175');
  for(let j=0;j<3;j++)box(c,a+1+(j*11+i)%3,y-17+(i*5+j*9)%28,.12,4,'#69462c55')
 }
 box(c,x-55,y-w,110,2*w,shade(c,0,y-w,0,2*w,['#3a1b11a8','#6e361011','#ffeeae20','#54231740']));
 for(let sign of [-1,1]){
  box(c,x-55,y+sign*(w-1)-1,110,2,'#56341d66');
  for(let i=0;i<11;i++)el(c,x-50+i*10,y+sign*(w-1.65),.37,.37,'#634a33')
 }
 for(let sign of [-1,1])for(let i=0;i<4;i++)box(c,x+sign*(55+i*2)-1,y-w,2,w*2,'rgba(104,63,29,'+(.28-i*.06)+')');
 }else{box(c,x-50,y-deckHalf,100,deckHalf*2,"#90c8bf96");for(let i=0;i<86;i++)el(c,x+(i*47%95)-47,y+(i*29%39)-19,3,2.4,i%3?"#e2d5a1":"#97d5bd")}
 }
}

function parapets(b){
 for(let y of [400,541]){
  if(y===541&&!b.built)continue;
  let x=river(y);
  for(let sign of [-1,1]){
   let at=y+sign*(deckHalf+1.75);
   box(c,x-55,at-.1,110,3.35,'#382720');
   box(c,x-55,at-1.65,110,2.75,'#78432a');
   box(c,x-55,at-1.65,110,1.15,'#f6cb82');
   for(let j=-5;j<=5;j++){
    let xp=x+j*10.6;
    box(c,xp-1.6,at-1.35,3.2,4.35,'#472e23');
    box(c,xp-1.55,at-2.05,3.1,3.1,'#c18952');
    box(c,xp-1.3,at-1.95,2.6,1,'#ffe6a5');
    el(c,xp,at-.6,.48,.48,'#573421')
   }
  }
 }
}
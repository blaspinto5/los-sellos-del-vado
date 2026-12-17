const $=id=>document.getElementById(id),mini=$('mini').getContext('2d'),num=n=>String(n).padStart(2,'0'),clock=n=>num(Math.floor(n/60))+':'+num(Math.floor(n%60));
let aiming=false,originalRoster=null,battle,menu=true,paused=true,deploy=false,speed=1,selected=[],my=0,cpu=1,roster=army.slice(),cam={x:600,y:400,z:1},scale=1,width=1,height=1,drag=null,pointer={x:0,y:0},keys={},tactical=false,hover=null,fx=[],notice='',until=0,prev=0,acc=0,noise=true,ac,beat=0,beatAt=0,toneCount=0;
const point=e=>{let r=cv.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}},world=p=>({x:(p.x-width/2)/scale+cam.x,y:(p.y-height/2)/scale+cam.y}),screen=p=>({x:(p.x-cam.x)*scale+width/2,y:(p.y-cam.y)*scale+height/2});
const price=()=>roster.reduce((a,k)=>a+Types[k][2],0);
// Partitura original adaptativa. El reloj de audio es independiente de la velocidad del mapa.
let mix,combatants=0,intensity=0,nextScan=0,lastMarch=0,lastClang=0,voiceCount=0;
function initSound(){
 if(mix)return;
 ac??=new AudioContext();
 let master=ac.createGain(),score=ac.createGain(),fx=ac.createGain(),limit=ac.createDynamicsCompressor();
 limit.threshold.value=-15;limit.knee.value=10;limit.ratio.value=7;limit.attack.value=.005;limit.release.value=.23;
 score.connect(master);fx.connect(master);master.connect(limit).connect(ac.destination);
 let delay=ac.createDelay(),echo=ac.createGain();delay.delayTime.value=.29;echo.gain.value=.13;score.connect(delay).connect(echo).connect(master);
 let buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*.65),ac.sampleRate),data=buf.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 let waves={};for(let [name,h] of Object.entries({horn:[0,1,.57,.33,.22,.13,.05,.022],string:[0,1,.24,.34,.12,.11,.09,.045,.024],lute:[0,1,.39,.19,.08,.037],reed:[0,1,.13,.26,.045,.055,.027],choir:[0,1,.32,.12,.095,.17,.07,.01],bell:[0,1,.1,.36,.02,.18,.02,.1]}))waves[name]=ac.createPeriodicWave(new Float32Array(h.length),new Float32Array(h));
 mix={master,score,fx,buf,waves,limit};volumes()
}
function volumes(){
 if(!mix)return;
 mix.master.gain.setTargetAtTime(noise?.83:0,ac.currentTime,.015);
 mix.score.gain.setTargetAtTime(+$('musicGain').value/100,ac.currentTime,.03);
 mix.fx.gain.setTargetAtTime(+$('fxGain').value/100,ac.currentTime,.03)
}
function tone(bus,hz,time,vol,wait=0,type='sine',attack=.012,end=0,pan=0){
 if(!noise||!mix||voiceCount>=100||vol<=0)return;
 const t=ac.currentTime+wait,g=ac.createGain(),src=type==='dust'?ac.createBufferSource():ac.createOscillator();
 if(type==='dust'){
  src.buffer=mix.buf;let filter=ac.createBiquadFilter();filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.78;src.connect(filter).connect(g)
 }else{
  if(mix.waves[type])src.setPeriodicWave(mix.waves[type]);else src.type=type;
  src.frequency.setValueAtTime(hz,t);if(end)src.frequency.exponentialRampToValueAtTime(end,t+time*.76);src.connect(g)
 }
 g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(vol,t+attack);
 if(attack>.045)g.gain.linearRampToValueAtTime(vol*.7,t+time*.58);
 g.gain.exponentialRampToValueAtTime(.00001,t+time);
 if(pan){let pos=ac.createStereoPanner();pos.pan.value=clip(pan,-.85,.85);g.connect(pos).connect(bus)}else g.connect(bus);
 voiceCount++;src.onended=()=>{voiceCount--;src.disconnect();g.disconnect()};src.start(t);src.stop(t+time+.01)
}
function sound(hz=440,d=.125,v=.035,delay=0,wave='sine'){if(mix)tone(mix.fx,hz,d,v,delay,wave)}
function battleCount(b){
 let total=0;
 for(let u of b.units){
  if(u.flee||!b.visible(u,0))continue;
  for(let f of u.squad)if(f.life>0&&(f.attack||f.duel||f.guard>b.tick||f.stun>b.tick||b.tick-f.swingAt<15||b.tick-f.firedAt<20||u.wind))total++
 }
 return total
}
function scoreLevel(n){return 1-Math.exp(-n/30)}
function drum(t,level){
 tone(mix.score,118,.46,level,t,'sine',.006,42);
 tone(mix.score,520,.2,level*.56,t,'dust',.004)
}
// Cuatro frases de ocho compases. Las voces secundarias cambian en los límites de frase.
const themes=[
 [[38,34,41,36,38,34,36,33],[3,4,4,4,3,4,4,4]],
 [[31,34,38,36,31,34,33,33],[3,4,3,4,3,4,4,4]],
 [[34,36,38,41,34,31,36,33],[4,4,3,4,4,3,4,4]],
 [[38,36,34,33,31,33,38,38],[3,4,4,4,3,4,3,3]]
];
function scoreFrame(index){
 const phrase=(index>>6)%4,bar=(index>>3)%8,k=index%8;
 let [bass,quality]=themes[phrase];
 return {phrase,bar,k,root:bass[bar],third:quality[bar]}
}
function music(){
 if(!mix||!noise||paused||menu||battle.over!==null)return;
 const now=ac.currentTime;
 if(now>=nextScan){
  combatants=battleCount(battle);const target=scoreLevel(combatants);
  intensity+=(target-intensity)*(target>intensity?.32:.092);nextScan=now+.12
 }
 if(now+.08<beatAt)return;
 const wait=Math.max(0,beatAt-now),{phrase,bar,k,root,third}=scoreFrame(beat++),level=intensity;
 const note=n=>440*2**((n-69)/12),pulse=.304-.059*level;
 beatAt=now+wait+pulse;
 let play=(n,d,v,shape='string',a=.065,p=0,off=0)=>tone(mix.score,note(n),d,v,wait+off,shape,a,0,p);
 let chord=[0,third,7,12,12+third,19,24],arp=[[0,2,3,2,1,2,4,3],[3,4,5,4,2,3,1,2],[0,3,2,4,3,5,4,2],[3,2,1,2,0,1,2,3]][phrase];
 if(!k){
  play(root,pulse*9,.082,'string',.25,-.32);
  play(root+7,pulse*8,.041,'string',.31,.32);
  play(root+12+third,pulse*8.6,.036,'string',.28,.42);
  drum(wait,.073+.095*level);
  if(bar===0||bar===4)play(root+36,1.9,.021,'bell',.006,.46);
  if(level>.48){
   play(root+12,pulse*9,.055*level,'choir',.34,-.38);
   play(root+19,pulse*8,.042*level,'choir',.37,.38)
  }
 }
 if(k%2===0||level>.24||phrase===1)play(root+12+chord[arp[k]],.61,.043,'lute',.009,k%2?.4:-.4);
 if(level<.58&&(k===0||k===3||k===5)&&!(phrase===3&&bar===7)){
  const line=[[3,4,5],[5,4,3],[4,3,2],[2,4,3]][(bar+phrase)%4];
  const n=root+12+chord[line[k===0?0:k===3?1:2]];
  play(n,pulse*(k===3?1.95:3.25),.043*(1-level),'reed',.074,-.17)
 }
 if(k===4)drum(wait,.045+level*.059);
 if(level>.12&&(k===3||k===6))drum(wait,.04+level*.045);
 if(level>.22){
  play(root+chord[[0,0,2,0,3,2,0,2][k]],.31,.051*level,'string',.026,-.27);
  if(k===2||k===6)tone(mix.score,1300,.18,.064*level,wait,'dust',.006)
 }
 if(level>.32&&(k===0||k===3||k===6)){
  let motif=[[3,4,5],[5,4,3],[3,5,6],[5,3,2]][(bar+phrase)%4];
  let n=root+chord[motif[k/3]];
  play(n,pulse*(k===6?2.3:3.3),.066*level,'horn',.082,.23);
  if(level>.62)play(n+12,pulse*2.75,.041*level,'string',.098,-.32);
  if(phrase===2&&k===6)play(root+19,.66,.04,'horn',.04,-.46,pulse*.5)
 }
 if(level>.58){
  tone(mix.score,5300,.12,.032*level,wait+pulse*.5,'dust',.002);
  if(k===7||k===3)drum(wait+pulse*.5,.065*level)
 }
 if(level>.35&&bar%4===3&&k>=6){
  for(let j=0;j<3;j++)tone(mix.score,780+260*j,.13,(.016+.009*j)*level,wait+j*pulse/3,'dust',.006)
 }
 if(level>.72&&k===0&&bar%2===0){
  tone(mix.score,6600,.6,.067,wait,'dust',.033);play(root+12,1.6,.061,'horn',.15,-.44)
 }
}
function battleSounds(b){
 if(!mix||!noise)return;
 let now=ac.currentTime,pan=x=>clip((x-cam.x)/160,-.78,.78);
 for(let u of b.units)if(u.lastVolley===b.t&&b.visible(u,0)){
  for(let j=0;j<Math.min(7,Math.ceil(u.lastSize/4));j++){
   let t=j*.021;
   tone(mix.fx,470+j*58,.155,.03,t,'triangle',.003,180,pan(u.x));
   tone(mix.fx,2300+j*257,.32,.042,t+.04,'dust',.028,0,pan(u.x))
  }
 }
 if(now>=lastMarch){
  let walk=b.units.filter(u=>u.path.length&&!u.eng&&b.visible(u,0));
  let rider=walk.find(u=>u.rider),u=rider||walk[0];
  if(u){let wood=Math.abs(u.x-600)<55&&Math.abs(u.y-400)<22;
   for(let t of (rider?[0,.072,.194]:[0,.16])){
    tone(mix.fx,rider?164:wood?210:99,.115,rider?.042:.022,t,'sine',.006,65,pan(u.x));
    tone(mix.fx,wood?880:500,.116,.035,t,'dust',.008,0,pan(u.x))
   }
  }
  lastMarch=now+(rider?.41:.5)-intensity*.097
 }
 let count=0;
 for(let j=b.effects.length-1;j>=0;j--){
  let e=b.effects[j];if(e.at!==b.tick)break;if(e.s&&!b.visible(e,0))continue;
  let p=pan(e.x),v=.047/(1+count*.29),dt=count*.012;
  if(e.kind==='rout'||e.kind==='rally'||e.kind==='break'){
   let up=e.kind==='rally',f=up?220:293;
   tone(mix.fx,f,.44,.054,0,'horn',.041,0,p);tone(mix.fx,up?330:196,.53,.061,.19,'horn',.049,0,p);continue
  }
  if(now<lastClang||count>=1+Math.floor(intensity*5))continue;
  if(e.kind==='clash'||e.kind==='block'){
   let f=(e.kind==='block'?1010:555)+(j*47)%234;
   tone(mix.fx,f,.24,v,dt,'sine',.002,0,p);tone(mix.fx,f*2.13,.13,v*.43,dt,'sine',.002,0,p);
   tone(mix.fx,1860,.098,v*1.8,dt,'dust',.002,0,p)
  }else if(e.kind==='water')tone(mix.fx,3200,.3,v*1.6,dt,'dust',.015,0,p);
  else{tone(mix.fx,e.kind==='ground'?285:180,.13,v,dt,'triangle',.004,80,p);tone(mix.fx,720,.117,v,dt,'dust',.003,0,p)}
  count++
 }
 if(count)lastClang=now+.15-.095*intensity
}
document.addEventListener('pointerdown',()=>{try{initSound();ac.resume()}catch{}},{capture:true});
$('musicGain').oninput=$('fxGain').oninput=volumes;
$('audio').onclick=()=>{noise=!noise;$('audio').textContent=noise?'Sonido · Sí':'Sonido · No';volumes();sound(659)};
function notify(s,secs=2.6){notice=s;until=performance.now()+secs*1000}
function modal(html){$('dialog').innerHTML=html;$('veil').hidden=false;drag=null;keys={}}
function closeDialog(){$('veil').hidden=true;prev=performance.now()}
function lobby(){mapDetail=false;$('keyMap').hidden=true;$('relief').classList.remove('on');if(beforeLab){[my,cpu]=beforeLab;beforeLab=null}aiming=false;if(originalRoster){roster=originalRoster;originalRoster=null}hover=null;try{$('loadGame').hidden=!localStorage.getItem('vado.save.48')}catch{};
 menu=true;deploy=false;paused=true;selected=[];fx=[];keys={};drag=null;notice='';closeDialog();document.body.className='lobby';
 $('factions').innerHTML=Sides.map(([n,col,l,s],i)=>'<button data-f="'+i+'" class="'+(i===my?'on':'')+'"><i class="crest" style="background:'+col+'">'+s+'</i>'+n+'</button>').join('');
 $('trait').innerHTML='<b>'+Sides[my][4]+'</b><br>'+Sides[my][5];
 $('opponent').innerHTML=Sides.map((z,i)=>i===my?'':'<option value="'+i+'">'+z[0]+'</option>').join('');
 if(cpu===my)cpu=(my+1)%4;$('opponent').value=cpu;
 $('custom').textContent='Ejército · '+roster.length+' compañías · '+roster.reduce((n,k)=>n+Types[k][1],0)+' efectivos · '+price()+' / 1500';
 battle=new Battle(my,cpu,roster,+$('duration').value,+$('styleAI').value);cam={x:600,y:400,z:1};resize();
}
$('factions').onclick=e=>{let b=e.target.closest('button');if(b){my=+b.dataset.f;sound(392);lobby()}};
$('opponent').onchange=e=>{cpu=+e.target.value;lobby()};
$('duration').onchange=lobby;
function canStart(){return roster.length>=4&&roster.some(k=>k!==5&&k!==9)&&price()<=1500}
function barracks(){
 modal('<small>Despliegue • 4 a 14 compañías</small><h2>Consejo de guerra</h2><p>Cada compañía incluye a su capitán (G). Elige al menos una compañía capaz de reclamar villas. Los números indican fuerza y coste.</p><table>'+Types.slice(0,10).map((a,k)=>'<tr><td>'+a[0]+' × '+a[1]+'</td><td>'+a[5]+'</td><td>'+a[4]+' ⚑</td><td>'+a[2]+'</td><td style="white-space:nowrap"><button data-unit="'+k+'" data-d="-1" '+(!roster.includes(k)?'disabled':'')+'>−</button> '+roster.filter(x=>x===k).length+' <button data-unit="'+k+'" data-d="1" '+(roster.length>=14||price()+a[2]>1500||roster.filter(x=>x===k).length>=(k===9?1:3)?'disabled':'')+'>+</button></td></tr>').join('')+'</table><div class="row"><button id="reset">Restaurar</button><b>'+roster.length+' / 14 · '+price()+' coronas</b><button id="accept" class="primary" '+(canStart()?'':'disabled')+'>Confirmar</button></div>');
 $('reset').onclick=()=>{roster=army.slice();barracks()};$('accept').onclick=lobby;
 document.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>{let k=+b.dataset.unit;if(+b.dataset.d>0)roster.push(k);else roster.splice(roster.indexOf(k),1);barracks()})
}
$('custom').onclick=barracks;
function start(labMode=false){aiming=false;
 if(labMode!==true&&!canStart())return barracks();
 hover=null;closeDialog();menu=false;deploy=true;paused=true;speed=1;acc=0;beat=0;beatAt=nextScan=lastMarch=lastClang=intensity=combatants=0;notice='';fx=[];selected=[];tactical=false;document.body.className='';battle=new Battle(my,cpu,roster,+$('duration').value,+$('styleAI').value);cam={x:600,y:400,z:1};resize();
 const cards=roster;
 $('deck').innerHTML=cards.map((k,i)=>'<button data-id="'+i+'" title="'+Types[k][0]+' · '+Types[k][5]+'"><canvas width="90" height="64"></canvas><strong></strong><b>'+Types[k][0].split(' ')[0]+'</b><em><i style="background:#8cd791"></i></em><em><i style="background:#5abde2"></i></em></button>').join('');
 document.querySelectorAll('[data-id]').forEach((b,i)=>{let d=b.firstChild.getContext('2d');d.translate(45,31);d.scale(3.6,3.6);badgeIcon(d,cards[i],Sides[my]);b.onclick=e=>select([battle.units[+b.dataset.id]],e.shiftKey);b.ondblclick=focusUnits});
 sound(293,.45);sound(440,.4,.04,.12);updateUI()
}
$('start').onclick=start;
function toggle(){if(menu||battle.over!==null)return;deploy=false;paused=!paused;notice='';sound(paused?260:523);updateUI()}
$('pause').onclick=toggle;
$('speed').onclick=()=>{speed=speed===1?2:speed===2?4:speed===4?.5:speed===.5?.25:1;updateUI()};
$('restart').onclick=()=>{modal('<h2>¿Abandonar la batalla?</h2><p>El progreso de esta partida se perderá.</p><div class="row"><button id="back">Continuar</button><button id="exit">Ir al menú</button></div>');$('back').onclick=closeDialog;$('exit').onclick=lobby};
$('help').onclick=()=>{
 modal('<small>Guía del comandante</small><h2>Dos sellos para vencer</h2><p><b>G</b> centra la cámara en el capitán de la compañía seleccionada. Su cimera dorada distingue al mando. Combate con su unidad y conserva su arma. Solo las compañías aptas pueden capturar sellos. <b>N</b> muestra la ruta de cada figura seleccionada.</p><p>Pulsa B para inspeccionar la orilla, los muros, las casas y los cuerpos. Los caminos aumentan la velocidad un 12 %. Las puertas de cada campamento permanecen abiertas. Tu ejército empieza a la izquierda. Elige una compañía o arrastra un recuadro. Haz <b>clic derecho sobre una villa</b> para reclamarla. Al recoger un sello, el portador regresa solo. Acompáñalo con otra compañía. Si huye, el sello cae.</p><p>La milicia reclama en 6 s y las demás en 8 s sin rivales cerca. Carros y exploradores no reclaman villas. El oro marca el objetivo y la corona al portador. El enemigo desaparece fuera de tu visión. Los sellos siguen visibles.</p><p>Los encuentros se resuelven por fuerza y cohesión. Arqueros y ballesteros disparan al detenerse. <b>Q y clic izquierdo</b> mantiene descargas sobre la zona. Clic derecho sobre un enemigo visible fija el ataque y permite fuego amigo. Alto cancela la orden. <b>M</b> alterna Mixto (tiro desde 20 y espada de cerca), Espadas (carga) y Distancia (busca separación desde 36). Puedes disparar a tropas en retirada mientras estén visibles. <b>T</b> suspende o reactiva el modo automático. Los proyectiles pueden fallar o alcanzar aliados. <b>V</b> cambia la velocidad, incluida cámara lenta. Con un 15 % de supervivientes o menos, la compañía suelta el sello y vuelve a su campamento. Allí necesita un 35 % de efectivos, 48 de moral y al menos 7 segundos desde la retirada. Por debajo de 40 de moral tarda más en repetir golpes. Cada tirador vivo lanza un solo proyectil por descarga. La columna gana 16 % de velocidad a cambio de 12 % de fuerza. El bloque quieto gana 8 % y la línea despliega un frente más ancho. El verde indica moral y el azul energía. Abre ♫ Mezcla para regular música y efectos por separado. La partitura responde a cuántas figuras visibles están peleando.</p><p>El vado sur cierra a '+clock(battle.flood)+' y reabre a '+clock(battle.reopen)+'. Envía ingenieros al martillo para abrir la pasarela en 12 s. Al agotarse el tiempo cuentan sellos y luego villas. En empate mantén el puente 10 s durante la prórroga.</p><p><b>Espacio</b> pausa · <b>Mayús</b> añade selección o encola órdenes · <b>WASD</b> cámara · <b>Rueda</b> zoom · <b>F</b> centrar · <b>Tab</b> mapa táctico · <b>1/2/3</b> formación · <b>Esc</b> cancelar selección. Arrastra con botón derecho para orientar el frente. Doble clic en una tarjeta para centrar.</p><button id="back" class="primary">Entendido</button>');$('back').onclick=closeDialog
};
function win(){
 let b=battle;if(b.lab){labResult();return}if(b.drill){let r=b.tally[0];modal('<small>Práctica completa</small><h2>Informe del puente</h2><p>Golpes · '+r.strikes+' &nbsp; Bloqueos · '+r.blocks+' &nbsp; Fallos · '+r.misses+'</p><p>Rupturas propias · '+r.breaks+' &nbsp; Rivales · '+b.tally[1].breaks+'</p><p>Proyectiles lanzados · '+r.fired+'</p><p>Impactos rivales · '+r.hit+' &nbsp; Aliados · '+r.friendly+'</p><p>Suelo · '+r.ground+' &nbsp; Agua · '+r.water+' &nbsp; En vuelo · '+b.shots.filter(p=>!p.s).length+'</p><p>Bajas propias · '+r.loss+' &nbsp; Rivales · '+b.tally[1].loss+'</p><div class="row"><button id="new">Menú</button><button id="again">Repetir práctica</button></div>');$('new').onclick=lobby;$('again').onclick=practice;return}modal('<small>'+clock(b.t)+' · '+b.why+'</small><h2>'+(b.over===0?'Victoria de '+Sides[my][0]:b.over===1?'El rival se lleva el valle':'El valle queda dividido')+'</h2><p>Sellos entregados · '+b.score.join(' — ')+'</p><p>Proyectiles · '+b.tally[0].fired+' &nbsp; Impactos rivales · '+b.tally[0].hit+' &nbsp; Aliados · '+b.tally[0].friendly+'</p>'+b.v.map(v=>'<p>'+v.name+' · '+(v.token==='safe'?'Entregado por '+Sides[b.f[v.by]][0]:'Sin entregar')+'</p>').join('')+'<div class="row"><button id="new">Cambiar bando</button><button id="again" class="primary">Revancha</button></div>');
 $('new').onclick=lobby;$('again').onclick=start;[294,370,440,587].forEach((f,i)=>sound(b.over===0?f:f*.6,.6,.05,i*.13))
}
function select(us,shift=false){aiming=false;if(!shift)selected=[];for(let u of us)if(u.s===0){if(shift&&selected.includes(u))selected=selected.filter(z=>z!==u);else if(!selected.includes(u))selected.push(u)}
 if(selected.length)sound(493,.12,.026);updateUI()
}
function focusUnits(){if(selected.length){cam.x=selected[0].x;cam.y=selected[0].y;cam.z=Math.max(1.65,cam.z);clampCam()}}
function formation(i){record('form',i);for(let u of selected)u.form=i;sound(320+i*55);updateUI()}
document.querySelectorAll('[data-form]').forEach(b=>b.onclick=()=>formation(+b.dataset.form));
$('stop').onclick=()=>{record('stop');for(let u of selected)if(!u.flee){u.manual=true;battle.stop(u)}};
$('return').onclick=()=>order(fort[0],false);
$('run').onclick=()=>{record('run');let on=!selected.some(u=>u.run);for(let u of selected)u.run=on&&u.en>=35&&u.carry<0;updateUI()};
function order(p,shift,angle){
 let us=selected.filter(u=>!u.flee);if(!us.length)return notify('Primero selecciona una compañía');
 let target=!battle.lab&&[...battle.v.filter(v=>v.token==='lost').map(v=>v.drop),...sites,...fort,...works].find(v=>dist(v,p)<42);
 if(target&&!battle.lab)p=target;
 if(p.x< -120||p.y< -80||p.x>1320||p.y>880)return notify('Fuera del mapa');if(!battle.valid(p))return notify('Terreno bloqueado · B muestra los límites');
 let cols=Math.ceil(Math.sqrt(us.length)),spacing=target?34:44;
 us.forEach((u,i)=>{let x=(i%cols-(Math.min(cols,us.length-Math.floor(i/cols)*cols)-1)/2)*spacing,y=(Math.floor(i/cols)-(Math.ceil(us.length/cols)-1)/2)*spacing;
 let a=angle??0;if(battle.lab){u.manual=true;record('manual')}battle.order(u,{x:p.x+x*Math.cos(a)-y*Math.sin(a),y:p.y+x*Math.sin(a)+y*Math.cos(a),angle},shift)});
 fx.push({p,t:performance.now()});sound(320,.2);sound(480,.25,.025,.05)
}
function clampCam(){
 scale=Math.min(width/1440,height/960)*cam.z;
 let x=width/(2*scale),y=height/(2*scale);cam.x=x>=720?600:clip(cam.x,x-120,1320-x);cam.y=y>=480?400:clip(cam.y,y-80,880-y)
}
function resize(){let r=cv.getBoundingClientRect();width=r.width;height=r.height;let px=Math.min(2,devicePixelRatio);cv.width=width*px;cv.height=height*px;clampCam()}
onresize=resize;
cv.oncontextmenu=e=>e.preventDefault();
cv.onpointerdown=e=>{if(menu)return;pointer=point(e);if(aiming){if(e.button===0)markZone(world(pointer));else aiming=false;return}let w=world(pointer);if(w.x< -120||w.x>1320||w.y< -80||w.y>880)return;drag={...pointer,button:e.button,at:world(pointer),cx:cam.x,cy:cam.y};cv.setPointerCapture(e.pointerId)};
let navView=false,mapDetail=false;
$('relief').onclick=()=>{mapDetail=!mapDetail;$('relief').classList.toggle('on',mapDetail);$('relief').setAttribute('aria-pressed',String(mapDetail));$('keyMap').hidden=!mapDetail};
function commandAttack(v){
 const group=selected.filter(u=>battle.attackUnit(u,v));
 if(!group.length)return notify(v.flee?'Para atacar retiradas usa Mixto o Distancia':'Sin compañías disponibles para atacar');
 aiming=false;updateUI();sound(205,.15);sound(410,.18,.04,.06);
 notify('Atacar · '+Types[v.k][0]+' #'+(v.id+1)+(group.some(u=>u.range)?' · Posible fuego amigo':''))
}
function pickTroop(p,enemy=false){
 let nearest=null,best=Infinity;
 for(const u of battle.units){
  if(enemy?(!u.s||!u.count||!battle.visible(u,0)):u.s||!u.count)continue;
  let dx=p.x-u.x,dy=p.y-u.y+(tactical?0:26);
  const sz=clip(1/scale,.32,1.55),large=!tactical&&scale>1.45;
  if(dx>-(large?23:14)*sz&&dx<(large?44*sz:29/scale)&&Math.abs(dy)<14*sz&&Math.hypot(dx,dy)<best){nearest=u;best=Math.hypot(dx,dy)}
  if(tactical)continue;
  if(enemy&&dist(p,u)<6&&dist(p,u)<best){nearest=u;best=dist(p,u)}
  for(const f of u.squad)if(f.life>0){
   let dx=p.x-f.x,dy=p.y-f.y,along=dx*f.ax+dy*f.ay,across=dy*f.ax-dx*f.ay;
   let d=Math.hypot(Math.max(0,Math.abs(along)-f.len+f.r),across);
   if(d<=f.r+Math.max(.25,1.3/scale)&&d<best){nearest=u;best=d}
  }
 }
 return nearest
}
cv.onpointermove=e=>{pointer=point(e);if(drag?.button===1){cam.x=drag.cx+(drag.x-pointer.x)/scale;cam.y=drag.cy+(drag.y-pointer.y)/scale;clampCam()}
 hover=!menu&&((selected.length&&pickTroop(world(pointer),true))||pickTroop(world(pointer)))};
cv.onpointerup=e=>{
 if(!drag)return;let p=point(e),target=world(p),big=dist(p,drag)>8;
 if(drag.button===2){
  const v=!big&&pickTroop(drag.at,true);
  if(v)commandAttack(v);else order(drag.at,e.shiftKey,big?Math.atan2(p.y-drag.y,p.x-drag.x):undefined)
 }
 if(drag.button===0){
 let us=big?battle.units.filter(u=>u.s===0&&u.squad.some(f=>f.life>0&&(f.x-target.x)*(f.x-drag.at.x)<=0&&(f.y-target.y)*(f.y-drag.at.y)<=0)):[pickTroop(target)].filter(Boolean);
 us.sort((a,b)=>dist(target,a)-dist(target,b));select(big?us:us.slice(0,1),e.shiftKey)}
 drag=null
};
cv.onpointercancel=()=>drag=null;
cv.onwheel=e=>{e.preventDefault();if(menu)return;let p=point(e),a=world(p);cam.z=clip(cam.z*Math.exp(-e.deltaY*.0016),1,14);clampCam();let b=world(p);cam.x+=a.x-b.x;cam.y+=a.y-b.y;clampCam()};
$('mini').onclick=e=>{let r=$('mini').getBoundingClientRect();cam.x=(e.clientX-r.left)/r.width*1440-120;cam.y=(e.clientY-r.top)/r.height*960-80;cam.z=Math.max(cam.z,1.7);clampCam()};
onkeydown=e=>{
 if(e.key==='Escape'){if(aiming){aiming=false;return}if(!$('veil').hidden){if($('accept'))return;if(battle.over===null)closeDialog()}else{drag=null;select([])}return}
 if(e.target.tagName==='SELECT'&&e.key.startsWith('Arrow'))return;
 if(menu||!$('veil').hidden||e.ctrlKey||e.metaKey||e.altKey)return;
 let k=e.key.toLowerCase();keys[k]=1;if(['tab',' ','1','2','3'].includes(k))e.preventDefault();if(e.repeat)return;
 if(k==='.'&&battle.lab){$('nextStep').click();return}if(k==='c'&&battle.drill){cam={x:600,y:400,z:cam.z>5?4.15:6.8};clampCam();tactical=false}
 if(k==='g'){
  const u=selected[0]||battle.units.find(v=>!v.s&&v.count&&v.squad[v.officer]?.life>0);
  const f=u?.squad[u.officer];
  if(f?.life>0){if(!selected.length)select([u]);cam.x=f.x;cam.y=f.y;cam.z=10.6;tactical=false;clampCam();notify('Capitán de '+Types[u.k][0]+' · '+Math.ceil(f.life)+' PV')}
  else notify('Esta compañía no tiene capitán vivo')
 }
 if(k==='n'){navView=!navView;notify(navView?'Rutas · celeste marcha · dorado rodeo · rosa ceder · verde ajuste':'Rutas ocultas')}
 if(k==='m')cycleMode();if(k==='b')$('relief').click();if(k==='q')setAim();if(k==='t')toggleFire();if(k==='v')$('speed').click();if(k===' ')toggle();if(k==='f')focusUnits();if(k==='tab')tactical=!tactical;if(['1','2','3'].includes(k))formation(+k-1)
};
onkeyup=e=>keys[e.key.toLowerCase()]=0;
onblur=()=>{keys={};drag=null;if(!menu&&!paused&&battle.over===null){paused=true;updateUI()}};
function updateUI(){
 $('pulse').textContent=menu?'En calma':(paused?'Pausa · ':'')+combatants+' en acción · '+(intensity>.62?'Clímax':intensity>.32?'Metales':intensity>.1?'Tensión':'Cuerdas');
 $('meter').value=menu?0:intensity;
 let pick=selected[0];$('spirit').hidden=menu||!pick;
 if(!menu&&pick){
  let status=!pick.count?'Eliminada':pick.flee?'Retirada':pick.h<36?'Vacilante':pick.h<65?'Bajo presión':'Firme';
  $('spirit').style.borderColor=pick.flee||pick.h<36?'#ed8156':pick.h<65?'#efc276':'#a7da85';
  const cap=pick.squad[pick.officer];
  $('spirit').innerHTML='<b>Moral '+Math.round(pick.h)+' · '+status+'</b><span>'+(!pick.count?'Sin supervivientes':pick.flee?'Reunir '+readyCount(pick)+' · Moral 48':pick.reason+' · Retirada ≤ '+retreatLimit(pick)+'/'+pick.total)+'</span>'+(cap?'<span style="color:#ffda82">'+(cap.life>0?'G · Capitán '+Math.ceil(cap.life)+' / '+cap.maxLife+' PV':'Capitán caído')+'</span>':'')+(pick.lastSize?'<span>Última descarga · '+pick.lastSize+'</span>':'')
 }
 
 $('unitRead').hidden=$('labBar').hidden=menu||!battle.lab;$('density').disabled=!selected.length;
 if(!menu&&battle.lab)$('labTick').textContent='Paso '+battle.tick+' · '+battle.limit+' s';
 $('volley').hidden=menu||!bowmen().length;$('saveGame').hidden=!menu&&!!battle.drill;if(menu){$('objective').textContent='Vista del valle  ·  Tres villas, dos sellos para ganar';$('tips').textContent='Tu campamento está al oeste  •  El rival empieza al este';return}
 let b=battle;$('pause').textContent=deploy?'Iniciar ▶':paused?'Continuar':'Pausa';$('pause').classList.toggle('primary',deploy);
 $('speed').textContent=speed+'×';$('clock').textContent=clock(b.t);
 $('stats').textContent=Sides[my][0]+'   '+b.score[0]+'  ✦  '+b.score[1]+'   '+Sides[cpu][0];
 $('objective').textContent=(deploy?'Despliegue · Da órdenes y pulsa Espacio':paused?'Pausa táctica · Espacio para continuar':b.t>=b.limit?'Prórroga · domina el puente':b.closed?'Crecida · reapertura '+clock(b.reopen):'Entrega 2 sellos · '+(b.t<b.flood?'crecida '+clock(b.flood):'vado abierto'))+'   /   '+clock(b.limit);
 $('tips').textContent=hover&&hover.s===0?Types[hover.k][0]+'  ·  '+Types[hover.k][5]:!selected.length?'Arrastra para seleccionar  ·  Rueda para acercar  ·  Tab para vista táctica':'Clic derecho en rival para atacar · En suelo para mover · Mayús encola marcha';
 $('sel').textContent=selected.length===1?Types[selected[0].k][0]+' · '+(selected[0].flee?'Retirada':selected[0].carry>=0?'Lleva un sello':selected[0].eng?'En disputa':selected[0].path.length?'En camino':'En posición'):selected.length?selected.length+' compañías seleccionadas':'Selecciona una compañía';
 if(b.drill){
 $('objective').textContent=(paused?'En pausa · Espacio para seguir':(b.lab?'Laboratorio · ':'Práctica del puente · ')+clock(Math.ceil((b.lab?b.limit:60)-b.t)))+'   |   C · cámara   V · velocidad';
 if(b.lab){
  let pt=world(pointer),nearest=6,person,company;
  for(const u of b.units)for(const f of u.squad)if(f.life>0&&dist(f,pt)<nearest){person=f;company=u;nearest=dist(f,pt)}
  if(person){
   const state=person.stun>b.tick?'Recuperación':person.attack?'Preparando golpe':person.guard>b.tick?'Bloqueo':company.flee?'Retirada':person.duel?'Contacto':person.travel>.04?'En marcha':'En posición';
   $('unitRead').textContent=(company.s?'Este':'Oeste')+' · '+Types[company.k][0]+' #'+person.uid+' · Salud '+Math.ceil(person.life)+' · '+state
  }else $('unitRead').textContent='Pasa el cursor sobre una figura para inspeccionarla';
 }
 if(!hover)$('tips').textContent='Dorado · golpe   |   Celeste · bloqueo   |   Naranja · presión de la fila';
 $('stats').textContent='Golpes '+b.tally[0].strikes+'   ·   Bloqueos '+b.tally[0].blocks+'   ·   Fallos '+b.tally[0].misses;
 }
 if(selected.length===1){
 const u=selected[0];$('density').value=u.density??1;$('sel').textContent=Types[u.k][0]+' · '+(u.count+'/'+u.total)+' · '+(!u.count?'Eliminada':u.flee?'Retirada':u.broken?'Fila rota':u.eng?'Contacto':u.carry>=0?'Sello':u.path.length?'Marchando':'En posición')
 }
 if(!$('volley').hidden){
 let g=bowmen(),u=g[0];
 $('weaponMode').textContent='M · '+(g.every(z=>z.mode===u.mode)?doctrines[u.mode]:'Varios');
 $('weaponMode').classList.toggle('on',u.mode===1);
 $('auto').textContent=g.some(x=>x.auto||x.aim)?'T · Suspender':'T · Automático';
 $('aim').classList.toggle('on',aiming);
 $('rangedStatus').textContent=swordOut(u)?(u.eng?'Combate cercano':'Espada lista'):u.carry>=0?'Con sello':u.path.length?'En marcha':u.wind?'Preparando':u.reload>0?'Recarga '+u.reload.toFixed(1)+' s':u.aim?'Zona continua':u.focus!=null?'Foco #'+(u.focus+1):u.auto?(u.fireWait||'Automático'):'Suspendido';
 if(aiming)$('tips').textContent='Clic izquierdo en el terreno entre los dos círculos · Esc cancela · Puede afectar aliados';

 else if(!hover)$('tips').textContent=['Mixto · Dispara desde 20 · Espada al contacto','Espadas · Clic derecho para cargar · M cambia de modo','Distancia · Busca espacio al atacar · M cambia de modo'][u.mode];
 }
 const locked=selected.map(u=>b.targetOf(u)).find(Boolean);
 if(!aiming&&selected.length&&hover?.s===1&&b.visible(hover,0))$('tips').textContent='Clic derecho · Atacar '+Types[hover.k][0]+' #'+(hover.id+1);
 else if(!aiming&&locked)$('tips').textContent='Objetivo · '+Types[locked.k][0]+' #'+(locked.id+1)+' · Alto cancela';
 for(let b of $('deck').children){let u=battle.units[+b.dataset.id];b.disabled=!u.count;b.dataset.count=u.count;b.classList.toggle('on',selected.includes(u));b.children[1].textContent=u.carry>=0?'♛':u.flee?'↙':u.eng?'!':'';b.children[3].firstChild.style.width=u.h+'%';b.children[4].firstChild.style.width=u.en+'%'}
 for(let b of $('ctrl').querySelectorAll('button')){b.disabled=!selected.length;b.classList.toggle('on',selected.length>0&&selected.some(u=>u.form===+b.dataset.form))}
 $('run').classList.toggle('on',selected.some(u=>u.run))
}

$('saveGame').onclick=()=>{
 try{localStorage.setItem('vado.save.48',JSON.stringify({battle,roster,cam,version:48}));notify('Partida guardada en este navegador');sound(550,.28)}
 catch{notify('No hay almacenamiento local disponible')}
};
$('loadGame').onclick=()=>{
 try{let j=JSON.parse(localStorage.getItem('vado.save.48'));if(j.version!==48||j.battle.over!==null)throw Error();
 [my,cpu]=j.battle.f;roster=j.roster;$('duration').value=j.battle.pace;$('styleAI').value=j.battle.style||0;start();Object.assign(battle,j.battle);cam=j.cam;clampCam();deploy=false;paused=true;updateUI();notify('Partida recuperada · Espacio para seguir')}
 catch{lobby();notify('No se pudo leer la partida')}
};
function bowmen(){return selected.filter(u=>u.range&&!u.flee)}
function cycleMode(){
 let g=bowmen();if(!g.length)return;
 let mode=(g[0].mode+1)%doctrines.length;aiming=false;
 for(let u of g)battle.setMode(u,mode);
 sound([392,220,494][mode],.19,.036,0,'lute');
 notify(['Mixto · Defiende de cerca','Espadas · Ataque cuerpo a cuerpo','Distancia · Retrocede para apuntar'][mode]);updateUI()
}
$('weaponMode').onclick=cycleMode;
function setAim(){if(!bowmen().length)return notify('Selecciona arqueros o ballesteros');aiming=!aiming;updateUI()}
function toggleFire(){record('auto');
 let on=!bowmen().some(u=>u.auto||u.aim);
 for(let u of bowmen()){if(u.focus!=null)battle.stop(u);u.auto=on;u.fireWait=null;u.aim=null;u.wind=0;u.mark=null}
 aiming=false;updateUI()
}
function markZone(p){
 let g=bowmen().filter(u=>battle.canAim(u,p)&&!u.eng&&u.carry<0);
 if(!g.length&&bowmen().some(u=>u.mode===1))return notify('M · Cambia de Espadas a un modo de tiro');
 if(!g.length)return notify('Fuera del anillo o compañía ocupada',1.2);
 record('zone',p);for(let u of g){u.manual=true;battle.stop(u);u.aim={...p}}
 aiming=false;notice='';if(!paused)fx.push({p,t:performance.now()});sound(392);updateUI()
}
function practice(){
 originalRoster??=roster.slice();roster=[3,1,2,4];start(true);battle.setupDrill();
 cam={x:600,y:400,z:6.8};clampCam();deploy=false;paused=false;speed=.5;notice='';
 select([battle.units[1]]);updateUI()
}
$('drill').onclick=practice;$('aim').onclick=setAim;$('auto').onclick=toggleFire;

let beforeLab=null;
const layers=['Contacto','Puestos','Orientación','Rivales','Carriles','Espera'];
$('layers').innerHTML=layers.map((n,i)=>'<label><input type="checkbox" id="layer'+i+'">'+n+'</label>').join('');
function configure(cfg){
 let opt=(id,name,arr,v)=>'<label>'+name+'<select id="'+id+'">'+arr.map(([val,txt])=>'<option value="'+val+'" '+(val===v?'selected':'')+'>'+txt+'</option>').join('')+'</select></label>',
 num=(id,name,v,min,max)=>'<label>'+name+'<input required type="number" id="'+id+'" value="'+v+'" min="'+min+'" max="'+max+'"></label>';
 let teams=cfg?.teams||[0,1].map(house=>({house,k:1,n:30,energy:100}));
 modal('<form class="spec" id="labForm"><small>Laboratorio · El Peaje</small><h2>Encuentro en el puente</h2><div id="labGrid">'+teams.map((u,i)=>'<section><small>'+(i?'Este · rival':'Oeste · tu mando')+'</small>'+opt('house'+i,'Casa',Sides.map((v,j)=>[j,v[0]]),u.house)+opt('class'+i,'Compañía',Types.map((v,j)=>[j,v[0]]),u.k)+'<div class="pair">'+num('n'+i,'Figuras',u.n,1,60)+num('e'+i,'Energía',u.energy,1,100)+'</div></section>').join('')+'</div><div class="pair">'+num('seed','Semilla',cfg?.seed??7031,0,4294967295)+opt('seconds','Duración', [60,120,180].map(x=>[x,x+' s']),cfg?.seconds??120)+opt('offset','Distancia inicial al centro',[[36,'36 · puente'],[72,'72 · orillas'],[126,'126 · caminos']],cfg?.offset??72)+opt('shape','Formación',[[0,'Línea'],[1,'Columna'],[2,'Bloque']],cfg?.form??2)+opt('den','Densidad',[[0,'Cerrada'],[1,'Normal'],[2,'Dispersa']],cfg?.density??0)+'<label><input style="width:auto" type="checkbox" id="reduce" '+(cfg?.reduce?'checked':'')+'> Reducir movimiento visual</label></div><p>Comienza en pausa. Espacio para avanzar, C para acercar. Las órdenes manuales sustituyen el avance de tu compañía.</p><div class="row"><button type="button" id="cancelLab">Volver</button><button class="primary" id="launch">Preparar encuentro →</button></div></form>');
 $('cancelLab').onclick=closeDialog;

 $('labForm').onsubmit=e=>{e.preventDefault();let val=id=>+$(id).value;launchLab({teams:[0,1].map(i=>({house:val('house'+i),k:val('class'+i),n:val('n'+i),energy:val('e'+i)})),seconds:val('seconds'),offset:val('offset'),form:val('shape'),density:val('den'),seed:val('seed'),reduce:$('reduce').checked})}
}
function launchLab(cfg){
 beforeLab??=[my,cpu];originalRoster??=roster.slice();roster=[cfg.teams[0].k];[my,cpu]=cfg.teams.map(t=>t.house);
 start(true);battle.setupLab(cfg);cam={x:600,y:400,z:cfg.offset>100?2.6:4.15};clampCam();deploy=false;speed=.5;paused=true;until=0;select([battle.units[0]]);updateUI()
}
function saveTrace(){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({version:'0.4.8',...battle.trace,tally:battle.tally})],{type:'application/json'}));a.download='Puente-'+battle.lab.seed+'-'+battle.tick+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function labResult(){
 paused=true;modal('<small>Laboratorio · Semilla '+battle.lab.seed+'</small><h2>Informe del encuentro</h2>'+battle.tally.map((r,i)=>'<p><b>'+(i?'Este':'Oeste')+'</b> · '+r.strikes+' golpes · '+r.blocks+' bloqueos · '+r.loss+' bajas · '+r.hit+' de '+r.fired+' proyectiles acertados</p>').join('')+'<div class="row"><button id="leaveLab">Menú</button><button id="resultJSON">Exportar JSON</button><button id="retryLab">Repetir</button></div>');$('leaveLab').onclick=lobby;$('resultJSON').onclick=saveTrace;$('retryLab').onclick=()=>launchLab(battle.lab)
}
$('labOpen').onclick=()=>configure();$('repeatLab').onclick=()=>launchLab(battle.lab);
$('reverse').onclick=()=>launchLab({...battle.lab,teams:[...battle.lab.teams].reverse()});
$('labEdit').onclick=()=>{paused=true;configure(battle.lab)};
$('nextStep').onclick=()=>{paused=true;acc=0;battle.step();updateUI();if(battle.over!==null)win()};
$('exportLab').onclick=saveTrace;
function record(action,value){if(battle.lab)for(let u of selected)battle.trace.orders.push([battle.tick,u.id,action,value])}
$('density').onchange=()=>{record('density',+$('density').value);for(let u of selected)u.density=+$('density').value};
function analysisLayer(b){
 if(!b.lab)return;
 let [contact,slots,dir,rivals,lanes,waiting]=layers.map((_,i)=>$('layer'+i).checked);
 if(lanes)for(let y of [378,400,422])path(c,[[510,y],[690,y]],'#f8efab',.55);
 for(let u of b.units){
  if(waiting)tx(c,((u.wait||0)/20).toFixed(1)+' s',u.x,u.y+28,'bold 5px Segoe UI','#ffffff');
  for(let f of u.squad)if(f.life>0){
   let a=f.heading??u.face;
   if(slots)ring(f.sx??f.x,f.sy??f.y,1.25,'#fff5a8',.5);
   if(dir)path(c,[[f.x,f.y],[f.x+7*Math.cos(a),f.y+7*Math.sin(a)]],'#aefef8',.45);
   if(contact){c.save();c.translate(f.x,f.y);c.rotate(a);c.beginPath();c.roundRect(-(f.len||3),-(f.r||2.6),2*(f.len||3),2*(f.r||2.6),f.box?0:f.r||2.6);c.strokeStyle=f.duel?'#ff673c':'#d2ffbc';c.lineWidth=.42;c.stroke();c.restore()}
   if(rivals&&f.attack){let q=b.units[f.attack.id].squad[f.attack.j];path(c,[[f.x,f.y],[q.x,q.y]],'#ff6b31',.69)}
  }
 }
}
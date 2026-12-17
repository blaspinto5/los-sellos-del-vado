// Extracto instrumental de la partitura del juego con una curva prefijada de intensidad.
const {chromium}=require('playwright'),fs=require('fs'),url=require('url'),path=require('path');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:768}});
 await page.goto(url.pathToFileURL(path.resolve('Jugar.html')).href);
 const info=await page.evaluate(async()=>{
  launchLab({teams:[0,1].map(house=>({house,k:7,n:18,energy:100})),seed:7031,seconds:60,offset:48,form:2,density:0});
  for(let i=0;i<110;i++)battle.step();
  cam.z=7;clampCam();
  ac=new OfflineAudioContext(2,44100*78,44100);mix=null;noise=true;initSound();
  mix.score.gain.cancelScheduledValues(0);mix.score.gain.value=.89;
  const old=tone;let start=0;
  tone=(bus,hz,time,vol,wait,...rest)=>old(bus,hz,time,vol,wait+start,...rest);
  paused=false;nextScan=Infinity;
  for(let i=0;i<256;i++){
   intensity=clip(i<202?(i-22)/163:(255-i)/54,0,1);voiceCount=0;beatAt=0;music();start+=beatAt
  }
  paused=true;tone=old;
  let out=await ac.startRendering(),a=out.getChannelData(0),b=out.getChannelData(1);
  let size=Math.floor((start+3)*44100),peak=0;
  for(let i=0;i<size;i++)peak=Math.max(peak,Math.abs(a[i]),Math.abs(b[i]));
  if(!(peak>.001&&peak<1))throw Error('peak '+peak);
  let pcm=new Int16Array(size*2);
  for(let i=0;i<size;i++)for(let j=0;j<2;j++)pcm[i*2+j]=Math.round((j?b:a)[i]*29000/peak);
  window.pcmBytes=new Uint8Array(pcm.buffer);return {size,peak,start}
 });
 console.log(info);
 await page.screenshot({path:path.join(process.env.TEMP,'riders46.png'),clip:{x:415,y:202,width:530,height:334}});
 let n=info.size*4,h=Buffer.alloc(44);h.write('RIFF');h.writeUInt32LE(36+n,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);h.writeUInt16LE(1,20);h.writeUInt16LE(2,22);h.writeUInt32LE(44100,24);h.writeUInt32LE(176400,28);h.writeUInt16LE(4,32);h.writeUInt16LE(16,34);h.write('data',36);h.writeUInt32LE(n,40);
 let parts=[h];for(let i=0;i<n;i+=1048576){
 let chunk=await page.evaluate(i=>{let s='';for(let j=i;j<i+1048576;j+=16384)s+=String.fromCharCode(...pcmBytes.subarray(j,j+16384));return btoa(s)},i);
 parts.push(Buffer.from(chunk,'base64'))}
 let data=Buffer.concat(parts);if(data.length!==44+n)throw Error('size');
 fs.writeFileSync(path.resolve('../Vado_Partitura_0.4.6.wav'),data);console.log('PASS stereo 44100',data.length)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
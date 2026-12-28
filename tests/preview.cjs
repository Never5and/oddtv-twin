// The preview shows the swap button, an endless boss boundary, the next three
// shows and a manual finish. Pointer inputs, show choices and the frame clock are scripted.
const open=require('./session.cjs'),{directs}=require('./solve.cjs'),fs=require('node:fs');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const ff=process.env.FFMPEG||'ffmpeg',wide=Number(process.env.MOVIE_WIDTH)||2560,fps=30;
const movie=process.argv.includes('movie'),stills=process.argv.includes('stills');
const chosen=[281,0,30,65,79,119,138,168,185,212,311,244,254,6];
const assist=directs.toString().replace('next=.21','next=.5').replace('time+.148','time+.238').replace('time+.11','time+.295').replace('/42)','/20)');
function demo(){
 const config=window.cast,auto=config.directs;
 Math.random=randGen(1527784);
 const prior=lineup;
 lineup=(type,key)=>type==='quick'?config.selected.map(byID):prior(type,key);
 let t=0,endTime=-1,began=false,current=null,act=null,final=false;
 let taps=[],clicks=[],track=[],stages=[],lastPhase='',music=[],lastTick=-50;
 let mouse=null,epoch=new WeakMap();
 let animStyle=document.createElement('style');animStyle.textContent='*{animation-play-state:paused!important;transition:none!important}';document.head.append(animStyle);
 window.previewFX=(which,rate,level,tone,cuts)=>{
    if(['fanfare','blurt','sting'].includes(which)){
       const [start,d,play]=which==='fanfare'?[0,1.002,1.18]:which==='blurt'?[1.03,2.63,1.32]:[2.02,1.55,1.52];
       clicks.push([t,'cheer',start,d,play,.79*level,which]);return
    }
    if(which==='tick'&&t-lastTick<.067)return;if(which==='tick')lastTick=t;
    const [name,r]=tone[which]||tone.tap,[start,d]=cuts[name];
    clicks.push([t,'fx',start,d,rate*r,level,which])
 };
 window.previewSong=(mode,key,rate,gain)=>music.push([t,mode==='off'?'off':key,rate,gain]);
 function touch(type,x,y,id){
    let r=padCanvas.getBoundingClientRect();
    const px=r.left+padX+x*scale,py=r.top+padY+y*scale;
    if(type==='down'||type==='move')mouse=[px,py];
    if(type==='up')mouse=null;
    if(type==='down')taps.push({px,py,t});
    if(type==='move')track.push({px,py,t});
    input(type,x,y,id)
 }
 let stamp=document.createElement('canvas');stamp.width=innerWidth;stamp.height=innerHeight;
 stamp.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:666;pointer-events:none';
 document.body.append(stamp);
 let pen=stamp.getContext('2d'),u=innerHeight/540;
 function indicator(){
   pen.clearRect(0,0,stamp.width,stamp.height);
   const mark=(x,y,r,c,e,k=3)=>{
     pen.beginPath();pen.arc(x,y,u*r,0,2*Math.PI);
     if(c){pen.fillStyle=c;pen.fill()}if(e){pen.lineWidth=u*k;pen.strokeStyle=e;pen.stroke()}
   };
   taps=taps.filter(p=>t-p.t<.345);track=track.filter(p=>t-p.t<.18);
   for(let o of track){pen.globalAlpha=.76*(1-(t-o.t)/.18);mark(o.px,o.py,11,'#fffad8')}
   for(let o of taps){
      const q=(t-o.t)/.345;pen.globalAlpha=(1-q*q)*.94;
      mark(o.px,o.py,18+q*43,null,'#160e2c',7);
      mark(o.px,o.py,18+q*43,'#fffec52e','#fffef5',4);
      if(q<.51)mark(o.px,o.py,9,'#ffee57','#161326',3)
   }
   if(mouse){pen.globalAlpha=.85;mark(...mouse,11,'#fff8bd','#150d29',3)}
   pen.globalAlpha=1;
   for(const a of document.getAnimations()){
      if(!epoch.has(a))epoch.set(a,t);
      a.currentTime=(t-epoch.get(a))*1000
   }
 }
 let pressed=false,flipped=false,again=false,restored=false,go=false,lastPause=-1;
 function point(action){
    const rect=document.querySelector('[data-act="'+action+'"]').getBoundingClientRect();
    taps.push({px:rect.left+rect.width/2,py:rect.top+rect.height/2,t})
 }
 function advanceOne(){
   if(!pressed&&t>=1.0){point('swap');pressed=true}
   if(!flipped&&t>=1.20){dispatch('swap');flipped=true}
   if(!again&&t>=2.64){point('swap');again=true}
   if(!restored&&t>=2.84){dispatch('swap');restored=true}
   if(!go&&t>=4.28){point('quick');go=true}
   if(!began&&t>=4.48){dispatch('quick');cancelAnimationFrame(frameId);began=true}
   if(lastPause<0&&running?.clears===config.selected.length&&phase==='reveal'&&running.time>=.77){
      point('pause');lastPause=t
   }
   if(lastPause>=0&&phase==='reveal'&&t-lastPause>.12)dispatch('pause');
   if(lastPause>=0&&phase==='paused'&&t-lastPause>=1.23){
      if(t-lastPause<1.246)point('settle');
      if(t-lastPause>1.45)dispatch('settle')
   }
   if(running){
     if(current!==running.g){current=running.g;act=auto(current,touch);mouse=null;taps=[];track=[]}
     if(phase==='play'&&(![281,212,6].includes(current.id)||running.time>=1.38))act(1/60);
     advance(1/60)
   }
   let stage=running?.g?.stage||0,id=running?.g?.id??-1,tag=phase+'/'+id+'/'+stage;
   if(tag!==lastPhase){
      lastPhase=tag;stages.push([Math.round(t*100)/100,id,phase,stage,running?.won,running?.note]);
      if(phase==='reveal'){mouse=null;if(!running.won)throw Error(id+' failed '+running.note)}
   }
   if(began&&page==='end'&&endTime<0){endTime=t;if(lastRun.clears!==config.selected.length)throw Error('incomplete preview')}
   if(endTime>=0&&t>endTime+2.15)final=true;
   t+=1/60
 }
 sfx('fanfare',1,.49);
 window.captureDemo={
   frame(render=true){advanceOne();advanceOne();if(render){if(running)renderNow();indicator()}
      return {time:t,id:running?.g.id??-1,phase,final,stage:running?.g.stage||0,hit:!!running?.g.press}},
   done(){return {time:t,clicks,music,stages,selected:config.selected,points:lastRun.points,combo:lastRun.combo,prefs,comboOK:lastRun.clears===config.selected.length}}
 }
}
const parts=`window.cast={selected:${JSON.stringify(chosen)},directs:${assist}};(${demo.toString()})();`;
const transform=html=>html
  .replace("function fx(which,rate=1,level=1){","function fx(which,rate=1,level=1){if(window.previewFX)return window.previewFX(which,rate,level,tone,cuts);")
  .replace('held=true;sync()', 'held=true;if(window.previewSong)window.previewSong("off","off",0,0);sync()')
  .replace('need=mode;tempo=rate;sync();return previewNo','need=mode;tempo=rate;if(window.previewSong){const j=themeIndex();window.previewSong(mode,tracks[j],rate,levels[j])}sync();return previewNo');
async function render(p,shot){
 const client=await p.context().newCDPSession(p);
 const seen=new Set(),t0=Date.now(),items=[];
 let encoder,exitCode;
 if(movie){
    const name=process.env.RAW_MOVIE||'qa/show.raw.mp4';
    if(fs.existsSync(name))throw Error('Select a new RAW_MOVIE output path.');
    encoder=spawn(ff,['-loglevel','error','-hide_banner','-n','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-crf','15','-preset','veryfast','-bf','3','-g','60','-threads','6','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',name],{windowsHide:true,stdio:['pipe','ignore','inherit']});
    exitCode=once(encoder,'exit')
 }
 let k=0;
 try{
   for(;k<4000;k++){
     let f=await p.evaluate(r=>window.captureDemo.frame(r),movie||stills);
     if(movie){
       let {data}=await client.send('Page.captureScreenshot',{format:'jpeg',quality:95,fromSurface:true,optimizeForSpeed:true});
       if(!encoder.stdin.write(Buffer.from(data,'base64')))await once(encoder.stdin,'drain');
       if(k%180===0)console.log('frame',k,f.id,f.phase,'wall',Math.round((Date.now()-t0)/1000));
     }
     if(stills){
       const step=f.id+'/'+f.phase+'/'+f.stage;
       if(items[items.length-1]?.s!==step)items.push({s:step,k});
       const duration=k-items[items.length-1].k;
       if(!seen.has(step)&&(f.phase==='play'?duration>=17:f.phase==='menu'?duration>24:duration>=11)){
          seen.add(step);await shot('demo-'+f.id+'-'+f.phase+'-'+f.stage,0)
       }
     }
     if(f.final)break
   }
 }finally{
   if(encoder){encoder.stdin.end();let [result]=await exitCode;if(result!==0)throw Error('Video encoding failed '+result)}
 }
 const meta=await p.evaluate(()=>window.captureDemo.done());
 meta.frames=k+1;meta.fps=fps;
 console.log('summary',meta.time,meta.points,meta.combo,meta.clicks.length,meta.frames);
 console.log(meta.stages.filter(e=>e[2]==='play'||e[2]==='menu').map(e=>e.slice(0,4)));
 fs.writeFileSync('qa/'+(movie?'movie':'demo')+'.json',JSON.stringify(meta));
}
open(render,{dev:true,probe:parts,transform,width:wide,height:Math.floor(wide*9/32)})

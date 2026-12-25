// All sounds are local. Unlock the audio context on the first user gesture.
const mixer=(()=>{
 let ac,bus,musicGain,fxGain,theme,track,trim,buf={},need='off',tempo=1,last=-10,lastImpact=-10,previewNo=-1;
 const tracks=['tape','kitchen','reef','orbit'];
 let lastTune=-1,held=false;
 // Integrate the short rate ramps so a paired screen can resume even mid-loop.
 const ramp=.065;
 let anchor=0,anchorAt=0,from=1,to=1,queuedOffset=0;
 function position(){
    if(!theme||!ac)return queuedOffset;
    const dt=Math.max(0,ac.currentTime-anchorAt),x=Math.min(dt,ramp);
    return (anchor+x*(from+(to-from)*x/(2*ramp))+(dt-x)*to)%theme.loopEnd
 }
 function seek(value){
    if(Number.isFinite(value)&&value>=0&&value<=32)queuedOffset=value
 }
 // Keep a single loop for the entire endless run so even the boss entrance
 // continues on the same musical phrase and never resets the underlying pulse.
 function pickLoop(){
    const next=pick([0,1,2,3].filter(k=>k!==lastTune));
    return lastTune=next
 }
 const themes=[1,0,2,0,3,2,0,1,2,3,1,0],levels=[1,.88,.81,.97];
 const cuts={tap:[.088,.30],dot:[1.56,.36],spring:[3.65,.56],boing:[6,.57],plop:[8.21,.43],pop:[9.56,.26],zip:[10.96,.58]};
 const tone={
   plop:['plop',.95],tap:['tap',1.04],menu:['tap',1.14],tick:['pop',1.32],soft:['dot',1.2],hit:['boing',1.25],error:['plop',.68],
   win:['zip',1.45],lose:['spring',.57],next:['zip',.93],bounce:['boing',1.02],boss:['zip',.55],good:['dot',1.58],go:['spring',1.3]
 };
 function unlock(){
   if(ac){if(ac.state==='suspended'&&!document.hidden)ac.resume().catch(()=>{});return}
   try{
     ac=new (window.AudioContext||window.webkitAudioContext)();
     musicGain=ac.createGain();fxGain=ac.createGain();bus=ac.createGain();
     musicGain.connect(bus);fxGain.connect(bus);bus.connect(ac.destination);volume();
     Object.keys(AUDIO).forEach(k=>{
       const chars=atob(AUDIO[k]),data=new Uint8Array(chars.length);
       for(let i=0;i<data.length;i++)data[i]=chars.charCodeAt(i);
       ac.decodeAudioData(data.buffer,b=>{buf[k]=b;
          if(k==='fx')fx('menu');
          if(need!=='off'&&tracks.includes(k))sync();
       },()=>{});
     });
   }catch(_){}
 }
 function volume(){
   if(!ac||!bus)return;
   bus.gain.setTargetAtTime(prefs.muted||document.hidden?0:.8,ac.currentTime,.02);
   musicGain.gain.setTargetAtTime(need==='off'||held?0:prefs.music*.006,ac.currentTime,.05);
   fxGain.gain.setTargetAtTime(prefs.sound*.012,ac.currentTime,.012)
 }
 function fx(which,rate=1,level=1){
   if(!buf.fx||!ac||prefs.muted||document.hidden||relay.silent)return;
   if(which==='hit'){
     if(ac.currentTime-lastImpact<.035)return;
     lastImpact=ac.currentTime
   }
   if((which==='fanfare'||which==='blurt'||which==='sting')&&buf.cheer){
      const [t,d,playRate]=which==='fanfare'?[0,1.002,1.18]:which==='blurt'?[1.03,2.63,1.32]:[2.02,1.55,1.52];
      let s=ac.createBufferSource(),envelope=ac.createGain(),at=ac.currentTime;
      s.buffer=buf.cheer;s.playbackRate.value=playRate;
      envelope.gain.setValueAtTime(.018,at);envelope.gain.linearRampToValueAtTime(.79*level,at+.023);
      envelope.gain.setValueAtTime(.79*level,at+d/playRate-.084);
      envelope.gain.linearRampToValueAtTime(0,at+d/playRate);
      s.connect(envelope);envelope.connect(fxGain);s.start(0,t,d);return
   }
   if(which==='tick'&&ac.currentTime-last<.067)return;
   if(which==='tick')last=ac.currentTime;
   let [cut,r]=tone[which]||tone.tap;const [t,d]=cuts[cut];
   let s=ac.createBufferSource(),gain=ac.createGain();s.buffer=buf.fx;s.playbackRate.value=rate*r;
   const at=ac.currentTime,end=at+d/(rate*r);
   gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(level,at+.004);
   gain.gain.setValueAtTime(level,end-.025);gain.gain.linearRampToValueAtTime(0,end);
   s.connect(gain);gain.connect(fxGain);s.start(at,t,d)
 }
 function themeIndex(){
   if(need==='sample')return previewNo;
   if(!running?.g||need==='off')return 0;
   if(running.type==='quick')return running.tune;
   if(need==='boss')return themes[running.g.ch];
   // Keep consecutive short games on one loop so a rapid playlist does not cut every bar.
   const first=themes[running.list[0].ch];
   if(running.type==='channel')return (first+Math.floor(running.index/5))%4;
   return first
 }
 function sync(){
   if(!ac)return;
   const idx=themeIndex();
   const which=tracks[idx],now=ac.currentTime;
   if(theme&&(need==='off'||which!==track&&buf[which])){
      trim.gain.setTargetAtTime(0,now,.045);theme.stop(now+.35);theme=null
   }
   if(need!=='off'&&!theme&&buf[which]){
      theme=ac.createBufferSource();track=which;theme.buffer=buf[which];theme.loop=true;
      theme.loopStart=0;theme.loopEnd=Math.min(which==='tape'?32:24,buf[which].duration);
      trim=ac.createGain();trim.gain.value=.001;trim.gain.setTargetAtTime(levels[idx],now,.036);
      theme.connect(trim);trim.connect(musicGain);theme.playbackRate.value=tempo;
      anchorAt=now;from=to=tempo;anchor=queuedOffset%theme.loopEnd;queuedOffset=0;
      theme.start(now,anchor)
   }
   if(theme){
      const rate=theme.playbackRate,goal=held?0:tempo;
      anchor=position();anchorAt=now;from=rate.value;to=goal;
      rate.cancelScheduledValues(now);
      rate.setValueAtTime(from,now);
      rate.linearRampToValueAtTime(goal,now+ramp)
   }
   volume()
 }
 function hold(){
   held=true;sync()
 }
 function play(mode='off',rate=1){
   held=false;
   if(mode==='off')queuedOffset=0;
   if(mode==='sample')previewNo=(previewNo+1)%4;
   need=mode;tempo=rate;sync();return previewNo
 }
 function hide(){
    volume();if(document.hidden&&ac)ac.suspend().catch(()=>{});
    else if(ac?.state==='suspended')ac.resume().catch(()=>{})
 }
 return {unlock,fx,play,volume,hide,hold,pickLoop,position,seek,check:()=>[ac?.state,track,Object.keys(buf),tempo,theme?.playbackRate.value,held]};
})();
const sfx=mixer.fx;

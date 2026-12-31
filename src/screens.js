// One player on two displays. The control side owns the save and sends the
// seed and exact input sequence. The other side redraws the stage locally.
let tvLink=null;
function twoTelevisions(ch){
 let main=!!ch.seat,recovering=false,batch=0,log=[],sent=0,lastMenu='',flipped=true,closed=false,period=0;
 const last={turn:'',offset:0,poster:''},client='tv';
 const cover=document.createElement('div');cover.id='linkPause';cover.hidden=true;
 cover.innerHTML='<span class="tag sun">操作屏已暂停</span>';document.body.append(cover);
 const mild=prefs.mild;
  function menuState(){
    if(page==='home')return {type:'home',mild:prefs.mild};
    const take=s=>scene.querySelector(s)?.textContent.trim()||'';
    const image=Number(scene.querySelector('.heroThumb')?.dataset.art);
    return {type:'poster',mild:prefs.mild,image,scheme:Math.max(0,channels.findIndex(c=>c[4]===scene.firstElementChild?.style.getPropertyValue('--back').trim())),
      title:take('.bigName'),tag:take('.heroTag'),sub:take('.blurb'),station:take('.signal')}
 }
 function packet(){
    if(!running)return {...menuState(),turn:'',offset:0,tape:[]};
    const r=running,g=r.g;
    const hudTags=Array.from(hud.querySelectorAll('.tag')).map(el=>el.textContent);
    return {type:'play',id:g.id,turn:client+'-'+batch,seed:r.seed,mild:prefs.mild,offset:sent,tape:log.slice(sent),
      tags:hudTags,lives:r.lives,speed:r.speed,call:$('shout').textContent,clock:r.time,cue:r.cue,age:g.age,
      state:phase==='paused'?pausedFrom:phase,paused:phase==='paused',won:r.won===true,revealTime:r.revealTime}
 }

  function safe(s){return Array.from(String(s||'').replace(/[<>&"'\x00-\x1F]/g,'')).slice(0,70).join('')}
 function clear(){
    last.turn='';last.offset=0;last.poster='';last.version=0;cover.hidden=true
 }
 function finishMirror(won,note){
   if(!main&&!recovering){resolveGame(won,note);return}
   phase='reveal';touchId=null;running.won=won;running.g.press=null
 }
 function noticeMirror(g){if(!main&&!recovering)refreshClues(g)}
 function viewGame(s){
   const d=byID(s.id);if(!d)throw Error('unknown episode');
   if(s.turn!==last.turn||s.offset===0&&last.offset!==0){
     if(s.offset!==0)throw Error('need key frame');
     last.offset=0;last.turn=s.turn;last.poster='';
     dropTouch();phase='cue';page='play';
     scene.innerHTML='';panel.innerHTML='';overlay.innerHTML='';
     cabinet.classList.add('playing');
     const r=running={time:0,speed:s.speed,won:false,revealTime:1};
     r.g=makeGame(d,s.seed,finishMirror,noticeMirror);
     fill(hud,episodeHud(r.g,safe(s.tags[1]),s.tags[2]?safe(s.tags[2]):'',s.lives));
     incidentText(r.g);
     r.lives=s.lives;sizeBoards()
   }
   if(last.offset!==s.offset)throw Error('missing input');
   const r=running,g=r.g;
   for(const e of s.tape){
     if(typeof e==='number'){
       if(phase==='play'&&e>=0&&e<=.261){
         g.age+=e/s.speed;simulate(g,e);
         if(g.bits.length)g.bits=g.bits.filter(p=>g.age-p.t<p.d)
       }
     }else if(e[0]===0){phase='play';g.age=e[1];g.game.start?.()}
     else if(e[0]===4)dropTouch();
     else input(e[0]===1?'down':e[0]===2?'move':'up',e[1],e[2],1)
   }
   last.offset+=s.tape.length;
   phase=s.state;r.time=s.clock;r.won=s.won;r.revealTime=s.revealTime||1;g.age=s.age;
   cover.hidden=!s.paused;
   if($('incident')?.textContent!==g.why)incidentText(g);
   if($('shout').textContent!==s.call){
     $('shout').textContent=safe(s.call);$('shout').style.fontSize='calc('+(phase==='reveal'&&!s.won?43:Math.min(53,715/Math.max(1,s.call.length)))+'*var(--s))'
   }
   const label=$('shout');
   if(phase==='cue')cueShout(label,cueProgress(s.clock,s.cue||1));
   else if(label.style.getPropertyValue('--zoom'))label.style.removeProperty('--zoom');
   if(r.lives!==s.lives&&$('lives')){r.lives=s.lives;$('lives').innerHTML=hearts(r.lives)}
   renderNow()
 }
 function display(s){
   if(prefs.mild!==s.mild){prefs.mild=s.mild;layout()}
   if(s.type==='play'){viewGame(s);return}
   last.offset=0;last.turn='';cover.hidden=true;
   const key=JSON.stringify([s.type,s.image,s.title,s.tag,s.sub,s.station]);
   if(last.poster===key)return;
   last.poster=key;
   if(s.type==='home')markFront('relayHome',poster(),'');
   else if(s.type==='poster')markFront('relay',splash(Number.isInteger(s.image)&&s.image>=0&&s.image<138?s.image:131,safe(s.title),safe(s.tag),safe(s.sub),clamp(Number(s.scheme)||0,0,11),safe(s.station)),'')
 }

 function flush(){
   if(main||closed||!ch.active)return;
   if(phase==='menu'||phase==='paused'){
     const id=[phase,page,prefs.mild,where.ch,where.row,where.folder,where.filter,numberEntry,batch].join('/');
     if(id===lastMenu)return;lastMenu=id
   }else lastMenu='';
   const out=packet();
   if(ch.send(out)){
     sent+=out.tape.length;
     if(!running){sent=0;log=[]}
   }
 }
 function reset(){
   clearInterval(period);cancelAnimationFrame(frameId);dropTouch();clear();batch++;log=[];sent=0;lastMenu='';
   phase='menu';page='home';if(running?.intro)clearCue();running=lastRun=pausedFrom=null;prefs.mild=mild;mixer.play('off');
   relay.role=closed?'':main?'left':'right';relay.silent=!closed&&main;relay.flipped=flipped;
   document.body.classList.toggle('linkLeft',!closed&&main);
   document.body.classList.toggle('linkRight',!closed&&!main);
   layout();if(!closed&&main)markFront('relayHome',poster(),'');else home();
   if(!closed&&!main)period=setInterval(flush,32)
 }
 function swap(){
   if(phase!=='menu'){
     CarArcade.toast('请回到节目单再交换操作屏。');return
   }
   flipped=!flipped;main=!main;reset();CarArcade.invalidate()
 }
 relay.start=()=>{log=[];sent=0;batch++};
 relay.record=e=>{if(!main)log.push(e)};
 relay.onSave=()=>main;
 relay.swap=()=>{
   if(phase==='menu'){ch.send('swap');swap()}
   else CarArcade.toast('请回到节目单再交换操作屏。')
 };
 ch.onmessage=s=>{
   if(s==='swap'&&main){swap();return}
   if(s==='pause'&&!main){if(phase==='paused')resumeGame();else if(phase!=='menu')pauseGame(false);return}
   if(!main||!s||!Array.isArray(s.tape)||s.tape.length>1800)return;
   if(s.type==='play'&&(!Number.isInteger(s.id)||s.id<0||s.id>=312||!Number.isFinite(s.speed)||s.speed<=0||
    !['cue','play','reveal'].includes(s.state)||!Number.isInteger(s.lives)||s.lives<0||s.lives>4))return;
   display(s)
 };
 reset();
 return {get display(){return main},get paused(){return main&&!cover.hidden},
   pause(){ch.send('pause')},
   exit(){
     closed=true;reset();cover.remove();
     for(const k of ['start','record','onSave','swap'])delete relay[k]
   }}
}

const tvDouble=new Set('altern duel paddle judge opposite quota stopat'.split(' '));
const tvSlide=new Set('swipe reverseSwipe slash wind broom'.split(' '));
const tvRail=new Set('catch dodge drift catchavoid pong rebound'.split(' '));
const tvTurn=new Set('spin wheel unwind'.split(' '));
function tvRelease(slot){
 if(touchId==='gamepad')input('cancel',0,0,'gamepad');
 slot.extra.pressing=false;CarArcade.hideAim(slot)
}
function tvHand(c){
 const {slot,hit,held}=c,q=slot.extra,g=running.g;
 if(q.instance!==g){
   q.instance=g;q.x=400;q.y=220;q.pressing=false;q.angle=0;q.fixed=false;
   q.block=held(0)||held(7);q.mode=g.mode
 }
 const mode=g.mode;
 if(hit(3)){q.x=400;q.y=220}
 let dx=c.x||(+held(15)-held(14)),dy=c.y||(+held(13)-held(12));
 const speed=(held(6)?296:1100)*c.dt,rail=tvRail.has(mode),turn=tvTurn.has(mode);
 const fine=held(6);
 if(!held(0)&&!held(7))q.block=false;
 let press=!q.block&&(held(0)||held(7)),tap=false;
 if(hit(1)&&q.pressing){tvRelease(slot);q.block=true;return}
 if(tvDouble.has(mode)){
   if(dx||hit(4)||hit(5)){q.x=dx<0||hit(4)?204:596;q.y=215}
   if(hit(4)||hit(5))tap=true
 }else if(turn&&!fine){
   if(Math.hypot(dx,dy)>.23)q.angle=Math.atan2(dy,dx);
   if(held(4)||held(5)){q.angle+=c.dt*(held(5)?12:-12);press=true}
   q.x=400+149*Math.cos(q.angle);q.y=220+149*Math.sin(q.angle)
 }else if(tvSlide.has(mode)&&!fine&&!press&&!q.pressing&&[12,13,14,15].some(hit)){
   const i=[12,13,14,15].findIndex(hit),[x,y]=[[0,-188],[0,188],[-246,0],[246,0]][i];
   input('down',400-x*.63,220-y*.56,'gamepad');
   input('move',400+x,220+y,'gamepad');input('up',400+x,220+y,'gamepad');
   q.x=400;q.y=220
 }else{
   if(rail&&!fine&&dx)press=true;
   q.x=Math.max(9,Math.min(791,q.x+dx*speed));q.y=Math.max(8,Math.min(432,q.y+dy*speed));
   if(Math.hypot(c.rx,c.ry)>.17){q.x=400+c.rx*368;q.y=220+c.ry*202}
 }
 const next=press||tap;
 const type=next?(q.pressing?'move':'down'):'up';
 if(next||q.pressing)input(type,q.x,q.y,'gamepad');
 q.pressing=next&&touchId==='gamepad';
 const rect=padCanvas.getBoundingClientRect();
 CarArcade.aim(slot,rect.x+padX+q.x*scale,rect.y+padY+q.y*scale,q.pressing)
}
CarArcade.use({
 room:relay.role?'':'tv',limit:1,
 home:()=>phase==='menu'&&(page==='home'||tvLink?.display),
 paused:()=>phase==='paused'||!!tvLink?.paused,layoutKey:()=>[page,reversed(),tvLink?.display,prefs.layout,prefs.gap,cabinet.className],
 place:(a,w,h)=>{
   if(tvLink)return [tvLink.display?54:51,tvLink.display?7.4:95,true];
   if(phase==='paused')return [50,6,true];
   const poster=screenEl.getBoundingClientRect();
   const onPoster=!cabinet.classList.contains('swapped');
   const center=poster.left+poster.width*(onPoster ? .616 : .5);
   return [center/w*100,(poster.top+poster.height*.067)/h*100,poster.height<500,poster.width*(onPoster ? .285 : .47)]
 },
 guide:()=>({title:'怪事 TV · 节目单',rows:[
   ['左摇杆 / 方向键','移动准星 / 按方向划动'],['右摇杆','快速指向'],[[0,7],'点按、连按或按住拖动'],[6,'按住精细移动'],[[4,5],'左右键 / 旋转类关卡转动'],[3,'准星回中'],[1,'取消拖动 / 返回'],[9,'暂停 / 继续']],
   note:'双屏为单人互动。默认左屏操作，右屏显示节目画面。回到节目单可换屏。'}),
 unlock:()=>mixer.unlock(),
 join(ch){tvLink=twoTelevisions(ch)},
 leave(){tvLink?.exit();tvLink=null},
 onOpen(){if(tvLink&&!tvLink.display&&phase!=='menu'&&phase!=='paused')pauseGame(false)},
 lost(){if(!tvLink?.display&&phase!=='menu'&&phase!=='paused')pauseGame(true)},
 release:tvRelease,
 control(c){
   if(tvLink?.display){if(c.hit(9))tvLink.pause();return}
   if(phase!=='play'&&phase!=='cue')tvRelease(c.slot);
   if(c.hit(9)){if(phase==='paused')resumeGame();else if(phase!=='menu')pauseGame(false);else if(page==='home')dispatch('quick');return}
   if(phase==='menu'||phase==='paused'){
     if(phase==='menu'&&c.hit(2)&&document.querySelector('[data-act="swap"]')){dispatch('swap');return}
     CarArcade.nav(c,phase==='paused'?$('pause'):panel,'[data-act="quick"],[data-act="resume"],[data-act="launchID"],.tile.focus,.btn.pool',()=>c.key('Escape'),'button[data-act],input[type=range]');
     return
   }
   if(phase==='play'||phase==='cue')tvHand(c)
 }
});

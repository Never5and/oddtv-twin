const relay={role:''};
const recordKey='oddtv_dual_v1';
const defaults={muted:false,music:33,sound:68,speed:1,mild:false,layout:'auto',gap:0,controlSide:'left',stackSwapped:false};
let prefs={...defaults},scores={done:{},best:0,depth:0,wins:0,favs:{},rounds:{},maxStreak:0};
let storage=true,phase='menu',page='home',running=null,where={ch:0,folder:0,row:0,filter:0};
function loadProfile(raw){
 if(raw?.version===1){
   prefs={...defaults};scores={done:{},best:0,depth:0,wins:0,favs:{},rounds:{},maxStreak:0};
   const p=raw.prefs||{},s=raw.scores||{};
   for(const key of ['sound','music'])if(Number.isFinite(p[key]))prefs[key]=clamp(Math.round(p[key]),0,100);
   // Older profiles saved "swapped" even before the first switch. Start those
   // profiles with the new horizontal default, and retain their portrait order.
   prefs.stackSwapped=p.swapped===true;
   for(const key of ['mild','muted','stackSwapped'])if(typeof p[key]==='boolean')prefs[key]=p[key];
   for(const [key,options] of Object.entries({controlSide:['left','right'],layout:['auto','stack','side'],speed:[.73,1,1.2],gap:[0,2,5]}))if(options.includes(p[key]))prefs[key]=p[key];
   for(const key of ['wins','best','depth','maxStreak'])if(Number.isSafeInteger(s[key])&&s[key]>=0)scores[key]=s[key];
   for(const [name,max] of Object.entries({done:312,favs:300,rounds:12})){
      for(let id=0;id<max;id++){
        const value=s[name]?.[id];
        if(name==='done'?Number.isSafeInteger(value)&&value>0:value===true)scores[name][id]=value
      }
   }
 }
}
try{loadProfile(JSON.parse((window.N5Display?.store||localStorage).getItem(recordKey)||'null'))}catch(e){storage=false}
function save(){
 if(relay.onSave?.())return;
 try{(window.N5Display?.store||localStorage).setItem(recordKey,JSON.stringify({version:1,prefs,scores}));storage=true}catch(e){storage=false}
}
function clearedCount(){return Object.keys(scores.done).filter(n=>Number(n)<300).length}
function bossCount(){return bosses.filter(b=>scores.done[b.id]).length}
function layout(){
 let w=cabinet.clientWidth,h=cabinet.clientHeight;
 const stack=!relay.role&&(prefs.layout==='stack'||(prefs.layout==='auto'&&w/h<1.08));
 let cut=(stack?h:w)/2;
 let seam=relay.role?0:Math.max(3,Math.round(cut*(.008+prefs.gap*.01)));
 const cw=stack?w:cut-seam/2,ch=stack?cut-seam/2:h;
 const unit=Math.min(cw/800,ch/640);
 cabinet.classList.toggle('stack',stack);
 cabinet.classList.toggle('swapped',!relay.role&&reversed());
 for(const b of cabinet.querySelectorAll('[data-act="swap"]')){
    b.setAttribute('aria-pressed',String(reversed()));
    b.setAttribute('aria-label',stack?'交换上下屏':'交换左右屏')
 }
 cabinet.classList.toggle('slim',cw/ch<.78);
 cabinet.classList.toggle('wide',cw/ch>=1.28);
 cabinet.classList.toggle('roomy',cw/ch>=1.62);
 cabinet.classList.toggle('quiet',prefs.mild);
 cabinet.style.setProperty('--s',unit+'px');
 cabinet.style.setProperty('--seam',seam+'px');
 cabinet.style.setProperty('--x',cw/100+'px');
 cabinet.style.setProperty('--y',ch/100+'px');
 // Inherited variables that derive from --s must be resolved on the cabinet.
 const root=document.documentElement.style;
 root.setProperty('--s',unit+'px');root.setProperty('--x',cw/100+'px');root.setProperty('--y',ch/100+'px');
 if(phase!=='menu')sizeBoards();
 if(running?.intro)fitCue();
}
function reversed(){
 if(relay.role)return !!relay.flipped;
 return cabinet.classList.contains('stack')?prefs.stackSwapped:prefs.controlSide==='left'
}
function switchScreens(){
 if(phase!=='paused'&&!(phase==='menu'&&['home','settings'].includes(page)))return;
 if(relay.role){relay.swap?.();return}
 if(cabinet.classList.contains('stack'))prefs.stackSwapped=!prefs.stackSwapped;
 else prefs.controlSide=prefs.controlSide==='left'?'right':'left';
 save();layout();
 announceSides()
}
function announceSides(){
 const stack=cabinet.classList.contains('stack');
 const sides=stack?(reversed()?'下屏看题，上屏操作':'上屏看题，下屏操作'):(reversed()?'右屏看题，左屏操作':'左屏看题，右屏操作');
 announcer.textContent=sides;
 const memo=document.createElement('div');
 memo.className='swappedHint';
 memo.textContent=sides;
 screenEl.querySelector('.swappedHint')?.remove();screenEl.appendChild(memo);
 setTimeout(()=>memo.remove(),1200)
}
function mute(){
 prefs.muted=!prefs.muted;save();mixer.volume();
 document.querySelectorAll('[data-act="sound"]').forEach(b=>{b.innerHTML=ic(prefs.muted?'mute':'sound');b.setAttribute('aria-label',prefs.muted?'打开声音':'静音')});
 if(!prefs.muted)sfx('menu')
}
async function fullscreen(){
 try{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();
  else throw new Error();
 }catch{toast('当前浏览器没有开放全屏，可用系统全屏功能。')}
}
document.addEventListener('fullscreenchange',()=>{
 layout();
 document.querySelectorAll('[data-act="full"]').forEach(b=>{
  b.innerHTML=ic(document.fullscreenElement?'shrink':'expand');
  b.setAttribute('aria-label',document.fullscreenElement?'退出全屏':'全屏');
 })
});
window.addEventListener('resize',layout);
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&phase!=='menu'&&relay.role!=='left')pauseGame(true);
 mixer.hide()
});
window.addEventListener('blur',()=>{if(phase!=='menu'&&relay.role!=='left')pauseGame(true)});
function dispatch(action){
 let [name,raw]=action.split(':'),k=Number(raw);
 if(name!=='sound')sfx('menu');
 switch(name){
  case 'swap':switchScreens();break;
  case 'sound':mute();break;
  case 'full':fullscreen();break;
  case 'home': home();break;
  case 'quick':startRun('quick',-1);break;
  case 'channels':choose('channels');break;
  case 'bosses':choose('bosses');break;
  case 'library':where.folder=0;where.row=0;where.filter=0;library();break;
  case 'settings':settings();break;
  case 'help':help();break;
  default: route(name,k,raw);break;
 }
}
// Touch webviews can suppress the next synthetic click after a drag. Use pointer-up
// for touch buttons and retain native click activation for mouse and keyboard.
let menuTouch=null,touchActivation=null;
document.addEventListener('pointerdown',e=>{
 mixer.unlock();
 if(e.pointerType!=='touch'||!e.isPrimary)return;
 const b=e.target.closest('button[data-act]');
 menuTouch=b&&!b.disabled?{b,id:e.pointerId}:null;
},{passive:true});
document.addEventListener('pointercancel',()=>{menuTouch=null});
document.addEventListener('pointerup',e=>{
 if(e.pointerType!=='touch'||menuTouch?.id!==e.pointerId)return;
 const b=menuTouch.b;menuTouch=null;
 if(!b.isConnected||b.disabled)return;
 const box=b.getBoundingClientRect();
 touchActivation={x:e.clientX,y:e.clientY,t:performance.now()};
 if(e.clientX>=box.left-3&&e.clientX<=box.right+3&&e.clientY>=box.top-3&&e.clientY<=box.bottom+3){
  e.preventDefault();dispatch(b.dataset.act)
 }
});
document.addEventListener('click',e=>{
 if(touchActivation&&e.detail!==0&&e.pointerType!=='mouse'&&performance.now()-touchActivation.t<680&&hyp(e.clientX-touchActivation.x,e.clientY-touchActivation.y)<30)return;
 const target=e.target.closest('button[data-act]');
 if(target&&!target.disabled){mixer.unlock();dispatch(target.dataset.act)}
});
let lastRun=null,frameId=0,previous=0,touchId=null,pausedFrom=null;
const stateLabels={quick:'闪电开播',channel:'频道闯关',try:'慢速试玩',solo:'图鉴点播',boss:'头目挑战',review:'失误重练'};
function lineup(type,key,draw){
 switch(type){
 case 'try':return [0,11,18,4].map(byID);
 case 'review':return key.map(byID);
 case 'channel':return episodes.filter(d=>d.ch===key).concat(bosses[key]);
 case 'boss':return [bosses[key]];
 case 'solo':return [episodes[key]];
 case 'quick':return makeCircuit(draw);
 }
}
function startRun(type,key){
 $('notice')?.remove();cancelAnimationFrame(frameId);dropTouch();
 const draw={bag:[],last:-1};
 const list=lineup(type,key,draw);
 running={type,key,list,draw,index:0,defeated:0,openingBest:scores.best,openingDepth:scores.depth,tune:type==='quick'?mixer.pickLoop():0,lives:4,combo:0,chain:0,points:0,clears:0,bad:[],back:type==='review'?lastRun?.back||'home':type==='solo'?'library':type==='boss'?'bosses':type==='channel'?'channels':type==='try'?'help':'home',base:type==='try'?.7:type==='review'?Math.min(.85,prefs.speed):prefs.speed};
 page='play';phase='cue';pausedFrom=null;panel.innerHTML='';scene.innerHTML='';overlay.innerHTML='';hud.innerHTML='';
 cabinet.classList.add('playing');sizeBoards();enterRound();previous=performance.now();frameId=requestAnimationFrame(frame);
}
function makeGame(d,seed,finish,notice){
 const rule=modes[d.mode],rand=randGen(seed);
 let g={...d,d,age:0,t:0,dur:rule.duration,shake:0,press:null,bits:[],rand,win:s=>finish(true,s||d.ok),fail:s=>finish(false,s||'差一点！'),
  say(t,c){if(t)g.tip=t;if(c)g.call=c;notice?.(g)},
  any:arr=>pick(arr,rand),mix:arr=>shuffled(arr,rand),
  random(a,b){return lerp(a,b,rand())},
  puff(x,y,id=null,side=1,n=7){
    if(prefs.mild)return;
    if(!side)g.shake=6;
    for(let i=0;i<n;i++){
      let a=i*TAU/n+(window.N5Display?.roll?.()??Math.random())*.6;
      g.bits.push({x,y,t:g.age,d:.38+(window.N5Display?.roll?.()??Math.random())*.21,dx:cos(a)*(45+(window.N5Display?.roll?.()??Math.random())*84),dy:sin(a)*103-110,r:9+(window.N5Display?.roll?.()??Math.random())*13,rot:i*1.3,side,item:i===0?id:null,f:pick(inks)})
    }
  },
  step(n,c,t){
    g.shake=6;g.puff(400,220,null,0,18);sfx('win',.85+n*.14);g.say(t,c)
  }
 };
 g.game=rule.create(g);
 return g
}
function hearts(l){return ix(4,i=>`<span class="${i<l?'':'used'}">${ic('heart')}</span>`).join('')}
// Keep the problem visible for as long as it can guide a decision.
// The same templates and stage clock drive single-screen and LAN play.
function episodeHud(g,step,modeLabel,lives){
 const d=g.d;
 return `<div class="hudTop bulletin">
   <span class="tag dark station">${CH(g.ch)}　${story(d)[0]}</span>
   <div class="incident">${art(d.who,'caller',nouns[d.who])}<b id="incident">${g.why}</b></div>
   <div class="statusLine"><span class="tag${d.boss?' cherry':''}">${step}</span>
   ${modeLabel?`<span class="tag">${modeLabel}</span>`:`<div class="lives" id="lives">${hearts(lives)}</div>`}</div>
 </div><div class="shout" id="shout"></div>`
}
function incidentText(g){
 const el=$('incident');
 if(!el)return;
 if(el.textContent!==g.why)el.textContent=g.why;
 const size=Math.min(31,352/Math.max(1,g.why.length));
 el.style.setProperty('--brief',size)
}
function refreshClues(g){
 if(!$('shout'))return;
 incidentText(g);
 $('shout').textContent=g.call;
 const tip=timedTip(g);
 $('clue').textContent=tip;
 $('shout').style.fontSize=`calc(${Math.min(53,715/g.call.length)}*var(--s))`;
 // Reserve room for the glove, gap and buttons even in portrait. The same
 // line must fit before and after the large instruction lands in the header.
 $('clue').style.fontSize=`min(calc(30*var(--s)),calc((74.5*var(--x) - 69*var(--s))/${Math.max(1,tip.length)}))`;
 if(running?.g)announcer.textContent=g.why+'。'+g.call+' '+tip;
}
// Drive both panels from the existing pre-round clock. A pause or a handoff
// freezes the same frame, and an early tap can still start play immediately.
const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
function cueEase(t,from,to){
 const n=clamp((t-from)/(to-from));
 return n*n*(3-2*n)
}
function cueProgress(time,duration){
 return prefs.mild||reduceMotion.matches?0:clamp(time/duration)
}
function cueShout(el,t){
 const zoom=1+.34*(1-cueEase(t,.2,.88));
 el.style.setProperty('--zoom',zoom)
}
function fitCue(){
 const r=running,veil=$('cue'),card=veil?.firstElementChild;
 if(!r||!card)return;
 const hint=$('clue').parentElement;
 // Read untransformed sizes only when a round starts or the viewport changes.
 const w=overlay.clientWidth,h=overlay.clientHeight,u=Math.min(w/800,h/640);
 const titleScale=Math.min(1.56,.9*w/(card.offsetWidth+.08*card.offsetHeight));
 const hintScale=Math.min(1.96,.925*w/(hint.offsetWidth+42*u));
 r.intro={veil,card,hint,shout:$('shout'),titleScale,hintScale,
    dx:w*.46-hint.offsetWidth/2,dy:h*.5+81*u};
 paintCue(r)
}
function paintCue(r){
 const intro=r.intro;if(!intro)return;
 const {veil,card,hint,shout,titleScale,hintScale,dx,dy}=intro;
 const t=cueProgress(r.time,r.cue),travel=1-cueEase(t,.57,.95);
 // Hold the large instruction for reading, then land the same text in the HUD.
 const size=1+(hintScale-1)*(.18*(1-cueEase(t,.22,.59))+.82*travel);
 hint.style.transform='translate('+dx*travel+'px,'+dy*travel+'px) scale('+size+')';
 hint.style.setProperty('--backing',1-cueEase(t,.815,.96));
 card.style.transform='rotate(-4deg) scale('+lerp(titleScale,1,cueEase(t,.2,.63))+')';
 card.style.opacity=1-cueEase(t,.51,.66);
 veil.style.opacity=1-cueEase(t,.55,.87);
 cueShout(shout,t)
}
function clearCue(){
 const view=running.intro;
 if(view){
   view.hint.style.removeProperty('transform');
   view.hint.style.removeProperty('--backing');
   view.shout.style.removeProperty('--zoom');
   view.veil.style.removeProperty('opacity');
   running.intro=null
 }
 $('cue').innerHTML=''
}
function enterRound(){
 dropTouch();const r=running,d=roundShow(r),infinite=r.type==='quick';phase='cue';r.time=0;
 const speeds=clockScale(r.type,r.base,r.index,d);
 const faster=!d.boss&&r.index>0&&(infinite?(r.index%5===0||r.index%11===0):speeds.pace>r.pace+.01);
 Object.assign(r,speeds);
 r.cue=d.boss?1.4:r.type==='try'?1.65:faster?1.12:r.index===0?1.12:.84;
 r.seed=Math.floor((window.N5Display?.roll?.()??Math.random())*4294967296);
 r.won=false;r.note='';r.revealTime=1;
 r.g=makeGame(d,r.seed,resolveGame,refreshClues);
 relay.start?.();
 mountRound(faster);
 mixer.play(d.boss?'boss':'play',r.music);
 sfx(d.boss?'sting':faster?'go':'next',1,.75)
}
function mountRound(faster=false){
 const r=running,g=r.g,d=g.d,infinite=r.type==='quick';
 r.faster=faster;
 const lone=r.type==='solo'||r.type==='boss';
 let step=infinite?(d.boss?'BOSS · ':'∞　')+'第 '+(r.index+1)+' 关':d.boss?'BOSS':(lone?'#'+number(d.id+1,3):number(r.index+1)+' / '+number(r.list.length-Number(r.list[r.list.length-1].boss)));
 const modeLabel=lone||r.type==='try'||r.type==='review'?stateLabels[r.type]:'';
 fill(hud,episodeHud(g,step,modeLabel,r.lives));
 const pace=faster||d.boss&&infinite?'　'+r.pace.toFixed(2)+'×':'';
 const title=(d.boss?'BOSS · ':faster?'加速！ ':'')+g.why+pace;
 fill(overlay,`<div id="cue" class="announce"><div class="call ${d.boss?'cherry':'sun'}"><small>${title}</small>${g.call}</div></div>
 <div class="hudTop">
 <div class="hint">${art(137)}<b id="clue"></b></div>
 <div class="flex g12">${soundKey()}${disc('pause','pause','暂停')}</div></div>
 <div class="hudBottom">
 <span class="tag touchLabel${infinite?' surge':''}" style="--charge:${Math.min(1,Math.max(0,r.pace-1))}">${ic('bolt')}<span class="num" id="pace">${r.pace.toFixed(2)}×</span></span>
 <div class="meter"><div id="timeFill"></div></div><span id="timeLeft" class="num"></span>
 </div>
 <div id="result" class="announce"></div>`);
 r.fill=$('timeFill');r.clock=$('timeLeft');r.lastTick=10;
 refreshClues(g);makeScenery();updateTime();
 if(phase==='cue')fitCue();else clearCue();
 if(phase==='reveal')mountResult();
 renderNow()
}
function beginPlay(){
 phase='play';running.time=0;clearCue();relay.record?.([0,running.g.age]);running.g.game.start?.()
}
function updateTime(){
 const r=running,g=r.g;const t=Math.max(0,g.dur-g.t),ratio=clamp(t/g.dur);
 r.fill.style.transform='scaleX('+ratio+')';r.fill.classList.toggle('alert',ratio<.25);
 const display=(t/r.speed).toFixed(1)+'s';if(r.clock.textContent!==display)r.clock.textContent=display;
 let tick=Math.ceil(t/r.speed);if(tick>0&&tick<=2&&tick!==r.lastTick&&phase==='play'){r.lastTick=tick;sfx('tick',.91,.55)}
}
function resolveGame(won,note){
 if(phase!=='play')return;
 const r=running,g=r.g,d=g.d;phase='reveal';r.time=0;r.won=won;r.note=note;
 g.press=null;touchId=null;
 if(won){
    const p=Math.ceil((d.boss?1200:100)+(1-g.t/g.dur)*90+Math.min(r.combo,10)*12);
    r.points+=p;r.clears++;r.combo++;r.chain=Math.max(r.chain,r.combo);
    if(d.boss)r.defeated++;
    if(r.type==='quick'){scores.best=Math.max(scores.best,r.points);scores.depth=Math.max(scores.depth,r.clears)}
    scores.done[g.id]=Math.max(scores.done[g.id]||0,p);scores.maxStreak=Math.max(scores.maxStreak,r.combo);
    g.puff(400,200,g.prop,0,20);g.puff(400,250,null,1,18);sfx('win');
 }else{
    r.combo=0;r.bad.push(d.id);if(r.type!=='try'&&r.type!=='review'){r.lives--;if($('lives'))$('lives').innerHTML=hearts(r.lives)}
    sfx('lose')
 }
 mountResult();updateTime();save()
}
function mountResult(){
 const r=running,g=r.g,d=g.d,won=r.won,note=r.note;
 fill($('result'),`<div class="call ${won?'green':'cherry'}">${won?(g.boss?'击破！':r.combo>=2?r.combo+' 连胜！':'好耶！'):'哎呀！'}</div><span class="tag">${note}</span>`);
 r.revealTime=d.boss?1.65:(won?1.05:1.25);
 $('shout').textContent=won?(d.boss?'头目击破！':d.title):'再试试，'+g.call;
 if(!won)$('shout').style.fontSize='calc(43*var(--s))';
 $('timeFill').classList.add('frozen');announcer.textContent=note;
}
function advance(dt){
 let r=running;if(!r||phase==='paused'||phase==='menu')return;
 const g=r.g;r.time+=dt;g.age+=dt;
 if(g.bits.length)g.bits=g.bits.filter(p=>g.age-p.t<p.d);
 if(phase==='cue'){if(r.time>=r.cue)beginPlay();else paintCue(r);return}
 if(phase==='reveal'){
   if(r.time>=r.revealTime){
      if(r.lives<=0||r.type!=='quick'&&r.index>=r.list.length-1){wrapUp();return}
      r.index++;enterRound()
   }return
 }
 if(phase==='play'){
    const step=dt*r.speed;
    relay.record?.(step);simulate(g,step);updateTime()
 }
}
function simulate(g,step){
  g.shake=Math.max(0,g.shake-step*40);
  let frames=Math.max(1,Math.ceil(step*75));
  for(let i=0;i<frames&&phase==='play';i++){
     const chunk=Math.min(g.dur-g.t,step/frames);g.t+=chunk;
     g.game.tick?.(chunk);
     if(phase==='play'&&g.t>=g.dur-1e-7){
        g.game.timeout?.();if(phase==='play')g.fail('超时了，'+g.call)
     }
  }
}
function frame(stamp){
 let dt=Math.max(0,(stamp-previous)/1000);previous=stamp;
 if(!running||phase==='menu'||phase==='paused')return;
 advance(Math.min(dt,.1));
 if(running&&phase!=='paused'&&phase!=='menu'){renderNow();frameId=requestAnimationFrame(frame)}
}
function dropTouch(){
 const g=running?.g;
 if(g?.press){relay.record?.([4]);g.press=null;g.game.cancel?.()}
 touchId=null
}
function input(type,x,y,id){
 if(!running)return;
 if(type==='down'&&phase==='cue'&&running.time>.25)beginPlay();
 if(phase!=='play')return;
 const g=running.g;
 if(type==='down'){
   if(touchId!==null)return;
   relay.record?.([1,x,y]);touchId=id;g.press={x,y,x0:x,y0:y,t:g.t};
   g.game.down?.(x,y);
 }else if(touchId===id&&g.press){
    if(type==='cancel'){dropTouch();return}
    relay.record?.([type==='move'?2:3,x,y]);
    const p=g.press,oldX=p.x,oldY=p.y;p.x=x;p.y=y;
    if(type==='move')g.game.move?.(x,y,oldX,oldY);
    else if(type==='up'){g.game.up?.(x,y,p);g.press=null;touchId=null}
 }
}
for(const type of ['down','move','up','cancel']){
 padCanvas.addEventListener('pointer'+type,e=>{
   e.preventDefault();
   if(type==='down'&&e.button!==0)return;
   if(type==='down'&&touchId===null)try{padCanvas.setPointerCapture(e.pointerId)}catch(_){}
   input(type,...pointerXY(e),e.pointerId)
 },{passive:false})
}
padCanvas.addEventListener('lostpointercapture',e=>{if(e.pointerId===touchId)dropTouch()});
padCanvas.addEventListener('contextmenu',e=>e.preventDefault());
function pauseGame(auto){
 if(!running||phase==='paused'||phase==='menu')return;
 cancelAnimationFrame(frameId);pausedFrom=phase;phase='paused';dropTouch();mixer.hold();
 const r=running,g=r.g;
 const el=document.createElement('div');el.id='pause';el.className='pauseShade interactive';
 el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','暂停播出');
 overlay.querySelectorAll('.hudTop button').forEach(button=>button.disabled=true);
 fill(el,`<div class="card pauseCard">
 <div class="spread"><span class="sectionTitle">${auto?'已自动暂停':'暂停播出'}</span><div class="flex g12">${swapKey()}${soundKey()}${screenKey()}</div></div>
 <div class="helpText"><b>${g.why}</b><br>${g.call}　${timedTip(g)}</div>
 <div class="spread"><span class="tag sun">${r.points} 分</span><span class="tag">最高连胜 ${r.chain}</span><span class="tag">${r.type==='quick'?'第 '+(r.index+1)+' 关　'+r.pace.toFixed(2)+'×':stateLabels[r.type]}</span></div>
 ${actionBtn('resume','继续播出','play','pool')}${r.type==='quick'&&r.clears+r.bad.length?actionBtn('settle','结束并结算','check'):actionBtn('quit','退出本局','back')}</div>`);
 overlay.append(el);el.querySelector('[data-act="resume"]').focus({preventScroll:true})
}
function resumeGame(){
 if(phase!=='paused'||!running)return;
 $('pause')?.remove();overlay.querySelectorAll('.hudTop button').forEach(button=>button.disabled=false);
 phase=pausedFrom;pausedFrom=null;
 previous=performance.now();mixer.play(running.g.boss?'boss':'play',running.music);frameId=requestAnimationFrame(frame)
}
function returnMenu(){
 dropTouch();cancelAnimationFrame(frameId);
 const r=running||lastRun;const back=r?.back;
 if(back==='library')library();else if(back==='bosses'||back==='channels')choose(back);else if(back==='help')help();else home()
}
function wrapUp(){
 cancelAnimationFrame(frameId);dropTouch();let r=running;
 if(r.type==='quick'){finishEndless(r);return}
 const d=r.g.d,lone=r.type==='solo'||r.type==='boss',tutorial=r.type==='try';
 const review=r.type==='review',won=tutorial||review?r.bad.length===0:r.lives>0&&r.won;
 if(won&&r.type==='channel')scores.rounds[r.key]=true;
 if(won&&!lone&&!tutorial&&!review)scores.wins++;
 save();
 lastRun=r;
 const complete=won&&r.type==='channel'&&channels.every((_,j)=>scores.rounds[j]);
 const caption=tutorial?'试玩结束':review?(won?'全部补上！':'练习结束'):complete?'全台制霸！':won?(lone?'挑战成功':r.bad.length?'成功收播':'完美收播'):r.lives<=0?'信号中断':d.boss?'头目没倒':'差了一点';
 const award=won?(d.boss?136:r.g.prop):d.who;
 const next=review?0:(r.key+1)%(r.type==='solo'?300:12);
 let target=review?'quit':r.type==='channel'?'nextChannel:'+next:r.type==='boss'?'nextBoss:'+next:r.type==='solo'?'nextShow:'+next:'more';
 let name=review?'返回选台':r.type==='channel'?'下一频道':r.type==='boss'?'下个头目':r.type==='solo'?'下一关':'再播一轮';
 const recap=r.type==='channel'?channels[r.key][0]:stateLabels[r.type];
 let detail=r.bad.length?`没过的节目　${r.bad.slice(0,3).map(i=>byID(i).title).join('、')}${r.bad.length>3?'…':''}`:`已通过 ${clearedCount()} 个小游戏和 ${bossCount()} 场头目战`;
 let body=`<div class="sheet wrapup">
 ${head(won?'本场成绩':'收播小结','quit',`<span class="tag sun">${recap}</span>`)}
 <div class="profile card">
   <div><b class="num">${r.clears}/${r.list.length}</b><p class="muted">本场过关</p></div>
   <div><b class="num">${r.points}</b><p class="muted">总得分</p></div>
   <div><b class="num">${r.chain}</b><p class="muted">最高连胜</p></div>
 </div>
 <div class="recap">${lone?d.title:stateLabels[r.type]}<p class="muted">${lone?(won?r.note:r.g.tip):detail}</p></div>
 <div class="sticky">
 ${actionBtn('again',lone?'再试一次':tutorial?'再练一次':'重新挑战','redo',won?'':'sun')}
 ${won||lone||tutorial||review?actionBtn(target,name,'next','pool'):actionBtn('quit','返回选台','back','pool')}</div>
 ${r.bad.length&&!lone&&!tutorial?actionBtn('retry','重练失误的 '+r.bad.length+' 关','redo','sun'):actionBtn('home','返回节目单','home')}
 </div>`;
 if(!lone||d.boss)sfx(won?'fanfare':'blurt',1,.86);else if(won)sfx('go',1);
 markFront('end',splash(award,caption,complete?'十二频道全部通关':d.boss?channels[d.ch][1]:stateLabels[r.type],won?r.note:lone?(r.note||r.g.why):'重播一次，台长没看清。',d.ch,CH(d.ch)),body)
}
document.addEventListener('keydown',e=>{
 if(relay.role==='left'||relay.locked)return;
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.target.tagName==='INPUT'&&!['Escape','KeyP'].includes(e.code))return;
 mixer.unlock();
 if(phase==='menu'&&page==='numbers'&&!e.repeat){
   if(/^[0-9]$/.test(e.key)){e.preventDefault();dispatch('digit:'+e.key);return}
   if(e.key==='Backspace'){e.preventDefault();dispatch('digit:-1');return}
   if(e.key==='Enter'){e.preventDefault();directEpisode();return}
   if(e.key==='Escape'){e.preventDefault();library();return}
 }
 if(e.code==='KeyM'&&!e.repeat){mute();return}
 if(e.code==='KeyX'&&!e.repeat&&document.querySelector('[data-act="swap"]')){e.preventDefault();dispatch('swap');return}
 if(['KeyP','Escape'].includes(e.code)&&!e.repeat){
  e.preventDefault();
  if(phase==='menu'){if(page!=='home')page==='end'?returnMenu():home()}
  else if(phase==='paused')resumeGame();else pauseGame(false);
  return
 }
 if(e.code==='Space'&&phase!=='menu'){
    e.preventDefault();if(e.repeat)return;
    if(phase==='paused')resumeGame();else input('down',400,220,'key');return
 }
 if(phase==='menu'&&page==='home'&&!e.repeat&&(e.code==='Enter'||e.code==='Space')&&e.target.tagName!=='BUTTON'){e.preventDefault();dispatch('quick')}
});
document.addEventListener('keyup',e=>{if(e.code==='Space')input('up',400,220,'key')});

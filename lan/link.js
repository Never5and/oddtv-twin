// The two URLs denote physical screens. One device runs the input loop and the
// other redraws it. A handoff always happens in a menu or at a paused frame.
(()=>{
 const side=relay.role;
 let main=side==='right',recovering=false,epoch=0,swapping=false,ready=false;
 const client=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
 let batch=0,log=[],sent=0,okAt=0,prev=0,lastMenu=null;
 let revision=0,acked=0,saved=0;
 const last={turn:'',offset:0,version:0,poster:''};
 function addElement(tag,id,cls,content){
   const el=document.createElement(tag);el.className=cls;el.id=id;
   fill(el,content);document.body.append(el);return el
 }
 const gate=addElement('div','linkGate','linkGate',`<div class="card linkMessage">${art(133)}
 <h2 id="linkTitle"></h2><p id="linkDesc"></p>
 <div class="flex g16"><a href="./">返回选屏</a><a href="full">单窗口双屏</a></div></div>`);
 const cover=addElement('div','linkPause','',`<span class="tag sun">已在副屏暂停</span>`);cover.hidden=true;
 const badge=addElement('a','linkBadge','','');badge.href='./';badge.hidden=true;
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 function role(){
    // In a fresh session the left device controls the game. A swap
    // exchanges the two roles without changing the physical URLs.
    relay.flipped=epoch%2===0;main=(side==='left')!==relay.flipped;
    relay.role=main?'left':'right';relay.silent=main;
    document.body.classList.toggle('linkLeft',main);document.body.classList.toggle('linkRight',!main);
    document.title=(side==='left'?'左':'右')+(main?'主屏':'触控')+' · 怪事 TV';
    badge.textContent=main?'主屏　点画面全屏':'副屏　已联机';
    gate.querySelector('img').src=ART[main?133:137];
    layout()
 }
 async function request(path,options={}){
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),2450);
    try{
      const response=await fetch(path,{...options,cache:'no-store',signal:ctl.signal,redirect:'error',credentials:'omit'});
      if(!response.ok)throw Error('link');
      return await response.json()
    }finally{clearTimeout(timer)}
 }
 function show(msg){
   relay.locked=!!msg;gate.hidden=!msg;
   if(msg){
     $('linkTitle').textContent=msg;
     $('linkDesc').textContent=msg==='连接已中断'?'请确认两块屏和开播电脑在同一局域网。连接恢复后会自动重试。':
     msg==='副屏已被占用'?'请关闭另一个触控副屏，稍后再试。':
     msg==='交换屏幕中'?'无需刷新网页。换好后，请在新的操作屏继续。':
     side==='left'?'请在右边打开同一网址并选择右屏。':'请在左边打开同一网址并选择左屏。';
     if(!main&&running&&phase!=='paused')pauseGame(true)
   }
   badge.hidden=!!msg||!['home','relayHome'].includes(page)
 }
 function waiting(){
   show(swapping?'交换屏幕中':ready?'连接已中断':main?'等待触控副屏':'等待主屏')
 }
 role();waiting();
 window.addEventListener('pointerdown',event=>{
   if(event.target.closest('a'))return;
   if(main||relay.locked)event.stopImmediatePropagation()
 },true);
 screenEl.addEventListener('click',e=>{if(main){e.stopImmediatePropagation();fullscreen()}});
 relay.start=()=>{log=[];sent=0;batch++};
 relay.record=d=>{if(!main&&!recovering)log.push(d)};
 // All local records continue to belong to the original physical left screen.
 // The other device holds only an in-memory copy during a swap.
 relay.onSave=()=>{if(side==='left')return false;if(!main)revision++;return true};
 relay.swap=()=>{
   if(main||relay.locked||swapping||!ready)return;
   swapping=true;show('交换屏幕中');prev=0
 };
 function profile(){return {version:1,prefs,scores}}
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
 const fields=['index','combo','clears','points','chain','defeated','openingBest','openingDepth','tune','cue','base'];
 function snapshot(){
   const data={page,where,profile:profile()};
   if(running){
      const r=running;
      data.run={offset:mixer.position(),faster:r.faster,type:r.type,back:r.back,key:r.key,list:r.list.map(d=>d.id),draw:r.draw,bad:r.bad,note:r.note};
      for(const name of fields)data.run[name]=r[name]
   }
   return data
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
     fill(hud,`<div class="hudTop"><span class="tag dark">${safe(s.tags[0])}</span><span class="tag ${d.boss?'cherry':''}">${safe(s.tags[1])}</span>
       ${s.tags[2]?`<span class="tag">${safe(s.tags[2])}</span>`:`<div class="lives" id="lives">${hearts(s.lives)}</div>`}</div><div class="shout" id="shout"></div>`);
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
   if($('shout').textContent!==s.call){
     $('shout').textContent=safe(s.call);$('shout').style.fontSize='calc('+Math.min(53,715/Math.max(1,s.call.length))+'*var(--s))'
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
  function restore(data){
    const {snapshot:s,frame}=data;
    loadProfile(s.profile);
    where={ch:0,folder:0,row:0,filter:0};
    for(const [key,max] of Object.entries({ch:11,folder:11,row:59,filter:2})){
       if(Number.isInteger(s.where?.[key]))where[key]=clamp(s.where[key],0,max)
    }
    layout();save();
    if(!s.run){if(s.page==='settings')settings();else home();return}
    const a=s.run;
    const indices=(ids,max,len)=>Array.isArray(ids)&&ids.length<=len&&ids.every(k=>Number.isInteger(k)&&k>=0&&k<max);
    if(!frame.paused||frame.type!=='play'||!Object.prototype.hasOwnProperty.call(stateLabels,a.type)||
        !fields.every(k=>Number.isFinite(a[k])&&a[k]>=0)||!Number.isSafeInteger(a.index)||
        !indices(a.list,312,330)||!a.list.length||!indices(a.bad,312,26)||!indices(a.draw?.bag,12,12)||
        !(a.type==='review'?indices(a.key,312,26):Number.isSafeInteger(a.key))||
        a.list[a.index%a.list.length]!==frame.id)throw Error('invalid handoff');
    recovering=relay.silent=true;
    try{
       // Rebuild private closures by replaying the same input, including a held
       // finger's cancel on pause. Replay never awards points or writes saves.
       viewGame(frame);cover.hidden=true;
       const r=running;
       r.type=a.type;r.key=a.key;r.draw=a.draw;r.list=a.list.map(byID);r.bad=a.bad;
       r.seed=frame.seed;r.note=safe(a.note);r.back=['library','bosses','channels','help'].includes(a.back)?a.back:'home';
       for(const name of fields)r[name]=a[name];
       Object.assign(r,clockScale(r.type,r.base,r.index,r.g.d));
       batch++;sent=0;log=frame.tape.slice();
       mountRound(a.faster===true);pauseGame(false);mixer.seek(a.offset)
    }finally{recovering=relay.silent=false}
 }
 function change(result){
   cancelAnimationFrame(frameId);dropTouch();mixer.play('off');
   epoch=result.change;swapping=ready=false;prev=okAt=0;sent=0;log=[];lastMenu=null;
   revision=acked=saved=0;running=lastRun=pausedFrom=null;phase='menu';
   clear();role();
   if(main){markFront('relayHome',poster(),'')}
   else if(result.handoff){
     try{restore(result.handoff)}
     catch(e){console.error(e.message);home();toast('接手失败，请重新开播。')}
   }else{
     if(result.profile){loadProfile(result.profile);save();layout()}
     home()
   }
   waiting()
 }
 async function publish(){
    const startAt=performance.now(),seq=revision;
    const data=packet(),stamp=running?null:JSON.stringify(data);
    if(!swapping&&seq===acked&&stamp!==null&&lastMenu===stamp&&startAt-prev<335){await wait(50);return}
    lastMenu=stamp;prev=startAt;
    const out={...data,client,side,epoch};
    if(swapping)out.swap=snapshot();
    if(swapping||seq!==acked)out.profile=profile();
    const result=await request('update',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(out)});
    if(result.change!==undefined){change(result);return}
    if(result.busy){show('副屏已被占用');await wait(700);return}
    if(data.turn===client+'-'+batch)sent=result.reset?0:data.offset+data.tape.length;
    if(!result.reset)acked=seq;
    if(swapping){prev=0;return}
    if(result.connected){okAt=performance.now();ready=true;show('')}
    else waiting();
    await wait(Math.max(0,(phase==='paused'?105:running?31:60)-(performance.now()-startAt)))
 }
 async function receive(){
   const r=await request('view?v='+last.version+'&turn='+encodeURIComponent(last.turn)+'&offset='+last.offset+'&side='+side+'&epoch='+epoch+'&saved='+saved);
   if(r.change!==undefined){change(r);return}
   if(!r.connected){waiting();clear();await wait(128);return}
   if(side==='left'&&r.profile){loadProfile(r.profile);save();saved=r.saved;layout()}
   if(r.data)display(r.data);
   ready=true;last.version=r.version;show('')
 }
 async function connect(){
    setInterval(()=>{if(!main&&okAt&&running&&phase!=='paused'&&performance.now()-okAt>1250)show('连接已中断')},265);
    for(;;){
      try{if(main)await receive();else await publish()}
      catch(e){
         if(main)clear();
         if(main||!okAt||performance.now()-okAt>1400)show('连接已中断');
         await wait(430)
      }
    }
 }
 connect()
})()

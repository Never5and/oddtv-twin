// Test real DOM geometry at exact fractions of the pre-round clock.
const assert=require('node:assert/strict'),open=require('./session.cjs');
function inspectCues(){
 const check=(value,msg)=>{if(!value)throw Error((running?.g.id??'none')+' '+msg)};
 const box=el=>el.getBoundingClientRect();
 const bounds=()=>box($('clue'));
 const signal=()=>Number($('shout').style.getPropertyValue('--zoom')||1);
 const rect=()=>{const {x,y,width,height}=bounds();return [x,y,width,height,signal()]};
 const load=(type,key)=>{startRun(type,key);cancelAnimationFrame(frameId)};
 window.inspectCues={
   all(ids,flipped){
     prefs.controlSide=flipped?'right':'left';prefs.stackSwapped=flipped;layout();
     load('channel',0);
     const r=running;
     const pad=box(overlay),view=box(hud);
     const u=Math.min(pad.width/800,pad.height/640);
     let smallest=10,largest=0;
     for(const id of ids){
       const d=byID(id);
       r.list=[d];r.index=0;r.type=d.boss?'boss':'solo';r.base=[1,1.2,.73][id%3];enterRound();
       const {veil,card,hint}=r.intro;
       const clock=r.clock.textContent,tip=timedTip(r.g);
       const hand=box(hint),title=box(card),meter=box(overlay.querySelector('.hudBottom'));
       const big=rect();
       check($('clue').textContent===tip,'wrong text');
       check(card.textContent.includes(r.g.call),'missing call');
       check(title.left>pad.left&&title.right<pad.right,'title clipped');
       check(hand.top-title.bottom>9*u*r.intro.hintScale,'title collision');
       check(hand.bottom+14*u*r.intro.hintScale<meter.top,'timer collision');
       check(Math.abs(hand.x+hand.width/2-pad.x-pad.width/2)<2,'not centered');
       const range=document.createRange();range.selectNodeContents($('shout'));
       const label=range.getBoundingClientRect();
       check(label.left>view.left&&label.right<view.right&&label.bottom<view.bottom,'shout clipped');
       let prev=big;
       const sound=box(overlay.querySelector('[data-act="sound"]'));
       for(const t of [0,.34,.55,.67,.74,.81,.89,.96,.99]){
          advance(Math.max(0,t*r.cue-r.time));
          const b=box(hint),a=rect();
          check(b.left>=pad.left&&b.right<pad.right&&b.top>=pad.top&&b.bottom<pad.bottom,'outside pad at '+t);
          check(b.top>=sound.bottom||b.right<=sound.left,'button collision at '+t);
          check(a[2]<=prev[2]+.05&&a[4]<=prev[4]+.0001,'grew during intro');
          check(r.g.t===0&&r.clock.textContent===clock&&phase==='cue','used playing time');
          prev=a
       }
       advance(r.cue-r.time+.001);
       const small=rect(),ratio=big[2]/small[2];
       check(phase==='play'&&r.g.t===0&&r.clock.textContent===clock,'late or early play');
       check(veil.childElementCount===0&&!r.intro&&signal()===1,'stale effects');
       check(ratio>1.04&&big[4]>1.2,'not enlarged');
       check(prev.every((v,i)=>Math.abs(v-small[i])<.1),'jump at handoff '+JSON.stringify({prev,small}));
       check(small[1]<pad.top+80*u,'not in header');
       smallest=Math.min(smallest,ratio);largest=Math.max(largest,ratio)
     }
     home();
     return [ids.length,smallest.toFixed(2),largest.toFixed(2)]
   },
   modes(){
     prefs.mild=false;layout();load('try',0);
     const duration=running.cue;
     advance(duration*.68);pauseGame(false);
     const before=rect();advance(2.5);
     check(JSON.stringify(before)===JSON.stringify(rect()),'moved during pause');
     switchScreens();check(Math.abs(rect()[2]-before[2])<1,'scale reset after swap');
     resumeGame();cancelAnimationFrame(frameId);advance(duration*.33);
     check(phase==='play'&&running.g.t===0,'resume');
     load('solo',0);advance(.28);input('down',400,220,1);
     check(phase==='play'&&running.g.press&&!running.intro&&signal()===1,'first tap lost');
     input('up',400,220,1);
     load('quick',-1);
     const records=[];
     for(const index of [0,1,5,10,11,329,330]){
       running.index=index;enterRound();const r=running;
       const a=rect();advance(.79*r.cue);const b=rect();
       check(r.g.t===0&&b[2]<a[2]&&b[4]<a[4],'endless zoom');
       records.push([index,r.cue,r.g.boss]);advance(.22*r.cue);
       check(phase==='play'&&r.g.t===0&&!r.intro,'endless transition')
     }
     home();return records
   },
   stationary(mild){
      prefs.mild=mild;layout();load('boss',0);
      const before=rect();
      advance(running.cue*.91);
      check(JSON.stringify(before)===JSON.stringify(rect()),'reduced motion');
      advance(.3);
      check(phase==='play'&&!running.intro&&bounds().width<before[2],'static cue cleanup');
      home()
   }
 }
}
const probe='('+inspectCues.toString()+')();';
open(async(page,shot,click,size)=>{
 await page.emulateMedia({reducedMotion:'no-preference'});
 await page.evaluate(()=>document.fonts.ready.then(()=>true));
 const all=Array.from({length:312},(_,i)=>i),sample=[0,7,35,65,138,164,185,254,298,300,307,311];
 let tests=0;
 for(const [w,h,flipped,ids] of [[1920,540,false,all],[390,844,false,all],[1280,720,true,all],
    [320,568,true,sample],[844,390,false,sample],[6144,1728,true,sample]]){
   await size(w,h);
   const [n,min,max]=await page.evaluate(args=>window.inspectCues.all(...args),[ids,flipped]);
   tests+=n;console.log(w,h,flipped,n,'instruction scale',min,max)
 }
 await size(1920,540);const modes=await page.evaluate(()=>window.inspectCues.modes());
 assert.deepEqual(modes.map(row=>row[1]),[1.12,.84,1.12,1.4,1.12,1.4,1.12]);
 await page.evaluate(()=>window.inspectCues.stationary(true));
 await page.emulateMedia({reducedMotion:'reduce'});
 await page.evaluate(()=>window.inspectCues.stationary(false));
 console.log('Passed',tests,'intros, all 312 shows, pause, swap, early input, acceleration, both motion settings.')
},{probe,width:1920,height:540,dev:false}).catch(e=>{console.error(e);process.exitCode=1})

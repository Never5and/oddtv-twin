const open=require('./session.cjs'),assert=require('node:assert/strict');
const real=process.argv.includes('release'),test={dev:!real,width:1920,height:540};
async function run(){
 await open(async(p,shot,click,size,err)=>{
   p.setDefaultTimeout(4000);
   if(process.env.TRACE_TOUCH)await p.evaluate(()=>{for(let type of ['pointerdown','pointerup','click','touchend','touchcancel','pointercancel'])document.addEventListener(type,e=>console.log([type,e.pointerType,e.target.dataset.act||e.target.tagName,e.clientX,e.clientY].join(' ')),true)});
   const tap=action=>p.locator(`[data-act="${action}"]`).first().tap();
   const time=()=>p.locator('#timeLeft').textContent();
   const show=async(k)=>{await p.waitForSelector(k,{state:'visible'});return p.locator(k).first()};
   const details=async()=>console.log('screen',await p.evaluate(()=>[innerWidth,innerHeight,document.getElementById('screen').getBoundingClientRect().width,document.getElementById('control').getBoundingClientRect().x,document.getElementById('touchGame').width]));
   const spinWait=()=>p.waitForFunction(()=>document.getElementById('cue')?.innerHTML===''&&document.getElementById('result')?.innerHTML==='').catch(async(e)=>{await shot('failure',0);console.log(await p.evaluate(()=>document.body.innerText.slice(0,250)));throw e});
   const reset=async()=>{await p.goto(p.url(),{waitUntil:'load'});await p.waitForTimeout(260)};
   const rec=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('oddtv_dual_v1')||'{}'));
   const pos=async(x,y)=>p.evaluate(([x,y])=>{
      const r=document.getElementById('touchGame').getBoundingClientRect(),u=parseFloat(document.getElementById('cabinet').style.getPropertyValue('--s')),s=Math.min(r.width/844,(r.height-173*u)/455);
      return [r.x+r.width*.5+(x-400)*s,r.y+r.height*.5-6.5*u+(y-220)*s]
   },[x,y]);
   const tapPoint=async(x,y)=>p.touchscreen.tap(...(await pos(x,y)));
   const drag=async(points)=>{
      const t=await p.context().newCDPSession(p);
      const send=(type,pts)=>t.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
      for(let [j,point] of points.entries()){
        const [x,y]=await pos(...point);
        await send(j?'touchMove':'touchStart',[{x,y,id:1,radiusX:6,radiusY:6}]);
      }
      await send('touchEnd',[]);await t.detach()
   };
   console.log('Start regular UI');await details();
   assert.equal(await p.title(),'怪事 TV · 双屏闪玩秀');await show('[data-act="quick"]');
   const checkSides=async(flip,axis='x',persisted=true)=>{
      // The viewport resize event runs on the next animation frame. Read both bounds
      // together, after the old stacked layout has changed to the new orientation.
      await p.waitForFunction(([flip,axis])=>{
         const a=document.getElementById('screen').getBoundingClientRect();
         const b=document.getElementById('control').getBoundingClientRect();
         return Math.abs(a.width-b.width)<1&&Math.abs(a.height-b.height)<1&&
           (flip?a[axis]>b[axis]:a[axis]<b[axis])&&
           (axis==='x'?a.width*2>innerWidth*.85:a.height*2>innerHeight*.85)
      },[flip,axis]);
      if(persisted){
         const {prefs}=await rec();
         assert.equal(axis==='x'?prefs.controlSide==='left':prefs.stackSwapped,flip)
      }
   };
   await checkSides(true,'x',false);
   await p.evaluate(()=>localStorage.setItem('oddtv_dual_v1',JSON.stringify({
      version:1,prefs:{swapped:false,music:38},scores:{best:700,depth:6}
   })));
   await reset();await checkSides(true,'x',false);
   await tap('swap');await checkSides(false);await reset();await checkSides(false);
   assert.equal((await rec()).scores.best,700);assert.equal((await rec()).prefs.music,38);
   await p.keyboard.press('KeyX');await checkSides(true);await tap('swap');await checkSides(false);
   await tap('sound');assert.equal((await rec()).prefs.muted,true);
   await tap('sound');assert.equal((await rec()).prefs.muted,false);
   await click('settings');await tap('speed:0.73');await tap('mild:true');await tap('gap:2');
   await tap('layout:stack');assert.equal(await p.locator('#cabinet').evaluate(n=>n.classList.contains('stack')),true);
   await tap('swap');await checkSides(true,'y');await tap('swap');await checkSides(false,'y');
   await tap('layout:auto');await click('preview');await tap('home');await reset();assert.equal((await rec()).prefs.speed,.73);
   await tap('settings');await tap('speed:1');await tap('mild:false');await tap('gap:0');await tap('home');
   await tap('library');await tap('jumpNo');await tap('digit:3');await tap('digit:0');await tap('digit:1');
   assert(await p.locator('[data-act="launchID"]').isDisabled());await tap('digit:-1');await tap('digit:0');
   assert.equal(await p.locator('#matchTitle').textContent(),'返场鼓手');await tap('launchID');await spinWait();
   await tap('pause');await tap('quit');await show('[data-act="solo:299"]');
   await tap('fav:299');await tap('home');await tap('library');await tap('fav:0');await tap('filter:2');
   assert.equal(await p.locator('.lineGame').count(),2);await tap('fav:299');assert.equal(await p.locator('.lineGame').count(),1);
   await tap('jumpNo');await p.keyboard.press('6');await p.keyboard.press('5');await p.keyboard.press('Backspace');
   assert.equal(await p.locator('#entered').textContent(),'––6');await p.keyboard.press('Escape');await show('[data-act="solo:0"]');
   await tap('filter:0');await tap('turn:-1');assert.equal(await p.locator('.lineGame').first().getAttribute('data-act'),'solo:20');
   await tap('folder:-1');assert.equal(await p.locator('.lineGame').first().getAttribute('data-act'),'solo:275');
   await tap('folder:1');await tap('solo:0');await spinWait();
   await tap('pause');await show('#pause');
   const clock=await time();await p.waitForTimeout(330);assert.equal(await time(),clock);
   await tap('swap');await checkSides(true);assert.equal(await time(),clock);
   await size(1536,864);await click('resume');
   const xy=await pos(400,215);for(let i=0;i<6;i++)await p.touchscreen.tap(...xy);
   await show('#result .call');assert((await p.locator('#result').textContent()).includes('好耶'));
   await show('[data-act="again"]');assert((await rec()).scores.done[0]>0);
   await tap('quit');await show('[data-act="solo:4"]');
   if(process.env.TRACE_TOUCH)await p.evaluate(()=>{for(let type of ['pointerdown','pointerup','click','touchend','touchcancel','pointercancel'])document.addEventListener(type,e=>console.log([type,e.pointerType,e.target.dataset.act||e.target.tagName,e.clientX,e.clientY].join(' ')),true)});
   await tap('solo:4');await spinWait();
   await drag([[131,219],[199,221],[364,203],[590,220],[657,220]]);
   await show('#result .call');assert((await p.locator('#result').textContent()).includes('好耶'));
   await show('[data-act="again"]');await click('quit');await click('turn:1');await click('turn:1');
   await tap('solo:11');await spinWait();
   await drag([[400,301],[400,195],[400,130],[400,101]]);await show('[data-act="again"]');assert((await rec()).scores.done[11]);
   await tap('quit');await click('turn:-1');await click('turn:-1');
   await tap('solo:3');await spinWait();await tapPoint(603,212);await show('#result .call');
   assert((await p.locator('#result').textContent()).includes('哎呀'));
   await show('[data-act="again"]');await click('home');
   await checkSides(true);await tap('swap');await checkSides(false);
   await tap('channels');await tap('pick:4');await tap('channel:4');await spinWait();
   assert((await p.locator('#hud').textContent()).includes('星际快递'));
   await p.keyboard.press('Escape');await show('#pause');await tap('quit');await show('[data-act="pick:4"]');await tap('home');
   await size(1920,540);await tap('bosses');await tap('pick:0');await tap('boss:0');await spinWait();await details();
   for(const pair of [[183,116],[594,116],[235,314],[557,314]])await tapPoint(...pair);
   await p.waitForFunction(()=>document.getElementById('shout')?.innerText.includes('蛋黄'));
   await tap('pause');await click('quit');await click('home');
   await tap('quick');await spinWait();assert.equal(await p.locator('.lives svg').count(),4);
   await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await show('#pause');
   await click('resume');await p.keyboard.press('KeyP');await show('#pause');await click('quit');
   await tap('help');await tap('try');await spinWait();assert((await p.locator('#hud').textContent()).includes('慢速'));
   await click('pause');await tap('quit');await tap('home');
   await reset();assert.equal(await p.locator('.albumBtn .num').textContent(),'3 / 300');
   await size(410,890);await checkSides(false,'y');
   await tap('swap');await checkSides(true,'y');
   await tap('library');await tap('solo:4');await spinWait();await drag([[131,219],[310,222],[580,219],[656,224]]);
   await show('[data-act="again"]');assert((await p.locator('h1').textContent()).includes('本场成绩'));
   await click('home');await size(2880,810);await checkSides(false);await tap('swap');await checkSides(true);await click('quick');await details();await tap('pause');await tap('quit');
   await size(6144,1728);await tap('channels');await tap('pick:11');await tap('channel:11');await spinWait();
   await details();await tap('pause');await tap('quit');await tap('home');
   console.log('Passed real touch, screen swap, drag, swipe, storage, retry, menu, speed, orientation, 6K, boss transition, pause, blur.')
 },test)
}
run().catch(e=>{console.error(e);process.exitCode=1})

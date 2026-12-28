const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),{spawn}=require('node:child_process');
const {lib,root,chrome}=require('../env.cjs'),{chromium}=lib('playwright');
process.chdir(root);
async function launch(){
 const script=path.resolve(process.env.LAN_DIR||'lan','start.py');
 const host=spawn(process.env.PYTHON||'python',['-X','utf8','-B',script,'--local','--port','0'],{windowsHide:true,stdio:['ignore','pipe','pipe']});
 let browser,logs='';
 try{
   const base=await new Promise((ok,bad)=>{
      let t=setTimeout(()=>bad(Error('Companion did not start')),9000);
      host.stdout.on('data',d=>{
        logs+=d.toString();const u=logs.match(/http:\/\/127\.0\.0\.1:\d+\/\d+\//);
        if(u){clearTimeout(t);ok(u[0])}
      });
      host.stderr.on('data',d=>console.error(d.toString()));
      host.on('error',bad);host.on('exit',()=>{clearTimeout(t);bad(Error(logs))});
   });
   browser=await chromium.launch({executablePath:chrome,headless:true,args:['--disable-background-networking','--disable-extensions','--disable-sync','--mute-audio','--no-first-run']});
   await exercise(base,browser);
 }finally{if(browser)await browser.close();if(host.exitCode===null)host.kill()}
}
const errors=[];
async function surface(browser,base){
 let p=await browser.newPage({viewport:{width:1280,height:720},hasTouch:true,deviceScaleFactor:1});
 p.setDefaultTimeout(6500);
 await p.addInitScript(()=>{
    window.qaSongStarts=[];
    const orig=AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start=function(...args){
        if(this.loop)window.qaSongStarts.push({at:args[1]||0,rate:this.playbackRate.value});
        return orig.apply(this,args)
    }
 });
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack?.slice(0,330))});
 p.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.error(m.text().slice(0,280))}});
 p.on('request',r=>{if(!r.url().startsWith(base)&&!r.url().startsWith('data:'))errors.push(r.url().slice(0,210))});
 await p.goto(base,{waitUntil:'load'});return p
}
const shot=(p,n)=>p.screenshot({path:'qa/link-'+n+'.png',animations:'disabled'});
const body=async p=>(await p.locator('body').innerText()).slice(-277);
const css=(p,act)=>p.locator(`[data-act="${act}"]`).first();
const waitLive=async p=>p.waitForFunction(()=>document.getElementById('linkGate')?.hidden);
async function exercise(base,browser){
 let display=await surface(browser,base),controller=await surface(browser,base);
 const tap=a=>css(controller,a).tap();
 const pos=async(x,y)=>controller.evaluate(([x,y])=>{
    const r=document.getElementById('touchGame').getBoundingClientRect(),u=parseFloat(document.documentElement.style.getPropertyValue('--s')),s=Math.min(r.width/844,(r.height-173*u)/455);
    return [r.left+r.width/2+(x-400)*s,r.top+r.height/2-6.5*u+(y-220)*s]
 },[x,y]);
 const press=async(x,y)=>controller.touchscreen.tap(...await pos(x,y));
 const shout=txt=>display.waitForFunction(t=>document.getElementById('shout')?.textContent===t,txt);
 const ready=()=>controller.waitForFunction(()=>document.getElementById('cue')?.innerHTML===''&&document.getElementById('result')?.innerHTML==='');
 try{
    assert.equal(await display.locator('a[href=left]').textContent(),'左屏操作');
    assert.equal(await display.locator('a[href=right]').textContent(),'右屏看题');
    await shot(display,'menu');
    await display.locator('a[href="right"]').click();await display.waitForSelector('#linkGate',{state:'visible'});await shot(display,'waiting');
    await controller.locator('a[href="left"]').click();
    await Promise.all([display,controller].map(waitLive));
    await display.waitForSelector('.posterLogo');await controller.waitForSelector('[data-act="quick"]');
    let dims=await Promise.all([display,controller].map((p,i)=>p.locator(i?'#control':'#screen').boundingBox()));
    assert(dims.every(r=>r.width===1280&&r.x===0&&r.height===720),JSON.stringify(dims));
    console.log('Both views online, pixel bounds',dims);
    async function handOver(old,pad,paused=false){
       const before=paused?await old.locator('#timeLeft').innerText():null;
       await css(old,'swap').tap();
       await pad.waitForFunction(()=>document.body.classList.contains('linkRight')&&document.getElementById('linkGate')?.hidden);
       await old.waitForFunction(()=>document.body.classList.contains('linkLeft')&&document.getElementById('linkGate')?.hidden);
       assert.equal((await pad.locator('#control').boundingBox()).x,0);
       assert.equal((await old.locator('#screen').boundingBox()).x,0);
       if(paused){
          await pad.waitForSelector('#pause');await old.waitForSelector('#linkPause');
          assert.equal(await pad.locator('#timeLeft').innerText(),before);
       }
    }
    await handOver(controller,display);
    const selector=await surface(browser,base);
    assert.equal(await selector.locator('a[href=left]').textContent(),'左屏看题');
    assert.equal(await selector.locator('a[href=right]').textContent(),'右屏操作');
    await selector.close();
    await css(display,'settings').tap();await css(display,'speed:0.73').tap();
    await shot(display,'flip-settings');await shot(controller,'flip-card');
    await handOver(display,controller);await css(controller,'speed:1').waitFor();
    assert(await css(controller,'speed:0.73').evaluate(el=>el.classList.contains('on')));
    await tap('speed:1');await tap('home');
    await tap('channels');await tap('pick:9');
    await display.waitForFunction(()=>document.querySelector('.bigName')?.textContent==='梦里诊所');
    await shot(display,'pick');await shot(controller,'pad');
    await tap('home');await tap('library');await tap('jumpNo');await tap('digit:2');
    await display.waitForFunction(()=>document.querySelector('.bigName')?.textContent==='反重力早餐'&&document.querySelector('.heroThumb')?.dataset.art==='0');
    await tap('digit:-2');await tap('digit:1');await display.waitForFunction(()=>document.querySelector('.bigName')?.textContent==='番茄救场');
    await tap('launchID');await ready();await shout('挤点番茄酱！');
    assert.equal(await display.locator('#incident').textContent(),'煎蛋大帝的蘸酱见底了');
    for(let i=0;i<3;i++)await press(400,218);
    await controller.waitForTimeout(110);await shot(display,'playing');await shot(controller,'playing-pad');
    await tap('pause');await display.waitForSelector('#linkPause',{state:'visible'});
    await handOver(controller,display,true);await shot(display,'swapped-pause');await shot(controller,'swapped-tomato');
    await handOver(display,controller,true);await tap('resume');
    for(let i=0;i<3;i++)await press(400,218);
    await shout('番茄救场');await display.waitForFunction(()=>document.querySelector('.bigName')?.textContent==='挑战成功');
    await tap('quit');await tap('solo:4');await ready();await shout('投递包子！');
    const [x,y]=await pos(131,219);await controller.mouse.move(x,y);await controller.mouse.down();
    await controller.mouse.move(...await pos(382,124),{steps:7});
    await controller.waitForTimeout(150);await shot(display,'drag');await shot(controller,'drag-pad');
    await controller.keyboard.press('KeyP');await controller.mouse.up();
    await handOver(controller,display,true);await handOver(display,controller,true);
    await tap('resume');await controller.mouse.move(...await pos(131,219));await controller.mouse.down();
    await controller.mouse.move(...await pos(630,220),{steps:10});await controller.mouse.up();await shout('包子入职');
    await css(controller,'quit').waitFor({state:'visible'});await tap('home');
    await tap('library');await tap('solo:0');await ready();await press(399,219);await press(399,219);
    await tap('pause');await handOver(controller,display,true);await css(display,'resume').tap();
    await display.waitForFunction(()=>window.qaSongStarts.some(t=>t.at>.1));
    const pt=await display.locator('#touchGame').boundingBox();
    for(let i=0;i<4;i++)await display.touchscreen.tap(pt.x+pt.width/2,pt.y+pt.height/2);
    await css(display,'pause').tap();await handOver(display,controller,true);await handOver(controller,display,true);await css(display,'resume').tap();
    await controller.waitForFunction(()=>document.querySelector('.bigName')?.textContent==='挑战成功');
    await css(display,'home').tap();await css(display,'library').tap();await css(display,'fav:3').tap();await css(display,'home').tap();
    await controller.waitForFunction(()=>JSON.parse(localStorage.getItem('oddtv_dual_v1'))?.scores.favs[3]===true);
    await handOver(display,controller);await tap('library');assert(await css(controller,'fav:3').evaluate(n=>n.classList.contains('yes')));await tap('home');
    await tap('bosses');await tap('pick:0');await tap('boss:0');await ready();await shout('击碎蛋壳！');
    assert.equal(await display.locator('#incident').textContent(),'大帝把早餐封进了蛋壳');
    for(const point of [[183,116],[594,116],[235,314],[557,314]])await press(...point);
    await shout('接住蛋黄！');
    assert.equal(await display.locator('#incident').textContent(),'蛋黄散了，快接住');
    await tap('pause');await handOver(controller,display,true);
    await controller.waitForFunction(()=>document.getElementById('shout')?.textContent==='接住蛋黄！');
    await shot(controller,'flipped-boss');await shot(display,'flipped-paused');
    await handOver(display,controller,true);await tap('resume');await shout('接住蛋黄！');
    await display.close();
    await controller.waitForSelector('#linkGate',{state:'visible',timeout:5900});
    assert(await controller.locator('#pause').isVisible());await shot(controller,'offline');
    display=await surface(browser,base);
    await display.locator('a[href="right"]').click();
    await Promise.all([display,controller].map(waitLive));await shout('接住蛋黄！');await display.waitForSelector('#linkPause');
    await shot(display,'rejoined');await tap('resume');await display.waitForSelector('#linkPause',{state:'hidden'});
    await tap('pause');await tap('quit');await tap('home');
    await display.waitForSelector('.posterLogo');await shot(display,'returned');
    // Pause the opening cue and confirm that it transfers at the same size.
    await tap('quick');await tap('pause');
    const readHint=p=>p.locator('.hint').evaluate(el=>[el.textContent,el.style.transform]);
    const frozen=await readHint(controller);
    assert(frozen[1].includes('scale('));
    await handOver(controller,display,true);
    assert.deepEqual(await readHint(display),frozen);
    await handOver(display,controller,true);
    assert.deepEqual(await readHint(controller),frozen);
    await display.waitForFunction(()=>Number(document.getElementById('shout')?.style.getPropertyValue('--zoom'))>1);
    await tap('resume');await ready();
    assert.equal((await readHint(controller))[1],'');
    await display.waitForFunction(()=>document.getElementById('shout')?.style.getPropertyValue('--zoom')==='');
    await tap('pause');await handOver(controller,display,true);
    assert.equal(await display.locator('#pace').textContent(),'1.00×');
    await css(display,'resume').tap();await controller.waitForSelector('#linkPause',{state:'hidden'});
    await css(display,'pause').tap();await handOver(display,controller,true);await tap('quit');
    await display.waitForSelector('.posterLogo');
    await display.goto(base+'full');await display.waitForSelector('[data-act="quick"]');
    assert.equal(await display.locator('#linkGate').count(),0);
    assert((await display.locator('#control').boundingBox()).x<(await display.locator('#screen').boundingBox()).x);
    assert.equal(errors.length,0,errors.join('\n'));
    console.log('Passed link, 16 handoffs (menus, cue, gameplay, drag, reveal, boss & endless), audio position, input, profile, pause, rejoin, full.')
 }catch(err){
   for(let [i,p] of [display,controller].entries())if(!p.isClosed()){console.log(i,await body(p));await shot(p,'fail'+i)}
   throw err
 }
}
if(require.main===module)launch().catch(err=>{console.error(err);process.exitCode=1});
module.exports={launch,surface}

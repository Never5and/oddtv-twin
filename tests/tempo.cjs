// Inspect the actual Web Audio source after the short ramp, including the boss
// boundary, pausing, continuing, voluntary settlement and the next fresh run.
const open=require('./session.cjs'),assert=require('node:assert/strict'),{directs}=require('./solve.cjs');
const probe=`
const driveTempo=${directs.toString()};
Math.random=randGen(339119);
window.beatQA={
   stop(){cancelAnimationFrame(frameId)},
   fresh(){startRun('quick',-1);cancelAnimationFrame(frameId)},
   measure(){
      const r=running;
      return {n:r.index+1,tip:r.g.tip,boss:r.g.boss,budget:r.g.dur/r.speed,speed:r.speed,pace:r.pace,
         step:document.querySelector('#hud .statusLine .tag:first-child').textContent,phase,readout:$('timeLeft').textContent,
         shown:$('pace').textContent,chain:r.chain,done:r.clears,audio:mixer.check()}
   },
   play(){
      const r=running,g=r.g;
      if(phase==='cue')beginPlay();
      const act=driveTempo(g,input);
      for(let k=0;k<4900&&phase==='play';k++){act(1/60);advance(1/60)}
      if(!r.won||phase!=='reveal')throw Error('lost stage '+r.index+' '+g.mode+' '+r.note);
      for(let k=0;k<150&&phase==='reveal';k++)advance(1/60);
      renderNow()
   },
   pause(){pauseGame(false)},
   resume(){resumeGame();cancelAnimationFrame(frameId)},
   status(){return mixer.check()},
   settle(){pauseGame(false);dispatch('settle')}
};`;
open(async(p,shot,click,resize)=>{
  await click('settings');await click('preview');await p.waitForFunction(()=>window.beatQA.status()[2].length===6);await click('home');
  const cmd=async(method)=>p.evaluate(action=>window.beatQA[action](),method);
  await cmd('fresh');
  let old=0,previous=999,bossz=999,track;
  for(let i=1;i<=35;i++){
     await p.waitForTimeout(112);
     const r=await cmd('measure');const [state,key,buffers,target,actual,held]=r.audio;
     if(i===1)track=key;
     assert.equal(state,'running');assert.equal(key,track);assert.equal(held,false);
     assert.equal(i,r.n);assert.equal(r.done,i-1);assert.equal(r.chain,i-1);
     assert.equal(r.boss,i%11===0);assert(r.step.includes('第 '+i+' 关'));assert.equal(r.shown,r.pace.toFixed(2)+'×');
     assert.equal(r.readout,r.budget.toFixed(1)+'s');assert.equal(r.pace,target);
     assert(Math.abs(r.pace-actual)<.001,JSON.stringify(r));
     assert(actual>old);old=actual;
     assert(r.budget<(r.boss?bossz:previous));
     if(r.boss)bossz=r.budget;else previous=r.budget;
     if([1,2,10,11,12,22,23,33,35].includes(i))console.log(i,key,actual.toFixed(4),r.readout,r.step);
     if(i===12||i===22){
        await cmd('pause');await p.waitForTimeout(126);
        const frozen=await cmd('measure');assert.equal(frozen.audio[5],true);assert.equal(frozen.audio[4],0);
        assert.equal(frozen.readout,r.readout);
        await click('swap');await shot('swap-pace-'+i,80);await cmd('resume');await p.waitForTimeout(112);
        const now=await cmd('measure');
        assert.equal(now.readout,r.readout);assert.equal(now.audio[1],key);assert.equal(now.audio[5],false);
        assert(Math.abs(now.audio[4]-r.pace)<.001)
     }
     if(i===35)break;
     await cmd('play')
  }
  await cmd('settle');await shot('tester-cashout');
  assert.equal(await p.locator('.profile b').first().textContent(),'34');
  assert.equal(await p.locator('[data-act="retry"]').count(),0);
  await click('home');assert((await p.locator('.recordTag').textContent()).includes('34'));
  await cmd('fresh');await p.waitForTimeout(112);
  const again=await cmd('measure');assert.equal(again.n,1);assert.equal(again.audio[4],1);assert.notEqual(again.audio[1],track);
  await p.reload();await p.waitForSelector('.recordTag');assert((await p.locator('.recordTag').textContent()).includes('34'));
  console.log('Matched 35 actual source rates and wall clocks, 3 bosses, 2 pauses, swaps, record and restart.')
},{probe,width:1920,height:540}).catch(e=>{console.error(e);process.exitCode=1});

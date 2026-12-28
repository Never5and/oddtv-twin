const assert=require('node:assert/strict');
const fs=require('node:fs');
const {model}=require('./solve.cjs'),open=require('./session.cjs');
const {episodes,bosses,locations,nouns,makeGame}=model();
const all=episodes.concat(bosses);
const payoffs=new Set(Array.from(fs.readFileSync('src/encore.js','utf8').matchAll(/case '(\w+)'/g),m=>m[1]));
assert.equal(new Set(all.map(d=>d.why)).size,312);
assert.equal(new Set(all.map(d=>d.ok)).size,312);
assert.equal(new Set(all.map(d=>d.set)).size,24);
assert.equal(new Set(bosses.flatMap(d=>d.arc)).size,36);
const vote=new Set(),spy=new Set();
for(const d of all){
  assert(d.why&&d.call&&d.tip&&d.ok&&locations[d.set]&&nouns[d.who]&&nouns[d.prop],d.title);
  assert.equal(d.set%12,d.ch);
  assert(payoffs.has(d.act),d.title+' payoff');
  if(d.boss){assert.equal(d.arc.length,3);continue}
  if(['shadow','zoom','match','twist','flash','pair','triple','intruder','extra','missing'].includes(d.mode)){
    assert(d.cast.length>=3,d.title+' candidates');
    assert(!d.cast.includes(d.a),d.title+' candidate repeated');
    if(['shadow','zoom','match','twist','flash','intruder','extra','missing'].includes(d.mode))assert.notEqual(d.who,d.a)
  }
  for(let i=0;i<32;i++){
    const g=makeGame(d,i*1358687,()=>{});
    if(['numsort','calendar','countdown'].includes(g.mode)){
      const n=4+d.v,step=g.mode==='calendar'?2:1;
      assert.deepEqual(Array.from(g.tickets),Array.from({length:n},(_,i)=>step*(g.mode==='countdown'?n-i:i+1)))
    }
    if(['fileDrop','sort','bucket','pyramid'].includes(g.mode)){
      assert.equal(g.packed.reduce((s,[id,n])=>s+n,0),g.mode==='pyramid'?6:g.mode==='sort'?5:4);
      assert(g.packed.every(([id,n])=>n>0&&nouns[id]))
    }
    if(g.mode==='dial')assert.equal(g.sequence.length,3);
    if(d.mode==='vote'){
      vote.add(g.prop);
      assert.notEqual(g.ballots[0],g.ballots[1]);assert.equal(g.prop,g.ballots[0]>g.ballots[1]?86:88)
    }
    if(d.mode==='spy')spy.add(g.game.probe().p.join(','))
  }
}
assert.equal(vote.size,2);assert.equal(spy.size,8);
console.log('Story continuity:',all.length,'scripts,',locations.length,'sets,',payoffs.size,'payoffs, 36 boss beats.');
function bridge(){
  const check=(v,why)=>{if(!v)throw Error(why)};
  const rect=el=>el.getBoundingClientRect();
  const stage=(i)=>{
    startRun(i>=300?'boss':'solo',i>=300?i-300:i);
    cancelAnimationFrame(frameId)
  };
  const line=(g,debug)=>{
    const h=rect(hud),u=rect(hud.querySelector('.station')),v=rect($('incident').parentElement),w=rect(hud.querySelector('.statusLine'));
    check($('incident').textContent===g.why,'wrong cause '+g.id);
    check(u.left>=h.left&&u.right<v.left&&v.right<w.left&&w.right<=h.right+.5,'header overlap '+debug+' '+JSON.stringify([u.left-h.left,v.left-u.right,w.left-v.right,w.right-h.right]));
    check(rect($('incident')).height<=v.height,'wrapped text '+debug);
    check(g.d.why&&$('incident').parentElement.querySelector('img').naturalWidth,'missing actor '+debug)
  };
  window.storyQA={
    ready:async()=>{prefs.muted=true;await Promise.all(Object.values(pics).map(i=>i.decode()))},
    headers(all,flipped){
      prefs.controlSide=flipped?'right':'left';prefs.stackSwapped=flipped;layout();stage(0);
      const ids=all?ix(312,i=>i):[2,7,16,56,89,108,143,145,168,205,212,249,260,281,283,300,311];
      for(const id of ids){
        let d=byID(id),g=makeGame(d,145,()=>{});
        check(pics['set'+g.set]?.naturalWidth>500,'wrong background '+id);
        check(ART[coverProp(d)],'missing cover '+id);
        fill(hud,episodeHud(g,'BOSS · 第 1111 关','',4));
        for(let i=0;i<(g.boss?3:1);i++){
          if(g.boss)g.why=g.arc[i];
          incidentText(g);line(g,id+' stage '+i)
        }
      }
      return ids.length
    },
    badges(){
      stage(281);beginPlay();const r=running;
      const positions=gridPos(8,4,738,392);
      const pixel=([x,y])=>{
        const px=Math.round((padX+scale*(x+39*156/158))*dpr),py=Math.round((padY+scale*(y+41*156/158))*dpr);
        return decks[1].cc.getImageData(px,py,1,1).data
      };
      let slots=new Set();
      for(let k=0;k<32;k++){
        const next=()=>{
          dropTouch();phase='play';r.time=0;
          r.g=makeGame(episodes[281],k*1358687,resolveGame,refreshClues);
          mountRound(false)
        };
        next();
        const badges=positions.map(pos=>pixel(pos)[1]<135);
        const i=badges.indexOf(true);slots.add(i);
        check(i>=0&&badges.filter(Boolean).length===1,'expected exactly one red bolt');
        const tap=j=>input('down',...positions[j],33);
        tap((i+3)%8);check(phase==='reveal'&&!r.won&&r.note.includes('闪电'),'false positive');
        next();tap(i);check(phase==='reveal'&&r.won&&r.note.includes('章鱼'),'missed undercover');
        advance(.6);renderNow()
      }
      check(slots.size===8,'unused badge slots');return slots.size
    }
  }
}
open(async(p,shot,click,size)=>{
 await p.evaluate(()=>window.storyQA.ready());
 let checked=0;
 for(const [w,h,all=false] of [[1920,540,true],[6144,1728],[2880,810],[1280,720,true],[320,568,true],[390,844],[844,390],[1040,640]]){
   await size(w,h);
   for(const flip of [false,true])checked+=await p.evaluate(([a,f])=>window.storyQA.headers(a,f),[all,flip]);
   if(w===1920)console.log('Verified correct and incorrect taps on all',await p.evaluate(()=>window.storyQA.badges()),'badge slots.')
 }
 console.log('Validated',checked,'incident HUD layouts.');
 const url=p.url();
 await p.goto(url+'?ep=282');await p.waitForSelector('#matchTitle');
 assert.equal(await p.locator('#matchTitle').textContent(),'演播室卧底');
 assert.equal(await p.locator('.heroThumb').getAttribute('data-art'),'131');
 await click('launchID');await p.waitForSelector('#incident');
 assert.equal(await p.locator('#incident').textContent(),'电视台混进了卧底');
 await p.goto(url+'?ep=301');await p.waitForSelector('[data-act="quick"]');
},{width:1920,height:540,probe:'('+bridge.toString()+')();'}).catch(e=>{console.error(e);process.exitCode=1})

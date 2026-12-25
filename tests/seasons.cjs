const open=require('./session.cjs'),assert=require('node:assert/strict'),{directs}=require('./solve.cjs');
const probe=`const drive=${directs.toString()};
window.seasons={
 execute(kind,index,speed,lose=[]){
   prefs.speed=speed;
   if(kind==='retry')dispatch('retry');
   else if(kind==='again')dispatch('again');
   else startRun(kind,index);
   cancelAnimationFrame(frameId);
   let rounds=[],seen=new Set(),time=0,log=[],miss=null,health=running.lives;
   const line=running.list.map(e=>e.id);
   let g,act;
   for(let j=0;j<350000&&running;j++){
     if(g!==running.g){
       g=running.g;act=drive(g,input);
       rounds.push([g.id,running.speed,running.pace,g.dur/running.speed,running.music]);seen.add(g.id);
       renderNow()
     }
     if(phase==='play'&&kind==='quick'&&lose.includes(running.index))resolveGame(false,'测试失误');
     if(phase==='play'&&!lose.includes(running.index)&&!lose.includes(-1))act(1/60);
     if(phase==='reveal'&&running.time===0)log.push([g.id,running.won,running.note]);
     advance(1/60);time+=1/60;
     if(running&&(j%65===0||phase==='reveal'&&running.time<.02))renderNow()
   }
   if(running)throw Error('stalled '+phase+' '+running.g.id);
   return {line,time,rounds,unique:seen.size,fails:lastRun.bad,clears:lastRun.clears,points:lastRun.points,
     chain:lastRun.chain,defeated:lastRun.defeated,depth:scores.depth,combo:lastRun.combo,health:lastRun.lives,shields:health,record:scores.best,state:page,panel:panel.textContent.trim().slice(-175),
     caption:scene.querySelector('.bigName')?.textContent,done:clearedCount(),bossCount:bossCount(),wins:scores.wins,
     channels:Object.keys(scores.rounds).length}
 },
 init(seed){Math.random=randGen(seed);return [Object.keys(pics).length,episodes.length,bosses.length]},
 music(){return mixer.check()}
};`;
async function main(){
 await open(async(page,shot,click,resize,errors)=>{
   await click('settings');await click('preview');await click('home');
   await page.waitForFunction(()=>window.seasons.music()[2].length===6);
   const counts=await page.evaluate(()=>window.seasons.init(281840));
   assert.deepEqual(counts,[140,300,12]);
   async function run(...params){let r=await page.evaluate(p=>window.seasons.execute(...p),params);assert.equal(r.state,'end');return r}
   let z=await run('channel',0,1,[-1]);assert.equal(z.health,0);assert.equal(z.fails.length,4);assert.equal(z.rounds.length,4);
   assert.equal(z.channels,0);assert.equal(z.wins,0);await shot('badRound');
   z=await run('retry',0,1);assert.equal(z.clears,4);assert.equal(z.channels,0);assert.equal(z.wins,0);assert(z.rounds.every(row=>row[1]===.85));
   z=await run('channel',0,1,[25]);assert.equal(z.fails[0],300);assert.equal(z.channels,0);assert.equal(z.health,3);assert.equal(z.wins,0);
   z=await run('retry',0,1);assert.deepEqual(z.line,[300]);assert.equal(z.clears,1);assert.equal(z.channels,0);
   z=await run('try',0,1,[1,2]);assert.equal(z.health,4);assert.equal(z.clears,2);assert.equal(z.wins,0);
   z=await run('again',0,1);assert.equal(z.clears,4);assert.equal(z.wins,0);assert.equal(z.channels,0);
   let coverage=new Set(),allTime=0;
   for(let i=0;i<12;i++){
      let rate=[1,.73,1.2][i%3];
      let result=await run('channel',i,rate);
      assert.deepEqual(result.fails,[]);assert.equal(result.rounds.length,26);
      assert.equal(result.unique,26);assert.equal(result.line[25],300+i);
      assert.equal(result.rounds[24][1],1.26*rate);assert.equal(result.rounds[25][1],rate);
      assert.equal(result.clears,26);assert.equal(result.health,4);assert.equal(result.wins,i+1);
      assert.equal(result.channels,i+1);result.line.forEach(k=>coverage.add(k));
      allTime+=result.time;
      console.log('channel',i+1,rate,result.clears,Math.round(result.time*10)/10+'s',result.caption);
      if(i===11){assert.equal(result.caption,'全台制霸！');await shot('allbeat')}
   }
   assert.equal(coverage.size,312);
   for(let i=0;i<5;i++){
      const speed=[1,.73,1.2][i%3],misses=i===0?[1,10,21,24]:i===1?[0,1,2,3]:i===2?[10,21,32,43]:i===3?[9,11,40,63]:[10,102,329,672];
      let r=await run('quick',-1,speed,misses);
      assert.equal(r.rounds.length,misses.at(-1)+1);assert.equal(r.health,0);
      assert.equal(r.clears,r.rounds.length-4);assert.equal(r.wins,12);
      assert.equal(r.fails.length,4);assert(r.record>=r.points);assert(r.depth>=r.clears);assert.equal(r.done,300);assert.equal(r.bossCount,12);
      const shorts=[],boss=[],times=[Infinity,Infinity];
      for(const [n,[id,scale,pace,time,music]] of r.rounds.entries()){
        const b=id>=300?1:0;assert.equal(b,Number(n%11===10));
        assert(n?pace>r.rounds[n-1][2]:pace===speed);assert(pace<2);assert.equal(music,pace);
        assert(Math.abs(time*pace-(b?32:8))<1e-8);assert(time<times[b]);times[b]=time;
        (b?boss:shorts).push(id)
      }
      for(let j=0;j<shorts.length;j+=300){let part=shorts.slice(j,j+300);assert.equal(new Set(part).size,part.length)}
      for(let j=0;j<boss.length;j+=12){let part=boss.slice(j,j+12);assert.equal(new Set(part).size,part.length)}
      assert(boss.every((v,j)=>j===0||boss[j-1]!==v));
      assert.equal(r.defeated,boss.length-misses.filter(j=>j%11===10).length);
      for(let j=0;j<shorts.length;j+=10){let part=shorts.slice(j,j+10);assert.equal(new Set(part.map(k=>Math.floor(k/25))).size,part.length)}
      console.log('Endless',i+1,r.rounds.length,'stages',r.defeated,'boss wins',r.clears,'cleared',r.rounds.at(-1)[2].toFixed(3)+'x');
      if(i===0){await shot('quickend');const saved=r.record;const review=await run('retry',0,1);assert.equal(review.record,saved);assert.equal(review.clears,4)}
      if(i===4)await shot('marathon')
   }
   await page.reload();await page.waitForSelector('[data-act="library"]');
   assert.equal(await page.locator('.albumBtn .num').textContent(),'300 / 300');
   await click('bosses');await shot('bossWins');assert.equal(await page.locator('.tile .tick').count(),12);
   await click('home');await click('channels');await shot('allseasons');assert.equal(await page.locator('.tile .tick').count(),12);
   await click('home');await click('library');await click('filter:1');assert.equal(await page.locator('.lineGame').count(),0);await shot('allclear');
   console.log('Passed 12 campaigns, 5 endless sessions, drill, fail, retry, boss loss, reload, catalogue, audio. Coverage',coverage.size,Math.round(allTime),'simulated seconds.')
 },{probe,width:1536,height:432})
}
main().catch(e=>{console.error(e);process.exitCode=1})

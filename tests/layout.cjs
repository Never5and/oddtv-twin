// Measure rendered controls and hit testing, including the shortest title strip.
const open=require('./session.cjs'),assert=require('node:assert/strict');
const probe=`window.fitQA=(gap,full,swap)=>{
 prefs.controlSide=swap?'left':'right';prefs.stackSwapped=swap;prefs.gap=gap;prefs.mild=true;layout();
 const faults=[],record={controls:0,books:0,min:1e9,clues:0,misses:0};
 const bound=control.getBoundingClientRect();
 function check(tag){
   let buttons=[...panel.querySelectorAll('button,input'),...overlay.querySelectorAll('button,input')];
   for(let el of buttons){
      const r=el.getBoundingClientRect(),s=el.getAttribute('data-act')||el.name;
      if(!r.width||!r.height||getComputedStyle(el).visibility==='hidden')continue;
      record.controls++;
      if(el.classList.contains('btn')||el.classList.contains('tile'))record.min=Math.min(record.min,Math.round(r.height));
      if(r.left<bound.left-.9||r.top<bound.top-.9||r.right>bound.right+.9||r.bottom>bound.bottom+.9)faults.push([tag,s,'out of panel']);
      if(el.scrollWidth>el.clientWidth+4||el.scrollHeight>el.clientHeight+4)faults.push([tag,s,'clipped',el.clientWidth,el.scrollWidth,el.clientHeight,el.scrollHeight]);
      const hit=document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5);
      if(!el.contains(hit)&&!el.disabled){faults.push([tag,s,'obscured',hit?.className]);record.misses++}
   }
   const sheet=panel.firstElementChild;
   if(sheet&&sheet.scrollHeight>sheet.clientHeight+9)faults.push([tag,'sheet exceeds height',sheet.clientHeight,sheet.scrollHeight])
   const blurb=scene.querySelector('.blurb');
   if(blurb&&blurb.getBoundingClientRect().bottom>screenEl.getBoundingClientRect().bottom+1)faults.push([tag,'blurb']);
 }
 home();check('home');scores.depth=12345;home();check('record');settings();check('settings');help();check('help');
 choose('channels');check('channels');choose('bosses');check('bosses');
 numbersPage();check('number-start');updateNumber(3);updateNumber(0);updateNumber(0);check('number-match');
 updateNumber(-1);updateNumber(1);check('number-miss');
 const n=full?12:1;
 for(let c=0;c<n;c++)for(let k=0;k<5;k++){where.folder=c;where.row=k;where.filter=0;library();record.books++;check('lib-'+c+'-'+k)}
 startRun('channel',9);cancelAnimationFrame(frameId);check('intro');beginPlay();check('game');
 const max=episodes.concat(bosses).sort((a,b)=>b.tip.length-a.tip.length)[0];
 for(let g of (full?episodes.concat(bosses):[max])){
   refreshClues(g);record.clues++;
   let b=$('clue').getBoundingClientRect(),key=overlay.querySelector('.disc').getBoundingClientRect();
   if(b.right>key.left+.5||b.top<bound.top-1||b.bottom>bound.bottom)faults.push(['clue',g.id,b.right-key.left]);
   const shout=$('shout');if(shout.scrollWidth>shout.clientWidth+4)faults.push(['call',g.id])
 }
 pauseGame();check('pause');returnMenu();
 startRun('solo',max.id);cancelAnimationFrame(frameId);beginPlay();resolveGame(false,'时间到！');wrapUp();check('end');
 startRun('quick',-1);cancelAnimationFrame(frameId);
 Object.assign(running,{index:4399,clears:4396,points:1234567,chain:1202,bad:[300,307,310],defeated:396});
 enterRound();beginPlay();check('marathon');pauseGame(true);check('paused marathon');
 scores.best=1234567;wrapUp();check('settle');
 home();
 return {record,faults:faults.slice(0,7),length:faults.length}
};`;
open(async(page,shot,click,resize)=>{
 const sizes=[[1920,540],[1536,864],[375,812],[1280,480],[2880,810],[1024,768],[1366,744],[6144,1728],[844,390],[390,844],[2160,705],[1440,900],[812,375],[1280,720]];
 let faults=0,totals={controls:0,clues:0,books:0,misses:0};
 for(let [i,dim] of sizes.entries()){
   let [w,h]=dim;await resize(w,h);
   for(let gap of (i<4?[0,5]:[0]))for(const swap of [false,true]){
      let r=await page.evaluate(([g,f,s])=>window.fitQA(g,f,s),[gap,i<4,swap]);
      for(let k of Object.keys(totals))totals[k]+=r.record[k];
      console.log(w,h,gap,swap,r.record.min,r.length,r.faults.slice(0,3));faults+=r.length
   }
 }
 console.log('totals',totals);
 if(faults&&!process.argv.includes('report'))throw Error(faults+' layout issues')
},{probe,width:1920,height:540})

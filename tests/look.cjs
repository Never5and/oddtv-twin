const open=require('./session.cjs');
const probe=`
window.look={
 start(id){startRun(id>=300?'boss':'solo',id>=300?id-300:id);cancelAnimationFrame(frameId);beginPlay();advance(.32);renderNow()},
 state(){return [phase,page,running?.g.mode,mixer.check()]},
 draw(){renderNow()}
};`;
open(async(p,shot,click,size)=>{
 await click('library');await shot('book');
 await click('home');await size(1920,540);
 await click('library');await shot('bookwide');
 await p.evaluate(()=>document.fonts.ready);
 const ids=process.argv.slice(2).map(Number);
 for(let [j,id] of ids.entries()){
    if(j===Math.round(ids.length/2))await size(1376,818);
    await p.evaluate(id=>window.look.start(id),id);await shot('game'+id,75)
 }
 console.log(await p.evaluate(()=>window.look.state()))
},{probe})

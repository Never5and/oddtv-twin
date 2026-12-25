const open=require('./session.cjs'),{directs}=require('./solve.cjs'),fs=require('node:fs'),{lib}=require('../env.cjs');
const sharp=lib('sharp');
const injection=`
window.runSheet=async function(ids,rate=1,doPlay=true){
 const bot=${directs.toString()};
 const errors=[],results=[],sample=[];
 await Promise.all(Object.values(pics).map(x=>x.decode()));
 let sheet=document.createElement('canvas');sheet.width=1920;sheet.height=1350;
 let c=sheet.getContext('2d');
 let j=0;
 function grab(g){
   const x=j%3*640,y=Math.floor(j/3)*225;
   c.drawImage(mainCanvas,0,0,mainCanvas.width,mainCanvas.height,x,y+20,319,180);
   c.drawImage(padCanvas,0,0,padCanvas.width,padCanvas.height,x+321,y+20,319,180);
   c.fillStyle='#181326';c.fillRect(x,y,640,20);
   c.fillStyle='#fff';c.textBaseline='middle';c.font='bold 13px sans-serif';
   c.fillText(g.id+' '+g.mode+'  '+g.call+'    '+g.tip,x+9,y+10,616)
   j++;
 }
 for(let id of ids){
   try{
    startRun(id>=300?'boss':'solo',id>=300?id-300:id);cancelAnimationFrame(frameId);beginPlay();
    const g=running.g;
    if(g.id!==id)throw Error('bad level');
    let act=bot(g,input);running.speed=rate;
    renderNow();
    if(!doPlay){advance(.41);renderNow();grab(g);continue}
    let grabbed=false;
    for(let k=0;k<5000&&phase==='play';k++){
       act(1/60);advance(1/60);
       if(k%9===0||phase!=='play')renderNow();
       if(!grabbed&&k>=9&&!window.gags){grab(g);grabbed=true}
    }
    if(window.gags){advance(.61);renderNow()}if(!grabbed)grab(g);
    if(!running.won)errors.push([id,g.mode,running.note]);
    results.push([id,Math.round(g.t*100),g.dur]);
    renderNow()
   }catch(err){errors.push([id,err.message,err.stack?.slice(0,290)])}
 }
 return {errors,results,img:sheet.toDataURL('image/jpeg',.86)}
}`;
const boss=process.argv.includes('boss'),first=Number(process.env.FIRST)||(boss?300:0),last=Number(process.env.LAST)||(boss?312:300);
const dir=process.env.SHEET_PATH||'qa/checks';
const part=process.argv.includes('partial'), rate=Number(process.env.RATE||1),play=!process.argv.includes('stills');
fs.mkdirSync(dir,{recursive:true});
open(async(p,shot,click,size)=>{
 let errors=[],times=[];if(process.argv.includes('gags'))await p.evaluate(()=>{window.gags=true});
 for(let i=first;i<last;i+=18){
  const ids=Array.from({length:Math.min(18,last-i)},(_,j)=>j+i);
  let r=await p.evaluate(([ids,r,t])=>window.runSheet(ids,r,t),[ids,rate,play]);
  fs.writeFileSync(dir+'/set'+i+'.jpg',Buffer.from(r.img.split(',')[1],'base64'));
  errors.push(...r.errors);times.push(...r.results);
  console.log(i,r.results.length,r.errors.slice(0,3))
 }
 console.log('total',times.length,'failures',errors.length);
 fs.writeFileSync(dir+'/times'+first+'.json',JSON.stringify({errors,times}));
 if(errors.length&&!part)throw Error('Visual simulation failures.')
},{width:1280,height:360,probe:injection})

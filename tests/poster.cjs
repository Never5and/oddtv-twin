// Gameplay plate captured from six individual catalogue and boss sessions.
const open=require('./session.cjs'),{directs}=require('./solve.cjs'),{lib}=require('../env.cjs');
const fs=require('node:fs'),sharp=lib('sharp');
const probe=`
Math.random=randGen(20260220);
const helper=${directs.toString()};
window.episodeStill=async function(id,frames,moveToBoss=false){
 startRun(id>=300?'boss':'solo',id>=300?id-300:id);
 cancelAnimationFrame(frameId);beginPlay();
 const g=running.g,act=helper(g,input);
 const frame=()=>advance(1/60);
 if(moveToBoss)for(let i=0;i<600&&g.stage<2;i++){act(1/60);frame()}
 for(let i=0;i<frames;i++){
    if(id===65||id===311||(id===0&&i<34))act(1/60);
    frame()
 }
 if(id===254){input('down',309,222,1);input('move',487,139,1)}
 if(phase!=='play'||moveToBoss&&g.stage!==2)throw Error('wrong stage');
 renderNow()
};`;
open(async(p,shot)=>{
 await p.evaluate(()=>Promise.all(Object.values(document.images).map(img=>img.decode())));
 await shot('panorama',300);
 const chosen=[[281,28],[6,33],[168,31],[212,28],[65,49],[311,24,true]];
 const width=1920,height=540,seam=12,parts=[];
 for(let [i,q] of chosen.entries()){
    await p.evaluate(params=>window.episodeStill(...params),q);await shot('plate-'+i,70);
    parts.push({input:fs.readFileSync('qa/plate-'+i+'.png'),left:0,top:i*(height+seam)})
 }
 await sharp({create:{width,height:chosen.length*(height+seam)-seam,channels:3,background:'#171427'}})
   .composite(parts).jpeg({quality:96,chromaSubsampling:'4:4:4'}).toFile('qa/screens.jpg')
},{width:1920,height:540,probe});

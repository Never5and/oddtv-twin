const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),open=require('./session.cjs');
const {directs}=require('./solve.cjs');
const link=fs.readFileSync('lan/link.js','utf8')
 .replace('\n connect()\n','\n relay.pack=packet;relay.ack=()=>{sent=log.length};relay.replay=display;\n');
const code=`
relay.role=location.hash==='#display'?'right':'left';
prefs.mild=true;layout();home();
${link}
;const drive=${directs.toString()};
Math.random=randGen(98166);
const thumb=document.createElement('canvas');
thumb.width=71;thumb.height=39;
const small=thumb.getContext('2d',{willReadFrequently:true});
function replaySnapshot(){
   let id=relay.role;relay.role='left';
   let ctx0=decks[0].cc, trace=[];
   const tag=a=>typeof a==='object'&&a?(Object.keys(pics).find(k=>pics[k]===a)||['canvas',a.width,a.height]):a;
   decks[0].cc=new Proxy(ctx0,{
     set(target,name,value){trace.push(name,value);target[name]=value;return true},
     get(target,name){
       const value=target[name];if(typeof value!=='function')return value;
       return (...args)=>{trace.push(name,...args.map(tag));return value.apply(target,args)}
     }
   });
   renderNow();relay.role=id;decks[0].cc=ctx0;
   small.drawImage(mainCanvas,0,0,71,39);
   const data=small.getImageData(0,0,71,39).data;
   let sum=0;
   for(let i=0;i<data.length;i+=4)sum+=(i+33)*(data[i]+data[i+1]*.5+data[i+2]*.25);
   return [running.g.id,running.g.t,running.g.stage||0,phase,sum,JSON.stringify(trace)]
}
window.framesQA={
 send(ids){
   const sets=[];
   for(let id of ids){
     prefs.speed=[.73,1.2,1][id%3];startRun(id>=300?'boss':'solo',id>=300?id-300:id);
     cancelAnimationFrame(frameId);
     const send=()=>{
        let data=relay.pack();sets.push({data,snapshot:replaySnapshot()});relay.ack()
     };
     send();beginPlay();
     const act=drive(running.g,input);
     for(let i=0;phase==='play'&&i<4600;i++){
       act(1/60);advance(1/60);
       if(i%31===12&&phase==='play')send()
     }
     if(!running.won)throw Error('Input sequence failed '+id);
     advance(.43);send()
   }
   return sets
 },
 read(records){
   let errors=[];
   for(const {data,snapshot} of records){
     relay.replay(data);
     let result=replaySnapshot();
     if(result.some((x,i)=>i===4?Math.abs(x-snapshot[i])/snapshot[i]>.0015:x!==snapshot[i])){
       const pass=result[5]===snapshot[5];errors.push([snapshot.slice(0,5).concat(pass),result.slice(0,5).concat(pass)])
     }
   }
   return errors
 }
};`;
open(async(p)=>{
 let shadow=await p.context().browser().newPage({viewport:{width:860,height:440}});
 shadow.on('pageerror',e=>{throw e});
 await shadow.setViewportSize({width:860,height:440});await shadow.goto(p.url()+'#display',{waitUntil:'load'});
 await shadow.reload({waitUntil:'load'});
 await Promise.all([p,shadow].map(d=>d.evaluate(()=>Promise.all([...document.images].map(im=>im.decode())))));
 let errors=[],frames=0;
 for(let i=0;i<312;i+=12){
    const res=await p.evaluate(n=>window.framesQA.send(Array.from({length:12},(_,j)=>n+j)),i);
    const err=await shadow.evaluate(t=>window.framesQA.read(t),res);
    errors.push(...err);frames+=res.length;
 }
 console.log('Round-trip rendering:',frames,'checkpoints across 312 games.',errors.length,'mismatches',errors.slice(0,2));
 if(errors.length){
  const relatives=errors.map(e=>[Math.abs(e[0][4]-e[1][4])/e[0][4],e[0].slice(0,4),e[1].slice(0,4)]).sort((a,b)=>b[0]-a[0]);
  console.log('logic differences',errors.filter(([a,b])=>a.slice(0,4).some((v,j)=>v!==b[j])).length,'visual',relatives.slice(0,8));
  throw Error('Replay differences')}
},{probe:code,width:860,height:440})

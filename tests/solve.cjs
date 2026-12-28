// All assists in this file drive the same public pointer handlers as a finger or mouse.
// Read-only positions report the expected targets, never write to game state.
const fs=require('node:fs'),path=require('node:path'),{root}=require('../env.cjs');
process.chdir(root);
function model(){
 const read=n=>fs.readFileSync('src/'+n+'.js','utf8');
 const app=read('app'),section=(start,end)=>app.slice(app.indexOf(start),app.indexOf(end,app.indexOf(start)+start.length));
 const stage=section('function makeGame','function hearts'),controls=section('function dropTouch','for(const type of');
 const pieces=['catalog','draw','studio','mechanics','touch','arcade','games','stunts','features','boss','rush'].filter(s=>fs.existsSync('src/'+s+'.js'));
 const code=['const ART={},relay={},prefs={mild:true},scores={done:{}},sfx=()=>{};let phase="play",running,touchId=null;const beginPlay=()=>{};',...pieces.map(read),stage,controls,
  'return {episodes,bosses,channels,locations,nouns,modes,makeGame,input,dropTouch,clockScale,makeCircuit,scores,set:g=>{running={g};touchId=null;phase="play"},end:()=>{phase="reveal"}};'].join('\n;');
 return new Function(code)();
}
function directs(g,issue){
 let time=0,down=false,events=[],next=.21,hold=false,angle=0;
 const fire=(type,x=400,y=220)=>{
   if(!Number.isFinite(x+y))throw Error('invalid touch position');
   if(type==='down'){if(down)issue('up',x,y,1);down=true}
   if(type==='up')down=false;
   issue(type,x,y,1)
 };
 function drag(points){
   if(!points?.length)return;
   const d=[['down',...points[0]]];
   for(let i=1;i<points.length;i++){
     const p=points[i-1],q=points[i],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/42);
     for(let k=1;k<=n;k++)d.push(['move',p[0]+(q[0]-p[0])*k/n,p[1]+(q[1]-p[1])*k/n])
   }
   d.push(['up',...points.at(-1)]);events=d
 }
 return function (dt){
    time+=dt;
    if(events.length){fire(...events.shift());if(!events.length)next=time+.11;return}
    if(time<next)return;
    let s=g.game.probe?.()||{};
    if(g.t<s.wait)return;
    if(s.track){fire(down?'move':'down',...s.track);return}
    if(s.spin){angle+=.135*s.spin;fire(down?'move':'down',400+130*Math.cos(angle),219+130*Math.sin(angle));return}
    if(s.hold){
      if(s.release&&down){fire('up');next=time+.12}
      else if(s.p&&!down&&!s.release){fire('down',...s.p)}
      else if(down&&s.p)fire('move',...s.p);
      return
    }
    if(down)fire('up');
    if(s.drag){drag(s.drag);return}
    if(s.dir){let [x,y]=s.dir;drag([[400-80*x,220-80*y],[400+80*x,220+80*y]]);return}
    if(s.p){fire('down',...s.p);fire('up',...s.p);next=time+.148}
 }
}
function run(model,d,seed,rate=1,bot=true,log=false){
 let end=null,game,seen=[],note;
 const done=(won,s)=>{if(end===null){end=won;model.end();note=s}};
 game=model.makeGame(d,seed,done);model.set(game);game.game.start?.();
 const raw=(...e)=>{if(log)seen.push([game.t.toFixed(2),...e.slice(0,3)]);model.input(...e)};
 const act=directs(game,raw);
 for(let j=0;j<5000&&end===null;j++){
   const dt=rate/60;game.age+=1/60;
   if(bot)act(dt/rate);
   if(end!==null)break;
   const frames=Math.ceil(dt*75);
   for(let i=0;i<frames&&end===null;i++){
     const step=Math.min(dt/frames,game.dur-game.t);game.t+=step;game.game.tick?.(step);
     if(end===null&&game.t>=game.dur-1e-7){game.game.timeout?.();if(end===null)game.fail('Timeout')}
   }
 }
 if(log)console.log(seen.slice(-45),game.game.probe?.(),note);
 return {end,elapsed:game.t,note}
}
module.exports={run,directs,model};
if(require.main===module){
 const m=model(),rows=[...m.episodes,...m.bosses].filter(Boolean);
 let fails={},idle=[],tests=0,skips=0,games=0;
 const rounds=Number(process.env.ROUNDS)||12,debug=process.argv[2]!==undefined;
 for(let d of rows){
  if(!m.modes[d.mode]){skips++;continue}
  if(debug&&d.id!==Number(process.argv[2]))continue;
  games++;if(run(m,d,85,1,false).end)idle.push(d.id);
  for(let k=0;k<(debug?1:rounds);k++){
    let seed=debug?Number(process.argv[3]||42):(k*298341+31923*d.id)%4294967296;
    let rate=debug?Number(process.argv[4]||1):[1,1.21,1.51,.73][k%4];tests++;
    let r;
    try{r=run(m,d,seed,rate,true,debug)}
    catch(e){console.log('Crash',d.id,d.mode);throw e}
    if(!r.end){
      let key=d.mode+':'+d.id+' '+d.title;
      if(!fails[key])fails[key]=[0,seed,rate,r.note];fails[key][0]++;
    }
  }
 }
 console.log({games,skips,tests,idle,fails});if(!process.env.PARTIAL&&(skips||Object.keys(fails).length))process.exitCode=1
}

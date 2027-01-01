const fs=require('node:fs'),path=require('node:path');
const {root,out,target}=require('./env.cjs');
process.chdir(root);
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'');

function withSelector(html,selector){
 if(!fs.existsSync(selector))return html;
 const shell=fs.readFileSync(selector,'utf8');
 if(!shell.includes('data-entry="'))return html;
 const encoded=JSON.stringify(html).replace(/</g,'\\u003c');
 const payload='<script type="application/json" id="n5-payload">'+encoded+'</script>';
 return shell.replace('data-entry=','data-packed data-entry=').replace('</body>',()=>payload+'\n</body>');
}
async function build(){
  fs.mkdirSync(out,{recursive:true});
  // Earlier art caches include the actors but no illustrated sets.
  const cache='qa/art.json';
  let art=fs.existsSync(cache)&&!process.argv.includes('--assets')?read(cache):'';
  if(art){
    const images=JSON.parse(art);
    if(!Array.from({length:24},(_,i)=>images['set'+i]).every(data=>data?.startsWith('data:image/webp;base64,')))art='';
  }
  if(!art){
    await require('./pack.cjs')();
    art=read(cache)
  }
  const sounds=Object.fromEntries(['tape','fx','kitchen','reef','orbit','cheer'].map(n=>[n,fs.readFileSync('assets/'+n+'.mp3').toString('base64')]));
  const pieces=['catalog','draw','studio','sound','mechanics','touch','arcade','games','stunts','features','boss','encore','rush','ui','app','screens','start'];
  const dev=path.resolve(out)===path.resolve(root,'qa');
  function readPart(name){
    const text=read('src/'+name+'.js');
    // Test controllers are declared as one property per line. They don't ship to players.
    if(dev)return text;
    return text.replace(/^([ \t]*)probe:\(\)=>.*?,(?=left:|[ \t]*$)/gm,'$1')
               .replace(',check:()=>[ac?.state,track,Object.keys(buf),tempo,theme?.playbackRate.value,held]','');
  }
  const data=pieces.slice(0,pieces.indexOf('ui')).map(readPart).join('\n;');
  if(!dev&&/\bprobe\b/.test(data))throw Error('Unexpected test hook in game');
  const spec=new Function('ART','AUDIO',data+'\nreturn {episodes,bosses,modes};')({},{});
  const rows=spec.episodes.concat(spec.bosses);
  if(spec.episodes.length!==300||spec.bosses.length!==12||rows.some((e,i)=>!e||e.id!==i||!spec.modes[e.mode])||
     new Set(rows.map(e=>e.title)).size!==312)throw Error('Check game numbering and rule registration');
  const code=pieces.map(name=>'\n// '+name+'\n'+readPart(name)).join('\n');
  new Function('ART','AUDIO',code);
  const html=read('src/frame.html')
      .replace('</head>',()=>'<script>\n'+read('src/controller.js')+'</script>\n<style>'+read('src/screens.css')+'</style>\n</head>')
      .replace('/* STYLE */',()=>read('src/skin.css'))
      .replace('/* ASSETS */',()=>'const ART='+art+', AUDIO='+JSON.stringify(sounds)+';')
      .replace('/* CODE */',()=>code);
  fs.writeFileSync(target,withSelector(html,path.join(root,'index.html')));
  console.log(path.basename(target),(Buffer.byteLength(html)/1048576).toFixed(2)+' MiB');
}
build().catch(e=>{console.error(e);process.exitCode=1});

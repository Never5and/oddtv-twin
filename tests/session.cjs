const {lib,root,target,chrome}=require('../env.cjs'),path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
process.chdir(root);
const {chromium}=lib('playwright');
const local=path.resolve('qa',path.basename(target));
async function openGame(cb,{width=1440,height=850,touch=true,dev=true,probe='',scale=1,transform=s=>s,...options}={}){
 let browser=await chromium.launch({executablePath:chrome,headless:true,args:['--disable-extensions','--disable-background-networking','--autoplay-policy=no-user-gesture-required','--mute-audio','--disable-sync','--no-first-run']});
 const errors=[];let temp=null;
 try{
   let page=await browser.newPage({hasTouch:touch,deviceScaleFactor:scale,viewport:{width,height},...options});
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,250));if(['warning','log'].includes(m.type()))console.log(m.text().slice(0,240))});
   page.on('pageerror',e=>{console.log('Page error',e.stack?.slice(0,500));errors.push(e.message)});
   page.on('crash',()=>errors.push('crash'));
   await page.route(/^https?:/,r=>{errors.push('Network request '+r.request().url().slice(0,60));r.abort()});
   let url=dev?local:target;
   if(probe){
       const html=transform(fs.readFileSync(url,'utf8'));
       url=temp=path.resolve('qa','probe-'+process.pid+'-'+Date.now()+'.html');
       fs.writeFileSync(url,html.replace('})();\n</script>',()=>probe+'\n})();\n</script>'))
   }
   await page.goto(pathToFileURL(url).href,{waitUntil:'load'});
   const shot=async(name,wait=230)=>{await page.waitForTimeout(wait);await page.screenshot({path:'qa/'+name+'.png',animations:'disabled'})};
   const click=(a)=>page.locator('[data-act="'+a+'"]').first().click({timeout:2500});
   const resize=(width,height)=>page.setViewportSize({width,height});
   await cb(page,shot,click,resize,errors);
   if(errors.length)throw Error(errors.slice(0,5).join('\n'));
 }finally{await browser.close();if(temp&&fs.existsSync(temp))fs.unlinkSync(temp)}
}
module.exports=openGame;
if(require.main===module)openGame(async(p,shot,click,size)=>{
 for (const [name,w,h] of [['home',1440,850],['panorama',1920,540],['mobile',410,890],['low',1120,748]]){
  await size(w,h);await shot(name)
 }
});

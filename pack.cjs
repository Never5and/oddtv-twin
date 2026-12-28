// Locate each separate sprite in the supplied transparent grid. All art stays at its native scale.
const {lib,root}=require('./env.cjs'),fs=require('node:fs'),path=require('node:path');
const sharp=lib('sharp');
const file=(p)=>path.join(root,p);
function findSprites(buf,w,h,cols,rows) {
  const groups=Array.from({length:cols*rows},()=>[]);
  const mark=new Uint8Array(w*h),stack=new Int32Array(w*h),positions=new Int32Array(w*h),owner=new Uint8Array(w*h);
  function add(idx,n){
    if(mark[idx]||buf[idx*4+3]<84)return n;
    mark[idx]=1;stack[n]=idx;return n+1;
  }
  for(let i=0;i<w*h;i++){
    if(mark[i]||buf[i*4+3]<84)continue;
    let n=add(i,0),x0=w,x1=0,y0=h,y1=0,a=0;
    while(n){
      const k=stack[--n],x=k%w,y=(k/w)|0;positions[a++]=k;
      if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;
      if(x>0)n=add(k-1,n);if(x<w-1)n=add(k+1,n);
      if(y>0)n=add(k-w,n);if(y<h-1)n=add(k+w,n);
    }
    if(a<100)continue;
    let col=Math.floor((x0+x1)/2*cols/w),row=Math.floor((y0+y1)/2*rows/h);
    groups[row*cols+col].push({x0,x1,y0,y1,a});
    for(let k=0;k<a;k++)owner[positions[k]]=row*cols+col+1;
  }
  return groups.map((set,i)=>{
    if(!set.length)throw Error('No sprite in cell '+i);
    let area=set.reduce((a,x)=>a+x.a,0);
    const xmin=Math.max(0,Math.min(...set.map(r=>r.x0))-2),xmax=Math.min(w-1,Math.max(...set.map(r=>r.x1))+2);
    const ymin=Math.max(0,Math.min(...set.map(r=>r.y0))-2),ymax=Math.min(h-1,Math.max(...set.map(r=>r.y1))+2);
    if(area<3000||(xmax-xmin)>w/cols*1.2||(ymax-ymin)>h/rows*1.2)console.log('Check bounds',i,set);
    return {left:xmin,top:ymin,width:xmax-xmin+1,height:ymax-ymin+1,owner}
  })
}
async function pack(){
  const data={};let total=0;
  async function add(name,base,cols=1,rows=1){
    let src=file('assets/'+name+'.png'),image=sharp(src);
    const {data:buf,info:{width:w,height:h}}=await image.clone().ensureAlpha().raw().toBuffer({resolveWithObject:true});
    const bounds=cols>1?findSprites(buf,w,h,cols,rows):[{left:0,top:0,width:w,height:h}];
    console.log(name,w,h,bounds.length);
    for(const [i,b] of bounds.entries()){
      const {owner,...bounds}=b;
      let sprite=image.clone().extract(bounds);
      if(owner){
        // Respect boundaries if the neighboring sprite runs into this rectangle.
        const rgba=await sprite.ensureAlpha().raw().toBuffer();
        for(let y=0;y<b.height;y++)for(let x=0;x<b.width;x++){
          const id=owner[(y+b.top)*w+x+b.left];
          if(id&&id!==i+1)rgba[4*(y*b.width+x)+3]=0;
        }
        sprite=sharp(rgba,{raw:{width:b.width,height:b.height,channels:4}});
      }
      const item=await sprite.webp({quality:90,effort:5,alphaQuality:91,smartSubsample:true}).toBuffer();
      total+=item.length;
      data[cols>1?base+i:base]='data:image/webp;base64,'+item.toString('base64');
    }
  }
  await add('hero','hero');await add('logo','logo');await add('heads',120,4,3);
  for(let i=0;i<6;i++)await add('atlas'+i,i*20,5,4);
  if(fs.existsSync(file('assets/menu.png')))await add('menu',132,3,2);
  // Each painted stage sheet holds four separate sets in reading order.
  for(let n=0;n<6;n++){
    const sheet=sharp(file('assets/sets'+n+'.png'));
    const {width,height}=await sheet.metadata();
    const w=Math.floor(width/2),h=Math.floor(height/2);
    for(let j=0;j<4;j++){
      const region={left:(j%2)*w+5,top:(j>>1)*h+6,width:w-10,height:h-12};
      const item=await sheet.clone().extract(region).webp({quality:81,effort:5,smartSubsample:true}).toBuffer();
      total+=item.length;
      data['set'+(4*n+j)]='data:image/webp;base64,'+item.toString('base64');
    }
  }
  const check=Object.keys(data).filter(k=>!isNaN(+k)).map((k,i)=>({input:Buffer.from(data[k].split(',')[1],'base64'),left:i%12*128,top:Math.floor(i/12)*128}));
  for (const layer of check) layer.input=await sharp(layer.input).resize(118,118,{fit:'contain',background:'#0000'}).png().toBuffer();
  fs.mkdirSync(file('qa'),{recursive:true});
  await sharp({create:{width:1536,height:Math.ceil(check.length/12)*128,channels:3,background:'#ffe58f'}}).composite(check).png().toFile(file('qa/all.png'));
  fs.writeFileSync(file('qa/art.json'),JSON.stringify(data));console.log(total,'bytes');
}
if(require.main===module)pack().catch(e=>{console.error(e);process.exitCode=1});
module.exports=pack;

// draw
const PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos,abs=Math.abs,hyp=Math.hypot;
const clamp=(x,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x)),lerp=(a,b,t)=>a+(b-a)*t;
const dist=(x,y,a,b)=>hyp(x-a,y-b);
const near=(x,y,a,b,r)=>dist(x,y,a,b)<=r;
const inside=(x,y,a,b,w,h)=>abs(x-a)<=w*.5&&abs(y-b)<=h*.5;
const ix=(n,f)=>Array.from({length:n},(_,i)=>f(i));
const cycle=(a,n)=>((a%n)+n)%n;
const pick=(list,r=Math.random)=>list[Math.floor(r()*list.length)];
function shuffled(list,rng=Math.random){
 let a=list.slice();for(let i=a.length-1;i>0;i--){let n=Math.floor(rng()*(i+1));[a[i],a[n]]=[a[n],a[i]]}return a
}
function randGen(seed){let n=seed|0;return ()=>{n=Math.imul(1664525,n)+1013904223|0;return (n>>>0)/4294967296}}
function distanceLine(x,y,a,b,c,d){
 let u=c-a,v=d-b,f=clamp(((x-a)*u+(y-b)*v)/(u*u+v*v||1));
 return dist(x,y,a+f*u,b+f*v)
}
const K='#181326',W='#fffcf2',Y='#ffda32',R='#ff5145',B='#51cffd',G='#a6f34c',P='#ff8bc4',L='#b9a1ff',T='#37e1ca';
const inks=[R,Y,T,L,G,P,B,W];
const fonts='"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
const pics={},blacks={};
for(const [i,url] of Object.entries(ART)){let im=new Image();im.src=url;pics[i]=im}
let ctx,scale=1,viewW=0,viewH=0,vx=0,vy=0,padX=0,padY=0,mainX=0,mainY=0,dpr=1;
const decks=[];
function pen(c=K,l=5){ctx.strokeStyle=c;ctx.lineWidth=l;ctx.lineCap='round';ctx.lineJoin='round'}
function paint(f,edge=K,line=5){if(f){ctx.fillStyle=f;ctx.fill()}if(edge&&line>0){pen(edge,line);ctx.stroke()}}
function box(x,y,w,h,f=W,edge=K,l=5,rad=18){
 let r=Math.min(Math.max(rad,0),w/2,h/2);if(w<=0||h<=0)return;
 x-=w/2;y-=h/2;
 ctx.beginPath();
 if(ctx.roundRect)ctx.roundRect(x,y,w,h,r);
 else{ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
 paint(f,edge,l)
}
function oval(x,y,rx,ry,f=W,edge=K,l=5,a=0){
 ctx.beginPath();ctx.ellipse(x,y,Math.max(.01,rx),Math.max(.01,ry),a,0,TAU);paint(f,edge,l)
}
function circ(x,y,r,f=W,edge=K,l=5){oval(x,y,r,r,f,edge,l)}
function poly(pts,f=W,edge=K,l=5,closed=true){
 if(!pts.length)return;ctx.beginPath();ctx.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)ctx.lineTo(...pts[j]);if(closed)ctx.closePath();paint(f,edge,l)
}
function line(x,y,u,v,c=K,l=5){poly([[x,y],[u,v]],null,c,l,false)}
function chain(pts,c=K,l=5,dash=false){
 if(dash)ctx.setLineDash([12,13]);poly(pts,null,c,l,false);if(dash)ctx.setLineDash([])
}
function arc(x,y,r,a,b,c=K,l=6){
 ctx.beginPath();ctx.arc(x,y,r,a,b);pen(c,l);ctx.stroke()
}
function local(x,y,a,fn,sx=1,sy=sx){
 ctx.save();ctx.translate(x,y);if(a)ctx.rotate(a);if(sx!==1||sy!==1)ctx.scale(sx,sy);fn();ctx.restore()
}
function fade(alpha,fn){let old=ctx.globalAlpha;ctx.globalAlpha*=clamp(alpha);fn();ctx.globalAlpha=old}
function label(t,x,y,s=38,f=K,outline=null,l=6,w=750,weight=950){
 ctx.font=weight+' '+s+'px '+fonts;ctx.textAlign='center';ctx.textBaseline='middle';
 if(outline){pen(outline,l);ctx.strokeText(t,x,y,w)}
 ctx.fillStyle=f;ctx.fillText(t,x,y,w)
}
function word(t,x,y,s=43,f=W,w=720){
 label(t,x,y+s*.07,s,K,K,s*.2,w);label(t,x,y,s,f,K,s*.18,w)
}
function sprite(id,x,y,size,a=0,flip=false,shadow=false){
 const im=typeof id==='object'?id:pics[id];if(!im||!im.width||size<=0)return;
 const k=size/Math.max(im.width,im.height),w=k*im.width,h=k*im.height;
 if(shadow)oval(x,y+h*.47,w*.39,Math.min(18,h*.083),'#2117322c',null);
 if(a||flip)local(x,y,a,()=>ctx.drawImage(im,-w*.5,-h*.5,w,h),flip?-1:1,1);
 else ctx.drawImage(im,x-w*.5,y-h*.5,w,h)
}
function silhouette(id,x,y,size,a=0){
 if(!blacks[id]){
   let s=document.createElement('canvas'),p=pics[id];if(!p?.width)return;
   s.width=p.width;s.height=p.height;let cc=s.getContext('2d');
   cc.drawImage(p,0,0);cc.globalCompositeOperation='source-in';cc.fillStyle=K;cc.fillRect(0,0,s.width,s.height);
   blacks[id]=s
 }
 sprite(blacks[id],x,y,size,a)
}
function star(x,y,r,c=Y,rot=-PI/2,points=5,edge=K,lineW=4,k=.5){
 poly(ix(points*2,i=>[x+cos(i*PI/points+rot)*r*(i%2?k:1),y+sin(i*PI/points+rot)*r*(i%2?k:1)]),c,edge,lineW)
}
function sparks(x,y,r,t,n=7){
 for(let i=0;i<n;i++){
   let a=i*TAU/n+t*.35,rr=r*(1+.1*sin(i*3+t*4));
   star(x+cos(a)*rr,y+sin(a)*rr*.75,13+7*(1+sin(t*4+i)),i%2?Y:W,a,4,K,3,.35)
 }
}
function arrow(x,y,u,v,color=Y,size=28){
 const a=Math.atan2(v-y,u-x),len=dist(x,y,u,v);
 local(x,y,a,()=>{
  const z=Math.min(size,len*.42);
  poly([[0,-z*.39],[len-z,-z*.39],[len-z,-z],[len,0],[len-z,z],[len-z,z*.39],[0,z*.39]],color,K,4)
 })
}
function dash(x,y,u,v,col=K,l=5){
 ctx.setLineDash([10,14]);line(x,y,u,v,col,l);ctx.setLineDash([])
}
function check(x,y,r=27){
 circ(x,y,r,G,K,4);chain([[x-r*.53,y],[x-r*.12,y+r*.38],[x+r*.52,y-r*.4]],K,Math.max(4,r*.23))
}
function cross(x,y,r=27){
 circ(x,y,r,R,K,4);for(let a of [-1,1])line(x-r*.39,y+a*r*.39,x+r*.39,y-a*r*.39,W,6)
}
function card(x,y,w,h,c=W,pressed=false,r=23){
 let z=pressed?3:8;
 box(x,y+z,w,h,K,K,5,r);box(x,y,w,h,c,K,5,r);
 if(!pressed)box(x,y-h*.5+7,w-r*1.6,4,'#ffffff70',null)
}
function keyCap(t,x,y,w=240,h=100,f=Y,s=42,on=false){
 card(x,y,w,h,f,on,Math.min(h/2,30));label(t,x,y,s,K,null,0,w-22)
}
function chip(t,x,y,w=168,s=27,c=K,ink=W){
 box(x,y,w,s*1.7,c,K,3,s);label(t,x,y,s,ink,null,0,w-15)
}
function bar(x,y,w,n,c=G,h=28){
 n=clamp(n);box(x,y,w,h,W,K,5,h/2);
 if(n>0)box(x-w/2+4+(w-8)*n/2,y,(w-8)*n,h-8,c,null,0,h/2);
}
function iconKey(id,x,y,w=156,h=158,c=W,pressed=false){
 card(x,y,w,h,c,pressed);sprite(id,x,y,Math.min(w,h)*.77)
}
function dial(x,y,r,progress=0,fg=T){
 circ(x,y,r,W,K,6);circ(x,y,r-12,'#fff4cb',null);
 if(progress>0)arc(x,y,r-11,-PI/2,-PI/2+clamp(progress)*TAU,fg,14)
}
function padBig(g,id,text,color=Y,p=0){
 let on=!!g.press;
 oval(400,364,174,26,'#21132c28',null);
 circ(400,210,155,K,K,7);circ(400,202+(on?8:0),155,color,K,7);
 arc(400,203+(on?8:0),140,3.82,5.12,'#ffffff88',8);
 if(p>0)arc(400,204,166,-PI/2,-PI/2+clamp(p)*TAU,G,12);
 sprite(id,400,196+(on?10:0),on?191:211,0);
 if(text)chip(text,400,378,Math.max(155,Math.min(510,text.length*34+58)),31);
}
function portrait(g,id=g.a,caption='',size=284,extra=-1){
 let t=g.t;const y=caption?191:214;
 oval(400,y+size*.47,size*.48,20,'#110d331d',null);sparks(400,y,size*.74,t,7);
 sprite(id,400,y+sin(t*4)*8,size,sin(t*2)*.07);
 if(extra>=0)sprite(extra,558,262,127,-.18,true);
 if(caption)chip(caption,400,388,Math.min(725,Math.max(199,caption.length*32+70)),31)
}
function rowPos(n,y=223,space=690){
 return ix(n,i=>[400+space*((i+.5)/n-.5),y])
}
function gridPos(n=6,cols=3,w=700,h=400){
 let rows=Math.ceil(n/cols);
 return ix(n,i=>[400+w*((i%cols+.5)/cols-.5),218+h*((Math.floor(i/cols)+.5)/rows-.5)])
}
function which(points,x,y,w=152,h=152){return points.findIndex(([a,b])=>inside(x,y,a,b,w,h))}
function counter(i,n,x=400,y=388){chip(i+' / '+n,x,y,145,31)}
function flashTap(g,x,y,id,score=1){
 g.puff(x,y,id);sfx('hit',1+Math.min(10,score)*.045,.75)
}
function scenery(g,right=false){
 const c=story(g.d),theme=g.ch,rand=randGen(g.id*89+12);
 let base=right?c[5]:c[4];
 const left=vx-3,top=vy-3,w=800-2*left,h=440-2*top,bottom=top+h;
 ctx.fillStyle=base;ctx.fillRect(left,top,w,h);
 // Printed paper, a different plate for each channel.
 if(right){
    fade(.077,()=>{
     for(let x=left;x<left+w;x+=27)for(let y=top;y<top+h;y+=27)circ(x,y,3.5,c[3],null)
    });
    fade(.14,()=>{
      for(let x of [left+26,left+w-26])for(let y of [top+26,bottom-26]){
       let i=x>400?-1:1,j=y>220?-1:1;
       chain([[x+28*i,y],[x,y],[x,y+j*28]],c[3],6)
      }
    });return
 }
 const beams=(n=18)=>{for(let i=0;i<n;i++){
   let a=TAU*(i+.07)/n;
   poly([[400,215],[400+cos(a)*2200,215+sin(a)*2200],[400+cos(a+2.4/n)*2200,215+sin(a+2.4/n)*2200]],'#fff8d336',null)
 }};
 if(g.d.boss||[0,4,6,10,11].includes(theme))beams(g.d.boss?23:16);
 switch(theme){
 case 0:
   fade(.13,()=>{for(let x=left;x<w+left;x+=76)for(let y=bottom-162;y<bottom+30;y+=76)if((Math.round((x-left+y-bottom+162)/76)%2)===0)box(x,y,76,76,c[3],null,0,0)});
   box(400,bottom-5,w,40,'#ff9d37',null);break;
 case 1:
   fade(.19,()=>{for(let i=left+70;i<w+left+140;i+=175){box(i,155,151,770,W,c[3],9,0);for(let y=top;y<bottom;y+=38)line(i-72,y,i+72,y,c[3],5)}});break;
 case 2:
   fade(.36,()=>{for(let i=0;i<38;i++){let x=left+rand()*w,y=top+rand()*h,r=rand()*32+7;circ(x,y,r,null,W,4);arc(x,y,r*.72,3.94,4.66,W,3)}
    for(let i=0;i<w+130;i+=56)oval(i+left,bottom+12,70,92*rand()+58,'#109fc0',null)
   });break;
 case 3:
   fade(.22,()=>{for(let i=0;i<24;i++){let x=left+rand()*w,y=top+rand()*h;chain([[x-105,y-63],[x-48,y-63],[x,y-15],[x,y]],c[3],4);circ(x,y,8,base,c[3],4)}});break;
 case 4:case 9:
   if(theme===9)for(let i=0;i<15;i++)oval(rand()*w+left,bottom+rand()*50,145,130*rand()+70,'#eee4ff55',null);
   for(let j=0;j<48;j++)star(rand()*w+left,rand()*h+top,5+rand()*19,j%5?'#fffae599':'#fff532b5',PI/2,4,null,0,.29);
   fade(.33,()=>sprite(40,left+w*.86,60,132,-.3));break;
 case 5:
   fade(.27,()=>{for(let x=400-w;x<400+w;x+=73){line(x,top,x,bottom,W,8)}
   for(let y=220-h;y<220+h;y+=73)line(left,y,left+w,y,W,8);
   for(let i=0;i<w;i+=67)oval(i+left,bottom+14,81,68*rand()+35,W,null)});break;
 case 6:
   fade(.29,()=>{box(400,bottom-6,w,h*.43,'#ef603d',null);for(let i=0;i<14;i++)line(400,245,left-300+i*(w+600)/13,bottom,W,9);
    for(let i=0;i<w;i+=40)poly([[left+i,top],[left+i+36,top],[left+i+18,top+91]],inks[i%7],null)
   });break;
 case 7:case 10:
   fade(.38,()=>{for(let i=0;i<12;i++)oval(left+rand()*w,bottom+42,141,rand()*132+61,c[3],null);
    for(let i=0;i<10;i++){let x=left+rand()*w,y=top+rand()*h*.48;oval(x,y,97,21,W,null);circ(x-16,y-23,34,W,null);circ(x+21,y-9,29,W,null)}
   });break;
 case 8:
   fade(.4,()=>{for(let i=0;i<66;i++){let x=left+rand()*w,y=top+rand()*h;line(x,y,x+rand()*31-15,y+17,inks[i%7],9)}
   box(400,top,w,110,W,null);for(let i=0;i<w+95;i+=59)oval(i+left,top+47,36,42*rand()+37,W,null)});break;
 case 11:
   fade(.38,()=>{for(let i=0;i<8;i++)box(left+w*(i+.5)/8,bottom-28,w/8,90,inks[i],null,0,0);
    for(let y=top;y<bottom;y+=9)line(left,y,left+w,y,'#61235440',1)});break
 }
 fade(.12,()=>{for(let i=0;i<2;i++)for(let a=0;a<12;a++)for(let b=0;b<16;b++){
   circ(i?800-left-15*a:left+15*a,i?top+15*b:bottom-15*b,Math.max(.1,5-(a+b)*.24),K,null)
 }})
}
function sizeBoards(){
 const rect=mainCanvas.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 viewW=rect.width;viewH=rect.height;
 dpr=Math.min(window.devicePixelRatio||1,1680/viewW,1130/viewH,2.5);
 const u=parseFloat(cabinet.style.getPropertyValue('--s'));
 const top=80*u,bt=93*u;
 scale=Math.min(viewW/844,(viewH-top-bt)/455);
 mainX=padX=(viewW-800*scale)*.5;
 mainY=(viewH-440*scale+top-bt)*.5;
 padY=(viewH-440*scale+top-bt)*.5;
 vx=-mainX/scale;vy=-mainY/scale;
 decks.length=0;
 for(let [side,canvas] of [mainCanvas,padCanvas].entries()){
   let c=document.createElement('canvas');
   c.width=canvas.width=Math.round(viewW*dpr);c.height=canvas.height=Math.round(viewH*dpr);
   decks.push({canvas,cc:canvas.getContext('2d',{alpha:false}),bg:c});
 }
 if(running?.g){makeScenery();renderNow()}
}
function makeScenery(){
 for(let i=0;i<decks.length;i++){
   let d=decks[i];ctx=d.bg.getContext('2d',{alpha:false});ctx.save();ctx.fillStyle=story(running.g.d)[i?5:4];ctx.fillRect(0,0,d.bg.width,d.bg.height);
   ctx.setTransform(scale*dpr,0,0,scale*dpr,mainX*dpr,mainY*dpr);scenery(running.g,!!i);ctx.restore()
 }
}
function pointerXY(e){
 let r=padCanvas.getBoundingClientRect();return [(e.clientX-r.left-padX)/scale,(e.clientY-r.top-padY)/scale]
}
function renderNow(){
 const g=running?.g;if(!g||!g.game)return;
 for(let i=0;i<decks.length;i++){
   if(relay.role==='left'&&i===1||relay.role==='right'&&i===0)continue;
   const d=decks[i];
   ctx=d.cc;ctx.drawImage(d.bg,0,0);ctx.save();
   ctx.setTransform(scale*dpr,0,0,scale*dpr,mainX*dpr,mainY*dpr);
   if(!i&&g.shake&&!prefs.mild)ctx.translate(sin(g.t*131)*g.shake,sin(g.t*177)*g.shake);
   if(i)g.game.right();
   else if((phase==='reveal'||phase==='paused'&&pausedFrom==='reveal')&&running.time>=.086)endingShot(g,running);
   else g.game.left();
   if(!prefs.mild){
     for(const p of g.bits)if(p.side===i){
       let a=(g.age-p.t)/p.d;if(a<0||a>=1)continue;
       let x=p.x+p.dx*a,y=p.y+p.dy*a+116*a*a;
       fade(1-a*a,()=>{if(p.item!==null)sprite(p.item,x,y,41*(1-a*.55),a*4+p.rot);else star(x,y,p.r*(1-a*.6),p.f,a*7+p.rot,4,K,2)})
     }
   }
   if(i&&g.press&&phase==='play'){
      circ(g.press.x,g.press.y,24,'#ffffff44','#fff',4);circ(g.press.x,g.press.y,28,null,'#17132388',2)
   }
   ctx.restore()
 }
}

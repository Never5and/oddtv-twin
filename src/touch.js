// touch
// Button games. Some want speed, others measure force, count or restraint.
addMode('mash inflate crush hatch',5.4,g=>{
 let n=0;const {a,b,c,v,mode}=g,goal=v||7;
 return {
  probe:()=>({p:[400,220]}),
  left(){
    const q=n/goal,t=g.t;
    if(mode==='mash'){
      const x=258+q*260;oval(400,349,265,22,'#1d0c3026',null);
      sprite(b,562,208,225,-.1+g.shake*.04);
      sprite(a,x,217-23*Math.abs(sin(n*.7)),182+74*q,-.17);
      if(n<goal)arrow(x+106,220,590,220,Y,21)
    }else if(mode==='inflate'){
      line(400,257,400,364,K,6);sprite(b,400,356,80);
      sprite(a,400,170+35*q,104+219*q,.13*sin(t*6));sparks(400,190,134+121*q,t)
    }else if(mode==='crush'){
      sprite(b,400,322,154);sprite(a,400,204,279-152*q,sin(t*7)*q);
      for(let s of [-1,1])sprite(c,400+s*(231-77*q),193+8*sin(t*7),170+15*q,s*.15,s===1);
    }else{
      for(let i=0;i<5;i++)sprite(104,245+i*72,296+20*(i%2),115,(i-2)*.5);
      sprite(n===goal?b:a,400,192,244+.7*n,sin(n)*.16);
      if(n>0)chain(ix(n+1,i=>[400+(i%2?32:-32),103+i*173/goal]),K,8)
    }
    bar(400,405,416,q,G,30)
  },
  right(){padBig(g,c,'连点　'+n+' / '+goal,[Y,T,P,L][g.ch%4],n/goal)},
  down(x,y){
   n++;g.shake=8;g.puff(400,210,null,0);g.puff(x,y,a);sfx('hit',.75+.5*n/goal);
   if(n>=goal)g.win()
  }
 }
});
addMode('quota stopat',6.4,g=>{
 const goal=3+Math.floor(g.rand()*(g.v?5:3));let n=0;
 g.total=goal;
 return {
   probe:()=>({p:n<goal?[265,213]:[633,225]}),
   left(){
    let all=gridPos(goal,Math.ceil(goal/2),671,325);
    all.forEach(([x,y],i)=>{circ(x,y,69,i<n?G:W);if(i<n)sprite(g.a,x,y,100);else label(i+1,x,y,45,'#776b7d')});
    chip('面条加 '+goal+' 颗辣椒',400,396,319)
   },
   right(){
    iconKey(g.a,244,196,258,248,Y,!!g.press&&g.press.x<430);
    chip('加一颗',244,364,225);
    card(598,202,218,232,n===goal?G:T);
    sprite(g.b,598,163,119);label('出餐',598,264,43);
    counter(n,goal,598,356)
   },
   down(x,y){
      if(inside(x,y,598,202,271,270)){if(n===goal)g.win();else g.fail('还差 '+(goal-n)+' 颗辣椒！')}
      else if(inside(x,y,244,196,287,296)){n++;flashTap(g,x,y,g.a,n);if(n>goal)g.fail('这碗面太辣了！')}
   }
 }
});
addMode('hold fuse release pressure',5.4,g=>{
 const {a,b,c,mode,v}=g,plain=mode==='hold'||mode==='fuse',secs=plain?(v?2.1:1.42):2.75;
 let f=0,armed=false,goal=plain?1:.49+.09*v;
 const limit=.111;
 const just=()=>abs(f-goal)<=limit;
 function gauge(y,w=590){
   bar(400,y,w,f,just()?G:Y,51);
   if(!plain){
     const x=400+w*(goal-.5),d=w*limit;
     box(x,y,2*d,56,'#33eb838c',K,4,6);arrow(x,y-65,x,y-27,G,17);
     line(400+w*(f-.5),y-29,400+w*(f-.5),y+29,K,7)
   }
 }
 return {
  probe:()=>({p:[400,220],hold:true,release:!plain&&just()}),
  left(){
    if(mode==='hold'){sprite(b,400,271,228);sprite(a,400,65+196*f,165,TAU*f);sparks(400,238,160,g.t)}
    else if(mode==='fuse'){sprite(a,400,198,197+95*f,sin(g.t*10)*.03*f);for(let j of [-1,1])sprite(b,400+j*(277-170*f),185,148,.2*j);if(armed)sparks(400,184,191,g.t*2)}
    else if(g.id===16)riceCooker(f,g.t,0,just(),goal,limit);
    else{let y=193;oval(399,336,245,24,'#1e192239',null);sprite(a,400,y,140+161*f,.15*sin(g.t*4));sprite(b,175-27*f,210,128);sprite(c,618+27*f,218,126)}
    gauge(398,543)
  },
  right(){
    if(plain)padBig(g,c,armed?'按住！':'按住不松',T,f);
    else{let ok=just();card(400,150,487,196,ok?G:Y,armed);sprite(g.id===43?11:a,258,151,126);label(ok?'松手！':g.id===43?'按住送纸':g.id===16?'按住加压':'按住蓄力',468,155,49);gauge(331,610)}
  },
  down(){armed=true;sfx('soft')},
  tick(dt){
    if(!armed)return;
    f=clamp(f+dt/secs);if(plain&&f>=1)g.win();
    if(!plain&&f>goal+limit)g.fail('过头了！')
  },
  up(){
    if(!plain&&armed){if(just())g.win();else if(f>.15)g.fail('太早啦！')}
    armed=false;f=0
  },cancel(){armed=false;f=0}
 }
});
addMode('stamp snap align blink freeze',6.3,g=>{
 const {mode,a,b,c,v}=g;
 let goal=g.random(.34,.72),hit=0,wait=0;
 const n=mode==='snap'?2:1,span=v===2?.122:v===1?.151:.18;
 const pos=()=>.5-.479*cos(g.t*(2.8+v*.4)+hit*1.15);
 const ok=()=>abs(pos()-goal)<span;
 function strip(y,items=false){
    const shift=400-307;
    box(400,y,640,76,K,K,4,31);
    box(shift+goal*614,y,span*1228,66,G,W,4,19);
    if(items)sprite(b,shift+614*goal,y-80,99);
    const x=shift+614*pos();
    if(items)sprite(a,x,y,107,g.t*4);
    else{line(x,y-46,x,y+46,W,11);circ(x,y,20,Y,K,5)}
 }
 return {
  probe:()=>({p:ok()&&g.t>wait?[400,215]:null}),
  left(){
   if(mode==='align'||mode==='stamp'){
     sprite(b,90+goal*620,286,174,.12);let x=90+620*pos();
     dash(x,182,x,303);sprite(a,x,g.t<wait?243:102,162);strip(398)
   }else if(mode==='blink'){
      circ(400,224,179,ok()?G:W);sprite(ok()?a:b,400,225,251);
      if(ok())sparks(400,225,251,g.t)
   }else if(mode==='freeze'){
      let x=93+614*pos();sprite(c,92+614*goal,280,135);sprite(a,x,127,157,.34*sin(g.t*3));strip(390)
   }else{strip(265,true);counter(hit,n,400,400)}
  },
  right(){keyCap(ok()?'现在！':'等绿区',400,156,404,186,ok()?G:Y,53,!!g.press);strip(345)},
  down(x,y){
    if(g.t<=wait)return;
    if(ok()){
     hit++;wait=g.t+.33;goal=1-goal;flashTap(g,x,y,a,hit);if(hit===n)g.win()
    }else if(g.t>.32){sfx('error');g.shake=5;wait=g.t+.42}
  }
 }
});
addMode('altern duel paddle',5.8,g=>{
 const {mode,a,b,c,v}=g,seq=mode==='altern'?ix(v||7,i=>i%2):mode==='paddle'?[0,0,1,1,0,1]:g.mix([0,1,1,0,0]);
 if(mode==='duel')g.sequence=seq.map(i=>i?b:a);
 let j=0;const left=()=>seq[j]===0;
 return {
  probe:()=>({p:[left()?200:600,223]}),
  left(){
    const q=j/seq.length;
    if(mode==='altern'){
      line(99,347,699,347,K,6);
      let x=129+q*515;for(let d of [-1,1])sprite(c,x+d*34+(left()?-d*26:d*26),298-(d>0===left()?19:0),87,d*.14,d>0);
      sprite(a,x,170,204,(left()?1:-1)*.11);sprite(b,667,109,119)
    }else{
      sprite(c,400,184,247,.12*sin(g.t*4));sprite(left()?a:b,400+(left()?-1:1)*241,180,135);
      arrow(400,357,left()?114:687,357,Y,45)
    }
    bar(400,409,526,q)
  },
  right(){
    [a,b].forEach((id,i)=>{let x=i?594:206,lit=i===seq[j];card(x,215,319,305,lit?G:W);sprite(mode==='altern'?c:id,x,186,173,0,mode==='altern'&&i===1);
      label(i?'右':'左',x,318,39);if(lit)arrow(x,15,x,78,Y,28)
    })
  },
  down(x,y){let i=Number(x>=400);if(i!==seq[j]){sfx('error');if(mode==='duel')j=0;return}
    g.shake=4;flashTap(g,x,y,null,++j);if(j===seq.length)g.win()
  }
 }
});
addMode('smack pop burrow catchtap hunter',6.5,g=>{
 const {a,b,c,mode,v}=g,pts=gridPos(6,3,724,382),n=v||4;
 let j=0,hit=-1,x=g.any([0,1,3,4]),bad=(x+2)%6,until=1.15;const fly=mode==='catchtap'||mode==='hunter';
 function next(){x=g.any(ix(6,i=>i).filter(i=>i!==x));bad=(x+g.any([1,2,4]))%6;until=g.t+1.05}
 const target=()=>fly?[400+sin(g.t*2.83)*256,213+119*cos(g.t*3.33)]:pts[x];
 return {
   probe:()=>({p:target()}),
   left(){
     if(mode==='burrow'){sprite(c,400,209,252,.15*sin(g.t*4));for(let i=0;i<j;i++)sprite(a,255+i*87,320,75,.4)}
     else{portrait(g,a,'',227);if(mode!=='pop')sprite(c,554,302+13*sin(g.t*5),132,.32)}
     counter(j,n)
   },
   right(){
     if(!fly)pts.forEach(([x,y],i)=>{
        oval(x,y+43,88,42,'#c3a890',K,5);oval(x,y+31,80,29,K,null);
        if(i===bad&&mode!=='pop')sprite(b,x,y-8,122,-.05*sin(g.t*5))
     });
     else{dash(112,229,684,229,'#b7a0b7',4);if(mode==='hunter')sprite(b,400+cos(g.t*3)*218,220+sin(g.t*3)*123,123,.28)}
     let [xx,yy]=target();if(fly)circ(xx,yy,91,'#ffffff60',K,3);sprite(a,xx,yy,148,.13*sin(g.t*6));
   },
   tick(){if(g.t>=until&&!fly)next()},
   down(x,y){
     if(near(x,y,...target(),99)){
       g.shake=6;g.puff(400,120,a,0);flashTap(g,x,y,c,++j);
       if(j>=n)return g.win();next()
     }else if(!fly&&mode!=='pop'&&near(x,y,...pts[bad],84)){sfx('error');j=Math.max(0,j-1)}
     else if(mode==='hunter'&&near(x,y,400+cos(g.t*3)*218,220+sin(g.t*3)*123,74))g.fail('拍到小猪啦，杂志要狐狸！')
   }
 }
});
addMode('signal sleep feint rescue',5.8,g=>{
 const {a,b,c,mode,v}=g;
 let begin=g.random(1.45,2.77),duration=v===2?1.05:1.45;
 const ready=()=>g.t>=begin&&g.t<begin+duration;
 const avoid=mode==='sleep',hold=mode==='rescue';
 let notified=false,pressed=false;
 return {
   probe:()=>({p:avoid?null:hold||ready()?[400,220]:null,hold,release:hold&&ready()}),
   left(){
     let now=ready(),tempt=mode==='feint'&&g.t>.63&&g.t<1.09;
     if(avoid)portrait(g,g.t<begin?a:b,g.t<begin?'别动……':g.ch===1?'快走了，再忍忍！':'嘘，睡着了……',279);
     else{
      circ(400,193,169,now?G:tempt?R:W);
      sprite(now?a:tempt?c:b,400,190,252,.1*sin(g.t*3));
      chip(now?(hold?'放手！':'就是现在！'):hold?'按住……':'等一下……',400,394,260,33)
     }
   },
   right(){padBig(g,c,avoid?'别碰！':ready()?(hold?'放手！':'点！'):hold?'先按住':'等信号',avoid?R:ready()?G:Y)},
   tick(){if(ready()&&!notified){sfx('go');notified=true}if(!avoid&&g.t>=begin+duration)g.fail('太慢啦！');if(avoid&&g.t>=begin+.9)g.win()},
   down(){if(avoid)return g.fail('你动了！');if(hold){pressed=true;return}
     if(ready())g.win();else g.fail('抢跑！')
   },
   up(){if(hold&&pressed){if(ready())g.win();else g.fail('还没到时候！')}},
   cancel(){pressed=false}
 }
})
const dirs=[[1,0],[0,1],[-1,0],[0,-1]],dirWords=['右','下','左','上'];
function angleDir(dx,dy){return cycle(Math.round(Math.atan2(dy,dx)*2/PI),4)}
addMode('swipe reverseSwipe slash wind broom',5.5,g=>{
 const {mode,a,b,c,v}=g,one=mode==='swipe'||mode==='reverseSwipe';
 let seq=one?[v]:mode==='broom'?[(v+2)%4,v,(v+2)%4,v]:mode==='wind'?g.mix([0,1,2,3]):[v,cycle(v+1,4),v];
 let n=0,hit=false,trail=[];
 const val=()=>seq[Math.min(n,seq.length-1)],goal=()=>cycle(val()+(mode==='reverseSwipe'?2:0),4);
 function swipe(x,y){
   if(hit||!g.press)return;
   const {x0,y0}=g.press;let dx=x-x0,dy=y-y0;
   if(hyp(dx,dy)<81)return;
   hit=true;
   if(angleDir(dx,dy)!==goal()){if(one||mode==='wind')return g.fail('方向反啦！');sfx('error');return}
   n++;flashTap(g,x,y,c,n);g.puff(400,201,null,0);if(n===seq.length)g.win()
 }
 return {
   probe:()=>({dir:dirs[goal()]}),
   left(){
     const [dx,dy]=dirs[val()];
     sprite(b,400-180*dx,218-113*dy,186,-.23*sin(g.t*4));
     sprite(a,400+180*dx,218+113*dy,196,.21*sin(g.t*3));
     arrow(400-68*dx,218-65*dy,400+74*dx,218+74*dy,Y,42);
     if(mode==='reverseSwipe')chip('逆着吸力划！',400,401,255)
   },
   right(){
    const [dx,dy]=dirs[val()];let t=sin(g.t*6)*18;
    box(400,210,687,361,'#ffffff85',K,4,57);
    if(!g.press&&one&&mode!=='reverseSwipe'){arrow(400-162*dx,210-127*dy,400+162*dx,210+127*dy,Y,61)}
    else if(!g.press)sprite(c,400+dx*t,209+dy*t,180,.09*sin(g.t*3));
    if(g.press){chain(trail,K,35);chain(trail,Y,25);sprite(c,g.press.x,g.press.y,115)}
    if(!one)counter(n,seq.length,400,391)
   },
   down(x,y){hit=false;trail=[[x,y]];sfx('soft')},move(x,y){trail.push([x,y]);swipe(x,y)},up:swipe
 }
});
addMode('pull peel yank slide',5.5,g=>{
 const {a,b,c,v,mode}=g,[dx,dy]=dirs[v];
 let len=dx?483:288,x0=400-dx*len/2,y0=221-dy*len/2,active=false,f=0;
 const x=()=>x0+dx*f*len,y=()=>y0+dy*f*len;
 function go(u,w){
   if(!active)return;
   let q=clamp(((u-x0)*dx+(w-y0)*dy)/len);
   if(q>f+.04)sfx('tick',.84+q*.34,.53);f=q;
   if(f>=.92){g.puff(400,218,a,0);g.win()}
 }
 return {
   probe:()=>({drag:[[x(),y()],[x0+dx*len,y0+dy*len]]}),
   left(){
     const off=f*(dx?331:212);
     if(mode==='peel'){sprite(b,400,212,287);sprite(a,400+dx*off,212+dy*off,300,f*.3)}
     else{sprite(b,400-dx*134,218-dy*79,244,.11*sin(g.t*4));let u=400+dx*(off*.68),w=218+dy*(off*.68);
       line(400-dx*101,217-dy*63,u,w,K,47);line(400-dx*101,217-dy*63,u,w,P,35);sprite(a,u,w,161,-.1+f*.44)}
     bar(400,407,462,f)
   },
   right(){
     const x1=x0+dx*len,y1=y0+dy*len;
     line(x0,y0,x1,y1,K,132);line(x0,y0,x1,y1,W,120);arrow(x0,y0,x1,y1,T,40);
     circ(x1,y1,66,G,K,5);check(x1,y1,35);circ(x(),y(),73,Y);sprite(c,x(),y(),119,-.11);
   },
   down(u,w){active=near(u,w,x(),y(),96);if(active)sfx('menu')},
   move:go,up(u,w){go(u,w);active=false},cancel(){active=false}
 }
});
addMode('deliver feed dodgeDrag matchdrag moving magnet',6.3,g=>{
 const {a,b,c,v,mode}=g;
 let follow=mode==='moving',danger=mode==='dodgeDrag',multi=mode==='feed'||mode==='matchdrag';
 let ids=multi?(mode==='feed'?[a,a,a]:[a,b,c]):[a],done=0,from=multi?[[129,82],[129,218],[129,355]]:[[131,219]];
 let dest=g.mix([[667,82],[667,218],[667,355]]),taken=new Set(),grab=-1,mx=0,my=0;
 const slot=i=>mode==='matchdrag'?dest[i]:[657,follow?214+123*sin(g.t*2.28):220];
 const hx=388,hazardY=()=>217+22*sin(g.t*2);
 function bounced(){
   grab=-1;g.shake=8;sfx('error');g.puff(hx,hazardY(),c)
 }
 function move(x,y){
    if(grab<0)return;
    const px=mx,py=my;
    mx=clamp(x,40,760);my=clamp(y,26,414);
    if(danger&&distanceLine(hx,hazardY(),px,py,mx,my)<109)return bounced();
    if(near(mx,my,...slot(grab),mode==='matchdrag'?80:112)){
       let i=grab;grab=-1;taken.add(i);done++;flashTap(g,mx,my,ids[i],done);g.puff(477,174,a,0);
       if(done===ids.length)g.win()
    }
 }
 return {
   probe:()=>{let i=ids.findIndex((id,j)=>!taken.has(j));return {drag:i<0?null:[from[i],...(danger?[[285,61],[535,61]]:[]),slot(i)]}},
   left(){
     if(mode==='matchdrag'){
       rowPos(3).forEach(([x,y],i)=>{if(taken.has(i))sprite(ids[i],x,y,183);else silhouette(ids[i],x,y,172)});counter(done,3);return
     }
     const t=g.t;
     sprite(b,507,216,285+12*done,.08*sin(t*4),true,true);
     if(mode==='magnet'){arc(404,214,99,PI*.6,PI*1.4,R,9);arc(373,220,127,PI*.7,PI*1.3,W,8)}
     if(grab>=0){let f=clamp((mx-130)/530);sprite(a,lerp(125,487,f),lerp(195,225,f)-77*sin(PI*f),141,-f*.67)}
     else sprite(a,178,196+sin(t*4)*21,177,-.13);
     if(multi)counter(done,3);else if(danger)sprite(c,343,329,123);else arrow(285,218,350,218)
   },
   right(){
     if(mode==='matchdrag')ids.forEach((id,i)=>{const [x,y]=slot(i);circ(x,y,64,taken.has(i)?G:W);if(taken.has(i))check(x,y,35);else silhouette(id,x,y,96)});
     else{
        let [x,y]=slot(0);if(!danger)dash(228,215,x-121,y,K,5);
        if(danger){const hy=hazardY();circ(hx,hy,96,'#ff8575',K,5);sprite(c,hx,hy,141);cross(hx+61,hy-63,29)}
        circ(x,y,101,'#b6f970',K,6);sprite(b,x,y,153);if(!multi&&!danger)arrow(316,216,467,216,T,31)
     }
     ids.forEach((id,i)=>{let [x,y]=from[i];if(taken.has(i))check(x,y,29);
       else if(i!==grab){circ(x,y,multi?63:92,W);sprite(id,x,y,multi?101:145,sin(g.t*4)*.07)}
     });if(grab>=0)sprite(ids[grab],mx,my,132,-.21)
   },
   down(x,y){let k=from.findIndex(([u,v],i)=>!taken.has(i)&&near(x,y,u,v,multi?78:112));if(k>=0){grab=k;mx=x;my=y;sfx('menu')}},
   tick(){if(danger&&grab>=0&&near(mx,my,hx,hazardY(),109))bounced()},
   move,up(x,y){move(x,y);grab=-1},cancel(){grab=-1}
 }
});
addMode('bucket sort conveyor',7.6,g=>{
 const {a,b,c,mode}=g,n=mode==='sort'?5:4,seq=g.mix([a,b,b,a,c].slice(0,n)),boxes=mode==='sort'?[a,b,c]:[a,b],pts=rowPos(boxes.length,339,676);
 g.packed=boxes.map(icon=>[icon,seq.filter(v=>v===icon).length]);
 let j=0,grab=false,x0=400,y0=97,mx=x0,my=y0;
 const where=()=>boxes.indexOf(seq[j]);function drop(x,y){
    if(!grab)return;
    mx=x;my=y;if(y<250)return;
    let i=which(pts,x,y,boxes.length===2?286:213,187);if(i<0)return;
    grab=false;
    if(i===where()){flashTap(g,x,y,seq[j],++j);if(j===n)g.win()}
    else{sfx('error');g.shake=8}
 }
 return {
   probe:()=>({drag:[[400,97],pts[where()]]}),
   left(){
      let t=g.t;const lineY=279;
      box(400,lineY,717,74,K,K,6,27);for(let k=0;k<10;k++)circ(82+k*71,lineY,24,Y);
      seq.slice(j).forEach((id,i)=>sprite(id,i*126+149,172+sin(t*4+i)*5,127,.12*sin(t+i)));
      arrow(153,30,153,97,Y,29);counter(j,n)
   },
   right(){
    pts.forEach(([x,y],i)=>{
      if(g.id===17){
        box(x,y+4,221,125,i?'#55e4da':'#ffc342',K,6,36);
        for(let s of [-1,1])box(x+s*116,y-18,42,29,'#606176',K,6,10);
        oval(x,y-42,111,32,'#574e6c',K,7);oval(x,y-39,89,22,'#2c2541',K,3);
        circ(x,y+6,58,W,K,4);sprite(boxes[i],x,y+6,94);
      }else{
        card(x,y,boxes.length===2?256:194,154,[Y,T,P][i]);sprite(boxes[i],x,y,106)
      }
    });
    if(!grab){circ(400,97,85,W);sprite(seq[j],400,97,139,.03*sin(g.t*5));arrow(400,183,400,242)}
    else sprite(seq[j],mx,my,141,-.12)
   },
   down(x,y){if(near(x,y,x0,y0,129)){grab=true;mx=x;my=y;sfx('menu')}},
   move:drop,up(x,y){drop(x,y);grab=false},cancel(){grab=false}
 }
});
addMode('spin wheel unwind',6.8,g=>{
 const {a,b,c,mode,v}=g;
 const dir=mode==='spin'?0:mode==='wheel'?1:-1,goal=TAU*(v===2?1.7:v===1?1.23:.87);
 let turn=0,last=null,f=0;
 function step(x,y){
   if(dist(x,y,400,219)<42){last=null;return}
   let an=Math.atan2(y-219,x-400);
   if(last!==null){
     let d=cycle(an-last+PI,TAU)-PI;
     if(abs(d)<1.35){
       turn+=d;f=Math.max(0,f+(dir?d*dir:abs(d)));sfx('tick',.77+f/goal*.45,.46);
       if(f>=goal)g.win()
     }
   }last=an
 }
 return {
   probe:()=>({spin:dir||1}),
   left(){
      for(let k=0;k<4;k++){let th=k*PI/2+turn;sprite(b,400+221*cos(th),207+131*sin(th),90,.3*turn+th)}
      sprite(a,400,195,246,turn);bar(400,398,453,f/goal)
   },
   right(){
     dial(400,217,189,f/goal,G);
     for(let k=0;k<12;k++){let a=k*PI/6+turn;circ(400+141*cos(a),217+141*sin(a),k===0?23:10,k===0?R:P,K,3)}
     sprite(c,400,217,184,turn);
     for(let i of [-1,1]){
       let x=400+241*i;arrow(x,217-(dir||1)*i*75,x,217+(dir||1)*i*75,Y,38)
     }
   },
   down(x,y){last=null;step(x,y)},move:step,up(){last=null},cancel(){last=null}
 }
})
addMode('wipe brush erase uncover',6.8,g=>{
 const {a,b,c,v,mode}=g;
 const spots=[];
 for(let j=0;j<4;j++)for(let i=0;i<7;i++){
   if(mode==='brush'&&(j===0||j===3))continue;
   if((j===0||j===3)&&(i===0||i===6))continue;
   spots.push([169+77*i+g.random(-8,8),90+85*j+g.random(-8,8),g.random(-.22,.22)])
 }
 let total=spots.length,px=0,py=0,draw=false;
 function wipe(x,y,oldX=x,oldY=y){
   px=x;py=y;
   let m=0;for(let i=spots.length-1;i>=0;i--){
     let [u,v]=spots[i];if(distanceLine(u,v,x,y,oldX,oldY)<78){spots.splice(i,1);m++}
   }
   if(m){sfx('tick',.7+(total-spots.length)/total,.8);g.puff(px,py,null,1,3)}
   if(spots.length<=Math.round(total*.09))g.win()
 }
 function drawSet(left){
    let clean=(total-spots.length)/total;
    if(left){
      sprite(a,400,182,275,.05*sin(g.t*4));
      fade(.92,()=>spots.forEach(([x,y,r])=>{sprite(b,400+(x-400)*.43,186+(y-210)*.57,82,r)}));
      if(draw)sprite(c,400+(px-400)*.55,177+(py-220)*.54,128,.34*sin(g.t*14));
      bar(400,374,455,clean)
    }else{
      card(400,213,625,389,W);sprite(a,400,220,309);
      spots.forEach(([x,y,r])=>{
        if(mode==='wipe'||mode==='erase'){
          circ(x,y,55,mode==='wipe'?'#7f5379':'#30213f',null);circ(x-13,y-17,11,'#ffffff44',null);
          if(mode==='erase')sprite(b,x,y,74,r);
        }else sprite(b,x,y,112,r)
      });
      if(draw)sprite(c,px,py,113,-.22)
    }
 }
 return {
   probe:()=>({drag:spots.map(a=>a.slice(0,2))}),
   left:()=>drawSet(true),right:()=>drawSet(false),
   down(x,y){draw=true;wipe(x,y)},move:wipe,up(){draw=false},cancel(){draw=false}
 }
});
addMode('scrub pump shake saw',6.4,g=>{
 let {a,b,c,v,mode}=g,axis=(mode==='pump'||mode==='shake')?1:0;
 let amount=0,f=0,p=0,last=null,goal=axis?720:1111,lo=axis?86:157,hi=axis?352:644;
 function step(x,y){
   p=clamp(axis?y:x,lo,hi);
   if(last!==null){
     amount+=abs(last-p);f=clamp(amount/goal);
     if(abs(p-last)>1)sfx('tick',.7+.51*f,.45)
   }
   last=p;if(f>=1)g.win()
 }
 return {
  probe:()=>({drag:ix(6,j=>axis?[400,j%2?hi:lo]:[j%2?hi:lo,220])}),
  left(){
    let q=((p||lo)-lo)/(hi-lo)-.5,x=axis?400:400+190*q,y=axis?209+181*q:214;
    if(mode==='saw'){
      sprite(a,400-100*f,207,221,-.41*f);sprite(a,400+100*f,207,221,.42*f);
      sprite(b,x,y-65,162,.23)
    }else if(mode==='pump'){
      if(g.id===148){
        for(let j=0;j<15;j++)sprite(51,251+j*97%279,202-(1-f)*(35+j*67%103),61,0);
        sprite(57,395,253,307);
        sprite(58,425,y*.68+13,167,.18);
        if(f>.6)for(let i=0;i<4;i++)circ(353+(i%2)*58,291+cycle(g.t*99+25*i,84),9,B,K,3)
      }else{
        sprite(a,353,256,110+125*f);
        sprite(b,386,y*.51+2,153,.08)
      }
    }
    else if(mode==='shake'){sprite(c,400,y,220,-.18+q*.24);sprite(b,255,150-q*129,161);sprite(a,526,211+q*112,170)}
    else if(mode==='scrub'){
      if(g.id===257){
         sprite(103,359,247,221,-.18);
         sprite(103,x+50,149,185,.2*sign(q));
         if(f>.02)for(let k=0;k<6;k++)star(x+sin(g.t*8+k*TAU/6)*122,222+cos(g.t*8+k*TAU/6)*78,7+f*19,Y,g.t+k,4);
         sprite(105,411,213,167*f)
      }else{
         const ice=g.id===216;
         box(400,226,429,61,'#adc7cb',K,6,14);
         for(let i=0;i<12;i++)line(207+i*34,207,220+i*34,239,'#596883',9);
         const hue=ice?'#b0f4ff':'#ff8439';
         for(let i=0;i<Math.floor(f*31);i++){
            const u=272+i*87%250,v=343-Math.floor(i/7)*11;
            line(u-14,v-12,u+13,v+8,K,18);line(u-14,v-12,u+13,v+8,hue,11)
         }
         sprite(a,x,143,210-90*f,ice?.14:-.59)
      }
    }else{sprite(a,400,218,266);sprite(b,x,206,168,.24*sign(q))}
    bar(400,389,463,f)
  },
  right(){
    let w=axis?166:632,h=axis?381:164;
    box(400,216,w,h,W,K,6,60);
    if(axis){for(let d of [-1,1]){arrow(248,223,248,223+d*139,Y,33);arrow(553,223,553,223+d*139,Y,33)}}
    else{arrow(363,77,135,77,Y,34);arrow(423,77,655,77,Y,34)}
    let q=last===null?(lo+hi)*.5+(hi-lo)*.37*sin(g.t*4):p;
    sprite(c,axis?400:q,axis?q:219,150,.19*sin(g.t*5))
  },
  down(x,y){last=null;step(x,y)},move:step,up(){last=null},cancel(){last=null}
 }
});
const sign=Math.sign;
const traceShapes=[
 [[133,330],[390,92],[671,331]],
 [[120,125],[250,313],[400,123],[550,313],[681,125]],
 [[201,95],[595,95],[595,338],[201,338],[201,95]],
 [[116,230],[231,121],[375,310],[506,122],[675,240]],
 [[203,303],[314,176],[390,262],[612,66]],
 [[136,292],[298,92],[481,92],[646,291],[389,355],[136,292]],
 [[172,102],[610,102],[236,331],[637,331]],
 [[187,127],[600,127],[600,320],[328,320],[328,219],[443,219]]
];
addMode('trace path join draw circuit',7.7,g=>{
 const {a,b,c,v,mode}=g;
 let pts=traceShapes[v],idx=0,live=false,path=[],mx=0,my=0;
 const strict=mode==='path'||mode==='circuit';
 function step(x,y){
    if(!live||idx>=pts.length)return;
    const goal=pts[idx];let at=path[path.length-1]||[x,y];
    if(distanceLine(...goal,...at,x,y)<51){
      idx++;flashTap(g,...goal,null,idx);
      if(idx===pts.length){path.push(goal);g.win();return}
    }
    if(strict&&idx>0&&idx<pts.length&&Math.min(distanceLine(x,y,...pts[idx-1],...pts[idx]),idx>1?distanceLine(x,y,...pts[idx-2],...pts[idx-1]):1e5)>69){
       live=false;idx=0;path=[];sfx('error');return
    }
    mx=x;my=y;path.push([x,y])
 }
 return {
    probe:()=>({drag:pts}),
    left(){
      ctx.save();
      if(g.id===37){
        card(393,220,622,381,W);
        chip('请假申请',254,85,223,29);
        for(let k=0;k<3;k++)line(156,288+k*26,617,288+k*26,'#b0afcc',5)
      }
      if(g.id===268){
        box(400,216,589,335,'#f6c184aa',K,5,16);
        for(let i=1;i<pts.length;i++){
          const [x,y]=pts[i-1],[a,b]=pts[i];
          for(let k=1;k<=2;k++)local(lerp(x,a,k/3),lerp(y,b,k/3),Math.atan2(b-y,a-x)+PI/2,()=>{
            oval(0,7,19,24,'#7a4834',null);
            for(let j=-1;j<=1;j++)oval(j*19,-15+abs(j)*7,8,14,'#7a4834',null)
          })
        }
      }
      chain(pts,K,18);chain(pts,g.id===18?Y:W,9,true);
      if(idx>0)chain(pts.slice(0,idx),g.id===18?Y:G,13);
      pts.forEach((p,i)=>{if(g.id!==268&&i>0&&i<pts.length-1)sprite(c,...p,55)});
      sprite(b,...pts[pts.length-1],103,.11*sin(g.t*4));
      let p=live?[mx,my]:pts[Math.max(0,idx-1)];
      sprite(a,...p,97,.16*sin(g.t*5));ctx.restore()
    },
    right(){
      chain(pts,K,91);chain(pts,W,80);chain(pts,'#8a81a1',7,true);
      if(path.length){chain(path,K,21);chain(path,g.id===18?Y:T,13)}
      pts.forEach(([x,y],i)=>{
        if(i===pts.length-1&&idx<2&&dist(x,y,...pts[0])<10)return;
        if(i===0&&idx>=2&&dist(x,y,...pts[pts.length-1])<10)return;
        circ(x,y,36,i===idx?Y:i<idx?G:W,K,5);label(i+1,x,y,32)
      });
      if(idx<pts.length){let [x,y]=pts[idx];circ(x,y,45+4*sin(g.t*6),null,R,5)}
    },
    down(x,y){if(near(x,y,...pts[0],76)){idx=0;path=[];live=true;step(x,y)}},
    move:step,up(){if(idx<pts.length){idx=0;path=[]}live=false},cancel(){if(idx<pts.length){idx=0;path=[]}live=false}
 }
});
addMode('slice cut cord',6,g=>{
 const {a,b,c,mode,v}=g,avoid=mode==='cut';
 const base=v%2?[[143,306],[399,127],[651,312]]:[[142,211],[396,211],[647,211]];
 let targets=base.map(([x,y],j)=>({x,y,j,ok:false}));
 let trail=[];
 const pos=o=>[o.x+13*sin(g.t*2.3+o.j),o.y+sin(g.t*4+o.j)*34];
 function slice(x,y,px,py){
    trail.push([x,y]);if(trail.length>24)trail.shift();
    if(hyp(px-x,py-y)<1)return;
    if(avoid&&distanceLine(400,330,px,py,x,y)<58)return g.fail('切到'+nouns[b]+'了！');
    for(let o of targets){
      if(!o.ok&&distanceLine(...pos(o),px,py,x,y)<74){o.ok=true;flashTap(g,...pos(o),a,o.j)}
    }
    if(targets.every(o=>o.ok))g.win()
 }
 return {
   probe:()=>({drag:[[39,220],...targets.map(pos),[770,219]]}),
   left(){
    targets.forEach((o,j)=>{
      let x=164+236*j;
      if(!o.ok){line(x,44,x,206,K,6);sprite(a,x,226,161,.13*sin(g.t*3+j))}
      else{sprite(a,x-34,286,111,-.42);sprite(a,x+43,302,93,.43)}
    });counter(targets.filter(o=>o.ok).length,3)
   },
   right(){
     if(avoid){circ(400,330,78,'#ffc0ba');sprite(b,400,330,110);cross(459,375)}
     targets.forEach(o=>{const [x,y]=pos(o);if(!o.ok){
       if(mode==='cord'){line(x,44,x,y,K,9);line(x,44,x,y,W,4)}
       sprite(a,x,y,150,.17*sin(g.t*3+o.j));dash(x-73,y,x+73,y,K,4)
     }else check(x,y,36)});
     if(trail.length>1){chain(trail,K,18);chain(trail,Y,10);sprite(c,...trail[trail.length-1],91,.31)}
   },
   down(x,y){trail=[[x,y]]},move:slice,up(x,y){if(trail.length)slice(x,y,...trail[trail.length-1]);trail=[]},cancel(){trail=[]}
 }
});

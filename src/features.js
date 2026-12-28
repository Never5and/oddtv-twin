// Original set pieces. Coordinates throughout are in the 800 by 440 interaction area.
// The broadcast and controller have independent artwork and share a single simulation.
function cropSprite(id,x,y,size,a,b,w,h,rot=0){
 local(x,y,rot,()=>{ctx.save();ctx.beginPath();ctx.rect(a,b,w,h);ctx.clip();sprite(id,0,0,size);ctx.restore()})
}
function spotlight(x,y,col,size=125){
 poly([[x-37,y-254],[x+37,y-254],[x+size,y+59],[x-size,y+59]],col,null);
 oval(x,y+59,size,26,col,null)
}
function pointsLeft(g,n,N){
 for(let j=0;j<N;j++){
    let x=400+(j-(N-1)/2)*49;
    circ(x,397,17,j<n?G:W,K,4);if(j<n)check(x,397,15)
 }
}
function directionMark(dx,dy,x=400,y=220,sz=70,col=Y){
 arrow(x-dx*sz,y-dy*sz,x+dx*sz,y+dy*sz,col,Math.min(39,sz*.61))
}
// CH.01
addMode('ketchup',5.4,g=>{
 let n=0,thump=-1,drops=[];
 const pulse=()=>clamp(1-(g.t-thump)*5);
 return {
   probe:()=>({p:[400,212]}),
   left(){
     for(let i=0;i<5;i++)sprite(105,423+i*48,380,83+sin(g.t*6+i)*13);
     pan(463,305,.06*sin(g.t*3));
     oval(466,301,32+18*n,10+3*n,R,K,3);
     sprite(5,189+17*pulse(),162,201+n*5,.18+sin(g.t*4)*.08);
     box(89+12*pulse(),165,49,185,'#f1fcff',K,7,11);
     box(301-12*pulse(),165,49,185,'#f1fcff',K,7,11);
     for(let a of drops){
       let q=clamp((g.t-a.t)/.27);
       circ(lerp(266,a.x,q),154-201*q+348*q*q,a.r,R,K,3)
     }
     if(!n)arrow(339,147,441,147,Y,25)
   },
   right(){
     const h=pulse();
     oval(400,357,171,21,'#120c2c34',null);
     circ(400,190,159,Y);arc(400,190,145,-PI/2,-PI/2+TAU*n/6,T,18);
     local(400,194,0,()=>sprite(5,0,0,239),1+.14*h,1-.22*h);
     for(let s of [-1,1])sprite(134,400+s*(240-67*h),195,157,-s*.21,s>0);
     chip('连点　'+n+' / 6',400,388,245,32)
   },
   tick(){drops=drops.filter(d=>g.t-d.t<.27)},
   down(x,y){
      thump=g.t;flashTap(g,x,y,5,++n);g.shake=6;
      for(let j=0;j<5;j++)drops.push({t:g.t+.012*j,r:g.random(8,17),x:g.random(369,541)});
      if(n===6)g.win()
   }
 }
});
addMode('interview',6.2,g=>{
 let u=133,v=218,grab=false;
 function drag(x,y){
    if(!grab)return;
    u=clamp(x,58,749);v=clamp(y,54,386);
    if(near(u,v,631,220,117)){flashTap(g,x,y,6);g.win()}
 }
 return {
   probe:()=>({drag:[[133,218],[637,218]]}),
   left(){
     card(400,185,476,294,W,false,28);
     chip('包子面试中',400,92,242,32,K,W);
     for(let i=0;i<3;i++)line(427,166+42*i,581-i*18,166+42*i,'#c4bbc1',11);
     sprite(6,291+(u-133)*.27,209+(v-219)*.32,175,-.13);
     box(400,339,619,53,'#e48842',K,6,9);sprite(97,609,281,178+(u-133)*.09,.11);
     sprite(19,165,283,98,-.22)
   },
   right(){
     const q=clamp((u-133)/483);
     circ(628,220,118,G);sprite(97,630,220,172+62*q,.05*sin(g.t*6));
     if(!grab){arrow(261,221,455,221,T,49);circ(133,218,99,W)}
     sprite(6,u,v,155-23*q,.1*sin(g.t*4)+.53*q,0,true)
   },
   down(x,y){grab=near(x,y,133,218,111);drag(x,y)},move:drag,
   up(x,y){drag(x,y);this.cancel()},cancel(){grab=false;u=133;v=218}
 }
});
addMode('steamLid',5.3,g=>{
 let f=0;
 function lid(y){
    box(400,y-55,91,49,'#b56633',K,6,21);
    oval(400,y,213,57,'#ffbe61',K,8);
    oval(400,y+15,209,42,'#e07836',K,5);
    line(248,y-14,547,y-14,'#ffeb98',9)
 }
 function swipe(x,y){
    f=clamp((g.press.y0-y)/119);
    if(f>=.77){g.puff(400,91,51,0,29);g.win()}
 }
 return {
    probe:()=>({dir:[0,-1]}),
    left(){
      box(400,298,449,148,'#cf7734',K,8,35);
      for(let x=220;x<601;x+=46)line(x,295,x,356,'#8b441f',5);
      oval(400,242,224,59,'#ffcb75',K,7);
      for(let j=0;j<3;j++)sprite(6,271+132*j,228+6*sin(g.t*4+j),142,.22*(j-1));
      for(let s of [-1,1])for(let i=0;i<4;i++){
        let q=cycle(g.t*.91+.25*i,1);
        fade(1-q,()=>circ(400+s*(187+100*q),195-q*144,24+q*18,W,W,2))
      }
      lid(184-f*114-4*abs(sin(g.t*13)))
    },
    right(){
      box(400,237,585,327,W,K,6,45);lid(304-158*f);
      for(let s of [-1,1])arrow(400+s*245,305,400+s*245,120,Y,34);
      sprite(137,400,263-161*f,126);chip('上划！',400,73,162,31)
    },
    down(){f=0},move:swipe,up(x,y){swipe(x,y);f=0},cancel(){f=0}
 }
});
addMode('ghostTable',8.4,g=>{
 const total=g.any([2,3,4,5]),walkers=g.mix(ix(7,i=>i<total?9:i%2?8:6)),choices=g.mix([2,3,4,5]),pts=rowPos(4,232,736);
 g.total=total;
 const px=i=>-69+(g.t-.49*i)*467,ready=()=>px(6)>822;
 let buzz=false;
 return {
   probe:()=>({p:ready()?pts[choices.indexOf(total)]:null}),
   left(){
     box(400,337,749,136,'#eb6844',K,6,18);
     for(let j=0;j<10;j++)box(75+j*72,361,34,88,'#fff9d755',null,0,2);
     chip(ready()?'一共几只？':'鸡腿经过了几只？',400,51,333,31);
     for(let [i,id] of walkers.entries()){
       let x=px(i);if(x<55||x>745)continue;
       const wave=sin(g.t*23+i);
       for(let s of [-1,1])chain([[x,218],[x+s*wave*21,265],[x+s*wave*21+21,265]],K,10);
       sprite(id,x,184-17*abs(wave),132,.14*wave)
     }
     for(let x of [50,750]){box(x,214,79,225,'#544965',K,6,38);sprite(91,x,138+13*sin(g.t*4+x),99)}
     if(ready())sprite(9,400,189,180,.24)
   },
   right(){
     if(!ready()){sprite(9,400,169,237);chip('记好，跑完再报数',400,346,372,34);return}
     pts.forEach(([x,y],i)=>keyCap(choices[i],x,y,154,209,[T,Y,P,G][i],73))
   },
   tick(){if(ready()&&!buzz){sfx('go');buzz=true}},
   down(x,y){if(!ready())return;let i=which(pts,x,y,177,238);if(i>=0)correct(g,x,y,choices[i]===total,'有 '+total+' 只鸡腿！')}
 }
});
addMode('chop',6.3,g=>{
 const cuts=[302,494],ok=[false,false],slices=[103,...cuts,697];
 let trail=[];
 function pieces(){
   box(400,227,681,355,'#e9ab62',K,7,47);
   for(let i=0;i<11;i++)line(99,86+28*i,701,86+28*i,'#ffcd865e',6);
   // One cartoon carrot, three independent cut pieces.
   for(let i=0;i<3;i++)local((i-1)*25*Number(ok[i?i-1:0]),ok[0]&&i===0?-18:ok[1]&&i===2?19:0,0,()=>{
     ctx.save();ctx.beginPath();ctx.rect(slices[i],36,slices[i+1]-slices[i],386);ctx.clip();
     poly([[161,116],[493,152],[672,214],[672,237],[300,309],[160,332],[113,279],[113,156]],'#ff7838',K,9);
     for(let k=0;k<5;k++)line(181+86*k,124+k*13,167+86*k,159+k*13,'#c1411f',8);
     for(let x of [338,428]){oval(x,207,23,31,W);circ(x+6,210,12,K,null)}
     arc(381,232,26,.23,2.85,K,6);ctx.restore()
   });
   sprite(104,122,217,138,-.48);
   for(let i=0;i<2;i++){let x=cuts[i];if(ok[i])check(x,223,38);else{dash(x,83,x,367,K,9);arrow(x,51,x,115,Y,23)}}
 }
 function carve(x,y,a,b){
   trail.push([x,y]);if(trail.length>18)trail.shift();
   cuts.forEach((u,i)=>{
     const p=g.press;
     if(!ok[i]&&abs(y-p.y0)>87&&distanceLine(u,219,x,y,a,b)<48&&abs(p.x0-u)<90){ok[i]=true;flashTap(g,u,210,8);if(ok.every(Boolean))g.win()}
   })
 }
 return {
   probe:()=>{let x=cuts[ok.indexOf(false)];return {drag:[[x,58],[x,360]]}},
   left(){pan(360,301,-.05);for(let i=0;i<3;i++){let q=i===0?ok[0]:i===1?ok[0]&&ok[1]:ok[1];sprite(8,222+i*135,q?293:139,122,.2+.51*i)}pointsLeft(g,ok.filter(Boolean).length,2)},
   right(){pieces();if(trail.length){chain(trail,W,16);sprite(137,...trail[trail.length-1],91,.26)}},
   down(x,y){trail=[[x,y]]},move:carve,up(x,y){if(trail.length)carve(x,y,...trail[trail.length-1]);trail=[]},cancel(){trail=[]}
 }
})
// CH.02
addMode('hideFish',7.1,g=>{
 let hidden=false,u=148,v=211,grab=false,z=0;
 function move(x,y){
    if(!grab)return;
    if(!hidden){
       u=x;v=y;if(near(u,v,619,220,123)){
          hidden=true;grab=false;flashTap(g,610,220,20);
          g.say('从左到右拉上拉链','拉上拉链！')
       }
    }else{
       z=clamp((x-152)/490);if(z>.93)g.win()
    }
 }
 return {
    probe:()=>({drag:hidden?[[152,213],[658,213]]:[[148,211],[633,224]]}),
    left(){
      const sx=clamp((g.t-2)*.2);
      sprite(121,540,225,259,.04*sin(4*g.t));
      box(394,343,669,73,'#d8915b',K,7,11);
      sprite(14,251,238,259,.09);
      if(!hidden)sprite(20,201,169+9*sin(g.t*6),154,-.4);
      else if(z<.83)sprite(20,243,210,116*(1-z),.28);
      if(sx>.2)word('?',652,80,68+31*sx,Y);
      pointsLeft(g,Number(hidden)+Number(z>.93),2)
    },
    right(){
      if(!hidden){
        circ(619,220,133,G);sprite(14,619,210,199,.02);
        if(!grab)arrow(286,220,437,220,Y,38);
        sprite(20,u,v,178,.11*sin(g.t*6),false,true);return
      }
      card(399,221,653,308,Y);box(402,210,565,80,K,K,6,31);
      for(let j=0;j<23;j++)for(let s of [-1,1]){
        let x=152+22*j,y=211+s*(j/22<=z?10:31);box(x+(s>0?10:0),y,17,33,W,K,3,4)
      }
      const x=152+z*490;
      box(x,211,78,107,T,K,6,24);circ(x,214,17,W,K,5);sprite(10,x,262,89,.28);
      arrow(221,123,579,123,W,25)
    },
    down(x,y){grab=hidden?near(x,y,152+z*490,213,104):near(x,y,148,211,115);move(x,y)},move,
    up(x,y){move(x,y);this.cancel()},cancel(){grab=false;u=148;v=211}
 }
});
addMode('answerCall',6.2,g=>{
 const signal=g.random(1.12,2.27);
 let x=174,offHook=false,sounded=false;
 const ready=()=>g.t>signal;
 function drag(u,v){if(!offHook)return;x=clamp(u,174,633);if(x>563)g.win()}
 return {
   probe:()=>({wait:signal+.02,drag:[[174,216],[647,216]]}),
   left(){
     let live=ready();
     if(live){for(let s of [-1,1])for(let i=0;i<3;i++){
        let a=s>0?0:PI,r=171+i*31+sin(g.t*17)*10;
        arc(400,203,r,a-.45,a+.45,K,12);arc(400,203,r,a-.45,a+.45,G,5)
     }}
     sprite(live?121:15,400,192,256,live?.11*sin(g.t*33):0);
     chip(live?'总监来电':'等待来电',400,379,255,36,live?G:K,live?K:W)
   },
   right(){
     box(400,220,677,242,ready()?G:'#cebdd6',K,7,119);
     circ(622,220,83,W);check(622,220,54);
     for(let i=0;i<3;i++)arrow(273+84*i,220,323+84*i,220,ready()?Y:W,21);
     circ(x,219,98,Y);sprite(18,x,221,151,.05+sin(g.t*23)*(ready()?.1:0))
   },
   tick(){if(ready()&&!sounded){sounded=true;sfx('go')}if(g.t>signal+2.32)g.fail('无人接听！')},
   down(u,v){if(!ready())return g.fail('还没响呢！');offHook=near(u,v,x,219,131)},move:drag,
   up(u,v){drag(u,v);this.cancel()},cancel(){x=174;offHook=false}
 }
});
addMode('signOff',6.9,g=>{
 const destination=g.random(321,552);
 const x=()=>392+248*sin(g.t*2.17-1.27),inZone=()=>abs(x()-destination)<83;
 let held=false;
 return {
   probe:()=>({hold:true,p:[400,220],release:held&&inZone()}),
   left(){
     card(400,298,685,175,W,false,12);
     for(let i=0;i<3;i++)line(97,268+i*34,241-i*22,268+i*34,'#a097af',7);
     label('请假条',177,232,30);
     circ(destination,301,72,'#afff88',K,5);circ(destination,301,58,null,'#6bc941',5);
     label('盖章',destination,301,37,'#354228');
     let u=x();dash(u,157,u,316);sprite(19,u,held?148:104,191,sin(g.t*3)*.08);
     if(held)arrow(u,224,u,283,Y,17)
   },
   right(){
     let ok=held&&inZone();box(400,99,641,57,W,K,6,29);
     box(destination,99,166,56,G,K,5,19);line(x(),57,x(),142,K,9);
     card(400,278,416,203,ok?G:Y,held);sprite(19,289,264,153);
     label(!held?'按住':ok?'松手！':'等绿圈',475,286,49)
   },
   down(){held=true;sfx('soft')},
   up(){if(!held)return;held=false;g.puff(x(),300,19,0);correct(g,x(),300,inZone(),'盖到桌子了！')},cancel(){held=false}
 }
});
addMode('mailbox',7.3,g=>{
 const letters=g.mix([12,14,12,12,10,16]),pts=gridPos(6,3,693,347);
 let active=-1,dy=0,n=0,flakes=[];
 function drag(x,y){
   if(active<0)return;
   dy=clamp(y-g.press.y0,0,99);
   if(dy>=68){
      if(letters[active]!==12)return g.fail('重要文件不能撕！');
      letters[active]=null;active=-1;dy=0;flashTap(g,x,y,12,++n);flakes.push(g.t);
      if(n>=3)g.win()
   }
 }
 return {
   probe:()=>{let [x,y]=pts[letters.indexOf(12)]||[0,0];return {drag:[[x,y-33],[x,y+79]]}},
   left(){
     box(400,230,452,147,'#726ac2',K,7,32);box(400,115,423,43,K,K,6,19);
     sprite(12,400,102+dy*.54,163,0);
     for(let k=0;k<6;k++)circ(242+k*64,241,16,inks[k]);
     for(let t of flakes){let q=clamp((g.t-t)*1.69);
        if(q<1)for(let i=0;i<9;i++)local(261+i*35,280+100*q*q,.24*sin(i+(g.t-t)*9),()=>box(0,0,28,86,P,K,3,5))
     }
     counter(n,3)
   },
   right(){
     pts.forEach(([x,y],i)=>{
       y-=31;const id=letters[i];
       if(!id){check(x,y,33);return}
       if(id===12)arrow(x+95,y-24,x+95,y+41,Y,21);
       if(i===active)y+=dy;
       card(x,y,155,133,W,i===active);sprite(id,x,y,113)
     });chip('情书往下划',400,392,246)
   },
   down(x,y){active=which(pts,x,y+31,184,161);if(!letters[active])active=-1},move:drag,
   up(x,y){drag(x,y);this.cancel()},cancel(){active=-1;dy=0}
 }
});
addMode('fileDrop',8.8,g=>{
 const ids=g.mix([12,14,17]),seq=g.mix([12,14,17,12]),bins=[173,400,627];
 g.packed=ids.map(icon=>[icon,seq.filter(v=>v===icon).length]);
 let n=0,t0=0,drop=-1,impactX=0;
 const x=()=>drop>=0?impactX:400-281*cos((g.t-t0)*3.56),aim=()=>bins[ids.indexOf(seq[Math.min(n,3)])];
 const ready=()=>drop<0&&abs(x()-aim())<84;
 return {
   probe:()=>({p:ready()?[396,226]:null}),
   left(){
     box(400,87,708,64,'#624574',K,6,33);
     for(let j=0;j<14;j++)circ(83+j*49,87,19,W,K,4);
     bins.forEach((px,i)=>{box(px,320,201,147,ready()&&aim()===px?G:W,K,6,24);sprite(ids[i],px,322,108)});
     const y=drop<0?75:79+243*clamp((g.t-drop)/.31)**2;
     if(drop<0)dash(x(),99,x(),263);
     circ(x(),y,66,Y);sprite(seq[n],x(),y,97)
   },
   right(){padBig(g,seq[Math.min(n,3)],(ready()?'投放！':'等对准')+'　'+n+'/4',ready()?G:Y,n/4)},
   down(){if(drop<0){impactX=x();drop=g.t;sfx('soft')}},
   tick(){if(drop<0||g.t-drop<.31)return;
     if(abs(impactX-aim())<84){flashTap(g,400,188,seq[n],n);n++;if(n===4){g.win();return}}
     else sfx('error');
     t0=g.t;drop=-1
   }
 }
})
// CH.03
addMode('sideways',6.8,g=>{
 const list=g.mix([0,2,g.any([0,2])]),pts=[116,322,496,690];let n=0,hit=false,dx=0;
 const sign=()=>list[Math.min(n,2)]===0?1:-1;
 function act(x,y){
   if(hit)return;dx=clamp(x-g.press.x0,-221,221);
   if(abs(dx)<80)return;hit=true;
   if(dx*sign()>0||abs(y-g.press.y0)>abs(dx)*1.5)return g.fail('反着划呀！');
   flashTap(g,x,y,23,++n);g.puff(pts[n],254,51,0);if(n>=3)g.win()
 }
 return {
   probe:()=>({dir:[-sign(),0]}),
   left(){
     pts.forEach((x,i)=>{oval(x,298,88,48,i<=n?G:W);if(i===3)sprite(29,x,228,121,.17)});
     sprite(23,pts[n],217-8*abs(sin(g.t*6)),163,.08*sin(g.t*7));
     directionMark(sign(),0,400,65,143);counter(n,3)
   },
   right(){
     box(400,219,689,216,W,K,7,103);dash(119,219,673,219);circ(400+dx,218,91,T);sprite(23,400+dx,218,151,.12);
     chip('看主屏，划反向！',400,382,354,33)
   },
   down(){hit=false;dx=0},move:act,up(x,y){act(x,y);dx=0},cancel(){dx=0}
 }
});
addMode('eightArms',6.4,g=>{
 const missing=g.any([1,2,3,4]),arms=g.mix(ix(8,i=>i)).slice(0,8-missing),nums=g.mix([1,2,3,4]),pts=rowPos(4,225,724);
 g.total=missing;
 return {
  probe:()=>({p:pts[nums.indexOf(missing)]}),
  left(){
    for(let i of arms){
       const a=i*PI/4-PI/2+.04*sin(g.t*4+i);
       const x=400+266*cos(a),y=216+157*sin(a);
       const path=ix(15,j=>{let q=j/14;return [lerp(400,x,q)+14*sin(q*PI*2)*sin(a),lerp(216,y,q)+14*sin(q*PI*2)*cos(a)]});
       chain(path,K,25);chain(path,L,15);sprite(137,x,y,91,a+PI/2)
    }
    sprite(22,400,211,196,sin(g.t*4)*.06)
  },
  right(){
    sprite(137,307,67,107);label('× 8',465,64,49);
    pts.forEach(([x,y],i)=>keyCap(nums[i],x,y+12,154,169,[P,L,T,Y][i],70));
    chip('还缺几只手？',400,384,309,32)
  },
  down(x,y){let i=which(pts,x,y,181,213);if(i>=0)correct(g,x,y,nums[i]===missing,'还差 '+missing+' 只手！')}
 }
});
addMode('abyss',7.2,g=>{
 const a=g.random(0,TAU);
 const jelly=()=>[404+227*cos(g.t*1.63+a),200+89*sin(g.t*2.68+a)];
 let x=400,y=218,lit=0;
 function drag(u,v){x=clamp(u,43,757);y=clamp(v,44,396)}
 function litNow(){return !!g.press&&near(x,y,...jelly(),123)}
 return {
  probe:()=>({track:jelly()}),
  left(){
    const pt=jelly();box(400,198,763,372,'#182351',K,7,43);
    ctx.save();box(400,198,756,365,'#182351',null,0,40);ctx.clip();
    for(let i=0;i<9;i++)fade(.41,()=>sprite(i%2?20:26,111+(i*164)%603,68+(i*103)%257,74,i*.71));
    let on=litNow(),r=on?149:92;
    poly([[387,386],[413,386],[x+r,y],[x-r,y]],'#ffec8b64',null);
    circ(x,y,r,on?'#fff894':'#fffbda6e',null);
    sprite(24,...pt,on?173:129,.17*sin(g.t*5));
    if(on)sparks(...pt,126,g.t,5);
    ctx.restore();bar(400,414,566,lit/1.5)
  },
  right(){
    box(400,220,709,383,'#2a2b56',K,7,55);
    ctx.save();box(400,220,702,376,'#2a2b56',null,0,52);ctx.clip();
    const [u,v]=jelly();
    for(let i=0;i<3;i++)circ(u,v,46+i*17,null,'#e8f7ff98',4);
    sprite(24,u,v,112);
    circ(x,y,111,'#ffef935f',litNow()?G:Y,9);
    arc(x,y,93,-PI/2,-PI/2+TAU*clamp(lit/1.5),G,12);ctx.restore()
  },
  down:drag,move:drag,
  tick(dt){if(litNow()){lit+=dt;if(lit>=1.5)g.win()}}
 }
});
addMode('octoReach',7.9,g=>{
 const left=g.mix([0,1,2]),slots=[170,400,630],pos=i=>[slots[i],104+sin(g.t*3+i)*17];
 let n=0,shot=-1,target=1;
 const arm=()=>shot<0?0:sin(PI*clamp((g.t-shot)/.54));
 function scene(leftSide){
    const stretch=arm(),[x,y]=pos(target);
    for(let j=0;j<3;j++){const p=pos(j);circ(...p,82,W);sprite(left[n]===j?26:21,...p,127,.21*sin(g.t*5+j))}
    const tips=ix(17,i=>{let q=i/16*stretch;return [400+(x-400)*q+15*sin(q*TAU),331+(y-331)*q]});
    chain(tips,K,44);chain(tips,P,32);
    if(stretch)sprite(137,...tips[16],93,.1);
    sprite(22,400,314,177,.13*sin(g.t*3));
    if(leftSide)pointsLeft(g,n,3);
    else if(shot<0)for(let i of [0,1,2])arrow(400+(i-1)*103,264,slots[i],194,Y,21)
 }
 return {
  probe:()=>({p:shot<0?pos(left[n]):null}),
  left(){scene(true)},
  right(){scene(false)},
  down(x,y){if(shot>=0)return;
    let i=slots.findIndex((a,j)=>near(x,y,...pos(j),106));if(i<0)return;
    target=i;shot=g.t;sfx('bounce')
  },
  tick(){if(shot<0)return;
    if(g.t-shot>.27&&target!==left[n])return g.fail('河豚扎手！');
    if(g.t-shot>.54){shot=-1;flashTap(g,400,300,26,++n);if(n===3)g.win()}
  }
 }
})
// CH.04
addMode('coolDoor',7.3,g=>{
 const pts=gridPos(4,2,411,364),items=g.mix([73,9,2,84]),frog=items.indexOf(73);
 let f=0,held=false,open=false;
 function pull(u){
    if(!held||open)return;f=clamp((u-235)/346);
    if(f>.86){f=1;held=false;open=true;g.say('把藏在冷藏室的青蛙点出来','找到青蛙！');sfx('bounce')}
 }
 function fridge(){
    box(397,218,491,411,'#86c8de',K,7,37);box(397,218,430,364,'#e3f9fe',K,5,24);
    for(let i=0;i<2;i++)box(397,206+i*171,431,18,T,K,4,7);
    pts.forEach(([x,y],i)=>sprite(items[i],x,y,135,.04*sin(g.t*4+i)));
    let edge=168+455*f;
    if(!open){
      box((edge+629)*.5,218,629-edge,396,'#bfe7ff',K,7,27);
      box(edge+65,223,37,174,W,K,6,18);
      if(f<.39){sprite(45,449,174,108,.14);sprite(5,509,278,67,-.41)}
    }
    if(!f)arrow(268,320,508,320,Y,34)
 }
 return {
    probe:()=>open?{p:pts[frog]}:{drag:[[235,221],[578,222]]},
    left(){
      if(!open){sprite(30,400,210,303,f*.12);sprite(73,528,83,98,.27);bar(400,401,452,f)}
      else portrait(g,73,'别把我冻着！')
    },
    right:fridge,
    down(x,y){
      if(open){
        let i=which(pts,x,y,204,184);
        if(i>=0)correct(g,x,y,i===frog,'青蛙是绿的！')
      }else held=inside(x,y,232+452*f,221,156,296)
    },move:pull,up(x){pull(x);this.cancel()},cancel(){held=false;if(!open)f=0}
 }
});
function tunerFace(x,y,w,n,subject){
 local(x,y,0,()=>{
   for(let s of [-1,1]){line(0,-121,s*87,-185,K,12);circ(s*87,-185,12,Y)}
   box(0,0,530,300,T,K,8,32);
   box(-41,0,393,252,'#352f53',K,6,32);
   for(let i=0;i<8;i++)box(-203+46*i,-95,46,37,inks[i],null,0,1);
   sprite(subject,-131,27,151,.08);
   word(n,-3,22,72,Y,171);
   for(let y of [-74,21]){circ(208,y,34,W);line(199,y+18,214,y-18,K,6)}
   for(let i=0;i<3;i++)line(184,84+14*i,230,84+14*i,K,6)
 },w/530)
}
addMode('channelHop',7.2,g=>{
 const wanted=g.mix([1,3,5,7,9]).slice(0,2);
 let n=0,cur=6,freeze=0;
 const dest=()=>wanted[Math.min(n,1)];
 const names=[131,8,9,19,20,30,46,71,75,100];
 return {
   probe:()=>({p:g.t<freeze?null:[cur<dest()?602:198,276]}),
   left(){
     tunerFace(400,197,522,number(cur),names[cur]);
     chip('调到 '+number(dest())+' 台',400,392,301,35,g.t<freeze?G:K,g.t<freeze?K:W)
   },
   right(){
     box(400,213,658,380,'#644a99',K,7,66);box(400,102,531,101,K);
     label('CH. '+number(cur),400,103,58,G);
     for(let j of [-1,1])keyCap(j>0?'+':'−',400+j*167,270,252,149,j>0?Y:W,77);
     pointsLeft(g,n,2)
   },
   down(x,y){
     if(g.t<freeze||y<158||abs(x-400)<24)return;
     cur=clamp(cur+Math.sign(x-400),1,9);sfx('soft',.86+.043*cur);
     if(cur===dest()){flashTap(g,x,y,31,++n);freeze=g.t+.49;if(n===2)g.win()}
   }
 }
});
addMode('cords',7.6,g=>{
 const wiring=g.any([[1,2,0],[2,0,1],[2,1,0]]);
 const nodes=[171,400,629],inks=[R,T,Y],target=g.any([0,1,2]);
 let trail=[];
 function stroke(x,y,px,py){
    trail.push([x,y]);
    if(abs(x-g.press.x0)<51)return;
    const j=nodes.findIndex(u=>distanceLine(u,223,px,py,x,y)<67);
    if(j>=0)correct(g,x,y,j===target,'剪错线了！')
 }
 return {
    probe:()=>({drag:[[nodes[target]-105,216],[nodes[target]+94,223]]}),
    left(){
      for(let [j,x] of nodes.entries()){
        let u=nodes[wiring[j]],y=129+46*j;
        let p=[[x,67],[x,y],[u,y+71],[u,341]];
        chain(p,K,32);chain(p,inks[j],21);sprite(36,x,61,96);
        circ(u,365,53,W);sprite(j===target?118:j===1?31:35,u,363,83)
      }
    },
    right(){
      nodes.forEach((x,i)=>{
       for(let s of [-1,1])box(x,220+s*159,132,92,'#5b576c',K,5,21);
       line(x,87,x,357,K,67);line(x,87,x,357,inks[i],51);
       for(let k=-1;k<=1;k++)if(k)line(x-22,222+k*98,x+22,206+k*98,K,6);
       dash(x-86,223,x+86,223,K,7);
       if(!i)sprite(137,x-88,162,76,-.24)
      });
      if(trail.length)chain(trail,W,13)
    },
    down(x,y){trail=[[x,y]]},move:stroke,up(x,y){if(trail.length)stroke(x,y,...trail[trail.length-1]);trail=[]},cancel(){trail=[]}
 }
});
addMode('tumble',7.8,g=>{
 const pattern=g.any([[0,1,0,1],[0,0,1,0],[0,1,1,0]]);
 let n=0,held=false;
 const radius=v=>v?91:173,angle=()=>-PI/2+(g.t-1.38-n*1.42)*2.89;
 const inside=()=>pattern[n]===0;
 return {
   probe:()=>({p:inside()?[400,214]:null,hold:true,release:!inside()}),
   left(){
     for(let r of [173,91]){circ(400,211,r,null,K,43);circ(400,211,r,null,W,31)}
     const a=angle(),r=radius(pattern[n]);
     sprite(33,400+cos(a)*r,211+sin(a)*r,92,a*.66);
     sprite(35,400,211-radius(held),83,.09*sin(g.t*10));sprite(51,400,211,94);
     chip(n+' / 4',659,370,143,26)
   },
   right(){
     const ok=held===inside();
     padBig(g,held?35:33,inside()?'按住去内圈！':'松手回外圈！',ok?G:Y,n/4);
     for(let s of [-1,1])directionMark(s*(inside()?-1:1),0,400+246*s,213,53,T)
   },
   down(){held=true;sfx('soft')},up(){held=false;sfx('tap')},cancel(){held=false},
   tick(){if(angle()>=-PI/2){if(held!==inside())return g.fail('熨斗撞进来啦！');
     g.puff(400,66,33,0);sfx('good');if(++n===4)g.win()
   }}
 }
})
// CH.05
addMode('globeNet',7.1,g=>{
 let trail=[],sum=0;
 function clearPath(){trail=[];sum=0}
 function lineTo(x,y){
    const last=trail[trail.length-1];
    if(hypotFromCenter(x,y)<83||(last&&distanceLine(400,219,...last,x,y)<81)){
       if(trail.length)sfx('error');clearPath();return
    }
    if(last){
       const a=Math.atan2(last[1]-219,last[0]-400),b=Math.atan2(y-219,x-400);
       sum+=cycle(b-a+PI,TAU)-PI;
    }
    trail.push([x,y]);if(abs(sum)>TAU*.908){g.puff(400,221,48,0);g.win()}
 }
 function hypotFromCenter(x,y){return hyp(x-400,y-219)}
 return {
   probe:()=>({spin:1}),
   left(){
     sprite(48,400,215,258,.12*sin(g.t*3));oval(400,222,258,117,null,K,7,.22);
     let a=sum+.65;const u=241*cos(a),v=129*sin(a);
     sprite(42,400+u,222+v,124,a*.44);
     bar(400,408,431,abs(sum)/(TAU*.9))
   },
   right(){
     box(400,220,691,421,'#423977',K,7,56);
     for(let i=0;i<18;i++)star(106+(i*127)%580,46+(i*71)%351,6+(i%5),Y,i+.28*g.t,4,null);
     sprite(48,400,219,156);circ(400,219,86,null,R,6);
     ctx.setLineDash([15,12]);circ(400,219,149,null,W,6);ctx.setLineDash([]);
     if(trail.length){
       chain(trail,K,17);chain(trail,Y,11);sprite(41,...trail[trail.length-1],83,sum+.5)
     }else{arrow(506,108,548,175,G,24);sprite(41,550,223,98,1.7)}
   },
   down(x,y){clearPath();lineTo(x,y)},move:lineTo,up:clearPath,cancel:clearPath
 }
});
addMode('rocketRun',7.2,g=>{
 const s=g.any([1,-1]),points=[[397,366],[400+143*s,256],[400-125*s,126],[400-125*s,33]];
 let path=[],n=1,live=false;
 function reset(){live=false;n=1;path=[]}
 function drag(x,y){
    if(!live)return;
    let [u,v]=path[path.length-1],goal=points[n];
    if(goal&&y<=goal[1]+9&&v>goal[1]-8){
       const nx=lerp(u,x,clamp((goal[1]-v)/(y-v||.001)));
       if(abs(nx-goal[0])>102){sfx('error');g.shake=6;reset();return}
       g.puff(goal[0],goal[1],45);sfx('good',.90+.23*n,1);n++
    }
    path.push([x,y]);if(n===3&&y<74)g.win()
 }
 function sky(left){
    for(let j=1;j<3;j++){
       let [x,y]=points[j];
       for(let dir of [-1,1]){
          let px=x+dir*116;
          line(px,y,dir===1?747:53,y,K,34);line(px,y,dir===1?747:53,y,'#6c598d',18);sprite(46,px,y,61)
       }
       oval(x,y,104,25,'#80faad6b',K,6);arc(x,y,13,0,TAU,G,15);
       if(n>j)check(x,y,28);
       else if(!left)arrow(x,y+37,x,y-31,G,20)
    }
    let [x,y]=path[path.length-1]||points[0];
    if(path.length){chain(path,W,16);chain(path,R,8)}
    if(!left&&!live){
       ctx.setLineDash([9,14]);chain(points,Y,7,true);ctx.setLineDash([])
    }
    if(live)sprite(105,x,y+41,77,PI);
    sprite(41,x,y,115,-.78);
    if(left){sprite(45,points[3][0],42,71,.29*sin(g.t*4));chip('星门 '+Math.min(2,n-1)+' / 2',158,49,204,26)}
 }
 return {
  probe:()=>({drag:points}),left:()=>sky(true),right:()=>sky(false),
  down(x,y){if(near(x,y,...points[0],108)){live=true;path=[points[0]]}},move:drag,
  up(x,y){drag(x,y);reset()},cancel:reset
 }
});
addMode('robotAudit',9.2,g=>{
 const stream=g.mix([1,1,1,g.any([1,-1]),g.any([1,-1])]);
 stream.unshift(1);if(stream[1]<0&&stream[2]<0)[stream[2],stream[3]]=[stream[3],stream[2]];
 const total=stream.reduce((a,b)=>a+b,0),answers=g.mix([2,3,4,5,6]),pts=rowPos(5,223,743),duration=.84;
 g.total=total;
 let ticked=-1;
 const part=()=>Math.floor(g.t/duration);
 return {
  probe:()=>({p:part()>=stream.length?pts[answers.indexOf(total)]:null}),
  left(){
    box(398,265,711,233,'#554378',K,6,34);box(401,264,635,177,K,W,6,26);
    for(let j of [-1,1])for(let k=0;k<3;k++)circ(400+j*302,203+k*54,9,G,null);
    const j=part(),i=stream[j];
    if(i){
       const x=i>0?119+320*(g.t/duration-j):401+287*(g.t/duration-j);
       sprite(49,x,244+9*sin(g.t*21),132,.1*sin(g.t*21));
       chip(i>0?'进入 +1':'出去 −1',400,67,253,36,i>0?G:Y,K);
       arrow(i>0?129:468,125,i>0?330:672,125,i>0?G:Y,25)
    }
    box(397,251,163,279,'#948cda',K,8,31);box(397,220,131,161,'#d2f8fd',K,6,13);
    word('?',398,218,84,Y);
    for(let i=0;i<4;i++)line(348,323+i*12,452,323+i*12,K,5)
  },
  right(){
    if(part()<stream.length){
      sprite(49,401,190,205,.13*sin(g.t*4));bar(400,364,479,g.t/(duration*stream.length),T);
      chip('从 0 开始数',400,43,262,29)
    }else{
      chip('舱里剩几台？',400,67,303);
      pts.forEach(([x,y],j)=>keyCap(answers[j],x,y,127,164,[T,Y,P,B,G][j],59))
    }
  },
  tick(){if(part()!==ticked){ticked=part();if(ticked<=stream.length)sfx(ticked===stream.length?'go':stream[ticked]===1?'soft':'bounce',1,.7)}},
  down(x,y){if(part()<stream.length)return;let i=which(pts,x,y,147,202);if(i>=0)correct(g,x,y,answers[i]===total,'舱里剩 '+total+' 台！')}
 }
});
addMode('phoneET',7.4,g=>{
 const target=g.any([72,135,299,365]);
 let y=220,time=0;
 const locked=()=>abs(y-target)<29;
 function signal(h,ink,phase,width){
    const t=g.t;
    const path=ix(121,i=>[147+4.63*i,245+76*sin(i*.13*(.56+h/184)-t*3+phase)]);
    chain(path,ink,width)
 }
 function drag(x,v){y=clamp(v,56,382)}
 return {
   probe:()=>({track:[442,target]}),
   left(){
     box(421,240,625,221,'#272044',K,7,29);
     for(let i=0;i<17;i++)line(143+i*35,150,143+i*35,330,'#ffffff21',3);
     line(131,243,703,243,W,2);
     signal(target,Y,0,11);signal(y,locked()?G:T,0,6);
     sprite(43,220,90+sin(g.t*5)*4,151,-.15);sprite(18,640,88,123,.16);
     chip(locked()?'信号接通！':'把绿线调到黄线上',411,69,298,28,locked()?G:K,locked()?K:W);
     bar(400,398,482,time/.57)
   },
   right(){
     box(400,217,339,403,'#5a4982',K,7,41);
     line(399,62,399,374,K,52);
     for(let i=0;i<9;i++)line(281,67+i*38,518,67+i*38,W,4);
     line(266,target,535,target,Y,21);
     card(400,y,303,79,locked()?G:T);line(327,y,473,y,K,8);
     for(let side of [-1,1]){arrow(400+side*244,203,400+side*244,70,Y,32);arrow(400+side*244,233,400+side*244,369,Y,32)}
   },
   down:drag,move:drag,tick(dt){time=locked()?time+dt:0;if(time>=.57)g.win()}
 }
})
// CH.06
addMode('looseTooth',6.6,g=>{
 const pts=rowPos(5,246,675),loose=Math.floor(g.rand()*5);
 let active=-1,h=0;
 function smile(big){
    box(400,255,733,319,'#ff7e85',K,7,158);box(400,249,671,249,'#932957',K,6,132);
    oval(390,311,213,65,P,K,5);
    pts.forEach(([x,y],j)=>{
       const looseOne=j===loose;
       const y0=y-(active===j?h:0)+(looseOne?12*sin(g.t*16):0);
       if(looseOne&&h>44)sprite(104,x,y+39,88);
       sprite(54,x,y0,132,looseOne?.27*sin(g.t*13):0)
    });
    if(big)chip('只有一颗在跳舞',400,53,311);
    else for(let s of [-1,1])arrow(400+s*277,133,400+s*277,42,Y,22)
 }
 function drag(x,y){
    if(active===-1)return;h=clamp(g.press.y0-y,0,153);
    if(h>106){if(active!==loose)return g.fail('这颗在上班！');
      g.puff(...pts[loose],104);g.win()
    }
 }
 return {
   probe:()=>({drag:[pts[loose],[pts[loose][0],87]]}),
   left(){smile(true)},right(){smile(false)},
   down(x,y){active=which(pts,x,y,135,228);h=0},move:drag,
   up(x,y){drag(x,y);this.cancel()},cancel(){active=-1;h=0}
 }
});
addMode('paperFall',6.3,g=>{
 let n=0,y=171,grab=false;
 function drag(x,v){
    if(!grab)return;
    y=clamp(v,171,384);
    if(y>341){grab=false;n++;y=171;sfx('hit');g.puff(402,286,55);if(n===2)g.win()}
 }
 return {
   probe:()=>({drag:[[403,151],[400,377]]}),
   left(){
     sprite(57,409,304,243);const q=(n+(y-171)/194)*.5;
     let p=ix(26,i=>[402+212*q*sin(i*.47)*i/25,66+i*11.33]);
     chain(p,K,79);chain(p,W,68);
     sprite(55,400,87,136,TAU*q);
     sprite(50,452+126*q,268-131*q,142,.25-q*.47);pointsLeft(g,n,2)
   },
   right(){
     const h=y-76;
     box(400,(y+109)/2,285,h+77,W,K,6,9);
     for(let i=0;i<6;i++){let v=y+11-i*52;if(v>129)dash(272,v,528,v,'#908aa3',5)}
     box(400,77,333,105,W,K,6,43);oval(269,77,47,52,'#dbe1eb');circ(269,77,25,K);
     for(let s of [-1,1])arrow(400+231*s,156,400+231*s,336,T,35);
     sprite(137,400,y,123,.25);chip(n+' / 2',665,392,112,24)
   },
   down(x,v){grab=inside(x,v,400,160,369,229)},move:drag,up(x,v){drag(x,v);this.cancel()},cancel(){grab=false;y=171}
 }
});
addMode('soapy',6.5,g=>{
 const goal=g.random(132,177);let r=28,press=false;
 const ready=()=>abs(r-goal)<24;
 function foam(){
   const y=211;
   circ(400,y,r,'#ffffffaa',K,8);arc(400,y,Math.max(10,r-7),3.34,4.92,W,9);
   arc(400,y,Math.max(12,r-9),.19,1.82,'#8bddff',12);
   ctx.setLineDash([19,13]);circ(400,y,goal,null,ready()?G:Y,8);ctx.setLineDash([]);
   sprite(50,400+goal,y,115,.19*abs(sin(g.t*5)));
   sprite(56,361,235,117,-.33)
 }
 return {
   probe:()=>({hold:true,p:[401,206],release:ready()}),
   left(){foam();if(ready())check(274,128,46)},
   right(){padBig(g,51,ready()?'松手！':press?'还差一点':'按住吹',ready()?G:Y,r/goal)},
   tick(dt){if(press){r+=dt*71;if(r>=goal+24)g.fail('泡泡吹破了！')}},
   down(){press=true;sfx('soft')},
   up(){if(!press)return;press=false;if(ready())g.win();else if(r>59)g.fail('还没碰到！');else r=28},cancel(){press=false;r=28}
 }
});
addMode('drain',7.6,g=>{
 let n=0,time=0,start=g.random(-2.9,-1.3);
 const a=()=>start+time*2.56,ok=()=>cos(a())>.832;
 return {
   probe:()=>({p:ok()?[400,220]:null}),
   left(){
     oval(397,204,321,179,'#27b6eb',K,7);oval(397,204,278,145,'#58d5ff',W,7);
     circ(400,205,77,'#556180',K,8);
     for(let j=0;j<6;j++){const w=j*TAU/6;circ(400+49*cos(w),205+49*sin(w),13,K,null)}
     circ(640,205,81,'#bcff57',K,7);circ(640,205,67,null,W,6);
     for(let j=0;j<4;j++){const p=a()+j*TAU/4;let x=400+240*cos(p),y=203+108*sin(p);sprite([50,58,52,51][j],x,y,125,.08*sin(g.t*6+j))}
     counter(n,2,400,410)
   },
   right(){padBig(g,ok()?50:58,ok()?'捞！':'等小鸭',ok()?G:T,n/2)},
   tick(dt){time+=dt},
   down(x,y){if(!ok())return g.fail('捞上来别的了！');
     flashTap(g,x,y,50,++n);g.puff(635,200,50,0);
     if(n===2)g.win();else{start=-3.76;time=0}
   }
 }
})
// CH.07
addMode('pyramid',8.6,g=>{
 const order=g.mix([1,2,3]),choices=g.mix([1,2,3]),top=rowPos(3,96,698),bot=rowPos(3,321,698);
 g.packed=order.map(n=>[68,n]);
 let drag=-1,x=0,y=0,done=[];
 function pins(n,u,v,col){
    card(u,v,188,146,col);for(let i=0;i<n;i++)sprite(68,u+(i-(n-1)/2)*51,v,91)
 }
 function move(u,v){
    if(drag<0)return;
    x=u;y=v;
    const i=which(top,x,y,228,193);if(i<0)return;
    let goal=choices[drag];if(order[i]!==goal)return;
    drag=-1;done.push(goal);flashTap(g,x,y,68,done.length);if(done.length===3)g.win()
 }
 return {
   probe:()=>{let j=choices.findIndex(n=>!done.includes(n));return {drag:[bot[j],top[order.indexOf(choices[j])]]}},
   left(){
     box(400,305,728,87,'#b95536',K,6,22);
     order.forEach((n,i)=>{
        let x=top[i][0];pins(n,x,182,done.includes(n)?G:W);
        chip(n+' 个',x,306,126,28)
     });pointsLeft(g,done.length,3)
   },
   right(){
     top.forEach(([u,v],i)=>{let n=order[i];if(done.includes(n))pins(n,u,v,G);
       else{card(u,v,191,150,W);label(n,u,v,57)}
     });
     bot.forEach(([u,v],i)=>{if(!done.includes(choices[i])&&drag!==i)pins(choices[i],u,v,Y)});
     if(drag>=0)pins(choices[drag],x,y,T);
     else for(let s of [-1,0,1])arrow(400+s*235,248,400+s*235,186,Y,17)
   },
   down(u,v){const j=which(bot,u,v,215,209);if(j>=0&&!done.includes(choices[j])){drag=j;x=u;y=v}},move,
   up(u,v){move(u,v);drag=-1},cancel(){drag=-1}
 }
});
addMode('skate',7,g=>{
 const start=g.any([-1,1]);let n=0,hit=false,m=0;
 const side=()=>start*(n%2?-1:1);
 function move(x,y){
   if(hit)return;let dx=x-g.press.x0,dy=y-g.press.y0;
   m=clamp(hyp(dx,dy)/124);
   if(hyp(dx,dy)<104)return;
   if(dy>36&&dx*side()>39){hit=true;flashTap(g,x,y,65,++n);if(n===4)g.win()}
   else if(dx*side()<-76||dy<-56){sfx('error');hit=true}
 }
 return {
  probe:()=>({dir:[side(),1]}),
  left(){
    poly([[348,41],[452,41],[766,401],[37,401]],'#9b7fe7',K,7);
    for(let j=0;j<5;j++){let q=cycle(j/5+g.t*.58,1);line(400,61+308*q*q,400,65+363*q*q,W,9)}
    for(let s of [-1,1]){
      let x=400+s*53+sin(g.t*4)*16,y=307-56*(side()===s?1:0);
      sprite(65,x,y,139,s*.15,s>0)
    }
    sprite(60,400+side()*23,157,188,side()*.19);pointsLeft(g,n,4)
  },
  right(){
    for(let s of [-1,1]){
      const active=side()===s;
      local(400+158*s,199,-s*.69,()=>{
        box(0,0,168,361,active?Y:W,K,6,84);arrow(0,-98,0,119,active?G:'#ddd8dc',38);
        if(active)sprite(65,0,-93+161*m,109,.56)
      })
    }
    chip(side()===1?'右下划':'左下划',400,387,218,33)
  },
  down(){hit=false;m=0},move,up(x,y){move(x,y);m=0},cancel(){m=0}
 }
});
addMode('pinRevenge',7.9,g=>{
 let n=0,fly=-1,t0=0,cool=0;
 const x=()=>663-(g.t-t0)*(302+41*n);
 const ok=()=>x()<313&&x()>126&&fly<0;
 function ball(px,y){
    circ(px,y,67,'#55489f',K,8);
    local(px,y,g.t*4,()=>{for(let p of [[-22,4],[7,-18],[13,13]])circ(p[0],p[1],10,K,null);arc(0,0,53,3.59,4.69,W,6)})
 }
 return {
  probe:()=>({p:ok()&&g.t>=cool?[401,218]:null}),
  left(){
    box(400,313,739,81,'#c67942',K,6,23);box(221,245,183,162,G,K,5,34);
    sprite(68,99,197,166,-.23);sprite(60,658,100,175,-.08);
    if(fly>=0){
      const q=clamp((g.t-fly)*2.5);
      ball(244+419*q,221-409*q+301*q*q);sprite(134,207,217,139,.13)
    }else ball(x(),214);
    pointsLeft(g,n,3)
  },
  right(){padBig(g,134,ok()?'反击！':fly>=0?'打中了！':'等球进绿区',ok()?G:Y,n/3)},
  down(x,y){if(fly>=0||g.t<cool)return;
    if(ok()){fly=g.t;flashTap(g,x,y,61,n+1)}else{cool=g.t+.31;sfx('error')}
  },
  tick(){if(fly>=0){
     if(g.t-fly>.4){g.puff(626,132,68,0);if(++n===3)g.win();else{fly=-1;t0=g.t}}
  }else if(x()<62)g.fail('被球抢先了！')}
 }
});
addMode('goldenGoal',7.1,g=>{
 let launch=-1,stop=0;
 const offset=g.random(2.95,5.33);
 const angle=()=>launch<0?offset+g.t*2.29:stop;
 const open=()=>sin(angle())>.81;
 return {
  probe:()=>({p:open()?[400,212]:null}),
  left(){
    box(400,170,276,183,W,K,6,24);
    for(let i=0;i<6;i++)line(292+i*44,87,292+i*44,251,'#aba4b8',4);
    for(let i=0;i<4;i++)line(271,106+i*43,528,106+i*43,'#aba4b8',4);
    let a=angle();
    arc(400,175,142,a+.65,a+TAU-.65,K,38);arc(400,175,142,a+.65,a+TAU-.65,R,24);
    for(let i of [-1,1])circ(400+142*cos(a+i*.65),175+142*sin(a+i*.65),22,Y);
    sprite(67,400,172,123,.15*sin(g.t*5));
    if(open()&&launch<0)arrow(400,347,400,241,G,30);
    const q=launch<0?0:clamp((g.t-launch)*2.1);
    sprite(61,400,379-q*203,107-32*q,q*TAU)
  },
  right(){padBig(g,64,open()?'射门！':'等下方开口',open()?G:Y)},
  down(){if(launch<0){stop=angle();launch=g.t;sfx('hit')}},
  tick(){if(launch>=0&&g.t-launch>.43){if(open())g.win();else g.fail('碰到横杆了！')}}
 }
})
// CH.08
addMode('rabbit',7.8,g=>{
 const from=rowPos(3,353,698),holes=rowPos(3,122,708),order=g.mix([0,1,2]);
 let eaten=[],grab=-1,px=0,py=0,lock=0;
 function move(x,y){
    if(grab<0)return;px=x;py=y;
    const i=eaten.length;
    if(near(x,y,...holes[order[i]],107)){
       eaten.push(grab);grab=-1;lock=g.t+.26;flashTap(g,x,y,8,eaten.length);
       if(eaten.length===3)g.win()
    }
 }
 return {
  probe:()=>({wait:lock,drag:[from.find((_,i)=>!eaten.includes(i)),holes[order[eaten.length]]]}),
  left(){
    let n=eaten.length;
    sprite(72,400,181,274+n*23,.06*sin(g.t*4));
    sprite(97,401,256,114+26*Number(g.t<lock),.05);
    for(let i of [-1,1])sprite(8,400+219*i,218+36*sin(g.t*6+i),162,i*.3);
    pointsLeft(g,n,3)
  },
  right(){
    holes.forEach(([x,y],i)=>{oval(x,y+48,102,52,'#8b6048',K,7);oval(x,y+42,85,34,K);
      if(order[eaten.length]===i&&g.t>=lock)sprite(72,x,y,165,.04*sin(g.t*4));
      else sprite(104,x+51,y+71,68,.6)
    });
    from.forEach(([x,y],i)=>{if(!eaten.includes(i)&&grab!==i){circ(x,y,76,W);sprite(8,x,y,130)}});if(grab>=0)sprite(8,px,py,139,-.2)
  },
  down(x,y){if(g.t<lock)return;let i=which(from,x,y,195,188);if(i>=0&&!eaten.includes(i)){grab=i;px=x;py=y}},move,
  up(x,y){move(x,y);grab=-1},cancel(){grab=-1}
 }
});
addMode('leash',7.4,g=>{
 let x=284,happy=0;
 const dx=()=>551+106*sin(g.t*2.56)+43*cos(g.t*4.1),goal=()=>dx()-247;
 const ok=()=>abs(x-goal())<79;
 function move(u){x=clamp(u,84,685)}
 return {
   probe:()=>({track:[goal(),227]}),
   left(){
     const u=dx(),height=169+72*clamp((x-goal()+89)/130);
     let path=ix(23,i=>[lerp(x,u,i/22),202+sin(PI*i/22)*(height-149)]);
     box(400,329,760,46,'#61bc4d',K,5,16);
     chain(path,K,16);chain(path,ok()?T:R,8);sprite(71,u,204-9*abs(sin(g.t*13)),191,.07*sin(g.t*8));
     sprite(93,x,210,147,-.67);chip(!g.press?'抓住骨头':ok()?'跟上了！':x>goal()?'绳子太松':'绳子太紧',400,52,264,31);
     bar(400,399,467,happy/2.13)
   },
   right(){
     box(400,222,700,162,W,K,6,78);box(goal(),222,159,155,G,K,5,33);
     dash(90,222,707,222);sprite(93,x,221,148,-.16);sprite(71,dx(),89,108,.22);
     chip('骨头留在绿区里',400,387,336,33)
   },
   down:move,move,
   tick(dt){if(g.press&&ok()){happy+=dt;if(happy>=2.13)g.win()}}
 }
});
addMode('faceWash',6.2,g=>{
 const spots=[[-94,-56],[96,-57],[0,4],[-69,98],[71,92]];
 const gone=new Set();
 let x=0,y=0;
 function cat(left){
   const cx=left?386:400,cy=200;
   sprite(70,cx,cy,341,-.05);
   spots.forEach(([u,v],i)=>{
     if(gone.has(i))return;
     for(let j=0;j<5;j++)circ(cx+u+21*cos(j*1.26),cy+v+17*sin(j*1.26),21,'#562948',null);
     circ(cx+u,cy+v,27,'#562948',null);circ(cx+u-14,cy+v-8,9,'#905e70',null)
   });
   if(left)pointsLeft(g,gone.size,5);
   else if(g.press)sprite(59,x,y,119,.32*sin(g.t*12));
   else for(let s of [-1,1]){sprite(59,400+256*s,216,121,.28*s);arrow(400+255*s,322,400+173*s,306,Y,22)}
 }
 function wipe(u,v,a=u,b=v){
   x=u;y=v;
   spots.forEach(([px,py],i)=>{
     if(gone.has(i)||distanceLine(400+px,200+py,a,b,x,y)>59)return;
     gone.add(i);g.puff(400+px,200+py,51,1);sfx('tick',1.36);
     if(gone.size===5)g.win()
   })
 }
 return {
  probe:()=>({drag:spots.map(([x,y])=>[400+x,200+y])}),
  left:()=>cat(true),right:()=>cat(false),down:wipe,move:wipe
 }
});
addMode('chicks',8.5,g=>{
 const pts=[[130,102],[399,88],[679,102],[126,324],[667,327]];
 const critters=g.mix([76,76,76,71,78]);
 let count=0,active=-1,u=0,v=0;
 function nest(x,y,k){
   oval(x,y+37,139*k,48*k,'#a05a32',K,6);oval(x,y+26,122*k,40*k,'#5b4125',K,5);
   for(let j=0;j<count;j++)sprite(76,x+(j-1)*61*k,y+4*sin(g.t*8+j),102*k,.15*(j-1));
   for(let i=0;i<14;i++)line(x+(i-7)*18*k,y+40*k,x+(i-4)*18*k,y+69*k,'#e8a42d',11*k)
 }
 function move(x,y){
    if(active<0)return;u=x;v=y;
    if(near(x,y,400,285,108)){
       critters[active]=-1;active=-1;flashTap(g,x,y,76,++count);if(count===3)g.win()
    }
 }
 return {
  probe:()=>({drag:[pts[critters.indexOf(76)],[400,288]]}),
  left(){
    sprite(76,486,133,202,.11);sprite(71,144,237,163,.14);
    nest(413,257,1.42);pointsLeft(g,count,3)
  },
  right(){
    circ(400,287,115,G,K,6);nest(400,288,.83);
    pts.forEach(([x,y],i)=>{if(critters[i]!==-1&&active!==i)sprite(critters[i],x,y+sin(g.t*6+i)*8,135,.14*sin(g.t*5+i*2),false,true)});
    if(active>=0)sprite(76,u,v,134,-.24)
  },
  down(x,y){
    const i=which(pts,x,y,184,185);if(i<0||critters[i]<0)return;
    if(critters[i]!==76)return g.fail('小鸡没有四条腿！');
    active=i;u=x;v=y
  },move,up(x,y){move(x,y);active=-1},cancel(){active=-1}
 }
});
addMode('rainDog',7.2,g=>{
 const drops=g.mix([0,1,2,3]);let n=0,did=false;
 function fling(x,y){
    if(did)return;
    let u=x-g.press.x0,v=y-g.press.y0;if(hyp(u,v)<79)return;
    did=true;if(angleDir(u,v)!==drops[n]){sfx('error');return}
    g.puff(400+u,211+v,51,0,9);flashTap(g,x,y,51,++n);if(n===4)g.win()
 }
 return {
  probe:()=>({dir:dirs[drops[n]]}),
  left(){
    sprite(71,400,218,247,.19*sin(g.t*10+n));
    drops.forEach((d,i)=>{if(i<n)return;let [u,v]=dirs[d],x=400+193*u,y=218+145*v;
      circ(x,y,59,i===n?Y:W);sprite(51,x,y,91,.23)
    })
  },
  right(){
    let [x,y]=dirs[drops[Math.min(n,3)]];
    box(400,219,630,393,W,K,6,77);sprite(71,400-93*x,220-63*y,161,.12*sin(g.t*7));
    arrow(400+13*x,220+21*y,400+192*x,220+146*y,T,43);
    sprite(51,400+211*x,220+157*y,73)
  },
  down(){did=false},move:fling,up:fling
 }
});
addMode('tongue',6.3,g=>{
 const offset=g.any([-1,1]);let launch=-1,tx=400;
 const target=()=>launch<0?400-262*cos(g.t*2.43)*offset:tx;
 const ready=()=>abs(target()-400)<97;
 return {
   probe:()=>({p:ready()?[400,220]:null}),
   left(){
     box(400,143,707,38,'#9ace28',K,5,22);
     box(400,143,181,41,G,K,5,18);
     sprite(79,target(),82,119,.13*sin(g.t*7));
     sprite(73,400,326,204,.03*sin(g.t*7));
     if(launch>=0){let q=clamp((g.t-launch)*4);
       line(400,323,400,326-q*226,K,38);line(400,323,400,326-q*226,P,27);
       circ(400,326-q*226,25,P)
     }else dash(400,179,400,247,K,5)
   },
   right(){padBig(g,73,ready()?'出舌！':'等蜗牛到中间',ready()?G:Y)},
   down(){if(launch<0){tx=target();launch=g.t;sfx('bounce')}},
   tick(){if(launch>=0&&g.t-launch>.31){if(ready())g.win();else g.fail('只舔到了空气！')}}
 }
})
// CH.09
addMode('puddingBeat',7.5,g=>{
 let y=115,vy=0,bounces=0,readyAt=-1;
 const ok=()=>readyAt>=0;
 return {
  probe:()=>({p:ok()?[402,227]:null}),
  left(){
    spotlight(400,280,'#fffadb77',235);
    for(let s of [-1,1]){
      sprite(82,400+247*s,207+65*sin(g.t*7+s*.35),126,g.t*3);
      for(let j=0;j<4;j++)circ(400+s*(128+j*58),379,21,inks[(Math.floor(g.t*11)+j)%7])
    }
    oval(400,351,166,37,ok()?G:W,K,8);
    let h=ok()?.77:clamp(1+vy*.00012,.84,1.17);
    local(400,y,0,()=>sprite(83,0,0,173,.06*sin(g.t*8)),1/h,h);
    pointsLeft(g,bounces,3)
  },
  right(){padBig(g,83,ok()?'弹！':'等它落下',ok()?G:P,bounces/3)},
  down(x,v){
    if(!ok()){sfx('error');return}
    vy=-729;y=274;readyAt=-1;flashTap(g,x,v,83,++bounces);g.puff(400,312,86,0);if(bounces===3)g.win()
  },
  tick(dt){
    if(!ok()){vy+=1278*dt;y+=vy*dt;if(y>=279){y=279;vy=0;readyAt=g.t;sfx('soft')}}
    else if(g.t-readyAt>.73)g.fail('布丁不跳了！')
  }
 }
});
addMode('cherryTop',8.9,g=>{
 const pts=gridPos(6,3,568,269).map(([x,y])=>[x,y-59]),goal=g.mix([0,1,2,3,4,5]).slice(0,3);
 let done=[],u=400,v=367,grab=false;
 function cake(left){
   box(400,194,601,255,'#cb6b57',K,6,41);
   box(400,160,602,264,'#fff5cc',K,6,41);
   for(let i=0;i<12;i++)oval(148+i*46,46,20,11,P,K,3);
   pts.forEach(([x,y],i)=>{
     const show=left&&goal.includes(i),has=done.includes(i);
     circ(x,y,48,show||has?G:W,K,5);
     if(has)sprite(88,x,y,82,.09);
     else if(show)label('＋',x,y,46)
   });
   if(left)pointsLeft(g,done.length,3);
   else{
      if(!grab)for(let d of [-1,1])arrow(400+d*105,375,400+d*105,312,T,19);
      sprite(88,u,v,111,.1*sin(g.t*4))
   }
 }
 function drop(x,y){
   if(!grab)return;
   let i=pts.findIndex(p=>near(x,y,...p,76));
   if(i>=0&&!done.includes(i)){
     if(!goal.includes(i))return g.fail('摆错位置啦！');
     done.push(i);flashTap(g,x,y,88,done.length);if(done.length===3)g.win()
   }
   stop()
 }
 function stop(){grab=false;u=400;v=367}
 return {
   probe:()=>({drag:[[400,372],pts[goal[done.length]]]}),
   left:()=>cake(true),right:()=>cake(false),
   down(x,y){grab=near(x,y,u,v,95)},move(x,y){if(grab){u=x;v=y}},up:drop,cancel:stop
 }
});
addMode('sweetMilk',6.4,g=>{
 let q=.08,on=false;
 const ok=()=>q>=.615&&q<=.79;
 function cup(){
    const y=352-q*298;
    box(400,204,261,327,'#fffaff',K,7,35);
    ctx.save();box(400,203,247,313,null,null,0,27);ctx.clip();
    box(400,(y+369)/2,254,369-y,'#e89561',null,0,0);
    if(on)line(400,33,400,y+12,'#df7947',27);
    for(let i=0;i<47;i++){let x=277+i*5.5;circ(x,y+4*sin(i*.4+g.t*10),7,'#fff1db',null)}
    for(let i=0;i<13;i++)circ(306+(i*47)%199,310+i%3*16,14,'#4d2947',K,3);
    ctx.restore();
    for(let i=0;i<=10;i++){let h=352-i*29.8;line(501,h,i===7?566:527,h,K,i===7?8:4)}
    box(401,144,265,51,'#67e55170','#1b662c',5,9);
    sprite(89,340,51,100,on?.91:.23);
    chip('七分',653,145,133,28,G,K);
    label(Math.round(q*100)+'%',163,225,49);
    for(let s of [-1,1]){circ(400+s*43,214,14,K);circ(395+s*43,210,6,W,null)}
    arc(400,227,27,.33,2.81,K,6);arc(400,227,36,.61,2.5,W,4)
 }
 return {
  probe:()=>({p:[403,220],hold:true,release:ok()}),
  left:cup,right(){padBig(g,80,ok()?'现在松手！':'按住加甜',ok()?G:Y,q)},
  down(){on=true;sfx('soft')},
  tick(dt){if(on){q+=dt*(.27+.04*sin(g.t*7));if(q>.79)g.fail('超甜警告！')}},
  up(){if(on){on=false;if(ok())g.win();else if(q>.2)g.fail('还不够甜！')}},
  cancel(){on=false}
 }
});
addMode('sour',6.1,g=>{
 let dir=g.any([-1,1]),f=0,n=0,grab=false;
 function squeeze(x,y){
   if(!grab)return;
   f=clamp(1-(x-400)*dir/214);
   if(f>.82){grab=false;f=0;dir*=-1;flashTap(g,x,y,84,++n);g.puff(400,255,54,0);if(n===2)g.win()}
 }
 return {
   probe:()=>({drag:[[400+dir*211,226],[400,226]]}),
   left(){
     for(let j=0;j<4;j++){
       const slump=j<n*2;
       sprite(54,178+147*j,274+(slump?44:0),147,slump?1.11:.05*sin(g.t*5+j))
     }
     sprite(84,400,104,169,.26*dir);
     for(let i=0;i<3;i++)if(f>.04||n>0){
       let q=cycle(g.t*2+i*.33,1);oval(402+75*(i-1)*q,139+114*q*q,12,17,G,K,3)
     }
     pointsLeft(g,n,2)
   },
   right(){
      circ(400,223,166,W,K,8);
      for(let i=0;i<8;i++){
         let a=i*PI/4;ctx.beginPath();ctx.moveTo(400,223);ctx.arc(400,223,153,a+.025,a+PI/4-.025);ctx.closePath();
         paint(i%2?'#c4f72c':'#a6e849',K,4)
      }
      circ(400,223,38,W);sprite(134,400-dir*223,219,156,0,dir<0);
      const x=400+dir*226*(1-f);
      arrow(400+dir*194,223,400,223,Y,33);sprite(134,x,219,167,.21*dir,dir>0)
   },
   down(x,y){grab=near(x,y,400+dir*217,219,147)},move:squeeze,up(x,y){squeeze(x,y);grab=false;f=0},cancel(){grab=false;f=0}
 }
})
// CH.10
addMode('sleepMask',7.2,g=>{
 const locks=[false,false],heights=g.mix([114,313]);
 const ends=j=>[111+j*578,heights[j]],hooks=j=>[246+308*j,218];
 let drag=-1,x=0,y=0;
 function move(u,v){
   if(drag<0)return;x=u;y=v;
   if(near(...ends(drag),x,y,83)){
      locks[drag]=true;flashTap(g,x,y,96);drag=-1;if(locks.every(Boolean))g.win()
   }
 }
 return {
   probe:()=>{let i=locks.indexOf(false);return {drag:[hooks(i),ends(i)]}},
   left(){
     sprite(129,400,206,324,.05);
     if(locks.some(Boolean))sprite(96,400,171,203,(locks[0]?1:-1)*.52);
     for(let j=0;j<2;j++)if(locks[j])star(400+(j-.5)*423,131,68,Y,1.62);
     pointsLeft(g,locks.filter(Boolean).length,2)
   },
   right(){
     for(let j=0;j<2;j++){
       const [a,b]=ends(j),[u,v]=locks[j]?[a,b]:drag===j?[x,y]:hooks(j);
       if(!locks[j]){star(a,b,68,Y);dash(...hooks(j),a,b)}
       line(400,218,u,v,K,34);line(400,218,u,v,P,23);
       if(locks[j])check(a,b,48);else{circ(u,v,46,T);circ(u,v,22,W)}
     }
     sprite(96,400,222,241,-.05)
   },
   down(x,y){drag=[0,1].findIndex(j=>!locks[j]&&near(x,y,...hooks(j),91));move(x,y)},move,
   up(u,v){move(u,v);drag=-1},cancel(){drag=-1}
 }
});
addMode('pulse',7.6,g=>{
 let n=0,wait=0;
 const sizes=()=>[186+61*sin(g.t*3.1-.6),186-61*sin(g.t*3.1-.6)];
 const ready=()=>abs(sizes()[0]-sizes()[1])<=51&&g.t>wait;
 return {
   probe:()=>({p:ready()?[400,219]:null}),
   left(){
     const q=sizes();
     for(let i=0;i<2;i++){
       let x=216+i*368;
       circ(x,195,146,ready()?G:W,K,6);sprite(98,x,195,q[i],i?.13:-.13)
     }
     word(ready()?'=':'?',400,196,56,ready()?G:Y);
     const wave=ix(89,j=>[92+7*j,370+28*sin(.18*j-g.t*5)*Math.pow(abs(sin(.12*j-g.t*3)),5)]);
     chain(wave,K,6);chain(wave,P,3)
   },
   right(){
      card(400,219,558,215,ready()?G:W);sprite(98,246,218,165);
      label(ready()?'同步！':'等心跳',477,220,55);pointsLeft(g,n,2)
   },
   down(x,y){
      if(g.t<wait)return;
      if(ready()){flashTap(g,x,y,98,++n);wait=g.t+.49;if(n===2)g.win()}
      else{wait=g.t+.41;sfx('error')}
   }
 }
});
addMode('nightmare',7.8,g=>{
 let n=0,side=g.mix([-1,1,g.any([-1,1])]),t0=0,live=false;
 const dir=()=>side[Math.min(n,2)],pt=()=>[400+dir()*(293-103*(g.t-t0)),207+42*sin(g.t*4+n)];
 function swipe(x,y){
   if(!live)return;
   let dx=(x-g.press.x0)*dir();
   if(dx>=63){live=false;flashTap(g,x,y,91,++n);g.puff(x,y,91,0);t0=g.t;if(n===3)g.win()}
   else if(dx<-76)g.fail('往外赶呀！')
 }
 function pillow(show){
    if(show)box(400,220,739,384,'#453968',K,7,41);
    sprite(92,400,228,197,sin(g.t*5)*.14);
    sprite(96,400,199,129,.22);
    let [x,y]=pt();sprite(91,x,y,136,.16*sin(g.t*7));
    if(!show)arrow(x-dir()*42,345,x+dir()*79,345,Y,27);
    else pointsLeft(g,n,3)
 }
 return {
   probe:()=>{let [x,y]=pt();return {wait:t0+.43,drag:[[x-dir()*29,y],[x+83*dir(),y]]}},
   left:()=>pillow(true),right:()=>pillow(false),
   down(x,y){live=near(x,y,...pt(),107)},move:swipe,up(x,y){swipe(x,y);live=false},cancel(){live=false},
   tick(){if(g.t-t0>1.91)g.fail('噩梦钻进枕头了！')}
 }
});
addMode('umbrella',7.6,g=>{
 const places=g.mix([173,400,639]);let j=0,x=400,t0=0;
 const u=()=>places[Math.min(j,2)];
 function move(px){x=clamp(px,111,689)}
 function canopy(x,y){
   line(x,y-28,x,y+65,K,12);arc(x-27,y+64,27,0,PI,K,12);
   ctx.beginPath();ctx.arc(x,y,102,PI,TAU);ctx.closePath();paint(Y,K,6);
   line(x,y-110,x,y-97,K,7);circ(x,y-109,8,R);
   for(let i=-1;i<=1;i++)oval(x+68*i,y,33,13,i===0?R:Y,K,5)
 }
 return {
  probe:()=>({track:[u(),211]}),
  left(){
    let dt=g.t-t0;
    for(let px of places){sprite(99,px,349,122,.16*sin(g.t*4+px))}
    sprite(90,u(),60,142,.04*sin(g.t*7));
    for(let i=0;i<8;i++){
       let a=clamp((dt-.08*i)/1.41);
       if(a>0)line(u()-46+13*i,91+151*a*a,u()-46+13*i,115+151*a*a,B,10)
    }
    canopy(x,248);chip(j+' / 3',704,56,131)
  },
  right(){stripControl(g,x,99,'拖伞去乌云下方');canopy(x,228)},
  down:move,move,
  tick(){
    if(g.t-t0<1.48)return;
    if(abs(x-u())>91)return g.fail('脑子进水啦！');
    g.puff(x,177,51,0);sfx('good');t0=g.t;if(++j===3)g.win()
  }
 }
})
// CH.11
addMode('excavate',8.7,g=>{
 const opts=g.mix([102,101,104]),answer=g.any(opts),rows=rowPos(3,221,708);
 let earth=gridPos(15,5,560,328),asking=false;
 g.prop=answer;
 function sweep(x,y,a=x,b=y){
   if(asking)return;
   let prev=earth.length;
   earth=earth.filter(([u,v])=>distanceLine(u,v,x,y,a,b)>84);
   if(prev!==earth.length){sfx('tick');g.puff(x,y,103,1,5)}
   if(earth.length<=1){earth=[];asking=true;g.say('点出刚才挖到的东西','发现了什么？');sfx('go')}
 }
 function ground(left){
   box(400,219,601,351,'#c9874d',K,8,61);
   sprite(answer,400,219,279,.17);
   earth.forEach(([x,y],i)=>{
     circ(x,y,76,'#a36840',null);
     arc(x,y,57,3.97,5.44,'#dc995d',9);sprite(i%4?103:109,x,y,77,.23*i)
   });
   if(!left&&g.press&&!asking)sprite(17,g.press.x,g.press.y,115,-.16);
   if(asking&&left)sparks(400,216,202,g.t)
 }
 return {
   probe:()=>asking?{p:rows[opts.indexOf(answer)]}:{drag:earth.slice()},
   left:()=>ground(true),right(){if(!asking)ground(false);else rows.forEach(([x,y],i)=>iconKey(opts[i],x,y,212,216))},
   down(x,y){if(!asking){sweep(x,y);return}let i=which(rows,x,y,225,243);if(i>=0)correct(g,x,y,opts[i]===answer,'是'+nouns[answer]+'！',answer)},
   move:sweep
 }
});
addMode('arms',7.2,g=>{
 let n=0,grab=false,x=309,y=222;
 const target=()=>[604+47*sin(g.t*1.81),n===0?129:305];
 const ok=()=>near(x,y,...target(),94);
 function drag(a,b){if(grab){x=clamp(a,211,719);y=clamp(b,52,384)}}
 function reset(){x=309;y=222;grab=false}
 function reach(left){
    const [u,v]=target();
    if(left)sprite(130,170,211,274,.09*sin(g.t*4));
    else{circ(160,215,116,W);sprite(100,156,216,171)}
    const path=ix(19,i=>[lerp(left?173:166,x,i/18),lerp(left?247:237,y,i/18)+35*sin(i*PI/18)]);
    chain(path,K,55);chain(path,'#fa5682',43);
    chain(path.slice(2,14).map(([px,py])=>[px,py-9]),'#ff9db5',8);
    circ(u,v,91,ok()?G:W);sprite(106,u,v,139,.16*sin(g.t*5));
    if(!grab&&!left)arrow(332,219,u-121,v,Y,31);
    sprite(137,x,y,128,1.31);
    if(left)pointsLeft(g,n,2);else chip(ok()?'松手！':'拖手套去抓肉',394,390,299,29)
 }
 return {
   probe:()=>({drag:[[309,222],target()]}),
   left:()=>reach(true),right:()=>reach(false),
   down(u,v){grab=near(u,v,x,y,116);drag(u,v)},move:drag,
   up(a,b){if(!grab)return;drag(a,b);if(ok()){flashTap(g,x,y,106,++n);if(n===2)g.win()}else sfx('error');reset()},cancel:reset
 }
});
addMode('vulcan',6.9,g=>{
 const pts=rowPos(3,256,723),order=g.mix([0,1,2]);let n=0,active=false,offset=0;
 function downflow(x,y){
   if(!active)return;offset=clamp(y-g.press.y0,0,144);
   if(offset>85){active=false;offset=0;flashTap(g,x,y,105,++n);g.puff(x,136,108,0);if(n===3)g.win()}
 }
 function mountains(left){
   pts.forEach(([x,y],i)=>{
     const hot=i===order[n];
     const h=121+offset+9*sin(g.t*9);
     if(hot)sprite(105,x,h,137,.11*sin(g.t*11));
     sprite(108,x,y,204,hot?.04*sin(g.t*16):0);
     if(order.indexOf(i)<n)check(x,145,36);
     if(hot&&!left)arrow(x+87,91,x+87,268,T,28)
   });
   if(left)pointsLeft(g,n,3)
 }
 return {
  probe:()=>{let x=pts[order[n]][0];return {drag:[[x,119],[x,319]]}},
  left:()=>mountains(true),right:()=>mountains(false),
  down(x,y){active=inside(x,y,pts[order[n]][0],158,233,261)},move:downflow,
  up(x,y){downflow(x,y);active=false;offset=0},cancel(){active=false;offset=0}
 }
});
addMode('timeline',7.2,g=>{
 const steps=[102,101,100,130],order=g.mix([0,1,2]).slice(0,2),spots=rowPos(4,317,658);
 let x=spots[3][0],n=0,held=false;
 const aim=()=>order[Math.min(n,1)],at=()=>clamp(Math.round((x-spots[0][0])/164.5),0,3);
 function slide(u){if(held)x=clamp(u,spots[0][0],spots[3][0])}
 return {
   probe:()=>({drag:[[x,317],spots[aim()]]}),
   left(){
     sprite(steps[aim()],189,203,217,-.1);chip('目标',189,63,146,28);
     sprite(15,400,222,128,.4-x*.013);
     circ(610,206,136,at()===aim()?G:W);sprite(steps[at()],610,207,200,.11);
     pointsLeft(g,n,2)
   },
   right(){
     spots.forEach(([u,v],j)=>{iconKey(steps[j],u,134,141,151,at()===j?G:W);dash(u,218,u,310)});
     line(spots[0][0],316,spots[3][0],316,K,49);line(spots[0][0],316,spots[3][0],316,W,35);
     circ(x,317,61,Y);sprite(15,x,316,100,.4-x*.013)
   },
   down(u,v){held=near(u,v,x,317,112);slide(u)},move:slide,up(u){
     if(!held)return;slide(u);held=false;x=spots[at()][0];
     if(at()===aim()){g.prop=steps[at()];flashTap(g,x,316,g.prop,++n);if(n===2)g.win()}
     else sfx('error')
   },cancel(){held=false}
 }
})
// CH.12
addMode('micTest',7.2,g=>{
 let volume=.06,parked=0;
 const ok=()=>volume>=.66&&volume<=.86;
 return {
   probe:()=>({p:ok()?null:[400,218]}),
   left(){
     box(399,244,721,217,'#241d46',K,6,27);
     for(let i=0;i<36;i++){let s=1+abs(sin(i*.74+g.t*4)*cos(i*.13-g.t*6))*82*volume;
       box(82+18*i,246,11,s*2,i<22?T:i<30?G:R,null,0,5)
     }
     sprite(131,398,159,222,.05*sin(g.t*16)*volume);
     for(let s of [-1,1])sprite(112,400+224*s,133+21*sin(g.t*17)*volume,149,.25*s,s<0);
     box(400,395,621,41,W,K,6,15);box(558,395,121,36,G,null,0,6);box(659,395,81,36,R,null,0,8);
     const x=101+volume*598;arrow(x,338,x,383,Y,19);line(x,378,x,408,K,9)
   },
   right(){padBig(g,112,ok()?'别点了！':'连点试音',ok()?G:Y,volume)},
   down(x,y){volume+=.125;parked=0;flashTap(g,x,y,112,volume*8);if(volume>.86)g.fail('话筒爆音了！')},
   tick(dt){if(ok()){parked+=dt;if(parked>=.5)g.win()}}
 }
});
addMode('tape',7.8,g=>{
 let f=0,last=null,spin=0;
 function wheel(x,y){
   if(dist(x,y,400,219)<55){last=null;return}
   const a=Math.atan2(y-219,x-400);
   if(last!==null){
      let d=cycle(last-a+PI,TAU)-PI;
      if(abs(d)<1.3){
        spin=Math.max(0,spin+d);f=clamp(spin/(TAU*1.53));
        if(Math.floor(spin*3)!==Math.floor((spin-d)*3))sfx('tick',.87+.35*f,.46);
        if(f>=1)g.win()
      }
   }
   last=a
 }
 return {
   probe:()=>({spin:-1}),
   left(){
     box(400,203,604,336,'#303044',K,7,38);box(400,161,536,214,'#ffdb51',K,6,23);
     for(let i=0;i<4;i++)line(140,246+14*i,661,246+14*i,i%2?P:R,12);
     const r=45+f*43,h=86-f*43;
     chain([[263,157+r],[542,157+h]],K,10);
     for(let i of [0,1]){
       const x=i?542:263;
       circ(x,157,i?h:r,'#58443a',K,6);circ(x,157,40,W);circ(x,157,20,K,null);
       for(let j=0;j<6;j++){let a=j*PI/3-spin;circ(x+28*cos(a),157+28*sin(a),6,K,null)}
     }
     poly([[221,363],[254,303],[546,303],[579,363]],'#837a94',K,5);
     sprite(114,400,162,104);bar(400,411,506,f)
   },
   right(){
     dial(400,219,186,f,Y);for(let j=0;j<8;j++){
       const a=j*PI/4-spin;circ(400+124*cos(a),219+124*sin(a),24,j===0?T:W,K,5)
     }
     sprite(111,400,219,137,-spin);arrow(152,149,152,293,Y,37);arrow(648,293,648,149,Y,37)
   },
   down(x,y){last=null;wheel(x,y)},move:wheel,up(){last=null},cancel(){last=null}
 }
});
addMode('focusShot',7.1,g=>{
 const spot=g.any([143,219,284,538,635,689]);
 let x=400,steady=0;
 const sharp=()=>abs(x-spot)<36;
 function slide(u){x=clamp(u,89,712)}
 return {
   probe:()=>({track:[spot,231]}),
   left(){
     card(400,205,657,348,'#44405f');box(400,206,589,280,'#fff7d6',K,4,24);
     let defocus=abs(x-spot)*.37;
     if(!sharp())for(let d of [-1,1])fade(.35,()=>sprite(g.a,400+defocus*d,208,224));
     fade(sharp()?1:.55,()=>sprite(g.a,400,208,224));
     for(let s of [-1,1])for(let t of [-1,1]){
       chain([[400+s*135,206+t*80],[400+s*135,206+t*117],[400+s*98,206+t*117]],sharp()?'#039764':K,9)
     }
     if(sharp())check(601,201,44);
     chip(sharp()?'已合焦':'调清楚！',400,399,237)
   },
   right(){
     box(400,234,703,171,'#29263e',K,7,49);
     for(let i=0;i<27;i++)line(91+23.75*i,i%3?208:174,91+23.75*i,274,W,5);
     if(!sharp())directionMark(Math.sign(spot-x),0,400,74,100,T);
     else check(399,77,39);
     card(x,238,103,159,sharp()?G:Y);sprite(g.b,x,238,92)
   },
   down:slide,move:slide,tick(dt){steady=sharp()?steady+dt:0;if(steady>.38){sfx('hit');g.win()}}
 }
});
addMode('snowTV',6.5,g=>{
 let n=0,h=0,active=false;
 function scroll(x,y){
   if(!active)return;h=clamp((y-76)/291);
   if(h>.90){n++;h=0;active=false;sfx('bounce');g.puff(400,202,131,0);if(n===2)g.win()}
 }
 return {
  probe:()=>({drag:[[381,69],[376,366]]}),
  left(){
    box(400,206,558,349,'#337c7d',K,8,43);
    box(400,206,489,291,Y,K,6,36);
    sprite(131,400,210,263);
    const d=(n+h)/2;
    ctx.save();box(400,206,482,284,null,null,0,35);ctx.clip();
    const start=64+d*284;
    box(400,(start+348)/2,485,348-start,'#43385a',null,0,0);
    for(let i=0;i<144;i++){
       let y=68+(i*93)%280;if(y<start+1)continue;
       let x=140+cycle(i*179+Math.floor(g.t*11)*103,521);line(x,y,x+13+i%6*18,y,i%2?'#d6d7e0':'#8d78aa',5)
    }
    line(147,start,667,start,T,8);
    ctx.restore();pointsLeft(g,n,2)
  },
  right(){
    box(400,218,519,382,W,K,7,42);
    for(let j=0;j<7;j++){let y=81+46*j;line(179,y,623,y,j<h*7?T:'#cac8d0',17)}
    const y=73+h*286;
    card(400,y,514,75,Y);sprite(39,401,y,74,PI/2);
    for(let s of [-1,1])arrow(400+s*307,123,400+s*307,326,T,37)
  },
  down(x,y){active=inside(x,y,400,87,601,167)},move:scroll,up(x,y){scroll(x,y);active=false;h=0},cancel(){active=false;h=0}
 }
})

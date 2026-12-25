// Episodes written around a particular prop or scene.
function pan(x,y,a=0){
 local(x,y,a,()=>{
  line(114,-17,301,-51,K,42);line(114,-17,301,-51,'#70586d',29);line(199,-26,301,-51,R,27);
  circ(292,-49,6,W,K,3);
  box(0,24,346,67,'#4a4861',K,7,37);
  oval(0,0,173,55,'#65627c',K,7);oval(0,0,151,42,'#302943',K,5);
  arc(-34,5,34,.23,2.68,W,5);
  for(let j of [-1,1]){circ(j*39,20,12,W,K,4);circ(j*39,20,6,K,null)}
 })
}
addMode('flipEgg',6.3,g=>{
 let q=0,n=0,flip=0;
 const f=()=>clamp(q/1.29),height=()=>79+215*f()*f();
 const ready=()=>height()>=217&&height()<322;
 return {
   probe:()=>({p:ready()?[400,226]:null}),
   left(){
     for(let j=-3;j<=3;j++)sprite(105,360+j*59,384,92+21*sin(g.t*10+j),.13*sin(j+g.t*6));
     pan(357,319-flip*21,-flip*.15);
     oval(353,276,109,55,ready()?'#98fb7399':'#ffffff33',ready()?G:W,8);
     sprite(0,354+sin(f()*PI)*56,height(),153,q*4.8,!!(n%2));
     chip(n+' / 2',681,91,136,33)
   },
   right(){padBig(g,1,ready()?'颠！':'等蛋落下',ready()?G:Y);if(ready())sparks(400,190,229,g.t)},
   down(x,y){
      if(!ready()){sfx('error',.88);return}
      q=0;flip=1;g.puff(366,277,0,0);flashTap(g,x,y,1,++n);if(n===2)g.win()
   },
   tick(dt){q+=dt;flip=clamp(flip-dt*3.6);if(q>1.57){q=0;sfx('plop')}}
 }
});
addMode('noodle',6.8,g=>{
 let n=0;
 return {
   probe:()=>({p:[n%2?595:203,236]}),
   left(){
     const end=605-329*n/8;
     for(let i=0;i<3;i++){
       const path=ix(42,k=>[200+(end-200)*k/41,202+15*i+45*sin(PI*k/41)+14*sin(k*.5+n*2)]);
       chain(path,K,15);chain(path,Y,8)
     }
     sprite(4,end+48,247,204,.1*sin(g.t*3));
     sprite(97,165,221,208+8*n,.08*sin(g.t*5),true);
     for(let d of [-1,1]){
       circ(154+d*49,105,43,W);circ(171+d*49,106,19,K);circ(178+d*49,96,7,W,null)
     }
     sprite(3,84,359,96,-.75);bar(423,395,400,n/8)
   },
   right(){
     [0,1].forEach(i=>{
       let x=i?584:216,active=i===n%2;
       card(x,210,294,319,active?Y:W);
       local(x,203,i?.47:-.47,()=>{
          line(0,-101,0,101,K,33);line(0,-101,0,101,'#f39e43',22);
          line(0,-101,0,-12,R,22);line(0,-91,0,-74,Y,22)
       });if(active)arrow(x-93,220,x-41,220,G,25)
     });counter(n,8,400,399)
   },
   down(x,y){if(Number(x>400)!==n%2){sfx('error');return}flashTap(g,x,y,4,++n);if(n>=8)g.win()}
 }
});
function choices2(left,right,colors=[R,G]){
 keyCap(left,212,222,289,222,colors[0],51);
 keyCap(right,588,222,289,222,colors[1],51)
}
addMode('copy',7.4,g=>{
 let j=0,last=0;const same=g.mix([true,false,g.rand()>.5]),docs=g.mix([10,16,18,13,15]);
 const cur=()=>Math.min(j,2);
 return {
   probe:()=>({p:[same[cur()]?589:211,220]}),
   left(){
     for(let d=0;d<2;d++){
       let x=235+d*335;
       local(x,217,(d?1:-1)*.069,()=>{
         card(0,0,255,307,W,false,8);
         box(0,-115,181,15,K,null);line(-87,-85,56,-85,K,7);
         sprite(d&&!same[cur()]?docs[cur()+1]:docs[cur()],-3,13,145);
         for(let i=0;i<2;i++)line(-84,115+i*16,80,115+i*16,'#6b6374',5)
       })
     }
     if(last>0)sprite(19,518,253,165,-.16);
     sprite(11,96,358,117);counter(j,3,400,403)
   },right(){choices2('不同 ×','相同 √')},
   down(x,y){if(Boolean(x>400)!==same[cur()])return g.fail('复印件不对！');last=.21;flashTap(g,x,y,19,++j);if(j===3)g.win()},
   tick(dt){last-=dt}
 }
});
addMode('clockout rotationSea',6.9,g=>{
 let clock=g.mode==='clockout',a=clock?-PI*.28:PI*.65,target=clock?PI/2:-PI/2,grab=false,travel=0;
 function calc(x,y){
   if(!grab||dist(x,y,400,214)<38)return;
   const now=Math.atan2(y-214,x-400);
   if(abs(a-now)>.03)sfx('tick',1,.54);
   travel+=abs(cycle(now-a+PI,TAU)-PI);a=now;if(travel>.37&&abs(a-target)<.225)g.win()
 }
 function face(right){
    const r=clock?192:161;
    if(clock){
       circ(400,217,r,R);circ(400,217,r-12,W);
       for(let i=1;i<=12;i++){
         const angle=i*PI/6-PI/2;
         if(i===6)circ(400+cos(angle)*148,217+sin(angle)*148,26,G,K,3);
         label(i,400+cos(angle)*148,217+sin(angle)*148,30)
       }
       line(400,217,400,80,K,11);line(400,217,400+cos(a)*104,217+sin(a)*104,K,24);line(400,217,400+cos(a)*104,217+sin(a)*104,R,13);
       circ(400+cos(a)*104,217+sin(a)*104,20,Y,K,4);circ(400,217,16,K)
    }else{
       circ(400,221,175,W);sprite(26,400,221,296,a+PI/2);
       circ(400+128*cos(a),221+128*sin(a),23,R,K,5);arrow(400,7,400,72,Y,31)
    }
    if(!right)sprite(clock?121:24,116,267,147,.23*sin(g.t*3));
    if(!right)sprite(clock?16:27,701,165,120,-.22)
 }
 return {
   probe:()=>({drag:ix(15,i=>[400+104*cos(lerp(a,target,i/14)),217+104*sin(lerp(a,target,i/14))])}),
   left:()=>face(false),right:()=>face(true),
   down(x,y){grab=clock?near(x,y,400+cos(a)*99,217+sin(a)*99,101):near(x,y,400,217,210);if(grab)calc(x,y)},move:calc,up(x,y){calc(x,y);grab=false},cancel(){grab=false}
 }
});
addMode('bootfish',6.8,g=>{
 const feet=[[317,339],[514,339]],boots=[[104,197],[694,197]],ok=[false,false];
 let active=-1,mx,my;
 function draw(right){
   // A four-legged fish has two sneakers and two empty socks.
   for(let i=0;i<2;i++){
      let [x,y]=feet[i];line(x,217,x,330,K,21);line(x,217,x,330,B,10);
      if(ok[i])sprite(29,x,y,129,0,i===1);
      else{oval(x,y,73,45,W,K,4);silhouette(29,x,y,94,0)}
   }
   sprite(20,391,157,272,.12*sin(g.t*3));
   if(!right){sparks(400,162,252,g.t);return}
   boots.forEach(([x,y],i)=>{if(!ok[i]&&active!==i){circ(x,y,81,Y);sprite(29,x,y,120,0,i===1)}});
   if(active>=0)sprite(29,mx,my,128,0,active===1)
 }
 function move(x,y){if(active<0)return;mx=x;my=y;
   if(near(x,y,...feet[active],87)){
     ok[active]=true;flashTap(g,x,y,29);active=-1;if(ok.every(Boolean))g.win()
   }
 }
 return {
  probe:()=>{let i=ok.indexOf(false);return {drag:[boots[i],feet[i]]}},
  left:()=>draw(false),right:()=>draw(true),
  down(x,y){active=boots.findIndex(([a,b],i)=>!ok[i]&&near(x,y,a,b,98));move(x,y)},
  move,up(x,y){move(x,y);active=-1},cancel(){active=-1}
 }
});
addMode('chargeJet',6.45,g=>{
 const {a,b,c,v}=g,pts=[[156,272],[400,134],[645,274]],clean=[0,0,0];
 let x=400,y=343;
 function touch(u,w,px=u,py=w){
    x=u;y=w;
    pts.forEach(([p,q],i)=>{if(!clean[i]&&distanceLine(p,q,x,y,px,py)<89){clean[i]=1;flashTap(g,p,q,c)}});
    if(clean.every(Boolean))g.win()
 }
 function draw(right){
    pts.forEach(([u,w],i)=>{
       sprite(b,u,w,211,.12*sin(i+g.t*3));circ(u,w,81,clean[i]?(v===0?K:G):W);
       if(clean[i]){sprite(v===2?102:c,u,w,99,.17);check(u+65,w+54)}
       else{if(v===2){circ(u,w,71,'#b68151',null);sprite(103,u,w,112)}else if(v===1){circ(u,w,54,'#675266',null);circ(u+16,w+21,17,'#ffffff55',null)}}
    });
    if(right||g.press)sprite(a,x,y,122,-.21);else counter(clean.filter(Boolean).length,3,400,381)
 }
 return {
    probe:()=>({drag:pts}),left:()=>draw(false),right:()=>draw(true),down:touch,move:touch
 }
});
addMode('plugboard',7.4,g=>{
 const cols=[R,T,Y],to=g.mix([0,1,2]),src=ix(3,i=>[171,81+138*i]),end=ix(3,i=>[625,81+138*to[i]]),ok=[0,0,0];
 let grab=-1,mx=0,my=0;
 function cable(i,x,y){
   let [u,w]=src[i],pts=[[u,w],[lerp(u,x,.36),w],[lerp(u,x,.63),y],[x,y]];
   chain(pts,K,28);chain(pts,cols[i],15)
 }
 function move(x,y){
   if(grab===-1)return;mx=x;my=y;if(near(x,y,...end[grab],74)){ok[grab]=1;grab=-1;flashTap(g,x,y,118);if(ok.every(Boolean))g.win()}
 }
 return {
  probe:()=>{let j=ok.indexOf(0);return {drag:[src[j],end[j]]}},
  left(){rowPos(3).forEach(([x,y],i)=>{if(!ok[i])silhouette(37,x,y,162);else{sparks(x,y,107,g.t,4);sprite(37,x,y,157)}chip(i+1,x,371,74,25,cols[i],K)})},
  right(){
    ok.forEach((v,i)=>{if(v)cable(i,...end[i])});
    for(let i=0;i<3;i++){
      let [x,y]=src[i],[u,w]=end[i];card(x,y,142,116,cols[i]);sprite(36,x-18,y,83);label(i+1,x+45,y,30);
      circ(u,w,59,cols[i]);label(i+1,u,w,44);
      if(ok[i])check(u+43,w+21,25)
    }
    if(grab>=0){cable(grab,mx,my);sprite(36,mx,my,90)}
  },
  down(x,y){grab=which(src,x,y,175,132);if(ok[grab])grab=-1;move(x,y)},move,up(x,y){move(x,y);grab=-1},cancel(){grab=-1}
 }
});
addMode('sock',7,g=>{
 let n=0;let bag=g.mix([29,64,65]),opts=g.mix([29,64,65]),angle=0,now=()=>bag[Math.min(n,2)];
 return {
   probe:()=>({p:[170+230*opts.indexOf(now()),231]}),
   left(){sprite(35,400,214,376);circ(400,240,108,W,K,9);sprite(now(),400,240,150,angle);counter(n,3,662,352)},
   right(){opts.forEach((id,i)=>iconKey(id,170+i*230,224,194,213))},
   tick(dt){angle=Math.max(0,angle-dt*11)},
   down(x,y){let k=Math.round((x-170)/230);if(opts[k]!==now())return g.fail('两只鞋不一样！');
     flashTap(g,x,y,now());opts=g.mix(opts);n++;angle=TAU;if(n===3)g.win()}
 }
});
addMode('orbitmail',6,g=>{
 const at=()=>g.t*2.73-1.6,bound=()=>abs(cycle(at()+PI,TAU)-PI)<.44;
 let fly=-1,phaseA=0;
 return {
   probe:()=>({p:bound()?[400,201]:null}),
   left(){
      let a=fly>0?phaseA:at(),x=368+226*cos(a),y=219+155*sin(a);
      oval(368,219,226,155,null,W,5);
      poly([[368,219],[645,139],[645,303]],'#b6ff8c99',G,5);
      sprite(48,368,219,147,g.t*.14);sprite(42,x,y,149,.2*sin(a));
      sprite(47,fly>0?lerp(378,x,1-fly):394,fly>0?lerp(219,y,1-fly):219,78,g.t);
      sprite(124,103,347,157,.15*sin(g.t*4))
   },
   right(){padBig(g,41,bound()?'快递发射！':'等它进绿区',bound()?G:Y)},
   down(){if(fly>0)return;if(!bound()){sfx('error');return}phaseA=at();fly=1;sfx('next')},
   tick(dt){if(fly>0&&(fly-=dt*3.5)<=0)g.win()}
 }
});
addMode('abduct',7,g=>{
 const land=[145,395,652],who=g.mix([43,43,48]),lift=[0,0,0];
 let u=400;
 const nearIndex=()=>land.findIndex(x=>abs(x-u)<91);
 function drag(x){u=clamp(x,100,700)}
 return {
    probe:()=>({p:[land.find((x,i)=>lift[i]<1&&who[i]===43)||121,220],hold:true,release:g.press&&lift[nearIndex()]>=1}),
    left(){
      if(g.press)poly([[u-42,103],[u+42,103],[u+124,378],[u-124,378]],'#e1fe9190',W,4);
      sprite(44,u,98,192,.08*sin(g.t*4));
      land.forEach((x,i)=>{if(lift[i]<1)sprite(who[i],x,342-lift[i]*220,129-59*lift[i],.2*sin(g.t*4+i));else check(x,327,39)})
    },
    right(){
      stripControl(g,u,44,'到外星人上方按住',208);
      land.forEach((x,i)=>{if(lift[i]<1)sprite(who[i],x,309,89);else check(x,307,29)})
    },
    down:drag,move:drag,
    tick(dt){
      const i=nearIndex();
      for(let j=0;j<3;j++){
        if(lift[j]>=1)continue;
        if(j===i&&g.press){lift[j]+=dt*1.77;if(lift[j]>=1){
          if(who[j]===48)return g.fail('把地球也带走啦！');sfx('win');
          if(lift.filter(x=>x>=1).length===2)g.win()
        }}else lift[j]=Math.max(0,lift[j]-dt*2)
      }
    }
 }
});
addMode('bubbleWrap',6.7,g=>{
 const pts=[[110,86],[203,173],[277,86],[379,128],[463,65],[548,148],[649,85],[696,204],[645,321],[533,273],[403,326],[265,320],[150,307]];
 let bubbles=pts.map((p,i)=>({on:true,size:48+((i*7)%19)})),next=0,queue=[],count=0;
 const nearest=i=>pts.map((p,j)=>dist(...p,...pts[i])<149&&bubbles[j].on?j:-1).filter(j=>j>=0);
 function burst(i){
   if(!bubbles[i].on)return;
   bubbles[i].on=false;count++;sfx('pop',.7+.09*count);g.puff(...pts[i],null,1,6);
   queue.push(...nearest(i));if(count===pts.length)g.win()
 }
 return {
   probe:()=>({p:pts.find((p,i)=>bubbles[i].on)}),
   left(){
     sprite(57,400,261,380);sprite(50,405,178,177+count*3,-.12);
     bubbles.forEach((s,i)=>{if(s.on)sprite(51,400+(pts[i][0]-400)*.53,pts[i][1]*.8+25*sin(i+g.t*3),83)})
   },
   right(){bubbles.forEach((s,i)=>{if(s.on)sprite(51,...pts[i],s.size*2,.14*sin(i+g.t*3))});counter(count,pts.length,398,406)},
   down(x,y){
     let i=pts.findIndex((p,i)=>bubbles[i].on&&near(x,y,...p,bubbles[i].size+16));if(i>=0){burst(i);next=g.t+.086}
   },
   tick(){if(queue.length&&g.t>next){burst(queue.shift());next=g.t+.082}}
 }
});
addMode('mixTap',7.1,g=>{
 let temp=g.any([12,18,64,58]),ok=0;
 const good=()=>abs(temp-38)<=3;
 function meter(y){
   const xp=v=>400+(v-38)*9.4;
   box(400,y,617,46,W);box(xp(38),y,77,44,G,K,4,11);
   circ(xp(temp),y,24,good()?G:temp>38?R:B);
   chip(temp+'°',xp(temp),y-68,104,29)
 }
 return {
   probe:()=>({p:good()?null:[temp>38?223:579,223]}),
   left(){sprite(57,400,246,338);sprite(50,400,157,179,-.08+sin(g.t*6)*(good()?.08:.16));for(let s of [-1,1])sprite(good()?51:temp>38?105:107,400+s*178,119+15*sin(g.t*5+s),99);bar(400,392,437,ok/.47)},
   right(){keyCap('− 5°',221,155,257,168,B,57);keyCap('＋ 5°',578,155,257,168,R,54);meter(365)},
   down(x,y){temp=clamp(temp+(x>400?5:-5),8,68);flashTap(g,x,y,x>400?105:107)},
   tick(dt){ok=good()?ok+dt:0;if(ok>=.47)g.win()}
 }
});
addMode('freeThrow oven',9.5,g=>{
 const hoop=g.mode==='freeThrow';
 let n=0,heat=0,held=false,flight=0,lastGood=false;
 const goal=()=>n%2?.73:.49,good=()=>abs(heat-goal())<.131;
 function meter(){
    box(400,335,632,79,K);box(400+614*(goal()-.5),335,161,68,G,W,4,14);
    let x=400+614*(heat-.5);circ(x,335,24,Y,W,6)
 }
 function up(){
    if(!held||flight>0)return;
    held=false;lastGood=good();flight=.63;sfx(lastGood?'bounce':'error')
 }
 return {
  probe:()=>({hold:true,p:flight>0?null:[400,166],release:held&&good()}),
  left(){
    let q=flight?1-flight/.63:0;
    if(hoop){
      box(699,124,26,176,W,K,7,8);line(533,156,696,156,K,22);line(533,156,696,156,R,14);
      for(let k=0;k<7;k++)line(542+22*k,166,558+15*k,251,W,5);
      for(let k=0;k<5;k++)line(542+k*4,171+18*k,669-k*5,171+18*k,W,5);
      sprite(60,164,309,158,.21);sprite(62,lerp(201,lastGood?605:351,q),lerp(214,155,q)-128*sin(q*PI),98,q*5)
    }else{
      for(let i=0;i<6;i++)sprite(105,246+i*62,314,98+23*sin(7*g.t+i),.1);
      line(126,195,670,195,K,26);line(126,195,670,195,'#b5673f',15);sprite(106,400,187-57*sin(q*PI),232,PI*(n+q));
      for(let i=0;i<5;i++)if(heat>.19)fade(heat,()=>sprite(90,232+i*82,93+31*sin(g.t*4+i),82))
    }
    counter(n,2,400,401)
  },
  right(){keyCap(flight>0?'稍等':good()?'松手！':'按住',400,153,401,169,good()?G:Y,58,held);meter()},
  down(){if(!flight){held=true;heat=0}},up,cancel(){held=false;heat=0},
  tick(dt){
    if(held){heat+=dt*.63;if(heat>=1){heat=1;up()}}
    if(flight>0){flight=clamp(flight-dt);if(flight<=0){
      if(lastGood){n++;g.puff(hoop?607:411,171,67,0);sfx('good');if(n===2)g.win()}heat=0
    }}
  }
 }
});
addMode('targetKick',5.5,g=>{
 let goal=g.any([0,1,2]),flight=-1,selected=0;
 const pts=[175,400,625];
 return {
  probe:()=>({p:[pts[goal],223]}),
  left(){
     box(400,270,775,303,'#8dc95b',K,6,29);box(400,178,692,260,'#edfafa',K,9,12);
     for(let i=0;i<19;i++)line(80+36*i,51,80+36*i,301,'#8da6ae',3);
     for(let i=0;i<6;i++)line(60,73+i*42,741,73+i*42,'#8da6ae',3);
     pts.forEach((x,i)=>{if(i!==goal)sprite(126,x,193+7*sin(5*g.t+i),189);else circ(x,170,69,'#82f96f77',G,8)});
     let q=clamp(flight);sprite(61,lerp(400,pts[selected],q),356-q*197-58*sin(q*PI),128-45*q,q*PI)
  },
  right(){pts.forEach((x,i)=>keyCap(['左','中','右'][i],x,222,194,211,[Y,T,P][i],52))},
  down(x,y){if(flight>=0)return;selected=clamp(Math.round((x-175)/225),0,2);flight=0;sfx('bounce')},
  tick(dt){if(flight>=0){flight+=dt*2.5;if(flight>=1)correct(g,400,216,selected===goal,'被蕉练挡住了！')}}
 }
});
addMode('aimBowling',6.7,g=>{
 let tx=g.any([216,400,592]),x=400,flight=0,n=0;
 function move(u){if(!flight)x=clamp(u,110,690)}
 function draw(ctl){
    box(400,221,694,422,'#ffdec0',K,6,26);
    for(let i=0;i<9;i++)line(103+i*74,16,103+i*74,424,'#a251372f',4);
    [-1,1,0].forEach((s,i)=>sprite(68,tx+s*68,84+(!s?56:0),113,n?s*.6:0));
    dash(x,331,x,127,abs(tx-x)<63?G:K,7);
    sprite(62,x,347-flight*241,138-flight*25,-flight*3);
    if(ctl&&!flight){arrow(310,335,124,335,Y,33);arrow(495,335,674,335,Y,33)}
 }
 return {
  probe:()=>({p:!flight?[tx,348]:null}),
  left:()=>draw(false),right:()=>draw(true),down:move,move,
  up(){if(!flight){flight=.01;sfx('bounce')}},
  tick(dt){if(!flight)return;flight+=dt*1.82;
   if(flight>=1){flight=0;if(abs(x-tx)<72){n++;g.puff(tx,110,g.a,0);g.win()}else sfx('error')}}
 }
});
addMode('skipRope',6.8,g=>{
 let jump=0,passed=0;const phase=()=>cycle(g.t+.37,1.71)/1.71;
 const ready=()=>phase()>.68&&phase()<.96;
 return {
  probe:()=>({p:ready()&&!jump?[400,218]:null}),
  left(){
    let phi=phase()*TAU,pts=ix(37,i=>[121+i*15.5,201+sin(i*PI/36)*168*cos(phi)]);
    const rope=()=>{chain(pts,K,22);chain(pts,R,12)};
    if(sin(phi)>0)rope();
    oval(398,369,123,27,'#180e2c27',null);sprite(60,400,247-152*sin(jump*PI),199,.14*sin(phi));
    if(sin(phi)<=0)rope();
    for(let x of [113,685])sprite(134,x,199,108);counter(passed,3,400,408)
  },
  right(){padBig(g,64,ready()?'跳！':'等绳子过来',ready()?G:Y)},
  down(){if(jump<=0){jump=1;sfx('bounce')}},
  tick(dt){
    jump=Math.max(0,jump-dt/.79);
    if(g.t+.37>=(passed+1)*1.71){
       if(jump<.045)return g.fail('绳子绊住了！');
       if(++passed>=3)g.win();else sfx('good')
    }
  }
 }
});
addMode('bark',7.1,g=>{
 let j=0,seq=g.mix([0,1,2]),ids=[70,71,73],texts=['喵呜！','汪汪！','呱呱！'];
 const target=()=>seq[Math.min(j,2)];
 return {
  probe:()=>({p:[170+230*target(),224]}),
  left(){
    sprite(77,188,289,217,.08*sin(g.t*5));
    poly([[249,204],[218,254],[322,208]],W,K,6);card(456,149,410,182,W,false,78);
    word(texts[target()],456,141,78,Y);counter(j,3,476,351)
  },
  right(){ids.forEach((id,i)=>iconKey(id,170+i*230,224,192,205))},
  down(x,y){let i=Math.round((x-170)/230);if(i<0||i>2)return;
   if(target()!==i)return g.fail('鸽子在学'+nouns[ids[target()]]+'叫！');
   flashTap(g,x,y,ids[i],++j);if(j===3)g.win()
  }
 }
});
addMode('snailBoost snore',8.25,g=>{
 const rabbit=g.mode==='snailBoost';
 let n=0,slack=0;
 const cycleTime=()=>cycle(g.t+.28,2.6);
 const pressNow=()=>cycleTime()<1.32,soon=()=>cycleTime()>=1.32&&cycleTime()<1.78;
 const good=()=>n/2.63;
 return {
   probe:()=>({p:pressNow()?[400,219]:null,hold:true,release:!pressNow()}),
   left(){
     if(rabbit){
       box(400,374,789,68,'#87d342',K,5,29);
       sprite(79,94+438*good(),279-7*sin(g.t*14),131,g.press?.1:0);
       if(pressNow()){oval(637,240,112,106,W,K,6);for(let s of [-1,1])oval(631+s*42,109,34,93,W,K,6,s*.1);circ(629,258,46,W)}
       else sprite(72,639,208,236,.11*sin(g.t*6));
       if(soon())word('!',513,94,77,Y)
     }else{
       sprite(92,400,224,278);if(pressNow()){
          sprite(g.press?137:97,396,254,128,.16*sin(g.t*11));
          word('呼',209,102+sin(g.t*5)*12,67,Y);word('噜',605,137+12*cos(g.t*5),69,T)
       }else if(!soon())sprite(94,400,221,92)
     }
     bar(400,408,438,good())
   },
   right(){padBig(g,rabbit?79:137,pressNow()?(rabbit?'按住冲！':'按住捂嘴！'):soon()?'松手！':'别动！',pressNow()?G:soon()?Y:R,good())},
   tick(dt){
     if(!g.press){slack=0;return}
     if(pressNow()){
       n+=dt;if(good()>=1)g.win()
     }else if(!soon()&&(slack+=dt)>.22)g.fail(rabbit?'被兔子发现了！':'枕头醒了！')
   }
 }
});
addMode('pounce',6.6,g=>{
 let pts=g.mix(gridPos(6,3,698,379)),j=0,offset=0;
 const pos=()=>Math.floor((g.t+offset)/.89)%6,up=()=>(g.t+offset)%.89>.17;
 function catTail(x,y){
   const t=g.t;
   const curve=ix(12,i=>[x+sin(i*.45+t*4)*i*4,y+41-i*10]);
   chain(curve,K,52);chain(curve,'#ed8333',41);chain(curve.slice(-3),W,37)
 }
 return {
  probe:()=>({p:up()?pts[pos()]:null}),
  left(){sprite(70,350,208,262,.11*sin(g.t*6));if(up())catTail(526,195);counter(j,2)},
  right(){pts.forEach(([x,y],i)=>{oval(x,y+28,95,52,K);if(i===pos()&&up())catTail(x,y);else{circ(x-27,y+25,12,W);circ(x+27,y+25,12,W)}})},
  down(x,y){if(up()&&near(x,y,...pts[pos()],101)){flashTap(g,x,y,78,++j);if(j===2)g.win();else offset+=.89-((g.t+offset)%.89)}else sfx('error')}
 }
});
addMode('teaLoad',8.4,g=>{
 let u=400,next=0,balls=g.mix([164,320,497,644]),taken=0,f=0;
 function update(x){u=clamp(x,114,686)}
 function cup(left){
    box(400,224,661,371,W,K,8,83);
    box(400,272,639,252,P,null,0,70);
    box(400,166,633,52,P,null,0,18);
    for(let i=0;i<12;i++)circ(132+49*i,162+sin(g.t*6+i)*11,24,'#ffd7dc',null);
    line(u,20,u,314,K,69);line(u,20,u,314,T,54);
    for(let j=0;j<5;j++)line(u-20,j*55+23,u+20,j*55+3,W,12);
    for(let i=taken;i<4;i++){let x=balls[i];circ(x,331-(i===taken?f*273:0),35,K);circ(x-11,319-(i===taken?f*273:0),9,W,null)}
    if(taken<4)arrow(balls[taken],223,balls[taken],289,Y,27);
    if(left)chip(taken+' / 4',400,407,138,26)
 }
 return {
   probe:()=>({track:[balls[taken],244]}),
   left:()=>cup(true),right:()=>cup(false),
   down:update,move:update,
   tick(dt){if(g.press&&abs(balls[taken]-u)<65){f+=dt*1.78;if(f>=1){
     flashTap(g,u,111,51);f=0;taken++;if(taken===4)g.win()
   }}else f=Math.max(0,f-dt*3)}
 }
});
addMode('pieServe',5.9,g=>{
 let path=[],cx=g.random(314,486),cy=219;
 function cake(x,y){
    circ(x,y,181,W,K,5);circ(x,y,157,'#c4713b',K,6);circ(x,y-9,151,'#ffc5df',K,6);
    for(let i=0;i<8;i++){let a=i*PI/4+g.t*.24;sprite(86,x+112*cos(a),y+112*sin(a)-6,58,a)}
    circ(x,y,35,W,K,5);circ(x,y,19,R,K,4)
 }
 return {
   probe:()=>({drag:[[cx-222,cy],[cx+222,cy]]}),
   left(){cake(403,219);if(path.length>1)chain(path.map(([x,y])=>[x-cx+403,y]),K,6)},
   right(){cake(cx,cy);if(path.length>1){chain(path,K,11);chain(path,W,5)}else{arrow(cx-267,213,cx-201,213);arrow(cx+267,213,cx+201,213)}},
   down(x,y){path=[[x,y]]},move(x,y){path.push([x,y])},
   up(x,y){let [u,v]=path[0];if(distanceLine(cx,cy,u,v,x,y)<45&&near(u,v,cx,cy,108)===false&&dist(x,y,cx,cy)>113&&dist(u,v,x,y)>267)g.win();else{path=[];sfx('error')}}
 }
});
addMode('glaze',7.9,g=>{
 let covered=new Set(),active=false;
 const pts=ix(36,i=>[400+151*sin(i*PI/18),221-151*cos(i*PI/18)]);
 function move(x,y){
    if(!active)return;
    for(let j=0;j<36;j++)if(near(x,y,...pts[j],44)&&!covered.has(j)){covered.add(j);sfx('tick',1.4,.6)}
    if(covered.size>=34)g.win()
 }
 function cake(left){
   circ(400,222,193,'#c98255',K,6);circ(400,211,187,P,K,6);
   for(let j=0;j<36;j++){
     const [x,y]=pts[j];
     if(covered.has(j)){circ(x,y,28,W,K,2);if(j%6===0)sprite(86,x,y,42)}
     else circ(x,y,8,'#ac3e6a',null)
   }
   if(!active&&covered.size===0)star(400,72,39,Y);
   if(left)sprite(87,400,220,154,.09*sin(g.t*4));else word(Math.floor(covered.size/36*100)+'%',400,217,62,W)
 }
 return {
   probe:()=>({drag:pts}),left:()=>cake(true),right:()=>cake(false),
   down(x,y){active=covered.size>0||near(x,y,...pts[0],76);move(x,y)},move,up(){active=false},cancel(){active=false}
 }
});
addMode('fixDream',9,g=>{
 const pts=gridPos(4,2,375,379),ids=g.mix([0,1,2,3]);
 if(ids.every((a,i)=>a===i))[ids[0],ids[2]]=[ids[2],ids[0]];
 let pick=-1,u=0,v=0;
 function piece(x,y,n,status){
   const im=pics[99],w=im.width*.5,h=im.height*.5;
   if(!w||!h)return;
   box(x,y,184,184,status?G:W,K,4,11);ctx.drawImage(im,(n%2)*w,Math.floor(n/2)*h,w,h,x-90,y-90,180,180)
 }
 return {
   probe:()=>{let j=ids.findIndex((v,k)=>v!==k);return {drag:[pts[j],pts[ids.indexOf(j)]]}},
   left(){portrait(g,99,'拼回原位',274)},
   right(){pts.forEach(([x,y],i)=>{if(pick!==i)piece(x,y,ids[i],ids[i]===i);else box(x,y,184,184,L)});
    if(pick>=0)piece(u,v,ids[pick],false);else{arrow(100,218,188,218);arrow(700,218,612,218)}
   },
   down(x,y){pick=which(pts,x,y,189,189);u=x;v=y},
   move(x,y){u=x;v=y},cancel(){pick=-1},
   up(x,y){let k=which(pts,x,y,189,189);if(pick>=0&&k>=0&&pick!==k){
      [ids[pick],ids[k]]=[ids[k],ids[pick]];sfx('bounce');if(ids.every((v,i)=>v===i))g.win()
    }pick=-1}
 }
});
addMode('nightWatch',7.2,g=>{
 let n=0,idx=g.any([0,1,3]),pts=gridPos(6),wait=0;
 return {
   probe:()=>({p:g.t>=wait?pts[idx]:null}),
   left(){
    pts.forEach(([x,y],j)=>{
     oval(x,y,84,67,j===idx&&g.t>=wait?Y:W,K,5);
     sprite(j===idx&&g.t>=wait?94:96,x,y,117,.04*sin(g.t*4+j))
    });counter(n,4,400,411)
   },
   right(){pts.forEach(([x,y],i)=>{card(x,y,181,146,T);sprite(96,x,y,127)})},
   down(x,y){let k=which(pts,x,y,204,176);if(k<0||g.t<wait)return;
     if(k!==idx){sfx('error');return}
     flashTap(g,x,y,96,++n);if(n===4)return g.win();idx=(idx+g.any([1,2,3,5]))%6;wait=g.t+.24}
 }
});
addMode('meteorShield',6.75,g=>{
 let x=400,seq=g.mix([123,403,677]),j=0,fall=0;
 function move(u){x=clamp(u,83,717)}
 const target=()=>seq[Math.min(2,j)];
 return {
  probe:()=>({track:[target(),177]}),
  left(){
    for(let i=0;i<3;i++){
      let u=[123,403,677][i];sprite(101,u,349,167,.09*sin(g.t*3+i));sprite(104,u+38,402,78,.16)
    }
    sprite(46,target(),-21+fall*224,116,-.63);
    if(fall<.42)arrow(target(),78,target(),142,R,20);
    box(x,261,216,53,L,K,7,21);sprite(103,x,256,116);counter(j,3,400,42)
  },
  right(){stripControl(g,x,103,'移到陨石下方');arrow(target(),28,target(),99,R,29)},
  down:move,move,
  tick(dt){
    fall+=dt;if(fall>=1.069){
      if(abs(x-target())>116)return g.fail('蛋提前碎了！');
      flashTap(g,x,170,46);g.puff(x,187,46,0);fall=0;if(++j===3)g.win()
    }
  }
 }
});
addMode('boneFit',7.5,g=>{
 const dest=[[401,124],[572,262],[344,337]],pieces=[[105,87],[94,211],[101,353]];
 let count=0,holding=-1,u,v,filled=[false,false,false],used=[false,false,false];
 function draw(right){
    sprite(100,652,150,191,-.17);
    chain([[201,193],[342,241],[458,219],[553,163],[659,153]],K,34);
    chain([[201,193],[342,241],[458,219],[553,163],[659,153]],W,23);
    for(let j=0;j<3;j++){let [x,y]=dest[j];if(!filled[j])silhouette(93,x,y,146,j===0?0:2.1);else sprite(93,x,y,146,j===0?0:2.1)}
    if(!right){counter(count,3,652,373);sprite(102,150,339,142)}
    else{
      pieces.forEach(([x,y],i)=>{if(!used[i]&&holding!==i){circ(x,y,59,Y);sprite(93,x,y,98)}});
      if(holding!==-1)sprite(93,u,v,151)
    }
 }
 function move(x,y){u=x;v=y;if(holding<0)return;
    let j=dest.findIndex((p,i)=>near(u,v,...p,73)&&!filled[i]);if(j===-1)return;
    filled[j]=true;used[holding]=true;holding=-1;flashTap(g,x,y,93);if(++count===3)g.win()
 }
 return {
  probe:()=>({drag:[pieces[used.indexOf(false)],dest[filled.indexOf(false)]]}),
  left:()=>draw(false),right:()=>draw(true),
  down(x,y){holding=pieces.findIndex((p,i)=>!used[i]&&near(x,y,...p,68));move(x,y)},
  move,up(){holding=-1},cancel(){holding=-1}
 }
});
addMode('splitRocks',6,g=>{
 let pts=rowPos(3,221,711),order=g.mix([1,2,3]),j=1;
 function draw(left){
   pts.forEach(([x,y],i)=>{
    let n=order[i];if(n<j){sprite(left?107:105,x,y,147,.13);return}
    sprite(103,x,y,213);for(let k=0;k<n;k++){
      let u=x+39*(k-(n-1)*.5);
      chain([[u+10,y-50],[u-7,y-8],[u+6,y-8],[u-12,y+41]],K,14);chain([[u+10,y-50],[u-7,y-8],[u+6,y-8],[u-12,y+41]],Y,6)
    }
   });chip('先敲 '+Math.min(3,j)+' 道裂纹的',400,387,332)
 }
 return {
  probe:()=>({p:pts[order.indexOf(j)]}),
  left:()=>draw(true),right:()=>draw(false),
  down(x,y){let i=which(pts,x,y,225,248);if(i<0||order[i]<j)return;
     if(order[i]!==j)return g.fail('裂纹从少到多！');
     flashTap(g,x,y,103);g.puff(x,y,103,0);if(++j>3)g.win()}
 }
});
addMode('clap',5.6,g=>{
 let moment=g.random(1.82,2.8);const ok=()=>g.t>=moment&&g.t<moment+1.31;
 return {
   probe:()=>({p:ok()?[400,227]:null}),
   left(){
      sprite(131,161,242,231,.14*sin(g.t*4));sprite(116,636,305,165,.15);
      card(473,136,386,154,ok()?G:W);
      word(ok()?'开拍！':g.t<.7?'预备':g.t<1.3?'开饭？':'开会？',472,126,68,ok()?Y:W)
   },
   right(){padBig(g,117,'看口令',Y)},
   down(x,y){correct(g,x,y,ok(),'没喊开拍！')},tick(){if(g.t>=moment+1.31)g.fail('错过镜头！')}
 }
});
addMode('tuneTV',9,g=>{
 let offsets=g.mix([-.75,.63,-.4]),moving=-1;
 function adjust(x,y){
    if(moving<0)return;
    offsets[moving]=clamp((x-400)/264,-1,1);
    if(abs(offsets[moving])<.14)offsets[moving]=0;
    if(offsets.every(t=>t===0))g.win()
 }
 return {
   probe:()=>{let i=offsets.findIndex(t=>t!==0);return {drag:[[400+offsets[i]*264,87+132*i],[400,87+132*i]]}},
   left(){
    card(400,216,633,391,K);
    for(let i=0;i<3;i++){
      let y=40+i*117;ctx.save();box(400,y+59,592,117,[R,T,L][i],null,0,0);ctx.clip();sprite(131,400+offsets[i]*221,218,351);ctx.restore()
    }
    dash(400,31,400,404,'#ffffffaa',4)
   },
   right(){
    offsets.forEach((f,i)=>{let y=88+132*i;box(400,y,645,84,W,K,5,44);line(133,y,667,y,K,8);line(400,y-45,400,y+45,K,7);circ(400+264*f,y,52,[R,T,L][i]);if(!f)check(400,y,32);else{label(i+1,400+264*f,y,35)}})
   },
   down(x,y){moving=clamp(Math.round((y-88)/132),0,2);adjust(x,y)},move:adjust,up(){moving=-1},cancel(){moving=-1}
 }
});
addMode('signalPath',9.2,g=>{
 // Each right-angle bend rotates clockwise from east to south.
 const pts=[[228,290],[228,124],[526,124],[526,290]],aim=[2,0,1,3];
 const turn=aim.map(t=>cycle(t+g.any([1,2,3]),4));
 function draw(left){
   let xfail=turn.findIndex((v,i)=>v!==aim[i]);
   if(xfail<0)xfail=4;
   const pipe=(p,on)=>{chain(p,K,45);chain(p,on?Y:'#c6cedb',31)};
   pipe([[77,290],[151,290]],true);pipe([[306,124],[450,124]],left||xfail>1);
   pipe([[604,290],[732,290]],left||xfail===4);
   sprite(118,74,290,88);sprite(31,715,285,118);
   pts.forEach(([x,y],i)=>{
     const dir=left?aim[i]:turn[i];
     if(left)box(x,y,155,155,'#ffffff70',K,4,31);else card(x,y,154,149,turn[i]===aim[i]?G:W);
     local(x,y,dir*PI/2,()=>pipe([[78,0],[0,0],[0,80]],left||i<xfail));
     circ(x,y,13,K,null);
   })
 }
 return {
  probe:()=>({p:pts[turn.findIndex((t,i)=>t!==aim[i])]}),
  left:()=>draw(true),right:()=>draw(false),
  down(x,y){let i=which(pts,x,y,169,162);if(i<0)return;turn[i]=(turn[i]+1)%4;sfx('soft');if(turn.every((v,i)=>v===aim[i]))g.win()}
 }
});

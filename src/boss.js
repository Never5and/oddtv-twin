// boss
// A boss has three acts, its own rules and three shields. The timer continues between acts.
function fight(g,acts){
 let phaseNo=0,hp=3,lock=0,phaseTime=0,hitTime=0,hurt=0,why='',stage;
 const f={
   get i(){return phaseNo},get t(){return phaseTime},get level(){return phaseNo+1},
   punch(x=400,y=193,icon=null){
     g.puff(x,y,icon,0,11);hitTime=.26;sfx('hit',1+.08*phaseNo)
   },
   next(){
     if(lock>0)return;
     f.punch();if(phaseNo>=2){g.win();return}
     lock=.91;sfx('win',1+phaseNo*.15);
   },
   miss(s='哎呀！'){
     if(hurt>0||lock>0)return;
     hp--;hurt=.84;why=s;g.shake=12;sfx('error');if(hp<=0)g.fail(s)
   },
   actor(x=400,y=205,size=273,a=.05*sin(g.t*3)){
     let u=hitTime>0?sin(hitTime*76)*17:0;
     oval(x,y+size*.455,size*.4,Math.min(22,size*.08),'#1612232d',null);
     sprite(g.a,x+u,y-abs(u)*.7+7*sin(g.t*4),size,a+u*.006);
     if(hitTime>0)star(x+size*.26,y-size*.25,42+u,Y,hitTime*7,8)
   },
   say:(call,tip)=>g.say(tip,call)
 };
 function start(){
   let [call,tip,make]=acts[phaseNo];
   phaseTime=0;g.stage=phaseNo+1;g.why=g.arc[phaseNo];f.say(call,tip);stage=make(f);
   if(phaseNo>0)sfx('go')
 }
 function paintStatus(){
   const x=400,y=408;
   box(x,y,505,51,K,null,0,25);
   label('BOSS',216,y,23,Y);
   for(let i=0;i<3;i++){
     box(298+55*i,y,46,17,phaseNo>i||phaseNo===i&&lock?G:phaseNo===i?Y:'#77738c',null,0,5)
   }
   line(454,y-12,454,y+12,'#a3a0b2',3);
   label('护盾',501,y,21,W);
   for(let i=0;i<3;i++)circ(558+29*i,y,11,i<hp?T:'#72697f',null)
 }
 start();
 let obj={
    probe:()=>lock?{}:(stage.probe?.()||{}),
    left(){stage.left();paintStatus();
      if(hurt>0){chip(why,399,63,Math.min(579,Math.max(240,why.length*30+62)),27,R,K)}
    },
    right(){stage.right();
      if(lock>0){
        fade(.72,()=>box(400,220,804,446,W,null));word('第 '+(phaseNo+2)+' 幕',400,96,56,Y);
        word(g.arc[phaseNo+1],400,192,46,W,728);
        chip(acts[phaseNo+1][0],400,304,Math.max(251,acts[phaseNo+1][0].length*45+77),38)
      }
    },
    tick(dt){
      hitTime=Math.max(0,hitTime-dt);hurt=Math.max(0,hurt-dt);
      if(lock>0){lock=Math.max(0,lock-dt);if(lock===0){phaseNo++;start()}return}
      phaseTime+=dt;stage.tick?.(dt)
    }
 };
 for(let type of ['down','move','up','cancel'])obj[type]=(...p)=>{if(!lock)stage[type]?.(...p)};
 return obj
}
function boss(ch,title,seconds,acts){
 addBoss(ch,title,acts[0][0],acts[0][1],seconds,g=>fight(g,acts.map(([call,tip,maker])=>[call,tip,f=>maker(g,f)])))
}
function beatTarget(g,f,n,range,id){
 let count=0,wait=0;
 const goal=()=>count%2?.39:.66,pos=()=>.5-.459*cos(f.t*(2.63+count*.33));
 const good=()=>abs(pos()-goal())<=range&&f.t>wait;
 return {
   probe:()=>({p:good()?[400,171]:null}),
   left(){f.actor(401,185,293);for(let i=0;i<n;i++)sprite(i<count?45:id,126,i*104+71,86,.17*sin(g.t*4));sprite(134,667,230,135,.23)},
   right(){
     keyCap(good()?'打！':'等绿区',400,145,370,192,good()?G:Y,59,!!g.press);
     box(400,335,665,74,K);box(400+636*(goal()-.5),335,1272*range,66,G,W,5);circ(400+636*(pos()-.5),335,29,Y,W,5)
   },
   down(x,y){if(f.t<wait)return;
     if(good()){f.punch();flashTap(g,x,y,id,++count);wait=f.t+.42;if(count>=n)f.next()}
     else if(f.t>.35){f.miss('再看准一点！');wait=f.t+.48}
   }
 }
}
boss(0,'煎蛋大帝的早餐政变',25,[
 ['击碎蛋壳！','点碎四个晃动的蛋壳',(g,f)=>{
    const eggs=[[183,116],[594,116],[235,314],[557,314]],caught=new Set();
    const pos=i=>[eggs[i][0]+43*sin(f.t*3.2+i),eggs[i][1]+29*cos(f.t*4+i)];
    return {
      probe:()=>({p:pos(Math.max(0,eggs.findIndex((p,i)=>!caught.has(i))))}),
      left(){f.actor(400,198,269);eggs.forEach(([x,y],i)=>{if(!caught.has(i))sprite(101,x,y,133,.1*sin(f.t*5+i))})},
      right(){eggs.forEach(([x,y],i)=>{if(!caught.has(i))sprite(101,...pos(i),155,.25*sin(f.t*6+i));else check(x,y,34)})},
      down(x,y){let i=eggs.findIndex((p,j)=>!caught.has(j)&&near(x,y,...pos(j),93));if(i<0)return;
        caught.add(i);f.punch();g.puff(x,y,0);if(caught.size===4)f.next()}
    }
 }],
 ['接住蛋黄！','左右拖动平底锅，接三个蛋黄',(g,f)=>{
    let j=0,x=400,dy=0,order=g.mix([157,388,640]),target=()=>order[j%3];
    function move(u){x=clamp(u,100,700)}
    return {
      probe:()=>({track:[target(),242]}),
      left(){
        f.actor(400,113,196);let X=target();
        if(dy<.44)arrow(X,12,X,81,Y,24);
        circ(X,64+dy*177,42,Y);circ(X-12,53+dy*177,12,W,null);
        local(x-16,320,0,()=>pan(0,0),.59);counter(j,3,680,72)
      },
      right(){stripControl(g,x,1,'接三个蛋黄')},down:move,move,
      tick(dt){dy+=dt;if(dy>1.27){
        dy=0;if(abs(x-target())<117){f.punch();j++;if(j>=3)f.next()}
        else f.miss('漏蛋黄了！')
      }}
    }
 }],
 ['趁热翻锅！','指针进绿区就点，翻锅三次',(g,f)=>beatTarget(g,f,3,.154,1)]
]);
boss(1,'八只手的周报',27,[
 ['抢盖公章！','主屏哪只手举纸，就点对应的印章',(g,f)=>{
    let j=0,seq=g.mix([0,1,2,3]),wait=0,pts=[[143,93],[645,93],[146,286],[648,286]];
    const idx=()=>seq[Math.min(3,j)];
    return {
     probe:()=>({p:f.t>wait?pts[idx()]:null}),
     left(){f.actor(400,184,253);
       pts.forEach(([x,y],i)=>{chain([[400,224],[x,217],[x,y]],'#813eb5',22);sprite(i===idx()?12:10,x,y,114,i%2?.15:-.15)});
       f.actor(400,184,253)
     },
     right(){pts.forEach(([x,y],i)=>{let q=gridPos(4,2,585,396)[i];iconKey(19,...q,221,159,i%2?Y:L);label(i+1,q[0]-83,q[1]-47,24)})},
     down(x,y){if(f.t<wait)return;let k=Number(x>400)+Number(y>217)*2;
       if(k!==idx()){f.miss('那只手没有纸！');return}
       f.punch();flashTap(g,x,y,19,++j);wait=f.t+.18;if(j===4)f.next()}
    }
 }],
 ['拒绝加班！','文件夹盖章，闹钟和咖啡退回',(g,f)=>{
    let papers=g.mix([14,15,16,14,14]),j=0;
    let id=()=>papers[Math.min(4,j)],accept=()=>id()===14;
    return {
      probe:()=>({p:[accept()?581:213,218]}),
      left(){f.actor(230,183,268);card(552,181,220,258,W);sprite(id(),551,183,157,.04*sin(f.t*5));counter(j,5,546,350)},
      right(){choices2('退回','盖章')},
      down(x,y){if((x>400)!==accept())return f.miss('章盖歪了！');f.punch();flashTap(g,x,y,id());if(++j>=5)f.next()}
    }
 }],
 ['打卡跑路！','按亮起的一边，左右交替十次',(g,f)=>{
   let n=0;
   return {
    probe:()=>({p:[n%2?602:201,219]}),
    left(){f.actor(574,158,241);sprite(15,178,141,159,n*.27);sprite(20,101+n*54,297,149,.13*sin(n));bar(396,361,569,n/10)},
    right(){[0,1].forEach(i=>{let x=215+370*i;iconKey(64,x,222,285,265,n%2===i?G:W);if(i===n%2)arrow(x,12,x,83,Y,26)})},
    down(x,y){if(Number(x>400)!==n%2){sfx('error');return}flashTap(g,x,y,20,++n);if(n>=10)f.next()}
   }
 }]
]);
function shark(g,f){
 let x=400,k=0,flight=0,dead=false,seq=g.mix([144,393,652]),back=0,hitX=0;
 let duration=1.41-.165*f.i,goal=2+f.i;
 const dest=()=>seq[k%3],travel=()=>Math.min(1,flight/duration);
 const column=()=>dest()+sin(travel()*TAU)*f.i*25;
 function set(u){x=clamp(u,91,709)}
 return {
   probe:()=>({track:[column(),222]}),
   left(){
     f.actor(400,98,185);
     if(back>0){sprite(27,lerp(400,hitX,back),109+183*back,97,back*TAU)}
     else{
       if(f.i>0){
         let bx=seq[(k+2)%3];sprite(51,bx,104+183*travel(),100);
         if(f.i===2)sprite(51,seq[(k+1)%3],268-126*travel(),88)
       }
       sprite(27,column(),65+243*travel(),114,sin(f.t*3)*.23);
       if(travel()<.5)dash(dest(),157,dest(),307,K,4)
     }
     card(x,342,194,37,Y,true);sprite(23,x,323,108,.08*sin(f.t*6));chip(k+' / '+goal,672,37,138,24)
   },
   right(){stripControl(g,x,23,'把珍珠弹回去');sprite(27,column(),83,86)},
   down:set,move:set,
   tick(dt){
     if(back>0){back-=dt*3.3;if(back<=0){f.punch(400,105,27);if(++k>=goal)f.next()}return}
     flight+=dt;if(flight>=duration){
       if(abs(x-dest())<124){back=1;hitX=dest();sfx('bounce')}
       else f.miss('别漏掉珍珠！');flight=0
     }
   }
 }
}
boss(2,'包租婆收租日',29,[
 ['弹回珍珠！','左右拖螃蟹，弹回两颗珍珠',shark],
 ['无视泡泡！','追着珍珠拖，挡回三颗',shark],
 ['别被晃晕！','盯准贝壳，弹回四颗珍珠',shark]
]);
function washer(g,f,dir){
 let angle=0,old=null,p=0,goal=TAU*(dir>0?1.34:1.82);
 function move(x,y){
   if(dist(x,y,400,223)<55){old=null;return}
   let a=Math.atan2(y-223,x-400);
   if(old!==null){let d=cycle(a-old+PI,TAU)-PI;if(abs(d)<1.3){p=clamp(p+d*dir,0,goal);angle+=d;sfx('tick',1.04,.34);if(p>=goal)f.next()}}
   old=a
 }
 return {
  probe:()=>({spin:dir}),
  left(){f.actor(400,187,331,.03*sin(angle));sprite(64,400+221*sin(angle),194+113*cos(angle),104,angle);bar(400,359,532,p/goal)},
  right(){
   dial(400,220,191,p/goal,G);sprite(35,400,222,201,angle);
   for(let i=0;i<6;i++){let a=i*PI/3+angle;sprite(i%2?51:29,400+143*cos(a),220+143*sin(a),61,a)}
   for(let d of [-1,1]){let x=400+256*d;arrow(x,220-dir*d*86,x,220+dir*d*86,Y,39)}
  },
  down(x,y){old=null;move(x,y)},move,up(){old=null},cancel(){old=null}
 }
}
boss(3,'洗衣机吞鞋事件',24,[
 ['顺时针洗！','绕滚筒顺时针转一圈半',(g,f)=>washer(g,f,1)],
 ['捞出鞋子！','在滚筒里点出四只鞋，避开插头',(g,f)=>{
   let set=g.mix([29,29,64,64,36,36]),cleared=new Set();
   const pos=i=>[400+242*cos(i*PI/3+f.t*.77),216+139*sin(i*PI/3+f.t*.77)];
   return {
     probe:()=>({p:pos(set.findIndex((n,i)=>n!==36&&!cleared.has(i)))}),
     left(){f.actor(400,184,327);for(let i=0;i<set.length;i++)if(!cleared.has(i))sprite(set[i],...pos(i),93,f.t*.8)},
     right(){set.forEach((id,i)=>{if(!cleared.has(i)){circ(...pos(i),67,W);sprite(id,...pos(i),101,f.t*.34)}});counter(cleared.size,4,400,215)},
     down(x,y){let i=set.findIndex((n,i)=>!cleared.has(i)&&near(x,y,...pos(i),78));if(i<0)return;
       if(set[i]===36)return f.miss('碰到插头啦！');cleared.add(i);flashTap(g,x,y,set[i]);if(cleared.size===4)f.next()}
   }
 }],
 ['逆时针甩干！','换方向，逆时针转动两圈',(g,f)=>washer(g,f,-1)]
]);
function orbital(g,f){
 let j=0,theta=-PI/2,lock=false,last=.21,speed=[2.02,-2.45,3.17][f.i];
 const desired=g.mix([.25,2.26,4.25]),n=f.i?3:2,goal=()=>desired[Math.min(2,j)],distFrom=()=>abs(cycle(theta-goal()+PI,TAU)-PI);
 const nearTarget=()=>distFrom()<.53;
 const point=(q,r=1)=>[400+249*r*cos(q),189+146*r*sin(q)];
 return {
   probe:()=>({p:nearTarget()&&f.t>last?[400,220]:null}),
   left(){
     oval(400,189,249,146,null,K,10);oval(400,189,249,146,null,W,5);
     f.actor(400,183,203,.03*sin(f.t*2));
     const w=goal();
     chain(ix(25,i=>point(w-.53+1.06*i/24)),G,52);sprite(47,...point(w),96,.16);
     sprite(41,...point(theta),103,theta+.75);
     if(f.i===2)sprite(46,...point(theta+PI),79,theta);
     chip(j+' / '+n,691,43,149,27)
   },
   right(){
     padBig(g,47,nearTarget()?'拦截！':'等火箭和包裹重合',nearTarget()?G:Y);if(f.i===2)sprite(46,670,148,94)
   },
   tick(dt){theta+=dt*speed},
   down(x,y){
    if(f.t<last)return;last=f.t+.46;
    if(nearTarget()){f.punch(400,184,47);j++;if(j===n)return f.next();
     if(f.i===2)speed=-speed
    }else f.miss('包裹还没到！')
   }
 }
}
boss(4,'土星快递保卫战',32,[
 ['拦住快递！','火箭进入绿色轨道就点，命中两次',orbital],
 ['逆向派件！','火箭反转，再接三次',orbital],
 ['小心变向！','只盯火箭，不要管陨石，再接三次',orbital]
]);
boss(5,'浴缸里的战争',25,[
 ['戳破泡泡盾！','点破围住鸭子的六颗泡泡',(g,f)=>{
   let bubbles=g.mix(ix(6,i=>i)),off=0;
   const xy=(i)=>[400+238*cos(i*PI/3+f.t*.54),215+142*sin(i*PI/3+f.t*.54)];
   function show(right){
     if(!right)f.actor(400,191,276);else sprite(50,400,215,102);
     bubbles.forEach(i=>sprite(51,...xy(i),right?129:111))
   }
   return {
     probe:()=>({p:bubbles.length?xy(bubbles[0]):null}),left:()=>show(false),right:()=>show(true),
     down(x,y){let i=bubbles.findIndex(i=>near(x,y,...xy(i),80));if(i<0)return;
       bubbles.splice(i,1);flashTap(g,x,y,51,6-bubbles.length);if(!bubbles.length)f.next()}
   }
 }],
 ['对准鸭霸天！','拖花洒追着它冲，累计两秒',(g,f)=>{
   let x=400,y=359,q=0,active=false;
   const xy=()=>[400+195*sin(f.t*1.65),195+98*sin(f.t*2.02+.7)];
   const wet=()=>active&&near(x,y,...xy(),121);
   function aim(u,v){x=u;y=v;active=true}
   return {
    probe:()=>({track:xy()}),
    left(){
      f.actor(...xy(),206);
      if(active){for(let j=-1;j<=1;j++){line(399+12*j,344,x+57*j,y,'#18a4e588',18);dash(397+j*12,346,x+51*j,y,W,4)}}
      sprite(56,390,321,104,.4);bar(400,357,372,q/2.25)
    },
    right(){let [u,v]=xy();circ(u,v,92,wet()?G:W);sprite(50,u,v,141);if(active){circ(x,y,89,null,B,7);sprite(56,x+47,y+60,99)}},
    down:aim,move:aim,up(){active=false},cancel(){active=false},
    tick(dt){if(wet()){q+=dt;if(Math.floor(q*5)>Math.floor((q-dt)*5))f.punch(x,y,51);if(q>=2.25)f.next()}}
   }
 }],
 ['放掉洗澡水！','抓住皮搋子，上下来回拉到底三次',(g,f)=>{
    let yy=354,j=0,drag=false;
    function move(x,y){if(!drag)return;yy=clamp(y,76,354);
       if(j%2===0?yy<119:yy>306){f.punch();j++;if(j>=6)f.next()}}
    return {
     probe:()=>({drag:ix(7,i=>[400,i%2?76:351])}),
     left(){
       f.actor(400,168+13*j,222);sprite(57,400,265,254);
       fade(.8,()=>box(400,355-(6-j)*16,741,(6-j)*32,B,null,0,17));
       sprite(58,179,yy*.58+71,133);chip(Math.floor(j/2)+' / 3',676,98,133,28)
     },
     right(){
       box(400,216,163,413,W,K,7,76);sprite(58,400,yy,147);
       const d=j%2?1:-1;
       for(let x of [221,579])arrow(x,218-d*85,x,218+d*85,Y,44)
     },
     down(x,y){drag=near(x,y,400,yy,122);move(x,y)},move,up(){drag=false},cancel(){drag=false}
    }
 }]
]);
function boxing(g,f){
 let mode='guard',required=2+f.i,k=0,lock=0,flash=0,chosen=g.any([0,1]),deadline=1.92,smacks=0;
 const advance=()=>{
   chosen=g.any([0,1]);deadline=f.t+1.75-.24*f.i;lock=f.t+.17;flash=.28
 };
 function guard(){
   if(++k>=required){mode='attack';f.say('趁现在揍！','连点拳套 '+(4+f.i)+' 下反击');sfx('go');return}
   advance()
 }
 return {
   probe:()=>({p:mode==='attack'?[400,212]:f.t>lock?[chosen?612:181,218]:null}),
   left(){
     let a=mode==='guard';f.actor(400,177,288,a?.09*sin(f.t*5):.18*sin(f.t*11));
     if(a){
       for(let j=0;j<2;j++){
         let side=j===0?-1:1,t=clamp(1-(deadline-f.t)/1.37);
         let x=400+side*(246-(chosen===j?t*71:0));
         if(j===chosen)star(x,179,108,Y,-f.t*.79,12,K,5,.68);
         sprite(134,x,182,j===chosen?154+35*t:91,side*.18,j===1)
       }
       chip(k+' / '+required,400,341,157,28)
     }else{sparks(400,175,215,f.t*3);bar(400,354,381,smacks/(4+f.i))}
   },
   right(){
      if(mode==='guard'){
        for(let i=0;i<2;i++){
           let x=i?582:218;
           card(x,199,296,232,i===chosen?Y:W);
           sprite(134,x,157,i===chosen?141:113,.12,i===1);
           label(i?'防右':'防左',x,272,38)
        }
        bar(400,387,480,Math.min(1,(deadline-f.t)/(1.75-.24*f.i)),R)
      }else padBig(g,134,'反击 '+smacks+' / '+(4+f.i),G,smacks/(4+f.i))
   },
   down(x,y){
      if(mode==='attack'){f.punch();flashTap(g,x,y,60,++smacks);if(smacks===4+f.i)f.next();return}
      if(f.t<lock)return;
      if(Number(x>=400)===chosen){sfx('hit');g.puff(x,y,134);guard()}
      else{f.miss('挡错边啦！');advance()}
   },
   tick(dt){if(mode==='guard'&&f.t>deadline){f.miss('要及时防守！');advance()}}
 }
}
boss(6,'香蕉拳王争霸赛',30,[
 ['挡住两拳！','哪边出拳点哪边，挡完再反击',boxing],
 ['再挡三拳！','点亮起的拳头防守，留意换边',boxing],
 ['挡住四拳！','连挡四拳，再连点拳套反击',boxing]
]);
function hat(x,y,size,active){
 local(x,y,0,()=>{
  oval(0,35,80,20,K,K,6);
  poly([[-57,32],[-67,-49],[67,-49],[57,32]],'#44356d',K,7);
  oval(0,-47,67,16,active?Y:'#635583',K,6);
  box(0,14,113,27,R,K,5,3);star(0,13,18,Y)
 },size/160)
}
function pigeon(g,f){
 const count=f.i===2?4:3,target=Math.floor(g.rand()*count),swaps=3+f.i,pace=.55-f.i*.056,slots=rowPos(count,253,733),lists=[ix(count,i=>i)];
 for(let i=0;i<swaps;i++){
  let a=lists[i].slice(),p=g.any(ix(count-1,k=>k));
  [a[p],a[p+1]]=[a[p+1],a[p]];lists.push(a)
 }
 const stop=1.43+swaps*pace,idx=lists[lists.length-1].indexOf(target);
 let ready=false;
 function pt(i){
   const q=clamp((f.t-1.43)/pace,0,swaps-.00001),n=Math.floor(q),z=q%1;
   let from=lists[n].indexOf(i),to=lists[n+1].indexOf(i);
   return [lerp(slots[from][0],slots[to][0],.5-.5*cos(z*PI)),228+92*(to-from)*sin(z*PI)]
 }
 return {
   probe:()=>({p:ready?slots[idx]:null}),
   left(){
    const up=clamp((1.41-f.t)*3.8);
    f.actor(400,49,87);
    if(up)sprite(77,slots[target][0],277,110);
    for(let i=0;i<count;i++){let [x,y]=pt(i);hat(x,y-up*64,count===4?137:163,up&&i===target);if(ready)chip(lists[lists.length-1].indexOf(i)+1,x,337,64,25)}
   },
   right(){
     slots.forEach(([x,y],i)=>{if(ready)keyCap(i+1,x,y-19,count===3?188:159,172,Y,73);else hat(x,213,count===4?147:168,false)});
     chip(ready?'鸽子在哪？':f.t<1.3?'记住鸽子！':'别眨眼！',400,388,299)
   },
   tick(){if(!ready&&f.t>stop){ready=true;sfx('go')}},
   down(x,y){if(!ready)return;
     let k=which(slots,x,y,711/count,247);if(k<0)return;
     if(k===idx)f.next();else f.miss('不是这顶！')
   }
 }
}
boss(7,'魔术鸽王的假期',29,[
 ['找到鸽子！','看主屏换帽，停下后点鸽子所在的编号',pigeon],
 ['多换一次！','盯紧小鸽子藏身的帽子',pigeon],
 ['第四顶帽子！','换位更快了，停下再点帽子编号',pigeon]
]);
function pearls(g,f){
 let n=3+f.i,tokens=g.mix([86,82,84,81,83,88]).slice(0,n),places=g.mix([...tokens,85].slice(0,n+1));
 const reversed=f.i===1,shown=reversed?tokens.slice().reverse():tokens;
 let k=0;const study=f.i===2?3.45:0,pts=places.length===5?[[178,111],[399,111],[619,111],[282,312],[519,312]]:gridPos(places.length,places.length===4?2:3,656,409);
 const correct=()=>places.indexOf(tokens[k]);
 return {
  probe:()=>({p:f.t<study?null:pts[correct()]}),
  left(){
    f.actor(401,126,213);sprite(80,127,150,172,.12);sprite(80,671,150,172,-.12);
    rowPos(n,301,650).forEach(([x,y],i)=>{
      let j=reversed?n-1-i:i;
      circ(x,y,56,j<k?G:W);
      if(j<k)check(x,y,32);
      else if(study&&f.t>=study)word('?',x,y,44,Y);
      else sprite(shown[i],x,y,85)
    });
    if(f.i===1)arrow(647,221,147,221,Y,23)
   },
   right(){
    if(f.t<study){dial(400,185,154,1-f.t/study,Y);sprite(80,400,189,214);chip('记住五种配料！',400,387,321,34);return}
    places.forEach((id,i)=>{
      let [x,y]=pts[i],done=tokens.slice(0,k).includes(id);
      if(done){check(x,y,39);return}
      circ(x,y,78,i%2?P:L,K,6);circ(x,y,65,W,K,4);sprite(id,x,y,96)
    })
   },
   down(x,y){
    if(f.t<study)return;let i=pts.findIndex(p=>near(x,y,...p,89));if(i<0||tokens.slice(0,k).includes(places[i]))return;
    if(i!==correct()){f.miss('口味不对！');return}
    flashTap(g,x,y,places[i],k);f.punch(400,153);k++;
    if(k>=n)f.next()
   }
 }
}
boss(8,'珍珠女王的加料单',26,[
 ['照单点料！','从左到右点主屏的三种配料',pearls],
 ['倒着来！','从右到左点四种配料',pearls],
 ['背下菜单！','记住五种配料，按从左到右的顺序点',pearls]
]);
boss(9,'枕头不想睡',26,[
 ['合上眼睛！','拖眼罩盖住乱跑的眼睛，共三次',(g,f)=>{
    let x=399,y=356,active=false,closed=0,until=0;
    const offset=g.random(0,TAU);
    const goal=()=>[400+153*sin(offset+f.t*1.78+closed*2.08),125+27*sin(f.t*3)];
    function drag(u,v){if(!active)return;x=u;y=v;if(near(x,y,...goal(),93)){
      active=false;f.punch();until=f.t+.47;
      g.puff(x,y,96,1);x=399;y=353;
      if(++closed===3)f.next()
    }}
    return {
      probe:()=>({drag:f.t>=until?[[x,y],goal()]:null}),
      left(){
        f.actor(400,182,316);
        for(let i=0;i<3;i++){let px=120+69*i;circ(px,336,28,i<closed?G:W);if(i<closed)check(px,336,22);else sprite(94,px,336,43)}
        if(f.t<until)sprite(96,400,140,234);
        else if(active)sprite(96,400+(x-400)*.55,y,222)
      },
      right(){
        if(f.t>=until){sprite(94,...goal(),158);if(!active)arrow(400,273,...goal().map((k,i)=>i===1?k+83:k),T,24)}
        else check(400,147,58);
        sprite(96,x,y,181,.06*sin(g.t*4));counter(closed,3,657,359)
      },
      down(u,v){active=f.t>=until&&near(x,y,u,v,106);drag(u,v)},move:drag,up(){active=false},cancel(){active=false}
    }
 }],
 ['赶走噩梦！','按住手电筒，扫过五只幽灵',(g,f)=>{
   let pts=g.mix(gridPos(6)).slice(0,5),u=400,v=219,dead=new Set();
   const xy=i=>[pts[i][0]+31*sin(f.t*2+i),pts[i][1]+39*sin(f.t*3+i)];
   function hit(x,y){
     u=x;v=y;pts.forEach((p,i)=>{if(!dead.has(i)&&near(x,y,...xy(i),89)){dead.add(i);g.puff(x,y,91);f.punch();if(dead.size===5)f.next()}})
   }
   return {
     probe:()=>({drag:pts.map((p,i)=>xy(i))}),
     left(){f.actor(400,186,269);pts.forEach((p,i)=>{if(!dead.has(i))sprite(91,...xy(i),126,.11*sin(g.t*5+i))})},
     right(){
       box(400,220,784,427,'#352951',K,6,45);
       circ(u,v,117,'#fff8ba',K,6);
       pts.forEach((p,i)=>{if(!dead.has(i)){let q=xy(i);fade(near(u,v,...q,136)?1:.46,()=>sprite(91,...q,112,0))}})
     },down:hit,move:hit
   }
 }],
 ['摇它入睡！','按住枕头左右摇，来回摇到睡着',(g,f)=>{
   let score=0,x=400,side=1;
   function slide(u,v){
     x=clamp(u,138,662);
     if((x-400)*side>175){side*=-1;score++;sfx('soft');g.puff(x,220,45,1);if(score>=7)f.next()}
   }
   return {
    probe:()=>({drag:ix(8,j=>[j%2?161:635,216])}),
    left(){let a=(x-400)*.0013;f.actor(400+112*sin(a),186,278,a);sprite(96,400+96*sin(a),216,186,a);bar(400,354,466,score/7)},
    right(){box(400,224,690,196,W,K,7,93);sprite(92,x,221,173,.16);arrow(400,58,400+side*239,58,Y,39);counter(score,7)},
    down:slide,move:slide
   }
 }]
]);
function dinoDash(g,f){
 const jump=f.i!==1,n=jump?2+f.i/2:2;
 let vy=0,y=0,k=0,dt0=0,low=false;
 const x=()=>610-dt0*(281+f.i*38),soon=()=>x()<163+(jump?166:182)&&x()>(jump?174:78);
 function act(){
   if(!jump){low=true;return}
   if(!y){vy=760;y=1;sfx('bounce')}
 }
 return {
  probe:()=>({p:soon()?[400,205]:null,hold:!jump,release:!jump&&!soon()}),
  left(){
    f.actor(665,136,220,-.1);
    box(400,343,767,46,'#906f53',K,5,9);
    const yy=jump?272:184;
    if(!jump)line(x(),15,x(),yy,K,6);
    sprite(jump?(f.i===2?105:103):46,x(),yy,115,jump?dt0*2:.05);
    sprite(100,164,low?287:261-y,low?62:119,y?-.13:.06);
    chip(k+' / '+n,171,47,151,26)
  },
  right(){padBig(g,jump?100:104,soon()?(jump?'跳！':'蹲！'):jump?'点一下跳':'按住下蹲',soon()?G:Y)},
  down:act,up(){low=false},cancel(){low=false},
  tick(dt){
   dt0+=dt;vy-=1784*dt;y=Math.max(0,y+vy*dt);if(!y)vy=0;
   if(jump?(x()<173&&x()>135&&y<37&&vy<=0):(abs(x()-164)<44&&!low)){
      f.miss(jump?'要提前跳！':'低头！');dt0=0;y=0;vy=0;low=false;return
   }
   if(x()<68){k++;f.punch(650,173,101);dt0=0;low=false;if(k>=n)f.next()}
  }
 }
}
boss(10,'霸王龙的毕业考',30,[
 ['跳过滚石！','岩石接近绿灯亮起时，点一下跳过',dinoDash],
 ['避开陨石！','陨石靠近按住蹲下，过去后松手',dinoDash],
 ['三连火圈！','点一下起跳，跳过三团火焰',dinoDash]
]);
boss(11,'夺回遥控器',32,[
 ['拆掉四根天线！','照天线上的箭头，连续划四次',(g,f)=>{
   const seq=g.mix([0,1,2,3]);let k=0,swiped=false;
   const cur=()=>dirs[seq[Math.min(k,3)]];
   function drag(x,y){
     if(!g.press||swiped)return;let dx=x-g.press.x0,dy=y-g.press.y0;
     if(hyp(dx,dy)<81)return;swiped=true;
     if(angleDir(dx,dy)!==seq[k]){f.miss('方向反了！');return}
     k++;f.punch();flashTap(g,x,y,118,k);if(k===4)f.next()
   }
   return {
    probe:()=>({dir:cur()}),
    left(){let [x,y]=cur();f.actor(216,185,257);arrow(556-x*126,182-y*122,556+x*126,182+y*122,Y,64);counter(k,4,558,346)},
    right(){card(400,215,667,337,W);sprite(39,g.press?.x??400,g.press?.y??215,207,-.16)},
    down(){swiped=false},move:drag,up:drag
   }
 }],
 ['打掉假信号！','只点红色电视，打中六次',(g,f)=>{
    const pts=gridPos(6),ids=[113,116,115,112,114,39];let j=0,idx=g.any([1,2,4]),delay=1.28;
    function refresh(){idx=cycle(idx+g.any([1,2,3,4,5]),6);delay=f.t+1.3}
    return {
     probe:()=>({p:pts[idx]}),
     left(){f.actor(400,171,266);if(f.t%1<.15)for(let i=0;i<4;i++)box(400+sin(i*4)*55,120+i*56,342,19,inks[i],null);bar(400,344,499,j/6)},
     right(){pts.forEach(([x,y],i)=>iconKey(i===idx?31:ids[i],x,y,185,160,i===idx?Y:W))},
     down(x,y){let k=which(pts,x,y,197,181);if(k<0)return;
       if(k!==idx)return f.miss('点红电视！');j++;flashTap(g,x,y,31,j);f.punch();refresh();if(j>=6)f.next()},
     tick(){if(f.t>=delay)refresh()}
    }
 }],
 ['抢回遥控器！','绿灯连点，红灯马上停手',(g,f)=>{
   let hits=0;
   const green=()=>cycle(f.t,2.34)<1.34,grace=()=>cycle(f.t,2.34)<1.6;
   return {
    probe:()=>({p:green()?[400,204]:null}),
    left(){
      let x=598-hits*32;
      f.actor(562,163,246);sprite(137,119,191,169,.71);
      line(139,244,651,244,K,27);line(139,244,651,244,Y,15);sprite(39,x,227,174,-.47);
      bar(400,349,534,hits/13,green()?G:R)
    },
    right(){padBig(g,green()?39:131,green()?'抢！ '+hits+' / 13':'停手！',green()?G:R,hits/13)},
    down(x,y){if(green()){hits++;flashTap(g,x,y,118,hits);f.punch(508,158);if(hits>=13)f.next()}else if(!grace())f.miss('红灯别点！')}
   }
 }]
]);

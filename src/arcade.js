// arcade
// Continuous games use the same logical seconds as their timer. Physics is sub-stepped in app.js.
function stripControl(g,x,id,txt='左右拖动',y=236){
 box(400,y,723,138,W,K,6,71);dash(90,y,710,y,'#736984',6);
 for(let i=0;i<9;i++)circ(114+i*71.5,y,5,K,null);
 for(let s of [-1,1])arrow(400+s*211,y-145,400+s*300,y-145,Y,29);
 circ(x,y,86,g.press?G:Y,K,6);sprite(id,x,y,137,-.09);
 chip(txt,400,388,Math.max(236,txt.length*34+55),30)
}
function railGame(g){
 const {a,b,c,v,mode}=g,avoid=mode==='catchavoid',dodge=mode==='dodge',n=3;
 let goal=dodge?5:n,got=0,x=400,used=false;
 const pace=.97;
 const lanes=g.mix([116,279,506,673]);
 let targets=ix(5,i=>({x:lanes[i%4],start:i*pace,done:false,id:dodge?c:a,ask:true}));
 if(avoid)targets.push(...ix(5,i=>({x:lanes[(i+2)%4],start:i*pace+.01,done:false,id:c,ask:false})));
 const fy=o=>-60+295*(g.t-o.start);
 const fx=o=>o.x+(mode==='drift'?46*sin(3*(g.t-o.start)+o.start):0);
 function set(px){used=true;x=clamp(px,70,730)}
 return {
  probe:()=>{let o=targets.find(r=>r.ask&&!r.done);return {track:[o?(dodge?(o.x<400?645:145):fx(o)):400,225]}},
  left(){
   box(400,405,743,18,K,null);
   for(let o of targets)if(!o.done&&fy(o)>-50&&fy(o)<415)sprite(o.id,fx(o),fy(o),99,g.t*2+o.x);
   if(!dodge){oval(x,374,99,25,'#16132337',null);box(x,350,178,50,Y,K,5,21)}
   sprite(b,x,dodge?342:354,128,.06*sin(g.t*6));
   chip((dodge?'躲过 ':'接住 ')+got+' / '+goal,400,29,211,24)
  },
  right(){stripControl(g,x,b,dodge?'左右躲开'+nouns[c]:'左右接'+nouns[a]);if(avoid){sprite(c,400,72,94);cross(451,86,23)}},
  down:set,move:set,
  tick(){
   for(let o of targets){
    if(o.done||fy(o)<298)continue;
    let hit=abs(fx(o)-x)<(dodge?89:o.ask?114:89);
    if((dodge||!o.ask)&&hit&&fy(o)<392){g.fail('撞到'+nouns[c]+'了！');break}
    if(!dodge&&o.ask&&hit&&fy(o)<=380&&used){
      o.done=true;got++;flashTap(g,x,212,o.id,got);g.puff(x,319,null,0);if(got>=goal){g.win();return}
    }else if(fy(o)>392){o.done=true;if(dodge&&++got>=goal&&used){g.win();return}}
   }
  }
 }
}
addMode('catch dodge drift catchavoid',6.15,railGame);
addMode('jump hurdle hop slideUnder',6.45,g=>{
 const {a,b,c,v,mode}=g,duck=mode==='slideUnder';
 const X=167,base=328,pace=v?346:303,obstacles=[1.43,3.14,4.91];
 let y=0,vy=0,cleared=0,low=false;
 const obstacle=(i)=>X+(obstacles[i]-g.t)*pace;
 function cue(){let x=obstacle(cleared);return x>(duck?X-96:X+10)&&x<X+pace*(duck?.67:.58)}
 return {
   probe:()=>({p:cue()?[404,221]:null,hold:duck,release:duck&&!cue()}),
   left(){
    for(let j=0;j<4;j++){
     const x=cycle(81+j*275-g.t*77,1100)-100;
     fade(.42,()=>sprite(c,x,94+j%2*57,103))
    }
    box(400,390,820,70,Y,K,5,5);
    for(let j=0;j<13;j++){let x=cycle(j*76-pace*g.t,990)-71;line(x,366,x+38,413,K,4)}
    for(let i=cleared;i<obstacles.length;i++){
      let x=obstacle(i);if(x<950){
       if(duck){line(x,35,x,222,K,9);sprite(b,x,247,118)}
       else sprite(b,x,311,98,mode==='hurdle'?.2*sin(g.t*8):0)
      }
    }
    if(duck&&low)sprite(a,X,329,56,.35);else sprite(a,X,base-32-y+4*sin(g.t*18),117,y?-y*.003:sin(g.t*12)*.13);
    chip(cleared+' / 3',669,42,120,27)
   },
   right(){
     let on=cue();padBig(g,a,on?(duck?'按住！':'跳！'):duck?'按住下蹲':'点一下跳',on?G:Y);
     if(!duck)arrow(639,274,639,137,on?G:Y,38);
     else arrow(639,137,639,274,on?G:Y,38)
   },
   down(){if(duck){low=true;return}if(y<=.01){vy=818;y=1;sfx('bounce')}},
   up(){low=false},cancel(){low=false},
   tick(dt){
      if(!duck){vy-=1890*dt;y=Math.max(0,y+vy*dt);if(y===0)vy=0}
      const x=obstacle(cleared);
      if(duck?(abs(x-X)<44&&!low):(x<X+9&&x>X-31&&y<41&&vy<=0))return g.fail(duck?'没蹲下！':'绊倒啦！');
      if(x<X-81){cleared++;low=false;g.puff(X,271,null,0);sfx('good');if(cleared===3)g.win()}
   }
 }
});
addMode('lane taxi escape',6.7,g=>{
 const {a,b,c,mode}=g,rows=5,px=[163,400,637];
 let lane=1,j=0,tgt=[g.any([0,2]),1,g.any([0,2]),1,g.any([0,2])];
 const py=()=>-50+355*(g.t-j*1.13);
 const goal=()=>tgt[Math.min(j,4)];
 return {
  probe:()=>({p:[px[goal()],234]}),
  left(){
    box(400,222,721,435,'#837991',K,5,18);
    for(let x of [281,518]){ctx.lineDashOffset=-g.t*116;dash(x,18,x,425,W,8);ctx.lineDashOffset=0}
    for(let i=0;i<3;i++)if(py()<434){
       if(i===goal()){circ(px[i],py(),51,G,W,6);sprite(c,px[i],py(),68)}
       else sprite(b,px[i],py(),128,.16*sin(g.t*3));
    }
    sprite(a,px[lane],348,122,.1*sin(g.t*5));chip(j+' / '+rows,399,41,146,25)
  },
  right(){px.forEach((x,i)=>{
    card(x,216,198,300,lane===i?T:W);label(['左','中','右'][i],x,305,40);
    if(lane===i)sprite(a,x,169,145);else arrow(x,220,x,138,Y,36)
  })},
  down(x){lane=clamp(Math.floor((x-43)/238),0,2);sfx('tap')},
  tick(){
    if(py()<309)return;
    if(lane!==goal())g.fail('走错道了！');
    else{g.puff(px[lane],316,c,0);sfx('good');if(++j>=rows)g.win()}
  }
 }
});
addMode('shoot snipe beam',7,g=>{
 const {a,b,c,v,mode}=g;
 const n=v||3;
 let shots=[],j=0,until=0,last=-1,cx=400,cy=339;
 const xy=()=>[403+266*sin(g.t*2.22+j*.92),137+61*cos(g.t*3.18+j)];
 function fire(x,y){
   if(g.t<last+.16)return;last=g.t;cx=clamp(x,27,773);cy=clamp(y,25,417);
   let [u,v]=xy();sfx('tap');shots.push([cx,cy,g.t]);
   if(g.t>=until&&near(cx,cy,u,v,91)){
     until=g.t+.38;flashTap(g,cx,cy,b,++j);g.puff(u,v,a,0);if(j>=n)g.win()
   }
 }
 function sceneDraw(left){
   const [u,v]=xy();
   if(left){
     sprite(c,400,358,122,.4*sin(g.t*3));
     for(let [x,y,t] of shots)if(g.t-t<.22){line(400,332,x,y,K,19);line(400,332,x,y,Y,11);sprite(b,x,y,86)}
     chip(j+' / '+n,664,367,130,27)
   }else{
      for(let i=0;i<7;i++)dash(102+i*99,48,102+i*99,371,'#1b15442b',3);
      for(let i=0;i<4;i++)dash(70,71+i*92,730,71+i*92,'#1b15442b',3)
   }
   if(g.t>=until){
     if(!left){circ(u,v,82,'#fff9eb',R,8);circ(u,v,43,null,R,5)}
     sprite(a,u,v,left?154:108,.11*sin(g.t*4))
   }
   if(!left){
     circ(cx,cy,39,null,K,5);line(cx-55,cy,cx+55,cy,K,4);line(cx,cy-55,cx,cy+55,K,4)
   }
 }
 return {
  probe:()=>({p:g.t<until?null:xy()}),
  left:()=>sceneDraw(true),right:()=>sceneDraw(false),down:fire,move:mode==='beam'?fire:null,
  tick(){shots=shots.filter(q=>g.t-q[2]<.23);if(mode==='beam'&&g.press)fire(g.press.x,g.press.y)}
 }
});
addMode('launcher golf toss sling',7.6,g=>{
 const {a,b,c,v,mode}=g;
 let x0=124,y0=317,x=x0,y=y0,vx=0,vy=0,target=g.random(488,675),ty=mode==='golf'?327:g.random(182,274),flying=false,aim=null,wind=mode==='sling'?82:0;
 function params(x,y){
   let dx=x-x0,dy=y-y0;
   return [clamp(dx*1.16,185,715),clamp(dy*1.8,-530,175)]
 }
 function fire(u,w){
    if(flying||!aim)return;
    [vx,vy]=params(u,w);
    flying=true;x=x0;y=y0;aim=null;sfx('bounce')
 }
 function aimPos(){
   let time=.89;return [x0+(target-x0-wind*time*time/2)/time/1.16,y0+(ty-y0-330*time*time)/time/1.8]
 }
 function draw(left){
    box(400,405,798,39,'#98dc72',K,5,19);
    if(mode==='golf'){line(target,336,target,145,K,8);poly([[target,142],[target+86,173],[target,207]],R)}
    circ(target,ty,78,'#ffffffa8',K,6);circ(target,ty,62,null,R,7);sprite(b,target,ty,86);
    sprite(c,113,335,98,.21);
    if(!flying&&aim){
      let [u,v]=params(...aim);
      for(let t=.105;t<1.51;t+=.071){let y=y0+v*t+330*t*t;if(y>400)break;
       circ(x0+u*t+wind*t*t/2,y,8,G,K,3)}
      if(!left)line(x0,y0,...aim,'#22162d69',6)
    }
    sprite(a,x,y,83,flying?g.t*6:0);
    if(!flying&&!aim&&!left){
      arrow(182,282,336,182,Y,31);
      chip('拖动瞄准，松手发射',389,59,388,29)
    }
 }
 return {
   probe:()=>({drag:flying?null:[[x0,y0],aimPos()]}),
   left:()=>draw(true),right:()=>draw(false),
   down(u,w){if(!flying)aim=[u,w]},
   move(u,w){if(aim)aim=[u,w]},up:fire,cancel(){aim=null},
   tick(dt){
     if(!flying)return;
     x+=vx*dt;y+=vy*dt+.5*660*dt*dt;vy+=660*dt;vx+=wind*dt;
     if(near(x,y,target,ty,85)){g.puff(x,y,c,0);g.win()}
     else if(x>849||y>433){x=x0;y=y0;flying=false;sfx('error')}
   }
 }
});
addMode('drop stack claw',7.5,g=>{
 const {a,b,c,v,mode}=g;
 let j=0,fall=false,xx=400,yy=86,goal=mode==='stack'?3:mode==='claw'?1:2,tx=g.any([266,512,384]);
 const aimX=()=>400+286*sin(g.t*2.5-1.4);
 const ty=()=>mode==='stack'?333-89*j:329;
 const green=()=>abs(aimX()-tx)<87;
 let pile=[];
 function draw(left){
    let x=fall?xx:aimX(),y=fall?yy:86;
    if(!left){
      card(400,198,377,196,green()&&!fall?G:Y,fall);sprite(mode==='claw'?b:a,312,195,130);label(mode==='claw'?'抓！':'放！',484,199,64);
      box(400,368,669,42,K,K,5,12);box(tx,368,165,43,G);
      circ(x,368,26,Y);return
    }
    card(tx,392,224,46,T,false);
    if(mode==='claw')sprite(b,tx,ty(),128);
    else if(mode!=='stack')sprite(b,tx,ty(),136);
    pile.forEach(([x,y])=>sprite(a,x,y,103));
    if(!fall)dash(x,146,x,358);
    if(!fall||mode==='claw'){line(x,8,x,y,K,10);if(mode!=='claw')sprite(c,x,y-40,91)}
    sprite(a,x,y,106);chip(j+' / '+goal,710,62,127,26)
 }
 return {
  probe:()=>({p:!fall&&green()?[400,198]:null}),
  left:()=>draw(true),right:()=>draw(false),
  down(){if(!fall){xx=aimX();yy=86;fall=true;sfx('tap')}},
  tick(dt){if(fall){
    yy+=585*dt;if(yy>=ty()){
       if(abs(xx-tx)<104){if(mode==='stack')pile.push([xx,ty()]);g.puff(xx,yy,null,0);flashTap(g,400,198,a,j);j++;
         if(j>=goal)return g.win();tx=mode==='stack'?xx:800-tx
       }else sfx('error');
       fall=false
    }
  }}
 }
});
addMode('pong rebound',7.3,g=>{
 const {a,b,c,mode}=g;
 let x=400,y=97,px=400,vx=g.any([-247,247]),vy=323,j=0,input=false;
 function set(u){px=clamp(u,98,702);input=true}
 const distToEdge=()=>Math.min(x-65,735-x);
 return {
  probe:()=>({track:[x,215]}),
  left(){
    box(400,213,738,399,'#fffefe66',K,6,27);
    chip(j+' / 3',129,79,140,31);
    for(let i=0;i<3;i++){if(i>=j)sprite(c,580+55*i,78,59)}
    sprite(a,x,y,92,g.t*3.5);card(px,352,184,36,T,true,18);sprite(b,px,349,82,-.15)
  },
  right(){stripControl(g,px,b,'移动挡板弹回去')},
  down:set,move:set,
  tick(dt){
    x+=vx*dt;y+=vy*dt;
    if(x<83&&vx<0||x>717&&vx>0){vx*=-1;sfx('soft',1,.48)}
    if(y<63&&vy<0){vy=-vy}
    if(vy>0&&y>=306&&y<339&&abs(x-px)<125&&input){
      y=304;vy=-Math.min(415,vy+31);vx=clamp(vx+(x-px)*.94,-380,380);j++;
      g.puff(x,316,null,0);sfx('bounce',1+.051*j);if(j>=3)g.win()
    }
    if(y>451)g.fail('漏过去了！')
  }
 }
});
addMode('balance tilt wobble',6.8,g=>{
 let px=340,t=0,total=0;
 const goal=()=>400+186*sin(g.t*1.98+.68)+32*sin(g.t*3.2),dx=()=>px-goal();
 const win=()=>abs(dx())<=97;
 function set(x){px=clamp(x,60,740);t++}
 function strip(){
   box(400,169,729,75,K);box(goal(),169,190,64,G,W,4);
   circ(px,169,56,Y);sprite(g.c,px,169,81)
 }
 return {
  probe:()=>({track:[goal(),169]}),
  left(){
   const tilt=clamp(dx()/433,-.57,.57);
   poly([[400,248],[306,354],[494,354]],P);
   local(400,250,tilt,()=>{box(0,0,621,36,W,K,6,15);
    sprite(g.a,clamp(dx()*.62,-210,210),-108,176,tilt*.61);
    sprite(g.b,-253,-73,105);sprite(g.c,243,-63,91)
   });
   bar(400,399,447,total/2.05)
  },
  right(){strip();chip('让指针留在绿区',400,295,384,32);bar(400,376,401,total/2.05)},
  down:set,move:set,
  tick(dt){if(t&&win()){total+=dt;if(total>=2.05)g.win()}}
 }
});
addMode('hover float swim',7.3,g=>{
 const {a,b,c,mode}=g;
 let y=304,vy=0,total=0,used=false;
 const goal=()=>201+(mode==='hover'?0:62*sin(g.t*1.8));
 const ok=()=>abs(goal()-y)<=81;
 function flap(){used=true;vy=-288;sfx('soft',1,.75)}
 return {
   probe:()=>({p:y>goal()+34&&vy>-30?[400,211]:null}),
   left(){
     let u=goal();
     box(400,u,732,165,'#beff8ea8',K,4,32);
     sprite(b,616,u,116,.14*sin(g.t*5));
     sprite(a,357,y,138,clamp(vy*.001,-.36,.4));
     for(let i=0;i<5;i++)fade(.54,()=>sprite(c,cycle(i*151-g.t*133,759),i%2?46:398,67));
     bar(400,398,472,total/1.85)
   },
   right(){padBig(g,a,mode==='swim'?'点一下上浮':'点一下上升',ok()?G:Y,total/1.85)},
   down:flap,
   tick(dt){vy+=592*dt;y+=vy*dt;if(y<64){vy=0;y=64}if(y>365){y=365;vy=0}
    if(ok()&&used){total+=dt;if(total>=1.85)g.win()}}
 }
});
addMode('rhythm beat encore',7.8,g=>{
 let notes=g.v===2?[1.3,1.95,2.6,3.58,4.23,5.2]:[1.42,2.44,3.46,4.48,5.52],sides=notes.map((t,i)=>g.mode==='beat'?0:(i%2?1:0));
 let j=0,combo=0,got=0,pulse=-1,need=notes.length-1;
 function xat(i){return g.mode==='beat'?400:sides[i]?578:221}
 const close=i=>abs(notes[i]-g.t)<=.34;
 return {
   probe:()=>({p:close(j)?[xat(j),303]:null}),
   left(){
     const h=122+91*clamp(1-(g.t-pulse)*5);
     sprite(g.a,400,203,h*1.38,sin(g.t*6)*.21);sprite(g.b,159,241,162,.16*sin(g.t*5));sprite(g.c,634,241,162,-.16*sin(g.t*5));
     sparks(400,224,190+8*sin(g.t*4.2),g.t,5);chip(got+' / '+need,400,390,184)
   },
   right(){
     for(let k of (g.mode==='beat'?[400]:[221,578])){
       box(k,214,237,410,'#ffffff9c',K,5,34);
       circ(k,318,83,close(j)&&k===xat(j)?G:Y,K,6);
       circ(k,318,63,null,W,6)
     }
     for(let i=notes.length-1;i>=j;i--){let y=318+(g.t-notes[i])*222;if(y>=-28&&y<438)sprite(sides[i]?g.c:g.b,xat(i),y,111)}
   },
   down(x,y){
     if(j>=notes.length)return;
     if(close(j)&&(g.mode==='beat'||Number(x>400)===sides[j])){
        pulse=g.t;g.puff(xat(j),318);sfx('bounce',sides[j]?1.42:.88);
        j++;got++;if(got>=need)g.win()
     }else{sfx('tick',.78,.64)}
   },
   tick(){if(j<notes.length&&g.t>notes[j]+.36){j++;if(notes.length-j+got<need)g.fail('拍子跑掉了！')}}
 }
});
addMode('orbit needle dialstop',6.7,g=>{
 let want=g.any([-.85,1.2,2.2,-2.1]),j=0,delay=.21;
 const n=g.v?2:1,rot=()=>g.t*(g.mode==='orbit'?2.68:3.22)-PI/2;
 const ok=()=>abs(cycle(rot()-want+PI,TAU)-PI)<.58;
 function plate(){
   circ(400,218,187,W);arc(400,218,148,want-.58,want+.58,G,60);
   for(let j=0;j<12;j++){let a=j*PI/6;line(400+cos(a)*155,218+sin(a)*155,400+cos(a)*171,218+sin(a)*171,K,4)}
   const a=rot();
   sprite(g.b,400+143*cos(want),218+143*sin(want),92);
   if(g.mode==='orbit'){sprite(g.c,400,218,129,sin(g.t)*.25);sprite(g.a,400+139*cos(a),218+139*sin(a),81,g.t)}
   else{arrow(400,218,400+147*cos(a),218+147*sin(a),R,28);circ(400,218,23,K,W,4)}
 }
 return {
   probe:()=>({p:ok()&&g.t>delay?[400,222]:null}),
   left(){plate();chip(j+' / '+n,667,349,137,28)},
   right(){padBig(g,g.a,'重合就点',ok()?G:Y)},
   down(x,y){
     if(g.t<delay)return;
     if(ok()){flashTap(g,x,y,g.a);j++;delay=g.t+.33;want+=PI;if(j>=n)g.win()}
     else{sfx('error');delay=g.t+.28}
   }
 }
});
addMode('avoid pathfinder escort',7.7,g=>{
 const {a,b,c,v}=g;
 const walls=[{x:250,y:v%2?305:129},{x:521,y:v%2?128:308}];
 let active=false,px=91,py=219;
 function reset(){active=false;px=91;py=219}
 function move(x,y){
   if(!active)return;
   x=clamp(x,47,753);y=clamp(y,49,391);
   for(let w of walls){
     // Cross a wall only through its opening, even when input events are sparse.
     let f=x===px?0:clamp((w.x-px)/(x-px));
     if(abs(lerp(px,x,f)-w.x)<56&&abs(lerp(py,y,f)-w.y)<146){reset();g.shake=8;sfx('error');return}
   }
   px=x;py=y;
   if(near(x,y,707,220,82))g.win()
 }
 function draw(left){
   box(400,221,785,417,'#fff6e5a8',K,5,27);
   for(let w of walls){
     box(w.x,w.y,78,221,R,K,6,31);
     for(let i=0;i<3;i++)sprite(c,w.x,w.y+(i-1)*76,77,g.t*.3+i)
   }
   sprite(b,701,220,115);if(!left&&!active)circ(px,py,77,Y);
   if(left){sparks(707,220,85,g.t,4)}
   sprite(a,px,py,87,.17*sin(g.t*4));
 }
 return {
   probe:()=>{let u=v%2?60:377,w=v%2?377:60;return {drag:[[91,219],[136,u],[353,u],[422,w],[619,w],[707,220]]}},
   left:()=>draw(true),right:()=>draw(false),
   down(x,y){active=near(x,y,px,py,97);move(x,y)},move,up(){active=false},cancel:reset
 }
});
addMode('followSpot chase lockon',6.8,g=>{
 const {a,b,c,v}=g;
 let total=0,x=-300,y=-300;
 const target=()=>[400+248*sin(g.t*(v?.99:1.53)+.15),220+122*cos(g.t*2.2)];
 const on=()=>near(x,y,...target(),104)&&g.press;
 const need=2.03;
 function track(u,w){x=u;y=w}
 return {
  probe:()=>({track:target()}),
  left(){
    if(on()){sparks(400,200,157,g.t*3,7);sprite(a,430,181,238,cos(g.t*7)*.23);sprite(b,242,221,144,-.13)}
    else{sprite(c,161,218,149,.06);sprite(a,480+67*sin(g.t*4),216+26*cos(g.t*4),217,-.14)}
    bar(400,392,479,total/need)
  },
  right(){
    const p=target();circ(...p,98,on()?G:Y);sprite(a,...p,148,.13*sin(g.t*5));
    if(g.press){circ(x,y,83,null,K,5);line(x-89,y,x+89,y,K,3);line(x,y-89,x,y+89,K,3)}
  },
  down:track,move:track,
  tick(dt){if(on()){total+=dt;if(total>=need)g.win()}}
 }
});
addMode('vacuum loop gather',7,g=>{
 let n=g.v===2?6:5,remain=n,pts=gridPos(6).slice(0,n),caught=new Set(),mx=400,my=226;
 const pos=i=>[pts[i][0]+51*sin(i*2+g.t*1.48),pts[i][1]+49*cos(g.t*2.5+i)];
 const hit=(x,y,px=x,py=y)=>{
   mx=x;my=y;
   for(let i=0;i<n;i++){
    if(!caught.has(i)&&distanceLine(...pos(i),x,y,px,py)<85){
      caught.add(i);flashTap(g,...pos(i),g.a,caught.size);g.puff(400,191,g.a,0);
      if(!--remain)g.win()
    }
   }
 };
 return {
   probe:()=>({drag:ix(n,i=>pos(i))}),
   left(){portrait(g,g.b,`${n-remain} / ${n}`,196+14*(n-remain));if(g.press)sprite(g.c,mx/2+200,my/2+101,112)},
   right(){pts.forEach(([x,y],i)=>{if(!caught.has(i))sprite(g.a,...pos(i),115,.16*sin(i+g.t*4))});
    if(g.press){circ(mx,my,74,'#fffcac9a',K,4);sprite(g.c,mx,my,107,-.3)}
    else{sprite(g.c,400,219,113,-.21)}
   },down:hit,move:hit
 }
});

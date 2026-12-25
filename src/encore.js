// A short animated punchline on the broadcast side. Uses the exact item in the current episode.
function endingShot(g,r){
 const t=prefs.mild?.65:clamp((r.time-.06)/(r.revealTime-.08)),ease=1-(1-clamp(t*2.5))**3;
 const p=t*PI*2, jump=abs(sin(p)),hover=sin(p*2);
 const prop=g.a,other=g.b,third=g.c;
 const spot=(x,y,w=147)=>oval(x,y,w,19,'#2014292b',null);
 const burst=(x,y,r=130,c=Y)=>star(x,y,r*(1+.05*hover),c,-.37+t*.19,13,K,5,.72);
 const hit=(x,y,c=Y)=>{for(let i=0;i<5;i++){
    const a=(i-2)*.53-PI/2;line(x+cos(a)*42,y+sin(a)*42,x+cos(a)*(85+17*sin(p+i)),y+sin(a)*(85+17*sin(p+i)),K,13);
    line(x+cos(a)*44,y+sin(a)*44,x+cos(a)*(84+17*sin(p+i)),y+sin(a)*(84+17*sin(p+i)),c,5)
 }};
 const falling=(ids,qty=9)=>{
    for(let i=0;i<qty;i++){
      let s=cycle(t*1.2+i*.71,1);
      let x=59+(i*178)%685+sin(i*5+p)*22,y=5+s*s*415;
      sprite(ids[i%ids.length],x,y,54+26*(i%2),i*1.31+p)
    }
 };
 if(!r.won){
    const slump=clamp((t-.28)*2.5);
    for(let k=0;k<7;k++)fade(.24,()=>{let x=172+76*k;line(x,41,x,83+93*(k%2)+slump*109,K,9)});
    spot(400,375,151);
    sprite(prop,400,206+slump*52,243,slump*.66+.04*hover);
    const drops=ix(3,i=>[226+171*i,84+121*cycle(t*1.6+i*.33,1)]);
    for(let [x,y] of drops)poly([[x,y-24],[x+13,y],[x+11,y+13],[x,y+18],[x-11,y+13],[x-13,y]],B,K,4);
    sprite(90,397,89+sin(p)*7,199);
    local(557,299,.12,()=>cross(0,0,66),ease);
    return
 }
 if(g.boss){
   falling([g.ch*10,g.ch*10+2,45,118],13);
   burst(397,209,206,W);burst(405,220,164,Y);
   sprite(prop,400,221,298,-.18+.15*sin(p*1.3));
   for(let i=0;i<3;i++){
     let a=i*TAU/3+p*1.9;star(400+138*cos(a),81+33*sin(a),28,Y,p+i,5,K,4)
   }
   local(209,285,-.39,()=>sprite(134,0,0,199),ease);
   local(591,285,.39,()=>sprite(134,0,0,199,0,true),ease);
   return
 }
 switch(g.ch){
   case 0:{
     // The skillet sends lunch back up into the air.
     const q=clamp(1.61*t),y=244-143*4*q*(1-q);
     spot(408,386,193);
     sprite(1,432,281+18*hover,292,-.35-.21*hover);
     sprite(prop,354+82*q,y,193,p*1.61);
     if(g.id===0){
       for(let i=0;i<9;i++){
         const a=i*.76,q=cycle(.1+t+i*.116,1);
         circ(396+cos(a)*q*331,229+sin(a)*q*164+q*q*44,8+20*q,R,K,3)
       }
     }else sparks(394,191,292,t*4,6);
     break
   }
   case 1:{
     // Rubber-stamped and overruled by an octopus.
     falling([12,14,17],6);
     local(400,213,-.09,()=>{
        card(0,0,383,297,W);sprite(prop,-45,-7,211);
        for(let i=0;i<3;i++)line(67,-86+i*27,144-i*14,-86+i*27,'#bfafc5',7)
     });
     let stamp=clamp((t-.12)*4);
     if(stamp>.89)local(507,262,-.32,()=>{
       box(0,0,191,94,W,R,9,9);label('准了',0,0,54,R)
     });
     if(stamp<1||t<.72)sprite(19,517,20+174*stamp-210*clamp((t-.4)*3),191,.22);
     break
   }
   case 2:{
     // A single soap bubble becomes a giant submersible.
     const y=260-103*t;
     for(let i=0;i<8;i++)sprite(51,72+i*96,423-391*cycle(.13*i+t,1),39+29*(i%2),p*.2);
     circ(400,y,152,'#ffffff83',K,7);
     sprite(prop,400,y,231,.22*sin(p));
     arc(400,y,134,3.73,4.48,W,15);
     sprite(20,177+63*t,313+38*sin(p),153,-.14);
     break
   }
   case 3:{
     // The appliance's plug meets the wrong end of a lightning strike.
     hit(395,129);
     for(let s of [-1,1]){
       let x=399+s*(225+26*hover);
       sprite(118,x,199,178,s*.29,s<0);
       sprite(36,400+s*275,325,116,s*.38,s<0)
     }
     spot(400,383);sprite(prop,400,226-11*jump,263,.14*sin(p*3));
     break
   }
   case 4:{
     const a=p+.35;let x=400+254*cos(a),y=215+107*sin(a);
     oval(400,217,259,100,null,K,9);oval(400,217,259,100,null,W,5);
     if(sin(a)<0)sprite(41,x,y,127,a);
     sprite(prop,400,215,258,-.28+.54*t);
     if(sin(a)>=0)sprite(41,x,y,127,a);
     for(let i=1;i<=4;i++){let q=a-i*.18;star(400+253*cos(q),215+105*sin(q),22-3*i,Y,q,4)}
     break
   }
   case 5:{
     // Bathwater and ducklings everywhere.
     for(let s of [-1,1])for(let i=0;i<5;i++){
       let q=cycle(i*.20+t,1);
       sprite(i%3?51:50,400+s*q*297,320-1003*q*(1-q),60+40*q,q*4*s,s<0)
     }
     sprite(prop,400,147-43*jump,195,.19*sin(p));
     sprite(57,400,282,313);
     break
   }
   case 6:{
     for(let i of [-1,1]){
       sprite(60,400+i*252,279-jump*48,143,i*.2,i>0);
       card(400+i*172,364,181,92,W);label(i<0?'2':'3',400+i*172,368,54)
     }
     card(400,334,202,153,Y);label('1',400,349,76);
     sprite(prop,400,159-26*jump,202,.11*hover);sprite(67,437,226-26*jump,102,.25);
     sparks(400,196,255,t*3,6);break
   }
   case 7:{
     // The magician produces the wrong animal.
     const q=clamp(t*3);
     const y=318-192*(1-(1-q)**3);
     sprite(prop,400,y+13*hover,187,(1-q)*3+.11*hover);
     local(400,262,PI,()=>hat(0,0,294,true));
     for(let i of [-1,1])sprite(77,400+i*(241+39*t),215-121*t+18*hover,126,-.27*i,i<0);
     sparks(400,244,272,t*2);break
   }
   case 8:{
     falling([86,88,84,82],8);spot(405,393,188);
     sprite(87,400,284,256,.08*hover);
     let q=clamp(t*2.24),y=30+104*(q*q)-19*jump;
     sprite(prop,400,y,152,.09*sin(p));sprite(88,473,148+7*sin(p),85,.24);
     break
   }
   case 9:{
     sprite(92,413,295,298,-.1);
     sprite(prop,377,192+13*hover,215,-.29);
     sprite(96,375,178+13*hover,175,-.31);
     for(let i=0;i<3;i++){
       let q=cycle(t+i/3,1);fade(1-q*q,()=>word('Z',479+141*q,174-128*q,37+26*q,Y))
     }
     break
   }
   case 10:{
     for(let i=0;i<8;i++){
       const q=cycle(t+i*.13,1);sprite(i%3?105:103,400+((i%2)*2-1)*(72+i*34)*q,258-953*q+1091*q*q,77,p+i)
     }
     sprite(108,400,304,263);
     sprite(prop,400,253-122*ease-26*jump,187,.28*sin(p));break
   }
   case 11:{
     for(let i=0;i<7;i++)box(151+83*i,213,83,294,inks[i],null,0,0);
     box(400,213,581,293,null,K,8,19);
     for(let i=0;i<26;i++)line(117,79+i*10.5,683,79+i*10.5,'#12112625',3);
     sprite(prop,389,193+11*hover,258,-.11+.16*sin(p));
     sprite(117,550,304+14*hover,186,.23);break
   }
 }
}

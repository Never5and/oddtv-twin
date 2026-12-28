// A show's payoff is attached to the incident, not picked by channel.
// Bind prop / total to the actual answer before drawing randomized rounds.
function endingShot(g,r){
 const t=prefs.mild?.68:clamp((r.time-.06)/(r.revealTime-.08));
 const q=1-(1-clamp(t*2.55))**3,p=t*TAU,jump=abs(sin(p)),hover=sin(p*2);
 const {prop,who,id}=g;
 const spot=(x,y,w=136)=>oval(x,y,w,18,'#24173136',null);
 const pop=(x,y,w,icon=prop,tilt=-.08)=>{
    spot(x,Math.min(y+w*.5+13,391),w*.41);
    sprite(icon,x,y-9*jump,w*(.88+.12*q),tilt+.049*hover)
 };
 const halo=(x=400,y=216,w=183)=>{
    star(x,y,w+10,Y,t*.17-.3,15,K,6,.79);
    star(x,y,w-20,W,t*.17-.3,15,K,4,.81)
 };
 const sprinkle=(item,x=400,y=218,width=253,height=160,n=7)=>{
    for(let i=0;i<n;i++){
       const a=i*TAU/n+t*.76;
       sprite(item,x+cos(a)*width,y+sin(a)*height,60+8*sin(a+p),a+p*.3)
    }
 };
 const got=(x=572,y=317)=>{if(q>.79)local(x,y,.10,()=>check(0,0,52),clamp((q-.74)*4))};
 const actor=(x=201,y=233,w=231)=>pop(x,y,w,who,.03);
 if(!r.won){
    const a=clamp((t-.18)*3);
    local(400,208,.064+a*.074,()=>{
       card(0,0,389,327,'#fff3d3');
       if(g.mode==='spy')insignia(0,0,117,true);
       else sprite(g.boss?g.a:prop,0,a*22,233,.13+a*.18)
    });
    local(554,310,.14,()=>cross(0,0,62),q);
    for(let k=0;k<5;k++)line(272+k*63,33,272+k*63,61+(k%2)*38+a*38,K,7);
    return
 }
 switch(g.act){
 case 'spy':{
    const h=clamp(t*1.97);
    halo(408,213,191);pop(409,223,300,121);
    local(406-212*h,212-395*h+483*h*h,-h*.45,()=>employeePass(0,0,170,true));
    local(518+93*h,191-102*jump+.7*h*184,.16,()=>{
       insignia(0,0,74,true);if(h>.7)cross(63,38,33)
    });
    if(h>.73)chip('卧底现形！',400,391,264,34,R,K);
    break
 }
 case 'cook':{
    if(id===16){riceCooker(.58,t,clamp(t*3),true);break}
    if(id===3){
       halo();pop(403,230,269,4);
       const amount=g.total||4;
       for(let k=0;k<amount;k++){
         const a=(k-(amount-1)/2)*.46;
         sprite(3,400+222*sin(a),239-147*cos(a)+16*hover,83,.28+a)
       }
       break
    }
    if(id===271){sprite(108,639,228,192);sprite(105,349,325,147,.15)}
    pan(364,326+8*hover,-.08-.04*hover);
    if(id===0){
       sprite(5,371,94+12*hover,142,.13*hover);
       oval(362,319,111+29*q,23,R,K,3);
       for(let k=0;k<9;k++){
          let f=cycle(t*2+k*.463,1);
          circ(373+sin(k*1.28)*63*f,135+182*f*f,13+6*sin(k),R,K,2)
       }
    }else{
       const y=226-85*jump;
       sprite(prop,367,y,id===12?160:227,.18*hover+(id===1?p:0));
       if(id===12)for(let j of [-1,1])sprite(prop,366+j*123,y+37,136,j*.32);
       sparks(369,y,200,g.age,6)
    }
    break
 }
 case 'spot':{
    local(378,206,-.07,()=>{
       card(0,0,376,332,W);box(0,-20,337,249,channels[g.ch][5],K,4);
       sprite(prop,0,-25,211,.08*hover);
       label(nouns[prop],0,132,32,K,null,0,290)
    });
    const x=136+371*q,y=217+48*hover;
    line(x+54,y+55,x+126,y+119,K,35);line(x+54,y+55,x+126,y+119,T,20);
    circ(x,y,76,'#ccf9ff4b',K,11);arc(x,y,62,3.5,4.5,W,10);got(560,337);
    break
 }
 case 'eat':{
    if(id===200){halo();pop(400,212,294,80);got();break}
    actor(262,229,297);
    const h=clamp(2*t);
    sprite(prop,635-283*h,218-384*h*(1-h),171-59*h,p*.27);
    if(h>.67)sprite(98,520,115-32*jump,96,.12);
    break
 }
 case 'shred':{
    const f=clamp(t*2);
    const paper=id===44,ice=id===216;
    const color=paper?P:ice?B:'#ff8636';
    ctx.save();box(400,102,535,270,null,null);ctx.clip();
    sprite(prop,400,116+f*152,210,.079*hover);ctx.restore();
    box(400,219,428,59,paper?'#677299':'#c6d5dc',K,7,15);
    for(let j=0;j<13;j++)line(212+j*31,201,223+j*31,232,K,6);
    for(let j=0;j<34;j++){
       let d=cycle(j*.72+t,1),u=230+(j*61%340);
       box(u,259+d*91,8,31,color,K,3,3)
    }
    if(!paper)actor(608,295,154);got(589,110);
    break
 }
 case 'eject':
 case 'flee':{
    const escape=g.act==='flee';
    if(id===6)local(224,235,0,()=>steamer(0,0,6),1.54);
    else pop(escape?229:253,248,225,who);
    let x=340+315*q,y=251-146*jump;
    for(let j=0;j<4;j++)line(x-215-j%2*36,y+j*25-30,x-127,y+j*25-30,K,6);
    sprite(prop,x,y,198,escape?.17*hover:p*.67);
    if(!escape)cross(x+57,y+74,39);
    if(escape)star(672,366,46,Y,-.42,5);
    break
 }
 case 'orbit':{
    const hub=id===8?1:id===108?48:id===113?48:id===304?42:57;
    const orb=id===8?0:id===108?40:id===113?42:id===304?41:50;
    local(400,221,-.14,()=>{
      oval(0,0,269,104,null,K,10);oval(0,0,269,104,null,W,5);
      sprite(hub,0,0,233,-.13+.3*t);
      for(let i=0;i<(id===108?2:1);i++){
        let a=p+i*PI;
        sprite(orb,269*cos(a),104*sin(a),131,a*.6)
      }
      if(id===8||id===139||id===304)sprinkle(id===139?51:id===304?47:45,0,0,308,146,id===304?3:8)
    });
    break
 }
 case 'serve':{
   if([9,10,66,142,203,205,210,217,219,222,308].includes(id)){
     const base=[203,217,222].includes(id)?87:id===10?2:id===210?81:[205,219,308].includes(id)?80:prop;
     oval(400,345,249,54,W,K,8);oval(400,343,209,35,null,B,6);
     pop(400,224,249,base);
     if(id===10){sprite(9,366,121,151,.31);sprite(5,481,126,109,-.2)}
     if(id===66)for(let i of [-1,1])sprite(7,400+i*153,239,135,i*.24);
     if(id===203)for(let i=-1;i<=1;i++)sprite(88,400+i*75,126-i*i*7,73,i*.16);
     if(id===217)sprite(86,398,108,88,.15);
     if(id===222)sprinkle(86,400,207,228,126,7);
     if([205,210,219].includes(id))sprite(89,556,112,108,-.68);
     if(id===308)actor(644,226,175);
     sparks(400,193,215,t,6)
   }else{
     actor(546,223,252);
     pop(118+207*q,214-87*(1-q),191,prop);
     got(540,335)
   }
   break
 }
 case 'rise':{
    if(id===132){
      circ(400,211,182,'#ccfaff91',K,8);sprite(50,400,217,231,.13*hover);
      arc(400,211,161,3.59,4.6,W,14)
    }else if(id===11){
      local(400,272,0,()=>steamer(0,0,6),1.64);sprite(6,400,131-62*jump,141,.18*hover)
    }else{
      halo();pop(400,215,153+133*q);sparks(400,212,231,p*.5)
    }
    break
 }
 case 'tally':{
    const answer=id===212?Math.max(...g.ballots)+' 票':Number.isInteger(g.total)?String(g.total):'点齐';
    pop(244,218,230);
    local(543,218,.077,()=>{card(0,0,242,232,Y);label(answer,0,0,104,K,null,0,191)});
    got(618,313);
    break
 }
 case 'save':{
    const many=({58:3,81:3,98:3,109:5,112:2,138:2,189:3,265:2,269:3})[id];
    if(many){
      const seat=id===265?104:who;
      pop(400,288,222,seat);
      for(let i=0;i<many;i++){
        let u=(i-(many-1)/2)*Math.min(154,575/many);
        pop(400+u,73+51*q+u*u*.00078,Math.min(146,529/many),prop,u*.001)
      }
    }else if(id===241||id===252){
      const x=401+25*hover;
      pop(400,282,191);
      sprite(id===252?46:90,178+110*t,62,97,.11);
      arc(x,269,167,PI*1.04,PI*1.96,K,26);arc(x,269,167,PI*1.04,PI*1.96,T,12);
      for(let s of [-1,1])line(x+170*s,151,x+197*s,113,Y,11)
    }else{
      if(who!==prop)actor(221,238,216);
      const mx=who===prop?400:494;
      halo(mx,214,162);pop(mx,100+113*q,226);got(mx+119,325);
      if([72,187,252,268].includes(id))sprite(98,mx-159,111,83,.09*hover)
    }
    break
 }
 case 'slice':{
    const count=id===207?2:3;
    if(id===204){
       for(let i of [-1,0,1])pop(400+i*(152+47*q),215+43*i*i,172,85,i*.2);
    }else{
       local(400,213,-.13,()=>{
        for(let i=0;i<count;i++){
         let off=i-(count-1)/2;
         local(105*off*q,abs(off)*18,off*.24*q,()=>{
            ctx.save();box(off*344/count,0,344/count-3,360,null,null);ctx.clip();
            sprite(prop,0,0,339,id===15?.82:0);ctx.restore()
         })
        }
       });
    }
    sparks(400,215,263,t*2);break
 }
 case 'sort':{
    if(g.tickets){
       const cols=g.tickets.length===4?2:3;
       gridPos(g.tickets.length,cols,cols*221,371).forEach(([x,y],i)=>{
          if(g.tickets.length===5&&i>=3)x+=110;
          const u=y-32*(1-clamp(t*5-i*.35));
          card(x,u,198,162,W);
          sprite(g.ch===11?31:prop,x,u-21,100);
          chip((g.ch===11?'CH.':'#')+g.tickets[i],x,u+49,140,30);
          if(t*5>i*.35)check(x+71,u-50,23)
       });
       break
    }
    if(g.packed){
       rowPos(g.packed.length,215,697).forEach(([x],i)=>{
          const [icon,count]=g.packed[i],y=213-45*(1-clamp(t*5-i*.5));
          card(x,y,206,274,W);
          for(let j=0;j<count;j++){
            const shift=(j-(count-1)/2)*Math.min(82,165/count);
            sprite(icon,x+shift,y-30+13*(j%2),count===1?159:count===2?109:87,shift*.0014)
          }
          chip('× '+count,x,y+85,135,38);check(x+72,y-111,29)
       });
       break
    }
    const contents=g.sequence||[g.a,g.b,g.c];
    const size=Math.min(201,697/contents.length-16);
    rowPos(contents.length,210,706).forEach(([x],i)=>{
       const y=222-137*(1-clamp(t*5-i*.42));
       card(x,y,size,size*1.17,W);sprite(contents[i],x,y-14,size*.85);
       if(q>.79)local(x+size*.26,y+size*.37,.1,()=>check(0,0,Math.min(48,size*.23)))
    });
    break
 }
 case 'stack':{
    const w=id===206?171:141;
    for(let i=0;i<3;i++){
      const y=332-111*i-48*(1-clamp(t*5-i*.72));
      sprite(id===206&&!i?83:prop,400+hover*i*4,y,w,i*.04)
    }
    sparks(400,207,221,p);break
 }
 case 'mirror':{
    box(545,212,250,344,B,K,8,69);box(545,212,217,314,'#f2ffff',K,5,59);
    for(let s of [-1,1])sprite(prop,395+s*149,211,184,s*.07*hover,s===1);
    got(635,327);break
 }
 case 'launch':{
    if(id===23)pan(528,305,-.13);
    else actor(546,232,224);
    const f=clamp(2.25*t);
    for(let i=0;i<11;i++){
      const k=i/12;
      if(k<f)circ(103+431*k,301-660*k*(1-k)-104*k,8,W,K,3)
    }
    sprite(prop,103+431*f,301-660*f*(1-f)-104*f,132,f*TAU+.14);
    if(f>.88)sparks(527,198,141,t*3,7);
    break
 }
 case 'beat':{
    const crew=[g.b,g.c];
    if(id===93)crew.splice(0,2,113,112);
    if(id===224)crew.splice(0,2,82,86);
    for(let j=0;j<22;j++){
       const h=28+104*abs(cos(j*2+p)*sin(j+p));
       box(85+30*j,377-h/2,20,h,inks[j%7],K,4,5)
    }
    pop(400,198,217,id===224?128:g.a);
    for(let s of [-1,1])sprite(crew[s>0?1:0],400+s*231,178+s*37*hover,154,s*.28);
    break
 }
 case 'sleep':{
    const hero=({25:15,94:31,181:75,228:94,229:92,230:15,235:94,244:92,245:91,246:92,309:129})[id]??prop;
    if(hero!==92)sprite(92,415,302,291,-.13);
    sprite(hero,400,hero===92?227:189,hero===92?296:217,.07*hover);
    if([228,230,235,246,309].includes(id))sprite(96,398,hero===92?218:181,189,-.08);
    for(let j=0;j<3;j++){
       let k=cycle(t+j/3,1);
       fade(1-k,()=>word('Z',491+172*k,189-151*k,42+43*k,Y))
    }
    break
 }
 case 'unplug':{
   const x=322-141*q;
   line(39,220,x,220,K,33);line(39,220,x,220,R,16);
   sprite(36,x,212,183,.41);
   pop(578,222,225,id===26?11:118);
   cross(380,204,49);break
 }
 case 'seal':{
   local(382,201,-.073,()=>{
     card(0,0,398,318,W);sprite(prop,-65,2,212);
     for(let i=0;i<4;i++)line(49,-92+i*27,155,-92+i*27,'#b5a9c8',8)
   });
   let f=clamp(t*3.21);
   if(f>.87)local(497,263,-.23,()=>{
     box(0,0,198,101,W,R,9,11);label(id===38?'准假':id===199?'放行':id===301?'退回':'通过',0,0,59,R)
   });
   if(t<.59)sprite(19,508,52+138*f-230*clamp((t-.33)*3.5),199,.18);
   break
 }
 case 'race':{
    if(id===201){
      oval(400,350,229,46,W,K,7);oval(400,348,183,31,null,T,5);
      sprite(83,400,244-119*jump,204,.09*hover);sprinkle(82,400,222,282,141,6);
      break
    }
    for(let i=-2;i<=2;i++)for(let k=0;k<2;k++)box(522+42*k,220+77*i,43,78,(i+k)%2?K:W,K,2,1);
    const x=137+447*q;
    for(let j=0;j<4;j++)line(x-224-(j%2)*55,176+j*42,x-127,176+j*42,K,8);
    pop(x,221,238,prop,.15);
    if(q>.81)sprite(67,x+36,313,111,-.17);
    break
 }
 case 'hide':{
    if(id===71){
      pop(400,210,253,22);
      for(let x of [167,633]){
       sprite(116,x,214,133,.06);circ(x,214,58,K,K,4);check(x+41,269,29)
      }
    }else{
      pop(593,188,178,121,.12);sprite(20,304,116+117*q,166,.1);sprite(14,300,265,266,.14);
      label('?',528,78,74,Y,K,8)
    }
    break
 }
 case 'light':{
    const hero=({33:37,48:37,65:24,75:37,84:37,96:37,99:37,196:70,242:91,249:45,257:105,273:101,293:31})[id]??prop;
    if(g.lamps){
       gridPos(6,3,655,375).forEach(([x,y],i)=>{
          if(g.lamps[i]){
             star(x,y,97,Y,t,11,K,4,.72);sprite(hero,x,y,114,.08*hover)
          }else circ(x,y,63,'#2116355c',K,4)
       })
    }else{
       halo();pop(400,211,233,hero);
       for(let j=0;j<12;j++){
          let a=j*TAU/12;
          line(400+214*cos(a),211+181*sin(a),400+268*cos(a),211+205*sin(a),K,11);
          line(400+214*cos(a),211+181*sin(a),400+268*cos(a),211+205*sin(a),Y,6)
       }
    }
    break
 }
 case 'ring':{
    if(id===175){
      for(let j=0;j<3;j++)pop(190+210*j,208+25*sin(p+j),174,[70,71,73][j])
    }else{
       actor(244,208,218);pop(566,210,224);
       for(let k=0;k<3;k++)arc(366,214,29+k*19+7*hover,-.83,.83,K,9)
    }
    break
 }
 case 'clock':{
    const x=297,y=211;
    circ(x,y,165,W,K,9);
    for(let i=0;i<12;i++)circ(x+137*cos(i*PI/6),y+137*sin(i*PI/6),8,K,null);
    line(x,y,x,y-121,K,10);line(x,y,x+92*sin(PI*q),y-92*cos(PI*q),R,15);circ(x,y,14,Y);
    pop(552,222,180,id===145?54:id===163?15:121);
    got(610,311);break
 }
 case 'pair':{
    const triple=id===118,twins=[50,52,85,143,176,180,215,233,303].includes(id);
    if(id===50){
       pop(400,147,194,20);for(let s of [-1,1])sprite(29,400+s*76,292,156,s*.13,s>0)
    }else if(id===209){
       halo();pop(405,201,276,82);sprite(86,403,207,112,-.07)
    }else if(triple){
       for(let i=-1;i<=1;i++)pop(400+i*212,215+25*sin(i+p),181,44)
    }else if(id===143||id===215||id===85||id===303){
       const ids=id===303?[29,64]:id===85?[29,64,65]:[g.a,g.b,g.c];
       for(let i=0;i<ids.length;i++)for(let j=0;j<2;j++)sprite(ids[i],400+(i-(ids.length-1)/2)*222,136+166*j+6*hover,142,(j?1:-1)*.1,j===1)
    }else{
       const w=256-126*q;
       pop(400-w,227,213,prop,.13);pop(400+w,227,213,twins?prop:who,-.13);
       sprite(98,400,103-17*jump,96,.15*hover)
    }
    break
 }
 case 'fix':{
    const mx=who!==prop?472:400;
    if(mx!==400)actor(199,232,176);
    circ(mx,212,162,'#fffbdc',K,10);arc(mx,212,149,-PI/2,-PI/2+TAU*q,T,13);
    sprite(prop,mx,215,217,(1-q)*-1.5);
    got(mx+115,315);break
 }
 case 'clean':{
    const icon=id===61||id===125?who:prop;
    if(id===286){
      box(400,218,504,328,K,K,8);box(400,218,467,289,W,Y,6)
    }
    pop(400,214,282,icon);
    if([61,68,125,129,135,147,185,192,305].includes(id))for(let j=0;j<12;j++){
       const f=cycle(t+j*.21,1),x=400+(j%2?1:-1)*(155+j*11);
       fade(1-f*f,()=>circ(x,385-334*f,15+7*cos(j),'#99eaff93',W,5))
    }
    sparks(400,214,238,p,9);break
 }
 case 'wake':{
    pop(400,279-129*q,257,prop);
    for(let s of [-1,1])word('!',400+s*177,123-17*jump,95,Y);
    sparks(400,271,217,t*2);break
 }
 case 'charge':{
    const item=id===282?38:33;
    pop(400,184,239,item);
    for(let s of [-1,1])sprite(118,400+s*216,193,147+11*hover,s*.19,s<0);
    bar(400,373,421,q,G,51);break
 }
 case 'broadcast':{
    box(397,209,571,346,'#534661',K,8,37);
    for(let i=0;i<8;i++)box(181+53*i,206,53,261,inks[i],null,0,0);
    box(367,206,429,268,null,K,8,12);
    for(let j=0;j<2;j++)circ(631,128+96*j,29,j===0?R:Y,K,6);
    for(let j=0;j<5;j++)line(606,286+11*j,654,286+11*j,K,5);
    for(let i=0;i<17;i++)line(157,89+i*15.1,576,89+i*15.1,'#2d204233',3);
    sprite(id===311?131:prop,366,205+7*hover,223,.09*hover);
    if(id===311)sprite(39,508,310,155,.17);
    chip('直播中',374,357,203,31,R,W);break
 }
 case 'win':{
    card(400,349,268,94,Y);label('1',400,352,60);
    const champ=id===306?134:prop;
    pop(400,186-30*jump,239,champ);
    sprite(67,439,242-30*jump,110,.24);
    sparks(400,190,245,t*3,8);break
 }
 case 'hatch':{
    for(let s of [-1,1]){
      const off=s*131*q;
      local(400+off,204+76*q,s*q*.67,()=>{
        ctx.save();box(s*77,0,154,316,null,null);ctx.clip();sprite(101,0,0,278);ctx.restore()
      })
    }
    sprite(100,400,251-122*q,205*q,.125*sin(p));
    sparks(400,161,207,p);break
 }
 default:throw Error('缺少本关结尾 '+id)
 }
}

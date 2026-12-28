// Scenery is painted only on entry, resize, or a late image decode.
// A quiet part of each illustrated set sits under the moving pieces. The
// edges stay visible on both screens, even when the controls change sides.
function scenery(g,pad=false){
 const d=g.d,col=story(d),img=pics['set'+d.set],x=vx-2,y=Math.min(vy,440-vy-viewH/scale)-2,w=800-x*2,h=440-y*2;
 const cx=400,cy=220;
 ctx.fillStyle=col[pad?5:4];ctx.fillRect(x,y,w,h);
 if(!img?.naturalWidth){
   if(img&&!img.complete&&!img.awaited){
     img.awaited=true;
     img.addEventListener('load',()=>{
       if(running?.g?.d.set===d.set){makeScenery();renderNow()}
     },{once:true})
   }
   return
 }
 const ratio=img.naturalWidth/img.naturalHeight;
 const iw=Math.max(w,Math.min(h*ratio,w*1.18)),ih=Math.max(h,iw/ratio);
 ctx.drawImage(img,cx-iw/2,cy-ih/2,iw,ih);
 // Use a warm light over the physical controls and a theatre spot over
 // the action. No decorative copies of a search target on the sidelines.
 if(pad){
   ctx.fillStyle=col[5]+'54';ctx.fillRect(x,y,w,h)
 }
 ctx.save();
 ctx.translate(cx,cy);ctx.scale(Math.max(516,w*.48),Math.max(342,h*.51));
 const spot=ctx.createRadialGradient(0,0,.07,0,0,1);
 spot.addColorStop(0,col[5]+(pad?'e8':'ac'));
 spot.addColorStop(.49,col[5]+(pad?'cf':'89'));
 spot.addColorStop(.79,col[5]+(pad?'77':'33'));
 spot.addColorStop(1,col[5]+'00');
 ctx.fillStyle=spot;ctx.fillRect(-1,-1,2,2);ctx.restore();
 const trim=ctx.createLinearGradient(0,y,0,y+h);
 trim.addColorStop(0,'#1307184b');trim.addColorStop(.22,'#13071800');
 trim.addColorStop(.77,'#13071800');trim.addColorStop(1,pad?'#140b2129':'#140b2177');
 ctx.fillStyle=trim;ctx.fillRect(x,y,w,h);
 if(!pad&&d.mode==='shadow'){
    ctx.fillStyle='#21133768';ctx.fillRect(x,y,w,h);
    poly([[318,y],[482,y],[707,401],[93,401]],'#fff5bd45',null);
    circ(400,219,198,'#fff4be',K,8);
    circ(400,219,186,'#fffadf',Y,5)
 }
 if(!pad&&d.mode==='spy'){
    for(let i of [-1,1]){
      const span=Math.min(180,Math.max(87,-vx+48)),u=i<0?x+span*.6:x+w-span*.6;
      const top=i<0?.18:-.18;
      local(u,141,top,()=>{
        box(0,0,span*.85,span*.72,'#38455d',K,7,9);box(0,-5,span*.69,span*.5,'#8ceadd',K,4,6);
        sprite(116,0,-5,span*.5);
        circ(span*.27,span*.275,4,R,K,2)
      });
      local(u,330,0,()=>{
        box(0,0,span*.93,65,K,K,5,9);
        for(let j=-1;j<=1;j++){
          const b=j*span*.27;
          poly([[b-14,18],[b+3,-18],[b+17,-18],[b,18]],Y,null)
        }
      })
    }
 }
}
// A pass is drawn from one source for the sample, the crowd and the reveal.
// A five-point star and a lightning bolt remain distinct without colour.
function insignia(x,y,r,forged){
 local(x,y,0,()=>{
    circ(0,3,48,K,K,5);circ(0,0,48,W,K,5);
    circ(0,0,40,forged?'#ffb4b1':'#a4e4f7',K,3);
    if(forged)poly([[-5,-32],[22,-32],[6,-6],[25,-6],[-16,35],[-6,7],[-25,7]],R,K,5);
    else star(0,0,34,Y,-PI/2,5,K,5,.54)
 },r/50)
}
function employeePass(x,y,w,forged,sample=false,selected=false){
 local(x,y,0,()=>{
   const h=sample?218:168,top=-h/2;
   box(0,6,158,h,K,K,6,17);
   box(0,0,158,h,selected?'#fff08a':'#fffcda',K,5,17);
   box(0,top+18,138,20,'#119b9e',null,0,5);
   box(0,top+18,45,9,K,null,0,5);
   box(0,top+9,23,26,'#fbd05a',K,4,4);
   box(0,top+89,134,107,'#a9e5ec',K,3,9);
   for(let i=0;i<7;i++)line(-62,top+45+15*i,62,top+45+15*i,'#82d2e6',2);
   sprite(131,-8,top+87,125);
   if(sample){
     label('员工证',0,top+184,29,K,null,0,133);
   }else for(let i=0;i<12;i++)line(-56+i*6,h/2-16,-56+i*6,h/2-9,K,i%3===0?4:2);
   insignia(39,top+125,39,forged)
 },w/158)
}
addMode('spy',5.8,g=>{
 const positions=gridPos(8,4,738,392),intruder=Math.floor(g.rand()*8);
 let chosen=-1;
 return {
   probe:()=>({p:positions[intruder]}),
   left(){
     local(273,220,-.085,()=>employeePass(0,0,282,false,true));
     local(556,205,.045,()=>{
       box(0,4,247,276,K,K,7,19);box(0,0,247,276,W,K,6,19);
       chip('本台样证',0,-111,232,32,K,Y);
       insignia(0,-3,73,false);
       label('星形胸章',0,100,36)
     });
     line(383,252,466,218,K,10);line(383,252,466,218,Y,5);
     circ(466,218,7,Y,K,3)
   },
   right(){
     positions.forEach(([x,y],i)=>employeePass(x,y,156,i===intruder,false,i===chosen));
   },
   down(x,y){
     const i=which(positions,x,y,177,192);
     if(i<0||chosen!==-1)return;
     chosen=i;
     if(i!==intruder){g.fail('这是正式员工！卧底戴的是闪电章。');return}
     flashTap(g,x,y,118);g.win()
   }
 }
});
// A number of matching games use an in-world container, not an extra
// unrelated character. Playable hit regions are still owned by the rules.
function steamer(x,y,id){
 local(x,y,0,()=>{
   oval(0,53,81,31,'#9f4125',K,5);
   box(0,25,163,77,'#db873e',K,5,27);
   oval(0,-4,82,68,'#ffd073',K,5);oval(0,-5,71,57,'#ae5b2c',K,4);
   for(let i=-2;i<=2;i++)line(-45,13*i,45,13*i,'#e8a15b',7);
   sprite(id,0,-9,132);
   line(-47,64,47,64,'#773424',5);
   box(0,65,20,14,'#feecb9',K,3,5)
 })
}
function propTray(d,x,y,w,h){
 card(x,y,w,h,W);
 const band=channels[d.ch][3],sx=x-w*.5,sy=y-h*.5;
 if([1,4,7,9,10].includes(d.ch)){
   // A pinned file, a letter tag, a photograph, a chart or a field card.
   box(x,sy+9,w*.29,11,band,K,3,4);
   for(let i=0;i<3;i++)line(sx+18+i*8,sy+h-16,sx+18+i*8,sy+h-10,K,3);
 }else{
   for(let i of [-1,1])for(let j of [-1,1]){
     const a=x+i*(w/2-16),b=y+j*(h/2-16);
     chain([[a-i*15,b],[a,b],[a,b-j*15]],band,4)
   }
 }
}
// The needle on the cooker follows the exact same pressure as the touch gauge.
function riceCooker(f,time,open,ready,goal=.58,tolerance=.111){
 const red='#e54c49',body='#f98558',steel='#d3e2ef';
 const x=400+(1-open)*sin(time*32)*f*3.6;
 const lid=153-64*open;
 oval(400,325,217,25,'#231a3b41',null);
 for(let s of [-1,1]){
   box(x+160*s,201,116,47,'#524567',K,8,16);
   box(x+101*s,317,57,37,'#524567',K,7,12)
 }
 box(x,233,333,172,body,K,9,53);
 box(x,232,298,137,red,K,4,47);
 oval(x,153,164,30,steel,K,8);oval(x,154,145,17,K,null);
 local(x+open*178,lid,-.24*open,()=>{
   box(0,-40,106,49,'#554968',K,8,15);
   oval(0,-14,155,36,steel,K,8);
   box(0,-4,358,29,'#f1f3f8',K,7,12);
   box(-109,-46,27,52,'#554968',K,6,9);
   circ(-109,-69,19,ready?G:Y,K,5);
   if(open<.4)for(let j=0;j<3;j++){
     const r=cycle(time*1.85+j/3,1);
     fade(clamp(1.9*f)*(1-r),()=>circ(-110-64*r,-79-52*r,13+19*r,'#ffffffeb',K,3))
   }
 });
 circ(x,244,73,'#fff6d5',K,8);
 const a=v=>PI*(1.16*v-.58)-PI/2;
 arc(x,244,54,a(0),a(1),'#d2bbab',13);
 arc(x,244,54,a(goal-tolerance),a(goal+tolerance),G,16);
 line(x,244,x+56*cos(a(f)),244+56*sin(a(f)),K,9);
 circ(x,244,10,ready?G:Y,K,4);
 if(!open){
    for(let j of [-1,1])circ(x+j*113,245,17,ready?G:'#fff8da',K,6);
 }else{
    sprite(2,167,153,209*open,-.12);
    sparks(152,151,121,time,6)
 }
}

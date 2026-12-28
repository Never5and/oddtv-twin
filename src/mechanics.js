// mechanics
// In comparison rounds the supporting cast is part of the script.
// No global fallbacks. A missing prop is a data error, not a wildcard.
function pool(g,n,exclude=[]){
 const choices=g.cast.filter(i=>!exclude.includes(i));
 if(new Set(choices).size!==choices.length||choices.length<n)throw Error('候选道具不足 '+g.id);
 return g.mix(choices).slice(0,n)
}
function correct(g,x,y,good,bad='选错啦！',item=g.a){
 if(good){flashTap(g,x,y,item);g.win()}else g.fail(bad)
}
function podium(g,id,caption,others=[]){
 const t=g.t;
 sparks(400,192,201,t);
 oval(400,344,201,27,'#27183d24',null);
 if(others.length)for(let d of [-1,1])sprite(others[(d+1)/2],400+d*233,235+13*sin(t*5+d*2),146,d*.21);
 sprite(id,400,194+10*sin(t*4),285,.065*sin(t*3));
 if(caption)chip(caption,400,385,Math.max(225,Math.min(710,caption.length*33+66)),31)
}
addMode('match shadow zoom flash twist riddle negative',5.2,g=>{
 const {mode,a,b,c,v}=g;
 const neg=mode==='negative',answer=neg?c:a;
 const set=g.mix(mode==='riddle'||neg?[a,b,c]:[a,...pool(g,v===2?5:3,[a])]);
 const pts=set.length===6?gridPos():rowPos(set.length);
 const i=set.indexOf(answer),size=set.length===3?193:set.length===6?164:152;
 const angle=g.any([-.6,.5,.86,-.8]),shift=g.random(-39,39);
 return {
  probe:()=>({p:pts[i],wait:mode==='flash'?1.5:0}),
  left(){
    const t=g.t;
    switch(mode){
     case 'shadow':sparks(400,220,247,t);silhouette(a,400,220,322,v?angle:sin(t*2)*.11);word('?',400,220,84,Y);break;
     case 'zoom':
       circ(400,225,174,W,K,11);line(535,345,627,418,K,33);
       ctx.save();circ(400,225,166,null,null);ctx.clip();sprite(a,400+shift,225-56,548+56*sin(t*3),.05);ctx.restore();break;
     case 'flash':if(t<1.5)portrait(g,a,'记住它！');else{card(400,190,286,271,W);word('?',400,197,150,Y);chip('刚刚看到谁？',400,391,314,32)}break;
     case 'riddle':portrait(g,120+g.ch,'只选一个！',254);word('?',573,104,78,Y);break;
     case 'negative':
       card(400,203,586,283,W);
       sprite(a,264,195,213,-.12);sprite(b,534,195,213,.12);
       check(329,297,26);check(599,297,26);chip(g.ch===1?'已经签收':'已经到场',400,386,248,30);break;
     case 'twist':local(400,220,t*1.5,()=>{sprite(a,0,0,308,angle,true);sparks(0,0,225,t)});break;
     default:card(400,202,355,334,W);
       sprite(a,400,192,252,-.05);chip('寻主照片',400,374,210,32);break
    }
  },
  right(){
    if(mode==='flash'&&g.t<1.5){memoryCue(g,1.5);return}
    set.forEach((id,j)=>{let [x,y]=pts[j];propTray(g.d,x,y,size,size+13);sprite(id,x,y+3,size*.76)})
  },
  down(x,y){
    if(mode==='flash'&&g.t<1.5)return;let k=which(pts,x,y,size+14,size+39);if(k>=0)correct(g,x,y,k===i,'是'+nouns[answer]+'！',answer)
  }
 }
});
addMode('odd reverse giant tiny pair triple wiggle asleep',5.6,g=>{
 const {mode,a,b,c,v}=g,n=v===2?8:6,pts=gridPos(n,n/2,739,405),target=Math.floor(g.rand()*n);
 const copies=mode==='pair'?2:mode==='triple'?3:0,dup=copies>0,picked=[];
 const set=dup?g.mix([...ix(copies,()=>a),...pool(g,n-copies,[a])]):ix(n,j=>mode==='odd'&&target!==j?b:a);
 function good(j){return dup?set[j]===a:target===j}
 return {
  probe:()=>({p:pts.find((p,j)=>good(j)&&!picked.includes(j))}),
  left(){
    if(dup){
      const n=mode==='pair'?2:3;
      rowPos(n,230,590).forEach(([x,y],j)=>{circ(x,y,88,j<picked.length?G:W);if(j<picked.length)sprite(a,x,y,128);else word('?',x,y,87,Y)});
      counter(picked.length,n)
    }else if(mode==='giant'||mode==='tiny'){
      const big=mode==='giant';
      [0,1,2].forEach((j)=>{let x=199+201*j;sprite(g.b,x,228,95+j*55,j*.11,false,true);if(j===(big?2:0))arrow(x,36,x,98,Y,24)})
    }else if(mode==='reverse'){
      card(400,196,363,317,W);sprite(a,400,195,265);
      chip('比照样图找反向',400,389,319,29)
    }else if(mode==='odd'){
      local(400,186,-.055,()=>steamer(0,0,b),2.05);
      chip('本店只卖包子',400,389,302,31)
    }
    else if(mode==='asleep'){
       sprite(a,400,184,259,.28*sin(g.t*10));
       chip('舞步示范',400,387,229,33)
    }else{
       sprite(a,400+sin(g.t*30)*7,197,287,.08*sin(g.t*23));
       chip('故障样机',400,388,233,33)
    }
  },
  right(){
    for(let j=0;j<n;j++){
      const [x,y]=pts[j],k=j===target,u=picked.includes(j),w=n===8?157:181;
      if(mode==='odd'){steamer(x,y,set[j]);continue}
      if(dup&&!u)propTray(g.d,x,y,w,172);else card(x,y,w,172,u?G:W,u);
      const id=set[j];
      let sz=mode==='giant'?(k?153:88):mode==='tiny'?(k?71:141):130;
      let moving=mode==='wiggle'?k:mode==='asleep'?!k:false;
      sprite(id,x,y+(moving?sin(g.t*12+j)*14:0),sz,moving?.3*sin(g.t*11+j):0,k&&mode==='reverse');
      if(u)check(x+w*.32,y+50,23)
    }
  },
  down(x,y){let j=which(pts,x,y,n===8?174:209,190);
    if(j<0||picked.includes(j))return;
    if(!good(j))return g.fail(dup?'再配一组相同的！':({
     odd:'包子才是正品，番茄混进来了！',asleep:'这位还在跳！',wiggle:'这台没在抖！',reverse:'这张和样图同向！',giant:'还有更大的哑铃！',tiny:'还有更小的草莓！'
    })[mode]);
    picked.push(j);flashTap(g,x,y,set[j]);
    if(!dup||picked.length>=(mode==='pair'?2:3))g.win()
  }
 }
});
addMode('find decoy collect twins',6,g=>{
 const {mode,a,b,c,v}=g,n=v===2?8:6;
 const pts=gridPos(n,n/2,741,405),all=g.mix(mode==='decoy'?ix(n,i=>i<2?a:i%2?b:c):mode==='twins'?ix(n,i=>i<2?a:i<4?b:c):ix(n,i=>i<(v===1?4:3)?a:(i%2?b:c)));
 let ok=all.map(id=>mode==='decoy'?id!==a:mode==='twins'?id===a||id===b:id===a),removed=new Set(),num=ok.filter(Boolean).length;
 function pos(i){let [x,y]=pts[i];return [x+12*sin(i+g.t*4),y+14*sin(g.t*3+i*4)]}
 return {
  probe:()=>({p:pos(ok.findIndex((b,i)=>b&&!removed.has(i))<0?0:ok.findIndex((b,i)=>b&&!removed.has(i)))}),
  left(){
    if(mode==='twins'){sprite(a,275,197,214,-.16);sprite(b,525,197,214,.16);check(400,305,39)}
    else{sprite(a,400,190,269,sin(g.t*3)*.12,false,true);if(mode==='decoy')cross(528,284,47);else check(528,284,47)}
    counter(removed.size,num)
  },
  right(){all.forEach((id,i)=>{
    let [x,y]=pos(i);
    if(removed.has(i))fade(.48,()=>check(x,y,38));
    else{oval(x,y+67,73,13,'#251d411c',null);sprite(id,x,y,144,.16*sin(g.t*3+i))}
  })},
  down(x,y){
    let k=all.findIndex((id,i)=>!removed.has(i)&&near(x,y,...pos(i),87));if(k<0)return;
    if(!ok[k])return g.fail('别碰'+nouns[all[k]]+'！');
    removed.add(k);flashTap(g,x,y,all[k],removed.size);
    if(removed.size===num)g.win()
  }
 }
});
addMode('count math difference crowd tally vote',6.4,g=>{
 const {a,b,c,v,mode}=g;
 let m=2+Math.floor(g.rand()*3),n=1+Math.floor(g.rand()*2);
 if(n===m)n=1;
 if(mode==='vote'&&g.rand()<.5)[n,m]=[m,n];
 const symbols=mode==='vote';
 const ans=mode==='math'?m+n:mode==='difference'?m-n:symbols?(m>n?a:b):mode==='crowd'?n:m;
 if(symbols){g.prop=ans;g.ballots=[m,n]}
 g.total=ans;
 const opts=g.mix(symbols?[a,b]:[ans,...g.mix(ix(7,i=>i+1).filter(i=>i!==ans)).slice(0,2)]);
 let extras=mode==='count'?v+1:mode==='vote'?n:m;
 let all=mode==='crowd'?g.mix(ix(8,i=>i<n?a:b)):g.mix([...ix(m,()=>a),...ix(extras,()=>b)]);
 if(mode==='tally')all=ix(m,()=>a);
 let points=gridPos(all.length,Math.ceil(all.length/2),730,330),pts=rowPos(opts.length,229);
 return {
   probe:()=>({p:pts[opts.indexOf(ans)]}),
   left(){
      if(mode==='math'||mode==='difference'){
        for(let [k,num] of [m,n].entries()){
          let x=207+k*386;
          card(x,218,270,310);let p=gridPos(num,2,242,244);
          p.forEach(([u,y])=>sprite(k?b:a,x+(num===1?0:u-400),num===1?221:y,106))
        }
        word(mode==='math'?'+':'−',400,216,76)
      }else if(symbols){
        const refs=gridPos(all.length,Math.min(3,all.length),678,368);
        all.forEach((id,j)=>{
          const [x,y]=refs[j];
          local(x,y,.024*sin(g.t*2+j),()=>{
             card(0,0,181,151,W);
             for(let y=-51;y<53;y+=15)line(-46,y,-46,y+6,'#928798',4);
             label('票',-68,0,26);sprite(id,20,0,118)
          })
        })
      }else{
        all.forEach((id,j)=>{let [x,y]=points[j];sprite(id,x,y+sin(g.t*3+j)*9,Math.min(142,617/Math.ceil(all.length/2)),sin(g.t*3+j)*.12)});
      }
   },
   right(){
     if(!symbols){if(['count','crowd'].includes(mode)){sprite(a,325,69,107);label('× ?',456,69,50)}
       else chip('等于几？',400,75,213)}
     opts.forEach((v,j)=>{let [x,y]=pts[j];if(symbols)iconKey(v,x,y,242,238);else keyCap(String(v),x,y+22,193,192,[Y,T,P][j],85)})
   },
   down(x,y){let j=which(pts,x,y,symbols?259:208,258);if(j>=0)correct(g,x,y,opts[j]===ans,symbols?nouns[ans]+'的票更多！':'答案是 '+ans,symbols?ans:a)}
 }
});
addMode('missing intruder extra',6.4,g=>{
 const {a,b,c,mode}=g;
 let set=pool(g,mode==='extra'?4:3,[a]),left=g.mix(mode==='missing'?[a,...set]:set);
 let right=g.mix(mode==='missing'?[...set,g.any(pool(g,2,[a,...set]))]:[...set,a]);
 if(mode==='missing'){
   let temp=left;left=right;right=temp
 }
 let pts=right.length===5?[[165,110],[400,110],[635,110],[277,314],[523,314]]:gridPos(4,2,590,421);
 return {
   probe:()=>({p:pts[right.indexOf(a)]}),
   left(){rowPos(left.length,218,770).forEach(([x,y],i)=>{sprite(left[i],x,y+7*sin(g.t*3+i),Math.min(183,692/left.length),0,false,true)});chip(({missing:'登船名单',intruder:'参会名单',extra:'合影名单'})[mode],400,375,227)},
   right(){pts.forEach(([x,y],i)=>{propTray(g.d,x,y,186,171);sprite(right[i],x,y,128)})},
   down(x,y){let j=which(pts,x,y,201,194);if(j>=0)correct(g,x,y,right[j]===a,'混进来的是'+nouns[a])}
 }
});
function memoryCue(g,dur,text='记住主屏！'){
   const end=clamp(1-g.t/dur);
   dial(400,188,150,end,Y);sprite(g.who,400,186,186);
   chip(text,400,391,Math.max(259,38*text.length+56),32)
}
addMode('order rewind echo follow queue',7.2,g=>{
 const {mode,a,b,c,v}=g;let opts=g.mix([a,b,c]),len=v===2?5:v===1?4:3;
 const list=g.mix([a,b,c]).concat(ix(len-3,i=>i?b:a));
 const seq=mode==='rewind'?list.slice().reverse():list.slice();
 g.sequence=seq;
 let j=0,show=mode==='echo'?1.9:0,pts=rowPos(3,229,711);
 return {
  probe:()=>({p:pts[opts.indexOf(seq[j])],wait:show}),
  left(){
    if(mode==='follow'){portrait(g,seq[j]??seq[seq.length-1],(Math.min(j+1,len))+' / '+len);return}
    let pos=rowPos(len,199,740),r=Math.min(96,332/len);
    pos.forEach(([x,y],i)=>{
      let k=mode==='rewind'?len-1-i:i;
      circ(x,y,r,k<j?G:W);
      if(mode==='echo'&&g.t>show&&k>=j)word('?',x,y,54,Y);else sprite(list[i],x,y,1.48*r);
      if(k<j)check(x+31,y+56,23)
    });
    if(mode==='rewind')arrow(690,347,112,347,Y,36);
    else if(mode==='echo')chip(g.t>show?'凭记忆点！':'记住顺序！',400,358,294);
    else arrow(112,347,690,347,Y,36)
  },
  right(){if(g.t<show)return memoryCue(g,show);pts.forEach(([x,y],i)=>iconKey(opts[i],x,y,202,213,j&&seq[j-1]===opts[i]?Y:W));counter(j,len)},
  down(x,y){
   if(g.t<show)return;let k=which(pts,x,y,222,240);if(k<0)return;
   if(opts[k]!==seq[j]){if(mode==='queue'){j=0;sfx('error');return}return g.fail('下一位是'+nouns[seq[j]]+'！')}
   flashTap(g,x,y,opts[k],++j);if(j===len)g.win()
  }
 }
})
addMode('memory',9,g=>{
 const cards=g.mix([g.a,g.b,g.c,g.a,g.b,g.c]),pts=gridPos();
 const open=new Set();let last=-1,delay=0,bad=-1;
 return {
   probe:()=>({wait:1.3,p:pts[cards.findIndex((n,i)=>!open.has(i)&&(last<0||n===cards[last]))]}),
   left(){portrait(g,last<0?g.a:cards[last],g.t<1.3?(g.ch===5?'关柜前，记住位置':'记住礼盒里的甜品'):Math.floor(open.size/2)+' / 3  对',263,last<0?g.b:-1)},
   right(){
     pts.forEach(([x,y],i)=>{
       const up=g.t<1.3||open.has(i)||bad===i;
       if(up){
         iconKey(cards[i],x,y,178,167,g.t<1.3?W:bad===i?R:G);
         if(g.ch===5)for(let s of [-1,1])box(x-82,y+39*s,18,38,'#7994ab',K,3,2)
       }else if(g.ch===5){
         card(x,y,178,167,T,false,9);box(x,y,151,140,'#70d6ff',K,4,6);
         for(let k=-1;k<=1;k++)line(x-44,y-47+k*10,x+44,y-47+k*10,K,5);
         box(x+48,y+16,21,50,W,K,5,7);circ(x+48,y+6,4,K,null);label(i+1,x-15,y+18,51)
       }else{
         card(x,y,178,167,P);box(x,y,32,167,Y,K,4,2);box(x,y,178,34,Y,K,4,2);
         for(let s of [-1,1])oval(x+s*28,y-15,32,20,R,K,5,-s*.5);
         circ(x,y,16,Y)
       }
     })
   },
   tick(){if(bad>=0&&g.t>=delay){open.delete(last);last=-1;bad=-1}},
   down(x,y){if(g.t<1.3)return;let i=which(pts,x,y,201,188);if(i<0||open.has(i)||bad>=0)return;
     if(last<0){last=i;open.add(i);sfx('tap')}
     else if(cards[last]===cards[i]){open.add(i);last=-1;flashTap(g,x,y,cards[i]);if(open.size===6)g.win()}
     else{delay=g.t+.41;bad=i;sfx('error')}
   }
 }
});
addMode('pose pattern',6.2,g=>{
 const {a,b,c,mode,v}=g,opts=g.mix([a,b,c]),pts=rowPos(3),seq=v===1?[a,a,b,a,a,b]:v===2?[b,a,c,b,a,c]:[a,b,a,b,a,b];
 const gap=mode==='pose'?g.any([1,2,3,4]):5,key=seq[gap];
 g.prop=key;g.sequence=seq;
 return {
   probe:()=>({p:pts[opts.indexOf(key)]}),
   left(){
     let p=gridPos(6,3,670,370);
     seq.forEach((n,i)=>{const [x,y]=p[i];circ(x,y,76,i===gap?Y:W);if(i===gap)word('?',x,y,68);else sprite(n,x,y,113)});
     if(v!==2){arrow(259,213,536,213,Y,21)}
   },
   right(){pts.forEach(([x,y],i)=>iconKey(opts[i],x,y,195,211))},
   down(x,y){let j=which(pts,x,y,219,241);if(j!==-1)correct(g,x,y,opts[j]===key,'缺的是'+nouns[key]+'！',key)}
 }
});
addMode('cups',6.3,g=>{
 const {a,b,v}=g;
 const rounds=v?4:3,pts=rowPos(3),start=Math.floor(g.rand()*3);
 let seq=[ix(3,i=>i)];
 for(let i=0;i<rounds;i++){
   let t=seq[seq.length-1].slice(),j=g.any([0,1]);[t[j],t[j+1]]=[t[j+1],t[j]];seq.push(t)
 }
 const ans=seq[seq.length-1].indexOf(start),finish=1.32+rounds*.48;
 function at(i){
    let t=clamp((g.t-1.32)/.48,0,rounds-.0001),j=Math.floor(t),f=t-j,k=seq[j].indexOf(i),m=seq[j+1].indexOf(i);
    return [lerp(pts[k][0],pts[m][0],(1-cos(PI*f))/2),234+(k-m)*sin(f*PI)*111]
 }
 let ready=false;
 return {
   probe:()=>({p:pts[ans],wait:finish}),
   left(){
     for(let i=0;i<3;i++){
       let [x,y]=at(i);
       if(g.t<1.02&&i===start)sprite(a,x,y+40,136);
       sprite(b,x,y-122*clamp((1.19-g.t)*4),176,0,false,true);
       if(ready)chip(seq[seq.length-1].indexOf(i)+1,x,379,73,27)
     }
     if(!ready)chip(g.t<1?'记住位置':'盯紧了！',400,39,236,25)
   },
   right(){pts.forEach(([x,y],i)=>keyCap(i+1,x,y,185,173,ready?Y:'#d5d1ce',69));if(!ready)chip('等它停下',400,381,212)},
   tick(){if(!ready&&g.t>=finish){ready=true;sfx('soft')}},
   down(x,y){if(!ready)return;let j=which(pts,x,y,212,212);if(j>=0)correct(g,x,y,j===ans,'藏在 '+(ans+1)+' 号！')}
 }
});
addMode('numsort countdown calendar',7.5,g=>{
 const n=g.v===2?6:g.v===1?5:4,desc=g.mode==='countdown',nums=g.mix(ix(n,i=>i+1)),pts=n===5?[[180,108],[400,108],[620,108],[272,314],[530,314]]:gridPos(n,n===4?2:3,n===4?581:720,405);
 if(g.mode==='calendar')nums.splice(0,n,...g.mix([2,4,6,8,10,12].slice(0,n)));
 const order=[...nums].sort((a,b)=>desc?b-a:a-b);let j=0;
 g.tickets=order;
 return {
  probe:()=>({p:pts[nums.indexOf(order[j])]}),
  left(){sprite(g.a,262,221,256,.13*sin(g.t*3));chip(desc?'从大到小':'从小到大',554,99,244);word(String(order[j]||0),550,229,127,Y);counter(j,n,540,373)},
  right(){pts.forEach(([x,y],i)=>{
   let done=order.indexOf(nums[i])<j;card(x,y,183,166,done?G:W,done);
   if(done)check(x,y,38);
   else if(g.ch===11){
     box(x,y,160,138,'#332d4a',K,4,16);
     label('CH',x-39,y-43,23,Y);circ(x+52,y-41,7,R,null);
     label(number(nums[i]),x,y+15,71,G)
   }else{
     sprite(g.b,x-62,y-55,43);
     label(nums[i],x,y,74);
     if(g.ch===5||g.ch===1)line(x-56,y+54,x+56,y+54,channels[g.ch][3],6)
   }
  })},
  down(x,y){let i=which(pts,x,y,203,181);if(i<0||order.indexOf(nums[i])<j)return;
    if(nums[i]!==order[j])return g.fail('轮到 '+order[j]+'！');
    flashTap(g,x,y,g.a,++j);if(j>=n)g.win()
  }
 }
});
addMode('judge opposite',7,g=>{
 let index=0,match=g.mix([true,false,g.v%2===0]),sets=match.map((same,i)=>{let a=[g.a,g.b,g.c][i];return [a,same?a:[g.c,g.a,g.b][i]]});
 const answer=()=>Number(match[index] !== (g.mode==='opposite'));
 return {
  probe:()=>({p:[213+374*answer(),222]}),
  left(){let [a,b]=sets[Math.min(index,2)];
   sprite(a,231,188,237,-.12);sprite(b,571,188,237,.12);word('=',400,188,65);counter(index,3)
  },
  right(){
    card(213,222,274,232,R);card(587,222,274,232,G);
    word('否',213,224,84);word('是',587,224,84)
  },
  down(x,y){if(Math.abs(x-400)<33)return;if(Number(x>400)!==answer())return g.fail('答反啦！');
   flashTap(g,x,y,null,++index);if(index===3)g.win()}
 }
});
addMode('lights switches constellation',8,g=>{
 const mode=g.mode,goal=g.mix([1,1,1,0,0,0]),pts=gridPos(6,3,677,382),a=[...goal];
 g.lamps=goal;
 const changes=mode==='switches'?g.mix([0,1,2]).slice(0,2):g.mix([0,1,2,3,4,5]).slice(0,3);
 function toggle(j){a[j]=1-a[j];if(mode==='switches'){let k=(j+3)%6;a[k]=1-a[k]}}
 changes.forEach(toggle);
 const shown=mode==='constellation'?2.15:0;
 return {
   probe:()=>({p:pts[a.findIndex((v,j)=>v!==goal[j])],wait:shown}),
   left(){
     pts.forEach(([x,y],i)=>{if(shown&&g.t>=shown)word('?',x,y,66);else{
       circ(x,y,77,goal[i]?Y:W);if(goal[i])sprite(g.a,x,y,118);else circ(x,y,18,'#cac9c4',null)
     }})
   },
   right(){if(g.t<shown)return memoryCue(g,shown);pts.forEach(([x,y],i)=>{card(x,y,159,155,a[i]?Y:W,a[i]);if(a[i])sprite(g.a,x,y,119);else circ(x,y,20,'#c8c1dd',K,4)})},
   down(x,y){if(g.t<shown)return;let i=which(pts,x,y,201,182);if(i<0)return;toggle(i);sfx('soft',a[i]?1.3:.94);
     if(a.every((n,j)=>n===goal[j]))g.win()
   }
 }
});
addMode('rotate repair',8,g=>{
 const one=g.mode==='rotate',ids=one?[g.a]:[g.a,g.b,g.c],n=ids.length,pts=rowPos(n),want=ix(n,i=>g.v===0?0:Math.floor(g.rand()*4)),dirs=want.map((v,i)=>(v+g.any([1,2,3]))%4);
 const eq=()=>dirs.findIndex((v,i)=>v!==want[i]);
 return {
   probe:()=>({p:pts[eq()]}),
   left(){ids.forEach((id,j)=>{let [x,y]=pts[j];sprite(id,x,y,one?310:186,want[j]*PI/2);if(!one&&dirs[j]===want[j])check(x,374,28)})},
   right(){ids.forEach((id,j)=>{
     const [x,y]=pts[j];let r=one?162:96;
     circ(x,y,r,dirs[j]===want[j]?G:W);sprite(id,x,y,r*1.54,dirs[j]*PI/2);
     arc(x,y,r+13,3.78,5.18,K,6);arrow(x+(r+13)*.34,y-(r+13)*.95,x+(r+13)*.73,y-(r+13)*.68,Y,19)
   })},
   down(x,y){let j=one?0:which(pts,x,y,228,323);if(j<0)return;
    dirs[j]=(dirs[j]+1)%4;sfx('soft');if(eq()===-1)g.win()
   }
 }
});
addMode('dial code tune',8.5,g=>{
 let type=g.mode,n=type==='code'?4:3,pts=rowPos(n,215,704);
 let target=g.id===168?g.mix([0,2,4]):ix(n,i=>Math.floor(g.rand()*(type==='tune'?5:3)));
 let now=target.map(t=>type==='tune'?cycle(t+g.any([1,2,3]),5):(t+g.any([1,2]))%3);
 const ids=[g.a,g.b,g.c];
 if(type==='dial')g.sequence=target.map(i=>ids[i]);
 const bad=()=>now.findIndex((v,i)=>v!==target[i]);
 function draw(left){
    if(type==='code'){
       const tv=g.id===296;
       card(400,215,751,368,left?tv?'#51455c':'#b6eef5':'#574d72',false,45);
       const title=tv?(left?'电视配对码':'遥控器'):(left?'取餐凭证':'冰箱密码锁');
       chip(title,400,76,256,31,K,Y);
       sprite(tv?(left?31:39):(left?30:10),204,77,75,-.18);
       for(let k=0;k<n;k++)circ(589+k*24,76,9,now[k]===target[k]?G:'#b0acc2',K,3)
    }else if(type==='dial'){
       card(400,222,745,366,g.ch===8?'#fff0e4':'#c8fbf2',false,38);
       chip(g.ch===8?(left?'客人点的拼盘':'配好这三格'):(left?'夜市通行暗号':'珊瑚门锁'),400,70,299,28);
    }else if(g.id===93||g.id===234){
       box(400,219,744,396,g.id===93?'#463c55':'#215466',K,7,29);
       for(let i=0;i<18;i++)for(let s of [-1,1])box(400+s*331,376-i*18,32,9,i>13?R:i>10?Y:T,null,0,2)
    }
    pts.forEach(([x,y],i)=>{
       const v=(left?target:now)[i],ok=now[i]===target[i],width=n===4?151:186;
       if(g.id===168){
          const top=98+62*v;
          box(x,237,34,322,'#fff6de',K,4,10);
          for(let i=0;i<5;i++)line(x-57,98+62*i,x+57,98+62*i,K,4);
          box(x,(401+top)/2,185,401-top,ok?G:left?Y:T,K,6,11);
          box(x,top,204,30,W,K,5,9);
          sprite(67,x,top-35,78);
          label(1+target[i]/2,x,top+37,34)
       }else if(type==='tune'){
          box(x,216,46,326,W,K,6,18);
          for(let k=0;k<5;k++)line(x-47,86+65*k,x+47,86+65*k,K,4);
          card(x,86+v*65,133,53,ok?G:left?Y:T,false,12);
          sprite(ids[i],x,86+v*65,64);
       }else{
        card(x,y,width,212,ok?G:left?Y:W,ok);
        if(type==='dial')sprite(ids[v],x,y,129);else label(v,x,y,79);
        if(!left)word('+',x,y+146,44,T)
       }
    })
 }
 function set(x,y){
   let i=which(pts,x,y,n===4?170:228,444);if(i<0)return;
   const val=clamp(Math.round((y-86)/65),0,4);
   if(type==='tune'&&now[i]===val)return;
   now[i]=type==='tune'?val:(now[i]+1)%3;
   sfx('tick',1+.13*now[i]);if(bad()===-1)g.win()
 }
 return {
   probe:()=>({p:bad()<0?[0,0]:[pts[bad()][0],type==='tune'?86+target[bad()]*65:215]}),
   left:()=>draw(true),right:()=>draw(false),down:set,move:type==='tune'?set:null
 }
});

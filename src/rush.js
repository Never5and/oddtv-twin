// Each circuit contains exactly one visit to each short game. Only one circuit stays in
// memory. The total round counter and the independently shuffled boss bag outlive it.
const quickStart=new Set('ketchup stamp match odd shadow count interview hold smack wipe steamLid twins pair feed giant pull signal tape catch eightArms pounce teaLoad snowTV'.split(' '));
function makeCircuit(draw){
 const channelsInPlay=ix(12,i=>i);
 const blocks=[];
 for(let start=0;start<5;start++){
    // Each channel rests once in every six blocks: five groups × five appearances.
    const order=shuffled(channelsInPlay);
    for(let j=0;j<12;j+=2){
       blocks.push({order:shuffled(order.filter(c=>c!==order[j]&&c!==order[j+1])),taken:new Set(),items:[]})
    }
 }
 const openers=blocks[0].order.slice(0,2);
 // Assign one channel at a time. Match its 25 shows to the 25 slots so a core
 // interaction never repeats in one block, even in the last ten of a circuit.
 function fillChannel(ch){
    const slots=blocks.filter(b=>b.order.includes(ch));
    const pool=shuffled(episodes.filter(d=>d.ch===ch));
    const ranked=slots.map((slot,i)=>{
       const first=!i&&openers.includes(ch);
       const weight=d=>(first&&quickStart.has(d.mode)?2:0)+(scores.done[d.id]?0:1);
       return shuffled(pool).filter(d=>!slot.taken.has(modes[d.mode].create)).sort((a,b)=>weight(b)-weight(a))
    });
    const used=new Map();
    function match(i,seen){
       for(const d of ranked[i]){
          if(seen.has(d))continue;
          seen.add(d);
          if(!used.has(d)||match(used.get(d),seen)){used.set(d,i);return true}
       }
       return false
    }
    for(let i=slots.length-1;i>=0;i--)if(!match(i,new Set()))return false;
    for(const [d,i] of used){slots[i].items[ch]=d;slots[i].taken.add(modes[d.mode].create)}
    return true
 }
 let ok=false;
 for(let pass=0;pass<4&&!ok;pass++){
    blocks.forEach(b=>{b.taken.clear();b.items=[]});
    ok=[...openers,...shuffled(channelsInPlay.filter(i=>!openers.includes(i)))].every(fillChannel);
 }
 // Future data edits may make a perfect matching impossible. Preserve coverage.
 if(!ok)for(const ch of channelsInPlay){
    const games=shuffled(episodes.filter(d=>d.ch===ch));
    for(const b of blocks)if(b.order.includes(ch))b.items[ch]=games.pop()
 }
 const result=[];
 for(const b of blocks){
    if(!draw.bag.length)draw.bag=shuffled(channelsInPlay);
    const choices=draw.bag.filter(i=>i!==draw.last);
    const boss=choices.find(i=>!b.order.includes(i))??choices[0]??draw.bag[0];
    draw.bag.splice(draw.bag.indexOf(boss),1);
    if(b.order[0]===draw.last){
       const i=b.order[1]===boss?2:1;
       [b.order[0],b.order[i]]=[b.order[i],b.order[0]]
    }
    if(b.order[9]===boss)[b.order[9],b.order[8]]=[b.order[8],b.order[9]];
    result.push(...b.order.map(ch=>b.items[ch]),bosses[boss]);
    draw.last=boss
 }
 return result
}
function roundShow(r){
 if(r.type!=='quick')return r.list[r.index];
 const slot=r.index%r.list.length;
 if(!slot&&r.index>0)r.list=makeCircuit(r.draw);
 return r.list[slot]
}
function clockScale(type,base,index,d){
 if(type!=='quick'){
    const rate=type==='channel'&&!d.boss?.065*Math.floor(index/5):0;
    const speed=base*(1+rate);
    return {speed,pace:speed,music:d.boss?1.19:clamp(.98*speed,.84,1.21)}
 }
 // One increasing multiplier controls wall time and music. Normalize the native
 // timeline (including animation and hit windows) instead of cutting its end off.
 const pace=base+(2-base)*index/(26+index);
 return {pace,music:pace,speed:modes[d.mode].duration*pace/(d.boss?32:8)}
}
function timedTip(g){
 const rate=running?.speed||1;
 if(rate===1||!g.tip.includes('秒'))return g.tip;
 return g.tip.replace(/一秒半|两秒|半秒/g,t=>((t==='两秒'?2:t==='一秒半'?1.5:.5)/rate).toFixed(1)+' 秒')
}

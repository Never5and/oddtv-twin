const {model,run}=require('./solve.cjs'),assert=require('node:assert/strict');
const m=model(),all=m.episodes.concat(m.bosses),draw={bag:[],last:-1};
let lastBoss=-1,bag=[],episodes=0;
for(let c=0;c<250;c++){
   for(const d of all)m.scores.done[d.id]=Number((d.id*31+c)%113<c%115);
   const rows=m.makeCircuit(draw);
   assert.equal(rows.length,330);assert.equal(new Set(rows.filter(g=>!g.boss)).size,300);
   episodes+=rows.length;
   for(let i=0;i<rows.length;i+=11){
      const a=rows.slice(i,i+10),b=rows[i+10];
      assert(!a.some(e=>e.boss));assert(b.boss);assert.notEqual(b.ch,lastBoss);
      assert.notEqual(lastBoss,a[0].ch);assert.notEqual(b.ch,a[9].ch);
      assert.equal(new Set(a.map(k=>k.ch)).size,10);
      assert.equal(new Set(a.map(k=>m.modes[k.mode].create)).size,10);
      lastBoss=b.ch;bag.push(b.ch);
      if(bag.length===12){assert.equal(new Set(bag).size,12);bag=[]}
   }
}
console.log('Verified',episodes,'slots across 250 complete circuits, including boundaries.');
const rounds=Number(process.env.ROUNDS)||12;
let count=0,min=10,max=0,fails=[];
for(let d of all){
 for(let [base,index] of [[.73,0],[1,0],[1,11],[1.2,11],[1.2,100],[1.2,10000000]]){
   const {speed,pace,music}=m.clockScale('quick',base,index,d);
   assert.equal(pace,music);assert(speed>.35&&speed<2.6);min=Math.min(speed,min);max=Math.max(speed,max);
   assert(Math.abs(m.modes[d.mode].duration/speed*music-(d.boss?32:8))<1e-7);
   for(let k=0;k<rounds;k++){
     const seed=(k*73017+4781*d.id)%4294967296;
     count++;
     let r=run(m,d,seed,speed);
     if(!r.end)fails.push([d.id,d.title,k,seed,speed,r.note])
   }
 }
}
console.log('Endless playability across all shows, actual timeline scale',min.toFixed(4),max.toFixed(4),count,'plays',fails.length,'misses',fails.slice(0,6));
assert.equal(fails.length,0)

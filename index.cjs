// Produce the printable catalogue using the same data as the game.
const fs=require('node:fs');
const {model}=require('./tests/solve.cjs');
const {episodes,bosses,channels,locations,modes}=model(),pad=(n,len=2)=>String(n).padStart(len,'0');
const acts=[...fs.readFileSync('src/boss.js','utf8').matchAll(/^\s*\['([^']+)','([^']+)',/gm)];
const count=new Set(episodes.map(d=>modes[d.mode].create)).size;
if(acts.length!==3*bosses.length||episodes.length!==300||channels.length!==12)throw Error('Check chapter list');
const md=[
  '# 怪事 TV　节目表',
  '',
  '**点播**　从「节目图鉴」进入「按编号」，输入 1 到 300。联网时也可以点节目名直达预览。只想打头目时，在主菜单点「头目挑战」。',
  '',
  `每个频道 25 关，合计 300 个节目，涵盖 ${count} 组核心玩法。另有 12 场三阶段头目战。24 处场景各有故事。通关笑点留在游戏里。`,
  '',
  '| 频道 | 编号 | 头目 | 头目战 |',
  '| --- | --- | --- | --- |',
  ...channels.map(([channel,boss],i)=>`| ${pad(i+1)}　${channel} | ${pad(i*25+1,3)}–${pad(i*25+25,3)} | ${boss} | ${bosses[i].title} |`),
  ''
];
for(const [i,[title,boss,motto]] of channels.entries()){
  const list=episodes.filter(d=>d.ch===i);
  if(list.length!==25)throw Error(title);
  md.push(`## CH.${pad(i+1)}　${title}`,'',`> ${motto}`,'','| 编号 | 节目 | 地点 | 出了什么事 | 口令 | 怎么操作 |','| --- | --- | --- | --- | --- | --- |',
    ...list.map(d=>`| ${pad(d.id+1,3)} | [${d.title}](https://never5and.github.io/oddtv-twin/?ep=${pad(d.id+1,3)}) | ${locations[d.set]} | ${d.why} | ${d.call} | ${d.tip} |`),'',
    `### ${boss}　《${bosses[i].title}》`,'',
    ...acts.slice(3*i,3*i+3).map((match,n)=>`${n+1}. **${bosses[i].arc[n]}**　${match[1]}${match[2]}。`),'');
}
fs.mkdirSync('docs',{recursive:true});
fs.writeFileSync('docs/怪事TV-节目表.md',md.join('\n'));
console.log(`${episodes.length} episodes • ${count} core rulesets • ${bosses.length} bosses • ${acts.length} acts`);

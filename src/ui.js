const $=s=>document.getElementById(s);
const cabinet=$('cabinet'),screenEl=$('screen'),control=$('control'),scene=$('scene'),panel=$('panel'),hud=$('hud'),overlay=$('overlay'),announcer=$('announcer');
const mainCanvas=$('mainGame'),padCanvas=$('touchGame');
const paths={
 swap:'<path d="M3 7h17l-4-4M21 17H4l4 4" stroke-width="2.8"/>',
 sound:'<path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/><path d="M15.5 8.7a5 5 0 0 1 0 6.6M18.4 5.5a9 9 0 0 1 0 13"/>',
 mute:'<path fill="currentColor" d="M3 9h4l5-4v14l-5-4H3z"/><path d="m16 10 5 5m0-5-5 5"/>',
 expand:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
 shrink:'<path d="M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5"/>',
 gear:'<path fill="currentColor" stroke-width="1" d="m9.6 2-.7 2.6-1.9 1-2.7-.7L2 9l2 2v2l-2 2 2.3 4.1 2.7-.7 1.9 1 .7 2.6h4.8l.7-2.6 1.9-1 2.7.7L22 15l-2-2v-2l2-2-2.3-4.1-2.7.7-1.9-1-.7-2.6z"/><circle cx="12" cy="12" r="4" stroke="none" fill="#fffef8"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="5"/>',
 play:'<path d="M6 4 20 12 6 20Z" fill="currentColor" stroke-width="3"/>',
 next:'<path d="m9 5 7 7-7 7" stroke-width="3.6"/>',
 prev:'<path d="m15 5-7 7 7 7" stroke-width="3.6"/>',
 back:'<path d="m11 5-7 7 7 7m-6-7h15" stroke-width="3"/>',
 close:'<path d="M5 5 19 19M5 19 19 5" stroke-width="3"/>',
 question:'<circle cx="12" cy="12" r="9.5"/><path d="M9.1 9.2a3.1 3.1 0 1 1 4.4 2.9q-1.5.6-1.5 1.8m0 3h.01"/>',
 star:'<path d="M12 1.5 15.3 8 22.6 9 17.2 14.3 18.6 22 12 18.4 5.4 22 6.8 14.3 1.4 9 8.7 8Z" />',
 twinkle:'<path d="M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z" />',
 bolt:'<path d="M12 1 3 14h7l-1.5 9L21 8h-8l4-7Z"/>',
 tv:'<rect x="2" y="6.5" width="20" height="14" rx="3"/><path d="m7 2 5 4 5-4M6 11v5m4-5v5m4-5v5m4-4v.01M18 15v.01"/>',
 menu:'<path d="M3.5 6h.1m5 0h12M3.5 12h.1m5 0h12M3.5 18h.1m5 0h12" stroke-width="3.1"/>',
 check:'<path d="m4 12 5 5L20 6" stroke-width="3.6"/>',
 redo:'<path d="M5 8a8 8 0 1 1-1 7M4 3v6h6" stroke-width="2.8"/>',
 park:'<rect x="2.8" y="2.8" width="18.4" height="18.4" rx="4"/><path d="M10 16.5v-9h3a3 3 0 0 1 0 6h-3"/>',
 heart:'<path fill="currentColor" d="M12 21 2.9 11C-.6 4.4 7.7.3 12 6c4.3-5.7 12.6-1.6 9.1 5Z"/>',
 home:'<path d="M2 11 12 3l10 8m-3-2v12h-5v-7h-4v7H5V9"/>',
 folder:'<path d="M2 5h8l2 3h10v12H2zM2 12h20"/>',
 shuffle:'<path d="M2 6h4c4 0 7 12 11 12h4m-3-3 3 3-3 3M2 18h4c2 0 3-2 4-3m4-6c1-1.7 2-3 3-3h4l-3-3m0 6 3-3"/>'
};
const ic=n=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linejoin="round" stroke-linecap="round">${paths[n]||''}</svg>`;
const art=(n,cls='',alt='')=>`<img class="${cls}" data-art="${n}" alt="${alt}" draggable="false">`;
function fill(el,html){
 el.innerHTML=html;
 el.querySelectorAll('img[data-art]').forEach(img=>{img.src=ART[img.dataset.art]})
}
const btn=(action,text,cls='',label='')=>`<button type="button" data-act="${action}" class="${cls}" ${label?'aria-label="'+label+'"':''}>${text}</button>`;
const disc=(action,ico,label,more='')=>btn(action,ic(ico),'disc '+more,label);
const actionBtn=(action,text,ico,more='')=>btn(action,(ico?ic(ico):'')+text,'btn '+more);
const head=(title,act='back',tools='',icon='back')=>`<div class="sheetHeader"><div class="flex g16">${act?disc(act,icon,'返回'):''}<h1 class="sectionTitle"><span class="now">${title}</span></h1></div><div class="flex g12">${tools}</div></div>`;
function soundKey(){return disc('sound',prefs.muted?'mute':'sound',prefs.muted?'打开声音':'静音')}
function swapKey(){
 const stacked=cabinet.classList.contains('stack');
 return `<button type="button" class="disc swapKey" data-act="swap" aria-pressed="${reversed()}" aria-label="${stacked?'交换上下屏':'交换左右屏'}" title="主副屏互换（X）">${ic('swap')}<span>换屏</span></button>`
}
function screenKey(){return disc('full',document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'退出全屏':'全屏')}
function markFront(type,poster,right){
 $('notice')?.remove();phase='menu';page=type;running=null;
 cabinet.classList.remove('playing');padCanvas.style.pointerEvents='';
 hud.innerHTML='';overlay.innerHTML='';mixer.play('off');
 fill(scene,poster);fill(panel,right);
 panel.querySelector('h1')?.setAttribute('tabindex','-1');
}
function corner(left='ON AIR',right='CH.00'){
 return `<div class="live">${left}</div><div class="signal num">${right}&nbsp;${[32,55,77,100].map(v=>`<i style="--h:${v}%"></i>`).join('')}</div>`
}
function stampDeco(){
 return [['star',9,18,54,-18,'#ff5946'],['twinkle',83,16,54,12,'#ffffeb'],['twinkle',6,59,38,10,'#fff9ef'],['star',86,73,51,13,'#42e5de'],['bolt',75,5,33,17,'#fffcbe']].map(([name,x,y,s,r,c])=>`<span class="posterDeco" style="left:${x}%;top:${y}%;--r:${r}deg;--sz:${s};--f:${c}">${ic(name)}</span>`).join('')
}
function poster(){
 return `<div class="burst">${corner()}${stampDeco()}
 ${art('hero','mascot','呱呱台长和怪事电视台的伙伴们')}${art('logo','posterLogo','怪事TV')}
 <div class="ribbon flex">${ic('star')}<strong class="num">300</strong>个小游戏<i></i><strong class="num">12</strong>场 BOSS 战${ic('star')}</div></div>`
}
function home(){
 const n=clearedCount();
 markFront('home',poster(),`<div class="sheet home">
 ${head('节目单','',swapKey()+soundKey()+screenKey()+disc('settings','gear','设置'))}
 <div class="actions">
 ${btn('quick',art(132,'poke')+`<div class="playLabel"><span class="btnMain">闪电开播</span><span class="minor">无限模式${scores.depth?'<span class="recordCompact"> · 最佳 '+scores.depth+' 关</span><span class="recordLong">　·　逐关加速</span>':'　·　逐关加速'}</span></div>${scores.depth?'<span class="tag recordTag">最佳 '+scores.depth+' 关</span>':''}<div class="playMark center">${ic('play')}</div>`,'btn mainPlay','闪电开播')}
 ${btn('channels',art(133,'poke')+'频道闯关','btn second pool')}
 ${btn('bosses',art(134,'poke')+'头目挑战','btn second sun')}
 ${btn('library',art(135,'poke')+`节目图鉴<div class="progress"><i style="width:${n/3}%"></i></div><span class="num">${n} / 300</span>${ic('next')}`,'btn albumBtn')}
 </div>
 <div class="foot spread"><div class="flex">${ic('park')}仅限驻车娱乐</div>${btn('help',ic('question')+'玩法说明')}</div>
 </div>`)
}
function toast(s){
 $('notice')?.remove();
 const n=document.createElement('div');n.id='notice';n.textContent=s;control.append(n);
 setTimeout(()=>n.remove(),2600)
}
function splash(n,big,cap,text,ch=0,signal='SPECIAL',extra=''){
 let c=channels[ch];
 return `<div class="burst" style="--back:${c[4]};--ray:#ffffff33">${corner('ON AIR',signal)}
 ${stampDeco()}<div class="bannerArt col">
 ${art(n,'heroThumb '+extra)}<span class="tag dark heroTag">${cap}</span>
 <p class="bigName">${big}</p><p class="blurb">${text}</p></div></div>`
}
const tickMark=`<span class="tick">${ic('check')}</span>`;
function chCard(i,bossMode=false){
 const c=channels[i];
 return splash(120+i,bossMode?c[1]:c[0],bossMode?c[0]+' · BOSS':'本台头目　'+c[1],c[2],i,CH(i))
}
function choose(type){
 const bossMode=type==='bosses',i=where.ch;
 const count=bossMode?bossCount():Object.keys(scores.rounds).filter(k=>scores.rounds[k]).length;
 const tiles=channels.map((c,n)=>btn('pick:'+n,`<span class="num idx">${number(n+1)}</span>${art(120+n,'poke')}<span>${c[bossMode?1:0]}</span>`+((bossMode?scores.done[300+n]:scores.rounds[n])?tickMark:''),'tile'+(i===n?' focus':''))).join('');
 const progress=bossMode?'三阶段':episodes.filter(d=>d.ch===i&&scores.done[d.id]).length+' / 25 过关';
 markFront(type,chCard(i,bossMode),`<div class="sheet chooser">
 ${head(bossMode?'头目挑战':'频道闯关','home',`<span class="tag sun">${ic('star')} ${count} / 12</span>`)}
 <div class="grid">${tiles}</div>
 <div class="sticky"><span class="tag">${progress}</span>
 ${actionBtn((bossMode?'boss:':'channel:')+i,bossMode?'挑战'+channels[i][1]:`开播 25 关 ＋ BOSS`,'play',bossMode?'sun':'pool')}</div>
 </div>`);
 panel.querySelectorAll('.tile').forEach((t,j)=>{t.style.setProperty('--color',channels[j][4]);t.setAttribute('aria-pressed',j===i)})
}
function options(key,words,options,current){
 return `<div class="choice">${words.map((s,j)=>btn(key+':'+options[j],s,'opt'+(options[j]===current?' on':''))).join('')}</div>`
}
function bookList(){
 return episodes.filter(d=>where.filter===2?scores.favs[d.id]:d.ch===where.folder&&(!where.filter||!scores.done[d.id]))
}
function library(repaint=true){
 let i=where.folder,list=bookList(),pages=Math.max(1,Math.ceil(list.length/5));
 where.row=Math.min(where.row,pages-1);
 if(where.row<0)where.row=0;
 let start=where.row*5,qty=episodes.filter(d=>d.ch===i&&scores.done[d.id]).length;
 const rows=list.slice(start,start+5).map(d=>`<div class="line">`+
 btn('solo:'+d.id,`<span class="num">${number(d.id+1,3)}</span>`+art(d.a)+`<span>${d.title}</span><span class="muted">${d.call}</span>${scores.done[d.id]?tickMark:ic('play')}`,'btn lineGame')+
 btn('fav:'+d.id,ic('star'),'fav'+(scores.favs[d.id]?' yes':''),scores.favs[d.id]?'取消收藏':'收藏')+`</div>`).join('')||`<div class="nothing">${art(where.filter===2?45:136)}${where.filter===2?'还没有收藏，点节目旁的星星就能收藏。':'本频道已全部通过！'}</div>`;
 const turn=(v)=>disc('folder:'+v,v<0?'prev':'next',v<0?'上一频道':'下一频道','miniDisc');
 const flip=v=>`<button data-act="turn:${v}" class="disc miniDisc" ${pages<=1?'disabled':''} aria-label="${v<0?'上一页':'下一页'}">${ic(v<0?'prev':'next')}</button>`;
 const globalStars=where.filter===2;
 const cover=globalStars?splash(45,'我的收藏','跨频道点播','喜欢的节目，随时再来一局。',4,'STAR'):chCard(i);
 const html=`<div class="sheet book">
 ${head('节目图鉴','home',options('filter',['全部','未过','收藏'],[0,1,2],where.filter))}
 ${globalStars?`<div class="spread"><div class="flex listen">${ic('star')}全频道收藏</div><span class="tag sun">${list.length} 个节目</span></div>`:`<div class="spread"><div class="flex listen">${turn(-1)}<span class="num">${CH(i)}</span>${channels[i][0]}${turn(1)}</div><span class="tag sun">${ic('check')}${qty} / 25</span></div>`}
 <div class="list">${rows}</div>
 <div class="spread bookFoot">${btn('jumpNo',ic('tv')+'按编号','opt directKey')}<div class="pager flex">${flip(-1)}<span class="tag">${where.row+1} / ${pages}</span>${flip(1)}</div>
 <span class="num">${globalStars?'全频道':number(i*25+1,3)+' – '+number(i*25+25,3)}</span></div></div>`;
 if(repaint)markFront('library',cover,html);else{fill(scene,cover);fill(panel,html);panel.firstElementChild.style.animation='none'}
}
function range(k,title){
 return `<div class="ctrlLine"><label for="${k}">${title}</label><input type="range" id="${k}" name="${k}" min="0" max="100" value="${prefs[k]}" step="1"><span class="num" id="${k}Value">${prefs[k]}</span></div>`
}
function settings(partial=false){
 const opts=(title,key,words,values)=>`<div class="ctrlLine"><span>${title}</span>${options(key,words,values,prefs[key])}</div>`;
 const html=`<div class="sheet formPage">
 ${head('演播室设置','home',swapKey()+soundKey()+screenKey())}
 <div class="tabs">
 ${opts('游戏节奏','speed',['悠闲','标准','狂飙'],[.73,1,1.2])}
 ${relay.role?`<div class="ctrlLine">双页联机　·　${reversed()?'左':'右'}侧触控副屏</div>`:opts('双屏布局','layout',['自动','左右','上下'],['auto','side','stack'])+opts('中缝宽度','gap',['窄','中','宽'],[0,2,5])}
 ${opts('动态效果','mild',['完整','减少'],[false,true])}
 ${range('music','背景音乐')}${range('sound','动作音效')}
 </div>
 <div class="sticky">${actionBtn('preview','试听','sound')}${actionBtn('home','完成','check','pool')}</div></div>`;
 if(!partial){markFront('settings',splash(39,'演播室设置','本机记录　'+(storage?'自动保存':'仅本次有效'),`已过 ${clearedCount()} 关　·　最高连胜 ${scores.maxStreak} 关`,11,'SET UP'),html)}
 else{fill(panel,html);panel.firstElementChild.style.animation='none'}
}
function help(){
 const lines=[
 [137,'看主屏，动副屏','用一根手指或鼠标跟着副屏提示做。想换一边操作，点菜单或暂停页的「换屏」。'],
 [132,'闪电开播，无限挑战','每关时间越来越短，音乐同步加速。每 10 个小游戏有一场头目战，四颗心用完才收播。'],
 [134,'频道闯关，击破头目','连玩 25 个小游戏，再过三阶段头目战。失误会扣心，结算后可以慢速重练。'],
 [135,'在图鉴里反复练习','300 关都能按编号点播、收藏，也能筛出没过的关。想慢一点就去设置选「悠闲」。']
 ];
 markFront('help',splash(131,'呱呱台长','主屏看题　/　副屏操作','准备好了吗？戳一下试试！',3,'HOW TO'),`<div class="sheet formPage">
 ${head('玩法说明','home',`<span class="tag sun">${ic('park')}仅限驻车娱乐</span>`)}
 <div class="tabs">${lines.map(([n,a,b])=>`<div class="helpRow">${art(n)}<div><b class="heavy">${a}</b><p class="helpText">${b}</p></div></div>`).join('')}</div>
 ${actionBtn('try','慢速试玩 4 关','play','pool')}
 </div>`)
}
panel.addEventListener('input',e=>{
 const k=e.target.name;if(!['sound','music'].includes(k))return;
 prefs[k]=Number(e.target.value);$(k+'Value').textContent=prefs[k];
 save();mixer.volume();
});
panel.addEventListener('change',e=>{if(e.target.name==='sound')sfx('bounce');if(e.target.name==='music')mixer.play('play')});
function route(name,k,raw){
 switch(name){
 case 'jumpNo':numbersPage();break;
 case 'returnBook':library();break;
 case 'digit':updateNumber(k);break;
 case 'launchID':directEpisode();break;
 case 'pick':
   where.ch=k;fill(scene,chCard(k,page==='bosses'));
   panel.querySelectorAll('.tile').forEach((t,j)=>{t.classList.toggle('focus',j===k);t.setAttribute('aria-pressed',j===k)});
   const go=panel.querySelector('.sticky .btn');
   if(page==='bosses'){go.innerHTML=ic('play')+'挑战'+channels[k][1];go.dataset.act='boss:'+k}
   else{go.dataset.act='channel:'+k;panel.querySelector('.sticky .tag').textContent=episodes.filter(d=>d.ch===k&&scores.done[d.id]).length+' / 25 过关'}
   break;
 case 'folder':where.row=0;where.folder=(where.folder+k+12)%12;library();break;
 case 'filter':where.row=0;where.filter=k;library(false);break;
 case 'turn':{let n=Math.max(1,Math.ceil(bookList().length/5));where.row=(where.row+k+n)%n;library(false);break}
 case 'fav':if(scores.favs[k])delete scores.favs[k];else scores.favs[k]=true;save();library(false);break;
 case 'preview':if(prefs.muted)mute();if(prefs.music===0){toast('背景音乐音量为零，请先调高音量。');break}toast('正在试听「'+['怪事片头曲','锅铲大合奏','海底放假日','土星快件'][mixer.play('sample')]+'」');sfx('win');break;
 case 'speed':case 'layout':case 'gap':case 'mild':
    prefs[name]=name==='mild'?raw==='true':name==='layout'?raw:k;save();layout();settings(true);break;
 case 'try':startRun('try',0);break;
 case 'boss':case 'solo':case 'channel':startRun(name,k);break;
 case 'pause':pauseGame(false);break;
 case 'resume':resumeGame();break;
 case 'settle':if(phase==='paused'&&running?.type==='quick')wrapUp();break;
 case 'quit':returnMenu();break;
 case 'again':startRun(lastRun.type,lastRun.key);break;
 case 'retry':if(lastRun?.bad.length)startRun('review',lastRun.bad.slice());break;
 case 'nextShow':where.folder=Math.floor(k/25);where.row=Math.floor((k%25)/5);startRun('solo',k);break;
 case 'nextChannel':where.ch=k;startRun('channel',k);break;
 case 'nextBoss':where.ch=k;startRun('boss',k);break;
 case 'more':startRun('quick',-1);break;
 }
}
let numberEntry='';
function numbersPage(){
 numberEntry='';
 const keys=[1,2,3,4,5,6,7,8,9,-2,0,-1];
 markFront('numbers','',`<div class="sheet numberPage">
 ${head('按编号点播','returnBook','<span class="tag sun">001 – 300</span>')}
 <div class="numberDisplay card"><b class="num" id="entered"></b><b id="matchTitle"></b></div>
 <div class="digits">${keys.map(n=>btn('digit:'+n,n===-2?'清空':n===-1?'退格':n,'btn num'+(n<0?' auxiliary':''))).join('')}</div>
 ${actionBtn('launchID','开始游戏','play','pool')}
 </div>`);
 updateNumber(-2)
}
function updateNumber(n){
 if(n===-2)numberEntry='';
 else if(n===-1)numberEntry=numberEntry.slice(0,-1);
 else numberEntry=numberEntry.length===3?String(n):numberEntry+n;
 const d=byID(Number(numberEntry)-1);
 const good=!!d&&!d.boss;
 $('entered').textContent=numberEntry.padStart(3,'–');
 $('matchTitle').textContent=good?d.title:numberEntry?'请输入 1 到 300':'输入节目编号';
 panel.querySelector('[data-act="launchID"]').disabled=!good;
 fill(scene,good?splash(d.a,d.title,d.call,d.tip,d.ch,CH(d.ch)):splash(39,'点播台','节目编号　001 – 300','输入编号，直接点播任意一个小游戏。',3,'SELECT'))
}
function directEpisode(){
 const id=Number(numberEntry)-1;
 if(id<0||id>=300)return;
 where.filter=0;where.folder=Math.floor(id/25);where.row=Math.floor((id%25)/5);startRun('solo',id)
}
function finishEndless(r){
 lastRun=r;pausedFrom=null;
 const depth=r.clears+r.bad.length,record=r.clears>r.openingDepth||r.points>r.openingBest;
 const title=record?'新纪录！':r.lives?'精彩收播！':'信号中断';
 const caption=`播出 ${depth} 关　·　击破 ${r.defeated} 位头目`;
 const comment=r.lives?'台长把遥控器放回了冰箱。':'四颗心用光了，台长正在换电池。';
 const recent=r.bad.length?'可以慢速重练　'+r.bad.slice(0,3).map(n=>byID(n).title).join('、')+(r.bad.length>3?'…':''):'每关都过了，台长想请你来接班。';
 const html=`<div class="sheet wrapup endlessEnd">
 ${head('无限模式','home',`<span class="tag sun">最佳 ${scores.depth} 关　·　${scores.best} 分</span>`)}
 <div class="profile card">
   <div><b class="num">${r.clears}</b><p class="muted">成功过关</p></div>
   <div><b class="num">${r.points}</b><p class="muted">总得分</p></div>
   <div><b class="num">${r.chain}</b><p class="muted">最高连胜</p></div>
 </div>
 <div class="recap"><strong>闪电开播　·　${r.pace.toFixed(2)}×</strong>　击破 ${r.defeated} 位头目<p class="muted">${recent}</p></div>
 <div class="sticky">
 ${actionBtn('home','返回节目单','home')}${actionBtn('again','再来一局','redo','pool')}</div>
 ${r.bad.length?actionBtn('retry','重练失误的 '+r.bad.length+' 关','redo','sun'):actionBtn('library','节目图鉴','tv','sun')}
 </div>`;
 save();sfx(record||r.lives?'fanfare':'blurt',1,.86);
 markFront('end',splash(record?136:r.lives?132:92,title,caption,comment,r.g.ch,'∞ TV'),html)
}

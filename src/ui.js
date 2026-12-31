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
const creatorMark='<div class="creator-id" role="img" aria-label="抖音、小红书、视频号、理想社区同名账号，拉少年下水"><svg viewBox="0 0 384 384" aria-hidden="true" focusable="false"><title>抖音</title><rect width="384" height="384" rx="92.16" fill="#111217"/><g transform="translate(64 47)"><path fill="#FF004F" d="M189.720224,104.421475 C208.398189,117.766281 231.279538,125.618095 255.992548,125.618095 L255.992548,78.0872726 C251.315611,78.0882654 246.650588,77.6008156 242.074913,76.6318726 L242.074913,114.045382 C217.363889,114.045382 194.485518,106.193568 175.80259,92.8497541 L175.80259,189.846306 C175.80259,238.368905 136.447224,277.701437 87.902784,277.701437 C69.7897057,277.701437 52.9543216,272.228299 38.9691786,262.841664 C54.9309256,279.153859 77.1908018,289.273158 101.81744,289.273158 C150.364858,289.273158 189.72221,249.940626 189.72221,201.416041 L189.72221,104.421475 L189.720224,104.421475 Z M206.889179,56.4687254 C197.343701,46.0456391 191.076347,32.5757434 189.720224,17.6842019 L189.720224,11.5707278 L176.531282,11.5707278 C179.851103,30.497877 191.174632,46.6681056 206.889179,56.4687254 L206.889179,56.4687254 Z M69.6735517,225.606854 C64.3403943,218.617757 61.4583846,210.068027 61.4712906,201.277053 C61.4712906,179.084685 79.472186,161.090739 101.680438,161.090739 C105.819294,161.089747 109.933331,161.723134 113.877603,162.974023 L113.877603,114.380938 C109.268175,113.749536 104.616057,113.481488 99.9659254,113.579773 L99.9659254,151.402303 C96.0186741,150.151413 91.9026521,149.516041 87.7628035,149.520012 C65.5545513,149.520012 47.5546487,167.511972 47.5546487,189.707318 C47.5546487,205.401018 56.552118,218.98806 69.6735517,225.606854 Z"/><path fill="#fff" d="M175.80259,92.8487613 C194.485518,106.192575 217.363889,114.044389 242.074913,114.044389 L242.074913,76.6308799 C228.281375,73.6942679 216.070311,66.4897401 206.889179,56.4687254 C191.173639,46.6671128 179.851103,30.4968842 176.531282,11.5707278 L141.8876,11.5707278 L141.8876,201.414056 C141.809172,223.545865 123.839052,241.466346 101.678453,241.466346 C88.6195635,241.466346 77.0180599,235.24466 69.6705734,225.606854 C56.5501325,218.98806 47.5526631,205.400025 47.5526631,189.708311 C47.5526631,167.51495 65.5525657,149.521004 87.760818,149.521004 C92.0158278,149.521004 96.1169583,150.183182 99.9639399,151.403295 L99.9639399,113.580765 C52.272289,114.565593 13.9166419,153.513923 13.9166419,201.415048 C13.9166419,225.326893 23.4680767,247.004014 38.9701714,262.842657 C52.9553144,272.228299 69.7906985,277.70243 87.9037768,277.70243 C136.449209,277.70243 175.803582,238.367912 175.803582,189.846306 L175.803582,92.8487613 L175.80259,92.8487613 Z"/><path fill="#00F2EA" d="M242.074913,76.6308799 L242.074913,66.5145593 C229.636505,66.5334219 217.442318,63.0517795 206.889179,56.4677326 C216.231139,66.6902795 228.532545,73.7389425 242.074913,76.6308799 Z M176.531282,11.5707278 C176.214589,9.76190185 175.971361,7.9411627 175.80259,6.11347418 L175.80259,0 L127.968973,0 L127.968973,189.845313 C127.89253,211.974144 109.923403,229.894625 87.760818,229.894625 C81.2542071,229.894625 75.1109499,228.350869 69.6705734,225.607847 C77.0180599,235.24466 88.6195635,241.465353 101.678453,241.465353 C123.837066,241.465353 141.810164,223.546857 141.8876,201.415048 L141.8876,11.5707278 L176.531282,11.5707278 Z M99.9659254,113.580765 L99.9659254,102.811203 C95.9690357,102.265179 91.9393845,101.991175 87.9047695,101.99315 C39.3553659,101.99315 0,141.326686 0,189.845313 C0,220.263769 15.4673478,247.071522 38.9711641,262.840672 C23.4690694,247.003021 13.9176347,225.324907 13.9176347,201.414056 C13.9176347,153.513923 52.272289,114.565593 99.9659254,113.580765 Z"/></g></svg><svg viewBox="0 0 28 28" aria-hidden="true" focusable="false"><title>小红书</title><rect width="28" height="28" rx="6.72" fill="#ff2442"/><g transform="translate(2 2)"><path fill="#fff" d="M22.405 9.879c.002.016.01.02.07.019h.725a.797.797 0 0 0 .78-.972.794.794 0 0 0-.884-.618.795.795 0 0 0-.692.794c0 .101-.002.666.001.777zm-11.509 4.808c-.203.001-1.353.004-1.685.003a2.528 2.528 0 0 1-.766-.126.025.025 0 0 0-.03.014L7.7 16.127a.025.025 0 0 0 .01.032c.111.06.336.124.495.124.66.01 1.32.002 1.981 0 .01 0 .02-.006.023-.015l.712-1.545a.025.025 0 0 0-.024-.036zM.477 9.91c-.071 0-.076.002-.076.01a.834.834 0 0 0-.01.08c-.027.397-.038.495-.234 3.06-.012.24-.034.389-.135.607-.026.057-.033.042.003.112.046.092.681 1.523.787 1.74.008.015.011.02.017.02.008 0 .033-.026.047-.044.147-.187.268-.391.371-.606.306-.635.44-1.325.486-1.706.014-.11.021-.22.03-.33l.204-2.616.022-.293c.003-.029 0-.033-.03-.034zm7.203 3.757a1.427 1.427 0 0 1-.135-.607c-.004-.084-.031-.39-.235-3.06a.443.443 0 0 0-.01-.082c-.004-.011-.052-.008-.076-.008h-1.48c-.03.001-.034.005-.03.034l.021.293c.076.982.153 1.964.233 2.946.05.4.186 1.085.487 1.706.103.215.223.419.37.606.015.018.037.051.048.049.02-.003.742-1.642.804-1.765.036-.07.03-.055.003-.112zm3.861-.913h-.872a.126.126 0 0 1-.116-.178l1.178-2.625a.025.025 0 0 0-.023-.035l-1.318-.003a.148.148 0 0 1-.135-.21l.876-1.954a.025.025 0 0 0-.023-.035h-1.56c-.01 0-.02.006-.024.015l-.926 2.068c-.085.169-.314.634-.399.938a.534.534 0 0 0-.02.191.46.46 0 0 0 .23.378.981.981 0 0 0 .46.119h.59c.041 0-.688 1.482-.834 1.972a.53.53 0 0 0-.023.172.465.465 0 0 0 .23.398c.15.092.342.12.475.12l1.66-.001c.01 0 .02-.006.023-.015l.575-1.28a.025.025 0 0 0-.024-.035zm-6.93-4.937H3.1a.032.032 0 0 0-.034.033c0 1.048-.01 2.795-.01 6.829 0 .288-.269.262-.28.262h-.74c-.04.001-.044.004-.04.047.001.037.465 1.064.555 1.263.01.02.03.033.051.033.157.003.767.009.938-.014.153-.02.3-.06.438-.132.3-.156.49-.419.595-.765.052-.172.075-.353.075-.533.002-2.33 0-4.66-.007-6.991a.032.032 0 0 0-.032-.032zm11.784 6.896c0-.014-.01-.021-.024-.022h-1.465c-.048-.001-.049-.002-.05-.049v-4.66c0-.072-.005-.07.07-.07h.863c.08 0 .075.004.075-.074V8.393c0-.082.006-.076-.08-.076h-3.5c-.064 0-.075-.006-.075.073v1.445c0 .083-.006.077.08.077h.854c.075 0 .07-.004.07.07v4.624c0 .095.008.084-.085.084-.37 0-1.11-.002-1.304 0-.048.001-.06.03-.06.03l-.697 1.519s-.014.025-.008.036c.006.01.013.008.058.008 1.748.003 3.495.002 5.243.002.03-.001.034-.006.035-.033v-1.539zm4.177-3.43c0 .013-.007.023-.02.024-.346.006-.692.004-1.037.004-.014-.002-.022-.01-.022-.024-.005-.434-.007-.869-.01-1.303 0-.072-.006-.071.07-.07l.733-.003c.041 0 .081.002.12.015.093.025.16.107.165.204.006.431.002 1.153.001 1.153zm2.67.244a1.953 1.953 0 0 0-.883-.222h-.18c-.04-.001-.04-.003-.042-.04V10.21c0-.132-.007-.263-.025-.394a1.823 1.823 0 0 0-.153-.53 1.533 1.533 0 0 0-.677-.71 2.167 2.167 0 0 0-1-.258c-.153-.003-.567 0-.72 0-.07 0-.068.004-.068-.065V7.76c0-.031-.01-.041-.046-.039H17.93s-.016 0-.023.007c-.006.006-.008.012-.008.023v.546c-.008.036-.057.015-.082.022h-.95c-.022.002-.028.008-.03.032v1.481c0 .09-.004.082.082.082h.913c.082 0 .072.128.072.128V11.19s.003.117-.06.117h-1.482c-.068 0-.06.082-.06.082v1.445s-.01.068.064.068h1.457c.082 0 .076-.006.076.079v3.225c0 .088-.007.081.082.081h1.43c.09 0 .082.007.082-.08v-3.27c0-.029.006-.035.033-.035l2.323-.003c.098 0 .191.02.28.061a.46.46 0 0 1 .274.407c.008.395.003.79.003 1.185 0 .259-.107.367-.33.367h-1.218c-.023.002-.029.008-.028.033.184.437.374.871.57 1.303a.045.045 0 0 0 .04.026c.17.005.34.002.51.003.15-.002.517.004.666-.01a2.03 2.03 0 0 0 .408-.075c.59-.18.975-.698.976-1.313v-1.981c0-.128-.01-.254-.034-.38 0 .078-.029-.641-.724-.998z"/></g></svg><svg viewBox="0 0 28 28" aria-hidden="true" focusable="false"><title>视频号</title><rect width="28" height="28" rx="6.72" fill="#fff"/><g transform="translate(2 2)" stroke="#fa8612" stroke-width=".75" stroke-linejoin="round"><path fill="#fa8612" d="M19.1937 3.18117C20.3555 2.71123 21.3487 3.16205 21.8663 4.45774C23.2592 7.94366 19.9988 21.1333 17.4407 21.1333C16.6131 21.1333 15.7836 20.4447 14.8173 19.2068C14.3818 18.6489 13.9272 17.9838 13.4597 17.2333C13.0858 16.6328 12.7182 16.0015 12.3651 15.3626L12.0001 14.6901L11.9825 14.722C11.5257 15.5772 11.0385 16.4327 10.5399 17.2333C10.0725 17.9838 9.61783 18.6489 9.18231 19.2068C8.21598 20.4447 7.38653 21.1333 6.55888 21.1333C4.00086 21.1333 0.740407 7.94366 2.13327 4.45778C2.6509 3.16204 3.64414 2.71123 4.80589 3.18117C5.6482 3.5219 6.57782 4.3366 7.61665 5.55703C8.23486 6.28331 8.88155 7.14336 9.54718 8.11022C10.2842 9.18072 11.0062 10.3255 11.6841 11.4699L12.0002 12.0085L12.3156 11.4699C12.8578 10.5544 13.4284 9.63861 14.0123 8.76083L14.4524 8.11022C15.1181 7.14336 15.7648 6.28331 16.383 5.55703C17.4218 4.3366 18.3514 3.5219 19.1937 3.18117ZM4.32415 4.35258C3.83357 4.15413 3.58079 4.26886 3.31915 4.92382C2.86195 6.06804 3.05394 8.9514 3.73172 12.1871L3.89027 12.9114L4.06441 13.6438C4.91993 17.1047 6.15077 19.8682 6.55888 19.8682C6.83822 19.8682 7.44795 19.362 8.17369 18.4323C8.57863 17.9136 9.00904 17.284 9.45462 16.5685C9.8163 15.9877 10.1733 15.3745 10.5167 14.7531L10.9319 13.9859L11.2802 13.315L10.916 12.6774L10.5842 12.1107C9.91996 10.9892 9.21275 9.86797 8.49374 8.82358C7.85084 7.88975 7.22921 7.06302 6.64196 6.37311C5.72617 5.29724 4.92611 4.59608 4.32415 4.35258ZM20.6804 4.92377C20.4188 4.26886 20.1661 4.15413 19.6755 4.35258C19.0735 4.59608 18.2735 5.29724 17.3577 6.37311C16.7704 7.06302 16.1488 7.88975 15.5059 8.82358C14.9307 9.6591 14.363 10.5438 13.8189 11.4384L13.2452 12.3998L12.7184 13.315L12.8991 13.6647L13.1443 14.1298C13.5889 14.9621 14.0628 15.7941 14.545 16.5685C14.9906 17.284 15.421 17.9136 15.8259 18.4323C16.5517 19.362 17.1614 19.8682 17.4407 19.8682C17.8488 19.8682 19.0797 17.1047 19.9352 13.6438L20.1094 12.9114C20.9137 9.3881 21.1715 6.1528 20.6804 4.92377Z"/></g></svg><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" aria-hidden="true" focusable="false" style="overflow:hidden;border-radius:24%"><title>理想社区</title><image width="128" height="128" style="clip-path:inset(0 round 24%)" href="data:image/png;base64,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"/></svg><span class="creator-name">拉少年下水</span></div>';
const head=(title,act='back',tools='',icon='back',leading='')=>`<div class="sheetHeader"><div class="flex g16">${leading}${act?disc(act,icon,'返回'):''}<h1 class="sectionTitle"><span class="now">${title}</span></h1></div><div class="flex g12">${tools}</div></div>`;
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
 return `<div class="burst">${creatorMark}${corner()}${stampDeco()}
 ${art('hero','mascot','呱呱台长和怪事电视台的伙伴们')}${art('logo','posterLogo','怪事TV')}
 <div class="ribbon flex">${ic('star')}本台信号由<strong>青蛙现炒</strong>${ic('star')}</div></div>`
}
function home(){
 const n=clearedCount();
 markFront('home',poster(),`<div class="sheet home">
 ${head('节目单','',swapKey()+soundKey()+screenKey()+disc('settings','gear','设置'),'back',creatorMark)}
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
function coverProp(d){
 // Hide the solution in the guide for detective and memory rounds.
 return ['spy','flash','odd','extra','intruder','missing','shadow','zoom','twist','pair','triple','negative','excavate','match','uncover'].includes(d.mode)?d.who:d.a
}
function library(repaint=true){
 let i=where.folder,list=bookList(),pages=Math.max(1,Math.ceil(list.length/5));
 where.row=Math.min(where.row,pages-1);
 if(where.row<0)where.row=0;
 let start=where.row*5,qty=episodes.filter(d=>d.ch===i&&scores.done[d.id]).length;
 const rows=list.slice(start,start+5).map(d=>`<div class="line">`+
 btn('solo:'+d.id,`<span class="num">${number(d.id+1,3)}</span>`+art(coverProp(d))+`<span>${d.title}</span><span class="muted synopsis">${d.why}</span>${scores.done[d.id]?tickMark:ic('play')}`,'btn lineGame')+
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
 [137,'看主屏，动副屏','主屏看出了什么事，副屏跟着提示操作。可在菜单或暂停页点「换屏」。'],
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
 fill(scene,good?splash(coverProp(d),d.title,d.why,d.tip,d.ch,CH(d.ch)+' · '+locations[d.set]):splash(39,'点播台','节目编号　001 – 300','输入编号，直接点播任意一个小游戏。',3,'SELECT'))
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

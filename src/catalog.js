const channels=[
 // Channel, antagonist, tagline, ink accent, stage, highlight, payoff.
 ['炸锅食堂','煎蛋大帝','今天供应反过来吃你的早餐。','#ff5737','#ffcf33','#fff2bc','陛下，您两面都熟了。'],
 ['摸鱼公司','章鱼总监','八只手，九份周报。','#7942cf','#bfabff','#f1eaff','总监给自己批了八张假条。'],
 ['深海夜市','鲨鱼包租婆','房租按鳃的数量来收。','#0766bc','#38d9fb','#dcfbff','本月房租用气泡结清。'],
 ['家电起义','滚筒暴君','袜子进去一双，出来半只。','#009678','#63ebc6','#e5fff2','袜子终于带着全家回来了。'],
 ['星际快递','土星邮差','正在投递，预计明年到达。','#7752ca','#a99bfa','#eeeaff','快递签收人是昨天的你。'],
 ['澡堂风云','鸭霸天','一池泡泡，两吨脾气。','#138ebc','#68e6fa','#e1fcff','浴池放空了，鸭子漏气了。'],
 ['离谱体育','肌肉蕉练','热身项目是给香蕉穿鞋。','#ef5018','#ff994c','#fff0d5','蕉练决定改练剥皮。'],
 ['动物特辑','魔术鸽王','今晚的节目可能会被鸽。','#619902','#b4eb53','#f3fbcd','这回鸽王终于准时出现了。'],
 ['甜品黑洞','珍珠女王','少糖，去冰，多点引力。','#e64083','#ff99ca','#fff1f4','黑洞吐出了一张取餐单。'],
 ['梦里诊所','失眠枕头','梦到睡着了能算睡着吗？','#6352bc','#ad9bff','#efeaff','枕头终于睡在了枕头上。'],
 ['史前课堂','霸王龙校长','小短手也要举手发言。','#058f76','#62dba3','#f1ffcf','校长批准了六千万年暑假。'],
 ['信号失控','呱呱台长','调错频道，闯进了演播室。','#ce315b','#ff6a78','#ffedc2','台长把遥控器正式交给了你。']
];
const nouns=('煎蛋 锅 白饭 辣椒 面条 番茄 包子 虾 胡萝卜 鸡腿 钥匙 打印机 情书 订书机 文件夹 闹钟 咖啡 铅笔 电话 印章 皮鞋鱼 河豚 章鱼 螃蟹 水母 海龟 海星 珍珠 鱿鱼 雨靴 冰箱 电视 面包机 熨斗 风扇 洗衣机 插头 灯泡 电池 遥控器 月亮 火箭 土星 外星人 飞碟 星星 陨石 包裹 地球 机器人 黄鸭 泡泡 肥皂 牙刷 牙齿 卷纸 花洒 浴缸 皮搋子 海绵 香蕉 足球 篮球 羽毛球 球鞋 轮滑鞋 哑铃 奖牌 球瓶 球拍 猫 狗 兔子 青蛙 小猪 熊猫 小鸡 鸽子 狐狸 蜗牛 奶茶 冰淇淋 甜甜圈 布丁 青柠 西瓜 草莓 蛋糕 樱桃 牛奶 乌云 幽灵 枕头 骨头 眼球 蝙蝠 眼罩 嘴巴 爱心 大脑 恐龙 恐龙蛋 化石 石头 树叶 火苗 烤肉 冰块 火山 蘑菇 磁铁 齿轮 话筒 耳机 磁带 手柄 摄影机 场记板 闪电 鼓').split(' ').concat(channels.map(c=>c[1]));
nouns.push('闪电','小电视','拳套','图鉴','奖杯','手套');
const episodes=[],bosses=[],modes=Object.create(null);
function addShows(ch,lines){
 let list=lines.trim().split('\n').map(s=>s.trim()).filter(Boolean);
 if(list.length!==25)throw Error('第 '+(ch+1)+' 频道有 '+list.length+' 关');
 list.forEach((line,j)=>{
   let [mode,title,call,tip,params,ok]=line.split('|');
   const [a,b,c,v=0]=params.split(' ').map(Number);
   const id=ch*25+j;
   if(!ok||!nouns[a]||!nouns[b]||!nouns[c])throw Error(line);
   episodes[id]={id,ch,j,mode,title,call,tip,a,b,c,v,ok,boss:false}
 });
}
function addMode(names,duration,create){
 for(let mode of names.split(' ')){
   if(modes[mode])throw Error('重复的玩法 '+mode);
   modes[mode]={create,duration};
 }
}
function addBoss(ch,title,call,tip,duration,create){
 const mode='boss'+ch;
 addMode(mode,duration,create);
 bosses[ch]={id:300+ch,ch,j:25,mode,title,call,tip,ok:channels[ch][6],a:120+ch,b:ch*10,c:ch*10+1,v:0,boss:true}
}
function byID(n){return n<300?episodes[n]:bosses[n-300]}
const number=(i,n=2)=>(''+i).padStart(n,'0');
const CH=i=>'CH.'+number(i+1);
const story=(d)=>channels[d.ch];

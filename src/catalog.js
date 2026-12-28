const channels=[
 // Channel, antagonist, tagline, ink accent, stage, highlight, payoff.
 ['炸锅食堂','煎蛋大帝','今天供应反过来吃你的早餐。','#ff5737','#ffcf33','#fff2bc','煎蛋大帝两面都熟了。'],
 ['摸鱼公司','章鱼总监','八只手，九份周报。','#7942cf','#bfabff','#f1eaff','总监只好自己写完八份周报。'],
 ['深海夜市','鲨鱼包租婆','房租按鳃的数量来收。','#0766bc','#38d9fb','#dcfbff','包租婆收回了自己的珍珠。'],
 ['家电起义','滚筒暴君','袜子进去一双，出来半只。','#009678','#63ebc6','#e5fff2','失踪的鞋子成双成对回来了。'],
 ['星际快递','土星邮差','正在投递，预计明年到达。','#7752ca','#a99bfa','#eeeaff','三批包裹都送回了土星。'],
 ['澡堂风云','鸭霸天','一池泡泡，两吨脾气。','#138ebc','#68e6fa','#e1fcff','池水放空，鸭霸天只好上岸。'],
 ['离谱体育','肌肉蕉练','热身项目是给香蕉穿鞋。','#ef5018','#ff994c','#fff0d5','蕉练认输，把奖牌递给了你。'],
 ['动物特辑','魔术鸽王','今晚的节目可能会被鸽。','#619902','#b4eb53','#f3fbcd','鸽子终于从帽子里下班了。'],
 ['甜品黑洞','珍珠女王','少糖，去冰，多点引力。','#e64083','#ff99ca','#fff1f4','女王的三杯特调全部出杯。'],
 ['梦里诊所','失眠枕头','梦到睡着了能算睡着吗？','#6352bc','#ad9bff','#efeaff','枕头终于睡在了枕头上。'],
 ['史前课堂','霸王龙校长','小短手也要举手发言。','#058f76','#62dba3','#f1ffcf','校长批准了六千万年暑假。'],
 ['信号失控','呱呱台长','调错频道，闯进了演播室。','#ce315b','#ff6a78','#ffedc2','遥控器到手，怪事台恢复直播。']
];
const nouns=('煎蛋 锅 白饭 辣椒 面条 番茄 包子 虾 胡萝卜 鸡腿 钥匙 打印机 情书 订书机 文件夹 闹钟 咖啡 铅笔 电话 印章 皮鞋鱼 河豚 章鱼 螃蟹 水母 海龟 海星 珍珠 鱿鱼 雨靴 冰箱 电视 面包机 熨斗 风扇 洗衣机 插头 灯泡 电池 遥控器 月亮 火箭 土星 外星人 飞碟 星星 陨石 包裹 地球 机器人 黄鸭 泡泡 肥皂 牙刷 牙齿 卷纸 花洒 浴缸 皮搋子 海绵 香蕉 足球 篮球 羽毛球 球鞋 轮滑鞋 哑铃 奖牌 球瓶 球拍 猫 狗 兔子 青蛙 小猪 熊猫 小鸡 鸽子 狐狸 蜗牛 奶茶 冰淇淋 甜甜圈 布丁 青柠 西瓜 草莓 蛋糕 樱桃 牛奶 乌云 幽灵 枕头 骨头 眼球 蝙蝠 眼罩 嘴巴 爱心 大脑 恐龙 恐龙蛋 化石 石头 树叶 火苗 烤肉 冰块 火山 蘑菇 磁铁 齿轮 话筒 耳机 磁带 手柄 摄影机 场记板 闪电 鼓').split(' ').concat(channels.map(c=>c[1]));
nouns.push('闪电','小电视','拳套','图鉴','奖杯','手套');
// The two locations per channel, followed by the cause of each act in a boss fight.
const locations='日出后厨 写字楼 贝壳夜市 家电工坊 星际邮局 露天汤池 田径场 森林剧场 星云饼房 云端病房 岩洞教室 直播舞台 夜茶楼 深夜大堂 沉船海沟 机芯隧道 星云航道 洗漱台 篮球馆 林间溪流 冰品屋 噩梦峡谷 岩浆洞 电视台机房'.split(' ');
const storyArcs=[
 [0,'cook',0,'大帝把早餐封进了蛋壳','蛋黄散了，快接住','最后还差三次翻面'],
 [13,'seal',14,'总监八只手都在塞周报','加班单混进了公文','打卡机就要锁门了'],
 [2,'serve',27,'包租婆拿珍珠砸摊位','混进来一串假珍珠','包租婆开始左右虚晃'],
 [3,'pair',64,'滚筒吞了整柜的鞋','鞋子和插头搅在一起','鞋捞齐了，还在滴水'],
 [16,'orbit',41,'邮差把包裹抛上了轨道','火箭突然掉头了','陨石群冲进了投递线'],
 [5,'clean',50,'鸭霸天霸占了整个池子','泡泡破了，鸭子还不走','鸭霸天又要往水里钻'],
 [6,'win',134,'蕉练给拳套下了挑战书','蕉练开始换手出拳','冠军腰带就差这一轮'],
 [7,'spot',77,'鸽王把助手变没了','鸽王多换了一次帽子','助手又被藏进四顶帽子'],
 [8,'serve',80,'女王的奶茶只喝特调','女王要一杯倒着做的','最后一张配方会消失'],
 [9,'sleep',92,'枕头的眼睛合不上了','眼睛闭上，噩梦又来了','梦赶走了，还差一首摇篮曲'],
 [22,'win',100,'校长把考场搬进了火山','考场上空开始掉陨石','最后一题是三道火圈'],
 [23,'broadcast',39,'台长劫持了直播信号','假电视占满了监视器','趁绿灯夺回频道控制权']
];
const episodes=[],bosses=[],modes=Object.create(null);
function addShows(ch,lines){
 let list=lines.trim().split('\n').map(s=>s.trim()).filter(Boolean);
 if(list.length!==25)throw Error('第 '+(ch+1)+' 频道有 '+list.length+' 关');
 list.forEach((line,j)=>{
   let [mode,title,call,tip,params,why,scene,ok]=line.split('|');
   const [a,b,c,v=0]=params.split(' ').map(Number);
   const id=ch*25+j;
   const [setID,actor,act,focus,...options]=scene.split(' ');
   const set=Number(setID),who=Number(actor),prop=Number(focus),cast=options.map(Number);
   if(!why||!ok||!act||set%12!==ch||!locations[set]||![a,b,c,who,prop,...cast].every(i=>nouns[i]))throw Error(line);
   episodes[id]={id,ch,j,mode,title,call,tip,a,b,c,v,why,set,who,act,prop,cast,ok,boss:false}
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
 const [set,act,prop,...arc]=storyArcs[ch];
 bosses[ch]={why:arc[0],set,act,prop,who:120+ch,arc,cast:[],id:300+ch,ch,j:25,mode,title,call,tip,ok:channels[ch][6],a:120+ch,b:ch*10,c:ch*10+1,v:0,boss:true}
}
function byID(n){return n<300?episodes[n]:bosses[n-300]}
const number=(i,n=2)=>(''+i).padStart(n,'0');
const CH=i=>'CH.'+number(i+1);
const story=(d)=>channels[d.ch];

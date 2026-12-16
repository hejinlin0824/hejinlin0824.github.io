// 晴港大亨 • deterministic turn engine. All money here is a fictitious in-game counter.
export const cast = [
  ['栗宝','#d4522e','#ffb464','赤狐'],['米团','#097c87','#51d8da','海豹'],
  ['桃桃','#b23878','#ff91af','白兔'],['小麦','#94621f','#ffd252','水獭'],
  ['豆苗','#347c4b','#a5dd68','小柴'],['胡椒','#6051a9','#ad99ff','黑猫']
];
export const maps = [
  ['晴浪湾','双店连锁，环岛通商','享受起点补给，打下第一个港口。'],
  ['落日群岛','三处渡口，抢占捷径','渡口免费。内湾跳转，不领环岛补给。'],
  ['极光港','市场易变，租金更高','每两轮换风，收租额外增加 20%。']
];
export const districts = [
  ['柑橘','#ffa55a','橘子铺','苏打亭'],['青叶','#94d486','青麦园','花房'],
  ['珊瑚','#ff897d','小鱼市','水族馆'],['海盐','#60ccdf','风帆社','海盐屋'],
  ['紫藤','#b999ed','香水坊','星空馆'],['金砂','#ffd365','贝壳店','黄金滩'],
  ['松林','#53c7a0','松果营','森林庄'],['玫瑰','#ec90b8','甜品站','玫瑰庄']
];
export const charms = {
  pilot:['领航图','指定前进 1 至 6 格','helm'],
  sail:['顺风帆','多掷一颗骰子','sail'],
  turn:['回流瓶','这次改为逆行，经过港口不领补给','turn'],
  guard:['免租券','下次遇到租金，自动免单','shield'],
  brick:['工匠证','名下一间店免费升一级','house']
};
export const winds = [
  ['平静海面','正常租金与补给'],['旅游旺季','所有租金 +40%'],['贸易季','新店购入价 −20%'],
  ['丰收季','经过港口多得 100'],['维修周','升级费用 −40%'],['淡季','所有租金 −25%']
];
const events = [
  ['灯塔投递','替守塔人带了包裹，收到 85。',85],
  ['海风市集','临时摊位赚了 125。',125],
  ['贝壳收藏家','珍珠被博物馆收购，收入 155。',155],
  ['港口维护','缴纳检修费 70。',-70],
  ['茶歇时间','请全船人喝下午茶，支出 45。',-45],
  ['修船师傅','引擎抛锚，修理费 105。',-105],
  ['海浪送礼','漂流箱中有一张道具。','card'],
  ['潮汐邮局','收到一张领航图。','pilot'],
  ['船长的托付','免费翻修最值钱的可升级店铺。','build'],
  ['捕捞节','每有一家店就多收 35。','count'],
  ['海上快线','直达前方最近的空店。如果没有空店，获得 100。','express'],
  ['逆风救援','保险社赠送一张免租券。','guard']
];
const aux = {port:'启航港',event:'漂流信',deck:'补给船',fair:'海市集',ferry:'渡口',guild:'商会',weather:'气象台'};
export function board(map=0) {
  const specials = [
    ['port','event','deck','fair','ferry','event','guild','weather'],
    ['port','ferry','deck','event','ferry','fair','ferry','guild'],
    ['port','weather','fair','event','ferry','deck','guild','weather']
  ][map];
  return Array.from({length:24},(_,i)=>{
    const j = i%3, zone = (Math.floor(i/3)*[1,3,5][map]+[0,2,1][map])%8;
    if(j===0) return {kind:specials[i/3],name:aux[specials[i/3]],i};
    const base = 130+zone*20+(j-1)*20;
    return {kind:'shop',name:districts[zone][1+j],zone,base,i,level:0,owner:-1};
  });
}
const names=Object.keys(charms);
const rollRand=s=>{let t=(s.seed+=0x6d2b79f5)>>>0;s.seed>>>=0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return ((t^t>>>14)>>>0)/4294967296};
function say(s,msg,p=s.current,fx='') {
  s.logs.push({msg,p,r:s.round,fx,id:++s.line}); if(s.logs.length>36)s.logs.shift()
}
export function init(opt) {
  if(!opt || ![2,3,4].includes(opt.count)||![0,1,2].includes(opt.map)||![10,18,26].includes(opt.rounds)
  ||!Number.isInteger(opt.seed)||opt.seed<0||opt.seed>0xffffffff||![0,1,2].includes(opt.level)
  ||!Number.isInteger(opt.humans)||opt.humans>opt.count||opt.humans<1
  ||!Number.isInteger(opt.face)||!cast[opt.face]) throw Error('配置无效');
  const seed=opt.seed>>>0;
  const s={opt,seed,plots:board(opt.map),version:1,idx:0,line:0,logs:[],current:0,actor:0,round:1,phase:'roll',weather:0,used:false,built:false,traded:false,
    boost:null,dice:[],turns:0,players:Array.from({length:opt.count},(_,i)=>({
      id:i,face:(opt.face+i)%cast.length,ai:i>=opt.humans,pos:0,money:1000,cards:['pilot',i%2?'sail':'guard'],
      out:false,rents:0,spent:0,earned:0,laps:0,wonBids:0,quests:[],usedCards:0,buys:0
    }))};
  say(s,'每人带着 1,000 枚金币启航。',-1,'start'); return s
}
export const player=(s,id=s.actor)=>s.players[id];
export const nick=(s,id=s.actor)=>cast[player(s,id).face][0];
export const shops=(s,id=s.actor)=>s.plots.filter(t=>t.owner===id);
export const price=(s,t)=>Math.round(t.base*(s.weather===2?.8:1));
export const fee=(s,t)=>Math.round(t.base*.62*(s.weather===4?.6:1));
export const worth=t=>Math.round(t.base*(1+t.level*.62));
export const resale=t=>Math.floor(worth(t)*.73);
export const chain=(s,t,id=t.owner)=>id>=0 && s.plots.some(x=>x.i!==t.i&&x.zone===t.zone&&x.owner===id);
export const score=(s,id)=>player(s,id).money+shops(s,id).reduce((v,x)=>v+worth(x),0);
export const rent=(s,t,id=t.owner)=>Math.round(t.base*[.38,.74,1.22][t.level]*(chain(s,t,id)?1.65:1)*(s.weather===1?1.4:s.weather===5?.75:1)*(s.opt.map===2?1.2:1));
export const ranking=s=>s.players.slice().sort((a,b)=>(a.out-b.out)||score(s,b.id)-score(s,a.id)||b.money-a.money||a.id-b.id);
export const tasks = [
  {title:'三店开张',desc:'同时拥有 3 间店',bonus:100,progress:(s,p)=>Math.min(3,shops(s,p.id).length),goal:3},
  {title:'连锁掌柜',desc:'集齐同色的两家店',bonus:120,progress:(s,p)=>+shops(s,p.id).some(t=>chain(s,t)),goal:1},
  {title:'环岛客',desc:'环岛 2 次',bonus:130,progress:(s,p)=>Math.min(2,p.laps),goal:2},
  {title:'地标落成',desc:'建成首个 3 级店',bonus:85,progress:(s,p)=>+shops(s,p.id).some(t=>t.level===2),goal:1}
];
function rewards(s) {
  for(const p of s.players)if(!p.out) tasks.forEach((q,i)=>{
    if(!p.quests.includes(i)&&q.progress(s,p)>=q.goal){p.quests.push(i);p.money+=q.bonus;say(s,cast[p.face][0]+' · '+q.title+' +'+q.bonus,p.id,'cash')}
  })
}
function draw(s,p=s.current,key=names[Math.floor(rollRand(s)*names.length)]) {
  const a=player(s,p);
  if(a.cards.length>=5){a.money+=75;say(s,'背包已满，道具换成 75 枚金币。',p,'cash')}
  else {a.cards.push(key);say(s,'获得「'+charms[key][0]+'」。',p,'card')}
}
function nextWind(s) {
  s.weather=(s.weather+1+Math.floor(rollRand(s)*(winds.length-1)))%winds.length;
  say(s,winds[s.weather].join(' · '),-1,'wind')
}
function next(s) {
  rewards(s);
  const id=s.current;
  let n=(id+1)%s.players.length;
  while(player(s,n).out&&n!==id) n=(n+1)%s.players.length;
  if(s.players.filter(p=>!p.out).length<2||(n<=id&&s.round>=s.opt.rounds)){
    s.phase='end';s.actor=ranking(s)[0].id;say(s,nick(s)+' 成为晴港大亨！',s.actor,'end');return
  }
  if(n<=id){
    s.round++;if((s.round-1)%(s.opt.map===2?2:3)===0)nextWind(s);
    if(s.round%4===0){for(const p of s.players)if(!p.out)draw(s,p.id)}
  }
  Object.assign(s,{current:n,actor:n,phase:'roll',traded:false,built:false,used:false,boost:null,dice:[],turns:s.turns+1})
}
function improve(s,t,cost) {
  const a=player(s);
  a.money-=cost;t.level++;say(s,t.name+' 升至 '+(t.level+1)+' 级'+(cost?'，支出 '+cost:'（免费）')+'。',a.id,'build')
}
function acquire(s,t,cost) {
  const a=player(s);
  a.money-=cost;t.owner=a.id;a.buys++;
  say(s,nick(s)+' 买下'+t.name+' −'+cost+(chain(s,t)?' · 连锁！':''),a.id,'build')
}
function sell(s,t){
  player(s).money+=resale(t);say(s,'转让'+t.name+' +'+resale(t),s.actor,'cash');t.owner=-1;t.level=0
}
function settle(s,amount,to=-1){
  const p=player(s);
  if(p.money<amount&&shops(s).length){
    s.debt={amount,to};s.phase='debt';return
  }
  const paid=Math.min(amount,p.money);
  if(to>=0){const other=player(s,to);other.money+=paid;other.rents+=paid;say(s,nick(s)+' 付给'+nick(s,to)+' 租金 '+paid,p.id,'rent')}
  p.money-=paid;p.spent+=paid;
  if(paid<amount){p.out=true;say(s,nick(s)+' 资金耗尽，退出经营。',p.id,'out')}
  delete s.debt;next(s)
}
function land(s) {
  const p=player(s),t=s.plots[p.pos];
  if(t.kind==='shop'){
    if(t.owner===-1){s.phase='buy';return}
    if(t.owner===p.id){
      if(t.level<2){s.phase='renovate';return}
      p.money+=90;say(s,t.name+' 结算营业额 +90',p.id,'cash');next(s);return
    }
    if(p.cards.includes('guard')){p.cards.splice(p.cards.indexOf('guard'),1);p.usedCards++;say(s,'免租券生效，省下 '+rent(s,t)+'。',p.id,'card');next(s);return}
    settle(s,rent(s,t),t.owner);return
  }
  if(t.kind==='port'){p.money+=65;say(s,'停靠启航港 +65',p.id,'cash');next(s);return}
  if(t.kind==='event'){
    const e=events[Math.floor(rollRand(s)*events.length)];s.event=e;s.phase='event';return
  }
  s.phase=t.kind
}
function eventEffect(s){
  const p=player(s),e=s.event; delete s.event;
  say(s,e[0]+' · '+e[1],p.id,'event');
  if(typeof e[2]==='number'){
    if(e[2]<0){settle(s,-e[2]);return}
    p.money+=e[2]
  }else if(e[2]==='count'){p.money+=35*shops(s).length}
  else if(e[2]==='card'){draw(s)}
  else if(e[2]==='build'){
    const t=shops(s).filter(x=>x.level<2).sort((a,b)=>b.base-a.base)[0];
    if(t)improve(s,t,0);else {p.money+=85;say(s,'没有可翻修店铺，领取 85。',p.id,'cash')}
  }else if(e[2]==='express'){
    for(let i=1;i<24;i++){const t=s.plots[(p.pos+i)%24];if(t.owner===-1){warp(s,t.i);return}}
    p.money+=100
  }else draw(s,s.actor,e[2]);
  next(s)
}
function warp(s,pos) {
  const p=player(s);s.move={at:s.idx,id:p.id,from:p.pos,n:(pos+24-p.pos)%24,warp:true};p.pos=pos;
  say(s,'换乘至'+s.plots[pos].name,p.id,'jump');land(s)
}
function move(s) {
  const p=player(s), die=()=>1+Math.floor(rollRand(s)*6);
  const dice=s.boost==='sail'?[die(),die()]:[typeof s.boost==='number'?s.boost:die()];
  const count=dice.reduce((a,b)=>a+b)*(s.boost==='turn'?-1:1);
  s.move={at:s.idx,id:p.id,from:p.pos,n:count,dice};
  p.pos+=count;
  if(p.pos>=24){const x=s.weather===3?340:240;p.money+=x;p.laps++;say(s,'环岛补给 +'+x,p.id,'cash');draw(s)}
  p.pos=(p.pos+24)%24;s.dice=dice;
  say(s,nick(s)+' '+(count<0?'逆行':'前进')+Math.abs(count)+' 格 · '+s.plots[p.pos].name,p.id,'move');land(s)
}
function bidCycle(s) {
  const b=s.bid,t=s.plots[b.place];
  for(let i=1;i<=s.players.length;i++){
    const id=(s.actor+i)%s.players.length,p=player(s,id);
    if(!p.out&&id!==b.leader&&!b.pass.includes(id)&&p.money>=b.price+20){s.actor=id;return}
  }
  if(b.leader>=0){s.actor=b.leader;acquire(s,t,b.price);player(s).wonBids++}
  else say(s,t.name+' 无人出价，保留空置。',-1);
  s.actor=s.current;delete s.bid;next(s)
}
// Every mutation is selected from a freshly enumerated legal set, including for remote moves.
export function actions(s) {
  const a=[],p=player(s),t=s.plots[p.pos],money=p.money;
  const put=(id,label,hint='',tone='normal',focus=-1)=>a.push({id,label,hint,tone,focus});
  const sales=()=>shops(s).forEach(x=>put('sell:'+x.i,'转让'+x.name,'回收 '+resale(x),'sell',x.i));
  switch(s.phase) {
    case 'roll':
      put('roll',typeof s.boost==='number'?'出航 '+s.boost+' 格':s.boost==='sail'?'掷双骰':s.boost==='turn'?'逆向掷骰':'掷骰出发','','go');
      if(!s.used){
        if(p.cards.includes('pilot'))for(let i=1;i<=6;i++){const j=(p.pos+i)%24;put('pilot:'+i,i+' 格',s.plots[j].name,'card',j)}
        for(const k of ['sail','turn'])if(p.cards.includes(k))put(k,charms[k][0],charms[k][1],'card');
        if(p.cards.includes('brick'))for(const x of shops(s))if(x.level<2)put('brick:'+x.i,x.name,'免费升至 '+(x.level+2)+' 级','card',x.i)
      }
      if(!s.built)for(const x of shops(s))if(x.level<2&&money>=fee(s,x))put('build:'+x.i,'升级'+x.name,'−'+fee(s,x),'build',x.i);
      sales();
      if(!s.traded)s.plots.filter(x=>x.owner>=0&&x.owner!==p.id).forEach(x=>{
        for(const ratio of [110,145,185]){const cost=Math.round(worth(x)*ratio/100);if(money>=cost)put('offer:'+x.i+':'+cost,'出价 '+cost,nick(s,x.owner)+' · '+x.name,'offer',x.i)}
      });
      break;
    case 'buy':
      if(money>=price(s,t))put('buy','买下 · '+price(s,t),'','go');
      put('pass','放入拍卖','由其他商人竞拍');break;
    case 'renovate':
      if(money>=Math.round(fee(s,t)*.7))put('renovate','翻修 · '+Math.round(fee(s,t)*.7),'','go');
      put('harvest','收取营业额 +65');break;
    case 'bid':
      put('bid','出价 '+(s.bid.price+20),'','go');
      if(money>=s.bid.price+60)put('raise','加价至 '+(s.bid.price+60));
      put('fold','放弃竞价');break;
    case 'trade':
      put('yes','接受 · +'+s.offer.cost,'','go');put('no','谢绝');break;
    case 'debt': sales();break;
    case 'event':put('open','收下漂流信','','go');break;
    case 'ferry':
      for(const i of [3,5,7]){const j=(p.pos+i)%24;if(s.plots[j].kind!=='ferry'&&money>=(s.opt.map===1?0:40)) put('warp:'+j,s.plots[j].name,'前方 '+i+' 格','normal',j)}
      put('rest','留港休整 +70');break;
    case 'deck':case 'fair':
      for(const k of (s.phase==='deck'?['pilot','sail','guard']:['brick','guard','turn']))if(s.phase==='deck'||money>=50)put('take:'+k,charms[k][0],charms[k][1]);
      put('rest','换成金币 +70');break;
    case 'guild':
      put('invest','商会分红 +'+(65+40*shops(s).length),'基础 65，每间店 +40','go');
      put('take:brick','领取工匠证','免费升级一家店');break;
    case 'weather':put('weather','更换风向','随机换风并领取 90','go');put('take:pilot','领取领航图','保留当前市场');break;
  }
  return a
}
export function step(state,action) {
  if(typeof action!=='string'||!actions(state).some(x=>x.id===action)) throw Error('动作无效');
  const s=structuredClone(state);s.idx++;
  const p=player(s),t=s.plots[p.pos], [op,x,y]=action.split(':'), target=s.plots[+x];
  switch(op){
    case 'roll':move(s);break;
    case 'pilot':case 'turn':case 'sail':case 'brick':
      p.cards.splice(p.cards.indexOf(op),1);s.used=true;p.usedCards++;
      say(s,'使用「'+charms[op][0]+'」。',p.id,'card');
      if(op==='brick')improve(s,target,0);else s.boost=op==='pilot'?Number(x):op;
      rewards(s);break;
    case 'build':improve(s,target,fee(s,target));s.built=true;rewards(s);break;
    case 'sell':sell(s,target);if(s.debt)settle(s,s.debt.amount,s.debt.to);break;
    case 'offer':
      s.offer={place:+x,cost:+y};s.traded=true;s.actor=target.owner;s.phase='trade';say(s,nick(s,p.id)+' 报价 '+y+' 收购'+target.name,p.id,'trade');break;
    case 'yes':case 'no':{
      const prop=s.plots[s.offer.place],buyer=player(s,s.current);
      if(op==='yes'){p.money+=s.offer.cost;buyer.money-=s.offer.cost;prop.owner=buyer.id;buyer.buys++}
      say(s,nick(s)+(op==='yes'?' 同意转让':' 拒绝转让')+prop.name,p.id,'trade');s.actor=s.current;s.phase='roll';delete s.offer;rewards(s);break
    }
    case 'buy':acquire(s,t,price(s,t));next(s);break;
    case 'pass':
      s.bid={leader:-1,pass:[p.id],place:p.pos,price:Math.floor(price(s,t)/40)*20-20};s.phase='bid';
      say(s,t.name+' 进入拍卖。',p.id,'price');bidCycle(s);break;
    case 'bid':case 'raise':case 'fold':
      if(op==='fold')s.bid.pass.push(p.id);
      else {s.bid.leader=p.id;s.bid.price+=op==='bid'?20:60;say(s,nick(s)+' 出价 '+s.bid.price,p.id,'price')}
      bidCycle(s);break;
    case 'harvest':p.money+=65;say(s,'收取营业额 +65',p.id,'cash');next(s);break;
    case 'renovate':improve(s,t,Math.round(fee(s,t)*.7));next(s);break;
    case 'open':eventEffect(s);break;
    case 'warp':p.money-=s.opt.map===1?0:40;warp(s,+x);break;
    case 'rest':p.money+=70;say(s,'港口补贴 +70',p.id,'cash');next(s);break;
    case 'take':if(s.phase==='fair')p.money-=50;draw(s,p.id,x);next(s);break;
    case 'invest':{const n=65+40*shops(s).length;p.money+=n;say(s,'商会分红 +'+n,p.id,'cash');next(s);break}
    case 'weather':nextWind(s);p.money+=90;say(s,'气象津贴 +90',p.id,'cash');next(s);break
  }
  return s
}
export function bot(s) {
  const p=player(s), t=s.plots[p.pos], a=actions(s),lv=s.opt.level;
  const rng=rollRand({seed:(s.seed^Math.imul(s.idx,100667))>>>0}),reserve=[320,175,115][lv];
  const choose=(id)=>a.find(x=>x.id===id);
  let cmd;
  switch(s.phase){
    case 'roll':{
      const offers=a.filter(x=>x.tone==='offer'&&chain(s,s.plots[x.focus],p.id)&&+x.id.split(':')[2]+reserve<p.money);
      const builds=a.filter(x=>x.tone==='build'&&fee(s,s.plots[x.focus])+reserve<p.money).sort((x,y)=>rent(s,s.plots[y.focus])-rent(s,s.plots[x.focus]));
      const value=x=>{const v=s.plots[x.focus];return v.owner===-1&&p.money>=price(s,v)?(chain(s,v,p.id)?475:155)+v.base/2:v.kind==='guild'?130:0};
      const targets=a.filter(x=>x.id.startsWith('pilot:')).sort((x,y)=>value(y)-value(x));
      const bricks=a.filter(x=>x.id.startsWith('brick:'));
      if(bricks.length)cmd=bricks[0];
      else if(offers.length&&lv>0&&rng<.46)cmd=offers.find(x=>+x.id.split(':')[2]>worth(s.plots[x.focus])*1.35)||offers[0];
      else if(builds.length&&rng<.52+lv*.18)cmd=builds[0];
      else if(targets.length&&value(targets[0])>=135&&(s.round<=3||lv>0||rng<.5))cmd=targets[0];
      else if(rng<.62)cmd=choose('sail')||choose('turn');
      return cmd?.id||'roll'
    }
    case 'buy':return choose('buy')&&(p.money>=price(s,t)+reserve/2||chain(s,t,p.id)||s.round===s.opt.rounds)&&(lv>0||rng<.75)?'buy':'pass';
    case 'trade':{const plot=s.plots[s.offer.place];return s.offer.cost>=worth(plot)*(chain(s,plot)?1.72:p.money<140?1:1.19+lv*.06)?'yes':'no'}
    case 'bid':{const plot=s.plots[s.bid.place];return (s.bid.price+20<=worth(plot)*(chain(s,plot,p.id)?1.45:.97)&&p.money-s.bid.price>reserve/2)?'bid':'fold'}
    case 'renovate':return choose('renovate')&&p.money>=reserve+70?'renovate':'harvest';
    case 'debt':return a.sort((x,y)=>rent(s,s.plots[x.focus])-rent(s,s.plots[y.focus]))[0].id;
    case 'deck':case 'fair':cmd=p.money>reserve&&p.cards.length<5?(choose('take:pilot')||choose('take:brick')):choose('rest');break;
    case 'ferry':cmd=a.find(x=>s.plots[x.focus]?.owner===-1&&p.money>360)||choose('rest');break;
  }
  return cmd?.id||a[0].id
}


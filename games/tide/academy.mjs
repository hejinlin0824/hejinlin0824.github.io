import {drawBoard,portrait,shopIcon} from './art.mjs?v=1.2.0';
import {step,player,price,rent,districts} from './logic.mjs';
import {first,exam,coachPrepare,learningShops,examShops,quizRest,leasePilot,examLease,bill,buyCompare,improveFirst} from './curriculum.mjs';

const path=[
  ['开店','掷骰与买铺'],['收租','看对手付租'],['选址','连锁和租金'],['升级','预算与回本'],['结业','自己做决定']
];
const indexOf={sail:0,firstBuy:0,rent:1,paid:1,compare:2,nextBuy:2,chain:2,upgrade:3,upgraded:3,exam:4,invoice:4,retry:4,done:4};
const math=new Intl.NumberFormat('zh-CN');
const n=v=>math.format(v);
const plus=v=>(v>=0?'+':'−')+n(Math.abs(v));
const portMark='../../mark.svg';
const coin='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5a10.5 10.5 0 1 0 0 21a10.5 10.5 0 1 0 0-21z" fill="#ffc449" stroke="#925422" stroke-width="2"/><path d="M12 5.2a6.8 6.8 0 1 0 0 13.6a6.8 6.8 0 1 0 0-13.6z" fill="#ffe77e" stroke="#e79220" stroke-width="1.1"/><path d="M12 8v8m-3-4h6" stroke="#a96a1c" stroke-width="1.6" stroke-linecap="round"/></svg>';
const v=()=>'<span aria-hidden="true" class="academy-check">✓</span>';
const av=id=>'<canvas data-captain="'+id+'" width="120" height="120" aria-hidden="true"></canvas>';
const pic=t=>'<canvas data-shop="'+t.i+'" width="150" height="120" aria-hidden="true"></canvas>';
const small=(t)=>t?'<small>'+t+'</small>':'';
const action=(id,text,ico='',enabled=true)=>'<button type="button" class="learnAction" data-learn="'+id+'"'+(enabled?'':' disabled')+'>'+ico+text+'</button>';
const sec=(id,text)=>'<button type="button" class="learnSecondary" data-learn="'+id+'">'+text+'</button>';
const tag=(k,note)=>'<span class="lessonChip '+k+'">'+note+'</span>';
const stat=(title,value,tone='')=>'<div class="learnStat '+tone+'"><small>'+title+'</small><b>'+value+'</b></div>';
const metrics=(...fields)=>'<div class="learnMetrics">'+fields.join('')+'</div>';
const title=(caption,name,hint='',art='')=>'<div class="lessonTitle">'+art+'<div><b>'+caption+'</b><h2 tabindex="-1" id="academy-heading">'+name+'</h2></div></div>'+(hint?'<p class="lessonHint">'+hint+'</p>':'');
const summary=(priceTag,amount,caption)=>'<div class="lessonReward"><div>'+coin+'<strong>'+priceTag+'</strong></div><span>'+caption+small(amount)+'</span></div>';
const accent=(t,color)=>t.kind==='shop'?districts[t.zone][1]:color;
function props(q,selected,testing){
  const {t,cost,unit,after,pledge,same}=q;
  const badge=testing?'':same?'连锁奖 +'+pledge:'不开连锁';
  return '<button class="offerTile" data-learn="select:'+t.i+'" aria-pressed="'+selected+'" type="button" style="--band:'+accent(t,'#a6d8dd')+'">'+
   '<span class="offerTop">'+pic(t)+'<span><b>'+t.name+'</b>'+small(districts[t.zone][0]+'街区')+'</span><i aria-hidden="true">'+(selected?'✓':'')+'</i></span>'+
   '<span class="offerRead"><span>买入 <b>−'+n(cost)+'</b></span><span>踩店租金 <b>+'+n(unit)+'</b></span></span>'+
   '<span class="offerCash">买后现金 <strong>'+n(after)+'</strong></span>'+
   (badge?'<span class="offerBand">'+badge+'</span>':'')+'</button>'
}
export function runAcademy(root,opts){
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  let world=first(),page='sail',chosen=null,closed=false,locked=false,quiet=false;
  let result=null,trainRent=0,preRent=null,up=null,pathMemo=null;
  let keyFocus=false,transient=0;
  root.dataset.stage='sail';root.classList.remove('full-map');
  root.innerHTML='<header class="academyHeader"><div><img src="'+portMark+'" alt=""><span><b>晴港新手关</b><small>新手航线</small></span></div><div><button type="button" class="learnUtility" data-learn="sound" aria-label="音效"></button><button type="button" class="learnUtility exit" data-learn="exit">跳过新手关</button></div></header>'+
    '<ol class="academyTrack" aria-label="五段练习进度">'+path.map(([label,what],i)=>'<li><span class="stepmark">'+(i+1)+'</span><span>'+label+'</span><span class="sr-learn">'+what+'</span></li>').join('')+'</ol>'+
    '<div class="academyGrid"><section class="academyBoard" aria-label="新手棋盘"><div class="academyRoster"></div><div class="academyCanvas"><button class="academyLens" type="button" data-learn="map" aria-pressed="false">看全棋盘</button><canvas width="1000" height="882" aria-hidden="true"></canvas></div></section>'+
    '<section class="academyDesk" aria-labelledby="academy-heading"></section></div><div class="sr-learn" role="status" aria-live="polite"></div>';
  const ask=root.querySelector('.academyDesk'),roster=root.querySelector('.academyRoster'),
    live=root.querySelector('[role=status]'),stageList=[...root.querySelectorAll('.academyTrack li')];
  const muteBtn=root.querySelector('[data-learn=sound]'),exitBtn=root.querySelector('[data-learn=exit]');
  const map=root.querySelector('.academyCanvas canvas');
  const board=drawBoard(map,world,i=>{if(['exam','compare'].includes(page)&&!locked&&options().includes(i))select(i)});
  const options=()=>page==='exam'?examShops:learningShops;
  const refreshAudio=()=>{const mute=opts.muted();muteBtn.textContent=mute?'音效关':'音效开';muteBtn.setAttribute('aria-label',mute?'开启音效':'关闭音效')};
  function render(active=true){
    root.dataset.stage=page;
    const i=indexOf[page],mine=player(world,0),mon=player(world,1);
    const who=(p,label)=>'<div class="academyBalance'+(world.actor===p.id?' plays':'')+'">'+av(p.face)+'<span><b>'+label+'</b>'+small(world.actor===p.id?(p.id===0?'你行动':'米团行动'):'')+'</span><strong>'+coin+n(p.money)+'</strong></div>';
    roster.innerHTML=who(mine,'我的现金')+who(mon,'米团现金');
    const shades={sail:[0,1],firstBuy:[1],rent:[1],paid:[1],compare:learningShops,nextBuy:[chosen],chain:[1,chosen],upgrade:[1],upgraded:[1],exam:[...examShops,examLease],invoice:[examLease],retry:[examLease],done:[examLease]};
    board.guide(shades[page].filter(Number.isInteger),chosen);
    for(const [j,li] of stageList.entries()){
      li.className=j<i||page==='done'?'checked':j===i?'on':'';
      if(j===i)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');
      li.querySelector('.stepmark').innerHTML=j<i||page==='done'?v():j+1;
    }
    exitBtn.textContent=page==='done'?'回游戏菜单':'跳过新手关';
    refreshAudio();
    let body='',choices='',main='';
    if(locked){
      body=title('正在走棋',quiet?'在为下一段备好棋盘…':world.actor===1?'米团出航':'棋步结算中');
      main='<div class="learnWaiting" aria-hidden="true">● ● ●</div>';
    }else if(page==='sail'){
      body=title('第 1 段 · 你行动','买下第一家店','从启航港出发，掷骰看看能到哪。',av(0))+
        '<div class="routeMini"><span>启航港</span><span aria-hidden="true">·····</span><b>沿棋盘前进</b></div>';
      main=action('sail','掷骰出发');
    }else if(page==='firstBuy'){
      const fee=price(world,world.plots[1]),rentAt=rent(world,world.plots[1],0);
      body=title('落在空店 · 你行动','橘子铺还没人买','先付买价，以后米团踩到这里就会付你租金。',pic(world.plots[1]))+
        metrics(stat('买入','−'+n(fee)),stat('踩店租金','+'+n(rentAt),'gain'),stat('买后现金',n(mine.money-fee)));
      main=action('buy','买下橘子铺 · '+n(fee));
    }else if(page==='rent'){
      body=title('第 2 段 · 米团行动','你的店开张了','米团接着走。看它踩到谁的店。',av(1))+
        metrics(stat('已拥有','橘子铺'),stat('踩店租金','+'+n(rent(world,world.plots[1])),'gain'));
      main=action('rent','让米团掷骰');
    }else if(page==='paid'){
      body=title('租金到账','米团踩到了橘子铺','只有对手停在店里才收租，不是每轮固定收入。',av(1))+
        summary('+'+trainRent,n(preRent)+' → '+n(mine.money),'付给我的租金');
      main=action('compare','看看下一家开什么');
    }else if(page==='compare'||page==='exam'){
      const testing=page==='exam';
      body=testing?title('第 5 段 · 自己做决定','买店，还要付得起租','选一家店，再到米团的小鱼市付 '+bill(world)+'。不能卖店周转。')+
        '<div class="testBill">'+pic(world.plots[examLease])+'<b>已知支出 · 下一站租金</b><strong>−'+bill(world)+'</strong></div>'
        :title('第 3 段 · 领航图','两家空店，选一家','没连锁时花房租金更高；选苏打亭能跟橘子铺配对。');
      choices='<div class="offerGrid" role="group" aria-label="并排对比两座店铺">'+buyCompare(world,options()).map(q=>props(q,chosen===q.t.i,testing)).join('')+'</div>';
      if(!testing&&chosen!==null){
        const q=buyCompare(world,[chosen])[0];
        body+='<div class="choiceNote">'+(q.same?'同色的橘子铺也会涨租：'+q.pairBefore+' → '+q.pairAfter+'。':'花房单店比未连锁的苏打亭多收 8，眼下没有连锁奖励。')+'</div>'
      }
      main=action(testing?'examBuy':'route',chosen!==null?(testing?'买下':'用领航图去')+' '+world.plots[chosen].name:'先选一家店','',chosen!==null);
    }else if(page==='nextBuy'){
      const q=buyCompare(world,[chosen])[0];
      body=title('领航抵达 · 你行动',q.t.name,'这次落点是你自己选的。',pic(q.t))+
        metrics(stat('买入','−'+q.cost),stat('每次收租','+'+q.unit,'gain'),stat('买后现金',q.after));
      main=action('nextBuy','买入 · '+q.cost);
    }else if(page==='chain'){
      body=title('选址结算',pathMemo.same?'柑橘两店连锁！':pathMemo.t.name+'已开张',pathMemo.same?'同街区配对，两家店的租金都提高 65%。':'分开投资也行，每家独立收租，但这次没有连锁。',pic(pathMemo.t))+
       (pathMemo.pledge?summary('+'+pathMemo.pledge,'橘子铺 '+pathMemo.pairBefore+' → '+pathMemo.pairAfter,'一次性连锁奖励'):
       metrics(stat('橘子铺租金','+'+rent(world,world.plots[1])),stat('花房租金','+'+rent(world,world.plots[5]),'gain')));
      main=action('upgrade','看看升级能多收多少');
    }else if(page==='upgrade'){
      const q=improveFirst(world);
      body=title('第 4 段 · 你行动','升级橘子铺','现金换来更高的租金。',pic(world.plots[1]))+
        metrics(stat('升级支出','−'+q.cost),stat('每次收租',q.unit+' → '+q.afterRent,'gain'),stat('升级后现金',q.after))+
        '<div class="choiceNote">多收 <b>'+q.more+'</b> / 次，约 <b>'+q.visits+' 次</b>就能收回升级费。</div>';
      main=action('build','升级橘子铺 · '+q.cost);
    }else if(page==='upgraded'){
      body=title('橘子铺升到 2 级','下一次，收 '+up.afterRent,'花钱开铺不难，难的是手里得有钱付下一笔。',pic(world.plots[1]))+
        metrics(stat('原租金',up.unit),stat('新租金',up.afterRent,'gain'),stat('现有现金',mine.money));
      main=action('exam','接最后一单');
    }else if(page==='invoice'){
      body=title('去下一站 · 你行动','带着 '+n(mine.money)+' 现金出发','要支付米团的租金。',pic(world.plots[examLease]))+
        metrics(stat('现在现金',mine.money),stat('租金账单','−'+bill(world)));
      main=action('pay','驶向小鱼市');
    }else if(page==='retry'){
      body=title('差一点 · 可以重来','还差 '+result.gap+' 枚才能付租','高租金只在别人踩到时到账。这一手要先留够眼下的钱。',av(0))+
        metrics(stat('手上现金',result.cash),stat('应付租金',result.bill),stat('缺口','−'+result.gap,'shortfall'));
      main=action('exam','重试最后一单');
    }else{
      body=title('航线完成 · 已拿到船票','你会做生意了！','租金已经付清，店也保住了。下一局，轮到你判断哪笔钱值得花。',av(0))+
        metrics(stat('已保住',result.name,'gain'),stat('已付租金','−'+result.bill),stat('还剩现金',result.cash,'gain'));
      main=action('play',opts.resumable()?'继续原来的人机或同屏对局':'开始正式对局')+sec('return','回游戏菜单');
    }
    ask.innerHTML='<div class="lessonStory">'+body+'</div>'+choices+'<div class="lessonFooter">'+main+'</div>';
    for(const c of root.querySelectorAll('[data-captain]'))portrait(c,Number(c.dataset.captain));
    for(const c of ask.querySelectorAll('[data-shop]'))shopIcon(c,world.plots[Number(c.dataset.shop)]);
    if(active&&!locked){
      const h=ask.querySelector('h2');live.textContent=h.textContent;
      if(keyFocus)h.focus({preventScroll:true});
    }
  }
  function setPage(next,active=true){page=next;render(active)}
  function select(i){
    if(!options().includes(i))return;
    chosen=i;render(false);
    if(keyFocus)ask.querySelector('[data-learn="select:'+i+'"]').focus({preventScroll:true})
  }
  let token=0;
  const sleep=ms=>new Promise(resolve=>{transient=setTimeout(resolve,ms)});
  async function apply(next,r,full=true){
    const ticket=token;
    const moving=next.move?.at===next.idx&&next.idx!==world.idx;
    const duration=(mq.matches||opts.gentle?.())?45:moving?(630+Math.abs(next.move.n)*92):r==='rent'?430:235;
    world=next;board.update(world,duration);
    if(full)opts.sound(moving?'roll':r);
    await sleep(duration);
    if(closed||ticket!==token)return false;
    if(full&&r&&moving)opts.sound(r);
    return true
  }
  function start(){locked=true;render(false);return true}
  function stopAt(p){locked=false;quiet=false;setPage(p)}
  async function dispatch(id){
    if(id==='sound'){opts.toggle();refreshAudio();return}
    if(id==='map'){
      const full=root.classList.toggle('full-map'),btn=root.querySelector('.academyLens');
      btn.setAttribute('aria-pressed',String(full));btn.textContent=full?'看当前码头':'看全棋盘';
      return
    }
    if(id==='exit'||id==='return'){opts.exit(page!=='done');return}
    if(id==='play'&&page==='done'){opts.play();return}
    if(locked||closed)return;
    opts.sound('tap');
    if(id.startsWith('select:')){select(+id.slice(7));return}
    if(id==='compare'){chosen=null;setPage('compare');return}
    if(id==='upgrade'){setPage('upgrade');return}
    if(id==='exam'){
      chosen=null;world=exam();board.reset(world);result=null;setPage('exam');return
    }
    let next,pageAfter,cue;
    if(id==='sail'){next=step(world,'roll');pageAfter='firstBuy'}
    if(id==='buy'){next=step(world,'buy');cue='build';pageAfter='rent'}
    if(id==='rent'){
      preRent=player(world,0).money;next=step(world,'roll');
      trainRent=player(next,0).money-preRent;cue='cash';pageAfter='paid'
    }
    if(id==='route'&&chosen!==null){
      start();if(await apply(coachPrepare(world,chosen),'card')&&await apply(step(world,'roll')))stopAt('nextBuy');
      return
    }
    if(id==='nextBuy'){
      pathMemo=buyCompare(world,[chosen])[0];
      start();
      if(!await apply(step(world,'buy'),pathMemo.pledge?'cash':'build'))return;
      quiet=true;render(false);
      if(await apply(step(world,'roll'),'roll')&&await apply(step(world,'buy'),'build'))stopAt('chain');
      return
    }
    if(id==='build'){up=improveFirst(world);next=step(world,'build:1');cue='build';pageAfter='upgraded'}
    if(id==='examBuy'&&chosen!==null){
      start();
      if(!await apply(coachPrepare(world,chosen),'card')||!await apply(step(world,'roll'))||!await apply(step(world,'buy'),'build'))return;
      quiet=true;render(false);
      if(await apply(step(world,'roll'),null,false)&&await apply(step(world,quizRest(world)),null,false))stopAt('invoice');
      return
    }
    if(id==='pay'){
      const cash=player(world,0).money,total=bill(world);
      start();
      if(!await apply(leasePilot(world),'card')||!await apply(step(world,'roll'),cash>=total?'cash':'rent'))return;
      result={name:world.plots[chosen].name,cash:player(world,0).money,bill:total,gap:Math.max(0,total-cash)};
      if(!result.gap)opts.done();
      stopAt(result.gap?'retry':'done');return
    }
    if(next&&start()&&await apply(next,cue))stopAt(pageAfter)
  }
  function onClick(e){
    const hit=e.target.closest('[data-learn]');if(!hit||!root.contains(hit))return;
    keyFocus=e.detail===0;
    void dispatch(hit.dataset.learn).catch(err=>{
      if(closed)return;
      opts.error();console.error(err)
    })
  }
  root.addEventListener('click',onClick);render(false);
  root.querySelector('h2').focus({preventScroll:true});
  return {stop(){if(closed)return;closed=true;token++;clearTimeout(transient);board.stop();root.removeEventListener('click',onClick);root.replaceChildren()}}
}


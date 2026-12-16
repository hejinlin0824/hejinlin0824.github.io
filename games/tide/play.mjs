import {init,actions,step,cast,player,maps,shops,ranking,nick,score,districts,winds,charms,tasks,chain,rent,price,fee,worth,resale} from './logic.mjs';
import {drawBoard,harbour,portrait,shopIcon} from './art.mjs?v=1.3.0';
import {runAcademy} from './academy.mjs?v=1.3.0';
import {cpuBeat,describe,periods,signed} from './beats.mjs';
import {patch} from './reconcile.mjs';
import {purchase,improvement,advice,launchTiles} from './market.mjs';
import {Wire,pin,safePin,stateTag,accept,pack,restore} from './net.mjs';
const paths={
  flag:'M5 21V3Q8 1 12 4T21 4V14Q17 17 12 14T5 14',
  dice:'M6 3H18Q21 3 21 6V18Q21 21 18 21H6Q3 21 3 18V6Q3 3 6 3M8 8H8.1M16 16H16.1M16 8H16.1M8 16H8.1M12 12H12.1',
  crew:'M2 21V18A6 6 0 0 1 14 18V21M8 10A3.5 3.5 0 1 1 8 3A3.5 3.5 0 1 1 8 10M16 3Q23 7 16 10M17 14Q22 14 22 21',
  wifi:'M2 8Q12 -1 22 8M5 12Q12 6 19 12M8 16Q12 12 16 16M12 20H12.1',
  book:'M3 4H8Q12 4 12 8V21Q12 18 8 18H3ZM21 4H16Q12 4 12 8V21Q12 18 16 18H21Z',
  cards:'M6 17L2 5L14 2L15 5M9 8L21 9L20 22L8 21ZM12 14L14 12L16 15L14 17Z',
  house:'M2 11L12 3L22 11M5 10V21H19V10M10 21V14H14V21',
  horn:'M3 9H7L13 4V20L7 15H3ZM17 9Q20 12 17 15M20 6Q25 12 20 18',
  muted:'M3 9H7L13 4V20L7 15H3ZM17 9L22 15M17 15L22 9',
  back:'M11 4L3 12L11 20M3 12H21',
  pause:'M8 4V20M16 4V20',
  sun:'M12 7A5 5 0 1 1 12 17A5 5 0 1 1 12 7M12 2V4M12 20V22M2 12H4M20 12H22M5 5L6 6M18 18L19 19M18 6L19 5M5 19L6 18',
  log:'M3 3H21V18H11L6 22V18H3ZM7 8H17M7 13H13',
  sail:'M2 17H22L19 21H6ZM10 4V14H4ZM14 2V14H21Q20 6 14 2Z',
  helm:'M12 4A8 8 0 1 1 12 20A8 8 0 1 1 12 4M12 2V22M2 12H22M5 5L19 19M19 5L5 19',
  turn:'M9 4L3 10L9 16M3 10H14Q21 10 21 18V20',
  shield:'M3 4Q12 5 12 2Q15 5 21 4Q22 18 12 22Q3 18 3 4M8 12L11 15L16 9',
  cup:'M6 3H18V9Q18 15 12 15Q6 15 6 9ZM6 5H2Q2 11 6 11M18 5H22Q22 11 18 11M12 15V20M7 21H17',
  chart:'M4 19V12H8V19ZM11 19V4H15V19ZM18 19V9H22V19Z'
};
const ico=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='dice'?2.7:2.1)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[k]+'"/></svg>';
const $=id=>document.getElementById(id), $$=(q,root=document)=>Array.from(root.querySelectorAll(q));
const face=id=>'<canvas data-face="'+id+'" width="144" height="144"></canvas>';
const pic=t=>'<canvas data-place="'+t.i+'" width="144" height="144"></canvas>';
const btn=(action,title,cl='',aria='')=>'<button type="button" class="btn '+cl+'" data-do="'+action+'"'+(aria?' aria-label="'+aria+'"':'')+'>'+title+'</button>';
const sm=t=>'<small>'+t+'</small>';
const painted=new WeakMap();
function ink(root=document){
  $$('[data-face]',root).forEach(el=>{
    const id=+el.dataset.face;if(painted.get(el)!=='face'+id){portrait(el,id);painted.set(el,'face'+id)}
  });
  $$('[data-place]',root).forEach(el=>{
    const t=s.plots[+el.dataset.place],key=t.kind+':'+t.i+':'+t.zone+':'+t.level;
    if(painted.get(el)!==key){shopIcon(el,t);painted.set(el,key)}
  });
  $$('[data-ico]',root).forEach(el=>patch(el,ico(el.dataset.ico)))
}
const memory={};
function get(k,f=null){try{return JSON.parse(localStorage.getItem('tide.v1.'+k))??memory[k]??f}catch{return memory[k]??f}}
let storageFailed=false;
function set(k,v){
  memory[k]=v;
  try{if(v===null)localStorage.removeItem('tide.v1.'+k);else localStorage.setItem('tide.v1.'+k,JSON.stringify(v))}
  catch{if(!storageFailed){storageFailed=true;toast('浏览器禁用了存档。退出页面后进度将丢失。')}}
}
let muted=get('muted',false),fast=get('fast',false),soft=get('softEffects',false),audio;
const motionMedia=matchMedia('(prefers-reduced-motion: reduce)');
document.documentElement.toggleAttribute('data-soft',soft);
const gentle=()=>soft||motionMedia.matches;
function sound(type='tap'){
  if(muted)return;
  try{
    const A=window.AudioContext||window.webkitAudioContext;audio??=new A();if(audio.state==='suspended')audio.resume();
    const t=audio.currentTime,notes=({tap:[650],roll:[240,470,285,190,360],cash:[710,945,1420],rent:[420,290,200],build:[440,554,659,880],chain:[554,659,831,1109,1319],land:[246,377],coinPay:[554,783,1046],end:[392,494,587,784,988,1175,1568],card:[520,780,1040]})[type]||[550];
    const len=type==='tap'?.065:type==='roll'?.088:.24;
    notes.forEach((hz,i)=>{
      const o=audio.createOscillator(),g=audio.createGain(),when=t+i*(type==='roll'?.074:type==='end'?.126:.077);
      o.type=type==='roll'?'triangle':'sine';o.frequency.setValueAtTime(hz,when);o.frequency.exponentialRampToValueAtTime(hz*(type==='roll'?.42:1.006),when+len);
      g.gain.setValueAtTime(.001,when);g.gain.exponentialRampToValueAtTime(type==='roll'?.11:.055,when+.009);g.gain.exponentialRampToValueAtTime(.0001,when+len);
      o.connect(g);g.connect(audio.destination);o.start(when);o.stop(when+len+.01)
    })
  }catch{}
}
let s=null,scene=null,board=null,record=null,mode='',draft={},atSea=false,busy=false,wait=false,net=null,role=-1,room='',resumeNet=false,kind='',panel='',pending=null,lastMove=0;
let timer,aiTimer,tipTimer,lock=false,academy=null,flight=null,receipt=null,held=null;
let pulseAnimations=[],cashTimer=0;
function clearMoney(){
  clearTimeout(cashTimer);
  for(const a of pulseAnimations)a.cancel();pulseAnimations=[];
  $('fx').replaceChildren();
  $$('[data-fx-delta]',$('roster')).forEach(e=>{e.removeAttribute('data-fx-delta');e.removeAttribute('data-fx-tone')})
}
function cashMotion(deltas,flow){
  clearMoney();
  for(const d of deltas){
    const wallet=$('roster').querySelector('[data-do="profile:'+d.id+'"]');
    if(wallet){wallet.dataset.fxDelta=signed(d.amount);wallet.dataset.fxTone=d.amount>=0?'receive':'pay'}
  }
  cashTimer=setTimeout(clearMoney,fast?850:1320);
  if(!flow||gentle()||typeof Element.prototype.animate!=='function')return;
  const a=$('roster').querySelector('[data-do="profile:'+flow.from+'"]'),
    b=$('roster').querySelector('[data-do="profile:'+flow.to+'"]'),layer=$('fx');
  if(!a||!b)return;
  const x=a.getBoundingClientRect(),y=b.getBoundingClientRect(),z=layer.getBoundingClientRect();
  const p=x.left+x.width*.56-z.left,q=x.top+x.height*.52-z.top,dx=y.left+y.width*.58-z.left-p,dy=y.top+y.height*.52-z.top-q;
  const bend=Math.min(44,Math.abs(dx)*.14+12);
  for(let k=0;k<(fast?3:5);k++){
    const c=document.createElement('span');c.className='flightCoin';c.textContent='·';c.style.left=p+'px';c.style.top=q+'px';
    layer.append(c);
    const move=c.animate([
      {transform:'translate(-50%,-50%) scale(.5)',opacity:0},
      {transform:'translate('+(.34*dx)+'px,'+(.22*dy-bend-k*3)+'px) scale(1)',opacity:1,offset:.33},
      {transform:'translate('+(.77*dx)+'px,'+(.72*dy-bend*.42)+'px) scale(.83)',opacity:1,offset:.71},
      {transform:'translate('+dx+'px,'+dy+'px) scale(.3)',opacity:0}
    ],{duration:fast?460:650,delay:k*(fast?30:57),fill:'both',easing:'linear'});
    pulseAnimations.push(move);
    move.onfinish=()=>{c.remove();pulseAnimations=pulseAnimations.filter(a=>a!==move)}
  }
}
const receiptIcons={buy:'house',chain:'flag',build:'chart',rent:'cards',cash:'cup',bid:'flag',trade:'crew'};
function paintReceipt(){
  const root=$('receipt'),r=receipt;
  root.hidden=!r;
  if(!r)return;
  // Keep the last result legible until another decision replaces it.
  patch(root,'<aside class="moveReceipt tone-'+r.kind+'" data-slot="receipt-'+r.idx+'">'+
    '<div class="receiptMark">'+ico(receiptIcons[r.kind])+'</div>'+
    '<div class="receiptWords"><strong>'+r.title+'</strong><small>'+r.detail+'</small></div><b class="receiptTag">'+r.tag+'</b>'+
    (r.row?'<div class="receiptFacts">'+r.row.map(([k,v])=>'<span>'+k+' <b>'+v+'</b></span>').join('<i aria-hidden="true">→</i>')+'</div>':'')+
    '</aside>')
}
function focusCue(bet){
  const node=$('actionNotice');
  if(node.textContent!==bet)node.textContent=bet
}
function postLesson(){
  const save=!!get('save'),seen=get('lesson')!==null,legacy=save||!!get('hosting')||get('face')!==null||!!get('stats')?.games;
  const headline=!seen&&!legacy?'玩一遍新手关':'重玩新手关';
  const button=$('training');
  button.innerHTML='<button class="mode trainingEntry '+(!seen&&!legacy?'yellow':'replay')+'" data-do="train">'+
    '<i class="learnSeal">'+ico('helm')+'</i><span>'+headline+sm('上船实操 · 约 2–4 分钟')+'</span><b>›</b></button>'+
    (!seen&&!legacy?'<button class="practiceSkip" data-do="skipTraining">先不学，直接选模式</button>':'');
}
function launchLesson(){
  if(atSea||academy)return;
  hide();scene?.stop();scene=null;
  $('title').hidden=true;$('academy').hidden=false;window.scrollTo(0,0);
  const backToTitle=skip=>{
    if(skip&&get('lesson')!=='done')set('lesson','skipped');
    academy?.stop();academy=null;$('academy').hidden=true;back()
  };
  const resumable=()=>{
    const rec=get('save');
    return rec&&['solo','daily','local'].includes(rec.mode)
  };
  academy=runAcademy($('academy'),{
    muted:()=>muted,gentle,toggle:()=>{muted=!muted;set('muted',muted);if(!muted)sound('cash')},sound,resumable,
    exit:backToTitle,done:()=>set('lesson','done'),
    error(){backToTitle(false);toast('练习中断，可从菜单重新开始。正式存档没有改动。')},
    play(){
      backToTitle(false);
      if(resumable()){try{begin(get('save'));return}catch{}}
      mode='solo';draft=defaultOpt();requestStart()
    }
  })
}
const popup=$('pop');
const levels=['轻松','标准','老练'];
const dateKey=()=>{let d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
const defaultOpt=()=>({map:0,face:get('face',0),count:3,level:1,rounds:10,seed:seed(),humans:1});
const stats=()=>get('stats',{games:0,wins:0,max:0,daily:0,badges:[],today:null});
const trophies=[
 ['初来乍到','完成第一场对局',()=>true],
 ['晴港首富','战胜所有对手',(p,won)=>won],
 ['连锁大师','集齐 3 对同色店',p=>shops(s,p.id).filter(t=>chain(s,t)).length>=6],
 ['寸土寸金','一局收取 1,000 租金',p=>p.rents>=1000],
 ['拍卖常客','一局竞得 3 家店',p=>p.wonBids>=3],
 ['满帆归港','一局环岛 3 次',p=>p.laps>=3],
 ['多面手','集齐本局的 4 项委托',p=>p.quests.length===4],
 ['航海专家','战胜老练电脑',(p,w)=>w&&s.opt.level===2&&s.opt.humans===1],
 ['今日头名','赢得每日挑战',(p,w)=>w&&mode==='daily']
];
function toast(text){
  const f=$('flash');clearTimeout(tipTimer);f.textContent=text;f.style.display='block';tipTimer=setTimeout(()=>f.style.display='none',2600)
}
function sheet(k,title,inside,required=false){
  panel=k;lock=required;
  popup.innerHTML='<div class="head"><h2>'+title+'</h2>'+(required?'':'<button aria-label="关闭" data-do="close">×</button>')+'</div><div class="inside">'+inside+'</div>';
  ink(popup);if(!popup.open)popup.showModal();popup.scrollTop=0
}
function hide(){
  const k=panel;panel='';lock=false;if(popup.open)popup.close();
  if(k==='online'&&!atSea){net?.close();net=null;role=-1;resumeNet=false}
  if(!atSea)scene?.setMap(0);
  schedule()
}
popup.addEventListener('cancel',e=>{e.preventDefault();if(!lock)hide()});
popup.addEventListener('click',e=>{const r=popup.getBoundingClientRect();if(!lock&&(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom))hide()});
function soundButton(){for(const el of $$('[data-do="sound"]')){const label=muted?'开启音效':'关闭音效';if(el.getAttribute('aria-label')!==label){patch(el,ico(muted?'muted':'horn'));el.ariaLabel=label}}}
function modeName(k){return ({solo:'人机',local:'同屏',online:'好友联机',daily:'每日挑战'})[k]}
function back(){
  clearTimeout(timer);clearTimeout(aiTimer);clearTimeout(lastMove);atSea=false;flight=receipt=held=null;clearMoney();paintReceipt();focusCue('');busy=wait=false;role=-1;net?.close();net=null;record=null;
  board?.stop();board=null;s=null;room='';pending=null;q=[];panel='';hide();$('play').hidden=true;$('title').hidden=false;
  if(!scene)scene=harbour($('harbour'));
  const last=get('save');
  $('resume').innerHTML=last?'<button class="mode" data-do="resume">'+ico('sail')+'<span>继续航程'+sm(modeName(last.mode)+' · '+maps[last.settings?.map]?.[0]+' · 第 '+Number(last.round)+' 轮')+'</span><b>›</b></button>':'';
  postLesson();
  const d=dateKey(),m=stats();

  document.querySelector('.daily').innerHTML=ico('cup')+' 每日挑战 · '+maps[d%3][0]+(m.today===d?'（已夺冠）':' ›');
  soundButton();window.scrollTo(0,0)
}
function choose(k,values,labels){return '<div class="choice">'+values.map((v,i)=>'<button class="'+(draft[k]===v?'checked':'')+'" data-do="opt:'+k+':'+v+'">'+labels[i]+'</button>').join('')+'</div>'}
function setup(m,again=false){
  mode=m;if(!again)draft=defaultOpt();
  const daily=mode==='daily',local=mode==='local';
  if(daily){const d=dateKey();Object.assign(draft,{seed:d,map:d%3,level:2,rounds:18,count:4,humans:1,face:0})}
  if(local)draft.humans=draft.count;
  if(mode==='online')Object.assign(draft,{humans:2,count:2});
  scene?.setMap(draft.map);
  const old=popup.scrollTop;
  const menu=daily?'<div class="callout">今日固定航线 · '+maps[draft.map][0]+'<br>18 轮，挑战 3 位老练电脑。今天每次开局都从同一组随机数开始。</div>':
    '<h3>船长形象</h3><div class="choice faces">'+cast.map((x,id)=>'<button class="'+(draft.face===id?'checked':'')+'" data-do="opt:face:'+id+'">'+face(id)+x[0]+'</button>').join('')+'</div>'+
    '<h3>地图</h3>'+choose('map',[0,1,2],maps.map(x=>x[0]))+'<p>'+maps[draft.map][1]+'。'+maps[draft.map][2]+'</p>'+
    (mode==='online'?'':'<h3>'+ (local?'同屏人数':'电脑对手')+'</h3>'+choose('count',[2,3,4],local?['2 人','3 人','4 人']:['1 位','2 位','3 位']))+
    (mode==='solo'?'<h3>电脑难度</h3>'+choose('level',[0,1,2],levels):'')+
    '<h3>航程</h3>'+choose('rounds',[10,18,26],['10 轮','18 轮','26 轮']);
  sheet('setup',daily?'每日挑战':modeName(mode)+' · 开局设置',menu+'<div class="stack">'+btn('start',mode==='online'?'下一步 · 创建房间':'启航','yellow go')+'</div>');
  if(again)popup.scrollTop=old
}
function requestStart(){
  if(mode==='online'){openOnline(false,true);return}
  if(get('save')){sheet('confirm','另开一局？','<p>新游戏会替换正在保存的本地航程。成就和纪录不受影响。</p><div class="stack">'+btn('new','确认开新局','yellow')+btn('resume','继续原局')+'</div>');return}
  begin()
}
function begin(rec=null) {
  if(rec)mode=rec.mode;
  record=rec||{v:1,mode,settings:{...draft},moves:[],round:1};
  s=restore(record,mode==='online');
  if(!rec)set('face',s.opt.face); atSea=true;panel='';hide();scene?.stop();scene=null;
  $('title').hidden=true;$('play').hidden=false;flight=receipt=held=null;clearMoney();paintReceipt();board?.stop();board=drawBoard($('board'),s,i=>{if(!busy)place(i)});board.update(s);
  busy=wait=false;storeGame();show();schedule();window.scrollTo(0,0)
}
function recordFinish(){
  const m=stats(),p=player(s,seat()),won=ranking(s)[0].id===p.id;
  if(mode==='local')return;
  m.games++;if(won)m.wins++;m.max=Math.max(m.max,score(s,p.id));
  if(mode==='daily'&&won&&m.today!==s.opt.seed){m.daily++;m.today=s.opt.seed}
  record.new=[];
  trophies.forEach(([name,desc,test],i)=>{if(!m.badges.includes(i)&&test(p,won)){m.badges.push(i);record.new.push(name)}});
  set('stats',m)
}
function storeGame(){
  record.round=s.round;
  if(s.phase==='end'&&!record.finished){recordFinish();record.finished=true}
  if(mode==='online'&&role!==0)return;
  set(mode==='online'?'hosting':'save',s.phase==='end'?null:record)
}
function seat(){return mode==='online'?role:mode==='local'?s.actor:0}
const mine=()=>s&&s.actor===seat()&&!player(s).ai&&s.phase!=='end';
const allowed=()=>mine()&&!busy&&!wait&&(mode!=='online'||net?.up);
const issue=(id,label,tone='')=>btn('do:'+id,label,tone);
function available(id){return actions(s).find(a=>a.id===id)}
function order(id){
  if(!allowed()||!available(id))return;
  if(mode==='online'&&role===1){
    wait=true;hide();show();if(!net.send(pack(s,id)))disconnected();return
  }
  execute(id)
}
function execute(id,planned=null){
  const before=s;let updated;
  try{updated=planned?planned.after:step(s,id)}catch{return}
  if(planned&&mode==='online')return;    // Room actions always remain exactly one wire command.
  if(role===0&&mode==='online'&&!net?.send(pack(before,id))){disconnected();return}
  const cmds=planned?planned.cmds:[id],meta=describe(before,updated,cmds),cpu=!!before.players[before.actor].ai;
  const pace=periods(meta,fast,gentle(),cpu);
  wait=false;busy=true;held=null;record.moves.push(...cmds);s=updated;
  const visual={...meta,before};
  if(panel!=='lost')hide();storeGame();
  flight=visual;
  // When switching from final action in one turn to the next, keep the old receipt
  // on screen until an intentional new result replaces it. No fade between phases.
  if(meta.moved){receipt=null;paintReceipt();sound('roll')}
  clearMoney();show();
  board.update(s,pace.flight,{moved:meta.moved,tag:meta.r,upgrades:meta.upgrades,prev:before,quiet:true});
  clearTimeout(timer);timer=setTimeout(()=>{
    if(!atSea)return;
    flight=null;
    receipt=meta.r;
    paintReceipt();
    show();
    if(meta.cash.length)cashMotion(meta.cash,meta.r?.transfer);
    if(meta.r){
      const speak=meta.r.transfer?meta.r.title+'，'+meta.r.detail+' '+meta.r.tag:meta.r.title+'；'+meta.r.tag;
      focusCue(speak);
      sound(({rent:'coinPay',chain:'chain',buy:'build',build:'build',cash:'cash'})[meta.r.kind]||'tap')
    }else if(meta.moved){
      focusCue(meta.who+'到达'+meta.landing?.name);sound('land')
    }
    function resume(){
      clearTimeout(timer);held=null;busy=false;if(!atSea)return;
      // The committed replay/GitHub Pages wire envelope is untouched by these holds.
      if(s.phase==='end'){sound('end');summary();return}
      if(mode==='local'&&before.actor!==s.actor){passDevice();return}
      while(q.length&&!busy)receive(q.shift());
      schedule()
    }
    if(pace.rest){held=resume;timer=setTimeout(resume,pace.rest)}
    else resume()
  },pace.flight)
}
function schedule(){
  clearTimeout(aiTimer);
  if(!s||!atSea||busy||wait||popup.open||s.phase==='end'||!player(s).ai||document.hidden)return;
  const who=s.actor,from=s.idx,delay=s.phase==='roll'?(fast?260:520):(fast?160:315);
  aiTimer=setTimeout(()=>{
    if(!s||s.idx!==from||s.actor!==who||!atSea||popup.open||busy||document.hidden)return;
    const frame=cpuBeat(s);if(frame?.cmds.length)execute(frame.cmds[0],frame)
  },delay)
}
document.addEventListener('visibilitychange',schedule);
function passDevice(){sheet('pass','轮到下一位','<div class="row">'+face(player(s).face)+'<div><strong>把设备交给'+nick(s)+'</strong>'+sm(s.phase==='trade'?'等待答复收购报价':s.phase==='bid'?'正在竞拍店铺':'准备出航')+'</div></div><div class="stack">'+btn('close','我是'+nick(s)+' · 继续','yellow')+'</div>',true)}
function show(){
  // Use the pre-action state for balances until the visibly moving piece has arrived.
  const view=flight?.before||s,a=player(view),myTurn=!flight&&mine();
  const mark=flight?(flight.moved?flight.who+'出航':flight.who+'出招'):s.phase==='end'?'已结束':wait?'同步棋步中':myTurn?'你行动':a.ai?nick(view)+'在想':nick(view)+'行动';
  const mute=muted?'开启音效':'关闭音效';
  patch($('bar'),'<div><button data-do="menu" aria-label="对局菜单">'+ico('pause')+'<span class="hide">菜单</span></button>'+
    '<div class="round"><em>'+view.round+'</em> / '+view.opt.rounds+' 轮 '+sm(maps[view.opt.map][0]+' · '+modeName(mode))+'</div>'+
    '<span class="acting'+(myTurn?' isMine':'')+'">'+mark+'</span></div>'+
    '<div><button aria-label="市场风向 · '+winds[view.weather][0]+'" data-do="weather">'+ico('sun')+'<span class="windLabel">'+winds[view.weather][0]+'</span></button><button data-do="fast" aria-label="动画速度" title="'+(fast?'迅捷节奏':'标准节奏')+'">'+(fast?'2×':'1×')+'</button><button data-do="sound" aria-label="'+mute+'">'+ico(muted?'muted':'horn')+'</button></div>');
  if($('roster').style.getPropertyValue('--count')!==String(view.players.length))$('roster').style.setProperty('--count',view.players.length);
  let roster=view.players.map(p=>{
    const [name,deep,pale]=cast[p.face],you=mode!=='local'&&p.id===seat();
    return '<button class="person '+(p.id===a.id?'current':'')+(p.out?' out':'')+'" data-do="profile:'+p.id+'" style="--deep:'+deep+';--pale:'+pale+'">'+face(p.face)+'<span><b>'+name+'<i>'+(p.ai?'电脑':you?'我':'P'+(p.id+1))+'</i></b>'+(p.out?'出局':'<em></em>'+p.money)+'</span></button>'
  }).join('');
  if(view.players.length===3){
    const first=ranking(view)[0],equal=ranking(view).every(w=>score(view,w.id)===score(view,first.id));
    roster+='<button class="topscore" data-do="log">'+ico('cup')+'<span>'+(equal?'总资产持平':nick(view,first.id)+'领先')+sm('总资产 '+score(view,first.id))+'</span></button>'
  }
  patch($('roster'),roster);ink($('roster'));
  turn();
  const last=view.logs.at(-1);
  patch($('feed'),ico('log')+'<span>'+last.msg+'</span><b>›</b>');
  const p=player(view,seat());patch($('dock'),[['bag','cards','道具','<i>'+p.cards.length+'</i>'],['assets','house','资产',''],['tasks','flag','委托',''],['log','book','记录','']].map(([k,i,l,x])=>'<button data-do="'+k+'">'+ico(i)+l+x+'</button>').join(''))
}
function forecast(){
  const p=player(s,s.current),me=player(s,seat()),known=s.phase==='roll'&&typeof s.boost==='number',dir=s.phase==='roll'&&s.boost==='turn'?-1:1;
  const dist=s.phase==='roll'&&s.boost==='sail'?2:1;
  const cells=Array.from({length:6},(_,i)=>{
    const n=i+dist,t=s.plots[(p.pos+n*dir+24)%24];
    const priceTag=t.kind!=='shop'?'奇遇':t.owner<0?'买 '+price(s,t):t.owner===p.id?'自家':'租 '+rent(s,t);
    return '<button style="--band:'+(t.kind==='shop'?districts[t.zone][1]:'#9ddcf5')+'" class="stop'+(known&&n===s.boost?' chosen':'')+'" data-do="place:'+t.i+'" aria-label="'+nick(s,p.id)+(dir<0?'后退':'前进')+n+' 格 '+t.name+' '+priceTag+'"><i>'+n+'</i>'+t.name+sm(priceTag)+'</button>'
  }).join('');
  const stats='<button class="mydata" data-do="profile:'+me.id+'"><span>总资产 <b>'+score(s,me.id)+'</b></span><span>店铺 <b>'+shops(s,me.id).length+'</b></span><span>收租 <b>'+me.rents+'</b></span></button>';
  const route='<div class="course">'+cells+'</div>';
  patch($('mapInfo'),stats+route);
  return '<div class="compactStats">'+stats+'</div><div class="routeBox"><p>'+nick(s,p.id)+(dir<0?' · 逆向':' · 顺行')+'航线'+(dist===2?' · 前 6 个落点':'')+'</p>'+route+'</div>'
}
const amount=v=>v.toLocaleString('zh-CN');
const tiny=(parts,risky)=>'<div class="briefDeal">'+parts.map(([k,v],i)=>'<div'+(i===2&&risky?' class="cashRisk"':'')+'><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>';
function deal(q,includeCaption=true){
  const after=q.affordable===false?'买不起':amount(q.after);
  return tiny([['买入价',amount(q.cost)],['每次收租','+'+amount(q.unit)],['买后现金',after]],q.affordable===false||(!q.guard&&q.after<q.possible.amount))+
  (includeCaption?'<p class="dealHint">'+advice(q)+(q.affordable&&q.visits>0?' <small>约 '+q.visits+' 次收租覆盖买价。</small>':'')+'</p>':'')
}
function compareSeats(i=-1){
  const actor=player(s,seat()),pos=actor.pos,current=s.plots[i],candidates=new Set();
  if(current?.kind==='shop'){
    candidates.add(i);const pair=s.plots.find(t=>t.kind==='shop'&&t.i!==i&&t.zone===current.zone);
    if(pair)candidates.add(pair.i)
  }
  for(const t of launchTiles(s,pos))if(t.kind==='shop')candidates.add(t.i);
  if(!candidates.size)return;
  const info=[...candidates].slice(0,6).map(idx=>{
    const t=s.plots[idx],empty=t.owner===-1,own=t.owner===actor.id;
    const description=empty?'售价 '+price(s,t)+' · 租金 '+rent(s,t,actor.id):own?'自家店 · 租金 '+rent(s,t):'对手店 · 须付 '+rent(s,t);
    return '<button class="'+(idx===i?'checked':'')+'" data-do="place:'+idx+'" style="--band:'+districts[t.zone][1]+'"><b>'+t.name+'</b>'+sm(description)+
      (empty?sm('买后现金 '+(actor.money>=price(s,t)?purchase(s,t,actor.id).after:'不足')):'')+'</button>'
  }).join('');
  sheet('compare','附近店铺对比','<p>翻看前方最多 6 格内的商铺。买店看剩下的钱、收租和同色机会。</p><div class="stockCompare">'+info+'</div>');
}
function turn(){
  const p=player(s),here=s.plots[p.pos],t=s.plots[s.offer?.place??s.bid?.place??p.pos],who=nick(s);
  if(flight){
    const m=flight,name=m.who,p=player(m.before,m.actor);
    const buyHex=m.moved?m.landing?.name:m.r?.detail||'操作确认中';
    const title=m.moved?(m.m?.warp?'换乘':'掷骰出航'):(m.r?.title||'棋步确认');
    const action=m.moved?(m.fuel?m.fuel+' · ':'')+(m.m?.warp?'驶向':(m.dice?m.dice+' 点 · ':'驶向'))+buyHex:'等待结算';
    $('turn').classList.remove('choiceTurn');
    patch($('turn'),'<div class="turnbox" data-slot="turn-shell"><div class="turnhead" data-slot="lead">'+face(p.face)+'<div><b class="waitingFor">'+name+' · 正在出招</b><h2>'+title+'</h2></div></div><p data-slot="detail" class="sub">'+action+'</p>'+
      '<div class="answers" data-slot="answers"><div class="cpu-step">棋步进行中</div></div></div>');
    ink($('turn'));return
  }
  const actionsHere=actions(s), yes=mine(),opts=s.opt;
  let title='',detail='',decision='',near=player(s,seat()).pos,pre=who+(yes?' · 你行动':p.ai?' · 电脑':' · 好友'),img=face(p.face);
  let buttons=actionsHere.map(a=>issue(a.id,a.label+(a.hint&&s.phase!=='buy'?sm(a.hint):''),a.tone==='go'?'yellow go':'')).join('');
  switch(s.phase){
    case 'roll':
      title=s.boost?'已装备 '+(typeof s.boost==='number'?'领航图':charms[s.boost][0]):(yes?'准备出航':who+' 的回合');
      detail=s.boost?'已选航法，出航就会生效。':s.turns<opts.count?'落在空店能买。想自己挑落点，先用道具里的领航图。':'掷骰前还可升级、买卖店铺或使用道具。';
      buttons=issue('roll',ico('dice')+actionsHere[0].label,'yellow go');break;
    case 'buy':
      title='空店 · '+t.name;img=pic(t);pre=who+(yes?' · 你选买或拍卖':' · 选买或拍卖');near=t.i;
      decision=deal(purchase(s,t,p.id));break;
    case 'bid':
      title='竞拍 · '+t.name;img=pic(t);pre='轮到 '+who+' 出价';
      detail='估值 '+worth(t)+' · '+(s.bid.leader<0?'起拍价 '+(s.bid.price+20):nick(s,s.bid.leader)+' 领先：'+s.bid.price);break;
    case 'trade':title=nick(s,s.current)+' 想收购'+t.name;img=pic(t);pre=who+' · 收到报价';detail='估值 '+worth(t)+'，原租金 '+rent(s,t)+'。'+(chain(s,t)?'卖出会失去连锁。':'成交后立即转让。');break;
    case 'debt':title='需支付 '+s.debt.amount;detail='还差 '+(s.debt.amount-p.money)+'。选择要转让的店铺，现金不足会继续结算。';buttons=btn('assets','选择转让店铺','yellow');break;
    case 'renovate':{
      title=t.name+' · 自家店';img=pic(t);const q=improvement(s,t,p.id,Math.round(fee(s,t)*.7));
      detail=q&&q.after>=0?'回到自家店，七折升级，或领取 65。':'升级现金不足，可以领取 65。';
      if(q&&q.after>=0)decision=tiny([['升级费',amount(q.cost)],['每次收租',q.unit+'→'+q.afterRent],['升级后现金',amount(q.after)]],q.after<q.possible.amount&&!q.guard);
      break
    }
    case 'event':title=s.event[0];detail=s.event[1];img=pic(here);break;
    case 'ferry':title='搭乘快艇';img=pic(here);detail=(opts.map===1?'免费换乘':'船票 40')+'，不领环岛补给。';break;
    case 'guild':title='商会分红';img=pic(here);detail='领现金，还是选择一张免费升级卡？';break;
    case 'weather':title='气象台';img=pic(here);detail='当前：'+winds[s.weather].join(' · ');break;
    case 'fair':title='海上集市';img=pic(here);detail='花 50 任选一张道具，或直接拿钱。';break;
    case 'deck':title='补给船抵达';img=pic(here);detail='任选一件补给，满 5 张自动兑换 75。';break;
    case 'end':title=nick(s,s.actor)+' 夺冠！';detail='本局已结束，查看最终资产与排名。';buttons=btn('summary','查看结算','yellow');pre='航程结束';break;
  }
  if(s.phase!=='end'&&(!yes||wait)){
    const stage=wait?'等待房主确认':p.ai?(s.phase==='buy'?'已停靠 · 看店中':s.phase==='roll'?'思考下一步':'盘算下一手'):'等待好友行动';
    buttons='<div class="cpu-step">'+stage+'</div>';
    if(!yes&&s.phase==='roll')detail=nick(s)+' 停在'+t.name+'。你可以查看资产和记录。'
  }
  $('turn').classList.toggle('choiceTurn',!!decision);
  const me=player(s,seat()),check=s.phase!=='end'?'<div class="lineNote"><span>可用现金 <b>'+amount(me.money)+'</b></span>'+
    '<button type="button" class="micro" data-do="compare:'+near+'">对比铺位</button></div>':'';
  patch($('turn'),'<div class="turnbox" data-slot="turn-shell"><div class="turnhead" data-slot="lead">'+img+'<div><b class="'+(yes?'actNow':'waitingFor')+'"><i class="turnDot" aria-hidden="true"></i>'+pre+'</b><h2>'+title+'</h2></div></div>'+
    (detail?'<p data-slot="detail" class="sub">'+detail+'</p>':'')+decision+'<div class="answers" data-slot="answers">'+buttons+'</div>'+check+forecast()+'</div>');
  ink($('turn'))
}

function bag(){
  const p=player(s,seat()),ok=allowed()&&s.phase==='roll'&&!s.used;
  sheet('bag','船长的道具　'+p.cards.length+'/5','<p>'+(s.used&&mine()?'本回合已使用道具。':'每回合掷骰前可主动用一张。免租券自动生效。')+'每逢第 4、8、12… 轮全员补给。</p>'+
    (p.cards.length?[...new Set(p.cards)].map(k=>{
      const [name,desc,symbol]=charms[k];
      const ready=ok&&(k!=='brick'||shops(s,p.id).some(t=>t.level<2));
      return '<div class="row">'+ico(symbol)+'<div><strong>'+name+' ×'+p.cards.filter(j=>j===k).length+'</strong>'+sm(desc)+'</div>'+
        (k==='guard'?'<b>自动</b>':ready?btn('use:'+k,'使用','yellow','使用'+name):sm(k==='brick'&&ok?'暂无目标':'待命'))+'</div>'
    }).join(''):'<div class="callout">经过启航港、补给船或海市集，可以补充道具。</div>'))
}
function use(k){
  if(k==='pilot'){
    sheet('card','领航图 · 指定点数','<p>选择后将消耗道具，再按出航即可移动。</p><div class="grid">'+actions(s).filter(a=>a.id.startsWith('pilot:')).map(a=>{
      const t=s.plots[a.focus],text=t.owner===-1?'售价 '+price(s,t):t.owner>=0?t.owner===s.actor?'自家店':'租金 '+rent(s,t):'特殊格';
      return '<button data-do="do:'+a.id+'"><b>'+a.label+'</b>'+a.hint+sm(text)+'</button>'
    }).join('')+'</div>');return
  }
  if(k==='brick'){sheet('card','工匠证 · 选择店铺',actions(s).filter(a=>a.id.startsWith('brick:')).map(a=>'<div class="row">'+pic(s.plots[a.focus])+'<div><b>'+a.label+'</b>'+sm(a.hint)+'</div>'+issue(a.id,'免费升级','yellow')+'</div>').join(''));return}
  order(k)
}
function profile(id){
  const p=player(s,id);
  sheet('profile',nick(s,id)+'的账本','<div class="row">'+face(p.face)+'<div><b>'+cast[p.face][3]+' · '+(p.out?'已出局':s.plots[p.pos].name)+'</b>'+sm('环岛 '+p.laps+' 次 · 竞拍成功 '+p.wonBids+' 次')+'</div></div><div class="grid">'+[['总资产',score(s,id)],['现金',p.money],['收租',p.rents]].map(([k,v])=>'<span class="metric">'+k+'<b>'+v+'</b></span>').join('')+'</div>'+propList(shops(s,id)))
}
function propList(list){
  return list.map(t=>'<div class="row">'+pic(t)+'<div><b>'+t.name+'</b> '+(chain(s,t)?'连锁':'')+sm(t.owner<0?'空置 · 售价 '+price(s,t):nick(s,t.owner)+' · '+(t.level+1)+' 级 · 租金 '+rent(s,t))+'</div>'+
    (s.phase==='debt'&&mine()&&t.owner===s.actor?btn('sell:'+t.i,'转让 +'+resale(t),'yellow'):btn('place:'+t.i,'详情'))+'</div>').join('')||'<div class="callout">暂无商铺。把船停到彩色小店，或参与拍卖。</div>'
}
function assets(all=false){
  const id=seat(),list=shops(s,id),debt=s.phase==='debt'&&mine();
  sheet('assets',debt?'转让店铺 · 偿还欠款':'资产与收购',debt?'<p>还差 '+(s.debt.amount-player(s).money)+'，转让后自动结算。</p>'+propList(list):
    '<div class="tabbar"><button data-do="assets" class="'+(!all?'checked':'')+'">我的店 · '+list.length+'</button><button data-do="all" class="'+(all?'checked':'')+'">全岛商铺</button></div><p>总资产 '+score(s,id)+' · 现金 '+player(s,id).money+'。每回合掷骰前可升级一家店、发起一次收购。</p>'+propList(all?s.plots.filter(t=>t.kind==='shop'):list))
}
const expl={event:'抽到一封漂流信，触发随机事件。',port:'顺行经过领 240 和一张道具；停在此处额外领 65。逆行或换乘不算经过。',fair:'用 50 购买工匠证、免租券或回流瓶，也可以选现金。',guild:'分红随店铺数量上升，也能改领工匠证。',weather:'改换市场风向并领钱，或领取领航图。',ferry:'花 40 搭船到前方其他地块，落日群岛免费。',deck:'免费选领道具，或换成现金。'};
function place(i){
  if(!s||busy)return;
  const t=s.plots[i],me=seat(),mineShop=t.owner===me,other=t.owner>=0&&!mineShop,can=allowed()&&s.phase==='roll',cost=fee(s,t);
  let msg='<div class="row">'+pic(t)+'<div><strong>'+t.name+'</strong>'+sm(t.kind==='shop'?districts[t.zone][0]+'街区 · '+(t.owner>=0?nick(s,t.owner)+' · '+(t.level+1)+' 级':'空置'):expl[t.kind])+'</div></div>';
  if(t.kind==='shop'){
    const nextRent=t.level<2?rent(s,{...t,level:t.level+1},t.owner):0;
    if(t.owner<0)msg+=deal(purchase(s,t,me));
    else{
      msg+=tiny([['估值',amount(worth(t))],['每次收租','+'+rent(s,t)],['升一级后',nextRent||'已满级']]);
      const twin=s.plots.find(z=>z.zone===t.zone&&z.i!==i);
      msg+='<p>'+ (chain(s,t)?'已连锁，租金 +65%。':'与「'+twin.name+'」同色，集齐两家店，租金 +65%。')+'</p>'
    }
    if(mineShop&&can&&t.level<2&&available('build:'+i)){
      const q=improvement(s,t,me);
      msg+='<p class="dealHint">升级后余额 '+amount(q.after)+'，每次多收 '+q.more+'，约 '+q.visits+' 次增量租金覆盖升级费。</p>'
    }
    if(mineShop&&can){
      if(t.level<2)msg+=available('build:'+i)?issue('build:'+i,'升级 −'+cost,'yellow'):'<p>'+(s.built?'本回合已升级':'现金不足，升级需要 '+cost)+'</p>';
      msg+=' '+btn('sell:'+i,'转让 +'+resale(t))
    }else if(other&&can){
      const deals=actions(s).filter(a=>a.tone==='offer'&&a.focus===i);
      msg+='<h3>向'+nick(s,t.owner)+'报价</h3><p>请对方决定是否出售。每轮仅一次，开价后不能撤回。</p><div class="line">'+(deals.length?deals.map(a=>issue(a.id,a.label,'yellow')).join(''):(s.traded?'本轮已报价。':'现金不足。'))+'</div>'
    }else if(t.owner===-1&&s.phase==='buy'&&mine()&&player(s).pos===i){msg+='<div class="line">'+actions(s).map(a=>issue(a.id,a.label)).join('')+'</div>'}
    else if(t.owner===-1)msg+='<p>停在这里才能买店，别人放弃时也可以竞拍。</p>';
    else msg+='<p>自己回合掷骰前可以发起交易。</p>'
  }
  if(t.kind==='shop')msg+='<div class="line">'+btn('compare:'+i,'对比周围铺位')+'</div>';
  sheet('place','第 '+(i+1)+' 格 · '+t.name,msg)
}
function sell(i){const t=s.plots[i];sheet('sell','确认转让'+t.name+'？','<p>收回 '+resale(t)+' 枚金币，店铺恢复空置，已有等级将清零。该操作不能撤销。</p><div class="line">'+btn('assets','返回资产')+issue('sell:'+i,'确认转让','yellow')+'</div>')}
function missions(){
  const p=player(s,seat());sheet('tasks','本局委托','<p>每位船长独立完成，奖励立即到账，每项仅一次。</p>'+tasks.map((q,i)=>'<div class="row">'+ico(p.quests.includes(i)?'cup':'flag')+'<div><strong>'+q.title+'</strong>　+'+q.bonus+sm(q.desc)+'</div><b>'+(p.quests.includes(i)?'已领取':q.progress(s,p)+' / '+q.goal)+'</b></div>').join(''))
}
function ledger(){
  sheet('log','航海日志','<h3>总资产排行</h3>'+ranking(s).map((p,i)=>'<div class="row"><b>'+(i+1)+'　'+nick(s,p.id)+'</b><span>'+shops(s,p.id).length+' 家店</span><b>'+score(s,p.id)+'</b></div>').join('')+'<h3>最近动态</h3>'+s.logs.slice().reverse().map(l=>'<div class="row"><small>第 '+l.r+' 轮</small><div>'+(l.p>=0?'<strong style="color:'+cast[player(s,l.p).face][1]+'">●</strong> ':'')+l.msg+'</div></div>').join(''))
}
function achievements(){
  const m=stats();
  sheet('stats','船长成就 · '+m.badges.length+' / '+trophies.length,'<div class="grid">'+[['完赛',m.games],['夺冠',m.wins],['最高资产',m.max]].map(([k,v])=>'<span class="metric">'+k+'<b>'+v+'</b></span>').join('')+'</div><p>本浏览器记录人机、联机与每日挑战；同屏友谊赛不计入。</p>'+trophies.map(([name,d],i)=>'<div class="row">'+ico(m.badges.includes(i)?'cup':'flag')+'<div><b>'+name+'</b>'+sm(d)+'</div>'+sm(m.badges.includes(i)?'已点亮':'未获得')+'</div>').join(''))
}
function summary(){
  const list=ranking(s);
  sheet('summary','晴港大亨 · 最终排名','<div class="row">'+face(list[0].face)+'<div><strong>'+nick(s,list[0].id)+' 夺得头名！</strong>'+sm(s.round+' 轮 · '+maps[s.opt.map][0]+' · '+modeName(mode))+'</div></div>'+
    list.map((p,i)=>'<div class="row"><b>'+(i+1)+'</b><div><b>'+nick(s,p.id)+(p.id===seat()&&mode!=='local'?'（我）':'')+'</b>'+sm(p.out?'资金耗尽':shops(s,p.id).length+' 家店 · 收租 '+p.rents+' · 环岛 '+p.laps+' 次')+'</div><strong>'+score(s,p.id)+'</strong></div>').join('')+
    (record.new?.length?'<div class="callout">新成就：'+record.new.join('、')+'</div>':'')+
    '<p>总资产＝现金＋店铺估值。同分时比较现金，再按席位先后。</p><div class="line">'+btn('postcard','保存明信片')+btn('back','返回港湾')+(mode!=='online'?btn('again','再来一局','yellow'):'')+'</div>')
}
function help(){
  sheet('help','船长手册',(!atSea?'<div class="stack">'+btn('train','直接玩新手关','yellow')+'</div>':'')+'<h3>怎么赢？</h3><p>所有人各行动一次算一轮。最后一轮结束时，现金与店铺估值相加最高者赢。只剩一位未破产的船长则提前获胜。</p>'+
    '<h3>第一圈，先开几家店</h3><p>掷骰前试试「道具 → 领航图」，指定点数。顺行绕过启航港领 240 和一张道具。停在空店可以买下；不想买，其他人能竞价。</p>'+
    '<h3>收租、连锁和升级</h3><p>同色两家店都归你，租金多 65%。每回合掷骰前可在「资产」付费升级一家店，最高 3 级。停在自家店还能七折升级或收取营业额。钱不够付账要变卖店铺，只回收估值的 73%。</p>'+
    '<h3>把对手的店买回来</h3><p>点对手的店发起报价，每回合一次。对方同意，钱和店立即交换。竞拍中只有未退出、付得起下一口价的人能举牌。只有你竞价？直接成交。</p>'+
    '<h3>顺风、道具与委托</h3><p>每隔两至三轮风向变化，点顶部的天气看效果。道具每回合可主动用一张，免租券自动抵扣。完成委托直接拿钱。点击棋盘地块查看详情，空格键可掷骰。</p>'+
    '<h3>对战与存档</h3><p>人机、同屏、每日挑战共用一个本地存档。联机局单独保存在房主浏览器。请只和可信好友分享邀请；仅限娱乐，无排名服务器或真实货币。</p>')
}
function postcard(){
  const w=1250,h=1388,canvas=document.createElement('canvas');
  canvas.width=w;canvas.height=h;
  const g=canvas.getContext('2d'),outline='#153951';
  g.fillStyle='#fff9e7';g.fillRect(0,0,w,h);g.fillStyle=outline;
  function text(v,x,y,size,align='left',color=outline){
    g.textAlign=align;g.fillStyle=color;g.font='900 '+size+'px "Microsoft YaHei",system-ui,sans-serif';g.fillText(v,x,y);
  }
  text('晴港大亨',45,83,57);
  text(maps[s.opt.map][0]+'   /   第 '+s.round+' 轮   ·   '+modeName(mode),1200,77,34,'right','#13656a');
  g.drawImage($('board'),35,121,1180,1041);
  const list=ranking(s),win=s.phase==='end';
  text(win?'本局排名':'总资产排行',45,1230,32);
  list.forEach((p,i)=>{
    const x=i*(1150/list.length)+48;
    text((i+1)+'   '+nick(s,p.id),x,1295,37,'left',cast[p.face][1]);
    text((p.out?'出局':score(s,p.id)+' 金币')+'  ·  '+shops(s,p.id).length+' 店',x,1342,26)
  });
  canvas.toBlob(blob=>{
    if(!blob){toast('浏览器暂不支持生成图片。');return}
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='晴港大亨-第'+s.round+'轮.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),20000)
  },'image/png')
}
function menu(){
  sheet('menu','对局菜单','<p>'+maps[s.opt.map][0]+' · '+modeName(mode)+' · 第 '+s.round+' / '+s.opt.rounds+' 轮</p><div class="stack">'+btn('close','继续对局','yellow')+btn('help','查看规则')+btn('log','资产排行与记录')+btn('postcard','保存战况明信片')+
    btn('soft','动效：'+(gentle()?'轻量':'完整'))+btn('back',mode==='online'?'断开联机，返回港湾':s.phase==='end'?'返回港湾':'保存并返回港湾')+'</div><p>'+(mode==='online'?'房主可以重建房间续局。双方保持页面开启，查看菜单不会暂停好友操作。':'每次操作后自动保存在本浏览器。')+'</p>')
}

let q=[],resumeRec=null;
function disconnected(){
  if(!atSea){const el=$('roomStatus');if(el)el.textContent='连接已断开，请重新配对。';return}
  if(s.phase==='end')return;
  clearTimeout(timer);clearTimeout(aiTimer);busy=false;q=[];wait=false;flight=held=null;clearMoney();board.update(s);show();
  sheet('lost','与好友断开','<p>'+(role===0?'航程已保存在此浏览器。回到港湾，点「好友联机 → 续上次房间」，再发新邀请。':'请让房主选择「续上次房间」，用新邀请重新加入。')+'</p><div class="stack">'+btn('back','返回港湾','yellow')+'</div>',true)
}
function receive(packet){
  if(!packet||typeof packet!=='object')return;
  if(role===1&&!atSea&&packet.op==='start'&&packet.version===1){
    const start={v:1,settings:packet.record.settings,moves:packet.record.moves,mode:'online'};
    const v=restore(start,true);if(v.phase==='end')return;
    start.settings=v.opt;begin(start);return
  }
  if(!atSea||packet.op!=='move'||q.length>35)return;
  if(busy){q.push(packet);return}
  try{accept(s,packet,role===0?1:s.actor)}catch{return}
  execute(packet.cmd)
}
function connected(){
  if(role===0){
    const rec=resumeRec||{v:1,settings:{...draft},mode:'online',moves:[]};
    if(!net.send({op:'start',version:1,record:rec}))return;begin(rec)
  }else if($('roomStatus'))$('roomStatus').textContent='已连通，等待房主同步棋局…'
}
function displayCode(value,modeName){
  if(atSea||!$('outgoing'))return;
  const host=role===0,short=modeName==='room',loc=location.href.split('#')[0];
  const share=short?loc+'#join='+value:host?loc+'#rtc='+value:value;
  $('outgoing').innerHTML=(short?'<p>房间码</p><div id="codebox">'+value+'</div>':'<p>'+(host?'发送邀请链接或邀请原码':'将应答码私发给房主')+'</p>')+
    '<textarea rows="2" id="share" aria-label="可复制的邀请或应答" readonly></textarea><div class="line">'+btn('copy','复制'+(host?'邀请链接':'应答码'),'yellow')+(host?btn('plain',short?'复制房间码':'复制原码'):'')+'</div>'+
    (!short&&host?'<h3>收到好友的应答后</h3><textarea id="response" rows="2" placeholder="粘贴应答码"></textarea>'+btn('answer','确认配对','teal'):'')+'<p id="copyhint"></p>';
  $('share').value=share;room=value
}
function onlineScreen(k='main',prefill=''){
  kind=k;
  const notice='<p class="minor">房间码模式通过 itty.ws 转发加密棋步，房主保管进度。手动直连使用 Google STUN，好友可能获知网络地址。仅在主动配对时联网，请私发邀请。</p>';
  let body='';
  if(k==='main'){
    body='<div class="stack">'+(get('hosting')?btn('rehost','续上次房间','teal'):'')+
      btn('host','创建房间','yellow')+'</div><h3>已有朋友邀请？</h3><input aria-label="16 位房间码" placeholder="输入 16 位房间码" id="joinPin" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="180"><div class="line">'+btn('join','加入房间','teal')+btn('manual','手动配对')+'</div>'
  }else if(k==='ways'){
    body='<p>'+maps[draft.map][0]+' · '+draft.rounds+' 轮 · 双人</p><div class="stack">'+btn('pin','生成房间码','yellow')+btn('manualHost','手动生成直连邀请')+'</div>'
  }else if(k==='manual'){
    body='<p>房间码连不上时，房主可从「创建房间」手动生成邀请。受邀人粘贴链接或原码，生成应答发回。</p><textarea id="offer" rows="3" aria-label="邀请链接或原码"></textarea><div class="line">'+btn('reply','生成应答码','yellow')+'</div><p>无需信令服务。请勿刷新或关闭当前页。</p>'
  }else{
    body='<div id="outgoing"></div><div class="line">'+btn('retry','返回配对方式')+'</div>'
  }
  sheet('online','好友联机 · 2 人',body+'<p id="roomStatus" role="status"></p>'+notice+'<p class="minor">免费中转不保证可用。若网络不通，可试试手动配对或同屏对战。</p>');
  if(k==='main'&&prefill)$('joinPin').value=prefill;
  if(k==='manual'&&prefill)$('offer').value=prefill
}
function openOnline(resume=false,create=false){
  mode='online';resumeNet=resume;
  if(resume){
    resumeRec=get('hosting');try{restore(resumeRec,true);draft={...resumeRec.settings}}catch{sheet('error','无法续局','<p>旧版联机存档无法读取。</p>');return}
  }else{
    resumeRec=null;
    if(create&&get('hosting')){sheet('replace','替换联机存档？','<p>建立新对局后，将替换上次作为房主保存的航程。</p><div class="stack">'+btn('ways','创建新局','yellow')+btn('rehost','续上次房间')+'</div>');return}
  }
  onlineScreen(resume||create?'ways':'main')
}
function netStatus(t){if($('roomStatus'))$('roomStatus').textContent=t}
async function connect(host,manual=false) {
  let val=host?pin():(manual?$('offer').value:$('joinPin').value.trim().split('#join=').pop().toUpperCase().replace(/[\s-]/g,''));
  if(!host&&!manual&&!safePin(val)){netStatus('请检查 16 位房间码。');return}
  net?.close();role=host?0:1;q=[];onlineScreen('link');
  const w=net=new Wire(host,{status:netStatus,room:v=>displayCode(v,'room'),code:v=>displayCode(v,'long'),lost:disconnected,open:connected,receive});
  try{if(manual)await w.manual(val);else await w.pair(val)}catch{if(net===w)netStatus(manual?'配对未成功，请检查邀请或更换支持 WebRTC 的浏览器。':'房间暂不可用，请尝试手动配对。')}
}
async function copy(plain){
  const str=plain?room:$('share').value;
  try{await navigator.clipboard.writeText(str);$('copyhint').textContent='已复制，请私发给对方。'}
  catch{const el=$('share');el.value=str;el.focus();el.select();$('copyhint').textContent='请长按或按 Ctrl + C 复制选中内容。'}
}
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-do]');if(!el||el.disabled)return;
  const token=el.dataset.do,[k,x,y]=token.split(':');
  if(k!=='sound'&&k!=='do')sound();
  if(busy&&atSea&&k!=='sound'&&k!=='fast'){
    if(!flight&&held&&mine()&&mode!=='local')held();
    if(busy||popup.open&&panel==='pass')return
  }
  switch(k){
    case 'train':launchLesson();break;
    case 'skipTraining':set('lesson','skipped');postLesson();$('title').querySelector('[data-do=quick]').focus({preventScroll:true});break;
    case 'compare':compareSeats(+x);break;
    case 'quick':mode='solo';draft=defaultOpt();requestStart();break;
    case 'local':case 'solo':case 'daily':setup(k);break;
    case 'opt':draft[x]=+y;setup(mode,true);break;
    case 'start':requestStart();break;
    case 'new':begin();break;
    case 'resume':try{begin(get('save'))}catch{sheet('error','存档版本不匹配','<p>当前存档无法读取，仍可以另开新局。</p>')}break;
    case 'sound':muted=!muted;set('muted',muted);soundButton();if(!muted)sound('cash');break;
    case 'fast':fast=!fast;set('fast',fast);show();schedule();break;
    case 'soft':if(motionMedia.matches){toast('已遵循系统的减少动效设置。');break}
      soft=!soft;set('softEffects',soft);document.documentElement.toggleAttribute('data-soft',soft);clearMoney();menu();break;
    case 'stats':achievements();break;
    case 'close':hide();break;
    case 'do':order(token.slice(3));break;
    case 'profile':profile(+x);break;
    case 'menu':menu();break;
    case 'postcard':postcard();break;
    case 'place':place(+x);break;
    case 'back':back();break;
    case 'log':ledger();break;
    case 'assets':assets();break;
    case 'all':assets(true);break;
    case 'sell':sell(+x);break;
    case 'bag':bag();break;
    case 'use':use(x);break;
    case 'tasks':missions();break;
    case 'summary':summary();break;
    case 'again':draft={...s.opt,seed:mode==='daily'?dateKey():seed()};begin();break;
    case 'help':help();break;
    case 'weather':sheet('wind','市场风向 · '+winds[s.weather][0],'<p>'+maps[s.opt.map][0]+' · 每 '+(s.opt.map===2?'2':'3')+' 轮自动换风。'+maps[s.opt.map][2]+'</p>'+winds.map((w,i)=>'<div class="row"><strong>'+(i===s.weather?'● ':'')+w[0]+'</strong>'+w[1]+'</div>').join(''));break;
    case 'online':openOnline();break;
    case 'host':setup('online');break;
    case 'rehost':openOnline(true);break;
    case 'ways':onlineScreen('ways');break;
    case 'join':connect(false);break;
    case 'manual':onlineScreen('manual');break;
    case 'pin':connect(true);break;
    case 'manualHost':connect(true,true);break;
    case 'reply':connect(false,true);break;
    case 'retry':net?.close();net=null;onlineScreen(role===0?'ways':'main');break;
    case 'copy':case 'plain':copy(k==='plain');break;
    case 'answer':net?.answer($('response').value).catch(()=>netStatus('应答码无效。请确认属于本次邀请，并完整粘贴。'));break
  }
});
document.addEventListener('keydown',e=>{
  if(atSea&&!popup.open&&!e.repeat&&e.code==='Space'&&document.activeElement?.tagName!=='BUTTON'&&s.phase==='roll'&&allowed()){e.preventDefault();order('roll')}
});
ink($('title'));back();
function routeHash(){
  const invited=location.hash.slice(1),join=invited.startsWith('join='),manual=invited.startsWith('rtc=');
  if(invited!=='learn'&&!join&&!manual)return;
  history.replaceState(null,'',location.pathname+location.search);
  if(atSea){toast('你还在对局。回到港湾后，再打开练习或邀请。');return}
  if(!join&&!manual){launchLesson();return}
  if(academy){academy.stop();academy=null;$('academy').hidden=true;back()}
  if(net){net.close();net=null;role=-1}
  mode='online';
  if(join)onlineScreen('main',invited.slice(5,21));
  else onlineScreen('manual',invited.slice(4,24004))
}
routeHash();addEventListener('hashchange',routeHash);
if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});


// Presentation only. AI still chooses the same legal bot() actions in the same order.
import {step,bot,price,rent,fee,chain,nick} from './logic.mjs';
const prep=new Set(['pilot','sail','turn','brick','build']);
export function cpuBeat(state){
  if(!state.players[state.actor]?.ai||state.phase==='end')return null;
  let after=state;const cmds=[];const seat=state.actor;
  for(let i=0;i<8;i++){
    if(after.actor!==seat||after.phase==='end'||!after.players[seat].ai)break;
    const id=bot(after),op=id.split(':')[0];
    cmds.push(id);after=step(after,id);
    if(!prep.has(op)||after.phase!=='roll')break;
  }
  return {cmds,after}
}
const number=new Intl.NumberFormat('zh-CN');
export const fmt=q=>number.format(q);
export const signed=q=>(q<0?'−':'+')+fmt(Math.abs(q));
export function describe(before,after,cmds){
  const id=cmds.at(-1),op=id.split(':')[0];
  const actor=before.actor,who=nick(before,actor),m=after.move?.at===after.idx&&after.idx!==before.idx?after.move:null;
  const cash=after.players.flatMap(p=>p.money!==before.players[p.id].money?[{id:p.id,amount:p.money-before.players[p.id].money}]:[]);
  const upgrades=after.plots.filter(t=>t.kind==='shop'&&t.level>before.plots[t.i].level&&t.owner>=0);
  const buys=after.plots.filter(t=>t.kind==='shop'&&t.owner>=0&&t.owner!==before.plots[t.i].owner);
  const newChain=buys.find(t=>chain(after,t));
  const pledge=!!newChain&&after.players[newChain.owner].quests.includes(1)&&!before.players[newChain.owner].quests.includes(1);
  const promoted=upgrades.at(-1),gained=buys.at(-1),landing=m?after.plots[after.players[m.id].pos]:null;
  const earner=after.players.find(p=>p.rents>before.players[p.id].rents);
  const flow=earner?{from:actor,to:earner.id,amount:earner.rents-before.players[earner.id].rents,at:after.players[actor].pos}:null;
  const pay=op==='buy'?price(before,before.plots[before.players[actor].pos])
       :op==='yes'?before.offer?.cost
       :gained&&before.bid?before.bid.price+({bid:20,raise:60}[op]||0)
       :null;
  let r=null;
  if(flow){
    r={kind:'rent',title:'租金结清',detail:nick(after,flow.from)+' → '+nick(after,flow.to),tag:'+'+fmt(flow.amount),at:flow.at,
      transfer:flow,face:after.players[flow.to].face,owner:flow.to,
      row:[[nick(after,flow.from),'−'+fmt(flow.amount)],[nick(after,flow.to),'+'+fmt(flow.amount)]]}
  }else if(newChain){
    const other=after.plots.find(t=>t.i!==newChain.i&&t.kind==='shop'&&t.zone===newChain.zone&&t.owner===newChain.owner);
    r={kind:'chain',title:'连锁开张 · '+newChain.name,detail:other.name+' 配成同色两店',tag:pledge?'+120':'租金加成',
      at:newChain.i,other:other.i,owner:newChain.owner,row:[[other.name,fmt(rent(before,before.plots[other.i]))+' → '+fmt(rent(after,other))],[newChain.name,'+'+fmt(rent(after,newChain))]]}
  }else if(gained){
    r={kind:'buy',title:nick(after,gained.owner)+(op==='yes'?'收购':'买下')+gained.name,detail:'旗帜升起，铺位现在归'+nick(after,gained.owner),tag:pay!=null?'−'+fmt(pay):'已收入',
      at:gained.i,owner:gained.owner,row:[['每次收租','+'+fmt(rent(after,gained))],['买后现金',fmt(after.players[gained.owner].money)]]}
  }else if(promoted){
    const old=before.plots[promoted.i];
    const currentRate=rent(before,old),futureRate=rent(before,{...old,level:promoted.level});
    r={kind:'build',title:promoted.name+' · '+(promoted.level+1)+' 级',detail:'新的屋顶，新的租金',tag:'+'+fmt(futureRate-currentRate)+' / 次',
      at:promoted.i,owner:promoted.owner,row:[['原租金',fmt(currentRate)],['新租金',fmt(futureRate)]]}
  }else if(op==='bid'||op==='raise'){
    r={kind:'bid',title:who+'举牌',detail:before.plots[before.bid.place].name,tag:fmt(after.bid?.price??pay??0),at:before.bid.place}
  }else if(op==='offer'){
    r={kind:'trade',title:who+'发出收购邀请',detail:before.plots[after.offer.place].name,tag:fmt(after.offer.cost),at:after.offer.place}
  }else if(cash.length===1&&!prep.has(op)){
    r={kind:'cash',title:cash[0].amount>0?'拿到补给':'支付费用',detail:after.logs.at(-1)?.msg||who,tag:signed(cash[0].amount),at:after.players[cash[0].id].pos,owner:cash[0].id}
  }
  if(r)r={...r,idx:after.idx,who,actor};
  return {m,landing,actor,who,r,cash,upgrades:upgrades.map(x=>x.i),result:r?.kind,moved:!!m,
    fuel:cmds.slice(0,-1).some(x=>x.startsWith('pilot:'))?'领航图':cmds.includes('sail')?'顺风帆':'',
    dice:m?.dice?.join(' ＋ ')||''}
}
export function periods(spec,fast,gentle=false,cpu=false){
  const travel=spec.moved?(spec.m.warp?750:760+Math.min(8,Math.abs(spec.m.n))*79):spec.r?230:125;
  return {
    flight:gentle?(spec.moved?370:(spec.r?120:65)):Math.round(travel*(fast?.57:1)),
    rest:spec.r?(cpu?(fast?460:850):(fast?135:260)):spec.moved&&(cpu?(fast?280:500):false)||0
  }
}


// Advice is a projection from the live economy, not a rule or a promise of income.
import {chain,fee,price,rent,player,shops,tasks} from './logic.mjs';

export const launchTiles=(s,from)=>Array.from({length:6},(_,k)=>s.plots[(from+k+1)%24]);
export function exposure(s,from,id){
  return launchTiles(s,from).reduce((best,t)=>t.kind==='shop'&&t.owner>=0&&t.owner!==id&&rent(s,t)>best.amount
    ?{tile:t,amount:rent(s,t)}:best,{tile:null,amount:0});
}
export function purchase(s,t,id,cost=price(s,t)){
  const p=player(s,id),pair=s.plots.find(x=>x.kind==='shop'&&x.i!==t.i&&x.zone===t.zone);
  const same=pair.owner===id;
  const pledge=same&&!p.quests.includes(1)?tasks[1].bonus:0;
  const after=p.money-cost+pledge;
  const unit=rent(s,t,id),pairBefore=same?rent(s,pair):0;
  // Project ownership before pricing the existing shop. The rule engine is the only rate source.
  const projected={...s,plots:s.plots.map(x=>x.i===t.i?{...x,owner:id}:x)};
  const pairAfter=same?rent(projected,pair):0;
  const possible=exposure(s,t.i,id);
  return {t,pair,same,cost,pledge,after,unit,pairBefore,pairAfter,possible,visits:Math.ceil(cost/unit),
    affordable:p.money>=cost,guard:p.cards.includes('guard')};
}
export function improvement(s,t,id,cost=fee(s,t)){
  if(t.level>=2)return null;
  const p=player(s,id),unit=rent(s,t,id),afterRent=rent(s,{...t,level:t.level+1},id);
  const more=afterRent-unit;
  return {t,cost,unit,afterRent,more,after:p.money-cost,visits:Math.ceil(cost/more),
    same:chain(s,t,id),possible:exposure(s,p.pos,id),guard:p.cards.includes('guard')};
}
export function advice(q){
  if(!q)return '';
  if(q.affordable===false)return '还差 '+(q.cost-(q.after+q.cost-q.pledge))+' 枚，不能直接买。';
  if(q.possible.amount>q.after){
    return q.guard?'前方有高租店，免租券只能挡一次。':'前 6 格有 '+q.possible.amount+' 租金，现有结余不够付。';
  }
  if(q.pledge)return '凑齐 '+q.pair.name+' 的同色连锁，立领 '+q.pledge+'，两家租金都涨。';
  if(q.same&&q.pair)return '与 '+q.pair.name+' 连锁，两家租金都涨。';
  if(q.pair?.owner>=0)return '同色的 '+q.pair.name+' 在对手手上，暂时不能连锁。';
  if(q.pair)return q.possible.amount?'留有现金应对前方租金；还能争取同色店。':'目前没连锁，后续可以争取 '+q.pair.name+'。';
  return '升级多收 '+q.more+' / 次；有人踩到才有收益。';
}


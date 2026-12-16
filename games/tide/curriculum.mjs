// The lesson changes only its sandbox's initial fixtures. Every game action below
// uses the production validate-and-step code. No moves or stats reach a real save/room.
import {init,step,actions,player,price,rent,fee} from './logic.mjs';
import {purchase,improvement} from './market.mjs';

const setup=(seed)=>init({seed,count:2,humans:1,map:0,face:0,level:0,rounds:10});
// First three regular dice are 1, 1, 6 (trainee, mentor, then mentor again).
export const first=()=>setup(7);
export const learningShops=Object.freeze([2,5]);
export const examShops=Object.freeze([1,5]);
export const coachPrepare=(s,i)=>{
  if(!learningShops.includes(i)&&!examShops.includes(i))throw Error('不是这道练习的备选店');
  const diff=(i-player(s).pos+24)%24;
  return step(s,'pilot:'+diff)
};
export function exam(){
  const s=setup(7);
  player(s,0).money=285;player(s,0).cards=['pilot','pilot'];
  player(s,1).pos=11;
  s.plots[7].owner=1;s.plots[7].level=1;
  s.logs=[];s.line=0;
  return s
}
export const examLease=7;
export const bill=s=>rent(s,s.plots[examLease]);
export const quizRest=(s)=>actions(s).some(a=>a.id==='rest')?'rest':
    actions(s).some(a=>a.id==='open')?'open':
    actions(s).some(a=>a.id==='pass')?'pass':
    actions(s).some(a=>a.id==='fold')?'fold':
    actions(s).some(a=>a.id==='harvest')?'harvest':
    actions(s).some(a=>a.id==='invest')?'invest':'roll';
export const leasePilot=s=>step(s,'pilot:'+((examLease-player(s).pos+24)%24));
export const buyCompare=(s,ids)=>ids.map(i=>purchase(s,s.plots[i],0));
export const improveFirst=s=>improvement(s,s.plots[1],0);


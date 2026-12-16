import {harbour} from './games/tide/art.mjs?v=1.3.0';
const shelf=[
  {title:'晴港大亨',en:'SUNNY HARBOR',path:'./games/tide/',practice:'#learn',art:harbour,description:'在一座会变天的海岛上，经营你的第一家小店。抢地、竞拍、谈生意，和朋友争一争谁是海湾首富。',tags:['策略棋盘','1–4 人','好友联机']}
];
let newcomer=true;
try{
  const key='tide.v1.';
  const hasStat=JSON.parse(localStorage.getItem(key+'stats')||'null')?.games;
  newcomer=!['lesson','save','hosting','face'].some(id=>localStorage.getItem(key+id)!==null)&&!hasStat
}catch{}
const $=id=>document.getElementById(id);
$('count').textContent=shelf.length+' 款';
for (const [i,g] of shelf.entries()){
  const node=document.createElement('article');
  node.innerHTML='<div class="scene"><canvas width="960" height="720" role="img" aria-label="海湾、灯塔与帆船"></canvas></div>'+
    '<div class="copy"><span class="kicker">VOL. '+String(i+1).padStart(2,'0')+'　/　'+g.en+'</span><h2>'+g.title+'</h2><div class="tags">'+g.tags.map(t=>'<b>'+t+'</b>').join('')+'</div><p>'+g.description+'</p><div class="entryChoices">'+(g.practice&&newcomer?
    '<a class="cta" href="'+g.path+g.practice+'"><span>▶</span> 玩一遍新手关</a><a class="enterPlain" href="'+g.path+'">直接进游戏</a>':
    '<a class="cta" href="'+g.path+'"><span>▶</span> 进入游戏</a>'+(g.practice?'<a class="enterPlain" href="'+g.path+g.practice+'">重玩新手关</a>':''))+'</div></div>';
  $('library').append(node);
  g.art(node.querySelector('canvas'));
}
$('help').onclick=()=>$('guide').showModal();
$('close').onclick=()=>$('guide').close();
$('guide').onclick=e=>{if(e.target===$('guide')&&!e.target.getBoundingClientRect().toJSON)return;const r=$('guide').getBoundingClientRect();if(e.clientX<r.left||e.clientY<r.top||e.clientX>r.right||e.clientY>r.bottom)$('guide').close()};


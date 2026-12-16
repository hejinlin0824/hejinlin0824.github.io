// Harbor notebook: original procedural marks plus locally bundled watercolor. Canvas 2D only.
import {cast,districts,price,rent,chain} from './logic.mjs';
import {atelier,washes,pigments} from './notebook.mjs?v=1.3.0';
const tau=2*Math.PI, chalk='#f9efd5', ink='#314b51', white='#fff6e4';
let c;
const N=atelier(()=>c),listeners=new Set();
let atlas=null;
function illustration(){
  if(atlas||typeof Image==='undefined')return atlas;
  atlas=new Image();
  const notify=()=>{for(const fn of listeners)fn()};
  atlas.addEventListener('load',notify,{once:true});
  atlas.src=new URL('./shore-watercolor.webp', import.meta.url).href;
  return atlas
}
function observeArt(v){const f=()=>v.invalidate();listeners.add(f);illustration();return ()=>{listeners.delete(f);v.stop()}}
function watercolor(canvas,x,y,w,h,map,hero=false){
  const ok=N.matteImage(illustration(),x,y,w,h,map,hero);
  if(canvas.dataset.medium!==(ok?'watercolor':'ink'))canvas.dataset.medium=ok?'watercolor':'ink';
  return ok
}
function paint(fill,line,w) { if(fill){c.fillStyle=fill;c.fill()} if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()} }
function at(x,y,z,fn,r=0) { c.save();c.translate(x,y);if(r)c.rotate(r);c.scale(z,z);fn();c.restore() }
function oval(x,y,a,b,f,l,w=1){c.beginPath();c.ellipse(x,y,a,b,0,0,tau);paint(f,l,w)}
function box(x,y,a,b,r,f,l,w=1){c.beginPath();if(c.roundRect)c.roundRect(x,y,a,b,r);else c.rect(x,y,a,b);paint(f,l,w)}
function path(d,f,l,w=1){const p=new Path2D(d);if(f){c.fillStyle=f;c.fill(p)}if(l){c.strokeStyle=l;c.lineWidth=w;c.stroke(p)}}
function poly(v,f,l,w=1){c.beginPath();c.moveTo(v[0],v[1]);for(let i=2;i<v.length;i+=2)c.lineTo(v[i],v[i+1]);if(f)c.closePath();paint(f,l,w)}
function line(x,y,a,b,l,w=1){poly([x,y,a,b],null,l,w)}
function grad(y,h,...colors){const g=c.createLinearGradient(0,y,0,y+h);colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g}
function label(v,x,y,size,fill=ink,stroke='',width=3) {
  c.fillStyle=fill;c.font='900 '+size+'px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';c.textAlign='center';c.textBaseline='middle';
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.strokeText(v,x,y)}c.fillText(v,x,y)
}
function active(canvas){c=canvas.getContext('2d');c.lineCap='round';c.lineJoin='round'}
const themes=[
 ['#c8d6c1','#e6ead1','#f7eada','#a3bbb0','#91b0ad','#779e9d','#5d838a','#eee8d7'],
 ['#b19aaa','#dcb8a7','#f3d6ab','#c7a9a7','#bd999f','#a08393','#8c7287','#f7e4ca'],
 ['#758b9d','#95a7bc','#e0e1d0','#96b0b2','#7e9aaf','#707e9c','#5c6b8a','#f0ecd7']
];
function cloud(x,y,z) {at(x,y,z,()=>{
  path('M-88 2Q-85 -12 -65 -12Q-61 -35 -33 -31Q-24 -66 12 -52Q34 -44 30 -21Q61 -36 65 -12Q88 -11 90 0Q85 6 -88 2','#d5eff0');
  path('M-95 -3Q-92 -17 -68 -17Q-67 -42 -36 -36Q-24 -71 10 -58Q35 -50 31 -27Q63 -42 62 -18Q84 -17 86 -3Z',white);
  line(54,10,102,10,'#fff9dc',5)
})}
function gull(x,y,z,phase=0,col=ink){at(x,y,z,()=>{const h=Math.sin(phase)*6-5;c.beginPath();c.moveTo(-12,h);c.quadraticCurveTo(-4,h-2,0,1);c.quadraticCurveTo(5,h-2,12,h);paint(null,col,2.6)})}
function glint(x,y,r,cl){poly([x,y-r,x+1.8,y-2,x+r*.7,y,x+1.8,y+1,x,y+r,x-2,y+1,x-r*.7,y,x-2,y-1],cl)}
function aqua(x,y,w,h,t,theme,step=100) {
  const a=themes[theme];let seed=2051; const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let i=0;i<step;i++){
    const q=x+(r()*w+Math.sin(i+t*.31)*4),b=y+r()*h,sz=r()*26+10;
    c.globalAlpha=.11+.085*Math.sin(t*.94+i);
    if(i%3)line(q,b,q+sz,b,a[7],3);else {oval(q,b,sz,sz*.12,a[7]);line(q+13,b+8,q+sz,b+8,a[7],3)}
    if(i%6===1){c.globalAlpha=.6+.4*Math.sin(t*2+i);glint(q,b,5+3*Math.sin(t+i),white)}
  }c.globalAlpha=1
}
function starfish(x,y,z){at(x,y,z,()=>{poly([-4,-5,-1,-15,3,-5,14,-6,6,2,12,12,0,6,-12,11,-6,1,-15,-6],'#ff7852','#a64c33',1.5);oval(-2,-2,2,2,chalk)})}
function plant(x,y,z,t=0){at(x,y,z,()=>{
  const colors=[['#097b73','#1eaf72','#69cf65','#b0e978'],['#146f75','#0d9b8a','#57c893','#a8e385'],['#ba672f','#ec9c28','#ffc33b','#ffe582']][t];
  oval(4,1,23,8,'#00576038');path('M-6 -3L-5 -40L6 -40L6 -3Q0 1 -6 -3','#aa6042',ink,2.8);line(-3,-8,-3,-24,'#ffb263',3);
  for(const [dx,dy,a] of [[-12,-34,17],[9,-36,18],[0,-54,21]]){
    oval(dx,dy,a,a*1.16,colors[0],ink,2.5);oval(dx-2,dy-4,a-1,a,colors[1]);oval(dx-5,dy-9,a-5,a*.55,colors[2]);oval(dx-9,dy-13,6,4,colors[3])
  }
})}
function palm(x,y,z){at(x,y,z,()=>{
  oval(1,0,25,8,'#15545846');
  path('M-7 0 Q-10 -38 5 -77 L11 -73 Q2 -33 8 -2 Q0 4 -7 0','#e99354',ink,3);
  for(let i=0;i<6;i++)line(-4+.21*i*i,-8-i*10,3+.22*i*i,-6-i*10,'#9b5c3a',2.2);
  at(9,-73,1,()=>{
    for(let i=0;i<7;i++)at(0,0,(i%3)*.13+.9,()=>{
      path('M0 0 Q-36 -10 -49 26 Q-37 21 -34 14 L-33 18 L-20 10 L-17 14 L0 4Z',i%2?'#16aa78':'#66cd56',ink,2.7);path('M-40 15 Q-18 0 -1 2',null,'#bcf189',2)
    },i*.93);
    oval(3,5,6,7,'#b57236',ink,2);oval(-5,3,6,6,'#e38e38',ink,2)
  })
})}
function boat(x,y,z,theme=0,sail=true){
 at(x,y,z,()=>{
  oval(4,5,49,10,'#08456552');line(-60,2,-31,2,white,3);line(-49,8,-17,8,'#ccf5ee',3);
  poly([-39,-16,44,-16,29,0,-29,0],white,ink,3);poly([-34,-7,36,-7,30,-1,-28,-1],'#eb6241');line(-40,-16,43,-16,'#ca7a38',3);
  if(sail){
    line(-4,-19,-4,-86,ink,4);
    path('M-2 -80Q29 -63 37 -25L-2 -21Z',chalk,ink,2.5);
    path('M-9 -73Q-35 -50 -35 -25L-9 -23Z',['#ff6947','#ffbe38','#9ec2ff'][theme],ink,2.5);
    path('M5 -67L6 -32L28 -32Q10 -37 5 -67','#ffd991');poly([-4,-86,21,-82,-4,-75],'#ffcf4b',ink,2);
    line(-14,-53,-27,-38,'#fff2bb',4)
  }else{
    box(-28,-34,40,17,3,chalk,ink,2);box(-31,-36,47,5,2,'#f67a51',ink,2);for(let i=0;i<3;i++)box(-22+i*10,-28,7,7,1,'#4284b4')
  }
  for(let i=-1;i<2;i++)oval(i*11,-11,2,2,ink)
 },Math.sin(x+y)*.025)
}
function pier(x,y,z,rot=0){at(x,y,z,()=>{
  for(let i=0;i<10;i++){box(-22,i*9+6,44,8,1,'#643d34',ink,1.5);box(-22,i*9,44,8,1,'#eba859',ink,1.4);line(-16,i*9+3,2,i*9+3,'#ffe08c',2)}
  for(let i=0;i<3;i++)for(let j of [-1,1]){
    box(j*20-4,i*38-5,8,18,3,'#7b4932',ink,2);oval(j*20,i*38-5,5,3,'#f9c272',ink,1.5)
  }
},rot)}
function shop(x,y,z,color,type=0,level=0,night=false){N.tileshop(x,y,z,pigments[type]||color,type,level,night)}
function tower(x,y,z,night){at(x,y,z,()=>{
  oval(8,1,48,11,'#255f633d');poly([-32,0,-21,-139,21,-139,32,0],chalk,ink,4);
  poly([-28,-47,-26,-77,26,-77,28,-47],'#ed5434');
  poly([-24,-107,-22,-137,22,-137,24,-107],'#ed5434');poly([11,-139,20,-139,30,-2,9,-2],'#8e5f5740');
  line(-19,-104,-25,-9,'#ffffff80',4);
  box(-9,-29,18,27,8,'#2d5774',ink,3);
  for(let i of [-57,-89,-119])oval(0,i,5,6,night?'#ffdc54':'#4a8999',ink,3);
  box(-35,-147,70,11,3,'#e49037',ink,4);
  for(let i=0;i<7;i++)line(-33+i*11,-147,-33+i*11,-163,ink,2.4);
  line(-36,-163,36,-163,ink,3);box(-20,-181,40,33,2,grad(-181,34,white,'#ffcd36','#ffa83c'),ink,3);
  for(let i=-1;i<2;i++)line(i*14-1,-181,i*14-1,-148,ink,2);
  path('M-27 -181Q-20 -206 0 -207 Q20 -206 27 -181 Z','#f15536',ink,4);
  path('M-17 -188Q-14 -196 -5 -198',null,'#ffbc72',3);
  line(-28,-181,28,-181,ink,5);line(0,-207,0,-245,ink,4);poly([0,-244,36,-236,0,-225],'#ffd343',ink,3)
})}
function wheel(x,y,z,t=0){at(x,y,z,()=>{
  poly([-36,54,0,-8,36,54,25,54,0,9,-25,54],white,ink,3);
  oval(0,0,55,55,null,ink,6);oval(0,0,55,55,null,'#ffc24e',3);
  for(let i=0;i<9;i++){const r=i*tau/9+t,a=Math.sin(r)*55,b=Math.cos(r)*55;
    line(0,0,a,b,ink,1.8);box(a-8,b-2,16,15,5,[white,'#e85642','#ffc24e'][i%3],ink,2.5);box(a-5,b+1,10,5,1,'#85d9eb',ink,1.5)}
  oval(0,0,9,9,'#ffcd50',ink,3);oval(0,0,4,4,white)
})}
function island(x,y,z,theme=0,ferris=true) {
 at(x,y,z,()=>{
  const night=theme>0;
  oval(0,77,343,126,'#07769942');oval(0,58,335,130,'#99f5df90','#dcfff0',5);
  const edge='M-308 55Q-317 17 -270 1Q-294 -42 -200 -53Q-197 -89 -131 -73Q-55 -113 43 -90Q75 -109 129 -79Q229 -77 216 -43 Q268 -46 268 -21Q314 -10 301 29Q332 58 294 85Q269 107 220 105Q181 144 121 130Q89 166 14 148Q-61 170 -108 141Q-205 157 -214 120Q-286 130 -284 95 Q-305 92 -308 55Z';
  at(0,15,1,()=>path(edge,'#b97848',ink,4));
  path(edge,grad(-96,247,'#f5ce6a','#ffdf92','#ffedb1'),ink,4);
  at(-20,-15,.91,()=>path(edge,grad(-103,258,'#3bb671','#89d965','#dbec76'),'#ffe784',5));
  path('M-100 146 Q-118 108 -51 91 T61 27 Q30 8 -20 -24M296 54 Q206 90 135 54 T62 27M-55 91 Q-144 87 -215 54',null,'#e0b661',34);
  path('M-100 146 Q-118 108 -51 91 T61 27 Q30 8 -20 -24M296 54 Q206 90 135 54 T62 27M-55 91 Q-144 87 -215 54',null,'#faeec0',26);
  for(let i=0;i<18;i++){const a=i*1.309;oval(Math.sin(a)*245,21+Math.cos(a)*76,8+i%9,4+i%3,'#4fa85674')}
  path('M-245 -12 L-218 -63L-206 -104L-152 -127L-129 -151L-58 -142L-10 -119L34 -53L20 -11 L-61 16Z','#377e7f',ink,3);
  path('M-244 -17 L-214 -62 L-200 -105L-166 -114 L-152 -58L-139 -16Z','#5ba286');
  path('M-86 -137L-51 -132L-12 -80L-4 -35L-67 -65Z','#28656c');
  path('M-212 -96Q-234 -115 -180 -128Q-163 -150 -123 -145Q-79 -164 -53 -137Q-3 -133 -21 -111Q-42 -92 -100 -97Q-140 -73 -212 -96Z','#76c751',ink,3.5);
  path('M-194 -108Q-179 -133 -144 -130T-63 -125L-135 -111Z','#c5e75e');
  path('M-162 -91Q-127 -81 -123 -92L-115 -16Q-138 5 -168 -9Z','#46cadd',ink,3);
  path('M-158 -89L-161 -23M-131 -85L-124 -25M-145 -68L-144 -38',null,'#a0fcf5',5);
  for(let i=0;i<6;i++)oval(-169+i*13,-12+Math.sin(i)*6,13,8,white);
  plant(-45,-111,.81);plant(-181,-112,.62,1);tower(-105,-114,.94,night);
  if(theme===2){path('M-104 -272L-292 -287L-301 -244Z','#fff7b536')}
  for(let i=0;i<6;i++)plant(38+i*31,-68+Math.sin(i)*9,.82+(i%3)*.09,i%3===1?2:0);
  if(ferris)wheel(87,-137,1.1);
  shop(2,-33,1.26,'#f48730',2,1,night);plant(45,-17,.87,1);
  shop(181,-25,1.07,'#fb6d45',5,1,night);
  shop(101,-8,1.3,'#3da9e1',1,2,night);palm(254,-8,1.21);
  plant(-236,3,.85,1);palm(-264,31,1.08);
  shop(-173,49,1.1,'#ff7558',1,1,night);shop(-87,40,.98,'#21b8ba',0,0,night);
  plant(-45,44,.75);plant(210,45,.87);shop(144,48,1.05,'#ebb42f',0,0,night);
  oval(36,40,42,16,'#b58445',ink,3);oval(36,35,42,15,'#6bd8e6',ink,3);oval(36,32,32,8,'#47abc8','#fefdf4',2);
  box(30,3,12,29,4,'#ffd46b',ink,2);oval(36,8,19,7,'#f4cd7c',ink,2);
  path('M36 5Q35 -26 20 -17M36 4Q44 -24 54 -11M36 1L36 -26',null,'#fffef6',4);
  plant(7,64,.6,1);plant(-235,77,.57);plant(90,84,.56,2);
  for(let j=0;j<4;j++){at(-68+38*j,110+8*Math.sin(j*1.9),1,()=>{
    box(-15,-15,29,14,2,'#c87236',ink,2);box(-12,-23,3,10,1,'#754c33');box(10,-23,3,10,1,'#754c33');
    for(let i=0;i<5;i++)box(-18+i*7,-28,8,10,2,i%2?white:['#f66b42','#45c9c9','#f6ae25','#e95e77'][j],ink,1.4)
  })}
  palm(193,104,1.08);palm(-161,120,1);
  for(let i=0;i<9;i++){let a=i*.79;oval(Math.sin(a)*278,53+Math.cos(a)*72,5,3,'#c4843c66')}
  starfish(66,130,.69);starfish(-239,95,.61);
  pier(-104,131,1,.15);pier(280,66,.93,-1.24);
  for(let i=0;i<3;i++){oval(85+i*22,181+(i%2)*11,20,7,'#25758a98');oval(83+i*22,176+(i%2)*11,15,9,'#799394',ink,2);oval(78+i*22,173+(i%2)*11,7,4,'#c0c9af')}
  if(theme===2){ c.globalAlpha=.21;oval(0,42,304,112,'#4062b9'); c.globalAlpha=1 }
 })
}

function face(id,x,y,z,blink=false){N.face(id,x,y,z,blink)}
export function portrait(canvas,id,blink=false){
  active(canvas);const w=canvas.width;c.clearRect(0,0,w,w);face(id,w*.5,w*.525,w/91,blink)
}
export function shopIcon(canvas,t){
  active(canvas);const w=canvas.width;c.clearRect(0,0,w,w);
  if(t.kind==='shop')shop(w*.5,w*.92,w/97,districts[t.zone][1],t.zone,t.level)
  else at(w*.5,w*.5,w/88,()=>badge(t.kind))
}
function badge(k){
  switch(k){
    case 'port':line(0,-24,0,27,ink,7);line(-14,-9,14,-9,ink,6);
      path('M-26 8Q-19 40 0 26Q21 39 26 8',null,ink,7);
      for(let i of [-1,1])poly([i*30,1,i*30,16,i*16,9],ink);
      oval(0,-25,8,8,'#edaa42',ink,5);break;
    case 'ferry':boat(0,23,.67,0);break;
    case 'event':at(0,3,1,()=>{box(-30,-22,60,44,6,chalk,ink,4);
      poly([-27,-18,0,4,27,-18],null,ink,3.5);oval(0,3,7,7,'#fc7051',ink,2);
      line(-27,16,-11,-3,ink,2);line(27,16,11,-3,ink,2)
    },-.12);break;
    case 'fair':shop(0,24,.84,'#ff7050',1);break;
    case 'weather':for(let i=0;i<8;i++)at(0,0,1,()=>line(-19,0,-27,0,'#b5661e',4),i*tau/8);
      oval(0,0,17,17,'#ffc63a',ink,3);cloud(12,20,.35);break;
    case 'guild':at(0,0,1,()=>{line(-23,-16,-27,0,ink,4);box(-24,-15,48,34,4,'#fff4d1',ink,3);
      for(let i of [-1,0,1])box(i*15-4,-10,8,29,1,'#ffcd52',ink,2);
      poly([-32,-12,0,-34,32,-12],'#e8a338',ink,3);box(-30,17,60,7,2,'#ffc957',ink,3);oval(0,-21,4,4,chalk)
    });break;
    default:box(-27,-20,54,45,5,'#e89242',ink,3);box(-31,-19,62,13,3,'#ffda59',ink,3);box(-6,-19,12,43,1,'#f05a39',ink,2);
      path('M-2 -21Q-22 -40 -22 -24Q-19 -14 -2 -21M2 -21Q22 -40 22 -24Q19 -14 2 -21','#ff7952',ink,3)
  }
}
const coords=[];
for(let i=0;i<24;i++){
  const e=Math.floor(i/6),u=i%6;coords.push([83+139*[u,6,6-u,0][e],78+121*[6,u+0,0,6-u][e]])
}
// Start in SW, travel east, then north, west and south.
for(let i=6;i<12;i++)coords[i][1]=78+121*(12-i);
for(let i=18;i<24;i++)coords[i][1]=78+121*(i-18);
export {coords};
function tile(s,t){
  const [x,y]=coords[t.i],shopTile=t.kind==='shop',p=t.owner>=0?s.players[t.owner]:null,
    owner=p?cast[p.face]:null,cl=owner?owner[1]:ink;
  const col=shopTile?pigments[t.zone]:({port:'#c0a268',event:'#aa9cb4',deck:'#cbb176',fair:'#c8907b',ferry:'#94b1ac',guild:'#bca475',weather:'#adc3bf'})[t.kind];
  at(x,y,1,()=>{
    N.sticker(-65,-51,130,108,t.i+34,'#5d797b36','#5d797b13');
    const cut=N.sticker(-65,-56,130,109,651+t.i,'#f6ecd4',owner?cl:'#59615c');
    N.pigment(cut,-66,-55,131,105,t.i+7,['#cfb68d','#fff9df','#998374'],16);
    N.tooth(-61,-52,123,99,.46);
    const mark=N.sticker(-59,-50,118,61,t.i*13+518,col,'#6c72645e');
    N.pigment(mark,-59,-50,119,61,t.i*9,[chalk,'#736752','#fff1c7'],25);
    N.hatch(mark,-57,-49,119,52,t.i*73+114,56,'#494941',.24);
    // Shop illustration sits left of the stamp. The white name line is never textured over.
    if(shopTile){
      shop(-20,9,t.level===2?.7:.9,col,t.zone,t.level,s.opt.map===2);
      if(owner){
        N.sticker(25,-44,30,25,614+t.i,'#f8efd9',cl);
        label(''+(1+t.level),40,-29,23,ink);
        if(chain(s,t)){glint(45,-8,11,'#ffe6a6');glint(32,-2,6,'#fff1cb')}
        N.line(-49,13,52,13,cl,3)
      }else{
        N.sticker(8,-47,49,26,717+t.i,'#f5e4b8','#7b6851');
        label(String(price(s,t)),33,-34,22,'#453e39')
      }
    }else{
      N.sticker(-28,-42,57,51,891+t.i,'#f8efd9d0','#635d527d');
      at(0,-14,.7,()=>badge(t.kind))
    }
    N.line(-54,16,55,16,'#b0a18b',.85);
    label(t.name,0,34,t.name.length>3?24:28,'#284347')
  })
}
function die(x,y,n,z,r) {
  at(x,y,z,()=>{
    box(-40,-27,80,79,18,'#1a325a45');box(-40,-35,80,76,18,'#c28243',ink,4);
    box(-40,-42,80,74,18,grad(-38,76,'#fffef6','#ffedc4'),ink,4);
    const p=[[0,0],[-1,-1],[1,1],[1,-1],[-1,1],[-1,0],[1,0]];
    for(const i of [[],[0],[1,2],[1,2,0],[1,2,3,4],[1,2,3,4,0],[1,2,3,4,5,6]][n]){
      const [h,v]=p[i];oval(h*21,v*20-4,n===1?11:6.7,n===1?11:6.7,n===1?'#e64d2c':ink)
    }
  },r)
}
function seaBase(map,w,h,hero=false) {
  const col=themes[map];
  box(0,0,w,h,0,hero?grad(0,h*.46,...col.slice(0,3)):grad(0,h,...col.slice(3,7)));
  if(hero){
    const horizon=h*.447;
    oval(w*.78,h*.25,h*.116,h*.116,'#ffefaa60');oval(w*.78,h*.25,h*.092,h*.092,'#fff4b7');
    for(let i=0;i<7;i++)cloud(w*(i/6+.043),h*(.14+Math.sin(i*7.1)*.075),.52+i%3*.43);
    for(let i=0;i<10;i++){
      at(w*(i-.1)/8,horizon+2,1+(i%3)*.35,()=>{
        path('M-126 0Q-48 -23 -40 -48L-23 -54L20 -29Q51 -17 65 -25L105 0Z',i%2?'#6db6bf':'#82c8c8');
        path('M-42 -42L-24 -54L19 -28L-24 -37Z','#f5ffdc73')
      })
    }
    box(0,horizon,w,h-horizon,0,grad(horizon,h-horizon,...col.slice(3,7)));line(0,horizon,w,horizon,'#ffface',3)
  }
}
function boardBase(ctx,s,canvas){
  c=ctx;c.lineJoin='round';c.lineCap='round';const m=s.opt.map,p=washes[m];
  N.wash(m,1000,882);
  const f=N.sticker(13,13,973,853,713,'#f5e4be27',p.shade+'b5');
  N.pigment(f,0,0,1000,882,m+43,[p.shade,'#fff8dd','#9c8a77'],42);
  N.sticker(148,137,704,628,18+m,null,p.shade+'77');
  if(!watercolor(canvas,145,167,710,590,m)){
    // Offline/slow-network fallback: ink map and miniature port, still entirely playable.
    N.wash(m,1000,882);
    N.sticker(149,136,701,628,10+m,'#faf1d245',p.shade+'77');
    island(497,491,.80,m,false)
  }
  N.tideLines(m,false);N.chartType(m);
  c.save();c.setLineDash([4,15]);c.globalAlpha=.68;path('M157 719q49 37 118 23M771 252q58 22 43 75',null,p.shade,3.1);c.restore();
  for(const t of s.plots)tile(s,t)
}
const reduced=()=>document.documentElement.hasAttribute('data-soft')||matchMedia('(prefers-reduced-motion: reduce)').matches;
function layer(canvas,w,h,drawStatic,drawActive,tick=32,maxScale=2){
  const cache=document.createElement('canvas');let last=0,dirty=true,wake=true,id=0,r=1,prevSoft=null;
  function frame(t){
    id=requestAnimationFrame(frame);if(document.hidden||!canvas.isConnected||!canvas.clientWidth)return;
    const still=reduced(), pace=typeof tick==='function'?tick():tick;
    if(prevSoft!==still){prevSoft=still;wake=true}
    if(!dirty&&!(still&&wake)&&(still||t-last<pace))return;
    last=t;wake=false;
    if(dirty){
      dirty=false;r=Math.max(.35,Math.min(maxScale,canvas.clientWidth*(window.devicePixelRatio||1)/w));
      const areaW=Math.round(r*w),areaH=Math.round(r*h);
      // Updating owner/levels is a repaint, not a backing buffer allocation.
      if(cache.width!==areaW)cache.width=areaW;if(canvas.width!==areaW)canvas.width=areaW;
      if(cache.height!==areaH)cache.height=areaH;if(canvas.height!==areaH)canvas.height=areaH;
      active(cache);c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,areaW,areaH);c.scale(r,r);drawStatic(c)
    }
    active(canvas);c.drawImage(cache,0,0);c.save();c.scale(r,r);drawActive(t/1000,still);c.restore()
  }
  let oldWidth=0;
  const obs=new ResizeObserver(()=>{const width=canvas.clientWidth;if(width!==oldWidth){oldWidth=width;dirty=true}});
  obs.observe(canvas);id=requestAnimationFrame(frame);
  const resized=()=>{dirty=true};window.addEventListener('resize',resized);
  return {wake(){wake=true},invalidate(){dirty=true},stop(){cancelAnimationFrame(id);obs.disconnect();window.removeEventListener('resize',resized)}}
}
export function harbour(canvas,map=0){
 let m=map;
 const v=layer(canvas,960,720,()=>{
   const p=washes[m];N.wash(m,960,720,true);
   if(!watercolor(canvas,-15,132,990,607,m,true)){seaBase(m,960,720,true);island(496,458,.96,m,false);N.tooth(0,0,960,720,.9)}
   N.tideLines(m,true);N.chartType(m,true);
   N.line(54,689,892,687,p.shade+'b2',2)
 },(now,still)=>{
   const t=still?0:now;
   c.save();c.globalAlpha=.68;
   for(let i=0;i<4;i++)gull(266+i*120+Math.sin(t*.21+i)*24,173+i%2*37+Math.sin(t*.34+i)*8,1.05,t*2.1+i,'#49636a');
   c.restore();
 },42);
 const stop=observeArt(v);
 return {setMap(i){if(i!==m){m=i;v.invalidate()}},stop}
}
export function drawBoard(canvas,initial,onTile){
  let s=initial,focus=-1,anim=null,pops=[],effects=[],boardkey='',targets=[],picked=-1;
  const smallScreen=()=>canvas.clientWidth<500;
  const v=layer(canvas,1000,882,ctx=>boardBase(ctx,s,canvas),(now,still)=>{
    if(still){anim=null;pops=[];effects=[]}
    let t=still?0:now;
    // Sparse margin strokes instead of re-painting the whole watercolor at 30 fps.
    c.save();c.globalAlpha=.45;
    for(let i=0;i<3;i++)gull(428+i*100+Math.sin(.16*t+i)*17,216+Math.cos(.34*t+i*2)*11,.82,t*1.6+i,'#e9e5cf');
    for(let i=0;i<6;i++){
      const y=331+i*52,x=i%2?822:159;
      path('M'+x+' '+y+'q'+(7+Math.sin(.8*t+i)*3)+' -4 16 -1',null,'#e8efde',1.75)
    }
    c.restore();
    const end=anim?(now-anim.start)/anim.dur:2;
    if(end>=1)anim=null;
    const act=anim?anim.id:s.actor;
    const pos=anim?anim.from:s.players[act].pos;
    if(focus>=0){const [x,y]=coords[focus];box(x-65,y-55,130,111,14,'#fff5a72f','#ffeb4a',7)}
    if(!anim)for (const i of targets) {
      const [x,y]=coords[i], hit=i===picked;
      box(x-65,y-56,130,112,15,hit?'#fff5a730':null,hit?'#ffe75b':'#f5ffe7',hit?8:5);
      if(i!==pos){const marked='M'+(x+39)+' '+(y-47)+'l9 0l-4.5 8z';path(marked,hit?'#ffe75b':'#f5ffe7',ink,2)}
    }
    if(!anim&&s.phase!=='end'){
      const [x,y]=coords[pos];box(x-66,y-57,132,113,16,'#fffbd51a',cast[s.players[act].face][1],6);
      box(x-62,y-53,124,105,12,null,'#fffca7',3)
    }
    let list=s.players.filter(p=>!p.out).sort((a,b)=>(a.id===act)-(b.id===act));
    for(const p of list){
      let [x,y]=coords[p.pos],jump=0;
      const stack=list.filter(o=>o.pos===p.pos&&anim?.id!==o.id);
      let size=stack.length>2?.64:stack.length===2?.81:1.1;
      if(anim&&anim.id===p.id){
        size=1.13;
        const k=anim.warp?Math.min(1,end):Math.max(0,(end-.42)/.58);
        let d=k*Math.abs(anim.n), j=Math.min(Math.floor(d),Math.abs(anim.n)-1),u=d-j,dir=Math.sign(anim.n);
        const a=coords[(anim.from+24+dir*j)%24],b=coords[(anim.from+24+dir*(j+1))%24];
        const start=anim.warp?coords[anim.from]:a,goal=anim.warp?coords[p.pos]:b;
        if(anim.warp)u=k;
        x=start[0]+(goal[0]-start[0])*u;y=start[1]+(goal[1]-start[1])*u;jump=Math.sin(u*Math.PI)*(anim.warp?125:37)
      }else if(stack.length>1){
        const i=stack.indexOf(p);x+=stack.length===2?(i-.5)*56:i%2*54-27;y+=stack.length>2?Math.floor(i/2)*43-23:0
      }
      const cl=cast[p.face];
      at(x,y-14,size,()=>{
        oval(1,25,40,12,'#5043344f');
        const up=jump+(act===p.id?Math.sin(t*4)*3.8+3:0);
        at(0,-up,1,()=>{
          oval(0,22,38,12,cl[1],ink,2.2);oval(0,18,38,11,'#ede0bc','#f9f2de',2.6);
          face(p.face,0,-9,.98,(t+p.id*1.3)%5>4.84);
          if(act===p.id){poly([-11,-68,11,-68,0,-56],'#fff334',ink,3)}
        })
      })
    }
    if(anim&&!anim.warp&&end<.56){
      const f=Math.min(1.06,(.56-end)*12,.93+Math.sin(Math.min(1,end/.25)*Math.PI)*.15);
      at(500,400,f,()=>{
        oval(0,5,142,78,'#14405d57');
        const n=anim.dice.length;
        anim.dice.forEach((q,i)=>die((i-(n-1)*.5)*108,-Math.abs(Math.sin(end*17))*15,q,1.27,end<.25?Math.sin(end*10)*.21:0))
      })
    }
    effects=effects.filter(e=>now-e.at<e.dur);
    for(const e of effects){
      const age=(now-e.at)/e.dur;
      if(age<0||!coords[e.i])continue;
      const [x,y]=coords[e.i],travel=1-Math.pow(1-age,3);
      const tone=e.k==='rent'?'#ffeb8a':e.k==='chain'?'#ffce58':e.k==='buy'?'#b5ffda':e.k==='build'?'#dfedff':'#d9fff3';
      c.save();
      const z=e.k==='land'?.74:1;
      c.globalAlpha=Math.min(1,(1-age)*2.1);
      oval(x,y+26,(31+57*travel)*z,(10+17*travel)*z,null,tone,e.k==='land'?4:6);
      if(['buy','chain','build'].includes(e.k)){
        const bend=16*Math.sin(Math.PI*travel);
        box(x-64-bend*.3,y-55-bend*.15,128+bend*.6,108+bend*.3,14,null,tone,6);
        path('M'+(x+35)+' '+(y-27-bend)+'v-32l24 7l-24 9z',tone,ink,3);
      }
      if(e.k==='chain'&&coords[e.other]){
        const [tx,ty]=coords[e.other];c.setLineDash([10,8]);line(x,y-39,tx,ty-39,tone,7);c.setLineDash([]);
        box(tx-64,ty-55,128,108,14,null,tone,6)
      }
      const dots=e.k==='land'?5:smallScreen()?6:10;
      for(let j=0;j<dots;j++){
        const a=j*tau/dots+.31,rx=Math.cos(a)*(29+48*travel),ry=Math.sin(a)*(10+24*travel);
        if(j%3===0)glint(x+rx,y+ry-34*travel,8*(1-age)+2,tone);
        else oval(x+rx,y+ry-25*travel,4*(1-age)+1,3,tone)
      }
      c.restore()
    }
    pops=pops.filter(q=>now-q.at<1.25);
    for(const q of pops){const d=(now-q.at)/1.25;if(d<0)continue;
      c.globalAlpha=Math.min(1,(1-d)*4);
      at(q.x,Math.max(46,q.y-40-d*58),Math.min(1,.35+5*d),()=>{
        label((q.n>0?'+':'')+q.n,0,0,36,q.n>0?'#fff179':'#ffbea5',ink,8);
        for(let i=0;i<5;i++){let a=i*tau/5+d;glint(Math.sin(a)*(42+16*d),Math.cos(a)*28,9*(1-d),white)}
      });c.globalAlpha=1
    }
  },()=>smallScreen()?32:24,1.72);
  function update(next,duration=0,fx=null) {
    const prior=s,still=reduced(),clock=performance.now()/1000;
    const arrival=clock+duration/1000;
    const stepped=prior&&next.idx!==prior.idx;
    if(!still&&stepped&&duration>0&&next.move?.at===next.idx){
      anim={...next.move,start:clock,dur:duration/1000};
      effects.push({i:next.players[next.move.id].pos,at:arrival-.05,dur:.62,k:'land'})
    }
    if(!still&&stepped&&fx?.tag){
      const q=fx.tag;
      effects.push({i:q.at,at:arrival-.03,dur:q.kind==='chain'?1.15:.82,k:q.kind,other:q.other})
    }
    if(!still&&prior&&stepped&&(!fx?.quiet||fx?.tag?.kind==='rent')){
      const pay=next.players.filter(p=>p.money!==prior.players[p.id].money);
      if(pay.length)pops=[];
      for(const [i,p] of pay.entries()){
        const n=p.money-prior.players[p.id].money;
        const [x,y]=coords[p.pos], stacked=pay.some(k=>k.id!==p.id&&k.pos===p.pos);
        pops.push({x:x+(stacked?(i%2?26:-26):0),y:y+(stacked?(i%2?9:-29):0),n,at:arrival-.12})
      }
    }
    if(effects.length>5)effects=effects.slice(-5);
    s=next;const key=s.opt.map+':'+s.weather+':'+s.plots.map(v=>v.owner+','+v.level).join('|')+s.players.map(p=>p.face).join('');
    if(key!==boardkey){boardkey=key;v.invalidate()}
    v.wake()
  }
  const unbind=observeArt(v);
  canvas.onclick=e=>{
    const b=canvas.getBoundingClientRect(),x=1000*(e.clientX-b.left)/b.width,y=882*(e.clientY-b.top)/b.height;
    const hit=coords.findIndex(([a,d])=>Math.abs(x-a)<=68&&Math.abs(y-d)<=60);if(hit>=0)onTile(hit)
  };
  return {update,focus(i){focus=i;v.wake()},guide(indices,selected=-1){targets=indices;picked=selected;v.wake()},
    reset(next){anim=null;pops=[];effects=[];s=next;boardkey='';update(next)},
    stop(){unbind();canvas.onclick=null}}
}


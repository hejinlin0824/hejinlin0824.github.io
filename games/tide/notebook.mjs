// Sunny Harbor field atlas. Authored ink contours, colored-pencil hatching, paper motifs.
export const washes=[
  {paper:'#f7eed8',ocean:'#9dcfbc',deep:'#5d9ca5',shade:'#386c73',wash:'#d8e7bd',mark:'#825940'},
  {paper:'#f6ead5',ocean:'#d5a2a2',deep:'#aa7b97',shade:'#6c5e87',wash:'#efd0ae',mark:'#914e43'},
  {paper:'#e9e1d2',ocean:'#8ab5c8',deep:'#5988aa',shade:'#395886',wash:'#b9d6d4',mark:'#5c5579'}
];
export const pigments=['#d7885d','#8bb567','#df8c85','#72b7bf','#ae8bc1','#d5a450','#6da88c','#c67a96'];
const chalk='#fff6e2',carbon='#33494c',dry='#645047',deep='#254a54';

export function atelier(get){
 const path=(d,fill,edge,w=1)=>{const g=get(),p=typeof d==='string'?new Path2D(d):d;
   if(fill){g.fillStyle=fill;g.fill(p)}if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke(p)}return p};
 const line=(x,y,u,v,color,w=1)=>{const g=get();g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=w;g.stroke()};
 const rect=(x,y,w,h,fill)=>{const g=get();g.fillStyle=fill;g.fillRect(x,y,w,h)};
 const shape=(points,fill,edge,w=1)=>{const p=new Path2D();p.moveTo(points[0],points[1]);
   for(let i=2;i<points.length;i+=2)p.lineTo(points[i],points[i+1]);p.closePath();return path(p,fill,edge,w)};
 const ellipse=(x,y,w,h,fill,edge,size=1)=>{const p=new Path2D();p.ellipse(x,y,w,h,0,0,Math.PI*2);return path(p,fill,edge,size)};
 const group=(x,y,k,f,r=0)=>{const g=get();g.save();g.translate(x,y);g.scale(k,k);if(r)g.rotate(r);f();g.restore()};
 const text=(v,x,y,size,color,weight=800,align='center',face='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",system-ui,sans-serif')=>{
   const g=get();g.textAlign=align;g.textBaseline='middle';g.fillStyle=color;g.font=weight+' '+size+'px '+face;g.fillText(v,x,y)
 };
 const rnd=s=>()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
 let fiber=null;
 function tooth(x,y,w,h,strength=.6){
   const g=get();
   if(!fiber){
     fiber=document.createElement('canvas');fiber.width=fiber.height=128;
     const k=fiber.getContext('2d'),bits=k.createImageData(128,128),r=rnd(128309);
     for(let yy=0;yy<128;yy++)for(let xx=0;xx<128;xx++){
       const i=4*(yy*128+xx),a=r(),b=r(),dark=a<.50;
       bits.data[i]=dark?62:247;bits.data[i+1]=dark?50:240;bits.data[i+2]=dark?33:229;
       bits.data[i+3]=Math.round((5+b*b*42)*(dark?.62:1)*(Math.sin(xx/7+yy/61)*.2+.8))
     }
     k.putImageData(bits,0,0);
     const r2=rnd(337);
     for(let n=0;n<35;n++){let x=r2()*128,y=r2()*128;k.strokeStyle=n%2?'rgba(70,51,33,.10)':'rgba(255,248,224,.28)';k.lineWidth=.55;k.beginPath();k.moveTo(x,y);k.lineTo(x+3+r2()*9,y+1.5);k.stroke()}
   }
   g.save();g.globalAlpha=strength;g.fillStyle=g.createPattern(fiber,'repeat');g.fillRect(x,y,w,h);g.restore()
 }
 function hatch(cl,x,y,w,h,seed,density=22,c='#4d4742',a=.19){
   const g=get(),r=rnd(seed);g.save();if(cl)g.clip(cl);
   for(let i=0;i<density;i++){
     const u=x+r()*w,v=y+r()*h,l=3+r()*Math.min(w*.55,19),sk=l*(.35+r()*.45);
     g.globalAlpha=a*(.38+r()*.74);line(u,v,u+l,v-sk,c,.45+r()*.9)
   }
   g.restore()
 }
 function pigment(cl,x,y,w,h,seed,palette,amount=45){
   const g=get(),r=rnd(seed);g.save();if(cl)g.clip(cl);
   for(let n=0;n<amount;n++){
     const rx=2+r()*w*.22,ry=2+r()*h*.11;
     g.globalAlpha=.055+r()*.16;
     ellipse(x+r()*w,y+r()*h,rx,ry,palette[n%palette.length])
   }g.restore()
 }
 function sticker(x,y,w,h,seed,fill,edge=dry){
   const r=rnd(seed),p=new Path2D(),a=3+r()*5,b=3+r()*6,c=3+r()*5;
   const X=x+w,Y=y+h;
   p.moveTo(x+a,y+1);p.quadraticCurveTo(x+1,y+1,x,y+b);p.lineTo(x+1,Y-c);
   p.quadraticCurveTo(x+1,Y,x+a,Y);p.lineTo(X-b,Y-1);
   p.quadraticCurveTo(X-1,Y,X,Y-c);p.lineTo(X-1,y+a);
   p.quadraticCurveTo(X-1,y,X-b,y+2);p.lineTo(x+a,y+1);p.closePath();
   return path(p,fill,edge,1.85);
 }
 const windows=(x,y,w,h,lit=false)=>{
  const p=path('M'+x+' '+(y+1)+'l'+w+' -1l1 '+h+'l-'+(w+1)+' 1z',lit?'#d7a754':'#54717d',carbon,1.15);
  hatch(p,x,y,w,h,32,5,'#fff9dc',.33);
  line(x+w/2,y+2,x+w/2,y+h-1,'#eee5cf',.83);line(x-1,y+h+1,x+w+2,y+h+1,'#594d43',1.3)
 };
 function tileshop(x,y,z,inkColor,type=0,level=0,lit=false){
   group(x,y,z,()=>{
    const D=344+type*118,roof=inkColor||pigments[type],h=32+level*13;
    ellipse(1,1,37,9,'#78695527');
    const side=shape([12,-h-2,32,-h+5,33,-1,12,4],type===6?'#937966':'#c6a583',dry,1.75);
    hatch(side,13,-h,20,h,D+3,26,'#6b5748',.31);
    const front=path('M-29 -'+h+'Q-14 -'+(h+3)+' 15 -'+h+'l-1 '+(h+4)+'l-43 -1z',
      ['#f1d3a2','#e4ddbd','#ead6bc','#dbddd0','#e6d9d2','#e7cba0','#cbb698','#e8d2bb'][type],dry,2.15);
    pigment(front,-29,-h,47,h,D,[chalk,'#b17d56','#a6a077'],16);
    hatch(front,-30,-h,46,h,D+12,54,'#73645a',.24);
    line(-29,-2,14,3,'#7d6253',1.6);
    const top= type%4===1?[-36,-h+1,-25,-h-9,19,-h-10,31,-h,16,-h+4]:
      type%4===3?[-34,-h-1,-16,-h-14,10,-h-13,34,-h-1,15,-h+4]:
      [-36,-h, -21,-h-14,19,-h-14,35,-h+1,16,-h+4];
    const roofP=shape(top,roof,dry,2.1);
    pigment(roofP,-38,-h-17,73,21,D+1,['#f0d0a4','#4f6264','#fdf7e8'],16);
    hatch(roofP,-35,-h-13,63,19,D+20,45,'#584b4b',.42);
    line(-28,-h-5,19,-h-3,'#f9ead0',.98);
    if(type!==5&&type!==1){shape([16,-h-10,18,-h-22,23,-h-22,25,-h-11],type===6?'#583f39':'#ad745e',dry,1.25)}
    const door=path('M-24 -1v-15q6 -4 12 -1v17Z',type===3?'#405f6a':'#705f54',dry,1.3);
    hatch(door,-25,-18,14,19,D+5,16,'#fdf2d9',.44);ellipse(-14,-8,1.2,1.1,'#d9aa62');
    windows(-8,-21,17,11,lit);
    for(let i=0;i<level;i++){windows(-22,-h+7+i*12,12,8,lit);windows(-3,-h+7+i*12,12,8,lit)}
    if(type!==6){
      for(let n=0;n<6;n++){
        const u=-28+n*7.6,v=-h+13;
        path('M'+u+' '+v+'l7.8 -.6l1.6 7q-3.7 3.8 -8.5 .8Z',n%2?chalk:roof,dry,.76)
      }
    }
    if(type===0){
      sticker(18,-12,15,12,D,'#a77a5c',dry);
      for(let j=0;j<5;j++)ellipse(20+j*2.5,-12+(j%2)*2.4,2.5,2.8,'#db965e','#8d6549',.7);
    }else if(type===1||type===4||type===7){
      shape([17,-8,32,-8,28,1,21,1],'#ab7f62',dry,1);
      for(let j=0;j<5;j++){const u=20+j*2,l=4+(j*3)%9;line(24,-7,u,-14-l,'#58795e',1.25);ellipse(u,-13-l,2.6,3,type===4?'#aa92bd':type===7?'#ba8089':'#7b9a66')}
    }else if(type===3||type===6){ellipse(22,-7,6.8,7.2,'#928472',dry,1);line(17,-8,27,-9,'#d7ba88',1)}
    else if(type===2){shape([17,-9,31,-7,27,-2,19,-4],'#f2e7d4',dry,1);line(24,-22,24,-5,carbon,1);shape([23,-23,30,-12,23,-14],'#ba8275')}
    else{ellipse(24,-9,7,6.5,'#bd9c6e',dry,1);ellipse(25,-9,3.8,3,'#efcf90',dry,.8)}
    if(level>0){
      line(-18,-h-12,-19,-h-34,carbon,2);
      path('M-18 -'+(h+32)+'l23 5q-10 6 -22 11Z',level===2?'#dba258':'#e8bf79',dry,1.2)
    }
   })
 }
 function face(id,x,y,z,blink=false){
   group(x,y,z,()=>{
    const colors=['#d78b54','#a8cfd5','#f5e0d6','#ba8b5e','#e1a65d','#5f5974'],fur=colors[id],cut=chalk,tint=['#e4a977','#d2dad1','#f6e5d4','#c59679','#e3bc85','#6e6671'][id];
    const head='M-36 4C-39 -22 -21 -31 0 -30Q27 -30 34 -10C47 22 30 39 0 37C-24 39 -43 29 -36 4Z';
    const dark=id===5?'#2d3444':carbon;
    const decal='M-42 7L-46 -12L-41 -41Q-39 -47 -34 -44L-15 -34Q-5 -50 7 -49L27 -36Q36 -42 40 -37L43 -14Q48 -5 45 10Q53 28 34 38Q5 53 -33 43Q-51 35 -42 7Z';
    path(decal,'#8b766a25');
    const ear=(p,fill)=>{path(p,null,cut,7);path(p,fill,dark,2)};
    if(id===0||id===4||id===5)for(const side of [-1,1])group(0,0,1,()=>{
      const u=side;
      const P='M'+u*31+' 5L'+u*36+' -42Q'+u*32+' -44 '+u*28+' -38L'+u*6+' -21Z';
      ear(P,fur);shape([u*29,-11,u*30,-32,u*13,-20],id===5?'#bb828a':'#ad6664',dark,1)
    });
    if(id===2)for(const f of [-1,1])group(f*18,-22,1,()=>{
      ear('M-8 12Q-21 -26 -6 -44Q6 -49 10 -24Q13 -8 7 14Z',fur);
      path('M-5 6Q-11 -25 -5 -37Q3 -37 4 -24Q6 -8 3 6Z','#ca9b9e')
    },f*.16);
    if(id===3)for(const f of [-1,1]){ear('M'+(f*28)+' -10q'+(f*17)+' -24 '+(f*20)+' -7q'+(-f*2)+' 13 '+(-f*13)+' 16z',fur)}
    path(head,null,cut,7);
    const paper=path(head,fur,dark,2.45);
    pigment(paper,-36,-31,71,72,id+175,[chalk,tint,'#aa8d7e'],25);
    hatch(paper,-39,-24,72,65,21+id*13,58,id===5?'#e3c4ac':'#6e6864',.18);
    path('M-33 13Q-15 4 0 19Q16 6 35 11Q40 32 4 36Q-26 39 -33 22Z',id===1?'#f3ead7':id===5?'#c9b3a9':'#f5e6cb');
    for(const f of [-1,1]){
      const u=f*14;
      if(blink)path('M'+(u-4)+' 6q4 4 8 0',null,dark,1.85);
      else{ellipse(u,5,3.05,4.1,dark);ellipse(u-1,3.5,1,1,chalk)}
      ellipse(f*23,15,6.1,3,'#c9867b');
      for(let i=0;i<3;i++)line(f*(21+i*3),15,f*(23+i*3),12,'#995b5b',.6);
      if(id===1||id===5){
        path('M'+f*24+' 19q'+f*11+' -6 '+f*18+' -6',null,dark,.92);
        path('M'+f*21+' 21q'+f*12+' -1 '+f*20+' 3',null,dark,.87)
      }
    }
    shape([-3,14,4,14,0,17],id===2?'#a75e69':dark);
    path('M-7 20q4 3 7 -1q4 5 8 1',null,dark,1.4);
    path('M-11 32q11 7 23 -1l-1 8l-7 11l-10 -6z',
      ['#5b8990','#bb8667','#9d7c9b','#ba9958','#798e6e','#b67d7d'][id],dark,1.15);
    line(-7,37,8,36,chalk,.86);
    if(id!==2)group(-1,-24,1,()=>{
      path('M-19 -3Q-21 -12 -9 -16Q6 -18 15 -7L18 1Z',chalk,dark,2);
      path('M-19 -1l36 -2l3 7l-37 2Z','#516b78',dark,1.6);line(-16,0,12,-2,'#c1aaaa',.92);
      ellipse(0,1,3,2.5,'#d0a65e',dry,.75)
    },-.13);
    else group(18,-19,.78,()=>{
      path('M-5 -4Q-25 -22 -20 -2Q-13 6 -3 2Q20 8 14 -8Q9 -18 -5 -4Z','#c28a8d',dry,1.65);
      ellipse(-4,-3,3.5,3.5,'#dab1a4',dry,.9);
    });
   })
 }
 function compass(x,y,z,color=carbon){
   group(x,y,z,()=>{
    ellipse(0,0,42,42,'#f5ead074',color,1.5);ellipse(0,0,36,36,null,color,.82);
    for(let a=0;a<8;a++)group(0,0,1,()=>{
      shape([0,-31,-5,0,0,12,5,0],a%2?'#e5cba0':'#9d6759',color,.65);line(0,-33,0,-36,color,.7)
    },a*Math.PI/4);
    ellipse(0,0,3.4,3.4,'#ebbd87',color,.9);
    text('北',0,-50,15,color,900)
   },-.13)
 }
 function wash(map,w,h,hero=false){
   const cor=washes[map],g=get();
   const A=g.createLinearGradient(0,0,w*.24,h),
    palette=hero?[cor.paper,cor.wash,cor.ocean,cor.deep]:[cor.paper,cor.ocean,cor.wash];
   palette.forEach((q,i)=>A.addColorStop(i/(palette.length-1),q));
   rect(0,0,w,h,A);
   const r=rnd(map+99);
   for(let i=0;i<42;i++){
     const x=r()*w,y=r()*h,rad=50+r()*130,gr=g.createRadialGradient(x,y,0,x,y,rad);
     gr.addColorStop(0,i%2?cor.shade+'24':'#fff5df42');gr.addColorStop(1,i%2?cor.shade+'00':'#fff5df00');
     ellipse(x,y,rad,rad,gr)
   }
   g.save();g.globalAlpha=.27;
   for(let i=0;i<36;i++){
     const x=r()*w,y=(hero?.47:0)*h+r()*h*(hero?.53:1),l=9+r()*33;
     path('M'+x+' '+y+'q'+(l*.5)+' '+(r()*6-3)+' '+l+' '+(r()*2-1),null,i%4?chalk:cor.shade,1+r()*.95)
   }
   g.restore();tooth(0,0,w,h,.8)
 }
 function matteImage(img,x,y,w,h,variant,hero=false){
   if(!img?.complete||!img.naturalWidth)return false;
   const a=get(),k=Math.max(w/img.naturalWidth,h/img.naturalHeight),
     rw=img.naturalWidth*k,rh=img.naturalHeight*k;
   a.save();
   const bound=hero?
      'M-25 160Q246 172 490 165T972 170L989 711Q674 709 480 746L-14 730Z':
      'M153 237Q201 184 306 186Q445 176 499 203Q650 172 774 215Q855 253 850 367L844 712Q724 755 559 718Q391 768 218 749Q149 702 155 595Z';
   a.clip(new Path2D(bound));
   a.filter=variant===1?'sepia(.10) saturate(1.37) contrast(1.04) hue-rotate(350deg)':
        variant===2?'saturate(1.27) contrast(1.04) hue-rotate(10deg)':'saturate(1.29) contrast(1.04)';
   a.drawImage(img,x+(w-rw)*.5,y+(h-rh)*.5,rw,rh);
   a.filter='none';
   if(variant>0){a.globalAlpha=variant===1?.095:.12;rect(x,y,w,h,variant===1?'#ac777d':'#5a6b90')}
   a.restore();
   return true
 }
 function tideLines(map,hero){
   const p=washes[map],g=get(),r=rnd(444+map);
   const seams=hero?[[41,438,332,229],[530,398,342,245]]:[[161,228,267,150],[573,207,274,151],[146,592,242,160],[642,604,199,143]];
   for(const [x,y,w,h] of seams)for(let i=0;i<10;i++){
     const u=x+r()*w,v=y+r()*h,l=10+r()*35;
     g.globalAlpha=.28+r()*.32;path('M'+u+' '+v+'q'+(l*.5)+' '+(r()*5-2)+' '+l+' '+(r()*4-2),null,i%4?chalk:p.shade,1.2);
   }g.globalAlpha=1
 }
 function chartType(map,hero=false){
   const p=washes[map],g=get(),title=['晴浪湾','落日群岛','极光港'][map];
   if(!hero){
     // Margin decoration; game labels and prices remain on plain card stock.
     g.save();g.globalAlpha=.68;
     path('M171 187q65 -13 153 -8q138 -4 210 6M646 756q69 6 166 -8',null,p.shade,1.95);
     text('晴港小图   ·   '+title,171,164,21,p.shade,800,'left');
     text('42° N  /  航海簿',812,744,14,p.shade,700,'right');
     g.restore();
     compass(777,198,.8,p.shade);
   }else{
     compass(831,108,.94,p.shade);
     group(94,607,1,()=>{
       sticker(-4,-20,150,66,371,'#f5e5c7',p.mark);
       path('M-4 -8q74 -6 150 0M5 33q73 -2 127 -5',null,p.mark,1);
       text('晴港纪行',71,3,19,p.mark,850);
       text('海风与小店',70,23,14,p.mark,750);
     },-.11)
   }
 }
 return {path,line,rect,shape,ellipse,group,text,tooth,sticker,hatch,pigment,face,tileshop,wash,compass,matteImage,tideLines,chartType}
}


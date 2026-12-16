// Only an explicit join or invitation starts signaling. No accounts, media or tracking.
import {init,step} from './logic.mjs';
const alphabet='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
const kind='Tide1.';
export const pin=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>alphabet[v%32]).join('');
export const safePin=x=>typeof x==='string'&&x.length===16&&Array.from(x).every(ch=>alphabet.includes(ch));
export const stateTag=s=>[s.opt.seed,s.idx,s.seed,s.current,s.actor,s.phase,s.players.map(p=>p.money).join('.')].join('/');
export function canAct(s,id){return s.phase!=='end'&&s.actor===id}
export function accept(s,packet,seat) {
  if(!packet||!canAct(s,seat)||packet.tag!==stateTag(s)||packet.op!=='move'||typeof packet.cmd!=='string'||packet.cmd.length>30)throw Error('这步已失效');
  return step(s,packet.cmd)
}
export function pack(s,cmd){return {op:'move',cmd,tag:stateTag(s)}}
export function restore(record,online=false) {
  if(!record||record.v!==1||!Array.isArray(record.moves)||record.moves.length>1500)throw Error('无效航程');
  const {seed,count,rounds,humans,map,face,level}=record.settings;
  if(online&&(count!==2||humans!==2))throw Error('房间规则不匹配');
  const initial=init({seed,count,rounds,humans,map,face,level});
  return record.moves.reduce((state,action)=>step(state,action),initial)
}
const dataCode=description=>kind+btoa(JSON.stringify(description.toJSON()));
function readCode(raw,role){
  const val=raw.trim().split('#rtc=').pop();
  if(!val.startsWith(kind)||val.length>24000)throw Error('请粘贴完整配对码');
  const d=JSON.parse(atob(val.slice(kind.length)));
  if(!d||d.type!==role||typeof d.sdp!=='string'||!/^m=application\b/m.test(d.sdp)||/^m=(?!application\b)/m.test(d.sdp))throw Error('配对码类型不对');
  return {type:d.type,sdp:d.sdp}
}
const server={iceServers:[{urls:'stun:stun.l.google.com:19302'}]};
export class Wire {
  constructor(host,callbacks){this.host=host;this.cb=callbacks;this.closed=false;this.up=false;this.step=0}
  status(text){if(!this.closed)this.cb.status(text)}
  timeout(ms=18000){
    clearTimeout(this.timer);
    this.timer=setTimeout(()=>{if(!this.closed&&!this.up)this.status('连接超时。请核对房间码，或改用手动配对。')},ms)
  }
  fail(){
    if(this.closed)return;
    this.up=false;this.close();this.cb.lost()
  }
  send(msg){
    if(!this.up||this.closed)return false;
    try{this.conn.send(JSON.stringify(msg));return true}catch{this.fail();return false}
  }
  bind(ch){
    if(this.closed||this.conn){ch.close();return}
    this.conn=ch;
    const on=(e,fn)=>ch.addEventListener(e,fn);
    const ready=()=>{
      if(this.closed||this.up)return;this.up=true;clearTimeout(this.timer);this.cb.open()
    };
    const incoming=value=>{
      if(this.closed||!this.up||typeof value!=='string'||value.length>45000)return;
      try{this.cb.receive(JSON.parse(value))}catch{this.status('消息未通过对局校验。')}
    };
    on('open',ready);on('close',()=>this.fail());on('error',()=>this.fail());
    on('message',e=>incoming(e.data));
    if(ch.readyState==='open')ready();
  }
  async pair(code) {
    if(!safePin(code))throw Error('请检查 16 位房间码。');
    const enc=new TextEncoder(),dec=new TextDecoder();
    const digest=async domain=>new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode('sunnyharbor:v2:'+domain+':'+code)));
    const topic=Array.from(await digest('channel'),x=>x.toString(16).padStart(2,'0')).join('').slice(0,40);
    const key=await crypto.subtle.importKey('raw',await digest('secret'),'AES-GCM',false,['encrypt','decrypt']);
    if(this.closed)return;
    this.status('正在连接加密房间…');
    const ws=this.socket=new WebSocket('wss://itty.ws/c/tide-'+topic);
    const me=pin(),host=this.host,book=new Map();
    let other='',incoming=0,outgoing=0,seen=Date.now(),lastSend=0,failures=0;
    let sends=Promise.resolve(),reads=Promise.resolve();
    const ready=()=>{if(!this.up){this.up=true;clearTimeout(this.timer);this.cb.open()}};
    const send=(type,num=0,data='')=>{
      const message=JSON.stringify([host,me,other,type,num,data]);
      if(message.length>45000)throw Error('消息过长');
      sends=sends.then(async()=>{
        if(ws.readyState!==1)return;
        const iv=crypto.getRandomValues(new Uint8Array(12));
        const sealed=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,enc.encode(message)));
        const bytes=new Uint8Array(12+sealed.length);bytes.set(iv);bytes.set(sealed,12);
        let raw='';for(let i=0;i<bytes.length;i+=4096)raw+=String.fromCharCode(...bytes.subarray(i,i+4096));
        if(ws.readyState===1){ws.send(JSON.stringify(btoa(raw)));lastSend=Date.now()}
      }).catch(()=>this.fail())
    };
    this.conn={
      send:frame=>{
        if(ws.readyState!==1||book.size>36)throw Error('同步暂停');
        const num=++outgoing;
        book.set(num,{frame,at:Date.now(),attempts:1});send('step',num,frame)
      },
      close:()=>{
        clearInterval(this.pulse);clearTimeout(this.timer);
        if(ws.readyState===1&&other){send('bye');sends.finally(()=>ws.close())}else ws.close()
      }
    };
    const stop=()=>{
      if(this.closed)return;
      if(this.up)this.fail();
      else {this.status('房间暂时无法连接。请重新配对或使用手动直连。');this.close()}
    };
    ws.onclose=stop;ws.onerror=stop;
    const attach=()=>{if(!host&&!this.up)send(other?'ready':'hello')};
    const maintain=()=>{
      if(this.closed)return;
      const now=Date.now();
      if(!this.up){if(host&&other&&now-seen>22000)other='';attach();return}
      if(now-seen>47000){this.fail();return}
      for(const [num,msg] of book)if(now-msg.at>=3600){
        if(msg.attempts>=6){this.fail();return}
        msg.at=now;msg.attempts++;send('step',num,msg.frame)
      }
      if(now-lastSend>12000)send('pulse')
    };
    this.timer=setTimeout(stop,14000);
    ws.onopen=()=>{
      clearTimeout(this.timer);
      if(this.closed){ws.close();return}
      if(host){this.cb.room(code);this.status('房间已开，私发邀请给好友。')}
      else {this.status('正在加入，等待房主确认…');this.timer=setTimeout(stop,24000);attach()}
      this.pulse=setInterval(maintain,2100)
    };
    const process=async wire=>{
      let a;
      try{
        const content=JSON.parse(wire)?.message;
        if(typeof content!=='string'||content.length>75000||content.length<36)return;
        const all=Uint8Array.from(atob(content),c=>c.charCodeAt(0));
        const open=await crypto.subtle.decrypt({name:'AES-GCM',iv:all.subarray(0,12)},key,all.subarray(12));
        a=JSON.parse(dec.decode(open))
      }catch{return}
      if(this.closed||!Array.isArray(a)||a.length!==6)return;
      const [isHost,from,to,type,num,frame]=a;
      if(isHost!==!host||!safePin(from)||(to!==me&&!(host&&type==='hello'&&!to)))return;
      if(host&&type==='hello'&&(!other||other===from)&&!this.up){
        seen=Date.now();other=from;send('welcome');return
      }
      if(!host&&type==='welcome'&&(!other||other===from)){
        seen=Date.now();other=from;send('ready');return
      }
      if(!other||from!==other)return;
      seen=Date.now();
      if(type==='bye'){this.fail();return}
      if(host&&type==='ready'){send('connected');ready();return}
      if(!host&&type==='connected'){ready();return}
      if(!this.up||!Number.isSafeInteger(num)||num<1)return;
      if(type==='ok'){book.delete(num);return}
      if(type!=='step'||num>incoming+1||typeof frame!=='string'||frame.length>45000)return;
      if(num===incoming+1){
        this.cb.receive(JSON.parse(frame));incoming=num
      }
      send('ok',num)
    };
    ws.onmessage=e=>{
      if(this.closed||typeof e.data!=='string'||e.data.length>85000)return;
      reads=reads.then(()=>process(e.data)).catch(()=>{if(++failures>=3)this.fail()})
    }
  }
  async manual(offer,lan=false) {
    if(!window.RTCPeerConnection)throw Error('当前浏览器不支持 WebRTC');
    this.status('准备配对码…');
    const rtc=this.rtc=new RTCPeerConnection(lan?{iceServers:[]}:server);
    rtc.onconnectionstatechange=()=>{if(['closed','failed'].includes(rtc.connectionState)&&!this.closed)this.fail()};
    if(this.host){
      this.bind(rtc.createDataChannel('harbor-v1',{ordered:true}));
      await rtc.setLocalDescription(await rtc.createOffer())
    }else{
      rtc.ondatachannel=e=>{if(e.channel.label==='harbor-v1')this.bind(e.channel);else e.channel.close()};
      await rtc.setRemoteDescription(readCode(offer,'offer'));await rtc.setLocalDescription(await rtc.createAnswer())
    }
    if(rtc.iceGatheringState!=='complete')await new Promise(resolve=>{
      const t=setTimeout(resolve,5200);
      rtc.onicegatheringstatechange=()=>{if(rtc.iceGatheringState==='complete'){clearTimeout(t);resolve()}}
    });
    if(this.closed)return;
    this.cb.code(dataCode(rtc.localDescription));this.status(this.host?'把邀请私发给好友，等他发回应答码。':'把应答码发给房主，保持此页开启。')
  }
  async answer(code){
    if(!this.host||!this.rtc||this.rtc.signalingState!=='have-local-offer')throw Error('请重新生成邀请。');
    await this.rtc.setRemoteDescription(readCode(code,'answer'));this.status('正在建立直连…');this.timeout()
  }
  close(){
    this.closed=true;this.up=false;clearTimeout(this.timer);
    try{this.conn?.close();this.rtc?.close()}catch{}
  }
}


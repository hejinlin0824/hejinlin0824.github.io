// Apply stable, keyed fragments. Portrait canvas and focused controls survive same-role updates.
const key=n=>n.nodeType===1?n.getAttribute('data-slot')||n.getAttribute('data-do')||n.id||'':'';
const same=(a,b)=>a&&a.nodeType===b.nodeType&&(a.nodeType!==1||(a.localName===b.localName&&a.namespaceURI===b.namespaceURI&&key(a)===key(b)));
const cache=new WeakMap();
function children(a,b){
  const wanted=[...b.childNodes];
  for(let i=0;i<wanted.length;i++){
    const v=wanted[i];
    let u=a.childNodes[i];
    if(!same(u,v)&&key(v)){
      const next=[...a.childNodes].slice(i+1).find(n=>same(n,v));
      if(next){a.insertBefore(next,u||null);u=next}
    }
    if(!same(u,v)){const copy=v.cloneNode(true);if(u)a.insertBefore(copy,u);else a.append(copy);u=copy}
    else if(u.nodeType===1){
      for(const n of u.getAttributeNames()){
        // Effect attributes are owned by the receipt animation, not state fragments.
        if(!v.hasAttribute(n)&&!n.startsWith('data-fx-'))u.removeAttribute(n)
      }
      for(const n of v.getAttributeNames()){const value=v.getAttribute(n);if(u.getAttribute(n)!==value)u.setAttribute(n,value)}
      if(u.localName!=='canvas')children(u,v)
    }else if(u.nodeValue!==v.nodeValue)u.nodeValue=v.nodeValue;
  }
  while(a.childNodes.length>wanted.length)a.lastChild.remove();
}
export function patch(el,markup){
  if(cache.get(el)===markup)return;
  const tmp=el.ownerDocument.createElement('template');tmp.innerHTML=markup;children(el,tmp.content);cache.set(el,markup)
}


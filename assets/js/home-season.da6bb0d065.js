(() => {
  'use strict';
  const inv=window.dgInventory;
  if(!inv)return;
  inv.load().then(snapshot=>{
    const grid=document.querySelector('.motifs');
    const priority=['ikone','moja-srbija','priroda','vojvodina','duh-vremena','vreme-lova'].map(id=>id+'-7-lista');
    const rank=k=>priority.includes(k)?priority.indexOf(k):priority.length;
    const products=Object.entries(snapshot.products).filter(([id,p])=>
      id.endsWith('-7-lista') && Number.isInteger(p.stock) && p.stock>0 && inv.orderable(snapshot,p)
    ).sort(([a],[b])=>rank(a)-rank(b));
    if(!products.length)return;
    function el(tag,parent,cls,text){
      const node=document.createElement(tag);
      if(cls)node.className=cls;
      if(text)node.textContent=text;
      parent.append(node);return node;
    }
    function button(parent,label,aria){
      const b=el('button',parent,'',label);
      b.type='button';b.setAttribute('aria-label',aria);return b;
    }
    for(const [i,[id,p]] of products.entries()){
      const c=el('article',grid,'motif');c.hidden=i>=3;c.dataset.id=id;
      const link=el('a',c,'thumb');link.href=p.url;
      link.setAttribute('aria-label','Detalji modela '+p.name);
      const picture=el('img',link);
      picture.alt=p.name;picture.loading='lazy';picture.width=400;picture.height=400;
      picture.onerror=()=>{picture.onerror=null;picture.src=p.image};
      picture.src=p.image.replace('white.webp','white-400.webp');
      const copy=el('div',c,'copy');
      el('small',copy,'','Šifra '+p.sku.slice(0,3)+' '+p.sku.slice(3));
      el('a',el('h3',copy),'',p.name).href=p.url;
      const stock=p.stock.toLocaleString('sr-Latn-RS');
      el('div',copy,'stock','Na stanju · '+stock+' kom.');
      el('div',copy,'dg-logo-price','135 din. sa logotipom');
      const price=el('div',copy,'base');
      el('b',price,'',inv.formatMoney(p.price));price.append(' bez štampe');
      const picks=el('div',copy,'picks');
      for(const n of [50,100,200]){
        const b=button(picks,String(n),p.name+', '+n+' komada');
        b.dataset.n=n;b.disabled=n>p.stock;
      }
      const step=el('div',copy,'step');
      button(step,'−','Manje, '+p.name);
      const f=el('input',step);f.autocomplete='off';f.type='text';f.maxLength=6;
      f.inputMode='numeric';f.placeholder='Količina';f.setAttribute('aria-label','Količina, '+p.name);
      button(step,'+','Više, '+p.name);
      el('span',copy,'too','Najviše '+stock+' kom.').hidden=true;
    }
    document.getElementById('stockDate').textContent=inv.isDate(snapshot.config.stockUpdatedAt)?
      'Stanje na dan '+inv.formatDate(snapshot.config.stockUpdatedAt):'';


const $=id=>document.getElementById(id),cards=[...document.querySelectorAll('.motif')],input=c=>c.querySelector('input');
let selected=[];
function update(){
 let total=0,overflow=false;
 selected=[];
 for(const c of cards){
  const v=+input(c).value,id=c.dataset.id,p=snapshot.products[id],over=v>p.stock;
  if(v){selected.push({id,quantity:v});total+=v}
  overflow||=over;c.querySelector('.too').hidden=!over;
  input(c).setAttribute('aria-invalid',over);
  c.classList.toggle('picked',!!v);
  c.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',v===+b.dataset.n));
 }
 $('total').textContent='Vaš izbor · '+total.toLocaleString('sr-Latn')+' kom.';
 $('go').textContent=total?'Izbor ('+total+')':'Moj izbor';
 $('go').href=total?'#izbor':'#izdvajamo';
 $('status').textContent=overflow?'Količina prelazi zalihe. Smanjite je ili nas pozovite.':total===0?'Za štampu logotipa potrebno je najmanje 50 komada.':total<50?'Do minimuma za štampu nedostaje još '+(50-total)+' kom.':selected.map(l=>snapshot.products[l.id].name+' × '+l.quantity).join('  ·  ');
 const cart=$('selectionCart');
 cart.disabled=overflow||total<50;
 $('transferNote').hidden=!total;
 const fmt=n=>n.toLocaleString('sr-Latn-RS');
 cart.textContent=cart.disabled?'Dodaj u korpu':'Dodaj u korpu · '+fmt(total)+' kom. · '+fmt(total*135)+' din.';
 $('estimate').disabled=overflow||!total;$('clear').hidden=!total;
}
cards.forEach(c=>{
 const f=input(c);
 function set(n){f.value=n||'';update()}
 f.oninput=()=>{if(!/^\d*$/.test(f.value))f.value='';update()};
 c.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>set(+b.dataset.n));
 f.previousElementSibling.onclick=()=>set(Math.max(0,+f.value-1));
 f.nextElementSibling.onclick=()=>set(Math.min(99999,+f.value+1));
});
$('selectionCart').onclick=()=>{
 update();
 if($('selectionCart').disabled)return;
 const token=crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(36).slice(2);
 const rows=selected.map(({id,quantity})=>({productId:id,quantity,printed:quantity,quote:'seven'}));
 try{
   sessionStorage.setItem('dgQuote:'+token,JSON.stringify(rows));
   const url=new URL('korpa/',inv.rootUrl);
   url.searchParams.set('izbor',token);
   location.assign(url.href);
 }catch{
   $('status').textContent='Pregledač ne može da sačuva korpu. Izaberite „Pripremi upit” ili nas pozovite.';
 }
};
$('clear').onclick=()=>{cards.forEach(c=>input(c).value='');update()};
const extra=cards.length-3;
$('more').hidden=extra<=0;
const moreText='Prikaži još '+extra+' '+(extra===1?'motiv':'motiva')+' ＋';
$('more').textContent=moreText;
$('more').onclick=()=>{
 const open=cards[3].hidden;
 cards.slice(3).forEach(c=>c.hidden=!open);
 $('more').setAttribute('aria-expanded',open);
 $('more').textContent=open?'Prikaži manje −':moreText;
 if(open)cards[3].scrollIntoView({block:'center'});else $('more').scrollIntoView({block:'center'});
};
$('estimate').onclick=e=>document.dispatchEvent(new CustomEvent('dg:estimate',{detail:{opener:e.currentTarget,lines:selected}}));
update();

    document.getElementById('availability').hidden=true;
    document.getElementById('tools').hidden=false;
  }).catch(()=>{
    document.querySelector('.motifs').replaceChildren();
    document.getElementById('availability').hidden=false;
    document.getElementById('tools').hidden=true;
  });
})();

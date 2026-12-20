(() => {
  'use strict';
  const inv=window.dgInventory;
  if(!inv)return;
  inv.load().then(snapshot=>{
    const grid=document.querySelector('.motifs');
    const priority=['ikone','moja-srbija','priroda','vojvodina','duh-vremena','vreme-lova'].map(id=>id+'-7-lista');
    const rank=k=>priority.includes(k)?priority.indexOf(k):priority.length;
    const products=Object.entries(snapshot.products).filter(([id,p])=>
      /-(7|4)-lista$/.test(id) && Number.isInteger(p.stock) && p.stock>0 && inv.orderable(snapshot,p)
    ).sort(([a],[b])=>Number(a.endsWith('-4-lista'))-Number(b.endsWith('-4-lista'))||rank(a.replace('-4-lista','-7-lista'))-rank(b.replace('-4-lista','-7-lista')));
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
      c.dataset.sheets=id.endsWith('-4-lista')?'4':'7';
      const link=el('a',c,'thumb');link.href=p.url;
      link.setAttribute('aria-label','Detalji modela '+p.name);
      const picture=el('img',link);
      picture.alt=p.name;picture.loading='lazy';picture.width=400;picture.height=400;
      picture.onerror=()=>{picture.onerror=null;picture.removeAttribute('srcset');picture.src=p.image};
      picture.fetchPriority='low';
      picture.sizes='(max-width: 740px) min(32vw,170px), (max-width: 1150px) 124px, 158px';
      picture.srcset='/assets/img/cards/'+id+'-256.webp 256w, '+p.image.replace('white.webp','white-400.webp')+' 400w';
      picture.src=p.image.replace('white.webp','white-400.webp');
      const copy=el('div',c,'copy');
      el('small',copy,'','Šifra '+p.sku.slice(0,3)+' '+p.sku.slice(3));
      el('a',el('h3',copy),'',p.name).href=p.url;
      const stock=p.stock.toLocaleString('sr-Latn-RS');
      el('div',copy,'stock','Na stanju · '+stock+' kom.');
      inv.showLogoPrice(el('div',copy,'dg-logo-price'),id);
      const price=el('div',copy,'base');
      el('b',price,'',inv.dualPrice(id,p));price.append(' ');el('span',price,'dg-price-detail','bez štampe');
      const badge=el('strong',copy,'dg-in-cart');
      badge.id='in-cart-'+id;
      badge.hidden=true;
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
const sheetName=id=>id.endsWith('-4-lista')?'4 lista':'7 listova';
const switches=Array.from(document.querySelectorAll('[data-sheets-switch]'));
let active=cards[0].dataset.sheets, expanded=false;
function display(){
 const group=cards.filter(c=>c.dataset.sheets===active);
 for(const c of cards)c.hidden=c.dataset.sheets!==active||(!expanded&&group.indexOf(c)>=3);
 for(const b of switches){
   b.setAttribute('aria-pressed',String(b.dataset.sheetsSwitch===active));
   b.disabled=!cards.some(c=>c.dataset.sheets===b.dataset.sheetsSwitch);
 }
 const extra=group.length-3;
 $('more').hidden=extra<=0;
 $('more').setAttribute('aria-expanded',String(expanded));
 $('more').textContent=expanded?'Prikaži manje −':'Prikaži još '+extra+' '+(extra===1?'motiv':'motiva')+' ＋';
}
function update(){
 const existing=window.dgCartQuantities?.() || new Map();
 const count=Array.from(existing.values()).reduce((sum,n)=>sum+n,0);
 const fmt=n=>n.toLocaleString('sr-Latn-RS');
 let total=0,overflow=false;
 selected=[];
 for(const c of cards){
  const v=+input(c).value,id=c.dataset.id,p=snapshot.products[id],over=v>p.stock;
  const previous=existing.get(id),badge=$('in-cart-'+id);
  badge.hidden=!previous;
  badge.textContent=previous?'U korpi: '+fmt(previous)+' kom.':'';
  if(previous)input(c).setAttribute('aria-describedby',badge.id);
  else input(c).removeAttribute('aria-describedby');
  if(v){selected.push({id,quantity:v});total+=v}
  overflow||=over;c.querySelector('.too').hidden=!over;
  input(c).setAttribute('aria-invalid',over);
  c.classList.toggle('picked',!!v);
  c.querySelectorAll('[data-n]').forEach(b=>b.setAttribute('aria-pressed',v===+b.dataset.n));
 }
 const updating=selected.some(l=>existing.has(l.id));
 $('total').textContent=count?(total?'Izabrano · '+fmt(total)+' kom.':'U korpi · '+fmt(count)+' kom.'):'Vaš izbor · '+fmt(total)+' kom.';
 $('go').textContent=total?'Izbor ('+total+')':'Moj izbor';
 $('go').href=total?'#izbor':'#izdvajamo';
 $('status').textContent=overflow?'Količina prelazi zalihe. Smanjite je ili nas pozovite.':total===0?'Za štampu logotipa potrebno je najmanje 50 komada.':total<50?'Do minimuma za štampu nedostaje još '+(50-total)+' kom.':selected.map(l=>snapshot.products[l.id].name+' ('+sheetName(l.id)+') × '+l.quantity).join('  ·  ');
 const cart=$('selectionCart');
 cart.disabled=overflow||total<50;
 $('transferNote').hidden=!total;
 const label=updating?'Ažuriraj korpu':'Dodaj u korpu';
 $('transferNote').textContent=updating?'Za označene motive unosite ukupnu količinu sa logotipom. Nova količina zamenjuje prethodnu. Ostali artikli ostaju u korpi.':'Izabrane kalendare dodajete sa logotipom. Ostali artikli ostaju u korpi.';
 cart.textContent=cart.disabled?label:label+' · '+fmt(total)+' kom. · '+fmt(selected.reduce((sum,l)=>sum+l.quantity*inv.logoPricePara(l.id),0)/100)+' din.';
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
for(const b of switches)b.onclick=()=>{
 if(active===b.dataset.sheetsSwitch)return;
 active=b.dataset.sheetsSwitch;
 expanded=cards.filter(c=>c.dataset.sheets===active).slice(3).some(c=>+input(c).value>0);
 display();
};
$('more').onclick=()=>{
 expanded=!expanded;display();
 const firstNew=cards.filter(c=>c.dataset.sheets===active)[3];
 (expanded?firstNew:$('more')).scrollIntoView({block:'center'});
};
display();
document.querySelector('.dg-switch').hidden=false;
$('estimate').onclick=e=>document.dispatchEvent(new CustomEvent('dg:estimate',{detail:{opener:e.currentTarget,lines:selected}}));
for(const event of ['dg:cart-change','pageshow','storage']) window.addEventListener(event,update);
update();

    document.getElementById('availability').hidden=true;
    document.getElementById('tools').hidden=false;
    window.dispatchEvent(new Event('dg:picker-ready'));
    if(location.hash==='#usluge-stampe'||location.hash==='#izdvojeni-radovi')document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start',behavior:'instant'});
    // The product list changes the position of the contact section after initial navigation.
    if(location.hash==='#kontakt'||location.hash==='#upit'){
      const anchor=document.getElementById(location.hash.slice(1));
      if(anchor)anchor.scrollIntoView({block:'start',behavior:'instant'});
    }
  }).catch(()=>{
    document.querySelector('.motifs').replaceChildren();
    document.getElementById('availability').hidden=false;
    document.getElementById('tools').hidden=true;
  });
})();

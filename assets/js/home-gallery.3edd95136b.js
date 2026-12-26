(() => {
  "use strict";
  const inv=window.dgInventory, grid=document.getElementById('ed-grid');
  if(!inv||!grid)return;
  const get=id=>document.getElementById(id);
  const stub=grid.firstElementChild.cloneNode(true);
  const order=get('ed-order'), add=get('ed-cart'), info=get('ed-info');
  const fail=message=>{get('ed-status').textContent=message;get('ed-status').hidden=false};
  const fmt=n=>n.toLocaleString('sr-Latn-RS').replace(/^(\d)(\d{3})$/,'$1.$2');
  inv.load().then(data=>{
    const picks=[], entries=Object.entries(data.products);
    const preferred=Array.from(grid.children,el=>el.dataset.model);
    const cards=[];
    for(const sheets of [7,4]){
      const options=entries.filter(([id,p])=>p.type==='zidni'&&id.endsWith('-'+sheets+'-lista')&&inv.orderable(data,p)&&p.stock>0);
      const rank=id=>preferred.includes(id)?preferred.indexOf(id):100;
      options.sort(([i,a],[j,b])=>rank(i)-rank(j)||b.stock-a.stock);
      for(const [id,p] of options.slice(0,2)){
        const current=grid.querySelector('[data-model="'+id+'"]');
        const card=current||stub.cloneNode(true);
        card.dataset.model=id;
        const find=s=>card.querySelector(s);
        if(!current){
          find('a').href=p.url;
          const image=find('img');
          image.removeAttribute('srcset');image.src=p.image;image.alt=p.name;
          find('h3').textContent=p.name;
          find('.ed-pages').textContent=sheets===7?'7 listova':'4 lista';
        }
        const price=inv.cartPricePara(id,p);
        find('.ed-price b').textContent=inv.formatPara(price);
        const old=find('del');
        old.hidden=!inv.onSale(p);
        if(!old.hidden)old.textContent=inv.formatPara(data.config.promotion.groups[p.saleGroup].regularPara);
        find('.ed-stock').textContent='Na stanju · '+fmt(p.stock)+' kom.';
        const input=find('input'),minus=find('button:first-child'),plus=find('button:last-child');
        for(const [node,label] of [[input,'Količina'],[minus,'Smanji količinu'],[plus,'Povećaj količinu']]){
          node.setAttribute('aria-label',label+' · '+p.name+' · '+find('.ed-pages').textContent);
        }
        input.oninput=()=>{input.value=input.value.replace(/[^0-9]/g,'');update()};
        minus.onclick=()=>{input.value=Math.max(0,+input.value-1)||'';update()};
        plus.onclick=()=>{input.value=Math.min(p.stock,+input.value+1);update()};
        find('.ed-step').hidden=false;
        picks.push({id,p,price,input,minus,plus});cards.push(card);
      }
    }
    grid.replaceChildren(...cards);
    if(!cards.length)fail('U katalogu možete proveriti dostupnost ostalih kalendara.');
    get('ed-date').textContent='Stanje na dan '+inv.formatDate(data.config.stockUpdatedAt);
    function update(){
      const existing=window.dgCartQuantities?.()||new Map();
      let count=0,total=0,warning='',changed=false;
      for(const {id,p,price,input,minus,plus} of picks){
        const n=+input.value;
        minus.disabled=!n;plus.disabled=n>=p.stock;
        input.setAttribute('aria-invalid',n>p.stock?'true':'false');
        const prior=existing.get(id);
        if(n>p.stock)warning=p.name+' · dostupno je '+fmt(p.stock)+' kom. Smanjite količinu ili pošaljite upit.';
        if(n && prior)changed=true;
        count+=n;total+=n*price;
      }
      order.hidden=!count;
      get('ed-total').textContent=warning?'Proverite količinu':fmt(count)+' kom. · '+inv.formatPara(total);
      info.textContent=warning||(changed?'Uneta količina zamenjuje postojeću za isti model u korpi.':'Cena za izabrane kalendare, bez štampe i dostave.');
      add.textContent=changed?'Ažuriraj korpu':'Dodaj u korpu';
      add.disabled=!!warning||!count;
      get('go').textContent=count?'Izbor ('+count+')':'Kalendari';
      get('go').href=count?'#ed-order':'/kalendari/';
    }
    get('ed-reset').onclick=()=>{picks.forEach(l=>l.input.value='');update()};
    add.onclick=()=>{
      update();if(add.disabled)return;
      const rows=picks.filter(l=>+l.input.value>0).map(l=>({productId:l.id,quantity:+l.input.value}));
      try{
        const key=crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+String(Math.random()).slice(2);
        sessionStorage.setItem('dgQuote:'+key,JSON.stringify(rows));
        const dest=new URL('korpa/',inv.rootUrl);dest.searchParams.set('izbor',key);location.assign(dest.href);
      }catch{info.textContent='Izbor nije sačuvan. Pozovite nas na 066 655 1107.'}
    };
    for(const name of ['dg:cart-change','pageshow','storage'])window.addEventListener(name,update);
    update();window.dispatchEvent(new Event('dg:picker-ready'));
  }).catch(()=>fail('Za proveru dostupnosti pozovite 066 655 1107 ili otvorite katalog.'));
})();

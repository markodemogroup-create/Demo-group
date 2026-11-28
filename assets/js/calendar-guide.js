(() => {
  'use strict';
  const inv = window.dgInventory;
  if (!inv) return;
  const root = inv.rootUrl;
  const catalog = new URL('kalendari/index.html', root).href;
  const box = document.querySelector('[data-commerce]');
  const form = document.querySelector('form[data-kal-filter]');
  const heading = document.querySelector('.kal-cat-hero--hub h1');
  if (heading && form) {
    const home = document.createComment('catalogue filter');
    form.before(home);
    const pdf = document.querySelector('.kal-cat-hero--hub .kal-pdf');
    const docs = document.createElement('details');
    docs.className = 'dg-docs';
    const summary = document.createElement('summary');
    summary.textContent = 'Katalog, cenovnik i lager';
    docs.append(summary);
    if (pdf) pdf.before(docs);
    const small = matchMedia('(max-width:640px)');
    function layout() {
      if (small.matches) heading.after(form); else home.after(form);
      if (pdf) { docs.hidden = !small.matches; if (small.matches) docs.append(pdf); else docs.after(pdf); }
    }
    layout(); small.addEventListener('change', layout);
  }
  inv.load().then(init).catch(() => {});
  function init(data) {
    const products = Object.entries(data.products).map(([id,p]) => ({...p,id}));
    const current = products.find(p => p.id === box?.dataset.productId);
    let selected = current;
    const types = [
      ['Zidni, 7 listova',114, /7\s*(?:l|list)|sedmol|sedam list/],
      ['Zidni, 4 lista',80, /4\s*(?:l|list)|cetvorol|cetiri list/],
      ['Trodelni',135,/trodel/], ['Poslovni, 12 listova',114,/12\s*list|poslovn/],
      ['Stoni II',111,/stoni\s*(?:ii|2)\b/], ['Stoni',90.4,/ston/]
    ];
    const kind = p => p.id.endsWith('-7-lista')?0:p.id.endsWith('-4-lista')?1:p.id.endsWith('-trodelni')?2:p.id.endsWith('-12-lista')?3:p.id.endsWith('-stoni-2')?4:5;
    const latin = 'a b v g d dj e z z i j k l lj m n nj o p r s t c u f h c c dz s'.split(' ');
    const letters = 'абвгдђежзијклљмнњопрстћуфхцчџш';
    const norm = s => s.toLowerCase().replace(/[а-яђјљњћџ]/g,c=>latin[letters.indexOf(c)]||c).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'dj');
    const money = n => new Intl.NumberFormat('sr-Latn-RS',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2}).format(n)+' din.';
    const minimum = 'Za štampu logotipa potrebno je ukupno najmanje 50 kalendara. Možete kombinovati različite modele, recimo 30 komada jednog i 20 drugog.';
    const faq = ['Koliko košta kalendar sa štampom?','Koja je minimalna količina sa logotipom?','Gde mogu da vidim sve modele?','Gde mogu da pogledam reklamni materijal?','Koji kalendari imaju označene crkvene praznike?','Koliko košta samo štampa logotipa?','Kakvo je stanje lagera?','Kako da pošaljem upit?'];
    const launch = document.createElement('button');
    launch.type='button';
    launch.className='dg-launch dg-float';
    launch.textContent='Demo Group pomoćnik';
    launch.setAttribute('aria-haspopup','dialog');
    document.body.append(launch);
    const bar=document.querySelector('.action-bar');
    let barLaunch;
    if(bar && bar.lastElementChild){
      barLaunch=launch.cloneNode(false);
      barLaunch.className='dg-bar-launch';
      barLaunch.innerHTML='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 14a3 3 0 0 1-3 3H9l-5 4V6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3z"/><path d="M8 8h8M8 12h5"/></svg>Pomoćnik';
      bar.lastElementChild.before(barLaunch);
      bar.classList.add('dg-bar-ready');
    }
    let inlineLaunch;
    if(current && box){
      inlineLaunch=launch.cloneNode(true);
      inlineLaunch.className='dg-launch dg-inline';
      inlineLaunch.textContent='Pitajte o ovom kalendaru';
      box.after(inlineLaunch);
    }
    const host = document.createElement('div');document.body.append(host);
    const ui = host.attachShadow({mode:'open'});
    ui.innerHTML = `<style>
    *{box-sizing:border-box}dialog{font:16px/1.48 Inter,Arial,sans-serif;color:#1e2834;border:1px solid #ddd;border-radius:18px;background:#fff;position:fixed;inset:auto 18px 18px auto;margin:0;padding:0;width:min(420px,calc(100vw - 32px));height:min(640px,90dvh);max-height:none;box-shadow:0 18px 65px #18222c36}dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:#12192240}header,footer{padding:14px 16px}header{display:flex;gap:8px;align-items:center;border-top:4px solid #b82230;border-bottom:1px solid #e6e7e9}header .logo{width:42px;height:42px;object-fit:contain;flex:none}header strong,small{display:block}header small:empty{display:none}small{color:#56616b}button,input{font:inherit}button,a{color:#91202c}button{cursor:pointer;background:white;border:1px solid #ded5d6;border-radius:9px;padding:8px 11px;min-height:40px}header button{margin-left:auto;width:44px;font-size:21px}section{flex:1;overflow:auto;min-height:0;padding:14px;background:#faf9f8}p{padding:10px 13px;margin:0 15px 9px 0;background:#fff;border:1px solid #e6e3e1;border-radius:12px;white-space:pre-line;overflow-wrap:anywhere}.mine{margin:0 0 9px 20px;background:#f4e9e9}.choices{display:grid;gap:5px;margin:6px 0 12px}.choices button{text-align:left}.action{display:block;margin:6px 0 10px;font-weight:650;text-underline-offset:3px}.quick{font-size:14px;margin:0 0 7px}footer{border-top:1px solid #e3e3e3}form{display:flex;gap:7px}input{min-width:0;flex:1;border:1px solid #aeb2b8;border-radius:8px;padding:9px}form button{background:#962431;color:white;border:0}button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #1464ab;outline-offset:2px}button:disabled{opacity:.55}@media(max-width:640px){dialog{inset:auto 0 0;width:100%;max-width:none;height:min(680px,94dvh);border-radius:16px 16px 0 0}footer{padding-bottom:max(12px,env(safe-area-inset-bottom))}}</style>
    <dialog aria-labelledby="dg-title"><header><img class="logo" width="42" height="42" alt=""><div><strong id="dg-title">Demo Group pomoćnik</strong><small></small></div><button type="button" aria-label="Zatvori razgovor">×</button></header><section role="log" aria-label="Razgovor" aria-live="polite"></section><footer><button class="quick" type="button">Ponuđena pitanja</button> <button class="quick contact" type="button">Kontakt</button><form><input aria-label="Vaše pitanje" maxlength="360" placeholder="Napišite pitanje…" autocomplete="off"><button disabled>Pošalji</button></form></footer></dialog>`;
    const $ = s => ui.querySelector(s);
    const dialog=$('dialog'), thread=$('section'), input=$('input');
    const sku=p=>p.sku.slice(0,3)+' '+p.sku.slice(3);
    const title=p=>p.name+' · '+types[kind(p)][0]+' · '+sku(p);
    $('header .logo').src=document.querySelector('a.brand img')?.src || new URL('assets/img/brand/logo.webp',root).href;
    if(current) $('small').textContent='Gledate model: '+title(current);
    function append(tag,text,cls,parent=thread) {const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;parent.append(el);return el}
    function bottom(){thread.scrollTop=thread.scrollHeight}
    function say(text,mine=false){append('p',text,mine?'mine':'');bottom()}
    function link(text,href){const a=append('a',text,'action');a.href=href;if(a.hostname==='demoshop.rs'){a.target='_blank';a.rel='noopener noreferrer'}bottom()}
    function choices(options,run){const group=append('div','','choices');for(const [label,value] of options){const b=append('button',label,'',group);b.onclick=()=>{group.remove();say(label,true);run(value)}}bottom();return group}
    function questions(){thread.querySelectorAll('.faq').forEach(e=>e.remove());const g=choices(faq.map(s=>[s,s]),reply);g.classList.add('faq');if(dialog.open)g.scrollIntoView({block:'nearest'})}
    function team(){link('Pozovite Demo Group · 066 655 1104','tel:+381666551104');link('Pišite na info@demogroup.rs','mailto:info@demogroup.rs')}
    function fallback(){pending=null;say('Za to pitanje možete se javiti našem timu. Možete izabrati i neko od ponuđenih pitanja.');team();questions()}
    let pending=null;
    function result(intent,p,group,n){
      pending={intent,p,group,n};
      if(intent==='stock' && p){
        say(title(p)+'\n'+(Number.isInteger(p.stock)?'Stanje na dan '+inv.formatDate(data.config.stockUpdatedAt)+' — '+p.stock.toLocaleString('sr-Latn-RS')+' komada.'+(n?(n<=p.stock?' Ima dovoljno za traženu količinu.':' Za traženu količinu kontaktirajte naš tim.'):''):'Za dostupnost ovog modela kontaktirajte naš tim.'));
        if(!Number.isInteger(p.stock)||n>p.stock)team();return;
      }
      if(intent==='print'){say('Štampa logotipa je 20 dinara po komadu.'+(n?' Za '+n+' komada štampa iznosi '+money(n*20):'')+(n&&n<50?'\n'+minimum:''));return}
      if(group<0||intent==='stock'){
        if(group<0 && !n && intent!=='stock')say(types.map(([label,price])=>label+' — '+money(price+(intent==='total'?20:0))).join('\n')+'\n'+(intent==='total'?'Po komadu, sa štampom logotipa.':'Po komadu.'));
        say(intent==='stock'?'Napišite šifru modela koji vas zanima.':'Koja vrsta kalendara vas zanima?');
        if(intent!=='stock')choices(types.map(([name],i)=>[name,i]),i=>result(intent,null,i,n));return;
      }
      const price=types[group][1], per=price+(intent==='total'?20:0);
      say((p?title(p):types[group][0])+'\n'+(intent==='total'?money(price)+' za kalendar + 20 din. za štampu = '+money(per)+' po komadu.':money(price)+' po komadu.')+(n?'\nZa '+n+' komada: '+money(Math.round(per*100)*n/100):'')+(intent==='total'&&n&&n<50?'\n'+minimum:''));
      if(!n)say('Za koliko komada želite računicu?');
      if(n && p===current && box && (intent!=='total'||n>=50)){
        const buy=box.querySelector('.kal-buy__add'),qty=box.querySelector('input[type=number]');
        if(buy&&qty&&!buy.disabled&&(!Number(qty.max)||n<=Number(qty.max)))choices([['Dodaj '+n+' kom. u korpu za upit',n]],count=>{dialog.close();qty.value=count;qty.dispatchEvent(new Event('change',{bubbles:true}));buy.click()});
      }
    }
    function reply(raw){
      let t=norm(raw).trim();
      const was=pending;pending=null;
      if(/prazni|crkven|crveno slovo/.test(t)){
        const code=t.match(/\b400\s?\d{3}\b/)?.[0].replace(/\s/g,'');
        const category=types.findIndex(x=>x[2].test(t));
        const named=products.filter(v=>code?v.sku===code:t.includes(norm(v.name))).filter(v=>category<0||kind(v)===category);
        const specific=named.length?named:current&&/ovaj|ovom|ovog/.test(t)?[current]:[];
        if(specific.length){
          for(const v of specific){
            const yes=window.dgHolidaySkus.has(v.sku);
            say(title(v)+' — '+(yes?'ima označene crkvene praznike.':'na pregledanom listu nisu potvrđene oznake crkvenih praznika.'));
            if(yes)link('Pogledajte model '+v.name+' · '+sku(v),new URL(v.url,root).href);
          }
        }
        const type=types.findIndex(a=>a[2].test(t)),filter=['7','4','poslovni','poslovni','stoni','stoni'][type];
        const target=catalog+'?praznici=1'+(filter?'&vrsta='+filter:'');
        say('U katalogu su izdvojeni modeli sa označenim crkvenim praznicima. Možete ih dodatno pretražiti po nazivu ili šifri.');link(filter?'Pogledajte modele u ovoj kategoriji':'Pogledajte sva 23 modela sa crkvenim praznicima',target);return;
      }
      if(/demo\s*shop|(?:reklamn|promotivn).*materijal|poslovn.*poklon|\b(?:olov(?:k|ak)|upaljac|notes|rokovni[kc]|solj|agend|kese)/.test(t)){
        say('Na DemoShop-u možete pogledati notese, rokovnike, olovke, upaljače i šolje.');
        link('Pogledajte reklamni materijal na DemoShop-u','https://demoshop.rs/');
        return;
      }
      if(/katalog|svi modeli|sve modele|sve kalendare|gde.*(?:model|kalendar)|koje kalendare/.test(t)){say('Sva 32 modela su u katalogu kalendara za 2027. Pretraga radi po nazivu i šifri.');link('Pogledajte sve modele',catalog);link('Reklamni materijal · DemoShop','https://demoshop.rs/');return}
      if(/minimum|minimal|najmanj|mesam|mesaj|mesat|pomes|kombin|razlicit.*model|istih|isti model|istog model|manje od 50/.test(t)){say(minimum);return}
      if(/posaljem upit|poslati upit|kako.*(?:naruc|poruc|ponud)|korpa|korpu/.test(t)){say('Na stranici modela izaberite količinu i kliknite na „Dodaj u korpu“. Iz korpe izaberite „Zatražite ponudu“ i unesite podatke za kontakt.');link('Otvorite katalog',catalog);return}
      if(/kontakt|dostav|rok|boja|boje|rabat|popust|radno vreme|fajl|pdv|priprem|placanj/.test(t)){fallback();return}
      const code=t.match(/\b400\s?\d{3}\b/);
      let p=code?products.find(v=>v.sku===code[0].replace(/\s/g,'')):null;
      if(code&&!p){fallback();return}
      if(code)t=t.replace(code[0],' ');
      let group=types.findIndex(x=>x[2].test(t));
      if(group>=0)t=t.replace(types[group][2],' ');
      const names=products.filter(v=>t.includes(norm(v.name))).sort((a,b)=>b.name.length-a.name.length);
      const candidates=names.filter(v=>norm(v.name)===norm(names[0].name) && (group<0||kind(v)===group));
      const printed=/sa (?:\w+ )?(?:stamp|log)|sa brend|sa u?stamp/.test(t);
      const plain=/bez (?:stamp|log)/.test(t);
      let intent=/lager|stanj|zalih|dostup|raspol/.test(t)?'stock':plain?'unit':printed?'total':/stamp|logo/.test(t)?'print':/cen[aeu]|kost|izadje|izlazi/.test(t)?'unit':null;
      t=t.replace(/\b2027\b/g,' ');
      const values=t.match(/[+-]?\d+(?:[.,]\d+)*/g)||[];
      const n=values.length===1 && /^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(values[0])?Number(values[0].replaceAll('.','')):null;
      if(!intent && was && (code||candidates.length||group>=0||/^\s*(?:a |za )?[\d.,+-]+\s*(?:kom(?:ada)?\.?)?[?.! ]*$/.test(t)))intent=was.intent;
      if(!intent && code && p)intent='unit';
      if(!intent){fallback();return}
      if(/cena|cene|cenu|kost/.test(t)&&!p&&!candidates.length&&group<0){
        const priceWords=t.replace(/[0-9.,?!+-]/g,' ').trim().split(/\s+/);
        const supported=/^(?:a|i|o|s|sa|po|na|u|za|od|iz|bez|je|su|me|mi|se|bi|da|li|moze|mozete|molim|vas|vam|koliko|kolika|koja|kakva|cena|cene|cenu|kosta|kostaju|kostalo|izadje|samo|jedan|jednog|ovaj|ovog|ovom|ovih|ovim|taj|tog|to|kom.*|model.*|kalendar.*|stamp.*|logotip.*|logo.*|brend.*|moj.*|nas.*|vas.*|din.*|ukupno|sve|zajedno|pozdrav|dobar|dan|interesuje|zanima|saopstite|kazite|recite|bila|bilo|komada|rsd)$/;
        if(priceWords.some(w=>!supported.test(w))){fallback();return}
      }
      if(values.length && (!Number.isSafeInteger(n)||n<1||n>100000)){say('Unesite jednu količinu od 1 do 100.000 komada.');pending={intent,p:p||current,group:group>=0?group:current?kind(current):-1};return}
      const count=n??(!/cen|kost|stanj|lager|stamp|logo/.test(t)?was?.n:null);
      if(!p&&candidates.length>1&&!(current&&candidates.includes(current))){say('Koji model imate u vidu?');choices(candidates.map(v=>[title(v),v]),v=>{selected=v;result(intent,v,kind(v),count)});return}
      if(!p)p=candidates.includes(current)?current:candidates[0];
      if(!p&&group<0 && !(was&&!was.p&&was.group>=0))p=was?.p||selected;
      if(p){selected=p;group=kind(p)}else if(group<0)group=was?.group??-1;
      result(intent,p,group,count);
    }
    say(current?'Dobar dan! Pitajte za cenu, štampu logotipa ili stanje za model '+current.name+'.':'Dobar dan! Da li tražite kalendare za 2027. ili reklamni materijal? Ovde možete pitati i za cenu štampe logotipa.');questions();
    let opener=launch;
    function openGuide(event){opener=event.currentTarget;dialog.showModal();$('header button').focus()}
    launch.onclick=openGuide;
    if(barLaunch)barLaunch.onclick=openGuide;
    if(inlineLaunch)inlineLaunch.onclick=openGuide;
    $('header button').onclick=()=>dialog.close();dialog.onclose=()=>opener.focus();
    $('.quick').onclick=questions;$('.contact').onclick=()=>{say('Kako da vas kontaktiram?',true);team()};
    input.oninput=()=>$('form button').disabled=!input.value.trim();
    $('form').onsubmit=e=>{e.preventDefault();const text=input.value.trim();if(!text)return;say(/p\W*d\W*v/i.test(norm(text))?'Pitanje za naš tim':text,true);input.value='';$('form button').disabled=true;reply(text)};
  }
})();

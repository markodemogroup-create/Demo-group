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
    const shipping = 'Dostava je besplatna za porudžbine preko 12.000 dinara.';
    const printInquiry = 'Uštampavanje na upit.';
    const minimum = printInquiry + ' Minimalna količina sa logotipom je 50 kalendara ukupno. Možete kombinovati različite modele, recimo 30 komada jednog i 20 drugog.';
    const faq = ['Koliko košta kalendar sa štampom?','Koja je minimalna količina sa logotipom?','Gde mogu da vidim sve modele?','Gde mogu da pogledam reklamni materijal?','Koji kalendari imaju označene crkvene praznike?','Kako da pošaljem upit za uštampavanje?','Kada je dostava besplatna?','Kakvo je stanje lagera?','Kako da pošaljem upit?'];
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
    *{box-sizing:border-box}dialog{font:16px/1.48 Inter,Arial,sans-serif;color:#1e2834;border:1px solid #ddd;border-radius:18px;background:#fff;position:fixed;inset:auto 18px 18px auto;margin:0;padding:0;width:min(420px,calc(100vw - 32px));height:min(640px,90dvh);max-height:none;box-shadow:0 18px 65px #18222c36}dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:#12192240}header,footer{padding:14px 16px}header{display:flex;gap:8px;align-items:center;border-top:4px solid #b82230;border-bottom:1px solid #e6e7e9}header .logo{width:42px;height:42px;object-fit:contain;flex:none}header strong,small{display:block}header small:empty{display:none}small{color:#56616b}button,input{font:inherit}button,a{color:#91202c}button{cursor:pointer;background:white;border:1px solid #ded5d6;border-radius:9px;padding:8px 11px;min-height:40px}header button{margin-left:auto;width:44px;font-size:21px}section{flex:1;overflow:auto;min-height:0;padding:14px;background:#faf9f8}p{padding:10px 13px;margin:0 15px 9px 0;background:#fff;border:1px solid #e6e3e1;border-radius:12px;white-space:pre-line;overflow-wrap:anywhere}.mine{margin:0 0 9px 20px;background:#f4e9e9}.choices{display:grid;gap:5px;margin:6px 0 12px}.choices button{text-align:left}.action{display:block;margin:6px 0 10px;font-weight:650;text-underline-offset:3px}.quick{font-size:14px;margin:0 0 7px}footer{border-top:1px solid #e3e3e3}.composer{display:flex;gap:7px}input{min-width:0;flex:1;border:1px solid #aeb2b8;border-radius:8px;padding:9px}.composer button{background:#962431;color:white;border:0}button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #1464ab;outline-offset:2px}button:disabled{opacity:.55}@media(max-width:640px){dialog{inset:auto 0 0;width:100%;max-width:none;height:min(680px,94dvh);border-radius:16px 16px 0 0}footer{padding-bottom:max(12px,env(safe-area-inset-bottom))}}dialog:has(.welcome-actions){height:min(390px,90dvh)}.welcome-actions{display:flex;flex-wrap:wrap;gap:7px}.welcome-actions button{font-size:14px}.quote{padding:12px 14px;border:1px solid #e4dedf;border-radius:12px;background:white;margin-bottom:10px}.quote-line{white-space:pre-line;padding:5px 0}.quote-line+.quote-line{border-top:1px solid #eee}.quote strong{display:block;margin-top:7px}.quote-note{font-size:14px;margin-top:8px}.quote strong:last-child{color:#87202b}.quote-controls{margin-top:12px;border-top:1px solid #eee;padding-top:10px}.quote-buttons{display:flex;gap:6px;flex-wrap:wrap}.quote-buttons button{font-size:14px;min-height:40px}.bulk-contact{font-size:14px;color:#50565c;margin-top:9px;line-height:1.5}.bulk-contact a{text-underline-offset:2px}</style>
    <dialog aria-labelledby="dg-title"><header><img class="logo" width="42" height="42" alt=""><div><strong id="dg-title">Demo Group pomoćnik</strong><small></small></div><button type="button" aria-label="Zatvori razgovor">×</button></header><section role="log" aria-label="Razgovor" aria-live="polite"></section><footer><button class="quick" type="button">Sva pitanja</button> <button class="quick contact" type="button">Kontakt</button><div class="composer" role="group" aria-label="Poruka pomoćniku"><input type="text" enterkeyhint="send" aria-label="Vaše pitanje" maxlength="360" placeholder="Upišite pitanje ili količine…" autocomplete="off"><button type="button">Pošalji</button></div></footer></dialog>`;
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
    function arrivalNote(product) {
      if(product?.manualStatus==='rasprodato')return '\nTrenutno rasprodato.';
      const arrival = inv.arrivalText(product);
      if(arrival && product.stock>0)return '\nNa stanju: '+product.stock.toLocaleString('sr-Latn-RS')+' kom. · '+arrival;
      return arrival ? '\n' + arrival : '';
    }
    function result(intent,p,group,n){
      pending={intent,p,group,n};
      if(intent==='stock' && p){
        if(p.manualStatus==='rasprodato'){
          say(title(p)+'\nTrenutno rasprodato.');
          link('Pogledajte ostale modele',catalog);return;
        }
        if(p.stock>0 && inv.arrivalText(p)){
          say(title(p)+arrivalNote(p)+(n?(n<=p.stock?'\nIma dovoljno za traženu količinu.':'\nZa veću količinu proverite rok sa nama.'):''));
          if(n>p.stock)team();return;
        }
        if(inv.arrivalText(p)){
          say(title(p)+'\n'+inv.arrivalText(p)+'\nPrijem još nije potvrđen. Za proveru dostupnosti javite nam se.');
          team();return;
        }
        say(title(p)+'\n'+(Number.isInteger(p.stock)?'Stanje na dan '+inv.formatDate(data.config.stockUpdatedAt)+' — '+p.stock.toLocaleString('sr-Latn-RS')+' komada.'+(n?(n<=p.stock?' Ima dovoljno za traženu količinu.':' Za traženu količinu kontaktirajte naš tim.'):''):'Za dostupnost ovog modela kontaktirajte naš tim.'));
        if(!Number.isInteger(p.stock)||n>p.stock)team();return;
      }
      if(intent==='print'){say(printInquiry);team();return}
      if(group<0||intent==='stock'){
        if(group<0 && !n && intent!=='stock')say(types.map(([label,price])=>label+' — '+money(price)).join('\n')+'\n'+(intent==='total'?'Po komadu. '+minimum:'Po komadu.'));
        say(intent==='stock'?'Napišite šifru modela koji vas zanima.':'Koja vrsta kalendara vas zanima?');
        if(intent!=='stock')choices(types.map(([name],i)=>[name,i]),i=>result(intent,null,i,n));return;
      }
      const price=types[group][1];
      say((p?title(p):types[group][0])+'\n'+money(price)+' po komadu.'+(n?'\nZa '+n+' komada: '+money(Math.round(price*100)*n/100):'') + arrivalNote(p) + (intent==='total'?'\n'+minimum:''));
      if(!n)say('Za koliko komada želite računicu?');
      if(n && p===current && box && (intent!=='total'||n>=50)){
        const buy=box.querySelector('.kal-buy__add'),qty=box.querySelector('input[type=number]');
        if(buy&&qty&&!buy.disabled&&(!Number(qty.max)||n<=Number(qty.max)))choices([['Dodaj '+n+' kom. u korpu za upit',n]],count=>{dialog.close();qty.value=count;qty.dispatchEvent(new Event('change',{bubbles:true}));buy.click()});
      }
    }
    let lastQuote=[];
    let lastMode="both";
    const formats=[
      /\b(?:7\s*(?:list\w*|l)|sedmolis\w*|sedam list\w*)\b/,
      /\b(?:4\s*(?:list\w*|l)|cetvorolis\w*|cetiri list\w*)\b/,
      /\btrodel\w*\b/, /\b(?:12\s*(?:list\w*|l)|poslovn\w*)\b/,
      /\b(?:ston\w*\s*(?:ii|2)|polozen\w*)\b/, /\b(?:ston\w*|uspravn\w*)\b/
    ];
    function printMode(text){
      const both=/\b(?:sa i bez|bez i sa|sa ili bez|bez ili sa)\b/.test(text);
      if(both || /\bbez\b/.test(text)&&/\bsa? (?:\w+ )?(?:stamp|log|brend)/.test(text)&&/\b(?:i|ili)\s+(?:bez|sa?)\b/.test(text))return 'both';
      if(/\bbez (?:\w+ )?(?:stamp|log|brend)/.test(text))return 'plain';
      if(/\b(?:sa?|uz) (?:\w+ )?(?:stamp|log|brend)/.test(text))return 'printed';
      return '';
    }
    // Customers use "Priroda" for both "Miris prirode" and "Priroda".
    // Keep the format and series when matching those names against the catalogue.
    const natureName=text=>text.replace(/\b(?:miris\s+)?prirod[aeu]\b/g,'priroda');
    const quoteName=p=>natureName(norm(p.name).replace(/^trodelni kalendar /,''));
    function quotePart(segment,context,forStock=false){
      let text=natureName(segment.replace(/\b2027\b/g,' '));
      const code=text.match(/\b400\s?\d{3}\b/)?.[0];
      const productByCode=code && products.find(p=>p.sku===code.replace(/\s/g,''));
      if(code && !productByCode)return null;
      if(code)text=text.replace(code,' ');
      let group=formats.findIndex(pattern=>pattern.test(text));
      if(group>=0)text=text.replace(formats[group],' ');
      if(group>=4)text=text.replace(/\bston\w*\b/g,' ');
      const wall=/\bzidn\w*/.test(text);
      text=text.replace(/\bikon(?:a|e|u|ama|om)\b/g,'ikone')
        .replace(/\bmanastir(?:a|e|ima)?\b/g,'manastiri')
        .replace(/\b(moj[eu]|star[eu]) srbij[eu]\b/g,(_,adj)=>adj.startsWith('moj')?'moja srbija':'stara srbija');
      text=text.replace(/\b(priroda|ikone|moja srbija)\s+2\b/g,'$1 ii');
      if((group===5||group<0) && /\bii\b/.test(text))group=4;
      if(group===4)text=text.replace(/\bii\b/,' ');
      const matchName=p=>group===4 || (forStock && group<0)?quoteName(p).replace(/ ii$/,''):quoteName(p);
      const named=products.filter(p=>new RegExp('\\b'+matchName(p)+'\\b').test(text))
        .sort((a,b)=>matchName(b).length-matchName(a).length);
      const name=named.length?matchName(named[0]):'';
      if(name)text=text.replace(name,' ');
      let candidates=name?named.filter(p=>matchName(p)===name):[];
      if(group>=0)candidates=candidates.filter(p=>kind(p)===group);
      if(wall)candidates=candidates.filter(p=>kind(p)<2);
      if(name&&!candidates.length)return null;
      if(productByCode && ((group>=0&&kind(productByCode)!==group)||(name&&matchName(productByCode)!==name)))return null;
      if(forStock){
        const amounts=text.match(/\b\d+(?:\.\d{3})*\b/g)||[];
        const quantity=amounts.length===1?Number(amounts[0].replaceAll('.','')):null;
        return {hasAmount:amounts.length>0,models:productByCode?[productByCode]:candidates,group,wall,quantity,
          explicit:!!(name||code||group>=0||wall)};
      }
      const product=productByCode||candidates.find(p=>p.id===context?.product?.id)
        ||candidates.find(p=>kind(p)===0)||candidates.find(p=>kind(p)===5)||candidates[0];
      if(product)group=kind(product);
      else if(group<0&&wall)group=context?.group===1?1:0;
      // Accept a quantity without a model only when the rest is ordinary quote wording.
      const numbers=text.match(/[-+]?\d+(?:[.,]\d+)*/g)||[];
      const quantity=numbers.length===1&&/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(numbers[0])?Number(numbers[0].replaceAll('.','')):null;
      const words=text.replace(/[-+]?\d+(?:[.,]\d+)*/g,' ').replace(/[.,?!:;()]/g,' ').trim().split(/\s+/).filter(Boolean);
      const allowed=/^(?:promeni|izmeni|iznosi|iznos|kostalo|izaslo|ispadne|ispada|napisi|posalji|nam|kolicin\w*|jel|imam|bismo|neka|biti|bilo|a|i|ili|od|do|u|na|za|po|sa?|uz|bez|je|su|se|mi|me|nam|bi|bih|da|li|to|te|ovaj|ovih|ove|ovog|tog|taj|onda|toga|ipak|jos|ukupno|samo|sve|zajedno|kolik\w*|kolk\w*|kosta\w*|cen[aeu]|izadje|dodje|izlazi|bilo|bude|treba\w*|zel\w*|hocu|moze\w*|mogu|ako|uzm\w*|uzeli|naruc\w*|poruc\w*|racun\w*|izracun\w*|daj\w*|stavi\w*|dodaj\w*|plus|molim|hvala|pozdrav|dobar|dan|kom\w*|model\w*|sifr\w*|artik\w*|kalenda\w*|zidn\w*|stamp\w*|logotip\w*|logo\w*|brend\w*|moj\w*|nas\w*|vas\w*|din\w*|rsd)$/;
      if(words.some(w=>!allowed.test(w)))return null;
      if(group<0 && !context)return null;
      const itemProduct=product || (group<0?context.product:null);
      return {group:group<0?context.group:group,product:itemProduct,quantity,hasNumber:numbers.length>0,
        explicit:!!(code||name||wall||group>=0),mode:printMode(segment)};
    }
    function showQuote(lines,mode){
      lastQuote=lines.map(line=>({...line}));lastMode=mode;pending=null;
      const card=append('div','','quote');
      let base=0;
      for(const line of lines){
        const price=types[line.group][1];
        const cost=line.quantity*Math.round(price*100);
        const label=(line.product?line.product.name+' · ':'')+types[line.group][0];
        append('div',line.quantity+' × '+label+'\n'+money(price)+' po komadu · '+money(cost/100)+arrivalNote(line.product),'quote-line',card);
        base+=cost;
      }
      append('strong','Ukupno za kalendare: '+money(base/100),'',card);
      if(mode!=='plain'){
        append('div',printInquiry,'quote-note',card);
      }
      append('div',shipping,'quote-note',card);
      quoteControls(card);
      scrollQuote(card);
    }
    function bulkContact(parent){
      const row=append('div','Treba vam veća količina? ','bulk-contact',parent);
      const phone=append('a','Pozovite nas','',row);
      phone.href='tel:+381666551104';
      row.append(' ili ');
      const mail=append('a','pošaljite e-poštu','',row);
      mail.href='mailto:info@demogroup.rs';
      row.append('.');
    }
    function nextButton(parent,label,fn){
      const button=append('button',label,'',parent);
      button.type='button';button.onclick=fn;return button;
    }
    function quoteControls(card){
      thread.querySelectorAll('.quote-controls').forEach(node=>node.remove());
      const actions=append('div','','quote-controls',card);
      const quoted=lastQuote.slice(), mode=lastMode;
      const index=quoted.findIndex(line=>line.group>=4 && !line.product);
      if(index>=0){
        const line=quoted[index];
        const series=line.group===4?'stone dvojke':'stone kečeve';
        append('div','Koji model želite za '+line.quantity+' komada ('+series+')?','quote-line',actions);
        const models=append('div','','quote-buttons',actions);
        for(const product of products.filter(p=>p.stock>0 && kind(p)===line.group)){
          nextButton(models,product.name,()=>showQuote(
            quoted.map((item,i)=>i===index?{...item,product}:item),mode));
        }
      }
      const buttons=append('div','','quote-buttons',actions);
      function follow(action){lastQuote=quoted;lastMode=mode;quoteAction(action,quoted)}
      nextButton(buttons,'Pogledaj modele',()=>follow('models'));
      nextButton(buttons,'Proveri stanje',()=>follow('stock'));
      bulkContact(actions);
    }
    function cheaperQuote(lines){
      const revised=lines.map(line=>{
        const lower={0:1,4:5}[line.group];
        if(lower===undefined)return line;
        const alternative=line.product && products.find(p=>p.stock>0 && kind(p)===lower &&
          quoteName(p)===quoteName(line.product).replace(/ ii$/,''));
        if(line.product&&!alternative)return line;
        return {...line,group:lower,product:alternative};
      });
      const savings=lines.reduce((sum,l,i)=>sum+l.quantity*(Math.round(types[l.group][1]*100)-Math.round(types[revised[i].group][1]*100)),0)/100;
      if(!savings){say('Za ovaj izbor nemam povoljniju varijantu istog motiva u cenovniku. Za ponudu prema količini možete se javiti našem timu.');team();return}
      const changes=revised.flatMap((line,i)=>line===lines[i]?[]:[(line.product?.name||'Kalendar')+' — '+types[line.group][0]+', '+money(types[line.group][1])+' po komadu.'+arrivalNote(line.product)]);
      const base=revised.reduce((s,l)=>s+Math.round(types[l.group][1]*100)*l.quantity,0)/100;
      say(changes.join('\n')+'\nUkupno za kalendare: '+money(base)+'\n'+minimum+'\n'+shipping+'\nUšteda na kalendarima: '+money(savings));
      choices([['Koristi povoljniju varijantu',revised]],value=>showQuote(value,lastMode));
    }
    function quoteAction(action,quote){
      const lines=quote;
      const missing=lines.find(l=>!l.product);
      if(missing){
        say('Za '+missing.quantity+' komada iz grupe „'+types[missing.group][0]+'“ izaberite model.');
        const options=products.filter(p=>kind(p)===missing.group && (action!=='cart'||p.manualStatus!=='rasprodato'));
        if(!options.length){say('Ova grupa je trenutno rasprodata.');link('Pogledajte ostale modele',catalog);return}
        choices(options.map(p=>[p.name+' · '+sku(p),p]),p=>{
          missing.product=p;lastQuote=lines;quoteAction(action,lines);
        });
        return;
      }
      const byId=new Map();
      for(const {product,quantity} of lines){
        const item=byId.get(product.id)||{product,quantity:0};
        item.quantity+=quantity;byId.set(product.id,item);
      }
      const items=[...byId.values()];
      if(action==='models'){
        for(const {product} of items)link(title(product),new URL(product.url,root).href);
      }else if(action==='stock'){
        inv.reload().then(fresh=>{
          const rows=items.map(({product,quantity})=>{
            const entry=fresh.products[product.id];
            if(entry?.manualStatus==='rasprodato')return product.name+' · '+sku(product)+' — trenutno rasprodato.';
            if(inv.arrivalText(entry) && !(entry.stock>0))return product.name+' · '+sku(product)+' — '+inv.arrivalText(entry);
            const stock=entry?.stock;
            if(!Number.isInteger(stock))return product.name+' · '+sku(product)+' — stanje na upit za '+quantity+' kom.';
            return product.name+' · '+sku(product)+' — '+stock.toLocaleString('sr-Latn-RS')+' kom. na stanju. '+(stock>=quantity?'Dovoljno za '+quantity+' kom.':'Za željenih '+quantity +' kom. javite se radi provere.')+(inv.arrivalText(entry)?'\n'+inv.arrivalText(entry):'');
          });
          say('Lager ažuriran '+inv.formatDate(fresh.config.stockUpdatedAt)+'\n'+rows.join('\n'));
        }).catch(()=>{say('Trenutno ne mogu da proverim lager. Dostupnost možete potvrditi sa našim timom.');team()});
      }else{
        if(items.some(i=>i.product.manualStatus==='rasprodato')){
          say('Rasprodati modeli ne mogu u korpu. Izaberite druge modele za upit.');
          link('Pogledajte ostale modele',catalog);return;
        }
        const transferKey=crypto.randomUUID ? crypto.randomUUID() : String(Date.now())+'-'+Math.random().toString(36).slice(2);
        const target=new URL('korpa/index.html',root);target.searchParams.set('izbor',transferKey);
        say('Prenesite modele i količine iz ove računice. Ako je neki od ovih modela već u korpi, koristiće se količina iz razgovora. Upit šaljete iz korpe.');
        const transfer=append('a','Prenesi u korpu za upit','action');
        transfer.href=target.href;
        transfer.onclick=event=>{
          try{sessionStorage.setItem('dgQuote:'+transferKey,JSON.stringify(items.map(i=>({productId:i.product.id,quantity:i.quantity}))))}
          catch{event.preventDefault();say('Korpa trenutno nije dostupna u ovom pregledu. Za upit se možete javiti našem timu.');team()}
        };
        bottom();
      }
    }
    function scrollQuote(card){bottom();if(card.offsetHeight>thread.clientHeight)card.scrollIntoView({block:'start'})}
    function tryQuote(text,previous){
      if(lastQuote.length && !/\d/.test(text) && /(?:samo|sama) (?:cena )?(?:stamp|logo)|koliko (?:je|kosta) (?:sama )?stampa/.test(text)){
        say(printInquiry);team();return true;
      }
      if(/\b(?:lager|stanj\w*|dostup\w*|zalih\w*|raspol\w*)\b|(?:samo|sama) (?:cena )?stamp|koliko kosta stampa|cena stampe/.test(text))return false;
      if(previous && ['print','stock'].includes(previous.intent) && /^\d+[ .\w]*$/.test(text)&&!/[a-z]/.test(text.replace(/kom(?:ada)?/g,'')))return false;
      const adding=/^\+|\b(?:dodaj\w*|jos)\b/.test(text);
      const mode=printMode(text);
      const parts=text.replace(/\b(sa|bez)\s+(?:i|ili)\s+(bez|sa)\b/g,'obevarijante')
        .split(/\s*\+\s*|\s*;\s*|\s*,\s*(?=[a-z]|\d+\s)|\s+\bi\s+|\s+plus\s+/).map(s=>s.replace(/obevarijante/g,'sa i bez')).filter(Boolean);
      if(!/\d/.test(text)&&!lastQuote.length)return false;
      const defaultProduct=selected||current;
      const context=lastQuote.length===1?lastQuote[0]:previous?.group>=0?{group:previous.group,product:previous.p}:defaultProduct?{product:defaultProduct,group:kind(defaultProduct)}:null;
      if(lastQuote.length && !/\d/.test(text) && mode && !/\b(?:na|samo za|osim)\b/.test(text) && /^(?:(?:a|moze|ipak|zelim|jel|koliko|kosta|je|onda|to|ukupno|samo|cena|bi|bilo)\s+)*(?:sa?|bez)\b/.test(text)){
        showQuote(lastQuote,mode);return true;
      }
      if(lastQuote.length>1 && /^(?:a |za |a za )?\d+[?.! ]*$/.test(text)){
        say('Za koji model menjamo količinu? Napišite, recimo, „ipak 100 stonih“.');return true;
      }
      const lines=parts.map((part,i)=>quotePart(part,i===0?context:null));
      if(lines.some(l=>!l)){
        if(parts.length>1 && lines.some(l=>l?.hasNumber)){
          say('Za računicu mi treba količina i naziv ili šifra za svaku stavku. Na primer: 200 ikona i 50 stonih.');return true;
        }
        return false;
      }
      if(lines.length===1&&!lines[0].hasNumber && lines[0].explicit && lastQuote.length){
        const newLine=lines[0];
        const matches=lastQuote.filter(l=>l.group===newLine.group||(l.group<2&&newLine.group<2)||(l.group>=4&&newLine.group>=4));
        const target=matches.length===1?matches[0]:lastQuote.length===1?lastQuote[0]:null;
        if(!target)return false;
        const revised=lastQuote.map(l=>l===target?{...newLine,quantity:l.quantity,product:newLine.product||products.find(p=>p.name===l.product?.name&&kind(p)===newLine.group)}:l);
        showQuote(revised,mode||'both');return true;
      }
      if(!lines.some(l=>l.hasNumber))return false;
      if(lines.some(l=>!Number.isSafeInteger(l.quantity)||l.quantity<1||l.quantity>100000)){
        say('Napišite jednu količinu od 1 do 100.000 komada uz svaki model.');return true;
      }
      if(lines.length===1 && lastQuote.length && /\b(?:ipak|neka bude|promeni|izmeni)\b/.test(text)){
        const line=lines[0];
        const matches=lastQuote.filter(v=>v.group===line.group&&(!line.product||line.product.id===v.product?.id));
        if(matches.length===1){showQuote(lastQuote.map(v=>v===matches[0]?{...v,quantity:line.quantity}:v),mode||'both');return true}
      }
      const modes=new Set(lines.map(l=>l.mode).filter(Boolean));
      const mixed=modes.has('printed')&&modes.has('plain');
      if(mixed && lines.some(l=>!l.mode)){say('Na kojim stavkama želite logo? Uz svaku količinu napišite „sa štampom“ ili „bez štampe“.');return true}
      showQuote(adding?[...lastQuote,...lines]:lines,mixed?'mixed':mode||'both');return true;
    }
    // Keep ambiguous formats open for a follow-up instead of assuming a 7-sheet calendar.
    let stockChoices=[];
    function answerStock(t,was,options){
      const asking=/\b(?:lager\w*|stanj\w*|zalih\w*|dostup\w*|raspolag\w*|raspoloz\w*|stig(?:ao|la|lo|le|li|nu\w*)|stiz\w*|(?:je|su) dos(?:ao|la|le|li|lo)|dolaz\w*|nabavk\w*|imate|ima li|jel ima|je l ima|da li ima|koliko ima|^ima|ostalo|preostalo|rasprodat\w*)\b/.test(t);
      const followUp=was?.intent==='stock' && !/cen[aeu]|kost|kolik[oai] (?:je|su|bi)|stamp|logo|treba|naruc|poruc/.test(t);
      if(!asking && !followUp)return false;
      if(asking && /\s+i\s+|[,;]\s*/.test(t)){
        const parts=t.split(/\s+i\s+|[,;]\s*/).map(s=>quotePart(s,null,true)).filter(v=>v?.explicit);
        if(parts.length>1){
          lastQuote=[];
          if(parts.every(v=>v.models.length===1)){
            parts.forEach(v=>result('stock',v.models[0],kind(v.models[0]),v.quantity));
          }else say('Napišite vrstu uz svaki model ili pošaljite šifre, na primer „400 040 i 400 041 na stanju?“');
          return true;
        }
      }
      const part=quotePart(t,null,true);
      if(!part){
        if(!asking)return false;
        say('Pošaljite naziv i vrstu kalendara ili šifru iz kataloga da proverim stanje.');
        link('Pogledajte sve modele',catalog);
        pending={intent:'stock'};
        return true;
      }
      const {group,quantity,models,wall}=part;
      const specific=part.explicit;
      // A name plus a new quantity starts a calculation. Sheet counts and SKUs
      // have already been removed, so “4 lista” still narrows the previous question.
      if(!asking && specific && part.hasAmount)return false;
      if(!specific && !quantity && !/\b(?:kalendar\w*|model\w*|ov\w+|ih|ga|toliko|jos|isti|njega|njih|stanj\w*|lager\w*|ima|stig\w*|stiz\w*|dostup\w*)\b/.test(t)){
        if(!asking)return false;
        say('Koji kalendar vas zanima? Napišite naziv i vrstu ili šifru modela.');
        pending={intent:'stock'};return true;
      }
      if(!specific && lastQuote.length && !quantity){
        quoteAction('stock',lastQuote);return true;
      }
      if(!specific && !asking && !/^\d+\s*(?:kom\w*)?[.!?]*$/.test(t))return false;
      let list=models;
      if(!list.length && (group>=0||wall)){
        const inGroup=p=>group>=0?kind(p)===group:kind(p)<2;
        list=options.filter(inGroup);
        if(!list.length && was?.intent==='stock' && was.p){
          list=products.filter(p=>inGroup(p) && quoteName(p).replace(/ ii$/,'')===quoteName(was.p).replace(/ ii$/,''));
        }
        if(!list.length)list=products.filter(inGroup);
      }else if(!specific){
        const context=was?.p||selected;
        list=options.length?options:context?[context]:[];
      }else if(options.length && list.length>1){
        const narrowed=list.filter(p=>options.includes(p));
        if(narrowed.length)list=narrowed;
      }
      lastQuote=[];
      const count=quantity||(!asking && options.length?was?.n:null);
      const show=p=>{lastQuote=[];stockChoices=[];selected=p;result('stock',p,kind(p),count)};
      if(list.length===1)show(list[0]);
      else{
        stockChoices=list;
        pending={intent:'stock',n:count};
        if(list.length){
          say('Za koji model da proverim stanje?');
          choices(list.map(p=>[title(p),p]),show);
        }else{
          say('Napišite naziv i vrstu kalendara ili šifru, na primer „Ikone 4 lista“ ili „400 040“.');
          link('Pogledajte sve modele',catalog);
        }
      }
      return true;
    }
    function reply(raw){
      thread.querySelector('.welcome-actions')?.remove();
      let t=norm(raw).trim().replace(/\bustamp/g,'stamp');
      // Match the spoken names before parsing quantities or looking up a format.
      t=t.replace(/\b(?:ston\w*\s+(?:kalendar\w*\s+)?)?(dvoj(?:k(?:a|e|i|u|om|ama)?|aka)|kec(?:a|u|om|ev(?:i|e|a|ima))?)\b/g,
        (_,series)=>series.startsWith('dvoj')?'stoni ii':'stoni');
      const was=pending;pending=null;
      if(/dostav|po[sš]tarin|isporuk|transport|kurir/.test(t) && !/rok|kad[a]? (?:stiz|salj)|koliko (?:dana|traje)/.test(t)){
        const amount=t.match(/(?:^|[^\d.,])(\d{1,3}(?:[. ]\d{3})+|\d+)(?:,(\d{1,2}))?\s*(?:din(?:ar(?:a)?)?\b|rsd\b)/);
        if(amount){
          const value=Number(amount[1].replace(/[. ]/g,''))+Number('0.'+(amount[2]||'0'));
          say((value>data.config.freeShipping.thresholdRsd?'Za porudžbinu od '+money(value)+' dostava je besplatna.':'Za porudžbinu od '+money(value)+' dostava se plaća. '+shipping));
          return;
        }
        const items=t.replace(/(?:\s+i\s+|[,;]\s*)(?:koliko |da li |je li |je |sa |bez )*(?:je |kosta |besplatna )?(?:dostav|postarin|isporuk|transport).*/, '');
        if(/\d/.test(items) && /ikon|prirod|kalendar|ston|zidn|trodel|manastir|poslovn/.test(items) && tryQuote(items,was))return;
        say((/stamp|logotip/.test(t)?minimum+'\n':'')+shipping);return;
      }
      if(/vec[aeui] (?:kolicin|tiraz|narudz)|velik[aui] (?:kolicin|tiraz)|na veliko/.test(t) && !/\d/.test(t)){
        say('Za ponudu za veću količinu javite nam modele i koliko vam komada treba.');team();return;
      }
      const otherTopic=/sve kalendare|koje kalendare|svi modeli|kako.*poruc|prazni|crkven|crveno slovo|katalog|sve modele|reklamn|promotivn|demo\s*shop|olovk|upaljac|notes|rokovnik|solj|agend|kese|minimal|minimum|popust|kontakt|isporuk|dostav|porudzbin|posiljk|paket|moj upit|radno vreme/.test(t);
      const previousChoices=stockChoices;stockChoices=[];
      if(!otherTopic && answerStock(t,was,previousChoices))return;
      if(lastQuote.length && !/\d/.test(t)){
        if(/jeftin|povoljn|usteda|ustedim/.test(t)){cheaperQuote(lastQuote);return}
        if(/lager|stanj|zalih|dostup|ima li (?:ih |ih toliko |toliko)|imate li toliko/.test(t)){quoteAction('stock',lastQuote);return}
        if(!/svi|sve model|ceo katalog/.test(t) && /kako izgleda|pogledaj modele|te modele|ove modele|slik[aeu]|pokazi (?:mi )?(?:modele|ih)/.test(t)){quoteAction('models',lastQuote);return}
        if(/korp|posalj.*upit|poslat.*upit|naruc|poruc|prenesi/.test(t)){quoteAction('cart',lastQuote);return}
      }
      if(/prazni|crkven|katalog|reklamn|minimum|minimal|kontakt|lager|stanj|dostup|korpu/.test(t))lastQuote=[];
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
      if(/upit/.test(t) && /stamp|logo/.test(t)){say(printInquiry);team();return}
      if(/posaljem upit|poslati upit|kako.*(?:naruc|poruc|ponud)|korpa|korpu/.test(t)){say('Na stranici modela izaberite količinu i kliknite na „Dodaj u korpu“. Iz korpe izaberite „Zatražite ponudu“ i unesite podatke za kontakt.');link('Otvorite katalog',catalog);return}
      if(/kontakt|dostav|rok|boja|boje|rabat|popust|radno vreme|fajl|pdv|priprem|placanj/.test(t)){fallback();return}
      // A model typed after a series quote belongs to that series, including names shared by wall calendars.
      const openIndex=lastQuote.findIndex(line=>line.group>=4 && !line.product);
      if(openIndex>=0){
        const requested=natureName(t).replace(/[.!?]+$/,'').trim();
        const model=products.find(p=>kind(p)===lastQuote[openIndex].group &&
          (quoteName(p)===requested || quoteName(p).replace(/ ii$/,'')===requested || p.sku===requested.replace(/\s/g,'')));
        if(model){
          showQuote(lastQuote.map((line,i)=>i===openIndex?{...line,product:model}:line),lastMode);
          return;
        }
      }
      if(tryQuote(t,was))return;
      if(/^stoni(?: ii)?[.!?]?$/.test(t)){result('unit',null,t.includes('ii')?4:5,null);return}
      lastQuote=[];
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
    say('Dobar dan! Za brzu računicu napišite količinu i modele, na primer „200 ikona i 50 stonih“.');
    const welcome=choices([['Katalog kalendara','Gde mogu da vidim sve modele?'],['Štampa logotipa','Kako da pošaljem upit za uštampavanje?'],['Reklamni materijal','Gde mogu da pogledam reklamni materijal?']],reply);
    welcome.classList.add('welcome-actions');
    let opener=launch;
    function openGuide(event){opener=event.currentTarget;dialog.showModal();$('header button').focus()}
    launch.onclick=openGuide;
    if(barLaunch)barLaunch.onclick=openGuide;
    if(inlineLaunch)inlineLaunch.onclick=openGuide;
    $('header button').onclick=()=>dialog.close();dialog.onclose=()=>opener.focus();
    $('.quick').onclick=()=>{welcome.remove();questions()};$('.contact').onclick=()=>{say('Kako da vas kontaktiram?',true);team()};
    function sendMessage(){
      const message=input.value.trim();
      if(!message)return;
      say(/p\W*d\W*v/i.test(norm(message))?'Pitanje za naš tim':message,true);
      reply(message);
      input.value='';
    }
    $('.composer button').addEventListener('click',sendMessage);
    input.addEventListener('keydown',event=>{
      if(event.key==='Enter'&&!event.isComposing&&event.keyCode!==229){
        event.preventDefault();
        sendMessage();
      }
    });
  }
})();

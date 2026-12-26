(() => {
  'use strict';
  const inv = window.dgInventory;
  if (!inv) return;
  const root = inv.rootUrl;
  const catalog = new URL('kalendari/', root).href;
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
    const rates=inv.rates;
    const plainPrices=[rates.wall7,rates.wall4,rates.three,rates.business12,rates.desk2,rates.desk1];
    const types = [
      ['Zidni, 7 listova',114, /7\s*(?:l|list)|sedmol|sedam list/],
      ['Zidni, 4 lista',80, /4\s*(?:l|list)|cetvorol|cetiri list/],
      ['Trodelni',135,/trodel/], ['Poslovni, 12 listova',114,/12\s*list|poslovn/],
      ['Stoni II',111,/stoni\s*(?:ii|2)\b/], ['Stoni',90.4,/ston/]
    ];
    types.forEach((row,i)=>row[1]=plainPrices[i]/100);
    const kind = p => p.id.endsWith('-7-lista')?0:p.id.endsWith('-4-lista')?1:p.id.endsWith('-trodelni')?2:p.id.endsWith('-12-lista')?3:p.id.endsWith('-stoni-2')?4:5;
    const latin = 'a b v g d dj e z z i j k l lj m n nj o p r s t c u f h c c dz s'.split(' ');
    const letters = 'абвгдђежзијклљмнњопрстћуфхцчџш';
    const norm = s => s.toLowerCase().replace(/[а-яђјљњћџ]/g,c=>latin[letters.indexOf(c)]||c).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'dj');
    const money = n => new Intl.NumberFormat('sr-Latn-RS',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2}).format(n)+' din.';
    const shipping = 'Preko 12.000 dinara dostava je besplatna. Do tog iznosa trošak dostave navodimo u ponudi.';
    const withLogo=[rates.logo7,rates.logo4];
    const formatName=['7 listova','4 lista'];
    const unitOffer=g=>formatName[g]+' sa logotipom · '+inv.formatPara(withLogo[g])+' po komadu.';
    const saleInfo='Popust je 60% na zidne i stone kalendare na stanju. Štampa se obračunava po redovnoj ceni. Akcija traje do isteka zaliha.';
    const printInquiry=unitOffer(0)+' '+unitOffer(1)+' '+saleInfo+' Izrada traje 3–4 dana.';
    const minimum = 'Minimalna količina sa logotipom je 50 kalendara ukupno. Možete kombinovati motive i formate, recimo 30 kalendara sa 7 listova i 20 sa 4 lista.';
    const faq = ['Kako da platim?','Kako odobravam izgled pre štampe?','Koliko traje izrada kalendara?','Do kada primate porudžbine?','Koliko košta kalendar sa štampom?','Koja je minimalna količina sa logotipom?','Gde mogu da vidim sve modele?','Gde mogu da pogledam reklamni materijal?','Koji kalendari imaju označene crkvene praznike?','Kako da pošaljem upit za uštampavanje?','Kada je dostava besplatna?','Kakvo je stanje lagera?','Kako da pošaljem upit?'];
    const launch = document.createElement('button');
    launch.type='button';
    launch.className='dg-launch dg-float';
    launch.textContent='Demo Group pomoćnik';
    launch.setAttribute('aria-haspopup','dialog');
    const cartHeader=document.querySelector('[data-cart-page] .dg-direct');
    if(cartHeader) {launch.style.position='static';cartHeader.append(launch)}
    else document.body.append(launch);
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
    *{box-sizing:border-box}dialog{font:16px/1.48 Inter,Arial,sans-serif;color:#1e2834;border:1px solid #ddd;border-radius:18px;background:#fff;position:fixed;inset:auto 18px 18px auto;margin:0;padding:0;width:min(420px,calc(100vw - 32px));height:min(640px,90dvh);max-height:none;box-shadow:0 18px 65px #18222c36}dialog[open]{display:flex;flex-direction:column}dialog::backdrop{background:#12192240}header,footer{padding:14px 16px}header{display:flex;gap:8px;align-items:center;border-top:4px solid #b82230;border-bottom:1px solid #e6e7e9}header .logo{width:42px;height:42px;object-fit:contain;flex:none}header strong,small{display:block}header small:empty{display:none}small{color:#56616b}button,input{font:inherit}button,a{color:#91202c}button{cursor:pointer;background:white;border:1px solid #ded5d6;border-radius:9px;padding:8px 11px;min-height:40px}header button{margin-left:auto;width:44px;font-size:21px}section{flex:1;overflow:auto;min-height:0;padding:14px;background:#faf9f8}p{padding:10px 13px;margin:0 15px 9px 0;background:#fff;border:1px solid #e6e3e1;border-radius:12px;white-space:pre-line;overflow-wrap:anywhere}.mine{margin:0 0 9px 20px;background:#f4e9e9}.choices{display:grid;gap:5px;margin:6px 0 12px}.choices button{text-align:left}.action{display:block;margin:6px 0 10px;font-weight:650;text-underline-offset:3px}.quick{font-size:14px;margin:0 0 7px}footer{border-top:1px solid #e3e3e3}.composer{display:flex;gap:7px}input{min-width:0;flex:1;border:1px solid #aeb2b8;border-radius:8px;padding:9px}.composer button{background:#962431;color:white;border:0}button:focus-visible,input:focus-visible,a:focus-visible{outline:3px solid #1464ab;outline-offset:2px}button:disabled{opacity:.55}@media(max-width:640px){dialog{inset:auto 0 0;width:100%;max-width:none;height:min(680px,94dvh);border-radius:16px 16px 0 0}footer{padding-bottom:max(12px,env(safe-area-inset-bottom))}}dialog:has(.welcome-actions){height:min(490px,92dvh)}.welcome-actions{display:flex;flex-wrap:wrap;gap:7px}.welcome-actions button{font-size:14px}.quote{padding:12px 14px;border:1px solid #e4dedf;border-radius:12px;background:white;margin-bottom:10px}.quote-line{white-space:pre-line;padding:5px 0}.quote-line+.quote-line{border-top:1px solid #eee}.quote strong{display:block;margin-top:7px}.quote-note{font-size:14px;margin-top:8px}.quote strong:last-child{color:#87202b}.quote-controls{margin-top:12px;border-top:1px solid #eee;padding-top:10px}.quote-buttons{display:flex;gap:6px;flex-wrap:wrap}.quote-buttons button{font-size:14px;min-height:40px}.bulk-contact{font-size:14px;color:#50565c;margin-top:9px;line-height:1.5}.bulk-contact a{text-underline-offset:2px}.quote strong{color:#a51d2d}.quote-buttons button:last-child:not(:nth-child(2)){background:#b3212a;color:white}.quote-buttons button{padding:7px 10px}.quote-note{line-height:1.4}button.action{cursor:pointer}header small:empty{display:none}</style>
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
    function link(text,href){const a=append('a',text,'action');a.href=href;if(a.protocol==='https:'){a.target='_blank';a.rel='noopener noreferrer'}bottom()}
    function choices(options,run){const group=append('div','','choices');for(const [label,value] of options){const b=append('button',label,'',group);b.onclick=()=>{group.remove();say(label,true);run(value)}}bottom();return group}
    function questions(){thread.querySelectorAll('.faq').forEach(e=>e.remove());const g=choices(faq.map(s=>[s,s]),reply);g.classList.add('faq');if(dialog.open)g.scrollIntoView({block:'nearest'})}
    function team(){link('Viber','viber://chat?number=%2B381666551107');link('WhatsApp','https://wa.me/381666551107');link('Pozovite Demo Group · 066 655 1107','tel:+381666551107');link('Pišite na info@demogroup.rs','mailto:info@demogroup.rs')}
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
        if(p.manualStatus==='rasprodato' && unavailable(p,'plain',n))return;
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

      if(group>1){lastQuote=[];selected=p||null;pending=null;other();return}
      if(unavailable(p,intent==='print'?'printed':'plain',n))return;
      if(group<0)group=0;
      if(n){showQuote([{quantity:n,product:p,group}],intent==='print'?'printed':'both');return}
      say((p?p.name+' · ':'')+(p||group===1?unitOffer(group):printInquiry)+'\n'+formatName[group]+' bez štampe · '+inv.formatPara(plainPrices[group])+' po komadu.\n'+minimum);
      pending={intent:'price',p,group};
    }
    function other(){
      say('Za ostale vrste kalendara cenu sa logotipom dajemo na upit. Pošaljite nam model i količinu da proverimo dostupnost i pripremimo ponudu.');
      team();
    }

    let lastQuote=[];
    let lastMode="both";
    const formats=[
      /\b(?:7\s*(?:list\w*|l)|sedmolis\w*|sedam list\w*)\b/,
      /\b(?:4\s*(?:list\w*|l)|cetvorolis\w*|cetiri list\w*)\b/,
      /\btrodel\w*\b/, /\b(?:(?:poslovn\w*\s+)?12\s*(?:list\w*|l)|poslovn\w*)\b/,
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
      const product=productByCode||candidates.find(p=>p.id===context?.product?.id && (group>=0||kind(p)===0))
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

    function unavailable(p,mode,amount){
      if(!p || (inv.orderable(data,p) && p.stock>0))return false;
      lastQuote=[];pending=null;
      const sold=p.manualStatus==='rasprodato'||p.stock===0;
      say(title(p)+' — '+(sold?'trenutno rasprodato.':inv.arrivalText(p)||'Dostupnost proveravamo na upit.'));
      const alt=products.find(q=>kind(q)<2 && kind(q)!==kind(p) && quoteName(q)===quoteName(p)
        && q.stock>0 && inv.orderable(data,q));
      if(alt){
        const g=kind(alt);
        const price=mode==='plain'?inv.formatPara(plainPrices[g])+' bez štampe':inv.formatPara(withLogo[g])+' sa logotipom';
        say(alt.name+' · '+formatName[g]+' — na stanju '+alt.stock+' kom. '+
            (amount>alt.stock?'Za veću količinu pošaljite upit.':price+' po komadu.'+(mode==='plain'?'':' Akcija traje do isteka zaliha. Minimum za štampu je 50 komada ukupno.')));
        link('Pogledajte '+alt.name+' · '+formatName[g],new URL(alt.url,root).href);
      }else link('Pogledajte ostale modele',catalog);
      return true;
    }
    function showQuote(lines,mode){
      if(lines.length===1 && unavailable(lines[0].product,mode,lines[0].quantity))return;
      lastQuote=lines.map(l=>({...l})); lastMode=mode; pending=null;
      const walls=lines.filter(l=>l.group===0||l.group===1);
      if(!walls.length){lastQuote=[];selected=lines[0].product||null;pending=null;other();return}
      let total=0,printed=0,sum=0,plainTotal=0;
      const requested=new Map();
      for (const l of walls) if(l.product) requested.set(l.product,(requested.get(l.product)||0)+l.quantity);
      const invalid=[...requested].some(([p,n])=>!(p.stock>=n)||!inv.orderable(data,p));
      const tooFew=walls.reduce((s,l)=>s+((mode==='mixed'?l.mode:mode)==='plain'?0:l.quantity),0)<50;
      const card=append('div','','quote');
      const groups=[...new Set(walls.map(l=>l.group))];
      append('b','Zidni kalendari · '+groups.map(g=>formatName[g]).join(' i '),'',card);
      for(const l of walls){
        const p=l.product,n=l.quantity;
        total+=n;
        const ink=mode==='printed'||mode==='both'||(mode==='mixed'&&l.mode==='printed');
        if(ink)printed+=n;
        const amount=n*(ink?withLogo[l.group]:plainPrices[l.group]);
        sum+=amount;plainTotal+=n*plainPrices[l.group];
        const label=(p?p.name:'kalendar')+(groups.length>1?' ('+formatName[l.group]+')':'');
        append('div',n+' × '+label+(mode==='mixed'?(ink?' sa štampom':' bez štampe'):'')+(invalid||mode==='both'||(ink&&tooFew)?'':' · '+inv.formatPara(amount)),'quote-line',card);
      }
      const issues=[...requested].filter(([p,n])=>p.stock<n||!(p.stock>0)||!inv.orderable(data,p));
      if(issues.length){lastQuote=[];
        for(const [p] of issues)append('strong',p.name+' · '+(p.stock>0?'na stanju '+p.stock+' kom.':inv.arrivalText(p)||'trenutno rasprodato.'),'',card);
        append('div','Izaberite drugi motiv ili nam se javite radi provere.','quote-note',card);
        link('Pogledajte ostale modele',catalog);team();scrollQuote(card);return;
      }
      const ok=printed>=50;
      if(printed && !ok){
        append('strong','Za štampu dodajte još '+(50-printed)+' kom.','',card);
        append('div',minimum,'quote-note',card);
      }
      if(ok){
        append('strong',(mode==='mixed'?'Ukupno · ':'Sa štampom · ')+inv.formatPara(sum),'',card);
        const offers=groups.filter(g=>walls.some(l=>l.group===g&&(mode!=='mixed'||l.mode==='printed'))).map(unitOffer);
        append('div',offers.join(' ')+' Akcija traje do isteka zaliha. Izrada 3–4 dana.','quote-note',card);
      }
      if(mode==='plain'||mode==='both'){
        append(mode==='plain'?'strong':'div','Bez štampe · '+inv.formatPara(plainTotal)+(groups.length===1?' ('+total+' × '+inv.formatPara(plainPrices[groups[0]])+')':''),'quote-note',card);
      }
      if(walls.length!==lines.length)append('div','Zbir obuhvata samo zidne kalendare sa 7 listova i 4 lista. Za ostale modele sa štampom pošaljite upit.','quote-note',card);
      const free=mode==='both'?plainTotal>1200000:(ok||mode==='plain')&&sum>1200000;
      append('div',free?'Besplatna dostava · porudžbina je preko 12.000 dinara.':mode==='both'&&sum>1200000?'Sa štampom je dostava besplatna. '+shipping:shipping,'quote-note',card);
      if(printed>0&&printed<50&&walls.length===1&&walls[0].product?.stock>=50){
        const actions=append('div','','quote-buttons',card);
        nextButton(actions,'Povećaj na 50 kom.',()=>showQuote([{...walls[0],quantity:50}],'printed'));
      }
      quoteControls(card);
      scrollQuote(card);
    }

    function bulkContact(parent){
      const row=append('div','Treba vam veća količina? ','bulk-contact',parent);
      const phone=append('a','Pozovite nas','',row);
      phone.href='tel:+381666551107';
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
      if(quoted.every(l=>l.product&&l.group<2)&& (mode==='plain'||quoted.filter(l=>mode!=='mixed'||l.mode==='printed').reduce((a,l)=>a+l.quantity,0)>=50))
        nextButton(buttons,mode==='both'?'Upit sa štampom':'Pripremi upit',()=>prepare(quoted,mode));
      bulkContact(actions);
    }
    function cheaperQuote(lines){showQuote(lines,'plain')}
    function quoteAction(action,quote){
      const lines=quote;
      const missing=lines.find(l=>!l.product);
      if(missing){
        say('Za '+missing.quantity+' komada iz grupe „'+types[missing.group][0]+'“ izaberite model.');
        const options=products.filter(p=>kind(p)===missing.group && p.stock>0 && inv.orderable(data,p));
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
        if(quote.some(l=>l.group>1)||items.some(i=>i.quantity>i.product.stock)){say('Za ovu kombinaciju prvo proverite dostupnost kod našeg tima.');team();return}if(lastMode!=='plain'&&quote.reduce((s,l)=>s+(lastMode==='mixed'&&l.mode==='plain'?0:l.quantity),0)<50){say(minimum);return}prepare(quote,lastMode);
      }
    }
    function prepare(lines,mode){
      document.dispatchEvent(new Event('dg:prepare'));
      const message='Dobar dan, molim ponudu za kalendare 2027. '+lines.map(l=>(l.product?l.product.name+' ('+sku(l.product)+')':types[l.group][0])+' × '+l.quantity+((mode==='mixed'?l.mode:mode)==='plain'?' bez štampe':' sa logotipom')).join(', ')+'.';
      say(message);
      if(lines.every(l=>l.group<2&&l.product)){
        const rows=new Map();
        for(const l of lines){
          const id=l.product.id;
          const row=rows.get(id)||{productId:id,quantity:0,printed:0,quote:"seven"};
          row.quantity+=l.quantity;
          if((mode==='mixed'?l.mode:mode)!=='plain')row.printed+=l.quantity;
          rows.set(id,row);
        }
        const token=crypto.randomUUID?crypto.randomUUID():String(Date.now())+'-'+Math.random().toString(36).slice(2);
        const target=new URL('korpa/',root);target.searchParams.set('izbor',token);
        const transfer=append('a','Prenesi modele i količine u korpu','action');
        transfer.href=target.href;
        transfer.onclick=event=>{
          try {
            sessionStorage.setItem('dgQuote:'+token,JSON.stringify([...rows.values()]));
          } catch { event.preventDefault();say('Pregledač trenutno ne može da sačuva izbor. Upit možete poslati i porukom.'); }
        };
        append('div','U korpi će se za iste modele koristiti količine iz razgovora. Izbor štampe i obračun u dinarima prenose se zajedno sa modelima.','quote-note');
      }
      share(message,'Kalendari 2027');
    }
    function share(message,subject){
      say('Kopirajte tekst za Viber ili otvorite pripremljenu poruku za WhatsApp. Ako želite štampu, priložite logotip. Ponudu šaljemo najkasnije sledećeg radnog dana po prijemu svih podataka.');
      const b=append('button','Kopiraj upit','action');
      b.onclick=async()=>{try{await navigator.clipboard.writeText(message);b.textContent='Upit je kopiran'}catch{const field=append('textarea',message,'action');field.select();bottom()}};
      link('Viber','viber://chat?number=%2B381666551107');link('WhatsApp','https://wa.me/381666551107?text='+encodeURIComponent(message));link('E-pošta','mailto:info@demogroup.rs?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(message));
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
        say('Za koji model menjamo količinu? Napišite, recimo, „ipak 100 Manastira“.');return true;
      }
      const lines=parts.map((part,i)=>quotePart(part,i===0?context:null));
      if(lines.some(l=>!l)){
        if(parts.length>1 && lines.some(l=>l?.hasNumber)){
          say('Za računicu mi treba količina i naziv ili šifra za svaku stavku. Na primer: 30 Manastira i 20 Vojvodine.');return true;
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
      let t=norm(raw).trim().replace(/\bvojvodin[eu]\b/g,'vojvodina').replace(/\bduha (vremena|srbije)\b/g,'duh $1').replace(/\b(?:vremena lova|lovaca|lovci)\b/g,'vreme lova').replace(/\bmojih ljubimaca\b/g,'moji ljubimci').replace(/\bcveca\b/g,'cvece').replace(/\bautomobila\b/g,'automobili').replace(/\bmirisa prirode\b/g,'miris prirode').replace(/\bustamp/g,'stamp');
      // Match the spoken names before parsing quantities or looking up a format.
      t=t.replace(/\b(?:ston\w*\s+(?:kalendar\w*\s+)?)?(dvoj(?:k(?:a|e|i|u|om|ama)?|aka)|kec(?:a|u|om|ev(?:i|e|a|ima))?)\b/g,
        (_,series)=>series.startsWith('dvoj')?'stoni ii':'stoni');
      t=t.replace(/\bston\w*\s+(?:kalendar\w*\s+)?(?:1|i)(?=\s*(?:bez|sa|[?.!]|$))/g,'stoni');
      const was=pending;pending=null;
      const context=was?.p||selected||current;
      const finalNote='Konačan iznos sa dostavom i rok potvrđujemo najkasnije sledećeg radnog dana nakon prijema upita ili porudžbine.';
      const asksTotal=/\bp\W*d\W*v\b|\bkonac\w*|\b(?:iznos|racun)\b|\bkoliko (?:je )?(?:to )?ukupno\b/.test(t);
      if(/gde (?:se )?(?:nalazite|ste|vas|mogu da vas)|lokacij|vasa adresa|adres[au] (?:stamp|firm|radnj)|^adresa\b|kako (?:da )?(?:dodjem|stignem) do vas|radn[oia] vrem|kada radite|kad radite|do (?:kada?|koliko|kojih)(?: sati)? (?:ste otvoreni|radite)|od koliko (?:sati )?radite|otvoreni|radite li (?:subot|nedelj)|da li radite (?:subot|nedelj)/.test(t) && !/akcij|porudzbin|dostav|rok isporuk/.test(t)){
        say('Demo Group, Janka Veselinovića 30, 15000 Šabac. Radimo od ponedeljka do petka od 08:00 do 16:00.');
        link('Pogledajte na mapi','https://www.google.com/maps/search/?api=1&query=Janka%20Veselinovi%C4%87a%2030%2C%20%C5%A0abac');return;
      }
      if(/priprem/.test(t)&&/naplac|doplac|placa|cena|kosta|besplat|gratis/.test(t)){
        say('Pošaljite nam tekst, fotografiju ili logotip. Proverićemo šta je potrebno za pripremu i u ponudi navesti da li se dodatno naplaćuje. Izradu počinjemo tek kada odobrite prikaz.');team();return;
      }
      if(/akcij|popust|rabat|60\s*%/.test(t)){
        t=t.replace(/60\s*%/g,' ');
        if(/traje|do kad|dokle|vazi/.test(t) || !/\d|ston|zidn|cen[aeu]|koliko kost|lager|stanj/.test(t)){
          say(saleInfo);
          say('Bez štampe po komadu · 7 listova '+inv.formatPara(rates.wall7)+', 4 lista '+inv.formatPara(rates.wall4)+', stoni I '+inv.formatPara(rates.desk1)+', stoni II '+inv.formatPara(rates.desk2));
          say(unitOffer(0)+' '+unitOffer(1)+' '+minimum);return;
        }
        t=t.replace(/\b(?:sa |na )?(?:popust\w*|akcij\w*|rabat\w*)/g,' cena ');
      }

      const approval="Čim nam pošaljete podatke za štampu, sliku ili logotip, šaljemo vam prikaz proizvoda na odobrenje. Štampamo tek kada odobrite izgled.";
      if(/\b(?:prikaz(?:a|u|om)?|vizual|maket[au]|predlog izgleda|probni otisak)\b|kada?.*vid(?:im|eti).*izgled/.test(t) && !/do (?:ponedeljka|utorka|srede|cetvrtka|petka|subote|nedelje)/.test(t)){
        say(approval);return;
      }
      const transit = 'Kurirska dostava traje jedan dan od predaje paketa kuriru.';
      const printing = 'Izrada kalendara sa logotipom traje 3–4 dana od odobrenja prikaza.';
      if(/^(?:kurirska )?(?:dostava|isporuka|kurir)[?!. ]*$/.test(t)){say(printing+' '+transit+' '+shipping);return}
      const timingQuestion = /(?:koliko (?:dugo |dana )?(?:traje|treba|se ceka)|za koliko|koliko dana|\brok\b|kad[a]? .*(?:stiz|dostav|isporu|dobijam)|dan[ae]? posle izrade)/.test(t);
      const sameAsPrinting = /(?:isto|razlik|ukljuc|uracun|ulazi|racuna).*(?:izrad|dostav|isporu)|(?:izrad|dostav|isporu).*(?:isto|razlik|ukljuc|uracun|ulazi|racuna)/.test(t);
      if((timingQuestion && /dostav|isporu|kurir|stize paket|stizu kalendar/.test(t) || sameAsPrinting) && !/besplat|cena|postarin|kosta|olovk|upaljac|rokovnik|fascikl|flajer|ambalaz/.test(t)){
        const extra=/bez (?:stamp|logo)|blanko/.test(t)?'': ' '+printing;
        say(transit+extra+' '+shipping);
        return;
      }
      const priceQuery=t.replace(/\b(?:akcijsk\w*|na akciji)\b/g,' ').replace(/\bkonac\w*\b/g,'').replace(/\s+/g,' ');
      const pricePart=quotePart(priceQuery,was?.group>=0?{product:was.p,group:was.group}:current?{product:current,group:kind(current)}:null);
      const qty=pricePart?.quantity;
      const priceGroup=pricePart?.group;
      const isPlain=printMode(t)==='plain';
      const priceAsked=/cen[aeu]|kost|koliko|kolik[ai]|ukupno|iznos|izadje/.test(t);
      if(pricePart?.product && (priceAsked||printMode(t)||/akcij/.test(t)) && unavailable(pricePart.product,printMode(t),qty))return;
      if(/akcij/.test(t)&&!/[0-9]/.test(t)&&!pricePart?.product){say(printInquiry+' '+minimum);return}
      if((priceGroup===1||priceGroup===0) && !/\b(?:dodaj|jos|ipak|promeni|izmeni)\b/.test(t) && (priceAsked||isPlain||asksTotal||printMode(t)||pricePart.explicit)
        && !/stanj|lager|dostup|ima li|rok|traje|dana|prazni|minimum|kombin|dostav|priprem/.test(t)
        && !(lastQuote.length&&!pricePart.explicit&&!asksTotal) && !(pricePart.hasNumber&&!qty)){
        const prod=pricePart.product, mode=printMode(t);
        if(qty&&qty<=100000){
          showQuote([pricePart],mode||(asksTotal&&qty>=50?'printed':'both'));
        }else if(!pricePart.hasNumber){
          const prefix=prod?prod.name+' · ':'';
          if(mode!=='plain')say(prefix+unitOffer(priceGroup)+' Akcija traje do isteka zaliha. '+minimum);
          if(mode!=='printed')say(prefix+formatName[priceGroup]+' bez štampe · '+inv.formatPara(plainPrices[priceGroup])+' po komadu.');
          if(prod&&!inv.orderable(data,prod))say('Za dostupnost ovog modela javite se našem timu.');
          lastQuote=[];pending={intent:'price',p:prod,group:priceGroup};
        }else{say('Unesite količinu od 1 do 100.000 komada.');return}
        if(asksTotal)say(finalNote);
        return;
      }
      if(priceGroup>1 && (isPlain||priceAsked||asksTotal) && !/stanj|lager|dostup|ima li|rok|traje|dana|prazni/.test(t)){
        if(!products.some(item=>kind(item)===priceGroup && inv.orderable(data,item))){
          say(types[priceGroup][0]+' · Trenutno rasprodato.');return;
        }
        const amount=plainPrices[priceGroup];
        const prod=pricePart.product;
        const titleText=prod?title(prod):types[priceGroup][0];
        const detail=qty>1&&qty<=100000?' Za '+qty+' kom. ukupno '+inv.formatPara(qty*amount):'';
        if(printMode(t)==='printed' && priceGroup>=4 && !prod && !/\b(?:ii|1|2|prvi|drugi)\b/.test(t))say('Bez štampe: Stoni I '+inv.formatPara(plainPrices[5])+', Stoni II '+inv.formatPara(plainPrices[4])+' po komadu.');
        else {
          say(titleText+' bez štampe · '+inv.formatPara(amount)+' po komadu.'+detail);
        }
        if(prod&&!inv.orderable(data,prod))say('Za dostupnost ovog modela javite se našem timu.');
        if(!isPlain)say('Za cenu sa logotipom pošaljite model, količinu i željeni rok.');
        if(asksTotal)say(finalNote);
        if(prod)link('Detalji i upit',new URL(prod.url+'#upit',root).href);
        lastQuote=[];return;
      }
      if(asksTotal && /\d/.test(t) && /\s+i\s+|\+/.test(t) && tryQuote(priceQuery,was)){say(finalNote);return}
      if(asksTotal){
        const generic=priceQuery.match(/(?:^|\s)(\d{1,6})\s*(?:kom\w*\s+)?kalendar\w*\s*[?.!]*$/);
        const count=priceGroup===0?qty:generic?Number(generic[1]):0;
        if(count>0 && count<=100000 && (priceGroup===0 || (generic&&!/stoni|poslovn|trodel|4 list|12 list/.test(t)))){
          const ink=!isPlain && count>=50;
          const total=count*(ink?rates.logo7:rates.wall7);
          const product=pricePart?.product;
          if(product && (!inv.orderable(data,product)||count>product.stock)){
            say('Prvo proveravamo dostupnost tražene količine. '+finalNote);return;
          }
          say('Za '+count+' kalendara sa 7 listova '+(ink?'sa logotipom':'bez štampe')+' iznos je '+inv.formatPara(total)+(!isPlain&&!ink?' Za štampu logotipa potrebno je ukupno 50 komada.':''));
        } else if(!/\d/.test(t)&&document.querySelector('.cart-summary__row--total b')){
          const sum=document.querySelector('.cart-summary__row--total b').textContent;
          if(sum.includes('din.'))say('Iznos za kalendare u vašoj korpi je '+sum);
        }
        say(finalNote+' Za proveru nam pošaljite model, količinu i podatak da li želite štampu logotipa.');return;
      }
      if(/\b(?:placa|plati|uplat|avans|predracun|pouzec|kartic|placen)|kako.*plat\b|kad.*javlja/.test(t)){
        say('Na sajtu nema online plaćanja. Javićemo vam se najkasnije sledećeg radnog dana nakon porudžbine. Tada dogovaramo način plaćanja i potvrđujemo količinu, rok i konačan iznos.');return;
      }
      const leadTime="Rok brendiranja zavisi od proizvoda, vrste štampe i toga da li imate gotovu pripremu. "+approval;
      const services=[
        [/fascikl|fascikal/,'Fascikle','fascikle','tiraž, format, papir i doradu'],
        [/flajer|letak|letk|letac/,'Flajeri i letci','flajeri','tiraž, format, papir i broj strana za štampu'],
        [/knjig|knjiz|monograf/,'Knjige i monografije','knjige-i-monografije','tiraž, format, broj strana i povez'],
        [/ambalaz|kutij/,'Ambalaža i kutije','ambalaza-i-kutije','količinu, dimenzije i namenu'],
        [/casopis|brosur|stamp\w* (?:vas\w* |nas\w* )?katalog|katalog\w* (?:za |na )?stamp|kataloge\b.*(?:radite|stampate)/,'Katalozi i časopisi','katalozi-i-casopisi','tiraž, format, broj strana i povez'],
        [/korporativn|vizit|memorandum/,'Korporativna štampa','korporativna-stampa','vrstu proizvoda, format i tiraž'],
        [/majic|tekstil|dukseric/,'Štampa na tekstilu','stampa-na-tekstilu','vrstu tekstila, količinu, boju i poziciju štampe'],
        [/gravur|gravir/,'Laserska gravura','gravura','predmet, materijal, broj komada i dimenzije gravure'],
        [/digitaln\w* stamp/,'Digitalna štampa','digitalna-stampa','format, podlogu i broj komada'],
        [/of+set/,'Ofset štampa','offset-stampa','tiraž, format, vrstu papira i doradu'],
        [/blokov|blokic|rokovnic|rokovn.*(?:po meri|blok)/,'Rokovnici i blokovi','rokovnici-i-blokovi','model, format, količinu i željenu doradu'],
        [/promotivn\w* proizvod/,'Promotivni proizvodi','promotivni-proizvodi','model, boju, količinu i poziciju logotipa']
      ];
      const service=services.find(([re])=>re.test(t));
      if(service && !/kalendar/.test(t)){
        lastQuote=[];stockChoices=[];
        const [,label,path,details]=service;
        say(label+' · Cena na upit. Pošaljite nam '+details+' i željeni rok. Ponudu šaljemo najkasnije sledećeg radnog dana po prijemu svih podataka.');
        say(approval);
        link('Zatražite ponudu · '+label,new URL(path+'/#upit',root).href);return;
      }
      if(/odobr|prikaz(?!i)|izgled.*stamp|probni otisak/.test(t) && !/prikazi/.test(t)){
        say(approval);return;
      }
      const promo=[
        [/\bolov(?:k|ak)|\bhemijsk/,'Olovke','kategorija/olovke'],
        [/\b(?:rokovni[kc]|notes|agend)/,'Notesi i rokovnici','kategorija/kancelarija/notesi-i-agende'],
        [/\bsolj/,'Šolje','katalog.html?search=%C5%A1olje'],
        [/\bupaljac/,'Upaljači','katalog.html?search=upalja%C4%8D'],
        [/\b(?:kes[aeu]|torb)/,'Torbe i kese','kategorija/torbe-i-putovanje']
      ].filter(([re])=>re.test(t));
      if((promo.length||/demo\s*shop|(?:reklamn|promotivn).*materijal|poslovn.*poklon/.test(t))&&!/kalendar|ikon[eau]|srbija/.test(t)){
        lastQuote=[];stockChoices=[];
        const plain=/bez (?:stamp|logo)|blanko/.test(t);
        say(plain?'Roba bez štampe se isporučuje za jedan radni dan.':'Za ponudu pošaljite model, boju, količinu i logotip ako ga imate. '+leadTime);
        if(!promo.length)link('Reklamni materijal · DemoShop','https://demoshop.rs/');
        for(const [,title,path] of promo)link(title+' · DemoShop','https://demoshop.rs/'+path);
        if(promo.length){
          const counts=t.match(/\b\d{1,6}\b/g)||[];
          const count=counts.length===1&&promo.length===1&&Number(counts[0])>0?' · '+Number(counts[0])+' kom.':'';
          const message='Dobar dan, molim ponudu za reklamni materijal. '+promo.map(p=>p[1]).join(', ')+count+(plain?' Bez štampe.':' Sa štampom logotipa.');
          const button=append('button','Pripremi upit','action');
          button.type='button';button.onclick=()=>{
            button.remove();document.dispatchEvent(new Event('dg:prepare'));say(message);
            say('Dopišite šifru modela, boju, '+(count?'':'količinu i ')+'željeni rok.'+(plain?'':' Pošaljite tekst, sliku ili logotip.'));
            share(message,'Reklamni materijal');
          };
        }
        bottom();return;
      }
      if(/brendir/.test(t)&&!/kalendar|ikon|srbija/.test(t)){say(leadTime);return}
      if(/\b(?:do (?:ponedeljka|utorka|srede|cetvrtka|petka|subote|nedelje|sutra|prekosutra|vikenda|kraja nedelje)|za (?:sutra|prekosutra|petak|vikend))\b/.test(t)){
        if(/prikaz|predlog izgleda/.test(t)){say(approval);return}
        const timing=/bez (?:stamp|logo)|blanko/.test(t)
          ?'Rok isporuke kalendara bez štampe je jedan radni dan.'
          :printing;
        say(timing+(timing===printing?' '+transit:'')+' Porudžbine za kalendare primamo do 20. januara 2027. Pošaljite nam model, količinu i mesto isporuke da proverimo da li možemo da ispoštujemo željeni rok.');team();return;
      }
      const simpleWords=t.replace(/[?.!,]/g,' ').trim().split(/\s+/);
      const shortQuestion=simpleWords.every(w=>/^(?:za|sa|bez|koliko|kosta|je|mi|treba|cena|kalendara?|jedan|stamp\w*|kom\w*|logo\w*|\d+)$/.test(w));
      if(!lastQuote.length && context && !/\b(?:7|4|12)\s*list|sedmol|stoni|trodel|poslovn|\b400\s?\d{3}/.test(t)
        && shortQuestion
        && /\d|cen|kost|stamp|logo/.test(t)){
        if(kind(context)>1){other();return}
        const n=t.match(/\d+/g);
        if(n?.length===1 && Number(n[0])>0 && Number(n[0])<=100000 && !/[-.,]\d/.test(t)){
          showQuote([{product:context,group:kind(context),quantity:Number(n[0])}],printMode(t)||'both');return
        }
        if(!n){result('unit',context,kind(context),null);return}
      }
      if(/^(?:koliko (?:kosta|je) |cena |cena za )?(?:jedan )?(?:kalendar[a]? )?(?:sa (?:mojim )?(?:stampom|logotipom)|sa 7 listova sa stampom)[?!. ]*$/.test(t)&&(!lastQuote.length||/kalendar/.test(t))){
        say(printInquiry+' '+minimum);pending={intent:'price',group:0};lastQuote=[];
        choices([50,100,200].map(n=>[n+' kom.',n]),n=>showQuote([{group:0,quantity:n}],'printed'));return
      }
      if(/viber|whats|telefon|kontakt/.test(t)){team();return}
      if(/do kad|poslednj.*rok/.test(t)){say('Kalendare za 2027. možete poručiti do 20. januara 2027.');return}
      if(/ponud/.test(t)&&/kada|kad |brzo|rok|koliko|salje/.test(t)){say('Pošaljite proizvod, količinu, rok i logotip za štampu. Ponudu šaljemo najkasnije sledećeg radnog dana po prijemu svih podataka.');return}
      if(/rok\b|isporuk.*bez (?:stamp|logo)|koliko.*(?:traje|dana)|kad.*(?:stiz|gotov|salje|isporuk)|vreme izrade/.test(t)){
        say(/bez (?:stamp|logo)|blanko/.test(t)?'Roba bez štampe se isporučuje za jedan radni dan.':/brendir|reklamn|olovk|upaljac|solj|notes|rokovnik/.test(t)?leadTime:printing+' '+transit);return
      }
      if(/priprem|fajl/.test(t)){say(approval);team();return}
      if(!lastQuote.length&&!/\d/.test(t)&&/^(?:koliko (?:je|kosta) |cena )?(?:kalendar[a]? )?(?:sa|bez) (?:stamp\w*|logo\w*)[.?! ]*$/.test(t)){
        say(printMode(t)==='plain'?'Kalendar sa 7 listova bez štampe košta '+inv.formatPara(rates.wall7)+' po komadu.':printInquiry+' '+minimum);pending={group:0,intent:'price'};return
      }
      if(shortQuestion&&!lastQuote.length&&!was&&/\d+/.test(t)&&!/\b400\s?\d{3}\b/.test(t)&&!/\b2027\b/.test(t)){
        const n=t.match(/\d+/g);
        if(n&&n.length===1&&+n[0]>0&&+n[0]<=100000){showQuote([{group:0,quantity:+n[0]}],printMode(t)||'both');return}
      }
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
      if(/katalog|svi modeli|sve modele|sve kalendare|gde.*(?:model|kalendar)|koje kalendare/.test(t)){say('Sva 32 modela su u katalogu kalendara za 2027. Pretraga radi po nazivu i šifri.');link('Pogledajte sve modele',catalog);link('Reklamni materijal · DemoShop','https://demoshop.rs/');return}
      if(/minimum|minimal|najmanj|mesam|mesaj|mesat|pomes|kombin|razlicit.*model|istih|isti model|istog model|manje od 50/.test(t)){say(minimum);return}
      if(/upit/.test(t)&&/stamp|logo/.test(t)){say('Pošaljite nam naziv modela, količinu, željeni rok i logotip. Pomažemo oko pripreme.');team();return}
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
    say('Dobar dan! Napišite koliko kalendara želite i koje motive. Možete ih kombinovati.');
    const welcome=choices([...(current&&kind(current)!==0?[]:[['30 Manastira i 20 Vojvodine sa štampom','30 Manastira i 20 Vojvodine sa štampom']]),['Koliko košta sa štampom?','Koliko košta sa štampom?'],['Katalog kalendara','Gde mogu da vidim sve modele?'],['Reklamni materijal','Gde mogu da pogledam reklamni materijal?']],reply);
    welcome.classList.add('welcome-actions');
    let opener=launch;
    function openGuide(event){opener=event.currentTarget;dialog.showModal();$('header button').focus()}
    launch.onclick=openGuide;
    document.addEventListener('dg:estimate',event=>{
      openGuide({currentTarget:event.detail.opener});welcome.remove();
      const lines=event.detail.lines.map(l=>({group:l.id.endsWith('-4-lista')?1:0,quantity:l.quantity,product:products.find(p=>p.id===l.id)}));
      say(lines.map(l=>l.quantity+' × '+l.product.name+' ('+formatName[l.group]+')').join(' + ')+' sa logotipom',true);
      showQuote(lines,'printed');
    });
    if(barLaunch)barLaunch.onclick=openGuide;
    if(inlineLaunch)inlineLaunch.onclick=openGuide;
    $('header button').onclick=()=>dialog.close();dialog.onclose=()=>opener.focus();
    $('.quick').onclick=()=>{welcome.remove();questions()};$('.contact').onclick=()=>{say('Kako da vas kontaktiram?',true);team()};
    function sendMessage(){
      const message=input.value.trim();
      if(!message)return;
      say(message,true);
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

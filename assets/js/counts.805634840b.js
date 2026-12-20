// Same-origin counts only. No submitted values, URLs, contact details or user identifiers.
(() => {
  if(navigator.doNotTrack==='1'||navigator.globalPrivacyControl)return;
  const count=event=>{
    try {
      if(localStorage.getItem('dgNoCounts')==='1')return;
      fetch('/brojac',{method:'POST',body:event,mode:'same-origin',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true}).catch(()=>{});
    } catch {}
  };
  document.addEventListener('click',e=>{
    const a=e.composedPath().find(node=>node.matches?.('a[href]'));if(!a)return;
    const key=a.protocol==='tel:'?'poziv':a.protocol==='viber:'?'viber':a.hostname==='wa.me'?'whatsapp':a.protocol==='mailto:'?'email':'';
    if(key)count(key);
  },true);
  for(const [key,event] of Object.entries({'dg:cart-open':'korpa_otvorena','dg:cart-add':'korpa_dodato','dg:order-ok':'porudzbina','dg:prepare':'priprema_upita','dg:estimate':'obracun'}))
    document.addEventListener(key,()=>count(event));
  document.querySelector('[data-order-form]')?.addEventListener('input',()=>count('porudzbina_pocela'),{once:true});
  // Group tagged visits by a fixed set of channels. Never forward the query string.
  const source=new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
  if(['instagram','ig','facebook','fb','google','demoshop'].includes(source)){
    count('izvor_'+(source==='ig'?'instagram':source==='fb'?'facebook':source));
  }
  // Only count returning from the form once. Do not count a direct visit to /hvala/.
  window.addEventListener('submit',e=>{
    if(e.defaultPrevented||!e.target.matches('form.form:not([data-order-form])'))return;
    if(!e.target.querySelector('input[name="_next"][value$="/hvala/"]'))return;
    try{sessionStorage.setItem('dgPendingInquiry',String(Date.now()))}catch{}
  });
  try{
    const key='dgPendingInquiry';
    const then=Number(sessionStorage.getItem(key));
    if(then){
      sessionStorage.removeItem(key);
      if(/^\/hvala\/(?:index.html)?$/.test(location.pathname)&&Date.now()-then<1800000)count('upit_potvrda');
    }
    const no=document.getElementById('dg-no-counts');
    if(no){no.checked=localStorage.getItem('dgNoCounts')==='1';
      no.onchange=()=>no.checked?localStorage.setItem('dgNoCounts','1'):localStorage.removeItem('dgNoCounts');}
  }catch{}
})();

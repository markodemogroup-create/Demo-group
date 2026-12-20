// Cloudflare Pages. No public read endpoint. Daily counts in D1 when DG_STATS is bound.
// Without D1, the event names are available in the Pages Function logs.
const names=new Set(['obracun','priprema_upita','poziv','viber','whatsapp','email','porudzbina','upit_potvrda','korpa_otvorena','korpa_dodato','porudzbina_pocela','izvor_instagram','izvor_facebook','izvor_google','izvor_demoshop']);
export async function onRequest({request,env}){
  const empty=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
  if(request.method!=='POST')return empty(405);
  if(request.headers.get('origin')!==new URL(request.url).origin)return empty(403);
  if(!/^text\/plain\b/i.test(request.headers.get('content-type')||'')||!/^([1-9]|1[0-9]|20)$/.test(request.headers.get('content-length')||''))return empty(400);
  const event=await request.text();
  if(!names.has(event))return empty(400);
  const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Belgrade'}).format(new Date());
  if(env.DG_STATS){
    const db=env.DG_STATS;
    await db.batch([
      db.prepare('CREATE TABLE IF NOT EXISTS dg_daily (day TEXT NOT NULL,event TEXT NOT NULL,n INTEGER NOT NULL,PRIMARY KEY(day,event))'),
      db.prepare('INSERT INTO dg_daily(day,event,n) VALUES (?,?,1) ON CONFLICT(day,event) DO UPDATE SET n=n+1').bind(day,event)
    ]);
  }else console.info('dg_count',day,event);
  return empty(204);
}

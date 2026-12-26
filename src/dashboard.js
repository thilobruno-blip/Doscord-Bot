import { createServer } from 'node:http';
import { openStore } from './store.js';
const store = openStore();
const port = Number(process.env.DASHBOARD_PORT || 3000);
const page = `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>MythicWorld Dashboard</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#141124;color:#eeeafa;font:16px system-ui,sans-serif}
main{max-width:760px;margin:48px auto;padding:24px}h1{color:#c6b5ff;margin-bottom:4px}p{color:#c5bdd7}
section{background:#211b37;border:1px solid #393052;border-radius:16px;padding:24px;margin:20px 0}
label{display:block;margin:14px 0 6px}input,button{font:inherit;border-radius:9px;padding:11px 14px}
input{width:100%;background:#151126;color:white;border:1px solid #51446e}
button{border:0;background:#a78bfa;color:#17112c;font-weight:650;cursor:pointer;margin-top:14px}
#status{min-height:24px;color:#d4c5ff}li{padding:7px}small{color:#b7accb}
</style></head><body><main>
<h1>🏰 MythicWorld</h1><p>Discord Bot Dashboard</p>
<section><h2>Server auswählen</h2><label for="guild">Discord-Server-ID</label><input id="guild" placeholder="Server-ID eingeben"><button id="load">Einstellungen laden</button></section>
<section><h2>Willkommen</h2><p>Leerlassen, um die Begrüßung zu deaktivieren.</p><label for="channel">Kanal-ID</label><input id="channel" placeholder="Textkanal-ID"><button id="save">Einstellungen speichern</button><p id="status" role="status"></p><small>Für Begrüßungen muss WELCOME_ENABLED=true gesetzt sein.</small></section>
<section><h2>🏆 XP-Rangliste</h2><ol id="ranking"></ol></section>
<script>
const el=id=>document.getElementById(id);
let loaded='';
async function request(url,options){
  const res=await fetch(url,options);const data=await res.json();
  if(!res.ok) throw Error(data.error||'Fehler');return data;
}
el('load').onclick=async()=>{
  const guild=el('guild').value.trim();
  try{
    const data=await request('/api/settings?guild='+encodeURIComponent(guild));
    loaded=guild;el('channel').value=data.welcome||'';el('ranking').replaceChildren();
    for(const row of data.top){const li=document.createElement('li');li.textContent=row.user+' · '+row.xp+' XP';el('ranking').append(li)}
    el('status').textContent='Einstellungen geladen.';
  }catch(e){loaded='';el('status').textContent=e.message}
};
el('save').onclick=async()=>{
  try{
    if(!loaded||loaded!==el('guild').value.trim()) throw Error('Bitte zuerst den Server laden.');
    await request('/api/settings',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({guild:loaded,channel:el('channel').value.trim()})});
    el('status').textContent='Einstellungen gespeichert.';
  }catch(e){el('status').textContent=e.message}
};
</script></main></body></html>`;
const validId = value => typeof value === 'string' && /^\d{17,20}$/.test(value);
function json(res,code,data){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(data))}
createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://127.0.0.1');
    if(req.method==='GET' && url.pathname==='/'){
      res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(page);
    }
    if(req.method==='GET' && url.pathname==='/api/settings'){
      const guild=url.searchParams.get('guild');
      if(!validId(guild)) return json(res,400,{error:'Ungültige Server-ID.'});
      return json(res,200,{welcome:store.welcome(guild)||'',top:store.top(guild)});
    }
    if(req.method==='POST' && url.pathname==='/api/settings'){
      if(!req.headers['content-type']?.startsWith('application/json')) return json(res,400,{error:'JSON erwartet.'});
      let body='';for await(const chunk of req){body+=chunk;if(body.length>2048) return json(res,413,{error:'Anfrage zu groß.'})}
      const {guild,channel}=JSON.parse(body);
      if(!validId(guild)||typeof channel!=='string'||(channel && !validId(channel))) return json(res,400,{error:'Ungültige Server- oder Kanal-ID.'});
      store.setWelcome(guild,channel||null);return json(res,200,{ok:true});
    }
    json(res,404,{error:'Seite nicht gefunden.'});
  }catch(e){console.error(e);if(!res.headersSent) json(res,400,{error:'Anfrage konnte nicht verarbeitet werden.'})}
}).listen(port,'127.0.0.1',()=>console.log('MythicWorld Dashboard: http://127.0.0.1:'+port));

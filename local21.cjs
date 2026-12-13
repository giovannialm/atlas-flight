'use strict'
const crypto=require('node:crypto'),http=require('node:http'),os=require('node:os')
function install({ipcMain,app,local,db}){
 local.exec(`PRAGMA journal_mode=WAL;
 CREATE TABLE IF NOT EXISTS flights(id INTEGER PRIMARY KEY,title TEXT,start INTEGER,end INTEGER);
 CREATE TABLE IF NOT EXISTS track(flight INTEGER,t INTEGER,lat REAL,lon REAL,hdg REAL,alt REAL,kt REAL,PRIMARY KEY(flight,t));
 CREATE TABLE IF NOT EXISTS papers(id TEXT PRIMARY KEY,cycle TEXT,saved INTEGER,bytes BLOB);
 CREATE TABLE IF NOT EXISTS terrain(id TEXT PRIMARY KEY,profile TEXT);`)
 db.exec('PRAGMA query_only=ON')
 const sql=s=>local.prepare(s),now=Date.now
 let server,url='',snapshot={},flight=null
 function close(){server?.close();server?.closeAllConnections?.();server=null;url='';snapshot={}}
 app.on('before-quit',close)
 async function share(){
  if(server)return url
  const host=Object.values(os.networkInterfaces()).flat().find(a=>a.family==='IPv4'&&!a.internal&&/^(192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))?.address
  if(!host)throw Error('Sem rede local privada')
  const route='/'+crypto.randomBytes(14).toString('hex')
  server=http.createServer((req,res)=>{
   res.setHeader('Cache-Control','no-store');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff')
   if(req.method!=='GET'||![route,route+'/data'].includes(req.url)){res.writeHead(404);return res.end()}
   if(req.url!==route){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(snapshot))}
   res.setHeader('Content-Type','text/html; charset=utf-8')
   res.end(`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><title>Atlas Companion</title><style>body{background:#081524;color:#e4f4ff;font:18px system-ui;max-width:760px;margin:8vh auto;padding:24px}b{color:#5ee1c8;letter-spacing:3px}main{white-space:pre-wrap;background:#12283d;padding:22px;border-radius:18px;line-height:1.8;overflow-wrap:anywhere}</style><b>ATLAS / COMPANION</b><h1 id=r>Voo local</h1><main id=m>Conectando…</main><p>Somente simulação</p><script>async function tick(){try{const d=await(await fetch(location.pathname+'/data')).json();r.textContent=d.route||'Voo local';m.textContent=d.body||'Aguardando Atlas'}catch{m.textContent='Conexão interrompida'}}tick();setInterval(tick,2000)</script>`)
  })
  await new Promise((resolve,reject)=>{server.once('error',e=>{close();reject(e)});server.listen(0,host,resolve)})
  return url='http://'+host+':'+server.address().port+route
 }
 function valid(x){return Array.isArray(x)&&x.length===5&&x.every(Number.isFinite)&&Math.abs(x[0])<=90&&Math.abs(x[1])<=180}
 function sample(x){
  if(!flight||!valid(x))return
  const t=now()
  sql('INSERT OR IGNORE INTO track VALUES(?,?,?,?,?,?,?)').run(flight,t,...x)
  sql('UPDATE flights SET end=? WHERE id=?').run(t,flight)
 }
 let busy=false
 ipcMain.handle('local21',async(_,op,v)=>{
  if(op==='share')return share()
  if(op==='close'){close();return ''}
  if(op==='snapshot'){if(url)snapshot={route:String(v.route).slice(0,80),body:String(v.body).slice(0,4000)};return !!url}
  if(op==='start'){if(!flight)flight=sql('INSERT INTO flights(title,start,end) VALUES(?,?,?)').run(String(v).slice(0,120),now(),now()).lastInsertRowid;return flight}
  if(op==='stop'){flight=null;return true}
  if(op==='cycles')return sql('SELECT id,at FROM airac32 ORDER BY at DESC').all()
  if(op==='restore'){
   const old=sql('SELECT at FROM airac32 WHERE id=?').get(v)
   if(!old||old.at>=require('./airac32.cjs').cycleAt().at)throw Error('Sem versão anterior')
   sql("INSERT OR REPLACE INTO prefs(k,v) VALUES('pinnedCycle21',?)").run(JSON.stringify(old.at));return true
  }
  if(op==='history')return {flight,url,rows:sql('SELECT f.*,COUNT(t.t) AS samples,MAX(t.alt) AS peak FROM flights f LEFT JOIN track t ON f.id=t.flight GROUP BY f.id ORDER BY f.id DESC LIMIT 200').all()}
  if(op==='track')return sql('SELECT * FROM track WHERE flight=? ORDER BY t').all(v)
  if(op==='papers')return sql('SELECT id,cycle,saved,length(bytes) size FROM papers ORDER BY saved DESC').all()
  if(op==='delete')return sql('DELETE FROM papers WHERE id=?').run(v).changes
  if(op==='paper')return sql('SELECT bytes FROM papers WHERE id=? AND cycle=?').get(v,require('./airac32.cjs').cycleAt().id)?.bytes
  if(op==='download'){
   if(busy)throw Error('Download em andamento')
   const [k,g,n]=JSON.parse(v)
   if(!/^[A-Z0-9]{4}$/.test(k)||!['SID','STAR','IAC','ADC','AGMC'].includes(g)||typeof n!=='string'||n.length>240)throw Error('Carta inválida')
   busy=true
   try{
    const data=await require('./charts.cjs')(k,g,n)
    if(data.length>30000000||Buffer.from(data.slice(0,5)).toString()!=='%PDF-')throw Error('PDF inválido')
    sql('INSERT OR REPLACE INTO papers VALUES(?,?,?,?)').run(v,require('./airac32.cjs').cycleAt().id,now(),data)
    return data.length
   }finally{busy=false}
  }
  if(op==='terrain'){
   if(!Array.isArray(v)||v.length<2||v.length>80||!v.every(p=>p.length===2&&valid([...p,0,0,0])))throw Error('Perfil inválido')
   const id=JSON.stringify(v),hit=sql('SELECT profile FROM terrain WHERE id=?').get(id)
   if(hit)return JSON.parse(hit.profile)
   const r=await fetch('https://api.open-meteo.com/v1/elevation?latitude='+v.map(p=>p[0]).join(',')+'&longitude='+v.map(p=>p[1]).join(','),{signal:AbortSignal.timeout(16000),redirect:'error'})
   if(!r.ok)throw Error('Elevação indisponível')
   const h=(await r.json()).elevation
   if(h?.length!==v.length||!h.every(Number.isFinite))throw Error('Perfil incompleto')
   sql('INSERT OR REPLACE INTO terrain VALUES(?,?)').run(id,JSON.stringify(h))
   return h
  }
  throw Error('Operação desconhecida')
 })
 return {sample,close}
}
module.exports={install}

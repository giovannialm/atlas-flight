'use strict'
const day=86400000,period=28*day,anchor=Date.UTC(2026,0,22)
function cycleAt(t=Date.now()){
 const at=anchor+Math.floor((t-anchor)/period)*period
 const year=new Date(at).getUTCFullYear()
 const id=String(year).slice(-2)+String(1+Math.floor((at-Date.UTC(year,0,1))/period)).padStart(2,'0')
 return {id,at,next:at+period}
}
const layers=['vw_aerovia_baixa_v2','vw_aerovia_alta_v2','waypoint_aisweb']
function parse(data,current){
 const points=Object.create(null),edges=[]
 const check=(ok)=>{if(!ok)throw Error('Dados incompletos ou inválidos')}
 const name=s=>typeof s==='string'&&/^[-A-Za-z0-9 ._]{1,18}$/.test(s)&&!Object.hasOwn(Object.prototype,s)
 function add(id,p){
  check(name(id)&&Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&Math.abs(p[0])<86&&Math.abs(p[1])<=180)
  points[id]=p
 }
 data.forEach((d,i)=>{
  const list=d.features
  check(list.length>=[750,2400,6500][i]&&list.length===Number(d.totalFeatures)&&list.length===Number(d.numberReturned))
  let latest=0
  for(const f of list){
   const q=f.properties
   const date=i===2?q[Object.keys(q).find(k=>k.startsWith('efetiv'))]:q.effectived
   if(date)latest=Math.max(latest,Date.parse(date.slice(0,10)+'T00:00:00Z'))
   if(i===2){add(q.ident,[q.latitude,q.longitude]);continue}
   const coords=f.geometry.coordinates,a=q.from_fix_ident,b=q.to_fix_ident
   const direction={BOTH:'N',BACKWARD:'B',FORWARD:'F'}[q.direction]
   check(typeof direction==='string'&&name(q.text_designator)&&coords.length>=2&&[q.lower_limit,q.upper_limit].every(v=>v===null||Number.isFinite(v)))
   add(a,coords[0].slice().reverse());add(b,coords.at(-1).slice().reverse())
   edges.push([a,b,i+1,q.text_designator,direction,q.lower_limit,q.upper_limit])
  }
  // An unchanged airway layer may predate the active cycle. Never install future data.
  check(Number.isFinite(latest)&&latest>0&&latest<=current.at)
  if(i===2&&latest!==current.at)throw Error('O GeoAISWEB ainda não confirma o ciclo vigente')
 })
 return {points,edges,id:current.id,at:current.at}
}
async function download(c){
 const docs=await Promise.all(layers.map(async n=>{
  const r=await fetch('https://geoaisweb.decea.mil.br/geoserver/ICA/wfs?service=WFS&request=GetFeature&version=1.0.0&typeName=ICA:'+n+'&outputFormat=application/json&srsName=EPSG:4326',{signal:AbortSignal.timeout(30000),redirect:'error'})
  if(!r.ok)throw Error('GeoAISWEB indisponível')
  let size=0,chunks=[]
  for await(const b of r.body){if((size+=b.length)>40000000)throw Error('Limite de dados');chunks.push(b)}
  return JSON.parse(Buffer.concat(chunks).toString())
 }))
 return parse(docs,c)
}
function install(ipc,db){
 db.exec('CREATE TABLE IF NOT EXISTS airac32 (id TEXT PRIMARY KEY, at INTEGER, data TEXT)')
 let running
 ipc.handle('airac32',async(_,force)=>{
  const c=cycleAt(),mode='auto'
  let xp={off:true};try{xp=require('./xp26.cjs').status(mode)}catch{}
  if(force===true)db.prepare("DELETE FROM prefs WHERE k='pinnedCycle21'").run()
  const pinned=JSON.parse(db.prepare("SELECT v FROM prefs WHERE k='pinnedCycle21'").get()?.v||'null')
  const read=()=>db.prepare('SELECT data FROM airac32 WHERE at<=? AND at>=? ORDER BY at DESC LIMIT 1').get(pinned&&pinned<=c.at?pinned:c.at,anchor+11*period)
  let saved=read(),base=saved?JSON.parse(saved.data):{id:'2612',at:anchor+11*period},error=''
  if(force===true||(!pinned&&base.id!==c.id))try{
   running??=download(c).then(x=>{
    db.prepare('INSERT OR REPLACE INTO airac32 VALUES(?,?,?)').run(x.id,x.at,JSON.stringify(x))
    return x
   }).finally(()=>{running=null})
   base=await running
  }catch(e){error='Não foi possível validar o pacote GeoAISWEB. Base anterior preservada.'}
  return {current:c,xp,base,error,pinned}
 })
}
module.exports={install,cycleAt,download,parse}

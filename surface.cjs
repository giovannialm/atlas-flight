const supported=new Set(['runway','taxiway','taxilane','apron','hangar','terminal','helipad','parking_position','jet_bridge'])
function parse(data){
 if(!Array.isArray(data.elements)||data.remark)throw Error('OSM indisponível')
 return data.elements.flatMap(({tags:t={},geometry:g,id})=>{
 let kind=t.aeroway||t.building
 if(!supported.has(kind)||!g||g.length<2||!g.every(p=>p&&Number.isFinite(p.lat)&&Number.isFinite(p.lon)))return []
 return [[kind,(t.ref||t.name||'').slice(0,160),Number.parseFloat(t.width)||0,g.map(p=>[p.lat,p.lon]),id,t.surface||'',t.area==='yes']]
 })
}
let pending=new Map()
async function load(db,local,k){
 const airport=db.prepare('select info,runways from airports where code=?').get(k)
 if(!airport)throw Error('ICAO')
 local.exec('create table if not exists surfaces(code text primary key, stamp integer, body text)')
 const old=local.prepare('select * from surfaces where code=?').get(k)
 if(old&&Date.now()-old.stamp<30*86400000)return JSON.parse(old.body)
 if(pending.has(k))return pending.get(k)
 const [lat,lon]=JSON.parse(airport.info)
 const radius=Math.round(Math.min(6500,Math.max(1700,...JSON.parse(airport.runways).map(r=>(+r[2]||0)*.305+600))))
 const query='[out:json][timeout:45];way["aeroway"](around:'+radius+','+lat+','+lon+');out geom;'
 const task=(async()=>{
 try{
 const r=await fetch('https://overpass-api.de/api/interpreter?data='+encodeURIComponent(query),{headers:{'User-Agent':'AtlasFlight/1.4 desktop simulator'},signal:AbortSignal.timeout(95000)})
 if(!r.ok)throw Error('OSM')
 const features=parse(await r.json())
 local.prepare('insert or replace into surfaces values(?,?,?)').run(k,Date.now(),JSON.stringify(features))
 return features
 }catch(e){if(old)return JSON.parse(old.body);throw e}finally{pending.delete(k)}
 })()
 pending.set(k,task);return task
}
module.exports={parse,load}

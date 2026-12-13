'use strict'
function simulatorPlan21(text,format){
 let rows=[],cycle='',cruise=0
 const parseDms=(value,lat)=>{
  const m=value.trim().match(/^([NSEW])\s*(\d+)°\s*(\d+)'\s*([0-9.]+)"$/i)
  if(!m||!(lat?/^[NS]$/i:/^[EW]$/i).test(m[1])||+m[3]>=60||+m[4]>=60)throw Error('Coordenada inválida')
  return (/^[SW]$/i.test(m[1])?-1:1)*(+m[2]+m[3]/60+m[4]/3600)
 }
 if(format==='fms'){
  const list=text.trim().split(/\r?\n/).map(s=>s.trim()).filter(Boolean)
  const at=list.findIndex(s=>/^NUMENR\s+\d+$/.test(s))
  if(at<0||Number(list[at].split(/\s+/)[1])!==list.length-at-1)throw Error('Arquivo FMS 1100 incompleto')
  cycle=text.match(/\bCYCLE\s+(\d{4})\b/)?.[1]||''
  rows=list.slice(at+1).map(s=>{const a=s.split(/\s+/);if(a.length!==6)throw Error('Ponto FMS inválido');return [a[1],+a[4],+a[5]]})
 }else{
  if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error('XML não suportado')
  const xml=new DOMParser().parseFromString(text,'application/xml')
  if(xml.querySelector('parsererror'))throw Error('PLN inválido')
  cruise=Number(xml.querySelector('CruisingAlt')?.textContent)
  rows=Array.from(xml.querySelectorAll('ATCWaypoint'),w=>{
   const [lat,lon]=w.querySelector('WorldPosition').textContent.split(',')
   return [w.querySelector('ICAOIdent')?.textContent||w.getAttribute('id'),parseDms(lat,true),parseDms(lon,false)]
  })
 }
 if(rows.length<2||rows.length>400)throw Error('O plano precisa conter entre 2 e 400 pontos.')
 const points=[],route=[],config=Ops21.defaults()
 if(cruise>=500&&cruise<=65000)config.cruise=cruise
 if(cycle)config.cycle=cycle
 for(const [i,[key,lat,lon]] of rows.entries()){
  if(!Number.isFinite(lat+lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw Error('Posição fora da faixa')
  let id=String(key||'').toUpperCase().replace(/[^A-Z0-9_]/g,'').slice(0,14)||'PT'+i
  if(i===0||i===rows.length-1){
   if(!A[id]||A[id][7]==='f'||Geo27.distance(loc(id),[lat,lon])>12)throw Error('Confira o aeroporto '+id+' no plano.')
  }else{
   if((A[id]&&Geo27.distance(loc(id),[lat,lon])>.1)||points.some(p=>p[0]===id&&Geo27.distance(p.slice(1),[lat,lon])>.1)){
    id='USR'+i;while(A[id]||points.some(p=>p[0]===id))id+='X'
   }
   if(!A[id])points.push([id,lat,lon])
  }
  route.push(id)
 }
 return {speed:Math.round(speed),route,points,ops:config,procedures:{},rways:['','']}
}

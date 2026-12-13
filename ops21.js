'use strict'
const Ops21=(()=>{
const presets={C172:[115,25,5500],BE58:[175,75,8500],AT76:[255,740,18000],A320:[440,2450,35000],A20N:[440,2200,35000],B738:[445,2550,35000],B77W:[480,7500,37000],CUSTOM:[320,1000,25000]}
const str=x=>typeof x==='string'||typeof x==='number'?String(x).trim().slice(0,120):''
const num=(x,max=1e8,min=0)=>str(x)&&Number.isFinite(+x)&&+x>=min&&+x<=max?+x:null
const code=x=>str(x).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,12)
const array=x=>Array.isArray(x)?x:x?[x]:[]
function normalize(j){
 const a=j?.origin,b=j?.destination,g=j?.general||{},f=j?.fuel||{},t=j?.times||{}
 const from=code(a?.icao_code),to=code(b?.icao_code)
 if(!from||!to)throw Error('Plano SimBrief indisponível ou inválido.')
 const units=code(j.params?.units),mult=['LBS','LB'].includes(units)?.45359237:['KGS','KG'].includes(units)?1:null
 function mass(v){return mult&&num(v)!=null?Math.round(+v*mult):null}
 const fix=array(j.navlog?.fix??(Array.isArray(j.navlog)?j.navlog:[]))
 if(fix.length>600)throw Error('Plano muito longo.')
 let skipped=0
 const fixes=[]
 for(const p of fix){
 const name=code(p?.ident)
 if(name===from||name===to)continue
 const x=num(p?.pos_lat,85,-85),y=num(p?.pos_long,180,-180)
 if(!name||x===null||y===null){skipped++;continue}
 fixes.push({name,x,y,alt:num(p.altitude_feet,65000,-1500),kt:num(p.groundspeed,999,1),via:code(p.via_airway)})
 }
 if(!fixes.length&&str(g.route).toUpperCase()!=='DCT')throw Error('O plano não contém fixos com coordenadas válidas.')
 return {from,to,fixes,skipped,units,alt:code(array(j.alternate)[0]?.icao_code),aircraft:code(j.aircraft?.icaocode||j.aircraft?.icao_code),number:code(g.icao_airline)+code(g.flight_number),cruise:num(g.initial_altitude,65000,1),cycle:code(j.params?.airac||j.params?.airac_cycle),route:typeof g.route==='string'?g.route.slice(0,3000):'',run:[a,b].map(p=>code(p.plan_rwy).replace(/^RWY?/,'').replace(/^(\d)([LCR]?)$/,'0$1$2')),trip:mass(f.enroute_burn),block:mass(f.plan_ramp),reserve:mass(f.reserve),taxi:mass(f.taxi),alternateFuel:mass(f.alternate_burn),payload:mass(j.weights?.payload),tow:mass(j.weights?.est_tow),ete:num(t.est_time_enroute,360000,1),dep:num(t.sched_out),arr:num(t.sched_in),distance:num(g.route_distance,40000),callsign:code(g.callsign)}
}
function defaults(){return {aircraft:'CUSTOM',burn:1000,cruise:25000,alternate:'',reserve:45,taxi:10,cycle:'',rules:'IFR',legs:{},ofp:null}}
function restore(d){
 const s=defaults()
 if(!d)return s
 for(const k of ['burn','cruise','reserve','taxi'])if(num(d[k],k==='burn'?50000:k==='cruise'?65000:600)!==null)s[k]=Number(d[k])
 s.aircraft=code(d.aircraft)||'CUSTOM';s.alternate=code(d.alternate);s.rules=d.rules==='VFR'?'VFR':'IFR';s.cycle=/^\d{4}$/.test(d.cycle)?str(d.cycle):''
 if(d.legs&&typeof d.legs==='object')for(const [k,v] of Object.entries(d.legs).slice(0,800))if(/^\d+:[A-Z0-9_]{1,14}$/.test(k))s.legs[k]={alt:num(v?.alt,65000,-1500),kt:num(v?.kt,999,1)}
 if(d.ofp&&typeof d.ofp==='object')s.ofp=d.ofp
 return s
}
function estimate(points,config,speed,dist,alternate){
 let nm=0,minutes=0
 const rows=points.map((n,i)=>{
 const key=i+':'+n.key,custom=config.legs[key]||{},leg=i?dist(points[i-1].p,n.p):0,kt=custom.kt||speed
 nm+=leg;minutes+=60*leg/kt
 return {...n,id:key,leg,nm,minutes,kt,alt:custom.alt}
 })
 const extra=rows.length&&alternate?dist(rows.at(-1).p,alternate):0
 const fuel=m=>Math.round(m*config.burn/60)
 return {rows,nm,minutes,extra,trip:fuel(minutes),block:fuel(minutes+60*extra/speed+config.reserve+config.taxi)}
}
return {defaults,restore,normalize,estimate,presets}
})()
if(typeof module!=='undefined')module.exports=Ops21

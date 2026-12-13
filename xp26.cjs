'use strict'
const fs=require('fs'),path=require('path')
let source
const lines=f=>fs.readFileSync(f,'utf8').split(/\r?\n/)
function init(mode){
 const local=process.env.LOCALAPPDATA
 for(const ver of [12,11]){
  let roots
  try{roots=lines(path.join(local,'x-plane_install_'+ver+'.txt'))}catch{continue}
  for(const root of roots.map(r=>r.trim()).filter(r=>/^[a-z]:[\\/]/i.test(r)))for(const base of ['Custom Data','Resources/default data']){
   if(mode==='default'&&base==='Custom Data')continue
   const dir=path.join(root,base)
   if(!fs.existsSync(path.join(dir,'CIFP')))continue
   try{
    const index=new Map(),stations=[]
    let cycle=''
    for(const file of ['earth_fix.dat','earth_nav.dat']){
     const nav=file==='earth_nav.dat'
     for(const line of lines(path.join(dir,file))){
      if(!cycle)cycle=line.match(/data cycle (\d+)/)?.[1]||''
      const a=line.trim().split(/\s+/)
      if(nav&&!['2','3','12','13'].includes(a[0]))continue
      const i=nav?7:2,id=a[i],region=a[i+2],p=nav?[+a[1],+a[2]]:[+a[0],+a[1]]
      if(!id||!region||!p.every(Number.isFinite))continue
      if(nav&&a[0]==='3'&&Number.isFinite(+a[6])&&Math.abs(+a[6])<90)stations.push({p,variation:+a[6]})
      const key=region+':'+id
      if(!index.has(key))index.set(key,[])
      index.get(key).push({p,owner:a[i+1],nav})
     }
    }
    return {dir,index,cycle,stations,stamp:fs.statSync(path.join(dir,'earth_fix.dat')).mtimeMs}
   }catch{}
  }
 }
 return {}
}
const distance=(p,q)=>Math.hypot(p[0]-q[0],(p[1]-q[1])*Math.cos(q[0]*Math.PI/180))
function parse(k,rows,{index,cycle,stations=[]},center){
 let variation=null,range=4
 for(const station of stations){
  const d=distance(center,station.p)
  if(d<range){range=d;variation=station.variation}
 }
 function resolve(id,region,nav,ref){
  if(!id)return
  const score=o=>(o.owner===k?0:o.owner==='ENRT'?10:30)+(o.nav===nav?0:50)+distance(o.p,ref)
  return (index.get(region+':'+id)||[]).filter(o=>distance(o.p,center)<12).sort((a,b)=>score(a)-score(b))[0]?.p
 }
 const groups=new Map(),thresholds={},elevations={}
 for(const row of rows){
  const [type,text]=row.split(':')
  if(!text)continue
  if(type==='RWY'){
   const m=text.match(/^RW(\d\d[LRC]?)\s*,.*;([NS])(\d\d)(\d\d)(\d{4}),([EW])(\d{3})(\d\d)(\d{4})/)
   if(m&&/^[-+]?\d+$/.test(text.split(",")[3]?.trim()))elevations[m[1]]=Number(text.split(",")[3])
   if(m)thresholds[m[1]]=[2,6].map(i=>('SW'.includes(m[i])?-1:1)*(+m[i+1]+m[i+2]/60+m[i+3]/360000))
   continue
  }
  if(!['APPCH','SID','STAR'].includes(type))continue
  const a=text.split(',').map(t=>t.trim()),[num,kind,id,via,fix,region]=a
  if(!id||a.length<12)continue
  const g=type==='APPCH'?'IAC':type,key=g+':'+id
  if(!groups.has(key))groups.set(key,{g,id,parts:new Map()})
  const {parts}=groups.get(key),pk=kind+':'+via
  if(!parts.has(pk))parts.set(pk,{kind,via,legs:[]})
  parts.get(pk).legs.push({fix,region,flag:a[8],leg:a[11],nav:a[6]==='D',turn:a[9],course:a[20],alt:a[23],constraint:[a[22],a[23],a[24],a[26],a[27]],extent:a[21],radius:a[11]==='RF'?Number(a[17])/1000:Number(a[19])/10,origin:a[11]==='RF'?resolve(a[30],a[31],false,center):['AF','FD'].includes(a[11])?resolve(a[13],a[14],true,center):null})
 }
 const options=[]
 for(const {g,id,parts} of groups.values()){
  const final=g==='IAC',dep=g==='SID'
  const all=[...parts.values()],rw=all.filter(t=>/^RW\d/.test(t.via))
  const transitions=all.filter(t=>final?t.kind==='A':(dep?['3','6']:['1','4']).includes(t.kind)&&t.via&&!rw.includes(t))
  const common=all.filter(t=>!rw.includes(t)&&!transitions.includes(t)&&(!final||t.kind!=='A')&&(!t.via||t.via==='ALL'))
  const match=final&&id.match(/^([A-Z])(\d\d[LRC]?)(.*)$/)
  if(final&&(!match||!common.length))continue
  for(const runway of rw.length?rw:[null]){
   const target=final?match[2]:runway?.via.slice(2)||''
   const main=runway?.legs||[],base=common.flatMap(t=>t.legs)
   const middle=dep?[...main,...base]:[...base,...main]
   if(!middle.length)continue
   for(const trans of transitions.length?(final?[null,...transitions]:transitions):[null]){
    const legs=dep?[...middle,...(trans?.legs||[])]:[...(trans?.legs||[]),...middle]
    const points=[],codes=[],ops=[],limits=[]
    let partial=false,ref=center
    let missed=false,missedFrom=null,missedLegs=[]
    for(const [legIndex,a] of legs.entries()){
     if(final&&(/^RW\d/.test(a.fix)||a.flag[2]==='M'))missed=true
     const hold=['HM','HF','HA'].includes(a.leg)
     const threshold=final&&/^RW\d/.test(a.fix)
     const p=threshold?thresholds[a.fix.slice(2)]:resolve(a.fix,a.region,a.nav,ref)
     if(missed){
      if(threshold){missedFrom=p;ref=p||ref;continue}
      if(!missedFrom&&!missedLegs.length)missedFrom=points.at(-1)
      missedLegs.push({...a,kind:a.leg,id:a.fix,p,missed:true,variation})
      if(p)ref=p
      continue
     }
     const special=!['IF','TF','DF','CF'].includes(a.leg)
     if(!missed&&(special||!p))partial=true
     const prev=codes.length-1
     if(!missed&&p&&codes.at(-1)!==a.fix){codes.push(a.fix);limits.push(a.constraint);points.push(p);ref=p}
     if(special||!p){
      ops.push({kind:a.leg,nextTurn:legs[legIndex+1]?.turn,nextKind:legs[legIndex+1]?.leg,turn:a.turn,course:a.course,alt:a.alt,extent:a.extent,origin:a.origin,radius:a.radius,
       prev,at:codes.length-1,p,id:a.fix,missed,variation})
     }
     if(final&&a.flag[3]==='M')missed=true
    }
    if(!codes.length)continue
    const type=final?({I:'ILS',L:'LOC',R:'RNP',D:'VOR/DME',V:'VOR',N:'NDB',P:'GPS',X:'LDA',S:'VOR'}[match[1]]||match[1]):''
    const label=(final?type+' '+match[3].replace(/^-/,'')+' '+target:id)+(trans?' via '+trans.via:'')
    options.push({g,target,label,codes,points,ops,limits,missedFrom,missedLegs,missedElevation:elevations[target],partial,n:['XP',k,g,id,target,trans?.via||''].join(':')})
   }
  }
 }
 return {cycle,thresholds,options}
}
function read(k,center,mode){
 if(mode==="off")return null
 if(!/^[A-Z0-9]{4}$/.test(k)||!Array.isArray(center))return null
 try{
  if(!source||source.mode!==mode)source={...init(mode),mode}
  if(source.dir)return parse(k,lines(path.join(source.dir,'CIFP',k+'.dat')),source,center)
 }catch{}
 return null
}
function status(mode){
 if(mode==='off')return {off:true}
 try{if(source?.dir&&fs.statSync(path.join(source.dir,'earth_fix.dat')).mtimeMs!==source.stamp)source=null}catch{source=null}
 if(!source?.dir)source=null
 if(!source||source.mode!==mode)source={...init(mode),mode}
 return {cycle:source.cycle||null}
}
module.exports={read,parse,status}

'use strict'
// Optional no-wind preview for user-entered enroute legs only.
// Never modify a procedure, a discontinuity, a constrained fix or a filed export.
function plannedTurns21(input,nodes,kt,options){
 const skips=options.over||[]
 const radius=(kt*.514444)**2/(9.80665*Math.tan((options.bank||25)*Math.PI/180)*1852)
 const result=[],segments=input.map(s=>({...s}))
 const eligible=nodes.filter(n=>['fix','radio','manual'].includes(n.type)&&!n.refs27&&!n.limit28&&!skips.includes(n.key))
 const norm=a=>(a+540)%360-180
 for(let i=0;i<segments.length;i++){
  const a=segments[i],b=segments[i+1]
  if(!b||!options.turns||a.gap||b.gap||a.curve||b.curve||a.phase||b.phase||a.b!==b.a||!eligible.some(n=>n.p===a.b)){result.push(a);continue}
  const h=Geo27.bearing(a.b,a.a)+180,delta=norm(Geo27.bearing(b.a,b.b)-h)
  const d=radius*Math.tan(Math.abs(delta)*Math.PI/360)
  if(Math.abs(delta)<5||Math.abs(delta)>140||!Number.isFinite(d)||d>.43*Math.min(a.length,b.length)){result.push(a);continue}
  const entry=Geo27.move(a.b,h+180,d),exit=Geo27.move(b.a,h+delta,d)
  const center=Geo27.move(entry,h+90*Math.sign(delta),radius)
  const pts=Geo27.arc(entry,exit,{origin:center,radius,turn:delta>0?'R':'L'})
  if(!pts){result.push(a);continue}
  a.b=entry;b.a=exit;result.push(a)
  for(let j=1;j<pts.length;j++)result.push({...a,a:pts[j-1],b:pts[j],curve:true,flyBy:true})
 }
 let distance=0
 return result.map(s=>{s.length=Geo27.distance(s.a,s.b);distance+=s.length;s.end=distance;return s})
}

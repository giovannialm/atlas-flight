'use strict'
const Geo27=(()=>{
 const rad=Math.PI/180,R=3440.065
 const distance=(a,b)=>2*R*Math.asin(Math.min(1,Math.sqrt(Math.sin((b[0]-a[0])*rad/2)**2+Math.cos(a[0]*rad)*Math.cos(b[0]*rad)*Math.sin((b[1]-a[1])*rad/2)**2)))
 function bearing(a,b){
  const x=a[0]*rad,y=b[0]*rad,l=(b[1]-a[1])*rad
  return Math.atan2(Math.sin(l)*Math.cos(y),Math.cos(x)*Math.sin(y)-Math.sin(x)*Math.cos(y)*Math.cos(l))/rad
 }
 function move(p,course,nm){
  const x=p[0]*rad,t=course*rad,d=nm/R
  const y=Math.asin(Math.sin(x)*Math.cos(d)+Math.cos(x)*Math.sin(d)*Math.cos(t))
  return [y/rad,p[1]+Math.atan2(Math.sin(t)*Math.sin(d)*Math.cos(x),Math.cos(d)-Math.sin(x)*Math.sin(y))/rad]
 }
 function arc(a,b,o){
  const c=o.origin
  if(!c||!a||!b||!['R','L'].includes(o.turn))return
  const r=distance(c,a),s=distance(c,b),tol=Math.max(.12,r*.025)
  if(!r||Math.abs(r-s)>tol||o.radius&&Math.abs(r-o.radius)>tol)return
  const start=bearing(c,a),sign=o.turn==='L'?-1:1
  const sweep=(sign*(bearing(c,b)-start)+360)%360
  if(sweep>300||sweep<.01)return
  const count=Math.ceil(sweep/2)
  const pts=[a]
  for(let i=1;i<count;i++)pts.push(move(c,start+sign*sweep*i/count,r+(s-r)*i/count))
  pts.push(b)
  return pts
 }
 function trueCourse(o){
  if(!/^\d{4}T?$/.test(o.course))return
  const t=o.course.endsWith('T')
  if(!t&&o.variation==null)return
  return parseInt(o.course,10)/10+(t?0:o.variation)
 }
 function hold(o,kt){
  const h=trueCourse(o),p=o.p
  if(!p||h==null||!['L','R'].includes(o.turn))return
  const sign=o.turn==='L'?-1:1,r=kt/(60*Math.PI)
  const length=o.extent.startsWith('T')?kt*Number(o.extent.slice(1))/600:Number(o.extent)/10
  if(!(length>0&&length<100))return
  const track=[p]
  function turn(t){
   const center=move(track.at(-1),t+90*sign,r)
   for(let i=1;i<=60;i++)track.push(move(center,t+sign*(3*i-90),r))
  }
  turn(h)
  track.push(move(track.at(-1),h+180,length))
  turn(h+180)
  track.push(p)
  return track
 }
 function intercept(a,course,o){
  if(!a||course==null||!o.origin||!(o.radius>0))return
  const alpha=(bearing(a,o.origin)-course)*rad,d=distance(a,o.origin)
  const along=d*Math.cos(alpha),disc=o.radius**2-(d*Math.sin(alpha))**2
  if(disc<0)return
  for(let t of [along-Math.sqrt(disc),along+Math.sqrt(disc)]){
   if(t<=0||t>60)continue
   const p=move(a,course,t)
   const pts=arc(p,o.p,o)
   if(pts&&pts.length<92)return [a,...pts]
  }
 }
 function build(item,start,kt=180){
  const features=[]
  if(!item?.ops)return features
  for(const o of item.ops){
   const a=item.points[o.prev]||(item.g==='SID'?start:null)
   const f={g:item.g,o,idx:o.at,kind:'gap',pts:[]}
   if(item.g==='SID'&&o.prev===-1&&o.kind==='DF'&&o.id==='RW'+String((Number(item.runway?.slice(0,2))+17)%36+1).padStart(2,'0')+({R:'L',L:'R',C:'C'}[item.runway?.[2]]||'')){
    continue
   }
   if(['RF','AF'].includes(o.kind)){
    const prev=features.at(-1)
    const join=prev?.o.kind==='CI'&&prev.idx===o.prev&&o.kind==='AF'
    const pts=join?intercept(a,trueCourse(prev.o),o):arc(a,o.p,o)
    if(join&&pts){features.pop();f.intercept=true}
    if(pts){f.kind='arc';f.pts=pts}
    f.idx=o.prev
   }else if(['HM','HF','HA'].includes(o.kind)){
    const pts=hold(o,kt)
    if(pts){f.kind='hold';f.pts=pts}
    else f.kind='unknownHold'
   }else if(['CA','VA','VM','VI','CI','FC','FD','FM','FA'].includes(o.kind)){
    const from=o.p||a,h=trueCourse(o)
    let length=4
    if(o.kind==='FC'&&+o.extent>0)length=+o.extent/10
    if(o.kind==='FD'&&from&&o.origin&&distance(from,o.origin)<.05&&+o.extent>0)length=+o.extent/10
    if(from&&h!=null){f.kind='vector';f.pts=[from,move(from,h,length)]}
   }
   features.push(f)
  }
  return features
 }
 return {build,bearing,move,distance,arc,hold}
})()
if(typeof module!=='undefined')module.exports=Geo27

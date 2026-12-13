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
 function build(item,start,kt=180,elevation,gradient=4){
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
    // Only continuous, altitude-terminated initial climbs with a known course.
    if(item.g==='SID'&&['CA','VA'].includes(o.kind)&&o.prev===-1&&o.at===-1&&from&&h!=null&&item.points[0]&&item.ops.filter(v=>v.prev===-1&&!v.missed).length===1){
     const nm=(Number(o.alt)-elevation)/(gradient*.01*6076.115)
     if(nm>0&&nm<Math.min(30,distance(from,item.points[0]))){
      const top=move(from,h,nm),dest=item.points[0],delta=(bearing(top,dest)-h+540)%360-180
      const turn=['L','R'].includes(o.nextTurn)?o.nextTurn:delta<0?'L':'R'
      const curve=['DF','TF'].includes(o.nextKind)&&Math.abs(delta)<150&&tangent32(top,h,dest,turn,kt)
      if(curve){features.push({...f,kind:'arc',pts:[from,...curve],estimated:true});continue}
     }
    }
    let length=4
    if(o.kind==='FC'&&+o.extent>0)length=+o.extent/10
    if(o.kind==='FD'&&from&&o.origin&&distance(from,o.origin)<.05&&+o.extent>0)length=+o.extent/10
    if(from&&h!=null){f.kind='vector';f.pts=[from,move(from,h,length)]}
   }
   features.push(f)
  }
  return features
 }
 // All distances in NM. No wind. A turn ends tangent to the direct leg.
 function tangent32(start,h,p,turn,kt){
  const sign=turn==='R'?1:turn==='L'?-1:0
  if(!sign)return
  const radius=(kt*.514444)**2/(9.80665*Math.tan(20*rad)*1852)
  const center=move(start,h+90*sign,radius),d=distance(center,p)
  if(d<=radius)return
  const initial=bearing(center,start)
  const end=bearing(center,p)-sign*Math.acos(radius/d)/rad
  const sweep=((end-initial)*sign+720)%360
  if(sweep>285)return
  const count=Math.max(1,Math.ceil(sweep/3))
  return [start,...Array.from({length:count},(_,i)=>move(center,initial+sign*sweep*(i+1)/count,radius)),p]
 }
 function join32(a,h,p,inbound){
  const c=bearing(a,p),d=distance(a,p),det=Math.sin((inbound-h)*rad)
  if(Math.abs(det)<.045)return
  const u=d*Math.sin((inbound-c)*rad)/det,v=d*Math.sin((c-h)*rad)/det
  if(u<=0||v<=0||u+v>Math.max(30,d*3))return
  return move(a,h,u)
 }
 function missedPath(item,kt=180,gradient=4){
  const features=[],legs=item.missedLegs||[]
  let start=item.missedFrom,alt=item.missedElevation,lastCourse
  for(const [i,o] of legs.entries()){
   const f={g:'IAC',o,kind:'gap',pts:[]},next=legs[i+1],p=o.p,h=trueCourse(o)
   if(['HM','HF','HA'].includes(o.kind)){
    const pts=hold(o,kt)
    if(pts){f.kind='hold';f.pts=pts}
   }else if(['RF','AF'].includes(o.kind)){
    const pts=arc(start,p,o)
    if(pts){f.kind='missed';f.pts=pts}
   }else if(['TF','DF','CF','IF'].includes(o.kind)){
    if(start&&p&&distance(start,p)<.001){start=p;continue}
    if(start&&p&&o.kind!=='IF'){
     f.kind='missed';f.pts=[start,p]
     if(o.kind==='DF'&&lastCourse!=null&&['L','R'].includes(o.turn)){
      const curve=tangent32(start,lastCourse,p,o.turn,kt)
      if(curve){f.pts=curve;f.estimated=true}
      else {f.kind='gap';f.pts=[]}
     }else if(o.kind==='CF'&&lastCourse!=null&&h!=null){
      const j=join32(start,lastCourse,p,h)
      if(j){f.pts=[start,j,p];f.estimated=true}
      else if(Math.abs((bearing(start,p)-h+540)%360-180)>8){f.kind='gap';f.pts=[]}
     }
    }
   }else if(['CA','VA','VM','VI','CI','FA','FM','FC','FD'].includes(o.kind)){
    const from=p||start
    let end,estimate=false
    if(from&&h!=null){
     if(['CA','VA','FA'].includes(o.kind)&&Number.isFinite(alt)&&/^\d+$/.test(o.alt)&&+o.alt>alt){
      const nm=(+o.alt-alt)/(gradient*.01*6076.115)
      if(nm>.01&&nm<30){end=move(from,h,nm);estimate=true}
     }else if(['VI','CI'].includes(o.kind)&&next?.kind==='CF'&&next.p&&trueCourse(next)!=null){
      end=join32(from,h,next.p,trueCourse(next));estimate=true
     }else if(o.kind==='FC'&&+o.extent>0)end=move(from,h,+o.extent/10)
     if(!end&&['CI','VI'].includes(o.kind)&&next?.kind==='AF'){
      const pts=intercept(from,h,next)
      if(pts){end=pts[1];estimate=true}
     }
     if(end){f.kind='missed';f.pts=[from,end];f.estimated=estimate}
     else {f.kind='vector';f.pts=[from,move(from,h,3)]}
    }
    start=end;lastCourse=end&&o.kind!=='VI'&&o.kind!=='CI'?h:null;alt=end&&o.alt?+o.alt:null
    features.push(f);continue
   }
   lastCourse=f.pts.length>1?bearing(f.pts.at(-2),p):null
   alt=/^\d+$/.test(o.alt)?+o.alt:i===0&&o.kind==='CF'?item.missedElevation:null
   start=p
   features.push(f)
  }
  return features
 }
 // Solve a circular leg from a known tangent and its two fixes.
 function tangentArc(a,b,h){
  const delta=(bearing(a,b)-h)*rad,ratio=Math.sin(delta)
  if(Math.abs(ratio)<.04)return
  const radius=distance(a,b)/(2*Math.abs(ratio))
  return {origin:move(a,h+(ratio>0?90:-90),radius),radius,turn:ratio>0?'R':'L'}
 }
 return {build,bearing,move,distance,arc,hold,missedPath,tangentArc}
})()
if(typeof module!=='undefined')module.exports=Geo27

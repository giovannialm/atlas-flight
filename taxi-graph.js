'use strict'
const TaxiGraph=(()=>{
const key=p=>p[0]+','+p[1]
const norm=n=>n.trim().toUpperCase().replace(/^0+(?=\d)/,'')
const dist=(a,b)=>111195*Math.hypot(a[0]-b[0],(a[1]-b[1])*Math.cos((a[0]+b[0])*Math.PI/360))
function nearest(p,a,b){
 const scale=Math.cos(p[0]*Math.PI/180),x=(b[1]-a[1])*scale,y=b[0]-a[0]
 const f=Math.max(0,Math.min(1,(((p[1]-a[1])*scale*x+(p[0]-a[0])*y)/(x*x+y*y||1))))
 return {f,d:dist(p,[a[0]+f*y,a[1]+f*(b[1]-a[1])])}
}
function intersects(a,b,c,d){
 const side=(x,y,z)=>(y[1]-x[1])*(z[0]-x[0])-(y[0]-x[0])*(z[1]-x[1])
 return side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0
}
function inside(p,c){
 let yes=false
 for(let i=0,j=c.length-1;i<c.length;j=i++){
  const a=c[i],b=c[j]
  if((a[0]>p[0])!==(b[0]>p[0])&&p[1]<a[1]+(b[1]-a[1])*(p[0]-a[0])/(b[0]-a[0]))yes=!yes
 }
 return yes
}
function border(p,c){
 let d=Infinity
 for(let i=1;i<c.length;i++)d=Math.min(d,nearest(p,c[i-1],c[i]).d)
 return d
}
// A closed outline is not a centerline. Offer only an interior study segment.
function interior(rows,run){
 const obstacles=rows.filter(r=>['terminal','hangar','runway'].includes(r[0])&&key(r[3][0])===key(r[3].at(-1)))
 let best=15,line
 for(const [kind,,,c] of rows){
  if(!['taxiway','apron'].includes(kind)||c.length<4||key(c[0])!==key(c.at(-1)))continue
  const x=c.map(p=>p[0]),y=c.map(p=>p[1]),south=Math.min(...x),west=Math.min(...y)
  const dx=(Math.max(...x)-south)/28,dy=(Math.max(...y)-west)/28
  const valid=p=>inside(p,c)&&border(p,c)>3&&!obstacles.some(r=>inside(p,r[3])||border(p,r[3])<3)&&run.every(r=>nearest(p,r.a,r.b).d>r.w+5)
  const pts=[]
  for(let i=1;i<28;i++)for(let j=1;j<28;j++){
   const p=[south+i*dx,west+j*dy];if(valid(p))pts.push(p)
  }
  for(const a of pts)for(const b of pts){
   const len=dist(a,b);if(len<=best||len>400)continue
   const count=Math.ceil(len/2)
   let ok=true
   for(let i=1;i<count;i++)if(!valid([a[0]+(b[0]-a[0])*i/count,a[1]+(b[1]-a[1])*i/count])){ok=false;break}
   if(ok){best=len;line={a,b,kind}}
  }
 }
 return line
}
function expand(n,rows){
 n.refs=[]
 const compatible=(s,a)=>s.v!==a.v&&s.v.group===a.v.group
 if(n.stands.some(s=>n.access.some(a=>compatible(s,a))))return n
 const aprons=rows.filter(r=>r[0]==='apron'&&r[3].length>=4).map(r=>r[3])
 if(!n.access.length){
  for(const v of n.usable)if(v.r&&v.gap<=65&&v.links.length===1)
   n.access.push({v,name:v.links[0].e.name,runway:v.r.name,kind:'Extremo próximo'})
 }
 const groups=new Set(n.access.map(a=>a.v.group))
 const ranked=[]
 for(const v of n.usable){
  if(!groups.has(v.group))continue
  const d=Math.min(...n.access.filter(a=>a.v.group===v.group).map(a=>dist(a.v.p,v.p)))
  if(d<12)continue
  const near=aprons.some(c=>inside(v.p,c)||border(v.p,c)<15)
  ranked.push({v,near,score:(near?5000:0)+(v.links.length===1?2000:0)+Math.min(1500,d)})
 }
 ranked.sort((a,b)=>b.score-a.score)
 for(const {v,near} of ranked){
  if(n.refs.some(s=>dist(v.p,s.v.p)<65))continue
  n.refs.push({v,p:v.p,name:'T'+(n.refs.length+1),kind:near?'Junto ao pátio':'Ponto de táxi'})
  if(n.refs.length===12)break
 }
 return n
}
function build(rows,features=[],fallback=[]){
 const n=network(rows,features,fallback)
 if(!n.usable.length&&n.run.length){
  const line=interior(rows,n.run)
  if(line){
   const m=network([ ...rows,['taxilane','Estudo local',0,[line.a,line.b],'interior']],features,fallback)
   if(m.usable.length===2){
    m.area=line.kind==='apron'?'pátio':'área de táxi'
    m.refs=m.usable.map((v,i)=>({v,p:v.p,kind:'Ponto de estudo',name:'P'+(i+1)}))
    return m
   }
  }
 }
 return expand(n,rows)
}

function network(rows,features=[],fallback=[]){
 const nodes=new Map(),edges=[],pads=[],stands=[],holds=[],run=[],access=[],gates=[]
 const vertex=p=>{let id=key(p);if(!nodes.has(id))nodes.set(id,{id,p,links:[],raw:[]});return nodes.get(id)}
 for(const [t,name,width,c,id,s,area] of rows){
  if(area||!['taxiway','parking_position','taxilane'].includes(t)||c.length<2||key(c[0])===key(c.at(-1)))continue
  const v=[]
  for(let i=0;i<c.length;i++){
   const p=c[i]
   if(i&&c.length<=3&&id!=="interior"){
    const a=c[i-1],count=Math.min(100,Math.ceil(dist(a,p)/18))
    for(let j=1;j<count;j++)v.push(vertex([a[0]+(p[0]-a[0])*j/count,a[1]+(p[1]-a[1])*j/count]))
   }
   v.push(vertex(p))
  }
  if(t!=='taxiway'&&name)pads.push({t,name,v})
  for(let i=1;i<v.length;i++){
   const a=v[i-1],b=v[i];if(a===b)continue
   const edge={a,b,name,t,id,len:dist(a.p,b.p)}
   edges.push(edge);a.raw.push(edge);b.raw.push(edge)
  }
 }
 let strips=rows.filter(r=>r[0]==='runway'&&!r[6]&&r[3].length>=2)
 if(!strips.length)strips=fallback
 for(const [,name,width,c] of strips)for(let i=1;i<c.length;i++)run.push({name,a:c[i-1],b:c[i],w:width>0?width/2:23})
 const all=[...nodes.values()]
 for(const v of all){
  let min=Infinity
  for(const r of run){let d=nearest(v.p,r.a,r.b).d;if(d<min){v.r=r;v.gap=min=d}if(d<=r.w+2)v.blocked=true}
 }
 for(const e of edges){
  const {a,b}=e
  if(a.blocked||b.blocked||run.some(r=>intersects(a.p,b.p,r.a,r.b)||nearest(r.a,a.p,b.p).d<r.w||nearest(r.b,a.p,b.p).d<r.w)){
   e.blocked=true;continue
  }
  a.links.push({v:b,e});b.links.push({v:a,e})
 }
 const usable=all.filter(v=>v.links.length)
 let count=0
 for(const start of usable)if(!start.group){
  start.group=++count;const stack=[start]
  while(stack.length){const a=stack.pop();for(const {v} of a.links)if(!v.group){v.group=count;stack.push(v)}}
 }
 function snap(p,limit=Infinity,list=usable){
  let best=null
  for(const v of list){const d=dist(v.p,p);if(d<limit){best=v;limit=d}}
  return best
 }
 const labels=new Map(),byName=new Map()
 function stand(name,v,kind,p){
  if(!name||!v||!v.links.length)return
  const ref=norm(name),id=ref+'@'+v.id
  if(labels.has(id))return labels.get(id)
  const item={name,kind,v,p:p||v.p}
  labels.set(id,item);stands.push(item)
  if(!byName.has(ref))byName.set(ref,[])
  byName.get(ref).push(item)
  return item
 }
 for(const [t,name,p] of features){
  if(t==='holding_position'){
   const v=snap(p,6);if(v&&!holds.includes(v)){v.hold=true;v.holdName=name;holds.push(v)}
  }
  if(t==='parking_position')stand(name,snap(p,12),'Posição',p)
 }
 for(const pad of pads){
  const tips=[pad.v.at(-1),pad.v[0]].filter(v=>v.raw.length===1&&v.links.length)
  const v=tips[0]
  if(v&&!byName.has(norm(pad.name)))stand(pad.name,v,pad.t==='taxilane'?'Acesso':'Posição')
 }
 for(const [t,name,p] of features)if(t==='gate'&&name){
  const linked=(byName.get(norm(name))||[]).filter(o=>dist(o.v.p,p)<240).sort((a,b)=>dist(a.v.p,p)-dist(b.v.p,p))[0]
  if(linked){linked.kind='Portão';linked.gate=p}
  else gates.push({name,p,kind:'Portão sem ligação'})
 }
 for(const v of usable){
  if(!(v.hold||v.raw.some(e=>e.blocked))||!v.r||v.gap>260)continue
  const label=v.holdName||v.links.find(({e})=>e.name)?.e.name||''
  access.push({v,name:label,runway:v.r.name,kind:v.hold?'Espera':'Acesso aproximado'})
 }
 const order=(a,b)=>a.name.localeCompare(b.name,'pt-BR',{numeric:true})
 stands.sort(order);gates.sort(order);access.sort((a,b)=>a.runway.localeCompare(b.runway)||order(a,b))
 return {all,usable,stands,gates,access,holds,edges,run,snap}
}
function route(start,end){
 if(!start||!end||start===end||!start.group||start.group!==end.group)return null
 const costs=new Map([[start,0]]),prev=new Map(),queue=new Set([start])
 while(queue.size){
  let u;for(const v of queue)if(!u||costs.get(v)<costs.get(u))u=v
  queue.delete(u);if(u===end)break
  for(const {v,e} of u.links){
   const d=costs.get(u)+e.len
   if(d<(costs.get(v)??Infinity)){prev.set(v,{u,e});costs.set(v,d);queue.add(v)}
  }
 }
 if(!prev.has(end))return null
 const points=[end.p],segments=[],steps=[]
 for(let v=end;v!==start;){const {u,e}=prev.get(v);segments.unshift({from:u,to:v,edge:e});points.unshift(u.p);v=u}
 let length=0
 for(const s of segments){
  s.start=length;length+=s.edge.len;s.end=length
  const label=s.edge.name||(s.edge.t==='taxiway'?'Sem nome':'Pátio')
  if(steps.at(-1)?.name!==label)steps.push({name:label,len:0,p:s.from.p})
  steps.at(-1).len+=s.edge.len
 }
 return {length,points,segments,steps}
}
function progress(path,p){
 let best={d:Infinity}
 for(const s of path.segments){const {f,d}=nearest(p,s.from.p,s.to.p);if(d<best.d)best={d,done:s.start+f*s.edge.len,segment:s}}
 return best
}
function sample(path,d){
 const s=path.segments.find(s=>s.end>=d)||path.segments.at(-1),a=s.from.p,b=s.to.p,f=Math.min(1,Math.max(0,(d-s.start)/s.edge.len))
 return {p:a.map((v,i)=>v+(b[i]-v)*f),heading:Math.atan2((b[1]-a[1])*Math.cos(a[0]*Math.PI/180),b[0]-a[0])*180/Math.PI}
}
return {build,route,dist,progress,sample,nearest,intersects}
})()
if(typeof module!=='undefined')module.exports=TaxiGraph

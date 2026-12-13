const ChartGeo=(()=>{
 const rad=Math.PI/180
 const merc=([lat,lng])=>[lng,Math.log(Math.tan(Math.PI/4+lat*rad/2))/rad]
 const ll=([x,y])=>[(2*Math.atan(Math.exp(y*rad))-Math.PI/2)/rad,x]
 const valid=([a,b])=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a)<=85&&Math.abs(b)<=180
 const det=(u,v)=>u[0]*v[1]-v[0]*u[1]
 const minus=(p,q)=>[p[0]-q[0],p[1]-q[1]]
 function transform([a,b,c],[x,y,z]){
  const u=minus(b,a),v=minus(c,a),d=det(u,v)
  if(!Number.isFinite(d)||Math.abs(d)<1e-12||Math.abs(d)<.015*Math.hypot(...u)*Math.hypot(...v))throw Error('Use três pontos afastados e não alinhados.')
  return p=>{const w=minus(p,a),i=det(w,v)/d,j=det(u,w)/d;return x.map((e,k)=>e+i*(y[k]-e)+j*(z[k]-e))}
 }
 // Fit every GeoPDF control in Mercator. Invert the same affine map for the aircraft.
 function fit(xy,coords){
  if(xy.length===3)return [transform(xy,coords),transform(coords,xy)]
  const mean=ps=>[0,1].map(i=>ps.reduce((s,p)=>s+p[i],0)/ps.length)
  const c=mean(xy),m=mean(coords)
  let xx=0,xySum=0,yy=0
  const u=[0,0],v=[0,0]
  xy.forEach((p,i)=>{
   const [x,y]=minus(p,c)
   xx+=x*x;xySum+=x*y;yy+=y*y
   for(let j=0;j<2;j++){const z=coords[i][j]-m[j];u[j]+=x*z;v[j]+=y*z}
  })
  const den=xx*yy-xySum*xySum
  if(!(den>1e-8*xx*yy))throw Error('Referências colineares')
  const base=[[0,0],[1,0],[0,1]]
  const dst=base.map(p=>m.map((z,j)=>z+((p[0]-c[0])*(yy*u[j]-xySum*v[j])+(p[1]-c[1])*(xx*v[j]-xySum*u[j]))/den))
  return [transform(base,dst),transform(dst,base)]
 }
 function model(points,source,rect=[0,0,1,1]){
  const xy=points.map(r=>r.slice(0,2)),pos=points.map(r=>r.slice(2))
  if(points.length<3||!pos.every(valid)||!xy.every(p=>p.every(Number.isFinite)))throw Error('Referências inválidas.')
  const coords=pos.map(merc),[forward,inverse]=fit(xy,coords)
  const screen=p=>inverse(merc(p)),geo=p=>ll(forward(p))
  const residual=Math.max(...xy.map((p,i)=>Math.hypot(...minus(screen(pos[i]),p))))
  if(!Number.isFinite(residual)||residual>.008)throw Error('Coordenadas inconsistentes.')
  const contains=([x,y])=>x>=rect[0]&&x<=rect[2]&&y>=rect[1]&&y<=rect[3]
  const corners=[[0,0],[1,0],[0,1],[1,1]].map(geo)
  if(!corners.every(valid))throw Error('Referência fora da área suportada.')
  return {residual,geo,screen,contains,source,corners,rect}
 }
 async function parse(bytes){
  if(bytes.byteLength>32000000)return null
  try{
   const {PDFDocument,PDFName}=PDFLib,d=await PDFDocument.load(bytes,{updateMetadata:false,throwOnInvalidObject:false})
   const get=(o,k)=>o?.lookup(PDFName.of(k)),nums=a=>a.asArray().map(n=>n.asNumber())
   return d.getPages().map(p=>{
    try{
     let vp=get(p.node,'VP')
     if(vp.size()!==1)return null
     const box=vp.lookup(0),m=get(box,'Measure'),g=get(m,'GCS')
     if(String(get(m,'Subtype'))!=='/GEO'||!(/WGS[_ ]?(?:19)?84/i.test(String(get(g,'WKT')))||String(get(g,'EPSG'))==='4326'))return null
     return {bbox:nums(get(box,'BBox')),l:nums(get(m,'LPTS')),g:nums(get(m,'GPTS'))}
    }catch{return null}
   })
  }catch{return null}
 }
 function auto(v,page){
  if(!v||v.l.length!==v.g.length||v.l.length<8||v.l.length>64||v.l.length%2||v.bbox.length!==4)return null
  const [a,b,c,d]=v.bbox,view=page.getViewport({scale:1,rotation:page.rotate})
  const uv=(x,y)=>view.convertToViewportPoint(a+x*(c-a),b+y*(d-b)).map((val,i)=>val/(i?view.height:view.width))
  const p=uv(0,0),q=uv(1,1),points=[]
  for(let i=0;i<v.l.length;i+=2)points.push([...uv(v.l[i],v.l[i+1]),v.g[i],v.g[i+1]])
  return model(points,'GeoPDF',[Math.min(p[0],q[0]),Math.min(p[1],q[1]),Math.max(p[0],q[0]),Math.max(p[1],q[1])])
 }
 return {model,parse,auto,valid}
})()

const fs=require('fs'),assert=require('assert/strict'),G=require('./taxi-graph')
const {surfaceData,TaxiData,localStrips}=Function(['airfields.js','taxi-data.js'].map(f=>fs.readFileSync(f,'utf8')).join(';\n')+';return {surfaceData,TaxiData,localStrips}')()
let routes=0,airports=0,gates=0,total=0,isolated=0
for(const [k,rows] of Object.entries(surfaceData)){
 const n=G.build(rows,TaxiData[k]||[],localStrips[k]||[])
 let ok=false
 for(const a of n.stands){
 total++;if(a.gate)gates++
 const b=n.access.find(b=>a.v.group===b.v.group&&a.v!==b.v)
 if(!b){isolated++;if(n.access.length)assert(!G.route(a.v,n.access[0].v));continue}
 const p=G.route(a.v,b.v);assert(p.length>0);assert(!p.segments.some(s=>s.edge.blocked))
 assert(G.progress(p,G.sample(p,p.length/2).p).d<.1)
 assert(Math.abs(G.route(b.v,a.v).length-p.length)<.1)
 routes++;ok=true
 }
 if(ok)airports++
}
console.log({routes,airports,gates,total,isolated,count:Object.keys(surfaceData).length,features:Object.keys(TaxiData).length})

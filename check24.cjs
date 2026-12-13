const fs=require('fs'),assert=require('assert/strict'),G=require('./taxi-graph')
const {surfaceData,TaxiData,localStrips}=Function(['airfields.js','taxi-data.js'].map(f=>fs.readFileSync(f,'utf8')).join(';\n')+';return {surfaceData,TaxiData,localStrips}')()
let counts={},report=[]
for(const [k,rows] of Object.entries(surfaceData)){
const n=G.build(rows,TaxiData[k]||[],localStrips[k]||[])
let a,b
for(const s of [...n.stands,...n.refs]){
 b=(n.area?n.refs:n.access).find(t=>s.v!==t.v&&s.v.group===t.v.group)
 if(b){a=s;break}
}
if(!a){console.log('missing',k,n.usable.length,n.access.length,n.refs.length);continue}
const path=G.route(a.v,b.v)
assert(path&&path.length>0&&!path.segments.some(s=>s.edge.blocked))
assert(Math.abs(G.route(b.v,a.v).length-path.length)<.1)
const mode=n.area||(!n.refs.includes(a)?'named':a.kind)
report.push([k,n.area?'Estudo local — '+n.area:mode==='named'?'Posição ou acesso identificado':mode,n.stands.length,n.refs.length,n.access.length].join(';'))
counts[mode]=(counts[mode]||0)+1
if(n.area||path.length<30)console.log(k,mode,path.length)
}
console.log(counts)

assert.equal(report.length,135)
if(process.argv[2])fs.writeFileSync(process.argv[2],'\uFEFFICAO;Tipo de cobertura;Posições e acessos identificados;Referências locais;Pontos próximos da pista\r\n'+report.sort().join('\r\n'))

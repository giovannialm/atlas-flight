const xp=require('./xp26.cjs'),fs=require('fs'),db=new(require('node:sqlite').DatabaseSync)('geografia.db',{readOnly:true})
const airports=Function(fs.readFileSync('airfields.js','utf8')+';return Object.keys(surfaceData)')()
let counts={SID:0,STAR:0,IAC:0},out=[],cache={}
for(const k of airports){
 const rec=db.prepare('select info,runways from airports where code=?').get(k)
 const x=xp.read(k,rec?JSON.parse(rec.info).slice(0,2):[-22.03,-41.06])
 if(x)cache[k]=x
 const r=rec?JSON.parse(rec.runways).flatMap(r=>r.slice(0,2)):[]
 const a=Object.keys(counts).map(g=>{
 const opts=(x?.options||[]).filter(o=>o.g===g&&r.some(v=>v&&(!o.target||o.target===v||o.target.endsWith('B')&&v.slice(0,2)===o.target.slice(0,2))))
 if(opts.length)counts[g]++
 return opts.length
 })
 out.push([k,...a])
}
console.log(counts,out.filter(a=>a.slice(1).some(Boolean)).length,out.filter(a=>!a.slice(1).some(Boolean)).map(a=>a[0]),cache.SBBR?.thresholds,cache.SBBR?.options.find(o=>o.label.includes('ILS Y')))
for(let [k,...a] of out)if(!a.some(Boolean))console.log(k,JSON.parse(db.prepare("select runways from airports where code=?").get(k)?.runways||'[]').map(r=>r.slice(0,2)).flat().join(','),cache[k]?.options[0]?.target)

(async()=>{
const url='https://aisweb.decea.mil.br/?i=cartas'
const r=await fetch(url),busca=(await r.text()).match(/name="busca" value="([^"]+)"/)[1]
const s=await (await fetch(url,{method:'POST',headers:{cookie:r.headers.getSetCookie().map(c=>c.split(';')[0]).join('; ')},body:new URLSearchParams({tipo:'ADC',icaocode:'',carta:'',pe:'0',amdt:'0',uso:'0',busca})})).text()
let ids=[...new Set([...s.matchAll(/data-aisweb-icao="([A-Z0-9]{4})"/g)].map(m=>m[1]))].sort()
console.log(s.length,s.match(/<td>ADC/g)?.length,s.match(/<td>IAC/g)?.length,ids.length,ids.slice(0,5))
require('fs').writeFileSync('ids.json',JSON.stringify(ids))
})()

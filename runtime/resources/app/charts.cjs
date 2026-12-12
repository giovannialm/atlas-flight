const host='https://aisweb.decea.mil.br',pages=new Map();
const decode=s=>s.replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#039;/g,"'").replace(/&nbsp;/g,' ').trim();
async function catalogue(k,refresh){
 if(!/^[A-Z0-9]{4}$/.test(k))throw Error('ICAO inválido');
 let old=pages.get(k);if(!refresh&&old&&Date.now()-old.t<300000)return old.rows;
 let resp=await fetch(host+'/?i=aerodromos&codigo='+k,{signal:AbortSignal.timeout(18000)});
 if(!resp.ok)throw Error('AISWEB indisponível');
 let html=await resp.text(),rows=[],g='';
 for(let m of html.matchAll(/<h4>([^<]+)<\/h4>|title="Uso Ostensivo" href="([^"]+)" [^>]*data-aisweb-tipo="carta"[^>]*data-aisweb-icao="([A-Z0-9]+)"[^>]*>([^<]+)<\/a>/g)){
 if(m[1]){g=decode(m[1]);continue}
 let u=new URL(decode(m[2]),host);if(m[3]===k&&u.origin===host&&u.pathname==='/download/')rows.push([g,decode(m[4]),u.href])
 }
 if(!rows.length)throw Error('Sem cartas públicas');pages.set(k,{t:Date.now(),rows});return rows
}
module.exports=async(k,g,n)=>{
 const rows=await catalogue(k,!n);
 if(!n)return rows.map(([a,b])=>[a,b]);
 const r=rows.find(([x,y])=>(!g||g===x)&&n===y);if(!r)throw Error('Atualize o índice');
 let res=await fetch(r[2],{redirect:'error',signal:AbortSignal.timeout(35000)});if(!res.ok||Number(res.headers.get('content-length'))>50000000)throw Error('Download indisponível');
 let buf=Buffer.from(await res.arrayBuffer());if(buf.length>50000000||buf.subarray(0,5).toString()!=='%PDF-')throw Error('Não é PDF');return new Uint8Array(buf)
}

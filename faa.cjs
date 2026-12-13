'use strict'
const root='https://aeronav.faa.gov/d-tpp/'
let index,loading
function cycle(now){
 const year=now.getUTCFullYear()
 const period=28*86400000
 const anchor=Date.UTC(2026,10,26,9,1)
 const since=Math.floor((+now-anchor)/period)
 const start=anchor+since*period
 const y=new Date(start).getUTCFullYear()
 return String(y).slice(-2)+String(1+Math.floor((start-Date.UTC(y,0,1))/period)).padStart(2,'0')
}
async function load(code){
 const prefix=root+code+'/'
 const response=await fetch(prefix+'xml_data/d-TPP_Metafile.xml',{signal:AbortSignal.timeout(30000)})
 if(!response.ok)throw Error('FAA')
 const xml=await response.text(),airports=new Map()
 if(!xml.includes('cycle="'+code+'"'))throw Error('Ciclo FAA')
 for(const entry of xml.matchAll(/<airport_name [^>]*icao_ident="([A-Z0-9]{4})"[^>]*>([\s\S]*?)<\/airport_name>/g)){
  const rows=[]
  for(const row of entry[2].matchAll(/<record>([\s\S]*?)<\/record>/g)){
   const get=t=>row[1].split('<'+t+'>')[1]?.split('<')[0]?.trim()
   const pdf=get('pdf_name'),name=get('chart_name'),t=get('chart_code')
   if(!name||!t||!pdf||!/^[-_A-Z0-9]+\.PDF$/i.test(pdf)||get('useraction')==='D')continue
   const g=({IAP:'IAC',DP:'SID',APD:'ADC'})[t]||t
   rows.push([g,name.replaceAll('&amp;','&'),prefix+pdf])
  }
  if(rows.length)airports.set(entry[1],rows)
 }
 return {code,airports}
}
module.exports=async(k,g,n)=>{
 const code=cycle(new Date())
 if(index?.code!==code){
  loading??=load(code).finally(()=>loading=null)
  index=await loading
 }
 const rows=index.airports.get(k)
 if(!rows)throw Error('FAA sem cartas')
 if(!n)return rows.map(([a,b])=>[a,b])
 const row=rows.find(([a,b])=>a===g&&b===n)
 if(!row)throw Error('Atualize o índice')
 const res=await fetch(row[2],{signal:AbortSignal.timeout(30000),redirect:'error'})
 if(!res.ok)throw Error('FAA')
 const bytes=Buffer.from(await res.arrayBuffer())
 if(bytes.length>50000000||bytes.subarray(0,5).toString()!=='%PDF-')throw Error('PDF')
 return new Uint8Array(bytes)
}

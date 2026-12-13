;(()=>{
const el=id=>document.getElementById(id+'21'),dlg=el('ops'),names=['aircraft','alternate','rules','speed','cruise','burn','taxi','reserve','cycle']
let draft,tab21,candidate,request=0,velocity,metrics
const dist=(a,b)=>map.distance(a,b)/1852
const airport=k=>Object.hasOwn(A,k)&&A[k][7]!=='f'
const kg=x=>x==null?'—':Math.round(x).toLocaleString('pt-BR')+' kg'
const hours=m=>m==null?'—':Math.floor(Math.round(m)/60)+'h '+String(Math.round(m)%60).padStart(2,'0')+'min'
const tile=(k,v)=>'<div>'+k+'<b>'+esc(String(v))+'</b></div>'
function message(s,bad=false){el('msg').textContent=s;el('msg').classList.toggle('bad21',bad)}
function fields(){
 el('aircraft').innerHTML=[...new Set([...Object.keys(Ops21.presets),draft.aircraft])].map(k=>'<option value="'+esc(k)+'">'+(k==='CUSTOM'?'Personalizada':esc(k))+'</option>').join('')
 for(let k of names)el(k).value=k==='speed'?velocity:draft[k]
}
function readFields(){
 for(let k of names){
 const input=el(k),v=input.value.trim()
 if(input.type==='number'&&(!v||!input.validity.valid))throw Error('Revise '+input.parentElement.firstChild.textContent+'.')
 if(k==='speed')velocity=Number(v)
 else draft[k]=input.type==='number'?Number(v):v.toUpperCase()
 }
 if(draft.cycle&&!/^\d{2}(0[1-9]|1[0-4])$/.test(draft.cycle))throw Error('Informe o ciclo em quatro dígitos ou deixe o campo vazio.')
 if(draft.alternate&&(!airport(draft.alternate)||draft.alternate===plan.at(-1)))throw Error('Escolha um alternativo cadastrado e diferente do destino.')
}
function utc(t){return Number.isFinite(t)&&t>0&&t<4102444800?new Date(t*1000).toISOString().slice(11,16)+'Z':''}
function ref(o){
 if(!o)return ''
 return '<h3>SimBrief · referência original</h3><p>'+esc([o.from,o.to,o.callsign||o.number,o.aircraft,o.alt?'Alternativo '+o.alt:'',o.cycle?'AIRAC '+o.cycle:'',o.dep&&o.arr?utc(o.dep)+' → '+utc(o.arr):''].filter(Boolean).join(' · '))+'</p><div class="stats21">'+tile('Tempo de voo',hours(o.ete?o.ete/60:null))+tile('Viagem',kg(o.trip))+tile('Bloco',kg(o.block))+tile('Peso de decolagem',kg(o.tow))+'</div><p>'+esc('Táxi '+kg(o.taxi)+' · Reserva '+kg(o.reserve)+' · Alternativo '+kg(o.alternateFuel)+' · Carga '+kg(o.payload))+'</p>'
}
function calculate(){
 metrics=Ops21.estimate(flightNodes,draft,velocity,dist,draft.alternate&&airport(draft.alternate)?loc(draft.alternate):null)
 const m=metrics
 el('estimate').innerHTML=tile('Distância',m.nm.toFixed(1)+' NM')+tile('Tempo em rota',hours(m.minutes))+tile('Viagem estimada',kg(m.trip))+tile('Bloco estimado',kg(m.block))
 el('fuel').textContent=draft.alternate?'Alternativo '+draft.alternate+' · '+m.extra.toFixed(1)+' NM adicionais em linha direta.':'Sem alternativo no cálculo.'
 el('reference').innerHTML=ref(draft.ofp)
}
function profile(table=true){
 calculate()
 const rows=metrics.rows
 if(rows.length<2){el('graph').textContent='Selecione origem e destino.';el('legs').replaceChildren();return}
 const n=metrics.nm||1,model=Hub28.vertical(rows,draft.cruise,velocity),levels=model.levels
 const top=Math.max(draft.cruise,...levels,1000)
 const xy=(nm,ft)=>[52+nm/n*632,143-ft/top*108],pts=rows.map((r,i)=>xy(r.nm,levels[i]))
 const line=model.path.map(([d,h])=>xy(d,h))
 let last=-100
 el('graph').innerHTML='<svg viewBox="0 0 736 178" role="img" aria-label="Perfil de altitude estimado">'+[0,.5,1].map(f=>'<path d="M52 '+(143-108*f)+'h632" stroke="var(--edge20)"/><text x="44" y="'+(147-108*f)+'" text-anchor="end" fill="var(--soft20)" font-size="11">'+Math.round(f*top)+'</text>').join('')+'<polygon points="52,143 '+line.join(' ')+' 684,143" fill="#42c8ba" opacity=".12"/><polyline points="'+line.join(' ')+'" fill="none" stroke="var(--mint20)" stroke-width="2.5"/>'+pts.map(([x,y],i)=>{
 let label=i===pts.length-1||x-last>77&&x<603
 if(label)last=x
 return '<circle cx="'+x+'" cy="'+y+'" r="3.4" fill="var(--mint20)"><title>'+esc(rows[i].key)+' · '+levels[i]+' ft</title></circle>'+(label?'<text text-anchor="middle" fill="var(--ink20)" font-size="11" x="'+x+'" y="163">'+esc(rows[i].key)+'</text>':'')
 }).join('')+'</svg>'
 Hub28.graph(el('graph'),model,xy)
 if(table)el('legs').innerHTML=rows.map((r,i)=>'<tr><td>'+esc(r.key)+'<br><small>'+esc(Hub28.limit(r.limit28))+'</small>'+(draft.ofp?.fixes?.[i-1]?.name===r.key&&draft.ofp.fixes[i-1].via?'<br><span style="font-size:11px;color:var(--soft20)">'+esc(String(draft.ofp.fixes[i-1].via))+'</span>':'')+'</td><td>'+r.leg.toFixed(1)+' NM</td><td>'+hours(r.minutes)+'</td><td><input type=number aria-label="Altitude '+esc(r.key)+'" min="-1500" max="65000" data-alt="'+i+'" value="'+(r.alt??'')+'" placeholder="'+levels[i]+'"></td><td>'+(i?'<input aria-label="Velocidade '+esc(r.key)+'" type=number min="1" max="999" data-kt="'+i+'" value="'+(draft.legs[r.id]?.kt??'')+'" placeholder="'+velocity+'">':'—')+'</td></tr>').join('')
}
el('legs').oninput=e=>{
 const key=e.target.hasAttribute('data-alt')?'alt':'kt',i=Number(e.target.dataset[key]),r=metrics.rows[i]
 if(!e.target.validity.valid)return message('Valor fora dos limites.',true)
 const row=draft.legs[r.id]??={}
 row[key]=e.target.value===''?null:+e.target.value;profile(false)
 metrics.rows.forEach((r,i)=>el('legs').rows[i].cells[2].textContent=hours(r.minutes))
 message('Alterações pendentes.')
}
function validate(){
 if(el('legs').querySelector('input:invalid'))throw Error('Revise as altitudes e velocidades.')
 readFields();calculate()
}
function show(k){
 if(tab21==='dispatch'&&k!=='brief')try{validate()}catch(e){return message(e.message,true)}
 tab21=k
 for(const btn of dlg.querySelectorAll('[data-tab21]')){
 const yes=btn.dataset.tab21===k
 btn.classList.toggle('active21',yes);el(btn.dataset.tab21).hidden=!yes
 }
 el('apply').hidden=k==='export'
 el('apply').disabled=k==='brief'&&!candidate
 el('apply').textContent=k==='brief'?'Substituir plano':'Aplicar ao voo'
 message(k==='brief'?'A rota atual só será substituída após a confirmação.':k==='export'?'Exporta os valores exibidos nesta janela.':'Somente para simulação.')
 if(k==='profile')profile()
 if(k==='dispatch')calculate()
}
for(const b of dlg.querySelectorAll('[data-tab21]'))b.onclick=()=>show(b.dataset.tab21)
window.openOps21=(k='dispatch',id='')=>{
 draft=Ops21.restore(structuredClone(ops));velocity=speed;candidate=null;tab21='';request++
 el('pair').textContent=(plan[0]||'Origem')+'   →   '+(plan.at(-1)||'Destino')
 el('preview').innerHTML=ref(draft.ofp);el('legs').replaceChildren();fields();show(k);dlg.showModal()
 if(id){el('user').value=id;el('search').click()}
}
el('cancel').onclick=()=>dlg.close()
dlg.onclose=()=>{request++;el('search').disabled=false}
el('alternate').oninput=e=>{
 const q=e.target.value.toUpperCase()
 el('airports').innerHTML=q.length>=2?keys.filter(k=>airport(k)&&k.startsWith(q)).slice(0,18).map(k=>'<option value="'+esc(k)+'">'+esc(A[k][2])+'</option>').join(''):''
}
el('dispatch').oninput=e=>{
 if(e.target===el('aircraft')){
 const [v,b,h]=Ops21.presets[e.target.value]||[velocity,draft.burn,draft.cruise]
 el('speed').value=v;el('burn').value=b;el('cruise').value=h
 }
 try{readFields();calculate();message('Alterações pendentes.')}catch(err){message(err.message,true)}
}
function prepare(o){
 if(!airport(o.from)||!airport(o.to))throw Error('Origem ou destino fora da base local.')
 const points=[],route=[o.from],legs={},warnings=[],used=new Map(),run=o.run.map((r,i)=>strips(i?o.to:o.from).some(a=>a.name===r)?r:'')
 if(o.skipped)warnings.push(o.skipped+' pontos sem coordenadas válidas foram ignorados.')
 if(o.run.some((r,i)=>r&&!run[i]))warnings.push('Pista sem correspondência local. Revise as cabeceiras.')
 if(!o.block)warnings.push('Combustível de bloco ausente ou sem unidade reconhecida.')
 if(o.alt&&!airport(o.alt))warnings.push('Alternativo fora da base local.')
 for(const f of o.fixes){
 let k=f.name,idx=0
 while(used.has(k)&&dist(used.get(k),[f.x,f.y])>.1||Object.hasOwn(A,k)&&(airport(k)||dist(loc(k),[f.x,f.y])>.1))k=f.name.slice(0,9)+'_'+(++idx)
 if(route.at(-1)===k)continue
 used.set(k,[f.x,f.y]);points.push([k,f.x,f.y]);legs[route.length+':'+k]={alt:f.alt,kt:f.kt};route.push(k)
 }
 if(route.length>399)throw Error('O limite do Atlas é de 400 pontos.')
 route.push(o.to)
 const [v,b,h]=Ops21.presets[o.aircraft]||Ops21.presets.CUSTOM
 const cfg=Ops21.defaults()
 Object.assign(cfg,{ofp:o,legs,aircraft:o.aircraft||'CUSTOM',cruise:o.cruise||h,alternate:airport(o.alt)&&o.alt!==o.to?o.alt:'',burn:o.trip&&o.ete?Math.min(50000,Math.max(1,Math.round(o.trip*3600/o.ete))):b,cycle:/^\d{4}$/.test(o.cycle)?o.cycle:''})
 const mean=o.distance&&o.ete?Math.round(o.distance*3600/o.ete):v
 el('preview').innerHTML=ref(o)+'<p>'+esc(o.route||'')+'</p><p>'+esc([o.aircraft,o.cruise?o.cruise+' ft':'',route.length+' pontos','Pistas '+(run[0]||'—')+' / '+(run[1]||'—')].filter(Boolean).join(' · '))+'</p><div style="max-height:110px;overflow:auto">'+esc(route.join(' → '))+'</div><p>'+esc(warnings.join(' '))+'</p>'
 candidate={route,points,speed:mean>0&&mean<=999?mean:v,rways:run,branches:{},procedures:{},ops:cfg}
 el('apply').disabled=false;message('Confira o plano antes de substituir a rota.')
}
async function receive(fn){
 const token=++request
 candidate=null;el('apply').disabled=true;el('search').disabled=true;el('preview').replaceChildren();message('Lendo o plano…')
 try{const o=Ops21.normalize(await fn());if(request===token&&dlg.open&&tab21==='brief')prepare(o)}
 catch(e){if(request===token)message('Não foi possível importar. Confira o plano, o usuário e a conexão. '+(e.message.startsWith('O plano')?e.message:''),true)}
 finally{if(request===token)el('search').disabled=false}
}
el('search').onclick=()=>{const id=el('user').value.trim();candidate=null;el('apply').disabled=true;if(!/^[a-zA-Z0-9_-]{1,32}$/.test(id))return message('Informe o Pilot ID ou usuário.',true);receive(()=>desktop.online('brief',id))}
el('user').oninput=()=>{request++;candidate=null;el('apply').disabled=true;el('search').disabled=false;el('preview').replaceChildren()}
el('local').onclick=()=>el('json').click()
el('json').onchange=e=>{let f=e.target.files[0];e.target.value='';if(f)receive(async()=>{if(f.size>16000000)throw Error();return JSON.parse(await f.text())})}
el('apply').onclick=()=>{
 try{
 if(tab21==='brief'){if(!candidate)return;read(candidate);swap('flight')}
 else{validate();ops=draft;speed=velocity}
 dlg.close();update()
 }catch(e){message(e.message,true)}
}
function exportPlan(format){
 try{
 validate()
 if(plan.length<2||!airport(plan[0])||!airport(plan.at(-1)))throw Error('Escolha os aeroportos de partida e chegada.')
 const from=plan[0],to=plan.at(-1),rows=metrics.rows
 let text
 if(format==='json')text=JSON.stringify({...JSON.parse(data()),ops:draft,speed:velocity},null,2)
 if(format==='fms'){
 if(!draft.cycle)throw Error('Informe o ciclo AIRAC em Desempenho.')
 text=['I','1100 Version','CYCLE '+draft.cycle,'ADEP '+from,'ADES '+to,'NUMENR '+rows.length,...rows.map(({key,p,type,alt},i)=>[type==='airport'?1:28,key,i===0?'ADEP':i===rows.length-1?'ADES':'DRCT',(alt??0).toFixed(6),p[0].toFixed(6),p[1].toFixed(6)].join(' '))].join('\r\n')+'\r\n'
 }
 if(format==='pln'){
 const dms=(v,lat)=>{let t=Math.round(Math.abs(v)*360000);return (lat?(v<0?'S':'N'):(v<0?'W':'E'))+Math.floor(t/360000)+'° '+Math.floor(t%360000/6000)+"' "+(t%6000/100).toFixed(2)+'"'}
 const coords=r=>dms(r.p[0],true)+','+dms(r.p[1],false)+','+((r.alt??0)<0?'-':'+')+Math.abs(r.alt??0).toFixed(2).padStart(9,'0')
 text='<?xml version="1.0" encoding="UTF-8"?><SimBase.Document Type="AceXML" version="1,0"><Descr>AceXML Document</Descr><FlightPlan.FlightPlan><Title>'+from+' to '+to+'</Title><FPType>'+draft.rules+'</FPType><RouteType>Direct</RouteType><CruisingAlt>'+draft.cruise+'</CruisingAlt><DepartureID>'+from+'</DepartureID><DepartureLLA>'+coords(rows[0])+'</DepartureLLA><DestinationID>'+to+'</DestinationID><DestinationLLA>'+coords(rows.at(-1))+'</DestinationLLA>'+rows.map(r=>'<ATCWaypoint id="'+esc(r.key)+'"><ATCWaypointType>'+(r.type==='airport'?'Airport':'User')+'</ATCWaypointType><WorldPosition>'+coords(r)+'</WorldPosition>'+(r.type==='airport'?'<ICAO><ICAOIdent>'+esc(r.key)+'</ICAOIdent></ICAO>':'')+'</ATCWaypoint>').join('')+'</FlightPlan.FlightPlan></SimBase.Document>'
 }
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'}));a.download='Atlas-'+from+'-'+to+'.'+format;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 message('Arquivo gerado · '+a.download)
 }catch(e){message(e.message,true)}
}
for(const [id,f] of [['ms','pln'],['xp','fms'],['atlas','json']])el(id).onclick=()=>exportPlan(f)
})()

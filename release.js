'use strict'
window.Hub28=(()=>{
 const ui=(id)=>document.getElementById(id)
 const btn=(id,text)=>'<button type="button" id="'+id+'">'+text+'</button>'
 const settings=prefs('settings28')||{}
 const store=()=>save('settings28',settings)
 const box=(title,content)=>'<section class="deck28"><h3>'+title+'</h3>'+content+'</section>'
 function limit(a){
  if(!a)return ''
  const [mode,x,y,sign,v]=a
  const ft=s=>/^FL\d+$/.test(s)?s:/^\d+$/.test(s)?Number(s)+' ft':''
  return [mode==='B'?[ft(y),ft(x)].filter(Boolean).join(' – '):ft(x)?(mode||'')+' '+ft(x):'',v?(sign||'')+' '+Number(v)+' kt':''].filter(Boolean).join(' · ')
 }
 function vertical(rows,cruise,kt){
  const n=rows.at(-1).nm||1,start=rows[0].alt??(Number(A[rows[0].key]?.[5])||0),end=rows.at(-1).alt??(Number(A[rows.at(-1).key]?.[5])||0)
  const up=60*(settings.up||1800)/Math.max(1,kt),down=60*(settings.down||1500)/Math.max(1,kt)
  const top=Math.max(start,end,Math.min(cruise,(n*up*down+end*up+start*down)/(up+down)))
  const toc=Math.min(n,(top-start)/up),tod=Math.max(toc,n-(top-end)/down)
  const levels=rows.map((r,i)=>r.alt??(i===0?start:i===rows.length-1?end:Math.round(Math.min(top,start+r.nm*up,end+(n-r.nm)*down))))
  const path=rows.map((r,i)=>[r.nm,levels[i]])
  if(toc>0&&toc<n)path.push([toc,top])
  if(tod>toc&&tod<n)path.push([tod,top])
  return {levels,rows,path:path.sort((a,b)=>a[0]-b[0]),toc,tod,top,cruise,n}
 }
 function graph(el,m,xy){
  const svg=el.querySelector('svg')
  const landmarks=m.tod-m.toc<m.n*.08?[[m.toc,'TOC / TOD']]:[[m.toc,'TOC'],[m.tod,'TOD']]
  for(const [d,label] of landmarks){
   const x=xy(d,m.top)[0]
   svg.insertAdjacentHTML('beforeend','<path d="M'+x+' 24V143" stroke="#f1ac54" stroke-dasharray="4 5"/><text x="'+x+'" y="17" fill="#e5973b" text-anchor="middle" font-size="12">'+label+'</text>')
  }
  svg.querySelectorAll('circle').forEach((c,i)=>{
   c.style.cursor='pointer';c.setAttribute('r',5)
   c.onclick=()=>{const input=document.querySelector('#legs21 [data-alt="'+i+'"]');input?.focus();input?.select()}
  })
  el.insertAdjacentHTML('beforeend','<small>TOC '+m.toc.toFixed(1)+' NM da origem · TOD '+(m.n-m.tod).toFixed(1)+' NM antes do destino · '+Math.round(m.top)+' ft'+(m.top+.5<m.cruise?' · Cruzeiro não atingido':'')+'</small>')
 }
 function flight(){
  const a=chosen('STAR'),b=chosen('IAC'),list=[]
  if(a?.codes.length&&b?.codes.length&&a.codes.at(-1)!==b.codes[0])list.push('Transição a conferir · '+a.codes.at(-1)+' → '+b.codes[0])
  if(segments.some(s=>s.gap))list.push('Descontinuidade no traçado')
  const cycle=nav26(plan[0])?.cycle
  if(cycle&&ops.cycle&&ops.cycle!==cycle)list.push('AIRAC do plano '+ops.cycle+' · XP '+cycle)
  if(list.length)document.querySelector('.planhead')?.insertAdjacentHTML('afterend','<p class="warn28">'+list.map(esc).join('<br>')+'</p>')
 }
 const dlg=document.createElement('dialog');dlg.id='center28';document.body.append(dlg)
 function hub(){
  const cycle=plan.map(k=>A[k]?.[7]!=='f'&&nav26(k).cycle).find(Boolean)
  let monitors=[]
  try{monitors=desktop.read('monitors')||[]}catch{}
  dlg.innerHTML='<div class="row"><h2 class="fill">Atlas Flight · 2.0</h2>'+btn('close28','Fechar')+'</div><div class="grid28">'+
   box('Voo atual','<strong>'+esc(plan[0]||'—')+' → '+esc(plan.at(-1)||'—')+'</strong><p>'+total.toFixed(1)+' NM · '+speed+' kt</p>'+btn('go28','Planejar')+btn('prof28','Perfil vertical'))+
   box('Base de navegação','<strong>AIRAC '+esc(cycle||'—')+'</strong><p>Ciclo detectado no plano</p><select id="base28"><option value="auto">X-Plane · automática</option><option value="default">X-Plane · padrão</option><option value="off">Somente Atlas</option></select>')+
   box('Perfil estimado','<label>Subida (ft/min) <input type="number" min="100" max="8000" value="'+(settings.up||1800)+'" id="up28"></label><label>Descida (ft/min) <input type="number" min="100" max="8000" value="'+(settings.down||1500)+'" id="down28"></label>'+btn('rates28','Salvar taxas'))+
   box('Exibição',btn('full28','F11 · Tela cheia')+btn('theme28','Tema claro / escuro')+monitors.map((m,i)=>btn('display28'+i,esc(m.label||'Monitor '+(i+1)))).join(''))+
   box('Atalhos','<p>Alt + 1 · Voo<br>Alt + 2 · Solo<br>Alt + 3 · Cartas<br>Alt + 4 · Tempo<br>Alt + 5 · Simulador<br>Ctrl + , · Central</p>')+
   box('Início','<select id="language28" aria-label="Idioma"><option value="pt">Português</option><option value="en">English · beta</option><option value="es">Español · beta</option></select><label><input type="checkbox" id="startHub28" '+(settings.home?'checked':'')+'> Abrir central ao iniciar</label>'+btn('check28','Verificar atualizações'))+'</div><p id="status28" role="status"></p>'
  ui('language28').value=settings.lang||'pt'
  ui('language28').onchange=e=>{settings.lang=e.target.value;store();translate()}
  ui('base28').value=prefs('base28')||'auto'
  ui('base28').onchange=e=>{save('base28',e.target.value);navReset()}
  function navReset(){local26.clear();for(const k in runCache)delete runCache[k];recalc();hub();ui('status28').textContent='Base recarregada. Confira as pistas e os procedimentos.'}
  on('rates28',()=>{for(const k of ['up','down']){const field=ui(k+'28');if(!field.value||!field.reportValidity())return;settings[k]=+field.value}store();ui('status28').textContent='Taxas salvas.'})
  ui('startHub28').onchange=e=>{settings.home=e.target.checked;store()}
  on('close28',()=>dlg.close());on('go28',()=>{dlg.close();swap('flight')})
  on('prof28',()=>{dlg.close();swap('flight');openOps21('profile')})
  on('full28',()=>desktop.display?.('full'));on('theme28',()=>ui('theme').click())
  on('check28',()=>{dlg.close();ui('manual16').click()})
  monitors.forEach((m,i)=>on('display28'+i,()=>desktop.display(m.id)))
  if(!dlg.open)dlg.showModal()
 }
 on('hub28',hub)
 document.addEventListener('keydown',e=>{
  if(e.key==='F11'){e.preventDefault();desktop.display?.('full');return}
  if(document.querySelector('dialog[open]')||e.target.closest('input,textarea,select'))return
  if(e.ctrlKey&&e.key===','){e.preventDefault();hub()}
  if(e.altKey&&/^[1-5]$/.test(e.key)){e.preventDefault();ui(['flight','taxi23','charts','weather','simulator'][+e.key-1]).click()}
 })
 let airLayer
 let logs=prefs('logs28')||[],record=null,last,playTimer,layer,radarTimer,radarLayer,weatherLayer,wxToken=0
 function sample([lat,lon,h,a,v]){
  const now=Date.now(),p=[lat,lon]
  const vs=last&&now-last.time>300&&now-last.time<6000?(a-last.a)*60000/(now-last.time):0
  const ground=[plan[0],plan.at(-1)].some(k=>A[k]&&map.distance(p,loc(k))<9000&&Math.abs(a-Number(A[k][5]))<130)
  const phase=ground?v<3?'Estacionado':v<50?'Táxi':'Pista':vs>350?'Subida':vs< -350?'Descida':'Nivelado'
  last={time:now,a}
  if(record&&(!record.samples.length||now-record.samples.at(-1)[0]>=900)){
   record.samples.push([now,lat,lon,h,a,v]);if(record.samples.length%30===0)save('logs28',logs)
   if(record.samples.length>=43200){record=null;save('logs28',logs)}
  }
  let d=Infinity
  for(const s of segments)if(!s.gap){
   const x=map.latLngToLayerPoint(s.a),y=map.latLngToLayerPoint(s.b),pt=map.latLngToLayerPoint(p)
   const q=L.LineUtil.closestPointOnSegment(pt,x,y)
   d=Math.min(d,map.distance(p,map.layerPointToLatLng(q))/1852)
  }
  const text=phase+' · '+Math.round(a)+' ft · '+Math.round(v)+' kt · '+Math.round(vs)+' ft/min'
  if(ui('tele28'))ui('tele28').textContent=text+(d>5&&isFinite(d)?' · Desvio estimado '+d.toFixed(1)+' NM':'')
 }
 function stopReplay(){clearInterval(playTimer);layer?.remove();layer=null}
 function simulator(){
  ui('module').insertAdjacentHTML('afterbegin',box('Monitor de voo','<p id="tele28">Aguardando telemetria</p>'+btn('detect28','Detectar simulador')+btn('record28',record?'Encerrar gravação':'Gravar voo')+'<div id="replays28"></div>'))
  on('detect28',()=>{ui('xp').click();const time=Date.now();setTimeout(()=>{if(simMode==='xp'&&(!last||last.time<time))ui('ms')?.click()},4200)})
  function history(){
   ui('replays28').innerHTML=logs.map((l,i)=>btn('run28'+i,esc(l.name)) ).join('')+btn('stop28','Parar replay')
   on('stop28',stopReplay)
   logs.forEach((l,i)=>on('run28'+i,()=>{
    if(!l.samples.length)return notify('Sem amostras')
    stopReplay()
    layer=L.layerGroup().addTo(map)
    const points=l.samples.map(s=>s.slice(1,3))
    L.polyline(points,{color:'#26b59b'}).addTo(layer);map.fitBounds(points,{maxZoom:16,padding:[50,50]})
    const marker=L.circleMarker(points[0],{radius:7,color:'#f8872a',fillOpacity:1}).addTo(layer)
    const start=performance.now(),duration=Math.max(1,l.samples.at(-1)[0]-l.samples[0][0])
    let i=0
    playTimer=setInterval(()=>{const f=Math.min(1,(performance.now()-start)/30000);while(i<points.length-1&&l.samples[i+1][0]-l.samples[0][0]<=duration*f)i++
     marker.setLatLng(points[i]);if(f>=1)clearInterval(playTimer)},60)
   }))
  }
  history()
  on('record28',()=>{if(record)record=null;else{record={name:(plan[0]||'')+' → '+(plan.at(-1)||'')+' · '+new Date().toLocaleString('pt-BR'),samples:[]};logs.unshift(record);logs.length=Math.min(6,logs.length)}save('logs28',logs);ui('record28').textContent=record?'Encerrar gravação':'Gravar voo';history()})
 }
 window.addEventListener('beforeunload',()=>{if(record)save('logs28',logs)})
 function leave(){
  wxToken++;airLayer?.remove();stopReplay();clearInterval(radarTimer);radarTimer=null;radarLayer?.remove();weatherLayer?.remove()
 }
 function weather(){
  if(ui('routewx28'))return
  const k=ui('station')?.value||selected
  ui('module').insertAdjacentHTML('afterbegin',box('Tempo na rota',btn('routewx28','Consultar rota')+btn('animate28','Animar radar')+btn('air28','G-AIRMET · EUA')+'<select id="layer28"><option value="wind">Vento</option><option value="cloud">Nuvens</option><option value="rain">Precipitação</option></select>'+'<p id="frame28"></p><div id="wx28"></div>'))
  on('air28',async()=>{
   if(airLayer&&map.hasLayer(airLayer)){airLayer.remove();return}
   try{
    const j=await desktop.online('gairmet')
    if(tab!=='weather')return
    airLayer=L.geoJSON(j,{style:{color:'#db7629',weight:2,fillOpacity:.1},onEachFeature:(f,l)=>l.bindTooltip(esc(f.properties.hazard||'G-AIRMET'))}).addTo(map)
    if(airLayer.getBounds().isValid())map.fitBounds(airLayer.getBounds())
   }catch{notify('G-AIRMET indisponível.')}
  })
  ui('layer28').onchange=()=>ui('routewx28').click()
  on('routewx28',async()=>{
   const token=++wxToken
   const list=[...new Set([k,plan[0],plan.at(-1),ops.alternate,...plan.filter(id=>A[id]?.[7]!=='f')].filter(k=>A[k]))].slice(0,8)
   weatherLayer?.remove();weatherLayer=L.layerGroup().addTo(map)
   ui('wx28').textContent='Buscando observações…'
   const result=[]
   for(const id of list){
    const [obs,taf,sky]=await Promise.all(['metar','taf','surfaceWx'].map(t=>desktop.online(t,id).catch(()=>null)))
    if(token!==wxToken||!ui('wx28'))return
    const m=obs?.[0],t=taf?.[0],dir=m?.wdir??sky?.wind_direction_10m,wind=m?.wspd??sky?.wind_speed_10m
    let runway=''
    if(Number.isFinite(+dir)&&wind>0){
     const candidates=strips(id).filter(r=>r.geo).map(r=>[r.name,Math.cos((dir-Geo27.bearing(r.p,r.q))*Math.PI/180)*wind]).sort((a,b)=>b[1]-a[1])
     if(candidates.length)runway=' · Maior vento de proa estimado '+candidates[0][0]
    }
    const label=id+' · '+(dir??'—')+'° / '+(wind??'—')+' kt'
    const cloud=sky?' · Nuvens '+sky.cloud_cover+'% · '+sky.precipitation+' mm':''
    const lines=(t?.fcsts||[]).filter(f=>Number.isFinite(+f.timeFrom)).slice(0,6).map(f=>new Date(f.timeFrom*1000).toISOString().slice(11,16)+'Z · '+(f.wdir??'—')+'° / '+(f.wspd??'—')+' kt · Vis. '+(f.visib??'—')+' SM')
    result.push('<p><b>'+esc(label)+'</b><br>'+esc((m?.fltCat||'')+' · '+(m?.temp??'—')+' °C · '+(m?.altim??'—')+' hPa'+cloud+runway)+'</p><details><summary>METAR / TAF</summary>'+esc([m?.rawOb,t?.rawTAF,...lines].filter(Boolean).join(' · ')||'Sem mensagens')+'</details>')
    const mode=ui('layer28').value
    const value=mode==='wind'?label:mode==='cloud'?id+' · '+(sky?.cloud_cover??'—')+'%':id+' · '+(sky?.precipitation??'—')+' mm'
    L.circleMarker(loc(id),{radius:mode==='cloud'?5+(sky?.cloud_cover||0)/7:mode==='rain'?5+Math.min(15,(sky?.precipitation||0)*2):8,color:mode==='rain'?'#2281e3':mode==='cloud'?'#8d92ce':'#28a492'}).bindTooltip(esc(value),{permanent:true}).addTo(weatherLayer)
   }
   ui('wx28').innerHTML=result.join('')+'<small>AviationWeather.gov · Open-Meteo · Somente simulação</small>'
   if(list.length>1)map.fitBounds(list.map(loc),{padding:[65,65],maxZoom:10})
  })
  on('animate28',async()=>{
   if(radarTimer){clearInterval(radarTimer);radarTimer=null;radarLayer?.remove();ui('animate28').textContent='Animar radar';return}
   const el=ui('frame28')
   try{
    const frames=(await desktop.online('radar')).radar.past.filter(f=>/^\/v2\/radar\/[a-z0-9]+$/i.test(f.path)).slice(-8)
    if(!el.isConnected||!frames.length)throw Error()
    let i=0
    const draw=()=>{const t=frames[i++%frames.length];el.textContent='RainViewer · '+new Date(t.time*1000).toUTCString()
     const url='https://tilecache.rainviewer.com'+t.path+'/256/{z}/{x}/{y}/2/1_1.png'
     if(!radarLayer||!map.hasLayer(radarLayer))radarLayer=L.tileLayer(url,{maxNativeZoom:7,maxZoom:19,opacity:.65}).addTo(map)
     else radarLayer.setUrl(url)
    }
    draw();radarTimer=setInterval(draw,1400);ui('animate28').textContent='Parar radar'
   }catch{el.textContent='Radar indisponível.'}
  })
 }
 function panel(){if(tab==='simulator')simulator();if(tab==='weather')weather()}
const keys28=[
'Início|Home|Inicio','Voo|Flight|Vuelo','Solo|Ground|Tierra','Cartas|Charts|Cartas','Tempo|Weather|Tiempo','Tráfego|Traffic|Tráfico','Simulador|Simulator|Simulador','Ferramentas|Tools|Herramientas','Plano de voo|Flight plan|Plan de vuelo','Exportar plano|Export plan|Exportar plan','Planejamento|Planning|Planificación','ORIGEM|ORIGIN|ORIGEN','DESTINO|DESTINATION|DESTINO','Trocar|Change|Cambiar','Pista de pouso|Landing runway|Pista de aterrizaje','Pista de decolagem|Departure runway|Pista de despegue','Selecionar pista|Select runway|Elegir pista','Escolha a pista|Choose runway|Seleccione pista','Saída · SID|Departure · SID|Salida · SID','Chegada · STAR|Arrival · STAR|Llegada · STAR','Aproximação · IAC|Approach · IAC|Aproximación · IAC','Camadas|Layers|Capas','⚙ Central|⚙ Settings|⚙ Ajustes','Fechar|Close|Cerrar','Exibição|Display|Pantalla','Voo atual|Current flight|Vuelo actual','Base de navegação|Navigation data|Datos de navegación','Perfil vertical|Vertical profile|Perfil vertical','Planejar|Plan|Planificar','Atalhos|Shortcuts|Atajos','Meteorologia|Weather|Meteorología','Consultar rota|Check route|Consultar ruta','Animar radar|Animate radar|Animar radar','Gravar voo|Record flight|Grabar vuelo','Detectar simulador|Detect simulator|Detectar simulador','Monitor de voo|Flight monitor|Monitor de vuelo','Tempo na rota|Route weather|Tiempo en ruta','Enquadrar|Fit|Encuadrar','Localizar|Locate|Localizar','BIBLIOTECA DE CARTAS|CHART LIBRARY|BIBLIOTECA DE CARTAS','MINHAS CARTAS|MY CHARTS|MIS CARTAS','SIMULAÇÃO · NÃO USAR EM VOO|SIMULATION ONLY|SOLO SIMULACIÓN','Aplicar ao voo|Apply to flight|Aplicar al vuelo','Salvar taxas|Save rates|Guardar tasas','Perfil estimado|Estimated profile|Perfil estimado','Verificar atualizações|Check for updates|Buscar actualizaciones']
const words28=new Map(keys28.map(s=>[s.split('|')[0],s.split('|')]))
const translated=new WeakMap()
function translate(root=document.body){
 const lang=settings.lang||'pt'
 document.documentElement.lang=lang
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
 while(walker.nextNode()){
  const n=walker.currentNode
  if(!n.parentElement?.closest('button,label,h2,h3,span,option'))continue
  const old=translated.get(n),v=n.data.trim(),key=old?.value===v?old.key:v
  if(!words28.has(key))continue
  const value=words28.get(key)[lang==='pt'?0:lang==='en'?1:2]
  translated.set(n,{key,value})
  if(v!==value)n.data=n.data.replace(v,value)
 }
}
new MutationObserver(changes=>{if(!settings.lang||settings.lang==='pt')return;for(const change of changes)for(const node of change.addedNodes)if(node.nodeType===1)translate(node)}).observe(document.body,{childList:true,subtree:true})
translate()

 if(settings.home)setTimeout(hub,2000)
 if(tab==='flight')flight()
 return {panel,flight,graph,vertical,limit,leave,sample,hub}
})()

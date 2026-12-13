'use strict'
window.FlightDeck=(()=>{
 const call=(op,v)=>desktop.local21(op,v),cfg=prefs('deck21')||{},persist=()=>save('deck21',cfg)
 const dlg=document.createElement('dialog')
 dlg.id='deck21';document.body.append(dlg)
 const nav=['Briefing','Cartas offline','Meteorologia','Diário','Companion','Ambiente']
 dlg.innerHTML='<div class="dfrow"><strong>ATLAS <span>/ 2.1</span></strong><button id="closeDeck" aria-label="Fechar">✕</button></div><nav>'+nav.map((t,i)=>'<button data-section="'+i+'">'+t+'</button>').join('')+'</nav><div id="deckContent"></div>'
 $('stage').insertAdjacentHTML('beforeend','<div id="dock21"><button id="toggleProfile" title="Perfil da rota · Alt + P"><svg width="20" height="18" viewBox="0 0 20 18"><path d="M1 15h18M2 12l5-8h6l5 8" fill="none" stroke="currentColor" stroke-width="2"/></svg> Perfil</button><button id="quick21" title="Abrir briefing e ferramentas">Briefing</button></div><section id="profileDeck" hidden></section><section id="replayDeck" hidden></section>')
 const box=$('deckContent'),profile=$('profileDeck'),replay=$('replayDeck')
 let section=0,serial=0,live=null,record=null,sharing='',track=[],frame,terrain=null,stamp='',busy=false,autoPhase=''
 const name=()=>[plan[0],plan.at(-1)].filter(Boolean).join(' → ')||'Sem rota'
 const route=()=>flightNodes.map(n=>n.key).join(' › ')
 const metrics=()=>Ops21.estimate(flightNodes,ops,speed,Geo27.distance,ops.alternate&&A[ops.alternate]?loc(ops.alternate):null)
 const cards=pairs=>'<div class="dfcards">'+pairs.map(([t,v])=>'<article><small>'+esc(t)+'</small><strong>'+esc(String(v))+'</strong></article>').join('')+'</div>'
 const row=(a,b)=>'<div class="dfline"><span>'+esc(String(a))+'</span><b>'+esc(String(b))+'</b></div>'
 const minutes=x=>Math.floor(x/60)+'h '+String(Math.floor(x%60)).padStart(2,'0')+'min'
 const fresh=()=>simMode&&live&&Date.now()-live.t<7000
 const tele=()=>fresh()?live.phase+' · '+Math.round(live.alt)+' ft · '+Math.round(live.kt)+' kt · '+Math.round(live.vs)+' ft/min':'Sem telemetria recente'
 function papers(){
  let list=[]
  for(const [k,g] of [[plan[0],'ADC'],[plan[0],'SID'],[plan.at(-1),'STAR'],[plan.at(-1),'IAC'],[plan.at(-1),'ADC']]){
   if(!k)continue
   const n=g==='ADC'?D.charts[k]?.find(t=>t[0]==='ADC')?.[1]:routeCharts[k+g]
   if(n&&!n.startsWith('XP:'))list.push(JSON.stringify([k,g,n]))
  }
  return [...new Set(list)]
 }
 function showCard(id){if(!id)return;dlg.close();readOfficial(...JSON.parse(id))}
 function open(i=0){
  section=i;const seq=++serial
  if(!dlg.open)dlg.showModal()
  dlg.querySelectorAll('[data-section]').forEach((e,j)=>e.classList.toggle('selected',i===j))
  box.innerHTML='<p>Consultando dados locais…</p>';box.scrollTop=0
  populate(i,seq).catch(e=>{if(seq===serial)box.innerHTML='<p>'+esc(e.message)+'</p>'})
 }
 $('closeDeck').onclick=()=>dlg.close()
 dlg.querySelector('nav').onclick=e=>{if(e.target.dataset.section!=null)open(+e.target.dataset.section)}
 $('quick21').onclick=()=>open()
 $('deckD').onclick=()=>open()
 async function populate(i,seq){
  if(i===0){
   const m=metrics(),ofp=ops.ofp||{},warnings=[]
   if(segments.some(s=>s.gap))warnings.push('Há trechos sem ligação confirmada.')
   if($('airacButton32').dataset.ok==='false')warnings.push('Há divergência ou falta de confirmação de ciclo AIRAC.')
   if(ofp.cycle&&ofp.cycle!==$('airacButton32').textContent.slice(-4))warnings.push('Ciclo do SimBrief '+ofp.cycle+' diferente do vigente.')
   if(ofp.from&&(ofp.from!==plan[0]||ofp.to!==plan.at(-1)))warnings.push('Os aeroportos do plano importado foram alterados.')
   const restrictions=flightNodes.filter(n=>n.limit28&&Hub28.limit(n.limit28)).map(n=>[n.key,Hub28.limit(n.limit28)])
   const brief=[name(),route(),ops.aircraft+' · '+ops.cruise+' ft · '+m.block+' kg',...['SID','STAR','IAC'].map(g=>g+' · '+(chosen(g)?.label||'—')),...restrictions.map(t=>t.join(' · ')),m.nm.toFixed(1)+' NM · '+minutes(m.minutes)+' · '+ops.cruise+' ft',...warnings].join('\n')
   box.innerHTML='<small>PLANO ATUAL · SIMULAÇÃO</small><h1>'+esc(name())+'</h1>'+cards([['Distância entre fixos',m.nm.toFixed(1)+' NM'],['Tempo estimado',minutes(m.minutes)],['Cruzeiro',ops.cruise+' ft'],['Combustível estimado',m.block+' kg']])+'<p class="dfroute">'+esc(route())+'</p>'+warnings.map(w=>'<p class="dfwarning">'+esc(w)+'</p>').join('')+row('Aeronave',ops.aircraft)+row('Alternativa',ops.alternate||'—')+['SID','STAR','IAC'].map(g=>row(g,chosen(g)?.label||'—')).join('')+'<div class="dfactions"><button id="briefImport">SimBrief</button><button id="planDeck">Importar FMS / PLN</button><input type="file" hidden accept=".fms,.pln" id="planFileDeck"><button id="briefProfile">Perfil vertical</button><button id="briefFile">Salvar resumo</button></div>'
   if(restrictions.length)box.insertAdjacentHTML('beforeend','<h3>Restrições disponíveis</h3>'+restrictions.map(t=>row(...t)).join(''))
   $('planDeck').onclick=()=>$('planFileDeck').click()
   $('planFileDeck').onchange=async e=>{
    const f=e.target.files[0];if(!f)return
    try{
     if(f.size>4000000)throw Error('Arquivo de plano muito grande')
     const incoming=simulatorPlan21(await f.text(),f.name.split('.').pop().toLowerCase())
     if(!confirm('Substituir a rota por '+incoming.route[0]+' → '+incoming.route.at(-1)+'? A importação usa os pontos do arquivo. Confira pistas e procedimentos.'))return
     read(incoming);dlg.close();swap('flight');update()
    }catch(e){alert(e.message)}
   }
   $('briefImport').onclick=()=>{dlg.close();openOps21('brief')}
   $('briefProfile').onclick=()=>{dlg.close();setProfile(true)}
   $('briefFile').onclick=()=>output('Briefing-Atlas.txt',brief)
  }
  if(i===1){
   const stored=await call('papers');if(seq!==serial)return
   const ids=[...new Set([...papers(),...stored.map(v=>v.id)])]
   box.innerHTML='<h2>Cartas do voo</h2><p>ADC e procedimentos selecionados · '+(stored.reduce((a,r)=>a+r.size,0)/1048576).toFixed(1)+' MB neste dispositivo</p><button id="batch21">Baixar cartas selecionadas</button><p id="batchState"></p><label><input type="checkbox" id="autoCard" '+(cfg.autoCard?'checked':'')+'> Abrir carta ao mudar de fase no simulador</label><div id="paperRows"></div>'
   $('autoCard').onchange=e=>{cfg.autoCard=e.target.checked;persist()}
   ids.forEach(id=>{
    const s=stored.find(v=>v.id===id),line=document.createElement('div')
    line.className='dfline';line.innerHTML='<button>'+esc(JSON.parse(id).join(' · '))+'</button><span>'+(s?'Salva em '+s.cycle:'Online')+'</span>'+(s?'<button title="Remover cópia local">Remover</button>':'')
    line.firstChild.onclick=()=>showCard(id)
    if(s)line.lastChild.onclick=async()=>{if(confirm('Remover a cópia local desta carta?')){await call('delete',id);open(1)}}
    $('paperRows').append(line)
   })
   $('batch21').disabled=busy||!papers().length
   $('batch21').onclick=async()=>{
    const batch=papers(),state=$('batchState');busy=true;$('batch21').disabled=true
    let n=0
    try{for(const id of batch){state.textContent='Baixando '+JSON.parse(id).join(' · ');try{await call('download',id);n++}catch{}}}
    finally{busy=false;if(section===1&&dlg.open)open(1);notify(n+' de '+batch.length+' cartas salvas')}
   }
  }
  if(i===2){
   box.innerHTML='<h2>Tempo na rota</h2><p>METAR e TAF · Aviation Weather Center. Vento calculado pelo eixo geográfico da pista, em nós.</p><div id="wxDeck"></div><button id="fullWx">Abrir radar e camadas</button>'
   $('fullWx').onclick=()=>{dlg.close();swap('weather')}
   await Promise.all([plan[0],plan.at(-1),ops.alternate].map(async(k,j)=>{
    if(!k||!A[k])return
    const el=document.createElement('article');el.textContent=k+' · consultando…';$('wxDeck').append(el)
    const [m,t,w]=await Promise.all(['metar','taf','wind'].map(q=>desktop.online(q,k).catch(()=>null)))
    if(serial!==seq)return
    const met=m?.[0],r=j<2?rw(j):null,angle=r?.geo&&Number.isFinite(+met?.wdir)&&met.wdir!=null&&met.wspd!=null?(met.wdir-Geo27.bearing(r.p,r.q))*Math.PI/180:null
    el.innerHTML='<h3>'+esc(k)+'</h3><p>'+esc(met?.rawOb||'METAR indisponível')+'</p><p>'+esc(t?.[0]?.rawTAF||'TAF indisponível')+'</p>'
    if(angle!=null)el.innerHTML+=row('RWY '+r.name+' · proa (+) / cauda (−)',Math.round(met.wspd*Math.cos(angle))+' kt')+row('Transversal',Math.abs(Math.round(met.wspd*Math.sin(angle)))+' kt')
    if(w?.hourly)el.innerHTML+=[850,500,250].map(l=>row(l+' hPa',(w.hourly['wind_direction_'+l+'hPa']?.[0]??'—')+'° / '+(w.hourly['wind_speed_'+l+'hPa']?.[0]??'—')+' kt')).join('')
   }))
  }
  if(i===3){
   const h=await call('history');if(seq!==serial)return
   record=h.flight
   box.innerHTML='<h2>Diário de voo</h2><p id="teleDeck">'+esc(tele())+'</p><button id="recordDeck">'+(record?'Encerrar gravação':'Gravar telemetria')+'</button> <button id="simDeck">Conectar simulador</button><p>'+h.rows.length+' sessões locais · últimas 200</p><div id="logsDeck"></div>'
   $('simDeck').onclick=()=>{dlg.close();swap('simulator')}
   $('recordDeck').onclick=async()=>{record=await call(record?'stop':'start',name());open(3)}
   for(const l of h.rows){
    const el=document.createElement('div');el.className='dfline'
    el.innerHTML='<span>'+esc(l.title)+'<br>'+new Date(l.start).toLocaleString('pt-BR')+'</span><span>'+l.samples+' pontos · '+minutes((l.end-l.start)/60000)+'<br>Pico '+Math.round(l.peak||0)+' ft</span><button>Replay</button><button>CSV</button>'
    const [run,file]=el.querySelectorAll('button');run.disabled=file.disabled=l.samples<2
    run.onclick=async()=>{const points=await call('track',l.id);dlg.close();play(points)}
    file.onclick=async()=>output('Atlas-'+l.id+'.csv','utc;lat;lon;rumo;ft;kt\n'+(await call('track',l.id)).map(p=>[new Date(p.t).toISOString(),p.lat,p.lon,p.hdg,p.alt,p.kt].join(';')).join('\n'))
    $('logsDeck').append(el)
   }
  }
  if(i===4){
   box.innerHTML='<h2>Atlas Companion</h2><p>Compartilhe o itinerário e a telemetria em modo de leitura com seu celular ou tablet. Use apenas uma rede privada de confiança. O link temporário usa HTTP e dá acesso a quem o possuir até a sessão ser encerrada.</p><p class="dfroute">'+esc(sharing||'Desativado')+'</p><button id="serveDeck">'+(sharing?'Encerrar sessão':'Ativar na rede local')+'</button>'
   $('serveDeck').onclick=async e=>{e.target.disabled=true;try{sharing=await call(sharing?'close':'share');open(4)}catch{e.target.disabled=false;notify('Não foi possível abrir a sessão na rede privada.');e.target.textContent='Rede indisponível · tentar de novo'}}
  }
  if(i===5){
   box.innerHTML='<h2>Meu ambiente</h2><p>As preferências ficam neste computador.</p><button id="localMapDeck">Brasil vetorial · offline</button>'+[['turns','Antecipar curvas em rota · prévia sem vento'],['compact','Interface compacta'],['black','Fundo AMOLED'],['clean','Mapa com menos rótulos'],['detect','Tentar conectar ao simulador ao iniciar'],['strip','Abrir perfil na inicialização']].map(([k,n])=>'<label class="dfline">'+n+'<input type="checkbox" data-pref="'+k+'" '+(cfg[k]?'checked':'')+'></label>').join('')+'<p>Alt + P · perfil vertical &nbsp; Alt + B · briefing &nbsp; Alt + D · diário</p><button id="preferencesDeck">Monitores, idioma e desempenho</button>'
   const limits=flightNodes.filter(n=>['manual','fix','radio'].includes(n.type)&&!n.refs27&&!n.limit28)
   box.insertAdjacentHTML('beforeend','<h3>Curvas em rota</h3><p>Prévia a '+speed+' kt. Os procedimentos e a exportação mantêm os fixos originais. Pernas curtas e curvas muito fechadas preservam a passagem pelo ponto.</p><label class="dfline">Inclinação<select id="bankDeck">'+[15,20,25,30].map(a=>'<option '+((cfg.bank||25)===a?'selected':'')+' value="'+a+'">'+a+'°</option>').join('')+'</select></label>'+limits.map(n=>'<label class="dfline">Passar sobre '+esc(n.key)+' (fly-over)<input type="checkbox" data-over="'+esc(n.key)+'" '+((cfg.over||[]).includes(n.key)?'checked':'')+'></label>').join(''))
   $('bankDeck').onchange=e=>{cfg.bank=+e.target.value;persist();recalc()}
   box.querySelectorAll('[data-over]').forEach(b=>b.onchange=()=>{const names=new Set(cfg.over||[]);if(b.checked)names.add(b.dataset.over);else names.delete(b.dataset.over);cfg.over=[...names];persist();recalc()})
   box.querySelectorAll('[data-pref]').forEach(e=>e.onchange=()=>{cfg[e.dataset.pref]=e.checked;persist();style();if(e.dataset.pref==='turns')recalc()})
   $('localMapDeck').onclick=()=>{dlg.close();swap('flight');useStyle('local21',true);if(!active20)notify('Ative WebGL para ver os detalhes vetoriais')}
   $('preferencesDeck').onclick=()=>{dlg.close();Hub28.hub()}
   const cycles=await call('cycles')
   if(seq!==serial)return
   box.insertAdjacentHTML('beforeend','<h3>Histórico GeoAISWEB</h3><p>Pacotes baixados em outros ciclos podem ser restaurados. A restauração pausa a atualização automática até a próxima verificação manual.</p>'+(cycles.length?'':'<small>Nenhum pacote baixado. Base de instalação ativa.</small>'))
   for(const c of cycles){
    const line=document.createElement('div');line.className='dfline';line.textContent='AIRAC '+c.id
    if(c.at+28*86400000<=Date.now()){
     const button=document.createElement('button');button.textContent='Restaurar'
     button.onclick=async()=>{if(confirm('Restaurar o ciclo '+c.id+' e reiniciar a interface?')){await call('restore',c.id);location.reload()}}
     line.append(button)
    }
    box.append(line)
   }
  }
 }
 function output(n,data){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }


 function style(){
  for(const k of ['compact','black','clean'])document.body.classList.toggle('df'+k,!!cfg[k])
  schedulePaint()
 }
 function setProfile(show){
  if(show&&tab!=='flight')swap('flight')
  profile.hidden=!show
  $('stage').classList.toggle('hasDeck',show)
  if(show)renderProfile()
 }
 $('toggleProfile').onclick=()=>setProfile(profile.hidden)
 function renderProfile(){
  if(profile.hidden)return
  const {rows,nm}=metrics()
  if(rows.length<2||nm<=0){profile.innerHTML='<p>Escolha origem e destino para ver o perfil.</p>';return}
  const model=Hub28.vertical(rows,ops.cruise,speed),max=Math.max(model.top,...model.levels,1000)*1.17
  const x=n=>Math.max(0,Math.min(980,980*n/nm)),y=v=>Math.max(2,120-112*v/max)
  const key=JSON.stringify(rows.map(r=>r.p))
  if(key!==stamp){terrain=null;stamp=key}
  const curve=model.path.map(([n,v])=>x(n)+','+y(v)).join(' ')
  const land=terrain?'<polygon points="0,122 '+terrain.map((v,i)=>x(i*nm/(terrain.length-1))+','+y(v*3.28084)).join(' ')+' 980,122" fill="#526877"/>':''
  let pos=''
  if(fresh()){
   let closest=Infinity,along=0
   for(let i=1;i<rows.length;i++){
    const a=rows[i-1],b=rows[i],p=live.p
    const projected=Geo27.distance(a.p,p)*Math.cos((Geo27.bearing(a.p,p)-Geo27.bearing(a.p,b.p))*Math.PI/180)
    const d=Math.max(0,Math.min(b.leg,projected)),distance=Geo27.distance(point(a.p,b.p,d/(b.leg||1)),p)
    if(distance<closest){closest=distance;along=a.nm+d}
   }
   pos='<circle cx="'+x(along)+'" cy="'+y(live.alt)+'" r="6" fill="#ffba65" stroke="white"/>'
  }
  profile.innerHTML='<div class="dfrow"><b>Perfil estimado · '+Math.round(model.top)+' ft</b><span>TOC '+model.toc.toFixed(1)+' · TOD '+model.tod.toFixed(1)+' NM</span><button id="sampleDeck">'+(terrain?'Terreno ✓':'Carregar terreno')+'</button><button id="hideDeck">✕</button></div><svg viewBox="-5 0 990 126" preserveAspectRatio="none">'+land+'<polyline fill="none" stroke="#53daca" stroke-width="3" points="'+curve+'"/>'+rows.map((r,i)=>'<circle cx="'+x(r.nm)+'" cy="'+y(model.levels[i])+'" r="3.6" fill="'+(r.limit28?'#ffbd64':'#a6baff')+'"><title>'+esc(r.key+' · '+Math.round(model.levels[i])+' ft '+(Hub28.limit(r.limit28)||''))+'</title></circle>').join('')+pos+'</svg><small id="terrainNote">'+(segments.some(s=>s.gap)?'Há lacunas · ':'')+'Perfil entre fixos · '+(terrain?'Terreno amostrado via Open-Meteo · Copernicus DEM':'Sem terreno')+' · sem validação de obstáculos</small>'
  $('hideDeck').onclick=()=>setProfile(false)
  $('sampleDeck').onclick=async()=>{
   const coords=Array.from({length:72},(_,i)=>{
    const n=nm*i/71,r=rows.find((o,j)=>j&&o.nm>=n)||rows.at(-1),a=rows[rows.indexOf(r)-1]
    return point(a.p,r.p,(n-a.nm)/(r.leg||1)).map(v=>+v.toFixed(5))
   })
   try{$('sampleDeck').disabled=true;const result=await call('terrain',coords);if(key===stamp){terrain=result;renderProfile()}}
   catch{if($('terrainNote'))$('terrainNote').textContent='Terreno indisponível. Tente novamente com conexão.'}
   finally{if($('sampleDeck'))$('sampleDeck').disabled=false}
  }
 }
 let cursor=0
 function play(pts){
  if(pts.length<2)return
  swap('flight');setProfile(false);track=pts;cursor=0
  replay.hidden=false;replay.innerHTML='<b>REPLAY</b><button id="pauseDeck">Ⅱ</button><input id="seekDeck" type="range" min="0" value="0" max="'+(pts.length-1)+'"><select id="rateDeck"><option>1</option><option selected>8</option><option>32</option><option>120</option></select>× <span id="readingDeck"></span><button id="endDeck">✕</button>'
  boundsView(pts.filter((p,i)=>i%Math.ceil(pts.length/800)===0||i===pts.length-1).map(p=>[p.lat,p.lon]),{padding:[85,95],maxZoom:15})
  let paused=false,t=pts[0].t,prev=performance.now()
  $('seekDeck').oninput=e=>{cursor=+e.target.value;t=pts[cursor].t;update()}
  $('pauseDeck').onclick=()=>{if(cursor===pts.length-1){t=pts[0].t;cursor=0}paused=!paused;$('pauseDeck').textContent=paused?'▶':'Ⅱ'}
  $('endDeck').onclick=stopReplay
  function update(){
   const p=pts[cursor];$('seekDeck').value=cursor;$('readingDeck').textContent=Math.round(p.alt)+' ft · '+Math.round(p.kt)+' kt';schedulePaint()
  }
  function tick(time){
   if(tab!=='flight')return stopReplay()
   if(!paused){
    t+=(time-prev)*Number($('rateDeck').value)
    let old=cursor
    while(cursor<pts.length-1&&pts[cursor+1].t<=t)cursor++
    if(cursor!==old)update()
    if(cursor===pts.length-1){paused=true;$('pauseDeck').textContent='▶'}
   }
   prev=time;frame=requestAnimationFrame(tick)
  }
  update();frame=requestAnimationFrame(tick)
 }
 function stopReplay(){cancelAnimationFrame(frame);track=[];replay.hidden=true;schedulePaint()}
 function draw(g){
  if(!track.length)return
  g.save();g.beginPath();g.strokeStyle='#57e7d1';g.lineWidth=3
  for(let i=0;i<=cursor;i+=Math.ceil(track.length/1800)){const a=track[i],p=project([a.lat,a.lon]);if(i)g.lineTo(p.x,p.y);else g.moveTo(p.x,p.y)}
  const a=track[cursor],p=project([a.lat,a.lon]);g.lineTo(p.x,p.y);g.stroke();g.translate(p.x,p.y);g.rotate((a.hdg-90-(active20?gpu.getBearing():0))*Math.PI/180)
  g.fillStyle='#ffba65';g.font='28px Segoe UI Symbol';g.textAlign='center';g.textBaseline='middle';g.fillText('✈',0,0);g.restore()
 }
 function sample([lat,lon,h,alt,kt],phase,vs){
  live={p:[lat,lon],h,alt,kt,phase,vs,t:Date.now()}
  if($('teleDeck'))$('teleDeck').textContent=tele()
  if(plan.length>=2&&cfg.autoCard&&tab==='flight'&&!dlg.open&&$('viewer').hidden){
   const arrival=Geo27.distance(live.p,loc(plan.at(-1)))<40
   const g=phase==='Táxi'?'ADC':phase==='Subida'?'SID':phase==='Descida'?arrival?'IAC':'STAR':''
   const id=papers().find(s=>{const [k,t]=JSON.parse(s);return t===g&&(g!=='ADC'||k===(arrival?plan.at(-1):plan[0]))})
   if(id&&id!==autoPhase){autoPhase=id;showCard(id)}
  }
 }
 document.addEventListener('keydown',e=>{
  if(!e.altKey||e.ctrlKey||e.repeat||e.target.closest('input,textarea,select'))return
  if(e.code==='KeyP'){if(dlg.open)dlg.close();setProfile(profile.hidden)}
  else if(e.code==='KeyB')open()
  else if(e.code==='KeyD')open(3)
  else return
  e.preventDefault()
 })
 let last='',lastProfile=''
 setInterval(()=>{
  const flight=tab==='flight';$('dock21').hidden=!flight
  if(!flight&&!profile.hidden)setProfile(false)
  if(!profile.hidden){
   const key=route()+ops.cruise+speed+(fresh()?live.t:'')
   if(key!==lastProfile){lastProfile=key;renderProfile()}
  }
  if(sharing){
   const body=route()+'\n\n'+tele()+'\n'+[0,1].map((i)=>rw(i)?.name||'—').join(' → ')
   if(last!==body){last=body;call('snapshot',{route:name(),body}).catch(()=>{})}
  }else last=''
 },1000)
 style()
 if(cfg.strip)setProfile(true)
 if(cfg.detect)setTimeout(()=>{if(!simMode){simMode='xp';desktop.sim('xp');setTimeout(()=>{if(simMode==='xp'&&!fresh()){simMode='udp';desktop.sim('udp');setTimeout(()=>{if(simMode==='udp'&&!fresh()){simMode='ms';desktop.sim('ms')}},3800)}},5200)}},2300)
 return {open,draw,sample}
})()

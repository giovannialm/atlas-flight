const Smart22=(()=>{
 const tabs=[],lastCheck=new Map(),recent=prefs('recent22')||[]
 let active,geo,night=!!prefs('night22'),showPos=prefs('pos22')!==false,alignment=null,pick,sim,aligned,geoMsg='',pageReady=false
 const el=id=>$(id+'22'),click=(id,fn)=>on(id+'22',fn)
 const set=(id,state)=>el(id).setAttribute('aria-pressed',String(state))
 const key=()=> 'map22:'+docKey+':'+pg
 const viewer=$('viewer')
 function button(text,fn,title){
  const b=document.createElement('button');b.textContent=text;b.title=title||text;b.onclick=fn;return b
 }
 function retain(){
  if(!active||viewer.hidden||!pageReady)return
  active.view={pg,magnify,pageFit,turn,x:$('sheet').scrollLeft,y:$('sheet').scrollTop}
 }
 function open(t){if(t.local!==undefined)viewDoc(t.local);else readOfficial(t.k,t.g,t.n)}
 function bar(){
  el('tabs').replaceChildren()
  const doc=active
  if(doc&&doc.local===undefined)el('tabs').append(button(doc.saved?'Offline · '+new Date(doc.saved).toLocaleDateString('pt-BR')+' ×':'↓ Offline',async()=>{
   try{
    if(doc.saved){await disk(doc,'delete');delete doc.saved;delete doc.bytes;notify('Cópia removida. Reabra a carta para baixar a versão atual.')}
    else {const bytes=await fetchPDF(doc);await disk(doc,'save',bytes);doc.saved=Date.now();notify('Carta salva neste computador. Confira a validade antes de usar.')}
    bar()
   }catch{notify('Não foi possível alterar a cópia offline.')}
  }))
  for(const t of tabs){
   const span=document.createElement('span')
   if(t===active)span.className='now22'
   const b=button(t.title,()=>{if(active!==t||viewer.hidden||!pageReady)open(t)})
   span.append(b,button('×',()=>{
    const i=tabs.indexOf(t);tabs.splice(i,1)
    if(active===t){active=null;if(tabs.length)open(tabs[Math.min(i,tabs.length-1)]);else hideReader()}
    bar();shelf()
   },'Fechar '+t.title))
   el('tabs').append(span)
   if(t===active)requestAnimationFrame(()=>span.scrollIntoView({block:'nearest',inline:'nearest'}))
  }
 }
 function begin(info){
  retain();stop()
  const id=info.local!==undefined?'file:'+info.local:JSON.stringify([info.k,info.g,info.n])
  active=tabs.find(t=>t.id===id)
  if(!active){active={...info,id,title:info.local!==undefined?files[info.local].name:info.k+' · '+info.n};tabs.push(active)}
  pageReady=false;geo=null;geoMsg='Carregando…';active.restore=active.view
  set('mark',false);el('dot').hidden=true;bar();controls();shelf()
  return active
 }
 function controls(){
  for(const id of ['ink','erase','align22','mark22','loc22'])$(id).disabled=!pageReady
  $('overlay').hidden=!geo||!pageReady||!!alignment
  $('overlay').textContent='Sobrepor'
  viewer.classList.toggle('night22',night);set('night',night);set('loc',showPos);set('align',!!alignment)
  drawAircraft()
 }
 function drawAircraft(){
  const dot=el('dot');dot.hidden=true
  if(viewer.hidden||!geo||!pageReady||alignment||!showPos){el('state').textContent=geoMsg;return}
  if(!sim||!simMode||Date.now()-sim.time>7000||!ChartGeo.valid(sim.pos)){el('state').textContent=geoMsg+' · Sem posição';return}
  const uv=geo.screen(sim.pos)
  if(!geo.contains(uv)){el('state').textContent=geoMsg+' · Fora da carta';return}
  const [lat,lon]=sim.pos,r=sim.h*Math.PI/180
  const [x,y]=spin(...uv,turn),[u,v]=spin(...geo.screen([lat+.0001*Math.cos(r),lon+.0001*Math.sin(r)/Math.cos(lat*Math.PI/180)]),turn)
  dot.hidden=false;dot.style.left=x*100+'%';dot.style.top=y*100+'%'
  dot.style.transform='translate(-50%,-50%) rotate('+Math.atan2((v-y)*$('pageWrap').clientHeight,(u-x)*$('pageWrap').clientWidth)+'rad)'
  el('state').textContent=geoMsg+' · Simulador'
 }
 function remember(){
  if(!active||active.local!==undefined)return
  const {k,g,n}=active,i=recent.findIndex(t=>t.k===k&&t.n===n)
  if(i!==-1)recent.splice(i,1)
  recent.unshift({k,g,n});recent.splice(15);save('recent22',recent)
 }
 async function ready(page){
  if(!active||viewer.hidden)return
  const first=!pageReady
  pageReady=true;active.page=page;geo=null;geoMsg='Sem referência geográfica'
  try{
   const manual=prefs(key())
   geo=manual?ChartGeo.model(manual,'Manual'):ChartGeo.auto(page?geoPages[pg-1]:null,page)
   if(!geo&&active.k==='SBRJ'&&active.n==='RNP A RWY 02R'&&pg===2&&page){
    const words=(await page.getTextContent()).items.map(t=>t.str).join(' ')
    if(active?.k==='SBRJ'&&pg===2&&['RJ114','RJ112','RJ118','RJ113'].every(k=>words.includes(k))){
     geo=ChartGeo.model([[241/453,308/680,...brazil.points.RJ114],[261/453,437/680,...brazil.points.RJ112],[124/453,139/680,...brazil.points.RJ118]],'SBRJ · ajuste aproximado')
    }
   }
   if(geo&&(proc?.g==='ADC'||proc?.g==='AGMC')&&!geo.contains(geo.screen(loc(proc.k)))){geo=null;geoMsg='Referência fora do aeroporto'}
   if(geo)geoMsg=geo.source+' · Aproximada'
  }catch{geoMsg='Referência incompatível'}
  if(first){remember();shelf()}
  if(active.restore){const {x,y}=active.restore;active.restore=null;$('sheet').scrollTo(x,y)}
  controls()
 }
 function restore(){
  const v=active?.restore
  if(v&&pdfDoc){pg=Math.min(v.pg,pdfDoc.numPages);turn=v.turn;pageFit=v.pageFit;magnify=v.magnify}
 }
 async function disk(t,action,bytes){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('atlas-charts-2',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('pdf')
   req.onerror=()=>reject(req.error)
   req.onsuccess=()=>{
    const db=req.result,tx=db.transaction('pdf',action==='get'?'readonly':'readwrite')
    const store=tx.objectStore('pdf')
    const op=action==='save'?store.put({bytes,date:Date.now()},t.id):action==='delete'?store.delete(t.id):store.get(t.id)
    tx.oncomplete=()=>{db.close();resolve(op.result)}
    tx.onabort=()=>{db.close();reject(tx.error)}
   }
  })
 }
 async function fetchPDF(t){
  const packet=await desktop.local21?.('paper',t.id).catch(()=>null)
  if(packet?.length&&active===t){t.bytes=Uint8Array.from(packet);bar();return t.bytes.slice()}
  const saved=await disk(t,'get').catch(()=>null)
  if(saved&&active===t){t.bytes=saved.bytes;t.saved=saved.date;bar();return saved.bytes.slice()}
  if(t.bytes)return t.bytes.slice()
  const bytes=await desktop.chart(t.k,t.g,t.n)
  if(bytes.length<=24000000){
   t.bytes=bytes.slice()
   let sum=tabs.reduce((n,t)=>n+(t.bytes?.length||0),0)
   for(const a of tabs)if(sum>64000000&&a!==active&&a.bytes){sum-=a.bytes.length;delete a.bytes}
  }
  return bytes
 }
 function shelf(){
  const s=el('shelf');if(!s||tab!=='charts')return
  const expanded=s.querySelector('details')?.open
  s.replaceChildren()
  const details=document.createElement('details');details.open=!!expanded
  const summary=document.createElement('summary');summary.textContent='Abas ('+tabs.length+')  ·  Favoritas ('+pins.length+')  ·  Recentes'
  details.append(summary)
  const group=(heading,items,fn)=>{
   if(!items.length)return
   let h=document.createElement('small');h.textContent=heading;details.append(h)
   for(const t of items)details.append(button(t.title||t.k+' · '+t.n,()=>fn(t)))
  }
  group('ABERTAS NESTA SESSÃO',tabs,open)
  group('FAVORITAS',pins.map(([k,n])=>({k,n,g:D.charts[k]?.find(r=>r[1]===n)?.[0]||''})),open)
  group('HISTÓRICO AISWEB',recent,open)
  if(recent.length)details.append(button('Limpar histórico',()=>{recent.length=0;save('recent22',[]);shelf()}))
  if(!tabs.length&&!recent.length&&!pins.length)details.append('Abra uma carta ou use ☆ para fixá-la.')
  s.append(details)
  const usa=/^(K|PA|PH|PG|TJ|TI)/.test(selected)
  if(usa&&$('refresh'))$('refresh').textContent='↻ Atualizar FAA'
  if(!usa&&A[selected]?.[6]!=='BR')return
  const label=document.createElement('label'),check=document.createElement('input');check.type='checkbox';check.checked=prefs('auto22')!==false
  label.append(check,' Atualizar índice automaticamente');s.append(label)
  const stamp=prefs('index22:'+selected)
  let info=document.createElement('small');info.textContent=stamp?'Última consulta · '+new Date(stamp).toLocaleString('pt-BR'):'Índice local · sem consulta recente';s.append(info)
  check.onchange=()=>{save('auto22',check.checked);if(check.checked)refresh(selected,true)}
  if(check.checked&&(!stamp||Date.now()-stamp>86400000))refresh(selected,false)
 }
 async function refresh(k,manual){
  const last=lastCheck.get(k)
  if(last==='busy'||(!manual&&Date.now()-last<300000))return
  lastCheck.set(k,'busy')
  const b=$('refresh')
  if(b){b.disabled=true;b.textContent='Consultando…'}
  try{
   let rows=await desktop.chart(k)
   if(!Array.isArray(rows)||!rows.length)throw Error()
   D.charts[k]=rows;save('catalog12',D.charts);save('index22:'+k,Date.now())
   for(const t of tabs)if(t.k===k)delete t.bytes
   if(tab==='charts'&&selected===k){chartUI();if(manual)notify('Índice atualizado · '+k)}
  }catch{
   if(tab==='charts'&&selected===k){
    if(manual)notify('Não foi possível consultar a fonte. Índice anterior mantido.')
    const text=el('shelf')?.querySelector(':scope > small');if(text)text.textContent='Serviço indisponível · índice local mantido'
   }
  }finally{lastCheck.set(k,Date.now());if(b){b.disabled=false;b.textContent='↻ Atualizar '+(A[k]?.[6]==='BR'?'AISWEB':'FAA')}}
 }
 function stop(){
  alignment=null;pick=null;el('cal').hidden=true
  $('pageWrap').querySelectorAll('.pin22').forEach(p=>p.remove())
  $('sheet').style.cursor='';controls()
 }
 function hint(){el('hint').textContent='Ponto '+(alignment.length+1)+' de 3 · '+(pick?'Informe latitude e longitude decimais.':'Clique na carta. Use pontos bem afastados.')}
 click('align',()=>{
  if(alignment){stop();return}
  if(penMode)$('ink').click()
  alignment=[];el('cal').hidden=false;hint();controls();$('sheet').style.cursor='crosshair'
 })
 $('sheet').addEventListener('pointerdown',e=>{
  if(!alignment||!$('pageWrap').contains(e.target))return
  e.preventDefault();e.stopImmediatePropagation()
  const r=$('pageWrap').getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
  pick=spin(x,y,(360-turn)%360)
  $('pageWrap').querySelector('.pin22.next')?.remove()
  let pin=document.createElement('span');pin.className='pin22 next';pin.textContent=alignment.length+1;pin.style.left=x*100+'%';pin.style.top=y*100+'%';$('pageWrap').append(pin)
  el('lat').value=el('lon').value='';hint();el('lat').focus()
 },true)
 click('stop',stop)
 click('reset',()=>{save(key(),null);stop();ready(active.page)})
 click('point',()=>{
  const v=[el('lat').value,el('lon').value]
  if(!pick||v.some(x=>!x)||!ChartGeo.valid(v.map(Number))){el('hint').textContent='Marque um ponto e preencha as duas coordenadas.';return}
  const trial=alignment.concat([[...pick,...v.map(Number)]])
  if(trial.length===3){
   try{ChartGeo.model(trial,'Manual');save(key(),trial);stop();ready(active.page)}catch(e){el('hint').textContent=e.message}
  }else{alignment=trial;pick=null;$('pageWrap').querySelector('.next')?.classList.remove('next');hint()}
 })
 click('night',()=>{night=!night;save('night22',night);controls()})
 click('loc',()=>{showPos=!showPos;save('pos22',showPos);controls()})
 let marker=false
 function tool(isMark){
  if(alignment)stop()
  penMode=!penMode||marker!==isMark;marker=isMark
  set('mark',penMode&&marker);$('ink').textContent=penMode&&!marker?'Concluir':'Caneta';drawSheet()
 }
 click('mark',()=>tool(true));on('ink',()=>tool(false))
 function clearOverlay(){
  if(aligned){aligned.node.remove();aligned=null;schedulePaint()}
  el('mapctl').hidden=true
 }
 window.SmartMap29={visible:()=>!!aligned&&(!active20||!gpu.getPitch()),draw(g){
  if(!aligned||tab==='taxi23'||active20&&gpu.getPitch()>0)return
  const [a,b,c]=aligned.points.map(p=>project(p)),node=aligned.node
  g.save();g.globalAlpha=+el('opacity').value/100
  g.transform((b.x-a.x)/node.width,(b.y-a.y)/node.width,(c.x-a.x)/node.height,(c.y-a.y)/node.height,a.x,a.y)
  if(aligned.clip){g.beginPath();g.rect(0,node.height*.235,node.width,node.height*.42);g.clip()}
  g.drawImage(aligned.ink||node,0,0);g.restore()
  if(sim&&Date.now()-sim.time<7000){
   const p=project(sim.pos);g.save();g.translate(p.x,p.y);g.rotate((sim.h-90-(active20?gpu.getBearing():0))*Math.PI/180)
   g.font='bold 30px Segoe UI Symbol';g.textAlign='center';g.textBaseline='middle';g.strokeStyle='#102437';g.lineWidth=4;g.strokeText('✈',0,0);g.fillStyle='#52ffd1';g.fillText('✈',0,0);g.restore()
  }
 }}
 function drawOverlay(){schedulePaint()}
 $('cropDeck').onclick=()=>{if(!aligned)return;aligned.clip=!aligned.clip;$('cropDeck').textContent=aligned.clip?'Página inteira':'Recorte';schedulePaint()}
 $('inkDeck').onclick=()=>{
  if(!aligned)return
  if(aligned.ink)aligned.ink=null
  else{
   const c=document.createElement('canvas'),n=aligned.node
   c.width=n.width;c.height=n.height
   const ctx=c.getContext('2d');ctx.drawImage(n,0,0)
   const im=ctx.getImageData(0,0,c.width,c.height),d=im.data
   for(let i=0;i<d.length;i+=4){
    const contrast=aligned.dark?Math.max(d[i],d[i+1],d[i+2]):255-Math.min(d[i],d[i+1],d[i+2])
    d[i+3]*=Math.min(1,contrast/85)
    if(!aligned.dark&&!light&&contrast>150&&Math.max(d[i],d[i+1],d[i+2])<100)d[i]=d[i+1]=d[i+2]=235
   }
   ctx.putImageData(im,0,0);aligned.ink=c
  }
  $('inkDeck').textContent=aligned.ink?'Restaurar':'Fundo';schedulePaint()
 }
 click('remove',clearOverlay)
 el('opacity').value=prefs('chartOpacity21')??62;el('opacity').onchange=()=>save('chartOpacity21',+el('opacity').value)
 el('opacity').oninput=()=>{el('percent').textContent=el('opacity').value+'%';schedulePaint()}
 on('overlay',async()=>{
  if(!geo||!pageReady)return
  const img=$('doc').firstElementChild;if(!img)return
  const node=document.createElement('canvas')
  const page=active.page,ref=geo,angle=turn,mode=night
  const ctx=node.getContext('2d')
  if(page?.render){
   const rotation=(page.rotate+angle)%360,base=page.getViewport({scale:1,rotation})
   const viewport=page.getViewport({scale:3600/Math.max(base.width,base.height),rotation})
   node.width=Math.ceil(viewport.width);node.height=Math.ceil(viewport.height)
   $('overlay').disabled=true
   try{
    await page.render({canvas:node,canvasContext:ctx,viewport,annotationMode:engine.AnnotationMode.DISABLE}).promise
   }catch{notify('Não foi possível renderizar a carta.');return}
   finally{$('overlay').disabled=false}
   if(viewer.hidden||active?.page!==page||geo!==ref||turn!==angle||night!==mode)return
  }else{node.width=img.width;node.height=img.height;ctx.drawImage(img,0,0)}
  if(night){ctx.filter='invert(1) hue-rotate(180deg) contrast(.9)';ctx.drawImage(node,0,0)}
  ctx.filter='none';ctx.drawImage($('pen'),0,0,node.width,node.height)
  const points=[[0,0],[1,0],[0,1],[1,1]].map(p=>geo.geo(spin(...p,(360-turn)%360)))
  if(tab!=='flight')swap('flight');if(active20&&gpu.getPitch())gpu.jumpTo({pitch:0})
  clearOverlay();hideReader()
  node.style.cssText='position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 0;opacity:'+el('opacity').value/100
  if(!map.getPane('paper22')){let layer=map.createPane('paper22');layer.style.zIndex=435;layer.style.pointerEvents='none'}
  el('percent').textContent=el('opacity').value+'%'
  aligned={node,points,dark:night};$('inkDeck').textContent='Fundo';$('cropDeck').hidden=turn!==0||active.g!=='IAC';$('cropDeck').textContent='Recorte';el('mapctl').hidden=false;el('mapname').textContent='Carta · '+active.title
  boundsView(points,{padding:[55,85],animate:false,maxZoom:17});drawOverlay()
 })
 setInterval(()=>{if(!viewer.hidden)drawAircraft();if(aligned&&sim&&Date.now()-sim.time>7000){sim=null;schedulePaint()}},1500)
 return {begin,retain,restore,ready,controls,bar,shelf,refresh,fetchPDF,stop,clearOverlay,marker:()=>marker,sim:(x,y,h)=>{if(aligned)schedulePaint();sim=Number.isFinite(x+y+h)?{pos:[x,y],h,time:Date.now()}:null;drawAircraft()},hide:()=>{retain();stop();pageReady=false;el('dot').hidden=true},reset:()=>{stop();pageReady=false;geo=null;geoMsg='Carregando…';controls()}}
})()


const fitFlight23=fit,stopFlight23=stop
'use strict'
window.Taxi23=(()=>{
const G=TaxiGraph
let code='',net,rows,ends=[],path,hits=[],pin=-1,live,following=false,frame=0,meters=0,demo=false,lastFollow=0
const active=()=>tab==='taxi23'
const metersText=n=>n>=1000?(n/1000).toFixed(2).replace('.',',')+' km':Math.round(n)+' m'
const label=o=>[o.kind,o.runway,o.name,o.index].filter(Boolean).join(' · ')
const current=()=>live&&Date.now()-live.time<7000&&A[code]&&G.dist(live.p,loc(code))<8000&&live.speed<95&&Math.abs(live.alt-Number(A[code][5]||0))<140
function stop(){cancelAnimationFrame(frame);frame=0;meters=0;demo=false}
function fit(){
 const pts=path?.points||net?.usable.map(v=>v.p)
 if(pts?.length>1)boundsView(pts,{padding:[72,110],maxZoom:19})
 else moveView(loc(code),15)
}
function open(k){
 if(!A[k]&&!surfaceData[k]||A[k]?.[7]==='f')return notify('Escolha um aeroporto.')
 pin=-1;hits=[];if(code!==k){code=k;net=rows=path=null;ends=[];following=false}
 stopFlight23();groundAirport(k);Smart22.clearOverlay();document.body.classList.add('solo23')
 swap('taxi23');refresh20();fit()
}
function leave(){
 stop();pin=-1;following=false;document.body.classList.remove('solo23')
 requestAnimationFrame(()=>{refresh20();if(tab==='flight')fitFlight23();schedulePaint()})
}
function compute(){stop();pin=-1;path=ends.every(o=>o?.v)&&ends.length===2?G.route(ends[0].v,ends[1].v):null}
function change(i,o){
 ends[i]=o;compute();render()
 if(path)fit()
 else if(o)moveView(o.v?.p||o.p,18)
}
function init(src){
 rows=src;net=G.build(src,TaxiData[code]||[],localStrips[code]||[])
 net.access.forEach((a,i)=>{if(!a.name||net.access.some(b=>a!==b&&a.name===b.name&&a.runway===b.runway))a.index='#'+(i+1)})
 const inbound=code===airportEnd(1)&&code!==airportEnd(0)
 const rw=rways[inbound?1:0],filtered=rw&&code===airportEnd(inbound?1:0)?net.access.filter(a=>a.runway.split('/').includes(rw)):net.access
 const stands=net.stands.slice().sort((a,b)=>Number(!!b.gate)-Number(!!a.gate))
 stands.push(...net.refs)
 const a=stands.find(s=>filtered.some(b=>b.v.group===s.v.group))||stands[0]
 const b=filtered.filter(b=>a&&b.v.group===a.v.group).sort((b,c)=>Number(c.v.hold)-Number(b.v.hold)||G.dist(a.v.p,b.v.p)-G.dist(a.v.p,c.v.p))[0]
 ends=net.area?net.refs.slice():inbound?[b,a]:[a,b];compute()
}
function render(){
 const src=ground.cache.get(code)
 if(src&&rows!==src)init(src)
 const airports=[...new Set([airportEnd(0),airportEnd(1),'SBGR','SBSP','SBGL','SBRJ'].filter(k=>A[k]&&A[k][7]!=='f'))]
 const groups=net?[['Portões e posições',net.stands],['Referências Atlas',net.refs],['Acessos à pista',net.access],['Somente localização',net.gates],['Pontos escolhidos',ends.filter(x=>x?.custom)]]:[]
 const choices=groups.flatMap(g=>g[1])
 function field(i){
 let n=0
 return `<label>${i?'B  ·  DESTINO':'A  ·  INÍCIO'}<select id="end23${i}"><option value="">Escolher ponto</option>${groups.map(([title,items])=>items.length?'<optgroup label="'+title+'">'+items.map(o=>'<option value="'+(n++)+'" '+(ends[i]===o?'selected':'')+'>'+esc(label(o))+'</option>').join('')+'</optgroup>':'').join('')}</select></label><div class="tools23"><button id="pick23${i}">${pin===i?'Cancelar marcação':'⌖ Marcar no mapa'}</button><button id="loc23${i}" ${ends[i]?'':'disabled'}>Localizar</button></div>`
 }
 const issue=!net?(ground.failed.has(code)?'Dados de solo indisponíveis.':'Buscando dados de solo…'):!net.usable.length?'Sem malha de táxi utilizável.':ends.some(o=>o&&!o.v)?'Portão sem ligação confirmada. Apenas localização.':ends.some(o=>!o)?'Selecione os dois pontos ou marque na malha de táxi.':ends[0].v===ends[1].v?'Escolha pontos diferentes.':'Trechos desconectados. Nenhum caminho contínuo encontrado.'
 $('content').innerHTML=`<div id="soloPanel"><small>AIRPORT MOVING MAP</small><h2>${esc(code)} <button id="fit23">Enquadrar</button></h2>
 <div class="ports23">${airports.map(k=>'<button data-port="'+esc(k)+'" class="'+(k===code?'hot':'')+'">'+esc(k)+'</button>').join('')}</div>
 <select aria-label="Aeroportos da base local" id="base24"><option value="">Base local · ${Object.keys(surfaceData).length} aeroportos</option>${Object.keys(surfaceData).sort().map(k=>'<option value="'+esc(k)+'">'+esc(k)+'</option>').join('')}</select>
 ${net?.area?'<aside class="info24 limited24">ESTUDO LOCAL · '+net.area.toUpperCase()+'<br>Segmento estimado dentro do contorno. Sem eixo confirmado ou ligação à pista.</aside>':net?.refs.length?'<aside class="info24">Referências Atlas · T1'+(net.refs.length>1?' a T'+net.refs.length:'')+'<br>Pontos da malha de táxi, sem identificação de portão. Confira o local no mapa.</aside>':''}
 <section>${field(0)}<button id="reverse23">⇅ Inverter trajeto</button>${field(1)}</section>
 <section><small>${path?net.area?'ESTUDO LOCAL':'TRAJETO SUGERIDO':'TRAJETO'} </small>${path?'<strong>'+metersText(path.length)+'</strong><div class="steps23">'+path.steps.map((s,i)=>'<button data-step="'+i+'">'+esc(s.name)+' · '+metersText(s.len)+'</button>').join(' › ')+'</div><button id="play23" class="hot">▶ Simular táxi</button> <button id="reset23">Reiniciar</button>':'<p>'+issue+'</p>'}</section>
 <section><small>AERONAVE · SIMULADOR</small><p id="tele23"></p><button id="follow23"></button> <button id="start23">Usar como início</button></section>
 <p>Somente simulação · Dados © OpenStreetMap. Sem validação de sentido, restrições ou autorização de pista.</p></div>`
 $('soloPanel').querySelectorAll('[data-port]').forEach(b=>b.onclick=()=>open(b.dataset.port))
 $('soloPanel').querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>moveView(path.steps[b.dataset.step].p,18))
 $('base24').onchange=e=>{if(e.target.value)open(e.target.value)}
 on('fit23',fit)
 for(let i=0;i<2;i++){
 $('end23'+i).onchange=e=>change(i,choices[e.target.value])
 on('pick23'+i,()=>{pin=pin===i?-1:i;render()})
 on('loc23'+i,()=>moveView(ends[i].v?.p||ends[i].p,18))
 }
 on('reverse23',()=>{ends.reverse();compute();render()})
 if(path){
 on('play23',()=>{if(frame){cancelAnimationFrame(frame);frame=0;status();return}
 if(meters>=path.length)meters=0
 demo=true;following=false;let prev=performance.now()
 function tick(t){meters=Math.min(path.length,meters+Math.max(0,t-prev)*path.length/35000);prev=t;frame=meters<path.length?requestAnimationFrame(tick):0;status();schedulePaint()}
 frame=requestAnimationFrame(tick)})
 on('reset23',()=>{stop();status();schedulePaint()})
 }
 on('follow23',()=>{stop();following=!following;lastFollow=0;status();schedulePaint()})
 on('start23',()=>{const v=current()&&net?.snap(live.p,40);if(v)change(0,{name:'Aeronave',kind:'Ponto próximo',custom:true,v});else notify('Nenhum nó de táxi em até 40 m da aeronave.')})
 status();schedulePaint()
}
$('stage').insertAdjacentHTML('beforeend','<div id="hud23"></div>')
function floorInfo(p){
 let result=null
 for(const r of net?.run||[]){
  const delta=G.nearest(p,r.a,r.b).d-r.w
  if(!result||delta<result.delta)result={r,delta}
 }
 return result
}
function status(){
 if(!active()||!$('tele23'))return
 const ok=!!current()
 $('tele23').textContent=ok?'Solo estimado · '+Math.round(live.speed)+' kt · '+Math.round(live.heading)+'°':!simMode?'Conecte em Simulador.':'Sem posição recente em solo neste aeroporto.'
 $('follow23').disabled=$('start23').disabled=!ok
 $('follow23').textContent=following?'Parar de seguir':'Seguir'
 if($('play23'))$('play23').textContent=frame?'Ⅱ Pausar':demo&&meters<path.length?'▶ Continuar':'▶ Simular táxi'
 let msg=pin>=0?'Clique em um nó de táxi para definir '+(pin?'B':'A'):path?'A → B  ·  '+metersText(path.length):'Aproxime para selecionar posições'
 if(pin<0&&demo)msg='REPRODUÇÃO  ·  '+(meters>=path.length?'Concluída':metersText(path.length-meters)+' restantes')
 else if(pin<0&&ok){
 const a=path&&G.progress(path,live.p)
 msg='SIM  ·  '+Math.round(live.speed)+' kt'+(a?a.d>40?'  ·  Fora da rota':'  ·  '+metersText(path.length-a.done)+' restantes':'')
 if(following&&Date.now()-lastFollow>1250){lastFollow=Date.now();moveView(live.p,17.5,400)}
 }
 if(path?.steps?.length&&(demo||ok)){
  const offset=demo?meters:G.progress(path,live.p)?.done
  if(Number.isFinite(offset)){
   let remain=0
   const i=path.steps.findIndex(step=>(remain+=step.len)>offset)
   if(i>=0)msg+=' · '+path.steps[i].name+(path.steps[i+1]?' → '+path.steps[i+1].name+' em '+metersText(remain-offset):' · destino')
  }
 }
 const info=ok&&floorInfo(live.p)
 if(info&&info.delta<75)msg+=' · '+(info.delta<=0?'Sobre pista ':'Pista próxima ')+info.r.name+(info.delta>0?' · '+metersText(info.delta):'')
 $('hud23').style.borderColor=info&&info.delta<75?'#efb556':''
 $('hud23').textContent=(net?.area?'ESTUDO LOCAL · ':'')+msg+'   |   © OpenStreetMap'
}
function draw(g,z,w,h){
 hits=[];if(!net)return
 g.save();g.lineJoin=g.lineCap='round'
 if(path){
 g.beginPath();path.points.forEach((p,i)=>{const {x,y}=project(p);if(i)g.lineTo(x,y);else g.moveTo(x,y)})
 if(net.area)g.setLineDash([10,8]);for(const [width,color] of [[9,'#052b48'],[5,net.area?'#ffbb55':'#44f6db']]){g.strokeStyle=color;g.lineWidth=width;g.stroke()}
 g.setLineDash([]);for(let d=65;d<path.length;d+=Math.max(45,120*2**(16-z))){
 const {p,heading}=G.sample(path,d),{x,y}=project(p)
 g.save();g.translate(x,y);g.rotate((heading-(active20?gpu.getBearing():0))*Math.PI/180);g.fillStyle='#073d55';g.beginPath();g.moveTo(0,-7);g.lineTo(5,4);g.lineTo(-5,4);g.fill();g.restore()
 }
 }
 function badge(o,t,color,force=false){
 if(!o)return
 const {x,y}=project(o.v?.p||o.p)
 if(x<0||x>w||y<0||y>h)return
 g.font='bold 12px Segoe UI';const r=6+g.measureText(t).width/2
 if(!force&&hits.some(b=>Math.abs(b.x-x)<b.r+r+2&&Math.abs(b.y-y)<24))return
 g.fillStyle=color;g.strokeStyle='#fff';g.lineWidth=1;g.beginPath();g.roundRect(x-r,y-10,2*r,20,7);g.fill();g.stroke()
 g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y);hits.push({x,y,r,o})
 }
 if(z>=15&&current()){
  const info=floorInfo(live.p)
  if(info?.delta<75){
   const a=project(info.r.a),b=project(info.r.b)
   g.save();g.globalAlpha=.88;g.strokeStyle='#ffb249';g.lineWidth=5;g.setLineDash([10,6]);g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.restore()
  }
 }
 ends.forEach((o,i)=>badge(o,i?'B':'A',i?'#8c4706':'#006e66',true))
 if(z>=15.5){
 for(const o of net.refs)badge(o,o.name,'#6750a1')
 for(const a of net.access)badge(a,a.name||a.index||'◇','#90500c')
 for(const o of net.stands)badge(o,o.name,o.gate?'#166588':'#394969')
 }
 const plane=demo?G.sample(path,meters):current()?live:null
 if(plane){
 const {x,y}=project(plane.p);g.translate(x,y);g.rotate((plane.heading-90-(active20?gpu.getBearing():0))*Math.PI/180)
 g.font='bold 34px Segoe UI Symbol';g.textAlign='center';g.textBaseline='middle';g.lineWidth=4;g.strokeStyle='#071a2d';g.strokeText('✈',0,0);g.fillStyle=demo?'#ffcf60':'#fff';g.fillText('✈',0,0)
 }
 g.restore()
}
function pick(e){
 const {x,y}=e.containerPoint,b=hits.find(t=>Math.abs(t.x-x)<=t.r&&Math.abs(t.y-y)<=12)
 if(b&&pin<0&&ends.includes(b.o)){moveView(b.o.v?.p||b.o.p,18);return true}
 if(b){change(pin>=0?pin:b.o.runway!==undefined?1:0,b.o);return true}
 if(pin<0)return false
 const v=net?.snap([e.latlng.lat,e.latlng.lng],35)
 if(v)change(pin,{kind:'Mapa',name:v.links[0].e.name||'Ponto',v,custom:true})
 else notify('Aproxime e clique a até 35 m de um nó de táxi.')
 return true
}
on('taxi23',()=>open(active()?code:ground.airport||airportEnd(0)||'SBGR'))
setInterval(()=>{if(active()&&live&&Date.now()-live.time>=7000){live=null;following=false;status();schedulePaint()}},1000)
return {open,leave,render,fit,draw,pick,hasStand:s=>net?.stands.some(o=>o.name===s),airport:()=>code,pos(x,y,h,a,v){live={p:[x,y],heading:h,alt:a,speed:v,time:Date.now()};if(active()){status();schedulePaint()}},disconnect(){live=null;following=false;if(active()){status();schedulePaint()}}}
})()


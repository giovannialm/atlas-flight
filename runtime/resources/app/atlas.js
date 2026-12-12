
const $=id=>document.getElementById(id),on=(id,f)=>$(id).onclick=f,A=D.air,keys=Object.keys(A),small=()=>innerWidth<=850,esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icons={search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M9 12h6m-3-3v6',download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',route:'M8 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 5h10a3.5 3.5 0 0 1 0 7H6a3.5 3.5 0 0 0 0 7h10m6 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0'};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const prefs=k=>JSON.parse(desktop.read('prefs',k)||'null'),save=(k,v)=>desktop.save(k,JSON.stringify(v)),radio=desktop.read('radio');
function loadPoints(arr){if(!Array.isArray(arr))return;for(let [k,x,y] of arr)if(/^[A-Z0-9_]{1,14}$/.test(k)&&!Object.hasOwn(A,k)&&Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<=90&&Math.abs(y)<=180)A[k]=[x,y,'Fixo',k,'','','','f']}

let routeCharts=prefs('routeCharts')||{};let plan=['SBGR','SBRJ'],speed=320,selected='SBGR',tab='flight',files=[],filter='',layers=[true,true,true,true,false],timer,segments=[],total=0;
const valid=p=>Array.isArray(p)&&p.length<=400&&p.every(k=>typeof k==='string'&&Object.hasOwn(A,k)),data=()=>JSON.stringify({route:plan,speed,procedures:Object.fromEntries(Object.entries(routeCharts).filter(([k])=>k===plan[0]+'SID'||k===plan.at(-1)+'STAR'||k===plan.at(-1)+'IAC')),points:plan.filter(k=>A[k][7]==='f').map(k=>[k,...loc(k)])});
function read(d){if(d.points)loadPoints(d.points);if(!valid(d.route)||!Number.isInteger(d.speed)||d.speed<1||d.speed>999)throw Error();if(d.procedures&&typeof d.procedures==='object')routeCharts=Object.fromEntries(Object.entries(d.procedures).filter(([k,v])=>/^[A-Z0-9]{4}(SID|IAC|STAR)$/.test(k)&&typeof v==='string'&&v.length<200));plan=d.route;speed=d.speed;selected=plan[0]||'SBGR'}
try{read(JSON.parse(localStorage.getItem('atlasSA')))}catch{}
const map=L.map('map',{zoomControl:false,attributionControl:false,preferCanvas:true,minZoom:2,maxZoom:15,zoomSnap:.25,maxBounds:[[-85,-180],[85,180]],zoomAnimation:false,fadeAnimation:false}).setView([-23,-45],7);
function geo(list,color,weight,fill=false){return L.geoJSON(list,{interactive:false,style:{color,weight,fill,fillColor:'#233649',fillOpacity:1,opacity:.9}}).addTo(map)}
geo(D.land,'#607d8e',1.2,true);const water=geo(D.water,'#285574',1.4),states=geo(D.states,'#62748b',1.1);geo(D.countries,'#a1aec0',1.4);
L.control.scale({imperial:false}).addTo(map);
let overlay=L.DomUtil.create('canvas','leaflet-zoom-hide',map.getPane('overlayPane'));overlay.style.cssText='position:absolute;pointer-events:none;z-index:450';let hit=[];
const loc=k=>A[k].slice(0,2),project=p=>map.latLngToContainerPoint(p),rad=Math.PI/180;
function point(a,b,f){let [p,q]=a.map(x=>x*rad),[r,s]=b.map(x=>x*rad),d=2*Math.asin(Math.min(1,Math.sqrt(Math.sin((r-p)/2)**2+Math.cos(p)*Math.cos(r)*Math.sin((s-q)/2)**2)));if(!d)return a;let u=Math.sin((1-f)*d)/Math.sin(d),v=Math.sin(f*d)/Math.sin(d),x=u*Math.cos(p)*Math.cos(q)+v*Math.cos(r)*Math.cos(s),y=u*Math.cos(p)*Math.sin(q)+v*Math.cos(r)*Math.sin(s);return [Math.atan2(u*Math.sin(p)+v*Math.sin(r),Math.hypot(x,y))/rad,Math.atan2(y,x)/rad]}
function paint(){
let {x:w,y:h}=map.getSize(),z=map.getZoom(),scale=devicePixelRatio||1;L.DomUtil.setPosition(overlay,map.containerPointToLayerPoint([0,0]));overlay.width=w*scale;overlay.height=h*scale;overlay.style.width=w+'px';overlay.style.height=h+'px';let g=overlay.getContext('2d');g.scale(scale,scale);g.lineJoin='round';g.textBaseline='middle';hit=[];
let boxes=[],free=(x,y,w,h)=>!boxes.some(([a,b,c,d])=>x<a+c&&a<x+w&&y<b+d&&b<y+h),inside=(x,y)=>x>-10&&y>-10&&x<w+10&&y<h+10;
function text(s,x,y,color,size=12){g.font=size+'px Segoe UI';g.strokeStyle='#192c40';g.lineWidth=4;g.strokeText(s,x,y);g.fillStyle=color;g.fillText(s,x,y)}
if(layers[3]){g.strokeStyle='#bcdfff15';g.lineWidth=1;g.beginPath();let step=z<5?10:z<7?2:z<9?1:.25;for(let i=-180;i<180;i+=step){let x=project([0,i]).x;g.moveTo(x,0);g.lineTo(x,h)}for(let i=-80;i<81;i+=step){let y=project([i,-50]).y;g.moveTo(0,y);g.lineTo(w,y)}g.stroke()}
drawAir(g,z,w,h,free,boxes);for(let seg of segments){g.beginPath();for(let i=0;i<=64;i++){let {x,y}=project(point(seg.a,seg.b,i/64));if(!i)g.moveTo(x,y);else g.lineTo(x,y)}g.strokeStyle='#120f2d';g.lineWidth=7;g.stroke();g.strokeStyle='#c08aff';g.lineWidth=3.5;g.stroke()}
function mark(k,active){let {x,y}=project(loc(k));if(!inside(x,y))return;let r=active?9:5,l=k.length*8+14,X=x+12+l>w?x-12-l:x+12,Y=y-11;if(!active&&!free(x-9,y-15,l+23,30))return;
boxes.push([Math.min(X,x-10),y-16,l+26,32]);hit.push([x,y,k,X,l]);g.fillStyle=active?'#ab79ff':'#182d42';g.strokeStyle=active?'white':'#6bcce9';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();g.stroke();g.beginPath();g.moveTo(x-r*.5,y+r*.5);g.lineTo(x+r*.5,y-r*.5);g.stroke();if(active){g.fillStyle='#563497';g.beginPath();g.roundRect(X,Y,l,22,4);g.fill()}g.font='bold 12px Segoe UI';g.fillStyle=active?'#fff':'#89ddf5';g.fillText(k,X+5,y)}
[...new Set(plan)].forEach(k=>mark(k,true));
if(layers[0])for(let size of ['l','m','s']){if(size==='m'&&z<6||size==='s'&&!layers[4]&&z<9)continue;for(let k of keys)if(A[k][7]===size&&!plan.includes(k))mark(k,false)}
extraPaint(g,z,w,h);if(layers[1])for(let [lat,lon,n,p] of D.cities){let {x,y}=project([lat,lon]),width=n.length*7;if(!inside(x,y)||p<120000/2**(z-6)||!free(x-width/2,y-12,width,24))continue;boxes.push([x-width/2,y-12,width,24]);text(n,x-width/2,y,'#a7bacd',p>1000000?15:12)}
}
map.on('moveend resize viewreset',paint);
map.on('mousemove',e=>{$('coord').textContent=e.latlng.lat.toFixed(4)+'°   /   '+e.latlng.lng.toFixed(4)+'°';$('map').style.cursor=target(e)?'pointer':''});
function target(e){let {x,y}=e.containerPoint;return hit.find(([a,b,k,X,l])=>Math.abs(y-b)<13&&(Math.abs(x-a)<12||x>=X&&x<X+l))?.[2]}
map.on('click',e=>{let k=target(e);if(!measuring&&k)popup(k);$('options').hidden=true;$('results').replaceChildren()});
function fit(){if(plan.length>1)map.fitBounds(plan.map(loc),{padding:[Math.min(105,map.getSize().x*.21),Math.min(125,map.getSize().y*.24)],maxZoom:9});else map.setView(plan.length?loc(plan[0]):[-15,-51],plan.length?8:4);paint()}
on('fit',fit);on('plus',()=>map.zoomIn());on('minus',()=>map.zoomOut());on('layers',()=>$('options').hidden=!$('options').hidden);
$('options').innerHTML=['Aeroportos','Cidades','Rios','Grade geográfica','Pequenos aeródromos'].map((s,i)=>'<label><input type=checkbox data-i="'+i+'" '+(layers[i]?'checked':'')+'> '+s+'</label>').join('');
$('options').onchange=e=>{layers[e.target.dataset.i]=e.target.checked;if(layers[2])water.addTo(map);else water.remove();paint()};
let plane=L.marker([0,0],{interactive:false,icon:L.divIcon({className:'plane',iconSize:[32,32],html:'<svg viewBox="0 0 32 32"><path fill="white" stroke="#432763" d="M16 1Q19 2 19 12L31 20V23L18 19 18 26 22 29V31L16 30 10 31V29L14 26 14 19 1 23V20L13 12Q13 2 16 1Z"/></svg>'})});
function stop(){clearInterval(timer);timer=null;$('play').textContent='▶'}
function position(){let d=total*$('progress').value/1000;$('remaining').textContent=Math.round(total-d)+' NM restantes';if(!total||!+$('progress').value){plane.remove();return}let seg=segments.find(t=>d<=t.end&&t.length)||segments.at(-1),f=1-(seg.end-d)/seg.length,p=point(seg.a,seg.b,f),q=point(seg.a,seg.b,f+.001);plane.setLatLng(p).addTo(map);plane.getElement().firstChild.style.transform='rotate('+Math.atan2(q[1]-p[1],q[0]-p[0])/rad+'deg)'}
on('play',()=>{if(timer)return stop();if(+$('progress').value===1000)$('progress').value=0;$('play').textContent='Ⅱ';timer=setInterval(()=>{$('progress').value=+$('progress').value+2;position();if(+$('progress').value>=1000)stop()},40)});$('progress').oninput=position;
function update(){stop();$('progress').value=0;total=0;segments=[];for(let i=1;i<plan.length;i++){let a=loc(plan[i-1]),b=loc(plan[i]),length=map.distance(a,b)/1852;total+=length;segments.push({a,b,length,end:total})}position();$('player').hidden=!total;try{localStorage.setItem('atlasSA',data())}catch{}render();fit()}
function popup(k){let a=A[k];if(small())$('side').hidden=true;map.setView(loc(k),Math.max(map.getZoom(),7),{animate:false});L.popup({maxWidth:245}).setLatLng(loc(k)).setContent('<h2>'+k+' · '+esc(a[2])+'</h2><p>'+esc(a[3])+'<br>'+esc(a[4])+' &nbsp; '+esc(a[5]||'—')+' ft</p><div class=row><button class=outline data-start="'+k+'">Origem</button><button class=outline data-via="'+k+'">+ Escala</button><button class=primary data-end="'+k+'">Destino</button></div><button class="link wide" data-chart="'+k+'">Ver cartas ↗</button>').openOn(map)}
function render(){if(extra())return;
$('flight').classList.toggle('on',tab==='flight');$('charts').classList.toggle('on',tab==='charts');
let min=Math.round(total/speed*60),t=Math.floor(min/60)+'h '+String(min%60).padStart(2,'0'),el=$('content');
if(tab==='flight'){
el.innerHTML='<div class=row><h2 class=fill>Plano de voo</h2><button class=link id=reverse>⇄ Inverter</button></div><div class=summary><div class=row><h1>'+(plan[0]||'—')+'</h1><span class=purple>···· ✈ ····</span><h1>'+(plan.length>1?plan.at(-1):'—')+'</h1></div><div class=line></div><div class=row><div><small>Distância total</small><b>'+total.toFixed(1)+' <small style="display:inline">NM</small></b></div><div><small>Tempo estimado</small><b>'+t+'</b></div></div></div><div class=row><span class="dim fill">Velocidade média</span><input type=number aria-label=Velocidade min=1 max=999 id=speed class=number value="'+speed+'"> kt</div><h3>ITINERÁRIO</h3><div>'+plan.map((k,i)=>'<div class="leg row"><span class=dot></span><div class=fill><b>'+k+'</b> <small style="display:inline">'+esc(A[k][4])+'</small><small>'+esc(A[k][2]||A[k][3])+'</small></div><small>'+(i?segments[i-1].length.toFixed(1)+' NM':'Partida')+'</small><button title="Ver cartas" data-chart="'+k+'">'+icon('book')+'</button><button title="Remover" data-delete="'+i+'">×</button></div>').join('')+'</div><button class="wide outline" id=add>＋ Adicionar aeroporto</button><div class=row><button class=link id=load>Importar JSON</button><button class=link id=reset>Limpar</button><button class=link id=demo>Exemplo</button></div><p>Escolha um aeroporto na busca ou no mapa. Use o controle inferior para simular o trajeto.</p>';
$('content').insertAdjacentHTML('beforeend',flightTools());wireRoute();on('add',()=>{$('q').focus();search()});on('reverse',()=>{plan.reverse();update()});on('reset',()=>{plan=[];update()});on('demo',()=>{plan=['SBGR','SBRJ'];update()});on('load',()=>$('import').click());$('speed').onchange=e=>{speed=Math.max(1,Math.min(999,Math.round(+e.target.value)||320));update()};return}
if(!A[selected]||A[selected][7]==='f')selected='SBGR';let a=A[selected],base='https://aisweb.decea.mil.br/?i=aerodromos&codigo='+selected,items=D.charts[selected]||[];
el.innerHTML='<h3>BIBLIOTECA DE CARTAS</h3><select id=airport class=wide>'+[...new Set([selected,...plan.filter(k=>A[k][7]!=='f'),...Object.keys(D.charts).sort()])].map(k=>'<option value="'+k+'">'+k+' · '+esc(A[k][2])+'</option>').join('')+'</select><p>'+esc(a[3])+'</p>'+(a[6]==='BR'?'<a class="wide btn primary" target=_blank rel=noopener href="'+base+'">Consultar no AISWEB ↗</a>':'<p>O AISWEB cobre o Brasil. Abra uma carta local abaixo.</p>')+airportDetails(selected)+'<section id=catalog></section><h3>MINHAS CARTAS</h3><button class="outline wide" id=open>＋ Abrir PDF ou imagem</button>'+files.map((f,i)=>'<button class=link data-doc="'+i+'">'+esc(f.name)+'</button>').join('')+'<p>Arquivos locais desta sessão.</p>';chartUI();
on('open',()=>$('local').click());$('airport').onchange=e=>{selected=e.target.value;filter='';map.setView(loc(selected),8);render()};
}
function swap(t){tab=t;hideReader();$('side').hidden=false;$('results').replaceChildren();map.closePopup();render();$('content').scrollTop=0}
on('flight',()=>swap('flight'));on('charts',()=>swap('charts'));on('menu',()=>$('side').hidden=!$('side').hidden);on('about',()=>$('info').showModal());
function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()}
let index=keys.map(k=>[k,norm([k,...A[k].slice(2,5)].join(' '))]);
function search(){let q=norm($('q').value.trim()),rank=k=>k===q?0:A[k][4]===q?1:k.startsWith(q)?2:A[k][7]==='l'?3:A[k][7]==='m'?4:5;let matches=q?index.filter(([k,n])=>n.includes(q)).map(a=>a[0]).sort((a,b)=>rank(a)-rank(b)).slice(0,10):['SBGR','SBRJ','SBSP','SBBR','SBGL'];$('results').innerHTML=(q&&Object.hasOwn(fixes,q)&&fixes[q]?'<button data-fix="'+esc(q)+'"><b>'+esc(q)+'</b>Fixo IFR · localizar</button>':'')+matches.map(k=>'<button data-pick="'+k+'"><b>'+k+'</b><span>'+esc(A[k][2])+' · '+esc(A[k][4])+'<br><small>'+esc(A[k][3])+'</small></span></button>').join('')||'<p>Nenhum aeroporto encontrado.</p>'}
$('q').oninput=search;$('q').onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click();if(e.key==='Escape')$('results').replaceChildren()};
document.addEventListener('click',e=>{
let d=e.target.closest('button')?.dataset;if(!e.target.closest('#searchBox'))$('results').replaceChildren();if(!d)return;
if(d.fix){$('results').replaceChildren();$('q').value='';swap('flight');map.setView(fixes[d.fix],9);fixPopup(d.fix,fixes[d.fix])}if(d.pick){$('results').replaceChildren();$('q').value='';$('viewer').hidden=true;if(['charts','weather'].includes(tab)){selected=d.pick;filter='';render();map.setView(loc(selected),8)}else popup(d.pick)}
if(d.chart){if(A[d.chart]?.[7]==='f'){map.setView(loc(d.chart),9);return}selected=d.chart;filter='';swap('charts')}
if(d.delete!==undefined){plan.splice(+d.delete,1);update()}
if(d.doc!==undefined)viewDoc(+d.doc);
if(d.start||d.end||d.via){if(d.start)plan[0]=d.start;if(d.end)plan[plan.length<2?plan.length:plan.length-1]=d.end;if(d.via)plan.splice(plan.length<2?plan.length:plan.length-1,0,d.via);plan=plan.filter((k,i)=>k!==plan[i-1]).slice(0,400);update();swap('flight');if(small())$('side').hidden=true}
});
$('local').onchange=e=>{for(let f of e.target.files)if(/\.(pdf|png|jpe?g|webp)$/i.test(f.name))files.push({file:f,url:URL.createObjectURL(f),name:f.name,pdf:/\.pdf$/i.test(f.name)});render();if(files.length)viewDoc(files.length-1);e.target.value=''};
on('close',()=>$('viewer').hidden=true);on('export',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data()],{type:'application/json'}));a.download='Atlas-'+plan.join('-').slice(0,90)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)});
$('import').onchange=async e=>{try{read(JSON.parse(await e.target.files[0].text()));update()}catch{alert('Plano inválido. Selecione um JSON exportado pelo Atlas com códigos da base atual.')}e.target.value=''};
let dismiss,measuring=false,measurePoints=[],measureLayer=L.layerGroup().addTo(map),showRadio=false,airways=[],wayMode=0,radioHit=[],pins=prefs('pins')||[],current=0,strokes=[],imageLayer,runLayer,simMode='',follow=true,actual,trace=[],traceLine,trafficData={},windsCache={},wx={},storm,radar,trafficLayer=L.layerGroup().addTo(map),newest,feedTimer,fixes={},cycle='',pinnedRunways=prefs('runways')||{};
const notify=s=>{clearTimeout(dismiss);$('notice').textContent=s;$('notice').hidden=false;dismiss=setTimeout(()=>$('notice').hidden=true,4400)},btn=(id,t,kind='outline')=>'<button id="'+id+'" class="'+kind+'">'+t+'</button>',box=s=>'<div class=box>'+s+'</div>',options=(arr,val)=>arr.map(x=>'<option '+(x===val?'selected':'')+'>'+esc(x)+'</option>').join(''),ais=k=>'https://aisweb.decea.mil.br/?i=aerodromos&codigo='+k;
const navTabs=['weather','traffic','simulator','tools'];
for(let k of navTabs)on(k,()=>swap(k));
on('theme',()=>{document.body.classList.toggle('day');save('day',document.body.classList.contains('day'))});if(prefs('day'))document.body.classList.add('day');
function extra(){
for(let k of ['flight','charts',...navTabs])$(k).classList.toggle('on',tab===k);
if(!navTabs.includes(tab))return false;
$('content').innerHTML='<div class=module id=module></div>';
({weather,traffic,simulator,tools})[tab]();return true
}
function airportDetails(k){
let rec=desktop.read('airport',k);if(!rec)return '';
let rw=JSON.parse(rec.runways),fq=JSON.parse(rec.freq);
return '<details><summary>Pistas e frequências</summary><p>'+loc(k).join(' / ')+' · '+esc(A[k][5]||'—')+' ft</p>'+rw.map(([l,r,len,w,s,lit])=>box('<b>'+esc(l+' / '+r)+'</b><small>'+Math.round(len*.3048)+' × '+Math.round(w*.3048)+' m · '+esc(s)+' '+(lit==='1'?'· Luzes':'')+'</small>')).join('')+(rw.length?'<select class=wide data-run="'+k+'">'+options(['Escolher cabeceira',...rw.flatMap(x=>x.slice(0,2)).filter(Boolean)],pinnedRunways[k])+'</select><button class=link data-rmap="'+k+'">Ver pistas no mapa</button>':'')+fq.map(([t,n,f])=>'<p><b>'+esc(t)+' · '+esc(f)+' MHz</b><br>'+esc(n)+'</p>').join('')+(!rw.length&&!fq.length?'<p>Sem detalhes nesta base.</p>':'')+'</details>'+pinList()
}
function pinList(){return pins.length?'<details open><summary>Cartas fixadas</summary>'+pins.map(([k,n],i)=>'<div class=row><button class="fill link" data-showpin="'+i+'">'+esc(k+' · '+n)+'</button><button data-unpin="'+i+'">×</button></div>').join('')+'</details>':''}
document.addEventListener('change',e=>{let k=e.target.dataset.run;if(k){pinnedRunways[k]=e.target.value;save('runways',pinnedRunways)}});
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b)return;let d=b.dataset;
if(d.pin!==undefined){let n=D.charts[selected][+d.pin][1];let ix=pins.findIndex(p=>p[0]===selected&&p[1]===n);if(ix<0)pins.push([selected,n]);else pins.splice(ix,1);save('pins',pins);notify(ix<0?'Carta fixada':'Carta desafixada');render()}
if(d.unpin!==undefined){pins.splice(+d.unpin,1);save('pins',pins);render()}
if(d.rmap){if(runLayer)runLayer.remove();runLayer=L.featureGroup().addTo(map);for(let r of JSON.parse(desktop.read('airport',d.rmap).runways)){if(!r.slice(6).every(Boolean))continue;let a=[+r[6],+r[7]],b=[+r[8],+r[9]];L.polyline([a,b],{weight:7,color:'#c2cde0'}).addTo(runLayer);[a,b].forEach((p,i)=>L.circleMarker(p,{radius:4}).addTo(runLayer).bindTooltip(esc(r[i]),{permanent:true}))}if(runLayer.getLayers().length)map.fitBounds(runLayer.getBounds(),{padding:[70,70],maxZoom:15});else notify('Não há coordenadas das cabeceiras nesta base.')}
});
function flightTools(){return procButtons()+'<h3>ROTA POR TEXTO</h3><textarea rows=2 id=textRoute>'+plan.join(' ')+'</textarea><div class=row>'+btn('applyRoute','Aplicar')+btn('storePlan','Salvar voo')+'</div><p>Use códigos ICAO, fixos da base ou coordenadas no formato -23.1,-46.2.</p>'+btn('airportBtn','Pistas e cartas','link')+btn('routeBrief','SimBrief','link')+pinList()}
function wireRoute(){if($('routeAuto'))on('routeAuto',autoRoute);on('airportBtn',()=>{selected=plan.find(k=>A[k][7]!=='f')||'SBGR';swap('charts')});on('routeBrief',()=>swap('tools'));
on('storePlan',()=>{if(!plan.length)return;let list=prefs('flights')||[];list.unshift([new Date().toLocaleString('pt-BR'),JSON.parse(data())]);save('flights',list.slice(0,40));notify('Voo salvo em Ferramentas')});
on('applyRoute',()=>{let p=[];for(let k of $('textRoute').value.toUpperCase().trim().split(/\s+/)){if(k==='DCT')continue;if(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(k)){let a=k.split(',').map(Number);k='P'+Date.now().toString(36).toUpperCase()+p.length;loadPoints([[k,...a]])}
if(!Object.hasOwn(A,k)&&Object.hasOwn(fixes,k)&&fixes[k])loadPoints([[k,...fixes[k]]]);if(!Object.hasOwn(A,k))return notify('Ponto desconhecido: '+k);p.push(k)}if(valid(p)){plan=p;update()}else notify('Limite de 400 pontos')})}
function weather(){
let k=A[selected]?.[7]!=='f'?selected:'SBGR',a=wx[k]||[];
$('module').innerHTML='<h2>Meteorologia</h2><p>Escolha um aeroporto na busca acima.</p><select id=station>'+options([...new Set([k,...plan.filter(x=>A[x][7]!=='f'),...Object.keys(D.charts)])],k)+'</select>'+btn('wxload','Atualizar METAR e TAF','primary')+'<div id=wxtext>'+a.map(esc).map(box).join('')+'</div>'+btn('winds','Ventos em altitude')+'<div id=wind>'+(windsCache[k]||'')+'</div><a class=link href="https://open-meteo.com/" target=_blank>Previsão por Open-Meteo ↗</a><h3>CAMADAS NO MAPA</h3>'+btn('storms',storm?'Remover SIGMET':'Mostrar SIGMET internacionais')+btn('rain',radar?'Remover radar':'Mostrar radar de precipitação')+'<p>Radar por <a class=link target=_blank href="https://www.rainviewer.com/">RainViewer</a>. A cobertura varia por região. '+(radar?esc(radar.stamp):'')+'</p><a class=link href="https://aviationweather.gov/" target=_blank>Aviation Weather Center ↗</a>';
$('station').onchange=e=>{selected=e.target.value;map.setView(loc(selected),8);weather()};
on('wxload',async()=>{$('wxtext').textContent='Consultando…';wx[k]=await Promise.all(['metar','taf'].map(async t=>{try{let rows=await desktop.online(t,k);return rows[0]?.[t==='taf'?'rawTAF':'rawOb']||t.toUpperCase()+' indisponível'}catch{return 'Erro ao consultar '+t.toUpperCase()}}));if(tab==='weather')weather()});
on('winds',async()=>{let h=(await desktop.online('wind',k)).hourly;windsCache[k]=box(esc(h.time[0])+' UTC'+[850,700,500,300,250].map(n=>'<p>'+n+' hPa · '+Number(h['wind_direction_'+n+'hPa'][0])+'° · '+Number(h['wind_speed_'+n+'hPa'][0])+' kt</p>').join(''));if($('wind')&&selected===k)$('wind').innerHTML=windsCache[k]});
on('storms',async()=>{if(storm){storm.remove();storm=null}else{let j=await desktop.online('sig');storm=L.geoJSON(j,{style:{color:'#ff974f',weight:2},onEachFeature:(f,l)=>l.bindPopup(esc(f.properties.rawSigmet||f.properties.hazard))}).addTo(map);notify(j.features.length+' áreas no mundo. Clique para consultar.')}if(tab==='weather')weather()});
on('rain',async()=>{if(radar){radar.remove();radar=null}else{let t=(await desktop.online('radar')).radar.past.at(-1);if(!/^\/v2\/radar\/[a-z0-9]+$/i.test(t.path))return;radar=L.tileLayer('https://tilecache.rainviewer.com'+t.path+'/256/{z}/{x}/{y}/2/1_1.png',{maxNativeZoom:7,maxZoom:15,opacity:.65,pane:'markerPane',interactive:false}).addTo(map);radar.stamp=new Date(t.time*1000).toUTCString();radar.once('tileerror',()=>notify('Alguns blocos do radar não carregaram.'))}if(tab==='weather')weather()})
}
function traffic(){
$('module').innerHTML='<h2>Tráfego virtual</h2><p>Atualização a cada 60 segundos enquanto a rede estiver ligada.</p>'+['vatsim','ivao'].map(k=>btn(k,(trafficData[k]?'Desligar ':'Conectar ')+k.toUpperCase(),trafficData[k]?'outline':'primary')+(trafficData[k]?box(trafficData[k].pilots.length+' aeronaves · '+trafficData[k].atc.length+' ATC<small>'+esc(trafficData[k].time)+'</small>'):'')).join('')+'<h3>CONTROLADORES</h3><input id=atcQuery class=field placeholder="Filtrar por indicativo"><div id=atc></div>';
function list(){let q=$('atcQuery').value.toUpperCase();$('atc').innerHTML=Object.values(trafficData).flatMap(d=>d.atc).filter(([n])=>n.includes(q)).slice(0,150).map(([n,f])=>'<p>'+esc(n)+' · '+esc(f||'—')+'</p>').join('')}list();$('atcQuery').oninput=list;
for(let k of ['vatsim','ivao'])on(k,async()=>{if(trafficData[k])delete trafficData[k];else{$(k).disabled=true;try{trafficData[k]=await desktop.online(k)}finally{if($(k))$(k).disabled=false}}drawTraffic();if(tab==='traffic')traffic()})
}
function drawTraffic(){trafficLayer.clearLayers();if(map.getZoom()<4)return;
for(let [k,d] of Object.entries(trafficData))for(let [id,x,y,h,alt,v] of d.pilots){if(!Number.isFinite(x)||!Number.isFinite(y)||!map.getBounds().contains([x,y]))continue;L.marker([x,y],{icon:L.divIcon({className:'markerAir',iconSize:[24,24],html:'<b style="transform:rotate('+(Number(h)-90)+'deg);color:'+(k==='ivao'?'#6ce3c4':'#ffd48f')+'">✈</b>'})}).addTo(trafficLayer).bindTooltip(esc(id)).bindPopup(esc(id+' · '+k.toUpperCase()+' · '+alt+' ft · '+v+' kt'))}}
map.on('moveend',drawTraffic);
setInterval(async()=>{for(let k of Object.keys(trafficData))try{let j=await desktop.online(k);if(trafficData[k])trafficData[k]=j}catch{notify(k+' sem atualização')}drawTraffic();if(tab==='traffic'&&!$('atcQuery')?.value)traffic()},60000);
let simStatus='Desconectado';
function simulator(){$('module').innerHTML='<h2>Moving map</h2><p>Abra um voo no mesmo PC. A conexão apenas lê a posição do simulador.</p>'+btn('ms','Microsoft Flight Simulator · SimConnect','primary')+btn('xp','X-Plane 12.1.1+ · Web API','outline')+'<label><input type=checkbox id=follow '+(follow?'checked':'')+'> Centralizar na aeronave</label><div id=sstatus class=box>'+esc(simStatus)+'</div>'+btn('off','Desconectar')+'<p>O X-Plane deve oferecer a API local na porta 8086. A linha verde mostra o trajeto recebido. A prévia inferior é independente.</p>';
$('follow').onchange=e=>follow=e.target.checked;
for(let mode of ['ms','xp','off'])on(mode,()=>{stop();$('progress').value=0;position();actual?.remove();traceLine?.remove();trace=[];simMode=mode==='off'?'':mode;simStatus=simMode?'Conectando…':'Desconectado';$('live').hidden=true;desktop.sim(simMode);simulator()})}
desktop.listen('status',s=>{simStatus=s;if($('sstatus'))$('sstatus').textContent=s;if(s!=='Conectando…'){actual?.remove();$('live').hidden=true;notify(s)}});
desktop.listen('pos',([x,y,h,a,v])=>{if(!simMode)return;newest=Date.now();let p=[x,y];if(!actual)actual=L.marker(p,{icon:L.divIcon({className:'markerAir',iconSize:[30,30],html:'<b style="color:#61ffcc;font-size:26px">✈</b>'})});actual.setLatLng(p).addTo(map);actual.getElement().firstChild.style.transform='rotate('+(h-90)+'deg)';trace.push(p);if(trace.length>3600)trace.shift();if(!traceLine)traceLine=L.polyline([],{color:'#58ddbf',weight:3});traceLine.setLatLngs(trace).addTo(map);if(follow)map.panTo(p,{animate:false});simStatus=simMode.toUpperCase()+' · '+Math.round(h)+'° · '+Math.round(a)+' ft · '+Math.round(v)+' kt';$('live').textContent=simStatus;$('live').hidden=false;if($('sstatus'))$('sstatus').textContent=simStatus+' · '+x.toFixed(5)+', '+y.toFixed(5)});
setInterval(()=>{if(simMode&&newest&&Date.now()-newest>7000){$('live').hidden=true;actual?.remove();newest=0;simStatus='Dados interrompidos';if($('sstatus'))$('sstatus').textContent=simStatus}},2000);
function tools(){
let list=prefs('flights')||[];
$('module').innerHTML='<h2>Ferramentas</h2><div class=row>'+btn('rule',measuring?'Parar medição':'Medir distância')+btn('radio',showRadio?'Ocultar VOR':'VOR / NDB')+'</div><p id=distance>Selecione dois pontos no mapa para medir distância e rumo verdadeiro.</p><h3>SIMBRIEF</h3><input class=field id=pilot placeholder="Pilot ID ou usuário">'+btn('fetchBrief','Importar último plano','primary')+'<p id=briefInfo>Requer um plano na conta do SimBrief.</p><h3>BLOCO DE NOTAS</h3><textarea id=notes rows=4 placeholder="ATIS, autorizações, frequências…"></textarea><h3>VOOS SALVOS</h3>'+list.map(([t,f],i)=>btn('saved'+i,esc(f.route[0]+' → '+f.route.at(-1)+' · '+t))).join('')+'<h3>AEROVIAS · X-PLANE</h3><p>Brasil incluído. Para substituir nesta sessão, selecione earth_fix.dat e earth_awy.dat juntos. Somente trechos com ambos os fixos identificados serão desenhados.</p><input id=navfiles type=file multiple accept=".dat"><select id=wayMode><option>Sem aerovias</option><option>IFR de baixa altitude</option><option>IFR de alta altitude</option></select><p>'+airways.length+' trechos · '+source+' · '+esc(cycle)+'</p>'+btn('auto','Calcular rota pelas aerovias')+btn('pln','Exportar plano MSFS (.pln)')+btn('removeImg','Remover carta sobreposta');
$('notes').value=prefs('notes')||'';$('notes').oninput=e=>save('notes',e.target.value);
list.forEach(([t,f],i)=>on('saved'+i,()=>{read(f);update();swap('flight')}));
on('radio',()=>{showRadio=!showRadio;tools();paint();if(showRadio&&map.getZoom()<6)notify('Aproxime para ver os radioauxílios.')});
on('rule',()=>{measuring=!measuring;measurePoints=[];measureLayer.clearLayers();tools()});
on('removeImg',()=>{imageLayer?.remove();imageLayer=null});
on('fetchBrief',async()=>{let id=$('pilot').value.trim();if(!id)return notify('Informe o Pilot ID');let j=await desktop.online('brief',id);if(!Object.hasOwn(A,j.from)||!Object.hasOwn(A,j.to))return notify('Aeroporto ausente na base');let p=[j.from];for(let [n,x,y] of j.fixes){if(!n||n===j.from||n===j.to||!Number.isFinite(x+y)||Math.abs(x)>90||Math.abs(y)>180)continue;let k=n.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);if(!k)continue;while(A[k]&&map.distance(loc(k),[x,y])>1000&&k.length<14)k+='_';loadPoints([[k,x,y]]);if(A[k]&&p.at(-1)!==k)p.push(k)}if(p.length===1)return notify('Sem pontos utilizáveis no plano');p.push(j.to);if(!valid(p))return notify('Plano muito longo');plan=p;update();swap('flight');notify('Plano importado do SimBrief')});
$('wayMode').selectedIndex=wayMode;$('wayMode').onchange=e=>{changeMode(e.target.selectedIndex)};
$('navfiles').onchange=async e=>{let f=Array.from(e.target.files),ff=f.find(x=>/^earth_fix.dat$/i.test(x.name)),fa=f.find(x=>/^earth_awy.dat$/i.test(x.name));if(!ff||!fa)return notify('Selecione os dois arquivos juntos.');let points=new Map();airways=[];fixes=Object.create(null);let text=await ff.text();cycle=text.slice(0,500).match(/cycle\s+(\d+)/i)?.[1]||'';for(let s of text.split(/\r?\n/)){let [x,y,n,a,r]=s.trim().split(/\s+/);if(!r||!n||!Number.isFinite(+x+ +y)||Math.abs(+x)>90||Math.abs(+y)>180)continue;points.set(n+'_'+r,[+x,+y]);if(!Object.hasOwn(fixes,n))fixes[n]=[+x,+y];else fixes[n]=null}
for(let s of (await fa.text()).split(/\r?\n/)){let [a,r,,b,t,,,m,,,name]=s.trim().split(/\s+/),x=points.get(a+'_'+r),y=points.get(b+'_'+t);if(x&&y&&name)airways.push([x,y,+m,name,s.trim().split(/\s+/)[6],a,b])}source='X-Plane';changeMode(1);tools()};
on('auto',autoRoute);on('pln',()=>{if(plan.length<2||[plan[0],plan.at(-1)].some(k=>A[k][7]==='f'))return notify('Escolha aeroportos de origem e destino');let dms=(v,n)=>{let t=Math.round(Math.abs(v)*360000);return (n?(v<0?'S':'N'):(v<0?'W':'E'))+Math.floor(t/360000)+'° '+Math.floor(t%360000/6000)+"' "+(t%6000/100).toFixed(2)+'"'};
let xml='<?xml version="1.0" encoding="UTF-8"?><SimBase.Document Type="AceXML" version="1,0"><Descr>AceXML Document</Descr><FlightPlan.FlightPlan><Title>'+plan[0]+' to '+plan.at(-1)+'</Title><FPType>VFR</FPType><RouteType>Direct</RouteType><CruisingAlt>0</CruisingAlt><DepartureID>'+plan[0]+'</DepartureID><DestinationID>'+plan.at(-1)+'</DestinationID>'+plan.map(k=>'<ATCWaypoint id="'+k+'"><ATCWaypointType>'+(A[k][7]==='f'?'User':'Airport')+'</ATCWaypointType><WorldPosition>'+dms(A[k][0],true)+','+dms(A[k][1],false)+',+000000.00</WorldPosition>'+(A[k][7]==='f'?'':'<ICAO><ICAOIdent>'+k+'</ICAOIdent></ICAO>')+'</ATCWaypoint>').join('')+'</FlightPlan.FlightPlan></SimBase.Document>';let a=document.createElement('a');a.download='Atlas.pln';a.href=URL.createObjectURL(new Blob([xml],{type:'application/xml'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)})
}
map.on('click',e=>{if(!measuring)return;if(measurePoints.length===2){measurePoints=[];measureLayer.clearLayers()}let b=e.latlng;measurePoints.push(b);L.circleMarker(b,{radius:5,color:'#ffdb88'}).addTo(measureLayer);if(measurePoints.length===2){let a=measurePoints[0],d=(b.lng-a.lng)*rad,x=Math.sin(d)*Math.cos(b.lat*rad),y=Math.cos(a.lat*rad)*Math.sin(b.lat*rad)-Math.sin(a.lat*rad)*Math.cos(b.lat*rad)*Math.cos(d),s=(a.distanceTo(b)/1852).toFixed(1)+' NM · '+((Math.atan2(x,y)/rad+360)%360).toFixed(1)+'°T';L.polyline(measurePoints,{color:'#ffdb88',dashArray:'6 5'}).addTo(measureLayer).bindTooltip(s,{permanent:true});if($('distance'))$('distance').textContent=s}});
function extraPaint(g,z,w,h){
if(showRadio&&z>=6){g.strokeStyle='#84e3c4';g.lineWidth=1.5;g.fillStyle='#90edd8';g.font='12px Segoe UI';for(let [k,x,y,n,t,f] of radio){let p=project([x,y]);if(p.x<0||p.y<0||p.x>w||p.y>h)continue;g.strokeRect(p.x-4,p.y-4,8,8);g.fillText(k+' '+(f>10000?f/1000:f),p.x+8,p.y+9)}}
}
on('overlay',()=>{imageLayer?.remove();imageLayer=L.imageOverlay(files[current].url,map.getBounds(),{opacity:.5,pane:'markerPane',interactive:false}).addTo(map);$('viewer').hidden=true;notify('Ajuste visual aos limites da tela, sem georreferenciamento.')});
window.addEventListener('unhandledrejection',e=>notify('Serviço indisponível ou dados ausentes. Confira a conexão e tente novamente.'));
function autoRoute(){
if(plan.length<2||!wayMode||!airways.length)return notify('Defina origem e destino e escolha IFR de alta ou baixa.');
let graph=new Map(),names=new Map(),a=loc(plan[0]),b=loc(plan.at(-1)),end=plan.at(-1);
for(let [x,y,m,n,dir,l,r] of airways){if(m!==wayMode)continue;names.set(x,l);names.set(y,r);if(!graph.has(x))graph.set(x,[]);if(!graph.has(y))graph.set(y,[]);if(dir!=='B')graph.get(x).push(y);if(dir!=='F')graph.get(y).push(x)}
function nearest(p){return Array.from(graph.keys()).map(k=>[k,map.distance(p,k)]).filter(t=>t[1]<150000).sort((a,b)=>a[1]-b[1]).slice(0,4)}
let frontier=new Set(),cost=new Map(),est=new Map(),prev=new Map(),goals=new Map(nearest(b));
for(let [x,d] of nearest(a)){frontier.add(x);cost.set(x,d);est.set(x,d+map.distance(x,b))}
while(frontier.size){let u;for(let x of frontier)if(!u||est.get(x)<est.get(u))u=x;frontier.delete(u);
if(goals.has(u)){let p=[];while(u){let k=names.get(u);if(!/^[A-Z0-9]{1,10}$/.test(k))return notify('Fixo inválido.');while(A[k]&&map.distance(loc(k),u)>1000&&k.length<14)k+='_';loadPoints([[k,...u]]);p.unshift(k);u=prev.get(u)}
p=[plan[0],...p,end];if(!valid(p))return notify('A rota excede o limite.');plan=p;update();swap('flight');return notify('Sugestão de estudo. Confira níveis, restrições e trechos diretos.')}
for(let v of graph.get(u)){let d=cost.get(u)+map.distance(u,v);if(d<(cost.get(v)??Infinity)){prev.set(v,u);cost.set(v,d);est.set(v,d+map.distance(v,b));frontier.add(v)}}}
notify('Sem caminho nesta camada. Tente outra faixa ou dados mais completos.')
}

let source='GeoAISWEB · 26/11/2026',airwayFocus='',fixHit=[],chartRun='',chartQuery='',pdfTask,pdfDoc,drawTask,turn=0,pg=1,magnify=1,pageFit='page',token=0,pageToken=0,docKey='',penMode=false,chartAirport='',lastCatalog='',outlineLayer;
function brazilMode(){
 fixes=Object.assign(Object.create(null),brazil.points);
 airways=brazil.edges.map(([l,r,m,n,d,lo,hi])=>[fixes[l],fixes[r],m,n,d,l,r,lo,hi]);cycle='26/11/2026';source='GeoAISWEB · '+cycle;
}
brazilMode();wayMode=prefs('ifrMode')??2;
function changeMode(m){wayMode=m;save('ifrMode',m);$('ifrMode').value=m;if($('wayMode'))$('wayMode').selectedIndex=m;paint()}
$('ifrMode').value=wayMode;$('ifrMode').onchange=e=>changeMode(+e.target.value);
function drawAir(g,z,w,h,free,boxes){
 fixHit=[];if(!wayMode||z<5)return;
 let seen=new Map(),labels=[];g.save();g.lineWidth=1.15;g.strokeStyle=wayMode===2?'#67abc085':'#8dc3ab96';g.beginPath();
 for(let [a,b,m,n,d,l,r,lo,hi] of airways){if(m!==wayMode)continue;let u=project(a),v=project(b);
 if(Math.max(u.x,v.x)<0||Math.min(u.x,v.x)>w||Math.max(u.y,v.y)<0||Math.min(u.y,v.y)>h)continue;
 g.moveTo(u.x,u.y);g.lineTo(v.x,v.y);seen.set(l,u);seen.set(r,v);let len=u.distanceTo(v);
 if(len>74)labels.push([(u.x+v.x)/2,(u.y+v.y)/2,n,d,u,v,lo,hi])
 }
 g.stroke();g.textAlign='center';g.font='600 10px Segoe UI';g.lineWidth=1;
 for(let [x,y,n,d,u,v,lo,hi] of labels){
 let s=n+(z>=10&&lo?' · FL'+lo+'–'+hi:''),len=g.measureText(s).width+10;
 if(!free(x-len/2-3,y-11,len+6,22))continue;boxes.push([x-len/2-3,y-11,len+6,22]);g.fillStyle='#142c40';g.fillRect(x-len/2,y-7,len,14);g.strokeStyle='#507788';g.strokeRect(x-len/2,y-7,len,14);g.fillStyle='#a0d9e8';g.fillText(s,x,y);
 if(d!=='N'&&z>=8){let t=d==='B'?.3:.7;g.save();g.translate(u.x+(v.x-u.x)*t,u.y+(v.y-u.y)*t);g.rotate(Math.atan2(v.y-u.y,v.x-u.x)+(d==='B'?Math.PI:0));g.fillText('▶',0,0);g.restore()}}
 if(z>=6.5)for(let [n,p] of seen){let {x,y}=p;if(x<0||x>w||y<0||y>h||!free(x-4,y-4,8,8))continue;
 g.strokeStyle='#a2c3d3';g.fillStyle='#1b3345';g.beginPath();g.moveTo(x,y-4);g.lineTo(x+4,y+3);g.lineTo(x-4,y+3);g.closePath();g.fill();g.stroke();
 fixHit.push([x,y,n]);if(z>=7.25&&free(x-22,y+5,44,14)){boxes.push([x-22,y+5,44,14]);g.fillStyle='#b9d1db';g.fillText(n,x,y+11)}}
 g.restore()
}
function fixPopup(n,p){
 let lines=airways.filter(r=>r[2]===wayMode&&(r[5]===n||r[6]===n)),names=[...new Set(lines.map(r=>r[3]))].join(' · ');
 let a=lines.find(r=>r[5]===n)?.[0]||lines[0]?.[1]||p;
 if(!a)return;loadPoints([[n,...a]]);
 L.popup().setLatLng(a).setContent('<h2>'+esc(n)+'</h2><p>'+esc(names)+'</p><button class=primary data-via="'+esc(n)+'">＋ Inserir na rota</button>').openOn(map)
}
map.on('click',e=>{if(measuring||target(e))return;let f=fixHit.find(([x,y])=>Math.hypot(x-e.containerPoint.x,y-e.containerPoint.y)<9);if(f)fixPopup(f[2])});
function procButtons(){
 if(plan.length<2)return '';
 return '<h3>PROCEDIMENTOS IFR</h3><div class=proc>'+['SID','STAR','IAC'].map((g,i)=>{let k=i?plan.at(-1):plan[0];return '<button data-proc="'+g+'" data-code="'+k+'"><b>'+g+'</b><small>'+k+'</small></button>'}).join('')+'</div>'+['SID','STAR','IAC'].map((g,i)=>{let k=i?plan.at(-1):plan[0],n=routeCharts[k+g];return n?'<button class="link wide" data-attached="'+g+'" data-code="'+k+'">'+g+' · '+esc(n)+'</button>':''}).join('')+'<div class=row><button id=routeAuto class="outline wide">Calcular por aerovias</button></div>'
}
function chartUI(){
 let k=selected,rows=D.charts[k]||[],s=$('catalog');
 const runways=[...new Set(rows.flatMap(([g,n])=>n.match(/\b(?:0[1-9]|[12]\d|3[0-6])[LRC]?\b/g)||[]))].sort();
 if(!runways.includes(chartRun))chartRun='';
 if(chartAirport!==k){chartAirport=k;chartQuery='';chartRun=''}
 s.innerHTML='<div class="row catalogtop"><b>'+rows.length+' cartas</b><button id=refresh class=link>↻ Atualizar AISWEB</button></div><div class=proc>'+['','SID','STAR','IAC'].map(g=>'<button data-kind="'+g+'" class="'+(g===filter?'on':'')+'">'+(g||'Todas')+'</button>').join('')+'</div><div class=row><select class=fill id=filter><option value="">Tipos</option>'+options([...new Set(rows.map(x=>x[0]))],filter)+'</select><select class=fill id=runway><option value="">Pistas</option>'+options(runways,chartRun)+'</select></div><input class=field id=chartSearch placeholder="Buscar carta ou procedimento"><div id=chartRows></div>';
 function list(){
 let h='';rows.forEach(([g,n],i)=>{if(filter&&filter!==g||chartRun&&!(n.match(/\b(?:0[1-9]|[12]\d|3[0-6])[LRC]?\b/g)||[]).includes(chartRun)||!norm(n+' '+g).includes(norm(chartQuery)))return;
 h+='<div class="row crow"><button class=fill data-read="'+i+'"><b>'+esc(g)+'</b>'+esc(n)+'</button><button title="Fixar carta" data-pin="'+i+'">'+(pins.some(p=>p[0]===k&&p[1]===n)?'★':'☆')+'</button></div>'});
 $('chartRows').innerHTML=h||'<p>Nenhuma carta nesta seleção. Atualize o índice ou altere os filtros.</p>'
 }
 $('chartSearch').value=chartQuery;$('chartSearch').oninput=e=>{chartQuery=e.target.value;list()};
 $('filter').onchange=e=>{filter=e.target.value;chartUI()};$('runway').onchange=e=>{chartRun=e.target.value;list()};list();
 on('refresh',async()=>{let b=$('refresh');b.textContent='Consultando…';b.disabled=true;try{D.charts[k]=await desktop.chart(k);if(tab==='charts'&&selected===k)chartUI();notify('Índice atualizado · '+k)}catch{notify('Sem índice disponível. Consulte a ficha do AISWEB.')}finally{b.textContent='↻ Atualizar AISWEB';b.disabled=false}})
}
let proc=null;
document.addEventListener('click',e=>{let d=e.target.closest('button')?.dataset;if(!d)return;
 if(d.proc){selected=d.code;filter=d.proc;chartRun='';chartQuery='';swap('charts');if(!D.charts[selected]&&A[selected]?.[6]==='BR')$('refresh').click()}
 if(d.kind!==undefined){filter=d.kind;chartQuery='';chartUI()}
 if(d.read!==undefined)readOfficial(selected,...D.charts[selected][+d.read]);
 if(d.attached)readOfficial(d.code,d.attached,routeCharts[d.code+d.attached]);
 if(d.showpin!==undefined){let [k,n]=pins[d.showpin];readOfficial(k,D.charts[k]?.find(x=>x[1]===n)?.[0]||'',n)}
 if(d.unpin!==undefined&&tab==='charts')chartUI()
});
async function readOfficial(k,g,n){
 let id=++token;proc={k,g,n};prepare(k+' · '+g+' · '+n);
 try{let bytes=await desktop.chart(k,g,n);if(id!==token)return;await pdfOpen(bytes,id)}catch{if(id===token)fail('Não foi possível abrir a carta. Confira a internet e atualize o índice do AISWEB.')}
}
function fail(msg){$('doc').textContent=msg;$('doc').style.cssText='width:auto;height:auto;padding:30px;color:#fff';$('pen').hidden=true;$('pdfbar').hidden=true}
function prepare(name){$('notice').hidden=true;
 $('viewer').hidden=false;$('title').textContent=name;$('title').title=name;$('sheet').scrollTo(0,0);
 drawTask?.cancel();pdfTask?.destroy().catch(()=>{});pdfDoc=null;pageToken++;activeInk='';turn=0;pg=1;magnify=1;pageFit='page';penMode=false;
 $('pen').hidden=true;$('pdfbar').hidden=true;$('ink').textContent='Desenhar';$('overlay').hidden=true;$('attach').hidden=true;$('doc').style.cssText='';$('doc').textContent='Carregando carta…';if(small())$('side').hidden=true
}
function bindLabel(){if(!proc)return;$('attach').hidden=!['SID','STAR','IAC'].includes(proc.g);$('attach').textContent=routeCharts[proc.k+proc.g]===proc.n?'Desvincular':'Vincular ao voo'}
on('attach',()=>{if(!proc)return;let {k,g,n}=proc;if(k!==(g==='SID'?plan[0]:plan.at(-1)))return notify('Escolha a SID na origem ou a STAR e a IAC no destino do voo.');if(routeCharts[k+g]===n)delete routeCharts[k+g];else routeCharts[k+g]=n;save('routeCharts',routeCharts);try{localStorage.setItem('atlasSA',data())}catch{}bindLabel();render();notify('Seleção da carta atualizada. A rota não foi alterada.')});
async function viewDoc(i){
 let id=++token;proc=null;current=i;let f=files[i];prepare(f.name);
 try{if(f.pdf)await pdfOpen(new Uint8Array(await f.file.arrayBuffer()),id);
 else{let im=new Image();im.src=f.url;await im.decode();if(id!==token)return;docKey='image:'+f.name;$('doc').replaceChildren(im);$('overlay').hidden=false;setSheet($('sheet').clientWidth,$('sheet').clientHeight);loadInk()}}
 catch{if(id===token)fail('Não foi possível ler este arquivo. Verifique se está íntegro e sem senha.')}
}
let engine;
async function pdfOpen(bytes,id){
 engine??=await import('./pdf.mjs');if(id!==token)return;
 engine.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.mjs',location.href).href;
 const task=pdfTask=engine.getDocument({data:bytes,isEvalSupported:false,useWasm:false,disableWorkerRendering:true,enableXfa:false,standardFontDataUrl:new URL('standard_fonts/',location.href).href});
 task.onPassword=()=>{task.destroy();if(id===token)fail('PDF protegido por senha. Abra uma cópia sem proteção.')};
 let doc=await task.promise;if(id!==token)return;pdfDoc=doc;docKey=doc.fingerprints[0];$('pdfbar').hidden=false;bindLabel();await pageDraw()
}
function setSheet(w,h){$('pageWrap').style.cssText='width:'+w+'px;height:'+h+'px';$('doc').style.cssText='width:100%;height:100%'}
async function pageDraw(){
 if(!pdfDoc)return;let seq=++pageToken;drawTask?.cancel();$('pen').style.pointerEvents='none';
 try{let p=await pdfDoc.getPage(pg);if(seq!==pageToken)return;
 let rotation=(p.rotate+turn)%360,base=p.getViewport({scale:1,rotation}),sheet=$('sheet'),fit=(sheet.clientWidth-25)/base.width;
 if(pageFit==='page')fit=Math.min(fit,(sheet.clientHeight-18)/base.height);
 let v=p.getViewport({scale:fit*magnify,rotation}),ratio=Math.min(devicePixelRatio||1,Math.sqrt(16000000/(v.width*v.height)),8192/Math.max(v.width,v.height)),canvas=document.createElement('canvas');canvas.width=Math.ceil(v.width*ratio);canvas.height=Math.ceil(v.height*ratio);
 let task=drawTask=p.render({canvas,canvasContext:canvas.getContext('2d'),viewport:v,transform:[ratio,0,0,ratio,0,0],annotationMode:engine.AnnotationMode.DISABLE});
 await task.promise;if(seq!==pageToken)return;
 setSheet(v.width,v.height);$('doc').replaceChildren(canvas);$('pageCount').textContent=pg+' / '+pdfDoc.numPages;$('prev').disabled=pg===1;$('next').disabled=pg===pdfDoc.numPages;$('percent').textContent=Math.round(magnify*100)+'%';loadInk()
 }catch(e){if(seq===pageToken&&e.name!=='RenderingCancelledException'){console.error(e);fail('Falha ao renderizar esta página.')}}
}
for(let [k,fn] of Object.entries({prev:()=>pg=Math.max(1,pg-1),next:()=>pg=Math.min(pdfDoc.numPages,pg+1),less:()=>magnify=Math.max(.5,magnify/1.25),more:()=>magnify=Math.min(5,magnify*1.25),rotate:()=>turn=(turn+90)%360,full:()=>{magnify=1;pageFit='page'},width:()=>{magnify=1;pageFit='width'}}))on(k,()=>{if(!pdfDoc)return;fn();if(!['less','more'].includes(k))$('sheet').scrollTo(0,0);pageDraw()});
let sizeDelay;window.addEventListener('resize',()=>{clearTimeout(sizeDelay);sizeDelay=setTimeout(()=>{if(!$('viewer').hidden&&pdfDoc)pageDraw()},160)})
const inkKey=()=>['strokes',docKey,pg].join(':');
let activeInk='';function loadInk(){if(activeInk!==inkKey()){activeInk=inkKey();strokes=prefs(activeInk)||[]}drawSheet()}
function spin(x,y,r){return r===90?[1-y,x]:r===180?[1-x,1-y]:r===270?[y,1-x]:[x,y]}
function drawSheet(){let c=$('pen');c.hidden=false;c.style.pointerEvents=penMode?'auto':'none';c.width=Math.min(4000,$('pageWrap').clientWidth);c.height=Math.min(4000,$('pageWrap').clientHeight);let g=c.getContext('2d');g.strokeStyle='#ef3455';g.lineWidth=3;g.lineCap='round';for(let s of strokes){g.beginPath();for(let q of s){let [x,y]=spin(...q,turn);g.lineTo(x*c.width,y*c.height)}g.stroke()}}
on('ink',()=>{penMode=!penMode;$('ink').textContent=penMode?'Concluir':'Desenhar';drawSheet()});
on('erase',()=>{strokes.pop();save(inkKey(),strokes);drawSheet()});
$('pen').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);strokes.push([]);$('pen').onpointermove(e)};
$('pen').onpointermove=e=>{if(e.target.hasPointerCapture(e.pointerId)&&strokes.length){strokes.at(-1).push(spin(e.offsetX/e.target.clientWidth,e.offsetY/e.target.clientHeight,(360-turn)%360));drawSheet()}};
$('pen').onpointerup=()=>save(inkKey(),strokes);
let pan;$('sheet').onpointerdown=e=>{if(!penMode){pan=[e.clientX,e.clientY,$('sheet').scrollLeft,$('sheet').scrollTop];$('sheet').setPointerCapture(e.pointerId)}};
$('sheet').onpointermove=e=>{if(pan)$('sheet').scrollTo(pan[2]+pan[0]-e.clientX,pan[3]+pan[1]-e.clientY)};$('sheet').onlostpointercapture=()=>pan=null;
function hideReader(){++token;++pageToken;drawTask?.cancel();pdfTask?.destroy().catch(()=>{});pdfTask=null;pdfDoc=null;$('viewer').hidden=true;$('doc').replaceChildren()}
on('close',hideReader);window.addEventListener('keydown',e=>{if($('viewer').hidden)return;if(e.key==='Escape')hideReader();if(e.key==='PageDown')$('next').click();if(e.key==='PageUp')$('prev').click()});

$('side').hidden=small();window.onresize=()=>{$('side').hidden=small();map.invalidateSize();fit()};update();

document.getElementById('closeAbout').onclick=()=>document.getElementById('info').close();
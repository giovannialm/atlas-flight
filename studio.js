;(()=>{
const $body=document.body,style=$('theme20'),color=$('color20'),opacity=$('alpha20'),orientation=$('heading20')
let lastTick=0;let enabled=prefs('gl20')!==false,loaded=false,tip,anchor,lastAngle=0,lastZ,lastRoute='',lastTheme='',lastMode,lock=false,unavailable=false
const media=matchMedia('(prefers-color-scheme: light)')
style.value=prefs('skin20')||'dark';color.value=prefs('route20')||'#7154ed';opacity.value=prefs('opacity20')??56
const apply=()=>{$body.classList.toggle('paper20',style.value==='light'||style.value==='auto'&&media.matches);save('skin20',style.value)}
apply();style.onchange=apply;media.addEventListener('change',apply)
color.onchange=()=>{save('route20',color.value);lastRoute='';refresh20()}
opacity.oninput=()=>{save('opacity20',Number(opacity.value));refresh20()}
const resize=()=>{map.invalidateSize({pan:false});gpu?.resize();schedulePaint()}
const bar=$('resize20')
let width=prefs('width20')||332
const setWidth=w=>document.documentElement.style.setProperty('--width20',w+'px')
if(prefs('width20'))setWidth(width)
bar.onpointerdown=e=>bar.setPointerCapture(e.pointerId)
bar.onpointermove=e=>{if(bar.hasPointerCapture(e.pointerId)){width=Math.max(285,Math.min(480,e.clientX-$('side').getBoundingClientRect().left));setWidth(width)}}
bar.onpointerup=e=>{bar.releasePointerCapture(e.pointerId);save('width20',width);resize()}
new ResizeObserver(()=>requestAnimationFrame(resize)).observe($('stage'))
window.onresize=resize
on('menu',()=>{$body.classList.toggle('mini20');resize()})
on('panel20',()=>{$('side').hidden=!$('side').hidden;resize()})
on('screen20',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())
for(const btn of document.querySelectorAll('nav button'))btn.title=btn.textContent
const close=()=>$('studio20').close()
on('exit20',close)
function modal(home){
 $('library20').hidden=!home;$('prefs20').hidden=home
 $('diagnostic20').textContent=unavailable?'WebGL indisponível. Mapa de compatibilidade ativo.':'WebGL na aba Voo. Nas demais abas, o modo 2D mantém as ferramentas da versão anterior. Arraste com o botão direito para girar o mapa.'
 if(home){
 const recent=prefs('recent20')||[],favs=prefs('stars20')||[]
 $('resume20').textContent='Continuar  ·  '+(plan.join(' → ')||'Novo plano').slice(0,48)
 $('recent20').replaceChildren();$('favs20').replaceChildren()
 for(const row of recent){
 let b=document.createElement('button');b.textContent=row.route[0]+'  →  '+row.route.at(-1)+'   ·   '+row.route.length+' pontos'
 b.onclick=()=>{close();read(row);swap('flight');update()};$('recent20').append(b)
 }
 if(!recent.length)$('recent20').textContent='As rotas planejadas aparecerão aqui.'
 for(const k of favs){
 let b=document.createElement('button');b.textContent='★ '+k;b.onclick=()=>{close();swap('flight');popup(k)};$('favs20').append(b)
 }
 $('star20').textContent=(favs.includes(plan[0])?'Remover dos favoritos · ':'☆ Favoritar origem · ')+(plan[0]||'')
 $('star20').disabled=!plan[0]
 on('star20',()=>{save('stars20',favs.includes(plan[0])?favs.filter(x=>x!==plan[0]):[plan[0],...favs]);modal(true)})
 }
 if(!$('studio20').open)$('studio20').showModal()
}
on('resume20',()=>{close();swap('flight');fit()})
on('home20',()=>modal(true));on('style20',()=>modal(false))
function summary(){
 $('trip20').innerHTML=plan.length?esc(plan[0])+' &nbsp;→&nbsp; '+esc(plan.at(-1))+' <small>'+total.toFixed(1)+' NM &nbsp; · &nbsp; '+Math.round(totals21().minutes)+' min</small>':'Novo voo'
 if(plan.length>=2){
 const recent=prefs('recent20')||[],row=JSON.parse(data())
 if(JSON.stringify(recent[0])!==JSON.stringify(row))save('recent20',[row,...recent.filter(r=>r.route.join()!=plan.join())].slice(0,5))
 }
}
const ll=p=>[p[1],p[0]],fc=features=>({type:'FeatureCollection',features}),feature=(geometry,properties={})=>({type:'Feature',geometry,properties}),line=(coordinates,props)=>feature({type:'LineString',coordinates},props)
function base(){
 const sources={},ls=[{id:'sea',type:'background',paint:{'background-color':themes[styleId].sea}}]
 const src=(id,data)=>sources[id]={type:'geojson',data:fc(data),maxzoom:11}
 for(let k of ['land','water','countries','states']){
 src(k,D[k].map(o=>feature(o)))
 ls.push({id:k,type:k==='land'?'fill':'line',source:k})
 }
 for(const [k,url,maxzoom,tileSize] of [
 ['relief','atlaslocal://topo/{z}-{x}-{y}.webp',3,1024],
 ['sat','https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg',8,256],
 ['road','https://tile.openstreetmap.org/{z}/{x}/{y}.png',19,256]]){
 sources[k]={type:'raster',tiles:[url],tileSize,maxzoom}
 ls.push({id:k,type:'raster',source:k,layout:{visibility:'none'}})
 }
 ls.push({id:'city29',source:'road',type:'raster',minzoom:7,paint:{'raster-fade-duration':180}})
 const localLayout={visibility:'none'}
 src('region21',[feature({type:'Polygon',coordinates:[[[-76,-36],[-30,-36],[-30,7],[-76,7],[-76,-36]]]},{water:1}),...region21.land.map(coordinates=>feature({type:'Polygon',coordinates},{water:0}))])
 ls.push({id:'region21',type:'fill',source:'region21',minzoom:4,layout:localLayout,paint:{'fill-color':['case',['==',['get','water'],1],'#0c2034','#203b48']}})
 for(const [id,tone,zv,width] of [['water','#3882a4',5,1.1],['coastline','#60a7ac',5,1],['railroads','#9faab4',7,.85],['roads','#b49c78',6,1.1]]){
  const key=id+'21'
  src(key,region21[id].map(c=>line(c,{})))
  ls.push({id:key,type:'line',source:key,minzoom:zv,layout:{visibility:'none'},paint:{'line-color':tone,'line-width':['interpolate',['linear'],['zoom'],5,.38,10,width,15,width*2.4],'line-opacity':.77,...(id==='railroads'?{'line-dasharray':[4,4]}:{})}})
 }
 src('ifr',airways.map(([a,b,m])=>line([ll(a),ll(b)],{m})))
 ls.push({id:'ifr',type:'line',source:'ifr',minzoom:4,maxzoom:12,paint:{'line-width':1.25,'line-color':'#4d8da1'}})
 src('legs',[])
 for(const id of ['halo','legs'])ls.push({id,type:'line',source:'legs',maxzoom:12,layout:{'line-cap':'round','line-join':'round'},paint:{'line-width':id==='halo'?8:4,'line-color':id==='halo'?'#ffffff':['get','tone']}})
 return {version:8,sources,layers:ls}
}
function syncStyle(){
 if(!gpu||!loaded)return
 for(const id of ['ifr','halo','legs'])if(gpu.getLayer(id))gpu.setLayoutProperty(id,'visibility',tab==='taxi23'?'none':'visible')
 const m=themes[styleId]
 for(const id of ['region21','water21','coastline21','railroads21','roads21'])if(gpu.getLayer(id))gpu.setLayoutProperty(id,'visibility',styleId==='local21'&&(!['water21'].includes(id)||layers[2])?'visible':'none')
 if(lastTheme!==styleId){
 gpu.setPaintProperty('sea','background-color',m.sea)
 gpu.setPaintProperty('land','fill-color',m.land)
 for(let [id,v] of [['countries',m.edge],['states',m.state],['water',m.rivers]])gpu.setPaintProperty(id,'line-color',v)
 for(let id of ['road','sat','relief'])gpu.setLayoutProperty(id,'visibility',styleId===id?'visible':'none')
 gpu.setPaintProperty('halo','line-color',light?'#ffffff':'#172237')
 gpu.setPaintProperty('ifr','line-color',light?'#387a92':'#6db3c3')
 gpu.setLayoutProperty('city29','visibility',['day','night'].includes(styleId)?'visible':'none')
 gpu.setPaintProperty('city29','raster-saturation',-.65)
 gpu.setPaintProperty('city29','raster-brightness-max',styleId==='night'?.32:1)
 lastTheme=styleId
 }
 gpu.setLayoutProperty('water','visibility',layers[2]&&styleId!=='local21'&&styleId!=='focus'?'visible':'none')
 const mode=styleId==='focus'?0:Number(wayMode)
 if(mode!==lastMode){gpu.setFilter('ifr',['==',['get','m'],mode]);lastMode=mode}
 gpu.setPaintProperty('ifr','line-opacity',Number(opacity.value)/100)
 const key=JSON.stringify(segments)
 if(lastRoute!==key){
 gpu.getSource('legs').setData(fc(segments.filter(seg=>!seg.gap).map(seg=>line(seg.curve?[ll(seg.a),ll(seg.b)]:Array.from({length:65},(_,i)=>ll(point(seg.a,seg.b,i/64))),{tone:seg.phase?seg.color:color.value}))))
 lastRoute=key
 }
}
refresh20=()=>{summary();syncStyle()}
center20=()=>active20?L.latLng(gpu.getCenter().lat,gpu.getCenter().lng):map.getCenter()
bounds20=()=>{if(!active20)return map.getBounds();let b=gpu.getBounds();return L.latLngBounds([b.getSouth(),b.getWest()],[b.getNorth(),b.getEast()])}
zoom20=()=>active20?gpu.getZoom()+1:map.getZoom()
const labels=$('labels20')
function settle(){
 if(!active20||gpu.isMoving())return
 anchor=gpu.getCenter();lastZ=gpu.getZoom();lastAngle=gpu.getBearing()
 labels.style.transform='none';labels.style.opacity='1';paint();plane20()
}
function move(){
 if(!active20)return
 $('north20').style.transform='rotate('+(-gpu.getBearing())+'deg)'
 if(depth){labels.style.opacity='0';plane20();return}if(anchor){let p=gpu.project(anchor),s=2**(gpu.getZoom()-lastZ)
 labels.style.transform='translate3d('+(p.x-labels.clientWidth/2)+'px,'+(p.y-labels.clientHeight/2)+'px,0) rotate('+(lastAngle-gpu.getBearing())+'deg) scale('+s+')'
 labels.style.opacity=s<.45||s>2.8?'.15':'1'
 }
 plane20()
}
plane20=()=>{
 const d=total*Number($('progress').value)/1000,j=$('jet20')
 j.hidden=!active20||!d
 if(j.hidden)return
 let s=segments.find(t=>d<=t.end)||segments.at(-1),f=1-(s.end-d)/s.length,a=point(s.a,s.b,f),b=point(s.a,s.b,f+.0001),p=project(a),q=project(b)
 j.style.left=p.x+'px';j.style.top=p.y+'px';j.style.transform='translate(-50%,-50%) rotate('+Math.atan2(q.y-p.y,q.x-p.x)+'rad)'
 if(orientation.value==='track'&&!lock&&!gpu.isMoving()&&performance.now()-lastTick>140){
 lastTick=performance.now();lock=true;gpu.jumpTo({center:ll(a),bearing:Math.atan2(b[1]-a[1],(b[0]-a[0])/Math.cos(a[0]*rad))/rad});lock=false
 }
}
close20=()=>{tip?.remove();tip=null}
map.on('popupopen',e=>{
 if(!active20)return
 close20();let p=e.popup.getLatLng()
 tip=new maplibregl.Popup({closeOnClick:false,maxWidth:'295px'}).setLngLat([p.lng,p.lat]).setHTML(e.popup.getContent()).addTo(gpu)
})
let depth=false
function relief(on){
 if(!gpu||!loaded)return
 depth=on;$('dem20').hidden=!on;$('tilt20').textContent=on?'2D':'3D'
 if(on&&!gpu.getSource('dem'))gpu.addSource('dem',{type:'raster-dem',tiles:['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],tileSize:256,encoding:'terrarium',maxzoom:12})
 gpu.setTerrain(on?{source:'dem',exaggeration:1.35}:null)
 if(on&&!gpu.getLayer('shade20'))gpu.addLayer({type:'hillshade',id:'shade20',source:'dem',paint:{'hillshade-exaggeration':.6,'hillshade-shadow-color':'#314654','hillshade-highlight-color':'#fff3d2'}},'ifr')
 if(gpu.getLayer('shade20'))gpu.setLayoutProperty('shade20','visibility',on?'visible':'none')
 gpu.easeTo({pitch:on?49:0,duration:reduced()?0:480})
}
on('tilt20',()=>{if(!depth&&zoom20()>=13)return notify('Afaste o mapa para visualizar o relevo regional.');relief(!depth)})
function fallback(){
 unavailable=true;enabled=false;sync20();notify('WebGL indisponível. O mapa 2D permanece ativo.')
}
sync20=()=>{
 const next=enabled&&loaded&&(tab==='flight'||tab==='taxi23')&&!unavailable
 $('engine20').textContent=next?'◉ WebGL':(tab==='flight'||tab==='taxi23')?'◉ Mapa 2D':'◉ Compatibilidade'
 if(next===active20)return; if(!next&&depth)relief(false)
 close20()
 const c=center20(),z=zoom20()
 active20=next;$body.classList.toggle('gl20',active20)
 if(next){
 haltCamera();commitWheel();map.stop();gpu.resize();gpu.jumpTo({center:[c.lng,c.lat],zoom:z-1})
 useStyle(styleId,false);settle()
 }else{
 map.setView(c,z,{animate:false});useStyle(styleId,false);paint()
 }
}
on('engine20',()=>{if(tab!=='flight'&&tab!=='taxi23'){swap('flight');return}if(unavailable)return notify('WebGL indisponível neste dispositivo.');enabled=!enabled;save('gl20',enabled);sync20()})
on('north20',()=>{orientation.value='north';gpu.resetNorth({duration:reduced()?0:420})})
on('turn20',()=>{orientation.value='north';gpu.rotateTo(gpu.getBearing()+30,{duration:reduced()?0:350})})
orientation.onchange=()=>{if(orientation.value==='north')gpu?.resetNorth();else plane20()}
summary()
try{
 const worker=desktop.read('glWorker')
 maplibregl.setWorkerUrl(worker?URL.createObjectURL(new Blob([worker],{type:'text/javascript'})):new URL('maplibre-gl-csp-worker.js',location.href).href)
 maplibregl.addProtocol('atlaslocal',async({url})=>{
 const key=url.split('/').at(-1)
 if(!/^\d+-\d+-\d+\.webp$/.test(key))throw Error('tile')
 const buffer=await new Promise((resolve,reject)=>{let req=new XMLHttpRequest();req.open('GET','topo/'+key);req.responseType='arraybuffer';req.onload=()=>resolve(req.response);req.onerror=reject;req.send()})
 return {data:buffer}
 })
 const c=map.getCenter()
 gpu=new maplibregl.Map({container:'gl20',center:[c.lng,c.lat],zoom:map.getZoom()-1,minZoom:1,maxZoom:18,maxPitch:58,pitchWithRotate:false,touchPitch:false,renderWorldCopies:false,attributionControl:false,style:base(),fadeDuration:150,dragRotate:true})
 $('gl20').append(labels) // Same stacking context as the popup, below its controls.
 gpu.on('idle',()=>{if(depth)settle()});gpu.on('zoomend',()=>{if(depth&&gpu.getZoom()>=12)relief(false)});gpu.on('error',e=>{if(depth&&e.sourceId==='dem'){relief(false);notify('Relevo online indisponível.')}console.warn('Mapa WebGL',e.error?.message);if(e.sourceId===styleId&&['road','sat','relief'].includes(styleId)){useStyle(light?'day':'night',false);notify('Base indisponível. Carta local ativada.')}})
 gpu.on('load',()=>{loaded=true;sync20();syncStyle()})
 gpu.scrollZoom.setWheelZoomRate(1/300);gpu.on('move',move);gpu.on('moveend',settle);gpu.on('resize',settle)
 gpu.on('webglcontextlost',fallback)
 gpu.on('click',e=>{close20();map.fire('click',{latlng:L.latLng(e.lngLat.lat,e.lngLat.lng),containerPoint:L.point(e.point.x,e.point.y),originalEvent:e.originalEvent})})
 gpu.on('mousemove',e=>{$('coord').textContent=e.lngLat.lat.toFixed(4)+'°   /   '+e.lngLat.lng.toFixed(4)+'°';gpu.getCanvas().style.cursor=target({containerPoint:e.point})?'pointer':''})
 setTimeout(()=>{if(!loaded&&!unavailable)fallback()},15000)
}catch(err){console.warn(err.message);fallback()}
})()

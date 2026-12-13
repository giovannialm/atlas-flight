let gpu=null,active20=false,refresh20=()=>{},close20=()=>{},sync20=()=>{},plane20=()=>{},center20=()=>map.getCenter(),bounds20=()=>map.getBounds(),zoom20=()=>map.getZoom();

D.air.SBFS??=[-22.030589,-41.068623,'Campos dos Goytacazes','Farol de São Tomé','','10','BR','s'];
const $=id=>document.getElementById(id),on=(id,f)=>$(id).onclick=f,A=D.air,keys=Object.keys(A),small=()=>innerWidth<=850,esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const icons={home:'M3 10l9-7 9 7v11h-7v-7h-4v7H3z',panel:'M3 4h18v16H3zM10 4v16',gear:'M4 6h16M4 12h16M4 18h16M9 4v4M15 10v4M8 16v4',weather:'M6 19a4 4 0 0 1 0-8 6 6 0 0 1 12 1 3.5 3.5 0 0 1 0 7ZM4 3l1 1m5-3v2M1 8h2',traffic:'M21 12a9 9 0 1 1-9-9M17 12a5 5 0 1 1-5-5m0 5L21 3M12 12h.1',simulator:'M2 4h20v13H2zM8 21h8m-4-4v4M6 13l6-6 6 6-6-2z',tools:'M3 6h4m4 0h10M3 18h10m4 0h4M3 12h10m4 0h4M7 4h4v4H7zM13 10h4v4h-4zM13 16h4v4h-4z',moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M9 12h6m-3-3v6',download:'M12 3v12m-5-5 5 5 5-5M3 16v5h18v-5',layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',route:'M8 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0M8 5h10a3.5 3.5 0 0 1 0 7H6a3.5 3.5 0 0 0 0 7h10m6 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0'};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const prefs=k=>JSON.parse(desktop.read('prefs',k)||'null'),save=(k,v)=>desktop.save(k,JSON.stringify(v)),radio=desktop.read('radio');
function loadPoints(arr){if(!Array.isArray(arr))return;for(let [k,x,y] of arr)if(/^[A-Z0-9_]{1,14}$/.test(k)&&!Object.hasOwn(A,k)&&Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<=90&&Math.abs(y)<=180)A[k]=[x,y,'Fixo',k,'','','','f']}

const extraProfiles26={
 SBFS:{'RNP RWY 15':'FS007 FS006','RNP RWY 33':'FS002 FS022'},
 SBTA:{'RNP RWY 08':'TA006 TA007','RNP RWY 26':'TA002 TA003','RNP Z RWY 26':'TA013 TA014','VOR RWY 08':'ANPUP IROSO','VOR RWY 26':'ASETU NEPER','VOR Z RWY 26':'ASETU NEPER'},
 SBJR:{'RNP 026':'JR002 JR008 JR012'}
}
for(const [k,profiles] of Object.entries(extraProfiles26)){
 const rows=D.charts[k]??=[]
 for(const n of Object.keys(profiles))if(!rows.some(r=>r[0]==='IAC'&&r[1]===n))rows.push(['IAC',n])
}
let study26=false
let flightNodes=[],rways=['',''],branches={},light=prefs('day')!==false;for(const [k,rows] of Object.entries(prefs('catalog12')||{})){
 if(!Array.isArray(rows)||!rows.length)continue
 const local=D.charts[k]||[]
 D.charts[k]=rows.some(r=>r[0]==='IAC')?rows:rows.concat(local.filter(r=>r[0]==='IAC'))
}let routeCharts=prefs('routeCharts')||{};let plan=['SBGR','SBRJ'],speed=320,selected='SBGR',tab='flight',files=[],filter='',layers=[true,true,true,true,false],timer,segments=[],total=0;
let ops=Ops21.defaults();
const valid=p=>Array.isArray(p)&&p.length<=400&&p.every(k=>typeof k==='string'&&Object.hasOwn(A,k)),data=()=>JSON.stringify({ops,route:plan,speed,rways,branches,procedures:Object.fromEntries(Object.entries(routeCharts).filter(([k])=>k===plan[0]+'SID'||k===plan.at(-1)+'STAR'||k===plan.at(-1)+'IAC')),points:plan.filter(k=>A[k][7]==='f').map(k=>[k,...loc(k)])});
function read(d){if(d.points)loadPoints(d.points);if(!valid(d.route)||!Number.isInteger(d.speed)||d.speed<1||d.speed>999)throw Error();if(d.procedures&&typeof d.procedures==='object')routeCharts=Object.fromEntries(Object.entries(d.procedures).filter(([k,v])=>/^[A-Z0-9]{4}(SID|IAC|STAR)$/.test(k)&&typeof v==='string'&&v.length<200));rways=Array.isArray(d.rways)?d.rways.slice(0,2).map(pad26):['',''];branches=d.branches||{};plan=d.route;ops=Ops21.restore(d.ops);speed=d.speed;selected=plan[0]||'SBGR'}
try{read(JSON.parse(localStorage.getItem('atlasSA')))}catch{}
const map=L.map('map',{zoomControl:false,attributionControl:false,preferCanvas:true,minZoom:2,maxZoom:19,zoomSnap:.01,maxBounds:[[-85,-180],[85,180]],scrollWheelZoom:false,zoomAnimation:true,fadeAnimation:true,inertia:true,inertiaDeceleration:1750,inertiaMaxSpeed:1500,easeLinearity:.32,zoomDelta:.75}).setView([-23,-45],7);
map.createPane('geo13').style.zIndex=230;
const landRenderer=L.canvas({pane:'geo13',padding:.28});
function projectBase(list,result,bounds){
 if(!list.length)return
 if(!(list[0] instanceof L.LatLng)){for(let part of list)projectBase(part,result,bounds);return}
 if(!list.normalized14)list.normalized14=list.map(ll=>map.project(ll,0))
 const origin=map.getPixelOrigin(),factor=2**map.getZoom(),pts=[]
 for(let p of list.normalized14){
 const q=L.point(Math.round(p.x*factor-origin.x),Math.round(p.y*factor-origin.y))
 pts.push(q);bounds.extend(q)
 }
 result.push(pts)
}

function geo(list,color,weight,fill=false){return L.geoJSON(list,{onEachFeature:(_,layer)=>{if(layer._projectLatlngs)layer._projectLatlngs=projectBase},interactive:false,renderer:fill?landRenderer:undefined,style:{color,weight,fill,fillColor:'#233649',fillOpacity:1,opacity:.9}}).addTo(map)}
const terrain=geo(D.land,'#607d8e',1.2,true);const water=geo(D.water,'#285574',1.4),states=geo(D.states,'#62748b',1.1);const international=geo(D.countries,'#a1aec0',1.4);
L.control.scale({imperial:false}).addTo(map);
let overlay=L.DomUtil.create('canvas','leaflet-zoom-animated',map.getPane('overlayPane'));overlay.style.cssText='position:absolute;pointer-events:none;z-index:450';let hit=[];
const loc=k=>A[k].slice(0,2),project=p=>{if(!active20)return map.latLngToContainerPoint(p);let ll=L.latLng(p),v=gpu.project([ll.lng,ll.lat]);return L.point(v.x,v.y)},rad=Math.PI/180;
function point(a,b,f){let [p,q]=a.map(x=>x*rad),[r,s]=b.map(x=>x*rad),d=2*Math.asin(Math.min(1,Math.sqrt(Math.sin((r-p)/2)**2+Math.cos(p)*Math.cos(r)*Math.sin((s-q)/2)**2)));if(!d)return a;let u=Math.sin((1-f)*d)/Math.sin(d),v=Math.sin(f*d)/Math.sin(d),x=u*Math.cos(p)*Math.cos(q)+v*Math.cos(r)*Math.cos(s),y=u*Math.cos(p)*Math.sin(q)+v*Math.cos(r)*Math.sin(s);return [Math.atan2(u*Math.sin(p)+v*Math.sin(r),Math.hypot(x,y))/rad,Math.atan2(y,x)/rad]}
const bySize=Object.fromEntries(['l','m','s'].map(t=>[t,keys.filter(k=>A[k][7]===t)]));
const legacyCanvas=overlay;let visible13;
const ground={airport:'',hits:[],key:'',timer:null,cache:new Map(Object.entries(surfaceData)),failed:new Set(),loading:new Set()}
const kinds={apron:'Pátio',terminal:'Terminal',hangar:'Hangar',helipad:'Heliponto',taxilane:'Acesso',jet_bridge:'Ponte',parking_position:'Posição',taxiway:'Taxiway',runway:'Pista'}
function groundAirport(k){
 if(k===ground.airport)return
 ground.airport=k;ground.key='';clearTimeout(ground.timer)
 if(!k||ground.cache.has(k)||ground.loading.has(k)||ground.failed.has(k))return
 ground.timer=setTimeout(async()=>{
 ground.loading.add(k)
 try{const data=await desktop.online('surface',k);if(!Array.isArray(data))throw Error();ground.cache.set(k,data)}
 catch{ground.failed.add(k)}
 finally{ground.loading.delete(k);if(ground.airport===k){if(tab==='taxi23')Taxi23.render();schedulePaint()}}
 },550)
}
function surfacePaint(g,z,w,h){
 ground.hits=[]
 const panel=$('groundPanel'),center=center20()
 let k='',distance=7200
 if(z>=13)for(const id of keys){
 const a=A[id];if(a[7]==='f'||Math.abs(a[0]-center.lat)>.07)continue
 const d=center.distanceTo(loc(id));if(d<distance){distance=d;k=id}
 }
 if(tab==='taxi23')k=Taxi23.airport();groundAirport(k);panel.hidden=!k
 if(!k)return
 const src=ground.cache.get(k),rows=[...(src||[])]
 if(!rows.some(r=>r[0]==='runway'))for(let r of localStrips[k]||[])rows.push(r)
 const px=2**z/(156543.034*Math.cos(center.lat*rad))
 const palette={apron:'#9caebc',hangar:'#446584',terminal:'#22677a',helipad:'#547869',taxiway:'#536577',taxilane:'#768795',runway:'#223447',jet_bridge:'#43596e',parking_position:'#ac7935'}
 const order=Object.keys(kinds)
 g.save();g.lineCap='round';g.lineJoin='round'
 for(let [type,name,width,coords,id,surface,area] of rows.sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]))){
 const polygon=area||(k==='SNPA'&&['runway','taxiway'].includes(type)&&coords.length>3&&coords[0].join()===coords.at(-1).join())||['hangar','terminal','apron','helipad'].includes(type)
 const key=type+'|'+(name&&['taxiway','runway','taxilane'].includes(type)?name:id)
 const path=new Path2D(),pts=coords.map(project)
 pts.forEach(({x,y},i)=>i?path.lineTo(x,y):path.moveTo(x,y))
 if(polygon)path.closePath()
 const size=Math.max(type==='runway'?6:2,Math.min(120,width||({runway:42,taxiway:19,taxilane:9}[type]||4))*px)
 ground.hits.push({type,name,key,path,polygon,size,coords,pts,surface,width})
 }
 const active=ground.hits.filter(x=>x.key===ground.key)
 const labels=[]
 function draw(o,sel,phase){
 const {path,type,polygon,size,pts,name}=o
 const color=sel?'#00b9c1':palette[type]
 if(polygon){g.fillStyle=color;g.fill(path);g.strokeStyle=sel?'#004f70':'#e4eff8';g.lineWidth=sel?3:1;g.stroke(path)}
 else{
 if(phase===0){g.lineWidth=size+(sel?4:1);g.strokeStyle=sel?'#005c80':'#ffffffaa';g.stroke(path)
 return}if(phase===1){g.lineWidth=size;g.strokeStyle=color;g.stroke(path);return}
 if(size>=4&&['runway','taxiway','taxilane'].includes(type)){
 g.strokeStyle=type==='runway'?'#fff':'#ffe695';g.lineWidth=1.4
 if(type==='runway')g.setLineDash([10,7]);g.stroke(path);g.setLineDash([])
 }}
 if(!name||(!sel&&type!=='runway'&&z<14.5)||(!sel&&type==='taxilane'&&z<17))return
 let a=pts[Math.floor((pts.length-1)/2)],b=pts[Math.floor(pts.length/2)]
 let x=(a.x+b.x)/2,y=(a.y+b.y)/2
 if(x<0||y<11||x>w||y>h-11)return
 g.font='bold 11px Segoe UI'
 let label=name,l=Math.min(w-10,Math.ceil(g.measureText(label).width)+14)
 x=Math.max(l/2+4,Math.min(w-l/2-4,x))
 if(labels.some(r=>Math.abs(r.x-x)<(r.l+l)/2+5&&Math.abs(r.y-y)<24))return
 if(tab==='taxi23'&&z>=15.5&&['taxilane','parking_position'].includes(type)&&Taxi23.hasStand(label))return
 labels.push({x,y,l,label,type,sel,o})
 }
 for(let o of ground.hits)if(o.polygon)draw(o,o.key===ground.key,2)
 for(let isRunway of [false,true]){
 const lines=ground.hits.filter(o=>!o.polygon&&(o.type==='runway')===isRunway)
 for(let phase=0;phase<3;phase++){
 for(let o of lines)if(o.key!==ground.key)draw(o,false,phase)
 for(let o of lines)if(o.key===ground.key)draw(o,true,phase)
 }
 }
 g.font='bold 11px Segoe UI';g.textAlign='center'
 for(const r of labels){
 const {x,y,l,label,type,sel}=r
 g.fillStyle=sel?'#00747f':type==='taxiway'?'#ffdc73':'#13273e';g.beginPath();g.roundRect(x-l/2,y-9,l,18,4);g.fill()
 g.fillStyle=!sel&&type==='taxiway'?'#172435':'white';g.fillText(label,x,y,l-12);r.o.tag=r
 }
 g.restore()
 const item=active[0],info=item?kinds[item.type]+' '+item.name+(active.length>1?' · '+active.length+' trechos':'')+(item.width?' · '+item.width+' m de largura':''):(src?.length?'Selecione um elemento':ground.failed.has(k)?'OSM indisponível':src?'Sem detalhes OSM':'Buscando detalhes…')
 panel.innerHTML='<b>'+esc(k)+' · SOLO</b> '+esc(info)+(item?' <button id="showAll">Enquadrar</button> <button id="clearGround" aria-label="Limpar seleção">×</button>':'')+(!src?.length?(rows.length?' · Pistas locais':' · Sem geometria local'):'')+(adcList.includes(k)?' <button id="openADC">Abrir ADC</button>':'')+' <a target="_blank" href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'
 if($('openADC'))on('openADC',async()=>{
 try{
 const rows=D.charts[k]?.some(r=>r[0]==='ADC')?D.charts[k]:await desktop.chart(k)
 const adc=rows.find(r=>r[0]==='ADC')
 if(!adc)throw Error()
 readOfficial(k,...adc)
 }catch{notify('ADC indisponível. Confira a conexão com o AISWEB.')}
 })
 if(item){on('showAll',()=>boundsView(active.flatMap(o=>o.coords),{padding:[90,130],maxZoom:19}));on('clearGround',()=>{ground.key='';schedulePaint()})}
}
function selectGround(e){if(tab==='taxi23'&&Taxi23.pick(e))return true;
 if(!ground.hits.length||measuring)return false
 const {x,y}=e.containerPoint,c=(active20?$('labels20'):overlay).getContext('2d')
 c.save();c.resetTransform()
 let hit=ground.hits.findLast(o=>o.tag&&Math.abs(o.tag.x-x)<o.tag.l/2&&Math.abs(o.tag.y-y)<10)
 hit??=ground.hits.findLast(o=>{c.lineWidth=Math.max(9,o.size);return o.polygon?c.isPointInPath(o.path,x,y):c.isPointInStroke(o.path,x,y)})
 c.restore();ground.key=hit?.key||'';schedulePaint();return !!hit
}

function paint(){
 if(active20&&gpu.isMoving())return
 const overlay=active20?$('labels20'):legacyCanvas
 if(!active20){
 rootNW=map.containerPointToLatLng([0,0]);rootZoom=map.getZoom();lastPaint=performance.now();
 L.DomUtil.setTransform(overlay,map.containerPointToLayerPoint([0,0]),1);
 }let b13=bounds20().pad(.08),s13=b13.getSouth(),n13=b13.getNorth(),w13=b13.getWest(),e13=b13.getEast();
 visible13=(x,y)=>x>=s13&&x<=n13&&y>=w13&&y<=e13;
 const simple13=styleId==='focus';
let {x:w,y:h}=map.getSize(),z=zoom20(),scale=devicePixelRatio||1;if(!active20)L.DomUtil.setPosition(overlay,map.containerPointToLayerPoint([0,0]));if(overlay.width!==Math.floor(w*scale)||overlay.height!==Math.floor(h*scale)){overlay.width=w*scale;overlay.height=h*scale;}overlay.style.width=w+'px';overlay.style.height=h+'px';let g=overlay.getContext('2d');g.setTransform(scale,0,0,scale,0,0);g.clearRect(0,0,w,h);g.lineJoin='round';g.textBaseline='middle';hit=[];
let boxes=[],free=(x,y,w,h)=>!boxes.some(([a,b,c,d])=>x<a+c&&a<x+w&&y<b+d&&b<y+h),inside=(x,y)=>x>-10&&y>-10&&x<w+10&&y<h+10;
function text(s,x,y,color,size=12){g.font=size+'px Segoe UI';g.strokeStyle=light?'#f5f8fb':'#192c40';g.lineWidth=4;g.strokeText(s,x,y);g.fillStyle=color;g.fillText(s,x,y)}
if(layers[3]&&!simple13&&(!active20||!gpu.getBearing())){g.strokeStyle=light?'#49808a26':'#bcdfff15';g.lineWidth=1;g.beginPath();let step=z<5?10:z<7?2:z<9?1:.25;for(let i=-180;i<180;i+=step){let x=project([0,i]).x;g.moveTo(x,0);g.lineTo(x,h)}for(let i=-80;i<81;i+=step){let y=project([i,-50]).y;g.moveTo(0,y);g.lineTo(w,y)}g.stroke()}
surfacePaint(g,z,w,h);if(tab==='taxi23'){fixHit=[];Taxi23.draw(g,z,w,h);return}if(simple13||z>=13)fixHit=[];else drawAir(g,z,w,h,free,boxes);if(!active20||z>=13)for(let seg of segments){if(seg.gap)continue;g.beginPath();for(let i=0,n=seg.curve?1:64;i<=n;i++){let {x,y}=project(point(seg.a,seg.b,i/n));if(!i)g.moveTo(x,y);else g.lineTo(x,y)}g.save();if(seg.dash&&seg.phase!=='IAC')g.setLineDash([7,5]);g.strokeStyle=light?'#ffffff':'#120f2d';g.lineWidth=7;g.stroke();g.strokeStyle=seg.phase?seg.color:$('color20').value;g.lineWidth=3.9;g.stroke();g.restore()}
function mark(k,active,node){let {x,y}=project(node?.p||loc(k));if(!inside(x,y))return;let r=active?9:5,l=k.length*8+14,X=x+12+l>w?x-12-l:x+12,Y=y-11;if(!active&&!free(x-9,y-15,l+23,30))return;
boxes.push([Math.min(X,x-10),y-16,l+26,32]);if(!node||A[k])hit.push([x,y,k,X,l]);g.fillStyle=active?hue[node.type]:'#182d42';g.strokeStyle=active?'white':'#6bcce9';g.lineWidth=2;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill();g.stroke();g.beginPath();g.moveTo(x-r*.5,y+r*.5);g.lineTo(x+r*.5,y-r*.5);g.stroke();if(active){g.fillStyle=({airport:'#08695f',SID:'#ad3773',STAR:'#7743b6',IAC:'#a45010'})[node.type]||'#29496a';g.beginPath();g.roundRect(X,Y,l,22,4);g.fill()}g.font='bold 12px Segoe UI';g.fillStyle=active?'#fff':light?'#185979':'#89ddf5';g.fillText(k,X+5,y)}
if(z<13)drawRunwayContext(g,z,w,h,boxes);
if(tab==='flight'&&rw(1)?.geo&&chosen('IAC')?.codes.length&&z>=9){
 const a=project(rw(1).p),b=project(rw(1).q),len=Math.hypot(b.x-a.x,b.y-a.y)
 if(len>1){
  const f=Math.min(.15,16/len)
  g.save();g.beginPath();g.moveTo(a.x,a.y);g.lineTo(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f)
  g.lineCap='round';g.strokeStyle='#ff9d32';g.lineWidth=4;g.stroke();g.restore()
 }
}
draw27(g,z,w,h);drawPathTags(g,z,w,h,boxes);
if(study26&&tab==='flight'&&airportEnd(1)==='SBJR'){
 const pts=extraProfiles26.SBJR['RNP 026'].split(' ').map(k=>[k,project(brazil.points[k])])
 g.save();g.beginPath()
 pts.forEach(([,p],i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y))
 g.strokeStyle='#f49226';g.lineWidth=4;g.stroke()
 for(const [k,p] of pts){g.fillStyle='#83420d';g.fillRect(p.x-26,p.y-10,52,20);g.fillStyle='white';g.font='bold 12px Segoe UI';g.textAlign='center';g.fillText(k,p.x,p.y+4)}
 g.restore()
}
if(layers[0]&&!simple13)for(let size of ['l','m','s']){if(size==='m'&&z<6||size==='s'&&!layers[4]&&z<9)continue;for(let k of bySize[size])if(visible13(A[k][0],A[k][1])&&!plan.includes(k))mark(k,false)}
if(!simple13)extraPaint(g,z,w,h);if(layers[1]&&!simple13&&styleId!=="road")for(let [lat,lon,n,p] of D.cities){if(!visible13(lat,lon))continue;let {x,y}=project([lat,lon]),width=n.length*7;if(!inside(x,y)||p<120000/2**(z-6)||!free(x-width/2,y-12,width,24))continue;boxes.push([x-width/2,y-12,width,24]);text(n,x-width/2,y,light?'#698598':'#a7bacd',p>1000000?15:12)}
}

map.on('mousemove',e=>{$('coord').textContent=e.latlng.lat.toFixed(4)+'°   /   '+e.latlng.lng.toFixed(4)+'°';$('map').style.cursor=target(e)?'pointer':''});
function target(e){let {x,y}=e.containerPoint;return hit.find(([a,b,k,X,l])=>Math.abs(y-b)<13&&(Math.abs(x-a)<12||x>=X&&x<X+l))?.[2]}
map.on('click',e=>{if(selectGround(e))return;let k=target(e);if(!measuring&&k)popup(k);$('options').hidden=true;$('results').replaceChildren()});
function fit(){if(tab==='taxi23')return Taxi23.fit();if(flightNodes.length>1)boundsView(flightNodes.map(s=>s.p),{padding:[Math.min(105,map.getSize().x*.21),Math.min(125,map.getSize().y*.24)],maxZoom:11,animate:false});else moveView(plan.length?loc(plan[0]):[-15,-51],plan.length?8:4);paint()}
on('fit',fit);on('plus',()=>map.zoomIn());on('minus',()=>map.zoomOut());on('layers',()=>$('options').hidden=!$('options').hidden);
$('options').innerHTML=['Aeroportos','Cidades','Rios','Grade geográfica','Pequenos aeródromos'].map((s,i)=>'<label><input type=checkbox data-i="'+i+'" '+(layers[i]?'checked':'')+'> '+s+'</label>').join('');
$('options').onchange=e=>{layers[e.target.dataset.i]=e.target.checked;if(layers[2]&&!['focus','road'].includes(styleId))water.addTo(map);else water.remove();refresh20();paint()};
let plane=L.marker([0,0],{interactive:false,icon:L.divIcon({className:'plane',iconSize:[32,32],html:'<svg viewBox="0 0 32 32"><path fill="white" stroke="#432763" d="M16 1Q19 2 19 12L31 20V23L18 19 18 26 22 29V31L16 30 10 31V29L14 26 14 19 1 23V20L13 12Q13 2 16 1Z"/></svg>'})});
function stop(){cancelAnimationFrame(timer);timer=null;$('play').textContent='▶'}
function position(){plane20();let d=total*$('progress').value/1000;$('remaining').textContent=Math.round(total-d)+' NM restantes';if(!total||!+$('progress').value){plane.remove();return}let seg=segments.find(t=>d<=t.end&&t.length)||segments.at(-1),f=1-(seg.end-d)/seg.length,p=point(seg.a,seg.b,f),q=point(seg.a,seg.b,f+.001);plane.setLatLng(p).addTo(map);plane.getElement().firstChild.style.transform='rotate('+Math.atan2(q[1]-p[1],q[0]-p[0])/rad+'deg)'}
on('play',()=>{if(timer)return stop();if(+$('progress').value===1000)$('progress').value=0;$('play').textContent='Ⅱ';let last=performance.now();
function advance(t){let elapsed=Math.min(90,t-last);last=t;$('progress').value=Math.min(1000,+$('progress').value+elapsed/20);position();if(+$('progress').value>=1000)stop();else timer=requestAnimationFrame(advance)}
timer=requestAnimationFrame(advance)});$('progress').oninput=position;
function totals21(){
return Ops21.estimate(flightNodes,ops,speed,(x,y)=>map.distance(x,y)/1852,Object.hasOwn(A,ops.alternate)?loc(ops.alternate):null)
}
let geometry27=[],holdSpeed27=180,missed27=false
function collect27(){
 geometry27=[]
 for(const g of ['SID','STAR','IAC']){
  const item=chosen(g)
  for(const f of Geo27.build(item,rw(0)?.q,holdSpeed27)){
   f.edge=flightNodes.findIndex(n=>n.refs27?.[g]===f.idx)
   geometry27.push(f)
  }
 }
}
function visible27(f){return !f.o.missed||missed27}
function describe27(f){
 const a=f.o
 if(f.kind==='hold')return (a.missed?'Espera após arremetida':'Espera')+' · '+a.id+' · '+(a.turn==='L'?'esq.':'dir.')+' · '+(a.extent.startsWith('T')?Number(a.extent.slice(1))/10+' min':Number(a.extent)/10+' NM')
 if(f.kind==='arc')return (f.intercept?'CI + ':'')+a.kind+' · '+a.id+' · '+(a.turn==='L'?'esq.':'dir.')
 const alt=/^\d+$/.test(a.alt)?'até '+Number(a.alt)+' ft':'até altitude'
 if(f.kind==='vector')return a.kind+' · '+(parseInt(a.course,10)/10)+'° · '+({CA:alt,VA:alt,VM:'vetoração',VI:'interceptação',CI:'interceptação',FC:'distância',FD:'DME',FM:'manual',FA:'até altitude'}[a.kind])
 return a.kind+' · sem geometria'
}
function panel27(g){
 const entries=geometry27.filter(f=>f.g===g)
 if(!entries.length)return ''
 const controls=entries.map(f=>{
  const id=geometry27.indexOf(f)
  return '<button type="button" data-focus27="'+id+'" '+(f.pts.length?'':'disabled')+'>'+esc(describe27(f))+'</button>'
 }).join('')
 const speed=entries.some(f=>f.kind==='hold')?'<label>Espera estimada · velocidade sem vento<select data-speed27="1">'+[120,150,180,210,240].map(v=>'<option '+(v===holdSpeed27?'selected':'')+' value="'+v+'">'+v+' kt</option>').join('')+'</select></label>':''
 const toggle=entries.some(f=>f.o.missed)?'<button type="button" data-missed27="1">'+(missed27?'Ocultar':'Mostrar')+' espera da arremetida</button>':''
 const note=entries.some(f=>['vector','gap'].includes(f.kind))?'<p>Rumo estimado · a seta não indica o fim do trecho. Lacunas suspendem a reprodução. Distâncias do plano são estimativas.</p>':''
 return '<div class="geo27">'+controls+speed+toggle+note+'</div>'
}
document.addEventListener('click',e=>{
 const d=e.target.closest('button')?.dataset
 if(!d)return
 if(d.missed27){missed27=!missed27;render();schedulePaint()}
 if(d.focus27!==undefined){
  const f=geometry27[+d.focus27]
  if(!f?.pts.length)return
  if(f.o.missed&&!missed27){missed27=true;render()}
  boundsView(f.pts,{padding:[95,110],maxZoom:14})
  schedulePaint()
 }
})
document.addEventListener('change',e=>{
 if(e.target.dataset.speed27){
  holdSpeed27=+e.target.value;collect27();render();schedulePaint()
 }
})
function draw27(g,z,w,h){
 if(tab!=='flight')return
 const tags=[]
 for(const f of geometry27){
  if(!visible27(f)||f.pts.length<2)continue
  const pts=f.pts.map(project),hold=f.kind==='hold',arc=f.kind==='arc'
  const tone=hold?'#0a877d':arc?'#a75316':'#b35913'
  g.save();g.lineJoin=g.lineCap='round'
  if(!arc){
   g.beginPath()
   pts.forEach(({x,y},i)=>i?g.lineTo(x,y):g.moveTo(x,y))
   g.strokeStyle=light?'#ffffffdc':'#091824';g.lineWidth=6;g.stroke()
   if(!hold||f.o.missed)g.setLineDash(hold?[8,4]:[6,6])
   g.lineWidth=3;g.strokeStyle=hold?(light?'#098379':'#42e5cb'):(light?'#c05b0a':'#ffc367');g.stroke()
   g.setLineDash([])
   if(hold){
    const anchor=pts[0]
    g.beginPath();g.arc(anchor.x,anchor.y,5,0,Math.PI*2);g.fillStyle=tone;g.fill()
    g.lineWidth=1.5;g.strokeStyle='#fff';g.stroke();g.strokeStyle=tone
   }
   for(const i of hold?[30,91]:[1]){
    const a=pts[i-1],b=pts[i]
    if(!b||!a||z<7)continue
    g.save();g.translate(b.x,b.y);g.rotate(Math.atan2(b.y-a.y,b.x-a.x))
    g.fillStyle=g.strokeStyle;g.beginPath();g.moveTo(5,0);g.lineTo(-8,-6);g.lineTo(-5,0);g.lineTo(-8,6);g.fill();g.restore()
   }
  }
  if(z>=9){
   const p=pts[arc?Math.floor(pts.length/2):hold?60:1]
   const title=hold?(f.o.missed?'ARREMETIDA · ':'ESPERA · ')+f.o.id:arc?f.o.kind:describe27(f)
   g.font='600 11px Segoe UI'
   const size=g.measureText(title).width+14,x=Math.max(4,Math.min(w-size-84,p.x-size/2)),y=p.y-31
   if(p.x>0&&p.x<w&&y>60&&y<h-24&&!tags.some(t=>Math.abs(t.y-y)<23&&Math.abs(t.x-x)<Math.max(size,t.size))){
    tags.push({x,y,size});g.fillStyle=tone;g.beginPath();g.roundRect(x,y,size,20,6);g.fill()
    g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(title,x+size/2,y+10)
   }
  }
  g.restore()
 }
}

function recalc(){
 study26=false
stop();$('progress').value=0;total=0;segments=[];flightNodes=pathNodes();collect27();
for(let i=1;i<flightNodes.length;i++){
 let x=flightNodes[i-1],y=flightNodes[i],a=x.p,b=y.p,length=map.distance(a,b)/1852;
 if(!length)continue;
 let phase=x.type==='SID'&&y.type==='SID'||x.type==='airport'&&y.type==='SID'?'SID':x.type==='IAC'?'IAC':y.type==='STAR'&&x.type==='STAR'||x.type==='STAR'&&y.type==='airport'?'STAR':'';
 let color=phase?({SID:'#dc468e',STAR:'#9052d7',IAC:'#e58820'})[phase]:light?'#514fb8':'#ac8dfe';
 const mods=geometry27.filter(f=>f.edge===i-1&&!f.o.missed)
 const arc=mods.find(f=>f.kind==='arc')
 const gap=mods.some(f=>f.kind==='vector'||f.kind==='gap')
 if(arc&&!gap){
  if(!phase){phase=arc.g;color=hue[phase]}
  const c=arc.pts
  for(let j=1;j<c.length;j++){
   const len=map.distance(c[j-1],c[j])/1852
   if(len>0){total+=len;segments.push({a:c[j-1],b:c[j],length:len,end:total,color,phase,curve:true})}
  }
 }else{
  total+=length
  segments.push({a,b,length,end:total,color,phase,gap,dash:!!phase&&x.type!==y.type})
 }
}
const gap27=segments.some(s=>s.gap)
 $('play').disabled=$('progress').disabled=gap27
 $('player').title=gap27?'Reprodução suspensa em trechos sem ligação confirmada':''
 position();$('player').hidden=!total;try{localStorage.setItem('atlasSA',data())}catch{}pinRunways();render();refresh20()
}
function update(){recalc();fit()}
function popup(k){let a=A[k];if(small())$('side').hidden=true;moveView(loc(k),Math.max(zoom20(),7));L.popup({maxWidth:245,autoPan:false}).setLatLng(loc(k)).setContent('<h2>'+k+' · '+esc(a[2])+'</h2><p>'+esc(a[3])+'<br>'+esc(a[4])+' &nbsp; '+esc(a[5]||'—')+' ft</p><div class=row><button class=outline data-start="'+k+'">Origem</button><button class=outline data-via="'+k+'">+ Escala</button><button class=primary data-end="'+k+'">Destino</button></div><button class="link wide" data-chart="'+k+'">Ver cartas ↗</button><button class="link wide" data-ground="'+k+'">Mapa de solo</button>').openOn(map)}
function render(){strip();if(tab==='taxi23'){document.querySelectorAll('header nav button').forEach(b=>b.classList.toggle('on',b.id===tab));Taxi23.render();return} $('taxi23').classList.remove('on');if(extra())return;
$('flight').classList.toggle('on',tab==='flight');$('charts').classList.toggle('on',tab==='charts');
let min=Math.round(totals21().minutes),t=Math.floor(min/60)+'h '+String(min%60).padStart(2,'0'),el=$('content');
if(tab==='flight'){flightUI(el,t);return}
if(!A[selected]||A[selected][7]==='f')selected='SBGR';let a=A[selected],base='https://aisweb.decea.mil.br/?i=aerodromos&codigo='+selected,items=D.charts[selected]||[];
el.innerHTML='<h3>BIBLIOTECA DE CARTAS</h3><select id=airport class=wide>'+[...new Set([selected,...plan.filter(k=>A[k][7]!=='f'),...Object.keys(D.charts).sort()])].map(k=>'<option value="'+k+'">'+k+' · '+esc(A[k][2])+'</option>').join('')+'</select><p>'+esc(a[3])+'</p>'+(a[6]==='BR'?'<a class="wide btn primary" target=_blank rel=noopener href="'+base+'">Consultar no AISWEB ↗</a>':'<p>Para aeroportos dos EUA, atualize o índice FAA. Também é possível abrir um PDF local.</p>')+airportDetails(selected)+'<section id=shelf22></section><section id=catalog></section><h3>MINHAS CARTAS</h3><button class="outline wide" id=open>＋ Abrir PDF ou imagem</button>'+files.map((f,i)=>'<button class=link data-doc="'+i+'">'+esc(f.name)+'</button>').join('')+'<p>Arquivos locais desta sessão.</p>';chartUI();
on('open',()=>$('local').click());$('airport').onchange=e=>{selected=e.target.value;filter='';moveView(loc(selected),8);render()};
}
function swap(t){window.Hub28?.leave();if(tab==='taxi23'&&t!==tab)Taxi23.leave();if(t==='flight'&&typeof Smart22!=='undefined')Smart22.clearOverlay();if(t!==tab)panelEnter();cancelPick();tab=t;sync20();hideReader();$('side').hidden=false;$('results').replaceChildren();map.closePopup();close20();render();$('content').scrollTop=0}
on('flight',()=>swap('flight'));on('charts',()=>swap('charts'));on('menu',()=>$('side').hidden=!$('side').hidden);on('about',()=>$('info').showModal());
function norm(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()}
let index=keys.map(k=>[k,norm([k,...A[k].slice(2,5)].join(' '))]);
function search(){let q=norm($('q').value.trim()),rank=k=>k===q?0:A[k][4]===q?1:k.startsWith(q)?2:A[k][7]==='l'?3:A[k][7]==='m'?4:5;let matches=q?index.filter(([k,n])=>n.includes(q)).map(a=>a[0]).sort((a,b)=>rank(a)-rank(b)).slice(0,10):['SBGR','SBRJ','SBSP','SBBR','SBGL'];$('results').innerHTML=(q&&Object.hasOwn(fixes,q)&&fixes[q]?'<button data-fix="'+esc(q)+'"><b>'+esc(q)+'</b>Fixo IFR · localizar</button>':'')+matches.map(k=>'<button data-pick="'+k+'"><b>'+k+'</b><span>'+esc(A[k][2])+' · '+esc(A[k][4])+'<br><small>'+esc(A[k][3])+'</small></span></button>').join('')||'<p>Nenhum aeroporto encontrado.</p>'}
$('q').oninput=search;$('q').onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click();if(e.key==='Escape'){cancelPick();$('results').replaceChildren()}};
document.addEventListener('click',e=>{
let d=e.target.closest('button')?.dataset;if(!e.target.closest('#searchBox')){$('results').replaceChildren();cancelPick()};if(!d)return;
if(d.fix){$('results').replaceChildren();$('q').value='';swap('flight');moveView(fixes[d.fix],9);fixPopup(d.fix,fixes[d.fix])}if(d.pick&&changeEnd!==-1){let i=changeEnd;resetEnd(i,airportEnd(i));plan[i?Math.max(plan.length-1,1):0]=d.pick;cancelPick();$('q').value='';$('results').replaceChildren();update();return}if(d.pick){$('results').replaceChildren();$('q').value='';$('viewer').hidden=true;if(tab==='taxi23')return Taxi23.open(d.pick);if(['charts','weather'].includes(tab)){selected=d.pick;filter='';render();moveView(loc(selected),8)}else popup(d.pick)}
if(d.chart){if(A[d.chart]?.[7]==='f'){moveView(loc(d.chart),9);return}selected=d.chart;filter='';swap('charts')}
if(d.delete!==undefined){plan.splice(+d.delete,1);update()}
if(d.doc!==undefined)viewDoc(+d.doc);
if(d.start||d.end||d.via){if(d.start){resetEnd(0,plan[0]);plan[0]=d.start}if(d.end)resetEnd(1,plan.at(-1));if(d.end)plan[plan.length<2?plan.length:plan.length-1]=d.end;if(d.via)plan.splice(plan.length<2?plan.length:plan.length-1,0,d.via);plan=plan.filter((k,i)=>k!==plan[i-1]).slice(0,400);update();swap('flight');if(small())$('side').hidden=true}
});
$('local').onchange=e=>{const start=files.length;for(let f of e.target.files)if(/\.(pdf|png|jpe?g|webp)$/i.test(f.name))files.push({file:f,url:URL.createObjectURL(f),name:f.name,pdf:/\.pdf$/i.test(f.name)});render();if(files.length>start){for(let i=start;i<files.length-1;i++)Smart22.begin({local:i});viewDoc(files.length-1)}e.target.value=''};
on('close',()=>$('viewer').hidden=true);on('export',()=>{let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data()],{type:'application/json'}));a.download='Atlas-'+plan.join('-').slice(0,90)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)});
$('import').onchange=async e=>{try{read(JSON.parse(await e.target.files[0].text()));update()}catch{alert('Plano inválido. Selecione um JSON exportado pelo Atlas com códigos da base atual.')}e.target.value=''};
let dismiss,measuring=false,measurePoints=[],measureLayer=L.layerGroup().addTo(map),showRadio=false,airways=[],wayMode=0,radioHit=[],pins=prefs('pins')||[],current=0,strokes=[],imageLayer,runLayer,simMode='',follow=true,actual,trace=[],traceLine,trafficData={},windsCache={},wx={},storm,radar,trafficLayer=L.layerGroup().addTo(map),newest,feedTimer,fixes={},cycle='',pinnedRunways=prefs('runways')||{};
const notify=s=>{clearTimeout(dismiss);$('notice').textContent=s;$('notice').hidden=false;dismiss=setTimeout(()=>$('notice').hidden=true,4400)},btn=(id,t,kind='outline')=>'<button id="'+id+'" class="'+kind+'">'+t+'</button>',box=s=>'<div class=box>'+s+'</div>',options=(arr,val)=>arr.map(x=>'<option '+(x===val?'selected':'')+'>'+esc(x)+'</option>').join(''),ais=k=>'https://aisweb.decea.mil.br/?i=aerodromos&codigo='+k;
const navTabs=['weather','traffic','simulator','tools'];
for(let k of navTabs)on(k,()=>swap(k));

function extra(){
for(let k of ['flight','charts',...navTabs])$(k).classList.toggle('on',tab===k);
if(!navTabs.includes(tab))return false;
$('content').innerHTML='<div class=module id=module></div>';
({weather,traffic,simulator,tools})[tab]();window.Hub28?.panel();return true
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
if(d.rmap){if(runLayer)runLayer.remove();runLayer=L.featureGroup().addTo(map);for(let r of JSON.parse(desktop.read('airport',d.rmap).runways)){if(!r.slice(6).every(Boolean))continue;let a=[+r[6],+r[7]],b=[+r[8],+r[9]];L.polyline([a,b],{weight:7,color:'#c2cde0'}).addTo(runLayer);[a,b].forEach((p,i)=>L.circleMarker(p,{radius:4}).addTo(runLayer).bindTooltip(esc(r[i]),{permanent:true}))}if(runLayer.getLayers().length)boundsView(runLayer.getBounds(),{padding:[70,70],maxZoom:19});else notify('Não há coordenadas das cabeceiras nesta base.')}
});
function flightTools(){return procButtons()+'<h3>ROTA POR TEXTO</h3><textarea rows=2 id=textRoute>'+esc(textual(plan))+'</textarea><div class=row>'+btn('applyRoute','Aplicar')+btn('storePlan','Salvar voo')+'</div><p>Use códigos ICAO, fixos da base ou coordenadas no formato -23.1,-46.2.</p>'+btn('airportBtn','Pistas e cartas','link')+btn('routeBrief','SimBrief','link')+pinList()}
function wireRoute(){if($('routeAuto'))on('routeAuto',autoRoute);on('airportBtn',()=>{selected=plan.find(k=>A[k][7]!=='f')||'SBGR';swap('charts')});on('routeBrief',()=>openOps21('brief'));
on('storePlan',()=>{if(!plan.length)return;let list=prefs('flights')||[];list.unshift([new Date().toLocaleString('pt-BR'),JSON.parse(data())]);save('flights',list.slice(0,40));notify('Voo salvo em Ferramentas')});
on('applyRoute',()=>{let tokens;try{tokens=expandAirways($('textRoute').value)}catch(e){return notify(e.message)}let p=[];for(let k of tokens){if(k==='DCT')continue;if(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(k)){let a=k.split(',').map(Number);k='P'+Date.now().toString(36).toUpperCase()+p.length;loadPoints([[k,...a]])}
if(!Object.hasOwn(A,k)&&Object.hasOwn(fixes,k)&&fixes[k])loadPoints([[k,...fixes[k]]]);if(!Object.hasOwn(A,k))return notify('Ponto desconhecido: '+k);p.push(k)}if(valid(p)){plan=p;update()}else notify('Limite de 400 pontos')})}
function weather(){
let k=A[selected]?.[7]!=='f'?selected:'SBGR',a=wx[k]||[];
$('module').innerHTML='<h2>Meteorologia</h2><p>Escolha um aeroporto na busca acima.</p><select id=station>'+options([...new Set([k,...plan.filter(x=>A[x][7]!=='f'),...Object.keys(D.charts)])],k)+'</select>'+btn('wxload','Atualizar METAR e TAF','primary')+'<div id=wxtext>'+a.map(esc).map(box).join('')+'</div>'+btn('winds','Ventos em altitude')+'<div id=wind>'+(windsCache[k]||'')+'</div><a class=link href="https://open-meteo.com/" target=_blank>Previsão por Open-Meteo ↗</a><h3>CAMADAS NO MAPA</h3>'+btn('storms',storm?'Remover SIGMET':'Mostrar SIGMET internacionais')+btn('rain',radar?'Remover radar':'Mostrar radar de precipitação')+'<p>Radar por <a class=link target=_blank href="https://www.rainviewer.com/">RainViewer</a>. A cobertura varia por região. '+(radar?esc(radar.stamp):'')+'</p><a class=link href="https://aviationweather.gov/" target=_blank>Aviation Weather Center ↗</a>';
$('station').onchange=e=>{selected=e.target.value;moveView(loc(selected),8);weather();window.Hub28?.panel()};
on('wxload',async()=>{$('wxtext').textContent='Consultando…';wx[k]=await Promise.all(['metar','taf'].map(async t=>{try{let rows=await desktop.online(t,k);return rows[0]?.[t==='taf'?'rawTAF':'rawOb']||t.toUpperCase()+' indisponível'}catch{return 'Erro ao consultar '+t.toUpperCase()}}));if(tab==='weather'){weather();window.Hub28?.panel()}});
on('winds',async()=>{let h=(await desktop.online('wind',k)).hourly;windsCache[k]=box(esc(h.time[0])+' UTC'+[850,700,500,300,250].map(n=>'<p>'+n+' hPa · '+Number(h['wind_direction_'+n+'hPa'][0])+'° · '+Number(h['wind_speed_'+n+'hPa'][0])+' kt</p>').join(''));if($('wind')&&selected===k)$('wind').innerHTML=windsCache[k]});
on('storms',async()=>{if(storm){storm.remove();storm=null}else{let j=await desktop.online('sig');storm=L.geoJSON(j,{style:{color:'#ff974f',weight:2},onEachFeature:(f,l)=>l.bindPopup(esc(f.properties.rawSigmet||f.properties.hazard))}).addTo(map);notify(j.features.length+' áreas no mundo. Clique para consultar.')}if(tab==='weather'){weather();window.Hub28?.panel()}});
on('rain',async()=>{if(radar){radar.remove();radar=null}else{let t=(await desktop.online('radar')).radar.past.at(-1);if(!/^\/v2\/radar\/[a-z0-9]+$/i.test(t.path))return;radar=L.tileLayer('https://tilecache.rainviewer.com'+t.path+'/256/{z}/{x}/{y}/2/1_1.png',{maxNativeZoom:7,maxZoom:19,opacity:.65,pane:'markerPane',interactive:false}).addTo(map);radar.stamp=new Date(t.time*1000).toUTCString();radar.once('tileerror',()=>notify('Alguns blocos do radar não carregaram.'))}if(tab==='weather'){weather();window.Hub28?.panel()}})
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
for(let mode of ['ms','xp','off'])on(mode,()=>{stop();$('progress').value=0;position();actual?.remove();traceLine?.remove();trace=[];Smart22.sim();window.Taxi23?.disconnect();simMode=mode==='off'?'':mode;simStatus=simMode?'Conectando…':'Desconectado';$('live').hidden=true;desktop.sim(simMode);simulator()})}
desktop.listen('status',s=>{simStatus=s;if($('sstatus'))$('sstatus').textContent=s;if(s!=='Conectando…'){Smart22.sim();window.Taxi23?.disconnect();actual?.remove();$('live').hidden=true;notify(s)}});
desktop.listen('pos',([x,y,h,a,v])=>{if(!simMode)return;window.Hub28?.sample([x,y,h,a,v]);Smart22.sim(x,y,h);window.Taxi23?.pos(x,y,h,a,v);newest=Date.now();let p=[x,y];if(!actual)actual=L.marker(p,{icon:L.divIcon({className:'markerAir',iconSize:[30,30],html:'<b style="color:#61ffcc;font-size:26px">✈</b>'})});actual.setLatLng(p).addTo(map);actual.getElement().firstChild.style.transform='rotate('+(h-90)+'deg)';trace.push(p);if(trace.length>3600)trace.shift();if(!traceLine)traceLine=L.polyline([],{color:'#58ddbf',weight:3});traceLine.setLatLngs(trace).addTo(map);if(follow&&tab!=='taxi23')map.panTo(p,{animate:!reduced(),duration:.72,easeLinearity:.42});simStatus=simMode.toUpperCase()+' · '+Math.round(h)+'° · '+Math.round(a)+' ft · '+Math.round(v)+' kt';$('live').textContent=simStatus;$('live').hidden=false;if($('sstatus'))$('sstatus').textContent=simStatus+' · '+x.toFixed(5)+', '+y.toFixed(5)});
setInterval(()=>{if(simMode&&newest&&Date.now()-newest>7000){$('live').hidden=true;actual?.remove();newest=0;simStatus='Dados interrompidos';if($('sstatus'))$('sstatus').textContent=simStatus}},2000);
function tools(){
let list=prefs('flights')||[];
$('module').innerHTML='<h2>Ferramentas</h2><div class=row>'+btn('rule',measuring?'Parar medição':'Medir distância')+btn('radio',showRadio?'Ocultar VOR':'VOR / NDB')+'</div><p id=distance>Selecione dois pontos no mapa para medir distância e rumo verdadeiro.</p><h3>SIMBRIEF</h3><input class=field id=pilot placeholder="Pilot ID ou usuário">'+btn('fetchBrief','Importar último plano','primary')+'<p id=briefInfo>Requer um plano na conta do SimBrief.</p><h3>BLOCO DE NOTAS</h3><textarea id=notes rows=4 placeholder="ATIS, autorizações, frequências…"></textarea><h3>VOOS SALVOS</h3>'+list.map(([t,f],i)=>btn('saved'+i,esc(f.route[0]+' → '+f.route.at(-1)+' · '+t))).join('')+'<h3>AEROVIAS · X-PLANE</h3><p>Brasil incluído. Para substituir nesta sessão, selecione earth_fix.dat e earth_awy.dat juntos. Somente trechos com ambos os fixos identificados serão desenhados.</p><input id=navfiles type=file multiple accept=".dat"><select id=wayMode><option>Sem aerovias</option><option>IFR de baixa altitude</option><option>IFR de alta altitude</option></select><p>'+airways.length+' trechos · '+source+' · '+esc(cycle)+'</p>'+btn('auto','Calcular rota pelas aerovias')+btn('pln','Exportar plano MSFS (.pln)')+btn('removeImg','Remover carta sobreposta');
$('notes').value=prefs('notes')||'';$('notes').oninput=e=>save('notes',e.target.value);
list.forEach(([t,f],i)=>on('saved'+i,()=>{read(f);update();swap('flight')}));
on('radio',()=>{showRadio=!showRadio;tools();paint();if(showRadio&&map.getZoom()<6)notify('Aproxime para ver os radioauxílios.')});
on('rule',()=>{measuring=!measuring;measurePoints=[];measureLayer.clearLayers();tools()});
on('removeImg',()=>{imageLayer?.remove();imageLayer=null;Smart22.clearOverlay()});
on('fetchBrief',()=>openOps21('brief',$('pilot').value.trim()));
$('wayMode').selectedIndex=wayMode;$('wayMode').onchange=e=>{changeMode(e.target.selectedIndex)};
$('navfiles').onchange=async e=>{let f=Array.from(e.target.files),ff=f.find(x=>/^earth_fix.dat$/i.test(x.name)),fa=f.find(x=>/^earth_awy.dat$/i.test(x.name));if(!ff||!fa)return notify('Selecione os dois arquivos juntos.');let points=new Map();airways=[];fixes=Object.create(null);let text=await ff.text();cycle=text.slice(0,500).match(/cycle\s+(\d+)/i)?.[1]||'';for(let s of text.split(/\r?\n/)){let [x,y,n,a,r]=s.trim().split(/\s+/);if(!r||!n||!Number.isFinite(+x+ +y)||Math.abs(+x)>90||Math.abs(+y)>180)continue;points.set(n+'_'+r,[+x,+y]);if(!Object.hasOwn(fixes,n))fixes[n]=[+x,+y];else fixes[n]=null}
for(let s of (await fa.text()).split(/\r?\n/)){let [a,r,,b,t,,,m,,,name]=s.trim().split(/\s+/),x=points.get(a+'_'+r),y=points.get(b+'_'+t);if(x&&y&&name)airways.push([x,y,+m,name,s.trim().split(/\s+/)[6],a,b])}source='X-Plane';changeMode(1);tools()};
on('auto',autoRoute);on('pln',()=>openOps21('export'))

}
map.on('click',e=>{if(!measuring)return;if(measurePoints.length===2){measurePoints=[];measureLayer.clearLayers()}let b=e.latlng;measurePoints.push(b);L.circleMarker(b,{radius:5,color:'#ffdb88'}).addTo(measureLayer);if(measurePoints.length===2){let a=measurePoints[0],d=(b.lng-a.lng)*rad,x=Math.sin(d)*Math.cos(b.lat*rad),y=Math.cos(a.lat*rad)*Math.sin(b.lat*rad)-Math.sin(a.lat*rad)*Math.cos(b.lat*rad)*Math.cos(d),s=(a.distanceTo(b)/1852).toFixed(1)+' NM · '+((Math.atan2(x,y)/rad+360)%360).toFixed(1)+'°T';L.polyline(measurePoints,{color:'#ffdb88',dashArray:'6 5'}).addTo(measureLayer).bindTooltip(s,{permanent:true});if($('distance'))$('distance').textContent=s}});
function extraPaint(g,z,w,h){
if(showRadio&&z>=6){g.strokeStyle='#84e3c4';g.lineWidth=1.5;g.fillStyle='#90edd8';g.font='12px Segoe UI';for(let [k,x,y,n,t,f] of radio){if(!visible13(x,y))continue;let p=project([x,y]);if(p.x<0||p.y<0||p.x>w||p.y>h)continue;g.strokeRect(p.x-4,p.y-4,8,8);g.fillText(k+' '+(f>10000?f/1000:f),p.x+8,p.y+9)}}
}

window.addEventListener('unhandledrejection',e=>notify('Serviço indisponível ou dados ausentes. Confira a conexão e tente novamente.'));
function autoRoute(){
if(plan.length<2||!wayMode||!airways.length)return notify('Defina origem e destino e escolha IFR de alta ou baixa.');
let graph=new Map(),names=new Map(),a=chosen('SID')?.points?.at(-1)||brazil.points[chosen('SID')?.codes.at(-1)]||loc(plan[0]),b=chosen('STAR')?.points?.[0]||brazil.points[chosen('STAR')?.codes[0]]||loc(plan.at(-1)),end=plan.at(-1);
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
function changeMode(m){wayMode=m;refresh20();strip();save('ifrMode',m);$('ifrMode').value=m;if($('wayMode'))$('wayMode').selectedIndex=m;paint()}
$('ifrMode').value=wayMode;$('ifrMode').onchange=e=>changeMode(+e.target.value);
function drawRunwayContext(g,z,w,h,boxes){
 if(z<11)return;
 for(let i of [0,1]){
 const chosenRun=rw(i);if(!chosenRun?.geo)continue;
 for(let [j,r] of strips(airportEnd(i)).entries()){
 if(!r.geo||r.name===chosenRun.name)continue;
 let a=project(r.p),b=project(r.q),selectedPair=r.q[0]===chosenRun.p[0]&&r.q[1]===chosenRun.p[1];
 if(selectedPair||r.name<strips(airportEnd(i)).find(q=>q.p[0]===r.q[0]&&q.p[1]===r.q[1])?.name){
 g.save();g.lineCap='round';g.strokeStyle=selectedPair?'#254966':'#73899b';g.lineWidth=selectedPair?12:9;g.beginPath();g.moveTo(a.x,a.y);g.lineTo(b.x,b.y);g.stroke();g.lineWidth=1;g.strokeStyle='#fff';g.setLineDash([6,5]);g.stroke();g.restore()}
 if(!inside12(a,w,h))continue;let d=a.distanceTo(b)||1,x=a.x+32*(a.x-b.x)/d,y=a.y+32*(a.y-b.y)/d;
 g.save();g.fillStyle='#546a7f';g.beginPath();g.roundRect(x-18,y-10,36,20,6);g.fill();g.fillStyle='#fff';g.font='bold 11px Segoe UI';g.textAlign='center';g.fillText(r.name,x,y);g.restore();boxes.push([x-20,y-12,40,24])
 }
 }
}
function inside12(p,w,h){return p.x>0&&p.y>0&&p.x<w&&p.y<h}
function drawPathTags(g,z,w,h,boxes){
 let reserved=[],spots=flightNodes.map(n=>({...n,xy:project(n.p)})).filter(n=>inside12(n.xy,w,h));
 for(let s of spots){let {x,y}=s.xy;reserved.push([x-7,y-7,14,14]);if(s.type==='airport'&&z>=11&&rw(s.key===plan[0]?0:1))reserved.push([x-62,y-56,124,110])}
 function space(x,y,l){return x>5&&x+l<w-5&&y>62&&y<h-28&&!reserved.some(([a,b,c,d])=>x<a+c+4&&x+l>a-4&&y<b+d+3&&y+19>b-3)}
 for(let node of spots.sort((a,b)=>Number(b.type==='airport')-Number(a.type==='airport'))){
 let {x,y}=node.xy,k=node.key,l=8*k.length+12,col=({airport:'#087566',SID:'#ad3773',STAR:'#7743b6',IAC:'#a45010',manual:'#37734b',radio:'#835d14'})[node.type]||'#29496a';
 let label;
 for(let off of [0,-24,24,-48,48,-72,72,-96,96]){
 for(let X of [x+11,x-l-11,x-l/2]){let Y=y-10+off;if(space(X,Y,l)){label=[X,Y];break}}
 if(label)break}
 g.save();if(label){let [X,Y]=label;reserved.push([X,Y,l,19]);if(Math.abs(Y+10-y)>11){g.beginPath();g.moveTo(x,y);g.lineTo(Math.max(X,Math.min(X+l,x)),Y+10);g.lineWidth=1.25;g.strokeStyle=col;g.stroke()}
 g.fillStyle=col;g.beginPath();g.roundRect(X,Y,l,19,5);g.fill();g.fillStyle='#fff';g.font='bold 11px Segoe UI';g.textAlign='center';g.fillText(k,X+l/2,Y+9.5);
 if(A[k])hit.push([x,y,k,X,l])}
 g.fillStyle=col;g.lineWidth=2;g.strokeStyle='#fff';g.beginPath();g.arc(x,y,node.type==='airport'?7:4,0,Math.PI*2);g.fill();g.stroke();g.restore()
 }
 boxes.push(...reserved)
}

function drawAir(g,z,w,h,free,boxes){let bounds13=bounds20(),s13x=bounds13.getSouth(),n13x=bounds13.getNorth(),w13x=bounds13.getWest(),e13x=bounds13.getEast();
 fixHit=[];if(!wayMode||z<5)return;
 let seen=new Map(),labels=[];g.save();g.lineWidth=1.15;g.strokeStyle=wayMode===2?light?'#448da18a':'#67abc085':light?'#488d8588':'#8dc3ab96';g.beginPath();
 for(let [a,b,m,n,d,l,r,lo,hi] of airways){if(m!==wayMode||!visible13(a[0],a[1])&&!visible13(b[0],b[1])&&((a[0]<s13x&&b[0]<s13x)||(a[0]>n13x&&b[0]>n13x)||(a[1]<w13x&&b[1]<w13x)||(a[1]>e13x&&b[1]>e13x)))continue;let u=project(a),v=project(b);
 if(Math.max(u.x,v.x)<0||Math.min(u.x,v.x)>w||Math.max(u.y,v.y)<0||Math.min(u.y,v.y)>h)continue;
 if(!active20){g.moveTo(u.x,u.y);g.lineTo(v.x,v.y)}seen.set(l,u);seen.set(r,v);let len=u.distanceTo(v);
 if(len>74)labels.push([(u.x+v.x)/2,(u.y+v.y)/2,n,d,u,v,lo,hi])
 }
 g.stroke();g.textAlign='center';g.font='600 10px Segoe UI';g.lineWidth=1;
 for(let [x,y,n,d,u,v,lo,hi] of labels){
 let s=n+(z>=10&&lo?' · FL'+lo+'–'+hi:''),len=g.measureText(s).width+10;
 if(!free(x-len/2-3,y-11,len+6,22))continue;boxes.push([x-len/2-3,y-11,len+6,22]);g.fillStyle=light?'#436a78':'#142c40';g.fillRect(x-len/2,y-7,len,14);g.strokeStyle='#507788';g.strokeRect(x-len/2,y-7,len,14);g.fillStyle=light?'#ebfaff':'#a0d9e8';g.fillText(s,x,y);
 if(d!=='N'&&z>=8){let t=d==='B'?.3:.7;g.save();g.translate(u.x+(v.x-u.x)*t,u.y+(v.y-u.y)*t);g.rotate(Math.atan2(v.y-u.y,v.x-u.x)+(d==='B'?Math.PI:0));g.fillText('▶',0,0);g.restore()}}
 if(z>=6.5)for(let [n,p] of seen){let {x,y}=p;if(x<0||x>w||y<0||y>h||!free(x-4,y-4,8,8))continue;
 g.strokeStyle='#a2c3d3';g.fillStyle='#1b3345';g.beginPath();g.moveTo(x,y-4);g.lineTo(x+4,y+3);g.lineTo(x-4,y+3);g.closePath();g.fill();g.stroke();
 fixHit.push([x,y,n]);if(z>=7.25&&free(x-22,y+5,44,14)){boxes.push([x-22,y+5,44,14]);g.fillStyle=light?'#486b80':'#b9d1db';g.fillText(n,x,y+11)}}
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
 on('refresh',()=>Smart22.refresh(k,true));Smart22.shelf()

}
let proc=null;
document.addEventListener('click',e=>{let d=e.target.closest('button')?.dataset;if(!d)return;
 if(d.proc){selected=d.code;filter=d.proc;chartRun='';chartQuery='';swap('charts');if(!D.charts[selected]&&A[selected]?.[6]==='BR'&&prefs('auto22')!==false)$('refresh').click()}
 if(d.kind!==undefined){filter=d.kind;chartQuery='';chartUI()}
 if(d.read!==undefined)readOfficial(selected,...D.charts[selected][+d.read]);
 if(d.attached)readOfficial(d.code,d.attached,routeCharts[d.code+d.attached]);
 if(d.showpin!==undefined){let [k,n]=pins[d.showpin];readOfficial(k,D.charts[k]?.find(x=>x[1]===n)?.[0]||'',n)}
 if(d.unpin!==undefined&&tab==='charts')chartUI()
});
async function readOfficial(k,g,n){
 let entry=Smart22.begin({k,g,n}),id=++token;proc={k,g,n};prepare(k+' · '+g+' · '+n);
 try{let bytes=await Smart22.fetchPDF(entry);if(id!==token)return;await pdfOpen(bytes,id)}catch{if(id===token)fail('Não foi possível abrir a carta. Confira a internet e atualize o índice do AISWEB.')}
}
function fail(msg){Smart22.reset();$('state22').textContent='Carta indisponível';$('doc').textContent=msg;$('doc').style.cssText='width:auto;height:auto;padding:30px;color:#fff';$('pen').hidden=true;$('pdfbar').hidden=true}
function prepare(name){$('notice').hidden=true;
 $('viewer').hidden=false;$('title').textContent=name;$('title').title=name;$('sheet').scrollTo(0,0);
 drawTask?.cancel();pdfTask?.destroy().catch(()=>{});pdfDoc=null;pageToken++;activeInk='';turn=0;pg=1;magnify=1;pageFit='page';penMode=false;
 $('pen').hidden=true;$('pdfbar').hidden=true;$('ink').textContent='Caneta';$('overlay').hidden=true;$('attach').hidden=true;$('doc').style.cssText='';$('doc').textContent='Carregando carta…';if(small())$('side').hidden=true
}
function bindLabel(){if(!proc)return;$('attach').hidden=!['SID','STAR','IAC'].includes(proc.g);$('attach').textContent=routeCharts[proc.k+proc.g]===proc.n?'Desvincular':'Vincular ao voo'}
on('attach',()=>{if(!proc)return;let {k,g,n}=proc;if(k!==(g==='SID'?plan[0]:plan.at(-1)))return notify('Escolha a SID na origem ou a STAR e a IAC no destino do voo.');if(routeCharts[k+g]===n)delete routeCharts[k+g];else routeCharts[k+g]=n;save('routeCharts',routeCharts);try{localStorage.setItem('atlasSA',data())}catch{}bindLabel();recalc();fit();notify('Carta atualizada. Confira a compatibilidade com a pista em Voo.')});
async function viewDoc(i){
 Smart22.begin({local:i});let id=++token;proc=null;current=i;let f=files[i];prepare(f.name);
 try{if(f.pdf)await pdfOpen(new Uint8Array(await f.file.arrayBuffer()),id);
 else{let im=new Image();im.src=f.url;await im.decode();if(id!==token)return;docKey='image:'+f.name+':'+f.file.size+':'+f.file.lastModified;$('doc').replaceChildren(im);let scale=Math.min(($('sheet').clientWidth-20)/im.naturalWidth,($('sheet').clientHeight-20)/im.naturalHeight);setSheet(im.naturalWidth*scale,im.naturalHeight*scale);loadInk();Smart22.ready(null)}}
 catch{if(id===token)fail('Não foi possível ler este arquivo. Verifique se está íntegro e sem senha.')}
}
let engine,geoPages=[];
async function pdfOpen(bytes,id){
 engine??=await import('./pdf.mjs');if(id!==token)return;
 engine.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.mjs',location.href).href;
 const refs=await ChartGeo.parse(bytes);if(id!==token)return;geoPages=refs||[];const task=pdfTask=engine.getDocument({data:bytes,isEvalSupported:false,useWasm:false,disableWorkerRendering:true,enableXfa:false,standardFontDataUrl:new URL('standard_fonts/',location.href).href});
 task.onPassword=()=>{task.destroy();if(id===token)fail('PDF protegido por senha. Abra uma cópia sem proteção.')};
 let doc=await task.promise;if(id!==token)return;pdfDoc=doc;docKey=doc.fingerprints[0];$('pdfbar').hidden=false;bindLabel();Smart22.restore();await pageDraw()
}
function setSheet(w,h){$('pageWrap').style.cssText='width:'+w+'px;height:'+h+'px';$('doc').style.cssText='width:100%;height:100%'}
async function pageDraw(){
 if(!pdfDoc)return;Smart22.reset();let seq=++pageToken;drawTask?.cancel();$('pen').style.pointerEvents='none';
 try{let p=await pdfDoc.getPage(pg);if(seq!==pageToken)return;
 let rotation=(p.rotate+turn)%360,base=p.getViewport({scale:1,rotation}),sheet=$('sheet'),fit=(sheet.clientWidth-25)/base.width;
 if(pageFit==='page')fit=Math.min(fit,(sheet.clientHeight-18)/base.height);
 let v=p.getViewport({scale:fit*magnify,rotation}),ratio=Math.min(devicePixelRatio||1,Math.sqrt(16000000/(v.width*v.height)),8192/Math.max(v.width,v.height)),canvas=document.createElement('canvas');canvas.width=Math.ceil(v.width*ratio);canvas.height=Math.ceil(v.height*ratio);
 let task=drawTask=p.render({canvas,canvasContext:canvas.getContext('2d'),viewport:v,transform:[ratio,0,0,ratio,0,0],annotationMode:engine.AnnotationMode.DISABLE});
 await task.promise;if(seq!==pageToken)return;
 setSheet(v.width,v.height);$('doc').replaceChildren(canvas);$('pageCount').textContent=pg+' / '+pdfDoc.numPages;$('prev').disabled=pg===1;$('next').disabled=pg===pdfDoc.numPages;$('percent').textContent=Math.round(magnify*100)+'%';loadInk();Smart22.ready(p)
 }catch(e){if(seq===pageToken&&e.name!=='RenderingCancelledException'){console.error(e);fail('Falha ao renderizar esta página.')}}
}
for(let [k,fn] of Object.entries({prev:()=>pg=Math.max(1,pg-1),next:()=>pg=Math.min(pdfDoc.numPages,pg+1),less:()=>magnify=Math.max(.5,magnify/1.25),more:()=>magnify=Math.min(5,magnify*1.25),rotate:()=>turn=(turn+90)%360,full:()=>{magnify=1;pageFit='page'},width:()=>{magnify=1;pageFit='width'}}))on(k,()=>{if(!pdfDoc)return;fn();if(!['less','more'].includes(k))$('sheet').scrollTo(0,0);pageDraw()});
let sizeDelay;window.addEventListener('resize',()=>{clearTimeout(sizeDelay);sizeDelay=setTimeout(()=>{if(!$('viewer').hidden&&pdfDoc)pageDraw()},160)})
const inkKey=()=>['strokes',docKey,pg].join(':');
let activeInk='';function loadInk(){if(activeInk!==inkKey()){activeInk=inkKey();strokes=prefs(activeInk)||[]}drawSheet()}
function spin(x,y,r){return r===90?[1-y,x]:r===180?[1-x,1-y]:r===270?[y,1-x]:[x,y]}
function drawSheet(){let c=$('pen');c.hidden=false;c.style.pointerEvents=penMode?'auto':'none';c.width=Math.min(4000,$('pageWrap').clientWidth);c.height=Math.min(4000,$('pageWrap').clientHeight);let g=c.getContext('2d');g.strokeStyle='#ef3455';g.lineWidth=3;g.lineCap='round';for(let s of strokes){g.strokeStyle=s.mark?'rgba(255,211,40,.48)':'#ef3455';g.lineWidth=s.mark?17:3;g.beginPath();for(let q of s.points||s){let [x,y]=spin(...q,turn);g.lineTo(x*c.width,y*c.height)}g.stroke()}}

on('erase',()=>{strokes.pop();save(inkKey(),strokes);drawSheet()});
$('pen').onpointerdown=e=>{e.target.setPointerCapture(e.pointerId);strokes.push({mark:Smart22.marker(),points:[]});$('pen').onpointermove(e)};
$('pen').onpointermove=e=>{if(e.target.hasPointerCapture(e.pointerId)&&strokes.length){strokes.at(-1).points.push(spin(e.offsetX/e.target.clientWidth,e.offsetY/e.target.clientHeight,(360-turn)%360));drawSheet()}};
$('pen').onpointerup=()=>save(inkKey(),strokes);
let pan;$('sheet').onpointerdown=e=>{if(!penMode){pan=[e.clientX,e.clientY,$('sheet').scrollLeft,$('sheet').scrollTop];$('sheet').setPointerCapture(e.pointerId)}};
$('sheet').onpointermove=e=>{if(pan)$('sheet').scrollTo(pan[2]+pan[0]-e.clientX,pan[3]+pan[1]-e.clientY)};$('sheet').onlostpointercapture=()=>pan=null;
function hideReader(){Smart22.hide();++token;++pageToken;drawTask?.cancel();pdfTask?.destroy().catch(()=>{});pdfTask=null;pdfDoc=null;$('viewer').hidden=true;$('doc').replaceChildren()}
on('close',hideReader);window.addEventListener('keydown',e=>{if($('viewer').hidden)return;if(e.key==='Escape')hideReader();if(e.key==='PageDown')$('next').click();if(e.key==='PageUp')$('prev').click()});

const hue={airport:'#27c6ae',rw:'#44bdf5',SID:'#f07fb9',STAR:'#bd98ff',IAC:'#ffbc69',fix:'#b3cce8',radio:'#f2d978',manual:'#99dc91',airway:'#8598b7'};
// AISWEB SBBR · pontos do perfil final, sem transições ou arremetida
const finals25={
 "SBBR IAC ILS T OR LOC T RWY 11R": "NIMTO TOSEG",
 "SBBR IAC ILS V RWY 11R": "NIMTO TOSEG",
 "SBBR IAC ILS X OR LOC X RWY 11R": "NIMTO TOSEG",
 "SBBR IAC ILS Z RWY 11R": "NIMTO TOSEG",
 "SBBR IAC RNP V RWY 11R": "NIMTO TOSEG",
 "SBBR IAC RNP Y RWY 11R (AR)": "NIMTO TOSEG",
 "SBBR IAC ILS T RWY 29R": "KOTVU GAUZE",
 "SBBR IAC ILS Y OR LOC Y RWY 29R": "KOTVU GAUZE",
 "SBBR IAC ILS U OR LOC U RWY 11L": "MOVDO TODIT DIBUB",
 "SBBR IAC ILS W OR LOC W RWY 11L": "MOVDO TODIT DIBUB",
 "SBBR IAC ILS Y RWY 11L": "MOVDO TODIT DIBUB",
 "SBBR IAC RNP W RWY 11L": "MOVDO TODIT DIBUB",
 "SBBR IAC RNP X RWY 11L (AR)": "MOVDO TODIT DIBUB",
 "SBBR IAC ILS U RWY 29L": "TOGIG ARVER SIPAT",
 "SBBR IAC ILS W OR LOC W RWY 29L": "TOGIG ARVER SIPAT",
 "SBBR IAC ILS X OR LOC X RWY 29L": "TOGIG ARVER SIPAT",
 "SBBR IAC ILS Z RWY 29L": "TOGIG ARVER SIPAT",
 "SBBR IAC RNP V RWY 29L": "TOGIG ARVER BR002",
 "SBBR IAC RNP W RWY 29L (AR)": "TOGIG ARVER BR002",
 "SBBR IAC RNP X RWY 29L": "TOGIG ARVER BR002",
 "SBBR IAC RNP Y RWY 29R": "KOTVU BR079",
 "SBBR IAC RNP Z RWY 29R (AR)": "KOTVU BR079",
 "SBBR IAC RNP Z RWY 11L": "BR003 BR009",
 "SBBR IAC VOR Y RWY 11L": "BUVAV MUKEL",
 "SBBR IAC VOR Y RWY 29R": "ERURI ASDIL",
 "SBBR IAC VOR Z RWY 11R": "OGPOR AMVIN"
};
const sequences={
 'SBSP SID BAIAN 3A':'SP102 BAIAN',
 'SBSP SID BAIAN 3B':'SP107 VUNVU SP108 BAIAN',
 'SBSP SID SEDLO 1A':'SP082 SP083 SEDLO',
 'SBSP SID UBRAM 1A':'SP053 SP081 SP066 SP039 SP038 XOGOD UMRAR UBRAM',
 'SBSP SID UBRAM 1B':'SP074 SP079 SP038 XOGOD UMRAR UBRAM',
 'SBSP SID UGTIX 1B':'SP082 SP083 SEDLO SP084 SP086 UGTIX',
 'SBSP SID UGTIX 2A':'SP104 SP106 UTKOM SP084 SP086 UGTIX',
 'SBSP SID UTKOM 1A':'SP104 SP106 UTKOM',
 'SBGR SID AKRER 3A':'ISNAP GR048 AKRER',
 'SBGR SID AMVUL 6A':'AMVUL GR222 GR217 GR321',
 'SBGR SID CGO 4B':'EVNEB GR237 VUNVU CGO',
 'SBGR SID CGO 5A':'GR317 GR319 UGIKI GR212 CGO',
 'SBGR SID EKOPO 1A':'AMVUL GR027 EKOPO',
 'SBGR SID EVNEB 3A':'EVNEB GR237 GR242 GR232',
 'SBGR SID ISNAP 2A':'ISNAP GR237 GR242 GR232',
 'SBGR SID NIBRU 3A':'GR209 EKOPO NIBRU',
 'SBGR SID UREMI 3A':'GR209 EKOPO UREMI',
 'SBGR SID ORONU 1A':'GR226 GR316 GR306 GR223 GR224 ORONU',
 'SBGR SID ORONU 1B':'GR226 GR227 EDLUT GR324 GR223 GR322 GR292 GR021 GR022 ORONU',
 'SBGR SID REORI 3A':'REORI GR222 GR217 GR321',
 'SBGR SID XOLUS 1A':'GR323 GR081 GR082 GR083 GR084 GR086 XOLUS',
 'SBGR SID ZORZA 3A':'AMVUL GR027 GR209 GR212 CGO ZORZA',
 'SBGR SID ZORZA 5B':'ISNAP GR237 VUNVU CGO ZORZA',
 'SBRJ STAR ASALU 1B':'ASALU RJ312 RJ311 MOVGI',
 'SBRJ STAR ASALU 1C':'ASALU RJ312 RJ314 RJ316 EVRIR',
 'SBRJ STAR GELUT 1A':'ASALU GELUT',
 'SBRJ STAR KOXUN 1A':'ASALU GELUT KOXUN',
 'SBRJ STAR MAKTI 1B':'MAKTI EVRIR',
 'SBRJ STAR SINAG 1B':'SINAG UMDED EVRIR',
 'SBRJ STAR MAKTI 2A':'MAKTI MOVGI',
 'SBRJ STAR SINAG 1A':'SINAG UMDED TOLOM POPSU',
 'SBRJ STAR ROPAS 1A':'ROPAS KABUK RJ021 RJ308 ASALU GELUT',
 'SBRJ IAC RNP A':'RJ222 RJ112 RJ111',
 'SBRJ IAC RNP B':'RJ222 RJ112 RJ111',
 'SBRJ IAC RNP E':'GELUT KOXUN RJ031 RJ107 RJ941',
 'SBRJ IAC RNP F':'KOXUN RJ031 RJ107 RJ941'
};
const runCache={},radioIDs=new Set(radio.map(r=>r[0])),airportEnd=i=>i?plan.at(-1):plan[0];
const local26=new Map()
function nav26(k){
 if(!local26.has(k)){
  let data
  try{data=desktop.read('procedures26',k)}catch{}
  local26.set(k,data||{options:[],thresholds:{}})
 }
 return local26.get(k)
}
function pad26(v){return String(v||'').trim().replace(/^(\d)([LRC]?)$/,'0$1$2')}
function reciprocal26(v){
 const n=Number(v.slice(0,2))
 return String((n+17)%36+1).padStart(2,'0')+({L:'R',R:'L',C:'C'}[v[2]]||'')
}
function strips(k){
 if(!k||!A[k]||A[k][7]==='f')return []
 if(runCache[k])return runCache[k]
 const rec=desktop.read('airport',k),{thresholds}=nav26(k)
 const result=[]
 const axes=(surfaceData[k]||[]).filter(r=>r[0]==='runway'&&!r[6]&&r[3].length>=2)
 function align(p,q){
  let best=90,point=p
  for(const row of axes){
   const c=row[3]
   for(let i=1;i<c.length;i++){
    const a=c[i-1],b=c[i],x=b[0]-a[0],y=b[1]-a[1],len=x*x+y*y
    if(!len||Math.abs(x*(q[0]-p[0])+y*(q[1]-p[1]))<.94*Math.sqrt(len)*Math.hypot(q[0]-p[0],q[1]-p[1]))continue
    const f=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/len))
    const pos=[a[0]+f*x,a[1]+f*y],d=map.distance(pos,p)
    if(d<best){point=pos;best=d}
   }
  }
  return point
 }
 function add(name,p,q,length,geo){
  if(!name||result.some(r=>r.name===name))return
  if(geo){
   const a=align(p,q),b=align(q,p)
   p=a;q=b
  }
  result.push({name,p,q,length,geo})
 }
 if(k==='SBFS'&&axes.length===1&&axes[0][1]==='15/33'){
  const c=axes[0][3],a=c[0],b=c.at(-1),m=Math.round(map.distance(a,b))
  add('15',a,b,m,true);add('33',b,a,m,true)
 }
 for(const [name,p] of Object.entries(thresholds)){
  const q=thresholds[reciprocal26(name)]
  if(q&&map.distance(p,loc(k))<18000&&map.distance(q,loc(k))<18000)add(name,p,q,Math.round(map.distance(p,q)),true)
 }
 for(const row of axes){
  const names=row[1].split('/').map(pad26)
  if(names.length!==2||reciprocal26(names[0])!==names[1])continue
  const ends=[row[3][0],row[3].at(-1)]
  for(const i of [0,1]){
   const known=thresholds[names[i]]
   if(!known||thresholds[names[1-i]])continue
   const d=ends.map(p=>map.distance(p,known)),j=d[0]<d[1]?0:1
   if(d[j]>100||d[1-j]<400)continue
   add(names[i],known,ends[1-j],Math.round(d[1-j]),true)
   add(names[1-i],ends[1-j],known,Math.round(d[1-j]),true)
  }
 }
 for(const r of JSON.parse(rec?.runways||'[]'))for(const i of [0,1]){
  const p=r.slice(6+i*2,8+i*2).map(Number),q=r.slice(8-i*2,10-i*2).map(Number)
  const geo=p.length===2&&q.length===2&&r.slice(6,10).every(v=>v!==null&&v!==''&&Number.isFinite(+v))&&map.distance(p,q)>50
  if(geo&&result.some(t=>thresholds[t.name]&&t.geo&&t.name.slice(2)===pad26(r[i]).slice(2)&&map.distance(t.p,p)<300&&map.distance(t.q,q)<300))continue
  add(pad26(r[i]),p,q,Math.round(Number(r[2])*.3048),geo)
 }
 return runCache[k]=result.sort((a,b)=>a.name.localeCompare(b.name))
}
function xpOptions26(k,g,r){
 const data=nav26(k),opts=[]
 for(const o of data.options){
  if(o.g!==g)continue
  for(const {name,geo} of strips(k)){
   if(!geo||r&&r!==name)continue
   if(o.target&&o.target!==name&&!(o.target.endsWith('B')&&name.slice(0,2)===o.target.slice(0,2)))continue
   opts.push({...o,k,runway:name,xp:true,title:'XP · '+o.label,detail:'X-Plane '+data.cycle+' · '+(o.partial?'Parcial':'Esquemático')})
  }
 }
 return opts
}
function focus26(g){
 const item=chosen(g)
 if(!item)return
 if(!item.xp)return readOfficial(item.k,g,item.n)
 const points=[...item.points,rw(g==='SID'?0:1).p,...geometry27.filter(f=>f.g===g&&visible27(f)).flatMap(f=>f.pts)]
 boundsView(points,{padding:[95,95],maxZoom:14})
}

function rw(i){return strips(airportEnd(i)).find(r=>r.name===rways[i])}
const applies=(n,r)=>{let list=n.match(/\b(?:0[1-9]|[12]\d|3[0-6])[LRC]?\b/g)||[];return list.some(x=>x===r||x.length===2&&r.startsWith(x))};
function variants(g,n){
 let codes=[...n.matchAll(/\b([A-Z]{3,5})\s+(\d[A-Z])\b/g)].map(m=>m[1]+' '+m[2]);
 return g==='IAC'||!codes.length?[n.split(/\s+RWY\s+/)[0]]:codes
}
function procedures(k,g,r){
 if(!r&&g!=='IAC')return [];
 const options=[]
 for(const [t,n] of D.charts[k]||[]){
  if(t!==g)continue
  const runways=r?[r]:strips(k).map(s=>s.name)
  for(const runway of runways){
   if(!applies(n,runway))continue
   for(const label of variants(g,n)){
    const title=g==='IAC'?(r?label+(n.includes('(AR)')&&!label.includes('(AR)')?' (AR)':''):runway+' · '+label+(n.includes('(AR)')&&!label.includes('(AR)')?' (AR)':'')):label
    options.push({label,n,runway,title})
   }
  }
 }
 const xp=xpOptions26(k,g,r)
 if(g==='IAC'&&r){
  const last=chosen('STAR')?.codes.at(-1)
  if(last)for(const o of xp)if(o.codes[0]===last)o.title='✓ '+o.title
  xp.sort((a,b)=>Number(b.codes[0]===last)-Number(a.codes[0]===last))
 }
 return options.concat(xp)
}
function matching26(k,g,r,label,n){
 let id
 if(g==='IAC'){
  const m=n.replace(/ CAT [IV]+(?: & [IV]+)?(?= RWY)/,'').match(/^(ILS|RNP|VOR|LOC|NDB)(?:\s+([A-Z]))?(?:\s+OR\s+LOC(?:\s+[A-Z])?)?\s+RWY\s+/)
  if(!m)return
  id=({ILS:'I',RNP:'R',VOR:'D',LOC:'L',NDB:'N'})[m[1]]+r+(m[2]||'')
 }else{
  const m=label.match(/^([A-Z]{3,5}) (\d[A-Z])$/)
  if(!m)return
  id=m[1].slice(0,4)+m[2]
 }
 const choices=xpOptions26(k,g,r).filter(o=>o.n.split(':')[3].replace('-','')===id)
 if(!choices.length)return
 const main=choices.find(o=>o.n.endsWith(':'))
 if(main)return main
 const first=choices[0],fromStart=g==='SID'
 let len=0
 while(len<first.codes.length&&choices.every(o=>o.codes.at(fromStart?len:-1-len)===first.codes.at(fromStart?len:-1-len)))len++
 if(!len)return
 const take=a=>fromStart?a.slice(0,len):a.slice(-len)
 const offset=fromStart?0:first.codes.length-len
 const ops=first.ops.filter(o=>o.prev>=offset-(fromStart?1:0)&&o.at<offset+len).map(o=>({...o,prev:o.prev-offset,at:o.at-offset}))
 return {...first,ops,partial:true,codes:take(first.codes),limits:take(first.limits),points:take(first.points)}
}
function chosen(g,preview){
 let i=g==='SID'?0:1,k=airportEnd(i),n=preview?.n||routeCharts[k+g];
 if(!n&&rw(i)&&String(branches[g]).startsWith('XP:'))return xpOptions26(k,g,rways[i]).find(o=>o.n===branches[g])
 if(!n||!rw(i)||!applies(n,rways[i])||!D.charts[k]?.some(row=>row[0]===g&&row[1]===n))return;
 let label=preview?.label||variants(g,n).find(s=>s===branches[g])||variants(g,n)[0];
 let final25=finals25[k+' '+g+' '+n]||(g==='IAC'&&extraProfiles26[k]?.[n]),seq=final25||sequences[k+' '+g+' '+label],id=label.split(' ')[0],anchor=g!=='IAC'&&Object.hasOwn(brazil.points,id)&&map.distance(loc(k),brazil.points[id])<480000?id:'';
 if(k==='SBRJ'&&g==='STAR'&&seq?.startsWith('ASALU ')&&plan.at(-2)==='KEVUN')seq='RJ313 RJ307 RJ021 RJ308 '+seq;
 if(k==='SBRJ'&&g==='STAR'&&seq?.startsWith('ASALU ')&&plan.at(-2)==='TOKIM')seq='KOSRU GETVU GIMPI RJ017 '+seq;
 if(!seq){
  const matched=matching26(k,g,rways[i],label,n)
  if(matched)return {k,n,g,label,codes:matched.codes,ops:matched.ops,limits:matched.limits,points:matched.points,detail:'XP '+nav26(k).cycle+' · '+(matched.partial?'Parcial':'Esquemático')}
 }
 let codes=(seq||anchor).split(' ').filter(x=>Object.hasOwn(brazil.points,x));
 return {k,n,g,label,codes,detail:final25?'Final esquemática':seq?'Fixos da carta':codes.length?'Apenas fixo de referência':'Somente carta'}
}
function pathNodes(){
 let out=[];
 const append=(key,p,type)=>{if(!p||out.at(-1)?.key===key)return;out.push({key,p,type})};
 const routeFix=k=>A[k][7]!=='f'?'airport':radioIDs.has(k)?'radio':Object.hasOwn(brazil.points,k)?'fix':'manual';
 function procedure(g){
  const item=chosen(g)
  if(!item)return
  const ref=j=>{const n=out.at(-1);if(n)(n.refs27??={})[g]=j}
  ref(-1)
  item.codes.forEach((k,j)=>{append(k,item.points?.[j]||brazil.points[k],g);ref(j);if(item.limits?.[j])out.at(-1).limit28=item.limits[j]})
 }
 if(plan.length){append(plan[0],rw(0)?.geo?rw(0).q:loc(plan[0]),routeFix(plan[0]));
 if(plan.length>1){procedure('SID');plan.slice(1,-1).forEach(k=>append(k,loc(k),routeFix(k)));procedure('STAR');procedure('IAC');append(plan.at(-1),rw(1)?.geo?rw(1).p:loc(plan.at(-1)),routeFix(plan.at(-1)))}}
 return out
}
function pinRunways(){
 if(runLayer)runLayer.remove();runLayer=L.layerGroup().addTo(map);
 for(let i of [0,1]){
 let s=rw(i);if(!s||!s.geo)continue;
 const refs=(i?['STAR','IAC']:['SID']).map(chosen).filter(o=>o&&!o.codes.length);
 if(refs.length)L.marker(s.p,{icon:L.divIcon({className:'procAnchor25',html:''}),opacity:0,interactive:false}).addTo(runLayer).bindTooltip(esc(refs.map(r=>r.label).join(' · '))+' · carta',{permanent:true,className:'rlabel',direction:'left',offset:[-19,-8]});
 let col=i?hue.STAR:hue.rw;
 L.polyline([s.p,s.q],{color:'#0b1727',weight:12,interactive:false}).addTo(runLayer);
 L.polyline([s.p,s.q],{color:col,weight:8,interactive:false}).addTo(runLayer);
 L.polyline([s.p,s.q],{color:'#fff',weight:1.5,dashArray:'7 5',interactive:false}).addTo(runLayer);
 L.circleMarker(s.p,{radius:6,color:col,fillColor:'#101a2a',fillOpacity:1}).addTo(runLayer).bindTooltip((i?'Pouso ':'Decolagem ')+esc(s.name),{permanent:map.getZoom()>=11,direction:i?'bottom':'top',offset:[0,i?15:-15],className:'rlabel'})
 }
}
map.on('zoomend',()=>runLayer?.eachLayer(l=>{if(l instanceof L.CircleMarker&&l.getTooltip?.()){let tip=l.getTooltip();tip.options.permanent=map.getZoom()>=11;if(tip.options.permanent)l.openTooltip();else l.closeTooltip()}}));
function zoomRun(i){
 let s=rw(i);if(!s?.geo){moveView(loc(airportEnd(i)),13);return notify('Coordenadas da pista indisponíveis. Mostrando o aeroporto.')}
 boundsView(strips(airportEnd(i)).filter(r=>r.geo).map(r=>r.p),{padding:[100,145],maxZoom:19,animate:false})
}
function section(i){
 let k=airportEnd(i);if(!k||i&&plan.length<2)return '<button class="outline wide" id=chooseEnd>＋ Escolher '+(i?'destino':'origem')+'</button>';
 let a=A[k],r=rw(i),opts=strips(k);
 return '<section class="terminal '+(i?'arr':'dep')+'"><div class="termHead"><span>'+(i?'DESTINO':'ORIGEM')+'</span><button data-change="'+i+'">Trocar</button><button title="Abrir cartas" data-chart="'+k+'">'+icon('book')+'</button></div><div class=city><b>'+k+'</b> '+esc(a[4])+' <small>'+esc(a[2])+'</small></div><div class=pickline><label>Pista de '+(i?'pouso':'decolagem')+'<select id=rw'+i+' data-rw="'+i+'"><option value="">'+(opts.length?'Selecionar pista':'Sem pistas na base')+'</option>'+opts.map(s=>'<option value="'+esc(s.name)+'" '+(r===s?'selected':'')+'>'+esc(s.name)+' · '+s.length+' m</option>').join('')+'</select></label><button data-zoomrun="'+i+'" title="Localizar pista">'+icon('fit')+'</button></div>'+
 (i?['STAR','IAC']:['SID']).map(g=>{
 let items=procedures(k,g,r?.name),cur=chosen(g);
 if(cur?.ops&&cur.detail.endsWith('Parcial')&&!geometry27.some(f=>f.g===g&&['gap','vector','unknownHold'].includes(f.kind)))cur.detail=cur.detail.replace('Parcial','Esquemático')
 return '<div class=pickline><label>'+({SID:'Saída · SID',STAR:'Chegada · STAR',IAC:'Aproximação · IAC'})[g]+'<select data-phase="'+g+'" id="sel'+g+'" '+(!items.length?'disabled':'')+'><option value="">'+(!r&&g!=='IAC'?'Escolha a pista':items.length?'Selecionar ('+items.length+')':'Sem carta compatível')+'</option>'+items.map(({n,label,title},j)=>'<option value="'+j+'" '+(cur?.label===label&&cur.n===n?'selected':'')+'>'+esc(title||label)+'</option>').join('')+'</select></label><button title="'+(cur?.xp?'Enquadrar traçado':'Ver carta')+'" data-procopen="'+g+'" '+(!cur?'disabled':'')+'>'+icon(cur?.xp?'fit':'book')+'</button></div>'+(cur?'<small style="color:'+hue[g]+'">'+cur.detail+' · '+esc(cur.codes.join(' › ')||cur.label)+'</small>'+panel27(g)+(g==='IAC'&&cur.codes.length?'<button class="refreshProc" style="display:block;margin:8px 0" data-final25="1">⌖ Enquadrar aproximação</button>':''):'')
 }).join('')+(k==='SBJR'&&i?'<button class="refreshProc" data-study26="1">RNP 026 · Ver perfil até JR012</button>':'')+(nav26(k).options.length?'<small style="display:block;margin:6px 0">XP · X-Plane local · Ciclo '+esc(nav26(k).cycle)+' · Traçados esquemáticos</small>':'')+(r&&a[6]==='BR'?'<button class=refreshProc data-sync="'+k+'">↻ Atualizar procedimentos</button>':'')+'</section>'
}
function flightUI(el,t){
 const box21=ops.aircraft==='CUSTOM'&&!ops.alternate&&!ops.ofp?'':'<div class="fuel21">'+esc(ops.aircraft)+' · '+ops.cruise.toLocaleString('pt-BR')+' ft · '+totals21().block.toLocaleString('pt-BR')+' kg est.'+(ops.alternate?' · ALT '+esc(ops.alternate):'')+'</div>'

 el.innerHTML='<div class="row planhead"><h2 class=fill>Plano de voo</h2><button id=reverse title="Inverter rota">⇄ Inverter</button></div><div class=totals><b>'+total.toFixed(1)+' NM</b><span>'+t+'</span><label><input id=speed aria-label="Velocidade" type=number class=number min=1 max=999 value="'+speed+'"> kt</label></div>'+box21+'<div class=opsrow21><button class=open21 id=plan21>◎ Planejamento</button><button class=open21 id=briefBtn21>SimBrief</button></div>'+section(0)+section(1)+'<div class=flightactions><button class=primary id=routeAuto>Calcular por aerovias</button><button class=outline id=add>＋ Escala</button></div><p>Traçado de estudo por segmentos retos. Não reproduz curvas, vetores ou restrições.</p><details><summary>Editar e salvar plano</summary><textarea rows=3 id=textRoute>'+esc(textual(plan))+'</textarea><div class=row>'+btn('applyRoute','Aplicar')+btn('storePlan','Salvar voo')+'</div><div class=row>'+btn('load','Importar','link')+btn('reset','Limpar','link')+btn('demo','Exemplo','link')+'</div><div class=row>'+btn('airportBtn','Cartas','link')+btn('routeBrief','SimBrief','link')+'</div></details>'+pinList();
 window.Hub28?.flight();wireRoute();on('plan21',()=>openOps21());on('briefBtn21',()=>openOps21('brief'));on('add',()=>{changeEnd=-1;$('q').focus();search()});if($('chooseEnd'))on('chooseEnd',()=>chooseEndpoint(plan.length?1:0));
 on('reverse',()=>{plan.reverse();ops.legs={};ops.ofp=null;rways.reverse();routeCharts={};branches={};update()});
 on('reset',()=>{plan=[];clearSelections();update()});on('demo',()=>{plan=['SBGR','SBRJ'];clearSelections();update()});on('load',()=>$('import').click());
 $('speed').onchange=e=>{speed=Math.max(1,Math.min(999,Math.round(+e.target.value)||320));update()}
}
function clearSelections(){ops=Ops21.defaults();rways=['',''];branches={};routeCharts={}}
let changeEnd=-1;
function chooseEndpoint(i){changeEnd=i;$('q').value='';$('q').placeholder=i?'Buscar destino':'Buscar origem';$('q').focus();search()}
function cancelPick(){changeEnd=-1;$('q').placeholder='ICAO, IATA, cidade ou aeroporto'}
function focusFinal25(item){
 const points=item.points?.slice()||item.codes.map(c=>brazil.points[c])
 points.push(rw(1)?.geo?rw(1).p:loc(item.k),...geometry27.filter(f=>f.g==='IAC'&&visible27(f)).flatMap(f=>f.pts))
 boundsView(points,{padding:[Math.min(150,map.getSize().x*.22),Math.min(120,map.getSize().y*.2)],maxZoom:14})
}
function resetEnd(i,k){rways[i]='';for(let g of i?['STAR','IAC']:['SID']){delete branches[g];delete routeCharts[k+g]}}
document.addEventListener('change',e=>{
 let d=e.target.dataset;
 if(d.rw!==undefined){let i=+d.rw,k=airportEnd(i);rways[i]=e.target.value;
 for(let g of i?['STAR','IAC']:['SID'])if(!chosen(g)){delete routeCharts[k+g];delete branches[g]}
 recalc();if(rways[i])zoomRun(i);else fit()}
 if(d.phase){let g=d.phase,i=g==='SID'?0:1,k=airportEnd(i),opt=e.target.value===''?null:procedures(k,g,rways[i])[+e.target.value];
 if(opt){
  if(!rways[i])rways[i]=opt.runway
  if(opt.xp){branches[g]=opt.n;delete routeCharts[k+g]}else{branches[g]=opt.label;routeCharts[k+g]=opt.n}
 }else{delete branches[g];delete routeCharts[k+g]}
 recalc()
 const item=chosen(g)
 if(item&&g==='IAC'&&item.codes.length){
  focusFinal25(item)
  $('chips').scrollLeft=$('chips').scrollWidth
 }else fit()
 if(item&&!item.codes.length)notify('Carta vinculada. Sem traçado disponível para este procedimento.')}
});
document.addEventListener('click',async e=>{
 let d=e.target.closest('button')?.dataset;if(!d)return;
 if(d.change!==undefined)chooseEndpoint(+d.change);
 if(d.zoomrun!==undefined)zoomRun(+d.zoomrun);
 if(d.study26){
  study26=!study26
  if(study26){
   boundsView(extraProfiles26.SBJR['RNP 026'].split(' ').map(k=>brazil.points[k]),{padding:[95,95],maxZoom:14})
   notify('SBJR · Estudo até JR012. Continuação visual sem ligação de pista publicada.')
  }else fit()
  schedulePaint()
 }
 if(d.final25&&chosen('IAC')?.codes.length)focusFinal25(chosen('IAC'));
 if(d.procopen)focus26(d.procopen)
 if(d.sync){let k=d.sync;try{D.charts[k]=await desktop.chart(k);save('catalog12',D.charts);recalc();paint();notify('Procedimentos atualizados para '+k)}catch{notify('Índice indisponível. A base anterior foi mantida.')}}
 if(d.locate!==undefined){let pt=flightNodes[+d.locate];if(pt)moveView(pt.p,Math.max(10,map.getZoom()))}
});
function strip(){
 $('trail').hidden=tab!=='flight';if(tab!=='flight')return;
 let html='',done=new Set();
 function chip(k,t,meta,at=''){html+='<button class="piece" style="--tone:'+hue[t]+'" title="'+esc(meta)+'" '+at+'><span>'+esc(k)+'</span></button>'}
 function procChip(g){let cur=chosen(g);if(cur&&!done.has(g)){chip(cur.label,g,g+' · '+cur.detail,'data-procopen="'+g+'"');done.add(g)}}
 flightNodes.forEach(({key,type},i)=>{
 if(i===1&&rw(0))chip('RW '+rways[0],'rw','Decolagem','data-zoomrun="0"');
 if(i===1)procChip('SID');
 if(type==='STAR'||type==='IAC'||i===flightNodes.length-1)procChip('STAR');
 if(type==='IAC'||i===flightNodes.length-1)procChip('IAC');
 if(i===flightNodes.length-1&&i&&rw(1))chip('RW '+rways[1],'rw','Pouso','data-zoomrun="1"');
 if(i&&['fix','radio'].includes(type)){let prev=flightNodes[i-1].key,edge=airwayBetween(prev,key);if(edge)chip(edge[3],'airway','Aerovia','data-locate="'+i+'"')}
 chip(key,type,({airport:'Aeroporto',radio:'Radioauxílio',fix:'Fixo',manual:'Coordenada'})[type]||type,'data-locate="'+i+'"')
 });
 $('chips').innerHTML=html||'<small>Escolha a origem do voo</small>'
}
on('leftChip',()=>$('chips').scrollBy({left:-310,behavior:reduced()?'auto':'smooth'}));on('rightChip',()=>$('chips').scrollBy({left:310,behavior:reduced()?'auto':'smooth'}));
$('chips').onwheel=e=>{e.preventDefault();$('chips').scrollLeft+=e.deltaY||e.deltaX};
on('editPath',()=>{$('editText').value=textual(flightNodes.map(p=>p.key));$('editMsg').textContent='';$('editor').showModal();$('editText').focus()});
on('cancelEdit',()=>$('editor').close());
on('saveEdit',()=>{
 let tokens;try{tokens=expandAirways($('editText').value)}catch(e){$('editMsg').textContent=e.message;return}let p=[],coords=[];for(let k of tokens){if(k==='DCT')continue;
 if(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(k)){let a=k.split(',').map(Number);if(Math.abs(a[0])>85||Math.abs(a[1])>180)return $('editMsg').textContent='Coordenada fora dos limites.';k='P'+Date.now().toString(36).toUpperCase()+p.length;coords.push([k,...a])}
 else if(!Object.hasOwn(A,k)){let a=fixes[k]||brazil.points[k];if(!Array.isArray(a)||!/^[A-Z0-9_]{1,14}$/.test(k))return $('editMsg').textContent='Ponto não encontrado: '+k;coords.push([k,...a])}p.push(k)}
 if(p.length<2||p.length>400||[p[0],p.at(-1)].some(k=>!Object.hasOwn(A,k)||A[k][7]==='f'))return $('editMsg').textContent='Comece e termine com um aeroporto. Limite de 400 pontos.';
 loadPoints(coords);if(!valid(p))return;
 if(p.join(' ')!==flightNodes.map(x=>x.key).join(' ')){
 let left=chosen('SID')?.codes||[],right=[...(chosen('STAR')?.codes||[]),...(chosen('IAC')?.codes||[])].filter((v,i,a)=>!i||v!==a[i-1]);
 if(p[0]!==plan[0])resetEnd(0,plan[0]);else if(left.length&&p.slice(1,1+left.length).join(' ')===left.join(' '))p.splice(1,left.length);else if(left.length)delete routeCharts[p[0]+'SID'];
 if(p.at(-1)!==plan.at(-1))resetEnd(1,plan.at(-1));else if(right.length&&p.slice(-right.length-1,-1).join(' ')===right.join(' '))p.splice(p.length-1-right.length,right.length);else if(right.length){delete routeCharts[p.at(-1)+'STAR'];delete routeCharts[p.at(-1)+'IAC']}
 plan=p;update()
 }
 $('editor').close()
});

const themes={
 day:{title:'Carta clara',hint:'Contraste de dia',sea:'#cce9f0',land:'#f4f8fa',edge:'#80adb9',rivers:'#a7d9ec',state:'#bfd0da',bright:true},
 night:{title:'Carta noturna',hint:'Baixa luminosidade',sea:'#0d1d30',land:'#22364a',edge:'#53728b',rivers:'#275473',state:'#475f77'},
 relief:{title:'Relevo',hint:'Terreno · offline',sea:'#96c7df',land:'#dce7c7',edge:'#416e75',rivers:'#4386a4',state:'#826d52',bright:true},
 focus:{title:'Só rota',hint:'Menos distrações',sea:'#091820',land:'#152c34',edge:'#28515b',rivers:'#29535a',state:'#24404a'},
 road:{title:'Ruas',hint:'OpenStreetMap · online',sea:'#b1dce8',land:'#f5f1e9',edge:'#78a8b8',rivers:'#74afc3',state:'#a2a2b5',bright:true},
 sat:{title:'Satélite',hint:'NASA · online',sea:'#09233c',land:'#274937',edge:'#366581',rivers:'#4a8cba',state:'#b6cdbc'}
};
let styleId=Object.hasOwn(themes,prefs('style13'))?prefs('style13'):(light?'day':'night'),raster=null,ready13=false,paintFrame=0,rootNW,rootZoom,lastPaint=0,cam=0,targetZoom,styleSeq=0;
const osMotion=matchMedia('(prefers-reduced-motion: reduce)'),reduced=()=>prefsMotion??osMotion.matches;
let prefsMotion=prefs('reduce13');
const uiMove=(node,frames,ms=210)=>{if(node&&!reduced())node.animate(frames,{duration:ms,easing:'cubic-bezier(.22,.75,.25,1)'})};
function panelEnter(){uiMove($('content'),[{opacity:.45,transform:'translateY(6px)'},{opacity:1,transform:'none'}],185)}
function motionSettings(){
 document.body.classList.toggle('calm',reduced());
 map.options.inertia=!reduced();map.options.zoomAnimation=!reduced();map.options.fadeAnimation=!reduced();
 $('reduceMotion').checked=reduced();$('reduceMotion').disabled=false
}
function themeCard(k,v){
 const graph=k==='focus'?'':k==='road'?'<path d="M0 23L60 17L94 30L154 14M64 0L55 59M90 0L112 60" stroke="#fff" stroke-width="5"/><path d="M0 23L60 17L94 30L154 14M64 0L55 59M90 0L112 60" stroke="#d8994e" stroke-width="2"/>':k==='sat'||k==='relief'?'<path fill="'+(k==='sat'?'#5a6a32':'#a8bd78')+'" d="M0 0H124L90 22L71 14L36 47L0 37Z"/><path fill="'+(k==='sat'?'#817549':'#cfb280')+'" d="M8 0H85L42 32L34 19L21 29Z"/><path d="M10 22L49 3L76 18L132 1M18 35L53 16L67 24L124 11" stroke="#fff" opacity=".36"/>':'<path d="M0 6L146 52M16 55L72 2M105 0L100 59M0 44L140 14" stroke="'+v.edge+'"/>';
 return '<button class="styleCard" data-mapstyle="'+k+'" aria-pressed="'+(styleId===k)+'"><svg viewBox="0 0 148 58" preserveAspectRatio="none"><rect width="148" height="58" fill="'+v.sea+'"/><path fill="'+v.land+'" d="M0 0H148V15L119 20L84 43L61 39L49 58H0Z"/><g fill="none">'+graph+'</g><path d="M20 42L65 24L119 14" stroke="'+(v.bright?'#7051cd':'#c2a6ff')+'" fill="none" stroke-width="3"/><g stroke="white" stroke-width="1.3" fill="#148d8c"><circle cx="20" cy="42" r="4"/><circle cx="119" cy="14" r="4"/></g></svg><b>'+v.title+'</b><small>'+v.hint+'</small></button>'
}
function modeLabel(){
 $('styleText').textContent=themes[styleId].title;
 $('theme').title=light?'Alternar para carta noturna':'Alternar para carta clara';
 $('theme').innerHTML=icon(light?'moon':'sun');
 $('styleList').querySelectorAll('[data-mapstyle]').forEach(n=>n.setAttribute('aria-pressed',n.dataset.mapstyle===styleId));
 $('ifrMode').disabled=styleId==='focus';$('ifrMode').hidden=styleId==='focus';
 $('credit').innerHTML=styleId==='road'?'<a href="https://www.openstreetmap.org/copyright" target="_blank">© OpenStreetMap contributors</a>':styleId==='sat'?'<a href="https://earthdata.nasa.gov/" target="_blank">NASA GIBS · Blue Marble</a>':styleId==='relief'?'<a href="https://www.naturalearthdata.com/" target="_blank">Relevo · Natural Earth</a>':'';
 $('credit').hidden=!$('credit').innerHTML
}
function useStyle(k,store=true){
 if(!Object.hasOwn(themes,k))return;
 let seq=++styleSeq,v=themes[k],prior=raster;styleId=k;raster=null;light=!!v.bright;
 if(store)save('style13',k);
 document.body.classList.toggle('day',light);document.body.dataset.basemap=k;
 $('map').style.backgroundColor=v.sea;
 let tile={relief:'topo/{z}-{x}-{y}.webp',road:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',sat:'https://gibs.earthdata.nasa.gov/wmts/epsg3857/best/BlueMarble_ShadedRelief/default/GoogleMapsCompatible_Level8/{z}/{y}/{x}.jpeg'}[k];
 if(prior)prior.remove();
 terrain.setStyle({fillColor:v.land,fillOpacity:1,color:v.edge,weight:1.1});
 water.setStyle({color:v.rivers,weight:1.3});
 states.setStyle({color:v.state,opacity:k==='focus'?.28:.72});
 international.setStyle({color:v.edge,opacity:k==='focus'?.46:1});
 if(k==='focus'||k==='road'||!layers[2])water.remove();else if(!map.hasLayer(water))water.addTo(map);
 if(tile&&!active20){
  const opts={minZoom:2,maxZoom:19,noWrap:true,keepBuffer:2,updateWhenIdle:true,updateWhenZooming:false,opacity:1,pane:'base13',className:'texture13'};
  if(k==='relief')Object.assign(opts,{tileSize:1024,zoomOffset:-2,maxNativeZoom:5});
  if(k==='sat')opts.maxNativeZoom=8;
  let loaded=0,bad=0;const t=raster=L.tileLayer(tile,opts);
  t.on('loading',()=>{loaded=bad=0});
  t.on('tileload',()=>loaded++);t.on('tileerror',()=>bad++);
  t.on('load',()=>{if(seq!==styleSeq||!bad)return;if(!loaded){useStyle(k==='sat'?'night':'day',false);notify('Esta base não carregou. Mostrando a carta local.')}else notify('Alguns trechos estão na base local.')});
  t.addTo(map)
 }
 for(let s of segments)if(!s.phase)s.color=light?'#5549bf':'#c09cff';
 modeLabel();refresh20();paint();
 if(store)uiMove($('map'),[{opacity:.72},{opacity:1}],260)
}
function menuToggle(id){
 let menu=$(id),open=menu.hidden;
 $('options').hidden=true;$('styles13').hidden=true;
 if(open){menu.hidden=false;uiMove(menu,[{opacity:.2,transform:'translateY(-7px) scale(.98)'},{opacity:1,transform:'none'}])}
 $('stylesButton').setAttribute('aria-expanded',!$('styles13').hidden)
}
function initStyles(){
 map.createPane('base13');const pane=map.getPane('base13');pane.style.zIndex=350;pane.style.pointerEvents='none';
 $('styleList').innerHTML=Object.entries(themes).map(([k,v])=>themeCard(k,v)).join('');
 $('styleList').onclick=e=>{let k=e.target.closest('[data-mapstyle]')?.dataset.mapstyle;if(k){useStyle(k);menuToggle('styles13')}};
 on('stylesButton',()=>menuToggle('styles13'));on('hideStyles',()=>menuToggle('styles13'));
 on('layers',()=>menuToggle('options'));on('theme',()=>useStyle(light?'night':'day'));
 $('reduceMotion').onchange=e=>{prefsMotion=e.target.checked;save('reduce13',prefsMotion);motionSettings()};
 osMotion.addEventListener('change',motionSettings);motionSettings();
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#styles13,#options,#controls')){$('styles13').hidden=true;$('options').hidden=true;$('stylesButton').setAttribute('aria-expanded','false')}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){$('styles13').hidden=true;$('options').hidden=true;$('stylesButton').setAttribute('aria-expanded','false')}});
 useStyle(styleId,false);
}
function schedulePaint(){
 if(!paintFrame)paintFrame=requestAnimationFrame(()=>{paintFrame=0;paint()})
}
function followCanvas(){
 if(!rootNW)return;
 let sc=map.getZoomScale(map.getZoom(),rootZoom);
 L.DomUtil.setTransform(overlay,map.latLngToLayerPoint(rootNW),sc);
 if((sc>1.6||sc<.68)&&performance.now()-lastPaint>95)schedulePaint()
}
function haltCamera(){if(!cam)return;cancelAnimationFrame(cam);cam=0;targetZoom=null;map._moveEnd(true)}
function moveView(center,z,duration=520,at=null){
 if(active20){let p=L.latLng(center);gpu.easeTo({center:[p.lng,p.lat],zoom:z-1,duration:reduced()?0:duration});return}
 commitWheel();
 if(!ready13||reduced()){haltCamera();map.setView(center,z,{animate:false});return}
 if(cam)cancelAnimationFrame(cam);else{map.stop();map._moveStart(true,false)}
 z=Math.max(2,Math.min(19,z));targetZoom=z;
 let start=map.getCenter(),z0=map.getZoom(),t0=performance.now(),from=map.project(start,z0),dest=map.project(center,z0),size=map.getSize(),anchor=at&&map.containerPointToLatLng(at);
 const far=!at&&from.distanceTo(dest)>Math.max(size.x,size.y)*1.3;
 if(far){cam=0;targetZoom=null;map._moveEnd(true);map.flyTo(center,z,{duration:.78});return}
 const step=t=>{
 let f=Math.min(1,Math.max(0,(t-t0)/duration)),ease=1-(1-f)**3,nz=z0+(z-z0)*ease;
 let c=at?map.unproject(map.project(anchor,nz).subtract(at.subtract(size.divideBy(2))),nz):map.unproject(from.add(dest.subtract(from).multiplyBy(ease)),z0);
 map._move(c,nz,{flyTo:true});
 if(f<1)cam=requestAnimationFrame(step);else{cam=0;targetZoom=null;map._moveEnd(true)}
 };
 cam=requestAnimationFrame(step)
}
let wheelFrame=0,wheelAnchor,wheelZoom,wheelTime
function commitWheel(){
 if(!wheelFrame)return
 cancelAnimationFrame(wheelFrame);wheelFrame=0
 const pane=map.getPane('mapPane')
 pane.style.scale='';pane.style.transformOrigin=''
 map.setZoomAround(wheelAnchor,wheelZoom,{animate:false})
 targetZoom=null
}
function zoomRelative(delta,at){
 if(active20){gpu.zoomTo(gpu.getZoom()+delta,{duration:reduced()?0:300});return}
 if(cam)haltCamera()
 if(reduced()){map.setZoomAround(at,map.getZoom()+delta,{animate:false});return}
 if(!wheelFrame){
 map._stop()
 wheelAnchor=at;wheelZoom=map.getZoom();wheelTime=performance.now()
 const pane=map.getPane('mapPane'),p=at
 pane.style.transformOrigin=p.x+'px '+p.y+'px'
 const step=t=>{
 const dt=Math.min(45,Math.max(1,t-wheelTime));wheelTime=t
 wheelZoom+=(targetZoom-wheelZoom)*(1-Math.exp(-dt/92))
 pane.style.scale=String(2**(wheelZoom-map.getZoom()))
 if(Math.abs(targetZoom-wheelZoom)<.012){wheelZoom=targetZoom;commitWheel();return}
 if(Math.abs(wheelZoom-map.getZoom())>1.1){
 const dest=targetZoom;commitWheel();zoomRelative(dest-map.getZoom(),wheelAnchor);return
 }
 wheelFrame=requestAnimationFrame(step)
 }
 wheelFrame=requestAnimationFrame(step)
 }
 targetZoom=Math.max(2,Math.min(19,(targetZoom??wheelZoom)+delta))
}

function boundsView(points,opts){
 if(active20){let bounds=new maplibregl.LngLatBounds();for(let p of points)bounds.extend([p[1],p[0]]);let [x,y]=opts.padding;gpu.fitBounds(bounds,{padding:{top:y,bottom:y,left:x,right:x},bearing:gpu.getBearing(),maxZoom:opts.maxZoom-1,duration:reduced()?0:620});return}
 let box=L.latLngBounds(points),pad=L.point(opts.padding),z=Math.min(opts.maxZoom,map.getBoundsZoom(box,false,pad.multiplyBy(2)));
 let center=map.unproject(map.project(box.getNorthEast(),z).add(map.project(box.getSouthWest(),z)).divideBy(2),z);
 moveView(center,z,640)
}
function initMotion(){
 overlay.style.transformOrigin='0 0';
 map.on('zoom',followCanvas);
 map.on('zoomanim',e=>{if(rootNW)L.DomUtil.setTransform(overlay,map._latLngToNewLayerPoint(rootNW,e.zoom,e.center),map.getZoomScale(e.zoom,rootZoom))});
 map.on('moveend resize viewreset',schedulePaint);
 const area=$('map');map.on('dragstart',()=>{area.style.cursor='grabbing'});map.on('dragend',()=>{area.style.cursor=''})
 area.addEventListener('pointerdown',()=>{commitWheel();haltCamera()},{capture:true});
 area.addEventListener('wheel',e=>{
 if(e.target.closest('.leaflet-popup,.leaflet-control'))return;
 e.preventDefault();let dy=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?300:1);if(!dy)return;
 zoomRelative(-Math.sign(dy)*Math.min(.85,Math.abs(dy)/145),map.mouseEventToContainerPoint(e))
 },{passive:false});
 on('plus',()=>zoomRelative(1,map.getSize().divideBy(2)));on('minus',()=>zoomRelative(-1,map.getSize().divideBy(2)));
}

initStyles();initMotion();
$('side').hidden=small();window.onresize=()=>{$('side').hidden=small();map.invalidateSize();schedulePaint()};update();ready13=true;
document.getElementById('closeAbout').onclick=()=>document.getElementById('info').close();
function airwayBetween(a,b){
 let match=airways.filter(x=>(x[5]===a&&x[6]===b&&x[4]!=='B')||(x[5]===b&&x[6]===a&&x[4]!=='F'));
 return match.find(x=>x[2]===wayMode)||match[0]
}
function textual(seq){
 let tokens=[];
 seq.forEach((k,i)=>{let e=i&&airwayBetween(seq[i-1],k);if(e)tokens.push(e[3]);tokens.push(k)});
 return tokens.join(' ')
}
function expandAirways(str){
 let ts=str.toUpperCase().trim().split(/\s+/).filter(x=>x!=='DCT'),out=[];
 for(let i=0;i<ts.length;i++){
 let name=ts[i],a=ts[i-1],b=ts[i+1],edges=airways.filter(x=>x[3]===name);
 if(!a||!b||!edges.length){out.push(name);continue}
 let queue=[[a]],seen=new Set([a]),found;
 while(queue.length){
 let path=queue.shift(),k=path.at(-1);if(k===b){found=path;break}
 for(let edge of edges){let v=k===edge[5]&&edge[4]!=='B'?edge[6]:k===edge[6]&&edge[4]!=='F'?edge[5]:null;if(v&&!seen.has(v)){seen.add(v);queue.push([...path,v])}}
 }
 if(!found)throw Error('Confira a direção e os pontos de '+name+' entre '+a+' e '+b+'.');
 out.push(...found.slice(1,-1))
 }
 return out
}

document.addEventListener('click',e=>{let k=e.target.dataset.ground;if(k&&A[k]){map.closePopup();close20();moveView(loc(k),15.3)}})


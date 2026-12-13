const {app,BrowserWindow,ipcMain,shell,session}=require('electron'),fs=require('fs'),path=require('path'),{DatabaseSync}=require('node:sqlite'),S=require('node-simconnect');


app.setName('Atlas Flight')
app.setAppUserModelId('Atlas.Flight')
let services21
let win,db,local,connection,generation=0,cache=new Map();
function send(k,v){if(win&&!win.isDestroyed())win.webContents.send(k,v)}
function disconnect(){generation++;connection?.close();connection=null}
async function get(u,ms=13000){let r=await fetch(u,{redirect:'error',headers:{'User-Agent':'AtlasFlight/1.0 personal desktop'},signal:AbortSignal.timeout(ms)});if(!r.ok)throw Error('HTTP '+r.status);return r.status===204?[]:r.json()}
async function sim(mode){
disconnect();let gen=generation;if(!mode)return;
let status=m=>{if(gen===generation)send('status',m)},pos=a=>{if(gen===generation&&a.every(Number.isFinite)&&Math.abs(a[0])<=90&&Math.abs(a[1])<=180){services21?.sample(a);send('pos',a)}};
status('Conectando…');
try{
if(mode==='udp'){connection=require('./xplane21.cjs').connect(pos,status);return}
if(mode==='xp'){
const base='http://127.0.0.1:8086/api/v1/datarefs',names=['latitude','longitude','psi','elevation','groundspeed'].map(n=>'sim/flightmodel/position/'+n),refs=(await get(base+'?'+names.map(n=>'filter[name]='+n).join('&'),3000)).data,ids=names.map(n=>refs.find(r=>r.name===n).id);
while(gen===generation){let a=await Promise.all(ids.map(async id=>(await get(base+'/'+Number(id)+'/value',2500)).data));a[3]*=3.28084;a[4]*=1.943844;pos(a);await new Promise(r=>setTimeout(r,950))}
}else if(mode==='ms'){
let {handle:h}=await S.open('Atlas Flight',S.Protocol.FSX_SP2);
if(gen!==generation)return h.close();connection=h;
for(let name of ['close','error','quit','exception'])h.on(name,()=>status('SimConnect sem dados. Reconecte com um voo aberto.'));
for(let [v,u] of [['PLANE LATITUDE','degrees'],['PLANE LONGITUDE','degrees'],['PLANE HEADING DEGREES TRUE','degrees'],['PLANE ALTITUDE','feet'],['GROUND VELOCITY','knots']])h.addToDataDefinition(1,v,u,S.SimConnectDataType.FLOAT64);
h.on('simObjectData',m=>{if(m.requestID===1)pos(Array.from({length:5},()=>m.data.readFloat64()))});h.requestDataOnSimObject(1,1,0,S.SimConnectPeriod.SECOND)
}
}catch{status('Sem conexão. Abra um voo e tente novamente.')}
}
const services={gairmet:'https://aviationweather.gov/api/data/gairmet?format=geojson',vatsim:'https://data.vatsim.net/v3/vatsim-data.json',ivao:'https://api.ivao.aero/v2/tracker/whazzup',sig:'https://aviationweather.gov/api/data/isigmet?format=geojson',radar:'https://api.rainviewer.com/public/weather-maps.json'};
async function online(k,id=''){
if(!/^[A-Za-z0-9_-]{0,32}$/.test(id))throw Error('id');
if(k==='surface')return require('./surface.cjs').load(db,local,id);
if(k==='surfaceWx'){
 const rec=db.prepare('select info from airports where code=?').get(id)
 if(!rec)throw Error()
 const [lat,lon]=JSON.parse(rec.info)
 return (await get('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=cloud_cover,precipitation,wind_speed_10m,wind_direction_10m&wind_speed_unit=kn')).current
}
let key=k+id,old=cache.get(key);if(k!=='brief'&&old&&Date.now()-old.t<30000)return old.data;
let wind='';
if(k==='wind'){let [x,y]=JSON.parse(db.prepare('select info from airports where code=?').get(id).info);wind='https://api.open-meteo.com/v1/forecast?latitude='+x+'&longitude='+y+'&hourly='+[850,700,500,300,250].flatMap(n=>['wind_speed_'+n+'hPa','wind_direction_'+n+'hPa']).join(',')+'&wind_speed_unit=kn&forecast_hours=1'}
let u=wind||Object.hasOwn(services,k)?wind||services[k]:['metar','taf'].includes(k)?'https://aviationweather.gov/api/data/'+k+'?ids='+id+'&format=json':k==='brief'?'https://www.simbrief.com/api/xml.fetcher.php?'+(/^\d+$/.test(id)?'userid':'username')+'='+id+'&json=1':null;
if(!u)throw Error('Serviço indisponível');let j=await get(u),data=j;
if(['vatsim','ivao'].includes(k)){
let c=j.clients||j;data={time:j.updatedAt||j.general?.update_timestamp,pilots:c.pilots.map(p=>{let t=p.lastTrack||p;return [p.callsign,t.latitude,t.longitude,t.heading,t.altitude,t.groundSpeed??t.groundspeed]}),atc:(c.atcs||c.controllers).map(a=>[a.callsign,a.atcSession?.frequency||a.frequency])}
}
if(k==='brief'){
 if(!j?.origin?.icao_code||!j.destination?.icao_code)throw Error('Sem plano')
 return Object.fromEntries(['origin','destination','alternate','params','general','aircraft','navlog','fuel','times','weights'].map(key=>[key,j[key]]))
}
cache.set(key,{t:Date.now(),data});return data
}
app.whenReady().then(()=>{
db=new DatabaseSync(path.join(__dirname,'geografia.db'),{readOnly:true});local=new DatabaseSync(path.join(app.getPath('userData'),'atlas.db'));local.exec('CREATE TABLE IF NOT EXISTS prefs(k TEXT PRIMARY KEY,v TEXT)');
ipcMain.on('read',(e,k,id)=>{let result=null;
if(k==='monitors')result=require('electron').screen.getAllDisplays().map(d=>({id:d.id,label:d.label}))
if(k==='glWorker')result=fs.readFileSync(path.join(__dirname,'maplibre-gl-csp-worker.js'),'utf8');
if(k==='air')result=Object.fromEntries(db.prepare('select code,info from airports').all().map(r=>[r.code,JSON.parse(r.info)]));
if(k==='radio')result=db.prepare('select * from radio').all().map(r=>[r.id,r.lat,r.lon,...JSON.parse(r.info)]);
if(k==='procedures26'&&typeof id==='string'&&/^[A-Z0-9]{4}$/.test(id)){
 const rec=db.prepare('select info from airports where code=?').get(id)
 if(rec)result=require('./xp26.cjs').read(id,JSON.parse(rec.info).slice(0,2),'auto')
}
if(k==='airport')result=db.prepare('select * from airports where code=?').get(id)||null;
if(k==='prefs')result=local.prepare('select v from prefs where k=?').get(id)?.v||null;
e.returnValue=result;
});
ipcMain.on('display28',(e,id)=>{
 if(id==='full')return win.setFullScreen(!win.isFullScreen())
 const target=require('electron').screen.getAllDisplays().find(d=>d.id===id)
 if(target){win.unmaximize();win.setBounds(target.workArea)}
})
ipcMain.on('save',(e,k,v)=>{if(typeof v==='string'&&v.length<40000000)local.prepare('insert or replace into prefs values(?,?)').run(k,v)});
ipcMain.handle('chart',(_,k,g,n)=>(/^(K|PA|PH|PG|TJ|TI)/.test(k)?require('./faa.cjs'):require('./charts.cjs'))(k,g,n));require('./airac32.cjs').install(ipcMain,local);ipcMain.handle('online',(_,k,id)=>online(k,id));ipcMain.on('sim',(_,mode)=>sim(mode));
session.defaultSession.setPermissionRequestHandler((wc,p,cb)=>cb(false));
win=new BrowserWindow({width:1450,height:900,minWidth:990,minHeight:680,show:false,backgroundColor:'#111828',icon:path.join(__dirname,'atlas.ico'),autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'preload.cjs'),sandbox:true,contextIsolation:true,nodeIntegration:false}});
win.webContents.setUserAgent(win.webContents.getUserAgent()+' AtlasFlight/2.1.0 (Windows desktop flight simulator)');win.removeMenu();win.webContents.setWindowOpenHandler(({url})=>{if(/^https:\/\/(aisweb\.decea\.mil\.br|www\.naturalearthdata\.com|ourairports\.com|leafletjs\.com|github\.com|www\.rainviewer\.com|aviationweather\.gov|open-meteo\.com|earthdata\.nasa\.gov|www\.openstreetmap\.org|www\.simbrief\.com)\//.test(url))shell.openExternal(url);return {action:'deny'}});
win.webContents.on('will-navigate',e=>e.preventDefault());win.once('ready-to-show',()=>win.show());services21=require('./local21.cjs').install({ipcMain,app,local,db});require('./updater.cjs').register({app,ipcMain,win});win.loadFile('index.html')
});app.on('window-all-closed',()=>{disconnect();app.quit()})

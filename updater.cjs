const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const {pipeline}=require('node:stream/promises')
const repo='giovannialm/atlas-flight'
const stable=/^(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})\.(0|[1-9]\d{0,7})$/
function release(data,current){
 const version=String(data.tag_name||'').replace(/^v/,'')
 if(!stable.test(version)||!stable.test(current)||data.draft||data.prerelease)return {current}
 const cmp=version.split('.').map((n,i)=>Number(n)-Number(current.split('.')[i])).find(n=>n)
 if(!cmp||cmp<0)return {current}
 const name='Atlas-Flight-Setup-'+version+'-x64.exe'
 const url='https://github.com/'+repo+'/releases/download/'+data.tag_name+'/'+name
 const asset=data.assets?.find(a=>a.name===name&&a.browser_download_url===url&&a.state==='uploaded')
 const safe=asset&&/^sha256:[a-f0-9]{64}$/.test(asset.digest)&&Number.isSafeInteger(asset.size)&&asset.size>0&&asset.size<=512*1024*1024
 return {version,current,title:String(data.name||'').slice(0,180),notes:String(data.body||'Sem notas para esta versão.').slice(0,32000),page:url.slice(0,url.lastIndexOf('/')).replace('/download/','/tag/'),...(safe?{name,url,size:asset.size,hash:asset.digest.slice(7)}:{})}
}
async function check(current){
 const response=await fetch('https://api.github.com/repos/'+repo+'/releases/latest',{headers:{'User-Agent':'AtlasFlight/'+current,Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(15000),redirect:'error'})
 if(!response.ok)throw Error('HTTP '+response.status)
 return release(await response.json(),current)
}
async function verify(file,r){
 const h=crypto.createHash('sha256')
 let n=0
 for await(const chunk of fs.createReadStream(file)){n+=chunk.length;h.update(chunk)}
 if(n!==r.size||h.digest('hex')!==r.hash)throw Error('integrity')
}
async function download(r,dir,progress,signal,request=fetch){
 if(!r.hash)throw Error('missing')
 const file=path.join(dir,r.name)
 let url=r.url,response
 for(let i=0;i<4;i++){
  const u=new URL(url)
  if(u.protocol!=='https:'||u.port||u.username||u.password||!['github.com','release-assets.githubusercontent.com','objects.githubusercontent.com'].includes(u.hostname))throw Error('origin')
  response=await request(url,{redirect:'manual',signal,headers:{'User-Agent':'AtlasFlight','Accept-Encoding':'identity'}})
  if(response.status===200)break
  await response.body?.cancel()
  if(![301,302,303,307,308].includes(response.status)||!response.headers.get('location'))throw Error('download')
  url=new URL(response.headers.get('location'),url).href
 }
 if(response.status!==200)throw Error('redirect')
 let n=0,last=0
 await pipeline(response.body,async function*(source){
  for await(const chunk of source){
   n+=chunk.length
   if(n>r.size)throw Error('integrity')
   if(Date.now()-last>120){progress(n);last=Date.now()}
   yield chunk
  }
 },fs.createWriteStream(file,{flags:'wx'}),{signal})
 await verify(file,r);signal.throwIfAborted();progress(n);return file
}
function register({app,ipcMain,win}){
 const current=app.getVersion()
 let offer,controller,ready,busy=false
 const base=path.join(app.getPath('userData'),'updates16')
 fs.promises.readdir(base,{withFileTypes:true}).then(entries=>Promise.all(entries.filter(e=>e.isDirectory()&&/^atlas-[a-zA-Z0-9]{6}$/.test(e.name)).map(async e=>{
 const dir=path.join(base,e.name)
 for(const name of await fs.promises.readdir(dir))if(/^Atlas-Flight-Setup-\d+\.\d+\.\d+-x64\.exe$/.test(name))await fs.promises.unlink(path.join(dir,name))
 await fs.promises.rmdir(dir)
 }))).catch(()=>{})
 ipcMain.handle('atlas-update',async(e,action)=>{
  if(e.sender!==win.webContents||e.senderFrame!==win.webContents.mainFrame)return
  if(action==='cancel'){controller?.abort();return}
  if(busy)return {error:'busy'}
  busy=true
  try{
   if(action==='check'){
    offer=await check(current)
    if(ready?.hash!==offer.hash)ready=null
    return {...offer,ready:!!ready}
   }
   if(action==='download'&&offer?.hash){
    controller=new AbortController()
    const signal=AbortSignal.any([controller.signal,AbortSignal.timeout(900000)])
    await fs.promises.mkdir(base,{recursive:true})
    const dir=await fs.promises.mkdtemp(path.join(base,'atlas-'))
    try{
     const file=await download(offer,dir,n=>{if(!win.isDestroyed())win.webContents.send('update-progress',n)},signal)
     ready={file,hash:offer.hash}
     return {ready:true}
    }catch(err){await fs.promises.unlink(path.join(dir,offer.name)).catch(()=>{});await fs.promises.rmdir(dir).catch(()=>{});throw err}
   }
   if(action==='install'&&ready&&offer?.hash===ready.hash){
    await verify(ready.file,offer)
    if(path.basename(process.execPath).toLowerCase()!=='atlasflight.exe')throw Error('runtime')
    const child=require('node:child_process').spawn(ready.file,['/D='+path.dirname(process.execPath)],{detached:true,stdio:'ignore',windowsVerbatimArguments:true})
    await new Promise((resolve,reject)=>{child.once('error',reject);child.once('spawn',resolve)})
    child.unref();setTimeout(()=>app.quit(),150);return {opening:true}
   }
   return {error:'invalid'}
  }catch(err){
   if(action==='install')ready=null
   return {current,error:controller?.signal.aborted?'cancelled':err.message==='integrity'?'integrity':action}
  }finally{busy=false;controller=null}
 })
 app.on('before-quit',()=>controller?.abort())
}
module.exports={register,release,check,download,verify}

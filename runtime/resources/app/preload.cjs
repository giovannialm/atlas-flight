const {contextBridge,ipcRenderer:i}=require('electron');
contextBridge.exposeInMainWorld('desktop',{chart:(k,g,n)=>i.invoke('chart',k,g,n),read:(k,id)=>i.sendSync('read',k,id),save:(k,v)=>i.send('save',k,v),online:(k,id)=>i.invoke('online',k,id),sim:m=>i.send('sim',m),listen:(k,f)=>{if(['status','pos'].includes(k))i.on(k,(_,v)=>f(v))}})

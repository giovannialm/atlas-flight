;(()=>{
 const el=id=>document.getElementById(id)
 const panel=el('update16'),main=el('action16'),close=el('close16'),bar=el('bar16'),status=el('status16'),manual=el('manual16')
 if(!window.desktop?.update){manual.hidden=true;return}
 let state='',offer,checking=false
 const mb=n=>(n/1048576).toLocaleString('pt-BR',{maximumFractionDigits:1})+' MB'
 function set(next,message,button){
  state=next;status.textContent=message;main.hidden=!button;main.textContent=button||''
  bar.hidden=next!=='downloading';close.textContent=next==='downloading'?'Cancelar download':next==='ready'?'Mais tarde':'Fechar'
  close.disabled=next==='installing'
 }
 function show(){if(!panel.open)panel.showModal()}
 function present(){
  el('heading16').textContent=offer.version?'Atlas Flight '+offer.version:'Atlas atualizado'
  el('version16').textContent='Versão instalada · '+offer.current
  el('notes16').hidden=!offer.version
  el('notes16').textContent=(offer.notes||'').replace(/^#{1,5}\s+/gm,'').replace(/\*\*|\x60/g,'').replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g,'$1')
  el('page16').hidden=!offer.page
  if(offer.page)el('page16').href=offer.page
  if(!offer.version)set('latest','Você já usa a versão estável mais recente.')
  else if(offer.ready)set('ready','Arquivo verificado. Salve suas edições. O Atlas será fechado e o assistente de instalação será aberto.','Fechar e instalar')
  else if(!offer.hash)set('unavailable','Esta versão ainda não tem instalador x64 com SHA-256 disponível.','Verificar de novo')
  else set('available','Windows x64 · '+mb(offer.size)+' · Instalador sem assinatura digital.','Baixar atualização')
 }
 async function check(user){
  if(checking)return
  checking=true;manual.disabled=true
  if(user){el('heading16').textContent='Atualizações';el('notes16').hidden=el('page16').hidden=true;set('checking','Consultando o GitHub…');show()}
  try{
   offer=await desktop.update('check')
   if(!offer||offer.error)throw Error()
   present()
   if(offer.version&&!user)show()
  }catch{set('retry','Não foi possível consultar o GitHub. Verifique a conexão e tente novamente.','Tentar novamente')}
  finally{checking=false;manual.disabled=false}
 }
 desktop.listen('update-progress',n=>{
  if(state==='downloading'){bar.value=n;status.textContent=n===offer.size?'Conferindo SHA-256…':mb(n)+' de '+mb(offer.size)+' · '+Math.floor(n*100/offer.size)+'%'}
 })
 main.onclick=async()=>{
  if(state==='retry'||state==='unavailable')return check(true)
  const install=state==='ready'
  if(install)set('installing','Verificando o arquivo e abrindo o instalador…')
  else{bar.max=offer.size;bar.value=0;set('downloading','Iniciando download…')}
  let result
  try{result=await desktop.update(install?'install':'download')}catch{}
  if(result?.opening)return
  if(result?.ready){offer.ready=true;present();return}
  offer.ready=false
  if(result?.error==='cancelled'){panel.close();return}
  set('retry',result?.error==='integrity'?'O arquivo não corresponde ao SHA-256 publicado. Instalação bloqueada.':install?'Não foi possível abrir o instalador.':'Download interrompido. Verifique a conexão e o espaço em disco.','Verificar novamente')
 }
 close.onclick=()=>{if(state==='downloading')desktop.update('cancel');else if(state!=='installing')panel.close()}
 panel.oncancel=e=>{e.preventDefault();close.click()}
 manual.onclick=()=>check(true)
 window.addEventListener('load',()=>setTimeout(()=>{if(!panel.open&&!state)check(false)},1700))
})()

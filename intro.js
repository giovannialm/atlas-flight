window.addEventListener('load',()=>{
 const intro=document.getElementById('intro15')
 setTimeout(()=>{intro.classList.add('done');intro.querySelector('span').textContent='Mapa pronto'
 setTimeout(()=>{intro.style.opacity='0';intro.style.pointerEvents='none';setTimeout(()=>intro.remove(),300)},160)
 },matchMedia('(prefers-reduced-motion: reduce)').matches?100:1180)
})
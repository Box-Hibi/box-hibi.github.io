const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const nav=$('#nav'),menu=$('#menu'),modal=$('#modal')
function menuState(open){
 nav.classList.toggle('open',open)
 menu.setAttribute('aria-expanded',open)
 menu.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú')
}
menu.onclick=()=>menuState(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuState(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menuState(false)})
const watch=new IntersectionObserver(list=>{for(const x of list)if(x.isIntersecting){
 all('nav a').forEach(a=>a.hash==='#'+x.target.id?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'))
}},{rootMargin:'-20% 0px -50% 0px'})
all('main>section').forEach(el=>watch.observe(el))
all('[data-tint]').forEach(btn=>btn.onclick=()=>{
 document.body.dataset.theme=btn.dataset.tint
 all('[data-tint]').forEach(x=>x.setAttribute('aria-pressed',btn===x))
})
const features=[$('#desc').textContent,'Sigue el verso que suena en el reproductor. Las letras sincronizadas se iluminan al ritmo de la canción cuando están disponibles.','Mueve la burbuja flotante a un lado de la pantalla. Cambia de canción y ajusta el volumen de Nextbox sin salir de la partida.','Guarda las canciones disponibles para descarga y encuéntralas en un solo lugar. Escúchalas sin gastar datos móviles.']
let selected=0
function slide(n){
 selected=(n+features.length)%features.length
 all('[data-slide]').forEach((b,i)=>b.setAttribute('aria-pressed',i===selected))
 all('.slide').forEach((b,i)=>b.hidden=i!==selected)
 $('#desc').textContent=features[selected]
 $('#count').textContent='0'+(selected+1)+' / 04'
}
all('[data-slide]').forEach((b,i)=>b.onclick=()=>slide(i))
$('#prev').onclick=()=>slide(selected-1)
$('#forward').onclick=()=>slide(selected+1)
let startX
$('#slides').addEventListener('touchstart',e=>startX=e.touches[0].clientX,{passive:true})
$('#slides').addEventListener('touchend',e=>{
 let offset=e.changedTouches[0].clientX-startX
 if(Math.abs(offset)>38)slide(selected+(offset<0?1:-1))
},{passive:true})
$('#funciones').addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
 slide(selected+(e.key==='ArrowRight'?1:-1))
 if(e.target.matches('[data-slide]'))all('[data-slide]')[selected].focus()
 }
})
$('#pair').onclick=()=>{
 $('#label').textContent='Nextbox Connect'
 $('#title').textContent='Vincula tu teléfono'
 $('#body').innerHTML='<ol><li>Conecta el teléfono y la PC a la misma red local.</li><li>En Windows, abre <b>Ajustes → Nextbox Connect</b> y pulsa <b>Vincular teléfono</b>.</li><li>En Android abre Nextbox Connect. Escanea el QR o elige tu PC y escribe el código de seis dígitos.</li><li>Confirma la solicitud en Windows y elige la PC como salida de audio en tu teléfono.</li></ol>'
 modal.showModal()
}
$('#close').onclick=$('#done').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}

// Only target the official package when both editions are installed.
if (/Android/i.test(navigator.userAgent)) {
 const openApp = $('#openNextbox')
 openApp.href = 'intent://launch#Intent;scheme=nextbox;package=io.github.boxhibi.nyxbox;S.browser_fallback_url=' +
  encodeURIComponent('https://box-hibi.github.io/android/#ediciones') + ';end'
 openApp.querySelector('span').textContent = 'Abrir Nextbox'
}
function revealEditions() {
 if (location.hash === '#ediciones') $('#ediciones').open = true
}
window.addEventListener('hashchange', revealEditions)
revealEditions()

// Keep downloads independent of JavaScript and of the version badge.
fetch('/news/feed.json',{cache:'no-cache'})
 .then(response=>response.ok?response.json():null)
 .then(feed=>{
  const version=feed?.release?.version, badge=$('#androidVersion')
  if(badge&&typeof version==='string'&&/^\d+\.\d+\.\d+$/.test(version))badge.textContent='Nextbox '+version
 }).catch(()=>{})

(()=>{
 const box=document.querySelector('.bay');
 if(!box)return;
 const v=box.querySelector('video'), b=box.querySelector('button'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
 if(!v.canPlayType('video/mp4'))return;
 let visible=false,auto=!reduce.matches&&!navigator.connection?.saveData;
 v.muted=true;
 function label(){
  b.classList.toggle('playing',!v.paused);
  b.setAttribute('aria-label',v.paused?b.dataset.play:b.dataset.pause);
 }
 function sync(){
  if(!visible||document.hidden||!auto){v.pause();return}
  if(!v.hasAttribute('src'))v.src=v.dataset.src;
  v.play().catch(label);
 }
 b.onclick=()=>{auto=v.paused;visible=true;sync()};
 v.onplay=v.onpause=label;
 v.onerror=()=>{v.hidden=true;b.hidden=true};
 label();b.hidden=false;
 document.addEventListener('visibilitychange',sync);
 reduce.onchange=()=>{if(reduce.matches){auto=false;sync()}};
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()},{threshold:0.05}).observe(box);
 else{visible=true;sync()}
})();

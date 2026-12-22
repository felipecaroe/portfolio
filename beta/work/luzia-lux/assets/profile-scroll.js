document.querySelectorAll('.lx-cast-profile').forEach(profile => {
  const scroller = profile.querySelector('.lx-profile-scroll');
  const phone = profile.querySelector('.lx-profile-phone');
  const artwork = scroller.querySelector('.lx-profile-content');
  let updatePending = false, animation=null, cursor=0;
  const max=()=>Math.max(0,scroller.scrollHeight-scroller.clientHeight);
  function showCurrent() {
    updatePending = false;
    const distance=max(), pos=scroller.scrollTop;
    phone.style.setProperty('--lx-profile-scroll-y',pos+'px');
    phone.style.setProperty('--lx-profile-bottom-origin',phone.querySelector('.lx-profile-bottom-fade').offsetTop+'px');
    phone.style.setProperty('--lx-profile-scroll-fade',String(Math.min(1,Math.max(0,pos/(scroller.clientWidth*.17)))));
    profile.dataset.atEnd=String(distance>0&&pos>=distance-scroller.clientHeight*.09);
  }
  scroller.addEventListener('scroll', () => {
    if (!updatePending) { updatePending = true; requestAnimationFrame(showCurrent); }
  }, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(showCurrent).observe(artwork);
  artwork.addEventListener('load',showCurrent);
  const sequence=[.19,.39,.61,.82,1,0];
  function stopScroll(){if(animation!==null){cancelAnimationFrame(animation);animation=null;}}
  function animateTo(fraction){
    stopScroll();
    const start=scroller.scrollTop,end=fraction*max(),timestamp=performance.now();
    const duration=fraction===0?1350:1000;
    const frame=now=>{
      const t=Math.min(1,(now-timestamp)/duration);
      const eased=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
      scroller.scrollTop=start+(end-start)*eased;
      if(t<1)animation=requestAnimationFrame(frame);
      else animation=null;
    };
    animation=requestAnimationFrame(frame);
  }
  window.luxMotionFirst?.(phone,()=>{
    if(!artwork.complete||!artwork.naturalWidth||!max())return 350;
    const fraction=sequence[cursor];animateTo(fraction);cursor=(cursor+1)%sequence.length;
    return fraction===1?2900:fraction===0?3200:2200;
  },{interaction:profile,onPause:stopScroll,onTakeover:stopScroll});
  showCurrent();
});

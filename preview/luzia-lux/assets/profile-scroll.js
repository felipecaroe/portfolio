document.querySelectorAll('.lx-cast-profile').forEach(profile => {
  const scroller = profile.querySelector('.lx-profile-scroll');
  const stops = scroller.querySelectorAll('.lx-profile-state');
  let updatePending = false;
  function showCurrent() {
    updatePending = false;
    const distance = Math.max(1,scroller.clientHeight);
    const state = String(Math.max(0,Math.min(stops.length-1,Math.round(scroller.scrollTop / distance))));
    if (profile.dataset.profileState !== state) profile.dataset.profileState = state;
  }
  scroller.addEventListener('scroll', () => {
    if (!updatePending) { updatePending = true; requestAnimationFrame(showCurrent); }
  }, {passive:true});
  if ('ResizeObserver' in window) new ResizeObserver(showCurrent).observe(scroller);
  let cursor=0,animation=null;
  const sequence=[1,2,0];
  function stopScroll(){if(animation){cancelAnimationFrame(animation);animation=null;}scroller.style.scrollSnapType='';}
  function animateTo(n){
    stopScroll();scroller.style.scrollSnapType='none';
    const start=scroller.scrollTop, end=n*scroller.clientHeight, timestamp=performance.now();
    const duration=n===0?850:680;
    const frame=now=>{
      const t=Math.min(1,(now-timestamp)/duration);
      const eased=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
      scroller.scrollTop=start+(end-start)*eased;
      if(t<1)animation=requestAnimationFrame(frame);
      else{animation=null;scroller.style.scrollSnapType='';}
    };
    animation=requestAnimationFrame(frame);
  }
  window.luxMotionFirst?.(profile.querySelector('.lx-profile-phone'),()=>{
    animateTo(sequence[cursor]);cursor=(cursor+1)%sequence.length;
    return cursor===0?3000:1900;
  },{interaction:profile,onPause:stopScroll,onTakeover:stopScroll});
  showCurrent();
});

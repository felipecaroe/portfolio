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
  showCurrent();
});

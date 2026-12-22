/* Same exact motion from the launch film, without a set of navigation controls. */
(() => {
  const clip = document.querySelector('.lx-composer-motion video');
  if (!clip || !window.luxMotionFirst) return;
  clip.muted = true;
  clip.defaultMuted = true;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const suspend = () => clip.pause();
  const start = () => { if (!reduced.matches) clip.play().catch(()=>{}); return false; };
  window.luxMotionFirst(clip, start, {interaction:null,onPause:suspend});
  reduced.addEventListener?.('change',()=>{ if(reduced.matches){suspend();clip.currentTime=0;} });
})();

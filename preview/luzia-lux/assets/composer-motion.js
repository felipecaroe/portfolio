/* Authentic product excerpts from the launch film, without playback UI. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const clip of document.querySelectorAll('.lx-composer-motion video,.lx-talk-motion video')){
    if(!window.luxMotionFirst)continue;
    clip.muted = true;
    clip.defaultMuted = true;
    const suspend = () => clip.pause();
    const start = () => { if (!reduced.matches) clip.play().catch(()=>{}); return false; };
    window.luxMotionFirst(clip, start, {interaction:null,onPause:suspend});
    reduced.addEventListener?.('change',()=>{ if(reduced.matches){suspend();clip.currentTime=0;} });
  }
})();

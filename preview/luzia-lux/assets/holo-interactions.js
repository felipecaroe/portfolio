(() => {
  const block=document.querySelector('[data-holo-demo]');
  if(!block)return;
  const motion=block.querySelector('.lx-holo-motion'), status=block.querySelector('.lx-holo-sr');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  let revision=0,timers=[],active=false;
  function clear(){timers.forEach(clearTimeout);timers=[];motion.pause()}
  function phase(name){block.dataset.phase=name}
  function later(fn,ms,v){timers.push(setTimeout(()=>{if(revision===v)fn()},ms))}
  function reset(){revision++;clear();active=false;phase('idle');status.textContent='';}
  function finish(version){
    if(revision!==version||!active||block.dataset.phase!=='generating')return;
    motion.pause();
    phase('flipping');
    status.textContent='The image is ready in the chat.';
    later(()=>{phase('viewer');status.textContent='The finished image opens in the viewer.'},500,version);
    later(()=>{phase('complete');active=false;status.textContent='Image generation demo complete.'},1130,version);
  }
  async function play(){
    if(reduce.matches||document.hidden||active)return;
    const version=++revision;clear();active=true;phase('idle');status.textContent='Generating an image.';
    try{
      motion.currentTime=0;
      await motion.play();
      if(revision!==version||!active){motion.pause();return}
      phase('generating');
      // Native clip duration is 3.4s; a fallback protects the sequence from an interrupted ended event.
      later(()=>finish(version),3800,version);
    }catch{
      // Do not simulate unsupported playback as authentic: restore both original Figma frames.
      if(revision===version)reset();
    }
  }
  motion.addEventListener('ended',()=>finish(revision));
  // Play the paired scenes again after a quiet hold whenever the first phone is visible.
  status.setAttribute('aria-live','off');
  window.luxMotionFirst?.(block.querySelector('.lx-holo-chat'),()=>{
    if(active)return 750;
    play();return 8000;
  },{interaction:null,onPause:()=>{if(active)reset()}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)reset()});
  reduce.addEventListener?.('change',()=>{reset();});
})();

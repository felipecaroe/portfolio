(() => {
  const block=document.querySelector('[data-holo-demo]');
  if(!block)return;
  const motion=block.querySelector('.lx-holo-motion'), replay=block.querySelector('.lx-holo-replay'), status=block.querySelector('.lx-holo-sr');
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  let ran=false,revision=0,timers=[],active=false;
  function clear(){timers.forEach(clearTimeout);timers=[];motion.pause()}
  function phase(name){block.dataset.phase=name}
  function later(fn,ms,v){timers.push(setTimeout(()=>{if(revision===v)fn()},ms))}
  function reset(){revision++;clear();active=false;phase('idle');replay.disabled=false;status.textContent='';}
  function finish(version){
    if(revision!==version||!active||block.dataset.phase!=='generating')return;
    motion.pause();
    phase('flipping');
    status.textContent='The image is ready in the chat.';
    later(()=>{phase('viewer');status.textContent='The finished image opens in the viewer.'},500,version);
    later(()=>{phase('complete');active=false;replay.disabled=false;status.textContent='Image generation demo complete.'},1130,version);
  }
  async function play(){
    if(reduce.matches||document.hidden||active)return;
    const version=++revision;clear();ran=true;active=true;phase('idle');replay.disabled=true;status.textContent='Generating an image.';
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
  replay.hidden=reduce.matches;
  // Play the paired scenes again after a quiet hold whenever the first phone is visible.
  status.setAttribute('aria-live','off');
  const demo = window.luxMotionFirst?.(block,()=>{
    if(active)return 750;
    play();return 8000;
  },{interaction:block,onPause:()=>{if(active)reset()},onTakeover:()=>status.setAttribute('aria-live','polite')});
  replay.addEventListener('click',()=>{demo?.takeover();play()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)reset()});
  reduce.addEventListener?.('change',()=>{reset();replay.hidden=reduce.matches;});
})();

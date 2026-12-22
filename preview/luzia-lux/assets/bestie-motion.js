/* A hands-off loop of the original Figma sequence, no external playback UI. */
(() => {
  const block=document.querySelector('.lx-bestie-loop');
  if(!block)return;
  const device=block.querySelector('.lx-bestie-device');
  const frames=[...device.querySelectorAll('.lx-bestie-state')];
  let index=0, initialized=false;
  const show=i=>{
    frames.forEach((frame,j)=>{
      frame.classList.toggle('is-active',i===j);
      frame.setAttribute('aria-hidden',String(i!==j));
    });
    device.dataset.step=String(i);
  };
  show(0);
  window.luxMotionFirst?.(device,()=>{
    if(!initialized){
      frames.forEach(f=>f.loading='eager');
      initialized=true;
      return Number(frames[index].dataset.hold);
    }
    const next=(index+1)%frames.length;
    if(!frames[next].complete||!frames[next].naturalWidth)return 300;
    index=next;show(index);
    return Number(frames[index].dataset.hold);
  },{interaction:null});
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change',e=>{
    if(e.matches){index=0;show(0)}
  });
})();

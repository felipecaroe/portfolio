/* Motion-first product showcases: run only when visible; direct manipulation wins. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  const nav = document.querySelector('.lx-nav');
  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'lx-motion-toggle';
  control.hidden = reduced.matches;
  control.textContent = 'Pause demos';
  control.setAttribute('aria-pressed','false');
  nav?.append(control);
  const controllers = [];
  control.onclick = () => {
    paused = !paused;
    control.textContent = paused ? 'Resume demos' : 'Pause demos';
    control.setAttribute('aria-pressed',String(paused));
    controllers.forEach(c=>c.refresh());
  };
  window.luxMotionFirst = (target, step, {interaction=target, onPause=()=>{}, onTakeover=()=>{}}={}) => {
    let visible=false, touched=false, timer=0, running=false;
    const eligible=()=>visible&&!paused&&!touched&&!reduced.matches&&!document.hidden;
    function tick(){
      timer=0;
      if(!eligible())return;
      const delay=step();
      if(delay!==false&&eligible()) timer=setTimeout(tick, Math.max(100,delay??1500));
    }
    function refresh(){
      if(eligible()){
        if(!running){running=true;timer=setTimeout(tick,350);}
      }else if(running){running=false;clearTimeout(timer);timer=0;onPause();}
    }
    function takeover(){
      if(touched)return;
      touched=true;refresh();onTakeover();
    }
    const observer = new IntersectionObserver(([entry])=>{
      // Tall phone mockups cannot reach a high intersection ratio on mobile.
      const h=entry.boundingClientRect.height;
      const available=entry.rootBounds?.height || innerHeight;
      visible=entry.isIntersecting&&entry.intersectionRect.height>=Math.min(h,available)*.34;
      refresh();
    },{threshold:Array.from({length:21},(_,i)=>i/20)});
    observer.observe(target);
    for(const event of ['pointerdown','keydown','wheel','focusin'])
      interaction?.addEventListener(event,takeover,{passive:true,capture:true});
    const c = {refresh,takeover};
    controllers.push(c);
    return c;
  };
  document.addEventListener('visibilitychange',()=>controllers.forEach(c=>c.refresh()));
  reduced.addEventListener?.('change',()=>{control.hidden=reduced.matches;controllers.forEach(c=>c.refresh());});
})();

/* Motions loop only while visible. Direct interaction temporarily has priority. */
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  const nav = document.querySelector('.lx-nav');
  const control = document.createElement('button');
  control.type = 'button';
  control.className = 'lx-motion-toggle';
  control.hidden = reduced.matches;
  control.textContent = 'Pause motion';
  control.setAttribute('aria-pressed','false');
  nav?.append(control);
  const controllers = [];
  control.onclick = () => {
    paused = !paused;
    control.textContent = paused ? 'Resume motion' : 'Pause motion';
    control.setAttribute('aria-pressed',String(paused));
    controllers.forEach(c=>c.refresh());
  };
  window.luxMotionFirst = (target, step, {interaction=target, onPause=()=>{}, onTakeover=()=>{}, onResume=()=>{}}={}) => {
    if(!target)return null;
    let visible=false, touched=false, timer=0, resumeTimer=0, running=false;
    const held=new Set();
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
    function clearTakeover(){
      clearTimeout(resumeTimer);resumeTimer=0;
      if(touched){touched=false;onResume()}
      refresh();
    }
    function resume(){
      clearTimeout(resumeTimer);
      // Do not move or replace a target currently used with keyboard or held down.
      const keyboardFocus=interaction?.contains(document.activeElement)&&document.activeElement?.matches(':focus-visible');
      if(held.size||keyboardFocus){resumeTimer=setTimeout(resume,1500);return}
      clearTakeover();
    }
    function takeover(){
      clearTimeout(resumeTimer);
      if(!touched){touched=true;refresh();onTakeover();}
      resumeTimer=setTimeout(resume,8000);
    }
    const observer = new IntersectionObserver(([entry])=>{
      const h=entry.boundingClientRect.height;
      const available=entry.rootBounds?.height || innerHeight;
      const wasVisible=visible;
      visible=entry.isIntersecting&&entry.intersectionRect.height>=Math.min(h,available)*.34;
      if(wasVisible&&!visible&&!held.size)clearTakeover();
      else refresh();
    },{threshold:Array.from({length:21},(_,i)=>i/20)});
    observer.observe(target);
    interaction?.addEventListener('pointerdown',event=>{held.add(event.pointerId);takeover()},{passive:true,capture:true});
    const release=e=>{if(held.delete(e.pointerId)){takeover()}};
    if(interaction){
      document.addEventListener('pointerup',release,{passive:true,capture:true});
      document.addEventListener('pointercancel',release,{passive:true,capture:true});
      for(const event of ['keydown','wheel','focusin'])
        interaction.addEventListener(event,takeover,{passive:true,capture:true});
    }
    const c = {refresh,takeover};
    controllers.push(c);
    return c;
  };
  document.addEventListener('visibilitychange',()=>controllers.forEach(c=>c.refresh()));
  reduced.addEventListener?.('change',()=>{control.hidden=reduced.matches;controllers.forEach(c=>c.refresh());});
})();

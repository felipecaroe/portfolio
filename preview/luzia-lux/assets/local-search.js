(() => {
  'use strict';
  const base = new URL('story/', document.currentScript.src);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const src = (n, mode, size = '') => new URL('lr-' + n + '-' + mode + size + '.webp', base).href;
  const labels = {
    1:['Paella results within the chat, with a small map and numbered restaurant cards','Results in the conversation. Swipe the cards or tap the map’s expand button.'],
    2:['The compact map and the View more results card','View more results opens the full map with all eight places.'],
    3:['Full map with pin 4 and La Pepica selected','La Pepica is selected. Tap pin 7 for Casa Roberto.'],
    4:['Full map with pin 7 and Casa Roberto selected','Casa Roberto is selected. Tap pin 4 to return to La Pepica.'],
    5:['Los Gómez, Correos details sheet with a quote, photos, rating, hours and price','Los Gómez, Correos: photos and practical details. Tap the handle or the backdrop to close.']
  };
  document.querySelectorAll('[data-lux-map]').forEach(frame => {
    const phone = frame.querySelector('.lx-map-device');
    const board = frame.querySelector('.lx-map-board');
    const controls = frame.querySelector('.lx-map-controls');
    const status = frame.querySelector('.lx-map-caption');
    const modeButtons = [...frame.closest('section').querySelectorAll('[data-map-theme]')];
    let state = 1, chat = 1, sheetBack = 1, theme = 'light', running = false, drag = null, suppressClickUntil = 0, suppressedPoint = null;
    let animID = 0, warmed = false;
    const cache = new Map();
    const A = (which, name, x, y, w, h, dest, focus) => ({which,name,x,y,w,h,dest,focus});
    function actionSet() {
      if (state < 3) {
        const common = [A('full','Expand the local results map',11.7,41.1,14,7.15,3,'close')];
        if (state === 1) return [
          ...common,
          A('details','Open details for Los Gómez, Correos',92.2,62,15.2,32,5,'handle'),
          A('pager','Next result group',50,80,23,6,2,'more')
        ];
        return [
          ...common,
          A('more','View all eight results on the map',58.8,62,76,33,3,'close'),
          A('pager','Previous result group',50,80,23,6,1,'pager')
        ];
      }
      if (state === 5) return [
        A('backdrop','Close Los Gómez, Correos details',50,16,100,29,sheetBack,'details'),
        A('handle','Dismiss the details sheet',50,31.05,29,6,sheetBack,'details')
      ];
      return [
        A('close','Close full map and return to the conversation',93.0,11.3,14,7.5,chat,'full'),
        A('pin4','Select pin 4: La Pepica',28.0,47.0,14,6.8,3,'pin4'),
        A('pin7','Select pin 7: Casa Roberto',68.5,37.5,14,6.8,4,'pin7')
      ];
    }
    const keyframeOpts = (duration, curve = 'cubic-bezier(.22,.75,.22,1)') => ({duration,easing:curve,fill:'both'});
    function draw(n, mode = theme) {
      phone.dataset.theme = mode; phone.dataset.state = n;
      board.src = src(n, mode);
      board.srcset = src(n,mode,'-sm')+' 393w, '+src(n,mode)+' 786w';
      board.alt = labels[n][0];
    }
    const activeLayers = () => [...phone.querySelectorAll('.lx-map-fx,.lx-map-card-glow')];
    const removeLayers = () => activeLayers().forEach(x => x.remove());
    function load(n, mode = theme) {
      const k = n + '/' + mode;
      if (!cache.has(k)) { const im = new Image(); im.src = src(n,mode, devicePixelRatio === 1 ? '-sm' : ''); cache.set(k,im); }
      return cache.get(k);
    }
    function warm() {
      if(warmed) return;
      warmed = true;
      for(let n=1;n<=5;n++) load(n);
    }
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(records => { if(records.some(e=>e.isIntersecting)) { observer.disconnect(); warm(); } },{rootMargin:'320px'});
      observer.observe(frame);
    } else warm();
    function fx() {
      let layer = document.createElement('div'); layer.className = 'lx-map-fx'; layer.setAttribute('aria-hidden','true');
      phone.append(layer); return layer;
    }
    const delta = t => t === 2 || t === 4 ? -1 : 1;
    function frameImage(host,n) {
      const im=load(n).cloneNode(); im.className='lx-map-image'; im.alt=''; host.append(im); return im;
    }
    function slice(host,n,top,bottom) {
      const pane = document.createElement('div'); pane.className='lx-map-layer';
      Object.assign(pane.style,{top:top+'%',height:(bottom-top)+'%'});
      const im=frameImage(pane,n);
      Object.assign(im.style,{top:(-top*100/(bottom-top))+'%',height:(100*100/(bottom-top))+'%'});
      host.append(pane); return pane;
    }
    function makeRail(prior,next) {
      const l = fx();
      const p = slice(l,prior,45.55,81.7), q = slice(l,next,45.55,81.7);
      return {l,p,q};
    }
    function moveRail(layers, offset, sign) {
      layers.p.style.transform='translateX('+offset+'%)';
      layers.q.style.transform='translateX('+(offset+sign*100)+'%)';
    }
    function controlsFor(keyboardSpot) {
      controls.replaceChildren(...actionSet().map(a => {
        const button = document.createElement('button'); button.type = 'button'; button.className = 'lx-map-hit';
        button.dataset.spot = a.which;
        button.setAttribute('aria-label',a.name); button.title=a.name;
        if(a.which === 'pin4' || a.which === 'pin7') button.setAttribute('aria-pressed',String(state === a.dest));
        if(a.which === 'pager') button.setAttribute('aria-keyshortcuts',state === 1 ? 'ArrowRight' : 'ArrowLeft');
        [['x',a.x],['y',a.y],['w',a.w],['h',a.h]].forEach(([k,v])=>button.style.setProperty('--'+k,v+'%'));
        button.addEventListener('click', event => {
          if (event.detail && suppressedPoint && performance.now() < suppressClickUntil && Math.hypot(event.clientX-suppressedPoint.x,event.clientY-suppressedPoint.y)<24) return;
          go(a.dest, event.detail === 0 ? a.focus : null);
        });
        return button;
      }));
      status.textContent = labels[state][1];
      if(keyboardSpot) controls.querySelector('[data-spot="'+keyboardSpot+'"]')?.focus({preventScroll:true});
    }
    function go(next, focusTo = null, priorRail = null) {
      if (running || next === state) return;
      const prior=state;
      const attempt=++animID;
      const finish = () => {
        if (attempt !== animID) return;
        running=false; phone.classList.remove('is-opening','is-dragging');
        draw(next); removeLayers(); controlsFor(focusTo);
      };
      if (prior < 3) chat=prior;
      if (next === 5) sheetBack=prior;
      state=next;
      if (reduce.matches || !Element.prototype.animate) { finish(); return; }
      running=true; phone.classList.add('is-opening');
      // Controls from the prior state no longer act during the transition.
      controls.querySelectorAll('button').forEach(button => button.inert=true);
      let result;
      if (prior < 3 && next < 3) {
        const layers=priorRail?.layers || makeRail(prior,next);
        const sgn=-delta(next), dx=priorRail?.dx || 0;
        const p=layers.p.animate([{transform:'translateX('+dx+'%)'},{transform:'translateX('+(-sgn*100)+'%)'}],keyframeOpts(350));
        layers.q.animate([{transform:'translateX('+(dx+sgn*100)+'%)'},{transform:'translateX(0%)'}],keyframeOpts(350));
        result=p.finished;
      } else if (next===5 || prior===5) {
        // The Figma export's actual sheet slides on its own plane, above a dimmed chat.
        const layer=fx(), opening=next===5;
        const on=frameImage(layer,5);
        on.style.clipPath='inset(0 0 70.34% 0)';
        const dim=on.animate([{opacity:opening?0:1},{opacity:opening?1:0}],keyframeOpts(315));
        if(!opening) draw(next);
        const sheet=slice(layer,5,29.66,100);
        result=sheet.animate([{transform:'translateY('+(opening?100:0)+'%)'},{transform:'translateY('+(opening?0:100)+'%)'}],keyframeOpts(420)).finished;
      } else if ((prior < 3) !== (next < 3)) {
        const opening=prior<3, layer=fx(), map=frameImage(layer,opening?next:prior);
        const mini = 'inset(29.2% 4% 55% 4% round 7% / 3%)', full='inset(0% 0% 0% 0% round 0%)';
        if(!opening) draw(next);
        result=map.animate([{clipPath:opening?mini:full,opacity:opening?.7:1},{clipPath:opening?full:mini,opacity:opening?1:.72}],keyframeOpts(425)).finished;
      } else {
        const layer=fx(), way=delta(next), oldMap=slice(layer,prior,0,60.9), oldRail=slice(layer,prior,60.9,95.25);
        draw(next);
        const newRail=slice(layer,next,60.9,95.25);
        oldMap.animate([{opacity:1},{opacity:0}],keyframeOpts(190));
        oldRail.animate([{transform:'translateX(0)',opacity:1},{transform:'translateX('+(way*32)+'%)',opacity:0}],keyframeOpts(310));
        result=newRail.animate([{transform:'translateX('+(-way*24)+'%)',opacity:0},{transform:'translateX(0%)',opacity:1}],keyframeOpts(330)).finished;
      }
      result.then(finish, finish);
    }
    function changeMode(mode) {
      if(mode===theme || running) return;
      removeLayers(); theme=mode; warmed=false; warm(); draw(state);
      modeButtons.forEach(button => button.setAttribute('aria-pressed',String(button.dataset.mapTheme===theme)));
      status.textContent=labels[state][1]+' '+mode.charAt(0).toUpperCase()+mode.slice(1)+' mode.';
    }
    modeButtons.forEach(button => button.addEventListener('click',() => changeMode(button.dataset.mapTheme)));
    const fromRail = (y) => state < 3 ? y>=.4555 && y<=.817 : state < 5 ? y>=.609 && y<=.953 : y>=.294 && y<=.38;
    phone.addEventListener('pointerdown', e => {
      if(!e.isPrimary || e.button!==0 || running) return;
      const box=phone.getBoundingClientRect(), y=(e.clientY-box.top)/box.height;
      if(!fromRail(y)) return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,w:box.width,progress:false};
    });
    phone.addEventListener('pointermove', e => {
      if(!drag || drag.id!==e.pointerId || running) return;
      const x=e.clientX-drag.x, y=e.clientY-drag.y;
      if(!drag.progress) {
        if(Math.max(Math.abs(x),Math.abs(y))<8) return;
        if(state===5 ? Math.abs(x)>Math.abs(y) : Math.abs(y)>Math.abs(x)) {drag=null;return;}
        drag.progress=true; phone.setPointerCapture(e.pointerId);phone.classList.add('is-dragging');
      }
      if(state>=3 || reduce.matches) return;
      const sign=state===1?1:-1, dx=(x/drag.w)*100;
      if(!drag.layers) drag.layers=makeRail(state,state===1?2:1);
      drag.dx=Math.max(-74,Math.min(74,dx));
      if(Math.sign(drag.dx)===sign) drag.dx*=.25;
      moveRail(drag.layers,drag.dx,sign);
    });
    function settle(e, cancel=false) {
      if(!drag || drag.id!==e.pointerId) return;
      const d=drag; drag=null;
      phone.classList.remove('is-dragging');
      if(!d.progress) return;
      suppressClickUntil=performance.now()+140; suppressedPoint={x:e.clientX,y:e.clientY};
      const dx=e.clientX-d.x, dy=e.clientY-d.y;
      const min=Math.max(32, d.w*.135);
      const target=state===1 && dx<-min ? 2 : state===2 && dx>min ? 1 :
        state===3 && dx<-min ? 4 : state===4 && dx>min ? 3 : state===5 && dy>44 ? sheetBack : state;
      if(!cancel && target!==state) {go(target,null,d.layers?d:null);return;}
      if(d.layers) {
        const sgn=state===1?1:-1, layers=d.layers, dx=d.dx || 0;
        layers.p.animate([{transform:'translateX('+dx+'%)'},{transform:'translateX(0%)'}],keyframeOpts(250)).finished.then(()=>layers.l.remove(),()=>layers.l.remove());
        layers.q.animate([{transform:'translateX('+(dx+sgn*100)+'%)'},{transform:'translateX('+(sgn*100)+'%)'}],keyframeOpts(250));
      }
    }
    phone.addEventListener('pointerup',settle);
    phone.addEventListener('pointercancel',e=>settle(e,true));
    phone.addEventListener('keydown', e => {
      if(running) return;
      if(e.key==='Escape' && state>2) {
        e.preventDefault(); go(state===5?sheetBack:chat,state===5?'details':'full'); return;
      }
      let next = e.key==='ArrowRight' ? ({1:2,3:4})[state] : e.key==='ArrowLeft' ? ({2:1,4:3})[state] : null;
      if(next) { e.preventDefault(); go(next,next===1?'pager':next===2?'more':'pin'+(next===3?4:7)); }
    });
    phone.dataset.theme=theme; phone.dataset.state=state; controlsFor();
    // One short demo of the real linked flow, only while the phone is in view.
    // Once a visitor takes control, no automatic transition runs again.
    let demoTimers=[], demoShown=false, demoTouched=false;
    const stopDemo=()=>{demoTouched=true;demoTimers.forEach(clearTimeout);demoTimers=[]};
    phone.addEventListener('pointerdown',stopDemo,{passive:true});
    phone.addEventListener('keydown',stopDemo);
    modeButtons.forEach(b=>b.addEventListener('click',stopDemo));
    reduce.addEventListener?.('change',()=>{if(reduce.matches)stopDemo()});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&demoShown)stopDemo()});
    if ('IntersectionObserver' in window) {
      const auto=new IntersectionObserver(([entry])=>{
        if(entry.intersectionRatio>=.65&&!demoShown&&!demoTouched&&!reduce.matches&&!document.hidden) {
          demoShown=true;
          for(const [ms,next] of [[700,2],[1750,3],[2900,4]])demoTimers.push(setTimeout(()=>{if(!demoTouched&&!document.hidden)go(next)},ms));
        } else if(!entry.isIntersecting&&demoShown)stopDemo();
      },{threshold:[0,.65]});
      auto.observe(phone);
    }
  });
})();

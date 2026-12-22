(() => {
  const panel=document.querySelector('.lx-cast-carousel');
  if(!panel) return;
  const ui=panel.querySelector('.lx-cast-interactive'), deck=panel.querySelector('.lx-card-deck'), stack=panel.querySelector('.lx-card-stack'), dots=panel.querySelector('.lx-deck-dots'),desc=panel.querySelector('.lx-deck-description'),cta=panel.querySelector('.lx-deck-cta');
  const data=[
    ['luzia','Luzia','She / Her','Ask me anything. I’ll find it, explain it, or think it through with you.','Everyday AI assistant',['Draft an email','Summarize an article','Plan my week']],
    ['professor','Professor','She / Her','Your personal academic tutor.','Academic tutor',['Work through calculus','Practice Spanish verbs','Prepare for an exam']],
    ['chef','Chef','He / Him','Cook together and plan your meals.','Meal planning',['Dinner with chicken and rice','A vegetarian meal plan','Find an ingredient substitute']],
    ['trainer','Trainer','He / Him','Your personal fitness coach.','Fitness coach',['Plan a workout routine','Learn exercises','Track my progress']],
    ['friend','Bestie','She / Her','A trusted friend to talk to.','A friend to talk to',['Pick a movie','Plan the weekend','Draft a message']],
    ['languages','Languages','She / Her','Practice a language at your pace.','Language practice',['Practice a conversation','Review French verbs','Translate a paragraph']],
    ['legal','Legal','She / Her','Help with everyday legal questions.','Legal information',['Understand a rental clause','Learn about consumer rights','Draft a letter']]
  ];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const flipIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="3.5" width="13.5" height="17" rx="3"/><path d="M3.5 9.5h11.3m-7.7-3.1L3.5 9.5l3.6 3.1"/></svg>';
  const make=(tag,cls,text)=>{let n=document.createElement(tag);if(cls)n.className=cls;if(text)n.textContent=text;return n};
  let index=0, busy=false, touch=null, autoTimer=null, userUsed=false, didAuto=false;
  const cards=data.map((row,i)=>{
    const [key,name,pronouns,description,role,examples]=row;
    const card=make('div','lx-deck-card');card.dataset.key=key;card.dataset.flipped='false';card.setAttribute('role','group');card.setAttribute('aria-label',name);
    const inner=make('div','lx-card-inner'),front=make('div','lx-card-face lx-card-front'),back=make('div','lx-card-face lx-card-back');
    const art=make('img','lx-card-person');art.src='assets/cast/'+key+'.webp';art.alt='';art.draggable=false;art.decoding='async';if(i>2)art.loading='lazy';
    front.append(art,make('span','lx-card-name',name),make('span','lx-card-pronouns',pronouns));
    back.append(make('strong','',name),make('p','lx-card-back-role',role),make('small','','Ask me'));
    examples.forEach(e=>back.append(make('span','lx-card-example',e)));
    for(const side of [front,back]){const flip=make('button','lx-card-flip');flip.type='button';flip.innerHTML=flipIcon;flip.setAttribute('aria-label','Turn '+name+' card');flip.addEventListener('click',e=>{e.stopPropagation();interact();turn()});side.append(flip)}
    inner.append(front,back);card.append(inner);stack.append(card);return card;
  });
  const dotButtons=data.map((row,i)=>{const d=make('button');d.type='button';d.setAttribute('aria-label','Show '+row[1]);d.addEventListener('click',()=>{interact();go(i)});dots.append(d);return d});
  const mod=n=>(n+cards.length)%cards.length;
  function refreshBack(){
    cards.forEach((card,i)=>{
      const front=card.querySelector('.lx-card-front'),back=card.querySelector('.lx-card-back'),active=i===index,flipped=card.dataset.flipped==='true';
      [front,back].forEach((el,j)=>{const on=active&&(j===0?!flipped:flipped);el.setAttribute('aria-hidden',String(!on));el.querySelector('button').tabIndex=on?0:-1});
    });
  }
  function layout(){
    cards.forEach((card,i)=>{const d=mod(i-index);card.dataset.position=d;card.classList.remove('lx-card-previous','lx-card-dragging','lx-card-leaving');card.style.transform='';if(d!==0)card.dataset.flipped='false';card.setAttribute('aria-hidden',String(d!==0));});
    dotButtons.forEach((el,i)=>el.setAttribute('aria-current',String(i===index)));
    desc.textContent=data[index][3];cta.textContent='Talk to '+data[index][1];cta.setAttribute('aria-label','Preview Talk to '+data[index][1]+'. Chat is not connected.');refreshBack();
  }
  function interact(){userUsed=true;clearTimeout(autoTimer)}
  function turn(){if(busy)return;let card=cards[index];const wasFlip=card.contains(document.activeElement);card.dataset.flipped=card.dataset.flipped==='true'?'false':'true';refreshBack();if(wasFlip)card.querySelector((card.dataset.flipped==='true'?'.lx-card-back':'.lx-card-front')+' .lx-card-flip').focus({preventScroll:true})}
  function go(next,dir=null){
    if(busy||next===index)return;
    next=mod(next);if(next===index)return;
    if(reduce.matches){index=next;layout();return}
    const outgoing=cards[index],incoming=cards[next];
    busy=true;const sign=dir??(mod(next-index)<=cards.length/2?-1:1);
    // Reveal the incoming card as the first card leaves. Both retain physical proportions.
    outgoing.classList.remove('lx-card-dragging');outgoing.classList.add('lx-card-leaving');
    incoming.classList.remove('lx-card-previous');incoming.dataset.position='0';incoming.style.transform='';
    outgoing.style.transform='translateX('+(sign*125)+'%) translateY(-4%) rotate('+(sign*18)+'deg) scale(.98)';
    setTimeout(()=>{index=next;layout();busy=false},270);
  }
  function drag(e){
    if(!touch||e.pointerId!==touch.id||busy)return;
    const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
    if(!touch.horizontal&&Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)) {touch=null;return}
    if(Math.abs(dx)>7)touch.horizontal=true;
    if(!touch.horizontal)return;
    interact();const signed=dx/deck.clientWidth;
    const active=cards[index];active.classList.add('lx-card-dragging');
    if(dx>0){cards[mod(index-1)].classList.add('lx-card-previous');cards[mod(index+1)].style.opacity='.0'}else{cards[mod(index-1)].classList.remove('lx-card-previous');cards[mod(index+1)].style.opacity=''}
    if(!reduce.matches) active.style.transform='translateX('+dx+'px) rotate('+Math.max(-15,Math.min(15,signed*20))+'deg)';
  }
  function end(e,cancel=false){
    if(!touch||e.pointerId!==touch.id)return;
    const t=touch;touch=null;const dx=e.clientX-t.x;const dy=e.clientY-t.y;
    let active=cards[index];active.classList.remove('lx-card-dragging');
    cards[mod(index+1)].style.opacity='';
    if(!cancel&&t.horizontal&&(Math.abs(dx)>deck.clientWidth*.17||(Math.abs(dx)>20&&Math.abs(dx)/(performance.now()-t.time)>.42))){go(mod(index+(dx<0?1:-1)),dx<0?-1:1);return}
    active.style.transform='';cards[mod(index-1)].classList.remove('lx-card-previous');
    if(!cancel&&!t.horizontal&&Math.abs(dy)<8&&Math.abs(dx)<8){interact();turn()}
  }
  deck.addEventListener('pointerdown',e=>{if(busy||e.target.closest('button')||(e.pointerType==='mouse'&&e.button!==0))return;touch={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now(),horizontal:false};deck.setPointerCapture(e.pointerId)});
  deck.addEventListener('pointermove',drag);deck.addEventListener('pointerup',e=>end(e));deck.addEventListener('pointercancel',e=>end(e,true));
  deck.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Enter',' '].includes(e.key)||e.target!==deck)return;e.preventDefault();interact();if(e.key==='ArrowLeft')go(mod(index-1),1);else if(e.key==='ArrowRight')go(mod(index+1),-1);else turn()});
  cta.addEventListener('click',()=>{interact();if(index===0){const target=document.querySelector('.lx-cast-profile');if(target){target.scrollIntoView({block:'nearest',behavior:reduce.matches?'instant':'smooth'});return}}turn()});
  layout();ui.hidden=false;
  // Demonstrate one authentic swipe when in view, then leave control to the visitor.
  if('IntersectionObserver' in window){const obs=new IntersectionObserver(([entry])=>{if(entry.intersectionRatio>=.65&&!didAuto&&!userUsed&&!reduce.matches){didAuto=true;autoTimer=setTimeout(()=>{if(!userUsed&&!document.hidden){go(mod(index+1),-1);autoTimer=setTimeout(()=>{if(!userUsed&&!document.hidden&&index===1)go(0,1)},1300)}},750)}else if(!entry.isIntersecting)clearTimeout(autoTimer)},{threshold:[0,.65]});obs.observe(deck)}
})();

/* Small progressive enhancement; first-slide content/images never depend on JS. */
(() => {
  'use strict';
  const hero=document.getElementById('hero');
  if(!hero?.classList.contains('hp-hero-slider')||hero.dataset.enhanced)return;
  const slides=[...hero.querySelectorAll('[data-hero-slide]')];
  const dots=[...hero.querySelectorAll('[data-hero-goto]')];
  const pictures=hero.querySelector('.hp-hero-images');
  const heading=hero.querySelector('h1');
  const play=hero.querySelector('[data-hero-play]');
  const playIcon=hero.querySelector('[data-hero-play-icon]');
  const playLabel=hero.querySelector('[data-hero-play-label]');
  const status=hero.querySelector('[data-hero-status]');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const nexus=hero.dataset.experience==='nexus';
  const poster=hero.querySelector('[data-hero-poster]');
  const posterNames=['system','digital','security','infrastructure','cloud'];
  const posterWidths={"system": 1127, "digital": 1789, "security": 1837, "infrastructure": 1863, "cloud": 1651};
  const posterSet=name=>'/assets/nexus/'+name+'-small.webp 720w, /assets/nexus/'+name+'.webp '+posterWidths[name]+'w';
  const interval=7000;
  let index=0,target=0,token=0,timer,loading=false,hovered=false,ignoreHover=false;
  let inView=true,intentPlay=!motion.matches,ready=false,gesture;
  const loaded=new Map();
  const posterLoaded=new Map();

  function stopTimer(){clearTimeout(timer);timer=undefined;}
  function contentHasFocus(){return hero.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');}
  function rotationAllowed(){return intentPlay&&!document.hidden&&inView&&!contentHasFocus()&&(!hovered||ignoreHover);}
  function canAdvance(){return ready&&!loading&&rotationAllowed();}
  function sync(){
    stopTimer();
    play.setAttribute('aria-label',intentPlay?'Pause slideshow':'Play slideshow');
    playIcon.setAttribute('d',intentPlay?'M8 5v14M16 5v14':'m8 5 11 7-11 7Z');
    hero.dataset.autoplay=canAdvance()?'playing':'paused';
    if(playLabel)playLabel.textContent=intentPlay?(canAdvance()?'Pause':'Paused'):'Play';
    if(canAdvance())timer=setTimeout(()=>show(index+1,false),interval);
  }
  function pause(){intentPlay=false;sync();}
  function ensureImage(number){
    // The 3D artwork is the initial visual. Original photography stays lazy
    // until explicitly selected, rather than competing with the hero poster.
    if(nexus && hero.dataset.visual!=='photo') {
      if(!posterLoaded.has(number))posterLoaded.set(number,(async()=>{const image=new Image();image.sizes=poster.sizes;image.srcset=posterSet(posterNames[number]);image.src='/assets/nexus/'+posterNames[number]+'-small.webp';try{await image.decode();}catch{}return pictures.querySelector('.hp-hero-picture.is-active')||pictures.firstElementChild;})());
      return posterLoaded.get(number);
    }
    if(loaded.has(number))return loaded.get(number);
    const promise=(async()=>{
      let picture=pictures.querySelector(`[data-hero-picture="${number}"]`);
      if(!picture){
        const template=hero.querySelector(`template[data-hero-image="${number}"]`);
        // Reuse the first picture's responsive recipe without transferring it five times.
        const buffer=document.createElement('template');
        buffer.innerHTML=pictures.querySelector('[data-hero-picture="0"]').outerHTML
          .replaceAll('corporate-',template.dataset.heroImageId+'-')
          .replace('data-hero-picture="0"',`data-hero-picture="${number}"`)
          .replace('data-hero-art="corporate"',`data-hero-art="${template.dataset.heroImageId}"`)
          .replace(' is-active','').replace('fetchpriority="high"','fetchpriority="low"');
        picture=buffer.content.firstElementChild;
        picture.removeAttribute('data-image-error');
        pictures.append(picture);
      }
      const image=picture.querySelector('img');
      try{await image.decode();}catch{picture.dataset.imageError='true';}
      return picture;
    })();
    loaded.set(number,promise);return promise;
  }
  async function show(number,manual){
    target=(number+slides.length)%slides.length;
    if(manual){intentPlay=false;status.textContent='';}
    const request=++token,next=target;loading=true;hero.setAttribute('aria-busy','true');sync();
    const picture=await ensureImage(next);
    if(request!==token)return;
    // Loading may finish after a pause, focus change or hidden-tab event.
    if(!manual&&!rotationAllowed()){loading=false;target=index;hero.removeAttribute('aria-busy');sync();return;}
    const previousPicture=pictures.querySelector('.hp-hero-picture.is-active');
    slides.forEach((slide,i)=>{
      slide.hidden=i!==next;slide.inert=i!==next;
      if(i===next)slide.removeAttribute('aria-hidden');else slide.setAttribute('aria-hidden','true');
    });
    heading.replaceChildren(slides[next].querySelector('template[data-hero-heading]').content.cloneNode(true));
    pictures.querySelectorAll('[data-hero-picture]').forEach(item=>item.classList.toggle('is-active',item===picture));
    if(nexus && hero.dataset.visual==='photo') {
      if(!picture.hasAttribute('data-image-error'))hero.dataset.photoReady='true';else delete hero.dataset.photoReady;
    }
    dots.forEach((dot,i)=>{if(i===next)dot.setAttribute('aria-current','true');else dot.removeAttribute('aria-current');});
    const legacyCounter=hero.querySelector('[data-hero-counter]');
    if(legacyCounter)legacyCounter.textContent=String(next+1).padStart(2,'0');
    if(!motion.matches){
      if(window.FCGHomeMotion) window.FCGHomeMotion.slide({heading,slide:slides[next],picture,previousPicture});
      else for(const element of [heading,slides[next]]){element.getAnimations().forEach(animation=>animation.cancel());element.animate([{opacity:.75},{opacity:1}],{duration:200,easing:'ease-out'});}
    }
    index=next;target=next;hero.dataset.slide=String(index);loading=false;hero.removeAttribute('aria-busy');
    if(poster) {
      poster.srcset=posterSet(posterNames[index]);poster.src='/assets/nexus/'+posterNames[index]+'-small.webp';
      const label=hero.querySelector('[data-poster-label]');
      if(label)label.textContent=['Infrastructure. Security. Possibility.','Websites & digital experiences.','Security & CCTV systems.','IT infrastructure & networks.','Cloud, hosting & communications.'][index];
      const sceneIndex=hero.querySelector('.nexus-visual-caption span:last-child');
      if(sceneIndex)sceneIndex.textContent=String(index+1).padStart(2,'0')+' / 05';
    }
    hero.dispatchEvent(new CustomEvent('fcg:hero-slide',{detail:{index}}));
    if(manual)status.textContent=`Slide ${index+1} of ${slides.length}: ${slides[index].getAttribute('aria-label').split(': ').slice(1).join(': ')}`;
    sync();
  }
  hero.querySelector('[data-hero-previous]').addEventListener('click',()=>show(target-1,true));
  hero.querySelector('[data-hero-next]').addEventListener('click',()=>show(target+1,true));
  dots.forEach(dot=>dot.addEventListener('click',()=>show(Number(dot.dataset.heroGoto),true)));
  play.addEventListener('click',()=>{
    intentPlay=!intentPlay;
    if(intentPlay){ignoreHover=true;status.textContent='';}
    sync();
  });
  hero.addEventListener('focusin',event=>{if(event.target!==play)pause();});
  hero.addEventListener('focusout',()=>requestAnimationFrame(sync));
  hero.addEventListener('pointerenter',event=>{if(event.pointerType==='mouse'){hovered=true;sync();}});
  hero.addEventListener('pointerleave',event=>{if(event.pointerType==='mouse'){hovered=false;ignoreHover=false;sync();}});
  hero.addEventListener('keydown',event=>{
    if(!event.target.closest('.hp-hero-controls button'))return;
    const number={ArrowLeft:target-1,ArrowRight:target+1,Home:0,End:slides.length-1}[event.key];
    if(number===undefined)return;
    event.preventDefault();show(number,true);
  });
  hero.addEventListener('pointerdown',event=>{
    if(event.pointerType==='mouse'||event.clientX<24||event.target.closest('a,button,input,select,textarea'))return;
    gesture={x:event.clientX,y:event.clientY};pause();
  });
  hero.addEventListener('pointerup',event=>{
    if(!gesture)return;
    const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;gesture=undefined;
    if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)show(target+(dx<0?1:-1),true);
  });
  hero.addEventListener('pointercancel',()=>{gesture=undefined;});
  document.addEventListener('visibilitychange',sync);
  motion.addEventListener('change',()=>{if(motion.matches)intentPlay=false;sync();});
  if('IntersectionObserver'in window){new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;sync();},{threshold:.12}).observe(hero);}
  hero.dataset.enhanced='true';hero.dataset.slide='0';hero.querySelector('.hp-hero-controls').inert=false;hero.querySelector('.hp-hero-controls').removeAttribute('aria-hidden');
  hovered=hero.matches(':hover')&&matchMedia('(hover: hover)').matches;sync();
  hero.addEventListener('fcg:hero-photo',()=>{delete hero.dataset.photoReady;show(index,true);});
  if(nexus){ready=true;sync();}else ensureImage(0).finally(()=>{ready=true;sync();});
})();

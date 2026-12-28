(function(){
  'use strict';
  const $=(selector,root=document)=>root.querySelector(selector);
  const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));
  const data=window.TVSU_DATA;

  function buildTicker(targetId,items){
    const host=document.getElementById(targetId);
    if(!host||!items?.length) return;
    const content=items.map(label=>`<span class="ticker-pill">${escapeHTML(label)}</span>`).join('');
    host.innerHTML=`<div class="ticker-group">${content}</div><div class="ticker-group" aria-hidden="true">${content}</div>`;
  }
  function escapeHTML(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}

  function keepOneLetterWordsWithNext(text){
    return text.replace(/(^|[^\p{L}])([всукоаи])\s+(?=\p{L})/giu,'$1$2\u00A0');
  }

  function initPhrases(){
    const phrases=[
      'Исследуем новое\u00A0— развиваем Россию',
      'Это твой университет',
      'Вперёд к открытиям',
      'Пространство ярких идей и больших возможностей',
      'Задаём тренды в науке'
    ].map(keepOneLetterWordsWithNext);
    const track=$('#phraseTrack');
    if(!track) return;
    const phraseNode=$('.hero-phrase',track);
    if(!phraseNode) return;
    let index=0;
    const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    phraseNode.textContent=phrases[0];
    track.classList.add('is-visible');
    window.setInterval(()=>{
      index=(index+1)%phrases.length;
      track.classList.remove('is-visible');
      track.classList.add('is-leaving');
      window.setTimeout(()=>{
        phraseNode.textContent=phrases[index];
        track.classList.remove('is-leaving');
        track.classList.add('is-entering');
        if(reduced){track.classList.remove('is-entering');track.classList.add('is-visible');return;}
        requestAnimationFrame(()=>requestAnimationFrame(()=>{
          track.classList.remove('is-entering');track.classList.add('is-visible');
        }));
      },reduced?0:430);
    },6200);
  }


  function initMobileHeroContentSpacing(){
    const stage=$('.hero-stage'),content=$('.hero-content'),header=$('.site-header'),ribbons=$('.hero-ribbons');
    if(!stage||!content||!header||!ribbons) return;

    let frame=0;
    const media=window.matchMedia('(max-width:720px)');
    const update=()=>{
      if(frame) cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        frame=0;
        if(!media.matches){
          content.style.removeProperty('--hero-content-top');
          content.style.removeProperty('--hero-content-bottom');
          return;
        }

        /*
         * Keep all measurements in hero-stage-local coordinates.
         * The header is fixed to the viewport while hero-stage moves with the
         * document. Subtracting stageRect.top from headerRect.bottom made the
         * top inset grow with scrollY whenever mobile browser chrome emitted a
         * visualViewport resize event. Use the fixed header's own height and
         * the ribbons' offset inside the stage instead.
         */
        const stageRect=stage.getBoundingClientRect();
        const ribbonsRect=ribbons.getBoundingClientRect();
        const headerHeight=header.getBoundingClientRect().height;
        const stageHeight=stage.clientHeight||stageRect.height;
        const ribbonsTopInStage=ribbonsRect.top-stageRect.top;
        const gap=Math.max(14,Math.min(22,window.innerWidth*.045));
        const top=Math.max(0,headerHeight+gap);
        const bottom=Math.max(0,stageHeight-ribbonsTopInStage+gap);
        const topValue=`${top}px`;
        const bottomValue=`${bottom}px`;

        /* Avoid redundant style writes when only the page scroll position changed. */
        if(content.style.getPropertyValue('--hero-content-top')!==topValue){
          content.style.setProperty('--hero-content-top',topValue);
        }
        if(content.style.getPropertyValue('--hero-content-bottom')!==bottomValue){
          content.style.setProperty('--hero-content-bottom',bottomValue);
        }
      });
    };

    const observer=typeof ResizeObserver==='function'?new ResizeObserver(update):null;
    if(observer){observer.observe(stage);observer.observe(header);observer.observe(ribbons);}
    window.addEventListener('resize',update,{passive:true});
    window.addEventListener('orientationchange',update,{passive:true});
    if(window.visualViewport) window.visualViewport.addEventListener('resize',update,{passive:true});
    if(media.addEventListener) media.addEventListener('change',update);
    else if(media.addListener) media.addListener(update);
    update();
  }

  function initNavigation(){
    const header=$('#siteHeader'),toggle=$('#menuToggle'),nav=$('#mainNav');
    if(!header||!toggle||!nav) return;
    const closeMenu=()=>{toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-label','Открыть меню');nav.classList.remove('is-open');document.body.classList.remove('menu-open')};
    toggle.addEventListener('click',()=>{
      const opening=toggle.getAttribute('aria-expanded')!=='true';
      toggle.setAttribute('aria-expanded',String(opening));
      toggle.setAttribute('aria-label',opening?'Закрыть меню':'Открыть меню');
      nav.classList.toggle('is-open',opening);document.body.classList.toggle('menu-open',opening);
    });
    nav.addEventListener('click',event=>{if(event.target.closest('a')) closeMenu()});
    document.addEventListener('keydown',event=>{if(event.key==='Escape') closeMenu()});
    let headerTick=false;
    window.addEventListener('scroll',()=>{
      if(headerTick) return;
      headerTick=true;requestAnimationFrame(()=>{header.classList.toggle('is-scrolled',window.scrollY>16);headerTick=false});
    },{passive:true});
    const links=$$('.nav-link');
    const sections=$$('main section[id]').filter(section=>links.some(link=>link.getAttribute('href')===`#${section.id}`));
    if('IntersectionObserver' in window){
      const observer=new IntersectionObserver(entries=>{
        entries.forEach(entry=>{
          if(!entry.isIntersecting) return;
          links.forEach(link=>{
            const active=link.getAttribute('href')===`#${entry.target.id}`;
            link.classList.toggle('is-active',active);
            if(active) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
          });
        });
      },{rootMargin:'-35% 0px -55% 0px',threshold:0});
      sections.forEach(section=>observer.observe(section));
    }
  }

  function initOpportunityCycle(){
    const pills=$$('.opportunity-pill');
    if(!pills.length||window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let index=0;
    pills[index].classList.add('is-active');
    window.setInterval(()=>{
      pills[index].classList.remove('is-active');
      index=(index+1)%pills.length;
      pills[index].classList.add('is-active');
    },1700);
  }

  function initDirections(){
    const cards=$$('.direction-card');
    const finder=$('#programFinder');
    const header=$('#siteHeader');
    cards.forEach(card=>card.addEventListener('click',()=>{
      const direction=card.dataset.direction;
      window.dispatchEvent(new CustomEvent('tvsu:direction-select',{detail:{direction}}));
      if(finder){
        const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.requestAnimationFrame(()=>{
          const offset=(header?.offsetHeight||0)+16;
          const target=Math.max(0,finder.getBoundingClientRect().top+window.scrollY-offset);
          window.scrollTo({top:target,behavior:reduced?'auto':'smooth'});
        });
      }
      const search=$('#programSearch');
      if(search) window.setTimeout(()=>search.blur(),450);
    }));
  }

  function initFinalReveal(){
    const section=$('#contacts');
    if(!section) return;
    if(!('IntersectionObserver' in window)){section.classList.add('is-visible');return;}
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){section.classList.add('is-visible');observer.disconnect();}
    },{threshold:.18});
    observer.observe(section);
  }

  document.addEventListener('DOMContentLoaded',()=>{
    if(data){buildTicker('facultyTicker',data.faculties);buildTicker('programTicker',data.tickerPrograms)}
    initMobileHeroContentSpacing();
    initPhrases();initNavigation();initOpportunityCycle();initDirections();initFinalReveal();
  });
})();

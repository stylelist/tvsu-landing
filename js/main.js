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


  function initHeroContentVerticalBalance(){
    const stage=$('.hero-stage'),content=$('.hero-content'),header=$('.site-header'),ribbons=$('.hero-ribbons');
    const brandPanel=$('#heroBrandPanel'),universityLink=$('.hero-link');
    if(!stage||!content||!header||!ribbons||!brandPanel||!universityLink) return;

    let frame=0;
    const mobile=window.matchMedia('(max-width:720px)');
    const numberFromCss=(value)=>{
      const parsed=parseFloat(value);
      return Number.isFinite(parsed)?parsed:0;
    };

    const update=()=>{
      if(frame) cancelAnimationFrame(frame);
      frame=requestAnimationFrame(()=>{
        frame=0;

        if(mobile.matches){
          /* The fixed header and the ticker rows define the usable mobile area.
             All offsets are measured in hero-stage-local coordinates, so a
             normal page scroll or browser-chrome resize cannot become an inset. */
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
          if(content.style.getPropertyValue('--hero-content-top')!==topValue){
            content.style.setProperty('--hero-content-top',topValue);
          }
          if(content.style.getPropertyValue('--hero-content-bottom')!==bottomValue){
            content.style.setProperty('--hero-content-bottom',bottomValue);
          }
        }else{
          content.style.removeProperty('--hero-content-top');
          content.style.removeProperty('--hero-content-bottom');
        }

        /* Measure the group relative to hero-content so its own balance
           transform cancels out. Use the exact CSS top inset on phones and the
           layout offset on desktop. The brand-zone delta retains subpixel
           placement; panel.offsetTop excludes the independent sway transform. */
        const stageRect=stage.getBoundingClientRect();
        const contentRect=content.getBoundingClientRect();
        const brandZoneRect=$('.hero-brand-zone').getBoundingClientRect();
        const linkRect=universityLink.getBoundingClientRect();
        const ribbonsRect=ribbons.getBoundingClientRect();
        const headerHeight=header.getBoundingClientRect().height;
        const contentLayoutTop=mobile.matches
          ?numberFromCss(content.style.getPropertyValue('--hero-content-top'))
          :content.offsetTop;
        const panelPseudoTop=numberFromCss(getComputedStyle(brandPanel,'::before').top);
        const panelAnimationName=getComputedStyle(brandPanel).animationName;
        /* The sway keyframes average -0.625px vertically. The clearances
           below absorb the remaining sway envelope without changing the sway. */
        const swayMean=panelAnimationName==='none'?0:-0.625;
        const visiblePanelTop=contentLayoutTop+(brandZoneRect.top-contentRect.top)+brandPanel.offsetTop+panelPseudoTop+swayMean;
        const ctaBottom=contentLayoutTop+(linkRect.bottom-contentRect.top);
        const availableTop=headerHeight;
        const availableBottom=ribbonsRect.top-stageRect.top;
        const topGap=visiblePanelTop-availableTop;
        const bottomGap=availableBottom-ctaBottom;
        let balance=(bottomGap-topGap)/2;

        /* Keep a small safety margin where the composition fits; if a very
           short viewport cannot contain it, centre the full group and let the
           section's existing minimum-height rules provide natural page scroll. */
        const minimumClearance=panelAnimationName==='none'?10:12;
        const minShift=availableTop+minimumClearance-visiblePanelTop;
        const maxShift=availableBottom-10-ctaBottom;
        if(minShift<=maxShift) balance=Math.max(minShift,Math.min(maxShift,balance));
        else balance=(availableTop+availableBottom-visiblePanelTop-ctaBottom)/2;

        const balanceValue=`${Math.round(balance)}px`;
        if(content.style.getPropertyValue('--hero-content-balance-y')!==balanceValue){
          content.style.setProperty('--hero-content-balance-y',balanceValue);
        }
      });
    };

    const observer=typeof ResizeObserver==='function'?new ResizeObserver(update):null;
    if(observer){
      observer.observe(stage);
      observer.observe(header);
      observer.observe(ribbons);
      observer.observe(content);
      observer.observe(brandPanel);
      observer.observe(universityLink);
    }
    window.addEventListener('resize',update,{passive:true});
    window.addEventListener('orientationchange',update,{passive:true});
    if(window.visualViewport) window.visualViewport.addEventListener('resize',update,{passive:true});
    if(mobile.addEventListener) mobile.addEventListener('change',update);
    else if(mobile.addListener) mobile.addListener(update);
    if(document.fonts?.ready) document.fonts.ready.then(update);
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
    const links=$$('.nav-link');
    const linkIds=new Set(links.map(link=>link.getAttribute('href')?.slice(1)).filter(Boolean));
    /* The game is a separate section in the DOM, but belongs to Student life
       for navigation. data-nav-section maps it to the existing #life link. */
    const sections=$$('main section[id]').map(section=>({
      section,
      navId:section.dataset.navSection||section.id
    })).filter(item=>linkIds.has(item.navId));

    let navigationFrame=0;
    const updateNavigation=()=>{
      navigationFrame=0;
      header.classList.toggle('is-scrolled',window.scrollY>16);
      if(!sections.length) return;

      const headerBottom=header.getBoundingClientRect().bottom;
      const viewportHeight=window.innerHeight||document.documentElement.clientHeight;
      /* One stable reading line avoids IntersectionObserver callback races
         when two adjacent sections cross the observer band at the same time. */
      const activationY=Math.max(headerBottom+12,Math.min(viewportHeight*.42,viewportHeight-32));
      let current=sections[0];
      for(const item of sections){
        const rect=item.section.getBoundingClientRect();
        if(rect.top<=activationY) current=item;
        else break;
      }
      const activeHref=`#${current.navId}`;
      links.forEach(link=>{
        const active=link.getAttribute('href')===activeHref;
        link.classList.toggle('is-active',active);
        if(active) link.setAttribute('aria-current','page');
        else link.removeAttribute('aria-current');
      });
    };
    const scheduleNavigationUpdate=()=>{
      if(navigationFrame) return;
      navigationFrame=requestAnimationFrame(updateNavigation);
    };
    window.addEventListener('scroll',scheduleNavigationUpdate,{passive:true});
    window.addEventListener('resize',scheduleNavigationUpdate,{passive:true});
    window.addEventListener('hashchange',scheduleNavigationUpdate);
    window.addEventListener('pageshow',scheduleNavigationUpdate);
    if('ResizeObserver' in window){
      const sectionObserver=new ResizeObserver(scheduleNavigationUpdate);
      sections.forEach(item=>sectionObserver.observe(item.section));
      sectionObserver.observe(header);
    }
    scheduleNavigationUpdate();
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
    initHeroContentVerticalBalance();
    initPhrases();initNavigation();initOpportunityCycle();initDirections();initFinalReveal();
  });
})();

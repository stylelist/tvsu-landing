(function(){
  'use strict';

  function initAccordion(root){
    const items=Array.from(root.querySelectorAll('.faq-item'));
    if(!items.length) return;

    const parts=items.map(item=>({
      item,
      button:item.querySelector('.faq-question'),
      panel:item.querySelector('.faq-answer')
    })).filter(part=>part.button&&part.panel);

    function setOpen(part,open){
      part.item.classList.toggle('is-open',open);
      part.button.setAttribute('aria-expanded',String(open));
      part.panel.setAttribute('aria-hidden',String(!open));
      part.panel.inert=!open;
    }

    // Keep answer panels in the layout so CSS can animate intrinsic height
    // (with a grid-track fallback in browsers without interpolate-size).
    // Closed panels are collapsed and inert rather than display:none.
    parts.forEach(part=>{
      const initiallyOpen=part.item.classList.contains('is-open')||part.button.getAttribute('aria-expanded')==='true';
      part.panel.hidden=false;
      setOpen(part,initiallyOpen);
    });

    parts.forEach(part=>part.button.addEventListener('click',()=>{
      const shouldOpen=!part.item.classList.contains('is-open');
      if(shouldOpen){
        parts.forEach(other=>{
          if(other!==part&&other.item.classList.contains('is-open')) setOpen(other,false);
        });
      }
      setOpen(part,shouldOpen);
    }));
  }

  document.addEventListener('DOMContentLoaded',()=>{
    document.querySelectorAll('[data-faq-accordion]').forEach(initAccordion);
  });
})();

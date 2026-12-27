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

    // FAQ state is intentionally not restored from markup or browser storage:
    // every page load starts with all answers closed and requires a user action.
    // Keep panels in the layout after initialization so the CSS height animation
    // can run; the collapsed state remains inert and inaccessible.
    parts.forEach(part=>{
      part.panel.hidden=false;
      setOpen(part,false);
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

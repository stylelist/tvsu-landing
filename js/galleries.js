(function(){
  'use strict';
  const galleryData = {
    buildings: [
      {src:'./assets/images/buildings/building-01-main.webp', alt:'Учебный корпус ТвГУ, фасад исторического здания'},
      {src:'./assets/images/buildings/building-02.webp', alt:'Учебный корпус ТвГУ, входная группа'},
      {src:'./assets/images/buildings/building-03.webp', alt:'Здание одного из учебных корпусов ТвГУ'},
      {src:'./assets/images/buildings/building-04-b.webp', alt:'Корпус «Б» Тверского государственного университета'},
      {src:'./assets/images/buildings/building-05.webp', alt:'Учебное здание ТвГУ, корпус № 6'},
      {src:'./assets/images/buildings/building-06.webp', alt:'Учебное здание ТвГУ, корпус № 4'},
      {src:'./assets/images/buildings/building-07.webp', alt:'Учебное здание ТвГУ, корпус № 7'}
    ],
    dormitories: [
      {src:'./assets/images/dormitories/dormitory-01-blocks-4-5.webp', alt:'Общежития ТвГУ, корпуса № 4 и 5'},
      {src:'./assets/images/dormitories/dormitory-02-blocks-4-5.webp', alt:'Жилые корпуса студенческого кампуса ТвГУ'},
      {src:'./assets/images/dormitories/dormitory-03-blocks-1-2.webp', alt:'Общежития ТвГУ, корпуса № 1 и 2'},
      {src:'./assets/images/dormitories/dormitory-04-residential.webp', alt:'Общий вид жилого корпуса студенческого кампуса'}
    ],
    'student-life': [
      {src:'./assets/images/student-life/event-01-gala-path.webp', alt:'Участники гала-концерта «Путь» в ТвГУ'},
      {src:'./assets/images/student-life/event-02-student-lounge.webp', alt:'Встреча в пространстве «Гостиная ТвГУ»'},
      {src:'./assets/images/student-life/event-03-performance.webp', alt:'Студенческое сценическое выступление'},
      {src:'./assets/images/student-life/event-04-together-concert.webp', alt:'Концертная программа «Вместе» в ТвГУ'},
      {src:'./assets/images/student-life/event-05-stage.webp', alt:'Выступление участников творческого мероприятия'},
    ]
  };

  function initGallery(root, key, items){
    const image = root.querySelector('.gallery-image');
    const counter = root.querySelector('.gallery-counter');
    const pagesWrap = root.querySelector('.gallery-pages');
    const prev = root.querySelector('.gallery-prev');
    const next = root.querySelector('.gallery-next');
    if(!image || !counter || !pagesWrap || !prev || !next || !items.length) return;

    let index = 0;
    let pointerStart = null;
    let loadToken = 0;
    root.tabIndex = 0;
    root.setAttribute('role','group');
    root.setAttribute('aria-label',`Фотогалерея: ${items.length} изображений`);

    function getVisiblePages(current,total){
      if(total<=7) return Array.from({length:total},(_,page)=>page);
      const selected=[...new Set([0,current-1,current,current+1,total-1].filter(page=>page>=0&&page<total))].sort((a,b)=>a-b);
      const result=[];
      selected.forEach((page,position)=>{
        if(position && page-selected[position-1]>1) result.push(null);
        result.push(page);
      });
      return result;
    }

    function renderPagination(){
      pagesWrap.replaceChildren();
      getVisiblePages(index,items.length).forEach(page=>{
        if(page===null){
          const ellipsis=document.createElement('span');
          ellipsis.className='gallery-ellipsis';
          ellipsis.setAttribute('aria-hidden','true');
          ellipsis.textContent='…';
          pagesWrap.appendChild(ellipsis);
          return;
        }
        const button=document.createElement('button');
        button.type='button';
        button.className='gallery-page'+(page===index?' is-active':'');
        button.textContent=String(page+1);
        button.setAttribute('aria-label',`Открыть фотографию ${page+1} из ${items.length}`);
        if(page===index) button.setAttribute('aria-current','page');
        button.addEventListener('click',()=>show(page));
        pagesWrap.appendChild(button);
      });
      prev.disabled=index===0;
      next.disabled=index===items.length-1;
      counter.textContent=`${index+1} / ${items.length}`;
    }

    function show(nextIndex){
      const target=Math.max(0,Math.min(items.length-1,nextIndex));
      if(target===index) return;
      index=target;
      const item=items[index];
      const token=++loadToken;
      image.classList.add('is-changing');
      const loader=new Image();
      const applyImage=()=>{
        if(token!==loadToken) return;
        image.src=item.src;
        image.alt=item.alt;
        image.classList.remove('is-changing');
      };
      loader.onload=applyImage;
      loader.onerror=applyImage;
      loader.src=item.src;
      renderPagination();
    }

    prev.addEventListener('click',()=>show(index-1));
    next.addEventListener('click',()=>show(index+1));
    root.addEventListener('keydown',event=>{
      if(event.key==='ArrowLeft'){event.preventDefault();show(index-1)}
      if(event.key==='ArrowRight'){event.preventDefault();show(index+1)}
    });
    root.addEventListener('pointerdown',event=>{pointerStart=event.clientX},{passive:true});
    root.addEventListener('pointerup',event=>{
      if(pointerStart===null) return;
      const delta=event.clientX-pointerStart;
      if(Math.abs(delta)>45) show(index+(delta<0?1:-1));
      pointerStart=null;
    },{passive:true});
    root.addEventListener('pointercancel',()=>{pointerStart=null},{passive:true});
    renderPagination();
  }

  document.addEventListener('DOMContentLoaded',()=>{
    document.querySelectorAll('[data-gallery]').forEach(root=>{
      const key=root.dataset.gallery;
      if(galleryData[key]) initGallery(root,key,galleryData[key]);
    });
  });
})();

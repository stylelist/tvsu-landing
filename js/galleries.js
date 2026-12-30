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
      {src:'./assets/images/student-life/event-05-stage.webp', alt:'Выступление участников творческого мероприятия'}
    ]
  };

  function initGallery(root, key, items){
    const image = root.querySelector('.gallery-image');
    const imageWrap = root.querySelector('.gallery-image-wrap');
    const counter = root.querySelector('.gallery-counter');
    const pagesWrap = root.querySelector('.gallery-pages');
    const prev = root.querySelector('.gallery-prev');
    const next = root.querySelector('.gallery-next');
    if(!image || !imageWrap || !counter || !pagesWrap || !prev || !next || !items.length) return;

    let index = 0;
    let pointerGesture = null;
    let preview = null;
    let activeTransition = null;
    let queuedTarget = null;
    let pendingTarget = null;
    let requestToken = 0;
    let wheelDistance = 0;
    let wheelTimer = 0;
    let galleryLoadingStarted = false;
    let galleryObserver = null;
    const imageCache = new Map();
    const pageButtons = new Map();
    let pageLayoutKey = '';
    const transitionDuration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 360;

    image.draggable = false;
    image.addEventListener('dragstart', event => event.preventDefault());
    root.tabIndex = 0;
    root.setAttribute('role','group');
    root.setAttribute('aria-label',`Фотогалерея: ${items.length} изображений`);

    const track = document.createElement('div');
    track.className = 'gallery-track';
    const currentSlide = document.createElement('div');
    currentSlide.className = 'gallery-slide';
    imageWrap.insertBefore(track, image);
    track.appendChild(currentSlide);
    currentSlide.appendChild(image);
    let activeSlide = currentSlide;

    function waitForDecodedImage(img){
      return new Promise((resolve,reject)=>{
        let settled=false;
        let decoding=false;
        const finish=(ok,value)=>{
          if(settled) return;
          settled=true;
          img.removeEventListener('load',onLoad);
          img.removeEventListener('error',onError);
          if(ok) resolve(value); else reject(value);
        };
        const decodeIfReady=()=>{
          if(settled || decoding || !img.complete) return;
          if(!img.naturalWidth){finish(false,new Error('Не удалось загрузить фотографию'));return;}
          decoding=true;
          const decoded=typeof img.decode==='function' ? img.decode() : Promise.resolve();
          Promise.resolve(decoded).then(()=>finish(true,img),()=>{
            // Some browsers reject decode() for an already decoded cached image.
            if(img.complete && img.naturalWidth>0) finish(true,img);
            else finish(false,new Error('Не удалось подготовить фотографию'));
          });
        };
        const onLoad=()=>decodeIfReady();
        const onError=()=>finish(false,new Error('Ошибка загрузки фотографии'));
        img.addEventListener('load',onLoad);
        img.addEventListener('error',onError);
        if(img.complete) queueMicrotask(decodeIfReady);
      });
    }

    function setImagePriority(img,priority){
      img.loading='eager';
      img.decoding='async';
      if('fetchPriority' in img) img.fetchPriority=priority;
    }

    function imageEntry(position,priority='low'){
      if(position<0 || position>=items.length) return null;
      if(imageCache.has(position)){
        const cached=imageCache.get(position);
        if(priority==='high') setImagePriority(cached.image,'high');
        return cached;
      }
      const img=new Image();
      setImagePriority(img,priority);
      img.alt=items[position].alt;
      img.draggable=false;
      img.className='gallery-image';
      img.addEventListener('dragstart',event=>event.preventDefault());
      const entry={image:img,promise:null,loaded:false};
      imageCache.set(position,entry);
      entry.promise=waitForDecodedImage(img).then(decoded=>{
        entry.loaded=true;
        return decoded;
      }).catch(error=>{
        // A failed request must not poison the cache forever; a later attempt can retry.
        if(imageCache.get(position)===entry) imageCache.delete(position);
        throw error;
      });
      img.src=new URL(items[position].src,document.baseURI).href;
      return entry;
    }

    function ensureImage(position,priority='low'){
      const entry=imageEntry(position,priority);
      return entry ? entry.promise : Promise.reject(new Error('Фотография вне диапазона'));
    }

    // Load only when this gallery approaches the viewport. The active image gets
    // high priority; immediate neighbours are decoded in the background at low
    // priority. Successfully fetched nodes stay in the small in-page cache so
    // revisiting a photo does not create another request or decode cycle.
    // The full gallery set is only 16 photographs, so retaining visited entries is bounded.
    function preloadNeighbors(){
      if(!galleryLoadingStarted) return;
      if(index>0) ensureImage(index-1,'low').catch(()=>{});
      if(index+1<items.length) ensureImage(index+1,'low').catch(()=>{});
    }

    // After this gallery approaches the viewport, progressively prepare its
    // remaining bounded image set during idle time at low network priority.
    let backgroundPreloadStarted=false;
    let backgroundPreloadCursor=0;
    function scheduleBackgroundPreload(){
      if(!galleryLoadingStarted || backgroundPreloadStarted) return;
      backgroundPreloadStarted=true;
      const runNext=()=>{
        while(backgroundPreloadCursor<items.length && imageCache.has(backgroundPreloadCursor)) backgroundPreloadCursor++;
        if(backgroundPreloadCursor>=items.length) return;
        const position=backgroundPreloadCursor++;
        ensureImage(position,'low').catch(()=>{});
        if(backgroundPreloadCursor<items.length){
          if('requestIdleCallback' in window) window.requestIdleCallback(runNext,{timeout:1200});
          else window.setTimeout(runNext,180);
        }
      };
      if('requestIdleCallback' in window) window.requestIdleCallback(runNext,{timeout:1000});
      else window.setTimeout(runNext,120);
    }

    function startGalleryLoading(){
      if(galleryLoadingStarted) return;
      galleryLoadingStarted=true;
      setImagePriority(image,'high');
      ensureImage(index,'high').catch(()=>{});
      // Start neighbouring requests immediately after the active request is
      // marked high priority; the browser schedules them with lower priority.
      preloadNeighbors();
      scheduleBackgroundPreload();
      if(galleryObserver){galleryObserver.disconnect();galleryObserver=null;}
    }

    const initialEntry={image,promise:waitForDecodedImage(image),loaded:false};
    initialEntry.promise=initialEntry.promise.then(decoded=>{
      initialEntry.loaded=true;
      return decoded;
    }).catch(error=>{
      if(imageCache.get(0)===initialEntry) imageCache.delete(0);
      throw error;
    });
    initialEntry.promise.catch(()=>{});
    imageCache.set(0,initialEntry);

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
      const visible=getVisiblePages(index,items.length);
      const layoutKey=visible.map(page=>page===null?'ellipsis':page).join('|');
      // Keep page button nodes stable where possible so active/hover transitions
      // animate between states instead of flashing newly-created elements.
      if(layoutKey!==pageLayoutKey){
        pagesWrap.replaceChildren();
        pageButtons.clear();
        visible.forEach(page=>{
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
          button.className='gallery-page';
          button.textContent=String(page+1);
          button.setAttribute('aria-label',`Открыть фотографию ${page+1} из ${items.length}`);
          button.addEventListener('click',()=>show(page));
          pageButtons.set(page,button);
          pagesWrap.appendChild(button);
        });
        pageLayoutKey=layoutKey;
      }
      pageButtons.forEach((button,page)=>{
        const active=page===index;
        button.classList.toggle('is-active',active);
        if(active) button.setAttribute('aria-current','page');
        else button.removeAttribute('aria-current');
      });
      const atStart=index===0;
      const atEnd=index===items.length-1;
      prev.disabled=atStart;
      next.disabled=atEnd;
      prev.classList.toggle('is-edge-disabled',atStart);
      next.classList.toggle('is-edge-disabled',atEnd);
      prev.setAttribute('aria-disabled',String(atStart));
      next.setAttribute('aria-disabled',String(atEnd));
      counter.textContent=`${index+1} / ${items.length}`;
    }

    function resetTrack(){
      track.classList.remove('is-animating');
      track.style.transition='none';
      track.style.transform='translate3d(0,0,0)';
      track.replaceChildren(activeSlide);
      preview=null;
    }

    function preparePreview(target){
      if(target<0 || target>=items.length) return null;
      const direction=target>index?1:-1;
      const entry=imageCache.get(target);
      if(!entry || !entry.image.complete || !entry.image.naturalWidth) return null;
      const incoming=document.createElement('div');
      incoming.className='gallery-slide';
      incoming.appendChild(entry.image);
      const width=imageWrap.clientWidth || 1;
      const base=direction>0?0:-width;
      track.classList.remove('is-animating');
      track.style.transition='none';
      if(direction>0) track.replaceChildren(activeSlide,incoming);
      else track.replaceChildren(incoming,activeSlide);
      track.style.transform=`translate3d(${base}px,0,0)`;
      void track.offsetWidth;
      preview={target,direction,incoming,width,base,currentOffset:base};
      return preview;
    }

    function finishTransition(state,commit){
      if(!activeTransition || activeTransition!==state) return;
      if(state.timer) window.clearTimeout(state.timer);
      track.removeEventListener('transitionend',state.onEnd);
      if(commit){
        index=state.target;
        activeSlide=state.incoming;
      }
      activeTransition=null;
      track.classList.remove('is-animating');
      track.style.transition='none';
      track.style.transform='translate3d(0,0,0)';
      track.replaceChildren(activeSlide);
      preview=null;
      renderPagination();
      if(commit) preloadNeighbors();

      const queued=queuedTarget;
      queuedTarget=null;
      if(queued!==null && queued!==index) show(queued);
    }

    function animatePreview(commit){
      if(!preview || activeTransition) return;
      const state=preview;
      const end=commit?state.base-state.direction*state.width:state.base;
      activeTransition=state;
      track.classList.add('is-animating');
      track.style.transition=`transform ${transitionDuration}ms cubic-bezier(.22,.72,.24,1)`;
      state.onEnd=event=>{
        if(event.target===track && event.propertyName==='transform') finishTransition(state,commit);
      };
      track.addEventListener('transitionend',state.onEnd);
      state.timer=window.setTimeout(()=>finishTransition(state,commit),transitionDuration+100);
      requestAnimationFrame(()=>{
        if(activeTransition===state) track.style.transform=`translate3d(${end}px,0,0)`;
      });
    }

    function show(nextIndex){
      const target=Math.max(0,Math.min(items.length-1,nextIndex));
      if(activeTransition || pendingTarget!==null){queuedTarget=target;return;}
      if(target===index) return;
      if(preview) resetTrack();
      const token=++requestToken;
      startGalleryLoading();
      pendingTarget=target;
      ensureImage(target,'high').then(()=>{
        if(token!==requestToken || pendingTarget!==target) return;
        pendingTarget=null;
        const state=preparePreview(target);
        if(state){state.programmatic=true;animatePreview(true);}
      }).catch(()=>{
        if(token===requestToken && pendingTarget===target) pendingTarget=null;
      });
    }

    function cancelDragPreview(){
      if(preview && !activeTransition) animatePreview(false);
    }

    function updateDragPreview(gesture,dx,direction){
      const target=index+direction;
      if(target<0 || target>=items.length){
        if(preview && !activeTransition) resetTrack();
        gesture.direction=direction;
        gesture.previewTarget=null;
        gesture.loadingTarget=null;
        return;
      }
      gesture.latestDx=dx;
      if(gesture.direction!==direction || gesture.previewTarget!==target){
        if(preview && !activeTransition) resetTrack();
        gesture.direction=direction;
        gesture.previewTarget=target;
        gesture.loadingTarget=target;
        const gestureRef=gesture;
        startGalleryLoading();
        ensureImage(target,'high').then(()=>{
          if(pointerGesture!==gestureRef || activeTransition || gestureRef.direction!==direction || gestureRef.previewTarget!==target) return;
          gestureRef.loadingTarget=null;
          if(!preview || preview.target!==target) preparePreview(target);
          applyDragOffset(gestureRef.latestDx,direction);
        }).catch(()=>{
          if(pointerGesture===gestureRef){gestureRef.previewTarget=null;gestureRef.loadingTarget=null;}
        });
        return;
      }
      if(!preview && gesture.loadingTarget===target) return;
      applyDragOffset(dx,direction);
    }

    function applyDragOffset(dx,direction){
      const state=preview;
      if(!state || state.direction!==direction) return;
      const offset=direction>0
        ? Math.max(-state.width-24,Math.min(18,dx))
        : Math.max(-state.width-18,Math.min(24,-state.width+dx));
      state.currentOffset=offset;
      track.style.transform=`translate3d(${offset}px,0,0)`;
    }

    prev.addEventListener('click',()=>show(index-1));
    next.addEventListener('click',()=>show(index+1));
    root.addEventListener('keydown',event=>{
      if(event.target.closest('button')) return;
      if(event.key==='ArrowLeft'){event.preventDefault();show(index-1);}
      if(event.key==='ArrowRight'){event.preventDefault();show(index+1);}
    });

    imageWrap.addEventListener('pointerdown',event=>{
      startGalleryLoading();
      if(activeTransition || pendingTarget!==null || (preview && preview.programmatic) || !event.isPrimary || (event.pointerType==='mouse' && event.button!==0)) return;
      pointerGesture={id:event.pointerId,startX:event.clientX,startY:event.clientY,latestDx:0,horizontal:false,cancelled:false,direction:0,previewTarget:null};
    },{passive:true});

    imageWrap.addEventListener('pointermove',event=>{
      if(!pointerGesture || event.pointerId!==pointerGesture.id || pointerGesture.cancelled || activeTransition) return;
      const dx=event.clientX-pointerGesture.startX;
      const dy=event.clientY-pointerGesture.startY;
      if(!pointerGesture.horizontal){
        if(Math.abs(dy)>10 && Math.abs(dy)>Math.abs(dx)*1.15){pointerGesture.cancelled=true;return;}
        if(Math.abs(dx)>9 && Math.abs(dx)>Math.abs(dy)*1.2){
          pointerGesture.horizontal=true;
          imageWrap.classList.add('is-dragging');
          try{imageWrap.setPointerCapture(event.pointerId);}catch(_){}
        }
      }
      if(!pointerGesture.horizontal) return;
      event.preventDefault();
      updateDragPreview(pointerGesture,dx,dx<0?1:-1);
    },{passive:false});

    function finishGesture(event){
      if(!pointerGesture || event.pointerId!==pointerGesture.id) return;
      const gesture=pointerGesture;
      pointerGesture=null;
      imageWrap.classList.remove('is-dragging');
      const dx=event.clientX-gesture.startX;
      const threshold=Math.max(48,Math.min(82,imageWrap.clientWidth*.14));
      if(gesture.horizontal && Math.abs(dx)>=threshold){
        const direction=dx<0?1:-1;
        const target=index+direction;
        if(target>=0 && target<items.length){
          if(preview && preview.target===target) animatePreview(true);
          else{
            if(preview && !activeTransition) resetTrack();
            show(target);
          }
        }else if(preview){animatePreview(false);}
      }else if(preview){animatePreview(false);}
      try{if(imageWrap.hasPointerCapture(event.pointerId)) imageWrap.releasePointerCapture(event.pointerId);}catch(_){}
    }

    imageWrap.addEventListener('pointerup',finishGesture,{passive:true});
    imageWrap.addEventListener('pointercancel',event=>{
      if(pointerGesture && event.pointerId===pointerGesture.id){pointerGesture=null;imageWrap.classList.remove('is-dragging');cancelDragPreview();}
    },{passive:true});
    imageWrap.addEventListener('lostpointercapture',()=>{
      if(pointerGesture){pointerGesture=null;imageWrap.classList.remove('is-dragging');cancelDragPreview();}
    },{passive:true});

    imageWrap.addEventListener('wheel',event=>{
      if(Math.abs(event.deltaX)<3 || Math.abs(event.deltaX)<=Math.abs(event.deltaY)*1.2) return;
      event.preventDefault();
      wheelDistance+=event.deltaX;
      if(wheelTimer) window.clearTimeout(wheelTimer);
      wheelTimer=window.setTimeout(()=>{
        const distance=wheelDistance;
        wheelDistance=0;
        wheelTimer=0;
        if(Math.abs(distance)>=55) show(index+(distance>0?1:-1));
      },90);
    },{passive:false});

    renderPagination();

    // Keep below-the-fold galleries out of the initial network burst. Start the
    // active image and its neighbours shortly before the gallery enters view.
    if('IntersectionObserver' in window){
      galleryObserver=new IntersectionObserver(entries=>{
        if(entries.some(entry=>entry.isIntersecting)) startGalleryLoading();
      },{root:null,rootMargin:'1200px 0px',threshold:0});
      galleryObserver.observe(root);
      root.addEventListener('focusin',startGalleryLoading,{once:true});
    }else{
      startGalleryLoading();
    }
  }

  document.addEventListener('DOMContentLoaded',()=>{
    document.querySelectorAll('[data-gallery]').forEach(root=>{
      const key=root.dataset.gallery;
      if(galleryData[key]) initGallery(root,key,galleryData[key]);
    });
  });
})();

(function(){
  'use strict';
  const DATA=window.TVSU_DATA;
  if(!DATA) return;

  const $=id=>document.getElementById(id);
  const search=$('programSearch');
  const faculty=$('facultyFilter');
  const score=$('scoreFilter');
  const admission=$('admissionType');
  const subjectHost=$('subjectOptions');
  const grid=$('programGrid');
  const count=$('resultCount');
  const activeLabel=$('activeFilterLabel');
  const empty=$('emptyState');
  const loadMore=$('loadMorePrograms');
  const PAGE_SIZE=9;
  const directionLabels={
    law:'Право',
    digital:'Цифровые технологии',
    biology:'Биология и экология',
    economics:'Экономика и управление',
    psychology:'Психология',
    languages:'Языки и коммуникации',
    history:'История и культура',
    education:'Педагогика'
  };

  let directionFilter='';
  let expandedId='';
  let currentResults=[];
  let renderedCount=0;
  let isFiltered=false;
  // В некоторых браузерах прокрутка документа округляется до целого CSS-пикселя.
  // Сохраняем дробный остаток, чтобы обратные изменения раскладки взаимно
  // сокращались, а погрешность не прибавлялась при каждом открытии/закрытии.
  let scrollCompensationRemainder=0;
  const checkedSubjects=new Set();
  const programs=Array.isArray(DATA.programs)?DATA.programs:[];
  const sourceDate=DATA.catalogMeta?.verifiedAt||'2026-12-27';
  const sourceTotal=Number(DATA.catalogMeta?.officialListedCount)||programs.length;

  function escapeHTML(value){
    return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }
  function directionName(id){return directionLabels[id]||'Направление';}
  function hasEgeData(program){
    return Boolean(program.admissions&&Array.isArray(program.admissions.budget)&&Array.isArray(program.admissions.paid));
  }
  function minGroupScore(group,selected){
    const options=Array.isArray(group?.options)?group.options:[];
    const matched=selected&&selected.size?options.filter(option=>selected.has(option[0])):[];
    const candidates=matched.length?matched:options;
    if(!candidates.length) return null;
    const values=candidates.map(option=>Number(option[1])).filter(Number.isFinite);
    return values.length?Math.min(...values):null;
  }
  function pathStats(groups,selected){
    if(!Array.isArray(groups)||!groups.length) return null;
    let total=0;
    for(const group of groups){
      const value=minGroupScore(group,selected);
      if(value===null) return null;
      total+=value;
    }
    return total;
  }
  function pathSupportsSubjects(groups,selected){
    if(!selected.size) return true;
    const available=new Set((groups||[]).flatMap(group=>(group.options||[]).map(option=>option[0])));
    return Array.from(selected).every(subject=>available.has(subject));
  }
  function admissionVariants(program){
    if(!hasEgeData(program)) return [];
    const variants=[
      {name:'Бюджет',kind:'budget',groups:program.admissions.budget||[],places:Number(program.budgetPlaces)||0},
      {name:'Платное',kind:'paid',groups:program.admissions.paid||[],places:Number(program.paidPlaces)||0}
    ].filter(path=>path.groups.length&&path.places>0);
    const type=admission.value;
    if(type==='budget') return variants.filter(path=>path.kind==='budget');
    if(type==='paid') return variants.filter(path=>path.kind==='paid');
    return variants;
  }
  function matchingEgePath(program,selected,scoreValue){
    const paths=admissionVariants(program);
    if(!paths.length) return false;
    return paths.some(path=>{
      if(!pathSupportsSubjects(path.groups,selected)) return false;
      if(scoreValue!==null){
        const required=pathStats(path.groups,selected);
        if(required===null||scoreValue<required) return false;
      }
      return true;
    });
  }
  function flattenText(program){
    return [program.code,program.name,program.profile,program.faculty,program.level,program.studyForm,program.duration,directionName(program.direction)]
      .filter(Boolean).join(' ').toLocaleLowerCase('ru');
  }
  function formatNumber(value){return new Intl.NumberFormat('ru-RU').format(value);}
  function formatPlaces(value){
    if(value===null||value===undefined||!Number.isFinite(Number(value))) return 'Не указано';
    return Number(value)===0?'Нет':formatNumber(Number(value));
  }
  function formatPrice(value){
    if(value===null||value===undefined||!Number.isFinite(Number(value))||Number(value)<=0) return 'Не указана';
    return `${formatNumber(Number(value))} ₽`;
  }
  function hasActiveFilters(term,selectedFaculty,scoreValue){
    return Boolean(term||selectedFaculty||directionFilter||checkedSubjects.size||scoreValue!==null||admission.value!=='any');
  }
  function renderSubjectFilters(){
    subjectHost.innerHTML=(DATA.subjects||[]).map((subject,index)=>{
      const id=`subject-${index}`;
      return `<span class="subject-option"><input type="checkbox" id="${id}" value="${escapeHTML(subject)}"><label for="${id}">${escapeHTML(subject)}</label></span>`;
    }).join('');
    subjectHost.querySelectorAll('input').forEach(input=>input.addEventListener('change',()=>{
      if(input.checked) checkedSubjects.add(input.value); else checkedSubjects.delete(input.value);
      render();
    }));
  }
  function renderFacultyOptions(){
    const values=[...new Set([...(DATA.faculties||[]),...programs.map(program=>program.faculty).filter(Boolean)])];
    values.forEach(item=>faculty.insertAdjacentHTML('beforeend',`<option value="${escapeHTML(item)}">${escapeHTML(item)}</option>`));
  }
  function formatExamGroup(group){
    const options=(group.options||[]).map(option=>`${escapeHTML(option[0])} <em>${escapeHTML(option[1])}</em>`).join(' <span aria-hidden="true">/</span> ');
    return `<div class="exam-group"><span class="exam-group-label">${escapeHTML(group.label)}</span><span class="exam-group-items">${options}</span></div>`;
  }
  function renderMeta(program){
    const fields=[
      ['Уровень',program.level],
      ['Форма обучения',program.studyForm],
      ['Срок обучения',program.duration],
      ['Бюджетных мест',formatPlaces(program.budgetPlaces)],
      ['Платных мест',formatPlaces(program.paidPlaces)],
      ['Стоимость в год',formatPrice(program.tuition)],
      ['Проходной балл прошлого года',program.passingScore===null||program.passingScore===undefined?'Не опубликован':String(program.passingScore)]
    ].filter(([,value])=>value!==null&&value!==undefined&&value!=='');
    return `<div class="program-meta-grid">${fields.map(([label,value])=>`<div class="program-meta-item"><span>${escapeHTML(label)}</span><strong>${escapeHTML(value)}</strong></div>`).join('')}</div>`;
  }
  function renderOtherEntranceTests(program){
    const tests=Array.isArray(program.additionalEntranceTests)?program.additionalEntranceTests:[];
    if(!tests.length) return '';
    return `<div class="additional-entrance-tests"><h4>Дополнительные вступительные испытания</h4><ul>${tests.map(test=>`<li>${escapeHTML(test.name)} — минимальный балл ${escapeHTML(test.minimum)}</li>`).join('')}</ul></div>`;
  }
  function renderAdmissionDetails(program){
    const otherTests=renderOtherEntranceTests(program);
    if(!hasEgeData(program)){
      return `<div class="program-admission-note">Для этого уровня обучения применяются вступительные испытания, установленные университетом. Актуальный перечень и требования смотри в официальной карточке программы.</div>${otherTests}`;
    }
    const paths=admissionVariants(program);
    if(!paths.length){
      const note=otherTests?'': '<div class="program-admission-note">На дату сверки в общей карточке не указаны доступные бюджетные или платные места для этой программы. Проверь актуальные условия на официальной странице программы.</div>';
      return `${note}${otherTests}`;
    }
    return `<h4>Минимальные баллы ЕГЭ по официальной карточке ТвГУ</h4>${paths.map(path=>{
      const total=pathStats(path.groups,new Set());
      const groups=path.groups.map(formatExamGroup).join('');
      return `<div class="admission-path"><h4>${path.name}${total===null?'':` · минимальная сумма от ${total}`}</h4><div class="exam-groups">${groups}</div></div>`;
    }).join('')}${otherTests}`;
  }
  function renderCard(program){
    const opened=expandedId===program.id;
    const facultyLabel=program.faculty||'Подразделение не указано в общей карточке';
    const url=program.url||'https://tversu.ru/programs/?accessible=true';
    return `<article class="program-card${opened?' is-open':''}" data-program-id="${escapeHTML(program.id)}">
      <button class="program-toggle" type="button" aria-expanded="${opened?'true':'false'}" aria-controls="program-details-${escapeHTML(program.id)}">
        <div class="program-card-top"><span class="program-code">${escapeHTML(program.code)}</span><span class="program-level">${escapeHTML(program.level||'Уровень не указан')}</span><span class="program-direction-chip">${escapeHTML(directionName(program.direction))}</span></div>
        <h3>${escapeHTML(program.name)}</h3><p class="program-profile">${escapeHTML(program.profile)}</p>
        <div class="program-card-bottom"><span class="program-faculty">${escapeHTML(facultyLabel)}</span><span class="program-open-label">${opened?'Свернуть':'Подробнее'} <span aria-hidden="true">${opened?'−':'+'}</span></span></div>
      </button>
      <div class="program-details" id="program-details-${escapeHTML(program.id)}" ${opened?'':'hidden'}>
        ${renderMeta(program)}
        ${renderAdmissionDetails(program)}
        <div class="program-detail-links"><a href="${escapeHTML(url)}" target="_blank" rel="noopener">Карточка программы на сайте ТвГУ ↗</a><a href="https://tversu.ru/admissions/" target="_blank" rel="noopener">Приёмная комиссия и актуальные правила ↗</a></div>
      </div>
    </article>`;
  }
  // В десктопной сетке раскрытая карточка занимает две из трёх колонок.
  // Чтобы она не переносилась из-за уже занятых колонок, формируем отдельную
  // пару из раскрытой карточки и одного соседа, сохраняя полные тройки вокруг.
  function getGridColumnCount(){
    const template=window.getComputedStyle(grid).gridTemplateColumns;
    return template&&template!=='none'?template.trim().split(/\s+/).length:1;
  }
  function arrangeVisiblePrograms(items){
    if(!expandedId||getGridColumnCount()!==3||items.length<2) return items;
    const expandedIndex=items.findIndex(program=>String(program.id)===String(expandedId));
    if(expandedIndex<0) return items;

    const before=items.slice(0,expandedIndex);
    const expanded=items[expandedIndex];
    const after=items.slice(expandedIndex+1);
    const rowPosition=expandedIndex%3;

    // Первая позиция строки: раскрытая карточка + следующий элемент.
    if(rowPosition===0&&after.length){
      return [...before,expanded,after[0],...after.slice(1)];
    }

    // Средняя позиция строки: предыдущий элемент + раскрытая карточка.
    if(rowPosition===1){
      const companion=before.pop();
      return [...before,companion,expanded,...after];
    }

    // Последняя позиция строки: оставляем первый элемент тройки перед
    // раскрытой карточкой, а средний переносим сразу за пару.
    if(rowPosition===2){
      const displaced=before.splice(before.length-2,1)[0];
      const companion=before.pop();
      return [...before,displaced,expanded,companion,...after];
    }

    // Если раскрыта последняя карточка каталога и следующего соседа нет,
    // используем предыдущую карточку, а остаток предыдущей строки переносим
    // в конец. Неполной может остаться только естественная последняя строка.
    if(before.length){
      const companion=before.pop();
      const displaced=before.splice(-2);
      return [...before,companion,expanded,...displaced];
    }
    return items;
  }
  function renderVisibleCards(){
    const visible=currentResults.slice(0,renderedCount);
    grid.innerHTML=arrangeVisiblePrograms(visible).map(renderCard).join('');
  }
  // getBoundingClientRect() учитывает hover- и FLIP-трансформации.
  // Это только визуальные смещения, их нельзя принимать за изменение
  // геометрии документа при компенсации прокрутки после перестроения карточек.
  function getTransformTranslateY(transform){
    const Matrix=window.DOMMatrixReadOnly||window.DOMMatrix;
    if(Matrix){
      try{return new Matrix(transform).m42}catch(error){}
    }
    // Резервный разбор для браузеров без DOMMatrix: computed CSS transform
    // сериализуется в виде matrix() или matrix3d().
    const values=transform.slice(transform.indexOf('(')+1,-1).split(',').map(Number);
    if(transform.startsWith('matrix3d(')) return Number(values[13])||0;
    if(transform.startsWith('matrix(')) return Number(values[5])||0;
    return 0;
  }
  function getLayoutViewportTop(element){
    let visualTranslateY=0;
    for(let node=element;node&&node.nodeType===1;node=node.parentElement){
      const transform=window.getComputedStyle(node).transform;
      if(transform&&transform!=='none') visualTranslateY+=getTransformTranslateY(transform);
    }
    return element.getBoundingClientRect().top-visualTranslateY;
  }
  function compensateLayoutScroll(delta){
    const accumulated=scrollCompensationRemainder+delta;
    const wholePixelAdjustment=Math.round(accumulated);
    if(!wholePixelAdjustment){
      scrollCompensationRemainder=accumulated;
      return 0;
    }

    // Сохраняем только дробный остаток округления. Если страница находится
    // у верхней или нижней границы, неприменённая целая поправка не должна
    // переноситься на последующий, уже не связанный с ней клик.
    scrollCompensationRemainder=accumulated-wholePixelAdjustment;
    if(Math.abs(scrollCompensationRemainder)<0.001) scrollCompensationRemainder=0;

    const before=window.scrollY;
    window.scrollBy({top:wholePixelAdjustment,left:0,behavior:'instant'});
    return window.scrollY-before;
  }
  function reorderVisibleCards(animate=true,anchorCard=null,anchorViewportTop=null){
    const ordered=arrangeVisiblePrograms(currentResults.slice(0,renderedCount));
    const cards=new Map(Array.from(grid.children).map(card=>[card.dataset.programId,card]));
    const desired=ordered.map(program=>cards.get(String(program.id))).filter(Boolean);
    const current=Array.from(grid.children);
    const orderChanged=desired.length!==current.length||!desired.every((card,index)=>card===current[index]);

    const firstRects=new Map();
    if(animate){
      current.forEach(card=>firstRects.set(card,card.getBoundingClientRect()));
    }
    if(orderChanged){
      const fragment=document.createDocumentFragment();
      desired.forEach(card=>fragment.appendChild(card));
      grid.appendChild(fragment);
    }

    // После закрытия предыдущей карточки или перестановки новая карточка
    // может геометрически сместиться. Компенсируем только эту разницу,
    // чтобы нажатый элемент сохранил прежнюю координату в окне.
    let appliedScrollAdjustment=0;
    if(anchorCard?.isConnected&&Number.isFinite(anchorViewportTop)){
      const anchorDelta=getLayoutViewportTop(anchorCard)-anchorViewportTop;
      // Компенсируем только реальное изменение раскладки, исключая hover/FLIP.
      // Дробную часть сохраняем между операциями, чтобы обратные изменения
      // взаимно сокращались, а округление scrollY не создавало накопительный дрейф.
      if(Math.abs(anchorDelta)>0.001){
        appliedScrollAdjustment=compensateLayoutScroll(anchorDelta);
      }
    }

    if(!orderChanged||!animate||window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    desired.forEach(card=>{
      const first=firstRects.get(card);
      if(!first||typeof card.animate!=='function') return;
      const last=card.getBoundingClientRect();
      // На время FLIP-анимации нажатую карточку оставляем на прежнем месте.
      // Остальные карточки анимируются уже с учётом выполненной компенсации прокрутки.
      const firstTop=card===anchorCard?last.top:first.top-appliedScrollAdjustment;
      const firstLeft=card===anchorCard?last.left:first.left;
      const dx=firstLeft-last.left;
      const dy=firstTop-last.top;
      if(Math.abs(dx)>1||Math.abs(dy)>1){
        card.animate(
          [{transform:`translate(${dx}px, ${dy}px)`},{transform:'translate(0, 0)'}],
          {duration:260,easing:'cubic-bezier(.22,.7,.2,1)'}
        );
      }
    });
  }
  function updateSummary(){
    const total=currentResults.length;
    if(isFiltered){
      count.textContent=`Найдено программ: ${total} из ${programs.length}`;
      renderedCount=total;
    }else{
      count.textContent=`Показано ${renderedCount} из ${total} программ`;
    }
    if(loadMore){
      const remaining=Math.max(0,total-renderedCount);
      const batch=Math.min(PAGE_SIZE,remaining);
      loadMore.hidden=isFiltered||remaining===0;
      loadMore.textContent=remaining>0?`Показать ещё ${batch} ${batch===1?'программу':batch>=2&&batch<=4?'программы':'программ'}`:'Показаны все программы';
    }
  }
  function render(){
    const term=search.value.trim().toLocaleLowerCase('ru');
    const selectedFaculty=faculty.value;
    const enteredScore=score.value.trim()===''?null:Number(score.value);
    const scoreValue=Number.isFinite(enteredScore)?enteredScore:null;
    isFiltered=hasActiveFilters(term,selectedFaculty,scoreValue);

    currentResults=programs.filter(program=>{
      if(term&&!flattenText(program).includes(term)) return false;
      if(selectedFaculty&&program.faculty!==selectedFaculty) return false;
      if(directionFilter&&program.direction!==directionFilter) return false;
      if(admission.value==='budget'&&!(Number(program.budgetPlaces)>0)) return false;
      if(admission.value==='paid'&&!(Number(program.paidPlaces)>0)) return false;
      if((checkedSubjects.size||scoreValue!==null)&&!matchingEgePath(program,checkedSubjects,scoreValue)) return false;
      return true;
    });

    if(expandedId&&!currentResults.some(program=>program.id===expandedId)) expandedId='';
    renderedCount=isFiltered?currentResults.length:Math.min(PAGE_SIZE,currentResults.length);
    renderVisibleCards();

    const active=[];
    if(directionFilter) active.push(`направление: ${directionName(directionFilter)}`);
    if(selectedFaculty) active.push(selectedFaculty);
    if(checkedSubjects.size) active.push(`ЕГЭ: ${Array.from(checkedSubjects).join(', ')}`);
    if(scoreValue!==null) active.push(`сумма ЕГЭ от ${scoreValue}`);
    if(admission.value==='budget') active.push('есть бюджетные места');
    if(admission.value==='paid') active.push('есть платные места');
    if(term) active.push(`поиск «${term}»`);
    activeLabel.textContent=active.length?active.join(' · '):`Официальный каталог ТвГУ · сверено ${sourceDate.split('-').reverse().join('.')}`;
    empty.hidden=currentResults.length>0||!isFiltered;
    updateSummary();
  }
  function showMore(){
    if(isFiltered||renderedCount>=currentResults.length) return;
    const oldCount=renderedCount;
    renderedCount=Math.min(currentResults.length,renderedCount+PAGE_SIZE);
    if(renderedCount>oldCount) renderVisibleCards();
    updateSummary();
  }
  function reset(){
    search.value='';faculty.value='';score.value='';admission.value='any';directionFilter='';expandedId='';
    checkedSubjects.clear();subjectHost.querySelectorAll('input').forEach(input=>input.checked=false);
    render();
  }

  search.addEventListener('input',render);
  faculty.addEventListener('change',render);
  score.addEventListener('input',render);
  admission.addEventListener('change',render);
  if(loadMore) loadMore.addEventListener('click',showMore);
  $('resetFilters').addEventListener('click',reset);
  grid.addEventListener('click',event=>{
    const button=event.target.closest('.program-toggle');
    if(!button) return;
    const card=button.closest('.program-card');
    if(!card) return;
    const id=card.dataset.programId;
    const opening=expandedId!==id;
    const cardViewportTop=getLayoutViewportTop(card);
    // Перестановка существующего узла временно снимает с него фокус.
    // Сохраняем это состояние, чтобы вернуть фокус без автоматической прокрутки.
    const shouldRestoreFocus=document.activeElement===button;

    if(expandedId){
      const previous=grid.querySelector(`.program-card[data-program-id="${CSS.escape(expandedId)}"]`);
      if(previous){
        previous.classList.remove('is-open');
        const previousButton=previous.querySelector('.program-toggle');
        const previousDetails=previous.querySelector('.program-details');
        if(previousButton){
          previousButton.setAttribute('aria-expanded','false');
          const label=previousButton.querySelector('.program-open-label');
          if(label) label.innerHTML='Подробнее <span aria-hidden="true">+</span>';
        }
        if(previousDetails) previousDetails.hidden=true;
      }
    }

    expandedId=opening?id:'';
    card.classList.toggle('is-open',opening);
    button.setAttribute('aria-expanded',String(opening));
    const details=card.querySelector('.program-details');
    if(details) details.hidden=!opening;
    const label=button.querySelector('.program-open-label');
    if(label) label.innerHTML=opening?'Свернуть <span aria-hidden="true">−</span>':'Подробнее <span aria-hidden="true">+</span>';
    reorderVisibleCards(true,card,cardViewportTop);
    if(shouldRestoreFocus&&button.isConnected){
      button.focus({preventScroll:true});
    }
  });
  window.addEventListener('tvsu:direction-select',event=>{
    directionFilter=event.detail?.direction||'';
    search.value='';faculty.value='';score.value='';admission.value='any';expandedId='';
    checkedSubjects.clear();subjectHost.querySelectorAll('input').forEach(input=>input.checked=false);
    render();
  });
  window.addEventListener('tvsu:clear-direction',()=>{directionFilter='';render()});

  let lastGridColumnCount=getGridColumnCount();
  window.addEventListener('resize',()=>{
    const nextColumnCount=getGridColumnCount();
    if(nextColumnCount===lastGridColumnCount) return;
    lastGridColumnCount=nextColumnCount;
    if(expandedId) reorderVisibleCards(false);
  });

  renderFacultyOptions();
  renderSubjectFilters();
  render();
})();

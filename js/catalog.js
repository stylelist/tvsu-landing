(function(){
  'use strict';
  const DATA=window.TVSU_DATA;
  if(!DATA) return;
  const $=id=>document.getElementById(id);
  const search=$('programSearch'), faculty=$('facultyFilter'), score=$('scoreFilter'), admission=$('admissionType');
  const subjectHost=$('subjectOptions'), grid=$('programGrid'), count=$('resultCount'), activeLabel=$('activeFilterLabel'), empty=$('emptyState');
  let directionFilter='';
  let expandedId='';
  const checkedSubjects=new Set();

  function escapeHTML(value){return String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));}
  function minGroupScore(group,selected){
    const matched=selected&&selected.size?group.options.filter(option=>selected.has(option[0])):[];
    const candidates=matched.length?matched:group.options;
    if(!candidates.length) return null;
    return Math.min(...candidates.map(option=>option[1]));
  }
  function pathStats(groups,selected){
    let total=0;
    for(const group of groups){
      const score=minGroupScore(group,selected);
      if(score===null) return null;
      total+=score;
    }
    return total;
  }
  function pathSupportsSubjects(groups,selected){
    if(!selected.size) return true;
    const available=new Set(groups.flatMap(group=>group.options.map(option=>option[0])));
    return Array.from(selected).every(subject=>available.has(subject));
  }
  function variants(program){
    const type=admission.value;
    if(type==='budget') return [{name:'Бюджет',kind:'budget',groups:program.admissions.budget}];
    if(type==='paid') return [{name:'Платное',kind:'paid',groups:program.admissions.paid}];
    return [
      {name:'Бюджет',kind:'budget',groups:program.admissions.budget},
      {name:'Платное',kind:'paid',groups:program.admissions.paid}
    ];
  }
  function matchingPath(program,selected,scoreValue){
    const paths=variants(program);
    return paths.some(path=>{
      if(!pathSupportsSubjects(path.groups,selected)) return false;
      if(scoreValue!==null){
        const needed=pathStats(path.groups,selected);
        if(needed===null || scoreValue<needed) return false;
      }
      return true;
    });
  }
  function flattenText(program){return [program.code,program.name,program.profile,program.faculty].join(' ').toLocaleLowerCase('ru');}
  function renderSubjectFilters(){
    subjectHost.innerHTML=DATA.subjects.map((subject,index)=>{
      const id=`subject-${index}`;
      return `<span class="subject-option"><input type="checkbox" id="${id}" value="${escapeHTML(subject)}"><label for="${id}">${escapeHTML(subject)}</label></span>`;
    }).join('');
    subjectHost.querySelectorAll('input').forEach(input=>input.addEventListener('change',()=>{
      if(input.checked) checkedSubjects.add(input.value); else checkedSubjects.delete(input.value);
      render();
    }));
  }
  function renderFacultyOptions(){
    faculty.insertAdjacentHTML('beforeend',DATA.faculties.map(item=>`<option value="${escapeHTML(item)}">${escapeHTML(item)}</option>`).join(''));
  }
  function formatExamGroup(group){
    const options=group.options.map(option=>`${escapeHTML(option[0])} <em>${option[1]}</em>`).join(' <span aria-hidden="true">/</span> ');
    return `<div class="exam-group"><span class="exam-group-label">${escapeHTML(group.label)}</span><span class="exam-group-items">${options}</span></div>`;
  }
  function summaryMinimum(program,kind){
    const val=pathStats(program.admissions[kind],new Set());
    return val===null?'—':val;
  }
  function renderCard(program){
    const opened=expandedId===program.id;
    const details=variants(program).map(path=>{
      const title=path.name;
      const groups=path.groups.map(formatExamGroup).join('');
      const total=pathStats(path.groups,new Set());
      return `<div class="admission-path"><h4>${title} · минимальная сумма от ${total}</h4><div class="exam-groups">${groups}</div></div>`;
    }).join('');
    const minBudget=summaryMinimum(program,'budget');
    const minPaid=summaryMinimum(program,'paid');
    return `<article class="program-card${opened?' is-open':''}" data-program-id="${escapeHTML(program.id)}">
      <button class="program-toggle" type="button" aria-expanded="${opened?'true':'false'}" aria-controls="program-details-${escapeHTML(program.id)}">
        <div class="program-card-top"><span class="program-code">${escapeHTML(program.code)}</span><span class="program-level">Бакалавриат</span><span class="program-direction-chip">${escapeHTML(program.directionLabel||directionName(program.direction))}</span></div>
        <h3>${escapeHTML(program.name)}</h3><p class="program-profile">${escapeHTML(program.profile)}</p>
        <div class="program-card-bottom"><span class="program-faculty">${escapeHTML(program.faculty)}</span><span class="program-open-label">${opened?'Свернуть':'Подробнее'} <span aria-hidden="true">${opened?'−':'+'}</span></span></div>
      </button>
      <div class="program-details" id="program-details-${escapeHTML(program.id)}" ${opened?'':'hidden'}>
        ${details}
        <div class="program-detail-links"><a href="${escapeHTML(program.url)}" target="_blank" rel="noopener">Страница программы / каталог ↗</a><a href="https://priem.tversu.ru/pages/3713" target="_blank" rel="noopener">Правила приёма 2026 ↗</a></div>
      </div>
    </article>`;
  }
  function directionName(id){
    return ({law:'Право',digital:'Цифровые технологии',biology:'Биология и химия',economics:'Экономика',psychology:'Психология',languages:'Языки',history:'История',education:'Педагогика',geography:'География'})[id]||'Направление';
  }
  function render(){
    const term=search.value.trim().toLocaleLowerCase('ru');
    const selectedFaculty=faculty.value;
    const scoreValue=score.value.trim()===''?null:Number(score.value);
    const filtered=DATA.programs.filter(program=>{
      if(term&&!flattenText(program).includes(term)) return false;
      if(selectedFaculty&&program.faculty!==selectedFaculty) return false;
      if(directionFilter&&program.direction!==directionFilter) return false;
      if(!matchingPath(program,checkedSubjects,scoreValue)) return false;
      return true;
    });
    count.textContent=`Найдено программ: ${filtered.length} из ${DATA.programs.length}`;
    const active=[];
    if(directionFilter) active.push(`направление: ${directionName(directionFilter)}`);
    if(selectedFaculty) active.push(selectedFaculty);
    if(checkedSubjects.size) active.push(`ЕГЭ: ${Array.from(checkedSubjects).join(', ')}`);
    if(scoreValue!==null) active.push(`от ${scoreValue} баллов`);
    if(term) active.push(`поиск «${term}»`);
    activeLabel.textContent=active.length?active.join(' · '):'2026 · минимальные баллы ЕГЭ';
    grid.innerHTML=filtered.map(renderCard).join('');
    const hasUserFilters=Boolean(term||selectedFaculty||directionFilter||checkedSubjects.size||scoreValue!==null||admission.value!=='any');
    empty.hidden=filtered.length>0||!hasUserFilters;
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
  $('resetFilters').addEventListener('click',reset);
  grid.addEventListener('click',event=>{
    const button=event.target.closest('.program-toggle');
    if(!button) return;
    const card=button.closest('.program-card');
    const id=card.dataset.programId;
    expandedId=expandedId===id?'':id;
    render();
    if(expandedId){
      const fresh=grid.querySelector(`[data-program-id="${CSS.escape(expandedId)}"]`);
      if(fresh) fresh.querySelector('.program-toggle').focus({preventScroll:true});
    }
  });
  window.addEventListener('tvsu:direction-select',event=>{
    directionFilter=event.detail?.direction||'';
    search.value='';faculty.value='';score.value='';admission.value='any';expandedId='';
    checkedSubjects.clear();subjectHost.querySelectorAll('input').forEach(input=>input.checked=false);
    render();
  });
  window.addEventListener('tvsu:clear-direction',()=>{directionFilter='';render()});
  renderFacultyOptions();renderSubjectFilters();render();
})();

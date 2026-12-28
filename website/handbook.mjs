import {num,levels,topics,readingLinks} from './catalog.mjs'
import {arrow,icon} from './art.mjs'

const chevron=icon('<path d="m6 9 6 6 6-6"/>',16)
const states={'独立课':'独立课','涉及':'课程涉及','待建':'待建设'}
const count=(rows,status)=>rows.filter(p=>p.status===status).length
const statusMark=s=>`<span class="bookStatus" data-state="${s}">${states[s]}</span>`
function progress(rows,whole=false){
  const full=count(rows,'独立课'),partial=count(rows,'涉及')
  const label=`独立课 ${full}，课程涉及 ${partial}，待建设 ${rows.length-full-partial}`
  const bar=`<span class="buildBar" aria-hidden="true"><i style="width:${100*full/rows.length}%"></i><i style="width:${100*partial/rows.length}%"></i></span>`
  if(!whole)return `<span class="chapterStats" title="${label}" aria-label="${label}">${bar}<span>独立课 ${full} · 涉及 ${partial} / ${rows.length}</span></span>`
  return `<div class="buildSummary"><div>全书建设进度</div>${bar}
    <div class="bookLegend">${Object.keys(states).map(s=>`<span>${statusMark(s)} <strong>${count(rows,s)}</strong></span>`).join('')}</div></div>`
}
function pointRow(point,index,selected){
  const {id,title,level,status,goal,pre,course}=point
  const links=pre.map(key=>{
    const p=index.byId.get(key)
    return `<a href="${p.url}">${key} ${p.title}</a>`
  })
  return `<div class="bookPoint" data-id="${id}">
    <button class="pointToggle" aria-expanded="${selected}" aria-controls="goal-${id}">
      <span class="bookNo">${id}</span><span>${title}</span><small>${level}</small>${statusMark(status)}${chevron}
    </button>
    <div class="pointInfo" id="goal-${id}" ${selected?'':'hidden'}>
      <p><small>学习目标</small><span>${goal}</span></p>
      <p><small>前置知识</small><span>${links.join('')||'无，可从这里开始。'}</span></p>
      ${course?`<a class="pointCourse" href="${course.url}">${status==='独立课'?'进入独立课':'查看相关讲解'} · ${course.title} ${arrow}</a>`:''}
    </div></div>`
}
function chapterList(index,level,id){
  const selected=id.split('.')
  const match=p=>!level||p.level===level
  return index.chapters.map(c=>{
    const parts=c.parts.filter(p=>p.points.some(match))
    if(!parts.length)return ''
    const total=c.parts.flatMap(p=>p.points)
    const open=c.id===selected[0]
    return `<details data-id="${c.id}" ${open?'open':''}>
      <summary><b>${num(c.id)}</b><span>${c.title}</span>
      <small>${level?total.filter(match).length+' 项符合':parts.length+' 节'}</small>
      ${progress(total)}</summary>
      ${parts.map(p=>{
        const points=p.points.filter(match)
        const expanded=open&&(selected.length>1?id===p.id||id.startsWith(p.id+'.'):p===parts[0])
        return `<section class="part" data-id="${p.id}">
          <div class="partHead">
          <button class="partToggle" aria-expanded="${expanded}" aria-controls="part-${p.id}">${chevron}<span class="bookNo">${p.id}</span>${p.title}<small>${points.length} 项</small></button>
          ${p.topics.filter(t=>(!level&&!t.point)||points.some(row=>row.course?.url.split('/')[0]===t.url)).map(t=>
            `<a href="${t.url}">${points.some(row=>row.status==='独立课'&&row.course?.url===t.url)?'独立课':'综合课'} · ${t.title} ${arrow}</a>`).join('')}
          </div>
          <div class="pointList" id="part-${p.id}" ${expanded?'':'hidden'}>
          ${points.map(row=>pointRow(row,index,row.id===id)).join('')}
          </div></section>`
      }).join('')}</details>`
  }).join('')
}

export function handbook(index,item){
  const all=[...index.byId.values()]
  return `<div class="wrap page handbook">
    <div class="bookIntro"><div class="pageTitle"><div class="eyebrow">Handbook</div>
      <h1>知识手册</h1><p>${index.chapters.length} 章 · ${index.parts.length} 节 · ${all.length} 个知识点</p></div>
      ${progress(all,true)}</div>
    <div class="bookTools">
      <div class="bookLevels" role="group" aria-label="学习层级">
        ${['',...levels].map(l=>`<button data-level="${l}" aria-pressed="${!l}">${l||'全部'}<span>${l?all.filter(p=>p.level===l).length:all.length}</span></button>`).join('')}
      </div>
      <div class="bookActions"><select aria-label="跳至章节"><option value="">跳至章节</option>
        ${index.chapters.map(c=>`<option value="${c.id}">${num(c.id)}　${c.title}</option>
          ${c.parts.map(p=>`<option value="${p.id}">　${p.id}　${p.title}</option>`).join('')}`).join('')}
        <option value="resources">阅读资料</option></select>
        <button class="expandBook">全部展开</button>
      </div>
    </div>
    <div class="chapters"></div>
    <div data-id="resources">${topics.map(topic=>`<div class="resources" data-id="resources-${topic.url.slice(1)}"><h2>${topic.title} · 阅读资料</h2>${readingLinks(topic).map((link,i)=>item(link,num(i+1))).join('')}</div>`).join('')}</div>
    </div>`
}

export function bindHandbook(root,index,id=''){
  const list=root.querySelector('.chapters')
  const select=root.querySelector('.bookActions select')
  const expand=root.querySelector('.expandBook')
  const filters=root.querySelectorAll('[data-level]')
  let activeLevel=levels.includes(history.state?.level)?history.state.level:''
  function draw(level,target){
    activeLevel=level
    for(const btn of filters)btn.setAttribute('aria-pressed',btn.dataset.level===level)
    const first=[...index.byId.values()].find(p=>!level||p.level===level)
    list.innerHTML=chapterList(index,level,target||first.id.split('.')[0])
    for(const option of select.options){
      if(option.value)option.disabled=!root.querySelector(`[data-id="${option.value}"]`)
    }
    updateExpand()
  }
  const toggle=(btn,open)=>{
    btn.setAttribute('aria-expanded',open)
    document.getElementById(btn.getAttribute('aria-controls')).hidden=!open
  }
  function updateExpand(){
    const closed=list.querySelector('details:not([open]),.partToggle[aria-expanded="false"]')
    expand.textContent=closed?'全部展开':'全部收起'
  }
  function remember(key=''){
    history.replaceState({level:activeLevel},'',key?'#book/'+key:'#book')
  }
  list.addEventListener('toggle',updateExpand,true)
  list.onclick=e=>{
    const btn=e.target.closest('button')
    if(!btn)return
    const open=btn.getAttribute('aria-expanded')!=='true'
    toggle(btn,open)
    const row=btn.closest('[data-id]')
    remember(open?row.dataset.id:row.dataset.id.split('.').slice(0,-1).join('.'))
    updateExpand()
  }
  expand.onclick=()=>{
    const open=!!list.querySelector('details:not([open]),.partToggle[aria-expanded="false"]')
    for(const chapter of list.querySelectorAll('details'))chapter.open=open
    for(const btn of list.querySelectorAll('.partToggle'))toggle(btn,open)
    remember()
    updateExpand()
  }
  for(const btn of filters)btn.onclick=()=>{
    draw(btn.dataset.level)
    remember()
    if(root.querySelector('.bookIntro').getBoundingClientRect().bottom<0)list.scrollIntoView()
  }
  function reveal(key){
    if(!/^(resources(?:-[a-z0-9-]+)?|\d+(?:\.\d+){0,2})$/.test(key))return
    const target=root.querySelector(`[data-id="${key}"]`)
    if(!target)return
    const chapter=target.closest('details')
    if(chapter)chapter.open=true
    const part=target.closest('.part')
    if(part)toggle(part.querySelector('.partToggle'),true)
    const button=target.querySelector('summary,button,a')
    if(target.matches('.bookPoint'))toggle(button,true)
    button?.focus({preventScroll:true})
    target.scrollIntoView({block:'start'})
  }
  select.onchange=()=>{
    if(select.value){
      remember(select.value)
      reveal(select.value)
    }
    select.value=''
  }
  draw(activeLevel,id)
  if(id)reveal(id)
}

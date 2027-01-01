import {recentLesson,rememberLesson,exampleCourse} from './study.mjs'
import {catalog,topics,num,labs,trialLabs,spaceLabs,subsetLabs,relationLabs,operationLabs,lawsLabs,frequencyLabs,axiomsLabs,propertiesLabs,inclusionLabs,continuityLabs,qualityLabs,countingLabs,arrangeLabs,classicalLabs,replacementLabs,geometryLabs,montecarloLabs,boundaryLabs,syncLabs,conditionalLabs,eventLabs,modelLabs,cases} from './catalog.mjs'
import {relationParts,thresholdCase} from './relation.mjs'
import {operationParts,inspectionCase} from './operation.mjs'
import {mountRelation} from './relation-lab.mjs'
import {lawsParts,alarmCase as alarmRuleCase} from './laws.mjs'
import {mountLaws} from './laws-lab.mjs'
import {frequencyParts,frequencyCase} from './frequency.mjs'
import {axiomsParts,axiomsCase} from './axioms.mjs'
import {propertiesParts,propertiesCase} from './properties.mjs'
import {inclusionParts,inclusionCase} from './inclusion.mjs'
import {continuityParts,continuityCase} from './continuity.mjs'
import {qualityParts,qualityCase} from './quality.mjs'
import {countingParts,countingCase} from './counting.mjs'
import {arrangeParts,arrangeCase} from './arrange.mjs'
import {classicalParts,classicalCase} from './classical.mjs'
import {replacementParts,replacementCase} from './replacement.mjs'
import {geometryParts,geometryCase} from './geometry.mjs'
import {montecarloParts,montecarloCase} from './montecarlo.mjs'
import {boundaryParts,boundaryCase} from './boundary.mjs'
import {syncParts,syncCase} from './sync.mjs'
import {conditionalParts,conditionalCase} from './conditional.mjs'
import {series} from './inference.mjs'
import {lessons,caseStudy} from './inference-lessons.mjs'
import {eventLab} from './event-series.mjs'
import {mountFrequency,mountAxioms} from './foundation-lab.mjs'
import {mountOperation} from './operation-lab.mjs'
import {subsetParts,alarmCase} from './subset.mjs'
import {mountSubset} from './subset-lab.mjs'
import {spaceParts,clockCase} from './space.mjs'
import {mountSpace} from './space-lab.mjs'
import {trialParts,recheckCase} from './trial.mjs'
import {mountTrial} from './trial-lab.mjs'
import {handbook,bindHandbook} from './handbook.mjs'
import {modelParts,pairingCase,mountModels} from './models.mjs'
import {eventParts,inspection,mountEvents} from './events.mjs'
import {arrow,up,close,lens,surface,diagram} from './art.mjs'
import {lessonPage,normalParts,readDoc,casePage,renderMath,bindLesson} from './lesson.mjs'
import {mountLab} from './lab.mjs'

const root=document.querySelector('main')
const header=document.querySelector('header')
const search=document.querySelector('#search')
const [syllabus,points]=await Promise.all([
  fetch('./syllabus.md').then(r=>r.text()),
  fetch('./points.json').then(r=>r.json())
])
const index=catalog(syllabus,undefined,points)
const nav={home:'首页',book:'知识手册',cases:'工程案例',lab:'交互实验室',map:'知识地图'}
const courses=new Map([
  ['trial',{parts:trialParts,labs:trialLabs,mount:mountTrial}],
  ['space',{parts:spaceParts,labs:spaceLabs,mount:mountSpace}],
  ['subset',{parts:subsetParts,labs:subsetLabs,mount:mountSubset}],
  ['relation',{parts:relationParts,labs:relationLabs,mount:mountRelation}],
  ['operation',{parts:operationParts,labs:operationLabs,mount:mountOperation}],
  ['laws',{parts:lawsParts,labs:lawsLabs,mount:mountLaws}],
  ['frequency',{parts:frequencyParts,labs:frequencyLabs,mount:mountFrequency}],
  ['axioms',{parts:axiomsParts,labs:axiomsLabs,mount:mountAxioms}],
  ['properties',{parts:propertiesParts,labs:propertiesLabs,mount:eventLab('properties')}],
  ['inclusion',{parts:inclusionParts,labs:inclusionLabs,mount:eventLab('inclusion')}],
  ['continuity',{parts:continuityParts,labs:continuityLabs,mount:eventLab('continuity')}],
  ['quality',{parts:qualityParts,labs:qualityLabs,mount:eventLab('quality')}],
  ['counting',{parts:countingParts,labs:countingLabs,mount:eventLab('counting')}],
  ['arrange',{parts:arrangeParts,labs:arrangeLabs,mount:eventLab('arrange')}],
  ['classical',{parts:classicalParts,labs:classicalLabs,mount:eventLab('classical')}],
  ['replacement',{parts:replacementParts,labs:replacementLabs,mount:eventLab('replacement')}],
  ['geometry',{parts:geometryParts,labs:geometryLabs,mount:eventLab('geometry')}],
  ['montecarlo',{parts:montecarloParts,labs:montecarloLabs,mount:eventLab('montecarlo')}],
  ['boundary',{parts:boundaryParts,labs:boundaryLabs,mount:eventLab('boundary')}],
  ['sync',{parts:syncParts,labs:syncLabs,mount:eventLab('sync')}],
  ['conditional',{parts:conditionalParts,labs:conditionalLabs,mount:eventLab('conditional')}],
  ...series.map(({key,labs})=>[key,{parts:lessons[key],labs,mount:eventLab(key)}]),
  ['events',{parts:eventParts,labs:eventLabs,mount:mountEvents}],
  ['models',{parts:modelParts,labs:modelLabs,mount:mountModels}],
  ['normal',{parts:normalParts,labs,mount:mountLab}]
])
const labRoutes=new Map(),docRoutes=new Map()
for(const topic of topics){
  const course=courses.get(topic.url.slice(1))
  course.topic=topic
  labRoutes.set(course.labs[0].url.slice(1).split('/')[0],[course.labs,course.mount,topic.title])
  docRoutes.set(topic.doc.slice(1,-1),course)
}
const routes=[
 ['book','沿章节梳理概念、公式与推导。'],
 ['cases','从设备故障到链路交付，练习建模。'],
 ['lab','调节参数，对照理论值与模拟结果。']
]
function mast(active){
  header.innerHTML=`<div class="wrap bar"><a href="#home" class="brand"><img src="mark.svg" width="43" alt="">概率手册</a>
  <nav aria-label="主导航">${Object.entries(nav).map(([key,title])=>`<a href="#${key}" ${key===active?'aria-current="page"':''}>${title}</a>`).join('')}</nav>
  <button class="search">${lens}搜索 <kbd>Ctrl K</kbd></button></div>`
  header.querySelector('button').onclick=openSearch
}
function openSearch(){
  search.innerHTML=`<div class="query">${lens}<input autofocus type="search" placeholder="搜索知识、案例或实验" aria-label="搜索内容"><button aria-label="关闭">${close}</button></div><div id="results"></div>`
  const input=search.querySelector('input')
  const results=search.querySelector('#results')
  search.querySelector('button').onclick=()=>search.close()
  search.onclick=e=>{if(e.target===search||e.target.closest('a'))search.close()}
  input.oninput=()=>{
    const found=input.value.trim()?index.search(input.value):index.chapters.map(c=>({...c,url:'#book/'+c.id,kind:'第 '+c.id+' 章'}))
    results.innerHTML=found.map(x=>item(x,x.kind)).join('')||'<p>没有匹配的内容，试试“正态分布”。</p>'
  }
  search.onkeydown=e=>{
    if(e.isComposing||!['ArrowUp','ArrowDown'].includes(e.key))return
    e.preventDefault()
    const hits=[input,...results.querySelectorAll('a')]
    const i=hits.indexOf(document.activeElement)
    hits[(i+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length].focus()
  }
  input.onkeydown=e=>{
    if(e.key!=='Enter'||e.isComposing)return
    // Closing the dialog restores focus. Do not also activate the restored button.
    e.preventDefault()
    results.querySelector('a')?.click()
  }
  input.oninput()
  search.showModal()
}
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault()
    if(!search.open)openSearch()
  }
})
function home(){
  const recent=recentLesson(topics)
  const checks=[
    ['100 块板中，6 块虚焊，4 块短路，2 块两项都有。至少一项异常的有几块？','8 块。直接相加会把同时有两种缺陷的板算两次，按容斥公式得到 6 + 4 − 2 = 8。','#inclusion'],
    ['测温误差服从均值为零、标准差为 0.5 ℃ 的正态分布。误差在 ±1 ℃ 内的概率有多大？','约 95.45%。容差等于两个标准差，切换首页曲线到 ±2σ 就能看到对应面积。','#normal'],
    ['两个误差的方差都为 1，相关系数为 0.8。取平均后，方差能降到 0.5 吗？','只能降到 0.9。两路误差带有共同波动，平均值的方差为 (1 + 1 + 2 × 0.8) / 4。','#wheelmix'],
    ['一台静止的陀螺仪有固定零偏 0.2 °/s，随机噪声独立同分布、均值为零且方差有限。多次取平均能消除零偏吗？','不能。平均读数依概率收敛到 0.2 °/s。增加样本量能抑制独立噪声，零偏仍需校准。','#imubias'],
    ['独立同分布的测量值标准差为 6 mV。把样本量从 9 增至 36，均值的标准误变多少？','从 2 mV 降至 1 mV。标准误等于总体标准差除以样本量的平方根，样本量增至四倍，标准误减半。','#shaftmean'],
    ['按同一规则反复构造 95% 置信区间，100 次中一定有 95 次覆盖真值吗？','不一定。95% 描述区间构造方法在模型成立时的长期覆盖率。有限次试验的覆盖次数仍有波动。','#cipivot'],
    ['旧方案发一万包丢 200 个，新方案独立发一万包丢 180 个。在 5% 水平下，足以断定新方案改善了吗？','在各包独立、丢包概率稳定且事先指定右侧检验时，近似 p 值为 0.150，证据不足。每万包少丢 20 个是这次的观测差异。','#radiodiff']
  ]
  const chapters=[
    ['抽检中的两种缺陷能同时发生吗？','从事件与集合出发，辨认条件概率与独立性。'],
    ['同一杯水，为什么温度读数会变？','用分布、期望与方差描述一个随机量。'],
    ['两个传感器的误差会一起变化吗？','从联合分布理解条件分布、相关性与估计。'],
    ['重复测量多少次，平均值才会稳定？','比较大数定律与中心极限定理的不同作用。'],
    ['换一批样本，统计量会变多少？','从抽样分布理解标准误和自由度。'],
    ['只看到部分数据，怎样估计未知参数？','比较矩估计、最大似然估计与置信区间。'],
    ['新方案少丢了几个包，足以说明改善吗？','从误报和漏报出发，设计检验并解释证据。']
  ]
  return `<div class="wrap home"><section class="hero"><div class="pitch">
    <div class="eyebrow">Probability &amp; Statistics</div>
    <h1>概率论与数理统计</h1>
    <p>从工程问题出发，用仿真观察随机现象，<br class="wide">再用数学推导解释实验结果。</p>
    <div class="heroActions"><a class="primary" href="#trial">从第一课开始 ${arrow}</a>
    <a class="mapLink" href="#map">打开知识地图 ${up}</a></div>
    <div class="homeMeta">${index.chapters.length} 章　/　${index.parts.length} 节　/　${index.byId.size} 个知识点</div>
  </div><figure><div class="bellPlot">${surface()}</div>
  <figcaption><div role="group" aria-label="选择正态分布覆盖范围">${[1,2,3].map(k=>`<button data-sigma="${k}" aria-pressed="${k===1}">±${k}σ</button>`).join('')}</div>
  <span>区间概率 <output aria-live="polite">68.27%</output></span></figcaption></figure></section>
  ${recent?`<a class="resume" href="${recent.url}"><small>继续学习</small><strong>${recent.point||recent.section}　${recent.title}</strong>${arrow}</a>`:''}
  <section class="paths" aria-label="学习路径">${routes.map(([key,desc],i)=>`<a href="#${key}">
    <div class="routeArt"><span>${num(i+1)}</span>${diagram(i)}</div>
    <h2>${nav[key]} ${up}</h2><p>${desc}</p></a>`).join('')}</section>
  <section class="studyIndex"><div class="eyebrow">Study guide</div><h2>从问题走进七章</h2>
  ${index.chapters.map((c,i)=>`<details><summary><b>${num(c.id)}</b><strong>${c.title}</strong>
    <span>${chapters[i][0]}<small>${chapters[i][1]}</small></span></summary>
    <div class="check"><small>章前自测</small><p>${checks[i][0]}</p>
    <details><summary>查看解答</summary><p>${checks[i][1]}</p></details>
    <div><a href="${checks[i][2]}">学习相关知识 ${arrow}</a><a href="#book/${c.id}">本章目录 ${up}</a></div></div>
  </details>`).join('')}</section>
  <a class="featured" href="#normal"><span>实验导读</span><strong>正态分布</strong><small>为什么均值两侧一个标准差内的概率约为 68%？</small>${arrow}</a></div>`
}
function wireBell(){
  const fig=root.querySelector('.hero figure')
  fig.onclick=e=>{
    const button=e.target.closest('[data-sigma]')
    if(!button)return
    const k=+button.dataset.sigma
    for(const b of fig.querySelectorAll('button'))b.setAttribute('aria-pressed',b===button)
    fig.querySelector('.bellPlot').innerHTML=surface(k)
    fig.querySelector('output').value=['68.27%','95.45%','99.73%'][k-1]
  }
}
function title(en,cn,desc){
  return `<div class="pageTitle"><div class="eyebrow">${en}</div><h1>${cn}</h1><p>${desc}</p></div>`
}
function item(x,tag){
  const label=`<small>${tag}</small><span>${x.title}${x.desc?`<em>${x.desc}</em>`:''}</span>`
  return x.url?`<a class="entry" href="${x.url}">${label}${arrow}</a>`:`<div class="entry muted">${label}<small>待建设</small></div>`
}
const caseRows=cases.map(c=>{
  const t=courses.get(exampleCourse(c.url)).topic
  return {...c,topic:t,chapter:t.section.split('.')[0]}
})
function caseIndex(){
  return `<div class="wrap page caseIndex">${title('Case studies','工程案例','从工程问题选择模型，再用模拟数据验证判断。')}
   <div class="browseTools"><label>${lens}<input type="search" placeholder="试试丢包、测量、最大似然" aria-label="搜索案例或知识点"></label>
   <select aria-label="按章节筛选案例"><option value="">全部章节</option>${index.chapters.map(c=>`<option value="${c.id}">${num(c.id)}　${c.title}</option>`).join('')}</select>
   <output aria-live="polite"></output></div>
   <div class="caseList"></div><div class="casePages" role="navigation" aria-label="案例分页"></div></div>`
}
function bindCases(){
 const input=root.querySelector('.browseTools input'),chapter=root.querySelector('.browseTools select')
 let page=history.state?.page||1
 const limit=12
 const draw=()=>{
  const q=input.value.trim().toLowerCase()
  const hits=caseRows.filter(c=>(!chapter.value||chapter.value===c.chapter)&&
    [c.title,c.words,c.desc,c.topic.title,c.topic.point,c.topic.section].join(' ').toLowerCase().includes(q))
  const list=root.querySelector('.caseList')
  const total=Math.ceil(hits.length/limit)
  page=Math.max(1,Math.min(page,total))
  const pages=root.querySelector('.casePages')
  pages.innerHTML=total>1?`<button data-turn="-1" ${page===1?'disabled':''}>← 上一页</button>
   <label>第 <select aria-label="跳至案例页">${Array.from({length:total},(_,i)=>`<option ${page===i+1?'selected':''}>${i+1}</option>`).join('')}</select> / ${total} 页</label>
   <button data-turn="1" ${page===total?'disabled':''}>下一页 →</button>`:''
  const turn=n=>{
   page=n;draw()
   root.querySelector('.browseTools').scrollIntoView({block:'start'})
   list.querySelector('a')?.focus({preventScroll:true})
  }
  pages.onclick=e=>{if(e.target.dataset.turn)turn(page+Number(e.target.dataset.turn))}
  pages.onchange=e=>turn(+e.target.value)
  list.innerHTML=hits.slice((page-1)*limit,page*limit).map(c=>`<a class="entry" href="${c.url}">
    <small>${c.topic.point||c.topic.section}　${c.topic.title}</small>
    <span>${c.title}<em>${c.desc}</em></span>${arrow}</a>`).join('')||'<p>没有匹配的案例。试试其他关键词，或选“全部章节”。</p>'
  root.querySelector('.browseTools output').value=hits.length+' 个案例'
  history.replaceState({query:input.value,chapter:chapter.value,page},'')
 }
 input.value=history.state?.query||''
 chapter.value=history.state?.chapter||''
 input.oninput=chapter.onchange=()=>{page=1;draw()}
 draw()
}
const labsByCourse=new Map([...courses].map(([key,c])=>[key,c.labs[0].url.slice(1).split('/')[0]]))
function labIndex(key,group){
 const topic=topics.find(t=>labsByCourse.get(t.url.slice(1))===key)
 const current=index.parts.find(p=>p.id===topic.section)
 const options=ts=>ts.map(t=>`<option value="${labsByCourse.get(t.url.slice(1))}" ${t===topic?'selected':''}>${t.point||'综合'}　${t.title}</option>`).join('')
 return `<div class="wrap page labPage">${title('Experiments','交互实验室','')}
   <div class="labTabs" role="navigation" aria-label="切换实验课程">
   <label>章节<select aria-label="选择实验章节">${index.chapters.map(c=>`<optgroup label="${c.title}">${c.parts.map(s=>`<option value="${s.id}" ${s===current?'selected':''}>${s.id}　${s.title}</option>`).join('')}</optgroup>`).join('')}</select></label>
   <label>课程<select aria-label="选择实验课程">${options(current.topics)}</select></label>
   <a href="${topic.url}">阅读课程 ${up}</a></div>
   <div class="labGrid"><div class="labList"><h2>${topic.title}</h2><small>本课 ${group.length} 个实验</small>${group.map((l,i)=>item(l,num(i+1))).join('')}</div><aside></aside></div></div>`
}
function bindLabIndex(){
 const [section,course]=root.querySelectorAll('.labTabs select')
 section.onchange=()=>{
  const t=index.parts.find(p=>p.id===section.value).topics[0]
  location.hash=labsByCourse.get(t.url.slice(1))
 }
 course.onchange=()=>{location.hash=course.value}
}
let cleanup=()=>{},version=0
async function route(){
  const current=++version
  cleanup();cleanup=()=>{}
  const [key,id]=location.hash.slice(1).split('/')
  const course=courses.get(key),doc=docRoutes.get(key)
  mast(labRoutes.has(key)?'lab':course||doc?'book':nav[key]?key:'home')
  let html
  if(key==='book') html=handbook(index,item)
  else if(key==='map'){
    const {mountAtlas}=await import('./atlas.mjs')
    if(version!==current)return
    cleanup=mountAtlas(root,{index,courses,cases,renderMath},id)
    document.title='知识地图 · 概率手册'
    window.scrollTo(0,0)
    return
  }
  else if(key==='cases'){
    if(id==='recheck')html=recheckCase()
    else if(id==='clock')html=clockCase()
    else if(id==='alarm')html=alarmCase()
    else if(id==='threshold')html=thresholdCase()
    else if(id==='rework')html=inspectionCase()
    else if(id==='alarmrule')html=alarmRuleCase()
    else if(id==='samplingrate')html=frequencyCase()
    else if(id==='faultcodes')html=axiomsCase()
    else if(id==='thresholdband')html=propertiesCase()
    else if(id==='multialert')html=inclusionCase()
    else if(id==='retrywindow')html=continuityCase()
    else if(id==='repairledger')html=qualityCase()
    else if(id==='compatibility')html=countingCase()
    else if(id==='roles')html=arrangeCase()
    else if(id==='biascheck')html=classicalCase()
    else if(id==='reinspection')html=replacementCase()
    else if(id==='moonbase')html=geometryCase()
    else if(id==='stardust')html=montecarloCase()
    else if(id==='portal')html=boundaryCase()
    else if(id==='catcam')html=syncCase()
    else if(id==='washer')html=conditionalCase()
    else if(series.some(c=>c.key===id))html=caseStudy(id)
    else if(id==='inspection')html=inspection()
    else if(id==='pairing')html=pairingCase()
    else if(cases.some(c=>c.url===location.hash))html=casePage(id)
    else html=caseIndex()
  }else if(labRoutes.has(key)){
    const [group]=labRoutes.get(key)
    html=labIndex(key,group)
  }else if(course)html=lessonPage(course.topic,course.parts,index)
  else if(doc)html=await readDoc(+id,doc.topic,doc.parts)
  else html=home()
  if(version!==current)return
  root.innerHTML=html
  renderMath(root)
  document.title=(root.querySelector('h1')?.innerText||'概率论与数理统计')+' · 概率手册'
  window.scrollTo(0,0)
  if(labRoutes.has(key)){
    const [group,mount]=labRoutes.get(key)
    bindLabIndex()
    const n=group[+id-1]?+id:1
    const active=root.querySelectorAll('.labList .entry')[n-1]
    active.classList.add('chosen')
    active.setAttribute('aria-current','page')
    cleanup=mount(root.querySelector('aside'),n,false).destroy
    if(innerWidth<900&&id)root.querySelector('aside').scrollIntoView()
  }
  if(root.querySelector('.hero'))wireBell()
  if(root.querySelector('.caseIndex'))bindCases()
  if(course){
    rememberLesson(index.byId,course.topic)
    cleanup=bindLesson(+id,course.mount,course.parts[0][1],index,course.topic)
  }
  if(key==='book')bindHandbook(root,index,id)
}
document.querySelector('.skip').onclick=e=>{
  e.preventDefault()
  root.focus({preventScroll:true})
  window.scrollTo(0,0)
}
window.addEventListener('hashchange',route)
document.addEventListener('click',event=>{
  const a=event.target.closest('a')
  if(a?.hash && a.hash===location.hash && !event.ctrlKey && !event.metaKey){
    event.preventDefault()
    if(courses.has(a.hash.slice(1).split('/')[0])&&a.hash.includes('/'))document.getElementById('part'+a.hash.split('/')[1])?.scrollIntoView()
    else if(a.hash.startsWith('#book/'))route()
    else scrollTo(0,0)
  }
})
history.scrollRestoration='manual'
route()

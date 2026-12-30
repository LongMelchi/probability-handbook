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
 ['cases','从产品质检、测温与噪声中发现规律。'],
 ['lab','调节参数，观察图形与概率的变化。']
]
function mast(active){
  header.innerHTML=`<div class="wrap bar"><a href="#home" class="brand"><img src="mark.svg" width="43" alt="">概率手册</a>
  <nav>${Object.entries(nav).map(([key,title])=>`<a href="#${key}" ${key===active?'aria-current="page"':''}>${title}</a>`).join('')}</nav>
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
    results.innerHTML=index.search(input.value).map(x=>item(x,x.kind)).join('')||'<p>没有匹配的内容，试试“正态分布”。</p>'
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
  return `<div class="wrap home"><section class="hero"><div class="pitch">
    <div class="eyebrow">Probability &amp; Statistics</div>
    <h1>概率论与数理统计</h1>
    <p>从一次抽检出发，通过交互实验与数学推导，<br class="wide">理解随机现象背后的规律。</p>
    <a class="primary" href="#trial">开始学习 ${arrow}</a>
  </div><figure>${surface()}</figure></section>
  <section class="paths" aria-label="学习路径">${routes.map(([key,desc],i)=>`<a href="#${key}">
    <div class="routeArt"><span>${num(i+1)}</span>${diagram(i)}</div>
    <h2>${nav[key]} ${up}</h2><p>${desc}</p></a>`).join('')}</section>
  <a class="featured" href="#normal"><span>本期专题</span><strong>正态分布</strong><small>第 2 章　/　2.2 常见概率分布计算</small>${arrow}</a></div>`
}
function title(en,cn,desc){
  return `<div class="pageTitle"><div class="eyebrow">${en}</div><h1>${cn}</h1><p>${desc}</p></div>`
}
function item(x,tag){
  const label=`<small>${tag}</small><span>${x.title}${x.desc?`<em>${x.desc}</em>`:''}</span>`
  return x.url?`<a class="entry" href="${x.url}">${label}${arrow}</a>`:`<div class="entry muted">${label}<small>待建设</small></div>`
}
function map(){
 return `<div class="wrap page">${title('Knowledge map','知识地图','从随机事件出发，从事件的概率走到计数、等待时间与寿命模型。')}
 <div class="mapGrid"><div class="tree">${index.chapters.map(c=>`<a href="#book/${c.id}"><b>${num(c.id)}</b>${c.title}${up}</a>`).join('')}</div>
 <section class="network"><small>第 1 章 · 概率基础</small>
 <a class="primary" href="#trial">随机试验 ${arrow}</a>
 <p>相关实验　<a href="#triallab/1">候选编号</a> · <a href="#triallab/3">重复频率</a></p>
 <i>↓</i><a class="primary" href="#space">样本空间与样本点 ${arrow}</a>
 <p>相关实验　<a href="#spacelab/1">编号与状态</a> · <a href="#spacelab/2">有序与无序</a></p>
 <i>↓</i><a class="primary" href="#subset">随机事件的概念 ${arrow}</a>
 <p>相关实验　<a href="#subsetlab/1">圈选事件</a> · <a href="#subsetlab/2">判断发生</a></p>
 <i>↓</i><a class="primary" href="#relation">事件之间的关系 ${arrow}</a>
 <p>相关实验　<a href="#relationlab/1">维恩图</a> · <a href="#relationlab/3">寻找反例</a></p>
 <i>↓</i><a class="primary" href="#operation">事件的运算 ${arrow}</a>
 <p>相关实验　<a href="#operationlab/1">圈选事件</a> · <a href="#operationlab/3">语句翻译</a></p>
 <i>↓</i><a class="primary" href="#laws">事件的运算律 ${arrow}</a>
 <p>相关实验　<a href="#lawslab/1">取补对照</a> · <a href="#lawslab/3">化简练习</a></p>
 <i>↓</i><a class="primary" href="#frequency">频率与概率 ${arrow}</a>
 <p>相关实验　<a href="#frequencylab/1">逐次抽检</a> · <a href="#frequencylab/3">条件改变之后</a></p>
 <i>↓</i><a class="primary" href="#axioms">概率的公理化定义 ${arrow}</a>
 <p>相关实验　<a href="#axiomslab/1">概率分配</a> · <a href="#axiomslab/3">无限次等待</a></p>
 <i>↓</i><a class="primary" href="#properties">概率的基本性质 ${arrow}</a>
 <p>相关实验　<a href="#propertieslab/1">事件与补集</a> · <a href="#propertieslab/3">差集的方向</a></p>
 <i>↓</i><a class="primary" href="#inclusion">概率加法公式与容斥原理 ${arrow}</a>
 <p>相关实验　<a href="#inclusionlab/1">两次计入</a> · <a href="#inclusionlab/3">交集可行域</a></p>
 <i>↓</i><a class="primary" href="#continuity">事件列与概率连续性 ${arrow}</a>
 <p>相关实验　<a href="#continuitylab/1">延长观察期</a> · <a href="#continuitylab/3">交替的事件</a></p>
 <i>↓</i><a class="primary" href="#quality">多项质检中的计数 ${arrow}</a>
 <p>相关实验　<a href="#qualitylab/1">逐件核对</a> · <a href="#qualitylab/3">同概率对照</a></p>
 <i>↓</i>
 <a class="primary" href="#events">随机事件与事件关系 ${arrow}</a>
 <p>相关实验　<a href="#eventlab/2">事件运算</a> · <a href="#eventlab/3">加法公式</a></p>
 <i>↓</i><a class="primary" href="#counting">分类与分步计数原理 ${arrow}</a>
 <p>相关实验　<a href="#countinglab/1">加法与乘法</a> · <a href="#countinglab/3">重计与漏计</a></p>
 <i>↓</i><a class="primary" href="#arrange">排列与组合 ${arrow}</a>
 <p>相关实验　<a href="#arrangelab/1">顺序与选组</a> · <a href="#arrangelab/3">能否重复</a></p>
 <i>↓</i><a class="primary" href="#classical">古典概型 ${arrow}</a>
 <p>相关实验　<a href="#classicallab/1">等可能的编号</a> · <a href="#classicallab/3">改变抽样权重</a></p>
 <i>↓</i><a class="primary" href="#replacement">放回与不放回抽样 ${arrow}</a>
 <p>相关实验　<a href="#replacementlab/1">两次抽检</a> · <a href="#replacementlab/2">合并次序</a></p>
 <i>↓</i><a class="primary" href="#geometry">几何概型 ${arrow}</a>
 <p>相关实验　<a href="#geometrylab/1">月球空投</a> · <a href="#geometrylab/3">意面三角形</a></p>
 <i>↓</i><a class="primary" href="#montecarlo">蒙特卡洛方法 ${arrow}</a>
 <p>相关实验　<a href="#montecarlolab/1">同一片星空</a> · <a href="#montecarlolab/3">流星雨偏差</a></p>
 <i>↓</i><a class="primary" href="#boundary">零概率事件与边界 ${arrow}</a>
 <p>相关实验　<a href="#boundarylab/1">企鹅传送门</a> · <a href="#boundarylab/3">月面压线</a></p>
 <i>↓</i><a class="primary" href="#sync">两路信号的时间配对 ${arrow}</a>
 <p>相关实验　<a href="#synclab/1">猫咪合照机</a> · <a href="#synclab/3">整秒配对</a></p>
 <i>↓</i><a class="primary" href="#models">古典概型与几何概型 ${arrow}</a>
 <p>相关实验　<a href="#modellab/1">枚举组合</a> · <a href="#modellab/3">时间差与面积</a></p>
 <i>↓</i><a class="primary" href="#conditional">条件概率 ${arrow}</a>
 <p>相关实验　<a href="#conditionallab/1">播放记录筛选</a> · <a href="#conditionallab/3">洗衣机偏载报警</a></p>
 ${topics.slice(topics.findIndex(t=>t.url==='#product')).map(({url,title,point,section})=>{
   const group=point===section+'.1'?`<i>↓</i><small>${section} ${index.parts.find(p=>p.id===section).title}</small>`:''
   const {labs}=courses.get(url.slice(1))
   const links=url==='#normal'?`相关知识　<a href="#normal/5">标准化变换</a> · <a href="#lab/6">3σ 原则</a>`:
     `相关实验　<a href="${labs[0].url}">${labs[0].title}</a> · <a href="${labs[2].url}">${labs[2].title}</a>`
   return `${group}<i>↓</i><a class="primary" href="${url}">${title} ${arrow}</a><p>${links}</p>`
 }).join('')}
 <i>↓</i><small>后续知识</small><div><a href="#book/4.2.2">中心极限定理</a>　 /　<a href="#book/5.1.3">抽样分布</a>　 /　<a href="#book/6">参数估计</a></div></section></div></div>`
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
  else if(key==='map' && (id || new URLSearchParams(location.search).get('atlas')==='1')){
    const {mountAtlas}=await import('./atlas.mjs')
    if(version!==current)return
    cleanup=mountAtlas(root,{index,courses,cases,renderMath},id)
    document.title='知识地图 · 概率手册'
    window.scrollTo(0,0)
    return
  }
  else if(key==='map')html=map()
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
    else html=`<div class="wrap page">${title('Case studies','工程案例','从一个具体问题出发，找到合适的概率模型。')}
      ${cases.map((c,i)=>item(c,num(i+1))).join('')}</div>`
  }else if(labRoutes.has(key)){
    const [group]=labRoutes.get(key)
    html=`<div class="wrap page labPage">${title('Experiments','交互实验室','')}
    <div class="labTabs" role="navigation" aria-label="切换实验课程">${[...labRoutes].map(([route,[,,label]],i)=>`<a href="#${route}" ${key===route?'class="active" aria-current="page"':''}>${num(i+1)}　${label}</a>`).join('')}</div>
    <div class="labGrid"><div class="labList">${group.map((l,i)=>item(l,num(i+1))).join('')}</div><aside></aside></div></div>`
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
    const tabs=root.querySelector('.labTabs'),active=tabs.querySelector('.active')
    tabs.scrollTop=active.getBoundingClientRect().top-tabs.getBoundingClientRect().top-(tabs.clientHeight-active.offsetHeight)/2
    const n=group[+id-1]?+id:1
    root.querySelectorAll('.entry')[n-1].classList.add('chosen')
    cleanup=mount(root.querySelector('aside'),n,false).destroy
    if(innerWidth<900&&id)root.querySelector('aside').scrollIntoView()
  }
  if(course)cleanup=bindLesson(+id,course.mount,course.parts[0][1])
  if(key==='book')bindHandbook(root,index,id)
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

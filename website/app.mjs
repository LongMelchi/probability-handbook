import {catalog,num,labs,eventLabs,cases,topics,readingLinks} from './catalog.mjs'
import {eventLesson,inspection,mountEvents} from './events.mjs'
import {arrow,up,close,lens,surface,diagram} from './art.mjs'
import {lesson,readDoc,casePage,renderMath,bindLesson} from './lesson.mjs'
import {mountLab} from './lab.mjs'

const root=document.querySelector('main')
const header=document.querySelector('header')
const search=document.querySelector('#search')
const index=catalog(await fetch('./syllabus.md').then(r=>r.text()))
const nav={home:'首页',book:'知识手册',cases:'工程案例',lab:'交互实验室',map:'知识地图'}
const pages={normal:'book',doc:'book',events:'book',eventdoc:'book',eventlab:'lab'}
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
  input.onkeydown=e=>{if(e.key==='Enter')results.querySelector('a')?.click()}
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
    <a class="primary" href="#events">开始学习 ${arrow}</a>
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
function book(id='1'){
  return `<div class="wrap page">${title('Handbook','知识手册','8 章 · 28 节　从第 1 章「随机事件与事件关系」开始学习。')}
    <div class="chapters">${index.chapters.map(c=>`<details ${c.id===id?'open':''}><summary><b>${num(c.id)}</b>${c.title}<small>${c.parts.length} 节</small></summary>
      ${c.parts.map(p=>p.topics.length?`<section class="part"><small>${p.id}</small>${p.title}${p.topics.map(t=>item(t,'知识点')).join('')}</section>`:item(p,p.id)).join('')}</details>`).join('')}</div>
    ${topics.map(topic=>`<div class="resources"><h2>${topic.title} · 阅读资料</h2>${readingLinks(topic).map((link,i)=>item(link,num(i+1))).join('')}</div>`).join('')}</div>`
}
function map(){
 return `<div class="wrap page">${title('Knowledge map','知识地图','从随机事件出发，看看区间概率如何连接到正态分布。')}
 <div class="mapGrid"><div class="tree">${index.chapters.map(c=>`<a href="#book/${c.id}"><b>${num(c.id)}</b>${c.title}${up}</a>`).join('')}</div>
 <section class="network"><small>第 1 章 · 概率基础</small>
 <a class="primary" href="#events">随机事件与事件关系 ${arrow}</a>
 <p>相关实验　<a href="#eventlab/2">事件运算</a> · <a href="#eventlab/3">加法公式</a></p>
 <i>↓</i><small>正态分布的前置知识 · 待建设</small>
 <div>随机变量　 /　概率密度　 /　分布函数</div>
 <i>↓</i><a class="primary" href="#normal">正态分布 ${arrow}</a>
 <p>相关知识　<a href="#normal/5">标准化变换</a> · <a href="#lab/6">3σ 原则</a></p>
 <i>↓</i><small>后续知识 · 待建设</small><div>中心极限定理　 /　抽样分布　 /　参数估计</div></section></div></div>`
}
let cleanup=()=>{},version=0
async function route(){
  const current=++version
  cleanup();cleanup=()=>{}
  const [key,id]=location.hash.slice(1).split('/')
  mast(pages[key]|| (nav[key]?key:'home'))
  let html
  if(key==='book') html=book(id)
  else if(key==='map')html=map()
  else if(key==='cases'){
    if(id==='inspection')html=inspection()
    else if(cases.some(c=>c.url===location.hash))html=casePage(id)
    else html=`<div class="wrap page">${title('Case studies','工程案例','从一个具体问题出发，找到合适的概率模型。')}
      ${cases.map((c,i)=>item(c,num(i+1))).join('')}</div>`
  }else if(key==='lab'||key==='eventlab'){
    const group=key==='lab'?labs:eventLabs
    html=`<div class="wrap page labPage">${title('Experiments','交互实验室','')}
    <div class="labTabs"><a href="#eventlab" class="${key==='eventlab'?'active':''}">01　随机事件与事件关系</a><a href="#lab" class="${key==='lab'?'active':''}">02　正态分布</a></div>
    <div class="labGrid"><div class="labList">${group.map((l,i)=>item(l,num(i+1))).join('')}</div><aside></aside></div></div>`
  }else if(key==='events')html=eventLesson()
  else if(key==='eventdoc')html=await readDoc(+id,true)
  else if(key==='normal')html=lesson()
  else if(key==='doc')html=await readDoc(+id)
  else html=home()
  if(version!==current)return
  root.innerHTML=html
  renderMath(root)
  document.title=(root.querySelector('h1')?.innerText||'概率论与数理统计')+' · 概率手册'
  window.scrollTo(0,0)
  if(key==='lab'||key==='eventlab'){
    const [group,mount]=key==='lab'?[labs,mountLab]:[eventLabs,mountEvents]
    const n=group[+id-1]?+id:1
    root.querySelectorAll('.entry')[n-1].classList.add('chosen')
    cleanup=mount(root.querySelector('aside'),n,false).destroy
    if(innerWidth<900&&id)root.querySelector('aside').scrollIntoView()
  }
  if(key==='normal')cleanup=bindLesson(+id)
  if(key==='events')cleanup=bindLesson(+id,mountEvents,1)
  if(key==='book'&&id)root.querySelector('details[open]')?.scrollIntoView()
}
window.addEventListener('hashchange',route)
document.addEventListener('click',event=>{
  const a=event.target.closest('a')
  if(a?.hash && a.hash===location.hash && !event.ctrlKey && !event.metaKey){
    event.preventDefault()
    if(/^#(normal|events)\//.test(a.hash))document.getElementById('part'+a.hash.split('/')[1])?.scrollIntoView()
    else scrollTo(0,0)
  }
})
history.scrollRestoration='manual'
route()

import {relations} from './atlas-formulas.mjs'
import {arrow,lens,icon} from './art.mjs'

const storageKey='probability-handbook.atlas.v1'
const states=['未学习','学习中','需复习','已掌握']
const num=id=>String(id).padStart(2,'0')
const partOf=id=>id.split('.').slice(0,2).join('.')
const chapterOf=id=>id.split('.')[0]
const symbols={
 fold:'<path d="m9 6 6 6-6 6"/>',
 pin:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
 minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
 fit:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
 book:'<path d="M3 5q4-2 9 1 5-3 9-1v15q-4-2-9 0-5-2-9 0zM12 6v14"/>',
 tree:'<path d="M5 5v13h5M5 10h5"/><rect x="10" y="7" width="10" height="6" rx="2"/><rect x="10" y="15" width="10" height="6" rx="2"/>',
 graph:'<circle cx="12" cy="5" r="3"/><circle cx="5" cy="19" r="3"/><circle cx="19" cy="19" r="3"/><path d="M12 8v4H5v4m7-4h7v4"/>',
 lab:'<path d="M9 3h6m-5 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8"/>',
 mark:'<path d="M6 4h12v17l-6-4-6 4z"/>',
 clear:'<path d="m6 6 12 12M6 18 18 6"/>'
}
const glyph=k=>icon(symbols[k],17)
const views=['局部关系','本章','全书']
const mark=s=>`<span class="at-status st${s}" title="${states[s]}" aria-label="${states[s]}">${['','◐','!','✓'][s]}</span>`
// The original foundation courses and cases use different route names.
const earlyKeys='trial space subset relation operation laws frequency axioms properties inclusion continuity quality counting arrange classical replacement geometry montecarlo boundary sync conditional'.split(' ')
const earlyCases='recheck clock alarm threshold rework alarmrule samplingrate faultcodes thresholdband multialert retrywindow repairledger compatibility roles biascheck reinspection moonbase stardust portal catcam washer'.split(' ')
export function mapData(index){
 const points=[...index.byId.values()]
 const next=new Map(points.map(p=>[p.id,[]]))
 for(const p of points)for(const before of p.pre)next.get(before).push(p.id)
 return {points,next}
}
function readProgress(byId){
 const data={marks:{},last:'',saved:true}
 try{
  const raw=JSON.parse(localStorage.getItem(storageKey)||'{}')
  if(byId.has(raw.last))data.last=raw.last
  for(const [id,s] of Object.entries(raw.marks||{})){
   if(byId.has(id)&&Number.isInteger(s)&&states[s])data.marks[id]=s
  }
 }catch{data.saved=false}
 return data
}
export function mountAtlas(root,{index,courses,cases,renderMath},initial){
 const {points,next}=mapData(index)
 const {byId,chapters,parts}=index
 const progress=readProgress(byId)
 const state=id=>progress.marks[id]||0
 const list=ids=>ids.map(id=>byId.get(id))
 let current=byId.get(initial)||byId.get(progress.last)||byId.get('6.1.3')||points[0]
 let view=0,filter=-1,zoom=1,panX=0,panY=0,baseW,baseH,drag
 const get=sel=>root.querySelector(sel)
 const activePart=()=>parts.find(p=>p.id===partOf(current.id))
 const activeChapter=()=>chapters.find(c=>c.id===chapterOf(current.id))
 const parent=()=>[chapterOf(current.id),partOf(current.id)]
 let opened=new Set(parent())
 root.innerHTML=`<link rel="stylesheet" href="atlas.css">
 <div class="atlas">
  <div class="at-head">
   <div class="at-title"><h1>知识地图</h1><span>${chapters.length} 章　${parts.length} 节　${points.length} 个知识点</span></div>
   <div class="at-progress"></div>
  </div>
  <div class="at-grid">
   <section class="at-nav" aria-label="章节导航">
    <div class="at-flex"><h2>章节导航</h2><button class="at-mobile" data-action="menu" aria-expanded="false">展开目录</button><button data-action="locate">${glyph('pin')} 定位当前</button></div>
    <label class="at-search">${lens}<input type="search" aria-label="搜索知识点名称或编号" placeholder="搜索名称或编号"></label>
    <div class="at-filter"></div><div class="at-list"></div>
   </section>
   <section class="at-panel" aria-label="关系图">
    <div class="at-tabs">${views.map((v,i)=>`<button data-view="${i}">${glyph(['graph','tree','book'][i])}${v}</button>`).join('')}</div>
    <div class="at-context"></div>
    <div class="at-viewport" tabindex="0" role="region" aria-label="知识关系图，可拖动或用方向键平移"><div class="at-stage"></div></div>
    <div class="at-tools"><small>拖动画布 · 点击节点查看</small><div>
    <button data-action="minus" aria-label="缩小">${glyph('minus')}</button>
    <button data-action="reset" title="还原比例">100%</button>
    <button data-action="plus" aria-label="放大">${glyph('plus')}</button>
    <button data-action="fit" title="适应画布" aria-label="适应画布">${glyph('fit')}</button></div></div>
   </section>
   <section class="at-detail" aria-label="知识点详情"></section>
  </div>
 </div>`
 const viewport=get('.at-viewport'),stage=get('.at-stage'),input=get('.at-search input')
 const mapStyles=get('link')
 function save(){
  try{
   localStorage.setItem(storageKey,JSON.stringify({marks:progress.marks,last:current.id}))
   progress.saved=true
  }catch{progress.saved=false}
 }
 function drawProgress(){
  const count=s=>points.filter(p=>state(p.id)===s).length
  const done=count(3)
  get('.at-progress').innerHTML=`<div><span>我的进度</span><span class="at-meter"><i style="width:${100*done/points.length}%"></i></span></div>`+
   [3,1,2,0].map(s=>`<button data-filter="${s}" aria-pressed="${filter===s}">${mark(s)}${states[s]} <strong>${count(s)}</strong></button>`).join('')
 }
 function rows(ps){
  return ps.map(p=>`<button data-point="${p.id}" aria-current="${current===p}" class="at-row"><span>${p.id}</span><span>${p.title}</span>${mark(state(p.id))}</button>`).join('')
 }
 function drawNav(locate=false){
  const term=input.value.trim().toLowerCase()
  const target=get('.at-list')
  const old=target.scrollTop
  let result='',total=0
  const filtering=term||filter>=0
  const branch=(o,title,content,cls)=>`<button class="${cls}" data-branch="${o.id}" aria-expanded="${opened.has(o.id)}">${glyph('fold')}<span>${title}</span>${o.title}</button>${opened.has(o.id)?content:''}`
  for(const c of chapters){
   let group=''
   for(const section of c.parts){
    const matches=section.points.filter(p=>(filter<0||state(p.id)===filter)&&
      (!term||[p.id,p.title,c.title,section.title].some(s=>s.toLowerCase().includes(term))))
    total+=matches.length
    if(!matches.length)continue
    group+=filtering?`<div class="at-group">${section.id}　${section.title}</div>`+rows(matches):branch(section,section.id,rows(matches),'at-part')
   }
   result+=filtering?group:branch(c,num(c.id),group,'at-chapter')
  }
  get('.at-filter').innerHTML=filtering?`<button data-action="all">${filter<0?'匹配结果':states[filter]} · ${total}　清除筛选 ${glyph('clear')}</button>`:''
  target.innerHTML=result||'<p>没有符合条件的知识点</p>'
  target.scrollTop=locate?0:old
  if(locate){
   const sel=target.querySelector('[aria-current=true]')
   if(sel)target.scrollTop=Math.max(0,sel.offsetTop+sel.offsetHeight*2-target.clientHeight)
  }
 }
 function detail(){
  const p=current,key=p.course?.url.slice(1).split('/')[0],course=courses.get(key)
  const caseKey=key==='normal'?'temperature':earlyCases[earlyKeys.indexOf(key)]||key
  const related=cases.filter(x=>x.url==='#cases/'+caseKey||(key==='normal'&&x.url==='#cases/noise'))
  const links=(label,ids)=>ids.length?`<div class="at-links"><h3>${label} · ${ids.length}</h3>${list(ids).map(x=>`<button data-point="${x.id}">${x.id}　${x.title}</button>`).join('')}</div>`:''
  const node=get('.at-detail')
  node.innerHTML=`<div class="at-kicker">${p.id}　/　${p.level}　/　${p.status==='待建'?'待建设':p.status}</div>
   <h2>${p.title}</h2>
   <label class="at-state">学习状态<select aria-label="学习状态">${states.map((v,i)=>`<option value="${i}" ${state(p.id)===i?'selected':''}>${v}</option>`).join('')}</select></label>
   <small class="at-feedback" role="status">${progress.saved?'进度仅保存在本机浏览器':'浏览器存储不可用，进度仅在本页有效'}</small>
   <h3>学习目标</h3><p>${p.goal}</p>
   ${relations[p.id]?`<h3>${p.id==='6.1.3'?'正弦信号矩估计':'核心关系 · 课内模型'}</h3><div class="at-equation"></div>`:''}
   ${course?`<a class="primary" href="${p.course.url}">进入课程 ${arrow}</a>`:`<p class="at-planned">课程待建设，可先查看前置知识。</p><a href="${p.url}">在知识手册中查看 ↗</a>`}
   ${course?`<div class="at-links"><h3>相关实验</h3>${course.labs.map(x=>`<a href="${x.url}">${glyph('lab')}${x.title}</a>`).join('')}</div>`:''}
   ${related.length?`<div class="at-links"><h3>工程案例</h3>${related.map(x=>`<a href="${x.url}">${glyph('mark')}${x.title}</a>`).join('')}</div>`:''}
   ${links('前置知识',p.pre)}${links('后续知识',next.get(p.id))}`
  const formula=node.querySelector('.at-equation')
  if(formula)formula.textContent='$$'+relations[p.id]+'$$'
  renderMath(node)
  node.scrollTop=0
 }
 const box=(x,y,w,h)=>`left:${x-w/2}px;top:${y-h/2}px;width:${w}px;height:${h}px`
 const edge=(d,type)=>`<path class="at-wire ${type}" d="${d}" marker-end="url(#arr${type})"/>`
 function localGraph(){
  const before=list(current.pre),after=list(next.get(current.id))
  const depth=ps=>Math.max(1,Math.ceil(ps.length/2))
  const dense=depth(before)+depth(after)>3
  const row=dense?82:98,gap=dense?84:108
  const mid=depth(before)*row+gap
  baseW=500
  baseH=mid+depth(after)*row+gap
  let lines='',nodes=''
  function node(p,type,x,y,w=210,h=dense?74:82){
   nodes+=`<button class="at-node ${type} ${p.course?'':'at-missing'}" style="${box(x,y,w,h)}" data-point="${p.id}" aria-current="${p===current}">
    <span>${p.id} ${p.course?'':'· 待建'} ${mark(state(p.id))}</span><strong>${p.title}</strong></button>`
  }
  function group(ps,top){
   const type=top?'pre':'post',dir=top?-1:1,start=mid+dir*45
   if(!ps.length){
    nodes+=`<span class="at-empty" style="${box(250,mid+dir*115,300,30)}">${top?'无直接前置，可从这里开始':'暂无直接后续知识点'}</span>`
    return
   }
   const crowd=ps.length>2
   ps.forEach((p,i)=>{
    const side=i%2?1:-1,x=ps.length===1?250:250+side*114
    const y=mid+dir*(gap+row/2+1+Math.floor(i/2)*row)
    node(p,type,x,y)
    if(crowd){
     const rail=250+side*239,corner=mid+dir*72
     lines+=top?edge(`M${x+side*105} ${y} H${rail} V${corner} H250 V${start-4}`,type):edge(`M${rail} ${corner} V${y} H${x+side*110}`,type)
    }else{
     const end=y-dir*(dense?37:41)
     const half=(start+end)/2
     lines+=edge(top?`M${x} ${end} C${x} ${half} 250 ${half} 250 ${start-5}`:`M250 ${start} C250 ${half} ${x} ${half} ${x} ${end-5}`,type)
    }
   })
   if(crowd&&!top)lines+=edge(`M250 ${start} V${mid+dir*72} H11 M250 ${mid+dir*72} H489`,type).replace(/ marker-end="[^"]+"/,'')
  }
  group(before,true);group(after,false)
  node(current,'focus',250,mid,258,90)
  return {lines,nodes,mid}
 }
 function overview(){
  const full=view===2,key=full?chapterOf:partOf
  const groups=full?chapters:activeChapter().parts
  const row=full?67:82
  baseW=466
  baseH=row*groups.length+18
  const center=groups.findIndex(g=>g.id===key(current.id))
  const Y=i=>9+row*(i+.5)
  const incoming=new Set(),outgoing=new Set()
  for(const p of points)for(const id of p.pre){
   if(key(p.id)===key(current.id))incoming.add(key(id))
   if(key(id)===key(current.id))outgoing.add(key(p.id))
  }
  let lines='',nodes=''
  groups.forEach((g,i)=>{
   const ps=full?g.parts.flatMap(s=>s.points):g.points
   const type=i===center?'focus':incoming.has(g.id)?'pre':outgoing.has(g.id)?'post':'quiet'
   const mastered=ps.filter(p=>state(p.id)===3).length
   const x=type==='pre'?83:383,shift=type==='pre'?-1:1
   if(type==='pre'||type==='post'){
    const y1=Y(Math.min(i,center)),y2=Y(Math.max(i,center))
    const corner=x+shift*(32+8*Math.abs(i-center))
    lines+=edge(`M${x} ${y1} C${corner} ${y1} ${corner} ${y2} ${x+shift*5} ${y2}`,type)
   }
   nodes+=`<button class="at-node at-groupnode ${type} ${ps.some(p=>p.course)?'':'at-missing'}" data-drill="${g.id}" style="${box(233,Y(i),300,row-9)}"><strong>${full?num(g.id):g.id}　${g.title}</strong>
    <span>${ps.length} 个知识点　已掌握 ${mastered}${ps.some(p=>p.course)?'':'　待建'}</span></button>`
  })
  return {lines,nodes,mid:Y(center)}
 }
 function drawGraph(reset=true){
  for(const b of root.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',+b.dataset.view===view)
  const c=activeChapter(),s=activePart()
  get('.at-context').innerHTML=`<span>${view===2?'全书':num(c.id)+' '+c.title}${!view?'　/　'+s.id+' '+s.title:''}</span>
   <div><span class="pre">前置${!view?' '+current.pre.length:''}</span><span class="focus">当前</span><span class="post">后续${!view?' '+next.get(current.id).length:''}</span></div>`
  const {lines,nodes,mid}=view?overview():localGraph()
  stage.style.width=baseW+'px'
  stage.style.height=baseH+'px'
  stage.innerHTML=`<svg width="${baseW}" height="${baseH}" aria-hidden="true"><defs>${['pre','post'].map(t=>`<marker id="arr${t}" class="${t}" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L8 4 0 8Z"/></marker>`).join('')}</defs>${lines}</svg>${nodes}`
  if(reset){
   zoom=Math.min(.76,viewport.clientWidth/baseW)
   zoom=Math.max(zoom,Math.min(1.13,viewport.clientWidth/baseW,viewport.clientHeight/baseH))
   panX=0;panY=(baseH/2-mid)*zoom
  }
  move()
 }
 function move(){
  const clamp=(delta,d)=>Math.min(Math.max(0,d/2),Math.max(Math.min(0,-d/2),delta))
  panX=clamp(panX,baseW*zoom-viewport.clientWidth)
  panY=clamp(panY,baseH*zoom-viewport.clientHeight)
  stage.style.transform=`translate(-50%,-50%) translate(${panX}px,${panY}px) scale(${zoom})`
  get('[data-action=reset]').textContent=Math.round(zoom*100)+'%'
  get('.at-tools small').textContent=baseH*zoom>viewport.clientHeight+1||baseW*zoom>viewport.clientWidth+1?'拖动查看 · 右侧可缩放':'拖动画布 · 点击节点查看'
 }
 function menu(open){
  get('.at-nav').classList.toggle('at-open',open)
  const b=get('[data-action=menu]')
  b.setAttribute('aria-expanded',open)
  b.textContent=open?'收起目录':'展开目录'
 }
 function select(p,scope=0){
  current=p;view=scope
  opened=new Set(parent())
  input.value='';filter=-1
  save()
  history.replaceState(null,'','#map/'+current.id)
  drawProgress();drawNav(true);drawGraph();detail()
  if(innerWidth<=940&&scope===0)menu(false)
  if(innerWidth<=940)get('.at-panel').scrollIntoView({block:'start'})
 }
 function applyFilter(){
  menu(true)
  drawProgress();drawNav()
  get('.at-list').scrollTop=0
  if(innerWidth<=940)get('.at-nav').scrollIntoView({block:'start'})
 }
 const atlas=get('.atlas')
 atlas.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {point,view:scope,action,branch,filter:status,drill}=b.dataset
  if(action==='menu'){
   menu(b.getAttribute('aria-expanded')!=='true');drawNav(true)
  }else if(point){
   if(point===current.id&&b.classList.contains('at-node')){
    get('.at-detail').scrollIntoView({block:'nearest'})
    get('.at-state select').focus({preventScroll:true})
   }else select(byId.get(point))
  }else if(branch&&innerWidth<=940){
   if(opened.has(branch))opened.delete(branch)
   else opened.add(branch)
   drawNav()
  }else if(branch){
   if(opened.has(branch)){opened.delete(branch);drawNav()}
   else {
    const g=[...chapters,...parts].find(v=>v.id===branch)
    const ps=g.points||g.parts.flatMap(t=>t.points)
    if(input.value||filter>=0)return
    select(ps.includes(current)?current:ps[0],g.parts?1:0)
   }
  }else if(drill){
   const g=[...chapters,...parts].find(v=>v.id===drill)
   const ps=g.points||g.parts.flatMap(t=>t.points)
   select(ps.includes(current)?current:ps[0],view-1)
  }else if(status!=null){
   filter=filter===+status?-1:+status
   applyFilter()
  }else if(scope!=null){view=+scope;drawGraph()}
  else if(action==='locate'||action==='all'){
   input.value='';filter=-1;opened=new Set(parent())
   drawProgress();drawNav(true)
   if(action==='locate'){menu(true);drawNav(true);view=0;drawGraph()}
  }else if(action){
   const prev=zoom
   zoom=action==='fit'?Math.min(1.15,viewport.clientWidth/baseW,viewport.clientHeight/baseH):
    action==='reset'?1:Math.max(.35,Math.min(2,zoom*(action==='plus'?1.22:1/1.22)))
   panX*=zoom/prev;panY*=zoom/prev
   move()
  }
 }
 input.onfocus=()=>{if(innerWidth<=940){menu(true);drawNav(true)}}
 input.oninput=()=>{menu(true);drawNav();get('.at-list').scrollTop=0}
 atlas.onchange=e=>{
  if(!e.target.matches('.at-state select'))return
  const s=+e.target.value
  if(s)progress.marks[current.id]=s
  else delete progress.marks[current.id]
  save()
  drawProgress();drawNav();drawGraph(false)
  get('.at-feedback').textContent=progress.saved?'已保存至本机 · '+states[s]:'存储不可用，进度仅在本页有效'
 }
 viewport.onpointerdown=e=>{
  if(e.button!==0||e.target.closest('button'))return
  drag=[e.clientX-panX,e.clientY-panY]
  viewport.setPointerCapture(e.pointerId)
 }
 viewport.onpointermove=e=>{
  if(!drag)return
  panX=e.clientX-drag[0];panY=e.clientY-drag[1];move()
 }
 viewport.onlostpointercapture=()=>{drag=null}
 viewport.onwheel=e=>{
  if(e.ctrlKey||e.metaKey||innerWidth<=940)return
  if(baseH*zoom<=viewport.clientHeight+1)return
  e.preventDefault()
  panY-=e.deltaY*(e.deltaMode===1?20:1);move()
 }
 viewport.onkeydown=e=>{
  const offset={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key]
  if(!offset)return
  e.preventDefault();panX+=offset[0];panY+=offset[1];move()
 }
 const observer=new ResizeObserver(()=>drawGraph())
 observer.observe(viewport)
 drawProgress();drawNav(true);detail();drawGraph()
 mapStyles.onload=()=>{if(atlas.isConnected){drawNav(true);drawGraph()}}
 return ()=>observer.disconnect()
}

import {modelLabs,num} from './catalog.mjs'
import {expand,close} from './art.mjs'
import {pairSpace,targets,modes,points,bandArea,inBand,duration} from './model-math.mjs'

const pct=v=>(100*v).toFixed(2)+'%'
const initial=[
 {mode:0,target:0,pair:'1-4'},
 {mode:1,target:0,pair:'1-4'},
 {x:24,y:32,d:10},
 {n:100,d:10,seed:2026}
]
const saved=initial.map(item=>({...item}))
const values=entries=>entries.map(([name,value])=>`<div><small>${name}</small><strong>${value}</strong></div>`).join('')
const slider=(key,title,v)=>`<label class="modelSlider"><span>${title}</span>
 <input type="range" min="0" max="60" step="1" data-param="${key}" value="${v}">
 <output>${v} s</output></label>`
function grid(q){
 const {outcomes,hits,total,prob}=pairSpace(q.mode,q.target)
 const cells=new Map(outcomes.map(p=>[p.a+'-'+p.b,p]))
 if(!cells.has(q.pair))q.pair='1-4'
 const contents=[]
 for(let i=0;i<=10;i++){
   for(let j=0;j<=10;j++){
     if(i===0||j===0){
       const id=i+j
       contents.push(`<span class="${id<=3?'badId':''}">${id?num(id):''}</span>`)
       continue
     }
     const key=i+'-'+j,p=cells.get(key)
     if(!p){contents.push(i===j?'<span class="diagonal">×</span>':'<span></span>');continue}
     const label=`${num(i)} 和 ${num(j)}，${p.bad} 件不合格，${p.hit?'符合':'不符合'}目标`
     contents.push(`<button data-pair="${key}" class="${p.hit?'hit':''}" aria-pressed="${q.pair===key}" title="${label}" aria-label="${label}">${p.bad}</button>`)
   }
 }
 const ratios=modes.map((name,m)=>{
   const r=pairSpace(m,q.target)
   return `<button data-mode="${m}" aria-pressed="${m===q.mode}"><span>${name}</span>${r.hits}/${r.total}</button>`
 }).join('')
 const formulas=[
   [String.raw`\binom{10}{2}`,String.raw`\binom{7}{2}`,String.raw`3\times7`,String.raw`\binom{3}{2}`],
   ['10\\times9','7\\times6','2\\times3\\times7','3\\times2'],
   ['10^2','7^2','2\\times3\\times7','3^2']
 ]
 const [all,good,one,two]=formulas[q.mode]
 const top=[all+'-'+good,one,two,good][q.target]
 const formula=String.raw`P=\frac{${top}}{${all}}=\frac{${hits}}{${total}}`
 return {board:contents.join(''),ratios,formula,metrics:values([['符合目标',hits],['等可能结果',total],['理论概率',pct(prob)]])}
}
function pairNote(q){
 const [a,b]=q.pair.split('-').map(Number)
 const p=pairSpace(q.mode,q.target).outcomes.find(p=>p.a===a&&p.b===b)
 const pair=q.mode?`先抽 ${num(a)}，再抽 ${num(b)}`:`${num(a)} 号与 ${num(b)} 号`
 return `${pair}，抽中不合格品 ${p.bad} 次，${p.hit?'符合':'不符合'}目标。${q.mode===2?'放回后，同一编号可以连续抽到两次。':q.mode===1?'记录顺序后，每对不同的编号各出现两次。':'只看右上半区，同一对零件只计一次。'}`
}
function classical(q,n){
 return `<label class="evTarget">目标事件<select id="pairGoal">${targets.map((t,i)=>`<option value="${i}" ${q.target===i?'selected':''}>${t}</option>`).join('')}</select></label>
 ${n===2?'<div class="pairModes"></div>':''}
 <div class="evHint">${n===1?'无序 · 不放回　':''}橙色编号为不合格品，格内数字表示抽中它们的次数。</div>
 <div class="pairBoard"></div>
 <div class="pairKey"><span>符合目标</span><span>不符合</span><span class="pairRule"></span></div>
 <div class="values"></div><p class="evNote" aria-live="polite"></p>
 <details><summary>查看计数公式</summary><div class="modelFormula"></div></details>`
}
function geometric(q,simulation){
 const controls=simulation?`<div class="actions">
  <button data-cmd="play" class="on">播放</button>
  <button data-cmd="step">单步 +1</button>
  <button data-cmd="all">到 10 000 次</button>
  <button data-cmd="restart">从 1 开始</button></div>
  <label>随机种子　<input id="modelSeed" type="number" min="1" max="99999" value="${q.seed}"></label><small role="alert"></small>`:
  slider('x','第一路 X',q.x)+slider('y','第二路 Y',q.y)
 return `<div class="evHint">${simulation?'独立均匀落点 · 绿色为配对成功，橙色为未配对':'拖动正方形内的点，绿色竖线表示当前可配对的 Y 范围'}</div>
 <svg class="timePlane ${simulation?'':'movable'}" viewBox="0 0 348 340" role="img" aria-label="信号到达时间与配对区域"></svg>
 <div class="values"></div>
 ${slider('d','配对容差 d',q.d)}
 ${controls}
 <p class="evNote"></p>
 <details><summary>查看面积公式</summary><div class="modelFormula"></div></details>`
}
const X=v=>43+4.5*v
const Y=v=>294-4.5*v
function plane(q,data){
 const d=q.d
 const polygon=[[0,0],[d,0],[60,60-d],[60,60],[60-d,60],[0,d]].map(([x,y])=>[X(x),Y(y)]).join(' ')
 const lines=Array.from({length:7},(_,i)=>{
   const t=i*10
   return `<path d="M43 ${Y(t)}h270 M${X(t)} 24v270" stroke="#a6b7ac" opacity=".5" stroke-dasharray="2 4"/>
   <text x="32" y="${Y(t)+4}" text-anchor="end">${t}</text>
   <text x="${X(t)}" y="313" text-anchor="middle">${t}</text>`
 }).join('')
 const base=`<rect x="43" y="24" width="270" height="270" fill="#faf8f2"/>
 <polygon points="${polygon}" fill="#bedfd1"/>
 ${lines}<rect x="43" y="24" width="270" height="270" fill="none" stroke="#637f70"/>
 <path d="M43 ${Y(d)}L${X(60-d)} 24 M${X(d)} 294L313 ${Y(60-d)}" stroke="#10634e" stroke-width="1.6"/>
 <path d="M43 294L313 24" stroke="#10634e" stroke-dasharray="4 4" opacity=".7"/>
 <text x="43" y="15">Y / 秒</text><text x="313" y="334" text-anchor="end">X / 秒</text>`
 if(!data){
   const x=X(q.x),y=Y(q.y)
   return {svg:base+`<path d="M43 ${y}H${x}V294" fill="none" stroke="#bc541b" stroke-dasharray="4 3"/>
    <path stroke="#10634e" stroke-width="4" stroke-linecap="round" d="M${x} ${Y(Math.max(0,q.x-d))}V${Y(Math.min(60,q.x+d))}"/>
    <circle cx="${x}" cy="${y}" r="6.5" stroke="#fff" stroke-width="2" fill="#bc541b"/>`}
 }
 const marks=[[],[]]
 for(let i=0;i<q.n;i++){
   const [x,y]=data[i]
   marks[+inBand(x,y,d)].push(`M${X(x).toFixed(1)} ${Y(y).toFixed(1)}h.01`)
 }
 const dots=marks.map((m,i)=>`<path d="${m.join(' ')}" fill="none" stroke="${i?'#10634e':'#bc541b'}" stroke-linecap="round" stroke-width="${q.n>2000?1.7:q.n>300?2.6:4}" opacity=".76"/>`).join('')
 return {svg:base+dots,hits:marks[1].length}
}

const questions=[
 ['为什么不能把三类结果各算作 1/3？','0、1、2 件不合格分别对应 21、21、3 对。等可能的是每一对编号。'],
 ['为什么有序与无序有时给出相同的概率？','不放回时，同一对编号恰好有两种次序，分子和分母都乘以 2。放回后，对角线上的重复编号只有一种排列。'],
 ['容差为零，是否还存在满足条件的点？','存在。对角线上每个点都满足条件，但整条线在平面中的面积为零。'],
 ['为什么固定种子再改变容差？','同一批点下，扩大容差只会增加或保持命中数。这样更容易分辨区域变化和随机波动的影响。']
]
export function mountModels(el,start,reading){
 let n=start,linked=reading,pending=n,timer,dragId,cloud,cloudSeed
 const find=s=>el.querySelector(s)
 const current=()=>saved[n-1]
 const stop=()=>{
   clearInterval(timer);timer=null
   const button=find('[data-cmd="play"]')
   if(button)button.textContent='播放'
 }
 function draw(){
   const q=current()
   if(n<3){
     const panel=grid(q)
     const names=q.mode===2?['至少一次抽中不合格品','恰好一次抽中不合格品','两次都抽中不合格品','两次都抽中合格品']:targets
     Array.from(find('#pairGoal').options).forEach((opt,i)=>opt.textContent=names[i])
     const old=document.activeElement
     find('.pairBoard').innerHTML=panel.board
     if(n===2)find('.pairModes').innerHTML=panel.ratios
     find('.pairRule').textContent=q.mode===2?'对角线可选':'×　不可抽取'
     katex.render(panel.formula,find('.modelFormula'),{displayMode:true})
     if(old?.dataset.mode)find(`[data-mode="${q.mode}"]`).focus({preventScroll:true})
     find('.values').innerHTML=panel.metrics
     find('.evNote').textContent=pairNote(q)
     return
   }
   const area=bandArea(q.d),prob=area/duration**2
   if(n===4&&cloudSeed!==q.seed){cloudSeed=q.seed;cloud=points(q.seed)}
   const {svg,hits}=plane(q,n===4?cloud:null)
   find('.timePlane').innerHTML=svg
   const gap=Math.abs(q.x-q.y)
   const metrics=n===3?
      [['本次时间差',gap+' s'],['当前点',gap<=q.d?'配对成功':'未配对'],['理论概率',pct(prob)]]:
      [['理论概率',pct(prob)],['样本频率',pct(hits/q.n)],['成功 / 总数',hits+' / '+q.n]]
   find('.values').innerHTML=values(metrics)
   el.querySelectorAll('[data-param]').forEach(input=>{
     const v=q[input.dataset.param]
     if(+input.value!==v)input.value=v
     input.nextElementSibling.textContent=v+' s'
   })
   const low=Math.max(0,q.x-q.d),high=Math.min(60,q.x+q.d)
   find('.evNote').textContent=n===3?
     `当 X = ${q.x} 秒时，Y 在 [${low}, ${high}] 秒内即可配对，窗口长 ${high-low} 秒。整个带状区域占正方形的 ${pct(prob)}。`:
     `本次样本频率与理论值相差 ${(100*Math.abs(hits/q.n-prob)).toFixed(2)} 个百分点。调整容差时保留同一批点。`
   katex.render(String.raw`P=\frac{60^2-(60-${q.d})^2}{60^2}=\frac{${area}}{3600}`,find('.modelFormula'),{displayMode:true})
   if(n===4){
     find('[data-cmd="step"]').disabled=q.n>=10000
     if(q.n>=10000)stop()
   }
 }
 function build(){
   stop()
   dragId=undefined
   const big=el.classList.contains('big')
   const q=current(),[question,answer]=questions[n-1]
   el.innerHTML=`<div class="tools">${reading?`<div class="segments"><button data-cmd="follow" class="${linked?'on':''}">跟随正文</button><button data-cmd="free" class="${linked?'':'on'}">自由探索</button></div>`:'<small>古典概型与几何概型</small>'}
   <button data-cmd="big">${big?close:expand}${big?'收起':'放大'}</button></div>
   <div class="panelTitle"><label class="labPicker"><span>当前实验</span><select aria-label="切换实验">
   ${modelLabs.map((l,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${num(i+1)}　${l.title}</option>`).join('')}</select></label><button data-cmd="reset">重置</button></div>
   <div class="modelBody">${n<3?classical(q,n):geometric(q,n===4)}</div>
   <details class="evThink"><summary>想一想　${question}</summary>${answer}</details>
   <div class="panelFoot"><a href="${reading?'#modellab/'+n:'#models/'+modelLabs[n-1].section}">${reading?'进入独立实验':'阅读相关讲解'} ↗</a><a href="#modeldoc/5">MATLAB 指导 ↗</a></div>`
   draw()
   el.scrollTop=0
 }
 function choose(i){
   if(!reading){location.hash='#modellab/'+i;return}
   linked=false;n=i;build()
 }
 function zoom(){
   const big=el.classList.toggle('big')
   find('[data-cmd="big"]').innerHTML=big?close+'收起':expand+'放大'
 }
 const escape=e=>{if(e.key==='Escape'&&el.classList.contains('big'))zoom()}
 window.addEventListener('keydown',escape)
 el.onchange=e=>{
   const input=e.target
   if(input.matches('.labPicker select'))return choose(+input.value)
   if(input.id==='pairGoal'){current().target=+input.value;draw()}
   if(input.id==='modelSeed'){
     const warning=find('[role=alert]')
     if(!input.validity.valid||!input.value){
       input.value=current().seed
       warning.textContent=' 请输入 1 至 99 999 之间的整数。'
       return
     }
     warning.textContent=''
     current().seed=+input.value;draw()
   }
 }
 el.oninput=e=>{
   const key=e.target.dataset.param
   if(key){current()[key]=+e.target.value;draw()}
 }
 const updatePoint=e=>{
   const svg=find('.timePlane')
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
   const clamp=v=>Math.round(Math.max(0,Math.min(60,v)))
   current().x=clamp((p.x-43)/4.5)
   current().y=clamp((294-p.y)/4.5)
   draw()
 }
 el.onpointerdown=e=>{
   if(n!==3||!e.target.closest('.movable'))return
   dragId=e.pointerId;el.setPointerCapture(dragId);updatePoint(e)
 }
 el.onpointermove=e=>{if(e.pointerId===dragId)updatePoint(e)}
 el.onpointerup=el.onpointercancel=el.onlostpointercapture=()=>{dragId=undefined}
 el.onclick=e=>{
   const button=e.target.closest('button')
   if(!button)return
   const q=current(),{pair,mode,cmd}=button.dataset
   if(pair){
     find('[data-pair][aria-pressed=true]').setAttribute('aria-pressed','false')
     q.pair=pair;button.setAttribute('aria-pressed','true')
     find('.evNote').textContent=pairNote(q)
     return
   }
   if(mode!==undefined){q.mode=+mode;return draw()}
   switch(cmd){
     case 'big':return zoom()
     case 'follow':linked=true;n=pending;return build()
     case 'free':linked=false;return build()
     case 'reset':saved[n-1]={...initial[n-1]};return build()
     case 'step':stop();q.n=Math.min(10000,q.n+1);break
     case 'all':stop();q.n=10000;break
     case 'restart':stop();q.n=1;break
     case 'play':
       if(timer)return stop()
       if(q.n===10000)q.n=1
       button.textContent='暂停'
       timer=setInterval(()=>{q.n=Math.min(10000,q.n+(q.n<50?1:q.n<500?10:100));draw()},130)
       break
     default:return
   }
   draw()
 }
 build()
 return {choose,follow(i){
   pending=i
   if(linked&&i!==n&&!el.classList.contains('big')){n=i;build()}
 },destroy(){stop();window.removeEventListener('keydown',escape)}}
}

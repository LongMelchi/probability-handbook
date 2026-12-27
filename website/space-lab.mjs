import {spaceLabs,num} from './catalog.mjs'
import {expand,close} from './art.mjs'
import {itemSpace,pairSpace,clockBin,arrivals} from './space-math.mjs'

const initial=[
 {mode:'status',id:3,failures:5},
 {mode:'unordered',replace:true,pair:'AC'},
 {time:23.4,step:10,seed:2026,n:10000}
]
const questions=[
 ['能从“合格”反推编号吗？','数一数映到该状态的编号。只有它对应唯一的编号时，才能由状态反推编号。'],
 ['为何忽略顺序后不一定等可能？','AA 只有一个排列，AC 有 AC 和 CA 两个排列。若不允许重复抽到同一件，剩下的无序对就各有两种排列。'],
 ['显示 20 ms 是否等于恰好 20 ms 到达？','读数对应一个时间区间。理想连续均匀模型下，单个时刻的概率为零，正长度区间的概率大于零。']
]
const pct=p=>(100*p).toFixed(2).replace(/\.00$/,'')+'%'
const stats=rows=>`<div class="values" aria-live="polite">${rows.map(([key,value])=>`<div><small>${key}</small><strong>${value}</strong></div>`).join('')}</div>`
const tabs=(key,options)=>`<div class="trialChoices">${options.map(([value,label])=>`<button data-field="${key}" value="${value}">${label}</button>`).join('')}</div>`
function groupStats(model,label){
 const total=model.outcomes.length,count=model.groups.get(label).length
 return stats([['样本点数',model.groups.size],['当前记录',label],['该记录的概率',`${count}/${total} = ${pct(count/total)}`]])
}
function itemView(q){
 const model=itemSpace(q.failures,q.mode)
 const label=model.labels[q.id-1]
 const set=q.mode==='id'?'01, 02, …, 20':[...model.groups.keys()].join(', ')
 const belongs=q.id<=q.failures?'不合格':'合格'
 return `<div class="spaceSet">Ω = { ${set} }</div>
 <div class="trialCaption">点选一个编号 <small>浅绿表示记录相同</small></div>
 <div class="spaceIds">${model.outcomes.map((id,i)=>`<button data-field="id" value="${id}" aria-pressed="${id===q.id}" class="${model.labels[i]===label?'match':''}" aria-label="${num(id)} 号，${id<=q.failures?'不合格':'合格'}">${num(id)}</button>`).join('')}</div>
 <div class="spaceTrack" aria-hidden="true"><span style="width:${5*q.failures}%"></span></div>
 <div class="spaceLabels"><span>不合格 ${q.failures} 件</span><span>合格 ${20-q.failures} 件</span></div>
 ${groupStats(model,label)}
 <p class="evNote">抽到 ${num(q.id)} 号，判为${belongs}。${q.mode==='id'?'按编号记录，每个样本点只对应一件产品。':`按状态记录，共有 ${model.groups.get(label).length} 个编号得到“${label}”。`}
 ${q.failures===0||q.failures===20?'本批只有一种实际状态。':''}</p>`
}
function pairView(q){
 const model=pairSpace(q.replace,q.mode)
 const label=model.labels[model.outcomes.indexOf(q.pair)]
 const letters=['A','B','C','D']
 const selected=model.groups.get(label)
 const sizes=[...model.groups.values()].map(g=>g.length)
 const cell=pair=>{
   const idx=model.outcomes.indexOf(pair)
   if(idx<0)return '<span aria-label="不放回时不可选">×</span>'
   return `<button data-field="pair" value="${pair}" aria-label="先 ${pair[0]} 后 ${pair[1]}" aria-pressed="${q.pair===pair}" class="${selected.includes(pair)?'match':''}">${model.labels[idx]}</button>`
 }
 return `<div class="trialCaption">行 · 第一件　列 · 第二件 <small>A、B 不合格</small></div>
 <div class="spaceMatrix"><span>↘</span>${letters.map(l=>`<b>${l}</b>`).join('')}
 ${letters.map(a=>`<b>${a}</b>${letters.map(b=>cell(a+b)).join('')}`).join('')}</div>
 ${groupStats(model,label)}
 <p class="evNote">选中 (${q.pair[0]}, ${q.pair[1]})。${selected.length} 个有序结果的记录相同，已用绿色标出。${Math.min(...sizes)===Math.max(...sizes)?'每个记录包含的格数相同，因此等可能。':'不同记录包含的格数不同，不能平分概率。'}</p>`
}
function clockView(q,data){
 const {left,right,size,p}=clockBin(q.time,q.step)
 const counts=Array(size).fill(0)
 for(let i=0;i<q.n;i++)counts[Math.floor(data[i]/q.step)]++
 const hits=counts[left/q.step]
 const scale=115/Math.max(...counts,q.n*p)
 const width=420/size
 const marker=30+7*q.time
 const theory=162-scale*q.n*p
 return `<div class="spaceSet">[ ${left}, ${right} ) ms　→　${left} ms</div>
 <svg class="spaceClock" viewBox="0 0 480 205" role="img" aria-label="各读数的频数直方图，橙色为当前区间，虚线表示理论频数">
 <path d="M30 162H450" stroke="#667169"/>
 ${counts.map((v,i)=>`<rect x="${30+i*width+1}" y="${162-v*scale}" width="${width-2}" height="${v*scale}" fill="${i===left/q.step?'#bc541b':'#9cbfb0'}"/>`).join('')}
 <path d="M30 ${theory}H450" stroke="#10634e" stroke-width="2" stroke-dasharray="5 4"/>
 <path d="M${marker} 30V164" stroke="#954317" stroke-width="1.5"/>
 <text x="${Math.max(46,Math.min(434,marker))}" y="21" text-anchor="middle" fill="#954317" font-size="15">${q.time.toFixed(1)} ms</text>
 ${[0,10,20,30,40,50,60].map(t=>`<text x="${30+t*7}" y="185" text-anchor="middle" fill="#465b50" font-size="14">${t}</text>`).join('')}</svg>
 <div class="spaceLabels"><span>选中组 ${hits} / ${q.n}</span><span>虚线 · 理论频数</span></div>
 ${stats([['可能读数',size+' 种'],['理论概率',pct(p)],['模拟频率',pct(hits/q.n)]])}
 <p class="evNote">向下取整，左端点计入、右端点不计入。每组宽 ${q.step} ms，均匀模型下该组概率为 ${q.step}/60。改变步长保留同一批时刻。</p>`
}
function controls(n,q){
 if(n===1)return tabs('mode',[['id','记编号'],['status','记状态']])+`<label class="spaceRange">不合格件数<input type="range" min="0" max="20" value="${q.failures}" data-range="failures"><output></output></label>`
 if(n===2)return `<label class="spaceSelect">抽取规则<select aria-label="抽取规则"><option value="1" ${q.replace?'selected':''}>放回，独立重抽</option><option value="0" ${q.replace?'':'selected'}>不放回</option></select></label>`+
   tabs('mode',[['ordered','记顺序'],['unordered','忽略顺序'],['count','记不合格次数']])
 return tabs('step',[[10,'10 ms'],[5,'5 ms'],[1,'1 ms']])+`<label class="spaceRange">到达时刻<input type="range" min="0" max="59.9" step="0.1" value="${q.time}" data-range="time"><output></output></label>`
}

export function mountSpace(el,start,reading){
 const saved=initial.map(q=>({...q}))
 let n=start,pending=n,linked=reading,data
 const find=s=>el.querySelector(s)
 const current=()=>saved[n-1]
 function draw(){
   const q=current()
   const focus=document.activeElement
   const view=find('.spaceView')
   const restore=view.contains(focus)?focus.value:null
   view.innerHTML=[itemView,pairView,clockView][n-1](q,data)
   if(restore)view.querySelector(`button[value="${restore}"]`)?.focus({preventScroll:true})
   for(const btn of el.querySelectorAll('.trialChoices button')){
     btn.setAttribute('aria-pressed',String(q[btn.dataset.field])===btn.value)
   }
   if(n!==2)find('output').textContent=n===1?q.failures+' 件':q.time.toFixed(1)+' ms'
 }
 function build(){
   const q=current(),big=el.classList.contains('big')
   if(n===3)data=arrivals(q.seed)
   el.innerHTML=`<div class="tools">${reading?`<div class="segments"><button data-space="follow" class="${linked?'on':''}">跟随正文</button><button data-space="free" class="${linked?'':'on'}">自由探索</button></div>`:'<small>样本空间与样本点</small>'}
   <button data-space="big">${big?close+'收起':expand+'放大'}</button></div>
   <div class="panelTitle"><label class="labPicker"><span>当前实验</span><select aria-label="切换实验">${spaceLabs.map((l,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${num(i+1)}　${l.title}</option>`).join('')}</select></label><button data-space="reset">重置</button></div>
   <div class="spaceBody">${controls(n,q)}<div class="spaceView"></div>
   ${n===3?`<div class="spaceSettings"><label>样本量 <select aria-label="样本量">${[100,1000,10000].map(k=>`<option ${k===q.n?'selected':''}>${k}</option>`).join('')}</select></label>
   <label>随机种子 <input type="number" min="1" max="99999" value="${q.seed}" aria-label="随机种子"></label></div><div class="alert" role="alert"></div>`:''}
   <details class="evThink"><summary>想一想　${questions[n-1][0]}</summary>${questions[n-1][1]}</details></div>
   <div class="panelFoot"><a href="${reading?spaceLabs[n-1].url:'#space/'+spaceLabs[n-1].section}">${reading?'进入独立实验':'阅读相关讲解'} ↗</a><a href="#spacedoc/5">MATLAB 指导 ↗</a></div>`
   draw();el.scrollTop=0
 }
 function choose(i){
   if(!reading){location.hash=spaceLabs[i-1].url;return}
   linked=false;n=i;build()
 }
 function zoom(){
   const big=el.classList.toggle('big')
   find('[data-space="big"]').innerHTML=big?close+'收起':expand+'放大'
 }
 const escape=e=>{if(e.key==='Escape'&&el.classList.contains('big'))zoom()}
 window.addEventListener('keydown',escape)
 el.oninput=e=>{
   const key=e.target.dataset.range
   if(key){current()[key]=+e.target.value;draw()}
 }
 el.onchange=e=>{
   const input=e.target,q=current()
   if(input.matches('.labPicker select'))return choose(+input.value)
   if(input.matches('.spaceSelect select')){
     q.replace=input.value==='1'
     if(!q.replace&&q.pair[0]===q.pair[1])q.pair=q.pair[0]+(q.pair[0]==='A'?'B':'A')
   }else if(input.matches('.spaceSettings select'))q.n=+input.value
   else if(input.matches('.spaceSettings input')){
     if(!input.value||!input.validity.valid){
       input.value=q.seed;find('.alert').textContent='请输入 1 到 99 999 的整数。';return
     }
     find('.alert').textContent='';q.seed=+input.value;data=arrivals(q.seed)
   }else return
   draw()
 }
 el.onclick=e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   const {field,space}=btn.dataset
   if(field){
     const q=current()
     q[field]=typeof q[field]==='number'?+btn.value:btn.value
     return draw()
   }
   switch(space){
     case 'big':return zoom()
     case 'free':linked=false;return build()
     case 'follow':linked=true;n=pending;return build()
     case 'reset':saved[n-1]={...initial[n-1]};return build()
   }
 }
 build()
 return {choose,follow(i){
   pending=i
   if(linked&&i!==n&&!el.classList.contains('big')){n=i;build()}
 },destroy(){window.removeEventListener('keydown',escape)}}
}

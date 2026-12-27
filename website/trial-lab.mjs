import {trialLabs,num} from './catalog.mjs'
import {expand,close} from './art.mjs'
import {first,ids,pool,rounds,record} from './trial-math.mjs'

const defaults=[{seed:42,count:0,replace:true},{seed:69,count:12,status:false},{seed:2026,count:20}]
const stats=items=>`<div class="values" aria-live="polite">${items.map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>`
const questions=[
 ['首件为 07，第二件也能是 07 吗？','要看抽取前的候选集合。若不放回，07 已经被移走。放回并独立均匀重抽时，07 和其他每个编号的概率都是 5%。'],
 ['只有两种状态，概率各一半吗？','01 到 05 对应不合格，另外 15 个编号对应合格。等可能的是各个编号，所以两种状态的理论概率分别为 25% 和 75%。'],
 ['20 轮都没有重复，说明没放回吗？','放回并独立重抽时，连续 20 轮都避开 07 的概率约为 35.85%。没有看到某个结果，不能据此断定它不可能出现。']
]
function candidates(q,data){
 const options=pool(q.replace)
 const values=data.slice(Math.max(0,q.count-6),q.count).map(x=>q.replace?x.withReturn:x.withoutReturn)
 const last=values.at(-1)
 return `<div class="trialFlow"><span>首件固定<strong>07</strong></span>
   <div><small>${q.replace?'放回，重新混匀':'移出 07 号'}</small><div></div></div>
   <span>本轮第二件<strong>${last?num(last):'?'}</strong></span></div>
   <div class="trialCaption">第二次抽取前的候选编号 <small>共 ${options.length} 件</small></div>
   <div class="trialGrid">${ids.map(id=>`<span class="${!options.includes(id)?'removed':id===last?'picked':id===first?'first':''}" aria-label="${num(id)} 号，${!options.includes(id)?'已移出':id===last?'本轮抽中':'可抽取'}">${num(id)}</span>`).join('')}</div>
   <div class="trialLog"><small>最近 ${values.length} 轮</small>${values.map(id=>`<b>${num(id)}</b>`).join('')||'等待抽取'}</div>
   ${stats([['已模拟',q.count+' 轮'],['再抽到 07 的概率',q.replace?'1/20 = 5%':'0/19 = 0%']])}
   <p class="evNote">${q.replace?'07 在候选中。每轮都从这 20 件里独立均匀抽取。':'07 已移出。每轮从余下的 19 件里均匀抽取。'}每按一次只模拟本轮的第二件。</p>`
}
function observations(q,data){
 const values=data.slice(Math.max(0,q.count-12),q.count).map(x=>x.withReturn)
 return `<p class="evNote">每次抽一件，放回并混匀。01 至 05 为不合格品。切换记录方式时，保留同一批样本。</p>
 <div class="trialCaption">最近 ${values.length} 次抽取 <small>累计 ${q.count} 次</small></div>
 <div class="trialRecords">${values.map((id,i)=>`<div class="${q.status&&id<=5?'failed':''}"><small>第 ${q.count-values.length+i+1} 次</small><strong>${q.status?record(id):num(id)}</strong></div>`).join('')}</div>
 ${stats([['所有可能结果',q.status?'2 种':'20 种'],['上表中出现',new Set(q.status?values.map(record):values).size+' 种']])}
 <p class="evNote">${q.status?'记录状态会合并不同编号。理论上不合格占 5/20，合格占 15/20。':'每个编号的理论概率是 1/20。表中未出现的编号，下一次也可能出现。'}</p>`
}
function frequency(q,data){
 const n=q.count, row=data[n-1]
 const samples=[]
 let peak=.08
 for(let i=0;i<n;i++){
   peak=Math.max(peak,data[i].rate)
   if(i<100||i%Math.ceil(n/400)===0||i===n-1)samples.push(i)
 }
 const scale=Math.ceil(peak*10)/10
 const x=i=>n===1?45:45+410*i/(n-1)
 const y=r=>177-147*r/scale
 const curve=samples.map(i=>x(i).toFixed(2)+','+y(data[i].rate).toFixed(2)).join(' ')
 const pct=(row.rate*100).toFixed(2)+'%'
 return `<div class="trialCaption">第二件又是 07 的频率 <small>前 ${n} 轮</small></div>
 <svg viewBox="0 0 480 215" class="trialChart" role="img" aria-label="放回组频率 ${pct}，理论值 5%，不放回组始终为零">
 <g font-size="13" fill="#59685e">
 <text x="37" y="35" text-anchor="end">${Math.round(scale*100)}%</text>
 <text x="37" y="182" text-anchor="end">0%</text>
 <text x="45" y="202">1</text><text x="455" y="202" text-anchor="end">${n===1?'':n+' 轮'}</text></g>
 <path d="M45 30V177H455" stroke="#59685e" fill="none"/>
 <path d="M45 30H455" stroke="#c2ccbf" stroke-dasharray="4 4"/>
 <path d="M45 ${y(.05)}H455" stroke="#bc541b" stroke-width="2" stroke-dasharray="6 4"/>
 <polyline points="${curve}" fill="none" stroke="#10634e" stroke-width="2" stroke-linejoin="round"/>
 <circle cx="${x(n-1)}" cy="${y(row.rate)}" r="4.5" fill="#10634e" stroke="#faf8f2"/></svg>
 <div class="trialKey"><span>放回组频率</span><span>理论 5%</span><span>不放回 0%</span></div>
 ${stats([['放回组命中',row.hits+' 次'],['放回组频率',pct],['不放回命中',row.withoutHits+' 次']])}
 <p class="evNote">首件固定为 07。放回组有 ${row.hits} / ${n} 轮重复。${row.hits?'新增一轮后，频率也可能暂时远离理论值。':'至今没有重复，下一轮放回重抽仍有 5% 的机会抽中 07。'}</p>`
}

export function mountTrial(el,start,reading){
 const saved=defaults.map(q=>({...q}))
 const find=s=>el.querySelector(s)
 let n=start,pending=n,linked=reading,timer,data
 const current=()=>saved[n-1]
 function stop(){
   clearInterval(timer)
   timer=null
   const button=find('[data-trial="play"]')
   if(button)button.textContent='播放'
 }
 function draw(){
   const q=current()
   find('.trialView').innerHTML=[candidates,observations,frequency][n-1](q,data)
   for(const btn of el.querySelectorAll('[data-choice]')){
     btn.setAttribute('aria-pressed',Boolean(n===1?q.replace:q.status)===Boolean(+btn.dataset.choice))
   }
   find('[data-trial="step"]').disabled=q.count>=data.length
   if(q.count>=data.length)stop()
 }
 function build(){
   stop()
   const big=el.classList.contains('big'),q=current()
   data=rounds(q.seed)
   el.innerHTML=`<div class="tools">${reading?`<div class="segments"><button data-trial="follow" class="${linked?'on':''}">跟随正文</button><button data-trial="free" class="${linked?'':'on'}">自由探索</button></div>`:'<small>随机试验 · 模拟抽检</small>'}
   <button data-trial="big">${big?close+'收起':expand+'放大'}</button></div>
   <div class="panelTitle"><label class="labPicker"><span>当前实验</span><select aria-label="切换实验">
   ${trialLabs.map((l,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${num(i+1)}　${l.title}</option>`).join('')}</select></label><button data-trial="reset">重置</button></div>
   <div class="trialBody">
   ${n===1?'<div class="trialChoices"><button data-choice="1">放回</button><button data-choice="0">不放回</button></div>':n===2?'<div class="trialChoices"><button data-choice="0">记编号</button><button data-choice="1">记合格状态</button></div>':''}
   <div class="trialView"></div>
   <div class="actions">
   ${n===3?'<button data-trial="play" class="on">播放</button>':''}
   <button data-trial="step" class="${n===3?'':'on'}">${['抽第二件','再抽一件','单步 +1'][n-1]}</button>
   ${n===3?'<button data-trial="all">到 10 000 轮</button>':''}
   <button data-trial="restart">${n===3?'从 1 轮开始':'清空记录'}</button></div>
   <label class="trialSeed">随机种子 <input type="number" min="1" max="99999" value="${q.seed}" aria-label="随机种子"></label>
   <div class="alert" role="alert"></div>
   <details class="evThink"><summary>想一想　${questions[n-1][0]}</summary>${questions[n-1][1]}</details></div>
   <div class="panelFoot"><a href="${reading?trialLabs[n-1].url:'#trial/'+trialLabs[n-1].section}">${reading?'进入独立实验':'阅读相关讲解'} ↗</a><a href="#trialdoc/5">MATLAB 指导 ↗</a></div>`
   draw()
   el.scrollTop=0
 }
 function choose(i){
   if(!reading){location.hash=trialLabs[i-1].url;return}
   linked=false;n=i;build()
 }
 function zoom(){
   const big=el.classList.toggle('big')
   find('[data-trial="big"]').innerHTML=big?close+'收起':expand+'放大'
 }
 const escape=e=>{if(e.key==='Escape'&&el.classList.contains('big'))zoom()}
 window.addEventListener('keydown',escape)
 el.onchange=e=>{
   if(e.target.matches('.labPicker select'))return choose(+e.target.value)
   if(!e.target.matches('.trialSeed input'))return
   const q=current()
   stop()
   if(!e.target.value||!e.target.validity.valid){
     e.target.value=q.seed;find('.alert').textContent='请输入 1 到 99 999 的整数。';return
   }
   find('.alert').textContent=''
   q.seed=+e.target.value;data=rounds(q.seed);q.count=defaults[n-1].count;draw()
 }
 el.onclick=e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   const q=current()
   if('choice' in btn.dataset){
     if(n===1){
       if(q.replace!==Boolean(+btn.dataset.choice))q.count=0
       q.replace=Boolean(+btn.dataset.choice)
     }else q.status=Boolean(+btn.dataset.choice)
     return draw()
   }
   switch(btn.dataset.trial){
     case 'big':return zoom()
     case 'free':linked=false;return build()
     case 'follow':linked=true;n=pending;return build()
     case 'reset':saved[n-1]={...defaults[n-1]};return build()
     case 'restart':stop();q.count=n===3?1:0;break
     case 'step':stop();q.count=Math.min(q.count+1,data.length);break
     case 'all':stop();q.count=data.length;break
     case 'play':
       if(timer)return stop()
       if(q.count===data.length)q.count=1
       btn.textContent='暂停'
       timer=setInterval(()=>{q.count=Math.min(data.length,q.count+(q.count<100?1:q.count<500?10:100));draw()},120)
       break
     default:return
   }
   draw()
 }
 build()
 return {choose,follow(i){
   pending=i
   if(linked&&n!==i&&!el.classList.contains('big')){n=i;build()}
 },destroy(){stop();window.removeEventListener('keydown',escape)}}
}

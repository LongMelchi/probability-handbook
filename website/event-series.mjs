import {num,propertiesLabs,inclusionLabs,continuityLabs,qualityLabs,countingLabs} from './catalog.mjs'
import {selectionCourses} from './selection-lab.mjs'
import {areaCourses} from './area-lab.mjs'
import {timeCourses} from './time-lab.mjs'
import {conditionalCourse} from './conditional-lab.mjs'
import {inferenceCourses} from './inference-lab.mjs'
import {expand,close} from './art.mjs'
import {products} from './event-model.mjs'

const pc=v=>Number((v*100).toFixed(3))+'%'
const button=(id,label,on=false)=>`<button data-series="${id}" aria-pressed="${on}" class="${on?'on':''}">${label}</button>`
const actions=html=>`<div class="actions">${html}</div>`
const toggle=(q,key,labels)=>actions(labels.map((v,i)=>button(key+':'+i,v,q[key]===i)).join(''))
const plot=(title,v,alt=false)=>`<div style="display:grid;grid-template-columns:6em 1fr 5em;align-items:center;gap:6px;font-size:14px;margin:14px 0">${title}<div style="background:#dedfd5"><div style="background:${alt?'#ba551d':'#10634e'};width:${100*v}%;height:15px"></div></div><span style="text-align:right">${pc(v)}</span></div>`
const strip=(counts,names)=>{
 const sum=counts.reduce((a,b)=>a+b,0)
 const colors=['#116853','#bd551c','#59857d','#8b784d']
 return `<div style="display:flex;height:38px;overflow:hidden;border-radius:6px;margin:16px 0">${counts.map((x,i)=>`<div style="width:${100*x/sum}%;background:${colors[i]}"></div>`).join('')}</div>
 <div style="display:flex;gap:10px;flex-wrap:wrap;font-size:14px">${counts.map((x,i)=>`<span><b style="color:${colors[i]}">■</b> ${names[i]} ${x}</span>`).join('')}</div>`
}
const names=['仅 A','共同','仅 B','都不']
export function partition(a,b,k,total=20){
 const lo=Math.max(0,a+b-total),hi=Math.min(a,b)
 return {lo,hi,valid:k>=lo&&k<=hi,cells:[a-k,k,b-k,total-a-b+k],union:a+b-k}
}
export function triple(k){
 // Index bits encode A, B, C respectively. Move k items from 000 to 111.
 const cells=[7-k,3,2,2,2,2,2,k]
 const size=mask=>cells.reduce((s,x,i)=>s+((i&mask)===mask?x:0),0)
 const singles=[1,2,4].map(size),pairs=[3,5,6].map(size)
 const sum=singles.reduce((a,b)=>a+b),deduct=pairs.reduce((a,b)=>a+b)
 return {cells,singles,pairs,sum,deduct,union:sum-deduct+k}
}
export function weight(mask){
 return [10,20,30,40].reduce((s,w,i)=>s+(mask&(1<<i)?w:0),0)
}
function pills(q,key){
 return actions([10,20,30,40].map((x,i)=>button(key+'!'+i,`ω${i+1} · ${x}%`,!!(q[key]&(1<<i)))).join(''))
}
function properties(q,n){
 if(n===1){
   const p=weight(q.a)
   return `<p>选择属于 A 的点。每个按钮标明该点的概率。</p>${pills(q,'a')}
   ${actions(button('a:0','空集')+button('a:15','全集')+button('a:'+(15^q.a),'取补'))}
   ${strip([p,100-p],['A (%)','补集 (%)'])}
   <p>P(A) + P(Aᶜ) = ${p}% + ${100-p}% = 100%</p>
   <small>${p===0?'空集没有样本点，概率为 0。':p===100?'全集的补集为空集。':'选中和未选中的点互斥，合起来覆盖全集。'}</small>`
 }
 if(n===2){
   const {a,b}=q
   return `<p>X 在 1 到 20 上均匀取整数。A 为 X ≤ ${a}，B 为 X ≤ ${b}。</p>
   ${plot('P(A)',a/20)}${plot('P(B)',b/20,true)}
   <strong>${a===b?'A = B':a<b?'A ⊆ B':'B ⊆ A'}</strong>
   <p>${a<=b?'B − A':'A − B'} 有 ${Math.abs(b-a)} 个点，概率为 ${pc(Math.abs(a-b)/20)}。</p>
   <small>跨过另一个门限时，包含方向也会改变。</small>`
 }
 const {a,b}=q
 return `<strong>A 的成员</strong>${pills(q,'a')}<strong>B 的成员</strong>${pills(q,'b')}
 ${strip([weight(a&~b),weight(a&b),weight(b&~a),weight(15&~(a|b))],names.map(x=>x+' (%)'))}
 <p>P(A − B) = ${weight(a)}% − ${weight(a&b)}% = ${weight(a&~b)}%</p>
 <p>P(A) − P(B) = ${weight(a)-weight(b)}%</p>
 <small>${b&~a?'直接减去 B 会多扣仅 B 的 '+weight(b&~a)+' 个百分点。':'B 包含在 A 内，两种算法一致。'}</small>`
}
function inclusion(q,n){
 const {k,a,b}=q
 if(n===2){
   const {singles,pairs,sum,deduct,union}=triple(k)
   return `<p>20 件中，仅 A、仅 B、仅 C 分别为 3、2、2 件。只占两项的三个区域各 2 件。</p>
   ${strip([7,6,k,7-k],['恰一项','恰两项','三项','零项'])}
   <p>单项和　${singles.join(' + ')} = ${sum}</p>
   <p>两两交集和　${pairs.join(' + ')} = ${deduct}</p>
   ${plot('减去交集后',(sum-deduct)/20,true)}
   ${plot('加回三重后',union/20)}
   <strong>并集有 ${sum} − ${deduct} + ${k} = ${union} 件</strong>
   <p>每件三项都有的产品计入 3 次，扣掉 3 次，还需加回 1 次。</p>`
 }
 const {cells,lo,hi,valid,union}=partition(a,b,k,n===1?20:100)
 if(n===1)return `<p>共 20 件，A 有 12 件，B 有 10 件。</p>${strip(cells,names)}
 <p>两张清单合计 22 条，去掉重复的 ${k} 件。</p>
 ${plot('交集',k/20,true)}${plot('并集',union/20)}
 <strong>12 + 10 − ${k} = ${union} 件</strong>
 <p>至少重叠 2 件才能放进 20 件的全集，至多重叠 10 件。</p>`
 return `<p>交集可行范围　<strong>${lo}% ≤ P(AB) ≤ ${hi}%</strong></p>
 ${actions(button('k:'+lo,'取下界')+button('k:'+hi,'取上界'))}
 ${valid?strip(cells,names.map(x=>x+' (%)'))+`<p>可行。并集概率为 ${union}%。</p>`:
 `<p>不可行。${k<lo?'并集将超过 100%，圈外权重为 '+(100-union)+'%。':'交集超过较小事件，至少一侧的权重会为负。'}</p>`}`
}
export function limitValue(type,n){
 if(type===0)return 1-2**(-n)
 if(type===1)return 1/n
 if(type===2)return n%2 ? .25 : .75
 return .5
}
function continuity(q,n){
 const type=n<3?n-1:2+q.mode
 const f=i=>limitValue(type,i)
 const dots=Array.from({length:12},(_,i)=>[38+i*36,165-140*f(i+1)])
 const graph=`<svg viewBox="0 0 464 203" width="100%" role="img" aria-label="第 1 至 12 项的概率，橙色为当前项" font-size="13" fill="#37574a">
 ${[0,.5,1].map(v=>`<path d="M38 ${165-140*v}H434" stroke="#b6c7bd"/><text x="4" y="${169-140*v}">${v}</text>`).join('')}
 <polyline points="${dots.map(d=>d.join(',')).join(' ')}" stroke="#10634e" stroke-width="2" fill="none"/>
 ${dots.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i+1===q.n?6:3}" fill="${i+1===q.n?'#bf5118':'#10634e'}"/><text x="${x}" y="188" text-anchor="middle">${i+1}</text>`).join('')}</svg>`
 const v=f(q.n),step=actions(button('n:1','首项')+button('n:'+Math.min(12,q.n+1),'下一项')+button('n:12','第 12 项'))
 if(n===1)return `<p>第 n 次以内至少成功一次 · 每次独立，成功概率 50%</p>${graph}${step}
 ${plot('递增并',v)}${plot('仍未成功',1-v,true)}
 <p>前 ${q.n} 次均失败的概率为 1 / ${2**q.n}。无限延长后趋于 0。</p>`
 if(n===2)return `${toggle(q,'mode',['不含 0','包含 0'])}<p>均匀抽取 X ∈ [0,1]，当前区间为 ${q.mode?'[':'('}0, 1/${q.n}]。</p>
 ${graph}${step}${plot('区间概率',v)}
 <p>所有区间的交集为 ${q.mode?'{0}':'∅'}，其概率为 0。</p><small>左端点决定交集是否为空，但单点不占长度。</small>`
 const odd=q.n%2
 return `${toggle(q,'mode',['概率交替','概率恒定'])}${graph}${step}
 <p>从 [0,1] 均匀取点。第 ${q.n} 项为 ${q.mode?(odd?'[0, 0.5)':'[0.5, 1]'):(odd?'[0, 0.25]':'[0, 0.75]')}。</p>
 <strong>本项概率 ${pc(v)}</strong><p>${q.mode?'两半交替，概率恒为 50%。每个点都反复进出，事件列没有极限。':'25% 与 75% 交替，概率不收敛。点 0.6 反复进出。'}</p>`
}
function quality(q,n){
 if(n===2){
   const k=13-q.u,{valid,cells}=partition(8,5,k)
   return `<p>总数 20 件，A 有 8 件，B 有 5 件。</p>
   <p>反推共同件数　8 + 5 − ${q.u} = ${k}</p>
   ${valid?strip(cells,names)+`<p>台账可行。仅一项有 ${cells[0]+cells[2]} 件，合格有 ${cells[3]} 件。</p>`:
    `<strong>台账矛盾。${k<0?'共同件数不能为负。':'共同件数不能超过 B 的 5 件。'}</strong>`}
   <p>并集件数应在 8 到 13 之间。</p>${actions(button('u:8','完全包含')+button('u:13','互斥')+button('u:14','错误示例'))}`
 }
 const items=products(q.k),{cells}=partition(8,5,q.k)
 const ids=mask=>items.filter(x=>x.bit&mask).map(x=>x.id).join('、')||'无'
 if(n===1){
   const item=items[q.id-1]
   return `<small>每个方格是一件模拟产品。选中编号查看归属。</small>
   <div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;margin:14px 0">
   ${items.map(x=>`<button data-series="id:${x.id}" aria-pressed="${x.id===q.id}" style="padding:7px 0;border-radius:6px;font-size:14px;${x.id===q.id?'color:white;background:#10634e':'background:#faf8f2'}">${num(x.id)}<br>${x.A?x.B?'AB':'A':x.B?'B':'—'}</button>`).join('')}</div>
   <strong>编号 ${num(q.id)} · ${names[Math.log2(item.bit)]}</strong>
   ${strip(cells,names)}
   <p>A 外观缺陷　${ids(3)}<br>B 尺寸超差　${ids(6)}</p>`
 }
 return `<p>移动 B 清单，保持 A 有 8 件、B 有 5 件。</p>
 ${plot('恰好一项',(13-2*q.k)/20)}<small>${ids(5)}</small>
 ${plot('两项合格',(7+q.k)/20,true)}<small>${ids(8)}</small>
 <p>${q.k===2?'两组各有 9 件，概率相等。':'两组件数不同，概率也不同。'}两组始终没有共同编号。</p>`
}

// Each row is a bit set of the compatible probes for one module.
export function configurations(rows){
 return rows.map((mask,i)=>[1,2,3,4].filter(j=>mask&(1<<(j-1))).map(j=>'ABC'[i]+j))
}
export function audit(x,y){
 const ids=['A1','A2','B1','B2','C1','C2']
 const list=m=>ids.filter((_,i)=>m&(1<<i))
 return {first:list(x),second:list(y),duplicate:list(x&y),missing:list(~(x|y))}
}
function counting(q,n){
 if(n===1){
   const modules='ABC'.slice(0,q.m).split(''),probes=Array.from({length:q.p},(_,i)=>i+1)
   const rows=q.task?modules.map(m=>probes.map(p=>m+p)):[modules,probes]
   return toggle(q,'task',['任选一件','组装一套'])+
    `<p>模块 ${modules.join('、')}　探头 ${probes.join('、')}</p>
    <div class="countRows">${rows.map((row,i)=>`<div><strong>${q.task?modules[i]+' 分支':['模块','探头'][i]}</strong>${row.map(id=>`<span>${id}</span>`).join('')}</div>`).join('')}</div>
    <p><strong>${q.m} ${q.task?'×':'+'} ${q.p} = ${rows.flat().length} 种</strong></p>
    <p>${q.task?'每个结果包含一个模块和一个探头。每行都有相同数量的配对。':'每个结果只有一件物品。模块与探头是互斥且完整的两类。'}</p>`
 }
 if(n===2){
   const rows=configurations([q.a,q.b,q.c]),sizes=rows.map(row=>row.length),total=rows.flat().length
   const equal=sizes.every(v=>v===sizes[0])
   return `<p>点选配对修改兼容关系。绿色表示允许，灰色表示禁用。</p>
   <div class="countRows">${rows.map((row,i)=>`<div><strong>模块 ${'ABC'[i]}</strong>${[1,2,3,4].map((p,j)=>{
      const id='ABC'[i]+p
      return button('abc'[i]+'!'+j,id,row.includes(id))
   }).join('')}<b>${row.length} 种</b></div>`).join('')}</div>
   <p>按行相加　<strong>${sizes.join(' + ')} = ${total} 种</strong></p>
   <p>按列相加　${[1,2,4,8].map(bit=>[q.a,q.b,q.c].filter(m=>m&bit).length).join(' + ')} = ${total} 种</p>
   <small>${equal?'每行数量相同，可以写成 3 × '+sizes[0]+'。':'每行数量不同。若按全部兼容计算，会多算 '+(12-total)+' 种。'}</small>`
 }
 const {first,second,duplicate,missing}=audit(q.x,q.y)
 const ok=!duplicate.length&&!missing.length
 return `<p>目标是把 6 种配对分到两组，每种恰好出现一次。点击按钮增删成员。</p>
 <div class="countRows">${['x','y'].map((key,i)=>`<div><strong>第${i?'二':'一'}组</strong>${['A1','A2','B1','B2','C1','C2'].map((id,j)=>button(key+'!'+j,id,!!(q[key]&(1<<j)))).join('')}</div>`).join('')}</div>
 <p>两组共 ${first.length} + ${second.length} = ${first.length+second.length} 条，覆盖 ${6-missing.length} 种。</p>
 <p>重计　${duplicate.join('、')||'无'}<br>漏计　${missing.join('、')||'无'}</p>
 <strong>${ok?'分类正确，每个方案恰好一次。':'尚未完成。请检查每一列是否仅有一个绿色按钮。'}</strong>`
}

const courses={
 ...areaCourses({toggle,plot,actions,button}),
 ...timeCourses({toggle,plot}),
 conditional:conditionalCourse({toggle,plot}),
 ...inferenceCourses({toggle,plot}),
 ...selectionCourses({toggle,plot,actions,button}),
 counting:['分类与分步计数原理',countingLabs,counting,[{m:3,p:2,task:0},{a:15,b:7,c:3},{x:7,y:50}],
  [[['m','模块数',1,3],['p','探头数',1,4]],[],[]]],
 properties:['概率的基本性质',propertiesLabs,properties,[{a:3},{a:6,b:15},{a:3,b:6}],
  [[],[['a','门限 A',0,20],['b','门限 B',0,20]],[]]],
 inclusion:['概率加法公式与容斥原理',inclusionLabs,inclusion,[{k:4,a:12,b:10},{k:3},{a:60,b:50,k:20}],
  [[['k','共同件数',2,10]],[['k','三项都有',0,7]],[['a','P(A) %',0,100],['b','P(B) %',0,100],['k','P(AB) %',0,100]]]],
 continuity:['事件列与概率连续性',continuityLabs,continuity,[{n:3},{n:4,mode:0},{n:1,mode:0}],
  Array.from({length:3},()=>[['n','观察项 n',1,12]])],
 quality:['多项质检中的计数',qualityLabs,quality,[{k:2,id:7},{u:11},{k:2}],
  [[],[['u','至少一项',0,20]],[['k','共同件数',0,5]]]]
}
export const eventLab=key=>(el,start,reading)=>{
 const [title,labs,render,initial,sliders]=courses[key]
 const defaults=()=>initial.map(q=>({...q}))
 const saved=defaults(),find=s=>el.querySelector(s)
 let n=start,pending=n,linked=reading
 function controls(){
   find('.spaceBody').innerHTML=sliders[n-1].map(([field,label,min,max])=>`<label class="spaceRange">${label}<input type="range" data-field="${field}" min="${min}" max="${max}"><output></output></label>`).join('')+'<div class="seriesResult" aria-live="polite"></div>'
 }
 function draw(){
   const q=saved[n-1]
   for(const input of el.querySelectorAll('[data-field]')){
     const field=input.dataset.field
     const derived=sliders[n-1].find(s=>s[0]===field)?.[4]
     const fixed=typeof derived==='function'?derived(q):null
     input.disabled=fixed!=null
     input.value=fixed??q[field]
     input.nextElementSibling.value=input.value
   }
   find('.seriesResult').innerHTML=render(q,n)
 }
 let drag
 el.onpointerdown=e=>{
  if(e.button!==0||!e.target.closest('[data-orbit]'))return
  const {az,el:tilt}=saved[n-1]
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,az,tilt,n}
  el.setPointerCapture(e.pointerId)
 }
 el.onpointermove=e=>{
  if(drag?.id!==e.pointerId||drag.n!==n)return
  const q=saved[n-1]
  q.az=((drag.az+Math.round(e.clientX-drag.x))%360+360)%360
  q.el=Math.max(-80,Math.min(80,drag.tilt+Math.round(e.clientY-drag.y)))
  draw()
 }
 el.onlostpointercapture=()=>{drag=null}
 el.oninput=e=>{
   const field=e.target.dataset.field
   if(field){saved[n-1][field]=+e.target.value;draw()}
 }
 let timer,active
 function stopPlayback(){
   clearInterval(timer)
   if(active)active.playing=false
   active=null
 }
 function play(q){
   if(q.playing){stopPlayback();return}
   if(q.count>=10000)q.count=1
   active=q
   q.playing=true
   timer=setInterval(()=>{
     q.count=Math.min(10000,q.count+(q.count<20?1:q.count<100?5:q.count<1000?50:500))
     if(q.count===10000)stopPlayback()
     const focused=document.activeElement?.dataset.series
     draw()
     if(focused)find('[data-series="'+focused+'"]')?.focus({preventScroll:true})
   },260)
 }
 function build(){
   stopPlayback()
   const big=el.classList.contains('big')
   el.innerHTML=`<div class="tools">${reading?`<div class="segments"><button data-series="follow" class="${linked?'on':''}">跟随正文</button><button data-series="free" class="${linked?'':'on'}">自由探索</button></div>`:`<small>${title}</small>`}
   <button data-series="big">${big?close+'收起':expand+'放大'}</button></div>
   <div class="panelTitle"><label class="labPicker"><span>当前实验</span><select aria-label="切换实验">${labs.map((l,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${num(i+1)}　${l.title}</option>`).join('')}</select></label><button data-series="reset">重置</button></div>
   <div class="spaceBody ${key}View"></div>
   <div class="panelFoot"><a href="${reading?labs[n-1].url:'#${key}/'+labs[n-1].section}">${reading?'进入独立实验':'阅读相关讲解'} ↗</a><a href="#${key}doc/5">MATLAB 指导 ↗</a></div>`
   controls();draw();el.scrollTop=0
 }
 function choose(i){
   if(!reading){location.hash=labs[i-1].url;return}
   linked=false;n=i;build()
 }
 function zoom(){
   const big=el.classList.toggle('big')
   find('[data-series=big]').innerHTML=big?close+'收起':expand+'放大'
 }
 const escape=e=>{if(e.key==='Escape'&&el.classList.contains('big'))zoom()}
 window.addEventListener('keydown',escape)
 el.onchange=e=>{
   const input=e.target
   if(input.matches('select'))return choose(+input.value)
 }
 el.onclick=e=>{
   const cmd=e.target.closest('[data-series]')?.dataset.series
   if(!cmd)return
   const q=saved[n-1]
   switch(cmd){
     case 'big':return zoom()
     case 'play':play(q);break
     case 'finish':stopPlayback();q.count=10000;break
     case 'step':stopPlayback();q.count=q.count>=10000?1:q.count+1;break
     case 'free':linked=false;return build()
     case 'follow':linked=true;n=pending;return build()
     case 'reset':saved[n-1]=defaults()[n-1];return build()
     default:{
       const [field,value]=cmd.split(/[:!]/)
       q[field]=cmd.includes('!')?q[field]^(1<<Number(value)):Number(value)
     }
   }
   draw()
   find('[data-series="'+cmd+'"]')?.focus({preventScroll:true})
 }
 build()
 return {choose,follow(i){pending=i;if(linked&&i!==n&&!el.classList.contains('big')){n=i;build()}},destroy(){stopPlayback();window.removeEventListener('keydown',escape)}}
}

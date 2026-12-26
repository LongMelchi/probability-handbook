import {samples,stats,pdf,cdf,prob} from './math.mjs'
import {plot} from './plots.mjs'
import {labs,num} from './catalog.mjs'
import {expand,close} from './art.mjs'

const pct=p=>(100*p).toFixed(2)+'%'
const fmt=(x,k=4)=>Number(x.toFixed(k)).toString()
const initial=n=>({
 m:[1,5].includes(n)?25:0,s:[1,5,7].includes(n)?0.5:1,a:n===5?24.5:-1,b:n===5?25.5:1,
 x:0,k:1,tolerance:.5,count:n===1?50:10000,seed:2026,h:.2,speed:10
})
const saved=labs.map((_,i)=>initial(i+1))
const specifications={
 m:['均值 μ',-3,3,.1],s:['标准差 σ',.1,2,.05],a:['左端 a',-5,5,.05],b:['右端 b',-5,5,.05],
 x:['位置 x',-5,5,.05],tolerance:['容差 ℃',.05,2,.05],count:['样本量 n',1,10000,1],
 h:['组距 h',.1,1,.05],seed:['随机种子',1,99999,1]
}
const questions=[
 ['为什么柱高会超过 1？','柱高是频率除以组距。组距很窄时，高度可以超过 1，面积仍然是频率。'],
 ['均值变化会改变峰值高度吗？','峰值为 1/(σ√(2π))，只与标准差有关。试着把标准差缩小一半。'],
 ['两个端点重合时会怎样？','区间长度为零，阴影面积为零。单个点的密度可以非零。'],
 ['为什么分布函数不会下降？','向右移动只会累加非负的面积。对正态分布，分布函数的导数正好是密度。'],
 ['标准化后概率为什么不变？','横轴变为原来的 1/σ 倍，密度高度乘以 σ，两个比例在面积中抵消。'],
 ['范围扩大到 3σ 能否覆盖全部？','正态分布的两端延伸到无穷，约 0.27% 的概率仍在区间外。'],
 ['怎样区分偏差与波动？','偏差让整条曲线平移，标准差控制分散程度。固定允许误差后，观察两侧超限面积的变化。']
]
function report(n,q,data){
 const {m,s,k,tolerance:t,x,count}=q
 const [a,b]=n===7?[-t,t]:n===6?[m-k*s,m+k*s]:n===4?[-Infinity,x]:[q.a,q.b]
 const p=prob(a,b,m,s)
 const sample=data.reduce((r,v)=>r+Number(v>=a&&v<=b),0)/count
 const theory=pct(p),observed=pct(sample)
 let values,explain,formula
 if(n===1){
   const {mean,variance}=stats(data)
   values=[['样本数',count],['样本均值 (℃)',fmt(mean,3)],['样本方差 (℃²)',variance===null?'尚不可计算':fmt(variance,3)]]
   explain=`模拟读数的均值为 25 ℃，标准差为 0.5 ℃。所有柱子的面积之和为 1。${count===1?'只有一个样本，无法计算无偏样本方差。':'固定组距，观察样本量增加时的起伏。'}`
   formula=String.raw`h=${q.h},\quad d_j=\frac{n_j}{${count}\times ${q.h}}`
 }else if(n===2){
   values=[['均值',m],['峰值密度',fmt(pdf(m,m,s))],['方差',fmt(s*s)]]
   explain=`对称轴在 x = ${m}。与标准正态分布相比，${s<1?'曲线更窄，峰值更高':s===1?'形状相同':'曲线更宽，峰值更低'}，总面积仍为 1。`
   formula=String.raw`f(${m})=\frac{1}{${s}\sqrt{2\pi}}\approx ${fmt(pdf(m,m,s))}`
 }else if(n===4){
   values=[['密度 f(x)',fmt(pdf(x))],['累计概率 F(x)',fmt(cdf(x),5)],['样本比例',observed]]
   explain=`拖动橙点。上图 x = ${x} 左侧的面积为 ${theory}，等于下图橙点的纵坐标。`
   formula=String.raw`F(${x})=\int_{-\infty}^{${x}}f(u)\,du\approx ${fmt(p,6)}`
 }else{
   const u=fmt((a-m)/s,5),v=fmt((b-m)/s,5)
   values=n===7?[['理论超限概率',pct(1-p)],['仿真超限频率',pct(1-sample)],['合格概率',theory]]:
     [['理论概率',theory],['样本比例',observed],['样本数',count]]
   const notes={
     3:a===b?`端点重合，面积为 0。此处的概率密度为 ${fmt(pdf(a),7)}。`:`拖动橙点或修改端点。区间 [${a}, ${b}] 内的概率等于阴影面积。`,
     5:`上图原区间 [${a}, ${b}] 对应下图标准区间 [${u}, ${v}]。两个区间的概率均为 ${theory}。`,
     6:`范围为 [${fmt(a)}, ${fmt(b)}]，两侧合计约 ${pct(1-p)}。改变均值和标准差不会改变相对覆盖率。`,
     7:`真值 25 ℃。读数落在 [${fmt(25-t)}, ${fmt(25+t)}] ℃ 外即超限。${m===0?'左右两侧面积相等。':m>0?'误差偏正，右侧超限更常见。':'误差偏负，左侧超限更常见。'}`
   }
   explain=notes[n]
   formula=String.raw`${n===7?'1-[':''}\Phi(${v})-\Phi(${u})${n===7?']':''}\approx ${fmt(n===7?1-p:p,6)}`
 }
 return {a,b,values,explain,formula}
}
export function mountLab(el,start,reading){
 let n=start,q=saved[n-1],linked=reading,pending=n,timer,drag,toX,lastKey,data
 const find=s=>el.querySelector(s)
 const playing=()=>!!timer
 const stop=()=>{clearInterval(timer);timer=null;const btn=find('[data-op="play"]');if(btn)btn.textContent='播放'}
 function control(key){
   let [label,min,max,step]=specifications[key]
   if(n===7&&key==='m'){label='偏差 μ ℃';min=-1;max=1;step=.05}
   if(n===7&&key==='s')label='标准差 σ ℃'
   if(n===5&&key==='m'){min=20;max=30}
   if(n===6&&key==='m'){min=-5;max=30}
   if(n===5&&['a','b'].includes(key)){min=20;max=30}
   const attrs=`min="${min}" max="${max}" step="${step}" value="${q[key]}" data-key="${key}"`
   return `<label><span>${label}</span><input type="range" aria-label="${label} 滑块" ${attrs}><input type="number" aria-label="${label}" ${attrs}></label>`
 }
 function draw(){
   const key=[q.seed,q.count,q.m,q.s].join()
   if(lastKey!==key){data=samples(q.seed,q.count,q.m,q.s);lastKey=key}
   const {a,b,values,explain,formula}=report(n,q,data)
   const chart=plot(n,q,data,a,b)
   toX=chart.toX
   find('.chart').innerHTML=chart.svg
   find('.values').innerHTML=values.map(([name,value])=>`<div><small>${name}</small><strong>${value}</strong></div>`).join('')
   find('.explain').textContent=explain
   katex.render(formula,find('.formula'),{displayMode:true})
   el.querySelectorAll('[data-key]').forEach(field=>{
     if(field!==document.activeElement||drag)field.value=q[field.dataset.key]
   })
   el.querySelectorAll('[data-k]').forEach(btn=>btn.classList.toggle('on',+btn.dataset.k===q.k))
 }
 function build(){
   stop()
   const big=el.classList.contains('big')
   const fields=[null,['count','h'],['m','s'],['a','b'],['x'],['m','s','a','b'],['m','s'],['m','s','tolerance']][n]
   const [prompt,answer]=questions[n-1]
   el.innerHTML=`<div class="tools">${reading?`<div class="segments"><button data-op="follow" class="${linked?'on':''}">跟随正文</button><button data-op="free" class="${linked?'':'on'}">自由探索</button></div>`:'<small>正态分布 · 数学仿真</small>'}
   <button data-op="big">${big?close:expand}${big?'收起':'放大'}</button></div>
   <div class="panelTitle">
     <label class="labPicker">
       <span>当前实验</span>
       <select aria-label="切换实验">
         ${labs.map((lab,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${num(i+1)}　${lab.title}</option>`).join('')}
       </select>
     </label>
     <button data-op="reset">重置</button>
   </div>
   <div class="chart"></div><div class="values"></div>
   <div class="controls">
   ${n===1?`<div class="actions"><button class="on" data-op="play">播放</button><button data-op="step">单步 +1</button><select aria-label="采样速度">${[1,10,100].map(v=>`<option value="${v}" ${q.speed===v?'selected':''}>${v}×</option>`).join('')}</select><button data-op="restart">从 1 开始</button></div>`:''}
   ${n===6?`<div class="actions">${[1,2,3].map(k=>`<button data-k="${k}">${k}σ</button>`).join('')}</div>`:''}
   ${fields.map(control).join('')}
   <div role="alert" class="alert"></div>
   ${n===2?'':`<details><summary>仿真设置 · 随机种子${n===1?'':'与样本量'}</summary>${control('seed')}${n===1?'':control('count')}</details>`}
   </div>
   <p class="explain"></p>
   <details><summary>查看公式与计算</summary><div class="formula"></div></details>
   <details><summary>想一想　${prompt}</summary>${answer}</details>
   <div class="panelFoot"><a href="${reading?'#lab/'+n:'#normal/'+labs[n-1].section}">${reading?'进入独立实验':'阅读相关讲解'} ↗</a><a href="#doc/5">MATLAB 指导 ↗</a></div>`
   el.scrollTop=0
   draw()
 }
 function change(i,auto){
   n=i;q=saved[n-1];linked=auto
   build()
 }
 function choose(i){
   if(!reading&&n!==i){location.hash='#lab/'+i;return}
   change(i,false)
 }
 function fullscreen(){
   const big=el.classList.toggle('big')
   const btn=find('[data-op="big"]')
   btn.innerHTML=big?close+'收起':expand+'放大'
   btn.setAttribute('aria-expanded',big)
 }
 function onKey(e){if(e.key==='Escape'&&el.classList.contains('big'))fullscreen()}
 window.addEventListener('keydown',onKey)
 function step(by){
   q.count=Math.min(q.count+by,10000)
   if(q.count===10000)stop()
   draw()
 }
 el.onclick=e=>{
   const btn=e.target.closest('button')
   if(!btn)return
   if(btn.dataset.k){q.k=+btn.dataset.k;draw();return}
   switch(btn.dataset.op){
     case 'big':fullscreen();break
     case 'follow':change(pending,true);break
     case 'free':change(n,false);break
     case 'reset':saved[n-1]=q=initial(n);build();break
     case 'step':stop();step(1);break
     case 'restart':stop();q.count=1;draw();break
     case 'play':
       if(playing()){stop();break}
       if(q.count===10000)q.count=1
       btn.textContent='暂停'
       timer=setInterval(()=>step(q.speed),120)
       break
   }
 }
 el.onchange=e=>{
   if(e.target.matches('.panelTitle select'))choose(+e.target.value)
   if(e.target.matches('.actions select'))q.speed=+e.target.value
 }
 el.oninput=e=>{
   const field=e.target,key=field.dataset.key
   if(!key)return
   const v=field.valueAsNumber,alert=find('.alert')
   if(n===1)stop()
   const badOrder=(key==='a'&&v>q.b)||(key==='b'&&v<q.a)
   if(!Number.isFinite(v)||!field.validity.valid||badOrder){
     alert.textContent=badOrder?'左端点不能大于右端点。':`请输入 ${field.min} 到 ${field.max} 之间的值，步长 ${field.step}。`
     if(field.type==='range')field.value=q[key]
     return
   }
   alert.textContent=''
   q[key]=v;draw()
 }
 el.onfocusout=e=>{
   const f=e.target
   if(f.dataset.key){f.value=q[f.dataset.key];find('.alert').textContent=''}
 }
 const pointer=e=>{
   const svg=find('.chart svg')
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse())
   return Math.max(-5,Math.min(5,Math.round(toX(p.x)*20)/20))
 }
 el.onpointerdown=e=>{
   if(![3,4].includes(n)||!e.target.closest('.chart svg'))return
   const v=pointer(e)
   drag=n===4?'x':Math.abs(v-q.a)<Math.abs(v-q.b)||q.a===q.b&&v<q.a?'a':'b'
   el.setPointerCapture(e.pointerId)
   el.onpointermove(e)
 }
 el.onpointermove=e=>{
   if(!drag)return
   const v=pointer(e)
   q[drag]=drag==='a'?Math.min(q.b,v):drag==='b'?Math.max(q.a,v):v
   draw()
 }
 el.onpointercancel=el.onpointerup=el.onlostpointercapture=()=>{drag=null}
 build()
 return {choose,follow(i){pending=i;if(linked&&i!==n&&!el.classList.contains('big'))change(i,true)},destroy(){stop();window.removeEventListener('keydown',onKey)}}
}

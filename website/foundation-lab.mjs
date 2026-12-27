import {num,frequencyLabs,axiomsLabs} from './catalog.mjs'
import {expand,close} from './art.mjs'

const pct=x=>(100*x).toFixed(2).replace(/\.?0+$/,'')+'%'
const btn=(key,text,on=false)=>`<button data-study="${key}" class="${on?'on':''}">${text}</button>`
const actions=html=>`<div class="actions">${html}</div>`
const range=(key,title,x,min,max,step=1)=>`<label class="spaceRange">${title}<input type="range" data-param="${key}" min="${min}" max="${max}" step="${step}" value="${x}"><output>${x}</output></label>`
const bar=(title,value,color='#10634e')=>`<div style="display:grid;grid-template-columns:7em 1fr 5em;align-items:center;font-size:14px;margin:12px 0">${title}<div style="background:#e0e5d9"><div style="width:${100*value}%;height:13px;background:${color}"></div></div><span style="text-align:right">${pct(value)}</span></div>`

// Generate one reproducible stream. Taking a longer prefix preserves previous trials.
export function stream(seed,n){
 const xs=[]
 for(let i=0;i<n;i++){
   seed=(Math.imul(seed,1664525)+1013904223)>>>0
   xs.push(seed/4294967296)
 }
 return xs
}
export function cumulative(xs,p,change=Infinity){
 let hits=0
 return xs.map((u,i)=>(hits+=Number(u<(i<change?p:.8)))/(i+1))
}
export function batches(xs,n,p){
 const bins=Array(21).fill(0)
 let misses=0
 for(let j=0;j<200;j++){
   let k=0
   for(let i=0;i<n;i++)if(xs[j*1000+i]<p)k++
   bins[Math.round(20*k/n)]++
   if(Math.abs(k*100-n*Math.round(p*100))>10*n)misses++
 }
 return {bins,misses}
}
function chart(data,p,drift){
 const n=data.length,x=i=>44+410*i/Math.max(1,n-1),y=v=>188-v*166
 return `<svg viewBox="0 0 472 232" width="100%" role="img" aria-label="横轴为试验次数，绿色累计频率，橙色模型概率" font-size="13" fill="#425e54">
 ${[0,.25,.5,.75,1].map(t=>`<path d="M44 ${y(t)}h410" stroke="#c7cec3"/><text x="38" y="${y(t)+4}" text-anchor="end">${100*t}%</text>`).join('')}
 <path d="M44 ${y(p)}${drift?'H'+x(499.5)+'V'+y(.8):''}H454" stroke="#c55b24" fill="none" stroke-width="2" stroke-dasharray="6 3"/>
 <polyline fill="none" stroke="#10634e" stroke-width="2" points="${data.map((t,i)=>x(i).toFixed(1)+','+y(t).toFixed(2)).join(' ')}"/>
 <circle cx="${x(n-1)}" cy="${y(data.at(-1))}" r="4" fill="#10634e"/>
 <text x="44" y="210">1</text><text x="${x(Math.floor(n/2)-1)}" y="210" text-anchor="middle">${n>3?Math.floor(n/2):''}</text><text x="454" y="210" text-anchor="end">${n>1?n+" 次":""}</text></svg>
 <small>绿色实线 · 累计频率　<span style="color:#a34413">橙色虚线 · 模型概率</span></small>`
}
function frequencyView(q,n,playing){
 const p=q.p/100
 if(n===2){
   const {bins,misses}=batches(q.xs,q.n,p)
   const max=Math.max(...bins)
   return actions([10,100,1000].map(v=>btn('n'+v,'每批 '+v+' 次',v===q.n)).join(''))+
   `<p>200 批中，<strong>${misses} 批</strong>与 p 相差超过 10 个百分点</p>
   <svg viewBox="0 0 460 234" width="100%" role="img" aria-label="200 批频率直方图" fill="#37574a" font-size="13">
   <text x="12" y="17">批数</text>
   ${bins.map((v,i)=>`<rect x="${15+i*20.6}" y="${190-v*153/max}" height="${v*153/max}" width="18" fill="${i===q.p/5?'#c55621':'#136954'}"/><text text-anchor="middle" x="${24+i*20.6}" y="${185-v*153/max}">${v||''}</text>`).join('')}
   <path d="M12 190h435" stroke="#869487"/>
   ${[0,25,50,75,100].map(t=>`<text x="${24+t*4.12}" y="212" text-anchor="middle">${t}%</text>`).join('')}</svg>
   <small>横轴为每批频率，按最接近的 5 个百分点分组。橙色位置对应 p。偏差用未分组的数值计算。</small>
   <p>理论标准差　${pct(Math.sqrt(p*(1-p)/q.n))}</p>`
 }
 const drift=n===3&&q.drift
 const data=cumulative(q.xs.slice(0,q.n),p,drift?500:Infinity)
 const f=data.at(-1),k=Math.round(f*q.n)
 const tools=n===1?btn('step','单步')+btn('play',playing?'暂停':'播放',playing)+btn('n2000','到 2000 次')+btn('again','换种子'):
 btn('fixed','始终 20%',!drift)+btn('drift','第 501 次改为 80%',drift)
 return actions(tools)+chart(data,p,drift)+`<p><strong>${k} / ${q.n} = ${pct(f)}</strong>　当前 p = ${pct(drift ? .8 : p)}</p>`+
 (n===1?`<small>最近 ${Math.min(20,q.n)} 次，1 表示出现缺陷</small><p style="font:16px var(--mono);overflow-wrap:anywhere">${q.xs.slice(Math.max(0,q.n-20),q.n).map(x=>+(x<p)).join(' ')}</p>`:
 bar('前 500 次',data[499])+bar('后 500 次',2*f-data[499])+bar('最近 100 次',(k-900*data[899])/100)+`<small>两段等长，累计频率的期望为 ${drift?'50%':'20%'}。</small>`)
}
export function allocation(weights){
 return {total:weights.reduce((a,b)=>a+b,0),negative:weights.some(x=>x<0)}
}
export function membership(masks){
 const times=[1,2,4,8].map(bit=>masks.filter(m=>m&bit).length)
 const sum=rule=>times.reduce((s,t,i)=>s+rule(t)*(i+1)*10,0)
 return {times,union:sum(t=>Number(t>0)),total:sum(t=>t)}
}
export function geometric(n){
 return {sum:1-2**(-n),tail:2**(-n)}
}
function axiomsView(q,n){
 if(n===1){
   const {total,negative}=allocation(q.w)
   return actions(['合法','含负值','总和超标','含零值'].map((s,i)=>btn('w'+i,s)).join(''))+
    `<p>非负性　<strong>${negative?'未通过':'通过'}</strong>　总和　<strong>${total}%</strong></p>
    <p>${negative?'负权重不能作为单点概率。':''}${total!==100?'全集概率必须等于 100%。':''}${!negative&&total===100?'合法。每个事件按所含单点的权重求和，互斥事件可以直接相加。':''}</p>`
 }
 if(n===2){
   const {times,union,total}=membership(q.masks)
   return actions(btn('disjoint','两两互斥')+btn('chain','链式重叠')+btn('triple','三者重叠'))+
   `<small>点击每行的样本点切换归属。每列对应一个固定概率。</small>
   <div style="display:grid;grid-template-columns:2em repeat(4,minmax(0,1fr));gap:5px;text-align:center;align-items:center;margin:16px 0;font-size:14px">
   <span></span>${[10,20,30,40].map(x=>`<span>${x}%</span>`).join('')}
   ${q.masks.map((mask,j)=>`<strong>${'ABC'[j]}</strong>`+[1,2,4,8].map((bit,i)=>`<button style="border:1px solid #97ac9e;border-radius:6px;padding:6px 0;${mask&bit?'background:#10634e;color:white':''}" aria-label="${'ABC'[j]} 中的点 ${i+1}" aria-pressed="${!!(mask&bit)}" data-study="m${j}${i}">ω${i+1}</button>`).join('')).join('')}
   <span>次数</span>${times.map(t=>`<strong style="color:${t>1?'#b74c15':'#10634e'}">${t}</strong>`).join('')}</div>
   <p>三者交集${times.includes(3)?'非空':'为空'}　${total===union?'两两互斥':'存在重叠'}</p>
   <p>逐项和 ${total}%　并集 ${union}%</p><strong>${total===union?'每个点至多计入一次。':'多计 '+(total-union)+' 个百分点。'}</strong>`
 }
 const {sum,tail}=geometric(q.n)
 return `<p>第 k 次首次成功的概率为 2⁻ᵏ。</p>
 <div style="display:flex;height:46px;border-radius:6px;overflow:hidden">${Array.from({length:q.n},(_,i)=>`<span style="width:${100/2**(i+1)}%;background:${i%2?'#72ad98':'#10634e'}"></span>`).join('')}<span style="flex:1;background:#ca6228"></span></div>
 <small>绿色 · 已成功　橙色 · 前 ${q.n} 次均未成功</small>
 <p>部分和　${2**q.n-1} / ${2**q.n} = ${pct(sum)}</p>
 <p>剩余概率　1 / ${2**q.n} = ${pct(tail)}</p>
 ${actions(btn('first','从 1 开始')+btn('more','加一项')+btn('end','到第 12 项'))}
 <small>任意有限步仍有剩余。随着项数趋于无穷，剩余趋于 0。</small>`
}

export const mountFrequency=(...args)=>mount('frequency',...args)
export const mountAxioms=(...args)=>mount('axioms',...args)
function mount(key,el,start,reading){
 const freq=key==='frequency',labs=freq?frequencyLabs:axiomsLabs,title=freq?'频率与概率':'概率的公理化定义'
 const defaults=()=>freq?[{p:30,n:20,seed:42},{p:30,n:100,seed:42},{p:20,n:1000,seed:42,drift:true}]:
  [{w:[10,20,30,40]},{masks:[3,6,12]},{n:3}]
 const saved=defaults(),find=s=>el.querySelector(s)
 let n=start,pending=n,linked=reading,timer=null
 function stop(){clearInterval(timer);timer=null}
 function controls(){
   const q=saved[n-1]
   const sliders=freq?(n<3?range('p','概率 p (%)',q.p,0,100,5):'')+(n===1?range('n','试验次数',q.n,1,2000):''):
    n===1?q.w.map((x,i)=>range('w'+i,'ω'+(i+1)+' (%)',x,-10,100,5)).join(''):n===3?range('n','项数',q.n,1,12):''
   find('.spaceBody').innerHTML=sliders+'<div class="studyResult"></div><small class="studySeed"></small>'
 }
 function draw(){
   const q=saved[n-1]
   for(const input of el.querySelectorAll('[data-param]')){
     const k=input.dataset.param
     input.value=k[0]==='w'?q.w[+k[1]]:q[k]
     input.nextElementSibling.value=input.value
   }
   if(freq){
     q.xs??=stream(q.seed,n===2?200000:2000)
     find('.studySeed').textContent='模拟数据 · 种子 '+q.seed
   }
   const focus=document.activeElement.dataset.study
   find('.studyResult').innerHTML=freq?frequencyView(q,n,!!timer):axiomsView(q,n)
   if(focus)find('[data-study="'+focus+'"]')?.focus({preventScroll:true})
 }
 el.oninput=e=>{
   const k=e.target.dataset.param,q=saved[n-1]
   if(!k)return
   stop()
   if(k.startsWith('w'))q.w[+k[1]]=+e.target.value
   else q[k]=+e.target.value
   draw()
 }
 function build(){
   stop()
   const big=el.classList.contains('big')
   el.innerHTML=`<div class="tools">${reading?`<div class="segments"><button data-study="follow" class="${linked?'on':''}">跟随正文</button><button data-study="free" class="${linked?'':'on'}">自由探索</button></div>`:`<small>${title}</small>`}
   <button data-study="big">${big?close+'收起':expand+'放大'}</button></div>
   <div class="panelTitle"><label class="labPicker"><span>当前实验</span><select aria-label="切换实验">${labs.map((l,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${num(i+1)}　${l.title}</option>`).join('')}</select></label><button data-study="reset">重置</button></div>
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
   find('[data-study=big]').innerHTML=big?close+'收起':expand+'放大'
 }
 const escape=e=>{if(e.key==='Escape'&&el.classList.contains('big'))zoom()}
 window.addEventListener('keydown',escape)
 el.onchange=e=>{
   const input=e.target
   if(input.matches('select'))return choose(+input.value)
 }
 el.onclick=e=>{
   const cmd=e.target.closest('[data-study]')?.dataset.study
   if(!cmd)return
   const q=saved[n-1]
   switch(cmd){
     case 'big':return zoom()
     case 'free':linked=false;return build()
     case 'follow':linked=true;n=pending;return build()
     case 'reset':saved[n-1]=defaults()[n-1];return build()
     case 'play':
       if(timer)stop()
       else {
         if(q.n===2000)q.n=1
         timer=setInterval(()=>{
           q.n=Math.min(2000,q.n+(q.n<50?1:q.n<200?5:25))
           if(q.n===2000)stop()
           draw()
         },90)
       }
       break
     case 'step':stop();q.n=Math.min(2000,q.n+1);break
     case 'again':stop();q.xs=stream(++q.seed,2000);break
     case 'fixed':case 'drift':q.drift=cmd==='drift';break
     case 'disjoint':q.masks=[1,2,12];break
     case 'chain':q.masks=[3,6,12];break
     case 'triple':q.masks=[3,6,10];break
     case 'first':q.n=1;break
     case 'more':q.n=Math.min(q.n+1,12);break
     case 'end':q.n=12;break
     default:
       if(cmd[0]==='n'){stop();q.n=+cmd.slice(1)}
       if(cmd[0]==='m')q.masks[+cmd[1]]^=1<<+cmd[2]
       if(cmd[0]==='w')q.w=[[10,20,30,40],[-10,30,40,40],[20,20,30,40],[0,20,30,50]][+cmd[1]]
   }
   draw()
 }
 build()
 return {choose,follow(i){pending=i;if(linked&&i!==n&&!el.classList.contains('big')){n=i;build()}},destroy(){stop();window.removeEventListener('keydown',escape)}}
}

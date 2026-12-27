import {num,operationLabs} from './catalog.mjs'
import {expand,close} from './art.mjs'
import {ops,count,regionNames} from './event-model.mjs'

const choices=[...ops,[13,'(A∩B)ᶜ','并非两项都不合格（至多一项不合格）'],
 [10,'(A△B)ᶜ','两项结果相同'],[11,'A∪Bᶜ','外观有缺陷或尺寸合格'],[14,'Aᶜ∪B','外观合格或尺寸超差']]
const tasks=[13,8,5,1,4,7,10]
const bits=[1,2,4,8]
const defaults=()=>[{mask:7,k:2},{mask:5,k:2},{mask:0,k:2,i:0,check:false}]
export function mountOperation(el,start,reading){
 let n=start,pending=n,linked=reading
 const saved=defaults(),find=s=>el.querySelector(s)
 function draw(){
   const q=saved[n-1],{mask,k}=q,v=find('.operationView')
   const focus=v.contains(document.activeElement)?document.activeElement.dataset.op:null
   if(!find('.opResult'))v.innerHTML=`<small>A 外观有缺陷（8 件）　B 尺寸超差（5 件）</small>
   ${n===2?'<label class="spaceRange">共同件数<input data-range type="range" min="0" max="5" value="'+k+'"><output></output></label>':''}
   <div class="opResult"></div>`
   if(n===2)find('output').value=k
   const [,formula,label]=choices.find(x=>x[0]===mask)
   const target=tasks[q.i],answer=choices.find(x=>x[0]===target)
   const ink=b=>mask&b?'#10634e':'#faf8f2'
   const button=(cmd,title,on)=>`<button data-op="${cmd}" class="${on?'on':''}" aria-pressed="${!!on}">${title}</button>`
   const diff=bits.find(b=>(target^mask)&b)
   find('.opResult').innerHTML=`${n===3?`<p>练习 ${q.i+1} / ${tasks.length}　请选出「${answer[2]}」</p>`:
   `<div class="actions">${choices.filter(([b])=>(n===1?[7,2,1,4,12,9,5,8,13]:[7,5,13,8]).includes(b)).map(([b,f,l])=>button('p'+b,n===1?f:l.split('（')[0],mask===b)).join('')}</div>`}
   <svg class="relVenn opVenn" viewBox="0 0 440 256" aria-label="深绿表示选中，点击区域切换" style="cursor:pointer">
   <rect data-op="b8" x="2" y="2" width="436" height="252" rx="12" fill="${ink(8)}" stroke="#899e92"/>
   <ellipse data-op="b1" cx="161" cy="102" rx="120" ry="87" fill="${ink(1)}" stroke="#829e91"/>
   <ellipse data-op="b4" cx="279" cy="102" rx="120" ry="87" fill="${ink(4)}" stroke="#829e91"/>
   <path data-op="b2" d="M220 26.2 A120 87 0 0 1 220 177.8 A120 87 0 0 1 220 26.2" fill="${ink(2)}" stroke="#829e91"/>
   ${[[105,106],[220,106],[335,106],[220,222]].map(([x,y],i)=>`<g pointer-events="none" text-anchor="middle" fill="${mask&bits[i]?'white':'#213f34'}"><text x="${x}" y="${y-14}">${regionNames[i]}</text><text x="${x}" y="${y+10}">${count(bits[i],k)} 件</text></g>`).join('')}</svg>
   <div class="actions">${bits.map((b,i)=>button('b'+b,regionNames[i],mask&b)).join('')}</div>
   <div aria-live="polite">${n!==3||q.check&&!diff?`<strong>${formula}　${label}</strong>　`:'已选 '}${count(mask,k)} / 20 = ${5*count(mask,k)}%
   ${n===2?`<p>至少一项 ${count(7,k)} 件　恰好一项 ${count(5,k)} 件　相差 ${k} 件</p>`:''}
   ${n===3&&q.check?diff?`<p>${mask&diff?'多选':'漏选'}了「${regionNames[bits.indexOf(diff)]}」，请重新判断这一区域。</p>`:'<p>答对了！</p>':''}</div>
   ${n===3?`<div class="actions">${q.check&&!diff?'<button data-op="next">下一题</button>':'<button data-op="check">核对答案</button>'}</div>`:'<small>点击图中区域或下方按钮切换选中状态。图形面积不代表概率。</small>'}`
   if(focus)find('button[data-op="'+focus+'"]')?.focus({preventScroll:true})
 }
 function build(){
   const big=el.classList.contains('big')
   el.innerHTML=`<div class="tools">${reading?`<div class="segments"><button data-op="follow" class="${linked?'on':''}">跟随正文</button><button data-op="free" class="${linked?'':'on'}">自由探索</button></div>`:'<small>事件的运算</small>'}
   <button data-op="big">${big?close+'收起':expand+'放大'}</button></div>
   <div class="panelTitle"><label class="labPicker"><span>当前实验</span><select aria-label="切换实验">${operationLabs.map((l,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${num(i+1)}　${l.title}</option>`).join('')}</select></label><button data-op="reset">重置</button></div>
   <div class="spaceBody operationView"></div>
   <div class="panelFoot"><a href="${reading?operationLabs[n-1].url:'#operation/'+operationLabs[n-1].section}">${reading?'进入独立实验':'阅读相关讲解'} ↗</a><a href="#operationdoc/5">MATLAB 指导 ↗</a></div>`
   draw();el.scrollTop=0
 }
 function choose(i){
   if(!reading){location.hash=operationLabs[i-1].url;return}
   linked=false;n=i;build()
 }
 function zoom(){
   const big=el.classList.toggle('big')
   find('[data-op=big]').innerHTML=big?close+'收起':expand+'放大'
 }
 const escape=e=>{if(e.key==='Escape'&&el.classList.contains('big'))zoom()}
 window.addEventListener('keydown',escape)
 el.onchange=e=>{
   const input=e.target
   if(input.matches('select'))return choose(+input.value)
 }
 el.oninput=e=>{
   if(e.target.matches('[data-range]')){saved[1].k=+e.target.value;draw()}
 }
 el.onclick=e=>{
   const cmd=e.target.closest('[data-op]')?.dataset.op
   if(!cmd)return
   const q=saved[n-1]
   switch(cmd){
     case 'big':return zoom()
     case 'free':linked=false;return build()
     case 'follow':linked=true;n=pending;return build()
     case 'reset':saved[n-1]=defaults()[n-1];return build()
     case 'next':q.i=(q.i+1)%tasks.length;q.mask=0;q.check=false;break
     case 'check':q.check=true;break
     default:q.mask=cmd[0]==='p'?+cmd.slice(1):q.mask^+cmd.slice(1);q.check=false
   }
   draw()
 }
 build()
 return {choose,follow(i){pending=i;if(linked&&i!==n&&!el.classList.contains('big')){n=i;build()}},destroy(){window.removeEventListener('keydown',escape)}}
}

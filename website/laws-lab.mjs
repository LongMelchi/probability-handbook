import {num,lawsLabs} from './catalog.mjs'
import {expand,close} from './art.mjs'

export const laws=[
 [
  ['并的补',['(A∪B)ᶜ',(a,b)=>!(a||b)],['Aᶜ∩Bᶜ',(a,b)=>!a&&!b],['Aᶜ∪Bᶜ',(a,b)=>!a||!b]],
  ['交的补',['(A∩B)ᶜ',(a,b)=>!(a&&b)],['Aᶜ∪Bᶜ',(a,b)=>!a||!b],['Aᶜ∩Bᶜ',(a,b)=>!a&&!b]]
 ],[
  ['交分配',['A∩(B∪C)',(a,b,c)=>a&&(b||c)],['(A∩B)∪(A∩C)',(a,b,c)=>(a&&b)||(a&&c)]],
  ['并分配',['A∪(B∩C)',(a,b,c)=>a||(b&&c)],['(A∪B)∩(A∪C)',(a,b,c)=>(a||b)&&(a||c)]],
  ['吸收 ∪',['A∪(A∩B)',(a,b)=>a||(a&&b)],['A',a=>a]],
  ['吸收 ∩',['A∩(A∪B)',(a,b)=>a&&(a||b)],['A',a=>a]],
  ['交换',['A∩B',(a,b)=>a&&b],['B∩A',(a,b)=>b&&a]],
  ['结合',['(A∪B)∪C',(a,b,c)=>(a||b)||c],['A∪(B∪C)',(a,b,c)=>a||(b||c)]]
 ],[
  ['合并两块',['(A∩B)∪(A∩Bᶜ)',(a,b)=>(a&&b)||(a&&!b)],['A',a=>a],['B',(_,b)=>b]],
  ['先取补',['(A∪Bᶜ)ᶜ',(a,b)=>!(a||!b)],['Aᶜ∩B',(a,b)=>!a&&b],['Aᶜ∪B',(a,b)=>!a||b]],
  ['去掉冗余',['A∪(Aᶜ∩B)',(a,b)=>a||(!a&&b)],['A∪B',(a,b)=>a||b],['A',a=>a]]
 ]
]
const defaults=()=>laws.map(()=>({i:0,pick:''}))
function venn(rows,expr,id){
 const three=rows.length===8
 const circles=three?[[79,80],[141,80],[110,132]]:[[79,105],[141,105]]
 const names=three?[[49,64],[171,64],[110,165]]:[[48,108],[172,108]]
 const boundary='M0 0H220V210H0Z'
 const clips=circles.map(([x,y],j)=>[0,1].map(b=>`<clipPath id="${id}${j}${b}"><path clip-rule="evenodd" d="${b?'':boundary}M${x-59} ${y}a59 59 0 1 0 118 0a59 59 0 1 0 -118 0"/></clipPath>`).join('')).join('')
 const fill=rows.filter(r=>expr[1](...r)).map(r=>r.reduce((g,b,j)=>`<g clip-path="url(#${id}${j}${b})">${g}</g>`,'<rect width="220" height="210" fill="#89cfaf"/>')).join('')
 return `<svg viewBox="0 0 220 210" width="100%" role="img" aria-label="${expr[0]}，绿色表示选中"><defs>${clips}</defs><rect width="220" height="210" fill="#faf8f2"/>${fill}
 ${circles.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="59" fill="none" stroke="#17644f" stroke-width="1.5"/>`).join('')}
 <g fill="#173e34" font-size="18"><text x="8" y="20">Ω</text>${names.map(([x,y],j)=>`<text text-anchor="middle" x="${x}" y="${y}">${'ABC'[j]}</text>`).join('')}</g></svg>`
}
export function mountLaws(el,start,reading){
 let n=start,pending=n,linked=reading
 const saved=defaults(),find=s=>el.querySelector(s)
 function draw(){
   const q=saved[n-1],group=laws[n-1],v=find('.lawsView')
   const [title,left,right,wrong]=group[q.i],other=q.pick==='wrong'?wrong:right
   const rows=Array.from({length:n===2?8:4},(_,i)=>i.toString(2).padStart(n===2?3:2,'0').split('').map(Number))
   const mismatch=rows.filter(r=>!!left[1](...r)!==!!other[1](...r))
   const button=(k,t,on)=>`<button data-law="${k}" class="${on?'on':''}" aria-pressed="${!!on}">${t}</button>`
   const choices=[button('right',right[0],q.pick==='right'||n===1&&!q.pick),wrong&&button('wrong',wrong[0],q.pick==='wrong')]
   const focus=document.activeElement.dataset.law
   v.innerHTML=`${n===3?`<p>第 ${q.i+1} / 3 题　${title}　${left[0]} 等于什么？</p>`:
    `<div class="actions">${group.map(([t],i)=>button('r'+i,t,q.i===i)).join('')}</div>`}
   ${wrong?`<div class="actions">选择右式 ${(q.i%2?choices.reverse():choices).join('')}</div>`:''}
   <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;text-align:center">
   ${[left,other].map((expr,i)=>`<div>${i&&n===3&&!q.pick?'待选择':`<strong>${expr[0]}</strong>${venn(rows,expr,'law'+i)}`}</div>`).join('')}</div>
   <div aria-live="polite">${n===3&&!q.pick?'先判断哪些区域应该保留。':`<p>${mismatch.length?'反例有 '+mismatch.length+' 种。看橙色行，左右判断不同。':(n===3?'答对了！':'')+rows.length+' 种归属全部一致。'}</p>
   <small>1 表示发生，0 表示未发生。绿色表示选中。</small>
   <div style="font:14px/1.6 var(--mono);text-align:center">
   ${[...['ABC'.slice(0,rows[0].length).split('')],...rows].map((r,i)=>`<div style="display:grid;grid-template-columns:2fr 1fr 1fr;background:${mismatch.includes(r)?'#ffd5ac':i%2?'#ffffff80':'transparent'}"><span>${r.join('　')}</span><span>${i?+!!left[1](...r):'左式'}</span><span>${i?+!!other[1](...r):'右式'}</span></div>`).join('')}</div>`}</div>
   ${n===3&&q.pick==='right'?`<div class="actions">${button('next',q.i===2?'重新练习':'下一题')}</div>`:''}`
   if(focus)v.querySelector('[data-law="'+focus+'"]')?.focus({preventScroll:true})
 }
 function build(){
   const big=el.classList.contains('big')
   el.innerHTML=`<div class="tools">${reading?`<div class="segments"><button data-law="follow" class="${linked?'on':''}">跟随正文</button><button data-law="free" class="${linked?'':'on'}">自由探索</button></div>`:'<small>事件的运算律</small>'}
   <button data-law="big">${big?close+'收起':expand+'放大'}</button></div>
   <div class="panelTitle"><label class="labPicker"><span>当前实验</span><select aria-label="切换实验">${lawsLabs.map((l,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${num(i+1)}　${l.title}</option>`).join('')}</select></label><button data-law="reset">重置</button></div>
   <div class="spaceBody lawsView"></div>
   <div class="panelFoot"><a href="${reading?lawsLabs[n-1].url:'#laws/'+lawsLabs[n-1].section}">${reading?'进入独立实验':'阅读相关讲解'} ↗</a><a href="#lawsdoc/5">MATLAB 指导 ↗</a></div>`
   draw();el.scrollTop=0
 }
 function choose(i){
   if(!reading){location.hash=lawsLabs[i-1].url;return}
   linked=false;n=i;build()
 }
 function zoom(){
   const big=el.classList.toggle('big')
   find('[data-law=big]').innerHTML=big?close+'收起':expand+'放大'
 }
 const escape=e=>{if(e.key==='Escape'&&el.classList.contains('big'))zoom()}
 window.addEventListener('keydown',escape)
 el.onchange=e=>{
   const input=e.target
   if(input.matches('select'))return choose(+input.value)
 }
 el.onclick=e=>{
   const cmd=e.target.closest('[data-law]')?.dataset.law
   if(!cmd)return
   const q=saved[n-1]
   switch(cmd){
     case 'big':return zoom()
     case 'free':linked=false;return build()
     case 'follow':linked=true;n=pending;return build()
     case 'reset':saved[n-1]=defaults()[n-1];return build()
     case 'next':q.i=(q.i+1)%laws[2].length;q.pick='';break
     default:
       if(/^r\d+$/.test(cmd)){q.i=+cmd.slice(1);q.pick=''}
       else q.pick=cmd
   }
   draw()
 }
 build()
 return {choose,follow(i){pending=i;if(linked&&i!==n&&!el.classList.contains('big')){n=i;build()}},destroy(){window.removeEventListener('keydown',escape)}}
}

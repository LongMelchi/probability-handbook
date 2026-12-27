import {num,relationLabs} from './catalog.mjs'
import {expand,close} from './art.mjs'

const ids=[1,2,3,4,5,6,7,8]
const presets=[
 ['包含','123','12345'],['相等','123','123'],['互斥','123','4567'],['对立','123','45678'],['相交','1234','3456']
]
const tasks=[
 ['A ⊆ B','123','234','仅 A 中的编号能推翻包含。',0],
 ['A 与 B 互斥','125','345','两边共同包含的编号就是反例。',1],
 ['A 与 B 对立','123','4567','除了不能同时发生，还必须覆盖全部编号。',3],
 ['A = B','123','124','只属于一边的编号可以推翻相等。',4],
 ['A 与 B 对立','1357','2468','每个编号恰好属于一边。',3]
]
export function regions(a,b){
 const groups=[[],[],[],[]]
 for(const id of ids)groups[a.includes(String(id))?(b.includes(String(id))?1:0):(b.includes(String(id))?2:3)].push(id)
 return groups
}
export function relationFlags([left,both,right,out]){
 return [!left,!right,!left&&!right,!both,!both&&!out]
}
export function coverage(b,k){
 if(!Number.isInteger(b)||b<0||b>20||!Number.isInteger(k)||k<Math.max(0,b-12)||k>Math.min(8,b))throw RangeError('交集件数不可行')
 return [8-k,k,b-k,12-b+k]
}
function diagram(groups,counts=false){
 const labels=['仅 A','共同','仅 B','均不属于']
 const points=[[105,106],[220,106],[335,106],[220,222]]
 const values=counts?groups:groups.map(g=>g.length)
 const text=i=>counts?groups[i]+' 件':groups[i].join(' ')||'∅'
 return `<svg class="relVenn" viewBox="0 0 440 256" role="img" aria-label="${labels.map((l,i)=>l+' '+text(i)).join('，')}">
 <rect x="2" y="2" width="436" height="252" rx="12" fill="#faf8f2" stroke="#bdc8bc"/>
 <text x="16" y="27" fill="#59685e">Ω</text>
 <ellipse cx="161" cy="102" rx="120" ry="87" fill="#c6e3d6" fill-opacity="${values[0]?1:.18}" stroke="#10634e" stroke-width="1.6"/>
 <ellipse cx="279" cy="102" rx="120" ry="87" fill="#f2c7a5" fill-opacity="${values[2]?.75:.12}" stroke="#b64d17" stroke-width="1.6"/>
 <path d="M220 26.2 A120 87 0 0 1 220 177.8 A120 87 0 0 1 220 26.2" fill="${values[1]?'#10634e':'#faf8f2'}" stroke="#728478"/>
 ${points.map(([x,y],i)=>`<g text-anchor="middle" fill="${i===1&&values[1]?'white':'#213f34'}"><text x="${x}" y="${y-14}" font-size="14">${labels[i]}</text>
 <text x="${x}" y="${y+11}" font-size="${text(i).length>10?11:16}">${text(i)}</text></g>`).join('')}</svg>`
}
const defaults=()=>[{a:'123',b:'4567'},{b:5,k:0},{i:0,answer:null}]
export function mountRelation(el,start,reading){
 let n=start,pending=n,linked=reading
 const saved=defaults(), find=s=>el.querySelector(s)
 function draw(){
   const q=saved[n-1],v=find('.relationView')
   if(n===2){
     if(!find('.relRanges'))v.innerHTML=`<div class="relRanges">
       <label class="spaceRange">B 的件数<input type="range" data-range="b" min="0" max="20"><output></output></label>
       <label class="spaceRange">共同件数<input type="range" data-range="k"><output></output></label>
       </div><div class="relResult"></div>`
     const slider=find('[data-range=k]')
     slider.min=Math.max(0,q.b-12);slider.max=Math.min(8,q.b)
     for(const x of el.querySelectorAll('[data-range]')){
       x.value=q[x.dataset.range];x.nextElementSibling.textContent=x.value+' 件'
     }
     const groups=coverage(q.b,q.k),out=groups[3]
     find('.relResult').innerHTML=`<small>共 20 件 · A 固定 8 件 · 交集可取 ${slider.min} 至 ${slider.max} 件</small>
     ${diagram(groups,true)}
     <div class="values" aria-live="polite"><div><small>至少一项</small><strong>${(20-out)*5}%</strong></div><div><small>两项都没有</small><strong>${out} 件</strong></div><div><small>关系</small><strong>${q.k?'有交集':out?'仅互斥':'互为对立'}</strong></div></div>
     <p class="evNote">至少一项有 8 + ${q.b} − ${q.k} = ${20-out} 件。${q.k?'两项可能同时发生，不能对立。':out?'仍有编号不在任何一边。':'每件恰好属于一边。'}</p>`
     return
   }
   const focus=document.activeElement?.dataset.rel
   if(n===1){
     const groups=regions(q.a,q.b),flags=relationFlags(groups.map(g=>g.length))
     const names=['A ⊆ B','B ⊆ A','A = B','互斥','对立']
     const active=names.filter((_,i)=>flags[i])
     v.innerHTML=`<div class="actions">${presets.map(([label,a,b],i)=>`<button data-rel="p${i}" aria-pressed="${a===q.a&&b===q.b}" class="${a===q.a&&b===q.b?'on':''}">${label}</button>`).join('')}</div>
     ${diagram(groups)}
     <div class="relRows">${['a','b'].map(key=>`<div><b>${key.toUpperCase()}</b>${ids.map(i=>`<button data-rel="${key}${i}" aria-label="事件 ${key.toUpperCase()} 的编号 ${i}" aria-pressed="${q[key].includes(i)}">${i}</button>`).join('')}</div>`).join('')}</div>
     <p class="relVerdict" aria-live="polite">${active.join('　·　')||'相交，且互不包含'}</p>
     <p class="evNote">点按编号修改事件。∅ 表示空区，图形面积不代表概率。${flags[4]?'交集和圈外均为空。':flags[3]?'两者互斥，但圈外仍有 '+groups[3].join('、')+'。':'共同区域非空，两者可以同时发生。'}</p>`
   }else{
     const [claim,a,b,why,kind]=tasks[q.i]
     const g=regions(a,b)
     const bad=kind===4?[...g[0],...g[2]]:kind===3?[...g[1],...g[3]]:g[kind]
     const good=bad.length?bad.includes(q.answer):q.answer===0
     v.innerHTML=`<small>寻找反例 · ${q.i+1} / ${tasks.length}</small><p class="spaceSet">判断「${claim}」</p>
     <p>Ω = {1, 2, …, 8}</p><p>A = {${[...a].join(', ')}}　B = {${[...b].join(', ')}}</p>
     <p class="evNote">选择一个能推翻说法的编号，或选择“没有反例”。</p>
     <div class="actions">${[...ids,0].map(i=>`<button data-rel="x${i}" class="${q.answer===i?'on':''}">${i||'没有反例'}</button>`).join('')}</div>
     <div aria-live="polite">${q.answer===null?'':`<p>${good?'答对了。':'再检查一下。'}${why}</p>
     ${good?diagram(g)+`<div class="actions"><button data-rel="next">${q.i===tasks.length-1?'重新练习':'下一题'}</button></div>`:''}`}</div>`
   }
   if(focus)find(`[data-rel="${focus}"]`)?.focus({preventScroll:true})
 }
 function build(){
   const big=el.classList.contains('big')
   el.innerHTML=`<div class="tools">${reading?`<div class="segments"><button data-rel="follow" class="${linked?'on':''}">跟随正文</button><button data-rel="free" class="${linked?'':'on'}">自由探索</button></div>`:'<small>事件之间的关系</small>'}
   <button data-rel="big">${big?close+'收起':expand+'放大'}</button></div>
   <div class="panelTitle"><label class="labPicker"><span>当前实验</span><select aria-label="切换实验">${relationLabs.map((l,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${num(i+1)}　${l.title}</option>`).join('')}</select></label><button data-rel="reset">重置</button></div>
   <div class="spaceBody relationView"></div>
   <div class="panelFoot"><a href="${reading?relationLabs[n-1].url:'#relation/'+relationLabs[n-1].section}">${reading?'进入独立实验':'阅读相关讲解'} ↗</a><a href="#relationdoc/5">MATLAB 指导 ↗</a></div>`
   draw();el.scrollTop=0
 }
 function choose(i){
   if(!reading){location.hash=relationLabs[i-1].url;return}
   linked=false;n=i;build()
 }
 function zoom(){
   const big=el.classList.toggle('big')
   find('[data-rel=big]').innerHTML=big?close+'收起':expand+'放大'
 }
 const escape=e=>{if(e.key==='Escape'&&el.classList.contains('big'))zoom()}
 window.addEventListener('keydown',escape)
 el.onchange=e=>{
   const input=e.target
   if(input.matches('select'))return choose(+input.value)
 }
 el.oninput=e=>{
   const key=e.target.dataset.range
   if(!key)return
   const q=saved[1];q[key]=+e.target.value
   q.k=Math.max(0,q.b-12,Math.min(8,q.b,q.k));draw()
 }
 el.onclick=e=>{
   const cmd=e.target.closest('button')?.dataset.rel
   if(!cmd)return
   const q=saved[n-1]
   switch(cmd){
     case 'big':return zoom()
     case 'free':linked=false;return build()
     case 'follow':linked=true;n=pending;return build()
     case 'reset':saved[n-1]=defaults()[n-1];return build()
     case 'next':q.i=(q.i+1)%tasks.length;q.answer=null;break
     default:{
       const [key,x]=cmd
       if(key==='p'){q.a=presets[x][1];q.b=presets[x][2]}
       else if(key==='x')q.answer=+x
       else q[key]=q[key].includes(x)?q[key].replace(x,''):[...q[key],x].sort().join('')
     }
   }
   draw()
 }
 build()
 return {choose,follow(i){pending=i;if(linked&&i!==n&&!el.classList.contains('big')){n=i;build()}},destroy(){window.removeEventListener('keydown',escape)}}
}

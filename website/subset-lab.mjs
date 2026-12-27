import {num,subsetLabs} from './catalog.mjs'
import {expand,close} from './art.mjs'
import {rounds,ids} from './trial-math.mjs'

export function describeEvent(points){
 const size=new Set(points).size
 if(points.some(x=>!ids.includes(x)))throw RangeError('编号不在样本空间')
 return {size,prob:size/20,type:size===0?'不可能事件':size===20?'必然事件':size===1?'基本事件':'复合事件'}
}
const presets=[['不合格',ids.slice(0,5)],['仅 03',[3]],['偶数',ids.filter(x=>x%2===0)],['全集',ids],['空集',[]]]
const quiz=[
 ['若只抽到 03 号，事件“抽到不合格品”就变成基本事件。',false,'一次只观察到一个点。事件仍包含 01 至 05 五个点。'],
 ['只按合格状态记录时，“不合格”对应一个基本事件。',true,'状态空间只有两个点。不合格对应其中一个，概率仍是 5/20。'],
 ['必然事件在本课编号空间中也符合复合事件的定义。',true,'全集包含 20 个点。必然描述是否一定发生，复合描述包含多少个点。'],
 ['连续 20 次没抽到 03，说明抽到 03 是不可能事件。',false,'03 仍在候选中。独立放回抽样下，连续避开 03 的概率约为 35.85%。'],
 ['在连续均匀模型中，概率为零的事件一定是空集。',false,'从 [0,1] 均匀取一个实数。单点集合 {0.5} 非空，但长度及概率都为 0。']
]
const label=a=>!a.length?'∅':a.length===20?'Ω':`{ ${a.map(num).join(', ')} }`
const controls=q=>`<div class="actions">${presets.map(([name,a],i)=>`<button data-preset="${i}" aria-pressed="${String(q.a)===String(a)}" class="${String(q.a)===String(a)?'on':''}">${name}</button>`).join('')}</div>`
function grid(q,draw){
 const {size,type,prob}=describeEvent(q.a)
 const last=q.samples?.[q.count-1]?.withReturn
 const hits=q.samples?.slice(0,q.count).map(x=>q.a.includes(x.withReturn))
 const count=hits?.filter(Boolean).length
 return `${controls(q)}
 <div class="trialCaption">${draw?'绿色为事件 A，橙框为本次结果':'点选编号，加入或移出事件 A'}</div>
 <div class="spaceIds">${ids.map(id=>`<button data-point="${id}" aria-pressed="${q.a.includes(id)}" class="${last===id?'observed':''}" ${draw?'disabled':''}>${num(id)}</button>`).join('')}</div>
 <div class="spaceSet">A = ${label(q.a)}</div>
 <div class="values"><div><small>样本点数</small><strong>${size} / 20</strong></div><div><small>事件类型</small><strong>${type}</strong></div><div><small>均匀抽取概率</small><strong>${prob*100}%</strong></div></div>
 ${draw?`<div class="actions"><button class="on" data-sub="one">抽一次</button><button data-sub="many">追加 100 次</button><button data-sub="clear">清空记录</button></div>
 <div aria-live="polite">${last?`本次 ${num(last)} ${q.a.includes(last)?'∈ A，事件发生':'∉ A，事件未发生'}`:'等待首次抽取'}</div>
 <div class="hitStrip">${hits.slice(-20).map(v=>`<i class="${v?'yes':''}"></i>`).join('')}</div>
 <p class="evNote">最近 20 次以内，深绿表示发生。累计 ${count} / ${q.count} 次，频率 ${q.count?(100*count/q.count).toFixed(2)+'%':'暂不可算'}。切换事件会用同一批编号重新判断。最多 10 000 次。</p>`:
 `<p class="evNote">${size===0?'没有任何编号能使事件发生。':size===20?'任何编号都使事件发生。全集也含多个点，因而同时是复合事件。':size===1?'只包含一个样本点。试着再加入一个编号。':'包含多个样本点。一次抽检只要落在任意一个选中编号上，事件就发生。'}</p>`}`
}
export function mountSubset(el,start,reading){
 let n=start,pending=n,linked=reading
 const initial=()=>({a:[1,2,3,4,5],count:0})
 const saved=[initial(),initial(),{i:0,answers:[]}]
 const find=s=>el.querySelector(s)
 function draw(){
   const q=saved[n-1],focus=document.activeElement
   const key=['point','preset','sub'].find(k=>focus?.dataset?.[k]!==undefined)
   const view=find('.subsetView')
   if(n<3){
     view.innerHTML=grid(q,n===2)
     if(n===2)for(const b of view.querySelectorAll('[data-sub=one],[data-sub=many]'))b.disabled=q.count>=10000
   }else{
     const [question,correct,why]=quiz[q.i],answer=q.answers[q.i]
     view.innerHTML=`<div class="trialCaption">判断题 ${q.i+1} / ${quiz.length}<small>答对 ${q.answers.filter((a,i)=>a===quiz[i][1]).length} 题</small></div>
     <p class="spaceSet">${question}</p><div class="actions">${['正确','错误'].map((t,i)=>`<button data-sub="${i?'no':'yes'}" class="${answer===!i?'on':''}" ${answer!==undefined?'disabled':''}>${t}</button>`).join('')}</div>
     <div aria-live="polite">${answer===undefined?'先判断，再看解释。':`<p>${answer===correct?'答对了。':'再想一想。'}${why}</p><div class="actions"><button data-sub="next">${q.i===quiz.length-1?'重新练习':'下一题'}</button></div>`}</div>`
   }
   if(key)find(`[data-${key}="${focus.dataset[key]}"]`)?.focus({preventScroll:true})
 }
 function build(){
   const big=el.classList.contains('big')
   el.innerHTML=`<div class="tools">${reading?`<div class="segments"><button data-sub="follow" class="${linked?'on':''}">跟随正文</button><button data-sub="free" class="${linked?'':'on'}">自由探索</button></div>`:'<small>随机事件的概念</small>'}
   <button data-sub="big">${big?close+'收起':expand+'放大'}</button></div>
   <div class="panelTitle"><label class="labPicker"><span>当前实验</span><select aria-label="切换实验">${subsetLabs.map((l,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${num(i+1)}　${l.title}</option>`).join('')}</select></label><button data-sub="reset">重置</button></div>
   <div class="spaceBody subsetView"></div>
   ${n===2?`<label class="trialSeed">随机种子 <input type="number" min="1" max="99999" value="${saved[1].seed||2026}"></label><div role="alert" class="alert"></div>`:''}
   <div class="panelFoot"><a href="${reading?subsetLabs[n-1].url:'#subset/'+subsetLabs[n-1].section}">${reading?'进入独立实验':'阅读相关讲解'} ↗</a><a href="#subsetdoc/5">MATLAB 指导 ↗</a></div>`
   if(n===2)saved[1].samples=rounds(saved[1].seed||2026)
   draw();el.scrollTop=0
 }
 function choose(i){
   if(!reading){location.hash=subsetLabs[i-1].url;return}
   linked=false;n=i;build()
 }
 function zoom(){
   const big=el.classList.toggle('big')
   find('[data-sub=big]').innerHTML=big?close+'收起':expand+'放大'
 }
 const escape=e=>{if(e.key==='Escape'&&el.classList.contains('big'))zoom()}
 window.addEventListener('keydown',escape)
 el.onchange=e=>{
   const input=e.target
   if(input.matches('select'))return choose(+input.value)
   if(!input.value||!input.validity.valid){
     input.value=saved[1].seed||2026;find('.alert').textContent='请输入 1 至 99999 的整数。';return
   }
   saved[1].seed=+input.value;saved[1].count=0;build()
 }
 el.onclick=e=>{
   const b=e.target.closest('button')
   if(!b)return
   const q=saved[n-1],{point,preset,sub}=b.dataset
   if(point)q.a=q.a.includes(+point)?q.a.filter(x=>x!==+point):[...q.a,+point].sort((a,b)=>a-b)
   else if(preset!==undefined)q.a=[...presets[preset][1]]
   else switch(sub){
     case 'big':return zoom()
     case 'free':linked=false;return build()
     case 'follow':linked=true;n=pending;return build()
     case 'reset':saved[n-1]=n===3?{i:0,answers:[]}:initial();return build()
     case 'one':case 'many':q.count=Math.min(10000,q.count+(sub==='one'?1:100));break
     case 'clear':q.count=0;break
     case 'yes':case 'no':q.answers[q.i]=sub==='yes';break
     case 'next':if(++q.i===quiz.length)saved[2]={i:0,answers:[]};break
     default:return
   }
   draw()
 }
 build()
 return {choose,follow(i){pending=i;if(linked&&i!==n&&!el.classList.contains('big')){n=i;build()}},destroy(){window.removeEventListener('keydown',escape)}}
}

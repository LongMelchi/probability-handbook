import {eventLabs,eventScripts,files,num} from './catalog.mjs'
import {expand,close,arrow} from './art.mjs'
import {products,count,regionNames,ops,frequencies} from './event-model.mjs'

const doc=n=>`<a href="#eventdoc/${n}">阅读《${files[n-1].slice(3,-3)}》 ↗</a>`
const parts=[
 ['两张清单，一批产品',1,String.raw`<p>一批 20 件产品做完质检，8 件有外观缺陷，5 件尺寸超差。要把至少一项不合格的产品挑出来返工，需要准备 13 个位置吗？</p>
 <p>先点选 <strong>07 号</strong>，再看 01 号和 12 号。07 号同时出现在两张清单中，返工时却只占一个位置。08 号也一样。</p>
 <blockquote>现在从这批产品中等可能抽出一件。抽到需要返工的产品，概率是多少？</blockquote>
 <p>我们先弄清楚一次抽检可能得到什么结果，再把“需要返工”翻译成数学语言。</p><a href="#cases/inspection">查看质检记录 ↗</a>`],
 ['一次试验，二十种结果',1,String.raw`<p>抽出一件产品并记录它的编号，就是一次<strong>随机试验</strong>。每个编号是一个样本点 $\omega$，所有可能的编号构成样本空间</p>
 $$\Omega=\{01,02,\ldots,20\}.$$
 <p>在这里，事件就是一组符合条件的编号。例如，记外观有缺陷为 $A$，尺寸超差为 $B$。</p>
 $$\begin{aligned} A&=\{01,02,\ldots,08\},\\ B&=\{07,08,09,10,11\}.\end{aligned}$$
 <p>选中某个编号 $\omega$，若 $\omega\in A$，就说事件 $A$ 发生。一次抽检只有一个编号，却可以有多个事件同时发生。</p>
 <details><summary>只记录合格或不合格，样本空间会变吗？</summary><p>会。新的两个结果是“合格”和“不合格”。它们各自包含 9 个和 11 个原始编号。因此两个结果的概率分别是 45% 与 55%，不能直接对半分。</p></details>`],
 ['把事件变成概率',2,String.raw`<p>每个编号被抽到的概率都是 $1/20$。于是任意事件 $C$ 的概率等于其中编号的个数除以 20。</p>
 $$P(C)=\frac{|C|}{|\Omega|}=\frac{|C|}{20}.$$
 <p>例如 $P(A)=8/20$，$P(B)=5/20$。维恩图把产品分成四组，每件产品恰好落在一个区域里。选择一个区域时，看清里面的<strong>件数</strong>。此处圆的面积仅用来表示集合关系。</p>
 <p>必然事件 $\Omega$ 包含全部结果，概率为 1。空集 $\varnothing$ 不含任何结果，概率为 0。</p>
 <p>按个数相除需要各样本点等可能。如果抽取机会不同，应把事件内各编号的概率相加。</p>${doc(1)}`],
 ['“至少一个”与“恰好一个”',2,String.raw`<p>在右侧选择 $A\cup B$，再切到 $A\triangle B$。观察 07 和 08 号所在的区域，两个问题只差在这里。</p>
 <ul><li>并集 $A\cup B$ 表示至少一项不合格，包含两项都不合格的产品。</li>
 <li>交集 $A\cap B$ 表示两项同时不合格。</li>
 <li>差集 $A-B=A\cap B^c$ 表示只有外观不合格。</li>
 <li>对称差 $A\triangle B$ 表示恰好一项不合格。</li></ul>
 <p>补事件 $A^c$ 表示外观合格，尺寸是否合格不受限制。试着只选两个圆外的区域，它对应“两项均合格”。</p>
 $$(A\cup B)^c=A^c\cap B^c$$
 <p>这就是德摩根律。类似地，“并非两项都不合格”等价于“至少有一项合格”。</p>`],
 ['为什么要减去一次交集？',3,String.raw`<p>先把两个事件拆成互不重叠的部分。令 $I=A\cap B$，由互斥事件概率的可加性，</p>
 $$\begin{aligned}P(A)&=P(A-B)+P(I),\\ P(B)&=P(B-A)+P(I).\end{aligned}$$
 <p>两式相加时 $I$ 被算了两次。并集需要它一次，因此减去一次。</p>
 $$P(A\cup B)=P(A)+P(B)-P(A\cap B).$$
 <p>把共同不合格的件数记作 $k$。保持两张清单长度为 8 和 5，试着把 $k$ 从 0 拖到 5。为什么并集的概率反而变小？</p>
 <details><summary>推导交集的上下界</summary><p>交集不能多于较小的清单，并集也不能超过 20 件。因此 $\max(0,8+5-20)\le k\le\min(8,5)$，即 $0\le k\le5$。</p></details>${doc(2)}`],
 ['回到质检台',3,String.raw`<p>原始记录里 $k=2$。返工数量为 $8+5-2=11$，抽中返工品的概率为 <strong>55%</strong>。若要求恰好一项不合格，还要再去掉 2 件，概率变成 45%。</p>
 <p>三个特殊位置揭示了不同的事件关系。</p>
 <ul><li>$k=0$ 时，两事件互斥。仍有 7 件两项都合格，所以它们不对立。</li>
 <li>$k=2$ 时，$P(A\cap B)=0.1=P(A)P(B)$。在这个等可能模型里，两事件独立。</li>
 <li>$k=5$ 时，$B\subseteq A$。尺寸超差一定伴随外观缺陷。</li></ul>
 <p>“对立”要求既互斥又穷尽全部结果，例如“至少一项不合格”和“两项均合格”。</p>${doc(4)}`],
 ['考研辨析 · 少算还是多算',2,String.raw`<p>已知 $P(A)=0.4$，$P(B)=0.25$，$P(A\cup B)=0.55$。先在维恩图里选出相应区域，再展开答案。</p>
 <details><summary>① 恰有一个事件发生的概率？</summary><p>先得到交集概率 $0.4+0.25-0.55=0.1$。在并集中去掉交集，得到 $0.55-0.1=0.45$。</p></details>
 <details><summary>② 两个事件不同时发生的概率？</summary><p>“不同时发生”指不都发生，包括二者都不发生。所求为 $1-P(A\cap B)=0.9$。</p></details>
 <details><summary>③ 如果只知道两个边缘概率呢？</summary><p>交集概率可以从 0 变化到 0.25，并集概率就在 0.4 到 0.65 之间。题目未给独立性，不能直接把两者相乘。</p></details>
 <p>第一题的结果恰好和“两项均合格”一样，点选对应区域可以看到两个事件的样本点完全不同。</p>${doc(3)}`],
 ['有放回抽样与 MATLAB',4,String.raw`<p>恢复原始的 20 件产品。每次随机抽一件，记录是否命中目标事件，再放回并独立抽下一件。记前 $n$ 次命中数为 $N_n$。</p>
 $$f_n=\frac{N_n}{n}$$
 <p>点击单步观察命中数，或直接模拟 10 000 次。橙线是累计频率，绿线是由清单计算出的理论概率。样本量大时，两者通常更接近，但不能保证每一步都更接近。</p>
 <p>下面的脚本分别验证集合运算和有放回抽样。两种环境的随机数序列可以不同，应先核对事件和理论值。</p>
 ${eventScripts.map(s=>`<a class="download" download href="events/matlab/${s}">↓　${s}</a>`).join('')}${doc(5)}`],
 ['从有限个编号到连续读数',2,String.raw`<p>本节先确定样本空间，再用集合运算描述目标事件，最后根据概率模型计算结果。互斥部分的概率可以相加，这条规则在连续模型中仍成立。</p>
 <p>下一次遇到“温度读数超限”，也可以先把它拆成“低于下限”和“高于上限”两个互斥事件。那时就要用密度曲线下的面积来算概率了。</p>
 ${doc(6)}　<a href="#normal/6">对照正态分布案例 ↗</a>`]
]
export function eventLesson(){
 return `<div class="wrap lesson"><div class="trail"><a href="#book/1">知识手册</a>　/　1.1 事件关系概率计算</div>
 <div class="reading"><article><h1 class="eventsHeading">随机事件与事件关系</h1>
 <details class="toc"><summary>本节目录 · 09</summary>${parts.map(([t],i)=>`<a href="#events/${i+1}">${num(i+1)}　${t}</a>`).join('')}</details>
 ${parts.map(([t,l,html],i)=>`<section id="part${i+1}" data-lab="${l}"><h2><b>${num(i+1)}</b>${t}</h2>${html}</section>`).join('')}
 <div class="pager"><a href="#book/1">返回第 1 章</a><a href="#normal">下一个已开放知识点 · 正态分布 →</a></div>
 </article><aside></aside></div></div>`
}
export function inspection(){
 return String.raw`<article class="wrap single"><a href="#cases">← 工程案例</a><h1>两项质检中的重复计数</h1>
 <small>模拟清单 · 事件的并与交</small>
 <p>20 件产品编号为 01 至 20。外观检测记录下 01 至 08，尺寸检测记录下 07 至 11。两张清单中有两个重复编号，07 与 08。</p>
 <h2>从清单到概率</h2>
 <p>等可能抽出一件。把外观缺陷记为 $A$，尺寸超差记为 $B$。至少一项不合格的事件是两张清单的并集。</p>
 $$P(A\cup B)=\frac{8+5-2}{20}=55\%.$$
 <p>若不知道两张清单重合多少，返工数可能是 8 到 13 件之间的任意整数。改变交集件数，观察返工比例的上下界。</p>
 <a class="primary" href="#eventlab/3">改变交集件数 ${arrow}</a>　<a href="#events/5">查看加法公式推导 ↗</a></article>`
}


const pct=p=>Number((100*p).toFixed(2))+'%'
const keys=[1,2,4,8]
const tag=bit=>regionNames[keys.indexOf(bit)]
const values=(entries)=>`<div class="values">${entries.map(([name,value])=>`<div><small>${name}</small><strong>${value}</strong></div>`).join('')}</div>`
function samplePanel(id){
 const batch=products()
 const p=batch[id-1]
 return `<div class="evHint">等可能抽取一件 · 点击编号查看归属</div>
 <div class="samples">${batch.map(row=>`<button data-id="${row.id}" class="part${row.bit}" aria-label="${num(row.id)} 号，${tag(row.bit)}" aria-pressed="${id===row.id}">${num(row.id)}</button>`).join('')}</div>
 <div class="evKey">${keys.map((bit,i)=>`<span><i class="part${bit}"></i>${['仅 A','两项都有','仅 B','两项均无'][i]}</span>`).join('')}</div>
 ${values([['当前编号',num(id)],['A 外观缺陷',p.A?'有':'无'],['B 尺寸超差',p.B?'有':'无']])}
 <p class="evNote">${num(id)} 号${({1:'只在外观清单里。',2:'同时出现在两张清单里，但它只代表一个样本点。',4:'只在尺寸清单里。',8:'不在任何一张缺陷清单上，属于并集的补事件。'})[p.bit]}</p>`
}
function venn(mask){
 const shapes=[
 'M 240 49 A 102 102 0 1 0 240 211 A 102 102 0 0 1 240 49 Z',
 'M 240 49 A 102 102 0 0 1 240 211 A 102 102 0 0 1 240 49 Z',
 'M 240 49 A 102 102 0 1 1 240 211 A 102 102 0 0 0 240 49 Z',
 'M12 7 H468 V253 H12 Z M240 49 A102 102 0 1 1 240 211 A102 102 0 1 1 240 49Z'
 ]
 const labels=[[148,137],[240,137],[332,137],[425,230]]
 return `<svg class="venn" viewBox="0 0 480 260" aria-label="四个区域，点选切换。数字为产品件数，面积不代表概率">
 ${keys.map((bit,i)=>`<g data-bit="${bit}" role="button" tabindex="0" aria-label="${tag(bit)}，${count(bit)}件" aria-pressed="${!!(bit&mask)}"><path fill-rule="evenodd" d="${shapes[i]}"/><text x="${labels[i][0]}" y="${labels[i][1]}">${count(bit)}</text></g>`).join('')}
 <g class="vennLabel"><text x="42" y="40">Ω</text><text x="145" y="79">A</text><text x="335" y="79">B</text></g></svg>`
}
function options(mask){
 return `<div class="evOps">${ops.map(([v,t,label])=>`<button data-mask="${v}" title="${label}" aria-pressed="${mask===v}">${t}</button>`).join('')}</div>`
}
function operations(mask){
 const amount=count(mask),matched=ops.find(op=>op[0]===mask)
 const label=matched?.[2]||keys.filter(v=>v&mask).map(tag).join(' 或 ')
 const terms=keys.filter(v=>v&mask).map(v=>count(v)).join(' + ')||'0'
 return `<div class="evHint">A 外观缺陷 · B 尺寸超差　/　点击区域或公式</div>
 ${venn(mask)}${options(mask)}
 ${values([['选中区域 / 件',terms],['合计',amount+' / 20'],['事件概率',pct(amount/20)]])}
 <p class="evNote">${label}。${mask===7?'两个圆都选中，重叠的 2 件只算一次。':mask===5?'交集被排除，剩下 6 + 3 件。':mask===8?'两类缺陷都没有，9 件全部在圆外。':'数字表示件数，图形面积不表示概率。'}</p>`
}
function overlap(k){
 const regions=[8-k,k,5-k,7+k]
 const batch=products(k)
 const row=(label,test)=>`<div class="evRow"><span>${label}</span>${batch.map(p=>`<i class="${test(p)?'part'+p.bit:''}" title="${num(p.id)} 号 · ${tag(p.bit)}"></i>`).join('')}</div>`
 return `<div class="evHint">每列代表同一件产品，橙色表示两张清单重合</div>
 <div class="evRows">${row('A',p=>p.A)}${row('B',p=>p.B)}${row('A∪B',p=>p.A||p.B)}</div>
 <div class="evKey">${keys.map((bit,i)=>`<span><i class="part${bit}"></i>${['仅 A','交集','仅 B','均无'][i]} ${regions[i]}</span>`).join('')}</div>
 <div class="evRange"><label for="joint">交集件数 k</label><input id="joint" type="range" min="0" max="5" value="${k}"><b>${k} 件</b></div>
 <div class="actions">${[0,2,5].map((v,i)=>`<button data-joint="${v}" class="${v===k?'on':''}">${['互斥','独立','包含'][i]} · ${v}</button>`).join('')}</div>
 ${values([['至少一项',pct((13-k)/20)],['恰好一项',pct((13-2*k)/20)],['两项均无',pct((7+k)/20)]])}
 <div class="evMath"></div>
 <p class="evNote">${k===0?'互斥但不对立。两张清单没有重叠，还剩 7 件都合格。':k===2?'交集概率 2/20 恰好等于 (8/20) × (5/20)，这时 A 与 B 独立。':k===5?'B 中的 5 件全部属于 A，并集就是 A。':`清单里重复了 ${k} 件。每多重合 1 件，返工概率就减少 5 个百分点。`}</p>`
}
function trace(mask,seed,n){
 const data=frequencies(seed,mask,n),last=data.at(-1),theory=count(mask)/20
 const x=i=>48+i/Math.max(1,n-1)*392
 const y=f=>188-163*f
 const line=data.map((p,i)=>i<100||i%Math.ceil(n/600)===0||i===n-1?x(i).toFixed(1)+','+y(p.f).toFixed(1):'').filter(Boolean).join(' ')
 return `<label class="evTarget">目标事件<select aria-label="目标事件">${ops.map(([v,t,label])=>`<option value="${v}" ${v===mask?'selected':''}>${t}　${label}</option>`).join('')}</select></label>
 <svg class="trace" viewBox="0 0 480 224" role="img" aria-label="理论概率与累计频率">
 ${[0,.5,1].map(p=>`<path d="M48 ${y(p)}H440" stroke="#c8cec4"/><text x="40" y="${y(p)+5}" text-anchor="end">${pct(p)}</text>`).join('')}
 <path d="M48 ${y(theory)}H440" stroke="#10634e" stroke-width="2" stroke-dasharray="6 3"/>
 <polyline points="${line}" stroke="#bc541b" stroke-width="1.8" fill="none"/><circle cx="${x(n-1)}" cy="${y(last.f)}" r="4" fill="#bc541b"/>
 <text x="44" y="211">1</text><text x="440" y="211" text-anchor="end">${n} 次</text></svg>
 ${values([['理论概率',pct(theory)],['累计频率',pct(last.f)],['命中 / 抽样',last.hits+' / '+n]])}
 <p class="evNote">本次抽到 ${num(last.id)} 号，${products()[last.id-1].bit&mask?'命中':'未命中'}目标事件。绿虚线是理论概率，橙线是累计频率。</p>`
}


const state={sample:7,mask:7,k:2,target:7,n:50,seed:2026}
const defaults={...state}
export function mountEvents(el,start,reading){
 let n=start,pending=n,linked=reading,timer
 const find=s=>el.querySelector(s)
 const stop=()=>{
   clearInterval(timer);timer=null
   const play=find('[data-act="play"]')
   if(play)play.textContent='播放'
 }
 function draw(){
   const canvas=find('.evCanvas')
   const old=canvas.querySelector('#joint')
   const focus=document.activeElement
   const box=document.createElement('div')
   box.innerHTML=n===1?samplePanel(state.sample):n===2?operations(state.mask):n===3?overlap(state.k):trace(state.target,state.seed,state.n)
   if(old&&box.querySelector('#joint')){
     old.value=state.k
     // Preserve the active thumb and its pointer capture throughout the drag.
     old.nextElementSibling.textContent=state.k+' 件'
     for(const sel of ['.evRows','.evKey','.actions','.values','.evNote'])canvas.querySelector(sel).replaceWith(box.querySelector(sel))
   }else canvas.replaceChildren(...box.childNodes)
   if(n===3)katex.render(String.raw`P(A\cup B)=\frac{8+5-${state.k}}{20}=\frac{${13-state.k}}{20}`,find('.evMath'),{displayMode:true})
   if(focus?.dataset){
     for(const key of ['mask','bit','id','joint']){
       if(key in focus.dataset)find(`[data-${key}="${focus.dataset[key]}"]`)?.focus({preventScroll:true})
     }
     if(focus.matches('.evTarget select'))find('.evTarget select')?.focus({preventScroll:true})
   }
   if(n===4){
     find('[data-act="step"]').disabled=state.n>=10000
     if(state.n>=10000)stop()
   }
 }
 function build(){
   stop()
   const big=el.classList.contains('big')
   el.innerHTML=`<div class="tools">${reading?`<div class="segments"><button data-act="follow" class="${linked?'on':''}">跟随正文</button><button data-act="free" class="${linked?'':'on'}">自由探索</button></div>`:'<small>随机事件 · 模拟质检</small>'}
   <button data-act="big">${big?close:expand}${big?'收起':'放大'}</button></div>
   <div class="panelTitle"><label class="labPicker"><span>当前实验</span><select aria-label="切换实验">
   ${eventLabs.map((l,i)=>`<option value="${i+1}" ${i+1===n?'selected':''}>${num(i+1)}　${l.title}</option>`).join('')}</select></label><button data-act="reset">重置</button></div>
   <div class="evCanvas"></div>
   ${n===4?`<div class="actions"><button data-act="play" class="on">播放</button><button data-act="step">单步 +1</button><button data-act="all">抽到 10 000 次</button><button data-act="again">从 1 开始</button></div><label>随机种子　<input type="number" min="1" max="99999" value="${state.seed}" id="evSeed"></label>`:''}
   <details class="evThink"><summary>想一想　${['一个编号能属于两个事件吗？','恰有一项与两项均无是同一事件吗？','互斥的两个事件一定独立吗？','为什么每次都要放回？'][n-1]}</summary>
   ${['能。07 和 08 同时属于 A 和 B。两个事件发生，并不意味着抽出了两件产品。','两者都含 9 件，但没有共同编号。概率相等不能推出事件相等。','若两个事件的概率都为正，互斥使交集概率为零，而概率乘积大于零，所以不独立。','放回使下一次抽取仍面向全部 20 件。在独立、等可能抽样的假设下，目标概率保持不变。'][n-1]}</details>
   <div class="panelFoot"><a href="${reading?'#eventlab/'+n:'#events/'+eventLabs[n-1].section}">${reading?'进入独立实验':'阅读相关讲解'} ↗</a><a href="#eventdoc/5">MATLAB 指导 ↗</a></div>`
   draw();el.scrollTop=0
 }
 function choose(i){
   if(!reading){location.hash='#eventlab/'+i;return}
   linked=false;n=i;build()
 }
 function zoom(){
   const big=el.classList.toggle('big')
   find('[data-act="big"]').innerHTML=big?close+'收起':expand+'放大'
 }
 const escape=e=>{if(e.key==='Escape'&&el.classList.contains('big'))zoom()}
 window.addEventListener('keydown',escape)
 el.onkeydown=e=>{
   if(e.target.hasAttribute('data-bit')&&['Enter',' '].includes(e.key)){
     e.preventDefault();state.mask^=+e.target.dataset.bit;draw()
   }
 }
 el.onchange=e=>{
   if(e.target.matches('.panelTitle select'))choose(+e.target.value)
   if(e.target.matches('.evTarget select')){state.target=+e.target.value;draw()}
   if(e.target.id==='evSeed'){
     if(!e.target.value||!e.target.validity.valid){e.target.value=state.seed;return}
     state.seed=+e.target.value;draw()
   }
 }
 el.oninput=e=>{if(e.target.id==='joint'){state.k=+e.target.value;draw()}}
 el.onclick=e=>{
   const btn=e.target.closest('button,[data-bit]')
   if(!btn)return
   const d=btn.dataset
   if('id' in d)state.sample=+d.id
   else if('bit' in d)state.mask^=+d.bit
   else if('mask' in d)state.mask=+d.mask
   else if('joint' in d)state.k=+d.joint
   else switch(d.act){
     case 'big':return zoom()
     case 'follow':linked=true;n=pending;return build()
     case 'free':linked=false;return build()
     case 'reset':
       for(const key of [['sample'],['mask'],['k'],['target','n','seed']][n-1])state[key]=defaults[key]
       return build()
     case 'step':stop();state.n=Math.min(10000,state.n+1);break
     case 'all':stop();state.n=10000;break
     case 'again':stop();state.n=1;break
     case 'play':
       if(timer)return stop()
       if(state.n===10000)state.n=1
       btn.textContent='暂停'
       timer=setInterval(()=>{state.n=Math.min(10000,state.n+(state.n<100?1:50));draw()},150)
       break
     default:return
   }
   draw()
 }
 build()
 return {choose,follow(i){pending=i;if(linked&&n!==i&&!el.classList.contains('big')){n=i;build()}},destroy(){stop();window.removeEventListener('keydown',escape)}}
}

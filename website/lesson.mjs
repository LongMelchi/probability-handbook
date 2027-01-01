import {readProgress,updateProgress,options} from './study.mjs'
import {num,files,scripts,topics} from './catalog.mjs'
import {arrow} from './art.mjs'

export function renderMath(node){
  renderMathInElement(node,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false},{left:'\\[',right:'\\]',display:true},{left:'\\(',right:'\\)',display:false}],throwOnError:false})
}
const docsLink=n=>`<a class="textlink" href="#doc/${n}">阅读《${files[n-1].slice(3,-3)}》 ↗</a>`
const downloads=()=>scripts.map(s=>`<a class="download" href="resources/matlab/${s}" download>↓　${s}</a>`).join('')
export const normalParts=[
 ['同一杯水，为什么读数不同？',7,String.raw`<p>设水温恒定在 25 ℃。传感器第一次显示 25.3 ℃，第二次却显示 24.8 ℃。如果允许读数上下偏离 0.5 ℃，下一次读数合格的机会有多大？</p>
 <p>先把不变的真值和随机的误差分开。用 $E$ 表示误差，$X$ 表示读数。一次读数是随机变量的一个观测值。</p>
 $$X=25+E$$
 <p>合格等价于 $24.5\le X\le25.5$，也等价于 $-0.5\le E\le0.5$。我们要计算的正是这个事件的概率。</p>
 <a href="#cases/temperature">查看测温案例 ↗</a>`],
 ['从样本中寻找形状',1,String.raw`<p>在实验面板点「播放」。每次取样都会在数轴上的某个小区间内增加一个计数。曲线是理论模型，柱子来自模拟样本。先比较 50 个和 1 000 个样本，再改变组距。</p>
 <p>若第 $j$ 组有 $n_j$ 个样本，组距为 $h$，则柱高为</p>
 $$\frac{n_j}{nh}.$$
 <p>这样，每根柱子的面积就是该组频率，所有柱子的面积之和为 1。固定分组时，大量独立抽样通常让频率更稳定，但不会保证每一步都更接近理论值。</p>
 <blockquote>钟形直方图提示我们可以尝试正态模型。有限的样本无法证明总体一定服从正态分布。</blockquote>`],
 ['用两个参数描述分布',2,String.raw`<p>若随机变量 $X$ 的密度为</p>
 $$f_X(x)=\frac{1}{\sigma\sqrt{2\pi}}\, e^{-\frac{(x-\mu)^2}{2\sigma^2}},$$
 <p>其中 $\mu\in\mathbb R$，$\sigma>0$，就记作 $X\sim N(\mu,\sigma^2)$。$\mu$ 是均值，$\sigma$ 是标准差，写在分布记号第二位的是方差。</p>
 <p>先只移动 $\mu$，再只改变 $\sigma$。前者移动对称轴，后者拉伸横向尺度，同时改变峰值，使总面积始终为 1。</p>
 <details><summary>想一想　密度可以大于 1 吗？</summary><p>取 $\sigma=0.2$，峰值约为 1.995。密度是单位长度上的概率强度，带有横轴单位的倒数。对区间积分后才得到概率。</p></details>${docsLink(1)}`],
 ['概率藏在面积里',3,String.raw`<p>把两个端点放在 $-1$ 和 $1$。对于标准正态分布，曲线与横轴围出的这块面积约为 68.27%。拖动端点，看看样本比例如何变化。</p>
 $$P(a\le X\le b)=\int_a^b f_X(x)\,dx$$
 <p>当端点重合时，面积变成零，密度仍然可以为正。因此连续型随机变量取某个指定值的概率为零，区间端点是否包含不影响结果。</p>
 <p id="cdf" data-lab="4">定义 $F(x)=P(X\le x)$。把左端点延伸到负无穷，就得到了分布函数。移动竖线，对照上图的阴影和下图的纵坐标。</p>
 $$P(a\le X\le b)=F(b)-F(a)$$
 <button class="textlink" data-switch="4">切换到密度与分布函数联动 →</button>`],
 ['为什么可以标准化？',5,String.raw`<p>对 $X\sim N(\mu,\sigma^2)$，先减去中心，再除以标准差。变换后的量表示原值距离均值多少个标准差。</p>
 $$Z=\frac{X-\mu}{\sigma}$$
 <p>令 $t=\mu+\sigma u$，则 $dt=\sigma\,du$。将它代入分布函数的积分中，$\sigma$ 与密度分母中的尺度因子抵消。</p>
 $$\begin{aligned}
 P(X\le x)&=\int_{-\infty}^x f_X(t)\,dt\\
 &=\int_{-\infty}^{(x-\mu)/\sigma}\frac{e^{-u^2/2}}{\sqrt{2\pi}}\,du\\
 &=\Phi\!\left(\frac{x-\mu}{\sigma}\right).
 \end{aligned}$$
 <p>因此 $Z\sim N(0,1)$。两幅图的横轴单位与密度高度不同，同一事件的面积完全相等。归一化系数、期望和方差的完整证明见下文。</p>${docsLink(2)}`],
 ['回到测温问题',7,String.raw`<p>现在假设重复测量的误差独立同分布，且 $E\sim N(0,0.5^2)$，单位为 ℃。用 $0.5$ 除误差区间的两个端点，得到标准区间 $[-1,1]$。</p>
 $$\begin{aligned}P(|E|\le 0.5)&=\Phi(1)-\Phi(-1)\\ &\approx0.682689.\end{aligned}$$
 <p>于是读数超限的概率约为 <strong>31.73%</strong>。固定容差，分别改变系统偏差与标准差，观察中心偏移和波动增大怎样影响结果。</p>
 <p>若把误差换成电压噪声，计算仍然是求一个区间以外的面积。只要阈值与标准差之比相同且均值为零，概率就相同。</p>
 <a href="#cases/noise">比较噪声幅值 ↗</a>　${docsLink(4)}`],
 ['考研专题 · 对称与分位数',6,String.raw`<p>已知 $X\sim N(10,4)$，求 $P(8\le X\le 12)$。先确认标准差是 $2$，再查标准正态分布表。</p>
 $$P(-1\le Z\le1)=2\Phi(1)-1.$$
 <p>利用对称性 $\Phi(-z)=1-\Phi(z)$，查得 $\Phi(1)\approx0.84134$。用实验依次比较 $1\sigma$、$2\sigma$、$3\sigma$ 的覆盖率。三倍标准差内约有 99.73%，两侧合计约 0.27%，仅上侧约 0.135%。</p>
 <details><summary>反向思考　中间 95% 的读数落在哪里？</summary><p>两端各留 0.025，查 $\Phi(z)=0.975$ 得 $z\approx1.96$。代回原尺度 $10\pm1.96\times2$，区间约为 $[6.08,13.92]$。</p></details>${docsLink(3)}`],
 ['用 MATLAB 复现',1,String.raw`<p>下载下面的脚本，在 MATLAB 中分别运行。观察小样本与大样本的直方图，计算区间面积，再核对测温超限频率。</p>
 ${downloads()}<p>对比前请先核对单位和参数。网页与 MATLAB 可能产生不同的随机序列。以理论概率和反复试验的趋势为比较依据。</p>${docsLink(5)}`],
 ['从一个分布通向统计推断',5,String.raw`<p>回看本节，用密度描述局部，用分布函数描述累计概率，用标准化对齐不同的尺度。</p>
 <p>大数定律解释样本频率为何趋于概率。中心极限定理研究适当条件下标准化的和如何趋近正态分布。参数估计进一步追问，当 $\mu$ 和 $\sigma$ 未知时，如何从观测中估计它们？</p>
 <a href="#distlinks">下一知识点 · 常见概率分布之间的联系 ↗</a>　${docsLink(6)}　<a href="#map/2.2.8">打开知识地图 ↗</a>`]
]
export const modules=['问题引入','实验观察','数学建模','交互探索','原理推导','应用分析','考研专题','MATLAB 实验','知识关联']

export function lessonPage(topic,parts,index){
 const section=index.parts.find(p=>p.id===topic.section)
 const point=topic.point?index.byId.get(topic.point):topic
 const back='#book/'+(topic.point||topic.section)
 const pos=topics.indexOf(topic),prev=topics[pos-1],next=topics[pos+1]
 const prerequisites=point.pre.map(id=>{
   const p=index.byId.get(id)
   return `<a href="${p.url}">${p.title}</a>`
 })
 const toc=parts.map(([title],i)=>`<a href="${topic.url}/${i+1}"><small>${num(i+1)}　${modules[i]}</small><span>${title}</span></a>`).join('')
 const body=parts.map(([title,lab,html],i)=>`<section id="part${i+1}" data-lab="${lab}"><h2><b>${num(i+1)}</b>${title}</h2>${html}</section>`).join('')
 return `<div class="wrap lesson">
 <div class="lessonBar"><div class="trail"><a href="${back}">知识手册</a>　/　${section.id} ${section.title}</div>
 ${topic.point?`<div class="lessonTools"><a href="#map/${topic.point}">知识地图 ↗</a>
 <label>学习状态<select aria-label="学习状态">${options(readProgress(index.byId).marks[topic.point]||0)}</select></label>
 <small role="status"></small></div>`:''}</div>
 <div class="reading"><article><h1 class="${topic.title.length>6?'longHeading':''}">${topic.title}</h1>
 <div class="lessonGuide"><small>${topic.point||topic.section}　·　${point.level||"综合课"}</small><p>${point.goal}</p>
 ${prerequisites.length?`<div>前置知识　${prerequisites.join(' · ')}</div>`:''}</div>
 <details class="toc"><summary>本节目录 · ${num(parts.length)}</summary>${toc}</details>
 ${body}
 <div class="pager">
 ${prev?`<a href="${prev.url}">← ${prev.title}</a>`:''}
 <a href="${back}">返回目录</a>
 ${next?`<a href="${next.url}">${next.title} →</a>`:`<a href="#map/${topic.point}">知识地图 →</a>`}
 </div></article><div class="lessonDock"><button class="dockSwitch" aria-controls="lessonLab" aria-expanded="false">展开随堂实验 ↑</button><aside id="lessonLab"></aside></div></div></div>`
}
export function bindLesson(id,mount,start,index,topic){
 const state=document.querySelector('.lessonTools select')
 if(state)state.onchange=()=>{
   const data=updateProgress(index.byId,topic.point,+state.value)
   document.querySelector('.lessonTools small').textContent=data.saved?'已存至本机':'未能保存'
 }
 const dock=document.querySelector('.dockSwitch')
 const setDock=open=>{
   dock.setAttribute('aria-expanded',open)
   dock.textContent=open?'收起随堂实验 ↓':'展开随堂实验 ↑'
 }
 dock.onclick=()=>setDock(dock.getAttribute('aria-expanded')!=='true')
 const parts=[...document.querySelectorAll('article section')]
 const anchors=[...document.querySelectorAll('article [data-lab]')]
 const lab=mount(document.querySelector('aside'),start,true)
 const follow=()=>{
   const end=scrollY+innerHeight>=document.documentElement.scrollHeight-2
   const readLine=Math.min(innerHeight*.35,270)
   const active=end?parts.at(-1):anchors.filter(el=>el.getBoundingClientRect().top<readLine).at(-1)||parts[0]
   lab.follow(+active.dataset.lab)
 }
 function jump(n){
   document.querySelector('.toc').open=false
   parts[n-1]?.scrollIntoView()
   follow()
 }
 document.querySelector('.toc').onclick=e=>{
   const a=e.target.closest('a')
   if(a){e.preventDefault();history.replaceState(null,'',a.hash);jump(+a.hash.split('/')[1])}
 }
 document.querySelectorAll('[data-switch]').forEach(btn=>btn.onclick=()=>{setDock(true);lab.choose(+btn.dataset.switch)})
 if(id)jump(id)
 window.addEventListener('scroll',follow)
 document.fonts.ready.then(()=>{if(parts[0].isConnected){if(id)jump(id);else follow()}})
 return ()=>{window.removeEventListener('scroll',follow);lab.destroy()}
}
export function casePage(key){
 const noise=key==='noise'
 const copy=noise?String.raw`<p>只看一个采样时刻。假设电压噪声 $V\sim N(0,2^2)$，单位为 mV。幅值大于 4 mV 的概率是多少？</p>
 <h2>把电压换成标准差</h2><p>先把双侧事件写成中间区间的补集，再将两个端点同时除以 2。</p>
 $$P(|V|>4)=1-[\Phi(2)-\Phi(-2)]\approx4.55\%.$$
 <p>这里只使用一个时刻的边缘分布，不需要假设不同时刻独立。把覆盖范围切到两个标准差，即可看见中间约 95.45% 的面积。</p>`:
 String.raw`<p>假设真实温度为 25 ℃，读数 $X=25+E$。误差 $E\sim N(0,0.5^2)$，两次测量之间相互独立。把允许误差定为 0.5 ℃。</p>
 <h2>读数超限对应两侧尾部</h2>
 $$P(|E|>0.5)=2[1-\Phi(1)]\approx31.73\%.$$
 <p>将标准差减半，容差就从一个标准差变成两个，超限概率降为约 4.55%。如果误差均值偏离零，两侧尾部不再相等，应分别计算。</p>`
 return `<article class="wrap single"><a href="#cases">← 工程案例</a><h1>${noise?'高斯噪声的幅值':'温度传感器的测量误差'}</h1>
 <small>仿真模型 · 正态分布</small>${copy}<a class="primary" href="#lab/${noise?6:7}">进入实验 ${arrow}</a>　<a href="#normal/${noise?5:6}">回到数学讲解 ↗</a></article>`
}
export async function readDoc(n,topic,parts){
 const {folder,url,title:name,doc:page}=topic
 const origin=parts.findIndex(([,,body])=>body.includes(`href="${page}${n}"`))
 const back=origin<0?url:url+'/'+(origin+1)
 const file=files[n-1]
 if(!file)return '<a href="#book">返回手册</a>'
 const res=await fetch(folder+file)
 if(!res.ok)return '<p class="wrap">资料未找到。<a href="#book">返回手册</a></p>'
 // Protect TeX delimiters from Markdown escapes and emphasis.
 const math=[]
 const source=(await res.text()).replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+\$/g,s=>'MATHPLACE'+(math.push(s)-1)+'END')
 const holder=document.createElement('div')
 holder.innerHTML=marked.parse(source).replace(/MATHPLACE(\d+)END/g,(_,i)=>math[i].replaceAll('&','&amp;').replaceAll('<','&lt;'))
 if(url==='#features'){
   for(const table of holder.querySelectorAll('table')){
     table.classList.add('momentTable')
     const headers=table.tHead.rows[0].cells
     for(const row of table.tBodies[0].rows){
       for(const cell of row.cells)cell.dataset.label=headers[cell.cellIndex].textContent
     }
   }
 }
 for(const el of holder.querySelectorAll('img, a')){
   const attr=el.matches('img')?'src':'href'
   const path=decodeURIComponent(el.getAttribute(attr)).replace(/^\.\//,'')
   const i=files.indexOf(path)
   if(i>=0)el.href=page+(i+1)
   else if(/^(matlab|images)\//.test(path))el.setAttribute(attr,folder+path)
   if(path.startsWith('matlab/') && el.matches('a'))el.setAttribute('download','')
 }
 return `<article class="wrap single doc"><div class="pager"><a href="${back}">← 返回${name}</a><a download href="${folder}${file}">下载 Markdown ↓</a></div>
 ${holder.innerHTML}<div class="pager">${n>1?`<a href="${page}${n-1}">上一篇</a>`:''}<a href="#book/resources-${url.slice(1)}">全部资料</a>${n<files.length?`<a href="${page}${n+1}">下一篇</a>`:''}</div></article>`
}

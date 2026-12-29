import {cdf,pdf} from './math.mjs'
import {uniform,running} from './convergence-lab.mjs'

const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const clamp=p=>Math.min(1,Math.max(0,p))
export const jitter=n=>{
 let s=0
 return uniform(n).map(u=>s+=6*u-3)
}

// Same underlying uniforms for all three populations, including each batch prefix.
const cache=new Map()
export function batch(n,kind){
 const key=n+':'+kind
 if(cache.has(key))return cache.get(key)
 let seed=41
 const xs=seq(5000,()=>{
  let t=0
  for(let i=0;i<n;i++){
   seed=(1664525*seed+1013904223)>>>0
   const u=(seed+.5)/4294967296
   t+=kind===0?Math.sqrt(3)*(2*u-1):kind===1?-Math.log(u)-1:Number(u<.02)
  }
  return kind===2?(t-.02*n)/Math.sqrt(.0196*n):t/Math.sqrt(n)
 })
 if(cache.size>=8)cache.delete(cache.keys().next().value)
 cache.set(key,xs)
 return xs
}

// Symmetry and convex recursion avoid the cancellation of alternating powers.
export function uniformTail(n,z){
 const x=n/2-z*Math.sqrt(n/12)
 const a=seq(n+1,i=>Number(x>=i))
 for(let k=1;k<=n;k++)for(let i=0;i<=n-k;i++){
  const t=clamp((x-i)/k)
  a[i]=t*a[i]+(1-t)*a[i+1]
 }
 return a[0]
}

// Scale from the mode so long batches do not start with an underflowed mass.
function masses(n,p,poisson=false){
 const m=Math.floor(poisson?n*p:(n+1)*p)
 const last=poisson?Math.max(n,Math.ceil(n*p+14*Math.sqrt(n*p+1)+50)):n
 const a=Array(last+1).fill(0)
 if(p===0||(!poisson&&p===1)){
  a[p===0?0:n]=1
  return a
 }
 a[m]=1
 const ratio=k=>poisson?n*p/k:(n-k+1)*p/(k*(1-p))
 for(let k=m;k>0;k--)a[k-1]=a[k]/ratio(k)
 for(let k=m+1;k<=last;k++)a[k]=a[k-1]*ratio(k)
 const total=sum(a)
 return a.map(v=>v/total)
}
export const rateCut=(n,r)=>Math.ceil(n*r/100)
export function packet(n,p,k,h=Infinity){
 const mu=n*p,sd=Math.sqrt(mu*(1-p))
 const range=a=>k>h?0:clamp(sum(a.slice(Math.max(0,k),Math.max(0,h+1))))
 const exact=range(masses(n,p)),poisson=range(masses(n,p,true))
 const approx=d=>{
  if(!sd)return null
  if(k>n||h<0||k>h)return 0
  if(k<=0&&h===Infinity)return 1
  const l=(k-d-mu)/sd,r=(h+d-mu)/sd
  return clamp(l>0?cdf(-l)-cdf(-r):cdf(r)-cdf(l))
 }
 return {exact,poisson,raw:approx(0),adjusted:approx(.5),mu,sd}
}
export function energy(n,b){
 const x=(b-8*n)/2
 if(x<=0)return 1
 // Evaluate the largest included Poisson term on a log scale.
 const m=Math.min(n-1,Math.floor(x))
 let log=-x
 for(let k=1;k<=m;k++)log+=Math.log(x/k)
 let v=1,s=1
 for(let k=m;k>0;k--)s+=v*=k/x
 v=1
 for(let k=m+1;k<n;k++)s+=v*=x/k
 return clamp(Math.exp(log)*s)
}
export function quantile(risk){
 let lo=0,hi=8
 for(let i=0;i<54;i++){
  const x=(lo+hi)/2
  if(cdf(-x)>risk)lo=x
  else hi=x
 }
 return hi
}
export function trials(e,risk){
 for(let n=1;n<=400;n++)if(energy(n,(10+e)*n)<=risk)return n
 return null
}
export const meanVariance=(n,shared)=>4/n+Number(shared)
export function modelRisk(n,kind,z){
 if(kind===0)return uniformTail(n,z)
 if(kind===1)return energy(n,10*n+2*z*Math.sqrt(n))
 const k=Math.floor(.02*n+z*Math.sqrt(.0196*n)+1e-12)+1
 return packet(n,.02,k).exact
}

const fmt=x=>Number(x.toFixed(5))
const pct=x=>x==null?'不适用':x<1e-7?'&lt;0.00001%':fmt(100*x)+'%'
const exactPct=x=>x===0?'0%':pct(x)
const verdict=x=>x<=.05?'通过':'不通过'
const names=['均匀','右偏','偶发']
const nField=['n','批长',1,400],packField=['n','包数',1,1000],pField=['p','丢包率 %',0,100]
const zField=['z','门槛 ×0.1',0,30]
const seedField=['seed','种子',1,99]
const riskField=['r','风险 %',1,20]
const at=(xs,t)=>xs.filter(x=>x>t+1e-12).length

export function cltModels({toggle,table,outcome,svg,line,label,green,orange}){
 const rectJitter=()=>frame('单周期密度 · 1/6 每微秒',-3,3,rect(27,66,310,97,green))
 const labs=(...ls)=>[(q,i)=>ls[i-1][2](q),ls.map(l=>l[0]),ls.map(l=>l[1])]
 const modes=(q,...a)=>toggle(q,'mode',a)
 const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${Math.max(0,h)}" fill="${c}"/>`
 const path=(p,c)=>`<polyline points="${p.join(' ')}" stroke="${c}" stroke-width="2" fill="none"/>`
 function frame(title,lo,hi,body){
  return svg(label(182,19,title)+line(27,163,337,163,'#8da89a')+body+
    label(32,184,lo)+label(332,184,hi),title,192)
 }
 function series(title,xs,target){
  const min=Math.min(target,...xs),max=Math.max(target,...xs)
  const y=v=>150-109*(v-min)/(max-min||1)
  const points=xs.map((v,i)=>[27+310*i/Math.max(1,xs.length-1),y(v)])
  return frame(title,1,xs.length,line(27,y(target),337,y(target),orange)+path(points,green)+
   `<circle cx="${points.at(-1)[0]}" cy="${points.at(-1)[1]}" r="4" fill="${green}"/>`+
   label(180,36,'范围 '+fmt(min)+' 至 '+fmt(max)))
 }
 // All bins use standardized coordinates. Only the tick labels change between views.
 function hist(title,xs,cut=Infinity,unit=z=>z,normal=false){
  const bars=seq(32,()=>[0,0])
  for(const z of xs)bars[Math.min(31,Math.max(0,Math.floor((z+4)*4)))][Number(z>cut+1e-12)]++
  const scale=121/Math.max(normal ? .1*xs.length:0,...bars.map(sum))
  let body=bars.map(([a,b],i)=>rect(27+i*9.6875,163-a*scale,8,a*scale,green)+rect(27+i*9.6875,163-(a+b)*scale,8,b*scale,orange)).join('')
  if(normal)body+=path(seq(161,i=>[27+310*i/160,163-pdf(i/20-4)*xs.length*.25*scale]),'#986236')
  return frame(title,fmt(unit(-4)),fmt(unit(4)),body+label(182,184,fmt(unit(0))))
 }
 function countPlot(n,p,k,h=Infinity,edge=k-.5,overlay=true,empirical=null){
  const {mu,sd}=packet(n,p,k,h)
  const a=empirical||masses(n,p)
  const first=Math.max(0,Math.floor(mu-3.6*sd)),last=Math.min(n,Math.max(first+1,Math.ceil(mu+3.6*sd)))
  const w=310/(last-first+1),x=v=>27+w*(v-first+.5)
  const peak=Math.max(...a,overlay&&sd?pdf(0)/sd:0),y=v=>163-116*v/peak
  let body=''
  for(let i=first;i<=last;i++)body+=rect(x(i)-w*.46,y(a[i]),w*.92,163-y(a[i]),i>=k&&i<=h?orange:green)
  if(overlay&&sd){
   body+=path(seq(201,i=>[27+i*310/200,y(pdf(first-.5+i*310/200/w,mu,sd))]),'#64452d')
   for(const v of [edge,h+.5])if(x(v)>=27&&x(v)<=337)body+=line(x(v),34,x(v),163,'#842c12')
  }
  return frame(empirical?'5000 批频率 · 横轴丢包数':'二项概率 · 橙柱为所选事件',first,last,body)
 }
 const compare=(p,decision=false)=>table(['算法','尾概率',decision?'验收':'差 / 百分点'],[
  ['二项',p.exact],['直接正态',p.raw],['修正正态',p.adjusted],['泊松',p.poisson]
 ].map(([s,v],i)=>[s,i===0?exactPct(v):pct(v),v==null?'—':decision?verdict(v):fmt(100*(v-p.exact))]))
 const results=(p)=>table(['二项精确','直接正态','修正正态'],[[exactPct(p.exact),pct(p.raw),pct(p.adjusted)]])
 const tails=(n,kind,z)=>table(['模型','精确右尾','模拟频率'],[
  [names[kind],exactPct(modelRisk(n,kind,z)),exactPct(at(batch(n,kind),z)/5000)]])
 return {
  clockscale:labs(
   [{n:12},[nField],q=>{
    const xs=jitter(q.n),s=xs.at(-1)
    return series('累计偏差 μs · 横轴周期',xs,0)+outcome(q.n+' 周期 · 累计 '+fmt(s)+' μs','本周期偏差 '+fmt(s-(xs.at(-2)||0))+' μs，平均偏差 '+fmt(s/q.n)+' μs。种子 41。')
   }],
   [{n:12,mode:0},[nField],q=>{
    const sd=Math.sqrt(3*q.n)/(q.mode?q.n:1)
    return modes(q,'总误差','平均误差')+hist('5000 批 · 误差 μs',batch(q.n,0),Infinity,z=>z*sd)+
      table(['周期','总量 σ','均值 σ'],[...new Set([12,48,q.n])].map(n=>[n,fmt(Math.sqrt(3*n)),fmt(Math.sqrt(3/n))]))+
      outcome(q.n+' 周期 · 标准差 '+fmt(sd)+' μs','横轴保留中心左右各 4 个标准差，请比较刻度。')
   }],
   [{n:12,a:12,mode:0},[nField,['a','累计门槛 μs',0,36]],q=>{
    const z=q.a/Math.sqrt(3*q.n),xs=batch(q.n,0)
    const unit=v=>v*[Math.sqrt(3*q.n),Math.sqrt(3/q.n),1][q.mode]
    return modes(q,'总误差','平均误差','标准化')+hist(['总误差 μs','平均误差 μs','标准化误差 Z'][q.mode],xs,z,unit)+
     outcome('超过 '+fmt(unit(z))+(q.mode===2?'':' μs')+' · '+at(xs,z)+' / 5000 批','周期 '+q.n+'，总量门槛 '+q.a+' μs，均值门槛 '+fmt(q.a/q.n)+' μs，Z 门槛 '+fmt(z)+'。')
   }]
  ),
  iidclt:labs(
   [{n:12},[nField],q=>hist('标准化和 · 棕线为标准正态',batch(q.n,0),Infinity,z=>z,true)+
    outcome(q.n+' 个周期一批 · 5000 批','单周期 J 始终均匀分布于 [−3, 3] μs。比较 1、2、12、48 个周期。')+rectJitter()],
   [{n:12,z:20},[nField,zField],q=>{
    const z=q.z/10
    return hist('标准化和 · 橙色为迟到批次',batch(q.n,0),z,x=>x,true)+tails(q.n,0,z)+
     outcome('晚于 '+fmt(z*Math.sqrt(3*q.n))+' μs · 正态近似 '+pct(cdf(-z)),'每批 '+q.n+' 周期，Z > '+z+'。均匀和递推给出模型精确值。')
   }],
   [{n:12,mode:0},[nField],q=>{
    const u=uniform(q.n+1),xs=q.mode?u.slice(1).map(v=>6*(v-u[0])):jitter(q.n)
    return modes(q,'独立周期','时间戳差')+series('累计误差 μs · 横轴周期',xs,0)+
      table(['误差来源','单周期方差','累计方差'],[['独立周期',3,3*q.n],['时间戳差',6,6]])+
      outcome(q.n+' 周期 · 累计 '+fmt(xs.at(-1))+' μs',q.mode?'共用中间端点，求和后只剩末端减起点。':'各周期独立，方差按周期数相加。')
   }]
  ),
  packetclt:labs(
   [{n:100,p:10},[packField,pField],q=>{
    const n=q.n,p=q.p/100,a=Array(n+1).fill(0)
    let seed=41,first=''
    for(let i=0;i<5000;i++){
     let k=0
     for(let j=0;j<n;j++){
      seed=(1664525*seed+1013904223)>>>0
      const b=Number((seed+.5)/4294967296<p)
      if(!i&&j<16)first+=b
      k+=b
     }
     a[k]++
    }
    return countPlot(n,p,Infinity,Infinity,0,false,a.map(v=>v/5000))+
     outcome(n+' 包 · 期望 '+fmt(n*p)+'，标准差 '+fmt(Math.sqrt(n*p*(1-p))),'首批前 '+first.length+' 包（1 为丢包） '+first+'。显示中心附近的计数。')
   }],
   [{n:100,r:15},[packField,['r','比例门槛 %',1,100]],q=>{
    const k=rateCut(q.n,q.r),a=packet(q.n,.1,k)
    return countPlot(q.n,.1,k,Infinity,k-.5,false)+outcome('丢包率 ≥ '+q.r+'% ⇔ K ≥ '+k,q.n+' 个包，门槛 '+fmt(q.n*q.r/100)+' 向上取整，二项概率 '+exactPct(a.exact)+'。')
   }],
   [{k:15},[['k','至少丢包',1,30]],q=>{
    const a=packet(100,.1,q.k)
    return countPlot(100,.1,q.k,Infinity,q.k)+outcome('至少 '+q.k+' 包 · 二项 '+pct(a.exact),'棕线是正态密度。直接从 '+q.k+' 积分，得 '+pct(a.raw)+'。竖线经过第一根选中柱的中心。')
   }]
  ),
  halfstep:labs(
   [{k:15,mode:0},[['k','丢包数',6,19]],q=>{
    const k=q.k+q.mode,a=packet(100,.1,k)
    return modes(q,'至少','超过')+countPlot(100,.1,k)+results(a)+outcome('K ≥ '+k+' · 从 '+(k-.5)+' 起积分','100 包，丢包率 10%。棕色竖线落在入选柱的左边界。')
   }],
   [{a:12,b:15,mode:0},[['a','左端',0,20],['b','右端 / 单点',0,20]],q=>{
    const a=q.mode?q.b:q.a,b=q.b,head=modes(q,'闭区间','恰好')
    if(a>b)return head+outcome('左端不能超过右端','请调小左端或调大右端。')
    const p=packet(100,.1,a,b)
    return head+countPlot(100,.1,a,b)+outcome('['+(a-.5)+', '+(b+.5)+'] · 修正 '+pct(p.adjusted),'二项精确值 '+pct(p.exact)+'。整数 '+a+' 到 '+b+' 共 '+(b-a+1)+' 根柱。')
   }],
   [{p:2,k:5},[pField,['k','至少丢包',1,30]],q=>{
    const a=packet(100,q.p/100,q.k)
    return countPlot(100,q.p/100,q.k)+results(a)+outcome(q.p+'% 丢包率 · 至少 '+q.k+' 包',a.sd?'半格修正调整边界，不能消除偏斜。':'方差为零，无法标准化。')
   }]
  ),
  rareloss:labs(
   [{n:100},[['n','包数',2,1000]],q=>{
    const a=packet(q.n,2/q.n,5)
    return countPlot(q.n,2/q.n,5,Infinity,0,false)+
     outcome(q.n+' 包 · 至少丢 5 包 '+exactPct(a.exact),'p = '+pct(2/q.n)+'，固定期望 2。泊松右尾 '+pct(a.poisson)+'。')
   }],
   [{n:100,k:0},[['n','包数',2,1000],['k','恰好丢包',0,12]],q=>{
    const a=packet(q.n,2/q.n,q.k,q.k)
    return table(['包数','二项','泊松'],[...new Set([q.n,20,100,1000])].map(n=>{
     const p=packet(n,2/n,q.k,q.k)
     return [n,exactPct(p.exact),pct(p.poisson)]
    }))+outcome(q.n+' 包 · 恰好丢 '+q.k+' 包 '+exactPct(a.exact),'各行保持 np = 2。泊松值按 e⁻² 2ᵏ/k! 计算。')
   }],
   [{n:1000,mode:0},[['n','包数',2,1000]],q=>{
    const p=q.mode?2/q.n:.02,a=packet(q.n,p,5)
    return modes(q,'固定 2%','固定均值 2')+table(['模型','至少丢 5 包'],[['二项',exactPct(a.exact)],['泊松 λ = 2',pct(packet(100,.02,5).poisson)],['泊松 λ = np',pct(a.poisson)]])+
     outcome(q.n+' 包 · 期望丢失 '+fmt(a.mu)+' 个','当前丢包率 '+pct(p)+'。固定概率时，期望会随批量增长。')
   }]
  ),
  losschoice:labs(
   [{mode:0},[],q=>modes(q,'先预测','我选通过','我选不通过')+
    (q.mode?compare(packet(100,.02,5),true)+outcome(q.mode===2?'判断正确':'再检查尾部','精确风险略大于 5%，正态近似使验收结论翻转。'):
    outcome('4 个名额够用吗？','独立发送 100 包，单包丢失率 2%。至少丢 5 包就溢出。允许的风险上限为 5%。'))],
   [{mode:0},[],q=>{
    const [p,k]=q.mode?[.1,15]:[.02,5]
    return modes(q,'稀有丢包','常见丢包')+compare(packet(100,p,k))+
     outcome('100 包 · p = '+pct(p)+' · K ≥ '+k,'差值为近似减精确。'+(q.mode?'修正正态更接近精确值。':'泊松近似更接近精确值。'))
   }],
   [{c:4},[['c','补发名额',0,12]],q=>{
    const risk=c=>packet(100,.02,c+1).exact
    return table(['名额','溢出概率','验收'],[q.c-1,q.c,q.c+1].filter(c=>c>=0).map(c=>[c,pct(risk(c)),verdict(risk(c))]))+
     outcome(q.c+' 个名额 · '+verdict(risk(q.c)),'100 包，丢包率 2%。至少丢 '+(q.c+1)+' 包才溢出，要求概率不超过 5%。')
   }]
  ),
  energyplan:labs(
   [{r:5,n:100},[riskField,nField],q=>{
    const z=quantile(q.r/100),b=10*q.n+2*Math.sqrt(q.n)*z
    return table(['任务数','期望 mJ','标准差 mJ'],[[q.n,10*q.n,fmt(2*Math.sqrt(q.n))]])+
     outcome('正态候选预算 '+Math.ceil(b)+' mJ','单侧风险 '+q.r+'%，分位点 '+fmt(z)+'。取整前为 '+fmt(b)+' mJ，需复核模型风险。')
   }],
   [{b:1034},[['b','预算 mJ',1000,1060]],q=>{
    const risk=b=>energy(100,b)
    return table(['预算 mJ','模型风险','验收'],[q.b-1,q.b,q.b+1].map(b=>[b,pct(risk(b)),verdict(risk(b))]))+
     outcome(q.b+' mJ · '+verdict(risk(q.b)),'100 次任务，风险上限 5%。先按未舍入概率判断，再显示百分数。')
   }],
   [{e:5,r:5},[['e','容差 ×0.1 mJ',3,12],riskField],q=>{
    const e=q.e/10,r=q.r/100,n=trials(e,r),b=Math.ceil((2*quantile(r)/e)**2)
    return table(['次数','精确风险','判定'],[...new Set([b,n-1,n])].filter(i=>i>0).map(i=>{
     const p=energy(i,(10+e)*i)
     return [i,pct(p),p<=r?'通过':'不通过']
    }))+outcome('正态建议 '+b+' 次 · 首次达标 '+n+' 次','平均能耗超过 '+fmt(10+e)+' mJ 的概率应不高于 '+q.r+'%。从 1 次起逐个枚举。')
   }]
  ),
  meanlimit:labs(
   [{n:100,seed:41},[nField,seedField],q=>{
    const y=running(uniform(q.n,q.seed).map(v=>8-2*Math.log(v)))
    return series('累计均值 mJ · 横轴任务数',y,10)+outcome(q.n+' 次 · 平均 '+fmt(y.at(-1))+' mJ','橙线为期望 10 mJ。种子 '+q.seed+'，单条路径可能反弹。')
   }],
   [{n:100,mode:0},[nField],q=>{
    const sd=q.mode===2?1:2/Math.sqrt(q.n),mu=q.mode?0:10
    return modes(q,'均值','偏差','标准化')+hist(['均值 mJ','偏差 mJ','标准化 Z'][q.mode],batch(q.n,1),Infinity,z=>mu+sd*z,q.mode===2)+
     outcome(q.n+' 次一批 · 标准差 '+fmt(sd)+(q.mode===2?'':' mJ'),'5000 批记录保持不变。比较横轴刻度，中心为 '+mu+'。')
   }],
   [{n:100},[nField],q=>{
    const sd=2/Math.sqrt(q.n)
    return table(['上侧容差','数值 mJ','精确风险'],[['固定',.5,pct(energy(q.n,10.5*q.n))],['一个标准误',fmt(sd),pct(energy(q.n,10*q.n+2*Math.sqrt(q.n)))]])+
     outcome(q.n+' 次 · 标准误 '+fmt(sd)+' mJ','对比 16 次和 100 次。移动门槛的上侧风险趋向 '+pct(cdf(-1))+'。')
   }]
  ),
  sumshapes:labs(
   [{n:100,mode:0},[nField],q=>modes(q,...names)+hist('标准化总能耗 · 棕线为标准正态',batch(q.n,q.mode),Infinity,z=>z,true)+
     outcome(names[q.mode]+'总体 · 每批 '+q.n+' 次','各模型单次均值 10 mJ，标准差 2 mJ。每个直方图统计 5000 批，两端柱包含范围外的观测。')],
   [{n:100,z:20},[nField,zField],q=>{
    const z=q.z/10
    return table(['总体','精确风险','模拟频率'],names.map((name,i)=>[name,exactPct(modelRisk(q.n,i,z)),exactPct(at(batch(q.n,i),z)/5000)]))+
     outcome(q.n+' 次 · Z > '+z+' · 正态 '+pct(cdf(-z)),'均值和方差相同，尾部仍可能相差很大。离散模型严格排除等于门槛的批次。')
   }],
   [{n:100,mode:0},[nField],q=>{
    const bar=modes(q,'独立','共同偏移','重尾')
    if(q.mode===2){
     const x=uniform(q.n).map(u=>u**(-2/3)),ys=running(x),sorted=x.sort((a,b)=>a-b)
     return bar+series('等待均值 s · 横轴次数',ys,3)+outcome(q.n+' 次 · 中位数 '+fmt(sorted[Math.ceil(q.n/2)-1])+' s','样本 90% 分位数 '+fmt(sorted[Math.ceil(.9*q.n)-1])+' s。尾指数 1.5，方差无限，停用标准化。')
    }
    return bar+table(['任务数','独立方差','共享时方差'],[...new Set([q.n,16,100])].map(n=>[n,fmt(meanVariance(n,false)),fmt(meanVariance(n,true))]))+
     outcome(q.n+' 次 · 均值方差 '+fmt(meanVariance(q.n,q.mode))+' mJ²',q.mode?'每批共用 ±1 mJ 偏移，增加次数也无法消去。':'独立时均值方差为 4/n。')
   }]
  )
 }
}

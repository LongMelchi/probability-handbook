import {uniform} from './convergence-lab.mjs'

const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const avg=xs=>sum(xs)/xs.length
const fmt=x=>Number(x.toFixed(4))
const pct=x=>x>0&&x<.000001?'&lt;0.0001%':fmt(100*x)+'%'
const areas=['全天全线','仅早高峰','仅枢纽站']
const headways=[3,5,6,10]
const weights=[[.1,.3,.15,.45],[.25,.75,0,0],[.4,0,.6,0]]
export const target=mode=>sum(weights[mode].map((w,i)=>w*headways[i]/2))
export function poll(mode,n,seed,paired=false){
 const u=uniform(2*n,seed),w=weights[mode]
 return seq(n,i=>{
  const j=paired?2*Math.floor(i/2):2*i
  let r=u[j],k=0
  while(k<3&&r>=w[k])r-=w[k++]
  return headways[k]*u[j+1]
 })
}
export const density=(xs,t)=>xs.every(x=>x>=0&&x<=t)?t**(-xs.length):0
export const windowRisk=(t,a,n)=>Math.max(0,Math.min(1,a/t))**n
export const rains=[[0,4,4,4,0,0],[0,2,6,2,2,0]]
export function describe(xs){
 const n=xs.length,mean=avg(xs),ordered=xs.slice().sort((a,b)=>a-b)
 const moments=c=>seq(4,j=>avg(xs.map(x=>(x-c)**(j+1))))
 const central=moments(mean),ss=sum(xs.map(x=>(x-mean)**2))
 return {mean,ss,variance:n>1?ss/(n-1):null,raw:moments(0),central,
  median:(ordered[Math.floor(n/2)]+ordered[Math.floor((n-1)/2)])/2,ordered}
}
export function ecdf(xs,x){
 const less=xs.filter(v=>v<x).length,equal=xs.filter(v=>v===x).length
 return {less,equal,le:less+equal,above:xs.length-less-equal}
}
export const logRain=n=>uniform(n).map(u=>u<.4?0:Math.ceil((u-.4)*8/.6))
export const peakCDF=x=>x<2?0:x<4? .2:x<6? .7:x<8? .9:1
export function extremes(x,n,shared=false){
 const f=peakCDF(x),k=shared?1:n
 return {max:f**k,min:1-(1-f)**k}
}
export function schedule(mode,byTrain=false){
 const a=mode?2:5,b=10-a,w=byTrain? .5:a/10
 const mean=(w*a+(1-w)*b)/2
 return {a,b,w,mean,variance:(w*a*a+(1-w)*b*b)/3-mean**2}
}
// With uniform time arrivals the position inside each interval is uniform too.
function wait(u,{a,b,w}){
 return u<w?a*(1-u/w):b*(1-u)/(1-w)
}
export function repeat(mode,n,seed){
 const scheme=schedule(mode)
 const u=uniform(5000*n,seed)
 const means=seq(5000,j=>{
  let s=0
  for(let i=0;i<n;i++)s+=wait(u[n*j+i],scheme)
  return s/n
 })
 return {sample:u.slice(0,n).map(v=>wait(v,scheme)),means}
}

const size=['n','每组人数',2,100],seed=['seed','抽样编号',1,99]
const intervals=['n','时段数',1,6],storms=['n','场次',1,50]
const limit=['x','阈值 mm',0,8],windowField=['a','上限 min',0,6]
const labels=['A 区','B 区']
const schedules=['每 5 分钟','2、8 交替']
const data=xs=>xs.map(x=>Number(x.toFixed(2))).join(' · ')
const values=(xs,name="")=>'<details><summary>查看'+name+'原始记录（分钟）</summary><small>显示至小数点后两位，统计量按未舍入记录计算。</small><p>'+data(xs)+'</p></details>'

export function samplingModels({toggle,table,outcome,svg,line,label,green,orange}){
 const labs=(...ls)=>[(q,i)=>ls[i-1][2](q),ls.map(l=>l[0]),ls.map(l=>l[1])]
 const modes=(q,...names)=>toggle(q,'mode',names)
 const again=q=>`<div class="actions"><button data-series="seed:${q.seed%99+1}">再抽一次 ↻</button></div>`
 const bar=(x,y,w,h,c=green)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="${c}"/>`
 const dot=(x,y,solid)=>`<circle cx="${x}" cy="${y}" r="4" stroke="${green}" stroke-width="1.5" fill="${solid?green:'#faf8f2'}"/>`
 const two=(xs,name,mu,high)=>{
  const n=xs.length,step=310/n
  let body=label(182,17,name)+line(26,135,338,135,'#97aca3')
  xs.forEach((v,i)=>{
   const x=27+step*i,h=87*v/high
   body+=bar(x+step*.16,135-h,step*.68,h,v>mu?orange:green)+label(x+step/2,126-h,fmt(v))+label(x+step/2,154,i+1)
  })
  return svg(body,name,162)
 }
 function population(s){
  // Probability in each quarter-minute bin, on the same time axis as the two histograms.
  const p=seq(32,i=>.25*((i/4<s.a?s.w/s.a:0)+(i/4<s.b?(1-s.w)/s.b:0)))
  const peak=Math.max(...p)
  const body=p.map((v,i)=>bar(22+10*i,112-75*v/peak,9,75*v/peak,'#987448')).join('')
  return svg(label(182,16,'① 单人总体 · 每 0.25 分钟一格')+body+
   line(22,112,342,112,'#95aca2')+line(22+s.mean*40,27,22+s.mean*40,112,orange)+
   label(22,131,0)+label(182,131,'分钟 · 理论均值 '+fmt(s.mean))+label(342,131,8),'随机乘客等待时间的总体分布',140)
 }
 function hist(xs,top,title,center,scheme){
  const bins=Array(32).fill(0)
  for(const x of xs)bins[Math.min(31,Math.floor(x/top*32))]++
  const prob=bins.map(x=>x/xs.length)
  const heights=scheme?[top/32*(scheme.w/scheme.a+(1-scheme.w)/scheme.b),top/32*(1-scheme.w)/scheme.b]:[]
  const peak=Math.max(...prob,...heights)
  const x=v=>22+320*v/top,y=v=>126-87*v/peak
  let body=label(182,16,title)+line(22,126,342,126,'#95aca2')
  prob.forEach((p,i)=>body+=bar(22+i*10,y(p),8.8,126-y(p)))
  if(scheme){
   const [a,b]=heights
   body+=line(22,y(a),x(scheme.a),y(a),'#81552f')
   if(scheme.a!==scheme.b)body+=line(x(scheme.a),y(a),x(scheme.a),y(b),'#81552f')+line(x(scheme.a),y(b),x(scheme.b),y(b),'#81552f')
  }
  body+=line(x(center),27,x(center),126,orange)+label(22,145,0)+label(182,145,'分钟 · 单格最高 '+pct(peak))+label(342,145,top)
  return svg(body,title,154)
 }
 function stairs(xs,t){
  const x=v=>37+32*(v+1),y=p=>155-117*p
  let body=label(182,17,'经验分布 Fₙ(x) · 实心点为函数值')+line(37,155,337,155,'#a5b6ac')+label(15,43,'1')+label(15,159,'0')
  if(t!=null)body+=line(x(t),28,x(t),155,orange)
  let last=37,p=0
  for(const v of [...new Set(xs)].sort((a,b)=>a-b)){
   const next=ecdf(xs,v).le/xs.length
   body+=line(last,y(p),x(v),y(p))+line(x(v),y(p),x(v),y(next),'#aac1b8')+dot(x(v),y(p),false)+dot(x(v),y(next),true)
   last=x(v);p=next
  }
  body+=line(last,y(1),339,y(1))+label(182,196,'十分钟雨量 mm')
  for(let i=0;i<=8;i++)body+=label(x(i),174,i,t===i?orange:green)
  return svg(body,'经验分布函数，实心点为该处的函数值',202)
 }
 const moments=xs=>{
  const s=describe(xs)
  return table(['阶数','原点矩','中心矩'],seq(4,i=>[i+1,fmt(s.raw[i]),fmt(s.central[i])]))
 }
 const sampleWait=(mode,n,i)=>uniform(n,i).map(v=>wait(v,schedule(mode)))
 const rain=q=>rains[q.mode].slice(0,q.n)
 const rainTitle='每段雨量 mm · 横轴时段编号'
 const rainControls=seq(6,i=>['x'+i,(10*i)+'–'+(10*i+10)+' 分',0,12])
 return {
  riders:labs(
   [{mode:0,n:100,seed:41},[['n','调查人数',10,500],seed],q=>{
    const a=poll(q.mode,q.n,q.seed)
    return modes(q,...areas)+hist(a,10,'候车时间 · 橙线为本次均值',avg(a))+
     outcome(areas[q.mode]+' · '+q.n+' 人平均 '+fmt(avg(a))+' 分钟','抽样编号 '+q.seed+'。先记下结果，再切换调查范围。')+values(a)
   }],
   [{mode:0,seed:41},[seed],q=>{
    const a=poll(0,100,q.seed)
    return modes(q,'只看样本','揭示总体')+
     (q.mode?table(['调查范围','乘客占比','间隔 min'],['早峰枢纽','早峰其他','其余枢纽','其余其他'].map((s,i)=>[s,pct(weights[0][i]),headways[i]])):values(a))+
     outcome('第 '+q.seed+' 组 · 100 人均值 '+fmt(avg(a))+' 分钟',q.mode?'总体均值 3.6 分钟，样本与总体相差 '+fmt(avg(a)-target(0))+' 分钟。':'切换后仍用同一组数据。')
   }],
   [{mode:0,n:50,seed:41},[['n','人数 ×2',2,100],seed],q=>{
    const a=poll(0,2*q.n,q.seed,q.mode)
    return modes(q,'独立调查','两人同行')+hist(a,10,'乘客候车时间 · 橙线为样本均值',avg(a))+
      outcome(2*q.n+' 份记录 · '+(q.mode?q.n:2*q.n)+' 次独立到站','前 8 人（分钟） '+data(a.slice(0,8))+'。每对同行者同时进站并乘同一班车。')
   }]
  ),
  waitjoint:labs(
   [{t:6},[['t','间隔 min',1,10]],q=>{
    const xs=[1,2,3,4,5],f=density(xs,q.t)
    return two(xs,'五名乘客 · 橙色超出候车范围',q.t,6)+outcome('间隔 '+q.t+' 分钟 · 密度 '+(f?'1 / '+q.t**5:'0')+' min⁻⁵',f?'所有读数都在 [0, '+q.t+'] 内。密度值不能当作概率。':'至少一人等待时间超过设定的发车间隔。')
   }],
   [{a:2},[windowField],q=>table(['独立人数','全部达标概率'],seq(5,i=>[i+1,pct(windowRisk(6,q.a,i+1))]))+
     outcome('五人都不超过 '+q.a+' 分钟 · '+pct(windowRisk(6,q.a,5)),'每人达标概率 '+pct(q.a/6)+'。五维小立方体的体积除以总支持域体积。')],
   [{mode:0,a:2},[windowField],q=>{
    const n=[5,3,1][q.mode]
    return modes(q,'五人独行','两对一单','五人同行')+outcome(n+' 次独立到站 · '+pct(windowRisk(6,q.a,n)),'五人都在 '+q.a+' 分钟内上车。每组共用一个等待时间，只对组与组之间相乘。')
   }]
  ),
  survey:labs(
   [{n:30,seed:41},[size],q=>{
    const u=uniform(q.n*2,q.seed).map(x=>x*6),groups=[u.slice(0,q.n),u.slice(q.n)]
    return again(q)+table(['组别','均值 min','方差 min²','最大 min'],groups.map((a,i)=>[i?'乙':'甲',fmt(avg(a)),fmt(describe(a).variance),fmt(Math.max(...a))]))+
     outcome('第 '+q.seed+' 轮 · 每组 '+q.n+' 人','两组均独立抽自 0 到 6 分钟的均匀分布。')+values(groups[0],'甲组')+values(groups[1],'乙组')
   }],
   [{mode:0},[],q=>modes(q,'样本均值','均值 − μ','均值 − 3')+
     outcome(['是统计量','μ 未知时不能计算','是统计量'][q.mode],['逐项相加再除以样本量，只需原始记录。','此处把总体均值 μ 视为未知。只靠样本无法算出真实偏差。','3 分钟是预先指定的服务目标，无需知道总体参数。'][q.mode])],
   [{mode:0,n:30},[size],q=>{
    const u=uniform(5000*q.n)
    const xs=seq(5000,i=>{
     const a=u.slice(i*q.n,(i+1)*q.n)
     return 6*(q.mode?Math.max(...a):avg(a))
    })
    const mu=q.mode?6*q.n/(q.n+1):3
    return modes(q,'样本均值','最长候车')+hist(xs,6,'5000 次调查 · 橙线是理论期望',mu)+
     outcome('每批 '+q.n+' 人 · 均值 '+fmt(avg(xs))+' 分钟','每批保留一个'+(q.mode?'最大值':'均值')+'，理论期望 '+fmt(mu)+' 分钟。')
   }]
  ),
  rainstats:labs(
   [{n:6,mode:0},[intervals],q=>{
    const a=rain(q)
    return modes(q,...labels)+two(a,rainTitle,avg(a),6)+table(['前 '+q.n+' 段','总量','均值','峰值'],rains.map((x,i)=>{
     const r=x.slice(0,q.n)
     return [labels[i],sum(r),fmt(avg(r)),Math.max(...r)]
    }))+outcome(labels[q.mode]+' · '+q.n*10+' 分钟累计 '+sum(a)+' mm','橙色为高于本组均值的时段。')
   }],
   [{mode:0},[],q=>{
    const a=rains[q.mode],m=avg(a)
    return modes(q,...labels)+table(['时段','雨量','离差','离差²'],a.map((x,i)=>[i+1,x,x-m,(x-m)**2]))+
     outcome(labels[q.mode]+' · 离差平方和 '+describe(a).ss+' mm²','平方和公式给出 '+sum(a.map(x=>x*x))+' − 6 × '+m+'² = '+describe(a).ss+'。')
   }],
   [{mode:0,n:6},[intervals],q=>{
    const a=rain(q),s=describe(a)
    return modes(q,...labels)+table(['分母','方差 mm²','标准差 mm'],[[q.n,fmt(s.ss/q.n),fmt(Math.sqrt(s.ss/q.n))],
     [q.n-1,s.variance==null?'未定义':fmt(s.variance),s.variance==null?'未定义':fmt(Math.sqrt(s.variance))]])+
     outcome(labels[q.mode]+' · 前 '+q.n+' 段离差平方和 '+fmt(s.ss),q.n===1?'只有一个值，无法用 n−1 作分母。':'第一行描述这组数据，第二行的无偏性需要相应抽样条件。')
   }]
  ),
  rainmoments:labs(
   [{mode:1,d:2},[['d','平移 mm',0,5]],q=>{
    const xs=rains[q.mode].map(x=>x+q.d)
    return modes(q,...labels)+moments(xs)+outcome(labels[q.mode]+' · 各加 '+q.d+' mm',data(xs)+'。对照平移量为 0 时的结果。')
   }],
   [{mode:0,...Object.fromEntries(rains[1].map((v,i)=>['x'+i,v]))},rainControls,q=>{
    const xs=seq(6,i=>q['x'+i])
    return modes(q,'查看样本矩','叠加雨量图')+(q.mode?two(xs,rainTitle,avg(xs),12):'')+moments(xs)+outcome('合计 '+sum(xs)+' mm · 均值 '+fmt(avg(xs))+' mm','初始为 B 区。拖动上方六个读数，所有中心矩均按新均值计算。')
   }],
   [{mode:1},[],q=>{
    const a=rains[q.mode],d=a.map(x=>x-avg(a)),s=describe(a)
    return modes(q,...labels)+table(['时段','离差','立方','四次方'],d.map((v,i)=>[i+1,v,v**3,v**4]))+
     outcome(labels[q.mode]+' · 三阶 '+s.central[2]+'，四阶 '+s.central[3],'各列求和再除以 6。立方保留正负号，四次方对两侧的大偏离都敏感。')
   }]
  ),
  raincdf:labs(
   [{mode:1,n:6},[intervals],q=>{
    const a=rain(q)
    return modes(q,...labels)+stairs(a)+outcome(labels[q.mode]+' 前 '+q.n+' 条 · '+data(a),'最后加入 '+a.at(-1)+' mm。每次增加记录，所有比例都要换成新的分母。')
   }],
   [{mode:1,x:2},[limit],q=>{
    const a=rains[q.mode],s=ecdf(a,q.x)
    return modes(q,...labels)+stairs(a,q.x)+table(['左极限','跳跃量','函数值'],[[s.less+'/6',s.equal+'/6',s.le+'/6']])+
     outcome(labels[q.mode]+' · F₆('+q.x+') = '+pct(s.le/6),'橙线处恰有 '+s.equal+' 条同值记录。实心点包含相等项。')
   }],
   [{n:180,x:4},[limit,['n','记录数',20,500]],q=>{
    const a=logRain(q.n),s=ecdf(a,q.x)
    return stairs(a,q.x)+outcome('超过 '+q.x+' mm · '+s.above+' / '+q.n+' = '+pct(s.above/q.n),'达到或超过则为 '+pct(1-s.less/q.n)+'。含零雨量，阈值变化时不重抽。')
   }]
  ),
  rainorder:labs(
   [{mode:1,n:6},[intervals],q=>{
    const a=rain(q),s=describe(a),pairs=a.map((v,i)=>[i+1,v]).sort((a,b)=>a[1]-b[1])
    return modes(q,...labels)+table(['顺序','雨量 mm','原时段'],pairs.map(([i,v],j)=>[j+1,v,i]))+
     outcome(labels[q.mode]+' · 中位数 '+s.median+' mm','前 '+q.n+' 段，最小 '+s.ordered[0]+'，最大 '+s.ordered.at(-1)+' mm。同值保留原先后次序。')
   }],
   [{n:3,x:4},[storms,limit],q=>{
    const a=extremes(q.x,q.n)
    return table(['峰值 ≤ '+q.x+' mm','概率'],[['单场',pct(peakCDF(q.x))],['多场最大值',pct(a.max)],['多场最小值',pct(a.min)]])+
     outcome(q.n+' 场 · 至少一次超过 '+q.x+' mm 的概率 '+pct(1-a.max),'每场取一个峰值，2、4、6、8 mm 的概率依次为 20%、50%、20%、10%。')
   }],
   [{n:3,mode:0},[storms],q=>{
    const a=extremes(4,q.n,q.mode)
    return modes(q,'独立场次','共用同一峰值')+table(['场数','独立超限','共同超限'],[...new Set([1,3,10,q.n])].map(n=>[n,pct(1-extremes(4,n).max),pct(.3)]))+
     outcome(q.n+' 场 · 至少一次超过 4 mm 的概率 '+pct(1-a.max),q.mode?'共用一次抽取，重复观测不会增加机会。':'独立时先算全都不超过的概率，再取补集。')
   }]
  ),
  waitrepeat:labs(
   [{mode:0,gap:2},[['gap','短间隔 min',1,5]],q=>{
    const a=q.gap,b=10-a,w=q.mode? .5:a/10
    return modes(q,'按到站时刻','按班次')+svg(label(182,17,'一个 10 分钟周期')+bar(22,34,32*a,32,green)+bar(22+32*a,34,32*b,32,orange)+
     label(22,86,0)+label(22+32*a,86,a)+label(342,86,10),'交替发车时间线',94)+
     table(['间隔','权重','条件均值'],[[a+' 分钟',pct(w),a/2],[b+' 分钟',pct(1-w),b/2]])+
     outcome('平均候车 '+fmt((w*a+(1-w)*b)/2)+' 分钟',q.mode?'等概率选一班，再在该间隔内均匀选时刻。':'随机时刻落入长间隔的概率与长度成正比。')
   }],
   [{mode:1,n:30,seed:41},[size],q=>{
    const a=sampleWait(q.mode,q.n,q.seed),s=schedule(q.mode)
    return modes(q,...schedules)+again(q)+hist(a,8,'单次调查 · 棕线为总体格概率',s.mean,s)+
     outcome('第 '+q.seed+' 批 · '+q.n+' 人均值 '+fmt(avg(a))+' 分钟','每格宽 0.25 分钟。橙线标出总体均值 '+fmt(s.mean)+' 分钟。')+values(a)
   }],
   [{mode:1,n:30,seed:41},[size,seed],q=>{
    const s=schedule(q.mode),{sample,means}=repeat(q.mode,q.n,q.seed)
    return modes(q,...schedules)+population(s)+hist(sample,8,'② 第 1 批 · 一人贡献一次计数',s.mean)+
     hist(means,8,'③ 5000 批 · 每批贡献一个均值',s.mean)+
     outcome('每批 '+q.n+' 人 · 均值的平均 '+fmt(avg(means))+' 分钟','种子 '+q.seed+'。第 1 批均值 '+fmt(means[0])+'，理论标准误 '+fmt(Math.sqrt(s.variance/q.n))+' 分钟。三图横轴相同，纵轴单独缩放。')+values(sample)
   }]
  )
 }
}

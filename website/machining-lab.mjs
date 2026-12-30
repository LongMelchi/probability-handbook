import {avg,se,yieldRate,pieces,summarize,batches,pair,correlation} from './machining-math.mjs'
import {cdf,pdf} from './math.mjs'
import {chiCDF,tCDF,fCDF,quantile} from './surveying-math.mjs'

const labs=(...ls)=>[(q,i)=>ls[i-1][2](q),ls.map(l=>l[0]),ls.map(l=>l[1])]
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const f=x=>Number(x.toFixed(3))
const nField=['n','每批件数',2,30],index=['i','批次编号',1,100]
const sigma=['s','σ / μm',4,20],mu=['u','μ / μm',-25,25]
const sizes=[['m','A 件数',2,30],['n','B 件数',2,30]]
const scales=[['a','σA / μm',4,20],['b','σB / μm',4,20]]
const names=['正态','均匀','平移指数','混合正态']
const gate=['h','门槛 / μm',1,30]
const ratio=['r','门槛 × 0.1',11,40]
const grid='#b5c6bb'
const point=(x,y,c,r=2.3,alpha=.7)=>`<circle cx="${f(x)}" cy="${f(y)}" fill="${c}" r="${r}" opacity="${alpha}"/>`
const path=(pts,c)=>`<polyline points="${pts.map(p=>p.map(f).join(',')).join(' ')}" stroke="${c}" stroke-width="2" fill="none"/>`
const signals=(m,n,a,b)=>{
 const B=batches(n,0,1)
 return batches(m).map((x,i)=>pair(x,B[i],m,n,a,b))
}

export function machiningModels({toggle,pct,plot,table,outcome,svg,line,label,green,orange}){
 const choice=(q,...labels)=>toggle(q,'mode',labels)
 const shape=q=>choice(q,...names)
 function hist(data,lo,hi,title,G){
  const w=(hi-lo)/40,values=Array(40).fill(0)
  let outside=0
  for(const x of data){
   const k=Math.floor((x-lo)/w)
   if(k>=0&&k<40)values[k]++
   else outside++
  }
  const probs=values.map(v=>v/data.length)
  const ref=G?seq(40,i=>G(lo+(i+1)*w)-G(lo+i*w)):[]
  const top=Math.max(...probs,...ref,.0001)
  let g=label(182,16,title)+line(22,120,342,120,grid)
  probs.forEach((p,i)=>{
   const h=90*p/top
   g+=`<rect x="${22+8*i}" y="${120-h}" width="7" height="${h}" fill="${green}" opacity=".64"/>`
  })
  if(G)g+=path(ref.map((p,i)=>[26+8*i,120-90*p/top]),orange)
  g+=seq(5,i=>label(22+80*i,141,f(lo+10*i*w))).join('')
  return svg(g,title,150)+'<small>频率柱 · '+data.length+' 批'+(G?' · 橙线为参照分组概率':'')+' · 图外 '+pct(outside/data.length)+'</small>'
 }
 function dots(xs,c,heading,selected=-1){
  const span=Math.max(30,Math.ceil(Math.max(...xs.map(Math.abs),Math.abs(c))/10)*10)
  const X=x=>182+150*x/span
  let g=label(182,16,heading)+line(32,64,332,64,grid)+line(X(c),26,X(c),86,orange)
  for(const t of [-span,0,span])g+=label(X(t),103,t)
  xs.forEach((x,i)=>g+=point(X(x),38+10*(i%5),Math.abs(x)>30?orange:green,3))
  if(selected>=0){
   const x=X(xs[selected]),y=38+10*(selected%5)
   g+=`<circle data-piece="${selected+1}" cx="${x}" cy="${y}" r="6" stroke="${green}" fill="none" stroke-width="1.6"/>`
  }
  return svg(g,heading,109)
 }
 function curves(a,b,u=0,v=0){
  const top=pdf(0,0,Math.min(a,b))
  let g=line(22,115,342,115,grid)
  for(const x of [-30,0,30])g+=line(182+x*3.2,10,182+x*3.2,115,grid)+label(182+x*3.2,135,x)
  for(const [s,m,c] of [[a,u,green],[b,v,orange]]){
   g+=path(seq(201,i=>[22+1.6*i,115-100*pdf(i/2-50,m,s)/top]),c)
  }
  return svg(g,'偏差密度，竖线为公差与目标值，单位微米',141)
 }
 function cloud(rows){
  const pts=rows.slice(0,800)
  const x=Math.ceil(Math.max(...pts.map(p=>Math.abs(p.mean)))*10)
  const y=Math.ceil(Math.max(...pts.map(p=>p.v))*100)
  let g=label(182,15,'每点一批 · 横轴均值 μm · 纵轴 S² μm²')
  g+=line(46,178,338,178,grid)+line(46,30,46,178,grid)+line(192,30,192,178,grid)
  for(const p of pts)g+=point(192+146*p.mean*10/x,178-148*p.v*100/y,green,2,.36)
  return svg(g+label(22,37,y)+label(46,197,-x)+label(192,197,0)+label(338,197,x),'800 批均值与样本方差散点图')
 }
 function shaft({u,s,i}){
  const xs=pieces(10,0,0,0,u,s),x=xs[i-1],r=59+.39*x
  const color=Math.abs(x)>30?orange:green
  let g=point(95,90,color,r,.14)+point(95,90,color,3)
  for(const [d,c] of [[-30,grid],[0,green],[30,grid],[x,color]]){
   g+=`<circle cx="95" cy="90" r="${59+.39*d}" stroke="${c}" stroke-width="${d===x?2.5:1}" stroke-dasharray="${d===x?'none':'4 3'}" fill="none"/>`
  }
  g+=label(263,48,'第 '+i+' 根 · '+(Math.abs(x)>30?'超差':'合格'))+label(263,84,(20+x/1000).toFixed(5)+' mm')+label(263,119,'偏差 '+f(x)+' μm',color)
  return svg(g+label(182,190,'直径偏差放大示意 · 灰圈为公差界限'),'转轴截面',200)+dots(xs,u,'十件偏差 / μm · 圈出第 '+i+' 根',i-1)+outcome('正态模型合格率 '+pct(yieldRate(u,s))+' · 本批 '+xs.filter(x=>Math.abs(x)<=30).length+' / 10','标称直径 20 mm，允许偏差 ±30 μm。绿色虚线为标称尺寸，散点图竖线为加工中心。')
 }
 function layers(q){
  const {n,count,mode}=q,xs=pieces(n,count-1),r=summarize(xs)
  const values=batches(n).slice(0,count).map(p=>[10*p.mean,100*p.v,p.t][mode])
  const spec=[[-20,20,'③ 各批均值 / μm',x=>cdf(x,0,se(10,n))],[0,400,'③ 各批样本方差 / μm²',x=>chiCDF(x*(n-1)/100,n-1)],[-5,5,'③ 各批 t 值',x=>tCDF(x,n-1)]][mode]
  return choice(q,'均值','样本方差','t 统计量')+`<div class="actions"><button data-series="play">${q.playing?'暂停':'播放'}</button><button data-series="step">下一批</button><button data-series="finish">抽满 10000 批</button></div>`+
   '<p>① 总体 N(0, 10²) · 单件偏差 / μm</p>'+svg(path(seq(161,i=>[22+i*2,54-48*pdf((i-80)/2,0,10)/pdf(0,0,10)]),green)+line(22,54,342,54,grid)+label(22,72,-40)+label(182,72,0)+label(342,72,40),'单件偏差密度',77)+
   dots(xs,r.mean,'② 第 '+count+' 批 · '+n+' 件 · 竖线为均值')+
   table(['均值','S²','t'],[[f(r.mean),f(r.v),f(batches(n)[count-1].t)]])+hist(values,...spec)+outcome('累计 '+count+' 批 · 本批贡献 '+f(values.at(-1)),'切换统计量保留批次。改变件数后按新的 n 重新计算全部批次。')
 }
 return {
  shaftmean:labs(
   [{u:0,s:10,i:6},[mu,sigma,['i','转轴编号',1,10]],shaft],
   [{mode:0,n:10,count:1,playing:false},[nField],layers],
   [{n:10,s:10},[['n','抽检件数',2,100],sigma],({n,s})=>curves(s,se(s,n))+outcome('单件 σ = '+s+' μm · 均值标准误 '+f(se(s,n))+' μm','绿线为单件，橙线为均值。两条曲线共用偏差轴和密度刻度。')+table(['件数','标准误 / μm','单件合格率'],[10,100].map(k=>[k,f(se(s,k)),pct(yieldRate(0,s))]))]),
  shaftbias:labs(
   [{c:4},[['c','中心 / μm',-10,10]],({c})=>{
    const xs=[-4,0,4,8],loss=t=>xs.reduce((s,x)=>s+(x-t)**2,0)
    return dots(xs,c,'四根转轴与参照线 / μm')+table(['中心','平方和 / μm²'],[[c,loss(c)],['均值 2',loss(2)]])+outcome('多出 '+(loss(c)-loss(2))+' μm²','移动中心到 2，检查最小值。')
   }],
   [{n:10,i:3},[index,nField],({n,i})=>{
    const xs=pieces(n,i-1),{mean,q}=summarize(xs)
    return dots(xs,mean,'第 '+i+' 批 · 相对均值的离差')+table(['对真值 0','对样本均值','扣除项'],[[f(q+n*mean**2),f(q),f(n*mean**2)]])+outcome('均值 '+f(mean)+' μm · 扣除 '+n+' × 均值²','表中各量的单位均为 μm²。')
   }],
   [{mode:0,n:5},[nField],q=>{
    const n=q.n,k=n-q.mode,v=batches(n).map(p=>100*p.q/k)
    return choice(q,'除以 n','除以 n−1')+hist(v,0,400,'方差估计 / μm²')+outcome('长期期望 '+f(100*(n-1)/k)+' · 模拟均值 '+f(avg(v)),'总体方差 100 μm²。两种算法使用相同的离差平方和。')
   }]),
  shaftnormal:labs(
   [{n:3,h:10},[nField,gate],({n,h})=>curves(10,se(10,n))+outcome('绝对偏差超过 '+h+' μm','绿色单件 · 橙色均值 · 正态模型，中心为 0。')+plot('单件',2*cdf(-h/10))+plot('均值',2*cdf(-h/se(10,n)),true)],
   [{mode:0,n:3},[nField],q=>{
    const v=batches(q.n,q.mode).map(p=>p.z)
    return shape(q)+hist(v,-4,4,'标准化均值 · 标准正态参照',x=>cdf(x))+outcome(names[q.mode]+'总体 · '+(q.mode?'大样本近似':'任意 n 精确成立'),'小于 −2 的模拟频率 '+pct(avg(v.map(x=>+(x< -2))))+'，正态参照 '+pct(cdf(-2))+'。')
   }],
   [{n:3,u:20,s:10},[mu,nField,sigma],({u,n,s})=>{
    const rate=avg(batches(n).map(r=>+(Math.abs(u+s*r.mean)>30)))
    return curves(s,se(s,n),u,u)+table(['越过 ±30 μm','单件','均值'],[['正态理论',pct(1-yieldRate(u,s)),pct(1-yieldRate(u,se(s,n)))]])+outcome('均值越界频率 '+pct(rate),'绿色单件 · 橙色均值。均值在公差内仍可能含有超差件。')
   }]),
  shaftind:labs(
   [{mode:0,n:3},[nField],q=>{
    const a=batches(q.n,q.mode)
    return shape(q)+cloud(a)+outcome(names[q.mode]+'总体 · 10000 批相关系数 '+f(correlation(a)),'所有总体均值 0、标准差 10 μm。图画前 800 批，各轴自动缩放。')
   }],
   [{x:-4,y:8},[['x','第一件',-15,15],['y','第二件',-15,15]],({x,y})=>{
    const u=(x+y)/Math.SQRT2,v=(x-y)/Math.SQRT2,X=t=>182+5*t,Y=t=>94-5*t,m=(x+y)/2
    const g=line(102,174,262,14,grid)+line(102,14,262,174,grid)+line(182,94,X(m),Y(m),green)+line(X(m),Y(m),X(x),Y(y),orange)+point(X(x),Y(y),green,5,1)
    return svg(g+label(295,22,'共同方向')+label(295,178,'差异方向',orange),'投影到相互垂直的和与差方向',188)+table(['U','V','均值','S²'],[[f(u),f(v),m,f(v*v)]])+outcome('U² + V² = '+(x*x+y*y),'U = (x+y)/√2，V = (x−y)/√2。让两件一起加 2，观察 V。')
   }],
   [{mode:1,n:2},[nField],q=>{
    const a=batches(q.n,q.mode),group=outer=>a.filter(p=>(Math.abs(p.z)>1)===outer)
    return shape(q)+table(['距中心','批数','平均 S²'],[false,true].map(flag=>{
     const g=group(flag)
     return [flag?'超过 1 SE':'≤ 1 SE',g.length,f(100*avg(g.map(r=>r.v)))]
    }))+outcome(names[q.mode]+' · 相关系数 '+f(correlation(a)),'按均值离 0 的距离分组。SE 为理论标准误，方差单位 μm²。比较均匀与正态。')
   }]),
  shaftchi:labs(
   [{n:5},[nField],({n})=>{
    const xs=batches(n).map(p=>100*p.v)
    return hist(xs,0,400,'样本方差 / μm²',x=>chiCDF(x*(n-1)/100,n-1))+outcome('相对标准差 '+pct(Math.sqrt(2/(n-1))),'S² 均值约 '+f(avg(xs))+' μm²，模拟标准差 '+f(Math.sqrt(summarize(xs).v))+' μm²。')
   }],
   [{n:10,mode:1},[nField],q=>{
    const k=q.n-q.mode,v=batches(q.n).map(p=>p.q+(q.mode?0:p.z**2))
    return choice(q,'减已知 μ','减样本均值')+hist(v,0,Math.ceil((k+4*Math.sqrt(2*k))/4)*4,'标准化平方和 · χ²('+k+')',x=>chiCDF(x,k))+outcome('自由度 '+k+' · 平方和平均 '+f(avg(v)),'同批记录，已知 μ 时保留整体升降方向。')
   }],
   [{n:10,p:90},[nField,['p','中间面积 %',50,99]],({n,p})=>{
    const k=n-1,b=(1-p/100)/2,Q=t=>100*quantile(x=>chiCDF(x,k),t)/k,lo=Q(b),hi=Q(1-b)
    return table(['左端','右端','各尾'],[[f(lo),f(hi),pct(b)]] )+outcome('S² 落在区间内的频率 '+pct(avg(batches(n).map(r=>+(100*r.v>=lo&&100*r.v<=hi)))),'总体方差固定为 100 μm²。这里的随机量是下一批 S²，端点单位 μm²。')
   }]),
  shaftt:labs(
   [{n:10,i:4},[index,nField],({n,i})=>{
    const xs=pieces(n,i-1),{mean,v}=summarize(xs),e=se(Math.sqrt(v),n)
    return dots(xs,mean,'第 '+i+' 批 · 零偏差为参照')+table(['均值','S','估计标准误'],[[f(mean),f(Math.sqrt(v)),f(e)]])+outcome('t = '+f(mean/e)+' · 自由度 '+(n-1),'表内单位均为 μm。每次换批，分子和分母都会改变。')
   }],
   [{n:6,i:5},[index,nField],({n,i})=>{
    const r=batches(n)[i-1],k=n-1
    return table(['第 '+i+' 批','Z','Q','√(Q/ν)'],[[n+' 件',f(r.z),f(r.q),f(Math.sqrt(r.v))]])+outcome('Z / √(Q/ν) = '+f(r.t),'ν = '+k+'，Q 是标准化残差平方和。')+hist(batches(n).map(x=>x.t),-5,5,'同批构造 · t('+k+')',x=>tCDF(x,k))
   }],
   [{n:5,mode:1},[nField],q=>{
    const n=q.n,k=n-1,xs=batches(n).map(r=>[r.z,r.t,(r.z+.6*Math.sqrt(n))/Math.sqrt(r.v)][q.mode])
    return choice(q,'已知 σ','使用 S','中心偏移')+hist(xs,-6,6,q.mode?'中心 t('+k+') 参照':'标准正态参照',x=>q.mode?tCDF(x,k):cdf(x))+outcome('绝对值超过 2 的频率 '+pct(avg(xs.map(x=>+(Math.abs(x)>2)))),q.mode===2?'实际 μ = 6 μm，仍减 0。此时为非中心 t，橙线只供对照。':'双尾理论概率 '+pct(2*(q.mode?tCDF(-2,k):cdf(-2)))+'。')
   }]),
  shaftpool:labs(
   [{x:0,y:6,a:10,b:10,i:2},[['x','μA / μm',-20,20],['y','μB / μm',-20,20],...scales,index],({x,y,a,b,i})=>{
    const r=pair(batches(10)[i-1],batches(10,0,1)[i-1],10,10,a,b)
    return curves(a,b,x,y)+table(['每台 10 件','真实差','样本差'],[['A − B',x-y,f(r.diff+x-y)]])+outcome('均值差的标准误 '+f(Math.hypot(a,b)/Math.sqrt(10))+' μm','绿色 A · 橙色 B。独立正态样本，'+(a===b?'可用共同方差模型。':'方差不同，不能直接套用合并 t 公式。'))
   }],
   [{m:5,n:11,i:4},[...sizes,index],({m,n,i})=>{
    const r=pair(batches(m)[i-1],batches(n,0,1)[i-1],m,n,10,10)
    return table(['设备','样本方差','权重'],[['A',f(r.va),pct((m-1)/r.df)],['B',f(r.vb),pct((n-1)/r.df)]])+outcome('合并方差 '+f(r.pool)+' μm² · 自由度 '+r.df,'按各自剩余自由度分配权重。两台的总体标准差均为 10 μm。')
   }],
   [{m:5,n:20,mode:0},sizes,q=>{
    const a=[10,20,5][q.mode],k=q.m+q.n-2,xs=signals(q.m,q.n,a,10).map(r=>r.t)
    return choice(q,'等方差','A 波动大','B 波动大')+hist(xs,-5,5,'合并统计量 · t('+k+') 参照',x=>tCDF(x,k))+outcome('σA = '+a+' · σB = 10 · |值| > 2 占 '+pct(avg(xs.map(x=>+(Math.abs(x)>2)))),'已减真实均值差。'+(q.mode?'方差不同，橙线仅作参照。':'等方差下理论概率 '+pct(2*tCDF(-2,k))+'。'))
   }]),
  shaftratio:labs(
   [{m:6,n:10,a:15,b:10,mode:0},[...sizes,...scales],q=>{
    const {a,b,m,n}=q,v=signals(m,n,a,b).map(p=>q.mode?p.f:p.ratio)
    return choice(q,'样本方差比','除以总体方差比')+hist(v,0,8,'F('+(m-1)+','+(n-1)+') 参照',x=>fCDF(x,m-1,n-1))+outcome('总体方差比 '+f((a/b)**2)+' · '+(q.mode||a===b?'符合参照分布':'原始比带有尺度因子'),'大于 1 的频率 '+pct(avg(v.map(x=>+(x>1))))+'。改变 σA 后，对照修正前后两幅图。')
   }],
   [{m:5,n:9,r:20,mode:0},[ratio,...sizes],q=>{
    const a=q.r/10,u=q.m-1,v=q.n-1,M=q.mode?v:u,L=q.mode?u:v
    return choice(q,'A / B','B / A')+hist(signals(q.m,q.n,10,10).map(p=>q.mode?1/p.f:p.f),0,6,'F('+M+','+L+')',x=>fCDF(x,M,L))+outcome(q.mode?'P(F < '+f(1/a)+') ≈ '+pct(fCDF(1/a,v,u)):'P(F > '+a+') = '+pct(1-fCDF(a,u,v)),'以未舍入门槛计算。两台设备具有共同方差。')
   }],
   [{mode:0,i:4},[index],q=>{
    const b=q.mode>=2?15:10,d=q.mode%2?6:0
    const r=pair(batches(6)[q.i-1],batches(10,0,1)[q.i-1],6,10,10,b)
    return choice(q,'相同','中心变','波动变','都改变')+curves(10,b,0,d)+table(['A 对 B','总体','第 '+q.i+' 批'],[['均值差',-d,f(r.diff-d)],['方差比',f(100/b**2),f(r.ratio)]])+outcome('修正 F = '+f(r.f)+' · '+(b===10?'合并 t = '+f(r.t):'合并 t 条件不满足'),'绿 A 取 6 件，橙 B 取 10 件。B 的 μ = '+d+'，σ = '+b+' μm。t 已扣除真实均值差。')
   }])
 }
}

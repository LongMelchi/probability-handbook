import {cdf} from './math.mjs'
import {capture,volts,sizes,moments,theoretical,separate,system,repeated} from './moment-math.mjs'

const labs=(...ls)=>[(q,i)=>ls[i-1][2](q),ls.map(l=>l[0]),ls.map(l=>l[1])]
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const f=x=>Number(x.toFixed(4))
const avg=xs=>xs.reduce((s,x)=>s+x,0)/xs.length
const tau=2*Math.PI
const amplitude=['a','振幅 A / V',1,5],bias=['b','偏置 B / V',-4,4]
const batch=['i','记录编号',1,30]
const grid='#b3c8bb'
const path=(pts,c,w=1.7,dash='')=>`<polyline points="${pts.map(p=>p.map(f).join(',')).join(' ')}" stroke="${c}" stroke-width="${w}" stroke-dasharray="${dash}" fill="none"/>`
const dot=(x,y,c,r=2.6,alpha=.85)=>`<circle cx="${f(x)}" cy="${f(y)}" fill="${c}" r="${r}" opacity="${alpha}"/>`
const button=(cmd,name)=>`<button data-series="${cmd}">${name}</button>`
const init=()=>({id:1,show:0,size:1})
const wave=(p,t)=>p.b+p.a*Math.sin(t)

export function momentModels({toggle,pct,table,outcome,svg,line,label,green,orange}){
 const choices=(q,...s)=>toggle(q,'mode',s)
 const size=q=>toggle(q,'size',sizes.map(n=>n+' 点'))
 function scope(p,fit,record){
  const pts=record?record.xs.slice(0,120):[]
  const lim=Math.max(1,Math.ceil(Math.max(...[p,fit].filter(Boolean).map(v=>v.a+Math.abs(v.b)),...pts.map(Math.abs))))
  const X=t=>40+t/tau*300,Y=x=>93-x*73/lim
  let g=''
  for(let i=0;i<=8;i++)g+=path([[40+37.5*i,20],[40+37.5*i,166]],grid,.55)
  for(let i=-2;i<=2;i++){
   const y=Y(i*lim/2)
   g+=path([[40,y],[340,y]],i===0?green:grid,i===0?1:.55)
   if(i%2===0)g+=label(20,y+5,i*lim/2)
  }
  for(const [v,c,d] of [[p,green,''],[fit,orange,'6 3']]){
   if(v)g+=path(seq(161,i=>[X(i*tau/160),Y(wave(v,i*tau/160))]),c,2,d)
  }
  pts.forEach((v,i)=>g+=dot(X(record.phases[i]),Y(v),orange,2.3,.62))
  return svg(g+label(40,185,'0')+label(190,185,'π')+label(340,185,'2π')+label(190,13,'电压 / V · 横轴为相位'),'正弦参考周期与电压',191)
 }
 function trace(xs,center,title,unit='V'){
  const a=xs.slice(0,80),lo=Math.min(...a,center),hi=Math.max(...a,center),span=Math.max(hi-lo,.001)
  const Y=x=>119-80*(x-lo)/span,X=i=>63+i*274/Math.max(1,a.length-1)
  const points=a.map((x,i)=>[X(i),Y(x)])
  let g=label(182,17,title+' / '+unit)+line(60,Y(center),340,Y(center),orange)+path(points,green)
  g+=points.map(([x,y])=>dot(x,y,green,a.length>20?1.6:3)).join('')
  return svg(g+label(30,43,f(hi))+label(30,123,f(lo))+label(192,143,'采样序号 1 — '+a.length+' · 橙线为均值'),title,150)
 }
 // Use CDF increments so even the singular endpoints of an arcsine law are comparable.
 function hist(xs,lo,hi,title,G,H){
  const bins=32,w=(hi-lo)/bins,freq=Array(bins).fill(0)
  let outside=0
  for(const x of xs){
   if(x<lo||x>hi)outside++
   else freq[Math.min(bins-1,Math.floor((x-lo)/w))]++
  }
  const counts=freq.map(x=>x/xs.length)
  const masses=fn=>fn?seq(bins,i=>fn(lo+(i+1)*w)-fn(lo+i*w)):[]
  const a=masses(G),b=masses(H),top=Math.max(...counts,...a,...b,.001)
  let g=label(182,16,title)+line(38,121,326,121,grid)
  for(let i=0;i<bins;i++){
   const h=88*counts[i]/top
   g+=`<rect x="${38+i*9}" y="${121-h}" width="8" height="${h}" fill="${green}" opacity=".5"/>`
  }
  for(const [arr,c,d] of [[a,orange,''],[b,green,'4 2']])if(arr.length)g+=path(arr.map((v,i)=>[42.5+i*9,121-88*v/top]),c,2,d)
  g+=seq(3,i=>label(38+i*144,141,Number((lo+i*16*w).toFixed(3)))).join('')
  return svg(g,title,147)+'<small>柱高为各组频率'+(G?'，曲线为各组概率':'')+'。图外占 '+pct(outside/xs.length)+'。</small>'
 }
 function black(q,kind){
  const p=system(kind,q.id),n=sizes[q.size],{xs}=capture(p,n,100+q.id)
  const show=q.show===q.id,m=moments(xs)
  const controls=`<div class="actions">${button('show:'+(show?0:q.id),show?'隐藏真值':'揭晓真值')+button('id:'+(q.id+1),'更换系统')}</div>`
  const header=size(q)+'<p>系统 '+q.id+' · '+n+' 点 · '+(show?'已揭晓':'真值已隐藏')+'</p>'
  let body='',fit={b:m.b},keys=['b']
  if(kind==='dc'){
   body=trace(xs,m.b,'黑箱读数')+outcome('直流估计 '+f(m.b)+' V','用全部读数求均值。图中最多显示前 80 点。')
  }else if(kind==='sine'){
   keys=['a']
   fit={a:Math.SQRT2*m.rms}
   body=choices(q,'样本均方','样本峰值')+table(['点数','矩估计 / V','峰值 / V'],sizes.slice(0,q.size+1).map(k=>{
    const r=moments(xs.slice(0,k))
    return [k,f(Math.SQRT2*r.rms),f(r.peak)]
   }))
   if(q.mode)fit.a=m.peak
   body+=outcome((q.mode?'样本绝对峰值':'二阶矩估计')+' '+f(fit.a)+' V','假设无偏置、无噪声。两种算法使用同一段数据。')
  }else if(kind==='pair'){
   keys=['b','a']
   fit={b:m.b,a:m.a}
   body=scope(show?p:null,fit)+outcome('B̂ = '+f(m.b)+' V · Â = '+f(m.a)+' V','橙色虚线为估计波形。'+(show?'绿色为真值。':'')+'固定相位与频率，只重建偏置和振幅。')
  }else{
   keys=['b','a','s']
   const r=separate(m)
   if(q.mode&&r.ok)fit={...fit,...r}
   body=choices(q,'一、二阶','加入四阶')+table(['均值','二阶中心矩','四阶中心矩'],[[f(m.b),f(m.v),q.mode?f(m.h):'未使用']])
   body+=!q.mode?outcome('A 和 σ 无法唯一确定','样本方差只给出 A²/2 + σ² ≈ '+f(m.v)+' V²。'):r.ok?outcome('Â = '+f(r.a)+' V · σ̂ = '+f(r.s)+' V','四阶累积量 '+f(m.k)+' V⁴。有效解仍有抽样误差。'):outcome('没有符合物理范围的解',r.reason+' 保留这次结果，增加样本后再比较。')
  }
  const comparison=show?table(['量 / V','真值','估计','绝对误差'],keys.map(k=>[({b:'B',a:'A',s:'σ'})[k],p[k],fit[k]==null?'—':f(fit[k]),fit[k]==null?'—':f(Math.abs(fit[k]-p[k]))])):''
  return header+body+controls+comparison
 }
 function contour(q){
  const v=q.v,t=q.t/100,a=Math.sqrt(2*v*t),s=Math.sqrt(v*(1-t))
  const X=x=>40+x*86,Y=y=>165-y*56
  let g=label(180,16,'等方差曲线 · A²/2 + σ² = '+v+' V²')
  for(let j=0;j<=3;j++)g+=line(X(j),32,X(j),165,grid)+label(X(j),184,j)
  for(let j=0;j<=2;j++)g+=line(40,Y(j),319,Y(j),grid)+label(22,Y(j)+4,j)
  g+=label(338,169,'A/V')+label(41,32,'σ/V')
  g+=path(seq(101,i=>[X(Math.sqrt(2*v)*Math.cos(i*tau/400)),Y(Math.sqrt(v)*Math.sin(i*tau/400))]),green,2.5)
  g+=path([[X(a),165],[X(a),Y(s)],[40,Y(s)]],orange,1.5,'4 3')+dot(X(a),Y(s),orange,5,1)
  return svg(g,'信号振幅与高斯噪声标准差的可行组合',194)+table(['A / V','σ / V','信号占比'],[[f(a),f(s),q.t+'%']])+outcome('总方差 '+v+' V²','固定方差，沿曲线移动橙点。每个点都满足同一条二阶矩方程。')
 }
 return {
  voltparam:labs(
   [{n:5},[['n','读数个数',1,5]],({n})=>{
    const xs=volts.slice(0,n)
    return trace(xs,avg(xs),'直流电压')+table(['序号','本次读数 / V','累计均值 / V'],xs.map((x,i)=>[i+1,x,f(avg(xs.slice(0,i+1)))]))+outcome('估计值 '+f(avg(xs))+' V · 真值 5 V','读数变了，计算规则始终是把已纳入的读数相加再除以个数。')
   }],
   [{n:5},[['n','每批点数',2,50]],({n})=>{
    const v=repeated(n).map(r=>5+.1*r.mean)
    return hist(v,4.8,5.2,'1000 批电压均值 / V',x=>cdf(x,5,.1/Math.sqrt(n)))+outcome('标准误 '+f(.1/Math.sqrt(n))+' V · 模拟平均 '+f(avg(v))+' V','单次噪声 σ = 0.1 V。每批只贡献一个均值，橙线为均值的理论分布。')
   }],
   [init(),[],q=>black(q,'dc')]),
  voltrms:labs(
   [{a:2,size:1},[amplitude],q=>{
    const a=q.a,n=sizes[q.size],p={a,b:0},r=capture(p,n)
    return size(q)+scope(p,null,r)+'<small>橙点显示前 '+Math.min(120,n)+' 个相位样本。直方图使用全部 '+n+' 点。</small>'+
     hist(r.xs,-a,a,'瞬时电压 / V · 反正弦分布',x=>.5+Math.asin(Math.max(-1,Math.min(1,x/a)))/Math.PI)+outcome('均值 '+f(avg(r.xs))+' V','波峰附近斜率小，相同电压区间对应更长的相位区间。')
   }],
   [{a:2,i:1,size:0},[amplitude,batch],q=>{
    const n=sizes[q.size],m=moments(capture(q,n,q.i).xs)
    return size(q)+table(['量','样本 '+n+' 点','总体'],[['均值 / V',f(m.b),0],['均方 / V²',f(m.raw),q.a*q.a/2],['有效值 / V',f(m.rms),f(q.a/Math.SQRT2)],['绝对峰值 / V',f(m.peak),q.a]])+outcome('振幅估计 √2 × RMS = '+f(Math.SQRT2*m.rms)+' V','峰值可能漏掉波峰。矩估计有时也会超过真实振幅。')
   }],
   [{...init(),mode:0},[],q=>black(q,'sine')]),
  voltpair:labs(
   [{b:2,a:2,noise:0},[bias,amplitude,['noise','σ × 0.1 V',0,20]],q=>{
    const p={a:q.a,b:q.b,s:q.noise/10},m=theoretical(p)
    return scope(p,{a:0,b:q.b},q.noise?capture(p,100):null)+table(['直流平方','正弦均方','噪声均方'],[[q.b**2,q.a*q.a/2,f(p.s**2)]])+outcome('总均方 '+f(m.raw)+' V² · 有效值 '+f(Math.sqrt(m.raw))+' V',q.noise?'橙点为 100 个含噪样本，σ = '+p.s+' V。去直流后还剩噪声。':'虚线为直流分量。表内单位为 V²。将噪声调高，预览下一课。')
   }],
   [{a:2,b:2,size:1,mode:0},[bias,amplitude],q=>{
    const m=moments(capture(q,sizes[q.size]).xs),a=q.mode?m.a:Math.SQRT2*m.rms
    return size(q)+choices(q,'忽略偏置','先中心化')+table(['一阶矩','二阶原点矩','二阶中心矩'],[[f(m.b),f(m.raw),f(m.v)]])+outcome('估计振幅 '+f(a)+' V · 绝对误差 '+f(Math.abs(a-q.a))+' V',q.mode?'从均方中扣除样本均值的平方。':'直接把总有效值乘 √2，会把偏置也计入。')
   }],
   [init(),[],q=>black(q,'pair')]),
  voltidentify:labs(
   [{v:3,t:50},[['v','方差 / V²',1,4],['t','信号占比 %',0,100]],contour],
   [{mode:0,size:3},[],q=>{
    const a=[2,Math.SQRT2,0][q.mode],s=Math.sqrt(3-a*a/2),p={a,b:0,s}
    const r=capture(p,sizes[q.size]),m=moments(r.xs),h=theoretical(p)
    return choices(q,'A = 2','A = √2','纯噪声')+size(q)+hist(r.xs,-7,7,'电压分布 / V · 方差均为 3 V²')+table(['统计量','理论','样本'],[['方差',3,f(m.v)],['四阶中心矩',f(h.h),f(m.h)],['四阶累积量',f(h.k),f(m.k)]])+outcome('A = '+f(a)+' V · σ = '+f(s)+' V','真值恒满足 κ₄ = −3A⁴/8。两项四阶量的单位为 V⁴。')
   }],
   [{...init(),mode:0},[],q=>black(q,'noisy')]),
  voltfloor:labs(
   [{b:3,s:2,i:1},[['b','零偏 / mV',-8,8],['s','噪声 / mV',1,6],batch],q=>{
    const xs=capture(q,80,q.i).xs,m=moments(xs)
    return trace(xs,m.b,'短接记录','mV')+table(['平均值','总有效值','去均值 RMS'],[[f(m.b),f(m.rms),f(m.s)]])+outcome('零偏估计 '+f(m.b)+' mV · 底噪估计 '+f(m.s)+' mV','共 80 点，表中单位为 mV。固定记录编号，平移零偏，看看哪一项不变。')
   }],
   [{size:1,i:1,mode:0},[batch],q=>{
    const xs=capture({b:3,s:2},sizes[q.size],q.i).xs,m=moments(xs)
    return size(q)+choices(q,'仅拟合','叠加真值')+hist(xs,-5,11,'短接电压 / mV',x=>cdf(x,m.b,m.s),q.mode?x=>cdf(x,3,2):null)+outcome('μ̂ = '+f(m.b)+' mV · σ̂² = '+f(m.v)+' mV²','橙线为矩估计拟合。'+(q.mode?'绿虚线为真实 N(3, 2²) 模型。':'切换后对比真实分布。'))
   }],
   [{n:5,mode:0},[['n','每批点数',2,50]],({n,mode})=>{
    const k=n-mode,r=repeated(n,2000).map(x=>4*x.variance*(n-1)/k)
    return choices({mode},'矩估计','无偏估计')+hist(r,0,16,'2000 批方差估计 / mV²')+table(['分母','理论期望','模拟平均'],[[k,f(4*(n-1)/k),f(avg(r))]])+outcome('真实方差 4 mV² · 分母 '+(mode?'n−1':'n'),'两种算法共用同一组残差平方和。')
   }])
 }
}

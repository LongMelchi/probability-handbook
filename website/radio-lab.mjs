import {pdf} from './math.mjs'
import {delayStudy,delayTest,oneRate,countLaw,independent,paired,design,trial,burst} from './radio-math.mjs'
const labs=(...ls)=>[(q,i)=>ls[i-1][2](q),ls.map(l=>l[0]),ls.map(l=>l[1])]
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const f=x=>Number(x.toFixed(5))
const pv=p=>p<.00001?'&lt; 0.00001':f(p)
const pp=x=>f(x*100)+' 个百分点'
const decision=(p,a=.05)=>p<=a?'拒绝 H₀':'不拒绝 H₀'
const alpha=['a','显著水平 %',1,10],size=['n','每组样本数',5,1000]
const drop=['d','降幅 ‰',1,10],goal=['g','目标功效 %',60,99]
const kinds=['正态','均匀','移位指数','对数正态＋常数','罕见尖峰']
const path=(pts,c)=>'<polyline fill="none" stroke="'+c+'" stroke-width="2" points="'+pts.map(p=>p.map(f).join(',')).join(' ')+'"/>'
const seed=q=>'<div class="actions"><button data-series="seed:'+(q.seed+1)+'">换一轮仿真</button></div>'
const bar=(x,w,y,h,c)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+c+'" opacity=".74"/>'
const blue='#45649b'
export function radioModels({toggle,table,outcome,svg,label,line,green,orange,pct}){
 const side=q=>toggle(q,'side',['左侧','双侧','右侧'])
 function normal(v,dir){
  const X=x=>182+36*x,Y=x=>132-255*pdf(x)
  const cut=dir===1?[-v.cut,v.cut]:[dir===2?v.cut:-v.cut]
  const reject=x=>dir===1?Math.abs(x)>=v.cut:dir===2?x>=v.cut:x<=-v.cut
  const pts=seq(181,i=>i/20-4.5)
  const marker=X(Math.max(-4.5,Math.min(4.5,v.value)))
  return svg(label(182,16,'标准正态 · 橙色为拒绝域')+
   pts.filter(reject).map(x=>bar(X(x),1.9,Y(x),132-Y(x),orange)).join('')+
   path(pts.map(x=>[X(x),Y(x)]),green)+line(20,132,344,132)+
   cut.map(x=>line(X(x),132,X(x),Y(x),orange)+label(X(x),151,+x.toFixed(3),orange)).join('')+
   line(marker,24,marker,132,blue)+label(182,174,'Z = '+f(v.value)+(Math.abs(v.value)>4.5?'（图外）':''),blue),'标准正态临界区与观测位置',182)
 }
 function hist(xs,title,standard=false){
  const low=standard?-4:Math.min(...xs),high=standard?4:Math.max(...xs)
  const step=(high-low)/32,bins=Array(32).fill(0)
  let out=0
  for(const x of xs){
   if(x<low||x>high)out++
   else bins[Math.min(31,Math.floor((x-low)/step))]++
  }
  const peak=Math.max(...bins,standard?xs.length*step*pdf(0):1)
  const Y=v=>136-104*v/peak
  return svg(label(182,16,title)+bins.map((v,i)=>bar(22+10*i,9,Y(v),136-Y(v),green)).join('')+
   (standard?path(seq(161,i=>[22+2*i,Y(xs.length*step*pdf(i/20-4))]),orange):'')+
   line(22,136,342,136)+label(34,156,+low.toFixed(2))+label(330,156,+high.toFixed(2))+
   label(182,156,standard?'图外 '+out+' 次':'时延 ms'),title+'频数直方图',164)
 }
 const radiodelay=labs(
  [{n:30,kind:3,mode:1,seed:7301},[size],q=>{
   const v=delayStudy(q.n,q.kind,q.seed),titles=['单次时延','分组均值','标准化统计量']
   return toggle(q,'kind',kinds)+toggle(q,'mode',titles)+seed(q)+
    hist([v.raw,v.means,v.scores][q.mode],kinds[q.kind]+' · '+titles[q.mode],q.mode===2)+
    outcome('每组 '+q.n+' 点，均值的模拟标准差 '+f(v.sd)+' ms','总体均值均为 20 ms。显示前 1500 个原始值或 1000 组汇总。标准化图的橙线为标准正态参照。')
  }],
  [{n:100,x:216,s:8,side:2,a:5},[size,['x','均值 × 10',150,250],['s','标准差 ms',1,25],alpha],q=>{
   const v=delayTest(q.x/10,q.s,q.n,q.side,q.a/100)
   return side(q)+normal(v,q.side)+table(['均值 ms','标准误 ms','近似 p'],[[q.x/10,f(v.se),pv(v.p)]])+
    outcome(decision(v.p,v.alpha),'基准 20 ms，n = '+q.n+'。小样本、强偏态或相关记录须另查近似质量。')
  }],
  [{n:30,seed:7301,mode:0},[size],q=>{
   const ns=[10,30,100,300,1000],n=q.mode?ns[4]:q.n
   const rates=kinds.map((name,i)=>[name,delayStudy(n,i,q.seed).alarms])
   return toggle(q,'mode',['滑杆样本量','对照 1000 点'])+seed(q)+
    table(['右侧检验','误报次数','误报率'],rates.map(([name,x])=>[name,x,pct(x/1000)]))+
    outcome('每组 '+n+' 点，标称水平 5%','每行在 μ = 20 时重复 1000 次。若误报率恰为 5%，模拟标准误约 0.69 个百分点。')
  }])
 function rates(v){
  return table(['右尾或所选方向','p 值'],[['正态',pv(v.p)],['连续性修正',pv(v.corrected)],['泊松近似',pv(v.poisson)],['二项精确',pv(v.exact)]])
 }
 function counts(n,p,k){
  const mean=n*p,sd=Math.sqrt(mean*(1-p)),lo=Math.max(0,Math.floor(mean-4*sd)),hi=Math.ceil(mean+4*sd+2)
  const xs=seq(hi-lo+1,i=>lo+i),w=320/xs.length
  const freq=xs.map(x=>countLaw(n,p,x).mass),peak=Math.max(...freq,pdf(0)/sd)
  const Y=v=>135-100*v/peak
  return svg(label(182,16,'二项计数 · 蓝线为正态密度')+
   freq.map((v,i)=>bar(22+w*i,w*.91,Y(v),135-Y(v),xs[i]>=k?orange:green)).join('')+
   path(seq(161,i=>[22+i*2,Y(pdf((lo-.5+i*xs.length/160-mean)/sd)/sd)]),blue)+
   line(22,135,342,135)+label(28,154,lo)+label(332,154,hi)+label(182,154,'丢包数 ≥ '+k+' 标橙',orange),'丢包次数概率与正态近似',165)
 }
 const radioloss=labs(
  [{k:130,a:5,side:2},[['k','丢包数',0,200],alpha],q=>{
   const v=oneRate(10000,q.k,.01,q.side,q.a/100)
   return side(q)+normal(v,q.side)+table(['丢包率','原假设标准误','近似 p'],[[pct(v.x),pct(v.se),pv(v.p)]])+
    outcome('正态近似 · '+decision(v.p,v.alpha),'10000 包，H₀ 边界为 1%，期望丢失 100 包。二项精确 p = '+pv(v.exact)+'。')
  }],
  [{mode:2},[],q=>{
   const n=10**(q.mode+2),k=Math.ceil(n*.0001+2*Math.sqrt(n*.0001)),v=oneRate(n,k,.0001)
   return toggle(q,'mode',['100','1 千','1 万','10 万','100 万'])+counts(n,.0001,k)+
    table(['总数','期望丢失','期望送达'],[[n,f(v.expected),f(n-v.expected)]])+
    outcome(v.adequate?'两类期望数都达到 10':'存在小于 10 的期望数','基准 0.01%，示例阈值为期望数加两倍泊松标准差后向上取整。10 是经验检查线。')
  }],
  [{k:3,mode:0},[['k','丢包数',0,15]],q=>{
   const n=q.mode?100000:10000,v=oneRate(n,q.k,.0001)
   return toggle(q,'mode',['1 万包','10 万包'])+counts(n,.0001,q.k)+rates(v)+
    outcome('精确右尾 · '+decision(v.exact),'观察 '+q.k+' 包丢失，基准 0.01%，α = 5%。离散右尾包含观测点自身。')
  }])
 const radiodiff=labs(
  [{m:10,n:10,side:2},[['m','旧方案 千包',1,100],['n','新方案 千包',1,100]],q=>{
   const v=independent(q.m*1000,20*q.m,q.n*1000,18*q.n,q.side)
   return side(q)+normal(v.score,q.side)+table(['方案','丢包 / 总数','丢包率'],[['旧',20*q.m+' / '+q.m*1000,'2%'],['新',18*q.n+' / '+q.n*1000,'1.8%']])+
    outcome('合并比例 '+pct(v.pooled)+'，p = '+pv(v.score.p),'旧减新，合并标准误 '+pp(v.se)+'。α = 5%，'+decision(v.score.p)+'。')
  }],
  [{mode:0,h:5},[['h','门槛 ‰',1,10]],q=>{
   const m=[10,100,1000][q.mode],v=independent(m*1000,20*m,m*1000,18*m)
   const X=x=>66+x*26000
   return toggle(q,'mode',['各 1 万','各 10 万','各 100 万'])+
    svg(label(182,17,'丢包率降幅 · 95% 双侧区间')+line(12,68,350,68,'#c3cbc5')+line(66,40,66,92)+label(66,111,'0')+
     line(X(q.h/1000),34,X(q.h/1000),95,orange)+label(X(q.h/1000),111,q.h/10+'%',orange)+
     line(X(v.interval[0]),68,X(v.interval[1]),68,blue)+line(X(v.diff),60,X(v.diff),76,blue),'降幅区间和工程门槛',120)+
    table(['每组包数','改善右尾 p','每万包少丢'],[[m*1000,pv(v.score.p),20]])+
    outcome('降幅区间 ['+v.interval.map(x=>f(100*x)).join(', ')+'] 个百分点','门槛 '+pp(q.h/1000)+'。'+
    (v.interval[0]>q.h/1000?'区间整体超过门槛。':v.interval[1]<q.h/1000?'区间整体低于门槛。':'区间仍覆盖门槛。'))
  }],
  [{both:160},[['both','共同丢包',0,180]],q=>{
   const v=paired(200,180,q.both)
   return table(['10000 对','新丢','新到'],[['旧丢',q.both,v.a],['旧到',v.b,9620+q.both]])+
    outcome('不一致的 '+(v.a+v.b)+' 对，双侧 p = '+pv(v.p),'精确 McNemar 检验。旧丢新到 '+v.a+' 对，旧到新丢 '+v.b+' 对。边际丢包数固定为 200、180。')
  }])
 const radioplan=labs(
  [{n:10,d:1,a:5},[['n','每组 万包',1,100],drop,alpha],q=>{
   const d=design(.02,(20-q.d)/1000,q.a/100),p=d.power(q.n*10000)
   const X=x=>20+3.2*x,Y=y=>144-115*y
   return svg(label(182,15,'功效 · 橙线为 90%')+line(20,144,340,144)+line(20,Y(.9),340,Y(.9),orange)+
    path(seq(201,i=>[X(i/2),Y(d.power(i*5000))]),green)+line(X(q.n),144,X(q.n),Y(p),blue)+
    label(182,164,'每组 0 至 100 万包'),'等量两组的近似检出率',170)+
    outcome('检出率 '+pct(p)+'，漏报率 '+pct(1-p),'旧方案 2%，新方案 '+pct((20-q.d)/1000)+'。每组 '+q.n+' 万包，单侧 α = '+q.a+'%。')
  }],
  [{d:1,g:90,a:5,r:100},[drop,goal,alpha,['r','总速率 包/秒',10,500]],q=>{
   const d=design(.02,(20-q.d)/1000,q.a/100,q.g/100)
   return table(['每组包数','合计包数','分钟'],[[d.n,2*d.n,f(2*d.n/q.r/60)]])+
    outcome('规划降幅 '+pp(q.d/1000)+'，目标 '+q.g+'%','单侧 α = '+q.a+'%，两组顺序发送，合计每秒 '+q.r+' 包。按正态近似向上取整，未计切换与等待时间。')
  }],
  [{mode:1,d:1,g:90,seed:7343},[drop,goal],q=>{
   const b=(20-q.d)/1000,d=design(.02,b,.05,q.g/100),t=trial(d.n,.02,q.mode?b:.02,.05,q.seed)
   return toggle(q,'mode',['没有改善','目标改善'])+seed(q)+
    table(['每组包数','拒绝次数','频率'],[[d.n,t.hits,pct(t.rate)]])+
    outcome(q.mode?'目标降幅 '+pp(q.d/1000)+' · 检出率':'两组均为 2% · 误报率','独立二项抽样 2000 轮。理论参照 '+pct(q.mode?d.power(d.n):.05)+'，模拟标准误约 '+pp(Math.sqrt(t.rate*(1-t.rate)/2000))+'。')
  }])
 const radioqa=labs(
  [{late:25,missing:70,mode:0},[['late','迟到包',0,150],['missing','未到包',0,150]],q=>{
   const k=q.late+q.missing,v=oneRate(10000,k,.01,q.mode?0:2)
   return toggle(q,'mode',['查超限','证明达标'])+table(['合格包','不合格包','按时交付率'],[[10000-k,k,pct(1-k/10000)]])+
    outcome('精确 p = '+pv(v.exact)+' · '+(v.exact<=.05?(q.mode?'支持达标':'检出超限'):'证据不足'),
    '以 99% 为交付基准，差值 '+pp((100-k)/10000)+'。对失败率做'+(q.mode?'左':'右')+'侧检验，α = 5%。')
  }],
  [{w:10,k:13},[['w','每组包数',1,20],['k','失败组数',0,30]],q=>{
   const v=burst(1000,q.k,q.w)
   return table(['计数方式','失败 / 总数','右尾 p'],[['按包',q.k*q.w+' / '+1000*q.w,pv(v.naive.exact)],['按组',q.k+' / 1000',pv(v.actual.exact)]])+
    outcome('独立组模型 · '+decision(v.actual.exact),'组内 '+q.w+' 包完全同步失效，组间独立。正确标准误为逐包独立假设下的 '+f(v.ratio)+' 倍。包数增加未增加独立组数。')
  }],
  [{mode:0},[],q=>{
   const [k,side,name]=[[95,0,'证明达标'],[130,2,'查超限'],[70,0,'证明达标']][q.mode]
   const v=oneRate(10000,k,.01,side),key='reply'+q.mode,answer=v.exact>.05?2:side?1:0
   const options=['支持达标','检出超限','证据不足']
   return toggle(q,'mode',['记录 A','记录 B','记录 C'])+
    outcome('目标 · '+name+'，按时交付 '+(10000-k)+' / 10000','各包独立，按时交付率要求 99%。事先指定单侧二项精确检验，α = 5%。请选择报告结论。')+
    toggle(q,key,options)+(q[key]==null?'':outcome((answer===q[key]?'判读正确':'重新核对假设')+' · '+options[answer],
    '失败率较 1% 偏离 '+pp((k-100)/10000)+'。'+(side?'右':'左')+'尾 p = '+pv(v.exact)+'。'+(answer===2?'未证明达标也不能直接判为超限。':'结论限定在本次抽样工况。')))
  }])
 return {radiodelay,radioloss,radiodiff,radioplan,radioqa}
}

import {pdf} from './math.mjs'
import {tPDF} from './surveying-math.mjs'
import {z} from './interval-math.mjs'
import {testMean,twoGroups,pairs,original,detector,powerPlan,family,looks,tost,upper} from './testing-math.mjs'
const labs=(...ls)=>[(q,i)=>ls[i-1][2](q),ls.map(l=>l[0]),ls.map(l=>l[1])]
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const f=x=>Number(x.toFixed(5))
const pv=x=>x===0?'低于数值精度':x<.0001?x.toExponential(3):x>.99999&&x<1?'> 0.99999':f(x)
const alpha=['a','显著水平 %',1,10],nRange=['n','样本数',3,100]
const poly=(pts,c)=>'<polyline fill="none" stroke="'+c+'" stroke-width="2" points="'+pts.map(p=>p.map(f).join(',')).join(' ')+'"/>'
const area=(pts,c)=>'<polygon fill="'+c+'" opacity=".32" points="'+pts.map(p=>p.map(f).join(',')).join(' ')+'"/>'
const blue='#45649b'
const decision=v=>v.reject?'拒绝 H₀':'不拒绝 H₀'
const limits=v=>'['+v.map(f).join(', ')+']'
export function testingModels({toggle,table,outcome,svg,label,line,green,orange,pct}){
 const modes=(q,...names)=>toggle(q,'mode',names)
 const side=q=>toggle(q,'side',['左侧','双侧','右侧'])
 function graph(q,v,unit){
  const {value,cut,df,side:d,x,mu,se}=v
  const R=Math.max(4,cut+.7,Math.min(Math.abs(value)+.5,7))
  const X=u=>182+145*u/R,F=u=>df==null?pdf(u):tPDF(u,df)
  const Y=u=>130-90*F(u)/F(0)
  const val=u=>q.axis?f(mu+u*se):f(u)
  const marker=Math.max(-R,Math.min(R,value))
  const pts=seq(221,i=>-R+2*R*i/220).concat([-cut,cut,-marker,marker]).sort((a,b)=>a-b)
  const points=arr=>arr.map(u=>[X(u),Y(u)])
  const shade=(a,b,c)=>area([[X(a),130],...points(pts.filter(u=>u>=a&&u<=b)),[X(b),130]],c)
  let g=label(182,18,q.tail?'蓝色 · p 值区域':'橙色 · 拒绝域',q.tail?blue:orange)
  for(const sign of [-1,1]){
   if(d!==1&&d!==sign+1)continue
   const edge=q.tail?(d===1?sign*Math.abs(marker):marker):sign*cut
   g+=sign<0?shade(-R,edge,q.tail?blue:orange):shade(edge,R,q.tail?blue:orange)
   g+=line(X(sign*cut),Y(sign*cut),X(sign*cut),130,orange)
  }
  g+=poly(points(pts),green)+line(37,130,327,130)+line(X(marker),33,X(marker),130,blue)
  g+=label(182,151,(q.axis?unit:df==null?'Z':'t')+' · 观测 '+(Math.abs(value)>R?'超出图示 ':'')+val(value),blue)
  const critical=d===1?val(-cut)+' / '+val(cut):val(d?cut:-cut)
  return toggle(q,'axis',['标准化','原单位'])+toggle(q,'tail',['拒绝域','p 值区域'])+
   svg(g,'蓝线为观测，橙线为临界点，阴影按选择显示',162)+
   table(['统计量','临界点','p 值'],[[f(value),critical,pv(v.p)]])+outcome(decision(v)+' · α = '+v.alpha,
    ['左尾','双尾','右尾'][d]+'，'+(df==null?'标准正态':'自由度 '+f(df))+'。'+(q.axis?'横轴原单位为 '+unit+'。':'标准误 '+f(se)+' '+unit+'。')+'尾概率按完整分布计算。')
 }
 function bench(init,sliders,unit,get,extra=()=>'',showSide=true){
  return [{axis:0,tail:0,a:5,side:1,...init},[...sliders,alpha],q=>{
   const v=get(q)
   return (showSide?side(q):'')+graph(q,v,unit)+extra(q,v)
  }]
 }
 function band(ci,target,title){
  const l=Math.min(target,ci[0]),u=Math.max(target,ci[1])
  const X=x=>35+294*(x-l)/(u-l)
  return svg(label(182,17,title)+line(X(target),25,X(target),58,orange)+line(X(ci[0]),42,X(ci[1]),42)+
   [0,1].map(i=>line(X(ci[i]),36,X(ci[i]),48)).join('')+label(182,76,limits(ci)),'绿色为区间，橙色为假设值',84)
 }
 const directions=(q,get)=>table(['方向','p 值','决策'],['左侧','双侧','右侧'].map((name,side)=>{
  const v=get({...q,side})
  return [name,pv(v.p),decision(v)]
 }))
 const chip=q=>testMean(q.x,q.mu,10/Math.sqrt(q.n),null,q.side,q.a/100)
 const chipLab=axis=>bench({x:96,mu:100,n:25,side:0,axis},[['mu','基准 / mW',95,105],['x','样本均值 / mW',90,110],nRange],'mW',chip,
  q=>axis?'<p>H₀　μ '+['≥','=','≤'][q.side]+' '+q.mu+'　H₁　μ '+['&lt;','≠','&gt;'][q.side]+' '+q.mu+'</p>':directions(q,chip))
 const sig=[['amp','信号幅度 × 10',1,30],['s','噪声 σ',1,5],['n','独立采样数',1,16],['h','门限 × 10',-10,40]]
 function signal(roc){
  return [{amp:10,s:1,n:4,h:5},sig,q=>{
   const a=q.amp/10,h=q.h/10,{se,fa,miss,power}=detector(a,q.s,q.n,h)
   const lo=Math.min(-3.5*se,h-.2),hi=Math.max(a+3.5*se,h+.2)
   const X=x=>32+300*(x-lo)/(hi-lo),Y=(x,m)=>124-93*Math.exp(-.5*((x-m)/se)**2)
   const pts=seq(200,i=>lo+(hi-lo)*i/199).concat(h).sort((x,y)=>x-y)
   let g=label(105,17,'无信号',orange)+label(262,17,'有信号')
   for(const m of [0,a]){
    const c=m?green:orange,points=arr=>arr.map(x=>[X(x),Y(x,m)])
    const part=pts.filter(x=>m?x<=h:x>=h)
    g+=area([[X(part[0]),124],...points(part),[X(part.at(-1)),124]],c)+poly(points(pts),c)
   }
   g+=line(X(h),25,X(h),124,blue)+label(182,144,'均值门限 '+h+' · 标准误 '+f(se))
   if(roc){
    const P=x=>[42+x*280,292-126*(x===0?0:x===1?1:upper(z(1-x)-a/se))]
    g+=line(42,166,42,292)+line(42,292,322,292)+line(42,292,322,166,'#9da89e')+poly(seq(151,i=>P(i/150)),green)+
    '<circle cx="'+(42+280*fa)+'" cy="'+(292-126*power)+'" r="5" fill="'+orange+'"/>'+label(182,316,'横轴虚警率 · 纵轴功效')+label(25,171,1)+label(27,295,0)+label(325,308,1)
   }
   return svg(g,'橙色阴影为虚警，绿色阴影为漏检，蓝线为门限',roc?322:153)+table(['虚警 α','漏检 β','功效'],[[pct(fa),pct(miss),pct(power)]])+
    outcome('幅度 '+a+' · σ = '+q.s+' · n = '+q.n,roc?'移动门限，橙点沿 ROC 移动。对角线代表无区分能力。':'门限向右移动时，虚警减少，漏检增加。')
  }]
 }
 const power=[{d:2,s:10,a:5,goal:80,mode:0},[['d','最小差异',1,10],['s','总体 σ',1,20],alpha,['goal','目标功效 %',60,99]],q=>{
  const plan=powerPlan(q.d,q.s,q.a/100,q.goal/100,q.mode===1)
  return modes(q,'单侧','双侧')+table(['样本数','功效'],[...(plan.prev==null?[]:[[plan.n-1,pct(plan.prev)]]),[plan.n,pct(plan.achieved)]])+
   outcome('至少 '+plan.n+' 个独立样本','已知方差的单样本 Z 检验。标准化差异 '+f(q.d/q.s)+'。逐个核对最小整数。')
 }]
 const volt=q=>testMean(q.x,q.mu,q.s/Math.sqrt(q.n),null,q.side,q.a/100)
 const voltage=(side,axis)=>bench({x:4,mu:0,n:16,s:8,side,axis},[['mu','基准偏移 / mV',-5,5],['x','均值偏移 / mV',-10,10],['s','σ / mV',2,15],nRange],'mV',volt,(q,v)=>axis?outcome('均值 '+(5000+q.x)+' mV','基准 '+(5000+q.mu)+' mV，绝对偏移 '+Math.abs(q.x-q.mu)+' mV。'):directions(q,volt))
 const battery=q=>testMean(q.x,3000,q.s/Math.sqrt(q.n),q.n-1,q.side,q.a/100)
 const cell=(axis,side)=>bench({x:3020,s:24,n:9,axis,side},[['x','均值 / mAh',2970,3050],['s','S / mAh',10,60],nRange],'mAh',battery,(q,v)=>axis?outcome('对照边界 3000 mAh','本批 S = '+q.s+' mAh，代入当前批次的标准误。'):
   table(['自由度','临界值','拒绝门槛距离'],[4,q.n-1,30,null].map(df=>{
    const r=testMean(q.x,3000,v.se,df,q.side,q.a/100)
    return [df??'正态',f(r.cut),f(v.se*r.cut)+' mAh']
   }))+'<small>固定这批数据的标准误，单独比较参考分布。只有自由度 '+(q.n-1)+' 的行对应当前样本。</small>')
 function groups(method,idx,hardware=false){
  const defaults=hardware?{m:8,n:24,a1:8,b:3,d:5}:{m:10,n:12,a1:4,b:6,d:4}
  return bench({...defaults,axis:idx},[['d','甲减乙',-10,12],['a1','甲标准差',1,12],['b','乙标准差',1,12],['m','甲组样本数',3,45],['n','乙组样本数',3,45]],hardware?'ms':'℃',
   q=>twoGroups(q.d,q.a1,q.b,q.m,q.n,method,q.a/100,q.side),
   (q,v)=>'<p>'+({pool:'未知等方差 · 合并 t',known:'两组方差已知 · Z',welch:'异方差 · Welch t'}[method])+'，标准误 '+f(v.se)+'</p>')
 }
 const compareGroups=hardware=>[{a:5,...(hardware?{m:8,n:24,a1:8,b:3,d:5}:{m:10,n:12,a1:4,b:6,d:4})},[['m','甲组样本数',3,45],['n','乙组样本数',3,45],['a1','甲标准差',1,12],['b','乙标准差',1,12],alpha],q=>{
  const rows=['pool','welch'].map((method,i)=>{
   const v=twoGroups(q.d,q.a1,q.b,q.m,q.n,method,q.a/100)
   return [i?'Welch':'合并',f(v.se),f(v.df),pv(v.p)]
  })
  return table(['方法','标准误','自由度','双侧 p'],rows)+outcome('甲 '+q.m+' 个 · 乙 '+q.n+' 个 · α = '+q.a+'%','观测差 '+q.d+(hardware?' ms':' ℃')+'。先确认设计与方差条件，再比较结果。')
 }]
 const print=q=>testMean(q.x/100,q.mu/100,.12/Math.sqrt(q.n),q.n-1,1,q.a/100)
 const printLab=axis=>bench({x:1010,mu:1000,n:8,axis},[['mu','假设值 / 0.01 mm',995,1015],['x','均值 / 0.01 mm',990,1020],nRange],'mm',print,
  (q,v)=>band(v.ci,v.mu,(100-q.a)+'% 均值区间 · 假设值 '+v.mu)+(axis?'':table(['候选值 / mm','双侧 p','决策'],[-1,0,1].map(k=>{
   const r=print({...q,mu:q.mu+k})
   return [f(r.mu),pv(r.p),decision(r)]
  }))),false)
 const pairLab=detail=>[{shift:0,gain:0,a:5},[['shift','新版错开行数',0,4],['gain','额外节省 / ms',-5,5],alpha],q=>{
  const {y,diff,r,mean,sd,independent}=pairs(q.shift,q.gain)
  const v=testMean(mean,0,sd/Math.sqrt(5),4,1,q.a/100)
  const Y=x=>170-(x-45)*.76
  const g=label(76,16,'旧 / ms')+label(288,16,'新 / ms')+original.map((x,i)=>{
   const c=diff[i]<0?orange:green
   return label(46,Y(x)+4,x)+line(73,Y(x),291,Y(y[i]),c)+label(317,Y(y[i])+4,y[i],c)
  }).join('')
  const m=Math.max(...diff.map(Math.abs)),X=x=>182+x*136/m
  const dots=diff.map((x,i)=>'<circle cx="'+X(x)+'" cy="'+(31+i*12)+'" r="4" fill="'+(x<0?orange:green)+'"/>').join('')
  return (detail?svg(label(182,16,'配对差 / ms')+line(182,23,182,86)+dots+label(182,107,diff.join('  ·  ')),'每行一个差值，竖线为零',114):svg(g,'配对图片两版耗时',174))+
   table(['平均差','差值 S','相关系数'],[[mean,f(sd),f(r)]])+outcome('错开 '+q.shift+' 行 · t = '+f(v.value)+' · p = '+pv(v.p),
    (q.shift?'错配仅供反例，结论无效。':decision(v)+'，α = '+v.alpha+'。')+'配对标准误 '+f(v.se)+' ms，忽略配对时 '+f(independent)+' ms。')
 }]
 return {
  hsetup:labs(chipLab(1),chipLab(0),
   [{n:25,x:96,a:5},[['x','均值 / mW',90,110],nRange,alpha],q=>{
    const se=10/Math.sqrt(q.n),c=z(1-q.a/100)
    const rows=[100,99,98,97,96].map(mu=>[mu,f(mu-c*se),pv(upper((mu-q.x)/se))])
    return table(['目标上界','左侧临界点','p 值'],rows)+outcome('观测 '+q.x+' mW · n = '+q.n,'每行重新定义问题。要求至少降低 3 mW 时，边界为 97 mW。')
   }]),
  herrors:labs(signal(false),signal(true),power),
  hpvalue:labs(
   bench({n:100,d:2,tail:1},[['d','平均节省 / ms',-5,6],['n','测试次数',5,500]],'ms',q=>testMean(q.d,0,10/Math.sqrt(q.n),null,q.side,q.a/100),
    q=>'<p>标准化效应 '+f(q.d/10)+' · 工程目标 3 ms</p>'),
   [{m:20,a:5},[['m','独立指标数',1,80],alpha],q=>{
    const a=q.a/100
    return table(['策略','单项水平','至少一次误报'],[['不校正',pct(a),pct(family(q.m,a))],['Bonferroni',pct(a/q.m),pct(family(q.m,a/q.m))]])+
     outcome(q.m+' 个真原假设','独立时可精确计算。Bonferroni 上界不要求独立。')
   }],
   [{k:10,a:5,seed:7103},[['k','查看次数',1,20],alpha],q=>{
    const p=looks(q.k,q.a/100,q.seed)
    return table(['只看终点','随时停止','校正后'],[[pct(p.fixed),pct(p.any),pct(p.corrected)]])+outcome(q.k+' 次查看 · 5000 条路径','零效应，种子 '+q.seed+'，每轮增加等量独立正态观测。每次都使用累计数据。校正后单次水平 '+pct(q.a/100/q.k)+'。')+
     '<div class="actions"><button data-series="seed:'+(q.seed+1)+'">换样本</button></div>'
   }]),
  hzmean:labs(voltage(1,1),voltage(2,0),
   [{n:16,s:8,a:5,d:4},[nRange,['s','σ / mV',1,15],['d','真实漂移 / mV',1,10],alpha],q=>{
    const c=z(1-q.a/200),se=q.s/Math.sqrt(q.n),v=q.d/se
    return table(['样本数','临界偏移','双侧功效'],[1,2,4].map(k=>[k*q.n,f(c*se/Math.sqrt(k)),pct(upper(c-v*Math.sqrt(k))+upper(c+v*Math.sqrt(k)))]))+
     outcome('真实漂移 '+q.d+' mV','临界偏移取绝对值。增加样本数使原单位的拒绝门槛向零靠近。')
   }]),
  htmean:labs(cell(1,2),cell(0,2),
   [{x:3020,n:9,a:5},[['x','均值 / mAh',2980,3040],nRange,alpha],q=>{
    const rows=[null,q.n-1].map(df=>{
     const v=testMean(q.x,3000,24/Math.sqrt(q.n),df,2,q.a/100)
     return [df?'t':'误用 Z',f(v.cut),pv(v.p),decision(v)]
    })
    return table(['方法','临界点','右尾 p','结论'],rows)+outcome('样本均值 '+q.x+' · 自由度 '+(q.n-1),'两行均以样本 S = 24 计算。只有 t 符合这里的正态未知方差条件。')
   }]),
  hind:labs(groups('known',1),groups('pool',0),compareGroups(false)),
  hdual:labs(printLab(1),printLab(0),
   [{x:4,s:4,d:10,a:5},[['x','均值偏移 / μm',-15,15],['s','标准误 / μm',1,10],['d','等效界限 / μm',5,25],alpha],q=>{
    const v=tost(q.x,q.s,19,q.d,q.a/100)
    return band(v.ci,0,(100-2*q.a)+'% 区间 · 单位 μm')+table(['下界检验 p','上界检验 p'],[[pv(v.lower),pv(v.upper)]])+
     outcome(v.equivalent?'支持等效':'尚不能确认等效','预设范围 ±'+q.d+' μm，自由度 19。两项单侧检验都须通过。')
   }]),
  hpair:labs(pairLab(false),pairLab(true),
   bench({d:5,gain:0},[['gain','额外节省 / ms',-5,5],['d','假设差 / ms',0,8]],'ms',q=>testMean(5+q.gain,q.d,1/Math.sqrt(5),4,q.side,q.a/100),
    q=>'<p>保留原配对，平均节省 '+(5+q.gain)+' ms，差值 S = 1 ms。</p>')),
  hwelch:labs(groups('welch',1,true),compareGroups(true),
   [{m:8,n:24,mode:0,a:5},[['m','甲样本数',3,45],['n','乙样本数',3,45],alpha],q=>{
    const [sa,sb]=q.mode?[3,8]:[8,3]
    const v=twoGroups(5,sa,sb,q.m,q.n,'welch',q.a/100)
    return modes(q,'甲波动更大','乙波动更大')+band(v.ci,0,'甲减乙 · '+(100-q.a)+'% 区间 / ms')+
     outcome('近似自由度 '+f(v.df)+' · p = '+pv(v.p),'甲乙标准差 '+sa+'、'+sb+' ms。固定均值差 5 ms，改变各组的标准误贡献。')
   }])
 }
}

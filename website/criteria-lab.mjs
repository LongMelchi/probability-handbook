import {compare,period,fusion,miss,shrink,noise,pilot} from './criteria-math.mjs'
const labs=(...ls)=>[(q,i)=>ls[i-1][2](q),ls.map(l=>l[0]),ls.map(l=>l[1])]
const f=x=>Math.abs(x)>0&&Math.abs(x)<.0001?x.toExponential(2):Number(x.toFixed(4))
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const path=(pts,c,dash='')=>'<polyline points="'+pts.map(p=>p.join(',')).join(' ')+'" stroke="'+c+'" stroke-dasharray="'+dash+'" stroke-width="2.2" fill="none"/>'
const nRange=['n','每批样本 n',2,60],aRange=['a','真幅度 A',0,8],cRange=['c','保留比例 %',0,100]
const bRange=['b','乙标准差',1,5],weight=['w','甲权重 %',0,100],vRange=['v','噪声方差',1,10]
const button=(cmd,label)=>'<button data-series="'+cmd+'">'+label+'</button>'
const colors=['#10634e','#bd501e','#4c5da0']
export function criteriaModels({toggle,table,outcome,svg,label,line,green,orange}){
 function curve(title,lo,hi,fn,at,mark,ref){
  const xs=seq(151,i=>lo+(hi-lo)*i/150)
  const max=Math.max(...xs.map(fn),ref||0,1e-10)
  const X=x=>43+288*(x-lo)/(hi-lo),Y=v=>138-v/max*99
  let g=label(182,17,title)+line(43,39,43,138)+line(43,138,331,138)
  if(ref!=null)g+=path([[43,Y(ref)],[331,Y(ref)]],colors[2],'5 4')
  g+=path(xs.map(x=>[X(x),Y(fn(x))]),green)
  g+=line(X(at),138,X(at),Y(fn(at)),orange)+'<circle cx="'+X(at)+'" cy="'+Y(fn(at))+'" r="4.5" fill="'+orange+'"/>'
  return svg(g+label(20,42,Number(max.toPrecision(3)))+label(43,158,lo)+label(331,158,hi)+label(186,158,mark+' '+f(at)+' → '+f(fn(at)),orange),title,168)
 }
 function dist({values,target,names},count){
  const all=values.flat()
  const lo=Math.min(target,...all),hi=Math.max(target,...all),span=hi-lo||1
  const left=lo-span*.04,right=hi+span*.04
  const X=x=>40+286*(x-left)/(right-left)
  const bins=values.map(xs=>{
   const h=Array(40).fill(0)
   for(const x of xs)h[Math.floor((x-left)*40/(right-left))]++
   return h
  })
  const top=Math.max(...bins.flat())
  let g=line(40,120,326,120)+label(21,40,top)+line(40,36,40,120)
  g+=path([[X(target),28],[X(target),120]],'#706553','3 3')
  for(const [i,h] of bins.entries()){
   g+=label((i+.5)*364/names.length,16,names[i],colors[i])
   g+=path(h.map((v,j)=>[40+(j+.5)*286/40,120-84*v/top]),colors[i],['','5 2','2 2'][i])
  }
  return svg(g+label(42,141,Number(left.toPrecision(3)))+label(322,141,Number(right.toPrecision(3)))+label(182,141,'真值 '+target+' · 批数 '+count),'同批估计值频数折线，竖虚线为真值，纵轴为批数',150)
 }
 function bench(kind,settings,ranges,unit,hint){
  return [{seed:6301,count:100,view:0,...settings},ranges,q=>{
   const data=compare(kind,q)
   const stats=q.view?data.theory:data.stats
   const rows=[['均值',...stats.map(s=>f(s.bias+data.target))],...['bias','variance','mse','rmse'].map((k,j)=>[['偏差','方差','MSE','RMSE'][j],...stats.map(s=>f(s[k]))])]
   return '<div class="actions">'+button('count:1','首批')+button('step','单步')+button('play',q.playing?'暂停':'播放')+button('finish','万批')+button('seed:'+(q.seed+1),'换样本')+'</div>'+
    dist(data,q.count)+toggle(q,'view',['模拟指标','理论指标'])+table([q.view?'理论':'模拟',...data.names],rows)+
    outcome(unit+' · 种子 '+q.seed,'图示模拟分布，表内方差与 MSE 用平方单位。'+(q.view?'理论值不随批数变。':q.count===1?'只有一批，经验方差为零，无法判断长期波动。':'经验偏差和方差按批数 B 计算。')+hint)
  }]
 }
 const scanBench=mode=>bench('scan',{mode,n:5},[nRange],'周期 / s',mode?'两倍首项始终只用第一条记录。':'每批独立均匀等待，周期 20 s。')
 return {
  critbias:labs(
   [{n:5},[nRange],q=>{
    const [m,u]=period(q.n)
    return curve('样本最大值的期望 / s',1,60,x=>20*x/(x+1),q.n,'n',20)+
     table(['规则','期望 / s','偏差 / s'],[['最大值',f(20+m.bias),f(m.bias)],['修正最大值',20,u.bias]])+
     outcome('修正系数 '+f(1+1/q.n),'蓝虚线为真值 20 s。修正可以消去平均偏差，单次结果仍会波动。')
   }],
   [{t:20,c:12},[['t','真实周期 / s',5,40],['c','系数 × 10',8,16]],q=>{
    const m=15*q.c/10,b=q.t*(q.c/12-1)
    return table(['样本最大值','修正估计','理论偏差'],[['15 s',f(m)+' s',f(b)+' s']])+outcome('五点样本 · 系数 '+q.c/10,q.t<15?'该周期无法产生 15 s 的记录。表中偏差按该总体重新抽样计算。':'单次误差 '+f(m-q.t)+' s。改变真周期，观察哪一个系数对所有周期都无偏。')
   }],scanBench(0)),
  critweight:labs(
   [{b:2,w:50},[bRange,weight],q=>{
    const a=fusion(1,q.b,q.w/100)
    return curve('融合方差 · 甲权重 / %',0,100,w=>fusion(1,q.b,w/100).v,q.w,'权重')+
    outcome('最优甲权重 '+f(100*a.best)+'% · 方差 '+f(a.min),'两路独立，甲标准差 1。当前方差 '+f(a.v)+'，等权方差与最优方差之比 '+f(a.equal/a.min)+'。')
   }],
   [{b:2,r:50},[bRange,['r','相关系数 × 100',-90,90]],q=>{
    const a=fusion(1,q.b,.5,q.r/100),w=fusion(1,q.b,0).best
    return table(['权重策略','甲权重','方差'],[['等权',.5,f(a.v)],['假定独立',f(w),f(fusion(1,q.b,w,q.r/100).v)],['允许负权',f(a.best),f(a.min)]])+
     outcome('相关系数 '+q.r/100,a.best>1?'若禁止负权，最优解改为只用甲。':'这里固定两个边缘方差，只改变噪声的相关性。')
   }],bench('mic',{n:2,b:2},[bRange],'声压 / mPa','每批一对独立噪声，甲标准差 1。')),
  critlimit:labs(
   [{n:20,e:1},[['n','样本数',1,200],['e','误差门槛 / s',1,10]],q=>{
    const p=miss(q.n,q.e)
    return curve('最大值估计的超差概率',1,200,n=>miss(n,q.e),q.n,'n',.05)+outcome('超差 '+f(100*p)+'% · 门槛 '+q.e+' s','真周期 20 s。把超差概率压到蓝虚线 5% 以下，至少需要 '+(Math.floor(Math.log(.05)/Math.log(1-q.e/20))+1)+' 次。')
   }],
   [{n:10},[nRange],q=>{
    const m=period(q.n)
    return table(['规则','偏差','方差','一致'],[0,3,2].map((i,j)=>[['最大值','两倍首项','两倍均值'][j],f(m[i].bias),f(m[i].variance),i===3?'否':'是']))+outcome('每批 '+q.n+' 项','比较 n 增大时的变化。只用首项，误差超过 1 s 的概率始终为 95%。')
   }],scanBench(1)),
  critrisk:labs(
   [{b:2,s:2},[['b','偏差',-10,10],['s','标准差',1,12]],q=>{
    const d=(x,m,s)=>Math.exp(-.5*((x-m)/s)**2)/s
    const points=(m,s)=>seq(181,i=>[32+i*300/180,133-108*Math.min(q.s,10)*d(70+i/3,m,s)])
    return svg(label(182,17,'估计分布 · 竖线为真值')+line(182,25,182,133,'#837d6d')+path(points(100,10),green)+path(points(100+q.b,q.s),orange)+label(32,151,'70')+label(182,151,'100')+label(332,151,'130'),'两条同尺度正态密度曲线',160)+
    table(['估计','偏差²','方差','MSE'],[['绿',0,100,100],['橙',q.b**2,q.s**2,q.b**2+q.s**2]])+outcome('橙线中心 '+(100+q.b),'均方误差衡量到真值的平方距离。两条曲线的显示比例一致。')
   }],
   [{n:4,a:1,c:80},[nRange,aRange,cRange],q=>{
    const v=16/q.n,m=shrink(q.a,v,q.c/100)
    return curve('均方误差 · 保留比例 / %',0,100,x=>shrink(q.a,v,x/100).mse,q.c,'比例',v)+
    outcome('偏差² '+f(m.bias**2)+' + 方差 '+f(m.variance)+' = '+f(m.mse),'蓝虚线为不收缩时的误差。已知真值时最优比例 '+f(100*q.a**2/(q.a**2+v))+'%，只作仿真参照。')
   }],bench('weak',{n:4,a:1,c:80},[nRange,aRange,cRange],'幅度 / mV','单点噪声标准差 4 mV。')),
  critrepeat:labs(
   [{n:5},[nRange],q=>{
    const rows=[q.n-1,q.n,q.n+1].map(d=>[d,...Object.values(noise(q.n,d)).slice(0,3).map(f)])
    return table(['分母','偏差','方差','MSE'],rows)+outcome('每批 '+q.n+' 帧 · 真方差 1','在同一正态模型下，先预测哪种规则最接近真方差，再到实验三验证。')
   }],
   [{n:5,k:0},[nRange,['k','分母偏移',-1,6]],q=>{
    const v=noise(q.n,q.n+q.k)
    return curve('理论 MSE · 分母 n + k',-1,6,k=>noise(q.n,q.n+k).mse,q.k,'k')+
     outcome('分母 '+(q.n+q.k)+' · MSE '+f(v.mse),'真方差 1。连续改变分母时，最低点在 n+1。')
   }],bench('dark',{n:5},[nRange],'方差 / 灰度²','同批暗场作差，三种分母共用一个平方和。')),
  critinfo:labs(
   [{n:4,a:1,v:2},[nRange,['a','基准幅度',1,5],vRange],q=>{
    const p=pilot(q.n,q.a,q.v)
    return curve('相对似然 · 假设增益',.5,1.5,x=>Math.exp(-p.info*(x-1)**2/2),1,'峰值')+
    table(['总能量','平均信噪比','信息量','下界'],[[p.energy,f(p.snr)+' dB',f(p.info),f(p.limit)]])+
    outcome('导频交替取 '+q.a+' 和 '+2*q.a,'仿真真增益为 1。固定拟合峰值为 1，只比较曲率。信噪比按每个实采样点的平均信号功率计算。')
   }],
   [{n:5,mode:0},[nRange],q=>{
    const u=period(q.n)[1]
    return toggle(q,'mode',['正态均值','均匀上限'])+(q.mode?
     table(['内点得分','误套下界','修正最大值方差'],[[f(-q.n/20),f(400/q.n**2),f(u.variance)]])+outcome('n = '+q.n+' · 得分均值非零','真周期 20 s。积分上限随参数移动，遗漏边界项后得到的数字不构成下界。'):
     table(['得分均值','信息量','均值方差'],[[0,q.n,f(1/q.n)]])+outcome('n = '+q.n+' · 达到下界','独立正态，已知方差 1。支持集固定，样本均值无偏。'))
   }],bench('pilot',{n:4,v:2},[nRange,vRange],'增益 · 无量纲','导频交替为 1 和 2，匹配估计的理论方差就是下界。'))
 }
}

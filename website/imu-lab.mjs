import {samples,stats} from './math.mjs'
import {law,tails,varianceTest,compare,measure,integration,power,plan,levene,falseAlarms,challenge} from './imu-math.mjs'
const labs=(...ls)=>[(q,i)=>ls[i-1][2](q),ls.map(l=>l[0]),ls.map(l=>l[1])]
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const f=x=>Number(x.toFixed(4))
const prob=p=>p<.0001?'&lt; 0.0001':f(p)
const decision=v=>v.reject?'拒绝 H₀':'不拒绝 H₀'
const alpha=['a','显著水平 %',1,10],size=['n','样本数 n',5,120]
const noise=['s','σ × 10',5,25],bias=['b','零偏 × 10',-15,15]
const seed=q=>'<div class="actions"><button data-series="seed:'+(q.seed+1)+'">换一组样本</button></div>'
const path=(pts,c,fill=false)=>'<polyline fill="'+(fill?c:'none')+'" opacity="'+(fill ? .35 : 1)+'" stroke="'+c+'" stroke-width="1.7" points="'+pts.map(p=>p.map(f).join(',')).join(' ')+'"/>'
const bound=v=>'('+f(v.ci[0])+', '+(v.ci[1]==null?'+∞':f(v.ci[1]))+')'
const split=['左侧','双侧','右侧']
export function imuModels({toggle,table,outcome,svg,label,line,green,orange,pct}){
 function curve(v){
  const {d,x,lo,hi,left,alpha}=v
  const a=d.name.startsWith('χ')||d.name.startsWith('F')?0:d.cut(.002)
  // Leave space beyond even a very small preassigned upper tail.
  const b=Math.max(d.cut(.998),1.1*(hi??0)),X=u=>12+340*(u-a)/(b-a)
  const points=(l,r,n)=>seq(n+1,i=>l+(r-l)*i/n)
  const xs=points(a,b,320),peak=Math.max(...xs.map(d.density)),Y=u=>154-112*d.density(u)/peak
  const shade=(l,r)=>path([[X(l),154],...points(l,r,100).map(u=>[X(u),Y(u)]),[X(r),154]],orange,true)
  let body=label(182,17,d.name+'  ·  左 '+pct(left*alpha)+' / 右 '+pct((1-left)*alpha))
  if(lo!=null)body+=shade(a,Math.min(lo,b))
  if(hi!=null)body+=shade(Math.max(a,hi),b)
  body+=path(xs.map(u=>[X(u),Y(u)]),green)+line(12,154,352,154)
  for(const u of [lo,hi])if(u!=null){
   body+=line(X(u),154,X(u),Math.min(142,Y(u)),orange)+label(Math.max(28,Math.min(336,X(u))),174,+u.toFixed(2),orange)
  }
  const marker=Math.max(12,Math.min(352,X(x)))
  body+=line(marker,32,marker,155,'#45649b')+label(182,199,'观测 '+f(x)+(x>b?' → 超出右界':x<a?' ← 超出左界':''),'#45649b')
  return svg(body,d.name+' 密度，橙色为拒绝域，蓝线为观测位置')
 }
 function result(v,unit){
  return curve(v)+table(['下临界值','上临界值','p 值'],[[v.lo==null?'—':f(v.lo),v.hi==null?'—':f(v.hi),prob(v.p)]])+
   outcome(decision(v),v.ci?pct(1-v.alpha)+' '+unit+'置信区间 '+bound(v)+'，按备择方向给出。':'按预先指定的两尾比例计算 p 值。')
 }
 function record(xs){
  const {mean,variance}=stats(xs),span=Math.max(...xs.map(Math.abs),1)*1.03
  const Y=x=>65-45*x/span,bins=Array(20).fill(0)
  xs.forEach(x=>bins[Math.floor(10+10*x/span)]++)
  const top=Math.max(...bins)
  const graph=line(12,65,352,65,'#bac7c1')+line(12,Y(mean),352,Y(mean),orange)+
   path(xs.map((x,i)=>[12+340*i/(xs.length-1),Y(x)]),green)+label(182,14,'角速度 °/s  ·  橙线为样本均值')+
   bins.map((v,i)=>'<rect x="'+(12+i*17)+'" y="'+(184-58*v/top)+'" width="15" height="'+58*v/top+'" fill="'+green+'"/>').join('')+
   line(182,124,182,184,orange)+label(32,201,(-span).toFixed(2))+label(182,201,'0 · 频数分布')+label(332,201,span.toFixed(2))
  return svg(graph,'按采样顺序的静态角速度及频数直方图')+
   table(['样本量','平均值','标准差','方差'],[[xs.length,f(mean),f(Math.sqrt(variance)),f(variance)]])+
   '<details><summary>逐点读数（°/s）</summary><p>'+xs.map(f).join('，')+'</p></details>'
 }
 const sides=q=>toggle(q,'side',split)
 const imuchi=labs(
  [{n:32,b:8,s:10,mode:0,seed:7201},[size,bias,noise],q=>{
   const xs=samples(q.seed,q.n,q.b/10,q.s/10),center=[null,q.b/10,0][q.mode],v=measure(xs,center)
   return toggle(q,'mode',['估计均值','已知真均值','固定为零'])+seed(q)+record(xs)+
    outcome('平方和 '+f(v.residual)+' + '+f(v.extra)+' = '+f(v.s2*v.df),'b = '+q.b/10+'，σ = '+q.s/10+'。'+
    (q.mode===2&&q.b?'错误中心会混入零偏，不能查中心卡方表。':'自由度 '+v.df+'，方差估计 '+f(v.s2)+'。'))
  }],
  [{n:10,s:14,a:5,side:2},[size,['s','样本 s × 10',2,30],alpha],q=>
   sides(q)+'<p>未知均值，s = '+q.s/10+' °/s，检验方差与 1 的关系。</p>'+result(varianceTest((q.s/10)**2,q.n-1,1,q.a/100,q.side),'方差')],
  [{n:32,r:80,a:5},[size,['r','相关 ρ %',0,95],alpha],q=>{
   const rates=falseAlarms(q.n,q.r/100,q.a/100)
   return table(['模型','误报率','标称水平'],rates.map((r,i)=>[['独立正态','混合尖峰','相关正态'][i],pct(r),q.a+'%']))+
    outcome('每种模型重复 1200 次','每段 '+q.n+' 点，边际方差均为 1。ρ = '+q.r/100+'，只改变相关正态组。误报率有抽样波动。')
  }])
 const imuf=labs(
  [{n:10,m:16,s:14,mode:0,seed:7202},[size,['m','B 样本数',5,120],['s','A 的 σ × 10',5,25]],q=>{
   const A=samples(q.seed,q.n,0,q.s/10),B=samples(q.seed+801,q.m,0,.8)
   return toggle(q,'mode',['查看 A','查看 B'])+seed(q)+record(q.mode?B:A)+outcome('样本方差比 A/B = '+f(stats(A).variance/stats(B).variance),
    '总体标准差 A = '+q.s/10+'，B = 0.8。切换记录不会交换检验方向。')
  }],
  [{n:10,m:16,a:5,mode:0,side:1},[size,['m','B 样本数',5,120],alpha],q=>{
   const v=q.mode?compare(.64,1.96,q.m,q.n,1,q.a/100,2-q.side):compare(1.96,.64,q.n,q.m,1,q.a/100,q.side)
   return '<p>固定 sA = 1.4、sB = 0.8。先选 A 相对于 B 的备择。</p>'+sides(q)+toggle(q,'mode',['A / B','B / A'])+
    '<p>当前比值采用'+split[q.mode?2-q.side:q.side]+'检验，参考比值为 1。</p>'+result(v,'方差比')
  }],
  [{n:30,k:8,seed:7218},[size,['k','A 首点增量',0,15]],q=>{
   const A=samples(q.seed,q.n),B=samples(q.seed+223,q.n)
   A[0]+=q.k
   const v=[compare(stats(A).variance,stats(B).variance,q.n,q.n),levene(A,B),levene(A,B,true)]
   return seed(q)+record(A)+table(['方法','统计量','p 值'],v.map((r,i)=>[['双侧 F','Levene','Brown–Forsythe'][i],f(r.w??r.x),prob(r.p)]))+
    outcome('两组各 '+q.n+' 点，A 首点增加 '+q.k+' °/s','后两行用绝对偏差作近似 F 检验。保留原始记录，核查异常来源。')
  }])
 const imutails=labs(
  [{kind:2,m:9,n:15,a:5},[['m','自由度 m',3,50],['n','F 分母 n',3,60],alpha],q=>{
   const d=law(q.kind,q.m,q.n),v=tails(d,[1.96,1.96,17.64,3.0625][q.kind],q.a/100,.5)
   return toggle(q,'kind',['Z','t','χ²','F'])+result(v)+
    '<p>等尾临界值的中点为 '+f((v.lo+v.hi)/2)+'。切换分布时同步切换示例统计量。</p>'
  }],
  [{mode:0,l:50,a:5},[['l','左尾份额 %',0,100],alpha],q=>{
   const v=tails(law(q.mode+2,9,15),q.mode?3.0625:17.64,q.a/100,q.l/100)
   return toggle(q,'mode',['χ² 检验','F 检验'])+result(v)+'<p>左尾占 '+q.l+'%，右尾占 '+(100-q.l)+'%。实际检验须在取样前选定。</p>'
  }],
  [{mode:0,side:1,a:5,s:14},[['s','样本 sA × 10',3,25],alpha],q=>{
   const s2=(q.s/10)**2
   const v=q.mode?compare(s2,.64,10,16,1,q.a/100,q.side):varianceTest(s2,9,1,q.a/100,q.side)
   return toggle(q,'mode',['方差','方差比'])+sides(q)+result(v,q.mode?'方差比':'方差')+
    '<p>估计值 '+f(v.estimate)+'，参考值 1 '+(v.reject?'在区间外':'在区间内')+'。区间端点按未舍入数值判断。</p>'
  }])
 const states=['未发现异常','仅零偏','仅噪声超限','两者都有']
 const imudiag=labs(
  [{seed:7208},[],q=>{
   const v=challenge(q.seed),key='pick'+q.seed,choice='hyp'+q.seed
   const correct=q[choice]===1
   const done=q.submitted===q.seed
   const report=table(['检验','统计量','p 值','判定'],[['双侧 t',f(v.offset.value),prob(v.offset.p),decision(v.offset)],['右侧 χ²',f(v.noise.x),prob(v.noise.p),decision(v.noise)]])
   return seed(q)+record(v.xs)+'<p>记录 '+q.seed+' · 要查任意方向的零偏与噪声超限，选哪组备择？</p>'+
    toggle(q,choice,['μ &gt; 0，σ² ≠ 1','μ ≠ 0，σ² &gt; 1','μ ≠ 0，σ² &lt; 1'])+
    (q[choice]==null?'':!correct?'<p>零偏可能为负，噪声上限只关心增大。再选一次。</p>':
    '<p>每项 α = 2.5%，请按检验结果提交诊断。</p>'+report+toggle(q,key,states)+
    (q[key]==null?'':'<div class="actions"><button data-series="submitted:'+q.seed+'">提交诊断并揭晓</button></div>')+
    (done?outcome((q[key]===v.flags?'判读正确':'请核对两项判定')+' · 证据指向'+states[v.flags],
    '生成状态为'+(v.state?states[v.state]:'正常')+'，b = '+v.b+'，σ = '+v.s+'。'+(v.flags===v.state?'本次判定与真值一致。':'出现误报或漏报，检验结论有不确定性。')):''))
  }],
  [{n:100,b:2,s:10,seed:7240},[['n','采样点数',10,500],bias,noise],q=>{
   const data=integration(samples(q.seed,q.n,q.b/10,q.s/10),q.b/10,q.s/10),last=data.at(-1)
   const max=Math.max(...data.map(r=>Math.max(Math.abs(r.angle),Math.abs(r.trend)+2*r.sd)))
   const Y=y=>94-72*y/max
   const trace=(fn,c)=>path([[12,94],...data.map((r,i)=>[12+340*(i+1)/q.n,Y(fn(r))])],c)
   return seed(q)+svg(line(12,94,352,94,'#bbb')+trace(r=>r.trend+2*r.sd,'#9fb3c3')+trace(r=>r.trend-2*r.sd,'#9fb3c3')+
    trace(r=>r.trend,orange)+trace(r=>r.angle,green)+label(182,15,'累计角度 ° · 纵轴 ±'+f(max))+
    label(182,190,'0 至 '+q.n/100+' 秒 · 橙线为期望'),'角度轨迹和逐时刻正负两倍标准差')+
    table(['实测积分 °','期望 °','标准差 °'],[[f(last.angle),f(last.trend),f(last.sd)]])+
    '<small>100 Hz 仿真，b = '+q.b/10+'，σ = '+q.s/10+'。灰线是逐时刻 ±2 倍标准差，不能当作整条轨迹的同时保证。</small>'
  }],
  [{n:20,k:15,a:5,g:90,mode:0},[['n','样本数',3,400],['k','σ 比 × 10',11,20],alpha,['g','目标功效 %',70,99]],q=>{
   const a=q.a/(q.mode?200:100),k=q.k/10,target=q.g/100,n=plan(k,a,target),p=power(q.n,k,a)
   const X=x=>15+330*x/400,Y=y=>165-135*y
   return toggle(q,'mode',['单项报警','联合均分'])+svg(line(15,165,345,165)+line(15,Y(target),345,Y(target),orange)+
    path(seq(81,i=>{const x=Math.max(2,i*5);return [X(x),Y(power(x,k,a))]}),green)+
    line(X(q.n),165,X(q.n),Y(p),'#45649b')+label(182,17,'功效 · 目标 '+q.g+'%',orange)+label(182,189,'独立样本量 2 至 400'),'右侧卡方检验功效随样本量变化')+
    outcome('单项 α = '+pct(a)+'，σ 比 '+k+'，n = '+q.n+'，检出率 '+pct(p),'漏报率 '+pct(1-p)+'。'+(n?'至少 '+n+' 点，功效 '+pct(power(n,k,a))+'。':'400 点内未达目标。')+'这里显示噪声项的功效。')
  }])
 return {imuchi,imuf,imutails,imudiag}
}

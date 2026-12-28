// Small integer counts in the interactive controls. Closed-form masses
// are also used to compare stopping rules without random sampling noise.
const range=n=>Array.from({length:n},(_,i)=>i)
const sum=xs=>xs.reduce((a,b)=>a+b,0)
export function choose(n,k){
 if(!Number.isInteger(k)||k<0||k>n)return 0
 let v=1
 for(let i=1;i<=Math.min(k,n-k);i++)v=v*(n-i+1)/i
 return v
}
export const bin=(n,p,k)=>k<0||k>n?0:choose(n,k)*p**k*(1-p)**(n-k)
export const atLeast=(n,p,k)=>sum(range(n+1).slice(k).map(i=>bin(n,p,i)))
export function pois(mu,k){
 let value=Math.exp(-mu)
 for(let i=1;i<=k;i++)value*=mu/i
 return value
}
export const hyper=(N,M,n,k)=>choose(M,k)*choose(N-M,n-k)/choose(N,n)
export const finish=(r,p,n)=>n<r?0:choose(n-1,r-1)*p**r*(1-p)**(n-r)
export const phase=(t,a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)))
export const survival=(rate,t)=>Math.exp(-rate*t)
export const gammaPDF=(r,rate,t)=>t<0?0:rate*pois(rate*t,r-1)
export const gammaCDF=(r,rate,t)=>t<=0?0:Math.max(0,1-sum(range(r).map(k=>pois(rate*t,k))))
export const life=(age,beta,eta=1000)=>Math.exp(-((age/eta)**beta))
export const hazard=(age,beta,eta=1000)=>beta/eta*(age/eta)**(beta-1)
const round=x=>Number(x.toFixed(5))
export function commonModels({toggle,plot,pct,outcome,svg,line,label,green,orange}){
 // Each experiment keeps its own controls and reset values.
 const labs=(...rows)=>[(q,n)=>rows[n-1][2](q),rows.map(row=>row[0]),rows.map(row=>row[1])]
 const buttons=(q,...names)=>toggle(q,'mode',names)
 const prob=['p','触发率 %',10,100],rate=['rate','速率 /秒',1,4],target=['r','目标次数',1,5]
 const seconds=['t','时长 ×0.1s',1,40],shape=['b','形状 ×0.1',5,30]
 const bars=(title,vs,active=()=>false,start=0)=>{
   const w=306/vs.length,peak=Math.max(.01,...vs)
   return svg(label(182,19,title)+line(36,154,342,154,'#98ab9e')+
     vs.map((v,i)=>{
       const x=36+(i+.5)*w,h=110*v/peak,color=active(i+start)?orange:green
       return `<rect x="${x-w*.32}" y="${154-h}" width="${w*.64}" height="${h}" rx="2" fill="${color}"/>`+
        label(x,175,i+start,color)+((vs.length<=4||v===peak&&(i===vs.indexOf(peak)))?label(x,146-h,pct(v),color):'')
     }).join(''),title,184)
 }
 const curve=(title,fn,end,t,start=0,shade=false)=>{
   const a=range(121).map(i=>start+(end-start)*i/120),peak=Math.max(...a.map(fn),.001)
   const x=u=>48+290*(u-start)/(end-start),y=u=>151-109*fn(u)/peak
   const points=xs=>xs.map(u=>x(u)+','+y(u)).join(' ')
   const area=shade?`<polygon fill="#c6dfd3" points="48,151 ${points([...a.filter(u=>u<t),t])} ${x(t)},151"/>`:''
   return svg(label(182,18,title)+line(48,42,48,151,'#98ab9e')+line(48,151,338,151,'#98ab9e')+
    label(21,45,Number(peak.toPrecision(2)))+label(26,154,'0')+area+
    `<polyline fill="none" points="${points(a)}" stroke="${green}" stroke-width="2.6"/>`+
    line(x(t),151,x(t),y(t),orange)+`<circle cx="${x(t)}" cy="${y(t)}" r="4" fill="${orange}"/>`+
    range(5).map(i=>{const u=start+(end-start)*i/4;return label(x(u),173,round(u))}).join(''),title,184)
 }
 const binary=p=>bars('一位输出 · P(X = x)',[1-p,p],k=>k===1)
 const record=[2,6,11,13,18,21,24,26,29,37]
 const batch=n=>range(5).map(k=>hyper(20,4,n,k))
 const trialMass=(p,r=1)=>range(12).map(i=>finish(r,p,i+1))
 const compare=(a,b)=>plot('不放回',a)+plot('独立抽取',b,true)
 const reliability=(b,t)=>curve('生存概率 S(t) · 小时',u=>life(u,b),2000,t)
 return {
  flag:labs(
    [{p:60},[['p','触发率 %',0,100]],({p})=>binary(p/100)+outcome('P(X = 1) = '+p+'%','P(X = 0) = '+(100-p)+'%。两个事件互补。')],
    [{u:15},[['u','门槛 ×0.1V',0,40]],({u})=>{
      const hits=record.filter(v=>v>=u).length
      return svg(record.map((v,i)=>{
        const x=8+35*i,c=v>=u?orange:green
        return line(x+10,150,x+10,150-3*v,c)+label(x+10,170,i+1,c)
      }).join('')+line(3,150-3*u,358,150-3*u,orange)+label(180,18,'电压 ≥ '+u/10+' V 的编号标橙色'),'十条模拟电压与触发门槛',184)+
       outcome(hits+' / 10 条触发 · '+pct(hits/10),'从十条记录中等可能抽一条，横轴为记录编号。')
    }],
    [{mode:0},[],q=>buttons(q,'触发记 1','未触发记 1')+binary(q.mode ? .4 : .6)+outcome('取 1 的概率为 '+(q.mode?40:60)+'%','触发率始终为 60%，改变的是 1 所代表的事件。')]
  ),
  binomial:labs(
    [{n:5,p:60},[['n','采样次数',1,12],prob],({n,p})=>bars('触发次数 k · 概率质量',range(n+1).map(k=>bin(n,p/100,k)))+
      outcome('平均触发次数 '+round(n*p/100),'固定 '+n+' 次独立试验，每次触发率为 '+p+'%。')],
    [{k:3},[['k','命中次数',0,5]],({k})=>bars('五次中的命中数',range(6).map(i=>bin(5,.6,i)),i=>i===k)+
      outcome('P(X = '+k+') = '+pct(bin(5,.6,k)),choose(5,k)+' 种顺序，每种概率为 '+pct(.6**k*.4**(5-k))+'。')],
    [{k:3,p:60},[['k','至少几次',1,5],prob],({k,p})=>bars('橙色为通过的次数',range(6).map(i=>bin(5,p/100,i)),i=>i>=k)+
      outcome('P(X ≥ '+k+') = '+pct(atLeast(5,p/100,k)),'补事件为 X ≤ '+(k-1)+'，概率 '+pct(1-atLeast(5,p/100,k))+'。')]
  ),
  poisson:labs(
    [{t:20,rate:2},[['t','时长 ×0.1s',1,25],rate],q=>{
      const mu=q.rate*q.t/10,tail=gammaCDF(13,1,mu)
      return bars('脉冲数 k · 仅画 0 至 12',range(13).map(k=>pois(mu,k)))+
       outcome('窗口均值 μ = '+mu,'每秒 '+q.rate+' 个，计时 '+q.t/10+' 秒。超过 12 个的概率'+(tail<.00001?'小于 0.001%':'约为 '+pct(tail))+'。')
    }],
    [{rate:2},[rate],({rate:r})=>plot('零次',pois(r,0))+plot('恰好一次',pois(r,1),true)+plot('至少两次',gammaCDF(2,r,1))+
      outcome('一秒内至少一次 '+pct(1-Math.exp(-r)),'窗口为 1 秒。将零次概率乘以 '+r+' 得到恰好一次的概率。')],
    [{k:5},[['k','计数容量',1,10]],({k})=>bars('两秒 · 橙色为超限',range(13).map(i=>pois(4,i)),i=>i>k)+
      outcome('P(N > '+k+') = '+pct(gammaCDF(k+1,2,2)),'容量包含 '+k+'，从 '+(k+1)+' 开始溢出。结果含 12 以上的尾部。')]
  ),
  geometric:labs(
    [{p:60},[prob],({p})=>bars('首次触发 · 前 12 次',trialMass(p/100),i=>i===1,1)+
      outcome('平均需要 '+round(100/p)+' 次','12 次后仍未成功的概率为 '+pct((1-p/100)**12)+'。')],
    [{k:3},[['k','成功轮次',1,10]],({k})=>bars('首次成功的轮次',trialMass(.6),i=>i===k,1)+
      outcome('第 '+k+' 次成功 · 此前失败 '+(k-1)+' 次','该路径的概率为 0.4^'+(k-1)+' × 0.6 = '+pct(finish(1,.6,k))+'。')],
    [{m:2,k:3},[['m','已经失败',0,6],['k','再试次数',1,6]],({m,k})=>plot('前段全败',.4**m)+plot('全程失败',.4**(m+k),true)+
      outcome('已失败 '+m+' 次，再试 '+k+' 次至少成功一次的概率为 '+pct(1-.4**k),'全程失败概率除以前段全败概率，得到 '+pct(.4**(m+k)/.4**m)+'。')]
  ),
  hypergeom:labs(
    [{n:5},[['n','抽取件数',1,20]],({n})=>bars('抽中的次品数 · 共 4 件次品',batch(n),i=>i>0)+
      outcome('发现次品 '+pct(1-hyper(20,4,n,0)),'从 20 件里不放回抽 '+n+' 件，共 '+choose(20,n)+' 种等可能子集。')],
    [{n:18},[['n','抽取件数',1,20]],({n})=>bars('橙色为可行次品数',batch(n),i=>i>=n-16&&i<=n)+
      outcome('下界 '+Math.max(0,n-16)+' · 上界 '+Math.min(4,n),'良品只有 16 件，次品只有 4 件。超出数量限制的取值概率为零。')],
    [{n:5},[['n','抽取件数',1,20]],({n})=>compare(hyper(20,4,n,0),.8**n)+
      outcome('漏检概率相差 '+round(100*(.8**n-hyper(20,4,n,0)))+' 个百分点','两种方案都从 20 件中开始，独立抽取每次放回并混匀。')]
  ),
  uniform:labs(
    [{b:10},[['b','周期 ms',4,20]],({b})=>svg(label(182,19,'相位密度 · 每毫秒')+
      line(36,153,336,153)+`<rect x="36" y="${153-440/b}" width="${15*b}" height="${440/b}" fill="#b8dac9" stroke="${green}"/>`+
      label(36,174,0)+label(36+15*b,174,b+' ms')+label(36+7.5*b,145-440/b,round(1/b)),'相位区间与密度高度',184)+
      outcome('密度 '+round(1/b)+' /ms','底边长 '+b+' ms，面积始终为 1。前 2 ms 占 '+pct(2/b)+'。')],
    [{t:3},[['t','时刻 ms',-2,14]],({t})=>curve('累计概率 F(t) · 毫秒',u=>phase(u,0,10),14,t,-2)+
      outcome('F('+t+') = '+pct(phase(t,0,10)),'周期为 10 ms，区间之外的分布函数保持常值。')],
    [{p:30},[['p','通过率 %',15,100]],({p})=>plot('前 3 ms',p/100)+
      outcome('周期 '+round(300/p)+' ms','假定左端为 0 且周期至少为 3 ms。由 3 / 周期 = '+p/100+' 反推。')]
  ),
  exponential:labs(
    [{t:5,rate:2},[seconds,rate],q=>curve('首脉冲生存概率 · 秒',u=>survival(q.rate,u),4,q.t/10)+
      outcome(q.t/10+' 秒后仍未到达 '+pct(survival(q.rate,q.t/10)),'已经到达的概率为 '+pct(1-survival(q.rate,q.t/10))+'。')],
    [{rate:2},[rate],q=>curve('等待密度 · 每秒',t=>q.rate*survival(q.rate,t),2,1/q.rate,0,true)+
      outcome('平均间隔 '+round(1/q.rate)+' 秒','阴影截止平均间隔。速率为每秒 '+q.rate+' 个，阴影面积始终为 '+pct(1-Math.exp(-1))+'。')],
    [{s:10,t:5},[['s','已等 ×0.1s',0,20],['t','再等 ×0.1s',1,15]],({s,t})=>plot('已等无脉冲',survival(2,s/10))+plot('全程无脉冲',survival(2,(s+t)/10),true)+
      outcome('已等 '+s/10+' 秒，再等 '+t/10+' 秒仍无脉冲的条件概率 '+pct(survival(2,(s+t)/10)/survival(2,s/10)),'速率为每秒 2 个。比较从零开始等待相同时长的结果。')]
  ),
  distlinks:labs(
    [{n:5},[['n','抽取件数',1,20]],({n})=>compare(hyper(20,4,n,0),.8**n)+
      outcome('抽样占比 '+pct(n/20),'比较零次品概率。20 件中有 4 件次品，抽得越多，剩余成分越不能忽略。')],
    [{n:100},[['n','元件数',5,200]],({n})=>{
      const p=2/n,a=bin(n,p,0),b=pois(2,0)
      return plot('二项零次',a)+plot('泊松零次',b,true)+outcome('绝对差 '+round(Math.abs(a-b)),'单件缺陷率 '+pct(p)+'，两种模型的均值均为 2。这里只比较零次概率。')
    }],
    [{mode:0},[],q=>buttons(q,'固定五次','等到首次','等到第三次')+
      (q.mode?bars('完成轮次 · 前 12 次',trialMass(.6,q.mode===1?1:3),i=>i<=5,1):bars('五次中的命中数',range(6).map(k=>bin(5,.6,k)),k=>k>=3))+
      outcome(['至少三次命中','五次内首次命中','五次内达到三次'][q.mode]+' · '+pct(atLeast(5,.6,q.mode===1?1:3)),['固定试验次数，成功数服从二项分布。','首次成功的轮次服从几何分布。','第三次成功的轮次服从负二项分布。'][q.mode])]
  ),
  negbin:labs(
    [{r:3,p:60},[target,prob],({r,p})=>bars('完成轮次 · 前 12 次',trialMass(p/100,r),i=>i===r,1)+
      outcome('至少 '+r+' 次 · 平均 '+round(100*r/p)+' 次','超过 12 次仍未完成的概率 '+pct(1-atLeast(12,p/100,r))+'。')],
    [{k:2},[['k','失败次数',0,9]],({k})=>bars('第三次成功前的失败数',range(10).map(i=>finish(3,.6,i+3)),i=>i===k)+
      outcome('失败 '+k+' 次 · 共 '+(k+3)+' 次','最后一次必须成功，前面有 '+choose(k+2,2)+' 种顺序。概率 '+pct(finish(3,.6,k+3))+'。')],
    [{n:5},[['n','截止轮次',1,12]],({n})=>bars('截止时的成功数',range(n+1).map(k=>bin(n,.6,k)),k=>k>=3)+
      outcome(n+' 次内收齐三次 '+pct(atLeast(n,.6,3)),n<3?'即使每轮都成功，试验次数也不足三次。':'将第 3 次到第 '+n+' 次完成的概率相加也得 '+pct(sum(range(n).map(i=>finish(3,.6,i+1))))+'。')]
  ),
  gamma:labs(
    [{r:3},[target],({r})=>curve('等待密度 · 每秒',t=>gammaPDF(r,2,t),5,2,0,true)+
      outcome('第 '+r+' 个脉冲在两秒内到达 '+pct(gammaCDF(r,2,2)),'每秒平均 2 个脉冲。阴影为截止 2 秒的概率。')],
    [{t:20,r:3},[seconds,target],({r,t})=>bars('脉冲数 · 仅画 0 至 12',range(13).map(k=>pois(2*t/10,k)),k=>k>=r)+
      outcome('截止 '+t/10+' 秒已到达 '+r+' 个或更多 · '+pct(gammaCDF(r,2,t/10)),'从 1 减去 0 至 '+(r-1)+' 个的概率，包含图外右尾。')],
    [{rate:2},[rate],q=>curve('第三个脉冲的等待密度 · 每秒',t=>gammaPDF(3,q.rate,t),6,3/q.rate)+
      outcome('平均等待 '+round(3/q.rate)+' 秒','单段尺度 '+round(1/q.rate)+' 秒，三段的均值相加。橙点横坐标为均值。')]
  ),
  weibull:labs(
    [{b:20},[shape],q=>reliability(q.b/10,1000)+outcome('形状 '+q.b/10+' · 千小时生存率 '+pct(life(1000,q.b/10)),'尺度固定为 1000 小时。500 小时时生存率为 '+pct(life(500,q.b/10))+'。')],
    [{b:20},[shape],q=>curve('瞬时失效率 · 每千小时',t=>1000*hazard(t,q.b/10),2000,1000,100)+
      outcome('失效率'+(q.b===10?'恒定':q.b<10?'递减':'递增')+' · 形状 '+q.b/10,'曲线从 100 小时开始。1000 小时处每千小时的瞬时失效率为 '+q.b/10+'，它有单位。')],
    [{age:10,b:20},[['age','已用 ×100h',0,18],shape],q=>{
      const a=q.age*100,b=q.b/10
      return reliability(b,a)+plot('新件失效',1-life(200,b))+plot('在用件失效',1-life(a+200,b)/life(a,b),true)+
       outcome('比较未来 200 小时 · 已用 '+a+' 小时','仅在使用至今仍正常的样本中计算后续失效概率。')
    }]
  ),
  modelcheck:labs(
    [{mode:0},[],q=>buttons(q,'异步','时钟锁定')+bars('相位分箱 · 每格 2 ms',q.mode?[0,0,1,0,0]:[.19,.21,.22,.18,.20],i=>i===2)+
      outcome(q.mode?'固定相位，排除均匀模型':'可先尝试均匀模型','100 条模拟记录。第 2 格代表 [4,6) ms。'+(q.mode?'全部集中于同一格，检查是否共用时钟。':'分箱接近等高，仍需核对采样机制。'))],
    [{mode:0},[],q=>buttons(q,'完整间隔','屏蔽前段')+curve('间隔生存概率 · 秒',t=>survival(2,Math.max(0,t-(q.mode ? .2 : 0))),2,.2)+
      outcome('0.2 秒内到达 '+pct(q.mode?0:1-survival(2,.2)),q.mode?'每次记录后屏蔽 0.2 秒，随后重新等待。观测间隔有正下界。':'独立平稳的泊松到达，间隔可用指数分布。')],
    [{mode:0},[],q=>buttons(q,'对称','有偏置','削顶')+bars('误差分箱 · 第 3 格中心为零',[[2,7,23,36,23,7,2],[0,2,7,23,36,23,9],[0,0,32,36,32,0,0]][q.mode].map(v=>v/100),i=>i===3)+
      outcome(['先检查正态假设','先估计非零均值','检查端点堆积'][q.mode],['100 条模拟记录。对称只能提供线索，还应查看尾部和时间顺序。','峰值向右移动，可考虑带偏置的测量误差模型。','两侧被压到边界，保留原始值核对是否存在点质量。'][q.mode])]
  )
 }
}

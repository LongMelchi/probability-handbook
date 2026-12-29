import {cdf,samples} from './math.mjs'

const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const avg=xs=>sum(xs)/xs.length
const fmt=x=>Number(x.toFixed(5))
const clamp=x=>Math.max(0,Math.min(1,x))
const count=(xs,test)=>xs.filter(test).length

// Repeatable stream shared with the MATLAB examples.
export function uniform(n,seed=41){
 return seq(n,()=>{seed=(1664525*seed+1013904223)>>>0;return (seed+.5)/4294967296})
}
export function running(xs){
 let m=0
 return xs.map((x,i)=>m+=(x-m)/(i+1))
}
export const tail=(n,e,sigma=2)=>2*cdf(-e*Math.sqrt(n)/sigma)
export function gridCDF(x,n){
 // At a grid point k/n, multiplication can round down to just below k.
 const k=Math.round(x*n)
 const bin=x===k/n?k:Math.floor(x*n)
 return clamp((bin+n+1)/(2*n))
}
export const roadVariance=n=>(Math.ceil(n/2)+9*Math.floor(n/2))/(n*n)
export const bound=(variance,e)=>Math.min(1,variance/(e*e))
export const misses=(n,p,block=1,seed=41)=>{
 const u=uniform(Math.ceil(n/block),seed)
 return seq(n,i=>Number(u[Math.floor(i/block)]<p))
}
export const rateVar=(n,p,block=1)=>{
 const k=Math.floor(n/block),r=n-k*block
 return (k*block**2+r*r)*p*(1-p)/n**2
}
export const waitMean=a=>a>1?a/(a-1):Infinity
export const limitedMean=(a,b)=>1+(a===1?Math.log(b):(b**(1-a)-1)/(1-a))
export const delays=(n,a,seed=41)=>uniform(n,seed).map(u=>u**(-1/a))
export function plan(e,delta,sigma=2){
 const safe=Math.ceil(sigma**2/(delta*e**2)-1e-10)
 let lo=1,hi=safe
 while(lo<hi){
   const mid=Math.floor((lo+hi)/2)
   if(tail(mid,e,sigma)<=delta)hi=mid
   else lo=mid+1
 }
 return {safe,exact:lo}
}
export const jumps=(n,nested,seed=41)=>{
 const u=uniform(n,seed)
 return u.map((v,i)=>Number((nested?u[0]:v)<1/(i+1)))
}
export const laterJump=(n,nested)=>nested?1/(n+1):.5
export const gyroMSE=(n,b=.2,m=0)=>.36/n+b*b+(m ? .36/m : 0)

export function convergenceModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}){
 const labs=(...rows)=>[(q,n)=>rows[n-1][2](q),rows.map(r=>r[0]),rows.map(r=>r[1])]
 const modes=(q,...names)=>toggle(q,'mode',names)
 const dot=(x,y,c=orange,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const path=(points,c=green)=>`<polyline points="${points.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="2.2"/>`
 function chart(title,[a,b,c,d],draw){
   const x=v=>60+250*(v-a)/(b-a),y=v=>186-140*(v-c)/(d-c)
   const xy=(u,v)=>[x(u),y(v)]
   const seg=(u,v,m,n,color='#89a697')=>line(...xy(u,v),...xy(m,n),color)
   const curve=(fn,color)=>path(seq(121,i=>{
     const u=a+(b-a)*i/120
     return xy(u,fn(u))
   }),color)
   let body=label(182,18,title)+seg(a,c,b,c)+seg(a,c,a,d)+
    label(60,207,fmt(a))+label(310,207,fmt(b))+label(31,191,fmt(c))+label(31,51,fmt(d))
   if(a<0&&b>0)body+=seg(0,c,0,d,'#cad5ca')
   if(c<0&&d>0)body+=seg(a,0,b,0,'#cad5ca')
   return svg(body+draw({xy,curve,seg}),title,218)
 }
 function trace(title,domain,top,fn,at,second){
   return chart(title,[...domain,0,top],({xy,seg,curve})=>curve(fn)+
    (second?curve(second,'#917354'):'')+seg(at,0,at,fn(at),orange)+dot(...xy(at,fn(at)))+
    label(182,37,'('+fmt(at)+', '+fmt(fn(at))+')',orange))
 }
 function series(title,ys,target,ys2=[],extra=[]){
   const values=[...ys,...ys2,...extra,target]
   const lo=Math.min(...values),hi=Math.max(...values),pad=Math.max(.02,(hi-lo)*.12)
   const scale=v=>Math.round(v*100)/100
   return chart(title,[1,ys.length,scale(lo-pad),scale(hi+pad)],({xy,seg})=>{
     const data=(vs,c)=>path(vs.map((v,i)=>xy(i+1,v)),c)
     return extra.map(v=>seg(1,v,ys.length,v,'#b8afa0')).join('')+
      (ys2.length?data(ys2,'#987443'):'')+data(ys,green)+seg(1,target,ys.length,target,orange)+dot(...xy(ys.length,ys.at(-1)))
   })
 }
 function histogram(title,xs,a,b,hit){
   const bins=seq(20,()=>({total:0,outside:0}))
   for(const x of xs){
     const bin=bins[Math.min(19,Math.floor(clamp((x-a)/(b-a))*20))]
     bin.total++
     if(hit(x))bin.outside++
   }
   const top=Math.max(...bins.map(bin=>bin.total))
   return chart(title,[a,b,0,top],({xy})=>bins.map(({total,outside},i)=>{
     const u=a+(b-a)*i/20,[x,y]=xy(u,total),base=xy(u,total-outside)[1]
     return `<rect x="${x}" y="${base}" width="11" height="${186-base}" fill="${green}"/>
       <rect x="${x}" y="${y}" width="11" height="${base-y}" fill="${orange}"/>`
   }).join(''))
 }
 const normals=samples(41,500)
 const tailPct=p=>p<.00001?'&lt;0.001%':pct(p)
 const rows=(n,e)=>table(['次数','方差界','正态精确值'],[n-1,n].filter(v=>v>0).map(v=>[v,pct(bound(4/v,e)),tailPct(tail(v,e))]))
 const nField=['n','次数',2,200],eps=['e','容差 ×0.1 m',1,15],risk=['d','风险 %',1,20]
 const seed=['seed','种子',1,99],prob=['p','漏检率 %',1,40]
 const alpha=['a','尾指数 ×0.1',8,30]
 const bias=['b','零偏 ×0.1',-5,5]
 const meanLabel=a=>a>1?fmt(waitMean(a))+' s':'无有限均值'
 return {
  probconv:labs(
   [{n:16,e:5},[nField,eps],q=>{
     const e=q.e/10,xs=normals.map(z=>2*z/Math.sqrt(q.n)),bad=count(xs,x=>Math.abs(x)>e)
     const span=Math.max(2,Math.ceil(Math.max(...xs.map(Math.abs))))
     return histogram('500 批定位均值 · 误差 m',xs,-span,span,x=>Math.abs(x)>e)+outcome(bad+' / 500 批偏离超过 '+e+' m','每批 '+q.n+' 次，模拟 '+pct(bad/500)+'，理论 '+tailPct(tail(q.n,e))+'。橙色部分是超限批次。')
   }],
   [{n:64,e:5},[nField,eps],q=>trace('偏离概率 · 横轴定位次数',[1,200],1,n=>tail(n,q.e/10),q.n)+
     outcome('超过 '+q.e/10+' m · '+tailPct(tail(q.n,q.e/10)),'独立正态误差，单次标准差 2 m。曲线标出 '+q.n+' 次时的理论值。')],
   [{n:64,mode:0},[nField],q=>{
     const e=q.mode?2/Math.sqrt(q.n):.5
     return modes(q,'固定 0.5 m','一个标准误')+trace('固定与收紧门槛 · 横轴次数',[1,200],1,n=>tail(n,q.mode?2/Math.sqrt(n):.5),q.n)+
      outcome('当前容差 '+fmt(e)+' m · 越界 '+tailPct(tail(q.n,e)),'n = '+q.n+'。依概率收敛要求对每个固定正容差成立。')
   }]
  ),
  distconv:labs(
   [{n:4,t:2},[['n','每米格数',1,24],['t','阈值 ×0.1 m',-10,10]],q=>{
     const n=q.n,t=q.t/10
     const graph=chart('上报误差的累计分布 · m',[-1,1,0,1],({xy,curve})=>{
       const steps=seq(2*n,i=>[xy(i/n-1,(i+1)/(2*n)),xy((i+1)/n-1,(i+1)/(2*n))]).flat()
       return curve(x=>(x+1)/2,'#99764c')+path(steps)+dot(...xy(t,gridCDF(t,n)))
     })
     return graph+outcome('Fₙ('+t+') = '+fmt(gridCDF(t,n))+' · 极限 '+fmt((t+1)/2),'绿色阶梯为向下量化后的分布，棕线为连续极限。最大格宽 '+fmt(1/n)+' m。')
   }],
   [{mode:0,e:5},[eps],q=>{
     const e=q.e/10
     return modes(q,'沿用符号','反转符号')+chart('横轴旧误差 · 纵轴新误差 m',[-1,1,-1,1],({curve})=>curve(x=>q.mode?-x:x))+
      outcome('逐帧差超过 '+e+' m · '+pct(q.mode?1-e/2:0),'两个版本的单路误差都均匀分布在 −1 到 1 m 之间。')
   }],
   [{n:10,mode:0},[['n','版本 n',1,100]],q=>{
     const t=q.mode ? .1 : 0
     return modes(q,'检查 0','检查 0.1')+table(['版本','误差','累计概率'],[[q.n,fmt(1/q.n),Number(1/q.n<=t)],['极限',0,1]])+
       outcome('检查点 '+t+' m','误差恒为 1/n m。极限分布在 0 跳跃，只要求在连续点收敛。')
   }]
  ),
  cheblln:labs(
   [{n:40,seed:41},[nField,seed],q=>{
     const y=running(uniform(q.n,q.seed).map((u,i)=>(u<.5?-1:1)*(i%2?3:1)))
     return series('平均里程误差 cm · 横轴试跑次数',y,0)+outcome(q.n+' 次 · 平均 '+fmt(y.at(-1))+' cm','奇数次误差 ±1 cm，偶数次 ±3 cm。种子 '+q.seed+'。橙线是理论均值。')
   }],
   [{n:100,e:10},[nField,['e','容差 ×0.1 cm',2,20]],q=>{
     const v=roadVariance(q.n),e=q.e/10
     return table(['n','均值方差','越界上界'],[q.n,q.n*2,q.n*4].map(n=>[n,fmt(roadVariance(n)),pct(bound(roadVariance(n),e))]))+
      outcome('超过 '+e+' cm 的概率至多 '+pct(bound(v,e)),'上界最多显示 100%。这张表不需要假设误差服从正态分布。')
   }],
   [{n:50,mode:0},[nField],q=>{
     const v=n=>roadVariance(n)+(q.mode?1:0)
     return modes(q,'独立误差','加入共同项')+trace('均值方差 cm² · 横轴试跑次数',[2,200],4,n=>v(Math.round(n)),q.n)+
      outcome(q.n+' 次 · 均值方差 '+fmt(v(q.n))+' cm²',q.mode?'同一批共用一个 ±1 cm 偏移，方差多出 1。':'每次都重新产生独立误差。')
   }]
  ),
  missrate:labs(
   [{n:200,p:10,seed:41},[['n','帧数',10,1000],prob,seed],q=>{
     const p=q.p/100,a=misses(q.n,p,1,q.seed)
     return series('累计漏检频率 · 横轴有效帧数',running(a),p)+outcome(sum(a)+' / '+q.n+' · '+pct(avg(a)),'每帧都有目标，橙线是真实漏检概率 '+q.p+'%。种子 '+q.seed+'。')
   }],
   [{n:100,p:10},[['n','帧数',10,500],prob],q=>{
     const p=q.p/100,u=uniform(300*q.n),xs=seq(300,i=>count(u.slice(i*q.n,(i+1)*q.n),v=>v<p)/q.n)
     const outside=x=>Math.abs(x-p)>.05+1e-12
     return histogram('300 批漏检频率 · 纵轴批数',xs,0,Math.max(.3,Math.ceil(10*Math.max(...xs))/10),outside)+
      outcome('每批 '+q.n+' 帧 · 理论方差 '+fmt(rateVar(q.n,p)),'频率与 '+q.p+'% 相差超过 5 个百分点的批次有 '+count(xs,outside)+' 个，标为橙色。')
   }],
   [{mode:0,n:20},[['n','帧数 ×10',1,100]],q=>{
     const n=q.n*10,b=q.mode?10:1,a=misses(n,.1,b)
     return modes(q,'逐帧独立','十帧一组')+series('累计漏检频率 · 横轴帧数',running(a),.1)+
      outcome(n+' 帧 · 独立结果 '+n/b+' 次','漏检概率 10%。频率的理论方差 '+fmt(rateVar(n,.1,b))+'。')
   }]
  ),
  longwait:labs(
   [{a:15,t:10},[alpha,['t','门槛 s',2,60]],q=>{
     const a=q.a/10
     return trace('恢复时间尾概率 · 横轴秒数',[1,60],1,x=>x**(-a),q.t)+outcome('超过 '+q.t+' s · '+pct(q.t**(-a)),'尾指数 '+a+'，理论均值 '+meanLabel(a)+'。'+(a>2?'二阶矩有限。':'二阶矩发散。'))
   }],
   [{n:500,seed:16},[['n','次数',10,2000],seed],q=>{
     const a=delays(q.n,1.5,q.seed),m=running(a)
     return series('累计平均恢复时间 s · 横轴次数',m,3)+outcome(q.n+' 次 · 平均 '+fmt(m.at(-1))+' s','最大等待 '+fmt(Math.max(...a))+' s。理论均值 3 s，种子 '+q.seed+'。')
   }],
   [{a:15,b:10},[alpha,['b','超时 s',2,100]],q=>{
     const a=q.a/10
     return trace('截断均值 s · 横轴超时秒数',[1,100],limitedMean(a,100)*1.1,b=>limitedMean(a,b),q.b)+
      outcome('记录均值 '+fmt(limitedMean(a,q.b))+' s','超过 '+q.b+' s 一律记作 '+q.b+' s。原等待时间的理论均值为 '+meanLabel(a)+'。')
   }]
  ),
  sampleplan:labs(
   [{e:5,d:5},[eps,risk],q=>{
     const e=q.e/10,d=q.d/100,n=plan(e,d).safe
     return rows(n,e)+outcome('保守方案 '+n+' 次','允许偏离 '+e+' m，风险上限 '+q.d+'%。只用方差 4 m² 和不相关条件。')
   }],
   [{e:5,d:5},[eps,risk],q=>{
     const e=q.e/10,d=q.d/100,{safe,exact}=plan(e,d)
     return trace('正态尾概率 · 横轴次数',[1,2*exact],1,n=>tail(n,e),exact,()=>d)+outcome('正态最少 '+exact+' 次 · 保守 '+safe+' 次','棕线为 '+q.d+'% 风险上限。假定各次误差独立且服从同一个零均值正态分布。')
   }],
   [{n:62},[['n','候选次数',2,400]],q=>rows(q.n,.5)+outcome((tail(q.n,.5)<=.05?'正态模型达标':'正态模型未达标')+' · '+(4/q.n/.25<=.05?'方差界足够':'方差界未能保证'),'容差 0.5 m，允许风险 5%。比较候选次数和前一次。')]
  ),
  pathlimit:labs(
   [{n:10},[['n','时刻 n',2,100]],q=>trace('跳点概率 · 横轴定位更新编号',[1,100],1,n=>1/n,q.n)+
     outcome('第 '+q.n+' 次 · 两种机制均为 '+pct(1/q.n),'每次重新抽数，或整条路径共用同一个数。固定时刻的概率相同。')],
   [{n:20,mode:0,seed:8},[['n','起始 n',2,100],seed],q=>{
     const ys=jumps(2*q.n,q.mode,q.seed)
     const body=chart('每根竖线代表一次跳点',[1,2*q.n,0,1],({seg})=>ys.map((v,i)=>v?seg(i+1,0,i+1,1,i>=q.n?orange:green):'').join(''))
     return modes(q,'每次重抽','全程共用')+body+outcome('第 '+(q.n+1)+' 至 '+2*q.n+' 次出现 '+sum(ys.slice(q.n))+' 个跳点','这个区间至少一次跳点的理论概率为 '+pct(laterJump(q.n,q.mode))+'。种子 '+q.seed+'。')
   }],
   [{n:500,seed:41},[['n','帧数',10,2000],seed],q=>{
     const y=running(misses(q.n,.1,1,q.seed))
     return series('漏检频率 · 橙线为 10%',y,.1,[],[.05,.15])+outcome(q.n+' 帧 · 累计频率 '+pct(y.at(-1)),'种子 '+q.seed+'。灰线为上下 5 个百分点。有限路径不能证明以后永不越界。')
   }]
  ),
  imubias:labs(
   [{n:100,b:2},[['n','采样数',5,500],bias],q=>{
     const b=q.b/10,y=running(normals.slice(0,q.n).map(z=>b+.6*z))
     return series('静止角速度均值 °/s · 横轴次数',y,b,[],[0])+outcome(q.n+' 次 · 平均 '+fmt(y.at(-1))+' °/s','灰线为真实角速度 0，橙线为期望 '+b+' °/s。')
   }],
   [{n:100,b:2},[nField,bias],q=>{
     const b=q.b/10
     return trace('均方误差 · 横轴次数',[2,200],.45,n=>gyroMSE(n,b),q.n,()=>b*b)+
      outcome('方差 '+fmt(.36/q.n)+' ＋ 偏差平方 '+fmt(b*b),'棕线是偏差平方，当前均方误差 '+fmt(gyroMSE(q.n,b))+' (°/s)²。')
   }],
   [{n:100,m:25},[nField,['m','标定数',1,200]],q=>table(['处理方式','均方误差'],[['直接平均',fmt(gyroMSE(q.n))],['已知零偏',fmt(gyroMSE(q.n,0))],['独立标定',fmt(gyroMSE(q.n,0,q.m))]])+
    outcome('测量 '+q.n+' 次 · 标定 '+q.m+' 次','零偏恒为 0.2 °/s。用有限标定均值扣除偏移，也会引入标定噪声。单位 (°/s)²。')]
  )
 }
}

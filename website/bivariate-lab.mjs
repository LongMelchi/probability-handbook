import {pdf} from './math.mjs'

const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const sum=a=>a.reduce((s,x)=>s+x,0)
const clamp=(x,b=1)=>Math.min(b,Math.max(0,x))
const fmt=v=>Number(v.toFixed(5))
const pos=x=>Math.max(0,x)
const tau=2*Math.PI

// Paired lengths are in hundreds of bytes. One draw picks a frame.
export const pairs=[[6,2,0],[2,4,1],[0,1,4]]
const marg=pairs.map(r=>sum(r)/20)
export function frames(independent=false){
 const result=[0,0,0,0,0]
 pairs.forEach((r,j)=>r.forEach((n,i)=>result[i+j]+=independent?marg[i]*marg[j]:n/20))
 return result
}

// Waiting for two independent clock phases with periods 2 and 4 ms.
export const waiting=t=>t<=0?0:t<2?t*t/16:t<=4?(t-1)/4:t<6?1-(6-t)**2/16:1
export const deadline=p=>p<.25?4*Math.sqrt(p):p<=.75?1+4*p:6-4*Math.sqrt(1-p)
export const triangular=(x,d=1)=>pos(d-Math.abs(x))/d**2
export const coverage=(t,d=1)=>1-(1-clamp(t/d))**2
export const tolerance=(p,d=1)=>d*(1-Math.sqrt(1-p))
export function completion(t,n,shared=false){
 const p=1-Math.exp(-t/10)
 return shared?[p,p]:[1-Math.exp(-n*t/10),p**n]
}

// U uniform on [4,6], I uniform on [1,2]. Integrate over current.
export function powerCDF(w){
 if(w<=4)return 0
 if(w>=12)return 1
 const a=Math.max(1,w/6),b=Math.min(2,w/4)
 return a-1+(w*Math.log(b/a)-4*(b-a))/2
}
export function ratioCDF(r){
 if(r<=2)return 0
 if(r>=6)return 1
 const a=Math.max(1,4/r),b=Math.min(2,6/r)
 return 2-b+(r*(b*b-a*a)/2-4*(b-a))/2
}
// Signed current in [-1,1]. For r>0 all negative readings qualify.
export function signedCDF(r){
 if(r<0)return 1-signedCDF(-r)
 const a=Math.min(r,6)
 return r<=4 ? .5 : .5+((a-4)-(a*a-16)/(2*r))/4
}
export const polar=(i,q)=>({r:Math.hypot(i,q),angle:i===0&&q===0?null:Math.atan2(q,i)})
export const ringArea=(r,dr,angle)=>angle*dr*(r+dr/2)
export const rayTail=(r,s)=>Math.exp(-.5*(r/s)**2)
export function poisson(k,lambda){
 let p=Math.exp(-lambda)
 for(let j=1;j<=k;j++)p*=lambda/j
 return p
}
export function detections(p,q){
 const a=[(1-p)**2,2*p*(1-p),p*p],b=[(1-q)**2,2*q*(1-q),q*q]
 const v=[0,0,0,0,0]
 a.forEach((x,i)=>b.forEach((y,j)=>v[i+j]+=x*y))
 return v
}

// Fixed pseudorandom stream for repeatable comparisons with MATLAB.
export function draws(n,seed=33){
 const u=()=>{seed=(1664525*seed+1013904223)>>>0;return (seed+.5)/4294967296-.5}
 return seq(n,()=>[u(),u()])
}
export function rounding(x,mode){
 // x in [0, 0.5] LSB. Probabilities of outputs -1, 0, +1.
 const down=mode===2?(.5-x)**2/2:0
 const up=mode===2?(.5+x)**2/2:mode===1?x:Math.round(x)
 return {down,up,bias:up-down-x,mse:down*(1+x)**2+(1-up-down)*x*x+up*(1-x)**2}
}

export function bivariateModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}){
 const labs=(...rows)=>[(q,n)=>rows[n-1][2](q),rows.map(r=>r[0]),rows.map(r=>r[1])]
 const modes=(q,...names)=>toggle(q,'mode',names)
 const dot=(x,y,c=orange,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`
 const path=(pts,c=green,fill='none')=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" stroke="${c}" stroke-width="2" fill="${fill}"/>`
 const teal='#c7e3d6',peach='#f5ceb0'
 function grid(test){
   let s=label(180,18,'列 X · 行 Y · 次数')+label(53,48,'Y / X')
   pairs.forEach((row,j)=>{
     s+=label(119+72*j,48,(j+1)*100)+label(53,82+42*j,(j+1)*100)
     row.forEach((n,i)=>{
       const x=119+72*i,y=77+42*j,hit=test(i+j+2)
       s+=box(x-34,y-18,68,36,hit?peach:teal)+label(x,y+5,n,hit?orange:green)
     })
   })
   return svg(s,'数据包长度按字节计，橙色格为选中组合',190)
 }
 function graph(title,lo,hi,top,curves,mark,bars){
   const x=u=>48+268*(u-lo)/(hi-lo),y=v=>183-138*v/top
   let s=label(182,18,title)+line(48,45,48,183)+line(48,183,316,183)+
    label(48,203,fmt(lo))+label(316,203,fmt(hi))+label(22,50,fmt(top))
   if(lo<0)s+=label(x(0),203,0)
   if(bars)bars.forEach((v,i)=>{
     const w=268/bars.length
     s+=box(48+w*i+1,y(v),w-2,183-y(v),'#83b5a0')
   })
   curves.forEach((fn,j)=>{s+=path(seq(161,i=>{const u=lo+(hi-lo)*i/160;return [x(u),y(fn(u))]}),j||bars?orange:green)})
   if(mark){
     const [u,v]=mark
     s+=line(x(u),183,x(u),y(v),orange)+dot(x(u),y(v))+label(181,37,'('+fmt(u)+', '+fmt(v)+')',orange)
   }
   return svg(s,title,214)
 }
 function histogram(xs,d,single=false){
   const bins=Array(32).fill(0)
   for(const x of xs)bins[Math.min(31,Math.floor((x/d+1)*16))]+=16/xs.length
   return graph('标准化横轴 · 模拟直方图与理论密度',-1,1,Math.max(1.6,Math.ceil(Math.max(...bins)*10)/10),[x=>single?Number(Math.abs(x)<.5):triangular(x)],null,bins)
 }
 function plane(title,pts,a,b,c,d,xName,yName){
   const x=u=>80+196*(u-a)/(b-a),y=v=>223-184*(v-c)/(d-c)
   let s=label(182,17,title)+box(80,39,196,184,teal)
   if(pts.length)s+=path([...pts,pts[0]].map(([u,v])=>[x(u),y(v)]),orange,peach)
   s+=label(80,242,a)+label(276,242,b)+label(53,45,d)+label(53,224,c)+label(316,223,xName)+label(51,21,yName)
   return svg(s,title,251)
 }
 const waits=t=>plane('总等待 ≤ '+fmt(t)+' ms',[[0,0],[0,Math.min(t,4)],[clamp(t-4,2),Math.min(4,t)],[Math.min(2,t),clamp(t-2,4)],[Math.min(t,2),0]],0,2,0,4,'X','Y')
 function meter(t,kind){
   const signed=kind===2,a=signed?-1:1,b=signed?1:2
   const bottom=kind===0?u=>clamp(t/u-4,2)+4:u=>clamp(t*u-4,2)+4
   const pts=seq(161,i=>{const u=a+(b-a)*i/160;return [u,signed&&u<0?6:bottom(u)]})
   if(signed)pts.splice(80,0,[0,6])
   return plane(['UI ≤ '+t+' W','U/I ≤ '+t+' Ω','带符号比值 ≤ '+t+' Ω'][kind],[[a,4],...pts,[b,4]],a,b,4,6,'I (A)','U (V)')
 }
 const base=draws(10000)
 const frameSize=['k','百字节',2,6],time=['t','时限 ×0.1 ms',0,60],goal=['p','通过率 %',1,100]
 const size=['n','样本 ×100',1,100],resolution=['d','步长 ×0.1 ms',1,20]
 const workers=['n','任务数',2,8],cut=['t','时限 ms',1,40]
 return {
  packets:labs(
   [{k:4},[frameSize],({k})=>grid(s=>s===k)+outcome(k*100+' B · '+pct(frames()[k-2]),'橙色格相加，共 '+Math.round(frames()[k-2]*20)+' / 20 帧。每帧含两个包。')],
   [{k:4},[frameSize],({k})=>grid(s=>s>k)+outcome('容量 '+k*100+' B · 溢出 '+pct(sum(frames().slice(k-1))),'恰好装下的帧不计入溢出。这里仅计算有效载荷。')],
   [{mode:0},[],q=>{
     const p=frames(q.mode)
     return modes(q,'原始配对','独立抽取')+p.map((v,i)=>plot((i+2)*100+' B',v,i>2)).join('')+outcome('超过 400 B · '+pct(p[3]+p[4]),'两种模式的单包分布相同。独立抽取按两路边缘概率相乘。')
   }]
  ),
  pipeline:labs(
   [{t:30},[time],q=>waits(q.t/10)+outcome('按时通过 '+pct(waiting(q.t/10)),'两级各等 0 至 2、0 至 4 ms。橙色面积 '+fmt(8*waiting(q.t/10))+' ms²，整个矩形面积 8 ms²。')],
   [{t:50},[time],q=>graph('累计概率 · 总等待 ms',0,6,1,[waiting],[q.t/10,waiting(q.t/10)])+
    outcome('F('+q.t/10+') = '+pct(waiting(q.t/10)),q.t<=20?'左下角三角形增长。':q.t<=40?'边界同时穿过左右两边，概率线性增加。':'只剩右上角三角形未覆盖。')],
   [{p:95},[goal],q=>waits(deadline(q.p/100))+outcome('目标 '+q.p+'% · 至少 '+fmt(deadline(q.p/100))+' ms','这里只计入等待。固定处理耗时需另加到预算中。')]
  ),
  timediff:labs(
   [{d:10,n:20},[resolution,size],q=>{
     const d=q.d/10,xs=base.slice(0,q.n*100).map(([a,b])=>d*(a-b))
     return histogram(xs,d)+outcome('步长 '+d+' ms · 差值除以步长','共 '+xs.length+' 对。绝对差 ≤ 0.5 ms 的频率 '+pct(xs.filter(v=>Math.abs(v)<=.5).length/xs.length)+'，理论 '+pct(coverage(.5,d))+'。')
   }],
   [{t:5},[['t','容差 ×0.1 ms',0,10]],q=>{
     const a=q.t/10
     return plane('两路量化误差 · ms',[[-.5,-.5],[a-.5,-.5],[.5,.5-a],[.5,.5],[.5-a,.5],[-.5,a-.5]],-.5,.5,-.5,.5,'E₁','E₂')+
      outcome('绝对差 ≤ '+a+' ms · '+pct(coverage(a)),'步长 1 ms。扣除两角直角三角形，剩下橙色带。')
   }],
   [{z:5,p:99},[['z','位移 ×0.1 ms',-10,10],goal],q=>{
     const z=q.z/10,x=v=>182+98*v
     const overlap=pos(1-Math.abs(z))
     const rect=(a,b,c,top)=>path([[x(a),155],[x(a),top],[x(b),top],[x(b),155]],c)
     return svg(label(182,20,'步长 1 ms · 沿积分变量平移')+box(x(Math.max(-.5,z-.5)),55,98*overlap,100,peach)+
       line(28,155,336,155)+rect(-.5,.5,green,55)+rect(z-.5,z+.5,orange,55)+
       [-1,0,1].map(v=>label(x(v),178,v)).join('')+label(182,202,'重叠长度 '+fmt(overlap)+' ms'),'两个单位矩形的重叠',214)+
       outcome('f('+z+') = '+fmt(overlap)+' /ms','位移决定密度高度。累计通过率 '+q.p+'% 需要双侧容差 ±'+fmt(tolerance(q.p/100))+' ms。')
   }]
  ),
  parallelwork:labs(
   [{n:4},[workers],q=>{
     const times=base.slice(0,q.n).map(([u])=>-10*Math.log(.5-u))
     const first=Math.min(...times),last=Math.max(...times)
     return svg(times.map((v,i)=>label(40,24+i*24,'核 '+(i+1))+box(71,11+i*24,200*v/last,16,v===last?orange:green)+label(314,24+i*24,Number(v.toFixed(2)))).join(''),'同一批任务的模拟耗时，单位毫秒',q.n*24+15)+
       outcome('首个 '+fmt(first)+' · 全部 '+fmt(last)+' ms','固定种子，每个任务的平均耗时为 10 ms。橙色为最后完成的任务。')
   }],
   [{n:3,t:10},[workers,cut],({n,t})=>graph('完成概率 · 时限 ms',0,40,1,[0,1].map(j=>u=>completion(u,n)[j]))+
     outcome(n+' 个任务 · '+t+' ms 内','绿色为至少一个完成，橙色为全部完成。')+plot('至少一个',completion(t,n)[0])+plot('全部',completion(t,n)[1],true)],
   [{mode:0,n:3},[workers],q=>{
     const [a,b]=completion(10,q.n,q.mode)
     return modes(q,'独立耗时','完全同步')+plot('至少一个',a)+plot('全部',b,true)+outcome(q.n+' 个任务 · 时限 10 ms',q.mode?'所有任务共用一次随机等待，随后同时返回。':'各自独立等待。两种模型中每个任务的边缘分布一样。')
   }]
  ),
  powerlaw:labs(
   [{w:8},[['w','功率 W',4,12]],q=>meter(q.w,0)+outcome('功率读数 ≤ '+q.w+' W · '+pct(powerCDF(q.w)),'电流为横轴，双曲线下方与矩形相交的橙色部分满足条件。')],
   [{r:4},[['r','电阻 Ω',2,6]],q=>meter(q.r,1)+outcome('比值 ≤ '+q.r+' Ω · '+pct(ratioCDF(q.r)),'电流为正时，U ≤ rI。取直线下方与读数范围的交集。')],
   [{r:5},[['r','比值 Ω',1,12]],q=>meter(q.r,2)+outcome('比值 ≤ '+q.r+' Ω · '+pct(signedCDF(q.r)),'另设电流均匀分布在 −1 至 1 A。左半区电流为负，比值总小于正门槛。零点无定义。')]
  ),
  iqpolar:labs(
   [{i:3,q:4},[['i','I',-5,5],['q','Q',-5,5]],({i,q})=>{
     const {r,angle}=polar(i,q),x=182+18*i,y=117-18*q
     return svg(line(70,117,294,117)+line(182,14,182,220)+label(312,122,'I')+label(164,22,'Q')+
       line(x,117,x,y,'#92ac9d')+line(182,117,x,y,orange)+dot(x,y)+label(x+17,y+5,'P'),'正交分量合成幅度与相位',230)+
       outcome('幅度 '+fmt(r)+' · 相位 '+(angle===null?'未定义':fmt(angle*180/Math.PI)+'°'),'P = ('+i+', '+q+')。相位从正 I 轴按逆时针方向计，范围 (−180°, 180°]。')
   }],
   [{r:2,a:60},[['r','内半径',0,4],['a','角宽 °',10,120]],q=>{
     const a=q.a*Math.PI/180,arc=r=>seq(51,i=>[130+42*r*Math.cos(a*i/50),238-42*r*Math.sin(a*i/50)])
     return svg(line(10,238,350,238)+line(130,16,130,250)+path([...arc(q.r),...arc(q.r+1).reverse(),arc(q.r)[0]],orange,peach)+label(345,260,'I')+label(111,21,'Q'),'固定厚度为 1 的扇环',280)+
      outcome('扇环面积 '+fmt(ringArea(q.r,1,a)),'厚度 1，角宽 '+fmt(a)+' rad。与内半径为 0 的同角扇形相比，面积为 '+(2*q.r+1)+' 倍。')
   }],
   [{r:20,s:10},[['r','门限 ×0.1',0,60],['s','标准差 ×0.1',5,20]],q=>{
     const s=q.s/10,r=q.r/10,f=x=>x*rayTail(x,s)/s**2
     return graph('瑞利密度 · 幅度 r',0,6,1.3,[f],[r,f(r)])+outcome('P(R > '+r+') = '+pct(rayTail(r,s)),'两路独立零均值高斯分量，单路标准差 '+s+'。橙点是密度，右侧至无穷的面积才是尾概率。')
   }]
  ),
  additionlaw:labs(
   [{s:4},[['s','第二路 mV',1,6]],q=>{
     const v=Math.hypot(3,q.s)
     return graph('误差密度 · mV',-20,20,.15,[x=>pdf(x,0,3),x=>pdf(x,0,v)])+
      outcome('合成标准差 '+fmt(v)+' mV','绿色为第一路，标准差 3 mV。橙色为独立和，方差 '+(9+q.s**2)+' mV²。')
   }],
   [{b:3,k:5},[['b','乙均值',1,6],['k','请求数',0,12]],({b,k})=>{
     const a=2+b
     return svg(seq(13,i=>{const h=550*poisson(i,a);return box(17+26*i,156-h,19,h,i===k?orange:green)+label(26+26*i,179,i)}).join(''),'合并计数的前十三项概率，右尾未画出',190)+
      outcome('恰好 '+k+' 次 · '+pct(poisson(k,a)),'同一秒内甲平均 2 次、乙平均 '+b+' 次。合计均值 '+a+'，图中省略 12 以上的尾部。')
   }],
   [{mode:0},[],q=>{
     const p=q.mode ? .2 : .5,b=1-p,law=detections(p,b),ref=detections(.5,.5)
     return modes(q,'相同成功率','不同成功率')+table(['成功次数','实际分布','B(4, 0.5)'],law.map((v,i)=>[i,pct(v),pct(ref[i])]))+
      outcome('两组各试 2 次 · 成功总数的期望为 2','两组单次成功率为 '+pct(p)+' 和 '+pct(b)+'。四次试验相互独立。')
   }]
  ),
  dithernoise:labs(
   [{mode:0,n:20},[size],q=>{
     const xs=base.slice(0,100*q.n).map(([a,b])=>q.mode?a:a+b)
     return modes(q,'两路相加','单路均匀')+histogram(xs,1,q.mode)+outcome(xs.length+' 点 · 单位 LSB','横轴按量化步长归一化。绝对值不超过 0.5 的比例为 '+pct(xs.filter(x=>Math.abs(x)<=.5).length/xs.length)+'。')
   }],
   [{t:5,mode:0},[['t','容差 ×0.1',0,10]],q=>{
     const t=q.t/10
     return modes(q,'独立两路','重复一路')+graph('合成密度 · LSB',-1,1,1.1,[x=>q.mode ? .5 : triangular(x)])+
       outcome('绝对值 ≤ '+t+' · '+pct(q.mode?t:coverage(t)),q.mode?'同一数值加两次，结果在 −1 到 1 之间均匀。':'独立相加，中间值有更长的重叠区间。')
   }],
   [{x:25},[['x','输入 ×0.01',0,50]],q=>{
     const x=q.x/100
     return table(['抖动','偏差','均方误差'],['无','均匀','三角'].map((s,i)=>{
       const m=rounding(x,i)
       return [s,fmt(m.bias),fmt(m.mse)]
     }))+outcome('恒定输入 '+x+' LSB · 加噪后取整','输出不减去抖动。偏差单位 LSB，均方误差单位 LSB²。半整数向上取整。')
   }]
  )
 }
}

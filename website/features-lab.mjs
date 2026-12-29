import {cdf} from './math.mjs'
import {bin} from './common-lab.mjs'

const seq=n=>Array.from({length:n},(_,i)=>i)
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const fmt=x=>Number(x.toFixed(5))
export const expect=(xs,p,g=x=>x)=>sum(xs.map((x,i)=>p[i]*g(x)))
export function moments(xs,p){
 const m=expect(xs,p)
 const raw=k=>expect(xs,p,x=>x**k)
 const central=k=>expect(xs,p,x=>(x-m)**k)
 const v=central(2)
 return {m,v,sd:Math.sqrt(v),raw2:raw(2),raw3:raw(3),central3:central(3)}
}
export const markov=(mean,t)=>Math.min(1,mean/t)
export const chebyshev=(sigma,t)=>markov(sigma**2,t**2)
export const normalTail=k=>2*cdf(-k)
export function loss(bias,sd,n=1){
 const variance=sd**2/n,mse=variance+bias**2
 return {variance,mse,rmse:Math.sqrt(mse)}
}
export function countLaw(n,p,linked){
 return seq(n+1).map(k=>linked?(k===0?1-p:k===n?p:0):bin(n,p,k))
}

export const dutyStats=(p,base=1)=>moments([base,base+8],[1-p,p])
export const heat=(mA,ohms)=>mA*mA*ohms/1000 // mW
export const ripple=(a,dc=0)=>moments([dc-a,dc,dc+a],[.25,.5,.25])
export const pulseEnergy=p=>3.3*dutyStats(p).m // mJ per one-second slot
export function slotRisk(t,p=.25){
 const actual=t<=3.3?1:t<=29.7?p:0
 return {actual,bound:markov(pulseEnergy(p),t)}
}

export function featureModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}){
 const labs=(...rows)=>[(q,n)=>rows[n-1][2](q),rows.map(r=>r[0]),rows.map(r=>r[1])]
 const modes=(q,...names)=>toggle(q,'mode',names)
 const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/>`
 function bars(title,names,values,active=()=>false,format=fmt){
   const step=320/values.length,peak=Math.max(.00001,...values.map(Math.abs))
   const signed=values.some(v=>v<0),base=signed?105:156,scale=(signed?55:107)/peak
   return svg(label(182,17,title)+line(22,base,342,base,'#92aba0')+values.map((v,i)=>{
     const x=22+step*(i+.5),h=v*scale,c=active(i)?orange:green
     const text=values.length<=5||i===values.indexOf(peak)?label(x,base-h+(h<0?16:-9),format(v),c):''
     return box(x-step*.28,base-Math.max(h,0),step*.56,Math.abs(h),c)+text+label(x,185,names[i],c)
   }).join(''),title,195)
 }
 function curve(title,fn,end,t,other){
   const xs=seq(121).map(i=>i*end/120)
   const max=Math.max(...xs.map(fn),...(other?xs.map(other):[]),.00001)
   const x=u=>46+292*u/end,y=v=>152-108*v/max
   const path=(f,c)=>`<polyline fill="none" stroke="${c}" stroke-width="2.5" points="${xs.map(u=>x(u)+','+y(f(u))).join(' ')}"/>`
   return svg(label(182,17,title)+line(46,43,46,152,'#92aba0')+line(46,152,338,152,'#92aba0')+
     label(21,49,Number(max.toPrecision(3)))+label(25,155,'0')+path(fn,green)+(other?path(other,orange):'')+
     line(x(t),152,x(t),y(fn(t)),orange)+`<circle cx="${x(t)}" cy="${y(fn(t))}" r="4" fill="${orange}"/>`+
     seq(5).map(i=>label(x(end*i/4),174,fmt(end*i/4))).join(''),title,185)
 }

 const duty=['p','工作占比 %',0,100],amp=['a','幅度 mV',0,40]
 const states=(p,base=1)=>table(['状态','电流 mA','概率','贡献 mA'],[
   ['休眠',base,pct(1-p),fmt(base*(1-p))],['工作',base+8,pct(p),fmt((base+8)*p)]])
 const metrics=(m,v,unit)=>table(['均值','方差','标准差'],[[fmt(m)+' '+unit,fmt(v)+' '+unit+'²',fmt(Math.sqrt(v))+' '+unit]])
 const power=(xs,p,r)=>bars('平均功率 · mW',['逐项平方','均值平方'],
   [expect(xs,p,i=>heat(i,r)),heat(expect(xs,p),r)],i=>i===1)
 const risk=(actual,bound)=>plot('精确概率',actual)+plot('概率上界',bound,true)
 const lossPlot=(bias,sd,n)=>bars('误差分解 · mV²',['偏差平方','方差','均方误差'],[bias**2,sd**2/n,loss(bias,sd,n).mse],i=>i===2)
 return {
  mean:labs(
    [{p:25},[duty],q=>{
      const p=q.p/100
      return states(p)+bars('对平均电流的贡献 · mA',['休眠','工作'],[1-p,9*p],i=>i===1)+
        outcome('平均电流 '+fmt(dutyStats(p).m)+' mA','每一行用电流乘以该状态的概率。工作时电流为休眠时的九倍。')
    }],
    [{b:9},[['b','峰值 mA',2,15]],({b})=>curve('电流随时间线性上升 · mA',t=>1+(b-1)*t,1,.5)+
       outcome('均匀采样的平均值 '+(1+b)/2+' mA','横轴为秒。时刻在一秒内均匀分布，橙点是中点的读数，线性斜坡在此处恰好达到均值。')],
    [{t:4,p:25},[['t','窗口数',1,12],duty],q=>{
      const m=dutyStats(q.p/100).m
      return states(q.p/100)+outcome(q.t+' 秒期望能耗 '+fmt(q.t*pulseEnergy(q.p/100))+' mJ','恒压 3.3 V，每个窗口一秒，期望总电荷 '+fmt(q.t*m)+' mC。各窗可以相关。')
    }]
  ),
  transformmean:labs(
    [{p:25,r:100},[duty,['r','电阻 Ω',1,150]],q=>{
      const p=q.p/100,s=dutyStats(p)
      return power([1,9],[1-p,p],q.r)+outcome('少算 '+fmt(q.r*s.v/1000)+' mW','平均电流 '+fmt(s.m)+' mA，电流平方的均值 '+fmt(s.raw2)+' mA²。假设电流波形给定。')
    }],
    [{a:2},[['a','摆幅 mA',0,3]],({a})=>power([3-a,3+a],[.5,.5],100)+
      outcome('平均电流固定 3 mA · 平均功率 '+fmt(.9+.1*a*a)+' mW','等概率取 '+(3-a)+' 与 '+(3+a)+' mA，电阻固定 100 Ω。')],
    [{p:25},[duty],q=>{
      const {m,raw2}=dutyStats(q.p/100)
      return bars('电流 · mA',['平均值','有效值'],[m,Math.sqrt(raw2)],i=>i===1)+
        outcome('等效直流 '+fmt(Math.sqrt(raw2))+' mA','在 100 Ω 电阻中，有效值对应原波形的平均热功率 '+fmt(raw2/10)+' mW。')
    }]
  ),
  variance:labs(
    [{a:20},[amp],({a})=>{
      const s=ripple(a)
      return bars('相对 3300 mV 的偏移 · mV',['低电平','中间','高电平'],[-a,0,a],i=>i===2)+
       outcome('标准差 '+fmt(s.sd)+' mV · 方差 '+s.v+' mV²','三种状态概率为 1/4、1/2、1/4。改变幅度，平均电压仍为 3300 mV。')
    }],
    [{b:5,g:2},[['b','偏移 mV',-20,20],['g','增益',-3,3]],q=>{
      const s=ripple(q.g*20,q.b)
      return metrics(s.m,s.v,'mV')+outcome('输出偏移 Y = '+q.g+'X + ('+q.b+')','输入纹波 X 的均值为零、方差为 200 mV²。增益取负值时，标准差仍非负。')
    }],
    [{d:3300,a:20},[['d','直流 mV',3000,3600],amp],q=>{
      const s=ripple(q.a,q.d)
      return table(['总均方','直流平方','交流均方'],[[s.raw2,q.d**2,s.v]])+
       outcome('交流有效值 '+fmt(s.sd)+' mV','表内单位 mV²。总均方减去直流分量的平方，得到方差。')
    }]
  ),
  moments:labs(
    [{p:25},[duty],q=>{
      const s=dutyStats(q.p/100)
      return bars('二阶矩 · mA²',['相对零点','相对均值'],[s.raw2,s.v],i=>i===1)+
      outcome('两者相差 '+fmt(s.m**2)+' mA²','参考点从 0 移到 '+fmt(s.m)+' mA，二阶中心矩就是方差。')
    }],
    [{p:25},[duty],q=>{
      const p=q.p/100,s=dutyStats(p)
      return bars('加权立方偏差 · mA³',['休眠','工作'],[(1-p)*(1-s.m)**3,p*(9-s.m)**3],i=>i===1)+
       outcome('三阶中心矩 '+fmt(s.central3)+' mA³','改变占比至 50% 再到 75%，比较两侧贡献及其符号。')
    }],
    [{b:2},[['b','基线增量 mA',0,6]],({b})=>{
      const s=dutyStats(.25,1+b)
      return table(['一阶原点矩','二阶原点矩','三阶原点矩'],[[s.m,s.raw2,s.raw3]])+
       outcome('三阶中心矩 '+fmt(s.raw3-3*s.m*s.raw2+2*s.m**3)+' mA³','电流整体抬高 '+b+' mA。直接对偏差取三次方再加权也为 '+s.central3+' mA³。')
    }]
  ),
  chebyshev:labs(
    [{t:30,s:10},[['t','容差 mV',1,60],['s','标准差 mV',1,20]],q=>curve('越界上界 · 容差 mV',t=>chebyshev(q.s,t),60,q.t)+
      outcome('双侧越界至多 '+pct(chebyshev(q.s,q.t)),'要求偏差绝对值 ≥ '+q.t+' mV。界大于 1 时按 1 显示。')],
    [{mode:0,k:3},[['k','标准差倍数',1,5]],q=>{
      const bound=1/q.k**2
      return modes(q,'正态纹波','稀疏尖峰')+risk(q.mode?bound:normalTail(q.k),bound)+
       outcome('越界条件 |X| ≥ '+10*q.k+' mV',q.mode?'两端各放 '+pct(bound/2)+'，其余放在零点。倍数改变时同步重建尖峰分布，标准差始终为 10 mV。':'均值为零，标准差为 10 mV。绿色为正态模型下的精确尾概率。')
    }],
    [{p:4},[['p','允许上界 %',1,25]],({p})=>plot('允许越界',p/100,true)+
      outcome('取半宽 '+fmt(10/Math.sqrt(p/100))+' mV','标准差 10 mV，按切比雪夫界反推。若只允许整数毫伏，向上取整为 '+Math.ceil(10/Math.sqrt(p/100))+' mV。')]
  ),
  features:labs(
    [{n:10},[['n','检查次数',2,30]],({n})=>{
      const p=2/n
      return bars('计数方差 · 均值均为 2',['二项','泊松'],[2*(1-p),2],i=>i===1)+
       outcome('二项参数 n = '+n+'，p = '+fmt(p),'每轮独立，平均命中 2 次。增大 n 并减小 p，观察方差之差。')
    }],
    [{mode:0},[],q=>modes(q,'离散轮次','连续时间')+(q.mode?metrics(.5,.25,'s'):metrics(4,12,'轮'))+
     outcome(q.mode?'指数分布 · 每秒 2 次':'几何分布 · 每轮 25%',q.mode?'平均间隔是速率的倒数，方差是尺度的平方。':'包含成功轮次。若改数失败次数，均值变为 3，方差仍为 12。')],
    [{mode:0,a:12},[['a','尺度 mV',1,30]],q=>{
      const v=q.mode?q.a**2:q.a**2/3
      return modes(q,'均匀','正态')+metrics(0,v,'mV')+outcome(q.mode?'标准差 '+q.a+' mV':'区间半宽 '+q.a+' mV',q.mode?'正态分布记号的第二个参数是方差。':'均匀区间总宽度为 '+2*q.a+' mV，方差等于总宽度平方除以 12。')
    }]
  ),
  indicators:labs(
    [{p:40},[['p','后四窗 %',0,100]],q=>{
      const ps=seq(8).map(i=>i<4?.1:q.p/100)
      return bars('每窗唤醒概率',seq(8).map(i=>i+1),ps,i=>i>=4,pct)+
        outcome('期望唤醒 '+fmt(sum(ps))+' 窗','前四窗各为 10%，后四窗各为 '+q.p+'%。先逐窗判断是否唤醒，再将概率相加。')
    }],
    [{mode:0,p:25},[duty],q=>{
      const ps=countLaw(8,q.p/100,q.mode),s=moments(seq(9),ps)
      return modes(q,'各窗独立','全部联动')+bars('唤醒窗口数的分布',seq(9),ps,i=>i===8,pct)+
       outcome('均值 '+fmt(s.m)+' · 方差 '+fmt(s.v),'至少唤醒一次的概率为 '+pct(1-ps[0])+'。各窗边缘概率相同。')
    }],
    [{n:5},[['n','抽取件数',1,20]],({n})=>plot('单件入样',n/20)+
      outcome('预计抽中 '+fmt(n/5)+' 件高耗电模块','20 件中有 4 件高耗电，均匀抽 '+n+' 件不放回。四个入样指示变量的期望相加。')]
  ),
  markov:labs(
    [{t:18},[['t','门槛 mJ',1,40]],({t})=>{
      const {actual,bound}=slotRisk(t)
      return risk(actual,bound)+outcome('单窗能耗 ≥ '+t+' mJ','以 75% 的概率耗能 3.3 mJ，以 25% 的概率耗能 29.7 mJ。均值为 9.9 mJ。')
    }],
    [{t:18},[['t','门槛 mJ',10,40]],({t})=>{
      const p=9.9/t
      return bars('两点能耗分布',['0 mJ',t+' mJ'],[1-p,p],i=>i===1,pct)+
        outcome('精确概率与上界均为 '+pct(p),'只取零和门槛两个值。随门槛重新分配概率，期望始终是 9.9 mJ。')
    }],
    [{t:30},[['t','容差 mV',10,60]],({t})=>plot('双侧上界',markov(100,t*t),true)+
      outcome('平方门槛 '+t*t+' mV²','零均值纹波的方差为 100 mV²。先把偏差平方，再用 100 除以平方门槛。')]
  ),
  mse:labs(
    [{b:4,s:3},[['b','偏差 mV',-10,10],['s','标准差 mV',0,10]],q=>lossPlot(q.b,q.s,1)+
      outcome('均方根误差 '+fmt(loss(q.b,q.s).rmse)+' mV','平均读数 '+(3300+q.b)+' mV。偏差可正可负，偏差平方相同。')],
    [{n:4},[['n','平均次数',1,32]],({n})=>lossPlot(4,3,n)+
      outcome('平均后 MSE = '+fmt(loss(4,3,n).mse)+' mV²','独立噪声的方差缩到原来的 1/'+n+'，固定偏差仍为 4 mV，均方误差下限为 16 mV²。')],
    [{n:4,c:4},[['n','平均次数',1,32],['c','扣除 mV',0,8]],q=>bars('均方误差 · mV²',['仅平均','仅校准','两者结合'],[loss(4,3,q.n).mse,loss(4-q.c,3).mse,loss(4-q.c,3,q.n).mse],i=>i===2)+
      outcome('校准后平均 · RMSE '+fmt(loss(4-q.c,3,q.n).rmse)+' mV','扣除固定校准量 '+q.c+' mV，残余偏差 '+(4-q.c)+' mV。仅校准一栏使用单次读数。')]
  )
 }
}

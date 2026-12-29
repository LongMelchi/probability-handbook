import {volts,code,masses} from './distribution-lab.mjs'

const seq=n=>Array.from({length:n},(_,i)=>i)
const fmt=x=>Number(x.toFixed(4))
const unit=x=>Math.min(1,Math.max(0,x))
export function pushMass(values,probabilities,transform){
 const result=new Map()
 values.forEach((v,i)=>{
   const y=transform(v)
   result.set(y,(result.get(y)??0)+probabilities[i])
 })
 return [...result].sort(([a],[b])=>a-b)
}
// Time is in ns for the range sensor and ms for the tachometer.
export const distanceCDF=(d,limit=Infinity)=>d>=limit?1:unit((d-3)/6)
export const rpmCDF=r=>r<=2000?0:r>=6000?1:(30-60000/r)/20
export const rpmPDF=r=>r>2000&&r<6000?3000/r**2:0
export const voltageAt=deg=>10*Math.sin(deg*Math.PI/180)
export const angleAt=p=>Math.asin(Math.sqrt(unit(p/10)))*180/Math.PI
export const powerCDF=p=>angleAt(p)/90
export const rectifiedCDF=v=>2*Math.asin(unit(v/10))/Math.PI
export const delayCDF=(t,scale=4)=>t<=2?0:-Math.expm1(-(t-2)/scale)
export const delayQuantile=(u,scale=4)=>2-scale*Math.log1p(-u)
export const delaySteps=[[2,.5],[4,.8],[10,1]]
export const discreteQuantile=u=>delaySteps.find(([,f])=>f>=u)[0]
// Use the same reproducible uniform sequence in MATLAB. The half-step
// keeps the simulated probability levels strictly between zero and one.
export function delays(n,seed){
 return seq(n).map(()=>{
   seed=(1664525*seed+1013904223)>>>0
   return delayQuantile((seed+.5)/4294967296)
 })
}

export function transformModels({toggle,pct,table,outcome,svg,line,label,green,orange}){
 const labs=(...rows)=>[(q,n)=>rows[n-1][2](q),rows.map(r=>r[0]),rows.map(r=>r[1])]
 const modes=(q,...names)=>toggle(q,'mode',names)
 const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${c}"/>`
 const dot=(x,y,open=false,c=orange)=>`<circle cx="${x}" cy="${y}" r="4" fill="${open?'#fffdf7':c}" stroke="${c}" stroke-width="2"/>`
 const trace=(points,c=green)=>`<polyline points="${points.map(p=>p.join(',')).join(' ')}" stroke="${c}" stroke-width="2.5" fill="none"/>`
 const grid=(a,b,n=160)=>seq(n+1).map(i=>a+i*(b-a)/n)
 function chart(title,ticks,lo,hi,draw){
   const a=ticks[0],b=ticks.at(-1)
   const x=t=>42+294*(t-a)/(b-a),y=v=>158-118*(v-lo)/(hi-lo)
   const curve=(fn,l=a,r=b,c=green)=>trace(grid(l,r).map(t=>[x(t),y(fn(t))]),c)
   const mark=(t,v)=>line(x(t),158,x(t),y(v),orange)+dot(x(t),y(v))
   const band=(l,r)=>rect(x(l),40,x(r)-x(l),118,'#f3dfcb')
   return svg(label(182,18,title)+line(42,40,42,158,'#90aca0')+line(42,158,336,158,'#90aca0')+
      label(19,45,hi)+label(19,160,lo)+ticks.map(t=>label(x(t),180,t)).join('')+
      draw({x,y,curve,mark,band}),title,192)
 }
 function bars(pairs,active){
   const w=300/pairs.length
   return svg(label(182,18,'输出分布律')+line(32,147,332,147,'#90aca0')+pairs.map(([k,p],i)=>{
     const x=32+w*(i+.5),h=98*p,c=active(k)?orange:green
     return rect(x-.28*w,147-h,w*.56,h,c)+label(x,138-h,pct(p),c)+label(x,169,k,c)
   }).join(''),'按输出值合并概率',180)
 }
 const codes=seq(4),pmf=pushMass(volts,volts.map(()=>1/volts.length),code)
 const rangeChart=(title,draw)=>chart(title,[0,3,6,9,12],0,1,draw)
 const rpmAxis=[2000,3000,4000,5000,6000]
 const ac=(title,draw)=>chart(title,[0,90,180,270,360],0,10,draw)
 const power=d=>voltageAt(d)**2/10
 const deg=['d','相位 °',0,360],level=['p','功率 ×0.1W',0,100]
 const quant=['u','分位 %',1,99]
 return {
  discretemap:labs(
    [{k:2},[['k','选择码值',0,3]],({k})=>{
      const ids=volts.flatMap((v,i)=>code(v)===k?[i+1]:[])
      return bars(pmf,i=>i===k)+outcome('码 '+k+' · '+pct(masses[k]),'编号 '+ids.join('、')+' 落在 ['+k+', '+(k+1)+') V。每条记录被抽中的概率都是 10%。')
    }],
    [{mode:0},[],q=>{
      const fn=[k=>k,k=>Math.floor(k/2),k=>Math.min(k,2)][q.mode]
      const rows=pushMass(codes,masses,fn)
      return modes(q,'保留两位','只留高位','码 2 截顶')+table(['原码',...codes],[['新值',...codes.map(fn)]])+
       bars(rows,k=>k===rows.at(-1)[0])+outcome('合并后 '+rows.length+' 个值 · 总和 '+pct(rows.reduce((s,[,p])=>s+p,0)),'橙色为最大输出值。相同输出的所有输入概率都要计入。')
    }],
    [{k:2,mode:0},[['k','门槛码',0,3]],q=>{
      const hit=k=>q.mode?k>q.k:k>=q.k
      const ids=volts.filter(u=>hit(code(u)))
      return modes(q,'达到门槛','超过门槛')+bars(pmf,hit)+outcome('告警概率 '+pct(ids.length/volts.length),ids.length?'触发电压（V）为 '+ids.join('、')+'。':'没有原始记录满足条件。')
    }]
  ),
  rangecdf:labs(
    [{t:40},[['t','往返 ns',20,60]],({t})=>chart('往返时间 ns → 距离 m',[20,30,40,50,60],0,9,({curve,mark})=>curve(v=>.15*v)+mark(t,.15*t))+
      outcome(t+' ns 对应 '+fmt(.15*t)+' m','往返路程 '+fmt(.3*t)+' m。按每纳秒 0.30 米的模型，单程距离还要除以二。')],
    [{d:60},[['d','距离 ×0.1m',0,120]],q=>{
      const d=q.d/10,p=distanceCDF(d)
      return rangeChart('累计概率 F(d) · 米',({curve,mark})=>curve(distanceCDF)+mark(d,p))+
       outcome('P(D ≤ '+d+') = '+pct(p),'等价于往返时间不超过 '+fmt(d/.15)+' ns。输入时间在 20 到 60 ns 之间均匀分布。')
    }],
    [{c:7},[['c','显示上限 m',4,9]],({c})=>{
      const left=distanceCDF(c)
      return rangeChart('显示值的分布函数 · 米',({x,y,curve})=>curve(distanceCDF,0,c)+line(x(c),y(1),x(12),y(1))+
        (c<9?dot(x(c),y(left),true):'')+dot(x(c),y(1)))+
        outcome('读数恰为 '+c+' m 的概率 '+pct(1-left),'左极限 '+pct(left)+'，函数值 100%。未限幅时，单点概率为零。')
    }]
  ),
  rpm:labs(
    [{t:20},[['t','周期 ms',10,30]],({t})=>chart('每圈周期 ms → 转速 rpm',[10,15,20,25,30],0,6000,({curve,mark})=>curve(v=>60000/v)+mark(t,60000/t))+
      outcome('转速 '+fmt(60000/t)+' rpm','周期至少为 '+t+' ms，对应转速不高于 '+fmt(60000/t)+' rpm。')],
    [{r:3},[['r','下限 ×1000',2,5]],q=>{
      const a=q.r*1000,b=a+1000,l=60000/b,h=60000/a
      return chart('原周期区间 · 毫秒',[10,15,20,25,30],0,1,({band,curve})=>band(l,h)+curve(t=>(t-10)/20))+
       outcome(a+' 至 '+b+' rpm · '+pct(rpmCDF(b)-rpmCDF(a)),'绿色为周期分布函数。阴影对应 '+fmt(l)+' 至 '+fmt(h)+' ms，宽 '+fmt(h-l)+' ms。')
    }],
    [{r:30},[['r','转速 ×100',21,59]],q=>{
      const r=q.r*100,v=rpmPDF(r)
      return chart('概率密度 × 1000 · rpm',rpmAxis,0,1,({curve,mark})=>curve(t=>3000000/t**2)+mark(r,1000*v))+
       outcome('f('+r+') = '+v.toFixed(7)+' /rpm','附近 ±100 rpm 的概率为 '+pct(rpmCDF(r+100)-rpmCDF(r-100))+'。密度乘宽度近似为 '+pct(v*200)+'。')
    }]
  ),
  acpower:labs(
    [{d:30},[deg],({d})=>{
      const v=voltageAt(d),p=power(d)
      return chart('相位 ° · 绿色电压 V，橙色功率 W',[0,90,180,270,360],-10,10,({x,y,curve})=>
       line(42,y(0),336,y(0),'#92aca0')+curve(voltageAt)+curve(power,0,360,orange)+line(x(d),40,x(d),158,'#82918b')+
       dot(x(d),y(v),false,green)+dot(x(d),y(p)))+
       outcome(fmt(v)+' V → '+fmt(p)+' W','电阻为 10 Ω。比较相差 180° 的两个时刻，电压反号、功率相同。')
    }],
    [{p:25},[level],q=>{
      const p=q.p/10,a=angleAt(p)
      return ac('瞬时功率 W · 相位 °',({y,curve,band})=>band(0,a)+band(180-a,180+a)+band(360-a,360)+curve(power)+line(42,y(p),336,y(p),orange))+
        outcome('P(功率 ≤ '+p+' W) = '+pct(powerCDF(p)),'以均匀相位取样。阴影总长 4 × '+fmt(a)+'°，占一周的 '+pct(powerCDF(p))+'。')
    }],
    [{mode:0,p:25},[level],q=>{
      const p=q.p/10,abs=q.mode===0,clip=q.mode===2
      const F=abs?rectifiedCDF:powerCDF,t=abs?Math.sqrt(10*p):p,prob=clip&&t>=8?1:F(t)
      return modes(q,'绝对电压','功率','8 W 截顶')+
        chart(abs?'累计概率 · V':'累计概率 · W',[0,2.5,5,7.5,10],0,1,({x,y,curve,mark})=>
         curve(F,0,clip?8:10)+(clip?line(x(8),40,336,40)+dot(x(8),y(F(8)),true)+dot(x(8),40):'')+mark(t,prob))+
        outcome('门槛 '+fmt(t)+(abs?' V':' W')+' · 累计 '+pct(prob),clip?'8 W 处的跳跃量为 '+pct(1-powerCDF(8))+'，所有更高功率都显示为 8 W。':'同一功率门槛对应绝对电压 '+fmt(Math.sqrt(10*p))+' V。两种写法选中同一批相位。')
    }]
  ),
  quantile:labs(
    [{u:95,s:4},[quant,['s','尺度 ms',1,8]],q=>{
      const t=delayQuantile(q.u/100,q.s)
      return chart('延时分布函数 · 毫秒',grid(0,2+5*q.s,4),0,1,({curve,mark})=>curve(x=>delayCDF(x,q.s))+mark(t,q.u/100))+
       outcome('P'+q.u+' = '+fmt(t)+' ms','固定开销 2 ms，额外等待均值 '+q.s+' ms。将该分位数代回分布函数得到 '+pct(delayCDF(t,q.s))+'。')
    }],
    [{u:50},[quant],q=>{
      const u=q.u/100,t=discreteQuantile(u)
      return chart('阶梯分布与分位水平 · 毫秒',[0,2,4,6,8,10,12],0,1,({x,y})=>
        line(42,y(0),x(2),y(0))+delaySteps.map(([v,p],i)=>line(x(v),y(p),x(delaySteps[i+1]?.[0]??12),y(p))+
        dot(x(v),y(delaySteps[i-1]?.[1]??0),true,green)+dot(x(v),y(p),false,green)).join('')+
        line(42,y(u),x(t),y(u),orange)+line(x(t),158,x(t),y(u),orange))+
        outcome('Q('+u+') = '+t+' ms','找累计概率首次达到或超过 '+pct(u)+' 的位置。比较 50% 与 51%，再比较 80% 与 81%。')
    }],
    [{mode:0,seed:42,t:10},[['seed','随机种子',1,99],['t','门槛 ms',2,22]],q=>{
      const n=[50,500,5000][q.mode],xs=delays(n,q.seed).sort((a,b)=>a-b)
      const count=xs.filter(v=>v<=q.t).length,emp=count/n,theory=delayCDF(q.t)
      return modes(q,'50 次','500 次','5000 次')+
        chart('理论与经验分布 · 毫秒',[0,6,12,18,24],0,1,({x,y,curve})=>{
          const points=[[42,158]]
          for(let i=0;i<n&&xs[i]<=24;i++)points.push([x(xs[i]),y(i/n)],[x(xs[i]),y((i+1)/n)])
          points.push([336,points.at(-1)[1]])
          return curve(delayCDF)+trace(points,orange)+dot(x(q.t),y(emp))
        })+outcome(count+' / '+n+' · 经验 '+pct(emp),'绿色理论值 '+pct(theory)+'，橙色为经验分布。'+q.t+' ms 处绝对差 '+fmt(100*Math.abs(emp-theory))+' 个百分点。')
    }]
  )
 }
}

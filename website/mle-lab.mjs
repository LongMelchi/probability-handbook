import {binary,rateLog,relative,lives,life,scan,fit,varianceStudy,photons,sum} from './mle-math.mjs'
const labs=(...ls)=>[(q,i)=>ls[i-1][2](q),ls.map(l=>l[0]),ls.map(l=>l[1])]
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const f=x=>Number(x.toFixed(4))
const sci=x=>x===0?'0':x<.001?x.toExponential(3):f(x)
const poly=(pts,c)=>'<polyline fill="none" stroke="'+c+'" stroke-width="2.2" points="'+pts.map(a=>a.map(f).join(',')).join(' ')+'"/>'
const prob=['p','假设概率 %',0,100],errors=['k','误码数',0,100]
const time=['t','任务时长 / 百小时',1,30],cut=['c','截止 / 百小时',1,20]
const sample=q=>[1,2,3,4,q.x]
const last=['x','末次等待 / s',1,25]
export function mleModels({toggle,pct,table,outcome,svg,line,label,green,orange}){
 const modes=(q,...names)=>toggle(q,'mode',names)
 function curve(title,lo,hi,fn,peak,now,jump=false){
  const X=x=>36+(x-lo)*292/(hi-lo),Y=y=>143-y*106
  const start=jump?peak:lo
  const pts=seq(201,i=>start+(hi-start)*i/200).concat(peak).sort((a,b)=>a-b)
  let g=label(182,16,title)+line(36,37,36,143)+line(36,143,328,143)+label(19,42,'1')+label(19,147,'0')
  if(jump)g+='<path d="M36 143H'+X(peak)+'V37" stroke="'+green+'" stroke-dasharray="3 3" fill="none"/>'
  g+=poly(pts.map(x=>[X(x),Y(fn(x))]),green)
  g+='<path d="M'+X(peak)+' 37v106" stroke="'+green+'" stroke-dasharray="4 4"/>'
  g+=line(X(now),143,X(now),Y(fn(now)),orange)+'<circle cx="'+X(now)+'" cy="'+Y(fn(now))+'" r="4.5" fill="'+orange+'"/>'
  return svg(g+label(36,163,lo)+label(328,163,hi)+label(182,163,'峰值位置 '+f(peak))+label(182,185,'当前 '+f(now)+' · 相对似然 '+sci(fn(now)),orange),title+'，以最大似然值为 1',192)
 }
 function bern(k,n,p,hi=1){
  const best=binary(k,n,k/n)
  return curve('相对似然 · 横轴 p',0,hi,x=>relative(binary(k,n,x),best),k/n,p)
 }
 function rate(k,t,r,hi,unit){
  const best=rateLog(k,t,k/t)
  return curve('相对似然 · '+unit,0,hi,x=>relative(rateLog(k,t,x),best),k/t,r)
 }
 function record(k,n){
  return '<p style="letter-spacing:2px;overflow-wrap:anywhere">'+seq(n,i=>i<k?'●':'○').join('')+'</p>'
 }
 function risk(q){
  const {k,t,r}=life(lives,q.c),R=k?Math.exp(-r*q.t):null
  return [k,t,r,R]
 }
 return {
  mlefocus:labs(
   [{p:60,k:8},[prob,['k','合焦次数',0,10]],q=>{
    const p=q.p/100
    return record(q.k,10)+bern(q.k,10,p)+outcome('● 合焦 '+q.k+' 次 · ○ 失焦 '+(10-q.k)+' 次','按图示顺序，L = '+Math.exp(binary(q.k,10,p)).toPrecision(5)+'。橙点表示当前假设，绿虚线标记最大值。')
   }],
   [{p:70},[prob],q=>{
    const p=q.p/100,pm=seq(11,i=>[1,10,45,120,210,252,210,120,45,10,1][i]*Math.exp(binary(i,10,p)))
    return svg(pm.map((v,i)=>line(32+i*30,120,32+i*30,120-95*v,i===8?orange:green)+label(32+i*30,139,i)).join('')+label(182,17,'合焦次数分布 · 橙线为 8 次'),'十次试验中合焦次数的概率',145)+bern(8,10,p)+outcome('恰好 8 次的概率 '+pct(pm[8]),'上图沿次数求和为 1。下图固定 8 次，沿参数比较相对高度。')
   }],
   [{p:50,mode:0},[prob],q=>{
    const a=Math.exp(binary(8,10,q.p/100)),b=Math.exp(binary(8,10,.8)),m=q.mode?45:1
    return modes(q,'指定顺序','只看次数')+table(['假设','记录概率','相对似然'],[[q.p+'%',sci(m*a),sci(a/b)],['80%',sci(m*b),1]])+outcome('排列系数 × '+m,'45 种顺序的概率相同。只看次数时，所有候选一起乘 45。')
   }]),
  mlelog:labs(
   [{mode:2,p:8},[['p','误码率 %',1,20]],q=>{
    const n=[100,1000,10000][q.mode],k=n/20,p=q.p/100,l=binary(k,n,p)
    return modes(q,'100 位','千位','万位')+bern(k,n,p,.2)+outcome('误码 '+k+' 位 · ln L = '+f(l),'直接乘积 '+(p**k*(1-p)**(n-k)).toExponential(3)+'。对数差 '+f(l-binary(k,n,.05))+'，可在乘积下溢时继续比较。')
   }],
   [{k:20,p:35},[errors,prob],q=>{
    const p=q.p/100
    return bern(q.k,100,p)+outcome('误码 '+q.k+' / 100 · '+(p===0||p===1?'检查端点':'斜率 '+f(q.k/p-(100-q.k)/(1-p))),'开区间内对数似然严格凹。全对或全错时，最大值在端点。')
   }],
   [{k:10,mode:0},[errors],q=>{
    const p=q.k/100,top=q.mode?.05:1,best=Math.min(p,top)
    return modes(q,'完整区间','上限 5%')+table(['误码数','样本比例','约束解'],[[q.k,pct(p),pct(best)]])+outcome('允许范围 [0, '+pct(top)+']','约束解的对数似然 '+f(binary(q.k,100,best))+'。约束来自预设模型，不能看完数据再添加。')
   }]),
  mlecount:labs(
   [{k:3,p:20},[['k','不合格件数',0,20],prob],q=>bern(q.k,20,q.p/100)+outcome('不合格 '+q.k+' / 20 · 估计 '+pct(q.k/20),'每件只记一个二元结果。拖到两端检查全合格和全不合格。')],
   [{t:2,r:30},[['t','每帧曝光 / ms',1,5],['r','每毫秒计数率 × 10',0,80]],q=>{
    const xs=[2,5,4,3,6],t=xs.length*q.t
    return rate(sum(xs),t,q.r/10,8,'每毫秒计数率')+outcome('五帧 '+xs.join('、')+' · 总曝光 '+t+' ms','保持记录不变，假设不同曝光时长。估计每毫秒 '+f(sum(xs)/t)+' 个，每帧均值仍为 4。')
   }],
   [{mu:4,i:1},[['mu','平均光子 / 像素',1,24],['i','记录编号',1,20]],q=>{
    const xs=photons(q.mu,6230+q.i),m=sum(xs)/xs.length,h=seq(17,i=>xs.filter(x=>i===16?x>=16:x===i).length)
    const g=xs.map((x,i)=>'<rect x="'+(8+9*(i%16))+'" y="'+(23+9*Math.floor(i/16))+'" width="9" height="9" fill="black" opacity="'+Math.max(0,1-x/(2*q.mu))+'"/>').join('')
    return svg(g+label(80,16,'均匀受光')+label(258,16,'像素频数')+h.map((v,i)=>line(171+10*i,161,171+10*i,161-125*v/Math.max(...h),i===16?orange:green)).join('')+label(171,180,0)+label(251,180,8)+label(331,180,'16+'),'仿真平场与光子计数直方图',188)+outcome('每像素估计 '+f(m)+' · 预设 '+q.mu,'256 个独立像素，种子 '+(6230+q.i)+'。亮度按预设均值归一，高光截白不影响原始计数。相对噪声 '+pct(1/Math.sqrt(q.mu))+'。')
   }]),
  mlelife:labs(
   [{r:15},[['r','每百小时 λ × 100',1,40]],q=>{
    const r=q.r/100,{k,t}=life()
    return rate(k,t,r,.4,'每百小时失效率')+outcome('寿命 '+lives.join('、')+' 百小时','当前 λ = '+f(r)+' / 百小时，平均寿命 '+f(100/r)+' h。总计 5000 台时，5 次失效。')
   }],
   [{x:10,w:10},[['x','时刻 / 百小时',1,25],['w','区间宽度 / h',1,100]],q=>{
    const d=.1*Math.exp(-q.x/10),p=Math.exp(-q.x/10)*(-Math.expm1(-q.w/1000))
    return table(['计时','起点密度','区间概率'],[['小时',sci(d/100),pct(p)],['百小时',sci(d),pct(p)]])+outcome('从 '+100*q.x+' h 起的 '+q.w+' h','取平均寿命 1000 h。密度乘以区间宽度近似 '+pct(d*q.w/100)+'，宽度缩小时近似更准。')
   }],
   [{c:10},[cut],q=>{
    const {k,t,r}=life(lives,q.c)
    return table(['设备','观测 / h','状态'],lives.map((x,i)=>[i+1,100*Math.min(q.c,x),x<=q.c?'失效':'仍运行']))+outcome(k+' 次失效 · '+t*100+' 台时',k?'估计每百小时失效率 '+f(r)+'，平均寿命 '+f(100/r)+' h。':'没有失效。在 λ > 0 中仅有上确界，无法给出有限寿命估计。')
   }]),
  mlegauss:labs(
   [{g:10,v:50},[['g','增益 × 10',0,30],['v','方差 × 100',1,250]],q=>{
    const a=fit([1,-1,1,-1],[1,-2,2,-1]),g=q.g/10,v=q.v/100
    return curve('固定方差 · 横轴增益',0,3,x=>relative(a.log(x,v),a.log(a.gain,v)),a.gain,g)+outcome('残差平方和 '+f(a.loss(g))+' · 方差 '+v,'相对联合峰值 '+sci(relative(a.log(g,v),a.log(a.gain,a.variance)))+'。曲线按当前切片归一，联合最优增益 1.5、方差 0.25。')
   }],
   [{m:3,v:40,mode:0},[['m','零偏 / 灰度',0,8],['v','方差 × 10',1,100]],q=>{
    const y=q.mode?[4,4,4,4]:[2,4,4,6],a=fit([1,1,1,1],y)
    const peak=Math.max(.1,Math.min(10,a.loss(q.m)/4))
    return modes(q,'暗场波动','完全相同')+curve('固定零偏 · 横轴方差',.1,10,x=>relative(a.log(q.m,x),a.log(q.m,peak)),peak,q.v/10)+outcome('灰度 '+y.join('、')+' · 假设零偏 '+q.m,(a.variance?'联合估计 μ = 4，方差 2。':'μ = 4 时方差趋于零，似然无界，无联合最大值。')+'图示切片仅比较 [0.1, 10]。')
   }],
   [{mode:0},[],q=>{
    const n=[5,10,30,100][q.mode],rows=varianceStudy(n)
    const frequencies=rows.map(({xs})=>{
     const bins=Array(41).fill(0)
     for(const x of xs)bins[Math.min(40,Math.floor(10*x))]++
     return bins
    })
    const top=Math.ceil(Math.max(...frequencies.flat())/50)*50
    const paths=frequencies.map((h,i)=>poly(h.map((v,j)=>[37+j*7.4,126-95*v/top]),i?orange:green))
    return modes(q,'5 点','10 点','30 点','100 点')+svg(label(182,16,'方差估计频数 · 组距 0.1')+line(37,126,333,126)+label(17,36,top)+line(37,31,37,126)+paths.join('')+label(37,145,0)+label(111,145,1)+label(334,145,'4+'),'绿色为分母 n，橙色为分母 n−1',152)+table(['分母','偏差','方差','均方误差'],rows.map((r,i)=>[i?'n−1':'n',f(r.bias),f(r.variance),f(r.mse)]))+outcome('每批 '+n+' 点 · 1000 批','标准正态，种子 625。绿线用 n，橙线用 n−1，两条线共享每批样本。')
   }]),
  mlescan:labs(
   [{x:15,t:10},[last,['t','假设周期 / s',1,35]],q=>{
    const a=scan(sample(q))
    return curve('相对似然 · 周期 / s',0,35,a.ratio,a.peak,q.t,true)+outcome('观测 '+sample(q).join('、')+' s',q.t<a.peak?'候选周期小于最大等待，无法解释记录。':'周期继续增大会降低每个观测的密度。')
   }],
   [{x:15},[last],q=>{
    const a=scan(sample(q))
    return table(['规则','周期 / s','相对似然'],[['矩估计',a.mom,sci(a.ratio(a.mom))],['最大似然',a.peak,1]])+outcome('末次 '+q.x+' s · 均值 '+f(a.mom/2)+' s',a.mom<a.peak?'矩估计落在不可行区。':a.mom===a.peak?'两种方法恰好相同。':'两个候选都可行，短周期的似然更大。')
   }],
   [{n:5,mode:0},[['n','独立观测数',1,50]],q=>{
    const m=15,t=16
    return modes(q,'包含右端点','排除右端点')+table(['周期 / s','相对上确界'],[[15,q.mode?0:1],[15.01,f((m/15.01)**q.n)],[16,sci((m/t)**q.n)]])+outcome('最大等待 15 s · '+q.n+' 次',q.mode?'只能从右侧逼近 15，不能取到上确界。':'在 θ = 15 取得最大值。越多观测越不支持更长周期。')
   }]),
  mlerisk:labs(
   [{t:10},[time],q=>{
    const [,,r,R]=risk({...q,c:20})
    return svg(poly(seq(121,i=>[30+2.5*i,135-109*Math.exp(-r*i/4)]),green)+line(30+q.t*10,135,30+q.t*10,135-109*R,orange)+label(182,16,'可靠度 · 时间 / h')+label(30,155,0)+label(330,155,3000)+label(22,32,1),'指数可靠度估计曲线',164)+outcome(q.t*100+' h 后仍运行 '+pct(R),'失效概率 '+pct(1-R)+'。任务时长改变，拟合使用的寿命数据保持不变。')
   }],
   [{p:90},[['p','目标可靠度 %',1,99]],q=>{
    const r=life().r,t=-Math.log(q.p/100)/r
    return table(['平均寿命','目标可靠度','对应时长'],[['1000 h',q.p+'%',f(t*100)+' h']])+outcome('代回检查 '+pct(Math.exp(-r*t)),'可靠度要求越高，允许的任务时长越短。点估计未给出保证下限。')
   }],
   [{c:10,t:10},[cut,time],q=>{
    const [k,t,r,R]=risk(q),full=life()
    return table(['观察方式','失效','台时','可靠度'],[['完整',full.k,full.t*100,pct(Math.exp(-full.r*q.t))],['截止 '+100*q.c+' h',k,t*100,k?pct(R):'无内点解']])+outcome('预测 '+100*q.t+' h · '+k+' 次已知失效',k?'估计 λ = '+f(r)+' / 百小时。未失效的设备也贡献观察时间。':'λ > 0 时没有最大值，不能宣称可靠度为 100%。')
   }])
 }
}

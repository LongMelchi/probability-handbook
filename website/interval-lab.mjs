import {stats,pdf} from './math.mjs'
import {tPDF,chiPDF,fPDF} from './surveying-math.mjs'
import {z,t,chi,F,around,contains,meanCI,varCI,ratioCI,diffCI,plan,proportions,zeroUpper,coverage,bootstrap,times} from './interval-math.mjs'
const labs=(...ls)=>[(q,i)=>ls[i-1][2](q),ls.map(l=>l[0]),ls.map(l=>l[1])]
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
const f=x=>Number(x.toFixed(4))
const ci=xs=>'['+xs.map(f).join(', ')+']'
const L=q=>q.level/100
const level=['level','置信水平 %',80,99],nRange=['n','每批样本 n',3,60]
const button=(cmd,name)=>'<button data-series="'+cmd+'">'+name+'</button>'
const levels=[.90,.95,.99]
const methods=['known','pool','welch']
export function intervalModels({toggle,table,outcome,svg,label,line,green,orange,pct}){
 const modes=(q,...names)=>toggle(q,'mode',names)
 function forest(rows,truth,hide=false){
  const values=rows.flatMap(r=>r[1])
  if(!hide)values.push(truth)
  const lo=Math.min(...values),hi=Math.max(...values),span=hi-lo||1
  const X=x=>106+230*(x-lo)/span
  let g=''
  rows.forEach(([name,[a,b]],j)=>{
   const y=22+32*j,c=hide||contains([a,b],truth)?green:orange
   g+=label(47,y+5,name,c)+line(X(a),y,X(b),y,c)
   for(const x of [a,b])g+=line(X(x),y-5,X(x),y+5,c)
  })
  const h=rows.length*32+10
  if(!hide)g+='<path d="M'+X(truth)+' 6V'+h+'" stroke="#706553" stroke-dasharray="4 3"/>'
  return svg(g+label(106,h+16,f(lo))+label(336,h+16,f(hi)),'横向区间，竖线为参考值',h+23)
 }
 function chart(kind,p1,p2,df1,df2){
  const dist=[x=>pdf(x),x=>tPDF(x,df1),x=>chiPDF(x,df1),x=>fPDF(x,df1,df2)][kind]
  const lo=kind<2?Math.min(-3.6,p1*1.25):0,hi=kind<2?-lo:p2*1.2
  const xs=seq(240,i=>lo+(hi-lo)*i/239).concat(p1,p2).sort((a,b)=>a-b)
  const top=Math.max(...xs.map(dist)),X=x=>24+(x-lo)*316/(hi-lo),Y=x=>126-92*dist(x)/top
  const points=xs=>xs.map(x=>X(x)+','+Y(x)).join(' ')
  let g=''
  for(const [a,b,c] of [[lo,p1,orange],[p1,p2,green],[p2,hi,orange]]){
   g+='<polygon fill="'+c+'" opacity=".24" points="'+X(a)+',126 '+points(xs.filter(x=>x>=a&&x<=b))+' '+X(b)+',126"/>'
  }
  g+='<polyline fill="none" stroke="'+green+'" stroke-width="2" points="'+points(xs)+'"/>'
  for(const x of [p1,p2])g+=line(X(x),126,X(x),Y(x),orange)+label(Math.max(37,Math.min(327,X(x))),148,f(x),orange)
  return svg(g+line(24,126,340,126)+label(182,17,['Z','t('+df1+')','χ²('+df1+')','F('+df1+', '+df2+')'][kind]+' · 中央概率区间'),'绿色为保留区域，橙色为双尾',157)
 }
 function pivot(kind,n=10){
  return [{n,level:95,mode:0},[level,['n','样本数 n',5,40]],q=>{
   const df=q.n-1,a=(1-L(q))/2
   const quant=[z,p=>t(df,p),p=>chi(df,p),p=>F(df,11,p)][kind]
   const l=quant(a),u=quant(1-a),se=(kind ? .12 : .2)/Math.sqrt(q.n),k=kind===2?df*4:2.25
   const name=['μ','μ','σ²','ρ'][kind]
   const expr=kind<2?'(10.1 − μ) / '+f(se):k+' / '+name
   const middle=kind<2?f(l*se)+' ≤ 10.1 − μ ≤ '+f(u*se):'1 / '+f(u)+' ≤ '+name+' / '+k+' ≤ 1 / '+f(l)
   const result=kind<2?[10.1-u*se,10.1-l*se]:[k/u,k/l]
   return chart(kind,l,u,df,11)+modes(q,'① 分位数',kind<2?'② 乘标准误':'② 取倒数','③ 解出区间')+
    outcome([f(l)+' ≤ '+expr+' ≤ '+f(u),middle,name+' ∈ '+ci(result)][q.mode],
     ['两尾各 '+pct(a)+'。分位数按左侧累计概率取值。',kind<2?'标准误为正，不等号方向保持不变。':'两端为正，取倒数时必须交换上下端点。',kind<2?'移项后未知均值前的负号会使不等号反向。':'大分位数位于下限的分母。'][q.mode]+
     [' 均值 10.1，已知 σ = 0.2。',' 均值 10.1，样本 S = 0.12。',' S² = 4。',' ρ 为方差比，样本方差比 2.25，乙样本 12 件。'][kind])
  }]
 }
 function batches(mode,n=8,design=false){
  return [{n,level:95,mode,seed:6401,count:100,hide:0},[level,design?['n','每批样本 n',3,100]:nRange],q=>{
   const {hits,rate,last}=coverage(q.n,L(q),q.count,['z','t','bad'][q.mode],q.seed)
   const unit=design?2:1,truth=design?100:.4
   const span=Math.max(1,...last.flat().map(Math.abs))*1.05
   const X=v=>182+150*v/span
   let g=q.hide?'':line(182,23,182,177,'#827a68')
   last.forEach(([l,u],i)=>{
    const y=26+i*6.3,c=q.hide||l<=0&&u>=0?green:orange
    g+=line(X(l),y,X(u),y,c)+'<circle cx="'+X((l+u)/2)+'" cy="'+y+'" r="2.5" fill="'+c+'"/>'
   })
   const latest=last.at(-1).map(x=>truth+x*unit)
   return modes(q,'已知 σ · Z','未知 σ · t','误用 S 与 Z')+
    '<div class="actions">'+button('count:1','首批')+button('step','单步')+button('play',q.playing?'暂停':'播放')+button('finish','万批')+button('seed:'+(q.seed+1),'换样本')+button('hide:'+(1-q.hide),q.hide?'揭晓真值':'隐藏真值')+'</div>'+
    svg(g+label(182,15,'最近 '+last.length+' 批 · '+(q.hide?'待揭晓':'真值 '+truth+' mm'))+label(182,196,'末批 '+ci(latest)+' mm'),'逐批绘制置信区间',207)+
    outcome(q.hide?'已生成 '+q.count+' 批':'覆盖 '+hits+' / '+q.count+' · '+pct(rate),['已知方差','正确 t','误用 Z'][q.mode]+' · 种子 '+q.seed+'，σ = '+unit+' mm。'+(q.hide?'猜一猜有多少区间能覆盖真值。':'橙色为漏盖 '+(q.count-hits)+' 批。')+(q.mode===2?'小样本把 S 直接代入 Z 往往导致覆盖不足。':'名义覆盖率 '+q.level+'%。'))
  }]
 }
 const links=[
  ['单均值','方差已知','Z','(X̄ − μ) / (σ/√n)','X̄ ± z* σ/√n','ciz'],
  ['单均值','方差未知','t','(X̄ − μ) / (S/√n)','X̄ ± t* S/√n','cit'],
  ['方差','均值未知','χ²','(n−1)S² / σ²','(n−1)S² 除以两端分位数，先大后小','civar'],
  ['均值差','方差已知','Z','(均值差 − Δ) / SE','均值差 ± z* SE','cidiff'],
  ['均值差','未知等方差','合并 t','(均值差 − Δ) / SE','均值差 ± t* SE，自由度 m+n−2','cidiff'],
  ['均值差','未知异方差','Welch','(均值差 − Δ) / SE','均值差 ± t* SE，近似自由度','cidiff'],
  ['方差比','独立两组','F','样本方差比 / 总体方差比','样本方差比除以 F 分位数，先大后小','ciratio'],
  ['比例','独立二元','Wilson','(p̂ − p) / √(p(1−p)/n)','解 n(p̂−p)² ≤ z*² p(1−p)，近似区间','ciprop']]
 const selector=[{mode:0,known:0,group:0},[],q=>{
  const k=[q.known,2,3+q.group,6,7][q.mode]
  const [target,cond,method,expr,rule,key]=links[k]
  return modes(q,'单均值','方差','均值差','方差比','比例')+
   (q.mode===0?toggle(q,'known',['方差已知','方差未知']):q.mode===2?toggle(q,'group',['方差已知','未知等方差','未知异方差']):'')+
   outcome(target+' · '+cond+' → '+method,(k===7?'固定次数、恒定概率，边界附近可改用精确区间。':'假设独立正态样本。两总体须独立，配对时先转成差值。'))+
   '<p>标准化量　'+expr+'</p><p>区间规则　'+rule+'</p><a href="#'+key+'">查看推导与例题 ↗</a>　<a href="#'+key+'lab/'+(q.mode===2?q.group+1:1)+'">进入实验 ↗</a>'
 }]
 function difference(method){
  return [{mode:method,level:95,d:4,b:6},[level,['d','旧减新 / ms',-8,12],['b','新组标准差',1,12]],q=>{
   const a=diffCI(q.d,4,q.b,10,12,L(q),methods[q.mode])
   return modes(q,'已知方差','合并 t','Welch')+forest([['均值差',a.ci]],0)+
    table(['标准误','自由度','临界值'],[[f(a.se),a.df?f(a.df):'标准正态',f(a.crit)]])+
    outcome('旧减新 '+ci(a.ci)+' ms','独立两组各 10、12 次，旧组标准差 4 ms。'+['两个标准差均视为总体已知。','用样本标准差合并估计共同方差。','不假定等方差，使用近似自由度。'][q.mode]+(contains(a.ci,0)?'包含零，不能确认改善方向。':a.ci[0]>0?'新算法平均更快。':'新算法平均更慢。'))
  }]
 }
 function predictions(known){
  return [{n:known?25:8,level:95},[level,nRange],q=>{
   const row=['均值','下一件'].map((name,j)=>[name,meanCI(10.1,known ? .2 : .12,q.n,L(q),known,!!j)])
   return forest(row,10.1,true)+table(['目标','区间 / mm'],row.map(([s,x])=>[s,ci(x)]))+
    outcome('预测半宽是均值半宽的 '+f(Math.sqrt(q.n+1))+' 倍','样本均值固定为 10.1 mm，'+(known?'σ = 0.2':'S = 0.12')+' mm。下一件独立，仍有单件波动。')
  }]
 }
 return {
  cipivot:labs(batches(0,16),pivot(0,25),selector),
  ciz:labs(
   [{n:25,s:20},[nRange,['s','σ / 0.01 mm',5,40]],q=>{
    const rows=levels.map(p=>[pct(p),meanCI(10.1,q.s/100,q.n,p,true)])
    return forest(rows,10.1,true)+table(['置信水平','半宽 / mm','全宽 / mm'],rows.map(([name,[a,b]])=>[name,f((b-a)/2),f(b-a)]))+outcome('均值 10.1 mm · n = '+q.n,'固定同一批数据，提高置信水平需要向两侧延伸。')
   }],pivot(0,25),predictions(true)),
  cit:labs(
   [{n:8,level:95},[level,nRange],q=>{
    const p=(1+L(q))/2
    const rows=[['正态临界值',meanCI(10.1,.12,q.n,L(q),true)],['t 临界值',meanCI(10.1,.12,q.n,L(q))]]
    return forest(rows,10.1,true)+table(['方法','分位数','半宽 / mm'],rows.map(([name,[a,b]],j)=>[name,f(j?t(q.n-1,p):z(p)),f((b-a)/2)]))+outcome('自由度 '+(q.n-1)+' · t 区间 '+ci(rows[1][1]),'同用 S = 0.12 mm。第一行误把 S 当作已知 σ。')
   }],pivot(1,8),predictions(false)),
  civar:labs(
   [{n:10,s:20,level:95},[level,nRange,['s','S / 0.1 灰度',5,40]],q=>{
    const v=varCI(q.s/10,q.n,L(q))
    return forest([['方差',v]],(q.s/10)**2)+table(['参数','区间'],[['方差 / 灰度²',ci(v)],['标准差 / 灰度',ci(v.map(Math.sqrt))]])+outcome('样本方差 '+f((q.s/10)**2),'竖线是样本方差。上下端点开平方后得到标准差区间。')
   }],pivot(2),
   [{s:20,level:95},[['s','S / 0.1 灰度',5,40],level],q=>{
    const rows=[5,10,30,60].map(n=>[n+' 帧',varCI(q.s/10,n,L(q))])
    return forest(rows,(q.s/10)**2)+outcome('固定 S = '+q.s/10+' · 水平 '+q.level+'%','同样的样本标准差下，帧数越多，方差区间通常越窄。比较两端与竖线的距离。')
   }]),
  cidiff:labs(difference(0),difference(1),difference(2)),
  ciratio:labs(
   [{r:15,level:95},[['r','甲标准差 × 10',5,40],level],q=>{
    const r=(q.r/10)**2,v=ratioCI(r,10,12,L(q))
    return forest([['甲 / 乙',v]],1)+outcome('方差比 '+f(r)+' · 区间 '+ci(v),'样本数 10、12，乙标准差固定为 1。'+(contains(v,1)?'包含 1，无法确认总体方差大小关系。':'区间排除了等方差。'))
   }],pivot(3),
   [{n:10,level:95,mode:0},[level,nRange],q=>{
    const v=ratioCI(2.25,q.n,12,L(q)),w=ratioCI(1/2.25,12,q.n,L(q))
    return modes(q,'甲除以乙','乙除以甲')+forest([['甲 / 乙',v],['乙 / 甲',w]],1)+outcome('自由度 '+(q.mode?[11,q.n-1]:[q.n-1,11]).join('、')+' · '+ci(q.mode?w:v),'甲乙样本方差比 2.25。原下限 × 新上限 = '+f(v[0]*w[1])+'，原上限 × 新下限 = '+f(v[1]*w[0])+'。')
   }]),
  cione:labs(
   [{n:10,level:95,mode:0},[level,nRange],q=>{
    const p=L(q),k=q.n-1,u=Math.sqrt(k*4/chi(k,1-p)),l=Math.sqrt(k*4/chi(k,p))
    return modes(q,'标准差上限','标准差下限')+outcome(q.mode?'σ ≥ '+f(l)+' mm/s':'σ ≤ '+f(u)+' mm/s','振动速度 S = 2 mm/s，使用卡方左侧累计概率 '+pct(q.mode?p:1-p)+'，自由度 '+k+'。')+table(['方向','分位数','界限'],[['上限',f(chi(k,1-p)),f(u)],['下限',f(chi(k,p)),f(l)]])
   }],
   [{n:10,level:95},[level,nRange],q=>{
    const k=q.n-1,p=L(q),one=Math.sqrt(k*4/chi(k,1-p)),two=Math.sqrt(varCI(2,q.n,p)[1])
    return table(['标准差上端','左尾','mm/s'],[['单侧',pct(1-p),f(one)],['双侧',pct((1-p)/2),f(two)]])+outcome('双侧上端多出 '+f(two-one)+' mm/s','固定 S = 2 mm/s。只要求一个方向时，全部尾概率用于这一端。')
   }],
   [{level:95,mode:0,x:20},[['x','样本均值 × 10',10,50],level],q=>{
    const p=L(q),v=q.x/10,d=z(p)*.5/5
    return modes(q,'均值上限','均值下限')+outcome('μ '+(q.mode?'≥ '+f(v-d):'≤ '+f(v+d))+' mm/s','25 个独立窗口的幅值指标按正态建模，已知 σ = 0.5 mm/s，单侧临界值 '+f(z(p))+'。请在看数据前选方向。')
   }]),
  ciplan:labs(
   [{level:95,d:5,s:2,time:3,cost:2},[level,['d','半宽 / 0.1 mm',1,20],['s','σ / mm',1,6],['time','单次 / 秒',1,60],['cost','单次 / 元',1,20]],q=>{
    const a=plan(q.s,q.d/10,L(q))
    return outcome('至少 '+a.n+' 次 · 半宽 '+f(a.width)+' mm','要求半宽 ≤ '+q.d/10+' mm。'+(a.prev?'少一次时为 '+f(a.prev)+' mm。':'一次即可达到数学要求。'))+
     table(['预计用时','仿真成本'],[[a.n*q.time+' 秒',a.n*q.cost+' 元']])
   }],
   [{n:62,level:95,s:2},[['n','测量次数',1,2000],level,['s','σ / mm',1,6]],q=>{
    const w=z((1+L(q))/2)*q.s/Math.sqrt(q.n)
    return table(['次数','半宽 / mm','全宽 / mm'],[1,2,4].map(k=>[q.n*k,f(w/Math.sqrt(k)),f(2*w/Math.sqrt(k))]))+outcome('当前半宽 '+f(w)+' mm','置信水平 '+q.level+'%。相同独立噪声下，样本数翻四倍，半宽减半。')
   }],batches(0,62,true)),
  ciprop:labs(
   [{k:0,level:95},[['k','失败 / 100 次',0,100],level],q=>{
    const {wald,wilson,exact}=proportions(q.k,100,L(q))
    const rows=[['Wald',wald],['Wilson',wilson],['精确',exact]]
    return forest(rows,q.k/100)+table(['双侧','失败率区间'],rows.map(([name,x])=>[name,x.map(pct).join(' ～ ')]))+outcome('失败 '+q.k+' / 100 · '+q.level+'%','竖线表示样本比例。保留 Wald 原始结果，观察越界或退化。精确区间采用等尾 Clopper–Pearson 法。')
   }],
   [{n:100,level:95},[['n','全成功次数',1,2000],level],q=>{
    const u=zeroUpper(q.n,L(q)),b=zeroUpper(q.n,(1+L(q))/2)
    return table(['零失败','置信上端'],[['单侧精确',pct(u)],['双侧等尾精确',pct(b)]])+outcome(q.n+' 次全成功 · 单侧上限 '+pct(u),'假设失败率正好等于这个上限，观察到零失败的概率为 '+pct((1-u)**q.n)+'。')
   }],
   [{level:95,mode:0,seed:6409},[level],q=>{
    const xs=q.mode?times.slice(0,-1):times,{mean,variance}=stats(xs),a=bootstrap(xs,L(q),2000,q.seed)
    const rows=[['正态近似',meanCI(mean,Math.sqrt(variance),xs.length,L(q),true)],['Bootstrap',a.ci]]
    return modes(q,'含 44 ms','移去长尾点')+forest(rows,mean)+table(['均值 / ms','区间 / ms'],rows.map(([name,x])=>[name,ci(x)]))+
     outcome('原均值 '+f(mean)+' ms · '+xs.length+' 项','记录 '+xs.join('、')+' ms。种子 '+q.seed+'，有放回重抽 2000 批。小样本只作敏感性演示，删点不作为报告建议。')+
     '<div class="actions">'+button('seed:'+(q.seed+1),'更换重抽种子')+'</div>'
   }])
 }
}

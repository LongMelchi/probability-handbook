import {chiCDF,chiPDF,tCDF,tPDF,fCDF,quantile,draws,errors,plane,rotate} from './surveying-math.mjs'

const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const avg=a=>a.reduce((x,y)=>x+y,0)/a.length
const fmt=x=>Number(x.toFixed(3))
const norm=x=>.5+Math.sign(x)*chiCDF(x*x,1)/2
const labs=(...ls)=>[(q,i)=>ls[i-1][2](q),ls.map(l=>l[0]),ls.map(l=>l[1])]
const dot=(x,y,c,r=2,opacity=.7)=>`<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${r}" fill="${c}" opacity="${opacity}"/>`
const path=(a,c,w=1,fill='none',opacity=1)=>`<path d="M${a.map(p=>p.slice(0,2).map(fmt).join(' ')).join('L')}" stroke="${c}" stroke-width="${w}" fill="${fill}" opacity="${opacity}"/>`
const loop=f=>seq(73,i=>f(Math.cos(i*Math.PI/36),Math.sin(i*Math.PI/36)))
const orbit=[['az','方位角 °',0,360],['el','仰角 °',-80,80]]
const df=[['m','分子 m',1,30],['n','分母 n',1,30]]
const scale=['n','标定次数',1,60]
const radius=['r','半径 · cm',10,350]

export function surveyingModels({toggle,pct,table,outcome,svg,line,label,green,orange}){
 const modes=(q,...names)=>toggle(q,'mode',names)
 const grid='#a7bcb2'
 const records=()=>draws(4,6)
 // Compare probability per bin, including integrable singularities at zero.
 function hist(values,cdf,lo,hi,name){
  const bins=40,w=(hi-lo)/bins,a=Array(bins).fill(0)
  for(const v of values)if(v>=lo&&v<hi)a[Math.floor((v-lo)/w)]++
  const b=seq(bins,i=>cdf(lo+(i+1)*w)-cdf(lo+i*w))
  const top=Math.max(...b,...a.map(v=>v/values.length))
  let g=label(182,16,'频率柱 · 橙线为 '+name+' 各组概率')
  for(let i=0;i<bins;i++){
   const h=a[i]/values.length/top*105
   g+=`<rect x="${22+8*i}" y="${135-h}" width="7" height="${h}" fill="${green}" opacity=".58"/>`
  }
  g+=path(b.map((p,i)=>[26+8*i,135-p/top*105]),orange,2)
  g+=line(22,135,342,135,grid)+seq(5,i=>label(22+80*i,154,fmt(lo+(hi-lo)*i/4))).join('')
  return svg(g,name+' 分组概率与模拟频率',161)+'<small>共 '+values.length+' 组，图外占 '+pct(1-a.reduce((s,v)=>s+v,0)/values.length)+'，按全部记录计算。</small>'
 }
 function area(pdf,lo,hi,cut,left,name,second){
  const X=x=>22+320*(x-lo)/(hi-lo),peak=Math.max(...seq(161,i=>pdf(lo+(hi-lo)*i/160)),second?.(0)||0)
  const Y=y=>121-92*y/peak
  const curve=(f,a,b)=>seq(161,i=>{const x=a+(b-a)*i/160;return [X(x),Y(f(x))]})
  const a=left?lo:cut,b=left?cut:hi
  let g=path([[X(a),121],...curve(pdf,a,b),[X(b),121]],orange,0,orange,.26)
  if(second)g+=path(curve(second,lo,hi),grid,2)
  g+=path(curve(pdf,lo,hi),green,2)+line(22,121,342,121,grid)+line(X(cut),24,X(cut),121,orange)
  g+=label(182,15,name)+label(22,140,lo)+label(342,140,hi)+label(Math.max(40,Math.min(324,X(cut))),158,fmt(cut),orange)
  return svg(g,name+'，临界值 '+fmt(cut),164)
 }
 function spatial(q,sphere){
  const project=p=>{
   const [x,y,d]=rotate(p,q.az,q.el),s=sphere?25:19
   return [182+s*x,115-s*y,d]
  }
  const mesh=(p,op=.55)=>path(p.map(project),green,.8,'none',op)
  let g='',report
  if(sphere){
   const r=q.r/100,pts=errors(0),inside=p=>p.x**2+p.y**2+p.z**2<=r*r
   const cloud=pts.map(p=>[...project([p.x,p.y,p.z]),inside(p)]).sort((a,b)=>a[2]-b[2])
   g+=dot(182,115,green,25*r,.055)
   for(let i=0;i<6;i++){
    const t=Math.PI*i/6
    g+=mesh(loop((x,y)=>[r*x*Math.cos(t),r*x*Math.sin(t),r*y]),.3)
   }
   for(const z of [-.8,-.5,0,.5,.8]){
    const a=r*Math.sqrt(1-z*z)
    g+=mesh(loop((x,y)=>[a*x,a*y,r*z]),.42)
   }
   for(const [x,y,d,ok] of cloud)g+=dot(x,y,ok?green:orange,2+d*.22,d<0?.42:.88)
   const hits=pts.filter(inside).length
   report='球内 '+hits+' / '+pts.length+' · '+pct(hits/pts.length)
  }else{
   const p=[[-2,-2],[2,-2],[2,2],[-2,2]].map(a=>project(plane(...a)))
   g+=path([...p,p[0]],green,1,green,.13)
   for(let i=-2;i<=2;i++){
    g+=mesh([plane(i,-2),plane(i,2)])+mesh([plane(-2,i),plane(2,i)])
   }
   const v=plane(q.x,q.y),base=project(v)
   if(q.mode)v[2]=q.z
   const point=project(v)
   g+=path([base,point],orange,2)+path([[182,115],point],orange,2)+dot(...point.slice(0,2),orange,5,1)
   report='('+v.join(', ')+')　分量和 = '+v.reduce((a,b)=>a+b)
  }
  for(let i=0;i<3;i++){
   const axis=a=>project(seq(3,j=>j===i?a:0))
   const [x,y]=axis(sphere?4:5.3)
   g+=path([axis(-3),axis(sphere?3.5:4.6)],green,1,'none',.7)+label(x,y+5,(sphere?['东','北','高']:['d₁','d₂','d₃'])[i])
  }
  g+=dot(182,115,'#142c23',3,1)+label(182,241,report)
  return '<div data-orbit style="touch-action:none;cursor:grab;user-select:none">'+svg(g,report,250).replace('32vh','43vh')+'</div><small>拖动旋转 · 方位 '+q.az+'° · 仰角 '+q.el+'°</small>'
 }
 function scatter(mode,r,check=false){
  const pts=errors(mode),cx=182,cy=116,s=check?16:28,xy=(x,y)=>[cx+s*x,cy-s*y]
  const hit=p=>p.x*p.x+p.y*p.y<=r*r
  let g=line(32,cy,332,cy,grid)+line(cx,8,cx,224,grid)
  g+=label(320,cy-8,'东 / m')+label(151,19,'北 / m')
  for(const t of [-4,-2,2,4])g+=label(cx+t*s,cy+16,t)
  for(const p of pts)g+=dot(...xy(p.x,p.y),hit(p)?green:orange,2,.62)
  g+=path(loop((x,y)=>xy(r*x,r*y)),check?orange:green,1.6)
  if(check)g+=path(loop((x,y)=>xy(r*x+(mode===3?1:0),r*(mode===1?2*y:mode===2?.8*x+.6*y:y))),green,2)
  g+=dot(cx,cy,'#132621',4,1)+label(cx,244,'原点为控制点 · 圆内 '+pts.filter(hit).length+' / '+pts.length)
  return svg(g,'水平定位误差散点及覆盖边界',252)+table(['边界','实测频率','模型概率'],[
   ['圆 · '+fmt(r)+' m',pct(avg(pts.map(p=>+hit(p)))),check&&mode?'待核对':pct(chiCDF(r*r,2))],
   ...(check?[['修正后',pct(avg(pts.map(p=>+(p.fixed<=r*r)))),'95%']]:[])
  ])
 }
 const fHist=(v,m,n)=>hist(v,x=>fCDF(x,m,n),0,6,'F('+m+','+n+')')
 const record=['i','记录编号',1,100]
 return {
  surveydeg:labs(
   [{mode:0,x:1,y:1,z:1,az:28,el:24},[['x','第一项',-2,2],['y','第二项',-2,2],['z','第三项',-4,4,q=>q.mode?null:-q.x-q.y],...orbit],q=>
    modes(q,'减样本均值','减已知真值')+spatial(q,false)+outcome(q.mode?'3 个自由度，第三项可独立调整':'2 个自由度，第三项 = '+(-q.x-q.y),q.mode?'三项可以离开绿色平面，也可能恰好落在上面。':'只有切换到已知真值时，第三项滑杆才解锁。')],
   [{mode:0,n:10},[['n','测量次数',2,30]],q=>{
    const h=records().slice(0,q.n).map(p=>p.z*2),c=q.mode?avg(h):0,d=h.map(v=>v-c)
    return modes(q,'减已知真值','减样本均值')+svg(line(22,83,342,83,grid)+d.map((v,i)=>{
     const x=22+320*i/(q.n-1),y=83-v*10
     return line(x,83,x,y,v>0?green:orange)+dot(x,y,v>0?green:orange,3)
    }).join('')+label(180,168,'各次读数与中心的差 / cm'), '高程偏差',176)+outcome('中心 '+(50+c/100).toFixed(5)+' m · 和 '+fmt(avg(d)*d.length)+' cm · 自由度 '+(q.n-q.mode),'最后一项为 '+fmt(d.at(-1))+' cm，前面各项合计 '+fmt(-d.at(-1)+avg(d)*d.length)+' cm。')
   }],
   [{mode:0,p:5},[['p','面积 %',1,49]],q=>{
    const p=q.p/100,u=q.mode?p:1-p,c=quantile(x=>chiCDF(x,9),u)
    return modes(q,'上尾','下侧')+area(x=>chiPDF(x,9),0,26,c,q.mode,'χ²(9) · 橙色为所选一侧')+outcome('下侧 '+pct(u)+' · 临界值 '+fmt(c)+' · 上尾 '+pct(1-u),'图中只画至 26，右尾计算到正无穷。')
   }]),
  surveychi:labs(
   [{r:200},[radius],q=>scatter(0,q.r/100)+outcome('半径平方 '+fmt((q.r/100)**2)+' m²','每轴标准差 1 m，橙点超出半径。试着找出覆盖 95% 的最小整厘米半径。')],
   [{r:200,az:32,el:22},[radius,...orbit],q=>{
    const a=(q.r/100)**2
    return spatial(q,true)+table(['一维区间','二维圆','三维球'],[[1,2,3].map(n=>pct(chiCDF(a,n)))])+area(x=>chiPDF(x,3),0,14,a,true,'χ²(3) · 标准化距离平方')+outcome('球内概率 '+pct(chiCDF(a,3)),'橙点在球外，投影可能重叠。橙色密度面积对应绿色球内点的理论比例。')
   }],
   [{m:2,n:3},[['m','第一组',1,30],['n','第二组',1,30]],({m,n})=>{
    const v=draws(m,n).map(r=>r.u+r.v),k=m+n,c=avg(v)
    return hist(v,x=>chiCDF(x,k),0,Math.ceil((k+4*Math.sqrt(2*k))/4)*4,'χ²('+k+')')+table(['自由度 '+k,'均值','方差'],[['理论',k,2*k],['模拟',fmt(c),fmt(avg(v.map(x=>(x-c)**2)))]])
   }]),
  surveyt:labs(
   [{mode:1,n:3},[scale],q=>{
    const v=draws(1,q.n).map(p=>q.mode?p.t:p.z)
    return modes(q,'真尺度','独立标定')+hist(v,q.mode?x=>tCDF(x,q.n):norm,-5,5,q.mode?'t('+q.n+')':'N(0,1)')+outcome('|读数| 超过 2 的频率 '+pct(avg(v.map(x=>+(Math.abs(x)>2)))),'固定同一批新测量，比较不同尺度下的标准化结果。')
   }],
   [{n:3,p:10},[['p','标定百分位',1,99],scale],({p,n})=>{
    const v=draws(1,n).map(r=>r.v).sort((a,b)=>a-b)[p*50-1],s=Math.sqrt(v/n)
    return table(['新测量 Z','标定 V','√(V/n)'],[[1,fmt(v),fmt(s)]])+outcome('T = 1 / '+fmt(s)+' ≈ '+fmt(1/s),'从 5000 组中取第 '+p+' 百分位的平方和。将百分位从 50 调到 1，分子保持不动。')
   }],
   [{n:4},[scale],({n})=>area(x=>tPDF(x,n),-5,5,2,false,'深绿 t('+n+') · 灰绿标准正态',x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI))+outcome('双尾 |T| > 2 为 '+pct(2*tCDF(-2,n))+'，正态为 '+pct(2*norm(-2)),'图示右尾在 2 到 5 的部分，双尾数值计入全部尾部。')]),
  surveyf:labs(
   [{i:7,k:2},[record,['k','尺度比 k',1,4]],({i,k})=>{
    const {u,v,f}=records()[i-1]
    return table(['设备','次数','σ / cm','均方 / cm²'],[['A',4,k,fmt(k*k*u/4)],['B',6,1,fmt(v/6)]])+outcome('第 '+i+' 组 · 原始比 '+fmt(k*k*f)+' · 除以 k² 后 '+fmt(f),'改变尺度比 k，或用编号换一对独立记录。两台设备都对准已知高程。')
   }],
   [{m:4,n:8},df,({m,n})=>fHist(draws(m,n).map(p=>p.f),m,n)+outcome('P(F > 2) = '+pct(1-fCDF(2,m,n)),'分别增大 m 和 n，观察右尾。图外记录仍参与统计。')],
   [{mode:0,m:4,n:8,a:20},[['a','门槛 × 0.1',11,50],...df],q=>{
    const a=q.a/10,m=q.m,n=q.n
    return modes(q,'A / B','B / A')+fHist(draws(m,n).map(r=>q.mode?1/r.f:r.f),q.mode?n:m,q.mode?m:n)+outcome(q.mode?'P(F('+n+','+m+') < '+fmt(1/a)+') ≈ '+pct(fCDF(1/a,n,m)):'P(F('+m+','+n+') > '+a+') = '+pct(1-fCDF(a,m,n)),'取倒数会交换自由度，反转不等号。概率用未舍入的门槛计算。')
   }]),
  surveylinks:labs(
   [{mode:0,m:4},[['m','合计项数',2,30,q=>q.mode===2?null:q.m]],q=>{
    const k=q.mode===2?q.m:1,v=draws(Math.max(1,k-1),1).map(p=>q.mode?p.z*p.z+(q.mode===2?p.u:0):p.z)
    return modes(q,'Z','Z²','加上独立平方和')+(q.mode?hist(v,x=>chiCDF(x,k),0,Math.ceil((k+4*Math.sqrt(2*k))/4)*4,'χ²('+k+')'):hist(v,norm,-4,4,'N(0,1)'))+outcome(['保留正负方向','只保留大小 · 1 个自由度','合计 '+k+' 个自由度'][q.mode],'样本均值 '+fmt(avg(v))+'。合计项数在第三种构造中生效。')
   }],
   [{mode:0,m:4,n:6,i:7},[record,[...df[0],q=>q.mode?null:q.m],df[1]],q=>{
    const {m,n,i}=q,a=draws(m,n),r=a[i-1]
    return modes(q,'t 构造','F 构造')+table(['Z','U / m','V / n'],[[fmt(r.z),fmt(r.u/m),fmt(r.v/n)]])+outcome('第 '+i+' 组 · '+(q.mode?'F = '+fmt(r.f):'T = '+fmt(r.t)),'t 只用 Z 和 V。F 只用 U 和 V。')+(q.mode?fHist(a.map(r=>r.f),m,n):hist(a.map(r=>r.t),x=>tCDF(x,n),-5,5,'t('+n+')'))
   }],
   [{n:6,i:7,a:20},[record,scale,['a','门槛 × 0.1',1,40]],({i,n,a})=>{
    const r=draws(1,n)[i-1],c=a/10
    return table(['第 '+i+' 组 T','T²','Z²/(V/n)'],[[fmt(r.t),fmt(r.t**2),fmt(r.z**2/(r.v/n))]])+outcome('P(|T| > '+c+') = '+pct(2*tCDF(-c,n)),'P(F(1,'+n+') > '+fmt(c*c)+') = '+pct(1-fCDF(c*c,1,n))+'。两式逐行共用 Z 和 V。')
   }]),
  surveycheck:labs(
   [{mode:0},[],q=>modes(q,'等方差','异方差','相关','有偏')+scatter(q.mode,Math.sqrt(quantile(x=>chiCDF(x,2),.95)),true)+outcome(['两条边界重合','北向标准差 2 m','相关系数 0.8','东向偏移 1 m'][q.mode],'橙线为原圆，绿线用已知模型修正。点的颜色按原圆判定。')],
   [{mode:0,n:3},[['n','分母项数',1,30]],q=>{
    const n=q.n,v=draws(1,n).map(p=>q.mode?p.bad:p.t)
    return modes(q,'独立标定','混入分子')+hist(v,x=>tCDF(x,n),-5,5,'t('+n+')')+outcome('|值| > √'+n+' 的记录有 '+v.filter(x=>Math.abs(x)>Math.sqrt(n)+1e-10).length+' 组',q.mode?'分母含有 Z²，绝对值不可能超过 '+fmt(Math.sqrt(n))+'。':'理论越界概率 '+pct(2*tCDF(-Math.sqrt(n),n))+'，有限样本可能看不到。')
   }],
   [{mode:0,m:4,n:8},df,q=>{
    const {m,n}=q,k=q.mode?m/n:1
    return modes(q,'各除自由度','直接 U / V')+fHist(draws(m,n).map(p=>p.f*k),m,n)+outcome((q.mode?'U / V':'归一化比值')+' = '+fmt(k)+' × F · 超过 1 的概率 '+pct(1-fCDF(1/k,m,n)),m===n?'两组自由度相同，漏除恰好抵消。':'橙线始终是标准 F 参照。把 m 调到等于 n 后再比较。')
   }])
 }
}

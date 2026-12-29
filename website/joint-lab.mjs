import {samples,cdf} from './math.mjs'

const seq=n=>Array.from({length:n},(_,i)=>i)
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const fmt=x=>Number(x.toFixed(5))
const codes=[0,1,2]
// Rows correspond to Y and columns to X. One draw picks one paired record.
export const counts=[[4,2,0],[1,5,2],[0,2,4]]
const total=sum(counts.flat())
export const records=counts.flatMap((row,y)=>row.flatMap((n,x)=>seq(n).map(()=>[x,y])))
export const mass=counts.map(row=>row.map(n=>n/total))
export const rows=p=>p.map(sum)
export const columns=p=>p[0].map((_,x)=>sum(p.map(row=>row[x])))
export const productLaw=p=>rows(p).map(py=>columns(p).map(px=>px*py))
export const jointF=(x,y)=>records.filter(([u,v])=>u<=x&&v<=y).length/total
export const rectangle=(a,b,c,d)=>jointF(b,d)-jointF(a,d)-jointF(b,c)+jointF(a,c)

// Durations in ms. Under the sloping budget the joint density is x/9.
export const inBudget=(x,y)=>x>=0&&x<=3&&y>=0&&x+y<=4
export const taskPDF=(x,y)=>inBudget(x,y)?x/9:0
export const taskX=x=>x>=0&&x<=3?x*(4-x)/9:0
export const taskY=y=>y>=0&&y<=4?Math.min(3,4-y)**2/18:0
export const taskFX=x=>x<=0?0:x>=3?1:(2*x*x-x**3/3)/9
export const taskFY=y=>y<=0?0:y<=1?y/2:y>=4?1:1-(4-y)**3/54

// A uniform square folds across x+y=4 into two congruent triangles.
export const spotFX=x=>x<=0?0:x>=4?1:1-(1-x/4)**2
export function spots(n,seed){
 const uniform=()=>{seed=(1664525*seed+1013904223)>>>0;return (seed+.5)/4294967296}
 return seq(n).map(()=>{
   const x=4*uniform(),y=4*uniform()
   return x+y>4?[4-y,4-x]:[x,y]
 })
}
export const gaussianPair=(u,v,rho)=>[u,2*(rho*u+Math.sqrt(1-rho*rho)*v)]
export const within=z=>2*cdf(z)-1

// linked = true selects C = A XOR B, otherwise all bits are independent.
export function logicLaw(linked){
 return seq(8).map(i=>{
   const bits=[(i>>2)&1,(i>>1)&1,i&1]
   return {bits,p:linked?((bits[0]^bits[1])===bits[2] ? .25 : 0):.125}
 })
}
export const pairLaw=(law,i,j)=>[0,1].map(b=>[0,1].map(a=>
 sum(law.filter(({bits})=>bits[i]===a&&bits[j]===b).map(r=>r.p))))

export function jointModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}){
 const labs=(...rows)=>[(q,n)=>rows[n-1][2](q),rows.map(r=>r[0]),rows.map(r=>r[1])]
 const modes=(q,...names)=>toggle(q,'mode',names)
 const box=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" rx="3"/>`
 const dot=(x,y,c=orange,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const trace=(pts,c=green,fill='none',w=2)=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" stroke="${c}" stroke-width="${w}" fill="${fill}"/>`
 const pair=(x,y)=>'('+x+', '+y+')'
 const byCell=(p,hit)=>sum(p.flatMap((r,y)=>r.map((v,x)=>hit(x,y)?v:0)))
 function matrix(p,hit=()=>false,format=pct){
   const xs=columns(p),ys=rows(p)
   const cell=(x,y)=>[82+72*x,132-43*y]
   let body=label(38,24,'Y ↑')+label(297,24,'行和')+label(34,178,'列和')+label(35,200,'X →')
   for(const i of codes){
     const [cx,cy]=cell(i,i)
     body+=label(cx,24,i)+label(36,cy+5,i)+label(cx,178,format(xs[i]))+label(298,cy+5,format(ys[i]))
   }
   for(const y of codes)for(const x of codes){
     const [cx,cy]=cell(x,y),active=hit(x,y)
     body+=box(cx-34,cy-19,68,38,active?'#f5d2b5':p[y][x]?'#d4e7dc':'#e3e5dc')+
       label(cx,cy+5,format(p[y][x]),active?orange:green)
   }
   return svg(body+label(298,178,format(sum(ys)),orange),'列为 X，行从下到上为 Y，右边与下方是边缘合计',205)
 }
 // Draw the allowed region and its horizontal/vertical sections in data units.
 function plane(title,draw,kind='task'){
   const x=u=>90+46*u,y=v=>222-46*v
   const point=(u,v)=>[x(u),y(v)]
   const poly=(pts,c,fill)=>trace(pts.map(([u,v])=>point(u,v)),c,fill)
   const seg=(a,b,c,d,color=orange)=>line(x(a),y(b),x(c),y(d),color)
   const mark=(a,b,c=orange)=>dot(x(a),y(b),c)
   const rect=kind==='square',task=kind==='task',end=task?3:4
   const strip=(a,b)=>poly([[a,0],[a,rect?4:4-a],[b,rect?4:4-b],[b,0],[a,0]],orange,'#f4d6bd')
   let body=label(182,18,title)
   body+=poly([[0,0],[0,4],[end,rect?4:4-end],[end,0],[0,0]],green,'#dcece2')
   if(task)body+=seq(30).map(i=>`<path d="M${x(i/10)} 222v-${46*(4-(i+1)/10)}h4.6V222Z" fill="${green}" opacity="${i/85}"/>`).join('')
   for(let i=0;i<=4;i++)body+=label(x(i),242,i)+label(73,y(i)+4,i)
   body+=seg(0,0,4,0,'#889e91')+seg(0,0,0,4,'#889e91')+label(295,226,'X')+label(73,25,'Y')
   return svg(body+draw({seg,mark,strip,x,y}),title,252)
 }
 const normal=samples(31,420)
 function cloud(rho,flip=false){
   const xy=(a,b)=>[182+32*a,137-32*b]
   const pts=seq(210).map(i=>{
     const u=normal[2*i],v=normal[2*i+1]
     return flip?[u,v<0?-u:u]:[u,gaussianPair(u,v,rho)[1]/2]
   })
   const ellipse=seq(161).map(i=>{
      const t=i*Math.PI/80,[a,b]=gaussianPair(2*Math.cos(t),2*Math.sin(t),rho)
      return xy(a,b/2)
   })
   return svg(label(182,16,flip?'随机反号 · 两条直线':'标准化误差 · 等密度线')+
    line(64,137,300,137,'#91aa9b')+line(182,24,182,250,'#91aa9b')+label(317,142,'X')+label(199,37,'Y')+
    pts.filter(([a,b])=>Math.max(Math.abs(a),Math.abs(b))<=3.4).map(([a,b])=>dot(...xy(a,b),green,2)).join('')+
    (flip?'':trace(ellipse,orange)),'固定样本的双通道散点，显示标准化坐标',258)
 }
 const xCode=['x','X 码',0,2],yCode=['y','Y 码',0,2]
 const time=['x','X ×0.1ms',0,30],second=['y','Y ×0.1ms',0,40]
 const corr=['r','ρ ×0.1',-9,9]
 const logicTable=linked=>{
   const law=logicLaw(linked)
   return table(['AB','C = 0','C = 1'],seq(4).map(i=>[i.toString(2).padStart(2,'0'),pct(law[2*i].p),pct(law[2*i+1].p)]))
 }
 return {
  jointcdf:labs(
    [{i:10},[['i','记录编号',1,20]],q=>{
      const [a,b]=records[q.i-1]
      return matrix(counts,(x,y)=>x===a&&y===b,String)+outcome('编号 '+q.i+' → '+pair(a,b),'表内为次数。这个码对共出现 '+counts[b][a]+' 次。编号按 Y 再按 X 排列。')
    }],
    [{x:1,y:1},[xCode,yCode],q=>matrix(mass,(x,y)=>x<=q.x&&y<=q.y)+
      outcome('F'+pair(q.x,q.y)+' = '+pct(jointF(q.x,q.y)),'橙色区域同时满足 X ≤ '+q.x+' 和 Y ≤ '+q.y+'。两条边界都计入。')],
    [{a:0,c:0},[['a','X 下界',-1,1],['c','Y 下界',-1,1]],({a,c})=>matrix(mass,(x,y)=>x>a&&y>c)+
      outcome('矩形概率 '+pct(rectangle(a,2,c,2)),a+' < X ≤ 2，'+c+' < Y ≤ 2。四角取差为 100% − '+pct(jointF(a,2))+' − '+pct(jointF(2,c))+' + '+pct(jointF(a,c))+'。')]
  ),
  jointpmf:labs(
    [{mode:0},[],q=>modes(q,'采样次数','联合概率')+matrix(q.mode?mass:counts,(x,y)=>x===2&&y===1,q.mode?pct:String)+
      outcome('X = 2，Y = 1 · '+(q.mode?'10%':'2 条'),'以一整对读数为一次结果，共 20 条。底部是 X 的合计，右侧是 Y 的合计。')],
    [{k:3},[['k','中心次数',0,10]],({k})=>{
      const p=counts.map(row=>row.slice())
      p[1][1]=k
      return matrix(p,(x,y)=>x===1&&y===1,String)+outcome(k===5?'三个条件都满足':'请核对中心格','目标为 Y = 1 行共 8 条、X = 1 列共 9 条、全表 20 条。当前总数 '+(15+k)+'。')
    }],
    [{mode:0},[],q=>{
      const hit=(x,y)=>[x===y,x!==y,x===2&&y===2][q.mode]
      return modes(q,'两路同码','两路异码','同时高码')+matrix(mass,hit)+
        outcome('目标概率 '+pct(byCell(mass,hit)),'将满足条件的橙色单元格相加。高码指读数为 2。')
    }]
  ),
  jointpdf:labs(
    [{x:20,y:15},[[...time.slice(0,3),40],second],q=>{
      const x=q.x/10,y=q.y/10
      return plane('时延支持区域 · ms',g=>g.mark(x,y))+
       outcome(pair(x,y)+(inBudget(x,y)?' 在区域内':' 在区域外'),'第一项至多 3 ms，合计至多 4 ms。当前合计 '+fmt(x+y)+' ms，密度 '+fmt(taskPDF(x,y))+' /ms²。')
    }],
    [{n:10},[['n','系数分子',1,18]],({n})=>plane('候选密度 f(x,y) = '+n+'x / 90',g=>g.seg(2,0,2,2))+
      outcome('总积分 '+fmt(n/10)+' · '+(n===10?'归一化成立':'需要调整系数'),'区域不变，深浅反映相对密度。橙色截线在 x = 2，线上密度为 '+fmt(n*2/90)+' /ms²。')],
    [{x:20},[time],q=>{
      const t=q.x/10
      return plane('第一项时延不超过 '+t+' ms',g=>g.strip(0,t))+
       outcome('P(X ≤ '+t+') = '+pct(taskFX(t)),'区域中的密度随 x 增长。橙色部分的面积占比为 '+pct((4*t-t*t/2)/7.5)+'，需对密度积分才能求概率。')
    }]
  ),
  marginal:labs(
    [{mode:0,k:1},[['k','目标码',0,2]],q=>modes(q,'保留 X','保留 Y')+matrix(mass,(x,y)=>(q.mode?y:x)===q.k)+
      outcome('P('+(q.mode?'Y':'X')+' = '+q.k+') = '+pct((q.mode?rows:columns)(mass)[q.k]),q.mode?'固定 Y，横向累加所有 X。':'固定 X，竖向累加所有 Y。')],
    [{x:20},[time],q=>{
      const x=q.x/10
      return plane('竖直截线 · 固定 X',g=>g.seg(x,0,x,4-x))+
       outcome('fX('+x+') = '+fmt(taskX(x))+' /ms','截线长度 '+fmt(4-x)+' ms，沿线密度为 '+fmt(x/9)+' /ms²。固定 x 再对 y 积分。')
    }],
    [{y:20},[second],q=>{
      const y=q.y/10,b=Math.min(3,4-y)
      return plane('水平截线 · 固定 Y',g=>g.seg(0,y,b,y)+g.mark(b,y))+
       outcome('fY('+y+') = '+fmt(taskY(y))+' /ms','横向从 0 积到 '+fmt(b)+' ms。'+(y<=1?'右端受 x ≤ 3 限制。':'右端受 x + y ≤ 4 限制。'))
    }]
  ),
  factorization:labs(
    [{x:2,y:2},[xCode,yCode],({x,y})=>{
      const p=mass[y][x],product=productLaw(mass)[y][x]
      return matrix(mass,(i,j)=>i===x&&j===y)+plot('联合概率',p)+plot('边缘乘积',product,true)+
        outcome('检查 '+pair(x,y)+' · '+(Math.abs(p-product)<1e-12?'本格相等':'不独立'),'任一格不相等即可否定独立。确认独立需要核对全表。')
    }],
    [{mode:0},[],q=>{
      const product=productLaw(mass),p=q.mode?product:mass
      const different=(x,y)=>Math.abs(p[y][x]-product[y][x])>1e-12
      const n=p.flat().filter((_,i)=>different(i%3,Math.floor(i/3))).length
      return modes(q,'原始配对','独立重配')+matrix(p,different)+outcome(n+' 格与乘积不符','两张表行和与列和不变。橙色单元格表示联合概率与边缘乘积不同。')
    }],
    [{t:21},[['t','门槛 ×0.1ms',20,29]],q=>{
      const t=q.t/10
      return plane('两项时延均严格超过 '+t+' ms',g=>box(g.x(t),g.y(4),g.x(4)-g.x(t),g.y(t)-g.y(4),'#eec2a5'))+
       outcome('联合概率 0 · 乘积 '+pct((1-taskFX(t))*(1-taskFY(t))),'橙色区域要求总时延严格超过 '+fmt(2*t)+' ms。两项各自仍有机会越过门槛。')
    }]
  ),
  uniform2d:labs(
    [{mode:0},[],q=>modes(q,'三角形','正方形')+plane('均匀落点 · 坐标单位 mm',g=>g.strip(0,1),q.mode?'square':'triangle')+
      outcome('面积 '+(q.mode?16:8)+' mm² · 密度 1/'+(q.mode?16:8)+' mm⁻²','左侧 1 mm 条带的概率为 '+pct(q.mode ? .25 : spotFX(1))+'。均匀指等面积区域等概率。')],
    [{a:1},[['a','条带起点',0,3]],({a})=>plane('等宽条带 · 宽 1 mm',g=>g.strip(a,a+1),'triangle')+
      outcome('P('+a+' ≤ X ≤ '+(a+1)+') = '+pct(spotFX(a+1)-spotFX(a)),'两端高度为 '+(4-a)+' 和 '+(3-a)+' mm。条带面积 '+(3.5-a)+' mm²，靶面面积 8 mm²。')],
    [{mode:0,seed:42},[['seed','随机种子',1,99]],q=>{
      const n=[100,500,2000][q.mode],points=spots(n,q.seed),hits=points.filter(([x])=>x<=1).length
      return modes(q,'100 点','500 点','2000 点')+plane('正方形沿对角线折叠',g=>points.map(([x,y])=>dot(g.x(x),g.y(y),x<=1?orange:green,n>500?1.1:2)).join(''),'triangle')+
       outcome('左侧 1 mm · '+hits+' / '+n+' = '+pct(hits/n),'理论 43.75%。改变种子或样本量，比较模拟频率与理论面积比。')
    }]
  ),
  gaussian2d:labs(
    [{r:8},[corr],q=>{
      const r=q.r/10
      return cloud(r)+outcome('ρ = '+r+' · 协方差 '+fmt(2*r)+' mV²','两路标准差为 1、2 mV。橙线为理论等密度线，绿色为 210 个仿真样本中落在图内的点。')
    }],
    [{s:2,r:8},[['s','Y 标准差',1,5],corr],q=>cloud(q.r/10)+plot('X 在 ±2 mV',within(2))+plot('Y 在 ±2 mV',within(2/q.s),true)+
      outcome('ρ = '+q.r/10+' · Y 标准差 '+q.s+' mV','图中两坐标各除以自身标准差。相关系数只改变联合形状，不改变这两个单路概率。')],
    [{mode:0},[],q=>{
      const p=within(1)
      return modes(q,'联合正态','随机反号')+cloud(0,q.mode)+
        plot('联合概率',q.mode?p:p*p)+plot('边缘乘积',p*p,true)+
        outcome(q.mode?'零相关，仍有依赖':'联合正态且零相关，独立','两路均已标准化。比较两路绝对值都不超过 1 的概率。')
    }]
  ),
  multijoint:labs(
    [{mode:0},[],q=>modes(q,'异或输出','独立输出')+logicTable(!q.mode)+
      outcome(q.mode?'8 个等可能状态':'4 个等可能状态','行表示前两位 AB，列表示第三位 C。'+(q.mode?'三路分别生成。':'A、B 独立且等可能，C = A ⊕ B。'))],
    [{mode:0},[],q=>{
      const [i,j]=[[0,1],[0,2],[1,2]][q.mode],u='ABC'[i],v='ABC'[j],p=pairLaw(logicLaw(true),i,j)
      return modes(q,'看 AB','看 AC','看 BC')+table([v+' / '+u,'0','1'],p.map((r,k)=>[k,...r.map(pct)]))+
        outcome(u+' 和 '+v+' 独立','异或电路中对剩下一路求和。每格 1/4，等于两个 1/2 的乘积。')
    }],
    [{mode:0},[],q=>{
      const i=q.mode?0:7,p=logicLaw(true)[i].p
      return modes(q,'同时为高','同时为低')+logicTable(true)+plot('三路联合',p)+plot('边缘乘积',.125,true)+
       outcome('状态 '+(i?'111':'000')+' · 不相互独立','任取两路都无法识别这个差别，三路共同事件可以。')
    }]
  )
 }
}

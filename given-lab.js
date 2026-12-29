// A record is one simulated drive. Rows are distances and columns are pulse counts.
export const counts=[[6,2,0],[2,8,2],[0,4,8]]
const values=[9,10,11]
const sum=a=>a.reduce((s,x)=>s+x,0)
const round=x=>Number(x.toFixed(5))
function moments(weights,points){
 const n=sum(weights)
 if(!n)return null
 const p=weights.map(v=>v/n)
 const loss=a=>sum(p.map((v,i)=>v*(points[i]-a)**2))
 const mean=sum(p.map((v,i)=>v*points[i]))
 return {n,p,mean,loss,variance:loss(mean)}
}
export function encoder(k,reverse=false){
 const row=values.map((_,i)=>(reverse?counts[k-9]?.[i]:counts[i][k-9])??0)
 return moments(row,values)
}
export function estimates(){
 const all=moments(counts.map(sum),values)
 const loss=f=>sum(values.map(x=>encoder(x).n*encoder(x).loss(f(x))))/all.n
 return {mean:all.mean,errors:[all.variance,loss(x=>x),loss(x=>encoder(x).mean)]}
}

// Uniform on x,y >= 0, x+y <= 6. For fixed x, Y is uniform on [0, 6-x].
export const marginal=x=>x<0||x>6?0:(6-x)/18
export const givenCDF=(x,t)=>marginal(x)>0?Math.min(1,Math.max(0,t/(6-x))):null
export function windowStats(a,b,t){
 if(!(0<=a&&a<b&&b<=6))return null
 const area=(b-a)*(6-(a+b)/2)
 const tail=x=>Math.max(0,6-x-Math.max(t,0))**2/2
 const hit=area-tail(a)+tail(b)
 return {area,hit,p:hit/area}
}

// The two surfaces have equiprobable pairs of braking distances, in cm.
export function stops(p=.25,gap=6,spread=2){
 const groups=[[7,9],[8+gap-spread,8+gap+spread]]
 const weights=[1-p,p]
 const all=moments(weights.flatMap(w=>[w,w]),groups.flat())
 const stats=groups.map(g=>moments([1,1],g))
 const between=moments(weights,stats.map(g=>g.mean)).variance
 const within=sum(stats.map((g,i)=>weights[i]*g.variance))
 return {groups,weights,stats,within,between,mean:all.mean,variance:all.variance}
}

export function givenModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}){
 const labs=(...rows)=>[(q,n)=>rows[n-1][2](q),rows.map(r=>r[0]),rows.map(r=>r[1])]
 const modes=(q,...names)=>toggle(q,'mode',names)
 const pulse=['k','脉冲数',9,11],time=['x','识别 ms',1,5],limit=['t','门槛 ms',0,6]
 const ratio=['r','瓷砖 %',0,100]
 const surfaces=['橡胶','瓷砖']
 const selectRoad=q=>modes(q,...surfaces)
 const dot=(x,y,c=orange,r=5)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const area=(pts,color,stroke=green)=>`<polygon points="${pts.map(p=>p.join(',')).join(' ')}" fill="${color}" stroke="${stroke}" stroke-width="1.6"/>`
 const path=(pts,c=green)=>`<polyline points="${pts.map(p=>p.join(',')).join(' ')}" stroke="${c}" fill="none" stroke-width="2.5"/>`
 function matrix(k,rev=false){
   const cols=values.map(x=>encoder(x).n)
   const cell=(x,y,v,hit)=>label(x,y,v,hit?orange:green)
   let body=label(58,21,'Y / X')+label(305,21,'合计')+label(58,175,'合计')
   for(const [i,v] of values.entries()){
     const x=122+i*60,y=59+i*38
     body+=cell(x,21,v,!rev&&v===k)+cell(58,y,v,rev&&v===k)+cell(x,175,cols[i],!rev&&v===k)+cell(305,y,sum(counts[i]),rev&&v===k)
     counts[i].forEach((n,j)=>{
       const cx=122+60*j,hit=(rev?v:values[j])===k
       body+=`<rect x="${cx-27}" y="${y-23}" width="54" height="34" rx="4" fill="${hit?'#f6d5b8':'#d7e8df'}"/>`+cell(cx,y,n,hit)
     })
   }
   return svg(body+label(305,175,32),'模拟记录次数，列 X 为脉冲数，行 Y 为实际行程厘米数',190)
 }
 const probabilities=(m,key)=>m.p.map((v,i)=>plot(key+' = '+values[i],v,i===1)).join('')
 // Orange shows the part satisfying the time threshold inside a slice or band.
 function region(a,b,t,above=false){
   const xy=(x,y)=>[80+34*x,225-34*y]
   const poly=(pts,c,s)=>area(pts.map(([x,y])=>xy(x,y)),c,s)
   let body=poly([[0,0],[6,0],[0,6]],'#deebe3')+label(303,230,'X')+label(32,27,'Y')
   for(let i=0;i<=6;i++)body+=label(80+34*i,244,i)+label(59,230-34*i,i)
   if(a===b){
     const h=6-a,z=Math.min(t,h)
     body+=line(...xy(a,0),...xy(a,h))+line(...xy(a,above?z:0),...xy(a,above?h:z),orange)+dot(...xy(a,z))
   }else{
     const upper=x=>Math.min(t,6-x)
     const pts=[[a,0],[a,upper(a)]]
     if(a<6-t&&6-t<b)pts.push([6-t,t])
     pts.push([b,upper(b)],[b,0])
     body+=poly([[a,0],[a,6-a],[b,6-b],[b,0]],'#93bead')+poly(pts,'#f4cdac',orange)
   }
   return svg(body,'横轴识别时间，纵轴等待时间，单位毫秒',254)
 }
 function curve(title,points,x,y,xmax,ymax,axis,offset=0){
   const xy=(u,v)=>[42+275*u/xmax,186-140*v/ymax]
   const [cx,cy]=xy(x,y)
   const readout='('+Number((x+offset).toFixed(2))+', '+Number(y.toFixed(3))+')'
   return svg(label(182,18,title)+line(42,46,42,186)+line(42,186,317,186)+
    label(22,50,ymax<1?'1/'+Math.round(1/ymax):ymax)+label(30,204,offset)+label(317,204,xmax+offset)+
    label(175,221,axis)+path(points.map(p=>xy(...p)))+line(...xy(x,0),...xy(x,y),orange)+dot(cx,cy)+
    label(182,36,readout,orange),title,230)
 }
 function roads(data,active=-1){
   const x=v=>32+15*v
   let body=label(182,18,'制动距离 · cm')+line(32,180,x(20),180)
   for(let i=0;i<=20;i+=4)body+=label(x(i),200,i)
   data.groups.forEach(([a,b],i)=>{
     const y=70+72*i,c=active<0||active===i?green:'#82988d',m=(a+b)/2
     body+=label(52,y+4,surfaces[i],c)+line(x(a),y,x(b),y,c)+dot(x(a),y,c)+dot(x(b),y,c)+
      label(x(m),y-17,a+' / '+b,c)+line(x(m),y-8,x(m),y+8,orange)+label(x(m),y+24,'均值 '+m,orange)
   })
   return svg(body,'两种路面各有两个等可能的停止位置，橙色为组均值',211)
 }
 const summary=s=>table(['组内 cm²','组间 cm²','总计 cm²'],[[s.within,s.between,s.variance].map(round)])
 const distanceTable=()=>table(['脉冲','次数','均值 cm'],values.map(x=>[x,encoder(x).n,round(encoder(x).mean)]))
 return {
  givenpmf:labs(
   [{k:10},[pulse],({k})=>{
     const m=encoder(k)
     return matrix(k)+probabilities(m,'Y')+outcome('X = '+k+' · 保留 '+m.n+' / 32 条','列是脉冲数 X，行是实际行程 Y（cm）。每条橙色记录的权重为 1/'+m.n+'。')
   }],
   [{mode:0},[],q=>{
     const m=encoder(10,q.mode)
     return modes(q,'已知 X = 10','已知 Y = 10')+matrix(10,q.mode)+
      outcome((q.mode?'P(X = 10 | Y = 10)':'P(Y = 10 | X = 10)')+' = '+pct(m.p[1]),'中间格固定为 8 条，分母取橙色'+(q.mode?'行':'列')+'的合计 '+m.n+'。')
   }],
   [{mode:0},[],q=>{
     const k=q.mode?12:9
     return modes(q,'9 个脉冲','12 个脉冲')+matrix(k)+outcome(q.mode?'条件分布未定义':'P(Y = 11 | X = 9) = 0',q.mode?'表中没有 12 脉冲的记录，不能除以零。':'9 脉冲有 8 条记录，其中实际走了 11 cm 的有 0 条。')
   }]
  ),
  givenpdf:labs(
   [{x:2},[time],({x})=>region(x,x,6)+outcome('0 ≤ Y ≤ '+(6-x)+' ms','识别耗时 '+x+' ms。橙线长 '+(6-x)+' ms，边缘密度为 '+round(marginal(x))+' /ms。')],
   [{x:2,mode:0},[time],q=>{
     const h=6-q.x,v=q.mode?1/h:1/18
     return modes(q,'联合切片','条件密度')+curve(q.mode?'条件密度 · 1/ms':'联合密度 · 1/ms²',[[0,v],[h,v],[h,0],[6,0]],h/2,v,6,1/h,'等待 Y · ms')+
       outcome('高度 '+round(v)+' · 积分 '+round(h*v)+(q.mode?'':' /ms'),q.mode?'除以边缘密度后，曲线下面积为 1。':'沿 Y 积分得到 X 的边缘密度，尚未归一化。')
   }],
   [{x:2,t:3},[time,limit],({x,t})=>region(x,x,t,true)+outcome('P(Y > '+t+' | X = '+x+') = '+pct(1-givenCDF(x,t)),'橙线表示超过门槛的部分，长度 '+Math.max(0,6-x-t)+' ms。')]
  ),
  givencdf:labs(
   [{t:2,x:3},[limit,time],({x,t})=>curve('条件分布函数',[[0,0],[6-x,1],[6,1]],t,givenCDF(x,t),6,1,'等待门槛 t · ms')+
    outcome('F('+t+' | '+x+') = '+pct(givenCDF(x,t)),'识别用时 '+x+' ms，等待门槛达到 '+(6-x)+' ms 后，累计概率保持为 1。')],
   [{w:2,t:2},[['w','半宽 ms',1,3],limit],({w,t})=>{
     const {hit,area,p}=windowStats(3-w,3+w,t)
     return region(3-w,3+w,t)+outcome('P(Y ≤ '+t+' | '+(3-w)+' ≤ X ≤ '+(3+w)+') = '+pct(p),'橙色面积 '+hit+'，整条条件带面积 '+area+'，单位均为 ms²。')
   }],
   [{w:20,t:2},[['w','半宽 ×0.1 ms',1,30],limit],({w,t})=>{
     const h=w/10,p=windowStats(3-h,3+h,t).p
     return region(3-h,3+h,t)+plot('区间条件',p)+plot('中点条件',givenCDF(3,t),true)+outcome('半宽 '+h+' ms · 门槛 '+t+' ms','中心固定为 3 ms，比较整条带与正中截线。')
   }]
  ),
  givenmean:labs(
   [{mode:0},[],q=>{
     const s=stops(),i=q.mode
     return selectRoad(q)+roads(s,i)+outcome(surfaces[i]+' · 平均 '+s.stats[i].mean+' cm','两处停止点 '+s.groups[i].join('、')+' cm 各占一半。')
   }],
   [{r:25},[ratio],q=>{
     const s=stops(q.r/100)
     return roads(s)+plot('预测 8 cm',s.weights[0])+plot('预测 14 cm',s.weights[1],true)+outcome('预测值的平均 '+round(s.mean)+' cm','读出路面之前，预测值有自己的分布。改变占比只改变权重。')
   }],
   [{x:2},[time],({x})=>curve('给定识别时间后的平均等待 · ms',[[0,3],[6,0]],x,(6-x)/2,6,3,'识别 X · ms')+
    outcome('m('+x+') = '+(6-x)/2+' ms','等待时间在 0 到 '+(6-x)+' ms 间均匀。线段右端表示极限。')]
  ),
  towermean:labs(
   [{n:2},[['n','瓷砖组数',1,7]],({n})=>{
     const s=stops(n/8)
     return roads(s)+table(['路面','次数','合计 cm'],[['橡胶',2*(8-n),16*(8-n)],['瓷砖',2*n,28*n]])+
      outcome('16 次平均 '+s.mean+' cm','每组各取两个停止点一次。按次数加权得到 '+(8-n)+'/8 × 8 + '+n+'/8 × 14。')
   }],
   [{r:25},[ratio],({r})=>curve('平均制动距离 · cm',[[0,8],[100,14]],r,stops(r/100).mean,100,15,'瓷砖比例 %')+
    outcome('加权 '+round(stops(r/100).mean)+' cm · 等权 11 cm',r===50?'两类路面出现机会相同。':'直接平均两组均值，相当于假设两类路面各占一半。')],
   [{mode:0},[],q=>modes(q,'按边缘加权','误设等权')+curve('条件均值 × 权重密度',Array.from({length:61},(_,i)=>[i/10,q.mode?(6-i/10)/12:(6-i/10)**2/36]),0,q.mode ? .5 : 1,6,1,'识别 X · ms')+
    outcome('曲线积分 '+(q.mode?'1.5':'2')+' ms',q.mode?'假设识别时间在 0 至 6 ms 均匀，改变了原来的模型。':'三角形越靠左截线越长。权重密度为 (6 − x) / 18。')]
  ),
  towervar:labs(
   [{mode:0},[],q=>{
     const s=stops(),i=q.mode,v=s.stats[i]
     return selectRoad(q)+roads(s,i)+outcome('组内方差 '+v.variance+' cm²','两次偏差分别是 '+s.groups[i].map(x=>x-v.mean).join('、')+' cm。平方后按各自的概率平均。')
   }],
   [{r:25},[ratio],({r})=>{
     const s=stops(r/100)
     return roads(s)+summary(s)+plot('组间占比',s.between/s.variance,true)+outcome('总均值 '+round(s.mean)+' cm','两组均值相差 6 cm，组间方差在各占一半时最大。')
   }],
   [{g:6,s:2},[['g','均值差 cm',0,8],['s','瓷砖偏差 cm',0,4]],q=>{
     const s=stops(.25,q.g,q.s)
     return roads(s)+summary(s)+outcome('瓷砖占 25% · 橡胶占 75%','瓷砖的两处停止点距本组均值各 '+q.s+' cm。均值差只影响组间项。')
   }]
  ),
  odometry:labs(
   [{k:10},[pulse],({k})=>matrix(k)+distanceTable()+outcome(k+' 个脉冲 → '+round(encoder(k).mean)+' cm','按该列次数加权，均值允许落在两个整数之间。')],
   [{a:100,k:10},[['a','估计 ×0.1 cm',90,110],pulse],({a,k})=>{
     const m=encoder(k),pts=Array.from({length:41},(_,i)=>[i/20,m.loss(9+i/20)])
     return curve('条件均方误差 · cm²',pts,a/10-9,m.loss(a/10),2,4,'估计行程 · cm',9)+
      outcome('报 '+a/10+' cm · 误差 '+round(m.loss(a/10))+' cm²','X = '+k+'。理论最低点在 '+round(m.mean)+' cm，最小均方误差 '+round(m.variance)+' cm²。滑块按 0.1 cm 调整。')
   }],
   [{mode:0},[],q=>{
     const names=['固定均值','直接换算','条件均值'],{mean,errors}=estimates()
     return modes(q,...names)+table(['脉冲','估计 cm','组内 MSE'],values.map(k=>{
       const m=encoder(k),a=[mean,k,m.mean][q.mode]
       return [k,round(a),round(m.loss(a))]
     }))+outcome('全表 MSE '+round(errors[q.mode])+' cm²','各组按 8、14、10 条加权。相对固定均值降低 '+pct(1-errors[q.mode]/errors[0])+'。')
   }]
  )
 }
}

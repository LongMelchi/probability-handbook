import {pdf,samples} from './math.mjs'

const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const sum=xs=>xs.reduce((a,b)=>a+b,0)
const avg=xs=>sum(xs)/xs.length
const fmt=x=>Number(x.toFixed(4))
const rad=a=>a*Math.PI/180
const signs=[-1,1]
const steps=[-2,-1,0,1,2]

// Every simulated row is equiprobable. Use population moments.
export function moments(rows){
 const x=avg(rows.map(r=>r[0])),y=avg(rows.map(r=>r[1]))
 const moment=(i,j)=>avg(rows.map(([a,b])=>(a-x)**i*(b-y)**j))
 const xx=moment(2,0),yy=moment(0,2),cov=moment(1,1)
 return {x,y,xx,yy,cov,xy:avg(rows.map(([a,b])=>a*b)),rho:xx*yy?cov/Math.sqrt(xx*yy):null}
}
export function drive(p=.25,r=.5){
 const u=12-r,v=12-3*r
 const watts=(1-p)*u+p*3*v,product=((1-p)*u+p*v)*(1+2*p)
 return {u,v,watts,product,cov:-4*r*p*(1-p)}
}
export const wheels=(c=2,b=0,k=1)=>signs.flatMap(h=>signs.flatMap(a=>signs.map(d=>[c*h+a+b,k*(c*h+d)])))
export const speed=(gain=1,offset=0,noise=5,step=10)=>steps.flatMap(j=>signs.map(s=>{
 const x=40+step*j
 return [x,gain*x+offset+s*noise]
}))
export const heading=(length=10,absolute=true)=>steps.map(a=>[a,100*length*Math.sin(rad(absolute?Math.abs(a):a))])
export const mixVar=(a,b,vx,vy,cov)=>a*a*vx+b*b*vy+2*a*b*cov
export function reference(rho,x=0,k=1){
 const slope=1.5*rho
 return {slope,mean:x*slope,conditional:9*(1-rho*rho),residual:mixVar(1,-k,9,4,6*rho)}
}
export function imu(z=-1){
 const u=[2,1,z],variances=[1,4,1]
 return u.map((v,i)=>u.map((w,j)=>v*w+(i===j?variances[i]:0)))
}
export const projected=(matrix,w)=>sum(matrix.map((row,i)=>sum(row.map((x,j)=>x*w[i]*w[j]))))
export function fusion(w,g=3,o=1,c=0,b=0){
 const optimum=o*o/(g*g+o*o)
 const variance=w*w*g*g+(1-w)**2*o*o+c*c
 return {optimum,variance,mse:variance+b*b,minimum:(g*o)**2/(g*g+o*o)+c*c}
}
export const repeated=(n,c)=>c*c+9/n

export function robotModels({toggle,plot,pct,table,outcome,svg,line,label,green,orange}){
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
 function scatter(title,rows,join=false){
   const m=moments(rows)
   const extent=i=>{
     const v=rows.map(p=>p[i]),lo=Math.min(...v),hi=Math.max(...v),pad=Math.max(.1,(hi-lo)/10)
     return [Math.floor(lo-pad),Math.ceil(hi+pad)]
   }
   const [a,b]=extent(0),[c,d]=extent(1)
   return chart(title,[a,b,c,d],({seg,xy})=>{
     let s=seg(m.x,c,m.x,d)+seg(a,m.y,b,m.y)
     if(join)s+=path(rows.map(p=>xy(...p)))
     const groups=new Map()
     for(const p of rows){
       const k=p.join(',')
       if(!groups.has(k))groups.set(k,{p,n:0})
       groups.get(k).n++
     }
     for(const {p:[x,y],n} of groups.values())s+=dot(...xy(x,y),(x-m.x)*(y-m.y)<0?orange:green,4*Math.sqrt(n))
     return s
   })
 }
 function heat(matrix){
   let s=label(182,18,'协方差矩阵 · (mm/s²)²')
   const axes='XYZ'
   for(let i=0;i<3;i++){
     s+=label(123+i*72,45,axes[i])+label(61,79+45*i,axes[i])
     matrix[i].forEach((v,j)=>{
       const x=123+72*j,y=74+45*i
       const color=v===0?'#e0e3da':v<0?(v<=-3?'#ac481f':'#f5c7a5'):(v>=3?'#12664e':'#b6dccd')
       s+=`<rect x="${x-34}" y="${y-20}" width="68" height="40" rx="3" fill="${color}"/>`+label(x,y+5,v,Math.abs(v)>=3?'white':green)
     })
   }
   return svg(s+label(182,209,'绿为正 · 橙为负 · 灰为零'),'三轴误差协方差矩阵，按 X、Y、Z 排列',220)
 }
 const normal=samples(34,640)
 function cloud(rho){
   const xy=(u,v)=>[182+30*u,134-30*v]
   const point=(u,v)=>xy(u,rho*u+Math.sqrt(1-rho**2)*v)
   let body=label(182,17,'标准化误差 · 横轴基站，纵轴小车')+
     line(67,134,297,134,'#96b3a1')+line(182,31,182,237,'#96b3a1')
   for(let i=0;i<normal.length;i+=2){
     const [x,y]=point(normal[i],normal[i+1])
     if(Math.abs(x-182)<=102&&Math.abs(y-134)<=102)body+=dot(x,y,green,2)
   }
   return svg(body+path(seq(181,i=>point(2*Math.cos(rad(i*2)),2*Math.sin(rad(i*2)))),orange),'标准化双站误差散点与等密度椭圆',246)
 }
 const load=['p','上坡时间 %',0,100],common=['c','共同幅度 cm',0,4]
 const corr=['r','ρ ×0.1',-9,9],share=['w','GPS 权重 %',0,100]
 const sd=['g','GPS σ m',1,5],bias=['c','共同 σ m',0,3]
 const rhoText=m=>m.rho===null?'未定义':Math.abs(m.rho)>.99995&&Math.abs(m.rho)<1-1e-12?m.rho.toFixed(10):fmt(m.rho)
 const speeds=(rows,title)=>scatter('横轴地速 · 纵轴轮速',rows)+outcome('ρ = '+rhoText(moments(rows)),title)
 const covariance=m=>table(['E[L]','E[R]','E[LR]','协方差'],[[m.x,m.y,m.xy,m.cov].map(fmt)])
 return {
  drivepower:labs(
   [{p:25},[load],q=>{
     const p=q.p/100,{u,v,watts}=drive(p)
     return table(['路段','时间','电压 V','电流 A','功率 W'],[['平路',pct(1-p),u,1,u],['上坡',pct(p),v,3,3*v]])+
      outcome('平均功率 '+fmt(watts)+' W','按时间占比加权。电动势 12 V，等效内阻 0.5 Ω。')
   }],
   [{mode:0},[],q=>{
     const s=drive(),p=q.mode?[9,3,3,1]:[12,0,0,4]
     return modes(q,'同步记录','独立重配')+table(['电压 / 电流','1 A','3 A'],[[11.5,pct(p[0]/16),pct(p[1]/16)],[10.5,pct(p[2]/16),pct(p[3]/16)]])+
      outcome('E[UI] = '+(q.mode?s.product:s.watts)+' W','上坡占 25%。行和与列和不变，独立重配假设两路分别随机抽取。')
   }],
   [{r:5,p:25},[['r','内阻 ×0.1 Ω',0,10],load],q=>{
     const p=q.p/100,r=q.r/10,s=drive(p,r)
     return trace('高估量 W · 横轴等效内阻 Ω',[0,1],1,x=>-drive(p,x).cov,r)+
       outcome('平均值乘积高出 '+fmt(-s.cov)+' W','同步平均 '+fmt(s.watts)+' W，平均值乘积 '+fmt(s.product)+' W。上坡占 '+q.p+'%。')
   }]
  ),
  wheelcov:labs(
   [{c:2},[common],q=>{
     const r=wheels(q.c),m=moments(r)
     return scatter('左右轮误差 · cm',r)+covariance(m)+outcome('共同幅度 '+q.c+' cm · 协方差 '+m.cov+' cm²','8 个等可能组合，重合点按次数放大。中心化乘积为负标橙，其余标绿。')
   }],
   [{b:3},[['b','左轮偏移 cm',-5,5]],q=>{
     const r=wheels(2,q.b).map(([l,v])=>[l,v+2])
     return scatter('左右轮误差 · cm',r)+covariance(moments(r))+outcome('左轮加 '+q.b+' cm · 右轮加 2 cm','共同幅度 2 cm。原点矩会变，减去两路均值的乘积后，协方差保持不变。')
   }],
   [{mode:0},[],q=>{
     const k=[1,-1,2][q.mode],rows=wheels(2,0,k)
     return modes(q,'原方向','反向计数','双倍刻度')+scatter('左轮 L · 右轮 kR',rows)+
       outcome('Cov(L, '+k+'R) = '+moments(rows).cov+' cm²','右轮系数 k = '+k+'。同一批数据只改变右轮读数的符号或尺度。')
   }]
  ),
  speedcorr:labs(
   [{a:12,b:5},[['a','增益 ×0.1',5,20],['b','零偏 cm/s',-10,10]],q=>{
     const rows=speed(q.a/10,q.b,0)
     return speeds(rows,'地速为 40 cm/s 时，轮速换算值为 '+fmt(4*q.a+q.b)+' cm/s。增益 '+q.a/10+'，零偏 '+q.b+' cm/s。')
   }],
   [{mode:0},[],q=>{
     const k=[1,.01,-1,0][q.mode],rows=speed().map(([x,y])=>[x,y*k])
     return modes(q,'厘米每秒','米每秒','反向','卡死')+speeds(rows,'仅改变纵轴读数。协方差为 '+fmt(moments(rows).cov)+'，纵轴方差为 '+fmt(moments(rows).yy)+'。')
   }],
   [{h:10,s:5},[['h','档距 cm/s',1,15],['s','噪声 cm/s',0,10]],q=>speeds(speed(1,0,q.s,q.h),'五档地速覆盖 '+(40-2*q.h)+' 到 '+(40+2*q.h)+' cm/s。各档轮速噪声等可能取 ±'+q.s+' cm/s。')]
  ),
  headingerror:labs(
   [{mode:0,l:10},[['l','行驶距离 m',1,20]],q=>{
     const r=heading(q.l,q.mode)
     return modes(q,'带符号偏移','偏离距离')+scatter('横轴航向偏差 ° · 纵轴 cm',r,true)+outcome('ρ = '+rhoText(moments(r)),'直行 '+q.l+' m。只取五个等可能角度，连线用于比较相邻点。')
   }],
   [{a:2},[['a','角度幅值 °',1,2]],q=>{
     const r=heading(),m=moments(r),v=q.a*(r[2+q.a][1]-m.y)
     return scatter('横轴航向偏差 ° · 纵轴距离 cm',r,true)+table(['偏差','中心化乘积'],[['−'+q.a+'°',fmt(-v)],['+'+q.a+'°',fmt(v)]])+
       outcome('成对贡献之和为 0','平均偏离 '+fmt(m.y)+' cm。正负同角度对应相同的距离，乘积符号相反。')
   }],
   [{a:2},[['a','已知角度 °',-2,2]],q=>{
     const hit=heading()[q.a+2][1]>20
     return plot('全部记录',.4)+plot('给定角度',Number(hit),true)+outcome('偏差 '+q.a+'° · 偏离超过 20 cm 的概率为 '+(hit?'1':'0'),'直行 10 m，给定角度后的概率与总体 40% 不同。')
   }]
  ),
  wheelmix:labs(
   [{c:2},[common],q=>trace('里程平均方差 cm² · 横轴共同幅度 cm',[0,4],17,x=>x*x+.5,q.c)+
      outcome('单轮 '+(q.c**2+1)+' · 双轮平均 '+(q.c**2+.5)+' cm²','漏掉交叉项会算成 '+(q.c**2+1)/2+' cm²。共同误差同时进入两路。')],
   [{b:20,c:2},[['b','轮距 cm',10,50],common],q=>scatter('左右轮误差 · cm',wheels(q.c))+
      outcome('航向标准差 '+fmt(Math.sqrt(2)/q.b)+' rad','共同幅度 '+q.c+' cm，轮距 '+q.b+' cm。右轮减左轮的误差方差恒为 2 cm²，再除以轮距平方。')],
   [{r:8},[['r','ρ ×0.1',-10,10]],q=>{
     const f=r=>mixVar(.5,.5,5,5,5*r),g=r=>mixVar(-.5,.5,5,5,5*r),r=q.r/10
     return trace('方差 cm² · 横轴相关系数',[-1,1],5,f,r,g)+outcome('半和 '+fmt(f(r))+' · 半差 '+fmt(g(r))+' cm²','两路方差均为 5 cm²。绿色为半和，棕色为半差。仅在零相关时两者相等。')
   }]
  ),
  gpsreference:labs(
   [{r:8},[corr],q=>cloud(q.r/10)+outcome('ρ = '+q.r/10+' · 协方差 '+fmt(.6*q.r)+' m²','基站和小车的误差标准差为 2、3 m。橙线是理论等密度线，散点为固定种子仿真。')],
   [{x:2,r:8},[['x','基站误差 m',-4,4],corr],q=>{
     const s=reference(q.r/10,q.x),v=Math.sqrt(s.conditional)
     return trace('误差密度 1/m · 横轴小车误差 m',[-12,12],.32,x=>pdf(x,s.mean,v),s.mean,x=>pdf(x,0,3))+
       outcome('条件均值 '+fmt(s.mean)+' m · 标准差 '+fmt(v)+' m','基站测得偏差 '+q.x+' m。绿色为条件密度，棕色为原边缘密度。')
   }],
   [{k:10,r:8},[['k','系数 ×0.1',-15,15],corr],q=>{
     const r=q.r/10,k=q.k/10,s=reference(r,0,k)
     return trace('残差方差 m² · 横轴校正系数',[-1.5,1.5],36,u=>reference(r,0,u).residual,k)+
       outcome('当前 '+fmt(s.residual)+' m² · 最优系数 '+fmt(s.slope),'不校正 9 m²，直接相减 '+fmt(reference(r).residual)+' m²，最小可达 '+fmt(s.conditional)+' m²。')
   }]
  ),
  imucov:labs(
   [{z:-1},[['z','Z 轴响应',-3,3]],q=>heat(imu(q.z))+outcome('共同振动响应 (2, 1, '+q.z+')','热力图对角线是各轴方差。改变 Z 轴的方向和幅度，观察最后一行与最后一列。')],
   [{mode:0},[],q=>{
     const z=q.mode?0:9810
     return modes(q,'含重力','扣除重力')+heat(imu())+outcome('Z 轴二阶原点矩 '+(z*z+2),'Z 轴均值 '+z+' mm/s²，方差 2 (mm/s²)²。固定平移不改变热力图。')
   }],
   [{a:45},[['a','方向角 °',0,180]],q=>{
     const f=a=>projected(imu(),[Math.cos(rad(a)),Math.sin(rad(a)),0])
     return trace('投影方差 · 横轴方向角 °',[0,180],8,f,q.a)+outcome('方向 '+q.a+'° · 方差 '+fmt(f(q.a))+' (mm/s²)²','从 X 轴向 Y 轴旋转。45° 和 135° 的变化来自非对角线的协方差。')
   }]
  ),
  navfusion:labs(
   [{w:50,g:3,o:1},[share,sd,['o','里程计 σ m',1,5]],q=>{
     const s=fusion(q.w/100,q.g,q.o)
     return trace('位置方差 m² · 横轴 GPS 权重 %',[0,100],Math.max(q.g,q.o)**2,x=>fusion(x/100,q.g,q.o).variance,q.w)+
       outcome('当前 '+fmt(s.variance)+' m² · 最佳 GPS 权重 '+pct(s.optimum),'等权方差 '+fmt(fusion(.5,q.g,q.o).variance)+' m²。理论最小 '+fmt(s.minimum)+' m²，滑块按 1% 调整。')
   }],
   [{c:2,b:1},[bias,['b','固定偏移 m',-3,3]],q=>{
     const s=fusion(.1,3,1,q.c,q.b)
     return table(['独立项','共同项','偏差平方'],[[.9,q.c*q.c,q.b*q.b]])+
        outcome('方差 '+fmt(s.variance)+' m² · 均方误差 '+fmt(s.mse)+' m²','GPS 权重 10%。共同偏移的均值为 '+q.b+' m，标准差为 '+q.c+' m。')
   }],
   [{n:9,c:2},[['n','通道数',1,50],bias],q=>trace('平均方差 m² · 横轴通道数',[1,50],9+q.c**2,n=>repeated(n,q.c),q.n,()=>q.c**2)+
      outcome(q.n+' 路 · 平均方差 '+fmt(repeated(q.n,q.c))+' m²','每路独立标准差 3 m。棕线为共同随机误差的方差下限 '+q.c**2+' m²，通道数按整数取值。')]
  )
 }
}

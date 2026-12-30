import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pdf,cdf,prob,samples,stats,bins} from '../math.mjs'
import {catalog,topics,readingLinks,files,trialLabs,spaceLabs,subsetLabs,relationLabs,operationLabs,lawsLabs,frequencyLabs,axiomsLabs,propertiesLabs,inclusionLabs,continuityLabs,qualityLabs,countingLabs,arrangeLabs,classicalLabs,replacementLabs,geometryLabs,montecarloLabs,boundaryLabs,syncLabs,conditionalLabs,labs,eventLabs,modelLabs} from '../catalog.mjs'
import {relationParts} from '../relation.mjs'
import {operationParts} from '../operation.mjs'
import {lawsParts} from '../laws.mjs'
import {frequencyParts} from '../frequency.mjs'
import {axiomsParts} from '../axioms.mjs'
import {propertiesParts} from '../properties.mjs'
import {inclusionParts} from '../inclusion.mjs'
import {continuityParts} from '../continuity.mjs'
import {qualityParts} from '../quality.mjs'
import {countingParts} from '../counting.mjs'
import {arrangeParts} from '../arrange.mjs'
import {classicalParts} from '../classical.mjs'
import {replacementParts} from '../replacement.mjs'
import {geometryParts} from '../geometry.mjs'
import {montecarloParts} from '../montecarlo.mjs'
import {boundaryParts} from '../boundary.mjs'
import {syncParts} from '../sync.mjs'
import {conditionalParts} from '../conditional.mjs'
import {series} from '../inference.mjs'
import * as dist from '../distribution-lab.mjs'
import * as common from '../common-lab.mjs'
import * as tr from '../transform-lab.mjs'
import * as joint from '../joint-lab.mjs'
import * as car from '../given-lab.mjs'
import * as bi from '../bivariate-lab.mjs'
import * as robot from '../robot-lab.mjs'
import * as ll from '../convergence-lab.mjs'
import * as clt from '../clt-lab.mjs'
import * as sam from '../sampling-lab.mjs'

test('5.1 调查范围、同行乘客与联合密度',()=>{
 for(const [i,m] of [3.6,2.25,2.4].entries())near(sam.target(i),m)
 near(sam.windowRisk(6,2,5),1/243)
 near(sam.windowRisk(6,2,1),1/3)
 near(sam.windowRisk(6,7,5),1)
 assert.equal(sam.density([1,2,3,4,5],4),0)
 near(sam.density([0,2,3,4,6],6),1/7776)
 const pair=sam.poll(0,20,41,true)
 assert.ok(pair.every((x,i)=>x===pair[i-i%2]))
})
test('5.1 同量降雨的样本矩与两个分母',()=>{
 for(const [i,x] of sam.rains.entries()){
  const s=sam.describe(x)
  near(s.mean,2);near(s.ss,24);near(s.variance,4.8)
  assert.deepEqual(s.raw.slice(0,2),[2,8])
  assert.deepEqual(s.central,[0,4,i?8:0,i?48:16])
  assert.deepEqual(sam.describe(x.map(t=>t+3)).central,s.central)
 }
 assert.equal(sam.describe([3]).variance,null)
 near(sam.describe([2,2,2]).variance,0)
})
test('5.1 重复值、经验分布边界与中位数',()=>{
 const [a,b]=sam.rains
 assert.deepEqual(sam.ecdf(b,2),{less:2,equal:3,le:5,above:1})
 assert.equal(sam.ecdf(a,4).above,0)
 assert.equal(sam.ecdf(b,-1).above,6)
 near(sam.describe([0,2,4,6]).median,3)
 near(sam.describe([4,0,1]).median,1)
 assert.equal(sam.ecdf(sam.logRain(180),8).le,180)
})
test('5.1 多场峰值的独立性与极端事件',()=>{
 near(sam.peakCDF(4),.7)
 near(sam.extremes(4,3).max,.343)
 near(sam.extremes(4,3).min,.973)
 near(sam.extremes(4,3,true).max,.7)
 near(sam.extremes(4,3,true).min,.7)
})
test('5.1 按时间与按班次抽样及重复调查',()=>{
 near(sam.schedule(0).mean,2.5)
 near(sam.schedule(1).mean,3.4)
 near(sam.schedule(1,true).mean,2.5)
 near(sam.schedule(1).variance,52/3-3.4**2)
 for(const mode of [0,1]){
  const {sample,means}=sam.repeat(mode,30,41)
  assert.equal(means.length,5000)
  near(sam.describe(sample).mean,means[0])
  assert.ok(Math.abs(sam.describe(means).mean-sam.schedule(mode).mean)<.03)
 }
})

test('4.2 时钟误差的标准化与均匀和右尾',()=>{
 near(clt.uniformTail(1,2),0)
 near(clt.uniformTail(2,Math.sqrt(1.5)),.125)
 near(clt.uniformTail(12,2),.0222755832130832)
 for(const n of [1,2,12,48,400]){
  near(clt.uniformTail(n,-1)+clt.uniformTail(n,1),1)
  near(clt.uniformTail(n,0),.5)
  const xs=clt.batch(n,0)
  assert.equal(xs.length,5000)
  near(xs[0],clt.jitter(n).at(-1)/Math.sqrt(3*n))
 }
})
test('4.2 至少、超过、比例门槛与半格修正',()=>{
 const p=clt.packet(100,.1,15)
 near(p.exact,.07257296526)
 near(p.raw,.04779035227)
 near(p.adjusted,.06680720127)
 near(p.exact-clt.packet(100,.1,16).exact,clt.packet(100,.1,15,15).exact)
 assert.equal(clt.rateCut(101,15),16)
 assert.equal(clt.rateCut(100,7),7)
 for(const v of [0,1]){
  const edge=clt.packet(100,v,5)
  assert.equal(edge.exact,v)
  assert.equal(edge.adjusted,null)
 }
 near(clt.packet(1000,.998,996).exact,1-clt.packet(1000,.002,5).exact)
 near(clt.packet(1000,.5,500).exact,.512612509)
})
test('4.2 稀有事件和补发容量边界',()=>{
 const p=clt.packet(100,.02,5)
 near(p.exact,.05083044537)
 near(p.poisson,.05265301734)
 near(p.adjusted,.03707276555)
 near(clt.packet(1000,.002,5).exact,.05247238979)
 near(clt.packet(100,.02,6).exact,.01548364064)
 assert.ok(clt.packet(100,.1,15).poisson>.08)
})
test('4.2 反求预算和样本量时复算模型风险',()=>{
 near(clt.energy(100,800),1)
 near(clt.energy(100,1033),.05479939989)
 near(clt.energy(100,1034),.04997337764)
 near(clt.quantile(.05),1.644853627)
 assert.equal(clt.trials(.5,.05),48)
 near(clt.energy(100,1020),.15827867006)
 assert.ok(clt.energy(400,4500)<1e-12)
 assert.ok(clt.energy(400,4000)>.48)
})
test('4.2 同方差三种总体与全批偏移',()=>{
 const ref=[.02269579453,.02786373989,.05083044537]
 for(let i=0;i<3;i++)near(clt.modelRisk(100,i,2),ref[i])
 near(clt.modelRisk(100,2,0),clt.packet(100,.02,3).exact)
 near(clt.meanVariance(100,true),1.04)
 near(clt.meanVariance(100,false),.04)
})

test('4.1 固定容差、移动门槛与网格累计分布',()=>{
 for(const n of [1,4,16,64,200]){
   near(ll.tail(n,2/Math.sqrt(n)),.317310508)
   for(let k=-n;k<n;k++)near(ll.gridCDF(k/n,n),(n+k+1)/(2*n))
   near(ll.gridCDF(-2,n),0)
   near(ll.gridCDF(1,n),1)
 }
})
test('4.1 交替路面均值的方差与十帧一组的频率方差',()=>{
 for(let n=1;n<=100;n++){
   near(ll.roadVariance(n),Array.from({length:n},(_,i)=>i%2?9:1).reduce((x,y)=>x+y)/(n*n))
   near(ll.rateVar(10*n,.1,10),ll.rateVar(n,.1))
 }
 near(ll.bound(ll.roadVariance(100),1),.05)
 near(ll.rateVar(15,.1,10),.05)
 assert.equal(ll.misses(200,.1).reduce((a,b)=>a+b),20)
})
test('4.1 帕累托尾部的均值、有限日志与极端记录',()=>{
 near(ll.waitMean(1.5),3)
 assert.equal(ll.waitMean(1),Infinity)
 near(ll.limitedMean(1,10),1+Math.log(10))
 near(ll.limitedMean(1.5,100),2.8)
 const xs=ll.delays(500,1.5,16)
 near(xs[447],1446.9590045761859)
 near(ll.running(xs).at(-1),5.9388989973)
})
test('4.1 样本量反推同时核对本次达标、前一次不达标',()=>{
 assert.deepEqual(ll.plan(.5,.05),{safe:320,exact:62})
 for(let i=1;i<=15;i++)for(let j=1;j<=20;j++){
   const e=i/10,d=j/100,{safe,exact}=ll.plan(e,d)
   assert.ok(4/(safe*e**2)<=d+1e-12)
   assert.ok(4/((safe-1)*e**2)>d+1e-12)
   assert.ok(ll.tail(exact,e)<=d&&ll.tail(exact-1,e)>d)
 }
})
test('4.1 相同单时刻概率、不同路径性质与标定误差',()=>{
 for(const n of [2,10,50,200]){
   const y=ll.jumps(n,true)
   assert.ok(y.slice(1).every((v,i)=>v<=y[i]))
   near(ll.laterJump(n,true),1/(n+1))
   near(ll.laterJump(n,false),.5)
 }
 near(ll.gyroMSE(100),.0436)
 near(ll.gyroMSE(100,0,25),.018)
})

test('3.4 平均功率与边缘乘积的差',()=>{
 for(const p of [0,.25,.5,1])for(const r of [0,.5,1]){
   const s=robot.drive(p,r)
   near(s.watts-s.product,s.cov)
 }
 near(robot.drive().watts,16.5)
})

test('3.4 同一批轮误差的中心化、变号与里程航向',()=>{
 for(const c of [0,1,2,4]){
   for(const k of [-1,1,2]){
     const m=robot.moments(robot.wheels(c,3,k))
     near(m.cov,k*c*c)
     near(m.xy-m.x*m.y,m.cov)
   }
   const m=robot.moments(robot.wheels(c).map(([x,y])=>[(x+y)/2,y-x]))
   near(m.xx,c*c+.5)
   near(m.yy,2)
 }
 near(robot.mixVar(.5,-.5,5,5,4),.5)
})

test('3.4 相关系数的定义条件和零相关反例',()=>{
 const {moments,speed,heading}=robot
 near(moments(speed()).rho,Math.sqrt(8/9))
 near(moments(speed(1.2,5,0)).rho,1)
 near(moments(speed(-1,0,0)).rho,-1)
 assert.equal(moments(speed(0,2,0)).rho,null)
 near(moments(heading()).rho,0)
 assert.equal(heading().filter(([,y])=>y>20).length,2)
 assert.ok(moments(heading(10,false)).rho<1)
})

test('3.4 双站条件方差等于最优校正后的方差',()=>{
 for(const r of [-.9,0,.8,.9]){
   const model=robot.reference(r,2)
   near(model.mean,3*r)
   near(robot.reference(r,2,model.slope).residual,model.conditional)
   near(model.residual,model.conditional+4*(1-model.slope)**2)
 }
})

test('3.4 三轴协方差二次型和方向投影',()=>{
 for(const z of [-3,-1,0,3])for(const [x,y,t] of [[0,0,0],[1,2,-1],[3,-1,-4]]){
   near(robot.projected(robot.imu(z),[x,y,t]),x*x+4*y*y+t*t+(2*x+y+t*z)**2)
 }
 near(robot.projected(robot.imu(),[Math.SQRT1_2,Math.SQRT1_2,0]),7)
 near(robot.projected(robot.imu(),[-Math.SQRT1_2,Math.SQRT1_2,0]),3)
})

test('3.4 融合权重、固定偏差与共用参考下限',()=>{
 for(const g of [1,3,5])for(const o of [1,2,5]){
   const {optimum,minimum}=robot.fusion(.5,g,o,2)
   near(robot.fusion(optimum,g,o,2).variance,minimum)
   for(let i=0;i<=100;i++)assert.ok(robot.fusion(i/100,g,o,2).variance>=minimum-1e-10)
 }
 near(robot.fusion(.1,3,1,2,1).mse,5.9)
 near(robot.repeated(9,2),5)
})

test('3.3 合并帧长按反像汇总，独立重配改变尾概率',()=>{
 const sum=a=>a.reduce((x,y)=>x+y,0)
 for(const independent of [true,false])near(sum(bi.frames(independent)),1)
 near(sum(bi.frames().slice(3)),.3)
 near(sum(bi.frames(true).slice(3)),.2375)
})

test('3.3 时延累计函数与反函数在拐点及各段一致',()=>{
 for(let i=0;i<=100;i++)near(bi.waiting(bi.deadline(i/100)),i/100)
 for(const [t,p] of [[-1,0],[2,.25],[3,.5],[4,.75],[5,.9375],[7,1]])near(bi.waiting(t),p)
 const [first,last]=bi.completion(10,3)
 near(first,1-Math.exp(-3))
 near(last,(1-Math.exp(-1))**3)
 const [a,b]=bi.completion(10,3,true)
 near(a,b)
})

test('3.3 三角密度、双侧容差和固定种子仿真',()=>{
 for(const d of [.1,.5,1,2])for(const p of [0,.5,.75,.99,1])
   near(bi.coverage(bi.tolerance(p,d),d),p)
 near(bi.triangular(-.4,2),.4)
 near(bi.coverage(.5),.75)
 const pairs=bi.draws(2000)
 assert.equal(pairs.filter(([x,y])=>Math.abs(x-y)<=.5).length,1486)
 assert.equal(pairs.filter(([x,y])=>Math.abs(x+y)<=.5).length,1502)
 for(let n=0;n<=50;n++){
   near(bi.rounding(n/100,2).bias,0)
   near(bi.rounding(n/100,2).mse,.25)
   near(bi.rounding(n/100,1).mse,n/100*(1-n/100))
 }
})

test('3.3 功率、电阻及跨零比值与电流方向的数值积分一致',()=>{
 const clip=x=>Math.min(1,Math.max(x,0))
 const integral=f=>{
   let s=0
   for(let i=0;i<5000;i++)s+=f((i+.5)/5000)
   return s/5000
 }
 for(const t of [-8,-5,0,1,2,3,4,5,6,7,8,10,11,12,14]){
   near(bi.powerCDF(t),integral(i=>clip((t/(1+i)-4)/2)))
   near(bi.ratioCDF(t),integral(i=>clip((t*(1+i)-4)/2)))
   near(bi.signedCDF(t),integral(i=>(clip((t*i-4)/2)+1-clip((-t*i-4)/2))/2))
 }
})

test('3.3 极坐标的象限、面积与幅度尾概率',()=>{
 assert.equal(bi.polar(0,0).angle,null)
 near(bi.polar(-1,1).angle,3*Math.PI/4)
 near(bi.polar(3,4).r,5)
 near(bi.ringArea(2,1,Math.PI/3),5*Math.PI/6)
 near(bi.rayTail(2,1),Math.exp(-2))
})

test('3.3 同参数合并与异参数反例',()=>{
 near(bi.detections(.5,.5)[2],6/16)
 near(bi.detections(.2,.8)[2],.5136)
 let p=0
 for(let i=0;i<=5;i++)p+=bi.poisson(i,2)*bi.poisson(5-i,3)
 near(p,bi.poisson(5,5))
})

test('3.2 编码器按行、列归一化并区分零分子和零分母',()=>{
 for(const k of [9,10,11])for(const reverse of [false,true]){
   const {n,p}=car.encoder(k,reverse)
   near(p.reduce((a,b)=>a+b),1)
   p.forEach((v,i)=>near(v*n,reverse?car.counts[k-9][i]:car.counts[i][k-9]))
 }
 near(car.encoder(10).p[1],4/7)
 near(car.encoder(10,true).p[1],2/3)
 near(car.encoder(9).p[2],0)
 assert.equal(car.encoder(12),null)
})

test('3.2 时延截线和条件带与数值积分一致',()=>{
 assert.equal(car.givenCDF(6,1),null)
 assert.equal(car.windowStats(2,2,1),null)
 near(car.givenCDF(3,2),2/3)
 near(car.windowStats(1,5,2).p,5/8)
 for(const w of [.1,1,2,3])for(const t of [-1,0,1,2,3,5,6,9]){
   const {hit,area,p}=car.windowStats(3-w,3+w,t)
   const dx=2*w/6000
   let integral=0,total=0
   for(let i=0;i<6000;i++){
     const h=3+w-(i+.5)*dx
     integral+=Math.min(h,Math.max(t,0))*dx
     total+=h*dx
   }
   near(area,total)
   near(hit,integral,1e-6)
   near(p,integral/total,1e-6)
 }
})

test('3.2 路面混合与组内组间分解覆盖单一工况',()=>{
 for(const p of [0,.25,.5,.9,1])for(const gap of [0,6,8])for(const spread of [0,2,4]){
   const s=car.stops(p,gap,spread)
   near(s.mean,8+p*gap)
   near(s.between,p*(1-p)*gap**2)
   near(s.within,1-p+p*spread**2)
   near(s.variance,s.between+s.within)
 }
 near(car.stops().variance,8.5)
})

test('3.2 条件均值的平方损失最小，整批误差按组大小加权',()=>{
 const {mean,errors}=car.estimates()
 near(mean,10.125)
 near(errors[0],39/64)
 near(errors[1],10/32)
 near(errors[2],617/2240)
 for(const k of [9,10,11]){
   const m=car.encoder(k)
   for(const a of [9,10,10.1,11])near(m.loss(a),m.variance+(m.mean-a)**2)
 }
})

test('3.1 同步采样的四角差与直接计数一致，重配保留两路边缘',()=>{
 const {records,mass,rows,columns,productLaw,rectangle}=joint
 assert.deepEqual(records[9],[1,1])
 for(let a=-1;a<=2;a++)for(let b=a;b<=2;b++)
 for(let c=-1;c<=2;c++)for(let d=c;d<=2;d++){
   near(rectangle(a,b,c,d),records.filter(([x,y])=>a<x&&x<=b&&c<y&&y<=d).length/20)
 }
 const independent=productLaw(mass)
 for(const margin of [rows,columns])margin(mass).forEach((p,i)=>near(margin(independent)[i],p))
 near(mass[2][2],.2)
 near(independent[2][2],.09)
 near(mass.reduce((s,r,i)=>s+r[i],0),.65)
})

test('3.1 双任务的横截线、竖截线与边缘分布函数一致',()=>{
 const {taskPDF,taskX,taskY,taskFX,taskFY}=joint
 const integrate=(f,t)=>{
   let acc=0
   for(let i=0;i<2000;i++)acc+=f((i+.5)*t/2000)
   return acc*t/2000
 }
 for(const y of [0,.5,1,1.5,2,3,4]){
   near(integrate(x=>taskPDF(x,y),Math.min(3,4-y)),taskY(y))
   near(integrate(taskY,y),taskFY(y),1e-6)
 }
 for(const x of [0,1,2,3]){
   near(integrate(y=>taskPDF(x,y),4-x),taskX(x))
   near(integrate(taskX,x),taskFX(x))
 }
 near(taskPDF(3.1,0),0)
 near(taskPDF(2.1,2),0)
 near(taskFX(2),16/27)
 near((1-taskFX(2))*(1-taskFY(2)),44/729)
})

test('3.1 等宽激光条带与 MATLAB 同种子仿真一致',()=>{
 const {spotFX,spots}=joint
 ;[7,5,3,1].forEach((n,i)=>near(spotFX(i+1)-spotFX(i),n/16))
 const points=spots(2000,42)
 assert.ok(points.every(([x,y])=>x>=0&&y>=0&&x+y<=4))
 assert.deepEqual([100,500,2000].map(n=>points.slice(0,n).filter(([x])=>x<=1).length),[43,208,850])
})

test('3.1 共模模型的方差和协方差，异或模型的两两独立',()=>{
 const {gaussianPair,within,logicLaw,pairLaw}=joint
 for(const r of [-.9,0,.8,.9]){
   const a=gaussianPair(1,0,r)[1],b=gaussianPair(0,1,r)[1]
   near(a*a+b*b,4)
   near(a,2*r)
 }
 near(within(1),.68268949)
 for(const linked of [true,false]){
   const law=logicLaw(linked)
   for(const [i,j] of [[0,1],[0,2],[1,2]])assert.deepEqual(pairLaw(law,i,j),[[.25,.25],[.25,.25]])
   near(law[0].p,linked ? .25 : .125)
   near(law[7].p,linked?0:.125)
 }
})

test('2.4 量化和截顶的多对一映射守恒',()=>{
 const codes=tr.pushMass(dist.volts,dist.volts.map(()=>.1),dist.code)
 assert.deepEqual(codes.map(([k])=>k),[0,1,2,3])
 codes.forEach(([,p],i)=>near(p,dist.masses[i]))
 const capped=tr.pushMass([0,1,2,3],dist.masses,k=>Math.min(k,2))
 assert.deepEqual(capped,[[0,.2],[1,.3],[2,.5]])
})
test('2.4 往返时间的量程、饱和跳点与反向周期',()=>{
 for(const [d,p] of [[2,0],[3,0],[6,.5],[7,2/3],[9,1],[12,1]])near(tr.distanceCDF(d),p)
 near(tr.distanceCDF(7,7)-tr.distanceCDF(7),1/3)
 near(tr.distanceCDF(6,7),.5)
 near(tr.rpmCDF(2000),0)
 near(tr.rpmCDF(6000),1)
 near(tr.rpmCDF(3000),.5)
 for(let j=2;j<=5;j++){
   const a=j*1000,b=a+1000
   let area=0
   for(let i=0;i<1000;i++)area+=tr.rpmPDF(a+i+.5)
   near(area,tr.rpmCDF(b)-tr.rpmCDF(a))
   near(area,(60000/a-60000/b)/20)
 }
})
test('2.4 正弦电压四条分支与绝对值分布',()=>{
 for(const d of [30,150,210,330])near(tr.voltageAt(d)**2/10,2.5)
 near(tr.powerCDF(2.5),1/3)
 near(tr.powerCDF(7.5),2/3)
 near(tr.powerCDF(-1),0)
 near(tr.powerCDF(10),1)
 for(let j=0;j<=100;j++)near(tr.rectifiedCDF(Math.sqrt(j)),tr.powerCDF(j/10))
})
test('2.4 广义逆在跳点选首个可行值，采样与 MATLAB 对齐',()=>{
 assert.deepEqual([.5,.51,.8,.81].map(tr.discreteQuantile),[2,4,4,10])
 for(let j=1;j<100;j++){
   const u=j/100
   near(tr.delayCDF(tr.delayQuantile(u)),u)
   for(const [t,F] of tr.delaySteps)assert.equal(tr.discreteQuantile(u)<=t,u<=F)
 }
 near(tr.delayCDF(2),0)
 near(tr.delayQuantile(.95),13.982929094)
 const samples=tr.delays(5000,42)
 assert.ok(samples.every(x=>x>2&&Number.isFinite(x)))
 assert.deepEqual(samples.slice(0,50),tr.delays(50,42))
 assert.deepEqual([50,500,5000].map(n=>samples.slice(0,n).filter(v=>v<=10).length),[43,429,4299])
})
import {dutyStats,expect,heat,ripple,moments,markov,chebyshev,normalTail,countLaw,loss,slotRisk} from '../features-lab.mjs'

test('2.3 电流均值、非线性功率与有效值',()=>{
 const s=dutyStats(.25)
 near(s.m,3)
 near(s.raw2,21)
 near(expect([1,9],[.75,.25],x=>heat(x,100)),2.1)
 near(heat(s.m,100),.9)
 for(let j=0;j<=100;j++){
   const p=j/100,{m,raw2,v}=dutyStats(p)
   near(raw2-m*m,v)
   near(v,64*p*(1-p))
 }
})
test('2.3 偏移、正负增益与两种中心矩计算式',()=>{
 for(let g=-3;g<=3;g++){
  const r=ripple(20*g,5)
  near(r.m,5)
  near(r.sd,Math.abs(g)*Math.sqrt(200))
 }
 for(const base of [1,3,7]){
  const s=dutyStats(.25,base)
  near(s.central3,48)
  near(s.raw3-3*s.m*s.raw2+2*s.m**3,s.central3)
 }
 near(dutyStats(.75).central3,-48)
})
test('2.3 非负量上界、端点与切比雪夫取等分布',()=>{
 near(slotRisk(18).actual,.25)
 near(slotRisk(18).bound,.55)
 near(slotRisk(3.3).actual,1)
 near(slotRisk(29.7).actual,.25)
 near(slotRisk(30).actual,0)
 near(normalTail(3),.002699796)
 for(let k=1;k<=5;k++){
   const q=1/(2*k*k),v=moments([-10*k,0,10*k],[q,1-2*q,q])
   near(v.sd,10)
   near(chebyshev(v.sd,10*k),2*q)
   near(markov(v.v,(10*k)**2),2*q)
   assert.ok(normalTail(k)<=2*q)
 }
})
test('2.3 相关性不改变总期望，校准和平均消除不同误差',()=>{
 for(const p of [0,.25,.5,1])for(const linked of [false,true]){
   const r=moments([0,1,2,3,4,5,6,7,8],countLaw(8,p,linked))
   near(r.m,8*p)
   near(r.v,(linked?64:8)*p*(1-p))
 }
 near(loss(-4,3).rmse,5)
 near(loss(4,3,4).mse,18.25)
 near(loss(0,3,4).mse,2.25)
})

test('2.2 固定成功数与固定轮数相互校验',()=>{
 const {bin,finish,atLeast}=common
 for(const p of [.1,.6,1]){
  for(let n=1;n<=12;n++){
   near(atLeast(n,p,0),1)
   near(bin(n,p,0),(1-p)**n)
   for(let r=1;r<=5;r++){
    let total=0
    for(let j=1;j<=n;j++)total+=finish(r,p,j)
    near(total,atLeast(n,p,r))
   }
  }
 }
 near(bin(5,.6,3),.3456)
 near(atLeast(5,.6,3),.68256)
 near(finish(3,.6,5),.20736)
 near(finish(1,.6,3),.096)
})
test('2.2 超几何分布边界、归一化和放回对照',()=>{
 for(let n=1;n<=20;n++){
  let s=0
  for(let k=0;k<=4;k++){
   const v=common.hyper(20,4,n,k)
   if(k>n||n-k>16)near(v,0)
   s+=v
  }
  near(s,1)
 }
 near(common.hyper(20,4,5,0),4368/15504)
 near(common.hyper(20,4,5,1),7280/15504)
})
test('2.2 泊松窗口与第 r 个脉冲的等待时间',()=>{
 const {gammaCDF,gammaPDF,pois,survival}=common
 near(gammaCDF(3,2,2),1-13*Math.exp(-4))
 near(gammaCDF(6,2,2),.21486961297)
 for(const rate of [1,2,4]){
  near(pois(rate,0),survival(rate,1))
  near(gammaCDF(1,rate,2),1-survival(rate,2))
  near(survival(rate,1.5)/survival(rate,1),survival(rate,.5))
  for(let r=1;r<=5;r++){
   let integral=0
   for(let i=0;i<5000;i++)integral+=gammaPDF(r,rate,(i+.5)/2500)/2500
   near(integral,gammaCDF(r,rate,2),2e-7)
  }
 }
})
test('2.2 相位边界与威布尔失效率',()=>{
 const {phase,hazard,life}=common
 near(phase(-1,0,10),0)
 near(phase(2,.4,8.4),.2)
 near(phase(6,.4,8.4),.7)
 near(phase(11,0,10),1)
 for(const b of [.5,1,2]){
  near(life(1000,b),Math.exp(-1))
  assert.equal(Math.sign(hazard(1000,b)-hazard(100,b)),Math.sign(b-1))
 }
 near(life(1200,2)/life(1000,2),Math.exp(-.44))
})

test('2.1 量化边界、分布律与阶梯跳跃量',()=>{
  assert.deepEqual([0,.99,1.99,2,2.99,3,3.99].map(dist.code),[0,0,1,2,2,3,3])
  assert.deepEqual(dist.masses,[.2,.3,.4,.1])
  const F=(x,left)=>dist.cumulative(dist.masses,x,left)
  near(F(-1),0)
  near(F(1.9),.5)
  near(F(3),1)
  dist.masses.forEach((p,i)=>near(F(i)-F(i,true),p))
})
test('2.1 三角形密度、区间面积与限幅端点',()=>{
  for(const a of [.5,1,2]){
    near(dist.noisePDF(0,a),1/a)
    near(dist.noisePDF(a+1,a),0)
    for(const d of [0,.25,.5,1,2]){
      const u=Math.min(d,a)
      near(dist.noiseCDF(d,a)-dist.noiseCDF(-d,a),u*(dist.noisePDF(0,a)+dist.noisePDF(u,a)))
    }
  }
  for(let i=1;i<=10;i++){
    const c=i/10,F=(x,left)=>dist.clippedCDF(x,c,left),q=(1-c)**2/2
    for(const x of [-c,c])near(F(x)-F(x,true),q)
    near(dist.interval(F,-c,c,2),1-2*q)
    near(dist.interval(F,c,c,1),q)
    near(dist.interval(F,c,c,2),0)
  }
})
test('2.1 四种端点约定适用于离散、连续和混合分布',()=>{
  assert.deepEqual(dist.stamp,[1,3,5,7].map(n=>n/16))
  const check=(F,a,b,expected)=>expected.forEach((p,i)=>near(dist.interval(F,a,b,i),p))
  check((x,l)=>dist.cumulative(dist.masses,x,l),1,2,[.4,.7,0,.3])
  check(dist.timeCDF,1,3,[.5,.5,.5,.5])
  check((x,l)=>dist.cumulative(dist.stamp,x,l),1,3,[.75,.9375,.3125,.5])
  check((x,l)=>dist.clippedCDF(x,.5,l),-.5,.5,[.875,1,.75,.875])
})
import {lessons} from '../inference-lessons.mjs'
import * as inferenceMath from '../inference-lab.mjs'
import {lampRows,handshake,binomial,gateway,backup,independenceModels} from '../independence-lab.mjs'

test('独立和互斥的重叠段数、零概率例外',()=>{
 const models=independenceModels({plot:()=>'',table:()=>'',toggle:()=>'',outcome:x=>x,pc:()=>{},pct:p=>p==null?'未定义':p})
 const render=models.independent[0],exclusive=models.exclusive[0]
 for(let both=0;both<=20;both++){
   assert.equal(render({both},2),both===6?'满足独立等式':'不满足独立等式')
   assert.equal(exclusive({both},2).startsWith('互斥'),both===0)
 }
 assert.match(render({a:0},3),/未定义/)
 assert.match(exclusive({a:0},3),/互斥且独立/)
})
test('两两独立不保证三重交等式',()=>{
 for(const mode of [0,1,2]){
   const rows=lampRows(mode)
   const joint=ids=>rows.filter(row=>ids.every(i=>row[i])).length/rows.length
   for(const pair of [[0,1],[0,2],[1,2]])near(joint(pair),.25)
   near(joint([0,1,2]),[0,.25,.125][mode])
 }
})
test('握手时限的边界与二项概率归一化',()=>{
 assert.equal(handshake.filter(t=>t<=300).length,7)
 assert.equal(handshake.filter(t=>t<300).length,6)
 const sum=values=>values.reduce((s,x)=>s+x,0)
 for(let n=1;n<=12;n++)for(const p of [0,.01,.3,.8,1]){
   const mass=binomial(n,p)
   near(sum(mass),1)
   near(sum(mass.map((v,i)=>i*v)),n*p)
 }
 near(sum(binomial(5,.8).slice(4)),.73728)
 near(sum(binomial(5,.8).slice(0,5)),.67232)
})
test('独立事件取补与混合网关负载的偏差',()=>{
 for(let i=0;i<=100;i++){
   const w=i/100,{a,b,joint}=gateway(w)
   near(joint-a*b,w*(1-w)*.4*.35)
   near(1-a-b+joint-(1-a)*(1-b),joint-a*b)
 }
 near(gateway(.2).joint,.044)
})
test('独立支路串并联和供电约束',()=>{
 const r=backup(.9,.8,.95)
 near(r.serial,.72);near(r.parallel,.98);near(r.shared,.931);near(r.separate,.9652)
 for(const s of [0,.25,.95,1]){
   const {shared,separate}=backup(.9,.8,s)
   assert.ok(shared<=s)
   near(separate-shared,s*(1-s)*.9*.8)
 }
})

test('多阶段首次失败与成功的路径构成完备分布',()=>{
 const {paths}=inferenceMath
 paths(.9,.8,.95).forEach((p,i)=>near(p,[.1,.18,.036,.684][i]))
 for(const p of [0,.5,1])for(const q of [0,.8,1])for(const r of [0,.95,1]){
   near(paths(p,q,r).reduce((a,b)=>a+b),1)
 }
})
test('清单同时发现重计与遗漏，三种有效分类均逐件覆盖',()=>{
 const {groups}=inferenceMath
 assert.deepEqual(groups(0).missing,[11])
 assert.deepEqual(groups(0).duplicates,[2,4,6,8])
 for(let i=1;i<=3;i++)assert.deepEqual(groups(i).lists.flat().sort((a,b)=>a-b),Array.from({length:12},(_,j)=>j+1))
})
test('全概率的权重与线别占比一致',()=>{
 const {source}=inferenceMath
 for(let i=0;i<=100;i++)near(source(i/100,.01,.06).total,.01+.05*i/100)
 near(source(.2,.01,.06).total,.02)
})
test('两个观测结果的后验还原先验，零证据不更新',()=>{
 const {source}=inferenceMath
 const d=source(.2,.01,.06),g=source(.2,.99,.94)
 near(d.posterior,.6);near(g.posterior,1880/9800)
 near(d.total*d.posterior+g.total*g.posterior,.2)
 near(source(1/7,.01,.06).posterior,.5)
 assert.equal(source(.2,0,0).posterior,null)
})
test('故障告警混淆矩阵与零分母',()=>{
 const {alerts}=inferenceMath
 const {tp,fp,miss,tn,posterior}=alerts(.01,.9,.02)
 near(tp,90);near(fp,198);near(miss,10);near(tn,9702);near(posterior,.3125)
 assert.equal(alerts(0,.9,0).posterior,null)
})
test('逐步更新区分重复、条件独立及相关结果',()=>{
 const {history}=inferenceMath
 const a=[.8,.2],b=[.2,.8]
 history(.1,[a,a,b]).forEach((p,i)=>near(p,[.1,4/13,.64,4/13][i]))
 near(history(.1,[a,[.9,.6]]).at(-1),.4)
 near(history(.1,[a,[1,1]]).at(-1),4/13)
 near(history(.1,[a,b]).at(-1),history(.1,[b,a]).at(-1))
 assert.deepEqual(history(.1,[[0,0],a]),[.1,null,null])
})
import {playback,washer} from '../conditional-lab.mjs'
test('同一批播放日志，交换条件时使用对应的行列合计',()=>{
 const data={both:8,weakOnly:12,stallOnly:2}
 assert.deepEqual(playback(data),{weak:20,stalls:10,neither:78,stallGivenWeak:.4,weakGivenStall:.8})
 const changed=playback({...data,stallOnly:12})
 assert.equal(changed.stallGivenWeak,.4)
 assert.equal(changed.weakGivenStall,.4)
 assert.equal(playback({both:20,weakOnly:40,stallOnly:40}).neither,0)
})
test('条件组为空与条件概率为零分别处理',()=>{
 const empty=playback({both:0,weakOnly:0,stallOnly:2})
 assert.equal(empty.stallGivenWeak,null)
 assert.equal(empty.weakGivenStall,0)
 const reverse=playback({both:0,weakOnly:12,stallOnly:0})
 assert.equal(reverse.stallGivenWeak,0)
 assert.equal(reverse.weakGivenStall,null)
})
test('模拟脱水测试中检出率与报警后偏载比例的分母不同',()=>{
 for(let rate=0;rate<=100;rate++){
   const m=washer(rate)
   assert.equal(m.detected+m.falseAlarm,m.alarms)
   assert.equal(m.recall,rate ? .9 : null)
   assert.equal(m.falseAlarm,(1000-m.imbalance)/10)
   assert.equal(m.precision,m.detected/m.alarms)
 }
 assert.equal(washer(1).precision,1/12)
 assert.equal(washer(10).precision,.5)
 assert.equal(washer(50).precision,.9)
})
import {gate,band,sliceAt,tickPairs,lattice} from '../time-lab.mjs'
test('严格和含等号的时间门槛、整米格点圆周',()=>{
 for(let t=1;t<60;t++){
   assert.deepEqual(gate(t,0),{strict:t/60,inclusive:t/60})
   assert.deepEqual(gate(t,1),{strict:t/60,inclusive:(t+1)/60})
 }
 const {inside,edge,cells}=lattice(5)
 assert.deepEqual([inside,edge,cells.length],[69,12,121])
 assert.equal(lattice(0).edge,1)
})
test('所有整秒容差的对角带面积均等于分段线性切片积分',()=>{
 for(let d=0;d<=60;d++){
   let area=0
   for(let a=0;a<60;a++){
     const [l,h]=sliceAt(a+.5,d)
     assert.ok(l>=0 && h<=60 && l<=h)
     area+=h-l
   }
   assert.ok(Math.abs(area/3600-band(d))<1e-12)
 }
 assert.deepEqual(sliceAt(2,10),[0,12])
 assert.deepEqual(sliceAt(58,10),[48,60])
 assert.ok(band(17)<.5 && band(18)>=.5)
})
test('逐个时间差枚举整秒配对，零容差不重复计数',()=>{
 const counts=Array(61).fill(0)
 for(let i=0;i<60;i++)for(let j=0;j<60;j++)counts[Math.abs(i-j)]++
 let strict=0
 for(const [d,edge] of counts.entries()){
   assert.deepEqual(tickPairs(d),{strict,edge,inclusive:strict+edge})
   strict+=edge
 }
})
import {landing,clearance,pieces,regions as areas,points,trace} from '../area-lab.mjs'
test('月球接收区和边距的维度效应',()=>{
 assert.equal(landing(0),0)
 assert.equal(landing(25),Math.PI/16)
 assert.equal(landing(50),Math.PI/4)
 assert.ok(landing(39)<.5 && landing(40)>.5)
 for(const k of [1,2,3]){
   assert.equal(clearance(0,k),1)
   assert.equal(clearance(50,k),0)
   assert.ok(Math.abs(clearance(10,k)-[.8,.64,.512][k-1])<1e-12)
 }
})
test('切点交换不改变三段长度，退化三角形不计入',()=>{
 assert.deepEqual(pieces(30,65),{sides:[30,35,35],ok:true})
 assert.deepEqual(pieces(65,30),pieces(30,65))
 for(const [x,y] of [[25,75],[0,50],[38,38],[50,100]])assert.equal(pieces(x,y).ok,false)
 assert.equal(areas[2].hit(.3,.65),true)
 assert.equal(areas[2].hit(.25,.75),false)
})
test('复用随机点，核对 MATLAB 命中数和累计估计',()=>{
 const sample=points(42,10000)
 assert.deepEqual(sample.slice(0,100),points(42,100))
 assert.notDeepEqual(sample[0],points(43,1)[0])
 const paths=areas.map(a=>trace(sample,a.hit))
 for(const [n,...counts] of [[100,80,53,25],[1000,784,494,245],[10000,7796,4910,2448]]){
   assert.deepEqual(paths.map(s=>s[n-1]),counts.map(v=>v/n))
 }
 assert.equal(4*paths[0][999],3.136)
 assert.equal(4*paths[0][9999],3.1184)
 const radius=trace(sample,x=>x<=.5),area=trace(sample,x=>Math.sqrt(x)<=.5)
 assert.deepEqual([radius[999],area[999],radius.at(-1),area.at(-1)],[.476,.226,.4973,.25])
})
import {drawsWithRule} from '../selection-lab.mjs'
test('两次抽样的路径、分组权重与第二次边缘概率',()=>{
 for(const replace of [false,true]){
   const {groups,paths,total}=drawsWithRule(replace)
   assert.equal(total,replace?16:12)
   assert.equal(new Set(paths).size,total)
   assert.equal(groups.length,replace?10:6)
   for(const g of groups){
     assert.equal(g.paths.length,g.key[0]===g.key[1]?1:2)
     assert.ok(g.paths.every(p=>[...p].sort().join('')===g.key))
   }
   for(const id of 'ABCD'){
     assert.equal(paths.includes(id+id),replace)
     assert.equal(paths.filter(p=>p[1]===id).length/total,1/4)
   }
 }
})
test('五种缺陷件数的有序枚举与理论公式相符',()=>{
 for(let d=0;d<=4;d++)for(const replace of [false,true]){
   const {counts,total}=drawsWithRule(replace,d)
   const g=4-d
   assert.deepEqual(counts,[g*(replace?g:Math.max(0,g-1)),2*d*g,d*(replace?d:Math.max(0,d-1))])
   assert.equal(counts.reduce((a,b)=>a+b),total)
 }
})
import {selections,pairModel} from '../selection-lab.mjs'
test('有序记录、无序分组及重复元素',()=>{
 const fact=n=>n?n*fact(n-1):1
 for(let n=4;n<=8;n++)for(let r=0;r<=4;r++){
   const groups=selections(n,r)
   const paths=groups.flatMap(g=>g.paths)
   assert.equal(new Set(paths).size,fact(n)/fact(n-r))
   assert.equal(groups.length,fact(n)/fact(n-r)/fact(r))
   assert.ok(groups.every(g=>g.paths.length===fact(r)&&g.paths.every(id=>[...id].sort().join('')===g.key)))
 }
 assert.deepEqual(selections(3,2,true).map(g=>g.paths.length),[1,2,2,1,2,1])
})
test('古典概型、缺陷分组和加权首抽',()=>{
 for(let d=0;d<=4;d++)for(let w=1;w<=5;w++){
   const pairs=pairModel(d,w)
   assert.equal(pairs.filter(g=>g.defects===1).length,d*(4-d))
   assert.ok(Math.abs(pairs.reduce((s,g)=>s+g.p,0)-1)<1e-12)
   const p=pairs.filter(g=>g.key.includes('A')).reduce((s,g)=>s+g.p,0)
   assert.ok(Math.abs(p-(w+1)/(w+3))<1e-12)
   assert.equal(new Set(pairs.map(g=>g.p)).size,w===1?1:2)
 }
})
import {configurations,audit} from '../event-series.mjs'
test('兼容配对按行和按列得到相同方案',()=>{
 for(let mask=0;mask<4096;mask++){
   const rows=[mask&15,(mask>>4)&15,mask>>8]
   const ids=configurations(rows).flat()
   const byColumn=[]
   for(let j=0;j<4;j++)for(let i=0;i<3;i++){
     if(mask&(1<<(4*i+j)))byColumn.push('ABC'[i]+(j+1))
   }
   assert.deepEqual(ids,byColumn.sort())
 }
})
test('分组总数、重计和漏计',()=>{
 const example=audit(7,50)
 assert.deepEqual(example.duplicate,['A2'])
 assert.deepEqual(example.missing,['B2'])
 let exact=0,balanced=0
 for(let x=0;x<64;x++)for(let y=0;y<64;y++){
   const {first,second,duplicate,missing}=audit(x,y)
   if(first.length+second.length===6)balanced++
   if(!duplicate.length&&!missing.length)exact++
 }
 assert.deepEqual([balanced,exact],[924,64])
})
import {weight,partition,triple,limitValue} from '../event-series.mjs'
test('带权空间的补集、差集及单调性',()=>{
 for(let a=0;a<16;a++){
   assert.equal(weight(a)+weight(15^a),100)
   for(let b=0;b<16;b++){
     assert.equal(weight(a&~b),weight(a)-weight(a&b))
     if(!(a&~b))assert.ok(weight(a)<=weight(b))
   }
 }
})
test('由四区非负性检验交集界与并集界',()=>{
 for(let a=0;a<=20;a++)for(let b=0;b<=20;b++)for(let k=0;k<=20;k++){
   const {valid,cells,union}=partition(a,b,k)
   assert.equal(valid,cells.every(x=>x>=0))
   if(valid){
     assert.equal(cells.reduce((x,y)=>x+y),20)
     assert.equal(cells[0]+cells[1],a)
     assert.equal(cells[2]+cells[1],b)
     assert.ok(union>=Math.max(a,b)&&union<=Math.min(20,a+b))
   }
 }
})
test('三项容斥与三重交集修正',()=>{
 for(let k=0;k<=7;k++){
   const r=triple(k)
   assert.equal(r.union,20-r.cells[0])
   assert.equal(r.sum-r.deduct,13)
 }
 assert.deepEqual(triple(3).singles,[10,9,9])
 assert.deepEqual(triple(3).pairs,[5,5,5])
})
test('递增、递减与交替事件列',()=>{
 for(let n=1;n<=12;n++){
   assert.equal(1-limitValue(0,n),2**(-n))
   assert.ok(limitValue(1,n)>limitValue(1,n+1))
   assert.equal(limitValue(2,n),n%2===1?0.25:0.75)
   assert.equal(limitValue(3,n),0.5)
 }
})
test('台账可行范围与两个 45%',()=>{
 const possible=[]
 for(let u=0;u<=20;u++)if(partition(8,5,13-u).valid)possible.push(u)
 assert.deepEqual(possible,[8,9,10,11,12,13])
 assert.deepEqual(partition(8,5,2).cells,[6,2,3,9])
 for(let k=0;k<=5;k++)assert.equal(count(5,k)===count(8,k),k===2)
})
import {stream,cumulative,batches,allocation,membership,geometric} from '../foundation-lab.mjs'
test('频率路径、两种边界、跨批次波动与工况变化',()=>{
 const xs=stream(42,200000)
 assert.deepEqual(xs.slice(0,20),stream(42,20))
 for(const p of [0,1])assert.ok(cumulative(xs.slice(0,50),p).every(v=>v===p))
 const f=cumulative(xs.slice(0,2000),.3)
 assert.deepEqual([f[19],f[20],f[1999]],[7/20,7/21,579/2000])
 assert.equal(cumulative(xs.slice(0,1000),.2,500).at(-1),.488)
 for(const [n,m] of [[10,60],[100,5],[1000,0]]){
   const {bins,misses}=batches(xs,n,.3)
   assert.equal(bins.reduce((a,b)=>a+b),200)
   assert.equal(misses,m)
 }
})
test('非负性、规范性、重计与几何尾部',()=>{
 assert.deepEqual(allocation([-10,30,40,40]),{total:100,negative:true})
 assert.equal(allocation([20,20,30,40]).total,110)
 assert.deepEqual(membership([3,6,12]),{times:[1,2,2,1],total:150,union:100})
 for(let i=0;i<4096;i++){
   const [a,b,c]=[i&15,i>>4&15,i>>8]
   const {union,total}=membership([a,b,c])
   assert.equal(total===union,!(a&b||a&c||b&c))
   assert.ok(union<=100&&union<=total)
 }
 for(let n=1;n<=12;n++){
   const {sum,tail}=geometric(n)
   assert.equal(sum+tail,1)
   assert.equal(tail,geometric(n+1).tail*2)
 }
})
import {laws} from '../laws-lab.mjs'
test('逐点验证运算律和错误选项的反例',()=>{
 for(const group of laws)for(const [,left,right,wrong] of group){
   const rows=Array.from({length:8},(_,i)=>[i>>2,i>>1&1,i&1])
   for(const row of rows)assert.equal(!!left[1](...row),!!right[1](...row))
   if(wrong)assert.ok(rows.some(r=>!!left[1](...r)!==!!wrong[1](...r)))
 }
})
import {count} from '../event-model.mjs'

test('事件运算的四区划分与计数',()=>{
  for(let k=0;k<=5;k++){
    assert.deepEqual([7,5,8,13].map(m=>count(m,k)),[13-k,13-2*k,7+k,20-k])
    for(let m=0;m<16;m++)assert.equal(count(m,k)+count(15^m,k),20)
  }
})
import {regions,relationFlags,coverage} from '../relation-lab.mjs'
import {subsetParts} from '../subset.mjs'
import {describeEvent} from '../subset-lab.mjs'
import {spaceParts} from '../space.mjs'
import {itemSpace,pairSpace,clockBin,arrivals} from '../space-math.mjs'
import {trialParts} from '../trial.mjs'
import {rounds,pool,record} from '../trial-math.mjs'
import {lessonPage,modules,normalParts} from '../lesson.mjs'
import {eventParts} from '../events.mjs'
import {modelParts} from '../models.mjs'
import {outlineJSON,parsePoints} from '../outline.mjs'
const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,`${a} ≠ ${b}`)
test('密度与区间',()=>{
  near(pdf(0),.39894228); near(cdf(0),.5); near(cdf(-1),.15865525)
  near(prob(0,0),0);near(prob(24.5,25.5,25,.5),.68268949)
  near(1-prob(-.5,.5,0,.5),.31731051)
  ;[.68268949,.95449974,.9973002].forEach((p,i)=>near(prob(-1-i,1+i),p))
  assert.throws(()=>cdf(0,0,0))
})
test('样本、单步复现与面积',()=>{
  const x=samples(2026,10000)
  assert.deepEqual(samples(2026,10),x.slice(0,10))
  assert.notDeepEqual(x,samples(2027,10000))
  near(stats(x).mean,0,.035); near(stats(x).variance,1,.05)
  assert.equal(stats([2]).variance,null)
  for(const h of [.1,.25,.4,1])near(bins(x,h).reduce((s,b)=>s+b.height*h,0),1)
})
test('目录、检索和扩充',()=>{
  const src=readFileSync(new URL('../../概率统计知识目录.md',import.meta.url),'utf8')
  const temp={section:'1.3',title:'试验条目',url:'#test',files:[files[2],files[0]]}
  const c=catalog(src,[...topics,temp])
  assert.equal(c.chapters.length,8);assert.equal(c.chapters.flatMap(x=>x.parts).length,28)
  const added=c.chapters[0].parts[2].topics.find(t=>t.url===temp.url)
  assert.deepEqual(added.files,temp.files)
  assert.deepEqual(readingLinks(added).map(x=>x.url),['#doc/3','#doc/1'])
  assert.equal(c.search('几何概型')[0].url,'#geometry')
  assert.ok(c.search('几何概型').some(x=>x.url==='#models'))
  assert.equal(c.search('蒙特卡洛方法')[0].url,'#montecarlo')
  const section12=c.chapters[0].parts[1].topics
  assert.equal(readingLinks(section12.find(t=>t.url==='#models'))[0].url,'#modeldoc/1')
  assert.equal(readingLinks(section12.find(t=>t.url==='#counting'))[0].url,'#countingdoc/1')
  assert.equal(c.search('互斥')[0].url,'#relation')
  assert.equal(readingLinks(c.chapters[0].parts[0].topics.find(t=>t.url==='#events'))[0].url,'#eventdoc/1')
  assert.equal(c.search('试验条目')[0].url,'#test')
  assert.ok(c.search('正态分布').some(x=>x.url==='#normal'))
})
test('完整目录、前置关系、课程和搜索入口',async()=>{
  const src=readFileSync(new URL('../../概率统计知识目录.md',import.meta.url),'utf8')
  const points=JSON.parse(await outlineJSON())
  const index=catalog(src,topics,points)
  assert.equal(index.byId.size,207)
  assert.deepEqual(['主线','原理','应用','拓展'].map(l=>points.filter(p=>p.level===l).length),[132,23,22,30])
  assert.deepEqual(['独立课','涉及','待建'].map(s=>points.filter(p=>p.status===s).length),[151,0,56])
  assert.equal(index.byId.get('1.1.4').course.url,'#relation')
  assert.equal(index.byId.get('1.1.3').course.url,'#subset')
  assert.equal(index.byId.get('1.1.2').course.url,'#space')
  assert.equal(index.search('样本空间')[0].url,'#space')
  assert.equal(index.byId.get('1.1.1').course.url,'#trial')
  assert.equal(index.search('随机试验')[0].url,'#trial')
  for(const p of index.byId.values()){
    assert.equal(index.search(p.id)[0].url,'#book/'+p.id)
    assert.equal(!!p.course,p.status!=='待建')
    if(p.level==='主线')assert.ok(p.pre.every(k=>index.byId.get(k).level==='主线'))
  }
  assert.equal(index.parts.find(p=>p.id==='2.2').points.length,13)
  assert.equal(index.byId.get('2.2.8').course.url,'#normal')
  assert.equal(index.byId.get('1.2.2').course.url,'#arrange')
  assert.equal(index.byId.get('1.2.3').course.url,'#classical')
  assert.equal(index.byId.get('1.2.4').course.url,'#replacement')
  assert.equal(index.byId.get('1.2.5').course.url,'#geometry')
  assert.equal(index.byId.get('1.2.6').course.url,'#montecarlo')
  assert.equal(index.byId.get('1.2.7').course.url,'#boundary')
  assert.equal(index.byId.get('1.2.8').course.url,'#sync')
  assert.equal(index.byId.get('1.3.1').course.url,'#conditional')
  for(const {id,key} of series)assert.equal(index.byId.get(id).course.url,'#'+key)
  assert.equal(index.search('条件概率')[0].url,'#conditional')
  assert.equal(index.search('两路信号的时间配对')[0].url,'#sync')
  const source=readFileSync(new URL('../../docs/概率论与数理统计完整知识点拆分目录.md',import.meta.url),'utf8')
  assert.throws(()=>parsePoints(source.replace('| 主线 | — |','| 主线 | [1.1.1](#k1-1-1) |')),/前置/)
})
test('随机试验的候选集合、观测映射和重复模拟',()=>{
  assert.equal(pool(true).length,20)
  assert.equal(pool(false).length,19)
  assert.equal(pool(true).filter(id=>id===7).length,1)
  assert.ok(!pool(false).includes(7))
  assert.equal(pool(true).filter(id=>record(id)==='不合格').length,5)
  near((19/20)**20,.3584859224)
  const data=rounds(2026)
  assert.deepEqual(data.slice(0,20),rounds(2026,20))
  assert.notDeepEqual(data.slice(0,20),rounds(84,20))
  let hits=0
  for(const [i,row] of data.entries()){
    assert.ok(pool(true).includes(row.withReturn))
    assert.ok(pool(false).includes(row.withoutReturn))
    if(row.withReturn===7)hits++
    assert.equal(row.hits,hits)
    assert.equal(row.withoutHits,0)
    near(row.rate,hits/(i+1))
  }
  near(data.at(-1).rate,.05,.01)
  assert.throws(()=>rounds(0));assert.throws(()=>rounds(1,10001))
})
test('样本空间的划分、对角线与计时边界',()=>{
  assert.equal(itemSpace(5,'id').groups.size,20)
  for(const k of [0,1,5,19,20]){
    const groups=itemSpace(k,'status').groups
    assert.equal(groups.size,k===0||k===20?1:2)
    assert.equal(groups.get('不合格')?.length||0,k)
    assert.equal(groups.get('合格')?.length||0,20-k)
  }
  for(const replace of [false,true]){
    const raw=pairSpace(replace,'ordered'),unordered=pairSpace(replace,'unordered')
    assert.equal(raw.groups.size,replace?16:12)
    assert.equal(unordered.groups.size,replace?10:6)
    assert.deepEqual(unordered.groups.get('AC'),['AC','CA'])
    assert.equal(unordered.groups.get('AA')?.length||0,replace?1:0)
    const grouped=pairSpace(replace,'count').groups
    assert.deepEqual(['0','1','2'].map(k=>grouped.get(k).length),replace?[4,8,4]:[2,8,2])
  }
  assert.equal(clockBin(24.9,5).left,20)
  assert.equal(clockBin(25,5).left,25)
  assert.equal(clockBin(59.9,1).right,60)
  assert.equal(clockBin(0,1).left,0)
  assert.throws(()=>clockBin(60,1));assert.throws(()=>clockBin(5,0))
  const sample=arrivals(2026)
  assert.deepEqual(arrivals(2026,100),sample.slice(0,100))
  for(const d of [1,5,10]){
    const {left,right,size,p}=clockBin(23.4,d)
    assert.equal(size,60/d)
    assert.equal(p,d/60)
    const hits=sample.filter(t=>t>=left&&t<right)
    assert.deepEqual(hits,sample.filter(t=>clockBin(t,d).left===left))
    near(hits.length/sample.length,p,.015)
  }
})
test('空集、单点、复合事件和全集',()=>{
  assert.equal(describeEvent([]).type,'不可能事件')
  assert.equal(describeEvent([3,3]).type,'基本事件')
  assert.deepEqual(describeEvent([1,2,3,4,5]),{size:5,type:'复合事件',prob:.25})
  assert.equal(describeEvent(Array.from({length:20},(_,i)=>i+1)).type,'必然事件')
  assert.throws(()=>describeEvent([21]))
})
test('事件关系、空集边界与四区计数',()=>{
  const flags=(a,b)=>relationFlags(regions(a,b).map(x=>x.length))
  assert.deepEqual(flags('123','4567'),[false,false,false,true,false])
  assert.deepEqual(flags('123','45678'),[false,false,false,true,true])
  assert.deepEqual(flags('123','12345'),[true,false,false,false,false])
  assert.deepEqual(flags('',''),[true,true,true,true,false])
  assert.deepEqual(flags('','12345678'),[true,false,false,true,true])
  assert.deepEqual(coverage(12,1),[7,1,11,1])
  assert.throws(()=>coverage(15,2))
  for(let b=0;b<=20;b++)for(let k=Math.max(0,b-12);k<=Math.min(b,8);k++){
    const groups=coverage(b,k)
    assert.equal(groups.reduce((a,x)=>a+x),20)
    assert.equal(relationFlags(groups)[4],b===12&&k===0)
  }
})
test('课程模板、章节锚点、跟随实验与六份配套讲义',async()=>{
  const source=readFileSync(new URL('../../概率统计知识目录.md',import.meta.url),'utf8')
  const index=catalog(source,topics,JSON.parse(await outlineJSON()))
  const samples=new Map([...series.map(({key,labs})=>['#'+key,[lessons[key],labs]]),['#conditional',[conditionalParts,conditionalLabs]],['#boundary',[boundaryParts,boundaryLabs]],['#sync',[syncParts,syncLabs]],['#geometry',[geometryParts,geometryLabs]],['#montecarlo',[montecarloParts,montecarloLabs]],['#replacement',[replacementParts,replacementLabs]],['#arrange',[arrangeParts,arrangeLabs]],['#classical',[classicalParts,classicalLabs]],['#counting',[countingParts,countingLabs]],['#properties',[propertiesParts,propertiesLabs]],['#inclusion',[inclusionParts,inclusionLabs]],['#continuity',[continuityParts,continuityLabs]],['#quality',[qualityParts,qualityLabs]],['#frequency',[frequencyParts,frequencyLabs]],['#axioms',[axiomsParts,axiomsLabs]],['#laws',[lawsParts,lawsLabs]],['#operation',[operationParts,operationLabs]],['#relation',[relationParts,relationLabs]],['#subset',[subsetParts,subsetLabs]],['#space',[spaceParts,spaceLabs]],['#trial',[trialParts,trialLabs]],['#events',[eventParts,eventLabs]],['#models',[modelParts,modelLabs]],['#normal',[normalParts,labs]]])
  assert.equal(modules.length,9)
  for(const topic of topics){
    const [parts,experiments]=samples.get(topic.url)
    const page=lessonPage(topic,parts,index)
    assert.equal(parts.length,modules.length)
    const info=topic.point?index.byId.get(topic.point):topic
    assert.ok(info.goal&&page.includes(info.goal))
    if(topic.point)assert.equal(info.course.url,topic.url)
    for(const id of info.pre)assert.ok(page.includes(`href="#book/${id}"`))
    for(const [i,[title,lab,body]] of parts.entries()){
      assert.ok(title&&body&&experiments[lab-1])
      assert.ok(page.includes(`href="${topic.url}/${i+1}"`))
      assert.ok(page.includes(`id="part${i+1}" data-lab="${lab}"`))
    }
    for(const experiment of experiments)assert.ok(parts[experiment.section-1])
    assert.equal(readingLinks(topic).length,6)
    for(const doc of readingLinks(topic))assert.ok(page.includes(`href="${doc.url}"`),doc.url)
    for(const p of index.byId.values()){
      if(p.course?.url.startsWith(topic.url+'/'))assert.ok(parts[Number(p.course.url.split('/')[1])-1],p.id)
    }
  }
})

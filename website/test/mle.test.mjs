import test from 'node:test'
import assert from 'node:assert/strict'
import {binary,rateLog,relative,photons,sum,life,fit,varianceStudy,scan} from '../mle-math.mjs'
import {mleModels} from '../mle-lab.mjs'
const near=(x,y,tol=1e-9)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y)
test('6.2.1 固定记录似然比与二项次数概率',()=>{
 near(Math.exp(binary(8,10,.8)),.0067108864)
 near(Math.exp(binary(8,10,.8)-binary(8,10,.6)),2.49718030788)
 for(const p of [0,.2,.8,1])
  near(sum([1,10,45,120,210,252,210,120,45,10,1].map((c,i)=>c*Math.exp(binary(i,10,p)))),1)
})
test('6.2.2 下溢后仍能排序，端点按非零计数判定',()=>{
 const x=binary(500,10000,.05),y=binary(500,10000,.08)
 assert.equal(Math.exp(x),0)
 assert.ok(x>y && relative(y,x)>0)
 for(const p of [0,1]){
  near(binary(100*p,100,p),0)
  assert.equal(binary(100*p,100,1-p),-Infinity)
 }
})
test('6.2.3 泊松计数、总曝光、仿真光子平场',()=>{
 near(rateLog(0,10,0),0)
 assert.ok(rateLog(10,4,2.5)>rateLog(10,4,3))
 for(const mu of [1,4,24]){
  const xs=photons(mu,6231)
  assert.deepEqual(xs,photons(mu,6231))
  assert.ok(xs.every(x=>Number.isInteger(x)&&x>=0))
  near(sum(xs)/256,mu,Math.sqrt(mu)/4)
 }
})
test('6.2.4 完整寿命和统一右删失',()=>{
 assert.deepEqual(life(),{k:5,t:50,r:.1})
 assert.deepEqual(life(undefined,10),{k:3,t:38,r:3/38})
 assert.equal(life(undefined,3).k,0)
})
test('6.2.5 导频最小二乘、退化样本和方差估计风险',()=>{
 const a=fit([1,-1,1,-1],[1,-2,2,-1])
 near(a.gain,1.5);near(a.variance,.25)
 assert.ok(a.log(1.5,.25)>a.log(1.5,1/3))
 assert.equal(fit([1,1],[4,4]).variance,0)
 const [b,c]=varianceStudy(5,10000)
 near(b.bias,-.2,.03);near(c.bias,0,.03)
 near(b.mse,.36,.04);near(c.mse,.5,.05)
})
test('6.2.6 不可行的矩估计和边界最大值',()=>{
 const a=scan([1,2,3,4,15])
 near(a.mom,10);near(a.ratio(a.mom),0);near(a.ratio(15),1);near(a.ratio(20),.75**5)
})
test('6.2.7 时间单位与可靠度逆变换',()=>{
 near(Math.exp(-10*life().r),Math.exp(-1000/1000))
 near(Math.exp(-10*life(undefined,10).r),.4540837238345)
 near(-Math.log(.9)/life().r*100,105.3605156578)
})
test('6.2 全部实验在滑块端点及切换选项下输出有效图表',()=>{
 const join=(...s)=>s.join(' ')
 const models=mleModels({toggle:()=>'',pct:String,table:join,outcome:join,svg:join,line:join,label:join,green:'green',orange:'orange'})
 assert.equal(Object.keys(models).length,7)
 for(const [draw,states,ranges] of Object.values(models)){
  assert.equal(states.length,3)
  states.forEach((s,i)=>{
   for(const j of [2,3]){
    const q={...s}
    for(const row of ranges[i])q[row[0]]=row[j]
    for(const mode of ('mode' in q?[0,1]:[0]))assert.doesNotMatch(draw({...q,mode},i+1),/NaN|Infinity|undefined/)
   }
  })
 }
})

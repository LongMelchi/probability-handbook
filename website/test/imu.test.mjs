import test from 'node:test'
import assert from 'node:assert/strict'
import {samples} from '../math.mjs'
import {law,varianceTest,compare,measure,levene,challenge,power,plan,tails,integration,falseAlarms} from '../imu-math.mjs'
import {imuModels} from '../imu-lab.mjs'
const near=(a,b,tol=1e-6)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b)
test('7.2.1 单侧上限、中心分解、误报率',()=>{
 const v=varianceTest(1.96,9)
 near(v.x,17.64);near(v.p,.03958748);near(v.hi,16.918978)
 assert.ok(v.reject&&v.ci[0]>1&&v.ci[1]===null)
 const xs=samples(129,32,.8),a=measure(xs),b=measure(xs,0)
 near(a.residual,measure(xs.map(x=>x+2)).residual)
 near(b.s2*32,xs.reduce((s,x)=>s+x*x,0))
 assert.equal(a.df,31);assert.equal(b.df,32)
 const rates=falseAlarms(32,0,.05)
 near(rates[0],rates[2]);near(rates[0],.05,.02);assert.ok(rates[1]>.12)
})
test('7.2.2 方差比倒数和单侧方向，稳健检验位置不变性',()=>{
 for(const side of [0,1,2]){
  const a=compare(1.96,.64,10,16,1.2,.05,side)
  const b=compare(.64,1.96,16,10,1/1.2,.05,2-side)
  near(a.p,b.p);near(a.x*b.x,1)
  if(a.ci[1]!=null)near(a.ci[1]*b.ci[0],1)
 }
 const g=compare(1.96,.64,10,16)
 near(g.p,.05392412);near(g.ci[0],.98071813);near(g.ci[1],11.54365667)
 const x=[0,1,2,3,4],y=[0,2,4,6,8]
 for(const med of [false,true]){
  const v=levene(x,y,med)
  // Absolute deviations have sample variances 0.7 and 2.8.
  near(v.w,2.5*1.2**2/1.75)
  near(v.p,levene(y,x.map(z=>z+4),med).p)
 }
})
test('7.2.3 尾部分配、分位数与区间反演',()=>{
 for(const k of [0,1,2,3]){
  const d=law(k,9,15)
  for(const w of [0,.2,.5,.9,1]){
   const v=tails(d,d.cut(.99),.05,w)
   near((v.lo==null?0:d.cdf(v.lo))+(v.hi==null?0:d.upper(v.hi)),.05)
   near(v.p,w===1?.99:.01/(1-w))
  }
 }
 for(const side of [0,1,2])for(const x of [.1,.5,1,1.96,2.5,5]){
  for(const v of [varianceTest(x,9,1,.05,side),compare(x,.64,10,16,1,.05,side)]){
   assert.equal(v.reject,v.ci[0]>1||(v.ci[1]!=null&&v.ci[1]<1))
  }
 }
})
test('7.2.4 盲测、积分、联合报警与最小样本量',()=>{
 const records=Array.from({length:80},(_,i)=>challenge(7204+i))
 assert.equal(new Set(records.map(v=>v.state)).size,4)
 assert.ok(records.some(v=>v.state!==v.flags))
 const data=integration(Array(400).fill(.2),.2,1)
 near(data.at(-1).angle,.8);near(data.at(-1).sd,.2)
 near(power(20,1.5),.81763513)
 for(const [a,n] of [[.05,27],[.025,33]]){
  assert.equal(plan(1.5,a,.9),n)
  assert.ok(power(n,1.5,a)>=.9&&power(n-1,1.5,a)<.9)
 }
 assert.equal(plan(1.1,.01,.99),null)
})
test('7.2 各实验默认与极端参数，诊断揭晓前隐藏真值',()=>{
 const join=(...s)=>s.join(' ')
 const models=imuModels({toggle:()=>'',table:join,outcome:join,svg:join,line:join,label:join,green:'green',orange:'orange',pct:String})
 assert.equal(Object.keys(models).length,4)
 for(const [key,[draw,states,fields]] of Object.entries(models)){
  assert.equal(states.length,3)
  states.forEach((state,i)=>{
   for(const j of [2,3]){
    const q={...state,mode:j-2,side:2*(j-2)}
    for(const row of fields[i])q[row[0]]=row[j]
    assert.doesNotMatch(draw(q,i+1),/NaN|Infinity|undefined/,key)
   }
  })
 }
 const show=models.imudiag[0],q={seed:7208,hyp7208:1,pick7208:1}
 assert.doesNotMatch(show(q,1),/生成状态/)
 q.submitted=7208
 assert.match(show(q,1),/判读正确/)
 assert.doesNotMatch(show({...q,seed:7209},1),/生成状态/)
})

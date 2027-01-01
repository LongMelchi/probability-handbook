import test from 'node:test'
import assert from 'node:assert/strict'
import {delayStudy,delayTest,countLaw,oneRate,independent,paired,design,trial,burst} from '../radio-math.mjs'
import {radioModels} from '../radio-lab.mjs'
const near=(x,y,tol=1e-7)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y)
test('7.3.1 时延的标准误、右尾与大样本误报率',()=>{
 const v=delayTest(21.6,8,100)
 near(v.value,2);near(v.p,.02275013);near(v.se,.8)
 near(delayTest(21.6,8,100,1).p,2*v.p)
 near(delayStudy(100,2).sd,1,.1)
 near(delayStudy(300,0).rate,.05,.025)
 const a=delayStudy(30,4)
 assert.deepEqual(a,delayStudy(30,4))
 assert.ok(a.rate<.03)
})
test('7.3.2 稀有事件、连续性修正、端点及离散概率守恒',()=>{
 const v=oneRate(10000,3,.0001)
 near(v.exact,.08029220);near(v.p,.02274473);near(v.poisson,.0803014)
 near(v.corrected,.06679749);assert.ok(!v.adequate&&v.p<.05&&v.exact>.05)
 near(oneRate(10000,130,.01).exact,.00217509)
 near(oneRate(10000,0,.0001,0).exact,.9999**10000)
 near(oneRate(10000,0,.0001).exact,1)
 near(oneRate(20,20,.9).exact,.9**20)
 near(oneRate(20,20,.9,0).exact,1)
 assert.ok(oneRate(100000,.0001*100000,.0001).adequate)
 for(const [n,p] of [[10,.25],[100,.8],[1000000,.0001]]){
  let total=0
  for(let k=0;k<=Math.min(n,250);k++){
   const v=countLaw(n,p,k)
   near(v.left+v.right,1+v.mass)
   if(k<n)near(v.right-countLaw(n,p,k+1).right,v.mass)
   total+=v.mass
  }
  near(total,1)
 }
 assert.throws(()=>countLaw(10,.1,-1))
})
test('7.3.3 计数加权、方向交换、配对结构与零标准误',()=>{
 const v=independent(10000,200,10000,180)
 near(v.score.p,.15013227);near(v.interval[0],-.0017841)
 near(v.interval[1],.0057841)
 near(independent(10000,200,30000,540).pooled,.0185)
 near(independent(10000,180,10000,200,0).score.p,v.score.p)
 assert.equal(independent(1000,0,1000,0).score,null)
 near(paired(200,180,0).p,.32972497);near(paired(200,180,160).p,.01348929)
 near(paired(20,20,20).p,1)
 assert.throws(()=>paired(50,20,21))
})
test('7.3.4 功效整数边界与独立二项模拟',()=>{
 for(const [b,n] of [[.019,327476],[.018,79809]]){
  const d=design(.02,b)
  assert.equal(n,d.n)
  assert.ok(d.power(n-1)<.9&&d.power(n)>=.9)
  near(trial(n,.02,b,.05).rate,.9,.035)
  near(trial(n,.02,.02,.05).rate,.05,.025)
 }
 near(design(.02,.019).power(10000),.12850619)
 assert.throws(()=>design(.02,.02))
})
test('7.3.5 证据不足与同步失败的抽样单位',()=>{
 near(oneRate(10000,95,.01,0).exact,.33028551)
 near(oneRate(10000,70,.01,0).exact,.00092557)
 const {actual,naive,ratio}=burst(1000,13,10)
 near(actual.exact,.20748840)
 near(actual.se/naive.se,ratio)
 assert.ok(naive.exact<.05&&actual.exact>.05)
})
test('7.3 全部实验端点、两种拒绝方向与验收题反馈',()=>{
 const join=(...s)=>s.join(' ')
 const models=radioModels({toggle:()=>'',table:join,outcome:join,svg:join,line:join,label:join,green:'green',orange:'orange',pct:String})
 assert.equal(Object.keys(models).length,5)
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
 const show=models.radioqa[0]
 for(const [mode,answer] of [2,1,0].entries()){
  assert.doesNotMatch(show({mode},3),/判读正确/)
  assert.match(show({mode,['reply'+mode]:answer},3),/判读正确/)
 }
})

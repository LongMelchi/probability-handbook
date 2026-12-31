import test from 'node:test'
import assert from 'node:assert/strict'
import {testingModels} from '../testing-lab.mjs'
import {upper,testMean,twoGroups,detector,powerPlan,family,looks,pairs,tost} from '../testing-math.mjs'
const near=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,a+' vs '+b)
test('7.1.1 改善目标、方向与边界',()=>{
 const result=mu=>testMean(96,mu,2,null,0,.05)
 near(result(100).p,.02275013)
 assert.equal(result(100).reject,true)
 assert.equal(result(97).reject,false)
 assert.throws(()=>testMean(2,0,0,3,1,.05))
})
test('7.1.2 虚警、漏检、单侧与双侧最小样本数',()=>{
 const a=detector(1,1,4,.5),b=detector(1,1,4,1)
 near(a.fa,.158655254);near(a.miss,a.fa)
 assert.ok(b.fa<a.fa&&b.miss>a.miss)
 near(b.power,.5)
 for(const both of [true,false]){
  const p=powerPlan(2,10,.05,.8,both)
  assert.equal(p.n,both?197:155)
  assert.ok(p.achieved>=.8 && p.prev<.8)
 }
})
test('7.1.3 深尾精度、多重检验与观察路径',()=>{
 near(upper(8),6.220960574e-16,1e-23)
 near(family(20,.05),.64151408)
 assert.ok(family(20,.05/20)<.05)
 const a=looks(1,.05),b=looks(10,.05)
 near(a.any,a.fixed)
 assert.ok(b.any>b.fixed&&b.corrected<.05)
 assert.deepEqual(b,looks(10,.05))
})
test('7.1.4 原坐标、临界值和 p 值的决策相同',()=>{
 for(const df of [null,2,8,7.66,40]){
  for(const side of [0,1,2]){
   for(const x of [-6,-2,0,2,6]){
    const r=testMean(x,.1,1,df,side,.05)
    assert.equal(r.reject,[r.value<=-r.cut,Math.abs(r.value)>=r.cut,r.value>=r.cut][side])
    assert.ok(r.p>=0&&r.p<=1)
   }
  }
 }
})
test('7.1.5 电池容量与误用正态临界值的反例',()=>{
 near(testMean(3020,3000,8,8,2,.05).p,.01847102)
 assert.ok(testMean(3014,3000,8,null,2,.05).reject)
 assert.ok(!testMean(3014,3000,8,8,2,.05).reject)
})
test('7.1.6 合并方差及换组方向',()=>{
 const a=twoGroups(4,4,6,10,12,'pool')
 near(a.p,.08731283);near(a.df,20)
 near(twoGroups(-4,6,4,12,10,'pool',.05,0).p,a.p/2)
})
test('7.1.7 检验反演、未拒绝和等效性',()=>{
 const r=testMean(10.1,10,.12/Math.sqrt(8),7,1,.05)
 near(r.p,.05056229)
 assert.ok(!r.reject&&r.ci[0]<10&&r.ci[1]>10)
 assert.equal(tost(4,4,19,10,.05).equivalent,false)
 assert.equal(tost(4,3,19,10,.05).equivalent,true)
})
test('7.1.8 错开图片保留均值但破坏相关性',()=>{
 near(pairs(0).sd,1)
 near(pairs(1).sd,87.4842843)
 for(let i=0;i<5;i++){
  near(pairs(i).mean,5);near(pairs(i,2).mean,7)
  near(pairs(i).sd,pairs(i,2).sd)
 }
})
test('7.1.9 非整数自由度与不平衡样本',()=>{
 const w=twoGroups(5,8,3,8,24,'welch')
 near(w.df,7.666504);near(w.p,.12393965)
 assert.ok(!w.reject&&twoGroups(5,8,3,8,24,'pool').reject)
 near(w.p,twoGroups(-5,3,8,24,8,'welch').p)
})
test('7.1 全部 27 个实验覆盖参数端点和坐标切换',()=>{
 const join=(...s)=>s.join(' ')
 const models=testingModels({toggle:()=>'',table:join,outcome:join,svg:join,line:join,label:join,green:'green',orange:'orange',pct:String})
 assert.equal(Object.keys(models).length,9)
 for(const [key,[draw,states,fields]] of Object.entries(models)){
  assert.equal(states.length,3)
  states.forEach((state,i)=>{
   for(const j of [2,3]){
    const q={...state,axis:j-2,tail:j-2}
    for(const row of fields[i])q[row[0]]=row[j]
    assert.doesNotMatch(draw(q,i+1),/NaN|Infinity|undefined/,key)
   }
  })
 }
})

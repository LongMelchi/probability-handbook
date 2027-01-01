import test from 'node:test'
import assert from 'node:assert/strict'
import {link,production,sum,fit,group,draw,poisson,faults,estimate,faultFit,simulate,independence} from '../gof-math.mjs'
import {gofModels} from '../gof-lab.mjs'
import {relations} from '../atlas-formulas.mjs'
import {outlineJSON} from '../outline.mjs'
const near=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,a+' vs '+b)
test('7.4.1 互斥分类、期望合计与合并后信息损失',()=>{
 const xs=draw(125,7401)
 assert.deepEqual(xs,draw(125,7401))
 assert.equal(sum(xs),125)
 assert.deepEqual(fit(xs,link).expected,[121.25,2.5,1.25])
 assert.equal(fit([970,30],[.97,.03]).q,0)
 assert.throws(()=>fit([10,0],[1,0]))
 assert.throws(()=>fit([10,0],[.8,.1]))
})
test('7.4.2 逐格贡献、右尾和固定模型模拟',()=>{
 const v=fit([970,10,20],link)
 near(v.parts[1],5);near(v.parts[2],10);near(v.q,15)
 near(v.p,Math.exp(-7.5));near(v.cut,5.99146455)
 assert.ok(v.reject&&!v.sparse)
 const s=simulate(v,7402)
 near(s.p,(s.exceed+1)/1001)
 near(sum(s.stats)/s.stats.length,2,.22)
})
test('7.4.3 合并尾组保持概率与计数，自由度按最终分组扣减',()=>{
 for(const k of [3,4,5,6]){
  const p=poisson(1,k),v=faultFit(faults[0],k,1)
  near(sum(p),1);near(sum(v.expected),400)
  assert.equal(sum(group(faults[0],k)),400)
  assert.equal(v.sparse,k>4)
  assert.equal(v.df,k)
  assert.equal(faultFit(faults[0],k).df,k-1)
 }
 assert.equal(group(faults[0],4).at(-1),7)
 assert.throws(()=>fit([1,1],[.5,.5],1))
})
test('7.4.4 分组似然、尾组诊断与每轮重拟合',()=>{
 const a=faultFit(faults[0]),b=faultFit(faults[1])
 near(a.lambda,.98644627);near(b.lambda,.92295791)
 near(a.q,.15618922);near(b.q,62.92143135)
 near(a.p,.98433116);near(b.p/1e-13,1.39595,.0001)
 assert.ok(!a.reject&&b.reject&&!a.sparse&&!b.sparse)
 assert.equal(b.parts.indexOf(Math.max(...b.parts)),4)
 for(const v of [a,b]){
  const ll=x=>sum(poisson(x,4).map((p,i)=>v.obs[i]*Math.log(p)))
  assert.ok(ll(v.lambda)>ll(v.lambda-.001)&&ll(v.lambda)>ll(v.lambda+.001))
 }
 assert.throws(()=>estimate([100,0,0]))
 assert.throws(()=>estimate([0,0,100]))
 const s=simulate(a,7404,600,true)
 assert.ok(s.p>.94)
 near(sum(s.stats)/600,3,.35)
})
test('7.4.5 行列边际、克拉默 V、两类时 Q 等于 Z 的平方',()=>{
 const v=independence(production)
 assert.deepEqual(v.expected,[80,10,10,80,10,10])
 near(v.q,16.1);near(v.p,Math.exp(-8.05));near(v.V,Math.sqrt(16.1/200))
 assert.equal(v.df,2)
 const b=independence([[90,10],[70,30]])
 near(b.q,(.9-.7)**2/(.8*.2*.02));assert.equal(b.df,1)
 assert.throws(()=>independence([[0,0],[1,2]]))
})
test('7.4 全部十五个实验与收官题',()=>{
 const join=(...s)=>s.join(' ')
 const models=gofModels({toggle:()=>'',table:join,outcome:join,svg:join,line:join,label:join,green:'green',orange:'orange',pct:String})
 assert.equal(Object.keys(models).length,5)
 for(const [key,[draw,states,fields]] of Object.entries(models)){
  assert.equal(states.length,3)
  states.forEach((state,i)=>{
   for(const j of [2,3]){
    const q={...state,mode:j-2}
    for(const row of fields[i])q[row[0]]=row[j]
    assert.doesNotMatch(draw(q,i+1),/NaN|Infinity|undefined/,key)
   }
  })
 }
 const show=models.goftable[0]
 for(const [mode,answer] of [1,2,0].entries()){
  assert.doesNotMatch(show({mode},3),/选对了/)
  assert.match(show({mode,['answer'+mode]:answer},3),/选对了/)
 }
})
test('地图公式与七章目录完全对应',async()=>{
 const points=JSON.parse(await outlineJSON())
 assert.equal(points.at(-1).id,'7.4.5')
 assert.deepEqual(Object.keys(relations).sort(),points.map(p=>p.id).sort())
})

import test from 'node:test'
import assert from 'node:assert/strict'
import {z,t,chi,F,meanCI,varCI,ratioCI,diffCI,plan,proportions,zeroUpper,coverage,bootstrap,times} from '../interval-math.mjs'
import {intervalModels} from '../interval-lab.mjs'
const near=(x,y,tol=1e-7)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y)

test('6.4.1 覆盖率、同批切换和前缀复用',()=>{
 const a=coverage(8,.95,10000,'t',6401),b=coverage(8,.95,10000,'bad',6401)
 near(a.rate,.95,.01);assert.ok(b.rate<a.rate-.02)
 assert.deepEqual(a.last,coverage(8,.95,10000,'t',6401).last)
 assert.deepEqual(coverage(8,.95,5,'z',6401).last,coverage(8,.95,12,'z',6401).last.slice(0,5))
})
test('6.4.2 正态双侧分位数和已知方差半宽',()=>{
 near(z(.975),1.959963985)
 near(meanCI(10.1,.2,25,.95,true)[0],10.02160144)
 assert.ok(meanCI(10.1,.2,25,.99,true)[0]<10)
})
test('6.4.3 预测单件与估计均值的半宽比',()=>{
 near(t(7,.975),2.36462425)
 near(meanCI(10.1,.12,8,.95)[0],9.99967749)
 for(const n of [3,8,20])near(meanCI(0,1,n,.95,false,true)[1]/meanCI(0,1,n,.95)[1],Math.sqrt(n+1))
})
test('6.4.4 倒数端点与灰度换算',()=>{
 const [l,u]=varCI(2,10,.95)
 near(36/l,19.0227678);near(36/u,2.7003895)
 near(varCI(1,10,.95)[0],l/4)
})
test('6.4.5 合并与非整数 Welch 自由度，差值反号',()=>{
 const w=diffCI(4,4,6,10,12,.95,'welch')
 near(w.df,19.19054599);near(w.ci[0],-.48602161)
 near(diffCI(4,4,6,10,12,.95,'pool').ci[0],-.64097569)
 for(const method of ['known','pool','welch']){
  const a=diffCI(4,4,6,10,12,.95,method)
  const b=diffCI(-4,6,4,12,10,.95,method)
  near(a.ci[0],-b.ci[1]);near(a.ci[1],-b.ci[0])
 }
})
test('6.4.6 F 端点与交换设备',()=>{
 const a=ratioCI(2.25,10,12,.95),b=ratioCI(1/2.25,12,10,.95)
 near(F(9,11,.025),.255618856)
 near(a[0]*b[1],1);near(a[1]*b[0],1)
})
test('6.4.7 单侧比双侧使用更大的左尾概率',()=>{
 const u=Math.sqrt(36/chi(9,.05))
 near(u,3.29039515)
 assert.ok(u<Math.sqrt(varCI(2,10,.95)[1]))
})
test('6.4.8 向上取整且最少',()=>{
 for(const [d,n] of [[1,16],[.5,62],[.2,385],[.1,1537]]){
  const p=plan(2,d,.95)
  assert.ok(p.n===n&&p.width<=d&&p.prev>d)
 }
 assert.throws(()=>plan(2,0,.95))
})
test('6.4.9 零失败与全失败、精确区间对称、Bootstrap 复现',()=>{
 const a=proportions(0,100,.95)
 assert.deepEqual(a.wald,[0,0])
 near(a.wilson[1],.0369935);near(a.exact[1],.03621669)
 near(zeroUpper(100,.95),.02951305)
 assert.ok(zeroUpper(298,.95)>.01&&zeroUpper(299,.95)<.01)
 for(const k of [0,1,3,50,99,100]){
  const v=proportions(k,100,.95),w=proportions(100-k,100,.95)
  near(v.exact[0]+w.exact[1],1)
  near(v.wilson[1]+w.wilson[0],1)
 }
 assert.deepEqual(bootstrap(times,.95).ci,bootstrap(times,.95).ci)
 assert.deepEqual(bootstrap([4,4,4],.95).ci,[4,4])
})
test('6.4 九节课程的 27 个实验、极端参数与重置',()=>{
 const join=(...xs)=>xs.join(' ')
 const models=intervalModels({toggle:()=>'',table:join,outcome:join,svg:join,line:join,label:join,green:'green',orange:'orange',pct:String})
 assert.equal(Object.keys(models).length,9)
 for(const group of [0,1,2]){
  const html=models.cipivot[0]({mode:2,group},3)
  assert.ok(html.includes('href="#cidifflab/'+(group+1)+'"'))
 }
 for(const [key,[draw,states,fields]] of Object.entries(models)){
  assert.equal(states.length,3)
  states.forEach((state,i)=>{
   const before=draw(state,i+1)
   for(const j of [2,3]){
    const q={...state}
    for(const r of fields[i])q[r[0]]=r[j]
    assert.doesNotMatch(draw(q,i+1),/NaN|Infinity|undefined/,key)
   }
   assert.equal(draw(state,i+1),before)
  })
 }
})

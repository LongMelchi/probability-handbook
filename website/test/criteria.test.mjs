import test from 'node:test'
import assert from 'node:assert/strict'
import {period,fusion,miss,shrink,noise,pilot,compare,draws} from '../criteria-math.mjs'
import {criteriaModels} from '../criteria-lab.mjs'
const near=(x,y,tol=1e-9)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y)

test('6.3.1 扫描周期修正对所有正周期无偏',()=>{
 for(const t of [.1,1,10,20,200]){
  for(const n of [2,5,60]){
   const [m,u,avg]=period(n,t)
   near((t+m.bias)*(n+1)/n,t)
   near(u.variance,m.variance*((n+1)/n)**2)
   assert.ok(u.variance<avg.variance)
  }
 }
})
test('6.3.2 等权比较与相关噪声的负权',()=>{
 const a=fusion(1,2,.5)
 near(a.equal/a.min,1.5625);near(a.best,.8)
 near(fusion(1,Math.sqrt(3),.5).v,1)
 const b=fusion(1,2,.5,.8)
 near(b.best,4/3);assert.ok(b.min<1)
})
test('6.3.3 固定门槛与收缩门槛',()=>{
 assert.ok(miss(58,1)>.05&&miss(59,1)<.05)
 near(miss(10000,.002),Math.exp(-1),.0001)
 near(period(5)[3].variance,period(60)[3].variance)
})
test('6.3.4 平方风险交点及幅度依赖',()=>{
 near(shrink(1,4,.8).mse,2.6)
 near(shrink(6,4,.8).mse,4)
 near(shrink(8,4,.8).mse,5.12)
 near(shrink(2,16/36,.8).mse,16/36)
})
test('6.3.5 常数倍 Q 的最优分母',()=>{
 for(const n of [2,5,60]){
  const m=noise(n,n+1)
  near(m.mse,2/(n+1))
  near(noise(n,n-1).bias,0)
  for(const d of [n-1,n,n+.5,n+2,n+10])assert.ok(noise(n,d).mse>m.mse)
 }
})
test('6.3.6 能量、信息、方差下界与不等幅导频',()=>{
 const a=pilot(4,1,2)
 near(a.energy,10);near(a.info,5);near(a.limit,.2);near(a.plain,.3125)
 near(pilot(8,1,2).snr,a.snr)
 near(pilot(4,2,2).limit,a.limit/4)
 near(pilot(8,Math.sqrt(.5),2).limit,a.limit)
 assert.ok(pilot(14,1,2).limit<=.25**2&&pilot(12,1,2).limit>.25**2)
 assert.ok(period(5)[1].variance<400/25)
})
test('6.3 共享样本、播放前缀、重置、经验风险分解和理论核对',()=>{
 for(const kind of ['scan','weak','dark','mic','pilot']){
  const q={n:5,count:10000,mode:0,seed:6301,a:1,b:2,v:2,c:80}
  const a=draws(kind,5,6301,5)
  assert.deepEqual(a,draws(kind,5,6301,501).slice(0,5))
  assert.notDeepEqual(a,draws(kind,5,6302,5))
  assert.deepEqual(a,draws(kind,5,6301,5))
  const {target,theory,stats,values}=compare(kind,q)
  for(const [i,s] of stats.entries()){
   near(s.mse,values[i].reduce((m,x)=>m+(x-target)**2,0)/q.count)
   near(s.mse,theory[i].mse,.06*theory[i].mse)
   near(s.bias,theory[i].bias,.05*Math.sqrt(theory[i].variance))
  }
 }
})
test('6.3 十八个实验的边界、理论切换与单批退化',()=>{
 const join=(...a)=>a.join(' ')
 const models=criteriaModels({toggle:()=>'',table:join,outcome:join,svg:join,label:join,line:join,green:'green',orange:'orange'})
 assert.equal(Object.keys(models).length,6)
 for(const [draw,states,ranges] of Object.values(models)){
  assert.equal(states.length,3)
  states.forEach((state,i)=>{
   for(const endpoint of [2,3]){
    const q={...state,count:1,view:endpoint-2}
    for(const r of ranges[i])q[r[0]]=r[endpoint]
    assert.doesNotMatch(draw(q,i+1),/NaN|Infinity|undefined/)
   }
  })
 }
})

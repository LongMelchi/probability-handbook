import test from 'node:test'
import assert from 'node:assert/strict'
import {capture,volts,sizes,moments,theoretical,separate,system,repeated} from '../moment-math.mjs'
const near=(x,y,tol=1e-9)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y)
test('6.1 测量单与原点矩、中心矩',()=>{
 near(moments(volts).b,5.016)
 const m=moments([1,3,1,-1])
 near(m.raw,3);near(m.b,1);near(m.v,2);near(m.a,2)
 near(moments([11,13,11,9]).a,m.a)
 assert.throws(()=>moments([]))
})
test('6.1 黑箱固定、样本前缀复用及均匀相位',()=>{
 for(const kind of ['dc','sine','pair','noisy']){
  const p=system(kind,1)
  assert.notDeepEqual(p,system(kind,2))
  const {xs,phases}=capture(p,10000)
  for(const n of sizes)assert.deepEqual(capture(p,n).xs,xs.slice(0,n))
  assert.ok(phases.every(t=>t>=0&&t<2*Math.PI))
  const m=moments(xs)
  near(m.b,p.b,.08)
  near(m.v,theoretical(p).v,.15)
 }
})
test('6.1 同二阶矩的多解与四阶反演',()=>{
 for(const a of [0,Math.SQRT2,2,Math.sqrt(6)]){
  const s=Math.sqrt(Math.max(0,3-a*a/2)),p=theoretical({a,s,b:1})
  near(p.v,3)
  const fit=separate(p)
  assert.ok(fit.ok)
  near(fit.s,s,1e-6);near(fit.a,a,1e-6)
 }
 assert.equal(separate(moments([-1,1])).ok,false)
 assert.equal(separate(moments([0,0,0,0,0,0,0,10])).ok,false)
 assert.deepEqual(separate(moments([2,2,2])),{ok:true,a:0,s:0})
})
test('6.1 方差的两个分母和均值标准误',()=>{
 const rows=repeated(5,5000)
 const v=moments(rows.map(r=>r.variance)).b
 near(v,1,.04)
 near(v*4/5,.8,.04)
 near(moments(rows.map(r=>r.mean)).v,.2,.02)
})
